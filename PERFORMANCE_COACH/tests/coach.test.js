// Kjør med: node PERFORMANCE_COACH/tests/coach.test.js
// Coach-rolle, gratisgrenser, Coach Pro via RevenueCat-webhook, admin-tildeling og CORS for mobilappen.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');

async function run() {
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-coach-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'admin', webhookAuth: 'Bearer hemmelig-webhook' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;

  async function call(method, p, body, token, extra) {
    const res = await fetch(base + p, {
      method,
      headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}, extra || {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, data: await res.json().catch(() => ({})), headers: res.headers };
  }
  const reg = async (username, role, consent = true) =>
    call('POST', '/api/register', { username, name: username, password: 'lang-nok-passord', role, consent });
  // Utøver lager kode, følger/coach sender forespørsel, utøver godkjenner.
  async function connect(athlete, followerToken) {
    const inv = await call('POST', '/api/invites', null, athlete.token);
    const r = await call('POST', '/api/links/accept', { code: inv.data.code }, followerToken);
    if (r.status === 201) await call('POST', `/api/links/${r.data.link.id}/approve`, null, athlete.token);
    return r;
  }
  const webhook = (event, auth = 'Bearer hemmelig-webhook') =>
    call('POST', '/api/billing/revenuecat', { api_version: '1.0', event }, null, { Authorization: auth });

  try {
    // Samtykke kreves
    assert.equal((await reg('uten', 'utover', false)).status, 400);

    const athletes = [];
    for (const n of ['utover1', 'utover2', 'utover3', 'utover4']) {
      const r = await reg(n, 'utover');
      athletes.push({ token: r.data.token, id: r.data.user.id });
    }
    const coach = (await reg('trener', 'coach')).data;
    assert.equal(coach.user.role, 'coach');
    assert.equal(coach.user.pro, false);
    assert.equal(coach.user.limit, 1);

    // Gratis coach: én utøver
    assert.equal((await connect(athletes[0], coach.token)).status, 201);
    let r = await connect(athletes[1], coach.token);
    assert.equal(r.status, 402);
    assert.equal(r.data.code, 'upgrade_required');

    // Følger (familie): tre utøvere
    const fam = (await reg('mamma', 'folger')).data;
    for (let i = 0; i < 3; i++) assert.equal((await connect(athletes[i], fam.token)).status, 201);
    assert.equal((await connect(athletes[3], fam.token)).status, 402);

    // Webhook: feil hemmelighet avvises
    assert.equal((await webhook({ type: 'INITIAL_PURCHASE', app_user_id: coach.user.id }, 'Bearer feil')).status, 401);
    // Kjøp gir Pro
    const in30 = Date.now() + 30 * 24 * 3600 * 1000;
    assert.equal((await webhook({ type: 'INITIAL_PURCHASE', app_user_id: coach.user.id, expiration_at_ms: in30 })).status, 200);
    r = await call('GET', '/api/me', null, coach.token);
    assert.equal(r.data.user.pro, true);
    assert.equal(r.data.user.limit, null, 'ingen grense med Pro');
    for (let i = 1; i < 4; i++) assert.equal((await connect(athletes[i], coach.token)).status, 201);
    r = await call('GET', `/api/athletes/${athletes[3].id}/summary`, null, coach.token);
    assert.equal(r.status, 200);

    // Ukjent bruker i webhook ignoreres uten feil
    assert.equal((await webhook({ type: 'RENEWAL', app_user_id: 'finnes-ikke', expiration_at_ms: in30 })).status, 200);
    // Kansellering beholder Pro til utløp
    await webhook({ type: 'CANCELLATION', app_user_id: coach.user.id, expiration_at_ms: in30 });
    assert.equal((await call('GET', '/api/me', null, coach.token)).data.user.pro, true);

    // Utløp: bare den eldste utøveren er tilgjengelig, de andre låses men slettes ikke
    await webhook({ type: 'EXPIRATION', app_user_id: coach.user.id, expiration_at_ms: Date.now() - 1000 });
    r = await call('GET', '/api/me', null, coach.token);
    assert.equal(r.data.user.pro, false);
    assert.equal((await call('GET', `/api/athletes/${athletes[0].id}/summary`, null, coach.token)).status, 200);
    assert.equal((await call('GET', `/api/athletes/${athletes[3].id}/summary`, null, coach.token)).status, 402);
    r = await call('GET', '/api/links', null, coach.token);
    assert.equal(r.data.asFollower.length, 4);
    assert.deepEqual(r.data.asFollower.map((l) => l.locked), [false, true, true, true]);

    // Fornyelse låser opp igjen
    await webhook({ type: 'RENEWAL', app_user_id: coach.user.id, expiration_at_ms: in30 });
    assert.equal((await call('GET', `/api/athletes/${athletes[3].id}/summary`, null, coach.token)).status, 200);

    // Admin kan gi og fjerne Pro, men bare for coach-kontoer
    const admin = (await reg('admin', 'folger')).data;
    assert.equal((await call('POST', `/api/admin/users/${coach.user.id}/pro`, { days: 0 }, coach.token)).status, 403);
    assert.equal((await call('POST', `/api/admin/users/${fam.user.id}/pro`, { days: 30 }, admin.token)).status, 400);
    assert.equal((await call('POST', `/api/admin/users/${coach.user.id}/pro`, { days: 0 }, admin.token)).status, 200);
    assert.equal((await call('GET', '/api/me', null, coach.token)).data.user.pro, false);
    assert.equal((await call('POST', `/api/admin/users/${coach.user.id}/pro`, { days: 365 }, admin.token)).status, 200);
    assert.equal((await call('GET', '/api/me', null, coach.token)).data.user.pro, true);

    // CORS: mobilappens opprinnelse godtas, andre ikke
    let pre = await fetch(base + '/api/me', { method: 'OPTIONS', headers: { Origin: 'capacitor://localhost', 'Access-Control-Request-Method': 'GET' } });
    assert.equal(pre.status, 204);
    assert.equal(pre.headers.get('access-control-allow-origin'), 'capacitor://localhost');
    pre = await fetch(base + '/api/me', { headers: { Origin: 'https://ond.example' } });
    assert.equal(pre.headers.get('access-control-allow-origin'), null);

    console.log('ok - coach-rolle, gratisgrenser, Pro via webhook, utløp og fornyelse, admin-tildeling, CORS');
  } finally {
    server.close();
  }
}

run().then(() => console.log('\nCoach-tester bestått')).catch((e) => {
  console.error(e);
  process.exit(1);
});
