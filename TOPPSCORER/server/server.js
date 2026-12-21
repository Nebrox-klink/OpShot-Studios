'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const game = require('./game');
const leagues = require('./leagues');

const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const PUBLIC = path.join(__dirname, '..', 'public');
const START_DATE = '2026-12-21'; // dag 1
fs.mkdirSync(DATA_DIR, { recursive: true });
const STATE_FILE = path.join(DATA_DIR, 'state.json');
const REPORT_FILE = path.join(DATA_DIR, 'reports.jsonl');

const VIEWS_FILE = path.join(DATA_DIR, 'views-cache.json');
try { const vc = JSON.parse(fs.readFileSync(VIEWS_FILE, 'utf8')); for (const k of Object.keys(vc)) game.setViews(k, vc[k]); } catch (e) { /* ingen cache ennå */ }
// Slår opp hvor kjent spilleren er (Wikipedia-visninger, siste 3 mnd) første gang navnet brukes.
async function ensureViews(a) {
  if (!a.extra || game.hasViews(a.name)) return;
  try {
    const t = encodeURIComponent(a.name.replace(/ /g, '_'));
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 2500);
    const r = await fetch('https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/' + t + '/monthly/20260901/20261130', { headers: { 'User-Agent': 'Toppscorer/1.0 (football quiz)' }, signal: ac.signal });
    clearTimeout(to);
    let v;
    if (r.status === 404) v = 0; else if (r.ok) { const d = await r.json(); v = Math.round(d.items.reduce((s, i) => s + i.views, 0) / 3 * 2); } else return;
    game.setViews(a.name, v);
    let vc = {}; try { vc = JSON.parse(fs.readFileSync(VIEWS_FILE, 'utf8')); } catch (e) {}
    vc[a.name] = v; fs.writeFileSync(VIEWS_FILE, JSON.stringify(vc));
  } catch (e) { /* beholder moderat standardvekt */ }
}
const LEARN_FILE = path.join(DATA_DIR, 'learned.json');
let learned = {};
try { learned = JSON.parse(fs.readFileSync(LEARN_FILE, 'utf8')); } catch (e) { /* ingen ennå */ }
for (const qid of Object.keys(learned)) for (const n of learned[qid]) game.addAnswer(qid, n);
const wikiMiss = new Map(); // qid|tekst -> tidspunkt for nylig nei
// Svar som mangler i listene: spør Wikipedia om siden hører til klubbens spillerkategori.
async function wikiLookup(q, text) {
  const cats = game.QCATS[q.id];
  const norm = game.normalize(text);
  if (!cats || norm.length < 3) return null;
  const mk = q.id + '|' + norm;
  if (wikiMiss.get(mk) > Date.now() - 6 * 3600e3) return null;
  try {
    const u = 'https://en.wikipedia.org/w/api.php?' + new URLSearchParams({
      action: 'query', format: 'json', generator: 'search', gsrsearch: text + ' footballer', gsrlimit: '5', gsrnamespace: '0',
      prop: 'categories', cllimit: 'max', clcategories: cats.map((c) => 'Category:' + c).join('|'), redirects: '1'
    });
    const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 4000);
    const r = await fetch(u, { headers: { 'User-Agent': 'Toppscorer/1.0 (football quiz)' }, signal: ac.signal });
    clearTimeout(to);
    if (!r.ok) return null;
    const d = await r.json();
    const toks = norm.split(' ');
    const pages = Object.values((d.query && d.query.pages) || {}).filter((p) => p.categories && p.categories.length)
      .sort((a, b) => (a.index || 9) - (b.index || 9));
    for (const p of pages) {
      const title = p.title.replace(/\s*\(.*?\)\s*$/, '').trim();
      const tt = game.normalize(title).split(' ');
      // alle ordene spilleren skrev må finnes i navnet (etternavn alene godtas)
      if (toks.every((t) => tt.includes(t)) || tt.join('') === toks.join('')) {
        game.addAnswer(q.id, title);
        (learned[q.id] = learned[q.id] || []).push(title);
        try { fs.writeFileSync(LEARN_FILE, JSON.stringify(learned)); } catch (e) {}
        return title;
      }
    }
    wikiMiss.set(mk, Date.now());
  } catch (e) { /* prøv igjen senere */ }
  return null;
}
const EPOCH = '6'; // øk for å nullstille alle dager og poeng
let state = { days: {} };
try { state = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8')); } catch (e) { /* ny start */ }
if (state.epoch !== EPOCH) { state = { days: {}, epoch: EPOCH }; }
const LS = leagues.createStore(path.join(DATA_DIR, 'leagues.json'), EPOCH);
let dirty = false;
function save() {
  if (!dirty) return;
  dirty = false;
  const tmp = STATE_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state));
  fs.renameSync(tmp, STATE_FILE);
}
setInterval(save, 5000).unref();
for (const sig of ['SIGTERM', 'SIGINT']) process.on(sig, () => { save(); process.exit(0); });

