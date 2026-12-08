// Kjør med: node PERFORMANCE_COACH/tests/notify.test.js
// Varsler: forespørsel, godkjenning, plan fra coach, avkrysning og kommentar, rødt lys, abonnement, lest/ulest.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const PC = require('../app/model.js');
const { createServer } = require('../server/server.js');

async function run() {
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-notify-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'sjef', webhookAuth: 'Bearer w' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  async function call(method, p, body, token, headers) {
    const res = await fetch(base + p, {
      method,
      headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}, headers || {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  }
  const reg = async (username, name, role) =>
    (await call('POST', '/api/register', { username, name, password: 'lang-nok-passord', role, consent: true })).data;
  const notes = async (who) => (await call('GET', '/api/notifications', null, who.token)).data;

  try {
    const ath = await reg('emma', 'Emma', 'utover');
    const coach = await reg('lars', 'Lars', 'coach');
    const admin = await reg('sjef', 'Sjef', 'utover');
    assert.equal((await call('GET', '/api/notifications')).status, 401);
    assert.deepEqual(await notes(ath), { items: [], unread: 0 });

    // Admin gir Coaching → coachen får varsel
    await call('POST', `/api/admin/users/${coach.user.id}/pro`, { plan: 'coaching', days: 30 }, admin.token);
    let n = await notes(coach);
    assert.equal(n.unread, 1);
    assert.equal(n.items[0].title, 'Du har fått Trener');
    assert.deepEqual(n.items[0].target, { tab: 'mer', sub: 'pro' });
    assert.ok(!('userId' in n.items[0]));

    // Forespørsel → utøveren får varsel
    const inv = await call('POST', '/api/invites', null, ath.token);
    const link = (await call('POST', '/api/links/accept', { code: inv.data.code }, coach.token)).data.link;
    n = await notes(ath);
    assert.equal(n.unread, 1);
    assert.equal(n.items[0].type, 'request');
    assert.match(n.items[0].body, /Lars vil følge deg/);
    assert.deepEqual(n.items[0].target, { tab: 'innsjekk', sub: 'folgere' });

    // Godkjenning → coachen får varsel
    await call('POST', `/api/links/${link.id}/approve`, null, ath.token);
    n = await notes(coach);
    assert.equal(n.unread, 2);
    assert.equal(n.items[0].type, 'approved');
    assert.match(n.items[0].body, /Emma har godkjent deg/);

    // Coach legger inn i planen → utøveren får varsel
    const item = (await call('POST', `/api/athletes/${ath.user.id}/plan`, { date: '2026-12-09', kind: 'trening', title: 'Intervaller' }, coach.token)).data.item;
    n = await notes(ath);
    assert.equal(n.items[0].type, 'plan');
    assert.equal(n.items[0].title, 'Lars la inn i planen din');
    assert.equal(n.items[0].body, 'Intervaller · 9.12');
    assert.deepEqual(n.items[0].target, { tab: 'plan', date: '2026-12-09' });
    await call('POST', `/api/athletes/${ath.user.id}/plan`, { items: [{ date: '2026-12-10', title: 'a' }, { date: '2026-12-11', title: 'b' }] }, coach.token);
    assert.equal((await notes(ath)).items[0].body, '2 punkter, fra 10.12');

    // Utøveren krysser av og kommenterer → coachen får to varsler
    const before = (await notes(coach)).items.length;
    await call('PATCH', `/api/plan/${item.id}`, { done: true, athleteNote: 'Tungt!' }, ath.token);
    n = await notes(coach);
    assert.equal(n.items.length, before + 2);
    assert.deepEqual(n.items.slice(0, 2).map((x) => x.type).sort(), ['plan-done', 'plan-note']);
    assert.equal(n.items.find((x) => x.type === 'plan-note').body, 'Tungt!');
    assert.equal(n.items[0].target.athleteId, ath.user.id);
    // Samme kommentar på nytt gir ikke nytt varsel
    await call('PATCH', `/api/plan/${item.id}`, { athleteNote: 'Tungt!' }, ath.token);
    assert.equal((await notes(coach)).items.length, before + 2);

    // Rødt lys ved synk → coachen varsles én gang per dag
    const t = PC.dayKey(new Date());
    const red = { version: 1, sessions: [], checkins: [{ date: t, sleepHours: 7, energy: 3, soreness: 3, mood: 3, stress: 3, pain: [{ area: 'Ankel', score: 8 }] }], tests: [], goals: [], injuries: [], athlete: {} };
    const sum = require('../server/server.js').summaryOf;
    assert.equal((await call('PUT', '/api/data', red, ath.token)).status, 200);
    assert.equal(sum(server.db, ath.user.id).traffic, 'rød');
    n = await notes(coach);
    assert.equal(n.items[0].type, 'red');
    assert.equal(n.items[0].title, 'Emma har rødt lys i dag');
    await call('PUT', '/api/data', red, ath.token);
    assert.equal((await notes(coach)).items.filter((x) => x.type === 'red').length, 1);

    // Lest: enkeltvarsel og alle
    n = await notes(ath);
    let r = await call('POST', '/api/notifications/read', { ids: [n.items[0].id] }, ath.token);
    assert.equal(r.data.unread, n.unread - 1);
    r = await call('POST', '/api/notifications/read', null, ath.token);
    assert.equal(r.data.unread, 0);
    assert.equal((await notes(ath)).unread, 0);
    // Kan ikke merke andres varsler
    const coachUnread = (await notes(coach)).unread;
    await call('POST', '/api/notifications/read', { ids: (await notes(coach)).items.map((x) => x.id) }, ath.token);
    assert.equal((await notes(coach)).unread, coachUnread);

    // Webhook-kjøp og utløp
    const in30 = Date.now() + 30 * 864e5;
    await call('POST', '/api/billing/revenuecat', { event: { type: 'INITIAL_PURCHASE', app_user_id: ath.user.id, product_id: 'pro_monthly', expiration_at_ms: in30 } }, null, { Authorization: 'Bearer w' });
    assert.equal((await notes(ath)).items[0].title, 'Utøver er aktiv');
    await call('POST', '/api/billing/revenuecat', { event: { type: 'EXPIRATION', app_user_id: ath.user.id, product_id: 'pro_monthly', expiration_at_ms: Date.now() - 1 } }, null, { Authorization: 'Bearer w' });
    assert.equal((await notes(ath)).items[0].title, 'Utøver er utløpt');

    // Maks 100 per bruker
    for (let i = 0; i < 110; i++) await call('PATCH', `/api/plan/${item.id}`, { athleteNote: 'n' + i }, ath.token);
    assert.equal(server.db.notifications.filter((x) => x.userId === coach.user.id).length, 100);
    assert.equal((await notes(coach)).items.length, 50, 'API gir de siste 50');

    // Sletting av konto fjerner varslene
    await call('DELETE', '/api/account', { password: 'lang-nok-passord' }, coach.token);
    assert.equal(server.db.notifications.filter((x) => x.userId === coach.user.id).length, 0);

    console.log('ok - varsler: forespørsel, godkjenning, plan, avkrysning, kommentar, rødt lys, abonnement, lest, grense, sletting');
  } finally {
    server.close();
  }
}

run().then(() => console.log('\nVarsel-tester bestått')).catch((e) => { console.error(e); process.exit(1); });
