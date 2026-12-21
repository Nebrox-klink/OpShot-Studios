'use strict';
const QUESTIONS = require('./questions');

// De seks poengtrinnene, fra vanligste til sjeldneste svar.
const TIERS = [
  { tier: 1, name: 'Reddet', points: 10, shot: 'Keeperen slår den ut' },
  { tier: 2, name: 'Stang ut', points: 25, shot: 'Treffer stolpen og spretter ut' },
  { tier: 3, name: 'Over muren', points: 50, shot: 'Høy bue over muren og inn' },
  { tier: 4, name: 'Lavt i hjørnet', points: 100, shot: 'Hardt og langs gresset' },
  { tier: 5, name: 'Skru i krysset', points: 175, shot: 'Skrudd rundt muren og i vinkelen' },
  { tier: 6, name: 'Rabona i krysset', points: 300, shot: 'Rabona, skrudd i vinkelen' },
];
// Grenser for hvor stor andel av det mest vanlige svaret et svar har.
const TIER_LIMITS = [0.7, 0.35, 0.2, 0.1, 0.05, 0];

function normalize(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/å/g, 'a')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n; if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

// Spillerlister fra Wikipedia (tools/fetch-players.py) utvider fasiten med sjeldne svar.
const EXTRA_ANS = {};
const EXTRA_KEYS = {
  chelsea: 'chelsea', real: 'real', liverpool: 'liverpool', united: 'united', barca: 'barca', arsenal: 'arsenal',
  bayern: 'bayern', juventus: 'juventus', milan: 'milan', city: 'city', spurs: 'spurs', psg: 'psg', rosenborg: 'rosenborg',
  ajax: 'ajax', 'norsk-landslag': 'norway', 'norsk-pl': 'norway_pl', 'barca-chelsea': 'barca_chelsea', 'barca-real': 'barca_real'
};
let EXTRA = {};
try { EXTRA = require('./players.json'); } catch (e) { /* fungerer også uten */ }
let VIEWS = {};
try { VIEWS = require('./views.json'); } catch (e) { /* uten visninger får alle lav vekt */ }
// Hvor kjent en spiller er (Wikipedia-visninger siste 60 dager) styrer hvor vanlig svaret er.
// Kjente spillere får høy vekt (vanlig svar, få poeng), ukjente lav vekt (sjeldent, mange poeng).
function extraWeight(name) {
  const v = VIEWS[name];
  if (v === undefined) return 25; // ikke slått opp ennå: moderat vekt (ikke sjeldent) til visninger er hentet
  if (!v) return 2;
  const x = Math.log(1 + v / 500) / Math.log(1 + 600000 / 500);
  return Math.max(2, Math.min(90, Math.round(100 * Math.pow(Math.min(1, x), 2.5))));
}
for (const q of QUESTIONS) {
  const key = EXTRA_KEYS[q.id];
  if (!key || !EXTRA[key]) continue;
  const have = new Set();
  for (const a of q.answers) { have.add(normalize(a.name)); for (const al of a.aliases) have.add(normalize(al)); }
  for (const name of EXTRA[key]) {
    const n = normalize(name);
    if (n.length < 3 || have.has(n)) continue;
    have.add(n);
    const ans = { name, weight: extraWeight(name), aliases: [], extra: true };
    q.answers.push(ans);
    (EXTRA_ANS[name] = EXTRA_ANS[name] || []).push(ans);
  }
}

// Oppslag per spørsmål.
const INDEX = new Map();
for (const q of QUESTIONS) {
  const exact = new Map();
  const bySur = new Map();
  const entries = [];
  for (const a of q.answers) {
    const full = normalize(a.name);
    const toks = full.split(' ');
    const e = { a, full, first: toks.length > 1 ? toks[0] : '', sur: toks[toks.length - 1], alias: a.aliases.map(normalize) };
    entries.push(e);
    if (!exact.has(full)) exact.set(full, a);
    for (const al of e.alias) if (!exact.has(al)) exact.set(al, a);
    if (!bySur.has(e.sur)) bySur.set(e.sur, []);
    bySur.get(e.sur).push(e);
  }
  INDEX.set(q.id, { exact, bySur, entries, q });
}

function INDEX_ADD(qid, a) {
  const ix = INDEX.get(qid);
  if (!ix) return;
  const full = normalize(a.name);
  const toks = full.split(' ');
  const e = { a, full, first: toks.length > 1 ? toks[0] : '', sur: toks[toks.length - 1], alias: [] };
  ix.entries.push(e);
  if (!ix.exact.has(full)) ix.exact.set(full, a);
  if (!ix.bySur.has(e.sur)) ix.bySur.set(e.sur, []);
  ix.bySur.get(e.sur).push(e);
}

