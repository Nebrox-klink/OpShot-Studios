// Kjør med: node PERFORMANCE_COACH/tests/api.test.js
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');
const PC = require('../app/model.js');

async function run() {
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-test-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'sjef' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;

  async function call(method, p, body, token) {
    const res = await fetch(base + p, {
      method,
      headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    return { status: res.status, data };
  }

  try {
    // Registrering og validering
    let r = await call('POST', '/api/register', { username: 'a', name: 'X', password: 'lang-nok-passord', role: 'utover', consent: true });
    assert.equal(r.status, 400, 'for kort brukernavn');
    r = await call('POST', '/api/register', { username: 'kari', name: 'Kari', password: 'kort', role: 'utover', consent: true });
    assert.equal(r.status, 400, 'for kort passord');
    r = await call('POST', '/api/register', { username: 'kari', name: 'Kari', password: 'lang-nok-passord', role: 'utover', consent: true });
    assert.equal(r.status, 201);
    const athleteToken = r.data.token;
    assert.equal(r.data.user.role, 'utover');
    const tanteToken = r.data.token;
    r = await call('POST', '/api/register', { username: 'kari', name: 'Annen', password: 'lang-nok-passord', role: 'utover', consent: true });
    assert.equal(r.status, 409, 'duplikat brukernavn');

    // Følger-konto
    // Coach-konto (følger) og admin
    r = await call('POST', '/api/register', { username: 'pappa', name: 'Pappa', password: 'lang-nok-passord', role: 'coach', consent: true });
    const followerToken = r.data.token;
    const followerId = r.data.user.id;
    r = await call('POST', '/api/register', { username: 'sjef', name: 'Sjef', password: 'lang-nok-passord', role: 'utover', consent: true });
    const adminToken = r.data.token;
    // Rollen «Familie» finnes ikke lenger: blir utøver
    r = await call('POST', '/api/register', { username: 'tante', name: 'Tante', password: 'lang-nok-passord', role: 'folger', consent: true });
    assert.equal(r.data.user.role, 'utover');
    assert.equal((await call('POST', '/api/links/accept', { code: 'ABCDEF12' }, r.data.token)).status, 403, 'utøvere kan ikke følge andre');
    await call('POST', `/api/admin/users/${followerId}/pro`, { plan: 'coaching', days: 30 }, adminToken);

    // Innlogging, feil passord og ikke-innlogget
    r = await call('POST', '/api/login', { username: 'kari', password: 'feil-passord-her' });
    assert.equal(r.status, 401);
    r = await call('POST', '/api/login', { username: 'kari', password: 'lang-nok-passord' });
    assert.equal(r.status, 200);
    assert.equal((await call('GET', '/api/me')).status, 401);
    const me = await call('GET', '/api/me', null, athleteToken);
    assert.equal(me.data.user.username, 'kari');

    // Synk av data
    let d = await call('GET', '/api/data', null, athleteToken);
    assert.equal(d.data.state, null, 'ingen data ennå');
    const state = PC.makeDemo(PC.dayKey(new Date()));
    // Gratis lagrer loggingen på serveren
    r = await call('PUT', '/api/data', state, athleteToken);
    assert.equal(r.status, 200);
    assert.equal(me.data.user.tier, 'free');
    // Gratis har ikke AI
    assert.equal((await call('POST', '/api/ai/insight', {}, athleteToken)).status, 402);
    // Toppidrettsutøver: eget nivå med full AI
    r = await call('POST', `/api/admin/users/${me.data.user.id}/pro`, { plan: 'topp', days: 30 }, adminToken);
    assert.equal(r.data.tier, 'topp');
    assert.equal((await call('GET', '/api/me', null, athleteToken)).data.user.ai, 'full');
    await call('POST', `/api/admin/users/${me.data.user.id}/pro`, { plan: 'topp', days: 0 }, adminToken);
    r = await call('POST', `/api/admin/users/${me.data.user.id}/pro`, { plan: 'pro', days: 30 }, adminToken);
    assert.equal(r.data.tier, 'pro');
    r = await call('PUT', '/api/data', state, athleteToken);
    assert.equal(r.status, 200);
    d = await call('GET', '/api/data', null, athleteToken);
    assert.equal(d.data.state.sessions.length, state.sessions.length);
    r = await call('PUT', '/api/data', { version: 2 }, athleteToken);
    assert.equal(r.status, 400, 'ugyldig struktur avvises');

    // Følger kan ikke lage kode, og ser ikke data før godkjenning
    r = await call('POST', '/api/invites', null, followerToken);
    assert.equal(r.status, 403);
    r = await call('POST', '/api/invites', null, athleteToken);
    assert.equal(r.status, 201);
    const code = r.data.code;
    r = await call('POST', '/api/links/accept', { code: 'FEIL1234' }, followerToken);
    assert.equal(r.status, 404, 'ugyldig kode');
    r = await call('POST', '/api/links/accept', { code }, followerToken);
    assert.equal(r.status, 201);
    const linkId = r.data.link.id;
    r = await call('POST', '/api/links/accept', { code }, followerToken);
    assert.equal(r.status, 404, 'kode kan brukes en gang');

    r = await call('GET', `/api/athletes/${athleteToken && me.data.user.id}/summary`, null, followerToken);
    assert.equal(r.status, 403, 'pending gir ingen tilgang');

    // Utøveren ser forespørselen og godkjenner
    r = await call('GET', '/api/links', null, athleteToken);
    assert.equal(r.data.asAthlete[0].status, 'pending');
    assert.equal(r.data.asAthlete[0].person, 'Pappa');
    r = await call('POST', `/api/links/${linkId}/approve`, null, followerToken);
    assert.equal(r.status, 403, 'følger kan ikke godkjenne selv');
    r = await call('POST', `/api/links/${linkId}/approve`, null, athleteToken);
    assert.equal(r.status, 200);

    // Nå har følgeren tilgang til sammendrag, men ikke til rådata
    r = await call('GET', `/api/athletes/${me.data.user.id}/summary`, null, followerToken);
    assert.equal(r.status, 200);
    assert.ok(['rød', 'gul', 'grønn', 'ukjent'].includes(r.data.summary.traffic));
    assert.equal(r.data.summary.name, 'Kari');
    assert.equal(r.data.summary.checkins, undefined);
    assert.ok(!('notes' in r.data.summary));
    // Søvn og puls fra siste innsjekk vises som tall, uten notat.
    assert.equal(typeof r.data.summary.vitals.hrv, 'number');
    assert.equal(typeof r.data.summary.vitals.restingHr, 'number');
    assert.equal(r.data.summary.vitals.fromHealth, false);
    assert.ok(!('note' in r.data.summary.vitals));
    assert.equal((await call('GET', '/api/data', null, followerToken)).data.state, null);

    // Utøveren kan fjerne tilgangen
    r = await call('DELETE', `/api/links/${linkId}`, null, athleteToken);
    assert.equal(r.status, 200);
    r = await call('GET', `/api/athletes/${me.data.user.id}/summary`, null, followerToken);
    assert.equal(r.status, 403, 'etter fjerning er tilgangen borte');

    // Utloggning ugyldiggjør token
    await call('POST', '/api/logout', null, athleteToken);
    assert.equal((await call('GET', '/api/me', null, athleteToken)).status, 401);

    // Statisk filserving og path-traversering
    const idx = await fetch(base + '/');
    assert.equal(idx.status, 200);
    assert.match(await idx.text(), /Tenata/);
    const trav = await fetch(base + '/..%2Fserver%2Fserver.js');
    assert.notEqual(trav.status, 200);

    // Foreldre: egen kode og kobling. Gir foreldrevisning og påminnelse, ikke coachens tilgang.
    {
      const kari = (await call('POST', '/api/login', { username: 'kari', password: 'lang-nok-passord' })).data;
      const tante = (await call('POST', '/api/login', { username: 'tante', password: 'lang-nok-passord' })).data.token || tanteToken;
      const inv = (await call('POST', '/api/parent-invites', null, kari.token)).data;
      assert.ok(inv.code);
      assert.equal((await call('POST', '/api/links/accept', { code: inv.code }, followerToken)).status, 400, 'foreldrekode gir ikke coachtilgang');
      const acc = await call('POST', '/api/parents/accept', { code: inv.code }, tante);
      assert.equal(acc.status, 201);
      const lid = acc.data.link.id;
      assert.equal((await call('GET', `/api/parents/${lid}/view`, null, tante)).status, 403, 'venter på godkjenning');
      assert.equal((await call('POST', `/api/parents/${lid}/approve`, null, tante)).status, 403, 'bare barnet godkjenner');
      assert.equal((await call('POST', `/api/parents/${lid}/approve`, null, kari.token)).status, 200);
      const v = await call('GET', `/api/parents/${lid}/view`, null, tante);
      assert.equal(v.status, 200);
      assert.ok(v.data.view.load && v.data.view.food && Array.isArray(v.data.view.recovery));
      assert.ok(!('weighIns' in v.data.view) && !('checkin' in v.data.view), 'ingen vekt eller notater');
      assert.equal((await call('GET', `/api/athletes/${kari.user.id}/summary`, null, tante)).status, 403, 'ingen coachtilgang');
      assert.equal((await call('POST', `/api/parents/${lid}/remind`, null, tante)).status, 200);
      assert.equal((await call('POST', `/api/parents/${lid}/remind`, null, tante)).status, 429, 'høyst én påminnelse hver andre time');
      assert.equal((await call('DELETE', `/api/parents/${lid}`, null, kari.token)).status, 200);
      assert.equal((await call('GET', `/api/parents/${lid}/view`, null, tante)).status, 404);
    }

    // Persistens: ny server på samme fil finner brukerne
    const again = createServer({ dataFile });
    assert.equal(again.db.users.length, 4);

    // Gamle familiekontoer blir utøvere, og koblingene deres fjernes
    const raw = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    const old = raw.users.find((u) => u.username === 'tante');
    old.role = 'folger';
    raw.links.push({ id: 'gammel', athleteId: me.data.user.id, followerId: old.id, status: 'approved', createdAt: new Date().toISOString() });
    fs.writeFileSync(dataFile, JSON.stringify(raw));
    const migrated = createServer({ dataFile });
    assert.equal(migrated.db.users.find((u) => u.username === 'tante').role, 'utover');
    assert.ok(!migrated.db.links.some((l) => l.id === 'gammel'));

    // Moderator: feilaktige matoppføringer (f.eks. 7000 kcal fra et matbilde) kan slettes eller rettes,
    // og rettingen holder selv om telefonen senere sender en eldre kopi.
    const kariTok = (await call('POST', '/api/login', { username: 'kari', password: 'lang-nok-passord' })).data.token;
    assert.ok(kariTok, 'kari logger inn');
    const d0 = new Date().toISOString().slice(0, 10);
    const foodState = (foods) => ({ version: 1, athlete: { name: 'Kari' }, sessions: [], checkins: [], foods });
    const bad = { id: 'f-bad', date: d0, meal: 'middag', name: 'Kylling og ris', grams: 5000, n: { kcal: 140, prot: 10 } };
    const big = { id: 'f-big', date: d0, meal: 'lunsj', name: 'Pasta', grams: 2000, n: { kcal: 150 } };
    const ok = { id: 'f-ok', date: d0, meal: 'frokost', name: 'Havregryn', grams: 60, n: { kcal: 370 } };
    await call('PUT', '/api/data', foodState([bad, big, ok]), kariTok);
    assert.equal((await call('GET', '/api/admin/food-check', null, kariTok)).status, 403, 'bare moderator');
    let fc = await call('GET', '/api/admin/food-check?min=2000', null, adminToken);
    assert.deepEqual(fc.data.rows.map((x) => [x.id, x.kcal]), [['f-bad', 7000], ['f-big', 3000]]);
    const kariId = fc.data.rows[0].userId;
    assert.equal((await call('POST', '/api/admin/food-check', { userId: kariId, id: 'f-bad', action: 'delete' }, adminToken)).status, 200);
    assert.equal((await call('POST', '/api/admin/food-check', { userId: kariId, id: 'f-big', action: 'kcal', kcal: 750 }, adminToken)).status, 200);
    let st = (await call('GET', '/api/data', null, kariTok)).data.state;
    assert.deepEqual(st.foods.map((x) => x.id), ['f-big', 'f-ok']);
    assert.equal(st.foods[0].grams, 500, '750 kcal / 150 per 100 g');
    // Telefonen sender den gamle kopien: rettingen gjelder fortsatt
    await call('PUT', '/api/data', foodState([bad, big, ok]), kariTok);
    st = (await call('GET', '/api/data', null, kariTok)).data.state;
    assert.deepEqual(st.foods.map((x) => [x.id, x.grams]), [['f-big', 500], ['f-ok', 60]]);
    assert.equal((await call('GET', '/api/admin/food-check?min=2000', null, adminToken)).data.rows.length, 0);
    // Mine retter: én porsjon på 7000 kcal slettes, en rett på 2400 kcal per porsjon skaleres til 600.
    const dBad = { id: 'd-bad', name: 'Kylling og ris', servings: 1, totalG: 5000, n: { kcal: 140 }, ingredients: [{ name: 'ris', grams: 4000 }, { name: 'kylling', grams: 1000 }], updatedAt: 1 };
    const dBig = { id: 'd-big', name: 'Lasagne', servings: 2, totalG: 3200, n: { kcal: 150 }, ingredients: [{ name: 'lasagne', grams: 3200 }], updatedAt: 1 };
    const dOk = { id: 'd-ok', name: 'Smoothie', servings: 1, totalG: 300, n: { kcal: 60 }, ingredients: [], updatedAt: 1 };
    const withDishes = Object.assign(foodState([ok]), { dishes: [dBad, dBig, dOk], foodRecent: [{ id: 'dish:d-bad', name: 'Kylling og ris', portions: [] }, { id: 'dish:d-big', name: 'Lasagne', portions: [{ name: 'porsjon (1/2)', g: 1600 }] }] });
    await call('PUT', '/api/data', withDishes, kariTok);
    fc = await call('GET', '/api/admin/food-check?min=2000', null, adminToken);
    assert.deepEqual(fc.data.rows.map((x) => [x.type, x.id, x.kcal]), [['dish', 'd-bad', 7000], ['dish', 'd-big', 2400]]);
    assert.equal((await call('POST', '/api/admin/food-check', { type: 'dish', userId: kariId, id: 'd-bad', action: 'delete' }, adminToken)).status, 200);
    assert.equal((await call('POST', '/api/admin/food-check', { type: 'dish', userId: kariId, id: 'd-big', action: 'kcal', kcal: 600 }, adminToken)).status, 200);
    const chk = async () => {
      const s2 = (await call('GET', '/api/data', null, kariTok)).data.state;
      assert.deepEqual(s2.dishes.map((x) => x.id), ['d-big', 'd-ok']);
      assert.equal(s2.dishes[0].totalG, 800, '4 ganger mindre'); assert.equal(s2.dishes[0].ingredients[0].grams, 800);
      assert.deepEqual(s2.foodRecent.map((x) => x.id), ['dish:d-big']); assert.equal(s2.foodRecent[0].portions[0].g, 400);
    };
    await chk();
    await call('PUT', '/api/data', withDishes, kariTok); // gammel kopi fra telefonen
    await chk();
    // Endrer brukeren retten selv etterpå, får endringen stå.
    await call('PUT', '/api/data', Object.assign(foodState([ok]), { dishes: [Object.assign({}, dBig, { totalG: 1000, updatedAt: Date.now() + 1000 })] }), kariTok);
    assert.equal((await call('GET', '/api/data', null, kariTok)).data.state.dishes[0].totalG, 1000);


    console.log('ok - API-flyt: registrering, innlogging, synk, invitasjon, godkjenning, tilgang, utlogging');
    console.log('ok - statisk filserving og persistens');
  } finally {
    server.close();
  }
}

run().then(() => console.log('\nAPI-tester bestått')).catch((e) => {
  console.error(e);
  process.exit(1);
});
