// Kjør med: node PERFORMANCE_COACH/tests/recipe.test.js
// Retter fra ingredienslister: tolking av linjer, enheter, matching mot Matvaretabellen, gram og næringsinnhold, og endepunktet.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const R = require('../server/recipe.js');
const { createFood } = require('../server/food.js');
const { createServer } = require('../server/server.js');
const PC = require('../app/model.js');

const f = (name, group, kcal, portions, n) => ({ id: 'mvt:' + name, name, group, kw: '', source: 'mvt', n: Object.assign({ kcal }, n || {}), portions: portions || [] });
const FOODS = [
  f('Kylling i smørsaus, butter chicken, kjøpt', '3.7', 140),
  f('Kylling, filet, uten skinn, rå', '3.1', 106, [], { prot: 24, fat: 1.3 }),
  f('Kylling, filet, stekt i fett', '3.1', 170),
  f('Hvitløk, rå', '6.2', 141, [{ name: 'stk', g: 45 }, { name: 'fedd', g: 3 }]),
  f('Løk, gul, norsk, rå', '6.2', 34, [{ name: 'stk (middels)', g: 160 }]),
  f('Løk, kokt', '6.2', 30),
  f('Tomat, hakket, tetrapak', '6.6', 22),
  f('Tomat, uspesifisert, rå', '6.2', 19, [{ name: 'stk', g: 90 }]),
  f('Smør', '8.1', 726, [{ name: 'spiseskje', g: 13 }], { fat: 82, sat: 51 }),
  f('Matfløte, 18 % fett', '1.3', 190, [{ name: 'desiliter', g: 100 }]),
  f('Tomatpuré', '6.6', 95, [{ name: 'desiliter', g: 100 }, { name: 'spiseskje', g: 18 }]),
  f('Gurkemeie, malt', '16', 312, [{ name: 'teskje', g: 3 }]),
  f('Salt, bordsalt', '10.7', 0, [{ name: 'teskje', g: 7 }]),
  f('Saltstenger', '10.5', 380),
  f('Ingefærrot, rå', '6.2', 80, [{ name: 'spiseskje', g: 9 }, { name: 'cm rot', g: 3 }]),
  f('Gulrot, norsk, rå', '6.2', 36, [{ name: 'stk', g: 80 }]),
  f('Ris, polert, basmatiris, tørr', '5.2', 350, [{ name: 'desiliter', g: 80 }]),
  f('Ris, basmati, kokt', '5.2', 130),
  f('Sjampinjong, champignon, rå', '6.2', 22),
];

