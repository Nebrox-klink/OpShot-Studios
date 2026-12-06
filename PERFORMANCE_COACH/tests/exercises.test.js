// Kjør med: node PERFORMANCE_COACH/tests/exercises.test.js
// Øvelsesbanken: hver øvelse har animasjon, navn på alle språk, instruksjon og gyldig dosering.
'use strict';
const assert = require('node:assert/strict');
const L = require('../app/exercises.js');

assert.ok(L.list.length >= 600, 'minst 600 øvelser');
const ids = new Set();
for (const e of L.list) {
  assert.ok(!ids.has(e.id), 'dobbel id: ' + e.id);
  ids.add(e.id);
  assert.ok(L.patterns[e.p], 'mangler mønster: ' + e.id + ' → ' + e.p);
  assert.ok(L.cats.some((c) => c[0] === e.cat), 'ukjent kategori: ' + e.id);
  assert.equal(e.names.length, 5, 'fem språk: ' + e.id);
  for (const n of e.names) assert.ok(n && n.trim(), 'tomt navn: ' + e.id);
  assert.equal(L.cues(e.p, 'nb').length, 3, 'instruksjon: ' + e.id);
  assert.ok(e.dose && Object.keys(e.dose).length, 'dosering: ' + e.id);
}
for (const p of L.patternList()) {
  const a = L.anim(p);
  assert.ok(a.keys.length >= 2, 'nøkkelrammer: ' + p);
  assert.equal(a.keys[0][0], 0, 'starter på 0: ' + p);
  assert.ok(a.keys[a.keys.length - 1][0] <= 1, 'slutter innen 1: ' + p);
  for (let i = 1; i < a.keys.length; i++) assert.ok(a.keys[i][0] >= a.keys[i - 1][0], 'stigende tid: ' + p);
  for (const m of a.muscles || []) assert.ok(L.muscles[m], 'ukjent muskel ' + m + ' i ' + p);
}
// Intervaller og kampsport er med
for (const id of ['4x4', 'tabata']) assert.ok(L.byId[id], 'mangler ' + id);
assert.deepEqual(L.dose('4x240/180'), { rounds: 4, work: 240, rest: 180 });
assert.ok(L.list.filter((e) => e.cat === 'kamp').length >= 8, 'boksing og spark');
assert.ok(L.search('4x4', '', 'nb').some((e) => e.id === '4x4'));
assert.ok(L.search('', 'intervall', 'en').every((e) => e.cat === 'intervall'));
assert.equal(L.name(L.byId['4x4'], 'en'), '4x4 intervals');
console.log('Øvelses-tester bestått');
// Søket tåler aksenter og flere ord, og finner via kategori
assert.ok(L.search('lop', '', 'nb').length > 10, 'ø som o');
assert.ok(L.search('kettlebell sving', '', 'nb').some((e) => e.id === 'kettlebellsving'));
assert.ok(L.search('fotball', '', 'nb').some((e) => e.id === 'fotballkamp'));
assert.ok(L.search('yoga', '', 'en').length >= 30, 'kategori-ord gir treff');
// Illustrasjonene (Open Exercises Dataset) finnes som filer, og minst 400 øvelser har en
{
  const fs = require('node:fs'); const path = require('node:path');
  const withMedia = L.list.filter((e) => L.media(e.id));
  assert.ok(withMedia.length >= 400, 'illustrasjoner: ' + withMedia.length);
  for (const e of withMedia) assert.ok(fs.existsSync(path.join(__dirname, '..', 'app', L.media(e.id))), 'mangler fil: ' + L.media(e.id));
  assert.equal(L.media('finnes-ikke'), null);
  assert.ok(L.mediaCredit.license === 'CC BY 4.0');
}
