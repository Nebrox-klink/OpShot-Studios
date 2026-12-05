'use strict';
/*
 * Restro – matvaresøk.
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

const MVT_URL = 'https://www.matvaretabellen.no/api/nb/foods.json';
const OFF_SEARCH = 'https://search.openfoodfacts.org/search';
const OFF_PRODUCT = 'https://world.openfoodfacts.org/api/v2/product/';
const OFF_FIELDS = 'code,product_name,product_name_nb,product_name_no,brands,nutriments,serving_quantity,serving_size,quantity,additives_tags,additives_original_tags,nova_group,ingredients_text,ingredients_text_nb,ingredients_text_no,ingredients_text_en';
const USER_AGENT = 'Restro/1.0 (treningsapp; matvaresok)';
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

// ---------- Søk ----------

function scoreMvt(f, q, qWords) {
  const name = norm(f.name);
  const hay = words(f.name + ' ' + f.kw);
  for (const w of qWords) if (!hay.some((h) => h.startsWith(w))) return null;
  let s = 10;
  if (name === q) s += 100;
  if (name.startsWith(q)) s += 40;
  const first = name.split(/[ ,]+/)[0];
  if (first === qWords[0]) s += 25;
  else if (first.startsWith(qWords[0])) s += 10;
  // Rå og enkle varer før retter og spedbarnsmat.
  if (/\brå\b|, rå$/.test(name)) s += 4;
  if (f.group === '11' || /^11\b/.test(f.group) || /barnemat|morsmelk|morsmelkerstatning/.test(name)) s -= 30;
  s -= Math.min(15, name.length / 6);
  return s;
}

function createFood(options = {}) {
  const fetchImpl = options.fetch || globalThis.fetch;
  const cacheFile = options.cacheFile || null;
  const offline = !!options.offline;
  let mvt = null;
  let mvtLoading = null;
  const productCache = new Map();
  const searchCache = new Map();

  function remember(map, key, value) {
    if (map.size >= CACHE_MAX) map.delete(map.keys().next().value);
    map.set(key, { value, at: Date.now() });
  }

  async function getJson(url) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetchImpl(url, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/json' }, signal: ctrl.signal });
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

  async function search(query) {
    const q = norm(query).slice(0, 60);
    const qWords = words(q);
    if (q.length < 2 || !qWords.length) return { items: [] };
    const [table, branded] = await Promise.all([
      loadMvt().catch(() => ({ foods: [] })),
      searchOff(q).catch((e) => { console.warn('Open Food Facts:', e.message); return null; }),
    ]);
    const generic = table.foods
      .map((f) => [scoreMvt(f, q, qWords), f])
      .filter(([s]) => s != null)
      .sort((a, b) => b[0] - a[0])
      .slice(0, 12)
      .map(([, f]) => { const { kw, group, ...rest } = f; return rest; });
    const items = generic.concat((branded || []).slice(0, 15));
    return { items, brandedUnavailable: branded == null };
  }

  async function barcode(raw) {
    const code = String(raw || '').replace(/\D/g, '');
    if (code.length < 6 || code.length > 14) return null;
    const hit = productCache.get(code);
    if (hit && Date.now() - hit.at < 24 * 3600 * 1000) return hit.value;
    if (offline) return null;
    const j = await getJson(OFF_PRODUCT + code + '.json?fields=' + OFF_FIELDS);
    const item = j && j.status === 1 && j.product ? compactOff(Object.assign({ code }, j.product)) : null;
    remember(productCache, code, item);
    return item;
  }

  // Ingrediensliste → { title, servings, lines }. Linjer uten treff i Matvaretabellen prøves mot Open Food Facts (maks 6).
  async function recipe(text) {
    const table = await loadMvt().catch(() => ({ foods: [] }));
    const strip = (f) => { if (!f) return null; const { kw, group, ...rest } = f; return rest; };
    const lines = R.parseIngredients(text).map((l) => {
      const m = R.matchIngredient(l.name, table.foods);
      return { l, items: m.items };
    });
    let off = 0;
    await Promise.all(lines.map(async (x) => {
      if (x.items.length || off >= 6 || offline) return;
      off++;
      const q = R.cleanName(x.l.name);
      if (q.length < 3) return;
      const hits = await searchOff(q).catch(() => []);
      x.items = hits.slice(0, 3);
    }));
    return {
      title: R.titleOf(text),
      servings: R.servingsOf(text),
      lines: lines.map(({ l, items }) => {
        const item = strip(items[0]);
        const g = item ? R.gramsFor(l, item) : { grams: l.grams || 0, estimated: !l.grams };
        return {
          raw: l.raw, name: l.name, qty: l.qty, unit: l.unit, optional: l.qty == null && !l.grams,
          grams: Math.round(g.grams * 10) / 10, estimated: g.estimated, item, alts: items.slice(1, 5).map(strip),
        };
      }),
    };
  }

  return { search, barcode, loadMvt, recipe };
}

module.exports = { createFood, compactMvt, compactOff, processing, MAP };
