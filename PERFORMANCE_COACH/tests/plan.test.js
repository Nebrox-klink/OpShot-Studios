// Kjør med: node PERFORMANCE_COACH/tests/plan.test.js
// Ukeplan: egen plan, coach som legger inn for utøver, rettigheter, kopiering og sletting.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');

async function run() {
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-plan-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'mamma' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  async function call(method, p, body, token) {
    const res = await fetch(base + p, {
      method,
      headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  }
  const reg = async (username, role) =>
    (await call('POST', '/api/register', { username, name: username, password: 'lang-nok-passord', role, consent: true })).data;
  async function connect(athlete, follower) {
    const inv = await call('POST', '/api/invites', null, athlete.token);
    const r = await call('POST', '/api/links/accept', { code: inv.data.code }, follower.token);
    await call('POST', `/api/links/${r.data.link.id}/approve`, null, athlete.token);
  }

  try {
    const ath = await reg('utover1', 'utover');
    const other = await reg('utover2', 'utover');
    const coach = await reg('trener', 'coach');
    const fam = await reg('mamma', 'utover'); // admin = moderator

    // Gratis: planen lagres også
    let r = await call('POST', '/api/plan', { date: '2026-12-07', title: 'x' }, ath.token);
    assert.equal(r.status, 201);
    await call('DELETE', `/api/plan/${r.data.item ? r.data.item.id : (r.data.items || [])[0].id}`, null, ath.token);
    await call('POST', `/api/admin/users/${ath.user.id}/pro`, { plan: 'pro', days: 30 }, fam.token);

    // Egen plan (Pro)
    r = await call('POST', '/api/plan', { date: '2026-12-07', kind: 'trening', title: 'Styrke underkropp', time: '17:00', minutes: 60, rpe: 7, sessionType: 'styrke' }, ath.token);
    assert.equal(r.status, 201);
    const own = r.data.item;
    assert.equal(own.createdBy, ath.user.id);
    assert.equal((await call('POST', '/api/plan', { date: '7.12', title: 'x' }, ath.token)).status, 400, 'ugyldig dato');

    // Øvelser i økten blir renset: fra banken, egne, og søppel som fjernes
    const exs = [
      { ex: '4x4', p: 'run', rounds: 4, work: 240, workRest: 180, load: '90 % makspuls', rpe: 14 },
      { ex: 'knebøy', p: 'squatBar', eq: 'bar', sets: 99, reps: '5', load: '80 kg', rest: 180, tempo: '3-1-1' },
      { name: 'Sandsekk', p: '<script>', cue: 'x'.repeat(900), sets: 3 },
      { sets: 3 }, 'tull',
    ].concat(Array.from({ length: 50 }, (_, i) => ({ name: 'Ø' + i })));
    r = await call('POST', '/api/plan', { date: '2026-12-09', kind: 'trening', title: 'Intervall', exercises: exs }, ath.token);
    assert.equal(r.status, 201);
    const ex = r.data.item.exercises;
    assert.equal(ex.length, 53, 'maks 60 inn, tomme fjernes');
    assert.deepEqual([ex[0].ex, ex[0].rounds, ex[0].work, ex[0].workRest], ['4x4', 4, 240, 180]);
    assert.equal(ex[1].sets, 20, 'sett begrenses');
    assert.equal(ex[0].rpe, 10, 'RPE maks 10');
    assert.equal(ex[1].rpe, null);
    assert.equal(ex[2].p, '', 'ugyldig mønster fjernes');
    assert.equal(ex[2].cue.length, 600);
    r = await call('PATCH', `/api/plan/${r.data.item.id}`, { exercises: [{ ex: 'planke', sets: 3, reps: '45 s' }] }, ath.token);
    assert.equal(r.status, 200);
    assert.deepEqual(r.data.item.exercises.map((e) => e.ex), ['planke']);
    await call('DELETE', `/api/plan/${r.data.item.id}`, null, ath.token);
    // Deler av økta: overskrifter med runder og pause, ukjente typer fjernes
    let r2 = await call('POST', '/api/plan', { date: '2026-12-10', kind: 'trening', title: 'Sirkel', exercises: [
      { sec: 'oppvarming' }, { ex: 'knebøy', sets: 2 }, { sec: 'supersett', title: 'Bein', rounds: 3, rest: 90, x: 1 }, { ex: 'a' }, { ex: 'b' }, { sec: 'tull' }, { sec: 'amrap', minutes: 999 } ] }, ath.token);
    assert.equal(r2.status, 201);
    assert.deepEqual(r2.data.item.exercises.map((e) => e.sec || e.ex), ['oppvarming', 'knebøy', 'supersett', 'a', 'b', 'amrap']);
    assert.deepEqual(r2.data.item.exercises[2], { sec: 'supersett', title: 'Bein', rounds: 3, rest: 90, minutes: null });
    assert.equal(r2.data.item.exercises[5].minutes, 120, 'kappes ved grensen');
    await call('DELETE', `/api/plan/${r2.data.item.id}`, null, ath.token);
    assert.equal((await call('POST', '/api/plan', { date: '2026-12-07', title: '' }, ath.token)).status, 400, 'tittel kreves');
    assert.equal((await call('POST', '/api/plan', { date: '2026-12-07', title: 'x', kind: 'fest' }, ath.token)).status, 400, 'ukjent type');
    assert.equal((await call('POST', '/api/plan', { date: '2026-12-07', title: 'x', time: '25:00' }, ath.token)).status, 400, 'ugyldig klokkeslett');
    r = await call('POST', '/api/plan', { items: [
      { date: '2026-12-07', kind: 'maltid', title: 'Frokost', time: '07:30', details: 'Havregrøt og egg' },
      { date: '2026-12-08', kind: 'restitusjon', title: 'Tøying', minutes: 20 },
      { date: '2026-12-14', kind: 'notat', title: 'Neste uke' },
    ] }, ath.token);
    assert.equal(r.status, 201);
    assert.equal(r.data.items.length, 3);

    // Henting i datoområde, sortert på dato og tid
    r = await call('GET', '/api/plan?from=2026-12-07&to=2026-12-13', null, ath.token);
    assert.deepEqual(r.data.items.map((x) => x.title), ['Frokost', 'Styrke underkropp', 'Tøying']);
    assert.equal(r.data.canWrite, true);

    // Følgere uten godkjenning ser ingenting
    assert.equal((await call('GET', `/api/athletes/${ath.user.id}/plan`, null, coach.token)).status, 403);
    await call('POST', `/api/admin/users/${coach.user.id}/pro`, { plan: 'coaching', days: 30 }, fam.token);
    await connect(ath, coach);
    await connect(ath, fam);

    // Coach legger inn økt og kommentar
    r = await call('POST', `/api/athletes/${ath.user.id}/plan`, { date: '2026-12-09', kind: 'trening', title: 'Intervaller 4x4', minutes: 45, rpe: 8, sessionType: 'kondisjon' }, coach.token);
    assert.equal(r.status, 201);
    const fromCoach = r.data.item;
    assert.equal(fromCoach.createdByName, 'trener');
    assert.equal(fromCoach.createdByRole, 'coach');

    // Moderator kan lese og skrive som en coach
    r = await call('GET', `/api/athletes/${ath.user.id}/plan`, null, fam.token);
    assert.equal(r.status, 200);
    assert.equal(r.data.canWrite, true);
    assert.equal(r.data.items.length, 5);

    // Utøveren krysser av og kommenterer coachens punkt, men kan ikke endre innholdet
    r = await call('PATCH', `/api/plan/${fromCoach.id}`, { done: true, athleteNote: 'Tungt på slutten' }, ath.token);
    assert.equal(r.status, 200);
    assert.equal(r.data.item.done, true);
    assert.ok(r.data.item.doneAt > 0);
    assert.equal((await call('PATCH', `/api/plan/${fromCoach.id}`, { title: 'Lett jogg' }, ath.token)).status, 403);

    // Coach kan ikke endre eller slette utøverens egne punkter, men kan endre sine
    assert.equal((await call('PATCH', `/api/athletes/${ath.user.id}/plan/${own.id}`, { title: 'Hvile' }, coach.token)).status, 403);
    assert.equal((await call('DELETE', `/api/athletes/${ath.user.id}/plan/${own.id}`, null, coach.token)).status, 403);
    r = await call('PATCH', `/api/athletes/${ath.user.id}/plan/${fromCoach.id}`, { minutes: 50 }, coach.token);
    assert.equal(r.data.item.minutes, 50);
    assert.equal(r.data.item.done, true, 'avkrysning beholdes');

    // Andre utøvere når ikke planen
    await call('POST', `/api/admin/users/${other.user.id}/pro`, { plan: 'pro', days: 30 }, fam.token);
    assert.equal((await call('GET', `/api/athletes/${ath.user.id}/plan`, null, other.token)).status, 403);
    assert.equal((await call('PATCH', `/api/plan/${own.id}`, { done: true }, other.token)).status, 404);

    // Datasynk fra utøveren overskriver ikke planen
    await call('PUT', '/api/data', { version: 1, sessions: [], checkins: [] }, ath.token);
    assert.equal((await call('GET', '/api/plan', null, ath.token)).data.items.length, 5);

    // Utøveren kan slette alt i egen plan
    assert.equal((await call('DELETE', `/api/plan/${fromCoach.id}`, null, ath.token)).status, 200);
    assert.equal((await call('GET', '/api/plan', null, ath.token)).data.items.length, 4);

    // Sletting av konto fjerner planen
    await call('DELETE', '/api/account', { password: 'lang-nok-passord' }, ath.token);
    const db = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    assert.equal(db.plans[ath.user.id], undefined);

    console.log('ok - ukeplan: egen plan, coach, familie, rettigheter, synk og sletting');
  } finally {
    server.close();
  }
}

run().then(() => console.log('\nPlan-tester bestått')).catch((e) => { console.error(e); process.exit(1); });
