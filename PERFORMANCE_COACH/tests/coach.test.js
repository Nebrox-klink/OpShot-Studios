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
  const server = createServer({ dataFile, signupCode: '', admins: 'admin,moderator', webhookAuth: 'Bearer hemmelig-webhook' });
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
    assert.equal(coach.user.tier, 'free');
    assert.equal(coach.user.limit, 0);

    // Uten Coaching kan coachen ikke følge noen
    let r = await connect(athletes[0], coach.token);
    assert.equal(r.status, 402);
    assert.equal(r.data.code, 'upgrade_required');
    assert.match(r.data.error, /Coaching/);

    // Familie finnes ikke lenger: registreres som utøver og kan ikke følge andre
    const fam = (await reg('mamma', 'folger')).data;
    assert.equal(fam.user.role, 'utover');
    assert.equal((await connect(athletes[0], fam.token)).status, 403);
    assert.equal((await call('GET', '/api/me', null, athletes[0].token)).data.user.tier, 'free');

    // Moderator (admin): alt en utøver og en coach kan, med Coaching inkludert
    const mod = (await reg('moderator', 'utover')).data;
    assert.equal(mod.user.moderator, true);
    assert.equal(mod.user.tier, 'coaching');
    assert.equal(mod.user.limit, null);
    assert.equal((await call('PUT', '/api/data', { version: 1, sessions: [], checkins: [] }, mod.token)).status, 200, 'lagrer egne data');
    assert.equal((await connect(athletes[1], mod.token)).status, 201, 'følger utøvere');
    assert.equal((await call('GET', `/api/athletes/${athletes[1].id}/summary`, null, mod.token)).status, 200);
    r = await call('POST', `/api/athletes/${athletes[1].id}/plan`, { date: '2026-12-07', kind: 'trening', title: 'Fra moderator' }, mod.token);
    assert.equal(r.status, 201, 'skriver i utøverens plan som coach');
    assert.equal((await connect(mod, coach.token)).status, 402, 'kan selv bli fulgt (coachen mangler Coaching)');
    const modInvite = await call('POST', '/api/invites', null, mod.token);
    assert.equal(modInvite.status, 201, 'kan lage invitasjonskode som utøver');
    await call('DELETE', `/api/links/${(await call('GET', '/api/links', null, mod.token)).data.asFollower[0].id}`, null, mod.token);

    // Webhook: feil hemmelighet avvises
    assert.equal((await webhook({ type: 'INITIAL_PURCHASE', app_user_id: coach.user.id }, 'Bearer feil')).status, 401);
    const in30 = Date.now() + 30 * 24 * 3600 * 1000;

    // Pro for en utøver (19,90)
    await webhook({ type: 'INITIAL_PURCHASE', app_user_id: athletes[3].id, product_id: 'pro_monthly', entitlement_ids: ['pro'], expiration_at_ms: in30 });
    r = await call('GET', '/api/me', null, athletes[3].token);
    assert.equal(r.data.user.tier, 'pro');
    assert.equal(r.data.user.coaching, false);

    // Coaching for coachen (39,90)
    assert.equal((await webhook({ type: 'INITIAL_PURCHASE', app_user_id: coach.user.id, product_id: 'coaching_monthly', entitlement_ids: ['coaching'], expiration_at_ms: in30 })).status, 200);
    r = await call('GET', '/api/me', null, coach.token);
    assert.equal(r.data.user.tier, 'coaching');
    assert.equal(r.data.user.pro, true, 'Coaching inkluderer Pro');
    assert.equal(r.data.user.limit, null, 'ingen grense med Coaching');
    for (let i = 0; i < 4; i++) assert.equal((await connect(athletes[i], coach.token)).status, 201);
    r = await call('GET', `/api/athletes/${athletes[3].id}/summary`, null, coach.token);
    assert.equal(r.status, 200);

    // Utøvere som følges av en coach med Coaching får Pro inkludert
    r = await call('GET', '/api/me', null, athletes[0].token);
    assert.equal(r.data.user.tier, 'pro');
    assert.equal(r.data.user.proVia, 'trener');
    assert.equal((await call('PUT', '/api/data', { version: 1, sessions: [], checkins: [] }, athletes[0].token)).status, 200);

    // Ukjent bruker i webhook ignoreres uten feil
    assert.equal((await webhook({ type: 'RENEWAL', app_user_id: 'finnes-ikke', expiration_at_ms: in30 })).status, 200);
    // Kansellering beholder Coaching til utløp
    await webhook({ type: 'CANCELLATION', app_user_id: coach.user.id, product_id: 'coaching_monthly', expiration_at_ms: in30 });
    assert.equal((await call('GET', '/api/me', null, coach.token)).data.user.coaching, true);

    // Utløp: alle utøvere låses (slettes ikke), og utøverne mister Pro via coach
    await webhook({ type: 'EXPIRATION', app_user_id: coach.user.id, product_id: 'coaching_monthly', entitlement_ids: ['coaching'], expiration_at_ms: Date.now() - 1000 });
    r = await call('GET', '/api/me', null, coach.token);
    assert.equal(r.data.user.tier, 'free');
    assert.equal((await call('GET', `/api/athletes/${athletes[0].id}/summary`, null, coach.token)).status, 402);
    r = await call('GET', '/api/links', null, coach.token);
    assert.equal(r.data.asFollower.length, 4);
    assert.deepEqual(r.data.asFollower.map((l) => l.locked), [true, true, true, true]);
    assert.equal((await call('GET', '/api/me', null, athletes[0].token)).data.user.tier, 'free');
    assert.equal((await call('GET', '/api/me', null, athletes[3].token)).data.user.tier, 'pro', 'eget Pro beholdes');

    // Fornyelse låser opp igjen
    await webhook({ type: 'RENEWAL', app_user_id: coach.user.id, product_id: 'coaching_monthly', expiration_at_ms: in30 });
    assert.equal((await call('GET', `/api/athletes/${athletes[3].id}/summary`, null, coach.token)).status, 200);

    // Oppgradering fra Pro til Coaching (PRODUCT_CHANGE med nytt produkt)
    await webhook({ type: 'PRODUCT_CHANGE', app_user_id: athletes[3].id, product_id: 'pro_monthly', new_product_id: 'coaching_monthly', expiration_at_ms: in30 });
    assert.equal((await call('GET', '/api/me', null, athletes[3].token)).data.user.coaching, true);

    // Admin kan gi og fjerne Pro og Coaching
    const admin = (await reg('admin', 'utover')).data;
    assert.equal((await call('POST', `/api/admin/users/${coach.user.id}/pro`, { days: 0 }, coach.token)).status, 403);
    assert.equal((await call('POST', `/api/admin/users/${coach.user.id}/pro`, { days: 0 }, admin.token)).status, 200);
    assert.equal((await call('GET', '/api/me', null, coach.token)).data.user.coaching, false);
    r = await call('POST', `/api/admin/users/${coach.user.id}/pro`, { days: 365 }, admin.token);
    assert.equal(r.data.plan, 'coaching', 'coach-kontoer får Coaching som standard');
    r = await call('POST', `/api/admin/users/${fam.user.id}/pro`, { plan: 'pro', days: 30 }, admin.token);
    assert.equal(r.data.tier, 'pro');

    // Moderator endrer rolle og utnevner nye moderatorer
    assert.equal((await call('POST', `/api/admin/users/${fam.user.id}/role`, { role: 'coach' }, coach.token)).status, 403);
    r = await call('POST', `/api/admin/users/${fam.user.id}/role`, { role: 'coach' }, admin.token);
    assert.equal(r.data.user.role, 'coach');
    assert.equal((await call('POST', `/api/admin/users/${fam.user.id}/role`, { role: 'sjef' }, admin.token)).status, 400);
    await call('POST', `/api/admin/users/${fam.user.id}/role`, { role: 'utover' }, admin.token);
    r = await call('POST', `/api/admin/users/${fam.user.id}/role`, { moderator: true }, admin.token);
    assert.equal(r.data.user.moderator, true);
    assert.equal(r.data.user.tier, 'coaching', 'moderator har alt inkludert');
    assert.equal((await call('GET', '/api/admin/users', null, fam.token)).status, 200, 'ny moderator ser brukerlisten');
    assert.equal((await call('POST', `/api/admin/users/${admin.user.id}/role`, { moderator: false }, fam.token)).status, 400, 'fast moderator fra PC_ADMINS');
    assert.equal((await call('POST', `/api/admin/users/${fam.user.id}/role`, { moderator: false }, fam.token)).status, 400, 'ikke fjerne seg selv');
    r = await call('POST', `/api/admin/users/${fam.user.id}/role`, { moderator: false }, admin.token);
    assert.equal(r.data.user.moderator, false);
    assert.equal((await call('GET', '/api/admin/users', null, fam.token)).status, 403);
    const list = (await call('GET', '/api/admin/users', null, admin.token)).data.users;
    assert.equal(list.find((x) => x.id === admin.user.id).fixedModerator, true);

    // CORS: mobilappens opprinnelse godtas, andre ikke
    let pre = await fetch(base + '/api/me', { method: 'OPTIONS', headers: { Origin: 'capacitor://localhost', 'Access-Control-Request-Method': 'GET' } });
    assert.equal(pre.status, 204);
    assert.equal(pre.headers.get('access-control-allow-origin'), 'capacitor://localhost');
    pre = await fetch(base + '/api/me', { headers: { Origin: 'https://ond.example' } });
    assert.equal(pre.headers.get('access-control-allow-origin'), null);

    console.log('ok - Gratis/Pro/Coaching, Pro via coach, webhook, utløp og fornyelse, oppgradering, admin-tildeling, CORS');
  } finally {
    server.close();
  }
}

run().then(() => console.log('\nCoach-tester bestått')).catch((e) => {
  console.error(e);
  process.exit(1);
});
