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
  assert.equal(S.recs[0], 'Ingen varsler. Gjennomfør planlagt økt og registrer RPE etterpå.');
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

console.log(`\n${passed} tester bestått`);
