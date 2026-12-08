// Kjør med: node PERFORMANCE_COACH/tests/deploy.test.js
// Tester det som trengs når appen ligger åpent på internett:
// familiekode, admin-nullstilling av passord, passordbytte, helsesjekk og ødelagt datafil.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');

async function run() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-deploy-'));
  const dataFile = path.join(dir, 'db.json');
  const server = createServer({ dataFile, signupCode: 'familie-2026', admins: 'storebror' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;

  async function call(method, p, body, token) {
    const res = await fetch(base + p, {
      method,
      headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    return { status: res.status, data: await res.json().catch(() => ({})), headers: res.headers };
  }
  const reg = (username, role, signupCode) =>
    call('POST', '/api/register', { username, name: username, password: 'lang-nok-passord', role, signupCode, consent: true });

  try {
    // Helsesjekk sier at familiekode kreves
    let r = await call('GET', '/api/health');
    assert.equal(r.status, 200);
    assert.equal(r.data.signupCodeRequired, true);

    // Familiekode
    assert.equal((await reg('fremmed', 'utover')).status, 403, 'uten kode');
    assert.equal((await reg('fremmed', 'utover', 'feil')).status, 403, 'feil kode');
    r = await reg('storebror', 'folger', 'familie-2026');
    assert.equal(r.status, 201);
    const adminToken = r.data.token;
    assert.equal(r.data.user.admin, true);
    r = await reg('lillebror', 'utover', ' familie-2026 ');
    assert.equal(r.status, 201, 'mellomrom rundt koden tåles');
    const kidToken = r.data.token;
    const kidId = r.data.user.id;
    assert.equal(r.data.user.admin, false);

    // Bare admin ser brukerlisten og kan nullstille
    assert.equal((await call('GET', '/api/admin/users', null, kidToken)).status, 403);
    r = await call('GET', '/api/admin/users', null, adminToken);
    assert.equal(r.data.users.length, 2);
    assert.ok(!('hash' in r.data.users[0]) && !('salt' in r.data.users[0]), 'ingen passorddata i listen');
    assert.equal((await call('POST', `/api/admin/users/${kidId}/reset`, null, kidToken)).status, 403);

    r = await call('POST', `/api/admin/users/${kidId}/reset`, null, adminToken);
    assert.equal(r.status, 200);
    const temp = r.data.password;
    assert.match(temp, /^[a-z2-9]{10}$/);
    assert.equal((await call('GET', '/api/me', null, kidToken)).status, 401, 'gamle innlogginger avsluttes');
    assert.equal((await call('POST', '/api/login', { username: 'lillebror', password: 'lang-nok-passord' })).status, 401);
    r = await call('POST', '/api/login', { username: 'lillebror', password: temp });
    assert.equal(r.status, 200);
    assert.equal(r.data.user.mustChangePassword, true);
    const kid2 = r.data.token;

    // Passordbytte
    assert.equal((await call('POST', '/api/password', { oldPassword: 'feil', newPassword: 'nytt-passord-1' }, kid2)).status, 401);
    assert.equal((await call('POST', '/api/password', { oldPassword: temp, newPassword: 'kort' }, kid2)).status, 400);
    r = await call('POST', '/api/password', { oldPassword: temp, newPassword: 'nytt-passord-1' }, kid2);
    assert.equal(r.status, 200);
    assert.equal(r.data.user.mustChangePassword, false);
    assert.equal((await call('GET', '/api/me', null, kid2)).status, 200, 'denne enheten forblir innlogget');
    assert.equal((await call('POST', '/api/login', { username: 'lillebror', password: 'nytt-passord-1' })).status, 200);

    // Sletting av konto fjerner bruker, data, innlogginger og koblinger
    const kidState = { version: 1, sessions: [], checkins: [], tests: [], injuries: [], goals: [] };
    assert.equal((await call('PUT', '/api/data', kidState, kid2)).status, 200, 'gratis lagrer loggingen');
    await call('POST', `/api/admin/users/${(await call('GET', '/api/me', null, kid2)).data.user.id}/pro`, { plan: 'pro', days: 30 }, adminToken);
    assert.equal((await call('PUT', '/api/data', kidState, kid2)).status, 200);
    const inv = await call('POST', '/api/invites', null, kid2);
    assert.equal((await call('POST', '/api/links/accept', { code: inv.data.code }, adminToken)).status, 201);
    assert.equal((await call('DELETE', '/api/account', { password: 'feil' }, kid2)).status, 401);
    assert.equal((await call('DELETE', '/api/account', { password: 'nytt-passord-1' }, kid2)).status, 200);
    assert.equal((await call('GET', '/api/me', null, kid2)).status, 401);
    assert.equal(server.db.users.some((u) => u.username === 'lillebror'), false);
    assert.equal(server.db.data[kidId], undefined);
    assert.equal(server.db.links.length, 0);
    r = await call('GET', '/api/links', null, adminToken);
    assert.equal(r.data.asFollower.length, 0, 'følgeren ser ikke lenger utøveren');
    const onDisk = fs.readFileSync(dataFile, 'utf8');
    assert.ok(!onDisk.includes('lillebror') && !onDisk.includes(kidId), 'borte fra filen også');

    // Sikkerhetshoder på statiske filer
    const page = await fetch(base + '/', { headers: { 'X-Forwarded-Proto': 'https' } });
    assert.equal(page.headers.get('x-content-type-options'), 'nosniff');
    assert.ok(page.headers.get('content-security-policy'));
    assert.ok(page.headers.get('strict-transport-security'));

    // Ødelagt datafil stopper oppstart i stedet for å bli overskrevet
    const broken = path.join(dir, 'broken.json');
    fs.writeFileSync(broken, '{"users": [');
    assert.throws(() => createServer({ dataFile: broken }), /Kan ikke lese/);
    assert.equal(fs.readFileSync(broken, 'utf8'), '{"users": [', 'filen er urørt');

    // Uten familiekode er registrering åpen (lokal bruk)
    const open = createServer({ dataFile: path.join(dir, 'open.json'), signupCode: '' });
    await new Promise((res) => open.listen(0, '127.0.0.1', res));
    const o = await fetch(`http://127.0.0.1:${open.address().port}/api/register`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'lokal', name: 'Lokal', password: 'lang-nok-passord', consent: true }),
    });
    assert.equal(o.status, 201);
    open.close();

    console.log('ok - familiekode, admin-nullstilling, passordbytte, sikkerhetshoder, ødelagt datafil');
  } finally {
    server.close();
  }
}

run().then(() => console.log('\nDeploy-tester bestått')).catch((e) => {
  console.error(e);
  process.exit(1);
});
