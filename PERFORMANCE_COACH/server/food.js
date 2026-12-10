'use strict';
/*
 * Tenata – matvaresøk.
 *
 * To kilder:
 *  - Matvaretabellen (Mattilsynet, CC BY 4.0): ca. 2100 rene matvarer og retter med fullt næringsinnhold.
 *    Hele tabellen lastes ned én gang, lagres komprimert på disk og søkes lokalt. Fornyes hver 30. dag.
 *  - Open Food Facts (ODbL): merkevarer og strekkoder. Slås opp ved behov og mellomlagres i minnet.
 *
 * Alle verdier er per 100 g (eller 100 ml for drikke). Nøkler og enheter står i NUTRIENTS.
 */
const fs = require('node:fs');
const path = require('node:path');
const R = require('./recipe.js');
const { DISHES } = require('./sources/retter.js');
const { withAliases } = require('./aliases.js');

const MVT_URL = 'https://www.matvaretabellen.no/api/nb/foods.json';
const OFF_SEARCH = 'https://search.openfoodfacts.org/search';
const KASSAL = 'https://kassal.app/api/v1/';
const OFF_PRODUCT = 'https://world.openfoodfacts.org/api/v2/product/';
const OFF_FIELDS = 'code,product_name,product_name_nb,product_name_no,brands,nutriments,serving_quantity,serving_size,quantity,additives_tags,additives_original_tags,nova_group,ingredients_text,ingredients_text_nb,ingredients_text_no,ingredients_text_en';
const USER_AGENT = 'Tenata/1.0 (treningsapp; matvaresok)';
const MVT_MAX_AGE = 30 * 24 * 3600 * 1000;
// Økes når komprimeringen endres, så tabellen på disk lastes ned på nytt.
const MVT_FORMAT = 2;
const CACHE_MAX = 800;
const TIMEOUT_MS = 6000;

// Nøkkel → [Matvaretabellen-id, Open Food Facts-nøkkel, faktor fra OFF (gram) til vår enhet]
const MAP = {
  kcal: [null, 'energy-kcal_100g', 1],
  prot: ['Protein', 'proteins_100g', 1],
  carb: ['Karbo', 'carbohydrates_100g', 1],
  fat: ['Fett', 'fat_100g', 1],
  sat: ['Mettet', 'saturated-fat_100g', 1],
  mufa: ['Enumet', 'monounsaturated-fat_100g', 1],
  pufa: ['Flerum', 'polyunsaturated-fat_100g', 1],
  sugar: ['Mono+Di', 'sugars_100g', 1],
  fiber: ['Fiber', 'fiber_100g', 1],
  salt: ['NaCl', 'salt_100g', 1],
  omega3: ['Omega-3', 'omega-3-fat_100g', 1],
  vitA: ['Vit A', 'vitamin-a_100g', 1e6],
  vitD: ['Vit D', 'vitamin-d_100g', 1e6],
  vitE: ['Vit E', 'vitamin-e_100g', 1e3],
  b1: ['Vit B1', 'vitamin-b1_100g', 1e3],
  b2: ['Vit B2', 'vitamin-b2_100g', 1e3],
  b3: ['Niacin', 'vitamin-pp_100g', 1e3],
  b6: ['Vit B6', 'vitamin-b6_100g', 1e3],
  folate: ['Folat', 'vitamin-b9_100g', 1e6],
  b12: ['Vit B12', 'vitamin-b12_100g', 1e6],
  vitC: ['Vit C', 'vitamin-c_100g', 1e3],
  ca: ['Ca', 'calcium_100g', 1e3],
  fe: ['Fe', 'iron_100g', 1e3],
  mg: ['Mg', 'magnesium_100g', 1e3],
  k: ['K', 'potassium_100g', 1e3],
  na: ['Na', 'sodium_100g', 1e3],
  zn: ['Zn', 'zinc_100g', 1e3],
  se: ['Se', 'selenium_100g', 1e6],
  i: ['I', 'iodine_100g', 1e6],
  p: ['P', 'phosphorus_100g', 1e3],
  cu: ['Cu', 'copper_100g', 1e3],
};

const round = (v) => {
  if (v == null || !isFinite(v)) return null;
  const a = Math.abs(v);
  const d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
  return Number(v.toFixed(d));
};

