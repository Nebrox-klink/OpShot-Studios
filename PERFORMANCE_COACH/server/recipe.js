'use strict';
const PC = require('../app/model.js');
// Ingredienslister fra innlimt tekst eller tekstgjenkjenning (bilde/skjermbilde): tolker mengde, enhet og
// ingrediens per linje, finner matvaren i Matvaretabellen og regner om til gram. Brukes av /api/food/recipe.

const FRACTIONS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };

// Enheter: vekt i gram, volum i ml, eller en telleenhet som slås opp i porsjonene til matvaren.
const UNITS = [
  [/^(kg|kilo)$/, { g: 1000 }], [/^(g|gr|gram)$/, { g: 1 }], [/^mg$/, { g: 0.001 }],
  [/^(l|liter|ltr)$/, { ml: 1000 }], [/^(dl|di|d1)$/, { ml: 100 }], [/^cl$/, { ml: 10 }], [/^ml$/, { ml: 1 }],
  [/^(kopp|kopper|cups?)$/, { ml: 240 }], [/^(krm|klype|klyper|pinch)$/, { ml: 1 }],
  [/^(oz|ounces?)$/, { g: 28.35 }], [/^(lbs?|pounds?)$/, { g: 453.6 }],
  [/^(stk|stk\.|stykk|stykker|pcs)$/, { count: 'stk' }], [/^fedd$/, { count: 'fedd' }],
  [/^(boks|bokser|hermetikk)$/, { count: 'boks' }], [/^(pk|pk\.|pakke|pakker|pakning|pose|poser)$/, { count: 'pakke' }],
  [/^(neve|never)$/, { count: 'neve' }], [/^(skive|skiver)$/, { count: 'skive' }],
  [/^(bunt|bunter|bukett|potte)$/, { count: 'bukett' }], [/^cm$/, { count: 'cm' }], [/^(beger)$/, { count: 'beger' }],
];

function unitOf(token) {
  const t = String(token || '').toLowerCase().replace(/\.$/, '');
  if (/^(ss|spiseskje|spiseskjeer|tbsp|tablespoons?)$/.test(t)) return { ml: 15 };
  if (/^(ts|teskje|teskjeer|tsp|teaspoons?)$/.test(t)) return { ml: 5 };
  for (const [re, u] of UNITS) if (u && re.test(t)) return u;
  return null;
}

function parseNumber(s) {
  s = String(s).trim();
  for (const [k, v] of Object.entries(FRACTIONS)) {
    if (s === k) return v;
    if (s.endsWith(k)) return Number(s.slice(0, -1)) + v;
  }
  let m = /^(\d+)\s+(\d+)\/(\d+)$/.exec(s);
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
  m = /^(\d+)\/(\d+)$/.exec(s);
  if (m) return Number(m[1]) / Number(m[2]);
  m = /^(\d+(?:[.,]\d+)?)\s*[-–]\s*(\d+(?:[.,]\d+)?)$/.exec(s);
  if (m) return (Number(m[1].replace(',', '.')) + Number(m[2].replace(',', '.'))) / 2;
  const n = Number(s.replace(',', '.'));
  return isFinite(n) ? n : null;
}

const NUM = '(?:\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+(?:[.,]\\d+)?\\s*[-–]\\s*\\d+(?:[.,]\\d+)?|\\d*[½¼¾⅓⅔⅛]|\\d+(?:[.,]\\d+)?)';
const LEAD = new RegExp('^(' + NUM + ')\\s*([a-zæøå.]+)?\\s*(.*)$', 'i');
const TRAIL = new RegExp('^(.*?)[\\s,:–-]+(' + NUM + ')\\s*(kg|g|gr|gram|dl|ml|l|stk|ss|ts)\\.?$', 'i');
const HEAD = /^(ingredienser|ingredients|slik gjør du|fremgangsmåte|framgangsmåte|tilberedning|instructions|method|tips|næringsinnhold|porsjoner?|servings?)\b/i;

