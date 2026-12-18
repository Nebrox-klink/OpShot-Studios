'use strict';
/*
 * Den sosiale delen: en profil andre kan følge, og en feed med økter, tester og aktivitetsnivå.
 * Bare treningsdata deles. Innsjekk (søvn, stress, humør, smerte), kosthold, vekt, syklus, skader,
 * notater og mål deles aldri. Funksjonene her er rene og testes i Node.
 */
const PC = require('../app/model.js');

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);

// Hva brukeren kan velge å dele. Økter og aktivitetsnivå er på som standard, tester også.
const SHARE_KEYS = ['sessions', 'tests', 'activity'];
const DEFAULT_SHARE = { sessions: true, tests: true, activity: true };
// Visualiseringene en økt kan vises med i feeden. Ellers velger appen selv.
const COVERS = ['kropp', 'intensitet', 'tall'];

// Bare feltene som er med i b endres. Alle som vil følge, må godkjennes av brukeren, på samme måte som en trener.
function cleanProfile(b, prev) {
  // Profilen er på fra start for alle. Den kan slås av under Venner.
  const out = Object.assign({ on: true, bio: '', share: Object.assign({}, DEFAULT_SHARE) }, prev || {});
  out.private = true;
  if ('on' in b) out.on = b.on === true;
  if ('bio' in b) out.bio = str(b.bio, 160);
  if (b.share && typeof b.share === 'object') {
    out.share = Object.assign({}, out.share);
    for (const k of SHARE_KEYS) if (k in b.share) out.share[k] = b.share[k] === true;
  }
  return out;
}

// Mandag i uken datoen ligger i.
function weekStart(date) {
  const d = new Date(date + 'T12:00:00');
  return PC.addDays(date, -((d.getDay() + 6) % 7));
}

// Anbefalingen for voksne er 150–300 minutter moderat aktivitet per uke (Helsedirektoratet/WHO).
function activityLevel(minPerWeek) {
  if (minPerWeek == null) return null;
  if (minPerWeek < 75) return { key: 'lav', label: 'Lav' };
  if (minPerWeek < 150) return { key: 'moderat', label: 'Moderat' };
  if (minPerWeek < 300) return { key: 'hoy', label: 'Høy' };
  return { key: 'svaert-hoy', label: 'Svært høy' };
}

const isTest = (t) => t && PC.TESTS[t.test] && num(Number(t.value)) != null;

// Beste resultat i en test, med retning (høyere eller lavere er bedre).
function bestOf(list, higher) {
  let best = null;
  for (const t of list) if (best == null || (higher ? t.value > best.value : t.value < best.value)) best = t;
  return best;
}

// Innleggene fra én bruker, nyeste først: økter og tester fra de siste dagene.
function postsOf(state, share, today, days = 60, plan = []) {
  share = share || DEFAULT_SHARE;
  const from = PC.addDays(today, -(days - 1));
  const out = [];
  if (share.sessions) {
    for (const s of state.sessions || []) {
      if (!s || !s.id || !s.date || s.date < from || s.date > today) continue;
      const minutes = num(Number(s.minutes));
      if (!minutes) continue;
      const p = { id: 's:' + s.id, kind: 'okt', date: s.date, type: str(String(s.type || ''), 60) || 'okt', minutes };
      const rpe = num(Number(s.rpe));
      if (rpe != null) { p.rpe = rpe; p.load = Math.round(PC.sessionLoad(s)); }
      if (s.hr && num(s.hr.avg)) { p.hrAvg = Math.round(s.hr.avg); if (num(s.hr.max)) p.hrMax = Math.round(s.hr.max); }
      if (num(s.km)) p.km = s.km;
      if (num(s.rounds)) p.rounds = s.rounds;
      if (num(s.sprints)) p.sprints = s.sprints;
      // Fra planen: tittelen på planpunktet. Kroppsfølelse 1–5. Hvilke muskelgrupper økta traff.
      if (s.planId) p.fromPlan = true;
      const title = str(String(s.title || ''), 80);
      if (title) p.title = title;
      const feel = num(Number(s.feel));
      if (feel >= 1 && feel <= 5) p.feel = feel;
      const reg = PC.sessionRegions(s);
      if (reg) p.regions = Object.entries(reg).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => k);
      if (COVERS.includes(s.cover)) p.cover = s.cover;
      if (typeof s.photo === 'string' && /^data:image\/(jpeg|webp|png);base64,[A-Za-z0-9+/=]+$/.test(s.photo) && s.photo.length < 240000) p.photo = s.photo;
      out.push(p);
    }
  }
  // Treningspunkter i planen som er krysset av som gjort uten at det er logget en økt, vises også.
  if (share.sessions) {
    const logged = new Set((state.sessions || []).map((s) => s && s.id));
    for (const x of plan || []) {
      if (!x || !x.id || !x.done || x.missed || x.kind !== 'trening' || !x.date || x.date < from || x.date > today) continue;
      if (x.sessionId && logged.has(x.sessionId)) continue;
      const minutes = num(Number(x.doneMinutes)) || num(Number(x.minutes)) || 0;
      const p = { id: 'p:' + x.id, kind: 'okt', date: x.date, type: str(String(x.sessionType || ''), 60) || 'okt', minutes, fromPlan: true };
      const title = str(String(x.title || ''), 80);
      if (title) p.title = title;
      const rpe = num(Number(x.doneRpe)) != null ? num(Number(x.doneRpe)) : num(Number(x.rpe));
      if (rpe != null && minutes) { p.rpe = rpe; p.load = Math.round(minutes * rpe); }
      const reg = PC.sessionRegions({ type: x.sessionType, title: x.title });
      if (reg) p.regions = Object.entries(reg).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => k);
      out.push(p);
    }
  }
  if (share.tests) {
    const tests = (state.tests || []).filter(isTest).map((t) => Object.assign({}, t, { value: Number(t.value) }))
      .sort((a, b) => a.date.localeCompare(b.date));
    const byTest = {};
    for (const t of tests) {
      const def = PC.TESTS[t.test];
      const prev = byTest[t.test] || [];
      if (t.date >= from && t.date <= today && t.id) {
        const last = prev[prev.length - 1];
        const best = bestOf(prev, def.higher);
        const p = { id: 't:' + t.id, kind: 'test', date: t.date, test: t.test, label: def.label, unit: def.unit, value: t.value, higher: def.higher };
        if (last) p.delta = Math.round((t.value - last.value) * 100) / 100;
        if (best) p.pr = def.higher ? t.value > best.value : t.value < best.value;
        out.push(p);
      }
      byTest[t.test] = prev.concat(t);
    }
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || (a.kind === b.kind ? 0 : a.kind === 'test' ? -1 : 1));
}

