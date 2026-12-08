// Kjør med: node PERFORMANCE_COACH/tests/food.test.js
// Matvaresøk og strekkoder: omregning fra Matvaretabellen og Open Food Facts, søk, cache, feil og summer i modellen.
// Bruker en falsk fetch med data i samme format som de ekte tjenestene. Ingen nettverk.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');
const { createFood, compactOff, compactFdc, processing, gtinVariants, loadSlv } = require('../server/food.js');
const PC = require('../app/model.js');

const c = (nutrientId, quantity, unit) => ({ sourceId: 'MI0002', nutrientId, quantity, unit });
const MVT = {
  foods: [
    {
      foodId: '05.003', foodName: 'Havregryn', foodGroupId: '5.2', searchKeywords: [],
      calories: { quantity: 369, unit: 'kcal' }, energy: { quantity: 1550, unit: 'kJ' },
      portions: [{ portionName: 'desiliter', quantity: 40, unit: 'g' }, { portionName: 'spiseskje', quantity: 6, unit: 'g' }],
      constituents: [c('Protein', 14.1, 'g'), c('Karbo', 57.6, 'g'), c('Fett', 6.9, 'g'), c('Fiber', 10.1, 'g'),
        c('Fe', 4.4, 'mg'), c('Mg', 130, 'mg'), c('Vit B1', 0.43, 'mg'), c('Se', 2, 'µg'), { sourceId: '10', nutrientId: 'Vit C' }],
    },
    {
      foodId: '02.001', foodName: 'Egg, rå', foodGroupId: '2', searchKeywords: ['hønseegg'],
      calories: { quantity: 149, unit: 'kcal' },
      portions: [{ portionName: 'stk', quantity: 55, unit: 'g' }, { portionName: 'desiliter', quantity: 100, unit: 'g' }],
      constituents: [c('Protein', 13, 'g'), c('Fett', 10.6, 'g'), c('Enumet', 4, 'g'), c('Flerum', 1.5, 'g'), c('Karbo', 0.4, 'g'), c('Vit D', 3.2, 'µg'), c('Vit B12', 1.1, 'µg')],
    },
    {
      foodId: '11.010', foodName: 'Barnemat, grøt, havregryn', foodGroupId: '11', searchKeywords: [],
      calories: { quantity: 90, unit: 'kcal' }, portions: [], constituents: [c('Protein', 3, 'g')],
    },
    {
      foodId: '10.100', foodName: 'Kjøleskapsgrøt, havregryn', foodGroupId: '10', searchKeywords: [],
      calories: { quantity: 114, unit: 'kcal' }, portions: [], constituents: [c('Protein', 5.5, 'g')],
    },
  ],
};
for (let i = 0; i < 120; i++) {
  MVT.foods.push({ foodId: 'x.' + i, foodName: `Fyllvare ${i}`, foodGroupId: '10', calories: { quantity: 100 }, portions: [], constituents: [] });
}

const OFF_PRODUCT = {
  code: '7038010009457',
  status: 1,
  product: {
    code: '7038010009457', product_name: 'Tine Skogsbaer Youghurt', product_name_nb: 'Tine Skogsbær Yoghurt', brands: 'Tine',
    quantity: '600 g', serving_quantity: 150, serving_size: '150 g',
    nutriments: {
      'energy-kcal_100g': 82, proteins_100g: 3.8, carbohydrates_100g: 9.4, fat_100g: 3, 'saturated-fat_100g': 1.9,
      sugars_100g: 9.3, fiber_100g: 0, salt_100g: 0.4, sodium_100g: 0.043, calcium_100g: 0.12, 'vitamin-d_100g': 0.0000004, 'vitamin-c_100g': 0.002,
    },
  },
};
const OFF_SEARCH = {
  hits: [
    { code: '5705830016553', product_name: 'Finvalsede havregryn', brands: ['xx:rema-1000'], nutriments: { 'energy-kcal_100g': 366, proteins_100g: 14 } },
    { code: '7072978006448', product_name: 'Havregryn', brands: ['xx:Felleskjøpet'], nutriments: { 'energy-kj_100g': 1573, proteins_100g: 12 } },
    { code: '7340191158016', product_name: 'Havregryn uten tall', brands: ['xx:365'] },
  ],
};

