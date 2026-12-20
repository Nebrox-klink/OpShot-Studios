'use strict';
const test = require('node:test');
const assert = require('node:assert');
const g = require('../server/game');

test('matcher fullt navn og etternavn, foreslår ved skrivefeil', () => {
  const ans = (q, i) => { const r = g.matchAnswer(q, i); return r.answer ? r.answer.name : null; };
  assert.strictEqual(ans('chelsea', 'Drogba'), 'Didier Drogba');
  assert.strictEqual(ans('chelsea', 'eden hazard'), 'Eden Hazard');
  assert.strictEqual(ans('chelsea', 'kante'), "N'Golo Kanté");
  assert.strictEqual(ans('chelsea', 'Messi'), null);
  assert.strictEqual(ans('norsk-landslag', 'odegaard'), 'Martin Ødegaard');
  assert.ok(g.matchAnswer('chelsea', 'Hazzard').suggestions.includes('Eden Hazard'));
  assert.ok(g.matchAnswer('united', 'Fellainy').suggestions.includes('Marouane Fellaini'));
  assert.ok(g.matchAnswer('norsk-pl', 'Stig Arne Bjornebye').suggestions.includes('Stig Inge Bjørnebye'));
  assert.strictEqual(ans('norsk-pl', 'Henning Berg'), 'Henning Berg');
});

test('ukjent eller tomt svar avvises', () => {
  assert.ok(!g.matchAnswer('chelsea', '').answer);
  assert.ok(!g.matchAnswer('finnes-ikke', 'Drogba').answer);
});

test('seks trinn med stigende poeng', () => {
  assert.strictEqual(g.TIERS.length, 6);
  const pts = g.TIERS.map((t) => t.points);
  assert.deepStrictEqual(pts, [...pts].sort((a, b) => a - b));
  assert.strictEqual(g.TIERS[0].name, 'Reddet');
  assert.strictEqual(g.TIERS[5].name, 'Perfekt frispark');
});

test('vanlig svar gir lavt trinn, nisjesvar gir høyt trinn', () => {
  const q = g.QUESTIONS.find((x) => x.id === 'chelsea');
  assert.strictEqual(g.tierFor(q, {}, 'Didier Drogba').tier, 1);
  assert.ok(g.tierFor(q, {}, 'Samuel Eto\'o').tier >= 5);
});

test('ekte svar flytter sjeldenheten', () => {
  const q = g.QUESTIONS.find((x) => x.id === 'chelsea');
  const before = g.tierFor(q, {}, 'Fernando Torres').tier;
  const after = g.tierFor(q, { 'Fernando Torres': 5000, 'Didier Drogba': 10 }, 'Fernando Torres').tier;
  assert.ok(after <= before);
  assert.ok(g.tierFor(q, { 'Fernando Torres': 5000, 'Didier Drogba': 10 }, 'Didier Drogba').tier > 1);
});

test('fem unike spørsmål hver dag', () => {
  for (let d = 1; d < 30; d++) {
    const qs = g.questionsForDay(d);
    assert.strictEqual(qs.length, 5);
    assert.strictEqual(new Set(qs.map((q) => q.id)).size, 5);
  }
});
