// Kjør med: node PERFORMANCE_COACH/tests/hr.test.js
// Puls fra Bluetooth: tolking av målinger, soner, oppsummering og komprimering.
'use strict';
const assert = require('node:assert/strict');
const PC = require('../app/model.js');

// 8-bit og 16-bit puls (Heart Rate Measurement, 0x2A37)
assert.equal(PC.parseHrMeasurement([0x00, 72]), 72);
assert.equal(PC.parseHrMeasurement([0x01, 0x2c, 0x00]), 44);
assert.equal(PC.parseHrMeasurement([0x16, 150, 0x10, 0x03]), 150); // med RR-intervall etter
assert.equal(PC.parseHrMeasurement([0x00, 0]), null);
assert.equal(PC.parseHrMeasurement([]), null);
assert.deepEqual(PC.hexToBytes('16 96 10 03'), [0x16, 0x96, 0x10, 0x03]);
assert.deepEqual(PC.hexToBytes('0048'), [0, 72]);

// Makspuls
assert.equal(PC.maxHrOf({ maxHr: 196 }, 2026), 196);
assert.equal(PC.maxHrOf({ birthYear: 1996 }, 2026), 187);
assert.equal(PC.maxHrOf({}, 2026), 190);
assert.equal(PC.maxHrOf({ maxHr: 80, birthYear: 2006 }, 2026), 194); // urimelig egen verdi ignoreres

// Soner (makspuls 200)
assert.equal(PC.hrZone(90, 200), 0);
assert.equal(PC.hrZone(100, 200), 1);
assert.equal(PC.hrZone(139, 200), 2);
assert.equal(PC.hrZone(140, 200), 3);
assert.equal(PC.hrZone(170, 200), 4);
assert.equal(PC.hrZone(185, 200), 5);
assert.equal(PC.hrZone(210, 200), 5);
assert.equal(PC.HR_ZONES[0].color, '#34c759');
assert.equal(PC.HR_ZONES[4].color, '#ff3b30');

// Oppsummering: 60 s i sone 2, 60 s i sone 4, et brudd på 100 s teller høyst 5 s
const s = [];
for (let t = 0; t < 60; t++) s.push({ t, bpm: 130 });
for (let t = 60; t < 120; t++) s.push({ t, bpm: 170 });
s.push({ t: 220, bpm: 170 });
const sum = PC.hrSummary(s, 200);
assert.equal(sum.duration, 220);
assert.equal(sum.max, 170);
assert.equal(sum.min, 130);
assert.equal(sum.zones[2], 60);
assert.equal(sum.zones[4], 60 + 5);
assert.ok(sum.avg > 145 && sum.avg < 155);
assert.equal(PC.hrSummary([], 200).avg, null);
assert.equal(PC.hrSummary([{ t: 0, bpm: null }, { t: 1, bpm: null }], 200).max, null);

// Komprimering
const long = [];
for (let t = 0; t < 7200; t++) long.push({ t, bpm: 120 + (t % 60) });
const d = PC.hrDownsample(long, 600);
assert.ok(d.length <= 600 && d.length > 550, 'lengde ' + d.length);
assert.ok(d[0].t < 20 && d[d.length - 1].t > 7150);
assert.equal(PC.hrDownsample([{ t: 0, bpm: 100 }, { t: 1, bpm: null }], 600).length, 1);

// Beregnet øktlengde ut fra øvelser og pauser (planen og tidtakeren).
assert.equal(PC.estimateMinutes([]), null);
assert.equal(PC.estimateMinutes([{ name: 'Knebøy', sets: 4, reps: '8', rest: 120 }]), 8); // 4 × 24 s + 3 × 120 s + 45 s
assert.equal(PC.estimateMinutes([{ name: 'Løp', work: 240, workRest: 180, rounds: 4, sets: 1 }]), 26); // 4 × 4 min / 3 min
assert.equal(PC.estimateMinutes([{ sec: 'sirkel', rounds: 3, rest: 60 }, { name: 'A', reps: '30 s' }, { name: 'B', reps: '10' }]), 7);
assert.equal(PC.estimateMinutes([{ sec: 'amrap', minutes: 12 }, { name: 'Burpees', reps: '10' }]), 13);
assert.equal(PC.estimateMinutes([{ name: 'Jogg', minutes: 10 }]), 11);

console.log('Puls-tester bestått');
