// Kjør med: node PERFORMANCE_COACH/tests/chat.test.js
// Chat mellom coach og utøver: tilgang, uleste, endre og slette egne meldinger, varsler og utvidet sammendrag.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');

async function run() {
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-chat-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'admin', webhookAuth: 'Bearer x' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, p, body, token, extra) => {
    const res = await fetch(base + p, {
      method,
      headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}, extra || {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  };
  const reg = async (username, role) => (await call('POST', '/api/register', { username, name: username, password: 'lang-nok-passord', role, consent: true })).data;

  try {
    const ida = await reg('ida', 'utover');
    const coach = await reg('trener', 'coach');
    const other = await reg('fremmed', 'utover');
    // Gi coachen Coaching via webhook (samme vei som et kjøp).
    const wh = await call('POST', '/api/billing/revenuecat', { api_version: '1.0', event: {
      type: 'INITIAL_PURCHASE', app_user_id: coach.user.id, entitlement_ids: ['coaching'], expiration_at_ms: Date.now() + 30 * 864e5, id: 'e1' } }, null, { Authorization: 'Bearer x' });
    assert.equal(wh.status, 200);

    // Introduksjonen: ny konto skal se den én gang, og serveren husker at den er sett.
    assert.equal(ida.user.introPending, true);
    let intro = await call('POST', '/api/me/intro', null, ida.token);
    assert.equal(intro.data.user.introPending, false);
    assert.equal((await call('GET', '/api/me', null, ida.token)).data.user.introPending, false);
    assert.equal((await call('POST', '/api/me/intro', null, null)).status, 401);

    // Ingen samtaler før koblingen er godkjent.
    assert.deepEqual((await call('GET', '/api/chat', null, ida.token)).data.threads, []);
    const inv = await call('POST', '/api/invites', null, ida.token);
    const acc = await call('POST', '/api/links/accept', { code: inv.data.code }, coach.token);
    assert.equal(acc.status, 201);
    const linkId = acc.data.link.id;
    assert.equal((await call('GET', `/api/chat/${linkId}`, null, coach.token)).status, 404, 'ikke før godkjent');
    await call('POST', `/api/links/${linkId}/approve`, null, ida.token);

    // Coachen skriver, utøveren ser én ulest og får ett varsel.
    let r = await call('POST', `/api/chat/${linkId}`, { text: 'Hvordan gikk intervallene?', ref: { kind: 'session', label: 'Kondisjon · 5. des · 45 min' } }, coach.token);
    assert.equal(r.status, 201);
    const first = r.data.message;
    assert.equal(first.ref.label, 'Kondisjon · 5. des · 45 min');
    await call('POST', `/api/chat/${linkId}`, { text: 'Husk å spise etterpå' }, coach.token);
    let th = (await call('GET', '/api/chat', null, ida.token)).data.threads;
    assert.equal(th.length, 1);
    assert.equal(th[0].person, 'trener');
    assert.equal(th[0].unread, 2);
    const notes = (await call('GET', '/api/notifications', null, ida.token)).data.items.filter((x) => x.type === 'chat');
    assert.equal(notes.length, 1, 'ett varsel per samtale, ikke ett per melding');
    assert.equal(notes[0].body, 'Husk å spise etterpå');
    assert.equal(notes[0].target.chat, linkId);

    // Å åpne samtalen merker den som lest. Coachen ser at utøveren har lest.
    r = await call('GET', `/api/chat/${linkId}`, null, ida.token);
    assert.equal(r.data.messages.length, 2);
    assert.equal(r.data.person, 'trener');
    assert.equal((await call('GET', '/api/chat', null, ida.token)).data.threads[0].unread, 0);
    r = await call('GET', `/api/chat/${linkId}`, null, coach.token);
    assert.ok(r.data.otherRead >= r.data.messages[1].at);

    // Utøveren svarer og endrer svaret. Coachen kan ikke endre det.
    r = await call('POST', `/api/chat/${linkId}`, { text: 'Tung' }, ida.token);
    const reply = r.data.message;
    assert.ok(reply.at > first.at);
    assert.equal((await call('PATCH', `/api/chat/${linkId}/${reply.id}`, { text: 'x' }, coach.token)).status, 403);
    r = await call('PATCH', `/api/chat/${linkId}/${reply.id}`, { text: 'Tung, men bra!' }, ida.token);
    assert.equal(r.data.message.text, 'Tung, men bra!');
    assert.ok(r.data.message.editedAt);
    assert.equal((await call('PATCH', `/api/chat/${linkId}/${reply.id}`, { text: '  ' }, ida.token)).status, 400);
    r = await call('DELETE', `/api/chat/${linkId}/${first.id}`, null, coach.token);
    assert.equal(r.data.message.deleted, true);
    r = await call('GET', `/api/chat/${linkId}`, null, ida.token);
    assert.equal(r.data.messages[0].text, '');
    assert.equal(r.data.messages[0].ref, null);
    assert.equal(r.data.messages[2].text, 'Tung, men bra!');

    // Andre kommer ikke inn. Tom melding avvises.
    assert.equal((await call('GET', `/api/chat/${linkId}`, null, other.token)).status, 404);
    assert.equal((await call('POST', `/api/chat/${linkId}`, { text: '' }, ida.token)).status, 400);

    // Utvidet sammendrag til utøverprofilen hos coachen.
    const d = new Date().toISOString().slice(0, 10);
    await call('POST', '/api/billing/revenuecat', { api_version: '1.0', event: { type: 'INITIAL_PURCHASE', app_user_id: ida.user.id, entitlement_ids: ['pro'], expiration_at_ms: Date.now() + 30 * 864e5, id: 'e2' } }, null, { Authorization: 'Bearer x' });
    const put = await call('PUT', '/api/data', { version: 1, athlete: { name: 'Ida' }, sessions: [{ id: 's1', date: d, type: 'kondisjon', minutes: 45, rpe: 7, hr: { avg: 152 } }],
      checkins: [{ id: 'c1', date: d, sleepHours: 7, sleepQuality: 4, fatigue: 3, soreness: 4, mood: 4, stress: 3, note: 'Litt sliten' }],
      tests: [], goals: [{ id: 'g', text: 'Sub 40 på 10 km' }], injuries: [], reviews: [{ id: 'r', weekStart: d, highlights: 'Bra uke', ratings: { motivasjon: 8 } }] }, ida.token);
    assert.equal(put.status, 200);
    const sum = (await call('GET', `/api/athletes/${ida.user.id}/summary`, null, coach.token)).data.summary;
    assert.equal(sum.checkin.note, 'Litt sliten');
    assert.equal(sum.checkin.soreness, 4);
    assert.equal(sum.trend.length, 14);
    assert.equal(sum.trend[13].date, d);
    assert.equal(sum.trend[13].load, 315);
    assert.ok(sum.trend[13].readiness > 0);
    assert.equal(sum.weekSessions, 1);
    assert.equal(sum.recentSessions[0].hrAvg, 152);
    assert.equal(sum.review.highlights, 'Bra uke');
    assert.deepEqual(sum.goals, ['Sub 40 på 10 km']);
    assert.equal(sum.plan.total, 0);
    assert.equal(sum.profile, null);
    assert.equal(sum.cycle, null);

    // Kartlegging og delt syklus vises hos coachen, men bare som vurdering.
    const start = new Date(Date.now() - 9 * 864e5).toISOString().slice(0, 10);
    const base = { version: 1, sessions: [], checkins: [], tests: [], goals: [], injuries: [], reviews: [], periods: [{ id: 'p1', start }],
      profile: { v: 1, at: d, answers: { 'energi.spisemindre': 1, 'sovn.timer': 2, 'sovn.uthvilt': 2, 'hode.glede': 0 } } };
    await call('PUT', '/api/data', { ...base, athlete: { name: 'Ida', sex: 'kvinne', cycle: true, cycleShare: false } }, ida.token);
    let s2 = (await call('GET', `/api/athletes/${ida.user.id}/summary`, null, coach.token)).data.summary;
    assert.equal(s2.profile.domains.length, 7);
    assert.equal(s2.profile.domains.find((x) => x.id === 'energi').level, 'rod');
    assert.equal(s2.profile.flags.length, 1);
    assert.equal(s2.profile.answers, undefined);
    assert.equal(s2.cycle, null);
    await call('PUT', '/api/data', { ...base, athlete: { name: 'Ida', sex: 'kvinne', cycle: true, cycleShare: true } }, ida.token);
    s2 = (await call('GET', `/api/athletes/${ida.user.id}/summary`, null, coach.token)).data.summary;
    assert.equal(s2.cycle.shared, true);
    assert.equal(s2.cycle.day, 10);
    assert.equal(s2.cycle.symptoms, undefined);
    // Overgangsalder: coachen får fase og treningsråd, aldri symptomloggen.
    await call('PUT', '/api/data', { ...base, menoLog: { [d]: { sym: ['hetetokt'] } }, athlete: { name: 'Ida', sex: 'kvinne', cycle: true, cycleShare: true, cycleMode: 'overgang', menoStage: 'etter', menoHrt: 'ja', birthYear: 1966 } }, ida.token);
    s2 = (await call('GET', `/api/athletes/${ida.user.id}/summary`, null, coach.token)).data.summary;
    assert.equal(s2.cycle.meno, true);
    assert.equal(s2.cycle.label, 'Etter overgangsalderen');
    assert.equal(s2.cycle.hrt, true);
    assert.ok(s2.cycle.age >= 59);
    assert.equal(JSON.stringify(s2).includes('hetetokt'), false);

    // Fjernes koblingen, forsvinner samtalen.
    await call('DELETE', `/api/links/${linkId}`, null, ida.token);
    assert.deepEqual((await call('GET', '/api/chat', null, coach.token)).data.threads, []);
    console.log('chat.test.js: alle tester bestått');
  } finally {
    server.close();
  }
}

run().catch((e) => { console.error(e); process.exit(1); });
