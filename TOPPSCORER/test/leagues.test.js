'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const L = require('../server/leagues');

const em = { shape: 0, color: 1, symbol: 2, color2: 3 };
const mk = () => L.createStore(path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'lg-')), 'l.json'), 'e1');

test('dagspoeng: 3 til høyest, 1 til nest høyest, resten 0, lik score deler plass', () => {
  const p = L.dayPoints([{ pid: 'a', score: 500 }, { pid: 'b', score: 300 }, { pid: 'c', score: 100 }]);
  assert.deepStrictEqual(p, { a: 3, b: 1, c: 0 });
  const t = L.dayPoints([{ pid: 'a', score: 400 }, { pid: 'b', score: 400 }, { pid: 'c', score: 100 }]);
  assert.deepStrictEqual(t, { a: 3, b: 3, c: 0 });
});

test('liga: poeng, walkover og tabell', () => {
  const s = mk();
  const c = s.create('a', { type: 'league', name: 'Testliga', country: 'Norge', team: { name: 'Alfa', emblem: em } }, '2026-12-20');
  assert.ok(c.code);
  assert.ok(s.join('b', { code: c.code.toLowerCase(), team: { name: 'Beta', emblem: em } }, '2026-12-20').code);
  assert.ok(s.join('c', { code: c.code, team: { name: 'Gamma', emblem: em } }, '2026-12-20').code);
  assert.ok(s.join('d', { code: c.code, team: { name: 'alfa', emblem: em } }, '2026-12-20').error); // lagnavn tatt
  s.record('2026-12-20', 'a', 600); s.record('2026-12-20', 'b', 350);
  const v = s.get(c.code, 'a', '2026-12-20');
  const row = (n) => v.table.find((r) => r.team.name === n);
  assert.strictEqual(row('Alfa').pts, 3); assert.strictEqual(row('Beta').pts, 1);
  assert.strictEqual(row('Gamma').pts, 0); assert.strictEqual(row('Gamma').l, 1); // ikke spilt = tap
  assert.strictEqual(v.table[0].team.name, 'Alfa');
  assert.strictEqual(v.matchday, 1); assert.strictEqual(v.season, 1);
});

test('liga: ny sesong etter 38 kampdager', () => {
  const s = mk();
  const c = s.create('a', { type: 'league', name: 'Sesong', country: 'Norge', team: { name: 'Alfa', emblem: em } }, '2026-12-20');
  s.record('2026-12-20', 'a', 100);
  const day39 = L.n2d(L.d2n('2026-12-20') + 38);
  const v = s.get(c.code, 'a', day39);
  assert.strictEqual(v.season, 2); assert.strictEqual(v.matchday, 1);
  assert.strictEqual(v.table[0].pts, 0);
  assert.strictEqual(v.previous.champion.name, 'Alfa');
});

test('cup: høyest sum etter valgt antall dager vinner, kan ikke bli med etterpå', () => {
  const s = mk();
  assert.ok(s.create('a', { type: 'cup', name: 'Cup', country: 'Norge', days: 5, team: { name: 'Alfa', emblem: em } }, '2026-12-20').error);
  const c = s.create('a', { type: 'cup', name: 'Cup', country: 'Norge', days: 3, team: { name: 'Alfa', emblem: em } }, '2026-12-20');
  s.join('b', { code: c.code, team: { name: 'Beta', emblem: em } }, '2026-12-20');
  s.record('2026-12-20', 'a', 100); s.record('2026-12-20', 'b', 300);
  s.record('2026-12-21', 'a', 500); s.record('2026-12-22', 'a', 50); s.record('2026-12-22', 'b', 200);
  const mid = s.get(c.code, 'a', '2026-12-21');
  assert.strictEqual(mid.finished, false); assert.strictEqual(mid.daysLeft, 1);
  const end = s.get(c.code, 'a', '2026-12-23');
  assert.strictEqual(end.finished, true);
  assert.strictEqual(end.winner.name, 'Alfa'); // 650 mot 500
  assert.ok(s.join('c', { code: c.code, team: { name: 'Gamma', emblem: em } }, '2026-12-23').error);
});

test('validering og mine ligaer', () => {
  const s = mk();
  assert.ok(s.create('a', { type: 'league', name: 'X', country: 'Norge', team: { name: 'Alfa', emblem: em } }, '2026-12-20').error);
  assert.ok(s.create('a', { type: 'league', name: 'Liga', country: 'Atlantis', team: { name: 'Alfa', emblem: em } }, '2026-12-20').error);
  assert.ok(s.create('a', { type: 'league', name: 'Liga', country: 'Norge', team: { name: 'Alfa', emblem: { shape: 9 } } }, '2026-12-20').error);
  s.create('a', { type: 'league', name: 'Liga', country: 'Norge', team: { name: 'Alfa', emblem: em } }, '2026-12-20');
  assert.strictEqual(s.mine('a', '2026-12-20').length, 1);
  assert.strictEqual(s.mine('zzz', '2026-12-20').length, 0);
});