// Én linje → { raw, qty, unit, name, grams? } eller null når linjen ikke er en ingrediens.
function parseLine(line) {
  let s = String(line || '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^[•·*▪◦●○\-–—]+\s*/, '').replace(/^\d+[.)]\s+(?=\d)/, '').replace(/^(ca\.?|cirka|omtrent|about)\s+/i, '');
  if (!s || s.length > 90 || /:$/.test(s) || HEAD.test(s)) return null;
  if (!/[a-zæøå]/i.test(s)) return null;
  let qty = null, unit = null, name = s, grams = null;
  const m = LEAD.exec(s);
  if (m) {
    qty = parseNumber(m[1]);
    const u = m[2] ? unitOf(m[2]) : null;
    if (u) { unit = u; name = m[3]; } else name = ((m[2] || '') + ' ' + m[3]).trim();
  } else {
    const t = TRAIL.exec(s);
    if (t) { name = t[1]; qty = parseNumber(t[2]); unit = unitOf(t[3]); }
  }
  // Gram i parentes vinner: «1 boks hakkede tomater (400 g)».
  const pg = /\((?:ca\.?\s*)?(\d+(?:[.,]\d+)?)\s*(g|gram|kg)\)/i.exec(name);
  if (pg) grams = Number(pg[1].replace(',', '.')) * (/kg/i.test(pg[2]) ? 1000 : 1);
  name = name.replace(/\([^)]*\)/g, ' ').replace(/^(av|of)\s+/i, '').replace(/\s+/g, ' ').trim();
  if (!name || name.length < 2 || /^\d/.test(name)) return null;
  if (qty != null && !(qty > 0 && qty < 100000)) qty = null;
  return { raw: String(line).trim(), qty, unit, name, grams };
}

// Antall porsjoner fra «4 porsjoner», «til 4 personer», «Serves 4».
function servingsOf(text) {
  const m = /(\d+)\s*(porsjoner|porsj\.?|personer|pers\.?)\b/i.exec(text) || /\b(?:serves|servings?:?|porsjoner:?)\s*(\d+)/i.exec(text);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 1 && n <= 50 ? n : null;
}

// Første linje uten mengde er ofte navnet på retten («Butter chicken (4 porsjoner)»).
function titleOf(text) {
  const first = String(text || '').split(/\r?\n/).map((x) => x.trim()).find(Boolean) || '';
  const l = parseLine(first);
  if (!l || l.qty != null || first.length > 60) return null;
  const rest = String(text).split(/\r?\n/).filter((x) => x.trim()).length;
  if (rest < 3) return null;
  return first.replace(/\(.*?\)/g, '').replace(/\s*[-–:]\s*\d+\s*(porsjoner|personer).*$/i, '').trim() || null;
}

// Tekstgjenkjenning gir ofte støy: «Il ee .. mnr», «tl,r 3e». En ingredienslinje har mest bokstaver
// og minst ett ord på tre bokstaver med vokal.
function looksLikeText(name) {
  const s = String(name || '');
  const chars = s.replace(/\s/g, '');
  if (!chars) return false;
  const letters = (chars.match(/[a-zæøåäöüé]/gi) || []).length;
  if (letters / chars.length < 0.75) return false;
  const words = s.split(/\s+/).filter(Boolean);
  if (!words.some((w) => /^[a-zæøåäöüé-]{3,}$/i.test(w) && /[aeiouyæøåäöüé]/i.test(w))) return false;
  const tiny = words.filter((w) => w.replace(/[^a-zæøå]/gi, '').length <= 2).length;
  if (words.length >= 3 && tiny / words.length > 0.5) return false;
  return !/[bcdfghjklmnpqrstvwxz]{5,}/i.test(s);
}

function parseIngredients(text, opts = {}) {
  const t = titleOf(text);
  let lines = String(text || '').slice(0, 8000).split(/\r?\n|;|•/).map(parseLine).filter(Boolean);
  if (opts.ocr) lines = lines.filter((l) => looksLikeText(l.name));
  if (t && lines.length && lines[0].qty == null) lines = lines.slice(1);
  return lines.filter((l) => !(l.qty == null && /porsjon|personer|servings?/i.test(l.name))).slice(0, 60);
}

// ---------- Matching mot Matvaretabellen ----------

// Tilberedning, størrelse og fyllord som ikke hjelper søket.
const STOP = new Set(('finhakket finhakkede hakket hakkede grovhakket revet revne skivet skiver i terninger terning terninger biter strimler ' +
  'strimlet fersk ferske frisk friske frossen frosne tint store stor små liten lite middels gjerne evt eventuelt ca cirka til servering pynt ' +
  'etter smak smak romtemperert myk smeltet presset knust knuste mos uten skall skrelt skrellet tynne tykke fine grove ekstra god gode ' +
  'chopped diced minced sliced fresh large small medium to taste optional').split(' '));

