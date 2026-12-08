// Kjør med: node PERFORMANCE_COACH/tests/template.test.js
// Ukesmaler: lagre, hente, gi nytt navn, slette, grenser, gratis/Pro og sletting av konto.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');

async function run() {
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-tpl-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'sjef' });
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

  try {
    const ath = await reg('emma', 'utover');
    const admin = await reg('sjef', 'utover');
    const week = [
      { day: 0, kind: 'trening', title: 'Styrke', time: '17:00', minutes: 60, rpe: 7, sessionType: 'styrke' },
      { day: 2, kind: 'maltid', title: 'Frokost', details: 'Havregrøt' },
      { day: 6, kind: 'restitusjon', title: 'Hviledag' },
    ];
    assert.equal((await call('GET', '/api/templates')).status, 401);
    assert.deepEqual((await call('GET', '/api/templates', null, ath.token)).data, { templates: [] });
    // Gratis lagrer ikke
    let r = await call('POST', '/api/templates', { name: 'Grunnuke', items: week }, ath.token);
    assert.equal(r.status, 402);
    await call('POST', `/api/admin/users/${ath.user.id}/pro`, { plan: 'pro', days: 30 }, admin.token);

    r = await call('POST', '/api/templates', { name: 'Grunnuke', items: week }, ath.token);
    assert.equal(r.status, 201);
    const tpl = r.data.template;
    assert.equal(tpl.items.length, 3);
    assert.deepEqual(tpl.items.map((x) => x.day), [0, 2, 6]);
    assert.equal(tpl.items[0].minutes, 60);
    assert.ok(!('date' in tpl.items[0]));
    assert.equal(tpl.items[1].details, 'Havregrøt');

    // Validering
    assert.equal((await call('POST', '/api/templates', { name: '', items: week }, ath.token)).status, 400);
    assert.equal((await call('POST', '/api/templates', { name: 'x', items: [] }, ath.token)).status, 400);
    assert.equal((await call('POST', '/api/templates', { name: 'x', items: [{ day: 7, title: 'a' }] }, ath.token)).status, 400);
    assert.equal((await call('POST', '/api/templates', { name: 'x', items: [{ day: 1, title: '' }] }, ath.token)).status, 400);
    assert.equal((await call('POST', '/api/templates', { name: 'x', items: [{ day: 1, title: 'a', kind: 'fest' }] }, ath.token)).status, 400);
    assert.equal((await call('POST', '/api/templates', { name: 'x', items: Array.from({ length: 301 }, () => ({ day: 1, title: 'a' })) }, ath.token)).status, 400);

    // Økt, dag og fire uker
    r = await call('POST', '/api/templates', { name: 'Intervaller', span: 'okt', items: [{ day: 0, title: '4x4', kind: 'trening' }] }, ath.token);
    assert.equal(r.status, 201); assert.equal(r.data.template.span, 'okt');
    assert.equal((await call('POST', '/api/templates', { name: 'x', span: 'dag', items: [{ day: 1, title: 'a' }] }, ath.token)).status, 400, 'dagmal har bare dag 0');
    r = await call('POST', '/api/templates', { name: 'Oppkjøring', span: 'maned', items: [{ day: 0, title: 'a' }, { day: 27, title: 'b' }] }, ath.token);
    assert.equal(r.status, 201); assert.equal(r.data.template.span, 'maned');
    assert.equal((await call('POST', '/api/templates', { name: 'x', span: 'maned', items: [{ day: 28, title: 'a' }] }, ath.token)).status, 400);
    assert.equal(tpl.span, 'uke', 'uten span er det en ukesmal');
    for (const t of (await call('GET', '/api/templates', null, ath.token)).data.templates.filter((x) => x.id !== tpl.id)) await call('DELETE', `/api/templates/${t.id}`, null, ath.token);

    // Gi nytt navn og hent
    r = await call('PATCH', `/api/templates/${tpl.id}`, { name: 'Konkurranseuke' }, ath.token);
    assert.equal(r.data.template.name, 'Konkurranseuke');
    r = await call('GET', '/api/templates', null, ath.token);
    assert.deepEqual(r.data.templates.map((x) => x.name), ['Konkurranseuke']);

    // Andre ser ikke malen og kan ikke slette den
    assert.deepEqual((await call('GET', '/api/templates', null, admin.token)).data.templates, []);
    assert.equal((await call('DELETE', `/api/templates/${tpl.id}`, null, admin.token)).status, 404);

    // Grense på antall maler
    for (let i = 1; i < 30; i++) assert.equal((await call('POST', '/api/templates', { name: 'm' + i, items: week }, ath.token)).status, 201);
    assert.equal((await call('POST', '/api/templates', { name: 'for mange', items: week }, ath.token)).status, 400);

    // Sletting
    assert.equal((await call('DELETE', `/api/templates/${tpl.id}`, null, ath.token)).status, 200);
    assert.equal((await call('GET', '/api/templates', null, ath.token)).data.templates.length, 29);

    // Persistens og sletting av konto
    assert.equal(createServer({ dataFile }).db.templates[ath.user.id].length, 29);
    await call('DELETE', '/api/account', { password: 'lang-nok-passord' }, ath.token);
    assert.equal(server.db.templates[ath.user.id], undefined);

    console.log('ok - ukesmaler: lagre, validering, nytt navn, tilgang, grense, sletting, persistens');
  } finally {
    server.close();
  }
}

run().then(() => console.log('\nMal-tester bestått')).catch((e) => { console.error(e); process.exit(1); });
