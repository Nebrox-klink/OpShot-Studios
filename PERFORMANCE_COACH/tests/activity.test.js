// Kjør med: node PERFORMANCE_COACH/tests/activity.test.js
// Aktivitet: coachen ser hva utøveren har logget eller endret.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');
const ACT = require('../server/activity.js');

async function run() {
  // Ren diff
  const base = { version: 1, sessions: [], checkins: [], tests: [], goals: [{ id: 'g1', text: 'Sub 40', done: false }], injuries: [{ id: 'i1', area: 'Kne', severity: 4, status: 'aktiv' }] };
  assert.deepEqual(ACT.diff(null, base), [], 'første synk gir ingen hendelser');
  const next = JSON.parse(JSON.stringify(base));
  next.sessions.push({ id: 's1', date: '2026-12-06', type: 'styrke', minutes: 60, rpe: 7 });
  next.tests.push({ id: 't1', date: '2026-12-06', test: 'cmj', value: 41.5 });
  next.goals[0].done = true;
  next.injuries[0].status = 'bedring';
  next.checkins.push({ date: '2026-12-06', sleepH: 8 });
  next.weighIns = [{ id: 'w', date: '2026-12-06', kg: 72.4 }];
  next.foods = [{ id: 'f1', date: '2026-12-06' }, { id: 'f2', date: '2026-12-06' }];
  const ev = ACT.diff(base, next);
  const kinds = ev.map((e) => e.kind).sort();
  assert.deepEqual(kinds, ['checkin', 'food', 'goal', 'injury', 'session', 'test', 'weigh']);
  assert.match(ev.find((e) => e.kind === 'session').text, /Styrke · 60 min · RPE 7/);
  assert.match(ev.find((e) => e.kind === 'test').text, /41,5 cm/);
  assert.match(ev.find((e) => e.kind === 'goal').text, /Nådde målet/);
  assert.match(ev.find((e) => e.kind === 'food').text, /2 ting/);

  // Samme nøkkel erstattes, lista har tak
  const db = {};
  ACT.record(db, 'u', [{ kind: 'food', text: 'a', key: 'food:x' }]);
  ACT.record(db, 'u', [{ kind: 'food', text: 'b', key: 'food:x' }]);
  assert.equal(db.activity.u.length, 1);
  assert.equal(db.activity.u[0].text, 'b');
  for (let i = 0; i < 200; i++) ACT.record(db, 'u', [{ kind: 'session', text: 'x' + i }]);
  assert.equal(db.activity.u.length, 120);
  assert.equal(db.activity.u[0].text, 'x199', 'nyeste først');

  // Gjennom API-et
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-act-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'mamma' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${server.address().port}`;
  async function call(method, p, body, token) {
    const res = await fetch(url + p, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  }
  const reg = async (username, role) => (await call('POST', '/api/register', { username, name: username, password: 'lang-nok-passord', role, consent: true })).data;
  try {
    const ath = await reg('utover1', 'utover');
    const coach = await reg('trener', 'coach');
    const stranger = await reg('fremmed', 'coach');
    const adm = await reg('mamma', 'utover');
    await call('POST', `/api/admin/users/${ath.user.id}/pro`, { plan: 'pro', days: 30 }, adm.token);
    await call('POST', `/api/admin/users/${coach.user.id}/pro`, { plan: 'coaching', days: 30 }, adm.token);
    const inv = await call('POST', '/api/invites', null, ath.token);
    const r = await call('POST', '/api/links/accept', { code: inv.data.code }, coach.token);
    await call('POST', `/api/links/${r.data.link.id}/approve`, null, ath.token);

    assert.equal((await call('PUT', '/api/data', base, ath.token)).status, 200);
    let a = await call('GET', '/api/coach/activity', null, coach.token);
    assert.deepEqual(a.data.activity[ath.user.id], [], 'første synk: tomt');
    assert.equal((await call('PUT', '/api/data', next, ath.token)).status, 200);
    a = await call('GET', '/api/coach/activity', null, coach.token);
    const list = a.data.activity[ath.user.id];
    assert.equal(list.length, 7);
    assert.ok(list.every((x) => x.id && x.at && x.text && !('key' in x)));
    // Uendret synk gir ingenting nytt
    await call('PUT', '/api/data', next, ath.token);
    a = await call('GET', '/api/coach/activity', null, coach.token);
    assert.equal(a.data.activity[ath.user.id].length, 7);
    // Andre coacher ser ingenting
    a = await call('GET', '/api/coach/activity', null, stranger.token);
    assert.deepEqual(a.data.activity, {});
    assert.equal((await call('GET', '/api/coach/activity')).status, 401);
    console.log('activity.test.js: alle tester bestått');
  } finally {
    server.close();
  }
}
run().catch((e) => { console.error(e); process.exit(1); });
