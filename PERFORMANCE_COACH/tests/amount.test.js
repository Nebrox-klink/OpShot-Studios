'use strict';
// Mengder i matdagboken og rettene: husholdningsmål → gram og gram → husholdningsmål.
const assert = require('node:assert/strict');
const PC = require('../app/model.js');

const hvitlok = { name: 'Hvitløk, rå', portions: [{ name: 'stk', g: 45 }, { name: 'fedd', g: 3 }] };
const olje = { name: 'Olivenolje', n: { fat: 100 }, portions: [{ name: 'spiseskje', g: 10 }, { name: 'desiliter', g: 90 }] };
const melk = { name: 'Melk, uspesifisert', portions: [{ name: 'glass (stort)', g: 320 }, { name: 'glass', g: 200 }, { name: 'desiliter', g: 100 }] };
const egg = { name: 'Egg, kokt', portions: [{ name: 'stk', g: 56 }] };
const brod = { name: 'Brød, grovt', portions: [{ name: 'skive', g: 45 }] };
const tomat = { name: 'Tomater, hermetisk, hakket', portions: [] };
const sukker = { name: 'Sukker, hvitt', portions: [] };

const g = (t, f) => { const a = PC.parseAmount(t, f); return a && a.grams; };

// Husholdningsmål → gram
assert.equal(g('1 fedd', hvitlok), 3);
assert.equal(g('to fedd', hvitlok), 6);
assert.equal(g('fedd', hvitlok), 3, 'bare målet betyr 1');
assert.equal(g('2 ss', olje), 20);
assert.equal(g('2ss olivenolje', olje), 20);
assert.equal(g('1 dl', olje), 90);
assert.equal(g('1,5 dl', melk), 150);
assert.equal(g('1 og en halv dl', melk), 150);
assert.equal(g('et glass', melk), 200);
assert.equal(g('1 glass (stort)', melk), 320);
assert.equal(g('½ boks', tomat), 200);
assert.equal(g('en halv boks', tomat), 200);
assert.equal(g('1 boks', tomat), 400);
assert.equal(g('3 skiver', brod), 135);
assert.equal(g('halv skive', brod), 22.5);
assert.equal(g('1 dl', sukker), 85, 'anslått tetthet for sukker');
assert.equal(PC.parseAmount('1 dl', sukker).guess, true);
assert.equal(g('2 tbsp', olje), 20, 'engelsk');
assert.equal(g('2 EL', olje), 20, 'tysk');
assert.equal(g('1 cda', olje), 10, 'spansk');
// Bare tall: stykker for egg, gram ellers
assert.equal(PC.parseAmount('2', egg).k, 'stk');
assert.equal(g('2', egg), 112);
assert.equal(g('150', egg), 150);
assert.equal(g('150 g', olje), 150);
assert.equal(g('0,2 kg', olje), 200);
// Tull gir null
assert.equal(PC.parseAmount('', olje), null);
assert.equal(PC.parseAmount('ananas', olje), null);
assert.equal(PC.parseAmount('0 g', olje), null);

// Gram → husholdningsmål
const as = (n, f) => { const a = PC.gramsAs(n, f); return a && a.text; };
assert.equal(as(6, hvitlok), '2 fedd');
assert.equal(as(20, olje), '2 ss');
assert.equal(as(112, egg), '2 stk');
assert.equal(as(90, brod), '2 skiver');
assert.equal(as(150, melk), '¾ glass');
assert.equal(as(5000, olje), null, 'store mengder vises bare i gram');

// Målene som tilbys
assert.deepEqual(PC.unitsFor(hvitlok).map((u) => u.k), ['g', 'stk', 'fedd']);
assert.deepEqual(PC.unitsFor(olje).map((u) => u.k), ['g', 'ts', 'ss', 'dl']);
assert.ok(PC.unitsFor(egg).every((u) => u.k !== 'dl'), 'ikke desiliter egg');
assert.equal(PC.qtyText(1.5), '1½');
assert.equal(PC.qtyText(0.25), '¼');
assert.equal(PC.amountText(3, 'skive', brod), '3 skiver');

console.log('Mengde-tester bestått');