// Vanlige ord i oppskrifter → navn slik de står i Matvaretabellen.
const SYNONYMS = [
  [/^(kyllingfilet|kyllingfileter|kyllingbryst|kylling bryst|chicken breast)$/, 'kylling filet rå'],
  [/^(kyllinglår|kyllinglårfilet|kyllinglårfileter|chicken thighs?)$/, 'kylling lår rå'],
  [/^kylling$/, 'kylling filet rå'],
  [/^(hvitløk|hvitløksfedd|hvitløkfedd|garlic|garlic cloves?)$/, 'hvitløk rå'],
  [/^(ingefær|ingefærrot|ginger)$/, 'ingefærrot rå'],
  [/^(løk|gul løk|kepaløk|onions?|yellow onions?)$/, 'løk gul rå'],
  [/^(hakkede tomater|hermetiske tomater|knuste tomater|tomater på boks|boks tomater|canned tomatoes|crushed tomatoes)$/, 'tomat hakket'],
  [/^(tomat|tomater|tomatoes?)$/, 'tomat uspesifisert rå'],
  [/^(olje|nøytral olje|matolje|vegetable oil)$/, 'rapsolje'],
  [/^(olivenolje|olive oil)$/, 'olivenolje'],
  [/^(smør|butter)$/, 'smør'],
  [/^(melk|lettmelk|milk)$/, 'melk uspesifisert'],
  [/^(egg|eggs?)$/, 'egg rå'],
  [/^(yoghurt|yoghurt naturell|gresk yoghurt|naturell yoghurt|plain yoghurt|yogurt)$/, 'yoghurt naturell'],
  [/^(ris|basmatiris|basmati ris|rice)$/, 'ris basmati tørr'],
  [/^(salt|havsalt)$/, 'salt bordsalt'],
  [/^(pepper|sort pepper|svart pepper|black pepper)$/, 'pepper sort'],
  [/^(kjøttdeig|karbonadedeig)$/, 'kjøttdeig storfe 14'],
  [/^(chili|rød chili|chilli)$/, 'chili rød rå'],
  [/^(koriander|fersk koriander|cilantro)$/, 'koriander rå'],
  [/^(sukker|sugar)$/, 'sukker hvitt'],
  [/^(hvetemel|mel|flour)$/, 'hvetemel siktet'],
  [/^(fløte|kremfløte|heavy cream|cream)$/, 'kremfløte'],
  [/^(paprika|rød paprika)$/, 'paprika rød rå'],
  [/^(sitron|lemon)$/, 'sitron'],
  [/^(sitronsaft|lemon juice)$/, 'sitronsaft'],
  [/^(spaghetti|spagetti|pasta|penne|makaroni|fusilli|tagliatelle)$/, 'pasta naturell tørr'],
  [/^(gulrot|gulrøtter|gulrøttene|carrots?)$/, 'gulrot rå'],
  [/^(potet|poteter|potatoes?)$/, 'potet lagringspotet rå'],
  [/^(bacon|baconterninger|bacon i terninger)$/, 'bacon flesk'],
  [/^(rømme|seterrømme|sour cream)$/, 'seterrømme'],
  [/^(lettrømme)$/, 'lettrømme 18'],
  [/^(ost|revet ost|gulost|hvitost|cheese|grated cheese)$/, 'gulost uspesifisert'],
  [/^(brokkoli|broccoli)$/, 'brokkoli uspesifisert rå'],
  [/^(kokosmelk|coconut milk)$/, 'kokosmelk hermetisk'],
  [/^(rødløk|red onions?|sjalottløk|sjalotteløk|shallots?)$/, 'løk gul rå'],
  [/^(mais|maiskorn|sweet corn|corn)$/, 'mais hermetisk'],
  [/^(brød|loff|bread)$/, 'brød grovt kjøpt'],
  [/^(laks|laksefilet|salmon)$/, 'laks oppdrett rå'],
  [/^(torsk|torskefilet|cod)$/, 'torsk rå'],
  [/^(garam masala|tandoori krydder|tandoori masala|curry|karri)$/, 'karri'],
];

