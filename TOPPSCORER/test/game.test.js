'use strict';
const test = require('node:test');
const assert = require('node:assert');
const g = require('../server/game');

test('matcher fullt navn, etternavn og skrivefeil', () => {
  assert.strictEqual(g.matchAnswer('chelsea', 'Drogba').name, 'Didier Drogba');
  assert.strictEqual(g.matchAnswer('chelsea', 'eden hazard').name, 'Eden Hazard');
  assert.strictEqual(g.matchAnswer('chelsea', 'Hazzard').name, 'Eden Hazard');
  assert.strictEqual(g.matchAnswer('chelsea', 'kante').name, "N'Golo Kanté");
  assert.strictEqual(g.matchAnswer('chelsea', 'Messi'), null);
  assert.strictEqual(g.matchAnswer('norsk-landslag', 'odegaard').name, 'Martin Ødegaard');
});

test('ukjent eller tomt svar avvises', () => {
  assert.strictEqual(g.matchAnswer('chelsea', ''), null);
  assert.strictEqual(g.matchAnswer('finnes-ikke', 'Drogba'), null);
});

test('seks trinn med stigende poeng', () => {
  assert.strictEqual(g.TIERS.length, 6);
  const pts = g.TIERS.map((t) => t.points);
  assert.deepStrictEqual(pts, [...pts].sort((a, b) => a - b));
  assert.strictEqual(g.TIERS[0].name, 'Reddet');
  assert.strictEqual(g.TIERS[5].name, 'Rabona i krysset');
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
