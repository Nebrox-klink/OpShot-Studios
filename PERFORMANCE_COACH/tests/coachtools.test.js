// Kjør med: node PERFORMANCE_COACH/tests/coachtools.test.js
// Coachens verktøy: justeringer, vurderinger, kosthold i sammendraget og forslag til justering.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');
const PC = require('../app/model.js');
const CT = require('../server/coachtools.js');

function unit() {
  // Sover nok, men lite overskudd og spiser for lite: kosthold foreslås først.
  let ins = CT.insightsOf({ avg: { sleepHours: 8, sleepQuality: 4, fatigue: 2, soreness: 3, stress: 4 },
    nutrition: { loggedDays: 5, avg: { kcal: 1800, prot: 90 }, goal: { kcal: 2800, prot: 140 } }, acwr: 1.0, nextWeekPlanned: 3 });
  assert.equal(ins[0].id, 'trott-sover');
  assert.deepEqual(ins[0].actions.slice(0, 2), ['food', 'load']);
  assert.match(ins[0].text, /64 % av målet/);
  assert.ok(ins.some((x) => x.id === 'protein'), 'lite protein');
  // Samme, men spiser nok og belastningen er høy: belastning foreslås først.
  ins = CT.insightsOf({ avg: { sleepHours: 8, fatigue: 2 }, nutrition: { loggedDays: 5, avg: { kcal: 2800, prot: 150 }, goal: { kcal: 2800, prot: 140 } }, acwr: 1.6 });
  assert.deepEqual(ins[0].actions.slice(0, 1), ['load']);
  assert.ok(ins.some((x) => x.id === 'acwr-hoy' && x.level === 'høy'));
  // Alt ser bra ut: ingen forslag.
  assert.deepEqual(CT.insightsOf({ avg: { sleepHours: 8, fatigue: 4, soreness: 4, stress: 4 }, acwr: 1.0, nextWeekPlanned: 4 }), []);
  assert.equal(CT.insightsOf({ avg: { sleepHours: 5.5 } })[0].id, 'sovn');

  // Rensing av justeringer.
  let s = CT.cleanSettings({ foodGoal: { kcal: 3000, prot: '160', carb: 380, fat: 90 }, load: { change: -20, maxRpe: 7 }, focus: '  Søvn og mat ', checkins: { weekly: true } }, {});
  assert.deepEqual(s.foodGoal, { kcal: 3000, prot: 160, carb: 380, fat: 90, note: '' });
  assert.equal(s.load.change, -20);
  assert.equal(s.focus, 'Søvn og mat');
  assert.deepEqual(s.checkins, { weekly: true, monthly: false });
  s = CT.cleanSettings({ foodGoal: null, load: { change: 0 } }, s);
  assert.equal(s.foodGoal, undefined, 'null fjerner målet');
  assert.equal(s.load, undefined, 'tom belastning fjernes');
  assert.equal(s.focus, 'Søvn og mat', 'andre felt beholdes');
  assert.equal(CT.cleanSettings({ foodGoal: { kcal: 50000 } }, {}).foodGoal.kcal, 8000, 'grenser');

  // Vurdering: uke settes til mandag.
  const a = CT.cleanAssessment({ kind: 'uke', period: '2026-12-10', ratings: { progresjon: 8, tull: 3, kosthold: 99 }, text: 'Bra uke' });
  assert.equal(a.period, '2026-12-07');
  assert.deepEqual(a.ratings, { progresjon: 8, kosthold: 10 });
  assert.equal(CT.cleanAssessment({ kind: 'mnd', period: '2026-12' }).period, '2026-12');

  // Hva som venter: ukentlig oppfølging fra fredag.
  assert.equal(CT.dueOf({ checkins: { weekly: true } }, [], { reviews: [] }, '2026-12-11').athleteReview, true);
  assert.equal(CT.dueOf({ checkins: { weekly: true } }, [], { reviews: [] }, '2026-12-08').athleteReview, false, 'ikke før fredag');
  assert.equal(CT.dueOf({ checkins: { weekly: true } }, [], { reviews: [{ weekStart: '2026-12-07' }] }, '2026-12-11').athleteReview, false);
  assert.equal(CT.dueOf({ checkins: { monthly: true } }, [], {}, '2026-12-27').coachMonth, true);
  assert.equal(CT.dueOf({ checkins: { monthly: true } }, [{ kind: 'mnd', period: '2026-12' }], {}, '2026-12-27').coachMonth, false);
  console.log('ok - forslag, rensing og frister');
}

