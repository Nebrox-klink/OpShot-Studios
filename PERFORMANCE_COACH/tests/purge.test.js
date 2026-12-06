// Kjør med: node PERFORMANCE_COACH/tests/purge.test.js
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');

async function run() {
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-test-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'sjef' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  async function call(method, p, body, token) {
    const res = await fetch(base + p, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  }
  const reg = async (username) => (await call('POST', '/api/register', { username, name: username, password: 'lang-nok-passord', role: 'utover', consent: true })).data;
  try {
    const sjef = await reg('sjef');
    const kari = await reg('kari');
    await reg('ola');
    // Bare moderator, og krever bekreftelse
    assert.equal((await call('POST', '/api/admin/purge', { confirm: 'SLETT' }, kari.token)).status, 403);
    assert.equal((await call('POST', '/api/admin/purge', {}, sjef.token)).status, 400);
    const r = await call('POST', '/api/admin/purge', { confirm: 'SLETT' }, sjef.token);
    assert.equal(r.status, 200);
    assert.deepEqual(r.data, { deleted: 2, kept: 1 });
    // Gamle økter virker ikke, og innlogging gir beskjed om å lage ny bruker
    assert.equal((await call('GET', '/api/me', null, kari.token)).status, 401);
    const login = await call('POST', '/api/login', { username: 'kari', password: 'lang-nok-passord' });
    assert.equal(login.status, 410);
    assert.match(login.data.error, /Lag en ny bruker/);
    // Ukjent brukernavn gir vanlig feil, moderatoren kan fortsatt logge inn
    assert.equal((await call('POST', '/api/login', { username: 'ukjent', password: 'x' })).status, 401);
    assert.equal((await call('POST', '/api/login', { username: 'sjef', password: 'lang-nok-passord' })).status, 200);
    // Brukernavnet kan tas på nytt, og da logger man inn som vanlig
    assert.ok((await reg('kari')).token);
    assert.equal((await call('POST', '/api/login', { username: 'kari', password: 'lang-nok-passord' })).status, 200);
    assert.ok(!JSON.stringify(JSON.parse(fs.readFileSync(dataFile, 'utf8')).purged).includes('ola'), 'brukernavn lagres bare som hash');
    console.log('ok - moderator nullstiller appen, slettede brukere får beskjed om å lage ny bruker');
  } finally { server.close(); }
}
run().then(() => console.log('\nNullstilling-tester bestått')).catch((e) => { console.error(e); process.exit(1); });