const norm = (s) => String(s || '').toLowerCase().normalize('NFC').replace(/[^a-z0-9æøåäöüé%,. ]+/g, ' ').replace(/\s+/g, ' ').trim();
const words = (s) => norm(s).split(/[ ,.]+/).filter(Boolean);

// ---------- Matvaretabellen ----------

function compactMvt(food) {
  const n = {};
  const byId = {};
  for (const c of food.constituents || []) if (c.quantity != null) byId[c.nutrientId] = c.quantity;
  if (food.calories && food.calories.quantity != null) n.kcal = food.calories.quantity;
  for (const [key, [id]] of Object.entries(MAP)) {
    if (id && byId[id] != null) n[key] = round(byId[id]);
  }
  const portions = (food.portions || [])
    .filter((p) => p.unit === 'g' && p.quantity > 0)
    .map((p) => ({ name: p.portionName, g: p.quantity }));
  return {
    id: 'mvt:' + food.foodId,
    name: food.foodName,
    source: 'mvt',
    group: food.foodGroupId || '',
    kw: (food.searchKeywords || []).join(' '),
    n,
    portions,
  };
}

// ---------- Open Food Facts ----------

function offName(p) {
  return String(p.product_name_nb || p.product_name_no || p.product_name || '').trim();
}

function offBrand(p) {
  const b = Array.isArray(p.brands) ? p.brands : String(p.brands || '').split(',');
  const first = String(b[0] || '').replace(/^[a-z]{2}:/, '').replace(/-/g, ' ').trim();
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : '';
}

// Tilsetningsstoffer som er verdt å nevne. Gruppe → E-numre. Mange E-stoffer er harmløse (f.eks. E300 C-vitamin),
// så bare disse gruppene gir kommentar.
const ADDITIVE_GROUPS = {
  nitritt: ['e249', 'e250', 'e251', 'e252'],
  benzoat: ['e210', 'e211', 'e212', 'e213'],
  sulfitt: ['e220', 'e221', 'e222', 'e223', 'e224', 'e225', 'e226', 'e227', 'e228'],
  antioks: ['e310', 'e319', 'e320', 'e321'],
  farge: ['e102', 'e104', 'e110', 'e122', 'e124', 'e129', 'e171', 'e150c', 'e150d'],
  sotning: ['e950', 'e951', 'e952', 'e954', 'e955'],
  emulgator: ['e407', 'e432', 'e433', 'e435', 'e436', 'e466', 'e471'],
  fosfat: ['e338', 'e339', 'e340', 'e341', 'e450', 'e451', 'e452'],
};
const ADDITIVE_GROUP = {};
for (const [g, list] of Object.entries(ADDITIVE_GROUPS)) for (const e of list) ADDITIVE_GROUP[e] = g;
// Raffinerte frøoljer med mye omega-6. Rapsolje (mye omega-3) og olivenolje regnes ikke med.
const SEED_OILS = [
  ['solsikke', /solsikke|sunflower|girasol|suncokret|sonnenblumen/i],
  ['soya', /soya|soja|soybean/i],
  ['mais', /mais(?:olje|öl|kim)|corn oil|maíz|kukuruz/i],
  ['bomullsfrø', /bomullsfr|cottonseed|algodón/i],
  ['druekjerne', /druekjerne|grapeseed|traubenkern|pepita de uva/i],
  ['safflor', /saflor|safflor|safflower|cártamo/i],
];
const OIL_WORD = /olje|oil|öl|aceite|ulje|fett|fat|grasa/i;