// Returnerer { answer } ved treff, ellers { suggestions: [navn...] } (kan være tom).
function matchAnswer(qid, input) {
  const ix = INDEX.get(qid);
  if (!ix) return { suggestions: [] };
  const n = normalize(input);
  if (n.length < 2) return { suggestions: [] };
  if (ix.exact.has(n)) return { answer: ix.exact.get(n) };
  const toks = n.split(' ');
  // Bare etternavn (eller etternavn med feil fornavn blir forslag under).
  if (toks.length === 1 && ix.bySur.has(n)) {
    const c = ix.bySur.get(n).slice().sort((x, y) => y.a.weight - x.a.weight);
    if (c.length === 1 || c[0].a.weight >= 3 * c[1].a.weight) return { answer: c[0].a };
    return { suggestions: c.slice(0, 5).map((e) => e.a.name) };
  }
  // Forslag ved skrivefeil.
  const lastIn = toks[toks.length - 1], firstIn = toks.length > 1 ? toks[0] : '';
  const thr = Math.max(1, Math.floor(n.length * 0.34));
  const scored = [];
  for (const e of ix.entries) {
    let d = 99;
    if (Math.abs(e.full.length - n.length) <= thr + 3) d = Math.min(d, lev(n, e.full));
    for (const al of e.alias) if (Math.abs(al.length - n.length) <= thr) d = Math.min(d, lev(n, al));
    if (Math.abs(e.sur.length - lastIn.length) <= 2) {
      const ds = lev(lastIn, e.sur);
      if (ds <= Math.max(1, Math.floor(e.sur.length * 0.3))) {
        const df = firstIn && e.first ? Math.min(lev(firstIn, e.first), 4) * 0.5 : (firstIn ? 1 : 0);
        d = Math.min(d, ds + df + (toks.length === 1 ? 0.5 : 0));
      }
    }
    if (d <= thr + 0.01) scored.push({ e, d });
  }
  scored.sort((x, y) => x.d - y.d || y.e.a.weight - x.e.a.weight);
  return { suggestions: scored.slice(0, 4).map((x) => x.e.a.name) };
}

// Hvor vanlig et svar er, målt mot det mest vanlige svaret. Fasitvekten teller som antall «forhåndssvar»,
// så de første spillerne får fornuftig sjeldenhet, og ekte svar tar over jo flere som spiller.
const PRIOR_SCALE = 20;
function effective(q, counts) {
  const wmax = Math.max(...q.answers.map((a) => a.weight)) || 1;
  const out = {};
  for (const a of q.answers) out[a.name] = (counts[a.name] || 0) + (a.weight / wmax) * PRIOR_SCALE;
  return out;
}

function tierFor(q, counts, name) {
  const eff = effective(q, counts);
  const max = Math.max(...Object.values(eff));
  const r = eff[name] / max;
  for (let i = 0; i < TIER_LIMITS.length; i++) if (r >= TIER_LIMITS[i]) return TIERS[i];
  return TIERS[5];
}

function mulberry(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Fem spørsmål per dag. Alle spørsmål brukes før noe gjentas.
function questionsForDay(dayNumber) {
  const per = 5;
  const n = QUESTIONS.length;
  const cycleLen = Math.floor(n / per);
  const cycle = Math.floor(dayNumber / cycleLen);
  const rnd = mulberry(6250 + cycle);
  const order = QUESTIONS.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const start = (dayNumber % cycleLen) * per;
  return order.slice(start, start + per).map((i) => QUESTIONS[i]);
}

// Wikipedia-kategorier per spørsmål: brukes til å sjekke svar som mangler i listene.
const QCATS = {
  chelsea: ['Chelsea F.C. players'], real: ['Real Madrid CF players', 'Real Madrid Castilla footballers'],
  liverpool: ['Liverpool F.C. players'], united: ['Manchester United F.C. players'],
  barca: ['FC Barcelona players', 'FC Barcelona Atlètic players'], arsenal: ['Arsenal F.C. players'],
  bayern: ['FC Bayern Munich footballers'], juventus: ['Juventus FC players'], milan: ['AC Milan players'],
  city: ['Manchester City F.C. players'], spurs: ['Tottenham Hotspur F.C. players'],
  psg: ['Paris Saint-Germain FC players'], rosenborg: ['Rosenborg BK players'], ajax: ['AFC Ajax players'],
  'norsk-landslag': ["Norway men's international footballers"]
};
function addAnswer(qid, name) {
  const q = QUESTIONS.find((x) => x.id === qid);
  if (!q) return null;
  const n = normalize(name);
  let a = q.answers.find((x) => normalize(x.name) === n);
  if (a) return a;
  a = { name, weight: extraWeight(name), aliases: [], extra: true };
  q.answers.push(a);
  (EXTRA_ANS[name] = EXTRA_ANS[name] || []).push(a);
  INDEX_ADD(qid, a);
  return a;
}
function hasViews(name) { return VIEWS[name] !== undefined; }
function setViews(name, v) { VIEWS[name] = v; for (const a of EXTRA_ANS[name] || []) a.weight = extraWeight(name); }
module.exports = { QCATS, addAnswer, hasViews, setViews, QUESTIONS, TIERS, normalize, matchAnswer, effective, tierFor, questionsForDay };
