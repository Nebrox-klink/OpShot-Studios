// Kjør med: node PERFORMANCE_COACH/tests/social.test.js
// Sosialt: profil, følge, feed og heia. Bare treningsdata deles.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');
const PC = require('../app/model.js');
const SO = require('../server/social.js');

function unit() {
  const today = '2026-12-10';
  const state = {
    sessions: [
      { id: 'a', date: '2026-12-09', type: 'styrke', minutes: 60, rpe: 7, note: 'Hemmelig notat' },
      { id: 'b', date: '2026-12-01', type: 'Løping', minutes: 45, rpe: 5, hr: { avg: 150, max: 180, series: [1, 2] } },
      { id: 'c', date: '2025-01-01', type: 'styrke', minutes: 30, rpe: 5 },
    ],
    tests: [
      { id: 't1', date: '2026-11-01', test: 'cmj', value: 38 },
      { id: 't2', date: '2026-12-08', test: 'cmj', value: 40 },
      { id: 't3', date: '2026-12-09', test: 'sprint10', value: 1.8 },
    ],
    checkins: [{ date: '2026-12-09', stress: 1, mood: 1, note: 'privat' }],
  };
  const posts = SO.postsOf(state, SO.DEFAULT_SHARE, today);
  assert.equal(posts[0].date, '2026-12-09');
  assert.ok(!JSON.stringify(posts).includes('Hemmelig'), 'notater deles ikke');
  assert.ok(!JSON.stringify(posts).includes('series'), 'pulsserien deles ikke');
  assert.ok(!posts.some((x) => x.id === 's:c'), 'gamle økter er ikke med');
  const cmj = posts.find((x) => x.id === 't:t2');
  assert.equal(cmj.pr, true); assert.equal(cmj.delta, 2);
  assert.equal(posts.find((x) => x.id === 's:a').load, 420);
  assert.equal(posts.find((x) => x.id === 's:b').hrAvg, 150);
  assert.equal(SO.postsOf(state, { sessions: false, tests: true }, today).filter((x) => x.kind === 'okt').length, 0);

  const st = SO.statsOf(state, SO.DEFAULT_SHARE, today);
  assert.equal(st.activity.weeks.length, 12);
  assert.ok(st.bests.some((b) => b.test === 'cmj' && b.value === 40 && b.change === 2));
  assert.ok(!('checkins' in st) && !JSON.stringify(st).includes('stress'));
  assert.equal(SO.activityLevel(200).label, 'Høy');
  assert.equal(SO.activityLevel(30).key, 'lav');

  const p = SO.cleanProfile({ on: true, bio: '  Hei  ', share: { tests: false, tull: true } }, null);
  assert.deepEqual(p, { on: true, private: true, bio: 'Hei', share: { sessions: true, tests: false, activity: true } });
  assert.equal(SO.cleanProfile({ private: false }, p).private, true, 'alle følgere må godkjennes');
  console.log('ok - innlegg, tall og profil');
}