// Tall til profilen: aktivitet de siste ukene, de vanligste øktene og beste resultater.
function statsOf(state, share, today) {
  share = share || DEFAULT_SHARE;
  const out = {};
  if (share.activity || share.sessions) {
    const wk = weekStart(today);
    const weeks = [];
    for (let i = 11; i >= 0; i--) weeks.push({ week: PC.addDays(wk, -7 * i), minutes: 0, sessions: 0, load: 0 });
    const idx = new Map(weeks.map((w, i) => [w.week, i]));
    const types = {};
    for (const s of state.sessions || []) {
      if (!s || !s.date || s.date > today) continue;
      const i = idx.get(weekStart(s.date));
      if (i == null) continue;
      const m = num(Number(s.minutes)) || 0;
      weeks[i].minutes += m; weeks[i].sessions += 1; weeks[i].load += Math.round(PC.sessionLoad(s));
      if (s.date >= PC.addDays(today, -27)) types[s.type] = (types[s.type] || 0) + 1;
    }
    // Snitt over de fire siste hele ukene pluss denne, så en ny uke ikke trekker ned.
    const last4 = weeks.slice(-5, -1);
    const avgMin = Math.round(last4.reduce((a, w) => a + w.minutes, 0) / 4);
    const avgSess = Math.round(last4.reduce((a, w) => a + w.sessions, 0) / 4 * 10) / 10;
    let streak = 0;
    for (let i = weeks.length - 1; i >= 0; i--) {
      if (weeks[i].sessions > 0) streak++;
      else if (i === weeks.length - 1) continue; // denne uken er ikke over
      else break;
    }
    out.activity = { minPerWeek: avgMin, sessionsPerWeek: avgSess, level: activityLevel(avgMin), activeWeeks: streak,
      weeks: weeks.map((w) => ({ week: w.week, minutes: w.minutes, sessions: w.sessions })) };
    if (share.sessions) {
      out.topTypes = Object.entries(types).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([type, n]) => ({ type, n }));
      out.total = { sessions: (state.sessions || []).length };
    }
  }
  if (share.tests) {
    const by = {};
    for (const t of (state.tests || []).filter(isTest)) (by[t.test] = by[t.test] || []).push(Object.assign({}, t, { value: Number(t.value) }));
    out.bests = Object.entries(by).map(([id, list]) => {
      const def = PC.TESTS[id];
      list.sort((a, b) => a.date.localeCompare(b.date));
      const best = bestOf(list, def.higher);
      const first = list[0];
      return { test: id, label: def.label, unit: def.unit, value: best.value, date: best.date, count: list.length,
        change: list.length > 1 ? Math.round((best.value - first.value) * 100) / 100 : null, higher: def.higher };
    }).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  }
  return out;
}

module.exports = { COVERS, cleanProfile, postsOf, statsOf, activityLevel, weekStart, SHARE_KEYS, DEFAULT_SHARE };