async function api() {
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-ct-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'sjef' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, p, body, token) => {
    const res = await fetch(base + p, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, data: await res.json().catch(() => ({})) };
  };
  const reg = async (username, role) => (await call('POST', '/api/register', { username, name: username, password: 'lang-nok-passord', role, consent: true })).data;
  try {
    const ath = await reg('kari', 'utover');
    const coach = await reg('trener', 'coach');
    const other = await reg('annen', 'coach');
    const admin = await reg('sjef', 'utover');
    await call('POST', `/api/admin/users/${coach.user.id}/pro`, { plan: 'coaching', days: 30 }, admin.token);
    await call('POST', `/api/admin/users/${ath.user.id}/pro`, { plan: 'pro', days: 30 }, admin.token);
    const inv = await call('POST', '/api/invites', null, ath.token);
    const link = await call('POST', '/api/links/accept', { code: inv.data.code }, coach.token);
    await call('POST', `/api/links/${link.data.link.id}/approve`, null, ath.token);

    // Utøverens data: sover nok, men lite overskudd, og spiser lite de siste dagene.
    const today = PC.dayKey(new Date());
    const state = PC.makeDemo(today);
    state.checkins = [];
    state.foods = [];
    Object.assign(state.athlete, { weightKg: 70, heightCm: 178, birthYear: 2000, sex: 'mann' });
    for (let i = 0; i < 6; i++) {
      const d = PC.addDays(today, -i);
      state.checkins.push({ id: 'c' + i, date: d, sleepHours: 8, sleepQuality: 4, fatigue: 2, soreness: 3, mood: 3, stress: 4 });
      if (i > 0) state.foods.push({ id: 'f' + i, date: d, meal: 'middag', name: 'Mat', grams: 100, n: { kcal: 1500, prot: 60, carb: 200, fat: 50 } });
    }
    assert.equal((await call('PUT', '/api/data', state, ath.token)).status, 200);

    const id = ath.user.id;
    assert.equal((await call('PUT', `/api/athletes/${id}/settings`, { focus: 'x' }, other.token)).status, 403, 'ikke koblet');
    assert.equal((await call('PUT', `/api/athletes/${id}/settings`, { focus: 'x' }, ath.token)).status, 403, 'utøveren kan ikke bruke coach-ruten på seg selv');

    let r = await call('GET', `/api/athletes/${id}/summary`, null, coach.token);
    const s = r.data.summary;
    assert.equal(s.avg.sleepHours, 8);
    assert.equal(s.avg.fatigue, 2);
    assert.equal(s.nutrition.loggedDays, 5);
    assert.equal(s.nutrition.avg.kcal, 1500);
    assert.ok(s.nutrition.goal && s.nutrition.goal.kcal > 1500, 'beregnet mål');
    assert.equal(s.insights[0].id, 'trott-sover');
    assert.equal(s.insights[0].actions[0], 'food');

    // Coachen setter kostholdsmål, belastning, fokus og ukentlig oppfølging.
    r = await call('PUT', `/api/athletes/${id}/settings`, { foodGoal: { kcal: 3000, prot: 150 }, load: { change: -20, maxRpe: 7 }, focus: 'Spis nok før trening', checkins: { weekly: true, monthly: true } }, coach.token);
    assert.equal(r.status, 200);
    assert.equal(r.data.settings.byName, 'trener');
    r = await call('GET', '/api/coach-settings', null, ath.token);
    assert.equal(r.data.settings.foodGoal.kcal, 3000);
    assert.equal(r.data.settings.load.maxRpe, 7);
    assert.equal(r.data.settings.focus, 'Spis nok før trening');
    const notes = await call('GET', '/api/notifications', null, ath.token);
    assert.ok(notes.data.items.some((n) => n.type === 'coach-set'), 'utøveren varsles');
    r = await call('GET', `/api/athletes/${id}/summary`, null, coach.token);
    assert.equal(r.data.summary.nutrition.goal.kcal, 3000);
    assert.equal(r.data.summary.nutrition.goalSource, 'coach');

    // Vurderinger: ny, samme periode oppdateres, utøveren ser dem, bare egne kan slettes.
    r = await call('POST', `/api/athletes/${id}/assessments`, { kind: 'uke', period: today, ratings: { progresjon: 7 }, text: 'God innsats' }, coach.token);
    assert.equal(r.status, 201);
    const aid = r.data.assessment.id;
    r = await call('POST', `/api/athletes/${id}/assessments`, { kind: 'uke', period: today, ratings: { progresjon: 8 }, text: 'Enda bedre' }, coach.token);
    assert.equal(r.status, 200, 'samme uke oppdateres');
    assert.equal(r.data.assessment.id, aid);
    assert.equal((await call('POST', `/api/athletes/${id}/assessments`, { kind: 'uke', period: today }, coach.token)).status, 400, 'tom vurdering');
    r = await call('GET', '/api/coach-settings', null, ath.token);
    assert.equal(r.data.assessments.length, 1);
    assert.equal(r.data.assessments[0].text, 'Enda bedre');
    assert.equal(r.data.due.coachWeek, false);
    assert.equal((await call('DELETE', `/api/athletes/${id}/assessments/${aid}`, null, coach.token)).status, 200);
    assert.equal((await call('GET', `/api/athletes/${id}/assessments`, null, coach.token)).data.assessments.length, 0);

    // Når koblingen fjernes, ser ikke utøveren lenger justeringene.
    await call('DELETE', `/api/links/${link.data.link.id}`, null, ath.token);
    r = await call('GET', '/api/coach-settings', null, ath.token);
    assert.deepEqual(r.data.settings, {});
    console.log('ok - justeringer, vurderinger og kosthold via API');
  } finally {
    server.close();
  }
}

(async () => { unit(); await api(); })().then(() => console.log('\ncoachtools: alle tester bestått')).catch((e) => { console.error(e); process.exit(1); });