function todayOslo() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Oslo' }).format(new Date());
}
function dayNumber(dateStr) {
  const a = Date.parse(dateStr + 'T00:00:00Z'), b = Date.parse(START_DATE + 'T00:00:00Z');
  return Math.floor((a - b) / 86400000) + 1;
}
function dayState(date) {
  if (!state.days[date]) state.days[date] = { counts: {}, seen: {}, finished: {}, totals: [] };
  // Rydd gamle dager (behold 14).
  const keys = Object.keys(state.days).sort();
  while (keys.length > 14) delete state.days[keys.shift()];
  return state.days[date];
}

// Dagens rangering, fra 1. til sist. Lik sum gir lik plass; den som ble ferdig først står først.
// Ingen navn eller id-er sendes ut: bare plass, sum og trinnene per skudd, og hvilken rad som er din.
function ranking(date, pid) {
  const ds = dayState(date);
  const qs = game.questionsForDay(dayNumber(date));
  const rows = Object.keys(ds.finished).map((id, i) => ({
    id, i, total: ds.finished[id],
    tiers: qs.map((q) => { const s = ds.seen[id + ':' + q.id]; return s && s.valid ? s.tier : 0; })
  }));
  rows.sort((a, b) => b.total - a.total || a.i - b.i);
  let rank = 0, prev = null, me = null;
  const out = rows.map((r, k) => {
    if (r.total !== prev) { rank = k + 1; prev = r.total; }
    const row = { rank, total: r.total, tiers: r.tiers };
    if (r.id === pid) { row.me = true; me = rank; }
    return row;
  });
  return { players: out.length, me, rows: out.slice(0, 500) };
}