// Bearbeiding fra Open Food Facts: NOVA-gruppe, tilsetningsstoffer som bør nevnes, og fett som er verdt å merke seg.
function processing(p) {
  const out = {};
  const nova = Number(p.nova_group);
  if (nova >= 1 && nova <= 4) out.nova = nova;
  const tags = [].concat(p.additives_tags || [], p.additives_original_tags || []).map((t) => String(t).replace(/^[a-z]{2}:/, '').toLowerCase());
  const add = [...new Set(tags.filter((e) => ADDITIVE_GROUP[e]))].slice(0, 8);
  if (add.length) out.add = add;
  const text = String(p.ingredients_text_nb || p.ingredients_text_no || p.ingredients_text || p.ingredients_text_en || '').slice(0, 3000);
  if (text) {
    // Ingrediensene står etter mengde: de første 40 % av listen regnes som «høyt innhold».
    const parts = text.split(/[,;(]/).map((x) => x.trim()).filter(Boolean);
    const early = parts.slice(0, Math.max(3, Math.ceil(parts.length * 0.4)));
    const oils = [], anyOils = [];
    parts.forEach((x, i) => {
      if (!OIL_WORD.test(x) && !/lecitin|lecithin/i.test(x)) return;
      if (/lecitin|lecithin/i.test(x)) return; // soyalecitin er en emulgator i små mengder, ikke olje
      for (const [name, re] of SEED_OILS) if (re.test(x)) { anyOils.push(name); if (i < early.length) oils.push(name); }
    });
    if (oils.length) out.oils = [...new Set(oils)];
    else if (anyOils.length) out.oilsLow = [...new Set(anyOils)];
    if (/herd(?:et|a)|hydrogen|gehärt|hidrogenad|hidrogeniz/i.test(text) && !/ikke herd|non-hydrogen|unhydrogen/i.test(text)) out.hydro = true;
    if (/palm(?:e)?(?:olje|fett|oil|öl|kjerne)|aceite de palma|palmino/i.test(text)) out.palm = true;
  }
  return Object.keys(out).length ? out : null;
}

function compactOff(p) {
  const name = offName(p);
  const src = p.nutriments || {};
  if (!name || !p.code) return null;
  const n = {};
  for (const [key, [, offKey, f]] of Object.entries(MAP)) {
    const v = Number(src[offKey]);
    if (src[offKey] != null && src[offKey] !== '' && isFinite(v) && v >= 0) n[key] = round(v * f);
  }
  if (n.kcal == null && src['energy-kj_100g'] != null) n.kcal = round(Number(src['energy-kj_100g']) / 4.184);
  if (n.salt == null && n.na != null) n.salt = round(n.na * 2.5 / 1000);
  if (n.kcal == null) return null;
  const portions = [];
  const sq = Number(p.serving_quantity);
  if (sq > 0 && sq < 5000) portions.push({ name: p.serving_size ? `porsjon (${String(p.serving_size).slice(0, 30)})` : 'porsjon', g: round(sq) });
  const pq = /^\s*(\d+(?:[.,]\d+)?)\s*(g|ml)\s*$/i.exec(p.quantity || '');
  if (pq) {
    const g = Number(pq[1].replace(',', '.'));
    if (g > 0 && g <= 3000 && !portions.some((x) => x.g === g)) portions.push({ name: 'hele pakken', g });
  }
  const item = { id: 'off:' + p.code, code: String(p.code), name, brand: offBrand(p), source: 'off', n, portions };
  const proc = processing(p);
  if (proc) item.proc = proc;
  return item;
}

// ---------- Kassalapp (norske dagligvarer) ----------
// Varer fra alle de store norske dagligvarekjedene, med næringsinnhold fra varedeklarasjonen.
// Brukes bare når serveren har KASSAL_API_KEY.
const KASSAL_CODES = [
  ['kcal', /^energi_kcal$|kalorier|kcal/], ['prot', /^protein/], ['carb', /^karbohydrat/], ['sat', /^mettet/],
  ['fat', /^fett/], ['sugar', /^sukker/], ['fiber', /^kostfiber|^fiber/], ['salt', /^salt/],
];
function compactKassal(p, nutrition) {
  if (!p || !p.name) return null;
  const ean = String(p.ean || '').replace(/\D/g, '');
  const n = {};
  for (const x of nutrition || p.nutrition || []) {
    const code = String(x.code || x.display_name || '').toLowerCase();
    const v = Number(x.amount);
    if (!isFinite(v) || v < 0) continue;
    if (/kj/.test(code) && !/kcal/.test(code)) { if (n.kcal == null) n.kj = v; continue; }
    const hit = KASSAL_CODES.find(([, re]) => re.test(code));
    if (hit && n[hit[0]] == null) n[hit[0]] = round(v);
  }
  if (n.kcal == null && n.kj != null) n.kcal = round(n.kj / 4.184);
  delete n.kj;
  if (n.kcal == null || ![n.kcal, n.prot, n.carb, n.fat].some((v) => v > 0)) return null;
  const portions = [];
  const w = Number(p.weight);
  const unit = String(p.weight_unit || '').toLowerCase();
  const g = unit === 'kg' || unit === 'l' ? w * 1000 : unit === 'g' || unit === 'ml' ? w : 0;
  if (g > 0 && g <= 3000) portions.push({ name: 'hele pakken', g: round(g) });
  const brand = String(p.brand || p.vendor || '').slice(0, 40);
  return { id: 'kassal:' + (ean || p.id), code: ean || undefined, name: String(p.name).trim().slice(0, 80), brand, source: 'kassal', n, portions };
}

// ---------- Søk ----------

function scoreMvt(f, q, qWords) {
  const name = norm(f.name);
  const hay = words(f.name + ' ' + f.kw);
  for (const w of qWords) if (!hay.some((h) => h.startsWith(w))) return null;
  let s = 10;
  if (name === q) s += 100;
  if (name.startsWith(q)) s += 40;
  // Butikknavnet er nøyaktig det man søkte på («lompe» → «Potetlompe»): like godt som navnet.
  if (f.alias && words(f.alias).includes(q)) s += 70;
  const first = name.split(/[ ,]+/)[0];
  if (first === qWords[0]) s += 25;
  else if (first.startsWith(qWords[0])) s += 10;
  // Rå og enkle varer før retter og spedbarnsmat.
  if (/\brå\b|, rå$/.test(name)) s += 4;
  if (f.group === '11' || /^11\b/.test(f.group) || /barnemat|morsmelk|morsmelkerstatning/.test(name)) s -= 30;
  s -= Math.min(15, name.length / 6);
  return s;
}

// ---------- Livsmedelsverket (Sverige) ----------
// Offisiell svensk næringstabell, ca. 2600 matvarer. Lagret i server/sources (lag på nytt med server/tools/build-slv.js).
const SLV_FILE = path.join(__dirname, 'sources', 'livsmedelsverket.json');
let slvFoods = null;
function loadSlv() {
  if (slvFoods) return slvFoods;
  try {
    const j = JSON.parse(fs.readFileSync(SLV_FILE, 'utf8'));
    slvFoods = j.foods.map((f) => ({ id: f.id, name: f.name, source: 'slv', kw: f.en || '', en: f.en || '', group: '', n: f.n, portions: [] }));
  } catch (e) { slvFoods = []; }
  return slvFoods;
}

// ---------- USDA FoodData Central (USA) ----------
// Offisiell amerikansk database: generelle matvarer (Foundation, SR Legacy) og ca. 430 000 merkevarer med strekkode
// (Branded, levert av produsentene via GS1/1WorldSync). Krever gratis nøkkel fra api.data.gov i FDC_API_KEY.
const FDC_SEARCH = 'https://api.nal.usda.gov/fdc/v1/foods/search';
// Vår nøkkel → USDA nutrientNumber og faktor til vår enhet.
const FDC_MAP = {
  prot: ['203', 1], carb: ['205', 1], fat: ['204', 1], sat: ['606', 1], mufa: ['645', 1], pufa: ['646', 1], sugar: ['269', 1], fiber: ['291', 1],
  vitA: ['320', 1], vitD: ['328', 1], vitE: ['323', 1], b1: ['404', 1], b2: ['405', 1], b3: ['406', 1], b6: ['415', 1], folate: ['417', 1],
  b12: ['418', 1], vitC: ['401', 1], ca: ['301', 1], fe: ['303', 1], mg: ['304', 1], k: ['306', 1], na: ['307', 1], zn: ['309', 1],
  se: ['317', 1], p: ['305', 1], cu: ['312', 1],
};
const titleCase = (t) => String(t || '').toLowerCase().replace(/(^|[\s,(/-])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());

function compactFdc(f) {
  if (!f || !f.description) return null;
  const by = {};
  for (const x of f.foodNutrients || []) {
    const num = String(x.nutrientNumber || (x.nutrient && x.nutrient.number) || '');
    const v = Number(x.value != null ? x.value : x.amount);
    if (num && isFinite(v) && v >= 0 && by[num] == null) by[num] = { v, u: String(x.unitName || (x.nutrient && x.nutrient.unitName) || '').toLowerCase() };
  }
  const n = {};
  const kcal = by['208'] || by['958'] || by['957'];
  if (kcal) n.kcal = round(kcal.v);
  else if (by['268']) n.kcal = round(by['268'].v / 4.184);
  if (n.kcal == null) return null;
  for (const [key, [num, f1]] of Object.entries(FDC_MAP)) if (by[num]) n[key] = round(by[num].v * f1);
  if (n.na != null) n.salt = round(n.na * 2.5 / 1000);
  const branded = f.dataType === 'Branded';
  const portions = [];
  const ss = Number(f.servingSize), unit = String(f.servingSizeUnit || '').toLowerCase();
  if (branded && ss > 0 && ss < 5000 && /^(g|grm|ml|mlt)$/.test(unit)) {
    portions.push({ name: f.householdServingFullText ? `porsjon (${String(f.householdServingFullText).toLowerCase().slice(0, 30)})` : 'porsjon', g: round(ss) });
  }
  const item = {
    id: 'fdc:' + f.fdcId, name: branded ? titleCase(f.description) : f.description, brand: branded ? titleCase(f.brandName || f.brandOwner || '') : '',
    source: 'fdc', n, portions,
  };
  if (f.gtinUpc) item.code = String(f.gtinUpc);
  if (branded && f.ingredients) {
    const proc = processing({ ingredients_text_en: f.ingredients, additives_tags: additivesFromText(f.ingredients) });
    if (proc) item.proc = proc;
  }
  return item;
}

// USDA har ikke E-numre; finn de vanligste ugunstige stoffene ut fra navnet i ingredienslisten.
const ADDITIVE_NAMES = [
  ['e250', /sodium nitrite/i], ['e249', /potassium nitrite/i], ['e251', /sodium nitrate/i], ['e252', /potassium nitrate/i],
  ['e210', /benzoic acid/i], ['e211', /sodium benzoate/i], ['e212', /potassium benzoate/i],
  ['e220', /sulfur dioxide|sulphur dioxide/i], ['e223', /sodium (meta)?bisulfite/i], ['e224', /potassium metabisulfite/i],
  ['e319', /\btbhq\b/i], ['e320', /\bbha\b/i], ['e321', /\bbht\b/i],
  ['e102', /yellow 5|tartrazine/i], ['e110', /yellow 6|sunset yellow/i], ['e129', /red 40|allura red/i], ['e171', /titanium dioxide/i],
  ['e150d', /caramel colou?r/i],
  ['e950', /acesulfame/i], ['e951', /aspartame/i], ['e955', /sucralose/i], ['e954', /saccharin/i],
  ['e407', /carrageenan/i], ['e433', /polysorbate 80/i], ['e466', /cellulose gum|carboxymethylcellulose/i],
  ['e338', /phosphoric acid/i], ['e339', /sodium phosphate/i], ['e450', /pyrophosphate/i], ['e451', /tripolyphosphate/i], ['e452', /hexametaphosphate|polyphosphate/i],
];
function additivesFromText(t) {
  return ADDITIVE_NAMES.filter(([, re]) => re.test(t)).map(([e]) => 'en:' + e);
}

// Strekkoden kan være lagret som 8, 12, 13 eller 14 siffer, med eller uten nuller foran.
function gtinVariants(code) {
  const c = String(code).replace(/^0+/, '');
  const out = new Set([String(code)]);
  for (const len of [8, 12, 13, 14]) if (c.length <= len) out.add(c.padStart(len, '0'));
  return [...out];
}

function createFood(options = {}) {
  const fetchImpl = options.fetch || globalThis.fetch;
  const cacheFile = options.cacheFile || null;
  const offline = !!options.offline;
  let mvt = null;
  let mvtLoading = null;
  const productCache = new Map();
  const searchCache = new Map();
  const fdcCache = new Map();
  const fdcKey = options.fdcKey !== undefined ? options.fdcKey : (process.env.FDC_API_KEY || '');
  const kassalKey = options.kassalKey !== undefined ? options.kassalKey : (process.env.KASSAL_API_KEY || '');
  const kassalCache = new Map();
  // Livsmedelsverket: egen liste i tester, false slår den av.
  const slvList = () => (options.slv === false ? [] : Array.isArray(options.slv) ? options.slv : loadSlv());

  async function fdcSearch(params) {
    if (offline || !fdcKey) return [];
    const u = new URL(FDC_SEARCH);
    for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
    const j = await getJson(u.toString(), { 'X-Api-Key': fdcKey });
    return ((j && j.foods) || []).map(compactFdc).filter(Boolean);
  }

  async function searchFdc(q) {
    if (offline || !fdcKey) return [];
    const hit = fdcCache.get(q);
    if (hit && Date.now() - hit.at < 6 * 3600 * 1000) return hit.value;
    const [generic, branded] = await Promise.all([
      fdcSearch({ query: q, dataType: 'Foundation,SR Legacy', pageSize: '8' }),
      fdcSearch({ query: q, dataType: 'Branded', pageSize: '12' }),
    ]);
    const list = generic.concat(branded);
    remember(fdcCache, q, list);
    return list;
  }

  async function barcodeFdc(code) {
    for (const c of gtinVariants(code)) {
      const list = await fdcSearch({ query: c, dataType: 'Branded', pageSize: '5' });
      const hit = list.find((x) => x.code && x.code.replace(/^0+/, '') === code.replace(/^0+/, ''));
      if (hit) return hit;
    }
    return null;
  }

  function remember(map, key, value) {
    if (map.size >= CACHE_MAX) map.delete(map.keys().next().value);
    map.set(key, { value, at: Date.now() });
  }

  async function getJson(url, extra) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetchImpl(url, { headers: Object.assign({ 'User-Agent': USER_AGENT, Accept: 'application/json' }, extra || {}), signal: ctrl.signal });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return await res.json();
    } finally {
      clearTimeout(t);
    }
  }

  function readCache() {
    if (!cacheFile) return null;
    try {
      const c = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
      if (c && Array.isArray(c.foods) && c.v === MVT_FORMAT) return c;
    } catch (e) { /* ingen eller ødelagt cache */ }
    return null;
  }

  async function refreshMvt() {
    const raw = await getJson(MVT_URL);
    if (!raw || !Array.isArray(raw.foods) || raw.foods.length < 100) throw new Error('Uventet svar fra Matvaretabellen');
    const c = { v: MVT_FORMAT, at: Date.now(), foods: raw.foods.map(compactMvt) };
    if (cacheFile) {
      fs.mkdirSync(path.dirname(cacheFile), { recursive: true });
      fs.writeFileSync(cacheFile + '.tmp', JSON.stringify(c));
      fs.renameSync(cacheFile + '.tmp', cacheFile);
    }
    return c;
  }

  // Returnerer tabellen så fort som mulig. Gammel cache brukes mens en ny lastes ned i bakgrunnen.
  async function loadMvt() {
    if (mvt && Date.now() - mvt.at < MVT_MAX_AGE) return mvt;
    if (!mvt) mvt = readCache();
    if (offline) return mvt || { at: Date.now(), foods: [] };
    if (!mvtLoading && (!mvt || Date.now() - mvt.at >= MVT_MAX_AGE)) {
      mvtLoading = refreshMvt()
        .then((c) => { mvt = c; return c; })
        .catch((e) => { console.warn('Matvaretabellen:', e.message); return mvt; })
        .finally(() => { mvtLoading = null; });
    }
    if (mvt) return mvt;
    return (await mvtLoading) || { at: 0, foods: [] };
  }

  async function searchOff(q) {
    if (offline) return [];
    const hit = searchCache.get(q);
    if (hit && Date.now() - hit.at < 6 * 3600 * 1000) return hit.value;
    const u = new URL(OFF_SEARCH);
    u.searchParams.set('q', q);
    u.searchParams.set('page_size', '24');
    u.searchParams.set('langs', 'nb,no,en');
    u.searchParams.set('fields', OFF_FIELDS);
    const j = await getJson(u.toString());
    const list = ((j && j.hits) || []).map(compactOff).filter(Boolean);
    // Norske strekkoder (70…) først.
    list.sort((a, b) => (b.code.startsWith('70') ? 1 : 0) - (a.code.startsWith('70') ? 1 : 0));
    remember(searchCache, q, list);
    return list;
  }

  // Kassalapp: søk på navn. Samme vare selges i flere kjeder, så like strekkoder slås sammen.
  async function searchKassal(q) {
    if (offline || !kassalKey) return [];
    const hit = kassalCache.get('q:' + q);
    if (hit && Date.now() - hit.at < 6 * 3600 * 1000) return hit.value;
    const u = new URL(KASSAL + 'products');
    u.searchParams.set('search', q);
    u.searchParams.set('size', '40');
    const j = await getJson(u.toString(), { Authorization: 'Bearer ' + kassalKey });
    const seen = new Set();
    const list = ((j && j.data) || []).map((p) => compactKassal(p)).filter((x) => x && !seen.has(x.code || x.id) && seen.add(x.code || x.id));
    remember(kassalCache, 'q:' + q, list);
    return list;
  }
  async function barcodeKassal(code) {
    if (offline || !kassalKey) return null;
    const j = await getJson(KASSAL + 'products/ean/' + code, { Authorization: 'Bearer ' + kassalKey });
    const d = j && j.data;
    if (!d) return null;
    const p = (d.products || [])[0];
    return p ? compactKassal(Object.assign({ ean: d.ean || code }, p), d.nutrition && d.nutrition.length ? d.nutrition : p.nutrition) : null;
  }

  async function search(query) {
    const q = norm(query).slice(0, 60);
    const qWords = words(q);
    if (q.length < 2 || !qWords.length) return { items: [] };
    const [table, branded, fdc, shop] = await Promise.all([
      loadMvt().catch(() => ({ foods: [] })),
      searchOff(q).catch((e) => { console.warn('Open Food Facts:', e.message); return null; }),
      searchFdc(q).catch((e) => { console.warn('USDA FoodData Central:', e.message); return []; }),
      searchKassal(q).catch((e) => { console.warn('Kassalapp:', e.message); return []; }),
    ]);
    const foods = withAliases(table.foods);
    const strip = ([, f]) => { const { kw, group, en, alias, ...rest } = f; return rest; };
    const rank = (list, max) => list.map((f) => [scoreMvt(f, q, qWords), f]).filter(([x]) => x != null).sort((a, b) => b[0] - a[0]).slice(0, max).map(strip);
    // Offisielle kilder først: Matvaretabellen, så Livsmedelsverket og USDA. Open Food Facts (dugnad) til slutt.
    const mvtHits = rank(foods, 12);
    const slvHits = rank(slvList(), mvtHits.length >= 8 ? 4 : 8);
    const fdcGeneric = fdc.filter((x) => !x.code).slice(0, mvtHits.length + slvHits.length >= 8 ? 3 : 6);
    const fdcBranded = fdc.filter((x) => x.code).slice(0, 10);
    // Estimater for vanlige retter (kebabpizza, smashburger …) når ingen tabell har dem.
    // Rettene kommer først bare når de treffer minst like godt som beste matvare i tabellen.
    const best = (list) => list.reduce((m, f) => { const x = scoreMvt(f, q, qWords); return x != null && x > m ? x : m; }, -Infinity);
    const estHits = rank(DISHES, 10).map((f) => Object.assign({}, f, { n: Object.assign({}, f.n), portions: f.portions.slice() }));
    const estFirst = estHits.length && best(DISHES) >= best(foods);
    // Merkevarer: norske butikkvarer (Kassalapp) først, så Open Food Facts uten dem vi alt har.
    // Varer uten energi, protein, karbo og fett er som regel feil registrert og vises sist.
    const shopRanked = rank(shop, 15);
    const codes = new Set(shopRanked.map((x) => x.code).filter(Boolean));
    const empty = (x) => ![x.n.kcal, x.n.prot, x.n.carb, x.n.fat].some((v) => v > 0);
    const offList = (branded || []).filter((x) => !codes.has(x.code));
    const offSorted = offList.filter((x) => !empty(x)).concat(offList.filter(empty)).slice(0, 12);
    const items = (estFirst ? estHits.concat(mvtHits) : mvtHits.concat(estHits)).concat(slvHits, shopRanked, fdcGeneric, fdcBranded, offSorted);
    return { items, brandedUnavailable: branded == null };
  }

  async function barcode(raw) {
    const code = String(raw || '').replace(/\D/g, '');
    if (code.length < 6 || code.length > 14) return null;
    const hit = productCache.get(code);
    if (hit && Date.now() - hit.at < 24 * 3600 * 1000) return hit.value;
    if (offline) return null;
    let item = await barcodeKassal(code).catch((e) => { console.warn('Kassalapp:', e.message); return null; });
    if (!item) item = await barcodeFdc(code).catch((e) => { console.warn('USDA FoodData Central:', e.message); return null; });
    if (!item) {
      const j = await getJson(OFF_PRODUCT + code + '.json?fields=' + OFF_FIELDS);
      item = j && j.status === 1 && j.product ? compactOff(Object.assign({ code }, j.product)) : null;
    }
    remember(productCache, code, item);
    return item;
  }

  // Ingrediensliste → { title, servings, lines }. Linjer uten treff i Matvaretabellen prøves mot Open Food Facts (maks 6).
  // Parsede linjer → matvare fra Matvaretabellen (ellers Open Food Facts) og gram.
  async function matchLines(parsed) {
    const table = await loadMvt().catch(() => ({ foods: [] }));
    const strip = (f) => { if (!f) return null; const { kw, group, alias, ...rest } = f; return rest; };
    const foods = withAliases(table.foods).concat(DISHES.filter((d) => /^est:(kylling|kalkun|protein|sportsdrikk|sriracha|risvafler)/.test(d.id)));
    const lines = parsed.map((l) => ({ l, items: R.matchIngredient(l.name, foods).items }));
    let off = 0;
    await Promise.all(lines.map(async (x) => {
      if (x.items.length || off >= 6 || offline) return;
      off++;
      const q = R.cleanName(x.l.name);
      if (q.length < 3) return;
      const hits = await searchOff(q).catch(() => []);
      x.items = hits.slice(0, 3);
    }));
    return lines.map(({ l, items }) => {
      const item = strip(items[0]);
      const g = l.grams ? { grams: l.grams, estimated: !!l.guess } : item ? R.gramsFor(l, item) : { grams: 0, estimated: true };
      return {
        raw: l.raw, name: l.name, qty: l.qty, unit: l.unit, optional: l.qty == null && !l.grams,
        grams: Math.round(g.grams * 10) / 10, estimated: g.estimated, item, alts: items.slice(1, 5).map(strip),
        ...(l.unsure ? { unsure: true } : {}),
      };
    });
  }

  // opts.ocr: teksten kommer fra tekstgjenkjenning. Linjer uten mengde som ikke finnes i noen
  // matvaretabell er da nesten alltid støy (fremgangsmåte, feillesing), og tas ikke med.
  async function recipe(text, opts = {}) {
    let lines = await matchLines(R.parseIngredients(text, opts));
    if (opts.ocr) lines = lines.filter((l) => l.item || l.qty != null || l.grams > 0);
    return { title: R.titleOf(text), servings: R.servingsOf(text), lines };
  }

  // Ingredienser fra AI-bildeanalyse: [{ name, amount, grams, sure }]. Mengden som står (list)
  // brukes når den kan tolkes, ellers AI-ens anslag i gram.
  // estimated: mengdene er anslått fra et bilde av ferdig mat. Da gjelder AI-ens gram, ikke ord som «1 pose»,
  // som ellers blir tolket som en hel pakke (en pose ris ga flere tusen kcal).
  async function recipeItems(items, opts = {}) {
    const parsed = (items || []).map((x) => {
      const useG = opts.estimated && x.grams > 0;
      const l = (useG ? null : R.parseLine(`${x.amount || ''} ${x.name}`.trim())) || { raw: x.name, qty: null, unit: null, name: x.name, grams: null };
      l.name = x.name;
      l.raw = useG ? x.name : `${x.amount ? x.amount + ' ' : ''}${x.name}`;
      if (useG) { l.grams = x.grams; l.guess = true; }
      else if (!l.grams && !(l.qty && l.unit) && x.grams > 0) { l.grams = x.grams; l.guess = true; }
      if (x.sure === false) l.unsure = true;
      return l;
    });
    return matchLines(parsed);
  }

  return { search, barcode, loadMvt, recipe, recipeItems };
}

module.exports = { createFood, compactKassal, compactMvt, compactOff, compactFdc, processing, gtinVariants, loadSlv, MAP };
