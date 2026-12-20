'use strict';
const QUESTIONS = require('./questions');

// De seks poengtrinnene, fra vanligste til sjeldneste svar.
const TIERS = [
  { tier: 1, name: 'Reddet', points: 10, shot: 'Keeperen tar det' },
  { tier: 2, name: 'Stang ut', points: 25, shot: 'Treffer stolpen' },
  { tier: 3, name: 'Over muren', points: 50, shot: 'Mål, midt i buret' },
  { tier: 4, name: 'Lavt i hjørnet', points: 100, shot: 'Hardt og plassert' },
  { tier: 5, name: 'Skru i krysset', points: 175, shot: 'Skrudd i vinkelen' },
  { tier: 6, name: 'Rabona i krysset', points: 300, shot: 'Rabona, skrudd i vinkelen' },
];
// Grenser for hvor stor andel av det mest vanlige svaret et svar har.
const TIER_LIMITS = [0.7, 0.35, 0.2, 0.1, 0.05, 0];
const PRIOR_WEIGHT = 40; // hvor mange «forhåndssvar» fasitvektene teller som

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

// Bygger oppslag per spørsmål: normalisert tekst -> svar.
const INDEX = new Map();
for (const q of QUESTIONS) {
  const exact = new Map();
  const surname = new Map();
  for (const a of q.answers) {
    const full = normalize(a.name);
    exact.set(full, a);
    for (const al of a.aliases) exact.set(normalize(al), a);
    const parts = full.split(' ');
    if (parts.length > 1) {
      const last = parts[parts.length - 1];
      if (!surname.has(last)) surname.set(last, a); else surname.set(last, null);
    }
  }
  INDEX.set(q.id, { exact, surname, q });
}

function matchAnswer(qid, input) {
  const ix = INDEX.get(qid);
  if (!ix) return null;
  const n = normalize(input);
  if (n.length < 2) return null;
  if (ix.exact.has(n)) return ix.exact.get(n);
  if (ix.surname.get(n)) return ix.surname.get(n);
  // Små skrivefeil.
  if (n.length >= 5) {
    const max = n.length >= 9 ? 2 : 1;
    let best = null, bestD = 99, tie = false;
    const keys = [...ix.exact.keys(), ...[...ix.surname.keys()].filter((k) => ix.surname.get(k))];
    for (const k of keys) {
      if (Math.abs(k.length - n.length) > max) continue;
      const d = lev(n, k);
      if (d <= max) {
        const a = ix.exact.get(k) || ix.surname.get(k);
        if (d < bestD) { best = a; bestD = d; tie = false; } else if (d === bestD && a !== best) tie = true;
      }
    }
    if (best && !tie) return best;
  }
  return null;
}

// counts: { navn: antall } for spørsmålet så langt i dag.
function shares(q, counts) {
  const wsum = q.answers.reduce((s, a) => s + a.weight, 0) || 1;
  const total = Object.values(counts).reduce((s, v) => s + v, 0);
  const out = {};
  for (const a of q.answers) {
    out[a.name] = ((counts[a.name] || 0) + (a.weight / wsum) * PRIOR_WEIGHT) / (total + PRIOR_WEIGHT);
  }
  return out;
}

function tierFor(q, counts, name) {
  const sh = shares(q, counts);
  const max = Math.max(...Object.values(sh));
  const r = sh[name] / max;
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
  const rnd = mulberry(1000 + cycle);
  const order = QUESTIONS.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const start = (dayNumber % cycleLen) * per;
  return order.slice(start, start + per).map((i) => QUESTIONS[i]);
}

module.exports = { QUESTIONS, TIERS, normalize, matchAnswer, shares, tierFor, questionsForDay };