function send(res, code, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}
function readBody(req) {
  return new Promise((resolve) => {
    let b = '';
    req.on('data', (c) => { b += c; if (b.length > 10000) req.destroy(); });
    req.on('end', () => { try { resolve(JSON.parse(b || '{}')); } catch (e) { resolve({}); } });
  });
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.json': 'application/json' };
function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p === '/') p = '/index.html';
  const file = path.join(PUBLIC, path.normalize(p).replace(/^(\.\.[\/\\])+/, ''));
  if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Ikke funnet'); }
    const ext = path.extname(file);
    const head = { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': /^\/(vendor|scene)\//.test(p) ? 'public, max-age=31536000, immutable' : 'no-cache', 'Accept-Ranges': 'bytes' };
    // Videoer må støtte Range (Safari spiller ellers ikke av).
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      let start = m[1] ? +m[1] : data.length - +m[2];
      let end = m[1] && m[2] ? Math.min(+m[2], data.length - 1) : data.length - 1;
      if (start < 0) start = 0;
      if (start > end || start >= data.length) { res.writeHead(416, { 'Content-Range': 'bytes */' + data.length }); return res.end(); }
      res.writeHead(206, Object.assign(head, { 'Content-Range': 'bytes ' + start + '-' + end + '/' + data.length, 'Content-Length': end - start + 1 }));
      return res.end(req.method === 'HEAD' ? undefined : data.subarray(start, end + 1));
    }
    res.writeHead(200, Object.assign(head, { 'Content-Length': data.length }));
    res.end(req.method === 'HEAD' ? undefined : data);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  try {
    if (url.pathname === '/api/health') return send(res, 200, { ok: true });
    if (url.pathname === '/api/daily' && req.method === 'GET') {
      const date = todayOslo();
      const day = dayNumber(date);
      const qs = game.questionsForDay(day).map((q) => ({ id: q.id, text: q.text, hint: q.hint }));
      return send(res, 200, { date, day, epoch: EPOCH, questions: qs, tiers: game.TIERS });
    }
    if (url.pathname === '/api/answer' && req.method === 'POST') {
      const b = await readBody(req);
      const date = todayOslo();
      const day = dayNumber(date);
      const q = game.questionsForDay(day).find((x) => x.id === b.qid);
      const pid = String(b.playerId || '').slice(0, 64);
      if (!q || !pid) return send(res, 400, { error: 'Ugyldig forespørsel' });
      const ds = dayState(date);
      const key = pid + ':' + q.id;
      const counts = ds.counts[q.id] || (ds.counts[q.id] = {});
      const prev = ds.seen[key];
      if (prev && prev.valid) {
        const t = game.TIERS[prev.tier - 1];
        return send(res, 200, { valid: true, name: prev.name, tier: t.tier, tierName: t.name, shot: t.shot, points: t.points, others: Math.max(0, (counts[prev.name] || 1) - 1) });
      }
      const text = String(b.answer || '').slice(0, 80);
      let m = game.matchAnswer(q.id, text);
      if (!m.answer && await wikiLookup(q, text)) m = game.matchAnswer(q.id, text);
      if (!m.answer) return send(res, 200, { valid: false, suggestions: m.suggestions }); // ikke registrert, spilleren kan prøve igjen
      const a = m.answer;
      await ensureViews(a);
      counts[a.name] = (counts[a.name] || 0) + 1;
      const t = game.tierFor(q, counts, a.name);
      ds.seen[key] = { valid: true, name: a.name, tier: t.tier };
      dirty = true;
      return send(res, 200, { valid: true, name: a.name, tier: t.tier, tierName: t.name, shot: t.shot, points: t.points, others: counts[a.name] - 1 });
    }
    if (url.pathname === '/api/finish' && req.method === 'POST') {
      const b = await readBody(req);
      const date = todayOslo();
      const pid = String(b.playerId || '').slice(0, 64);
      if (!pid) return send(res, 400, { error: 'Ugyldig forespørsel' });
      const ds = dayState(date);
      if (ds.finished[pid] === undefined) {
        // Serveren regner selv ut summen fra svarene som er registrert.
        const qs = game.questionsForDay(dayNumber(date));
        let total = 0;
        for (const q of qs) {
          const s = ds.seen[pid + ':' + q.id];
          if (s && s.valid) total += game.TIERS[s.tier - 1].points;
        }
        ds.finished[pid] = total;
        ds.totals.push(total);
        dirty = true;
      }
      LS.record(date, pid, ds.finished[pid]);
      const mine = ds.finished[pid];
      const all = ds.totals;
      const avg = Math.round(all.reduce((s, v) => s + v, 0) / all.length);
      const below = all.filter((v) => v < mine).length;
      const better = all.length > 1 ? Math.round((below / (all.length - 1)) * 100) : null;
      return send(res, 200, { total: mine, avg, players: all.length, better, ranking: ranking(date, pid) });
    }
    if (url.pathname === '/api/ranking' && req.method === 'GET') {
      return send(res, 200, ranking(todayOslo(), String(url.searchParams.get('playerId') || '').slice(0, 64)));
    }
    if (url.pathname === '/api/leagues/meta') return send(res, 200, { countries: leagues.COUNTRIES, cupDays: leagues.CUP_DAYS, seasonLength: leagues.SEASON_LEN });
    if (url.pathname === '/api/leagues' && req.method === 'GET') {
      const pid = String(url.searchParams.get('playerId') || '').slice(0, 64);
      return send(res, 200, { leagues: pid ? LS.mine(pid, todayOslo()) : [] });
    }
    if (url.pathname === '/api/league' && req.method === 'GET') {
      const v = LS.get(url.searchParams.get('code'), String(url.searchParams.get('playerId') || '').slice(0, 64), todayOslo());
      return v ? send(res, 200, v) : send(res, 404, { error: 'Fant ingen liga med den koden' });
    }
    if (url.pathname.startsWith('/api/league/') && req.method === 'POST') {
      const b = await readBody(req);
      const pid = String(b.playerId || '').slice(0, 64);
      const act = url.pathname.slice('/api/league/'.length);
      const r = act === 'create' ? LS.create(pid, b, todayOslo()) : act === 'join' ? LS.join(pid, b, todayOslo()) : act === 'leave' ? LS.leave(pid, b.code) : { error: 'Ukjent' };
      return send(res, r.error ? 400 : 200, r);
    }
    if (url.pathname === '/api/reports' && req.method === 'GET') {
      const tok = process.env.ADMIN_TOKEN;
      if (!tok || url.searchParams.get('token') !== tok) return send(res, 403, { error: 'forbidden' });
      let lines = [];
      try { lines = fs.readFileSync(REPORT_FILE, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)); } catch (e) {}
      return send(res, 200, { count: lines.length, reports: lines });
    }
    if (url.pathname === '/api/report' && req.method === 'POST') {
      const b = await readBody(req);
      const line = JSON.stringify({ at: new Date().toISOString(), qid: String(b.qid || '').slice(0, 40), answer: String(b.answer || '').slice(0, 80) }) + '\n';
      fs.appendFile(REPORT_FILE, line, () => {});
      return send(res, 200, { ok: true });
    }
    if (url.pathname.startsWith('/api/')) return send(res, 404, { error: 'Ukjent' });
    serveStatic(req, res);
  } catch (e) {
    console.error(e);
    send(res, 500, { error: 'Serverfeil' });
  }
});

if (require.main === module) server.listen(PORT, () => console.log('Frispark på port ' + PORT));
module.exports = server;