(async () => {
  // --- Linjer ---
  const L = (s) => R.parseLine(s);
  assert.deepEqual(pick(L('600 g kyllingfilet, i biter')), { qty: 600, name: 'kyllingfilet, i biter', g: 1 });
  assert.equal(L('2 dl matfløte').unit.ml, 100);
  assert.equal(L('1,5 di rømme').unit.ml, 100, 'OCR leser dl som di');
  assert.equal(L('½ ts salt').qty, 0.5);
  assert.equal(L('1 1/2 dl melk').qty, 1.5);
  assert.equal(L('1½ dl melk').qty, 1.5);
  assert.equal(L('2-3 fedd hvitløk').qty, 2.5);
  assert.equal(L('500g kjøttdeig').unit.g, 1);
  assert.equal(L('3 fedd hvitløk').unit.count, 'fedd');
  assert.equal(L('2 tbsp olive oil').unit.ml, 15);
  assert.equal(L('1 boks hakkede tomater (400 g)').grams, 400);
  assert.equal(L('• 2 gulrøtter').name, 'gulrøtter');
  assert.equal(L('Kyllingfilet 500 g').qty, 500, 'mengde til slutt');
  assert.equal(L('Ingredienser:'), null);
  assert.equal(L('Slik gjør du'), null);
  assert.equal(L('Bland yoghurt og krydder og la kyllingen marinere i minst en time før du steker den i en stor panne med litt olje.'), null);
  assert.equal(L('Salt og pepper').qty, null);
  const text = 'Butter chicken (4 porsjoner)\nIngredienser:\n600 g kyllingfilet\n3 fedd hvitløk\nSalt og pepper';
  assert.equal(R.titleOf(text), 'Butter chicken');
  assert.equal(R.servingsOf(text), 4);
  assert.equal(R.servingsOf('Til 6 personer'), 6);
  assert.deepEqual(R.parseIngredients(text).map((x) => x.name), ['kyllingfilet', 'hvitløk', 'Salt og pepper']);

  // --- Matching ---
  const m = (s) => (R.matchIngredient(s, FOODS).items[0] || {}).name;
  assert.equal(m('kyllingfilet, i biter'), 'Kylling, filet, uten skinn, rå', 'råvare, ikke ferdigrett');
  assert.equal(m('hvitløk, presset'), 'Hvitløk, rå');
  assert.equal(m('stor løk, finhakket'), 'Løk, gul, norsk, rå');
  assert.equal(m('hakkede tomater'), 'Tomat, hakket, tetrapak');
  assert.equal(m('Salt og pepper'), 'Salt, bordsalt');
  assert.equal(m('gulrøtter'), 'Gulrot, norsk, rå');
  assert.equal(m('basmatiris'), 'Ris, polert, basmatiris, tørr', 'tørr ris i oppskrifter');
  assert.equal(m('ferske champignoner i skiver'), 'Sjampinjong, champignon, rå');
  assert.equal(m('drage'), undefined);

  // --- Gram ---
  const g = (line, name) => PC.ingredientGrams(L(line), FOODS.find((x) => x.name === name));
  assert.equal(g('3 fedd hvitløk', 'Hvitløk, rå').grams, 9);
  assert.equal(g('1 løk', 'Løk, gul, norsk, rå').grams, 160);
  assert.equal(g('2 ss tomatpuré', 'Tomatpuré').grams, 36);
  assert.equal(g('1 ts gurkemeie', 'Gurkemeie, malt').grams, 3);
  assert.equal(g('2 dl matfløte', 'Matfløte, 18 % fett').grams, 200);
  assert.equal(g('4 dl basmatiris', 'Ris, polert, basmatiris, tørr').grams, 320);
  assert.equal(g('2 cm ingefær', 'Ingefærrot, rå').grams, 6);
  assert.deepEqual(g('1 boks hakkede tomater', 'Tomat, hakket, tetrapak'), { grams: 400, estimated: true });
  assert.equal(g('Salt og pepper', 'Salt, bordsalt').grams, 0);

  // --- Næringsinnhold for retten ---
  const D = PC.dishNutrition([
    { grams: 600, item: FOODS[1] }, { grams: 50, item: FOODS[8] }, { grams: 0, item: FOODS[12] }, { grams: 100, item: null },
  ]);
  assert.equal(D.totalG, 650);
  assert.equal(D.count, 2);
  assert.equal(Math.round(D.n.kcal), Math.round((600 * 106 + 50 * 726) / 650));
  assert.equal(Math.round(D.n.prot * 10) / 10, Math.round(600 * 24 / 650 * 10) / 10);

  // --- Endepunkt ---
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-recipe-'));
  const cacheFile = path.join(dir, 'mvt.json');
  fs.writeFileSync(cacheFile, JSON.stringify({ v: 2, at: Date.now(), foods: FOODS }));
  const server = createServer({ dataFile: path.join(dir, 'db.json'), signupCode: '', food: createFood({ cacheFile, offline: true }) });
  await new Promise((ok) => server.listen(0, ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const post = (body) => fetch(base + '/api/food/recipe', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  try {
    let r = await post({ text: text + '\n1 boks hakkede tomater (400 g)\n2 stk drage' });
    assert.equal(r.status, 200);
    const j = await r.json();
    assert.equal(j.title, 'Butter chicken');
    assert.equal(j.servings, 4);
    const byName = Object.fromEntries(j.lines.map((x) => [x.name, x]));
    assert.equal(byName.kyllingfilet.item.name, 'Kylling, filet, uten skinn, rå');
    assert.equal(byName.kyllingfilet.grams, 600);
    assert.equal(byName.kyllingfilet.item.kw, undefined, 'interne felt fjernes');
    assert.equal(byName.hvitløk.grams, 9);
    assert.equal(byName['Salt og pepper'].optional, true);
    assert.equal(byName['hakkede tomater'].grams, 400);
    assert.equal(byName.drage.item, null, 'ukjent ingrediens');
    assert.ok(Array.isArray(byName.kyllingfilet.alts));
    assert.equal((await post({ text: '' })).status, 400);

    // Tekstgjenkjenning: støylinjer og fremgangsmåte uten treff tas ikke med.
    assert.equal(R.looksLikeText('Il ee .. mnr'), false);
    assert.equal(R.looksLikeText('aromasopp'), true);
    r = await post({ text: '600 g kyllingfilet\nIl ee .. mnr\ntl,r 3e\nRør godt og la det småkoke\n2 fedd hvitløk', ocr: true });
    const ocr = (await r.json()).lines;
    assert.equal(ocr[0].name, 'kyllingfilet'); assert.match(ocr[1].name, /hvitløk/);
    assert.equal(ocr.length, 2, 'bare ekte ingredienser');

    // AI-bildeanalyse: mengden som står vinner, ellers AI-ens anslag i gram.
    const fd = createFood({ cacheFile, offline: true });
    const items = await fd.recipeItems([
      { name: 'kyllingfilet stekt', amount: '150 g', grams: 150, sure: true },
      { name: 'hvitløk', amount: '2 fedd', grams: 10, sure: true },
      { name: 'løk', amount: '', grams: 60, sure: false },
    ]);
    assert.equal(items[0].item.name, 'Kylling, filet, stekt i fett');
    assert.equal(items[0].grams, 150);
    assert.equal(items[1].grams, 6, '2 fedd à 3 g, ikke AI-anslaget');
    assert.equal(items[2].grams, 60); assert.equal(items[2].estimated, true); assert.equal(items[2].unsure, true);
    assert.equal((await post({ text: 'x'.repeat(8001) })).status, 400);
    console.log('ok - retter: linjer, enheter, matching, gram, næringsinnhold og endepunkt');
  } finally {
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  console.log('Rett-tester bestått');
})().catch((e) => { console.error(e); process.exit(1); });

function pick(l) { return { qty: l.qty, name: l.name, g: l.unit && l.unit.g }; }
