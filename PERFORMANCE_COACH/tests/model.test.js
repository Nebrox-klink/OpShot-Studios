// Kjør med: node PERFORMANCE_COACH/tests/model.test.js
'use strict';
const assert = require('node:assert/strict');
const PC = require('../app/model.js');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log('ok -', name);
}

test('dayKey og addDays arbeider på lokale datoer', () => {
  assert.equal(PC.dayKey('2026-12-03'), '2026-12-03');
  assert.equal(PC.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(PC.addDays('2026-03-01', -1), '2026-02-28');
  assert.deepEqual(PC.dayRange('2026-12-03', 3), ['2026-12-01', '2026-12-02', '2026-12-03']);
  assert.equal(PC.daysBetween('2026-12-03', '2026-12-06'), 3);
});

test('sessionLoad = RPE × minutter, tåler manglende felt', () => {
  assert.equal(PC.sessionLoad({ rpe: 7, minutes: 60 }), 420);
  assert.equal(PC.sessionLoad({ rpe: null, minutes: 60 }), 0);
  assert.equal(PC.sessionLoad({ rpe: 5 }), 0);
});

test('konstant belastning gir ACWR ≈ 1 og optimal sone', () => {
  const loads = new Array(56).fill(300);
  const a = PC.acwr(loads);
  assert.equal(a.ratio, 1);
  assert.equal(a.zone, 'optimal');
});

test('plutselig økning gir ACWR over 1,5', () => {
  const loads = new Array(49).fill(100).concat(new Array(7).fill(600));
  const a = PC.acwr(loads);
  assert.ok(a.ratio > 1.5, `ratio ${a.ratio}`);
  assert.equal(a.zone, 'høy');
});

test('ingen belastning gir ukjent ACWR', () => {
  const a = PC.acwr(new Array(56).fill(0));
  assert.equal(a.ratio, null);
  assert.equal(a.zone, 'ukjent');
});

test('monotoni er null ved null variasjon, ellers mean/sd', () => {
  assert.equal(PC.monotony([100, 100, 100, 100, 100, 100, 100]).monotony, null);
  // Jevn belastning gir høy monotoni, en enkelt topp gir lav monotoni.
  const flat = PC.monotony([100, 101, 99, 100, 100, 101, 99]);
  assert.equal(flat.weekLoad, 700);
  assert.ok(flat.monotony > 2, `flat ${flat.monotony}`);
  const spike = PC.monotony([0, 0, 0, 0, 0, 0, 700]);
  assert.ok(spike.monotony < 1, `spike ${spike.monotony}`);
});

test('beredskap: alle felt best gir 100, dårligst gir 20', () => {
  const best = PC.readiness({ sleepHours: 9, sleepQuality: 5, fatigue: 5, soreness: 5, mood: 5, stress: 5 }, null);
  assert.equal(best.score, 100);
  const worst = PC.readiness({ sleepHours: 3, sleepQuality: 1, fatigue: 1, soreness: 1, mood: 1, stress: 1 }, null);
  assert.equal(worst.score, 20);
  assert.equal(PC.readiness({}, null), null);
});

test('HRV-fall på over 20 % trekker 15 poeng', () => {
  const r = PC.readiness({ sleepQuality: 5, fatigue: 5, soreness: 5, mood: 5, stress: 5, hrv: 70 }, 100);
  assert.equal(r.adj, -15);
  assert.equal(r.score, 85);
});

test('trafikklys: smerte og beredskap prioriteres', () => {
  assert.equal(PC.traffic({ readiness: 90, maxPain: 0, ratio: 1 }), 'grønn');
  assert.equal(PC.traffic({ readiness: 55, maxPain: 0, ratio: 1 }), 'gul');
  assert.equal(PC.traffic({ readiness: 90, maxPain: 7, ratio: 1 }), 'rød');
  assert.equal(PC.traffic({ readiness: 90, maxPain: 0, ratio: 1.6 }), 'gul');
  assert.equal(PC.traffic({ readiness: null, maxPain: null, ratio: null }), 'ukjent');
});

test('vektkutt: risiko følger terskler', () => {
  const ok = PC.weightStatus([{ date: '2026-12-01', kg: 80 }, { date: '2026-12-03', kg: 79 }], 79, 3);
  assert.equal(ok.risk, 'ok');
  const high = PC.weightStatus([{ date: '2026-12-01', kg: 80 }, { date: '2026-12-03', kg: 80 }], 76, 2);
  assert.equal(high.risk, 'høy');
  const passed = PC.weightStatus([{ date: '2026-12-03', kg: 80 }], 79, 0);
  assert.equal(passed.risk, 'høy');
  assert.equal(PC.weightStatus([], 79, 3), null);
});

test('testDelta tar hensyn til retning', () => {
  const sprint = [{ date: '2026-01-01', value: 1.8 }, { date: '2026-02-01', value: 1.75 }];
  assert.equal(PC.testDelta(sprint, false).better, true);
  const cmj = [{ date: '2026-01-01', value: 36 }, { date: '2026-02-01', value: 34 }];
  assert.equal(PC.testDelta(cmj, true).better, false);
});

test('demodata gir gyldig tilstand for i dag', () => {
  const demo = PC.makeDemo('2026-12-03');
  assert.equal(demo.checkins.length, 42);
  const S = PC.computeState(demo, '2026-12-03');
  assert.equal(S.today, '2026-12-03');
  assert.ok(['rød', 'gul', 'grønn'].includes(S.traffic));
  assert.ok(S.recs.length >= 1);
  assert.equal(S.phase.id, 'akkumulering');
  assert.equal(S.readinessTrend.length, 14);
});

test('computeState med tom tilstand gir ukjent trafikklys og fallback-tekst', () => {
  const S = PC.computeState({ athlete: {}, sessions: [], checkins: [], injuries: [] }, '2026-12-03');
  assert.equal(S.traffic, 'ukjent');
  assert.equal(S.recs[0], 'Ingen varsler i dag.');
});

test('ACWR vises først når første økt er minst 21 dager gammel', () => {
  const today = '2026-12-03';
  const fresh = { athlete: {}, injuries: [], checkins: [], sessions: [{ id: 'a', date: '2026-11-28', type: 'styrke', minutes: 60, rpe: 7 }] };
  assert.equal(PC.computeState(fresh, today).load.ratio, null);
  const old = { athlete: {}, injuries: [], checkins: [], sessions: [{ id: 'a', date: '2026-11-01', type: 'styrke', minutes: 60, rpe: 7 }] };
  assert.notEqual(PC.computeState(old, today).load.ratio, null);
});

test('computeState tåler smerte i feil format (fra eldre eller ødelagte data)', () => {
  const today = '2026-12-03';
  const bad = { athlete: {}, sessions: [], injuries: [], checkins: [{ date: today, sleepHours: 8, sleepQuality: 4, fatigue: 4, soreness: 4, mood: 4, stress: 4, pain: { kne: 8 } }] };
  assert.doesNotThrow(() => PC.computeState(bad, today));
  const ok = { athlete: {}, sessions: [], injuries: [], checkins: [{ date: today, sleepHours: 8, sleepQuality: 4, fatigue: 4, soreness: 4, mood: 4, stress: 4, pain: [{ area: 'kne', score: 8 }] }] };
  assert.equal(PC.computeState(ok, today).traffic, 'rød');
});

test('hvilepuls 5+ slag over normalen trekker poeng', () => {
  const c = { sleepQuality: 5, fatigue: 5, soreness: 5, mood: 5, stress: 5 };
  assert.equal(PC.readiness(Object.assign({ restingHr: 50 }, c), null, 48).score, 100);
  assert.equal(PC.readiness(Object.assign({ restingHr: 54 }, c), null, 48).adj, -5);
  assert.equal(PC.readiness(Object.assign({ restingHr: 60 }, c), null, 48).adj, -10);
  // HRV og hvilepuls trekkes sammen.
  assert.equal(PC.readiness(Object.assign({ restingHr: 60, hrv: 70 }, c), 100, 48).score, 75);
  const today = '2026-12-04';
  const prev = [1, 2, 3].map((i) => ({ date: PC.addDays(today, -i), sleepQuality: 5, fatigue: 5, soreness: 5, mood: 5, stress: 5, restingHr: 48 }));
  const st = { athlete: {}, sessions: [], injuries: [], checkins: prev.concat({ date: today, sleepQuality: 5, fatigue: 5, soreness: 5, mood: 5, stress: 5, restingHr: 59 }) };
  assert.equal(PC.computeState(st, today).readiness.score, 90);
});

test('Apple Helse: søvn slås sammen og teller bare sovende faser', () => {
  const key = '2026-12-04';
  const iso = (d, h, m) => new Date(2026, 11, d, h, m || 0).toISOString();
  const samples = [
    { sleepState: 'inBed', startDate: iso(3, 22, 30), endDate: iso(4, 7) },
    // Klokke med faser
    { sleepState: 'asleep', startDate: iso(3, 23), endDate: iso(4, 6, 30), stages: [
      { stage: 'core', startDate: iso(3, 23), endDate: iso(4, 1) },
      { stage: 'deep', startDate: iso(4, 1), endDate: iso(4, 2) },
      { stage: 'awake', startDate: iso(4, 2), endDate: iso(4, 2, 30) },
      { stage: 'rem', startDate: iso(4, 2, 30), endDate: iso(4, 6, 30) },
    ] },
    // Telefonen registrerer delvis samme natt
    { sleepState: 'asleep', startDate: iso(3, 23, 30), endDate: iso(4, 3) },
    // Middagslur dagen før teller ikke
    { sleepState: 'asleep', startDate: iso(3, 13), endDate: iso(3, 14) },
  ];
  // 'core' er ikke en kjent fase, men telefonens periode dekker 23:30–03:00.
  // Sovende: 23:30–02:00 (telefon + deep) og 02:00–02:30 (telefon) og 02:30–06:30 (rem) = 7 t.
  assert.equal(PC.sleepHoursFrom(samples, key), 7);
  assert.equal(PC.sleepHoursFrom([], key), null);
  assert.equal(PC.sleepHoursFrom([{ sleepState: 'awake', startDate: iso(3, 23), endDate: iso(4, 7) }], key), null);
});

test('Apple Helse: HRV-snitt, siste hvilepuls og vekt', () => {
  const key = '2026-12-04';
  const iso = (d, h) => new Date(2026, 11, d, h).toISOString();
  const hrv = [{ value: 60, startDate: iso(4, 2) }, { value: 70, startDate: iso(4, 5) }, { value: 20, startDate: iso(2, 5) }];
  assert.equal(PC.averageFrom(hrv, key, new Date(2026, 11, 4, 9)), 65);
  const rhr = [{ value: 52, startDate: iso(3, 8) }, { value: 49, startDate: iso(4, 8) }];
  assert.equal(PC.latestFrom(rhr, key, 1), 49);
  assert.equal(PC.latestFrom([{ value: 80, startDate: iso(1, 8) }], key, 1), null);
});

test('Apple Helse: treningsøkter blir forslag uten duplikater', () => {
  const w = [
    { platformId: 'a', workoutType: 'running', duration: 2520, startDate: new Date(2026, 11, 3, 17).toISOString(), totalDistance: 8040, sourceName: 'Apple Watch' },
    { platformId: 'b', workoutType: 'traditionalStrengthTraining', duration: 3600, startDate: new Date(2026, 11, 4, 7).toISOString() },
    { platformId: 'c', workoutType: 'walking', duration: 120, startDate: new Date(2026, 11, 4, 8).toISOString() },
    { platformId: 'd', workoutType: 'boxing', duration: 1800, startDate: new Date(2026, 11, 2, 18).toISOString() },
  ];
  const s = PC.workoutToSession(w[0]);
  assert.deepEqual([s.type, s.minutes, s.date, s.label, s.km], ['kondisjon', 42, '2026-12-03', 'Løping', 8]);
  const p = PC.pendingWorkouts(w, [{ healthId: 'b' }], ['d']);
  assert.deepEqual(p.map((x) => x.healthId), ['a']);
  assert.equal(PC.workoutToSession({ workoutType: 'curling', duration: 600, startDate: w[0].startDate }).type, 'kondisjon');
});

test('Form: kort sikt, lang sikt og samlet', () => {
  const demo = PC.makeDemo('2026-12-03');
  const F = PC.computeState(demo, '2026-12-03').form;
  for (const k of ['short', 'long', 'total']) assert.ok(F[k] >= 0 && F[k] <= 100, k + ' ' + F[k]);
  assert.equal(F.total, Math.round(F.short * 0.6 + F.long * 0.4));
  assert.equal(F.weeks.length, 12);
  assert.equal(F.weekStarts.length, 12);
  assert.equal(F.acute7, F.weeks[11]);
  const w = PC.FORM_WEIGHTS; assert.ok(Math.abs(w.capacity + w.consistency + w.readiness + w.sleep - 1) < 1e-9);
  // Uten innsjekk i dag: ingen kort sikt, samlet = lang sikt
  const noToday = { ...demo, checkins: demo.checkins.filter((c) => c.date !== '2026-12-03') };
  const G = PC.computeState(noToday, '2026-12-03').form;
  assert.equal(G.short, null);
  assert.equal(G.total, G.long);
  // Rask opptrapping siste uke trekker ned dagsformen
  const spike = { ...demo, sessions: demo.sessions.concat([0, 1, 2, 3].map((i) => ({ id: 'x' + i, date: '2026-12-0' + (i ? i : 3), type: 'styrke', minutes: 120, rpe: 9 }))) };
  const H = PC.computeState(spike, '2026-12-03').form;
  assert.ok(H.ratio > F.ratio);
  if (H.ratio > 1.3) assert.ok(H.penalty < 0);
  // Tom tilstand
  const E = PC.computeState({ sessions: [], checkins: [], injuries: [], tests: [], athlete: {} }, '2026-12-03').form;
  assert.equal(E.total, null);
});

test('idrett og mål styrer protein og karbo', () => {
  const base = { weightKg: 80, heightCm: 180, birthYear: 1995, sex: 'mann', sessions: [], checkins: [] };
  const days = ['2026-11-20', '2026-11-22', '2026-11-24', '2026-11-26', '2026-11-28', '2026-11-30', '2026-12-01', '2026-12-02'];
  const sess = days.map((d, i) => ({ id: 's' + i, date: d, type: 'utholdenhet', minutes: 90, rpe: 6 }));
  const lift = PC.energyNeeds({ ...base, sport: 'styrketrening', goal: 'styrke', sessions: sess }, '2026-12-03');
  const mma = PC.energyNeeds({ ...base, sport: 'mma', goal: 'utholdenhet', sessions: sess }, '2026-12-03');
  assert.equal(lift.protPerKg, 2);
  assert.ok(mma.carbPerKg > lift.carbPerKg, 'kampsport med utholdenhetsmål får mer karbo');
  assert.ok(lift.protPerKg > mma.protPerKg);
  assert.equal(PC.goalOf({ sport: 'maraton' }), 'utholdenhet');
  assert.equal(PC.sportOf('finnes-ikke').kind, 'mosjon');
  assert.ok(PC.searchSports('hyrox').includes('hyrox'));
  assert.ok(PC.searchSports('maraton').length > 0);
});

test('weekEnergy: mer energi og karbohydrater på treningsdager, protein likt', () => {
  const p = { weightKg: 70, heightCm: 178, birthYear: 1996, sex: 'mann', activity: 'lav', sport: 'loping', sessions: [], checkins: [] };
  const days = ['2026-12-07', '2026-12-08', '2026-12-09'].map((date, i) => ({ date, sessions: i === 0 ? [] : i === 1 ? [{ minutes: 50, rpe: 6 }] : [{ minutes: 60, rpe: 7 }, { minutes: 45, rpe: 5 }] }));
  const w = PC.weekEnergy(p, days);
  const [rest, one, two] = w.days;
  assert.ok(one.kcal > rest.kcal && two.kcal > one.kcal);
  assert.ok(one.carb > rest.carb && two.carb > one.carb);
  assert.equal(rest.prot, two.prot);
  assert.equal(two.sessions, 2);
  assert.equal(PC.weekEnergy({}, days), null);
});

test('weekEnergy: ingen underskudd ved tegn på lav energitilgjengelighet', () => {
  const base = { weightKg: 60, heightCm: 168, birthYear: 1998, sex: 'kvinne', activity: 'lav', sport: 'loping', goal: 'vektned', sessions: [], checkins: [] };
  const days = [{ date: '2026-12-07', sessions: [] }];
  const cut = PC.weekEnergy(base, days);
  const safe = PC.weekEnergy(Object.assign({}, base, { profileAnswers: { 'energi.spisemindre': 2 } }), days);
  assert.equal(safe.need.lowEA, true);
  assert.ok(safe.days[0].kcal > cut.days[0].kcal);
});

test('intakeReminder: varsler om karbohydrater på treningsdag', () => {
  const target = { kcal: 3000, prot: 110, carb: 420, fat: 80, sessions: 1 };
  assert.equal(PC.intakeReminder({}, target, 10, { logged: false }).key, 'log');
  const r = PC.intakeReminder({ kcal: 900, prot: 70, carb: 90, fat: 30 }, target, 16, { logged: true });
  assert.equal(r.key, 'carb');
  assert.equal(r.carb, 330);
  assert.equal(PC.intakeReminder({ kcal: 2900, prot: 105, carb: 400, fat: 78 }, target, 20, { logged: true }).key, 'ok');
});

test('kartlegging: tallsvar gir samme skala, egne svar blir med til coachen', () => {
  const q = (d, id) => PC.PROFILE.find((x) => x.id === d).qs.find((x) => x.id === id);
  assert.equal(PC.profileNumIndex(q('sovn', 'timer'), 8.5), 0);
  assert.equal(PC.profileNumIndex(q('sovn', 'timer'), 7), 1);
  assert.equal(PC.profileNumIndex(q('sovn', 'timer'), 6), 2);
  assert.equal(PC.profileNumIndex(q('sovn', 'sovne'), 15), 0);
  assert.equal(PC.profileNumIndex(q('sovn', 'sovne'), 45), 2);
  assert.equal(PC.profileNumIndex(q('kropp', 'skade'), 3), 2);
  const d = PC.profileDetails({ 'sovn.timer': 1 }, { 'sovn.timer': 7.5 }, { 'kropp.vondt': 'Ankel' }, {});
  assert.deepEqual(d.map((x) => x.a), ['Ankel', '7,5 timer']);
  assert.equal(d[0].own, true);
});

test('vektplan: trygt tempo, gulv for energi, ingen underskudd for unge', () => {
  const a = PC.weightPlan({ weightKg: 80, targetKg: 75, days: 120, maintenance: 2600, bmr: 1750 });
  assert.equal(a.dir, 'ned');
  assert.equal(a.paces.moderat.pct, 0.5);
  assert.equal(a.pace, 'moderat');
  assert.ok(a.kcal < 2600 && a.kcal >= a.floor);
  assert.ok(a.paces.rask.pct <= 1);
  assert.equal(a.curve[0], 80);
  assert.equal(a.curve[a.curve.length - 1], 75);
  const b = PC.weightPlan({ weightKg: 80, targetKg: 75, days: 14, maintenance: 2600, bmr: 1750 });
  assert.equal(b.tooSoon, true);
  assert.ok(b.earliestDays > 14);
  const c = PC.weightPlan({ weightKg: 60, targetKg: 55, maintenance: 1900, bmr: 1350, age: 15 });
  assert.equal(c.blocked, 'ung');
  assert.equal(c.kcal, 1900);
  const d = PC.weightPlan({ weightKg: 70, targetKg: 74, maintenance: 2600, bmr: 1650, pace: 'rask' });
  assert.equal(d.dir, 'opp');
  assert.ok(d.kcal > 2600 && d.kcal <= 3100);
  assert.equal(PC.weightPlan({ weightKg: 70, targetKg: 70.1, maintenance: 2400 }).dir, 'hold');
  assert.equal(PC.weightPlan({ weightKg: 70 }), null);
});

test('programimport: uker, dager og øvelser fra tekst', () => {
  const txt = 'Mitt program\nUke 1\nMandag – Bein\n1. Knebøy 4x6 @ 75%\n- Rumensk markløft 3 x 8, 60 kg\nPlanke 3 x 45 sek\nOnsdag\nBenkpress 4x6 pause 2 min\n4x4 intervaller\nUke 2\nDag 1\nKnebøy 5 sett à 5\nDag 2\nLøping 30 min rolig\nHold farten jevn';
  const p = PC.parseProgram(txt);
  assert.equal(p.title, 'Mitt program');
  assert.equal(p.weeks.length, 2);
  assert.equal(p.sessions, 4);
  const m = p.weeks[0].sessions[0];
  assert.equal(m.day, 0); assert.equal(m.title, 'Bein');
  assert.deepEqual([m.exercises[0].name, m.exercises[0].sets, m.exercises[0].reps, m.exercises[0].load], ['Knebøy', 4, '6', '75%']);
  assert.equal(m.exercises[1].load, '60 kg');
  assert.equal(m.exercises[2].reps, '45 s');
  const o = p.weeks[0].sessions[1];
  assert.equal(o.exercises[0].rest, 120);
  assert.equal(o.exercises[1].name, 'Intervaller');
  assert.equal(p.weeks[1].sessions[0].exercises[0].sets, 5);
  assert.equal(p.weeks[1].sessions[1].exercises[0].minutes, 30);
  assert.deepEqual(p.weeks[1].sessions[1].notes, ['Hold farten jevn']);
  const s = PC.scheduleProgram(p, '2026-12-14', [1, 3]);
  assert.deepEqual(s.map((x) => x.date), ['2026-12-14', '2026-12-16', '2026-12-22', '2026-12-24']);
  assert.equal(PC.parseProgram('').sessions, 0);
  // Tabell fra PDF: navn og dosering på hver sin linje, overskriftsrester, og en begrunnelse som ikke er en økt.
  const tb = PC.parseProgram('Dag 1 Akselerasjon\nKode Kategori Øvelse Dosering &\nA1 Broad jump\n4 x 3-5\nA2 Skaterhopp\nReps per side 3 x 3-4\nB1 Hang clean 4 x 5-6\nBegrunnelse\nDag 2 i malen er hvile.');
  assert.equal(tb.sessions, 1, 'begrunnelsen blir ikke en egen økt');
  assert.deepEqual(tb.weeks[0].sessions[0].exercises.map((e) => e.name + ' ' + e.sets + 'x' + e.reps), ['Broad jump 4x3-5', 'Skaterhopp 3x3-4', 'Hang clean 4x5-6']);
  // Ekte tabell-PDF (kode, kategori, øvelse, dosering, begrunnelse i hver sin kolonne, brutt over flere linjer).
  const rows = PC.parseProgram('Økt 1: Akselerasjon og bakside\nlår\nKode Kategori Øvelse\nDosering &\npause\nA1 Horisontal kraft Heavy sled push eller\nBroad jump / Bounds\n3–4 × 3–5 reps\neller 10–15 m\nPause: 90–120\nsek\nBygger horisontal kraftvektor.\nB1 Heng (proksimal\nbakside lår &\nsete)\nRumenske markløft\n(RDL) med stang eller\nmanualer\n3–4 × 5–6 reps\nRPE 7–8\nHøy mekanisk spenning.\nC1 Utfall / splittbøy Bulgarsk utfall\n3 × 5–6 reps per\nbein\nUnilateral kraftutvikling.\nØkt 1 Page 1 of 2');
  assert.equal(rows.sessions, 1);
  assert.equal(rows.weeks[0].sessions[0].title, 'Akselerasjon og bakside lår');
  assert.deepEqual(rows.weeks[0].sessions[0].exercises.map((e) => [e.name, e.sets + 'x' + e.reps, e.load, e.rest]),
    [['Heavy sled push', '4x3-5', '', 90], ['Rumenske markløft (RDL) med stang', '4x5-6', 'RPE 7–8', null], ['Bulgarsk utfall', '3x5-6', '', null]]);
});

test('signaler: alle svar samles og påvirker form, råd og ernæring', () => {
  const t = '2026-12-07';
  const st = {
    athlete: { weightKg: 75, heightCm: 180, birthYear: 1995, sex: 'mann', goal: 'vektned', activity: 'lav' },
    sessions: [{ id: 'a', date: '2026-12-05', type: 'styrke', minutes: 60, rpe: 9, feel: 2 }, { id: 'b', date: '2026-12-06', type: 'styrke', minutes: 60, rpe: 9, feel: 1 }],
    checkins: [0, 1, 2, 3].map((i) => ({ date: PC.addDays(t, -i), sleepHours: 5.5, stress: 2, mood: 3, sleepQuality: 2, fatigue: 2, soreness: 2 })),
    reviews: [{ weekStart: '2026-11-30', ratings: { progresjon: 4, motivasjon: 3 }, tags: ['syk', 'lite-sovn'] }],
    foods: [1, 2, 3, 4].map((i) => ({ date: PC.addDays(t, -i), grams: 100, n: { kcal: 1200 } })),
    injuries: [{ area: 'Kne', status: 'aktiv' }],
  };
  const sg = PC.signals(st, t);
  assert.equal(sg.feel, 1.5);
  assert.equal(sg.intakeKcal, 1200);
  for (const k of ['lowSleep', 'stressed', 'lowFeel', 'sick', 'pain']) assert.equal(sg.flags[k], true, k);
  const tips = PC.signalTips(sg).join(' ');
  assert.match(tips, /syk/); assert.match(tips, /Søvnen/);
  const n = PC.energyNeeds(Object.assign({}, st.athlete, st), t);
  assert.ok(n.notes.some((x) => /sliten nå/.test(x)));
  assert.ok(n.notes.some((x) => /godt under behovet/.test(x)));
  const S = PC.computeState(st, t);
  assert.ok(S.form.parts.wellbeing < 30);
  assert.ok(S.recs.some((x) => /syk/.test(x)));
  assert.equal(PC.signals({}, t).flags.sick, false);
});

test('ukestruktur: mange harde økter i underskudd gir færre harde dager og delt program', () => {
  const t = '2026-12-07';
  const sessions = [];
  for (let i = 0; i < 28; i++) if (i % 7 < 6) sessions.push({ date: PC.addDays(t, -i), type: 'styrke', title: 'Fullkropp', minutes: 60, rpe: 8 });
  const athlete = { goal: 'vektned', weightKg: 82, heightCm: 180, birthYear: 1995, sex: 'mann', activity: 'lav' };
  const a = PC.trainingAdvice({ athlete, sessions, checkins: [] }, t);
  assert.ok(a.deficit);
  assert.equal(a.hardMax, 3);
  assert.equal(a.split.name, 'Overkropp og underkropp');
  assert.equal(a.week.filter((d) => d.intensity === 'hard').length, 3);
  assert.ok(a.week.some((d) => d.kind === 'hvile'));
  assert.equal(a.items[0].key, 'deficit-hard');
  assert.ok(a.evidence.some((e) => e.key === 'deficit' && /Murphy/.test(e.src)));
  // Ingen harde dager rett etter hverandre i forslaget.
  for (let i = 0; i < 6; i++) assert.ok(!(a.week[i].intensity === 'hard' && a.week[i + 1].intensity === 'hard'));
  // Utholdenhet: de fleste øktene rolige.
  const b = PC.trainingAdvice({ athlete: { goal: 'utholdenhet' }, sessions: sessions.map((s) => Object.assign({}, s, { type: 'kondisjon', title: 'Intervaller' })) }, t);
  assert.ok(b.week.filter((d) => d.intensity === 'hard').length <= 3);
  assert.ok(b.items.some((x) => x.key === 'polar'));
  // For lite data: ingen forslag.
  assert.equal(PC.trainingAdvice({ sessions: sessions.slice(0, 3) }, t), null);
  assert.ok(PC.computeState({ athlete, sessions, checkins: [] }, t).recs.some((x) => /harde dager/.test(x)));
});

test('smart minne: mønstre i egne data og anonyme fellesmønstre', () => {
  const t = '2026-12-07';
  const sessions = [], checkins = [];
  for (let i = 0; i < 40; i++) {
    const d = PC.addDays(t, -i), sl = i % 2 ? 8 : 6;
    checkins.push({ date: d, sleepHours: sl, stress: 4, mood: i % 2 ? 4 : 3, soreness: i % 2 ? 4 : 2 });
    if (i % 2 === 0 || i % 3 === 0) sessions.push({ date: d, type: 'Løping', minutes: 45, rpe: 6, feel: sl >= 7.5 ? 4 : 3 });
  }
  const st = { sessions, checkins };
  const ps = PC.patterns(st, t);
  const sf = ps.find((x) => x.key === 'sleep-feel');
  assert.ok(sf && /1 poeng bedre/.test(sf.text));
  assert.ok(ps.find((x) => x.key === 'sleep-sore'));
  // For lite data: ingen mønstre.
  assert.equal(PC.patterns({ sessions: sessions.slice(0, 3), checkins: checkins.slice(0, 3) }, t).length, 0);
  assert.ok(PC.computeState(st, t).recs.some((x) => /Mønster i dataene dine/.test(x)));
  // Fellesmønstre: grupper med under k brukere vises ikke.
  const c = PC.patternContrib(st, t);
  assert.equal(c.feelBySleep['8+'], 4);
  assert.deepEqual(PC.patternPopulation([c, c], 20).feelBySleep, {});
  const pop = PC.patternPopulation(Array(20).fill(c), 20);
  assert.equal(pop.feelBySleep['8+'].n, 20);
  assert.match(PC.populationText(pop), /Blant alle/);
  assert.equal(PC.populationText(PC.patternPopulation([], 20)), null);
});

test('fysikk og form: økter fordeles på muskelgrupper, forsømte områder merkes', () => {
  const t = '2026-12-07';
  const sessions = [1, 3, 5, 8, 10, 12].map((i) => ({ date: PC.addDays(t, -i), type: 'Styrke underkropp', note: 'knebøy', rpe: 8 }))
    .concat([{ date: PC.addDays(t, -2), type: 'Løping', rpe: 6 }, { date: PC.addDays(t, -4), type: 'Noe rart' }]);
  const checkins = [0, 1, 2, 3].map((i) => ({ date: PC.addDays(t, -i), sleepHours: 5, stress: 1, mood: 2 }));
  const r = PC.regionProgress({ sessions, checkins }, t, ['lar', 'mage', 'bryst']);
  assert.ok(r.lv.lar > 0.6 && r.lv.lar <= 1);
  assert.ok(r.lv.hjerte > 0 && r.lv.hjerte < r.lv.lar);
  assert.equal(r.lv.bryst, 0);
  assert.equal(r.low.mage, 1); assert.equal(r.low.bryst, 1); assert.ok(!r.low.lar);
  assert.equal(r.low.hjerne, 1);
  assert.equal(r.top[0], 'lar');
  assert.equal(r.sessions, 8); assert.equal(r.mapped, 7);
  assert.equal(PC.sessionRegions({ type: 'benk og roing' }).bryst, 1);
  assert.equal(PC.regionProgress({}, t).lv.hjerne, null);
});

test('fysikk og form: øvelse, sett, reps, innsats og kosthold gir effektive sett', () => {
  const t = '2026-12-07';
  const M = { squat: ['quads', 'glutes', 'adductors', 'core'], bench: ['chest', 'arms', 'shoulders'] };
  const opt = { musclesOf: (e) => M[e.p], weightKg: 80, kcalNeed: 2800 };
  // 4 harde sett knebøy (RPE 8): 4 sett for lår, 0,7 per sett for sete.
  const hard = PC.exerciseStimulus({ p: 'squat', sets: 4, reps: '8', rpe: 8 }, M.squat);
  assert.equal(hard.lar, 4); assert.ok(Math.abs(hard.sete - 2.8) < 1e-9);
  // Lett innsats teller mindre, og over 30 reps teller mindre.
  assert.ok(PC.exerciseStimulus({ p: 'squat', sets: 4, reps: '8', rpe: 5 }, M.squat).lar < 1.5);
  assert.ok(PC.exerciseStimulus({ p: 'squat', sets: 4, reps: '40', rpe: 8 }, M.squat).lar < 4);
  const s = (d) => ({ date: PC.addDays(t, -d), type: 'Styrke', rpe: 8, exercises: [{ p: 'squat', sets: 4, reps: '8-10', rpe: 8 }, { p: 'bench', sets: 3, reps: '8' }] });
  const base = PC.regionProgress({ sessions: [s(1), s(3)] }, t, [], opt);
  assert.equal(base.sets.lar, 8);
  assert.equal(base.sets.bryst, 6, 'øktas RPE brukes når øvelsen mangler RPE');
  assert.equal(base.contrib.lar.length, 2);
  // Godt med protein og energi samme dag gir litt mer, lite gir litt mindre.
  const good = [1, 3].map((d) => ({ date: PC.addDays(t, -d), grams: 1000, n: { kcal: 280, prot: 15 } }));
  const poor = [1, 3].map((d) => ({ date: PC.addDays(t, -d), grams: 100, n: { kcal: 900, prot: 40 } }));
  assert.ok(PC.regionProgress({ sessions: [s(1), s(3)], foods: good }, t, [], opt).sets.lar > 8);
  assert.ok(PC.regionProgress({ sessions: [s(1), s(3)], foods: poor }, t, [], opt).sets.lar < 8);
  assert.equal(PC.dayFuel({ foods: good }, PC.addDays(t, -1), opt).protPerKg, 1.9);
});

test('rundetimer: forberedelse, runder, pauser, varsel og ferdig', () => {
  const c = { rounds: 3, work: 180, rest: 60, warn: 10, prep: 10 };
  assert.equal(PC.roundPhase(c, 0).phase, 'prep');
  assert.equal(PC.roundPhase(c, 3).left, 7);
  let r = PC.roundPhase(c, 10); assert.equal(r.phase, 'work'); assert.equal(r.round, 1); assert.equal(r.left, 180);
  r = PC.roundPhase(c, 10 + 172); assert.equal(r.warn, true);
  r = PC.roundPhase(c, 10 + 180); assert.equal(r.phase, 'rest'); assert.equal(r.round, 1); assert.equal(r.left, 60);
  r = PC.roundPhase(c, 10 + 240); assert.equal(r.phase, 'work'); assert.equal(r.round, 2);
  r = PC.roundPhase(c, 10 + 3 * 180 + 2 * 60 - 1); assert.equal(r.phase, 'work'); assert.equal(r.round, 3); assert.equal(r.left, 1);
  r = PC.roundPhase(c, 10 + 3 * 180 + 2 * 60); assert.equal(r.phase, 'done'); assert.equal(r.total, 670);
  assert.equal(PC.roundPhase({ rounds: 1, work: 30, rest: 0, prep: 0 }, 30).phase, 'done');
  assert.deepEqual(PC.roundCfg({ rounds: 999, work: 'x' }), { rounds: 50, work: 180, rest: 60, warn: 10, prep: 10 });
});

test('ukestruktur: utøveren velger dagene selv, og tipsene sier fra om balansen', () => {
  const st = { athlete: { birthYear: 2000, goal: 'prestasjon' }, sessions: [], profile: {} };
  const base = Array.from({ length: 7 }, (_, i) => ({ wake: '07:00', bed: '23:00', blocks: i < 5 ? [{ kind: 'jobb', from: '08:00', to: '16:00' }] : [] }));
  const ws = (days) => PC.weekStructure(st, { today: '2026-12-10', monday: '2026-12-07', days });
  const r0 = ws(base);
  assert.equal(r0.own, false);
  // Valgt hvile blir hvile, valgt hard blir hard, og en økt som er valgt rolig er rolig.
  const sets = ['hard', 'hvile', 'lett', 'hvile', 'moderat', 'hard', 'hvile'];
  const r1 = ws(base.map((d, i) => Object.assign({}, d, { set: sets[i] })));
  assert.deepEqual(r1.days.map((d) => d.load), sets);
  assert.ok(r1.days[2].items[0].rpe <= 4);
  assert.equal(r1.tips.some((x) => x.warn), false);
  // For mange harde dager, og to på rad: advarsel.
  const r2 = ws(base.map((d, i) => Object.assign({}, d, { set: i < 4 ? 'hard' : 'hvile' })));
  assert.ok(r2.tips.some((x) => x.key === 'b2b'));
  assert.ok(r2.tips.some((x) => x.key === 'muchhard'));
  // For lite trening i forhold til målet: øk gradvis. Ingen harde: legg til.
  const r3 = ws(base.map((d, i) => Object.assign({}, d, { set: i === 0 ? 'lett' : 'hvile' })));
  assert.ok(r3.tips.some((x) => x.key === 'less'));
  const r4 = ws(base.map((d, i) => Object.assign({}, d, { set: i % 2 ? 'hvile' : 'lett' })));
  assert.ok(r4.tips.some((x) => x.key === 'fewhard'));
  // Hver dag trening: ingen hviledag.
  assert.ok(ws(base.map((d) => Object.assign({}, d, { set: 'moderat' }))).tips.some((x) => x.key === 'norest'));
  // En hviledag på en dag med fast trening fjerner treningen.
  const fx = base.map((d, i) => (i === 1 ? Object.assign({}, d, { blocks: d.blocks.concat({ kind: 'trening', from: '18:00', to: '19:30', title: 'Lag' }), set: 'hvile' }) : d));
  assert.equal(ws(fx).days[1].items.length, 0);
});

test('ukestruktur: egne økter, flere om dagen, med egen hardhet', () => {
  const st = { athlete: { birthYear: 2000, goal: 'prestasjon' }, sessions: [], profile: {} };
  const days = Array.from({ length: 7 }, () => ({ wake: '07:00', bed: '23:00', blocks: [], set: 'hvile' }));
  days[0] = { wake: '06:30', bed: '23:00', blocks: [{ kind: 'trening', from: '07:00', to: '08:00', title: 'Løping', int: 'lett' }, { kind: 'trening', from: '18:00', to: '19:30', title: 'Kickboksing', int: 'hard' }] };
  days[2] = { wake: '07:00', bed: '23:00', blocks: [{ kind: 'trening', from: '17:00', to: '18:00', title: 'Teknikk', int: 'lett' }] };
  const r = PC.weekStructure(st, { today: '2026-12-10', monday: '2026-12-07', days });
  assert.equal(r.days[0].items.length, 2);
  assert.deepEqual(r.days[0].items.map((x) => x.intensity), ['lett', 'hard']);
  assert.equal(r.days[0].load, 'hard');
  assert.ok(r.days[0].items.every((x) => x.own && x.minutes > 0));
  assert.equal(r.days[2].load, 'lett');
  assert.equal(r.sessions, 3);
  assert.equal(r.hard, 1);
  // Ingen ekstra økter fra appen på hviledagene.
  assert.equal(r.days.filter((d) => d.items.length).length, 2);
});

test('porsjoner: én porsjon er en normal servering, ikke hele retten eller pakken', () => {
  const nb = { kcal: 464, protein: 6, carbs: 55, fat: 24 }; // brownies per 100 g: 1200 g = 5568 kcal
  const brownies = { id: 'b1', name: 'Brownies (whole pan)', servings: 1, totalG: 1200, n: nb };
  // 1–2: 1200 g / 5568 kcal blir ikke én porsjon, en vanlig porsjon er 80–100 g
  const sv = PC.suggestServings(brownies);
  assert.equal(sv, 12);
  const np = PC.normalPortion({ name: 'Brownies', n: nb, source: 'oppskrift' });
  assert.ok(np.g >= 70 && np.g <= 110, np.g);
  // 8: kcal per porsjon = total / porsjoner
  assert.equal(Math.round(1200 / sv * nb.kcal / 100), 464);
  assert.equal(PC.suggestServings({ name: 'Kylling og ris', servings: 1, totalG: 600, n: { kcal: 150 } }), null, 'én tallerken er én porsjon');
  // 3: en pakke er ikke én porsjon
  const deig = { id: 'k', name: 'Kjøttdeig 14 %', n: { kcal: 200 }, portions: [{ name: 'hele pakken', g: 400 }] };
  assert.equal(PC.normalPortion(deig).g, 150);
  assert.deepEqual(PC.unitsFor(deig).map((u) => u.k).slice(0, 2), ['g', 'porsjon']);
  // 4: ingredienser får realistiske standardporsjoner
  const g = (name, kcal) => PC.normalPortion({ name, n: { kcal } }).g;
  assert.equal(g('Kyllingfilet, rå', 110), 150);
  assert.equal(g('Havregryn', 370), 40);
  assert.equal(g('Melk lett', 40), 200);
  assert.equal(g('Smør', 740), 10);
  assert.equal(g('Peanøtter', 600), 30);
  assert.equal(PC.normalPortion({ name: 'Egg', n: { kcal: 140 }, portions: [{ name: 'stk', g: 56 }] }).k, 'stk');
  // 9: tørr og kokt vekt
  assert.equal(g('Ris, kokt', 130), 150);
  assert.equal(g('Ris, rå', 350), 60);
  assert.equal(g('Pasta, kokt', 150), 180);
  assert.equal(g('Pasta, tørr', 360), 75);
  // 5: egen porsjon og manuelle mengder virker fortsatt
  assert.equal(PC.normalPortion(Object.assign({}, deig, { myPortion: 220 })).g, 220);
  assert.equal(PC.parseAmount('250 g', deig).grams, 250);
  assert.equal(PC.parseAmount('1 porsjon', { name: 'Havregryn', n: { kcal: 370 } }).grams, 40);
  // 6–7: 0,5 porsjon gir halv energi, gram styrer kcal og makro
  const e = (grams) => PC.foodAmount({ grams, n: nb });
  assert.equal(Math.round(e(50).kcal * 2), Math.round(e(100).kcal));
  assert.equal(Math.round(e(150).fat), 36);
});

test('porsjoner: gamle retter rettes trygt, historikken tas vare på', () => {
  const nb = { kcal: 464, protein: 6, carbs: 55, fat: 24 };
  const st = {
    dishes: [{ id: 'b1', name: 'Brownies (whole pan)', servings: 1, totalG: 1200, n: nb },
      { id: 'm', name: 'Middag', servings: 1, totalG: 500, n: { kcal: 140 } }],
    foods: [
      { id: 'f1', ref: 'dish:b1', grams: 600, portion: 'porsjon', amt: { k: 'porsjon', q: 0.5 }, n: nb },
      { id: 'f2', ref: 'dish:b1', grams: 87, amt: { k: 'g', q: 87 }, n: nb },
    ],
    foodRecent: [{ id: 'dish:b1', lastGrams: 1200, portions: [{ name: 'porsjon', g: 1200 }] }],
  };
  assert.equal(PC.migratePortions(st), 1);
  assert.equal(st.dishes[0].servings, 12);
  assert.deepEqual(st.dishes[0].portionFix.servings, 1);
  assert.equal(st.dishes[1].servings, 1, 'vanlig middag røres ikke');
  // 10: føringen «½ porsjon» blir ½ normal porsjon, og det gamle ligger i portionFix
  assert.equal(st.foods[0].grams, 50);
  assert.equal(st.foods[0].portionFix.grams, 600);
  assert.equal(st.foods[0].amt.q, 0.5);
  assert.equal(st.foods[1].grams, 87, 'føringer i gram røres ikke');
  assert.equal(st.foodRecent[0].lastGrams, 100);
  assert.equal(PC.migratePortions(st), 0, 'kjøres bare én gang');
});

test('dagens beslutning: ett svar som ikke motsier seg selv (G1)', () => {
  const base = (o) => Object.assign({ form: { total: 78 }, readiness: { score: 78 }, maxPain: 0, traffic: 'grønn', load: { ratio: 1.0 }, activeInjuries: [], signals: { flags: {} } }, o || {});
  const hard = [{ kind: 'trening', title: 'Intervaller', rpe: 8 }];
  // God form, aktiv skade, ingenting planlagt: aldri «hard», aldri «som planlagt»
  let D = PC.dayDecision(base({ activeInjuries: [{ area: 'Kne' }] }), []);
  assert.equal(D.key, 'fri'); assert.ok(D.zone <= 2); assert.ok(D.limited); assert.equal(D.injuries[0], 'Kne');
  // Skade og planlagt hard økt: gjør den lettere
  D = PC.dayDecision(base({ activeInjuries: [{ area: 'Kne' }] }), hard);
  assert.equal(D.key, 'lettere'); assert.equal(D.zone, 2);
  // God form og planlagt økt: følg planen
  assert.equal(PC.dayDecision(base(), hard).key, 'plan');
  // Plan ikke kjent: sier ingenting om plan
  D = PC.dayDecision(base(), null);
  assert.equal(D.key, 'tren'); assert.equal(D.zone, 3); assert.equal(D.planned, null);
  // Ingen plan, alt bra: fri dag, men formen sier hva som passer
  assert.equal(PC.dayDecision(base(), []).key, 'fri');
  // Moderat dagsform og hard plan: lettere
  D = PC.dayDecision(base({ form: { total: 55 }, readiness: { score: 55 }, traffic: 'gul' }), hard);
  assert.equal(D.key, 'lettere'); assert.equal(D.zone, 2);
  // Mye vondt eller syk: hvil, uansett plan
  assert.equal(PC.dayDecision(base({ maxPain: 8, traffic: 'rød' }), hard).key, 'hvil');
  assert.equal(PC.dayDecision(base({ maxPain: 8, traffic: 'rød' }), hard).zone, 0);
  assert.equal(PC.dayDecision(base({ signals: { flags: { sick: true } } }), hard).key, 'hvil');
  // Rask økning i belastning: maks moderat
  assert.equal(PC.dayDecision(base({ load: { ratio: 1.7 } }), null).zone, 2);
  // Ingen innsjekk og ingen begrensning: be om innsjekk; med skade vises begrensningen likevel
  assert.equal(PC.dayDecision(base({ form: { total: null }, readiness: null }), []).key, 'innsjekk');
  D = PC.dayDecision(base({ form: { total: null }, readiness: null, activeInjuries: [{ area: 'Rygg' }] }), []);
  assert.equal(D.key, 'fri'); assert.equal(D.zone, 2);
  // Ferdige økter teller ikke som plan
  assert.equal(PC.dayDecision(base(), [{ kind: 'trening', title: 'X', rpe: 8, done: true }]).key, 'fri');
  // Hele computeState + beslutning med demodata gir aldri hard når en skade er aktiv
  const st = PC.makeDemo('2026-12-18');
  st.injuries = [{ id: 'i', area: 'Ankel', status: 'aktiv' }];
  const S = PC.computeState(st, '2026-12-18');
  assert.ok(PC.dayDecision(S, []).zone <= 2);
});

test('én uke, én sannhet: ukestrukturen viser planen når uka har en (G2)', () => {
  const st = PC.makeDemo('2026-12-10');
  const days = Array.from({ length: 7 }, (_, i) => ({ wake: '07:00', bed: '23:00', blocks: i === 1 ? [{ kind: 'trening', from: '18:00', to: '19:30', title: 'Klubbtrening', int: 'hard' }, { kind: 'skole', from: '08:00', to: '15:00' }] : [] }));
  // Uten plan: forslag, med den faste klubbtreningen
  let r = PC.weekStructure(st, { today: '2026-12-10', monday: '2026-12-07', days });
  assert.equal(r.mode, 'forslag');
  assert.ok(r.days[1].items.some((x) => x.title === 'Klubbtrening'));
  // Med plan: nøyaktig planens økter, verken faste økter fra normal uke eller egne forslag
  const plan = [
    { id: 'a', date: '2026-12-07', kind: 'trening', time: '17:00', title: 'Styrke', minutes: 60, rpe: 8 },
    { id: 'b', date: '2026-12-09', kind: 'trening', title: 'Rolig jogg', minutes: 40, rpe: 3, done: true },
    { id: 'c', date: '2026-12-09', kind: 'notat', title: 'Husk drikke' },
    { id: 'd', date: '2026-12-14', kind: 'trening', title: 'Neste uke', minutes: 60, rpe: 5 }];
  r = PC.weekStructure(st, { today: '2026-12-10', monday: '2026-12-07', days, plan });
  assert.equal(r.mode, 'plan');
  const got = r.days.flatMap((d) => d.items.map((x) => `${d.date}|${x.title}`));
  assert.deepEqual(got, ['2026-12-07|Styrke', '2026-12-09|Rolig jogg']);
  assert.equal(r.sessions, 2);
  assert.equal(r.days[0].items[0].from, '17:00');
  assert.equal(r.days[0].items[0].to, '18:00');
  assert.equal(r.days[0].load, 'hard');
  assert.equal(r.days[2].load, 'lett');
  assert.ok(r.days[2].items[0].done);
  assert.equal(r.days[1].load, 'hvile');
  // Skole fra normal uke ligger der fortsatt, og måltidene legges rundt planens økter
  assert.ok(r.days[1].blocks.some((b) => b.kind === 'skole'));
  assert.ok(!r.days[1].blocks.some((b) => b.kind === 'trening'));
  assert.ok(r.days[0].meals.some((m) => m.at >= '18:00' && m.at <= '20:00'));
  // Bare notater i planen: fortsatt forslag
  r = PC.weekStructure(st, { today: '2026-12-10', monday: '2026-12-07', days, plan: [plan[2]] });
  assert.equal(r.mode, 'forslag');
});

test('mat rundt dagens økt: tider før og etter (S4)', () => {
  const plan = [{ kind: 'trening', time: '18:00', title: 'Sparring', minutes: 60 }, { kind: 'trening', time: '07:00', title: 'Morgenjogg', minutes: 30, done: true }, { kind: 'notat', title: 'Vann' }];
  let f = PC.fuelAround(plan, 10 * 60);
  assert.equal(f.title, 'Sparring'); assert.equal(f.step, 'for');
  assert.equal(f.preAt, '15:30'); assert.equal(f.postAt, '19:30');
  assert.ok(/15:30/.test(f.pre) && /19:30/.test(f.post));
  f = PC.fuelAround(plan, 17 * 60);
  assert.equal(f.step, 'snart'); assert.ok(/banan/.test(f.pre));
  f = PC.fuelAround(plan, 18 * 60 + 20);
  assert.equal(f.step, 'under'); assert.equal(f.pre, null);
  assert.equal(PC.fuelAround(plan, 19 * 60 + 5), null);
  f = PC.fuelAround([{ kind: 'trening', title: 'Styrke' }], 12 * 60);
  assert.equal(f.step, 'utid'); assert.equal(f.time, null);
  assert.equal(PC.fuelAround([], 12 * 60), null);
  assert.equal(PC.fuelAround(null, 12 * 60), null);
});

test('noe skjer: sykdom én gang, og planen får forslag (S5)', () => {
  const t = '2026-12-18';
  const st = PC.makeDemo(t);
  st.injuries = [];
  // Ingen sykdom: ikke syk
  assert.equal(PC.illnessOn(st, t), null);
  // Registrert i går, uten frisk-dato: gjelder i dag, uten innsjekk
  st.illness = { from: '2026-12-17', kind: 'kropp' };
  assert.equal(PC.illnessOn(st, t).kind, 'kropp');
  let S = PC.computeState(st, t);
  assert.ok(S.signals.flags.sick);
  let D = PC.dayDecision(S, []);
  assert.equal(D.key, 'hvil'); assert.equal(D.zone, 0);
  // Forkjølet over halsen: maks rolig
  st.illness = { from: '2026-12-17', kind: 'hals' };
  D = PC.dayDecision(PC.computeState(st, t), []);
  assert.ok(D.zone <= 1);
  // Frisk igjen: ikke syk lenger; eldre enn 14 dager: utløpt
  assert.equal(PC.illnessOn({ illness: { from: '2026-12-10', until: '2026-12-16' } }, t), null);
  assert.equal(PC.illnessOn({ illness: { from: '2026-11-20' } }, t), null);
  const plan = [
    { id: 'a', date: t, kind: 'trening', title: 'Intervaller', rpe: 8, minutes: 50 },
    { id: 'b', date: '2026-12-19', kind: 'trening', title: 'Rolig jogg', rpe: 3, minutes: 30 },
    { id: 'c', date: '2026-12-22', kind: 'trening', title: 'Styrke', rpe: 8, minutes: 60 },
    { id: 'd', date: '2026-12-23', kind: 'trening', title: 'Sparring', rpe: 7, minutes: 75 },
    { id: 'e', date: t, kind: 'trening', title: 'Gjort', rpe: 8, done: true },
    { id: 'f', date: '2026-12-30', kind: 'trening', title: 'Langt frem', rpe: 9 }];
  // Syk i kroppen: dagens harde økt blir hvile; rolig jogg i morgen blir også kortet ned; senere dager påvirkes ikke
  st.illness = { from: t, kind: 'kropp' };
  let c = PC.planConflicts(plan, st, t);
  assert.deepEqual(c.map((x) => [x.id, x.why, x.rpe]), [['a', 'syk', 1], ['b', 'syk', 1]]);
  // Aktiv skade: harde økter hele uka blir moderate, rolige står
  st.illness = null; st.injuries = [{ id: 'i', area: 'Kne', status: 'aktiv' }];
  c = PC.planConflicts(plan, st, t);
  assert.deepEqual(c.map((x) => [x.id, x.why, x.rpe]), [['a', 'skade', 5], ['c', 'skade', 5], ['d', 'skade', 5]]);
  // Reise: bare reisedagene
  st.injuries = [];
  c = PC.planConflicts(plan, st, t, { events: [{ kind: 'reise', date: '2026-12-22', end: '2026-12-22' }] });
  assert.deepEqual(c.map((x) => [x.id, x.why]), [['c', 'reise']]);
  // Ingenting skjedd: ingen forslag
  assert.equal(PC.planConflicts(plan, st, t, { events: [] }).length, 0);
});

test('#36: forebygging fra kartleggingen legges på planens økter', () => {
  const t = '2026-12-21';
  const st = PC.makeDemo(t);
  st.profile = Object.assign({}, st.profile, { focus: { inj: ['kne'], str: ['core'] } });
  const plan = [
    { id: 'a', kind: 'trening', date: '2026-12-21', rpe: 8, title: 'Intervaller' },
    { id: 'b', kind: 'trening', date: '2026-12-23', rpe: 5, title: 'Styrke' },
    { id: 'c', kind: 'trening', date: '2026-12-25', rpe: 3, title: 'Jogg', done: true }];
  const r = PC.weekStructure(st, { today: t, monday: t, plan });
  assert.equal(r.mode, 'plan');
  assert.ok(!r.prehabByPlan.c, 'gjennomført økt får ikke forebygging');
  assert.deepEqual(Object.keys(r.prehabByPlan).sort(), ['a', 'b']);
  // To åpne økter: hvert område får begge, skaden først
  assert.deepEqual(r.prehab.map((f) => [f.k, f.n]), [['kne', 2], ['core', 2]]);
  // Planens egen tekst endres ikke
  const it = r.days[0].items.find((x) => x.planId === 'a');
  assert.equal(it.details, '');
  assert.ok(r.prehabByPlan.a[0].short && !/ganger i uka/.test(r.prehabByPlan.a[0].short));
  // Uten kartlegging: ingenting
  st.profile.focus = null;
  assert.deepEqual(PC.weekStructure(st, { today: t, monday: t, plan }).prehabByPlan, {});
});

console.log(`\n${passed} tester bestått`);