function fakeFetch(log, opts = {}) {
  return async (url, init) => {
    log.push({ url: String(url), ua: init && init.headers && init.headers['User-Agent'] });
    const json = (status, body) => ({ ok: status < 400, status, json: async () => body });
    const u = String(url);
    if (opts.down) throw new Error('getaddrinfo ENOTFOUND');
    if (u.startsWith('https://www.matvaretabellen.no/api/nb/foods.json')) return json(200, MVT);
    if (u.startsWith('https://search.openfoodfacts.org/search')) return opts.offDown ? json(503, {}) : json(200, OFF_SEARCH);
    if (u.startsWith('https://world.openfoodfacts.org/api/v2/product/7038010009457.json')) return json(200, OFF_PRODUCT);
    if (u.startsWith('https://world.openfoodfacts.org/api/v2/product/')) return json(404, { status: 0, status_verbose: 'product not found' });
    return json(500, {});
  };
}

async function run() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pc-food-'));

  // --- Omregning fra Open Food Facts (gram til mg/µg, kJ til kcal, natrium til salt) ---
  const y = compactOff(OFF_PRODUCT.product);
  assert.equal(y.id, 'off:7038010009457');
  assert.equal(y.name, 'Tine Skogsbær Yoghurt', 'norsk navn foretrekkes');
  assert.equal(y.brand, 'Tine');
  assert.equal(y.n.kcal, 82);
  assert.equal(y.n.ca, 120, 'kalsium i mg');
  assert.equal(y.n.vitD, 0.4, 'vitamin D i µg');
  assert.equal(y.n.vitC, 2, 'vitamin C i mg');
  assert.equal(y.n.na, 43, 'natrium i mg');
  assert.deepEqual(y.portions, [{ name: 'porsjon (150 g)', g: 150 }, { name: 'hele pakken', g: 600 }]);
  assert.equal(compactOff({ code: '1', product_name: 'X', nutriments: { 'energy-kj_100g': 418.4 } }).n.kcal, 100);
  assert.equal(compactOff({ code: '1', product_name: 'X', nutriments: { 'energy-kcal_100g': 10, sodium_100g: 0.4 } }).n.salt, 1);
  assert.equal(compactOff({ code: '1', product_name: 'Uten næring', nutriments: {} }), null, 'varer uten kalorier tas ikke med');
  assert.equal(compactOff({ code: '1', product_name: '', nutriments: { 'energy-kcal_100g': 1 } }), null);

  // --- Søk: Matvaretabellen først, cache på disk, merkevarer etterpå ---
  const log = [];
  const cacheFile = path.join(dir, 'mvt.json');
  const food = createFood({ fetch: fakeFetch(log), cacheFile, slv: false, fdcKey: '' });
  let r = await food.search('havregryn');
  const names = r.items.map((x) => x.name);
  assert.equal(names[0], 'Havregryn', 'eksakt treff først');
  assert.ok(names.indexOf('Kjøleskapsgrøt, havregryn') > 0);
  assert.ok(names.indexOf('Kjøleskapsgrøt, havregryn') < names.indexOf('Barnemat, grøt, havregryn'), 'barnemat sist');
  const oats = r.items[0];
  assert.equal(oats.id, 'mvt:05.003');
  assert.deepEqual(oats.n, { kcal: 369, prot: 14.1, carb: 57.6, fat: 6.9, fiber: 10.1, b1: 0.43, fe: 4.4, mg: 130, se: 2 });
  assert.deepEqual(oats.portions, [{ name: 'desiliter', g: 40 }, { name: 'spiseskje', g: 6 }]);
  assert.equal(oats.kw, undefined, 'interne felt sendes ikke');
  const branded = r.items.filter((x) => x.source === 'off');
  assert.deepEqual(branded.map((x) => x.name), ['Havregryn', 'Finvalsede havregryn'], 'norske strekkoder først, varer uten tall fjernet');
  assert.equal(branded[0].n.kcal, 376, 'kJ regnes om');
  assert.equal(branded[1].brand, 'Rema 1000');
  assert.ok(fs.existsSync(cacheFile), 'tabellen lagres på disk');
  assert.ok(log.every((x) => /^Tenata/.test(x.ua)), 'egen User-Agent');

  r = await food.search('hønseegg');
  assert.equal(r.items[0].name, 'Egg, rå', 'søkeord fra tabellen');
  r = await food.search('egg rå');
  assert.equal(r.items[0].name, 'Egg, rå', 'flere ord');
  assert.equal(r.items[0].n.mufa, 4, 'enumettet fett fra tabellen');
  assert.equal(r.items[0].n.pufa, 1.5);
  assert.deepEqual((await food.search('e')).items, [], 'for kort søk');

  // Estimater for retter som ikke står i tabellene.
  r = await food.search('kebabpizza');
  assert.equal(r.items[0].name, 'Kebabpizza');
  assert.equal(r.items[0].source, 'est');
  assert.ok(r.items[0].portions.some((p) => p.g > 500), 'hel pizza som porsjon');
  assert.equal(r.items[0].kw, undefined);
  r = await food.search('smashburger');
  assert.ok(r.items.filter((x) => x.source === 'est').length >= 2);
  r = await food.search('kebab pizza');
  assert.equal(r.items[0].name, 'Kebabpizza', 'to ord i annen rekkefølge');
  r.items[0].n.kcal = 1;
  assert.notEqual((await food.search('kebabpizza')).items[0].n.kcal, 1, 'listen endres ikke av den som bruker treffet');
  const { DISHES } = require('../server/sources/retter.js');
  assert.ok(DISHES.length >= 600, 'mange retter');
  assert.equal(new Set(DISHES.map((d) => d.id)).size, DISHES.length, 'unike id-er');
  for (const q of ['big mac', 'sushi', 'butter chicken', 'pinnekjøtt', 'latte', 'entrecote', 'kanelbolle']) {
    assert.ok((await food.search(q)).items.some((x) => x.source === 'est'), 'treff på ' + q);
  }
  for (const d of DISHES) {
    assert.ok(d.n.sat <= d.n.fat && d.n.sugar <= d.n.carb, 'mettet ≤ fett og sukker ≤ karbo: ' + d.name);
    if (/alkohol/.test(d.kw)) continue;
    const c = 4 * d.n.prot + 4 * d.n.carb + 9 * d.n.fat + 2 * d.n.fiber;
    assert.ok(Math.abs(c - d.n.kcal) <= Math.max(8, d.n.kcal * 0.12), 'kalorier stemmer med makro: ' + d.name);
    assert.ok(d.portions.length && d.portions.every((p) => p.g > 0), 'porsjon: ' + d.name);
  }

  const before = log.length;
  await food.search('havregryn');
  assert.equal(log.length, before, 'samme søk hentes fra cache');

  // Ny instans leser tabellen fra disk uten å laste ned på nytt.
  const log2 = [];
  const food2 = createFood({ fetch: fakeFetch(log2, { offDown: true }), cacheFile, slv: false, fdcKey: '' });
  r = await food2.search('havregryn');
  assert.equal(r.items[0].name, 'Havregryn');
  assert.equal(r.brandedUnavailable, true, 'Open Food Facts nede: tabellen virker likevel');
  assert.ok(!log2.some((x) => x.url.includes('matvaretabellen')));

  // Gammelt format på disk lastes ned på nytt.
  const oldFile = path.join(dir, 'gammel.json');
  fs.writeFileSync(oldFile, JSON.stringify({ at: Date.now(), foods: [{ id: 'mvt:1', name: 'Havregryn', n: { kcal: 1 }, portions: [], kw: '' }] }));
  const log4 = [];
  r = await createFood({ fetch: fakeFetch(log4), cacheFile: oldFile, slv: false, fdcKey: '' }).search('havregryn');
  assert.equal(r.items[0].n.kcal, 369);
  assert.equal(JSON.parse(fs.readFileSync(oldFile, 'utf8')).v, 2);

  // Helt uten nett og uten cache: tomt svar, ingen krasj.
  const food3 = createFood({ fetch: fakeFetch([], { down: true }), cacheFile: path.join(dir, 'tom.json'), slv: false, fdcKey: '' });
  r = await food3.search('havregryn');
  assert.deepEqual(r.items, []);

  // --- Strekkoder ---
  const b = await food.barcode('7038010009457');
  assert.equal(b.name, 'Tine Skogsbær Yoghurt');
  assert.equal(await food.barcode('7000000000000'), null);
  assert.equal(await food.barcode('12'), null, 'for kort kode slås ikke opp');

  // --- Endepunktene i serveren ---
  const server = createServer({ dataFile: path.join(dir, 'db.json'), signupCode: '', food: createFood({ fetch: fakeFetch([]), cacheFile: path.join(dir, 'srv.json'), slv: false, fdcKey: '' }) });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const get = async (p) => { const res = await fetch(base + p); return { status: res.status, data: await res.json() }; };
  try {
    let s = await get('/api/food/search?q=Havregryn');
    assert.equal(s.status, 200, 'åpent uten innlogging');
    assert.equal(s.data.items[0].name, 'Havregryn');
    s = await get('/api/food/barcode/7038010009457');
    assert.equal(s.status, 200);
    assert.equal(s.data.item.n.kcal, 82);
    s = await get('/api/food/barcode/7000000000000');
    assert.equal(s.status, 404);
    assert.match(s.data.error, /Fant ikke varen/);
    assert.equal((await get('/api/food/barcode/abc')).status, 400);
    assert.equal((await get('/api/food/barcode/12')).status, 400);
    // Begrensning per IP
    let last;
    for (let i = 0; i < 90; i++) last = await get('/api/food/search?q=x');
    assert.equal(last.status, 429);
  } finally {
    server.close();
  }

  // --- Modellen: summer, porsjoner og forslag til mål ---
  const entries = [
    { grams: 60, n: oats.n },
    { grams: 110, n: { kcal: 149, prot: 13, vitD: 3.2 } },
  ];
  const T = PC.foodTotals(entries);
  assert.equal(Math.round(T.sum.kcal), Math.round(369 * 0.6 + 149 * 1.1));
  assert.equal(Math.round(T.sum.prot * 10) / 10, Math.round((14.1 * 0.6 + 13 * 1.1) * 10) / 10);
  assert.equal(T.has.vitD, 1, 'teller hvor mange matvarer som har tallet');
  assert.equal(T.count, 2);
  assert.deepEqual(PC.foodTotals([]).sum, {});
  assert.deepEqual(PC.foodTargets(75), { kcal: 2500, prot: 120, carb: 318, fat: 83 });
  assert.equal(PC.foodTargets(null), null);
  assert.equal(PC.mealFor(new Date('2026-12-05T07:30')), 'frokost');
  assert.equal(PC.mealFor(new Date('2026-12-05T17:30')), 'middag');
  // --- Kort vurdering per makronæringsstoff ---
  const tone = (n, k) => PC.foodInsights(n).find((x) => x.k === k);
  assert.match(tone({ kcal: 148, prot: 13 }, 'prot').text, /^Høyt proteininnhold: 13 g, 35 %/);
  assert.equal(tone({ kcal: 148, prot: 13 }, 'prot').tone, 'green');
  assert.equal(tone({ kcal: 369, prot: 14.1 }, 'prot').tone, 'lightgreen');
  assert.equal(tone({ kcal: 88, prot: 1.1 }, 'prot').tone, 'yellow');
  assert.equal(tone({ kcal: 892, prot: 0.2 }, 'prot').tone, 'yellow', 'mangel på protein er ikke skadelig');
  assert.match(tone({ kcal: 369, prot: 14.1 }, 'prot').text, /^Kilde til protein/);
  assert.match(tone({ kcal: 88, prot: 1.1 }, 'prot').text, /^Lite protein/);
  assert.equal(tone({ kcal: 369, carb: 57.6, sugar: 1, fiber: 10.1 }, 'carb').text, 'Mye karbohydrater: 58 g, lite sukker og fiberrik (10 g).');
  assert.equal(tone({ kcal: 511, carb: 59, sugar: 54 }, 'carb').tone, 'red');
  assert.equal(tone({ kcal: 511, carb: 59, sugar: 54, fiber: 4 }, 'carb').tone, 'red', 'litt fiber redder ikke mye sukker');
  assert.equal(tone({ kcal: 88, carb: 20, sugar: 15 }, 'carb').tone, 'yellow');
  assert.equal(tone({ kcal: 369, carb: 57.6, sugar: 1, fiber: 10.1 }, 'carb').tone, 'green');
  assert.equal(tone({ kcal: 150, carb: 30, sugar: 2 }, 'carb').tone, 'lightgreen');
  assert.equal(tone({ kcal: 223, fat: 16, sat: 3, mufa: 7, pufa: 6, omega3: 2.6 }, 'fat').text, '16 g fett, mye umettet fett (13 g) og mye omega-3 (2,6 g).');
  assert.equal(tone({ kcal: 223, fat: 16, sat: 3, mufa: 7, pufa: 6 }, 'fat').tone, 'green', 'god fettkvalitet');
  assert.equal(tone({ kcal: 223, fat: 16, sat: 3, mufa: 7, pufa: 6, omega3: 2.6 }, 'fat').tone, 'green');
  assert.equal(tone({ kcal: 150, fat: 11, sat: 3, mufa: 4, pufa: 1.5 }, 'fat').tone, 'yellow');
  // Olivenolje: god fettkvalitet. En spiseskje er lite for en aktiv utøver, 100 g er mye for alle.
  const olive = { kcal: 884, fat: 100, sat: 14, mufa: 73, pufa: 10 };
  const ins = (n, ctx, k) => PC.foodInsights(n, ctx).find((x) => x.k === k);
  assert.equal(ins(olive, { grams: 10, kcal: 3600 }, 'fat').tone, 'green');
  assert.equal(ins(olive, { grams: 10, kcal: 3600 }, 'fat').text, 'Mye fett: 100 g og mye umettet fett (83 g).');
  assert.equal(ins(olive, { grams: 10, kcal: 3600 }, 'kcal').tone, 'green');
  assert.match(ins(olive, { grams: 10, kcal: 3600 }, 'kcal').text, /^Energitett \(884 kcal per 100 g\)\. 88 kcal i 10 g er 2 % av dagsbehovet ditt \(3600 kcal\)\.$/);
  assert.equal(ins(olive, { grams: 30, kcal: 3600 }, 'kcal').tone, 'lightgreen');
  assert.equal(ins(olive, { grams: 30, kcal: 1800 }, 'kcal').tone, 'yellow', 'samme mengde er mer for en med lavt behov');
  assert.equal(ins(olive, { grams: 100, kcal: 2000 }, 'kcal').tone, 'red');
  assert.equal(ins(olive, { grams: 100, kcal: 2000 }, 'fat').tone, 'lightgreen', 'mye mettet fett totalt trekker ned');
  assert.match(ins(olive, {}, 'kcal').text, /et vanlig dagsbehov \(2000 kcal\)/);
  assert.equal(tone({ kcal: 720, fat: 81, sat: 51, mufa: 20, pufa: 3 }, 'fat').tone, 'red', 'smør');
  assert.equal(ins({ kcal: 720, fat: 81, sat: 51, mufa: 20, pufa: 3 }, { grams: 10, kcal: 3600 }, 'fat').tone, 'red', 'smør er mest mettet fett');
  assert.equal(ins({ kcal: 350, fat: 27, sat: 17, mufa: 7, pufa: 1 }, { grams: 10, kcal: 3000 }, 'fat').tone, 'yellow', 'en ostskive');
  assert.equal(tone({ kcal: 40, fat: 0.5 }, 'fat').tone, 'green', 'lite fett er bra');
  assert.equal(tone({ salt: 2 }, 'salt').tone, 'red');
  assert.equal(tone({ salt: 1.1 }, 'salt').tone, 'yellow');
  assert.equal(tone({ salt: 0.5 }, 'salt').tone, 'lightgreen');
  assert.equal(tone({ salt: 0.1 }, 'salt').tone, 'green');
  assert.deepEqual([50, 150, 300, 600].map((k) => tone({ kcal: k }, 'kcal').tone), ['green', 'lightgreen', 'yellow', 'red']);
  assert.deepEqual([50, 150, 300, 600].map((k) => ins({ kcal: k }, { grams: 100, kcal: 4000 }, 'kcal').tone), ['green', 'green', 'lightgreen', 'yellow'], 'høyt behov');
  // --- Personlig energibehov ---
  const sess = [];
  for (let i = 0; i < 28; i++) if (i % 7 < 5) sess.push({ date: PC.addDays('2026-12-05', -i), minutes: 90, rpe: 7, type: 'styrke' });
  const hi = PC.energyNeeds({ weightKg: 80, heightCm: 182, birthYear: 2000, sex: 'mann', activity: 'middels', sessions: sess,
    checkins: [{ date: '2026-12-04', sleepHours: 6 }, { date: '2026-12-03', sleepHours: 6.5 }, { date: '2026-12-02', sleepHours: 6 }] }, '2026-12-05');
  assert.equal(hi.bmr, 1813, 'Mifflin-St Jeor');
  assert.equal(hi.carbPerKg, 6.5);
  assert.ok(hi.kcal >= 3300 && hi.kcal <= 3600, String(hi.kcal));
  assert.equal(hi.sleep, 6.2);
  assert.match(hi.notes.join(' '), /Kort søvn/);
  assert.deepEqual(hi.missing, []);
  const lo = PC.energyNeeds({ weightKg: 80, heightCm: 182, birthYear: 2000, sex: 'mann', activity: 'lav' }, '2026-12-05');
  assert.ok(lo.kcal < hi.kcal - 800, 'trening og aktivitet gir mye høyere behov');
  assert.equal(lo.training, 0);
  assert.match(lo.notes.join(' '), /Ingen økter/);
  const old = PC.energyNeeds({ weightKg: 80, heightCm: 182, birthYear: 1960, sex: 'mann', activity: 'lav' }, '2026-12-05');
  assert.ok(old.bmr < lo.bmr, 'lavere med alder');
  assert.equal(old.protPerKg, 1.8);
  const teen = PC.energyNeeds({ weightKg: 60, heightCm: 170, birthYear: 2010, sex: 'kvinne', activity: 'lav' }, '2026-12-05');
  assert.match(teen.notes.join(' '), /Unge utøvere/);
  const cut = PC.energyNeeds({ weightKg: 80, sport: 'mma', targetWeightKg: 77 }, '2026-12-05');
  assert.equal(cut.protPerKg, 2.0);
  assert.deepEqual(cut.missing, ['fødselsår', 'høyde', 'kjønn', 'hverdagsaktivitet']);
  const big = PC.energyNeeds({ weightKg: 70, heightCm: 175, birthYear: 1995, sex: 'mann', activity: 'lav',
    sessions: Array.from({ length: 28 }, (_, i) => ({ date: PC.addDays('2026-12-05', -i), minutes: 200, rpe: 6 })) }, '2026-12-05');
  assert.equal(big.carbPerKg, 10);
  assert.ok(big.fat * 9 >= big.kcal * 0.19, 'fett minst ~20 %');
  assert.equal(PC.energyNeeds({}), null);
  assert.equal(tone({ fe: 4.4, mg: 130 }, 'micro').tone, 'green');
  assert.equal(tone({ vitC: 20 }, 'micro').tone, 'lightgreen');
  assert.equal(tone({ salt: 0.1 }, 'salt').text, 'Lite salt.');
  assert.match(tone({ fe: 4.4, mg: 130, vitC: 20 }, 'micro').text, /^Rik på jern og magnesium, og kilde til vitamin C\.$/);
  assert.equal(tone({ kcal: 100 }, 'micro'), undefined);
  assert.deepEqual(PC.foodInsights({}), []);
  // Umettet fett fra begge kilder
  assert.equal(compactOff({ code: '1', product_name: 'Olje', nutriments: { 'energy-kcal_100g': 900, 'monounsaturated-fat_100g': 70, 'polyunsaturated-fat_100g': 10 } }).n.mufa, 70);
  for (const x of PC.NUTRIENTS) assert.ok(require('../server/food.js').MAP[x.k], 'alle nøkler finnes i serveren: ' + x.k);


  // Bearbeiding: bare det som er verdt å nevne gir kommentar.
  const pølse = processing({ nova_group: 4, additives_tags: ['en:e250', 'en:e300', 'en:e451'], ingredients_text: 'Svinekjøtt 70%, vann, solsikkeolje, salt, soyalecitin, natriumnitritt' });
  assert.deepEqual(pølse, { nova: 4, add: ['e250', 'e451'], oils: ['solsikke'] });
  const pi = PC.processingInsight(pølse);
  assert.equal(pi.tone, 'red');
  assert.match(pi.text, /konserveringsmidler \(E250 natriumnitritt\)/);
  assert.match(pi.text, /frøoljer \(solsikke\)/);
  const gryn = processing({ nova_group: 4, ingredients_text: 'havregryn, sukker, rapsolje, salt, soyalecitin' });
  assert.deepEqual(gryn, { nova: 4 }, 'rapsolje og soyalecitin flagges ikke');
  assert.equal(PC.processingInsight(gryn).tone, 'lightgreen');
  assert.equal(processing({ ingredients_text: 'mel, vann, gjær, salt, solsikkeolje, sukker, eddik, krydder' }).oils, undefined, 'olje sent i listen er ikke høyt innhold');
  assert.equal(processing({}), null);
  assert.equal(PC.processingInsight({ nova: 1 }).tone, 'green');
  assert.equal(PC.foodInsights({ kcal: 100 }, { proc: pølse })[0].k, 'proc');
  assert.ok(compactOff({ code: '1', product_name: 'X', nova_group: 4, additives_tags: ['en:e211'], nutriments: { 'energy-kcal_100g': 10 } }).proc.add.includes('e211'));

  // --- Offisielle kilder: Livsmedelsverket og USDA FoodData Central ---
  const slv = loadSlv();
  assert.ok(slv.length > 2000, 'svensk tabell er med');
  assert.ok(slv.every((x) => x.id.startsWith('slv:') && x.n.kcal != null));
  const usdaFood = { fdcId: 1, dataType: 'Branded', description: 'BEEF FRANKS', brandOwner: 'ACME FOODS', gtinUpc: '0012345678905',
    servingSize: 50, servingSizeUnit: 'g', householdServingFullText: '1 FRANK', ingredients: 'BEEF, WATER, SALT, SODIUM PHOSPHATE, SODIUM NITRITE.',
    foodNutrients: [{ nutrientNumber: '208', value: 300, unitName: 'KCAL' }, { nutrientNumber: '203', value: 12, unitName: 'G' }, { nutrientNumber: '307', value: 1000, unitName: 'MG' }] };
  const fx = compactFdc(usdaFood);
  assert.equal(fx.source, 'fdc');
  assert.equal(fx.name, 'Beef Franks');
  assert.equal(fx.n.salt, 2.5);
  assert.deepEqual(fx.portions, [{ name: 'porsjon (1 frank)', g: 50 }]);
  assert.deepEqual(fx.proc.add.sort(), ['e250', 'e339']);
  assert.equal(compactFdc({ fdcId: 2, dataType: 'Foundation', description: 'Kale, raw', foodNutrients: [{ nutrientNumber: '957', value: 49 }] }).n.kcal, 49);
  assert.ok(gtinVariants('12345678905').includes('0012345678905'));
  // Strekkode: USDA først, Open Food Facts som reserve. Nøkkelen sendes i header, ikke i adressen.
  const calls = [];
  const fdcFetch = async (url, opt) => {
    calls.push({ url, key: opt.headers['X-Api-Key'] });
    const u = new URL(url);
    if (u.hostname === 'api.nal.usda.gov') return { ok: true, status: 200, json: async () => ({ foods: u.searchParams.get('query') === '0012345678905' ? [usdaFood] : [] }) };
    return { ok: false, status: 404, json: async () => null };
  };
  const fdcFood = createFood({ fetch: fdcFetch, fdcKey: 'test-nøkkel', slv: false, cacheFile: path.join(dir, 'fdc.json') });
  const bc = await fdcFood.barcode('12345678905');
  assert.equal(bc && bc.id, 'fdc:1');
  assert.ok(calls.every((c) => !c.url.includes('test-nøkkel') && (c.key === 'test-nøkkel' || !c.url.includes('nal.usda'))));
  // Uten nøkkel spørres ikke USDA.
  const noKey = [];
  await createFood({ fetch: async (url) => { noKey.push(url); return { ok: false, status: 404, json: async () => null }; }, fdcKey: '', slv: false, cacheFile: path.join(dir, 'nk.json') }).barcode('12345678905');
  assert.ok(noKey.every((u) => !u.includes('nal.usda')));

  // Kassalapp: norske dagligvarer fra alle kjedene, bare med nøkkel. Nøkkelen sendes i header.
  const kp = { id: 7, name: 'Aromasopp 250g', brand: 'Bama', ean: '7039610000318', weight: 250, weight_unit: 'g',
    nutrition: [{ code: 'energi_kj', amount: 92 }, { code: 'energi_kcal', amount: 22 }, { code: 'protein', amount: 3.1 }, { code: 'karbohydrater', amount: 0.3 }, { code: 'fett_totalt', amount: 0.3 }, { code: 'mettet_fett', amount: 0.1 }, { code: 'salt', amount: 0 }] };
  const ck = SO_compact(kp);
  assert.deepEqual([ck.id, ck.source, ck.n.kcal, ck.n.prot, ck.n.fat, ck.n.sat, ck.portions[0].g], ['kassal:7039610000318', 'kassal', 22, 3.1, 0.3, 0.1, 250]);
  assert.equal(SO_compact({ name: 'Tom', nutrition: [{ code: 'energi_kcal', amount: 0 }] }), null, 'uten næringsinnhold vises ikke');
  const kcalls = [];
  const kFetch = async (url, opt) => {
    kcalls.push({ url, auth: opt.headers.Authorization });
    const u = new URL(url);
    if (u.hostname === 'kassal.app' && u.pathname === '/api/v1/products') return { ok: true, status: 200, json: async () => ({ data: [kp, Object.assign({}, kp, { id: 8 })] }) };
    if (u.hostname === 'kassal.app' && u.pathname.startsWith('/api/v1/products/ean/')) return { ok: true, status: 200, json: async () => ({ data: { ean: kp.ean, products: [kp], nutrition: kp.nutrition } }) };
    return { ok: false, status: 404, json: async () => null };
  };
  const kFile = path.join(dir, 'kassal-mvt.json');
  fs.writeFileSync(kFile, JSON.stringify({ v: 2, at: Date.now(), foods: [{ id: 's', name: 'Sjampinjong, champignon, rå', kw: '', group: '6.2', source: 'mvt', n: { kcal: 22, prot: 3 }, portions: [] }] }));
  const kFood = createFood({ fetch: kFetch, kassalKey: 'k-nøkkel', fdcKey: '', slv: false, cacheFile: kFile });
  const ks = await kFood.search('aromasopp');
  assert.equal(ks.items[0].name, 'Sjampinjong, champignon, rå', 'butikknavn finner matvaren i Matvaretabellen');
  assert.equal(ks.items.filter((x) => x.source === 'kassal').length, 1, 'samme strekkode fra flere kjeder vises én gang');
  assert.equal((await kFood.barcode(kp.ean)).id, 'kassal:' + kp.ean);
  assert.ok(kcalls.filter((c) => c.url.includes('kassal.app')).every((c) => c.auth === 'Bearer k-nøkkel' && !c.url.includes('k-nøkkel')));
  const noK = [];
  await createFood({ fetch: async (url) => { noK.push(url); return { ok: false, status: 404, json: async () => null }; }, kassalKey: '', fdcKey: '', slv: false, cacheFile: kFile }).search('aromasopp');
  assert.ok(noK.every((u) => !u.includes('kassal.app')), 'uten nøkkel spørres ikke Kassalapp');
  console.log('food: alle tester bestått');
}

const SO_compact = (p) => require('../server/food.js').compactKassal(p);
run().catch((e) => { console.error(e); process.exit(1); });
