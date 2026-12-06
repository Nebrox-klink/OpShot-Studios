// Aktivitet: hva en utøver har logget eller endret, slik at coachene kan få det med seg.
// Lages ved å sammenligne forrige og ny synk av utøverens data. Ingen push, bare en liste.
'use strict';
const crypto = require('node:crypto');
const PC = require('../app/model.js');

const MAX = 120;
const arr = (x) => (Array.isArray(x) ? x : []);
const byKey = (list, key) => new Map(arr(list).filter((x) => x && x[key] != null).map((x) => [String(x[key]), x]));
const num = (v, d = 1) => { const n = Number(v); return Number.isFinite(n) ? String(Math.round(n * 10 ** d) / 10 ** d).replace('.', ',') : ''; };
const cut = (s, n = 80) => { s = String(s || '').trim().replace(/\s+/g, ' '); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// Hva er nytt i `next` sammenlignet med `prev`? Returnerer [{ kind, ic, text, date, key? }].
function diff(prev, next) {
  if (!prev) return []; // første synk: ikke fyll lista med hele historikken
  const out = [];
  const add = (kind, ic, text, date, key) => out.push({ kind, ic, text: cut(text, 120), date: date || null, key });

  const ps = byKey(prev.sessions, 'id');
  for (const s of arr(next.sessions)) {
    if (!s || s.id == null || ps.has(String(s.id))) continue;
    const type = PC.TYPES[s.type] || s.type || 'Økt';
    const bits = [s.minutes ? `${Math.round(s.minutes)} min` : '', s.rpe ? `RPE ${num(s.rpe, 0)}` : ''].filter(Boolean).join(' · ');
    add('session', 'run', `Logget økt: ${type}${bits ? ' · ' + bits : ''}`, s.date);
  }

  const pc = byKey(prev.checkins, 'date');
  for (const c of arr(next.checkins)) {
    if (!c || !c.date) continue;
    const old = pc.get(String(c.date));
    const strip = (x) => JSON.stringify(Object.assign({}, x, { updatedAt: undefined, bodyMassKg: undefined }));
    if (!old) add('checkin', 'ok', 'Sjekket inn', c.date, 'ci:' + c.date);
    else if (strip(old) !== strip(c)) add('checkin', 'ok', 'Endret innsjekken', c.date, 'ci:' + c.date);
  }

  const pt = byKey(prev.tests, 'id');
  for (const t of arr(next.tests)) {
    if (!t || t.id == null || pt.has(String(t.id))) continue;
    const info = PC.TESTS[t.test];
    add('test', 'trend', `Ny test: ${info ? info.label : t.test || 'Test'} ${num(t.value, 2)}${info && info.unit ? ' ' + info.unit : ''}`, t.date);
  }

  const pi = byKey(prev.injuries, 'id');
  for (const x of arr(next.injuries)) {
    if (!x || x.id == null) continue;
    const old = pi.get(String(x.id));
    if (!old) add('injury', 'pain', `Ny skade: ${x.area || 'ukjent sted'}${x.severity != null ? ` · smerte ${num(x.severity, 0)}/10` : ''}`, x.startDate);
    else if (old.status !== x.status) add('injury', 'pain', `${x.area || 'Skade'}: ${x.status}`, null, 'inj:' + x.id);
    else if (old.severity !== x.severity) add('injury', 'pain', `${x.area || 'Skade'}: smerte ${num(x.severity, 0)}/10`, null, 'inj:' + x.id);
  }

  const pg = byKey(prev.goals, 'id');
  for (const g of arr(next.goals)) {
    if (!g || g.id == null) continue;
    const old = pg.get(String(g.id));
    if (!old) add('goal', 'target', `Nytt mål: ${g.text}`, null);
    else if (!old.done && g.done) add('goal', 'star', `Nådde målet: ${g.text}`, null);
  }

  const pw = byKey(prev.weighIns, 'date');
  for (const w of arr(next.weighIns)) {
    if (!w || !w.date) continue;
    const old = pw.get(String(w.date));
    if (!old || Number(old.kg) !== Number(w.kg)) add('weigh', 'scale', `Veide seg: ${num(w.kg)} kg`, w.date, 'w:' + w.date);
  }

  const pr = byKey(prev.reviews, 'weekStart');
  for (const r of arr(next.reviews)) {
    if (!r || !r.weekStart) continue;
    const old = pr.get(String(r.weekStart));
    if (!old || JSON.stringify(old) !== JSON.stringify(r)) add('review', 'week', old ? 'Oppdaterte ukeoppfølgingen' : 'Fylte ut ukeoppfølgingen', r.weekStart, 'rev:' + r.weekStart);
  }

  // Mat: én samlet linje per dag.
  const pf = new Set(arr(prev.foods).map((x) => x && String(x.id)));
  const newFood = new Map();
  for (const f of arr(next.foods)) if (f && f.date && !pf.has(String(f.id))) newFood.set(f.date, 1);
  for (const d of newFood.keys()) {
    const n = arr(next.foods).filter((f) => f && f.date === d).length;
    add('food', 'food', `Logget mat · ${n} ${n === 1 ? 'ting' : 'ting'}`, d, 'food:' + d);
  }
  return out;
}

// Legger nye hendelser først i lista. Hendelser med samme `key` erstattes, så små
// endringer i samme ting (f.eks. matlogg samme dag) ikke fyller lista.
function record(db, userId, events, now = Date.now()) {
  if (!events || !events.length) return;
  db.activity = db.activity || {};
  let list = db.activity[userId] || [];
  for (const e of events) {
    if (e.key) list = list.filter((x) => x.key !== e.key);
    list.unshift(Object.assign({ id: crypto.randomBytes(6).toString('hex'), at: now }, e));
  }
  db.activity[userId] = list.slice(0, MAX);
}

module.exports = { diff, record };