async function api() {
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-so-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'sjef' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, p, body, token) => {
    const res = await fetch(base + p, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  };
  const reg = async (username) => (await call('POST', '/api/register', { username, name: username, password: 'lang-nok-passord', role: 'utover', consent: true })).data;
  try {
    const kari = await reg('kari');
    const ola = await reg('ola');
    const per = await reg('perpaa');
    const admin = await reg('sjef');
    await call('POST', `/api/admin/users/${kari.user.id}/pro`, { plan: 'pro', days: 30 }, admin.token);
    const today = PC.dayKey(new Date());
    const state = PC.makeDemo(today);
    state.sessions[state.sessions.length - 1].note = 'Vondt i kneet, privat';
    assert.equal((await call('PUT', '/api/data', state, kari.token)).status, 200);

    // Profilen er på fra start, og nye brukere får forslag til venner.
    assert.equal((await call('GET', '/api/social/me', null, ola.token)).data.profile.fresh, true);
    assert.ok((await call('GET', '/api/social/users', null, ola.token)).data.users.some((x) => x.id === kari.user.id), 'forslag');
    // Slått av: finnes ikke, og kan ikke følge andre.
    await call('PUT', '/api/social/me', { on: false }, kari.token);
    await call('PUT', '/api/social/me', { on: false }, ola.token);
    assert.equal((await call('GET', '/api/social/users?q=kari', null, ola.token)).data.users.length, 0);
    assert.equal((await call('POST', `/api/social/follow/${kari.user.id}`, null, ola.token)).status, 409, 'må slå på egen profil først');
    await call('PUT', '/api/social/me', { on: true }, kari.token);
    await call('PUT', '/api/social/me', { on: true }, ola.token);
    assert.equal((await call('GET', '/api/social/me', null, ola.token)).data.profile.fresh, false);
    assert.equal((await call('GET', '/api/social/users?q=kar', null, ola.token)).data.users[0].id, kari.user.id);

    // Forespørsel som må godtas, ingen innlegg før godkjenning.
    let r = await call('GET', `/api/social/users/${kari.user.id}`, null, ola.token);
    assert.equal(r.data.profile.visible, false);
    assert.equal(r.data.profile.posts, undefined);
    r = await call('POST', `/api/social/follow/${kari.user.id}`, null, ola.token);
    assert.equal(r.data.status, 'pending');
    assert.equal((await call('GET', '/api/social/feed', null, ola.token)).data.posts.length, 0);
    const me = (await call('GET', '/api/social/me', null, kari.token)).data;
    assert.equal(me.requests.length, 1);
    const notes = (await call('GET', '/api/notifications', null, kari.token)).data.items;
    assert.ok(notes.some((n) => n.type === 'follow-req'));
    assert.equal((await call('POST', `/api/social/requests/${me.requests[0].id}/approve`, null, kari.token)).status, 200);

    // Feed og profil med treningsdata, uten innsjekk og notater.
    r = await call('GET', '/api/social/feed', null, ola.token);
    assert.ok(r.data.posts.length > 5);
    assert.equal(r.data.posts[0].owner.id, kari.user.id);
    const raw = JSON.stringify(r.data);
    assert.ok(!raw.includes('Vondt i kneet') && !raw.includes('sleepHours') && !raw.includes('stress'), 'ikke personlige data');
    r = await call('GET', `/api/social/users/${kari.user.id}`, null, ola.token);
    assert.equal(r.data.profile.visible, true);
    assert.ok(r.data.profile.stats.activity.level);
    assert.ok(r.data.profile.stats.bests.length);

    // Heia: av og på, og eieren varsles.
    const post = r.data.profile.posts[0];
    r = await call('POST', '/api/social/kudos', { owner: kari.user.id, post: post.id }, ola.token);
    assert.deepEqual(r.data, { kudos: 1, mine: true });
    assert.ok((await call('GET', '/api/notifications', null, kari.token)).data.items.some((n) => n.type === 'kudos'));
    r = await call('GET', '/api/social/feed', null, ola.token);
    assert.equal(r.data.posts.find((x) => x.id === post.id).mine, true);
    assert.equal((await call('POST', '/api/social/kudos', { owner: kari.user.id, post: post.id }, ola.token)).data.kudos, 0);
    assert.equal((await call('POST', '/api/social/kudos', { owner: kari.user.id, post: post.id }, per.token)).status, 403, 'ikke følger');

    // Valg av hva som deles.
    await call('PUT', '/api/social/me', { share: { sessions: false } }, kari.token);
    r = await call('GET', '/api/social/feed', null, ola.token);
    assert.ok(r.data.posts.every((x) => x.kind === 'test'));

    // Også med private: false må forespørselen godtas. Fjerne følger og slå av profilen.
    await call('PUT', '/api/social/me', { on: true, private: false }, kari.token);
    await call('PUT', '/api/social/me', { on: true }, per.token);
    assert.equal((await call('POST', `/api/social/follow/${kari.user.id}`, null, per.token)).data.status, 'pending');
    assert.equal((await call('GET', `/api/social/users/${kari.user.id}`, null, per.token)).data.profile.visible, false);
    const rq = (await call('GET', '/api/social/me', null, kari.token)).data.requests.find((x) => x.user.id === per.user.id);
    await call('POST', `/api/social/requests/${rq.id}/approve`, null, kari.token);
    assert.equal((await call('GET', '/api/social/me', null, kari.token)).data.followers.length, 2);
    await call('DELETE', `/api/social/followers/${per.user.id}`, null, kari.token);
    assert.equal((await call('GET', '/api/social/me', null, kari.token)).data.followers.length, 1);
    await call('PUT', '/api/social/me', { on: false }, kari.token);
    assert.equal((await call('GET', `/api/social/users/${kari.user.id}`, null, ola.token)).status, 404);
    assert.equal((await call('GET', '/api/social/feed', null, ola.token)).data.posts.length, 0);

    // Sletting av konto fjerner følgere og heia.
    await call('PUT', '/api/social/me', { on: true }, kari.token);
    assert.equal((await call('DELETE', '/api/account', { password: 'lang-nok-passord' }, ola.token)).status, 200);
    assert.equal((await call('GET', '/api/social/me', null, kari.token)).data.followers.length, 0);
    console.log('ok - følge, feed og heia via API');
  } finally {
    server.close();
  }
}

// Feed: økter fra planen merkes, viser tittel, muskelgrupper, valgt visualisering og trygge bilder.
function feedExtras() {
  const ok = 'data:image/jpeg;base64,' + 'A'.repeat(100);
  const posts = SO.postsOf({ sessions: [
    { id: 'p', date: '2026-12-09', type: 'styrke', note: 'knebøy', minutes: 60, rpe: 8, feel: 4, planId: 'x', title: 'Bein', cover: 'intensitet', photo: ok },
    { id: 'q', date: '2026-12-08', type: 'Løping', minutes: 30, cover: 'ukjent', photo: 'javascript:alert(1)' },
  ] }, null, '2026-12-10');
  const [p, q] = posts;
  assert.equal(p.fromPlan, true); assert.equal(p.title, 'Bein'); assert.equal(p.feel, 4);
  assert.equal(p.cover, 'intensitet'); assert.equal(p.photo, ok); assert.equal(p.regions[0], 'lar');
  assert.equal(q.cover, undefined); assert.equal(q.photo, undefined); assert.equal(q.fromPlan, undefined);
  assert.ok(!('note' in p));
}

(async () => { unit(); feedExtras(); await api(); })().then(() => console.log('\nsocial: alle tester bestått')).catch((e) => { console.error(e); process.exit(1); });