const lc = (s) => String(s || '').toLowerCase();
const tokens = (s) => lc(s).normalize('NFC').replace(/[^a-z0-9æøåäöüé% ]+/g, ' ').split(/\s+/).filter(Boolean);

// Søkeordet uten tilberedning: «2 store løk, finhakket» → «løk».
function cleanName(name) {
  let s = lc(name).split(/,| - | – /)[0];
  s = s.split(/\s+(?:eller|or|og|and)\s+/)[0];
  return tokens(s).filter((w) => !STOP.has(w)).join(' ');
}

// Stammer for flertall og bestemt form: «tomater» → «tomat».
function stems(w) {
  const out = [w];
  for (const suf of ['ene', 'ane', 'er', 'en', 'et', 'ar', 'r', 'e', 's']) {
    if (w.length - suf.length >= 3 && w.endsWith(suf)) out.push(w.slice(0, -suf.length));
  }
  return out;
}

// Et ord treffer hvis en stamme er starten på et ord i navnet, eller ordet er et sammensatt ord
// der begge delene treffer («kyllingfilet» → «kylling» + «filet»).
function wordHits(w, hay) {
  for (const st of stems(w)) if (hay.some((h) => h.startsWith(st))) return true;
  for (let i = 3; i <= w.length - 3; i++) {
    const a = w.slice(0, i), b = w.slice(i);
    if (hay.some((h) => h === a || h.startsWith(a)) && stems(b).some((st) => hay.some((h) => h.startsWith(st)))) return true;
  }
  return false;
}

function scoreIngredient(f, qWords) {
  const name = lc(f.name);
  const hay = tokens(f.name + ' ' + (f.kw || ''));
  let hits = 0;
  for (const w of qWords) if (wordHits(w, hay)) hits++;
  if (hits < qWords.length) return null;
  let s = 10;
  const first = tokens(name)[0] || '';
  if (stems(qWords[0]).some((st) => first.startsWith(st))) s += 20;
  // Hele ordet vinner over et lengre ord som starter likt: «ris» → «Ris, kokt», ikke «Risnudler».
  if (stems(qWords[0]).includes(first) || first === qWords[0]) s += 14;
  if (qWords.some((w) => stems(w).some((st) => hay.includes(st)))) s += 8;
  if (lc(name) === qWords.join(' ')) s += 50;
  if (/\brå\b/.test(name)) s += 10;
  if (/\btørr\b/.test(name)) s += 6;
  if (/uspesifisert/.test(name)) s += 3;
  if (/kokt|stekt|ovnsbakt|grillet|fritert|sprøstekt|tilberedt/.test(name)) s -= 6;
  if (/kjøpt|hjemmelaget|med .* og |barnemat|spedbarn|fryst, kjøpt/.test(name)) s -= 20;
  // Retter og bakverk når vi leter etter en råvare.
  if (/^(3\.7|10\.9|10\.6|5\.10|15|11)\b/.test(String(f.group || ''))) s -= 15;
  s -= Math.min(12, name.length / 8);
  return s;
}

function matchIngredient(name, foods) {
  let q = cleanName(name);
  if (!q) return { query: '', items: [] };
  // Synonymer sjekkes først med hele navnet («hakkede tomater»), så uten tilberedningsord.
  const whole = tokens(lc(name).split(/,| - | – /)[0]).join(' ');
  const syn = SYNONYMS.find(([re]) => re.test(whole)) || SYNONYMS.find(([re]) => re.test(q));
  if (syn) q = syn[1];
  const all = tokens(q);
  const tryWords = (ws) => foods.map((f) => [scoreIngredient(f, ws), f]).filter(([s]) => s != null).sort((a, b) => b[0] - a[0]);
  let ranked = tryWords(all);
  // Ingen treff: prøv færre ord, lengste og første ord først («ferske champignoner i skiver» → «champignoner»).
  if (!ranked.length && all.length > 1) {
    const singles = [...all].sort((a, b) => b.length - a.length);
    for (const w of [all[0], ...singles]) { ranked = tryWords([w]); if (ranked.length) break; }
  }
  return { query: q, items: ranked.slice(0, 5).map(([, f]) => f) };
}

const gramsFor = (line, food) => PC.ingredientGrams(line, food);

module.exports = { looksLikeText, parseLine, parseIngredients, servingsOf, titleOf, cleanName, matchIngredient, gramsFor, stems };
