'use strict';
/*
 * Tenata – server.
 * Eneste eksterne avhengighet er Anthropic sitt SDK (AI-treneren, server/ai.js). Lagrer i en JSON-fil (server/data/db.json).
 * Serverer også mobilappen fra ../app.
 *
 * Start:  node server/server.js            (PORT=8080 som standard)
 * Krever HTTPS når den er åpen på internett (f.eks. bak Caddy, nginx eller en PaaS).
 */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const PC = require('../app/model.js');
let popCache = null;
const CT = require('./coachtools.js');
let EXLIB = null; // Øvelsesbanken (muskelgrupper per bevegelsesmønster), lastes første gang treneren åpner Kropp.
function exLib() { if (!EXLIB) { try { EXLIB = require('../app/exercises.js'); } catch (e) { EXLIB = false; } } return EXLIB || null; }
const SO = require('./social.js');
const ACT = require('./activity.js');
const { createFood } = require('./food.js');
const { createConnect } = require('./connect.js');
const { createAi, AiError } = require('./ai.js');

const APP_DIR = path.join(__dirname, '..', 'app');
const DATA_FILE = process.env.PC_DATA || path.join(__dirname, 'data', 'db.json');
const TOKEN_TTL_MS = 30 * 24 * 3600 * 1000;
const INVITE_TTL_MS = 7 * 24 * 3600 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_TRIES = 10;
const MAX_BODY = 4 * 1024 * 1024;
const FOOD_WINDOW_MS = 60 * 1000;
const FOOD_MAX_PER_MIN = 90;
// Roller: utøver og coach. Admin (PC_ADMINS) er moderator: kan alt en utøver og en trener kan, med Coaching inkludert.
// Abonnement: Gratis (all logging lagres, ingen analyse), Utøver/pro 20,99 (score, trender, progresjon),
// Toppidrettsutøver/topp 23,99 (avansert analyse), Trener/coaching 37,99 (personlig oppfølging av ubegrenset antall utøvere).
// Utøvere som følges av en trener med Coaching får Pro inkludert.
const DAY_MS = 24 * 3600 * 1000;
// Opprinnelser som mobilappen (Capacitor) bruker. Kan utvides med PC_CORS_ORIGINS.
const DEFAULT_CORS = ['capacitor://localhost', 'https://localhost', 'http://localhost'];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.gz': 'application/gzip',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.glb': 'model/gltf-binary',
};
// Store filer (3D-modellen, three.js, ordlisten) sendes komprimert. Holdes i minnet så de bare pakkes én gang.
const GZIP_EXT = new Set(['.js', '.css', '.html', '.glb', '.json', '.svg']);
const gzCache = new Map();
function gzipped(full, buf) {
  const hit = gzCache.get(full);
  if (hit && hit.size === buf.length) return hit.gz;
  const gz = require('node:zlib').gzipSync(buf, { level: 9 });
  gzCache.set(full, { size: buf.length, gz });
  return gz;
}

// ---------- Lagring ----------

function emptyDb() {
  return { users: [], sessions: [], invites: [], links: [], data: {}, plans: {}, notifications: [], templates: {}, connections: [], messages: [], chatRead: {}, purged: [], coachSet: {}, assessments: {}, social: {}, follows: [], kudos: {}, activity: {}, parents: [], foodFixes: {} };
}

function loadDb(file) {
  let raw;
  try {
    raw = fs.readFileSync(file, 'utf8');
  } catch (e) {
    if (e.code === 'ENOENT') return emptyDb();
    throw e;
  }
  // En ødelagt fil skal stoppe serveren, ikke bli overskrevet med en tom database.
  try {
    const db = Object.assign(emptyDb(), JSON.parse(raw));
    // Før Coaching-abonnementet het det «Trener Pro» og lå i proUntil på trenerkontoer.
    const family = new Set();
    for (const u of db.users) {
      if (u.role === 'coach' && u.proUntil && !u.coachingUntil) { u.coachingUntil = u.proUntil; u.proUntil = 0; }
      // Rollen «Familie» (folger) finnes ikke lenger. Familiemedlemmer er utøvere.
      if (u.role === 'folger') { u.role = 'utover'; family.add(u.id); }
    }
    // Familiemedlemmer følger ikke lenger andre. Koblingene deres gir ingen tilgang og fjernes.
    if (family.size) db.links = db.links.filter((l) => !family.has(l.followerId));
    return db;
  } catch (e) {
    throw new Error(`Kan ikke lese ${file}: ${e.message}. Gjenopprett fra sikkerhetskopi.`);
  }
}

// 'varig' når databasen ligger på en egen disk (montert volum), ellers 'midlertidig'.
// På Render uten disk slettes filen ved hver omstart og hver ny versjon.
function storageKind(file) {
  try {
    const dir = path.dirname(path.resolve(file));
    fs.mkdirSync(dir, { recursive: true });
    return fs.statSync(dir).dev !== fs.statSync(__dirname).dev ? 'varig' : 'midlertidig';
  } catch (e) { return 'ukjent'; }
}

function persist(db, file) {
  const now = Date.now();
  db.sessions = db.sessions.filter((s) => s.expires > now);
  db.invites = db.invites.filter((i) => i.expires > now && !i.used);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(db));
  fs.renameSync(tmp, file);
}

// ---------- Kryptering ----------

const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

function hashPassword(pw, salt = crypto.randomBytes(16).toString('hex')) {
  return { salt, hash: crypto.scryptSync(pw, salt, 64).toString('hex') };
}

function checkPassword(pw, user) {
  const h = crypto.scryptSync(pw, user.salt, 64);
  const ref = Buffer.from(user.hash, 'hex');
  return ref.length === h.length && crypto.timingSafeEqual(h, ref);
}

// ---------- Hjelpere ----------

const safeEqual = (a, b) => {
  const x = Buffer.from(sha(String(a)));
  const y = Buffer.from(sha(String(b)));
  return crypto.timingSafeEqual(x, y);
};

function tempPassword() {
  // Uten tegn som er lette å forveksle (0/O, 1/l/I).
  const chars = 'abcdefghijkmnpqrstuvwxyz23456789';
  const bytes = crypto.randomBytes(10);
  return Array.from(bytes, (b) => chars[b % chars.length]).join('');
}

function clientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket.remoteAddress || '?';
}
const nameOf = (db, id) => {
  const u = db.users.find((x) => x.id === id);
  return u ? u.name : 'Ukjent';
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new HttpError(413, 'For stor forespørsel'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch (e) {
        reject(new HttpError(400, 'Ugyldig JSON'));
      }
    });
    req.on('error', reject);
  });
}

function send(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

const numOrNull = (v) => (typeof v === 'number' && isFinite(v) ? v : null);

function summaryOf(db, athleteId) {
  const athlete = db.users.find((u) => u.id === athleteId);
  const state = db.data[athleteId];
  if (!athlete || !state) return { name: athlete ? athlete.name : 'Ukjent', empty: true };
  const today = PC.dayKey(new Date());
  let S;
  try {
    S = PC.computeState(state, today);
  } catch (e) {
    // Ødelagte data hos én utøver skal ikke stoppe trenerens oversikt.
    console.error(`summaryOf ${athleteId}:`, e.message);
    return { name: athlete.name, empty: true, error: true };
  }
  const lastCheckin = (state.checkins || []).slice().sort((a, b) => b.date.localeCompare(a.date))[0];
  const out = {
    name: athlete.name,
    sportKind: PC.sportOf(state.athlete && state.athlete.sport).kind,
    traffic: S.traffic,
    readiness: S.readiness ? S.readiness.score : null,
    acwr: S.load.ratio,
    zone: S.load.zone,
    weekLoad: S.monotony.weekLoad,
    lastCheckin: lastCheckin ? lastCheckin.date : null,
    // Søvn og puls fra siste innsjekk (skrevet inn eller hentet fra Apple Helse / Health Connect).
    vitals: lastCheckin ? {
      date: lastCheckin.date,
      sleepHours: numOrNull(lastCheckin.sleepHours),
      hrv: numOrNull(lastCheckin.hrv),
      restingHr: numOrNull(lastCheckin.restingHr),
      fromHealth: lastCheckin.fromHealth === true,
    } : null,
    activeInjuries: S.activeInjuries.map((i) => ({ area: i.area, severity: i.severity, status: i.status })),
    recentSessions: (state.sessions || [])
      .slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
      .map((s) => ({ date: s.date, type: s.type, minutes: s.minutes, rpe: s.rpe, hrAvg: s.hr && numOrNull(s.hr.avg) })),
    recs: S.recs,
    // Til utøverprofilen hos treneren: hele siste innsjekk (med notatet til trener), 14 dager med
    // dagsform og belastning, og siste ukeoppfølging. Private notater på økter deles ikke.
    checkin: lastCheckin ? {
      date: lastCheckin.date,
      sleepHours: numOrNull(lastCheckin.sleepHours), sleepQuality: numOrNull(lastCheckin.sleepQuality),
      fatigue: numOrNull(lastCheckin.fatigue), soreness: numOrNull(lastCheckin.soreness),
      mood: numOrNull(lastCheckin.mood), stress: numOrNull(lastCheckin.stress),
      note: typeof lastCheckin.note === 'string' ? lastCheckin.note.slice(0, 500) : '',
    } : null,
    trend: trendOf(state, today),
    weekSessions: (state.sessions || []).filter((x) => x.date > PC.addDays(today, -7) && x.date <= today).length,
    review: lastReview(state),
    goals: (state.goals || []).filter((g) => !g.done).slice(0, 5).map((g) => String(g.text || '').slice(0, 120)),
    plan: planWeekOf(db, athleteId, today),
    profile: profileOf(state),
    cycle: sharedCycleOf(state, today),
    empty: false,
  };
  // Til trenerens verktøy: snitt fra innsjekkene, kosthold mot målet, justeringene treneren har satt,
  // vurderinger, hva som venter, og forslag til hva som bør justeres.
  const settings = (db.coachSet && db.coachSet[athleteId]) || {};
  const assessments = ((db.assessments && db.assessments[athleteId]) || []).slice().sort((a, b) => b.at - a.at);
  out.avg = CT.checkinAverages(state, today, 7);
  out.nutrition = CT.nutritionOf(state, today, settings.foodGoal);
  out.settings = settings;
  out.assessments = assessments.slice(0, 12);
  out.due = CT.dueOf(settings, assessments, state, today);
  const nextFrom = PC.addDays(CT.weekStart(today), 7);
  out.nextWeekPlanned = (db.plans[athleteId] || []).filter((x) => x.date >= nextFrom && x.date <= PC.addDays(nextFrom, 6)).length;
  out.insights = CT.insightsOf(out);
  // S6 (R6): hvem trenger treneren nå. Samme regler som utøverens eget svar på Hjem (dayDecision),
  // pluss sykdom og planlagte økter som ikke passer (planConflicts).
  const plans = db.plans[athleteId] || [];
  const dec = PC.dayDecision(S, plans.filter((x) => x.date === today));
  const ill = PC.illnessOn(state, today);
  out.decision = { key: dec.key, zone: dec.zone, zoneName: dec.zoneName, reasons: dec.reasons.slice(0, 3) };
  out.illness = ill;
  out.conflicts = PC.planConflicts(plans, state, today, { events: state.events }).slice(0, 8)
    .map((c) => Object.assign(c, { by: (plans.find((x) => x.id === c.id) || {}).createdBy || null }));
  out.attention = attentionOf(out, dec, ill, today);
  return out;
}

function weekOf(db, athleteId, mon, today) {
  const state = db.data[athleteId];
  if (!state) return null;
  const o = state.weekPlans && state.weekPlans[mon];
  const nw = state.normalWeek;
  const src = o && Array.isArray(o.days) ? { days: o.days, kind: o.name ? 'mal' : 'egen', name: o.name || '' }
    : nw && Array.isArray(nw.days) ? { days: nw.days, kind: 'normal' } : { days: null, kind: 'standard' };
  const plan = (db.plans[athleteId] || []).filter((x) => x.date >= mon && x.date <= PC.addDays(mon, 6));
  let r;
  try {
    r = PC.weekStructure(state, { today, monday: mon, days: src.days, trainTime: nw && nw.trainTime, events: state.events || [], plan });
  } catch (e) {
    console.error(`weekOf ${athleteId}:`, e.message);
    return null;
  }
  return Object.assign(r, { src: { kind: src.kind, name: src.name || '' }, monday: mon, hasNormal: !!nw });
}

// Nivå 0: hvil i dag (syk med feber, mye vondt, rødt). 1: følg med (forkjølet, økter som bør justeres,
// planlagt hardere enn dagsformen, aktiv skade, gult). 2: har ikke sjekket inn i dag. 3: alt ser bra ut.
// items er korte grunner med fast tekst (t) og verdi (v), så klienten kan oversette.
function attentionOf(out, dec, ill, today) {
  const items = [];
  let level = 3;
  const add = (lv, x) => { level = Math.min(level, lv); items.push(x); };
  if (ill) add(ill.kind === 'kropp' ? 0 : 1, { k: 'syk', t: ill.kind === 'kropp' ? 'Syk' : 'Forkjølet' });
  if (dec.key === 'hvil' && !ill) {
    const r = dec.reasons.find((x) => x.k !== 'syk') || {};
    add(0, r.t ? { k: r.k, t: r.t, v: r.v } : { k: r.k || 'form', t: r.text || 'Kroppen trenger hvile i dag' });
  }
  if (out.conflicts.length) add(1, { k: 'plan', t: 'Økter bør justeres', v: String(out.conflicts.length) });
  if (dec.key === 'lettere') add(1, { k: 'plan', t: 'Planen er hardere enn dagsformen' });
  if (dec.injuries.length && !items.some((x) => x.k === 'skade')) add(1, { k: 'skade', t: 'Aktiv skade', v: dec.injuries.slice(0, 2).join(', ') });
  if (out.traffic === 'gul' && level > 1) add(1, { k: 'form', t: 'Dagsformen er under det vanlige' });
  if (out.lastCheckin !== today && level > 2) add(2, { k: 'innsjekk', t: 'Ikke sjekket inn i dag' });
  return { level, items: items.slice(0, 3) };
}

// Kropp for treneren: hvilke muskelgrupper som er trent siste 4 uker (samme utregning som utøverens 3D-figur),
// og hva som henger etter mot det idretten og målet krever. Private notater på økter brukes ikke.
const INJ_RX = [[/skulder/i, 'skuldre'], [/nakke/i, 'nakke'], [/bryst|ribb/i, 'bryst'], [/arm|albue/i, 'armer'], [/hånd/i, 'underarmer'], [/mage|lyske|hofteledd/i, 'core'],
  [/korsrygg/i, 'korsrygg'], [/rygg/i, 'rygg'], [/hofte|sete/i, 'sete'], [/baksiden av låret|hamstring/i, 'baklar'], [/lår|kne/i, 'lar'], [/legg|akilles|ankel|fot/i, 'legger']];
function bodyOf(db, athleteId) {
  const state = db.data[athleteId];
  if (!state) return { empty: true };
  const today = PC.dayKey(new Date());
  const ath = state.athlete || {};
  const plans = db.plans[athleteId] || [];
  const L = exLib();
  const pats = L ? new Set(L.patternList()) : null;
  const from = PC.addDays(today, -56);
  const sessions = (state.sessions || []).filter((s) => s && s.date >= from).map((s) => Object.assign({}, s, { note: '' }));
  const w = (state.weighIns || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date)))[0];
  let need = null;
  try { need = PC.energyNeeds(ath, today); } catch (e) { need = null; }
  const injuries = (state.injuries || []).filter((i) => i && i.status !== 'gjenopptatt').map((i) => {
    const hit = INJ_RX.find(([re]) => re.test(i.area || ''));
    return { area: String(i.area || '').slice(0, 80), status: i.status, severity: i.severity, startDate: i.startDate, k: hit ? hit[1] : null };
  });
  let rp;
  try {
    rp = PC.regionProgress(Object.assign({}, state, { sessions }), today, [], {
      exercisesOf: (s) => s.exercises || ((s.planId && plans.find((x) => x.id === s.planId)) || {}).exercises,
      musclesOf: (e) => (pats && e.p && pats.has(e.p) ? L.anim(e.p).muscles : null),
      weightKg: (w && Number(w.kg)) || Number(ath.weightKg) || null, kcalNeed: need && need.kcal,
    });
  } catch (e) { return { empty: true, error: true }; }
  const balance = PC.bodyBalance(rp, ath.sport, ath.goal, ath.bodyGoal, injuries, state.profile && state.profile.focus);
  for (const it of balance.items) rp.low[it.k] = 1;
  const contrib = {};
  for (const [k, v] of Object.entries(rp.contrib || {})) contrib[k] = v.slice(0, 3);
  return { sex: ath.sex === 'kvinne' ? 'kvinne' : '', sport: balance.sport.label || ath.sport || '', injuries,
    rp: { lv: rp.lv, trend: rp.trend, low: rp.low, sets: rp.sets, contrib, sessions: rp.sessions, mapped: rp.mapped }, balance };
}

// Foreldre: belastning, aktivitet, anbefalt restitusjon og kosthold mot målet. Ingen vekt, notater, syklus, chat eller enkeltmåltider.
function osloHour() {
  try { return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Oslo', hour: '2-digit', hour12: false }).format(new Date())) % 24; } catch (e) { return new Date().getHours(); }
}
function parentViewOf(db, childId) {
  const child = db.users.find((u) => u.id === childId);
  const state = db.data[childId];
  if (!child || !state) return { name: child ? child.name : 'Ukjent', empty: true };
  const today = PC.dayKey(new Date());
  let S;
  try { S = PC.computeState(state, today); } catch (e) { return { name: child.name, empty: true, error: true }; }
  const ath = state.athlete || {};
  const age = Number(ath.birthYear) > 1900 ? Number(today.slice(0, 4)) - Number(ath.birthYear) : null;
  const sessions = (state.sessions || []).filter((x) => x && x.date > PC.addDays(today, -7) && x.date <= today);
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = PC.addDays(today, -i);
    const ss = sessions.filter((x) => x.date === d);
    days.push({ date: d, sessions: ss.length, minutes: ss.reduce((a, x) => a + (Number(x.minutes) || 0), 0), load: Math.round(ss.reduce((a, x) => a + (PC.sessionLoad(x) || 0), 0)), hard: ss.some((x) => Number(x.rpe) >= 7) });
  }
  const last = (state.checkins || []).slice().sort((a, b) => b.date.localeCompare(a.date))[0];
  const sleep = last && last.date >= PC.addDays(today, -1) ? numOrNull(last.sleepHours) : null;
  const nutrition = CT.nutritionOf(state, today, ((db.coachSet && db.coachSet[childId]) || {}).foodGoal);
  const hard7 = sessions.filter((x) => Number(x.rpe) >= 7).length;
  const guide = PC.parentGuide({ traffic: S.traffic, acwr: S.load.ratio, zone: S.load.zone, hard7, sleep, age, nutrition, hour: osloHour() });
  return {
    name: child.name, age, sport: PC.sportOf(ath.sport).label || '', empty: false,
    traffic: S.traffic, readiness: S.readiness ? S.readiness.score : null, checkedIn: !!(last && last.date === today),
    load: { acwr: S.load.ratio, zone: S.load.zone, week: S.monotony.weekLoad, sessions: sessions.length, minutes: days.reduce((a, d) => a + d.minutes, 0), hard: hard7 },
    days,
    recent: (state.sessions || []).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map((x) => ({ date: x.date, type: x.type, minutes: x.minutes, rpe: x.rpe })),
    sleep, sleepNeed: guide.sleepNeed,
    injuries: S.activeInjuries.map((i) => String(i.area || '').slice(0, 60)),
    food: { goal: nutrition.goal ? nutrition.goal.kcal : null, today: nutrition.today ? nutrition.today.kcal : 0, avg: nutrition.avg ? nutrition.avg.kcal : null, loggedDays: nutrition.loggedDays,
      status: guide.food.status, pct: guide.food.pct, avgPct: guide.food.avgPct, low40: guide.food.low40, advice: guide.food.advice },
    recovery: guide.recovery,
    // S7: betydningen først. status sier hvordan barnet har det i dag med samme regler som barnets eget dagssvar
    // (dayDecision, sykdom, skade). week og events sier hva som kommer, uten innholdet i øktene.
    status: parentStatusOf(S, state, db.plans[childId] || [], today, last),
    week: parentWeekOf(db.plans[childId] || [], today),
    events: (state.events || []).filter((e) => e && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && (e.end && e.end >= e.date ? e.end : e.date) >= today && e.date <= PC.addDays(today, 14))
      .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4)
      .map((e) => ({ date: e.date, end: e.end && e.end > e.date ? e.end : null, kind: String(e.kind || 'hendelse'), title: String(e.title || '').slice(0, 60) })),
  };
}
// k er en fast nøkkel klienten oversetter; v er en verdi som settes inn (skadeområde, smerte).
function parentStatusOf(S, state, plans, today, last) {
  const dec = PC.dayDecision(S, plans.filter((x) => x.date === today));
  const ill = PC.illnessOn(state, today);
  const trainToday = plans.filter((x) => x.date === today && x.kind === 'trening');
  if (ill) return { k: ill.kind === 'kropp' ? 'syk' : 'forkjolet', lvl: ill.kind === 'kropp' ? 'rod' : 'gul' };
  if (dec.key === 'hvil') {
    const r = dec.reasons.find((x) => x.k === 'smerte');
    return r ? { k: 'vondt', lvl: 'rod', v: r.v } : { k: 'hvil', lvl: 'rod' };
  }
  if (dec.injuries.length) return { k: 'skade', lvl: 'gul', v: dec.injuries.slice(0, 2).join(', ') };
  if (dec.key === 'lettere') return { k: 'lettere', lvl: 'gul' };
  if (S.traffic === 'gul') return { k: 'sliten', lvl: 'gul' };
  if (!(last && last.date === today)) return { k: 'innsjekk', lvl: 'na', plan: trainToday.length };
  return trainToday.length ? { k: 'klar', lvl: 'ok', plan: trainToday.length } : { k: 'fri', lvl: 'ok' };
}
function parentWeekOf(plans, today) {
  const d0 = new Date(today + 'T12:00:00');
  // Søndag: uka er nesten over, så forelderen ser uka som kommer.
  const next = d0.getDay() === 0;
  const mon = next ? PC.addDays(today, 1) : PC.addDays(today, -((d0.getDay() + 6) % 7));
  const days = [];
  for (let i = 0; i < 7; i++) {
    const d = PC.addDays(mon, i);
    const tr = plans.filter((x) => x.date === d && x.kind === 'trening');
    days.push({ date: d, n: tr.length, hard: tr.some((x) => Number(x.rpe) >= 7), done: tr.filter((x) => x.done && !x.missed).length });
  }
  return { monday: mon, next, days, sessions: days.reduce((a, d) => a + d.n, 0), hard: days.filter((d) => d.hard).length, rest: days.filter((d) => !d.n).length };
}

// Kartleggingen fra første innlogging, vurdert per område. Treneren ser vurderingen og enkeltsvarene som bør tas opp.
function profileOf(state) {
  const p = state.profile;
  if (!p || !p.answers || typeof p.answers !== 'object') return null;
  const ath = state.athlete || {};
  try {
    const fitness = (() => { try { return PC.baseFitness({ profileAnswers: p.answers, profileRaw: p.raw, profileOwn: p.own, sessions: state.sessions || [] }, PC.dayKey(new Date())); } catch (e) { return null; } })();
    const sum = PC.profileSummary(p.answers, { sex: ath.sex, fitness });
    const details = PC.profileDetails(p.answers, p.raw, p.own, { sex: ath.sex });
    const fo = PC.profileFocus(p.focus);
    return { at: typeof p.at === 'string' ? p.at.slice(0, 10) : null, domains: sum.domains.map(({ fitness: _f, ...d }) => d), flags: sum.flags, answered: sum.answered, attention: sum.attention, details,
      focus: fo.any ? { str: fo.str, end: fo.end, inj: fo.inj, note: fo.note } : null,
      fitness };
  } catch (e) { return null; }
}

// Syklus deles bare når utøveren selv har krysset av for det.
function sharedCycleOf(state, today) {
  const ath = state.athlete || {};
  if (ath.sex !== 'kvinne' || ath.cycle !== true || ath.cycleShare !== true) return null;
  if (ath.cycleMode === 'overgang') {
    const st = PC.MENO_STAGES[ath.menoStage] || PC.MENO_STAGES.ukjent;
    const by = Number(ath.birthYear);
    return { shared: true, meno: true, label: st.label, age: by > 1900 ? Number(today.slice(0, 4)) - by : null, hrt: ath.menoHrt === 'ja',
      guide: PC.MENO_GUIDE.train, coach: 'Prioriter tung styrke, hopp og nok protein. Restitusjonen kan ta lengre tid, og søvnen kan variere: juster etter dagsformen.' };
  }
  const opts = { cycleLen: Number(ath.cycleLen) || undefined, periodLen: Number(ath.periodLen) || undefined };
  try {
    const c = PC.cycleInfo(state.periods || [], today, opts);
    if (!c) return { shared: true, none: true };
    return { shared: true, day: c.day, length: c.length, phase: c.phase, label: c.label, daysToNext: c.daysToNext,
      hormonal: ['piller', 'spiral'].includes(ath.cycleHormonal), guide: (PC.CYCLE_GUIDE[c.phase] || {}).train || null };
  } catch (e) { return null; }
}

// Dagsform og belastning dag for dag de siste 14 dagene (null der det ikke finnes innsjekk).
function trendOf(state, today) {
  const out = [];
  for (let i = 13; i >= 0; i--) {
    const d = PC.addDays(today, -i);
    let ready = null;
    if ((state.checkins || []).some((c) => c.date === d)) {
      try { const S = PC.computeState(state, d); ready = S.readiness ? S.readiness.score : null; } catch (e) { ready = null; }
    }
    const load = (state.sessions || []).filter((x) => x.date === d).reduce((a, x) => a + PC.sessionLoad(x), 0);
    out.push({ date: d, readiness: ready, load: Math.round(load) });
  }
  return out;
}

function lastReview(state) {
  const r = (state.reviews || []).slice().sort((a, b) => String(b.weekStart).localeCompare(String(a.weekStart)))[0];
  if (!r) return null;
  const t = (v) => String(v || '').slice(0, 400);
  return { weekStart: r.weekStart, ratings: r.ratings || {}, highlights: t(r.highlights), problems: t(r.problems), nextFocus: t(r.nextFocus), tags: (Array.isArray(r.tags) ? r.tags : []).map((x) => String(x).slice(0, 20)).slice(0, 30) };
}

// Ukens plan: hvor mye som er gjort, og det som kommer.
function planWeekOf(db, athleteId, today) {
  const d = new Date(today + 'T12:00:00');
  const from = PC.addDays(today, -((d.getDay() + 6) % 7));
  const to = PC.addDays(from, 6);
  const list = (db.plans[athleteId] || []).filter((x) => x.date >= from && x.date <= to);
  const next = list.filter((x) => x.date >= today && !x.done)
    .sort((a, b) => a.date.localeCompare(b.date) || String(a.time || '99').localeCompare(String(b.time || '99'))).slice(0, 3)
    .map((x) => ({ date: x.date, time: x.time || '', title: x.title, kind: x.kind }));
  return { from, total: list.length, done: list.filter((x) => x.done).length, next };
}

// ---------- Ukeplan ----------
// Planlagte økter, måltider, restitusjon og kommentarer. Lagres for seg (ikke i utøverens data), slik at
// coach og utøver kan skrive samtidig uten å overskrive hverandre.

const PLAN_KINDS = ['trening', 'maltid', 'restitusjon', 'notat'];
const PLAN_MAX = 3000;
const PLAN_BATCH_MAX = 60;
// Ukesmaler: en uke med planpunkter som kan legges inn i andre uker. day = 0 (mandag) til 6 (søndag).
const TEMPLATE_MAX = 30;
const TEMPLATE_ITEMS_MAX = 300;
// Maler kan være én økt, én dag, én uke eller fire uker (dag 0–27 fra start).
const TEMPLATE_SPANS = { okt: 1, dag: 1, uke: 7, maned: 28 };
const templateSpan = (v) => (TEMPLATE_SPANS[v] ? v : 'uke');
function templateItems(list, span) {
  const maxDay = TEMPLATE_SPANS[templateSpan(span)] - 1;
  if (!Array.isArray(list) || !list.length) throw new HttpError(400, 'Malen er tom');
  if (list.length > TEMPLATE_ITEMS_MAX) throw new HttpError(400, `Maks ${TEMPLATE_ITEMS_MAX} punkter i en mal`);
  return list.map((x) => {
    const day = Number(x && x.day);
    if (!Number.isInteger(day) || day < 0 || day > maxDay) throw new HttpError(400, 'Ugyldig dag i malen');
    const { date, day: _d, ...rest } = x;
    const f = planFields(Object.assign({ kind: 'notat', time: '', details: '' }, rest));
    if (!f.title) throw new HttpError(400, 'Alle punkter må ha en tittel');
    return Object.assign({ day, minutes: null, rpe: null, sessionType: null }, f);
  });
}
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

const str = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
const intIn = (v, lo, hi) => {
  if (v == null || v === '') return null;
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null;
};

// Felt som kan settes av den som eier punktet (laget det).
function planFields(b) {
  const out = {};
  if ('date' in b) {
    if (!DATE_RE.test(String(b.date))) throw new HttpError(400, 'Ugyldig dato');
    out.date = String(b.date);
  }
  if ('kind' in b) {
    if (!PLAN_KINDS.includes(b.kind)) throw new HttpError(400, 'Ugyldig type');
    out.kind = b.kind;
  }
  if ('time' in b) {
    const t = str(b.time, 5);
    if (t && !TIME_RE.test(t)) throw new HttpError(400, 'Ugyldig klokkeslett');
    out.time = t;
  }
  if ('title' in b) {
    out.title = str(b.title, 80);
    if (!out.title) throw new HttpError(400, 'Skriv en tittel');
  }
  if ('details' in b) out.details = str(b.details, 2000);
  if ('minutes' in b) out.minutes = intIn(b.minutes, 0, 600);
  if ('rpe' in b) out.rpe = intIn(b.rpe, 0, 10);
  if ('sessionType' in b) out.sessionType = PC.TYPES[b.sessionType] ? b.sessionType : typeof b.sessionType === 'string' && b.sessionType.trim() ? b.sessionType.trim().slice(0, 40) : null;
  if ('exercises' in b) out.exercises = planExercises(b.exercises);
  return out;
}

// Øvelser i en økt: fra øvelsesbanken (ex) eller egne (navn, bevegelsesmønster og instruksjon).
function planExercises(list) {
  if (!Array.isArray(list)) return [];
  const word = (v, max) => { const s = str(v, max); return /^[A-Za-z]*$/.test(s) ? s : ''; };
  const SECS = ['oppvarming', 'hoveddel', 'avslutning', 'supersett', 'sirkel', 'power', 'amrap', 'emom'];
  return list.slice(0, 60).map((e) => {
    e = e && typeof e === 'object' ? e : {};
    // Del av økta (oppvarming, supersett, sirkel …): overskrift for øvelsene under.
    if (e.sec) return SECS.includes(e.sec) ? { sec: e.sec, title: str(e.title, 40), rounds: intIn(e.rounds, 0, 50), rest: intIn(e.rest, 0, 900), minutes: intIn(e.minutes, 0, 120) } : {};
    return {
      ex: str(e.ex, 40), name: str(e.name, 80), p: word(e.p, 30), eq: word(e.eq, 10), cue: str(e.cue, 600), note: str(e.note, 300),
      sets: intIn(e.sets, 0, 20), reps: str(e.reps, 20), load: str(e.load, 30), rest: intIn(e.rest, 0, 900), tempo: str(e.tempo, 12),
      work: intIn(e.work, 0, 3600), workRest: intIn(e.workRest, 0, 3600), rounds: intIn(e.rounds, 0, 100), minutes: intIn(e.minutes, 0, 600), rpe: intIn(e.rpe, 1, 10),
    };
  }).filter((e) => e.sec || e.ex || e.name);
}

// Felt alle med skrivetilgang kan endre (utøveren krysser av og kommenterer også trenerens punkter).
function planProgress(b, item) {
  if ('done' in b) {
    item.done = b.done === true;
    item.doneAt = item.done ? Date.now() : null;
  }
  // Ikke fullført: punktet er lukket, men telles ikke som gjort.
  if ('missed' in b) item.missed = b.missed === true;
  if (!item.done) item.missed = false;
  if ('athleteNote' in b) item.athleteNote = str(b.athleteNote, 1000);
  if ('sessionId' in b) item.sessionId = b.sessionId ? str(b.sessionId, 64) : null;
  // Hvordan økta faktisk ble: tid og intensitet, satt av utøveren når punktet krysses av.
  if ('doneMinutes' in b) item.doneMinutes = intIn(b.doneMinutes, 1, 600);
  if ('doneRpe' in b) item.doneRpe = intIn(b.doneRpe, 1, 10);
}

function newPlanItem(b, author) {
  const f = planFields(Object.assign({ kind: 'notat', time: '', details: '' }, b));
  if (!f.date || !f.title) throw new HttpError(400, 'Dato og tittel må fylles ut');
  const now = Date.now();
  return Object.assign({
    id: crypto.randomBytes(9).toString('base64url'),
    minutes: null, rpe: null, sessionType: null,
    done: false, doneAt: null, athleteNote: '', sessionId: null,
    createdBy: author.id, createdByName: author.name, createdByRole: author.role,
    createdAt: now, updatedAt: now,
  }, f);
}

// Gir ut planpunkter i datoområdet, sortert på dato og klokkeslett.
function planRange(list, from, to) {
  return (list || [])
    .filter((x) => (!from || x.date >= from) && (!to || x.date <= to))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.time || '99').localeCompare(b.time || '99') || a.createdAt - b.createdAt);
}

// ---------- Server ----------

function createServer(options = {}) {
  const file = options.dataFile || DATA_FILE;
  const db = loadDb(file);
  const loginTries = new Map();
  const chatTries = new Map();
  const signupTries = new Map();
  const foodTries = new Map();
  // Matvaresøk (Matvaretabellen + Open Food Facts). Tabellen lagres ved siden av databasen.
  const food = options.food || createFood({ cacheFile: path.join(path.dirname(file), 'matvaretabellen.json'), offline: !!options.foodOffline });
  // Registreringskode: når den er satt, må den oppgis for å lage konto.
  const signupCode = String(options.signupCode != null ? options.signupCode : process.env.PC_SIGNUP_CODE || '').trim();
  // Admin-brukere (brukernavn, kommaseparert) kan nullstille passord for andre.
  const admins = new Set(String(options.admins != null ? options.admins : process.env.PC_ADMINS || '')
    .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
  // Moderatorer: fra PC_ADMINS (kan ikke fjernes i appen) eller utnevnt av en annen moderator (u.moderator).
  const isEnvAdmin = (u) => admins.has(u.username);
  const isAdmin = (u) => isEnvAdmin(u) || !!u.moderator;
  // Betaling: RevenueCat sender webhook med denne verdien i Authorization-headeren.
  const webhookAuth = String(options.webhookAuth != null ? options.webhookAuth : process.env.PC_RC_WEBHOOK_AUTH || '');
  const corsOrigins = new Set(DEFAULT_CORS.concat(String(process.env.PC_CORS_ORIGINS || '').split(',').map((x) => x.trim()).filter(Boolean)));
  const hasCoaching = (u) => isAdmin(u) || (u.coachingUntil || 0) > Date.now();
  // Hvem kan følge andre (coach eller moderator), og hvem kan bli fulgt (utøver eller moderator).
  const canFollow = (u) => u.role === 'coach' || isAdmin(u);
  const canBeFollowed = (u) => u.role === 'utover' || isAdmin(u);
  const limitOf = (u) => (canFollow(u) && hasCoaching(u) ? Infinity : 0);
  // Treneren med Coaching som gir en utøver Pro inkludert (første som finnes).
  const sponsorOf = (u) => {
    for (const l of db.links) {
      if (l.athleteId !== u.id || l.status !== 'approved') continue;
      const c = db.users.find((x) => x.id === l.followerId);
      if (c && canFollow(c) && hasCoaching(c)) return c;
    }
    return null;
  };
  // 'coaching' (Trener) | 'topp' (Toppidrettsutøver) | 'pro' (Utøver) | 'free' (Gratis).
  // Gratis lagrer all logging; analysene (dagsform, trender, progresjon, AI) krever Utøver eller høyere.
  const hasTopp = (u) => (u.toppUntil || 0) > Date.now();
  const PLAN_NAME = { pro: 'Utøver', topp: 'Toppidrettsutøver', coaching: 'Trener' };
  const tierOf = (u) => (hasCoaching(u) ? 'coaching' : hasTopp(u) ? 'topp' : (u.proUntil || 0) > Date.now() || sponsorOf(u) ? 'pro' : 'free');
  const isPro = (u) => tierOf(u) !== 'free';
  // AI-trener: 'full' (Trener, Toppidrettsutøver, utøvere som følges av en trener med Trener, og moderatorer): søk, spørsmål og helhetsvurdering.
  // 'tracking' (Utøver): bare helhetsvurderingen av restitusjon, kosthold og aktivitet. 'none' (Gratis).
  const aiLevel = (u) => (isAdmin(u) || hasCoaching(u) || hasTopp(u) || sponsorOf(u) ? 'full' : isPro(u) ? 'tracking' : 'none');
  const publicUser = (u) => ({
    id: u.id, username: u.username, name: u.name, role: u.role, admin: isAdmin(u), moderator: isAdmin(u),
    mustChangePassword: !!u.mustChangePassword,
    introPending: u.introPending === true,
    parentMode: u.parentMode === true && u.role === 'utover',
    tier: tierOf(u), pro: isPro(u), coaching: hasCoaching(u),
    proUntil: u.proUntil || null, toppUntil: u.toppUntil || null, coachingUntil: u.coachingUntil || null,
    proVia: !(u.proUntil > Date.now()) && !hasCoaching(u) && sponsorOf(u) ? sponsorOf(u).name : null,
    limit: Number.isFinite(limitOf(u)) ? limitOf(u) : null,
    ai: aiLevel(u), aiReady: ai.configured(),
  });
  // ---------- Varsler ----------
  // Lagres per mottaker. Appen henter dem jevnlig, viser et banner for nye og en liste bak bjelleikonet.
  // target sier hvor appen skal gå når varselet trykkes: { tab, sub?, athleteId?, date? }.
  // Maten under 40 % av planen etter kl. 15: én påminnelse til barnet og én beskjed til foreldrene per dag.
  // Bare for den som logger mat jevnlig (minst 3 av de siste 7 dagene), ellers sier tallet ingenting.
  function parentFoodCheck(u) {
    const day = PC.dayKey(new Date());
    if (u.eatNotified === day) return;
    const par = (db.parents || []).filter((l) => l.childId === u.id && l.status === 'approved');
    if (!par.length) return;
    let v; try { v = parentViewOf(db, u.id); } catch (e) { return; }
    if (!v.food || !v.food.low40) return;
    u.eatNotified = day;
    notify(u.id, 'eat', 'Husk å spise', `Du har spist rundt ${v.food.pct} % av det som er planlagt i dag. Et måltid eller et godt mellommåltid gir energi til treningen.`, { tab: 'kost' });
    for (const l of par) notify(l.parentId, 'eat-low', `${u.name} har spist lite i dag`, `Rundt ${v.food.pct} % av planlagt mat. ${u.name} har fått en påminnelse. Du kan også minne om et måltid.`, { tab: 'mer', sub: 'barn', parentLink: l.id });
  }

  function notify(userId, type, title, body, target) {
    if (!userId || !db.users.some((x) => x.id === userId)) return;
    db.notifications.push({
      id: crypto.randomBytes(9).toString('base64url'), userId, type,
      title: str(title, 120), body: str(body || '', 300), target: target || null,
      createdAt: Date.now(), read: false,
    });
    // Behold de siste 100 per bruker og ingenting eldre enn 60 dager.
    const cutoff = Date.now() - 60 * DAY_MS;
    const mine = db.notifications.filter((x) => x.userId === userId);
    const drop = new Set(mine.slice(0, Math.max(0, mine.length - 100)).map((x) => x.id));
    db.notifications = db.notifications.filter((x) => !drop.has(x.id) && x.createdAt > cutoff);
  }
  // Trenere med tilgang til utøveren akkurat nå (godkjent og innenfor grensen).
  const followersOf = (athleteId) => db.links
    .filter((l) => l.athleteId === athleteId && l.status === 'approved')
    .map((l) => db.users.find((x) => x.id === l.followerId))
    .filter((f) => f && withinLimit(f, db.links.find((l) => l.athleteId === athleteId && l.followerId === f.id)));
  const shortDate = (d) => { const [, mo, da] = String(d).split('-'); return da && mo ? `${Number(da)}.${Number(mo)}` : ''; };

  // Koblingene en følger/coach har, eldste først. Bare de innenfor grensen gir tilgang.
  const linksOf = (u) => db.links.filter((l) => l.followerId === u.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const withinLimit = (u, link) => linksOf(u).findIndex((l) => l.id === link.id) < limitOf(u);
  // Chat er åpen når treneren har Coaching og utøveren er innenfor grensen. Utøveren kan alltid svare.
  const chatOpen = (u, link) => {
    const coach = db.users.find((x) => x.id === link.followerId);
    return !!coach && withinLimit(coach, link);
  };

  function limited(map, key, max) {
    const now = Date.now();
    const tries = (map.get(key) || []).filter((t) => t > now - LOGIN_WINDOW_MS);
    map.set(key, tries);
    if (tries.length >= max) throw new HttpError(429, 'For mange forsøk. Vent 15 minutter.');
    return tries;
  }

  function save() {
    persist(db, file);
    if (options.onPersist) options.onPersist(file);
  }

  // Koble til Whoop og Strava. Nøklene (client id/secret) settes som miljøvariabler.
  const connect = options.connect || createConnect({ fetch: options.connectFetch, env: options.env, onChange: () => save() });
  // AI-trener (Claude). ANTHROPIC_API_KEY som miljøvariabel. Grense per bruker og døgn, så kostnaden holdes nede.
  const ai = options.ai || createAi({ client: options.aiClient, env: options.env });
  const aiUse = new Map();
  const AI_LIMITS = { insight: 12, ask: 60, photo: 40 };
  function aiQuota(u, kind) {
    const day = new Date().toISOString().slice(0, 10);
    const key = `${u.id}:${kind}`;
    const cur = aiUse.get(key);
    const n = cur && cur.day === day ? cur.n : 0;
    // Toppidrettsutøver, Trener og moderatorer får dobbelt så mange per dag.
    const max = AI_LIMITS[kind] * (isAdmin(u) || hasCoaching(u) || hasTopp(u) ? 2 : 1);
    if (n >= max) throw new HttpError(429, 'Du har brukt AI-treneren mye i dag. Prøv igjen i morgen.');
    aiUse.set(key, { day, n: n + 1 });
  }
  // Matbilde: AI anslår også kcal per 100 g for hver ingrediens. Treffet i matvaretabellen kontrolleres mot det,
  // så f.eks. «ris» ikke blir rå ris (ca. 350 kcal/100 g) når AI så kokt ris (ca. 130). Et alternativ som passer
  // bedre, tas i bruk. Passer ingen, merkes linjen som usikker, så brukeren sjekker den.
  function checkPhotoKcal(lines, items) {
    const off = (a, b) => Math.abs(a - b) / Math.max(b, 40);
    lines.forEach((l, i) => {
      const ai = items[i] && items[i].kcal100;
      if (!ai || !l.item || !l.item.n || l.item.n.kcal == null) return;
      if (off(l.item.n.kcal, ai) <= 0.35) return;
      const alts = (l.alts || []).filter((x) => x && x.n && x.n.kcal != null);
      const best = alts.sort((x, y) => off(x.n.kcal, ai) - off(y.n.kcal, ai))[0];
      if (best && off(best.n.kcal, ai) <= 0.35) {
        l.alts = [l.item, ...(l.alts || []).filter((x) => x !== best)];
        l.item = best;
      } else {
        l.unsure = true;
        l.aiKcal100 = ai;
      }
    });
  }
  const entryKcal = (e) => (e && e.n && Number(e.n.kcal) > 0 ? Number(e.n.kcal) * (Number(e.grams) || 0) / 100 : 0);
  // Moderatorens rettinger av feilaktige matoppføringer: slettet eller ny energi (vekten skaleres).
  function applyFoodFixes(userId, st) {
    const fx = db.foodFixes && db.foodFixes[userId];
    if (!fx || !st) return;
    if (!Array.isArray(st.foods)) st.foods = [];
    if (fx.del.length) st.foods = st.foods.filter((e) => !fx.del.includes(e.id));
    for (const e of st.foods) {
      const k = fx.kcal[e.id];
      if (k && e.n && e.n.kcal > 0) { e.grams = Math.round(k / e.n.kcal * 1000) / 10; e.fixed = true; }
    }
    // Retter: slettet, eller alle ingrediensmengder skalert så én porsjon får riktig energi.
    // En rett brukeren har endret etter rettingen, røres ikke.
    if (Array.isArray(st.dishes)) {
      const del = fx.dishDel || [];
      if (del.length) {
        st.dishes = st.dishes.filter((d) => !del.includes(d.id));
        if (Array.isArray(st.foodRecent)) st.foodRecent = st.foodRecent.filter((r) => !del.some((id) => r && r.id === 'dish:' + id));
      }
      for (const d of st.dishes) {
        const f0 = fx.dishKcal && fx.dishKcal[d.id];
        if (!f0 || (d.updatedAt || 0) > f0.at) continue;
        const cur = dishPortionKcal(d);
        if (!(cur > 0) || Math.abs(cur - f0.kcal) <= 1) continue;
        const f = f0.kcal / cur;
        d.totalG = Math.round(d.totalG * f * 10) / 10;
        for (const g of d.ingredients || []) if (g && g.grams) g.grams = Math.round(g.grams * f * 10) / 10;
        d.fixed = true;
        const r = (st.foodRecent || []).find((x) => x && x.id === 'dish:' + d.id);
        if (r) {
          const sv = d.servings || 1;
          r.portions = [{ name: sv > 1 ? `porsjon (1/${sv})` : 'porsjon', g: Math.round(d.totalG / sv) }, ...(sv > 1 ? [{ name: 'hele retten', g: d.totalG }] : [])];
          r.lastGrams = Math.round(d.totalG / sv);
        }
      }
    }
  }
  const dishPortionKcal = (d) => (d && d.n && Number(d.n.kcal) > 0 ? Number(d.n.kcal) * (Number(d.totalG) || 0) / 100 / (Number(d.servings) || 1) : 0);
  const aiRun = async (fn) => { try { return await fn(); } catch (e) { if (e instanceof AiError) throw new HttpError(e.status, e.message); throw e; } };
  const publicBase = (req) => {
    const fixed = String(options.publicUrl || process.env.PC_PUBLIC_URL || '').replace(/\/$/, '');
    if (fixed) return fixed;
    const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
    return `${proto}://${req.headers.host}`;
  };
  const connectPage = (title, text, ok) => `<!doctype html><html lang="no"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><style>body{font:17px/1.45 -apple-system,system-ui,sans-serif;margin:0;display:grid;place-items:center;min-height:100vh;background:#f2f2f7;color:#111}
main{max-width:340px;padding:28px;text-align:center}h1{font-size:22px}a{display:inline-block;margin-top:14px;background:#ff6a13;color:#fff;padding:12px 22px;border-radius:14px;text-decoration:none;font-weight:600}</style></head>
<body><main><h1>${title}</h1><p>${text}</p><a href="/#koble">${ok ? 'Tilbake til appen' : 'Til appen'}</a></main></body></html>`;

  function authUser(req) {
    const m = /^Bearer (.+)$/.exec(req.headers.authorization || '');
    if (!m) return null;
    const session = db.sessions.find((s) => s.hash === sha(m[1]) && s.expires > Date.now());
    if (!session) return null;
    return db.users.find((u) => u.id === session.userId) || null;
  }

  function requireUser(req) {
    const u = authUser(req);
    if (!u) throw new HttpError(401, 'Ikke innlogget');
    return u;
  }

  function issueSession(userId) {
    const token = crypto.randomBytes(32).toString('base64url');
    db.sessions.push({ hash: sha(token), userId, expires: Date.now() + TOKEN_TTL_MS });
    return token;
  }

  // Sletter en bruker og alle data om brukeren.
  function removeUser(id) {
    const u = { id };
    db.users = db.users.filter((x) => x.id !== u.id);
    db.sessions = db.sessions.filter((s) => s.userId !== u.id);
    db.invites = db.invites.filter((i) => i.athleteId !== u.id);
    db.links = db.links.filter((l) => l.athleteId !== u.id && l.followerId !== u.id);
    db.parents = (db.parents || []).filter((l) => l.childId !== u.id && l.parentId !== u.id);
    db.messages = db.messages.filter((x) => db.links.some((l) => l.id === x.linkId));
    for (const k of Object.keys(db.chatRead)) if (k.startsWith(u.id + ':')) delete db.chatRead[k];
    db.notifications = db.notifications.filter((x) => x.userId !== u.id);
    connect.forget(db, u.id);
    delete db.data[u.id];
    if (db.foodFixes) delete db.foodFixes[u.id];
    delete db.plans[u.id];
    delete db.templates[u.id];
    delete db.coachSet[u.id];
    delete db.assessments[u.id];
    delete db.social[u.id];
    if (db.activity) delete db.activity[u.id];
    db.follows = db.follows.filter((f) => f.from !== u.id && f.to !== u.id);
    for (const k of Object.keys(db.kudos)) {
      if (k.startsWith(u.id + ':')) { delete db.kudos[k]; continue; }
      const list = db.kudos[k].filter((x) => x !== u.id);
      if (list.length) db.kudos[k] = list; else delete db.kudos[k];
    }
    for (const list of Object.values(db.assessments)) for (const x of list) if (x.by === u.id) { x.by = null; x.byName = 'Slettet bruker'; }
    // Punkter en trener har lagt i andres planer beholdes, men uten navnet.
    for (const list of Object.values(db.plans)) {
      for (const x of list) if (x.createdBy === u.id) { x.createdBy = null; x.createdByName = 'Slettet bruker'; }
    }
  }

  async function route(req, res, url) {
    const p = url.pathname;
    const m = req.method;

    if (m === 'GET' && p === '/api/health') {
      // Uten varig disk forsvinner alle kontoer ved hver omstart. admins er antallet, ikke navnene.
      return send(res, 200, { ok: true, signupCodeRequired: !!signupCode, storage: options.onPersist ? 'varig' : storageKind(file), admins: admins.size });
    }

    // Matvaresøk er åpent for alle (også gratis og lokal modus), men begrenset per IP.
    if ((m === 'GET' && (p === '/api/food/search' || p.startsWith('/api/food/barcode/'))) || (m === 'POST' && p === '/api/food/recipe')) {
      const ip = clientIp(req);
      const now = Date.now();
      const tries = (foodTries.get(ip) || []).filter((t) => t > now - FOOD_WINDOW_MS);
      if (tries.length >= FOOD_MAX_PER_MIN) return send(res, 429, { error: 'For mange søk. Vent litt.' });
      tries.push(now);
      foodTries.set(ip, tries);
      if (foodTries.size > 5000) foodTries.clear();
      if (p === '/api/food/search') {
        const r = await food.search(String(url.searchParams.get('q') || ''));
        return send(res, 200, r);
      }
      if (p === '/api/food/recipe') {
        // Ingrediensliste (innlimt tekst eller tekst fra bilde) → linjer med matvare og gram.
        const b = await readBody(req);
        const text = String((b && b.text) || '');
        if (text.trim().length < 3) throw new HttpError(400, 'Lim inn ingrediensene først');
        if (text.length > 8000) throw new HttpError(400, 'Teksten er for lang. Ta bare med ingrediensene.');
        return send(res, 200, await food.recipe(text, { ocr: b.ocr === true }));
      }
      const code = decodeURIComponent(p.slice('/api/food/barcode/'.length));
      if (!/^\d{6,14}$/.test(code)) throw new HttpError(400, 'Ugyldig strekkode');
      let item;
      try {
        item = await food.barcode(code);
      } catch (e) {
        return send(res, 502, { error: 'Fikk ikke kontakt med matvaredatabasen. Prøv igjen, eller søk på navn.' });
      }
      if (!item) return send(res, 404, { error: 'Fant ikke varen, eller den mangler næringsinnhold. Søk på navnet i stedet.', code });
      return send(res, 200, { item });
    }

    // ---------- Koble til andre apper ----------
    const cb = /^\/api\/connect\/(whoop|strava)\/callback$/.exec(p);
    if (m === 'GET' && cb) {
      const html = (code, body) => { res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(body); };
      try {
        await connect.finish(db, cb[1], Object.fromEntries(url.searchParams));
        save();
        return html(200, connectPage('Tilkoblet', `${cb[1] === 'whoop' ? 'Whoop' : 'Strava'} er koblet til. Dataene vises under Koble til i appen.`, true));
      } catch (e) {
        return html(400, connectPage('Ikke tilkoblet', String(e.message || 'Noe gikk galt.').replace(/[<>&]/g, ''), false));
      }
    }
    if (p === '/api/connect' && m === 'GET') {
      const u = requireUser(req);
      return send(res, 200, { providers: connect.status(db, u) });
    }
    if (p === '/api/connect/data' && m === 'GET') {
      const u = requireUser(req);
      return send(res, 200, await connect.data(db, u, url.searchParams.get('force') === '1'));
    }
    const cs = /^\/api\/connect\/(whoop|strava)(\/start)?$/.exec(p);
    if (cs && m === 'POST' && cs[2]) {
      const u = requireUser(req);
      const link = connect.start(db, u, cs[1], `${publicBase(req)}/api/connect/${cs[1]}/callback`);
      if (!link) throw new HttpError(503, `${cs[1] === 'whoop' ? 'Whoop' : 'Strava'} er ikke satt opp på serveren ennå.`);
      return send(res, 200, { url: link });
    }
    if (cs && m === 'DELETE' && !cs[2]) {
      const u = requireUser(req);
      await connect.disconnect(db, u, cs[1]);
      save();
      return send(res, 200, { ok: true });
    }

    // ---------- AI-trener ----------
    if (p === '/api/ai' && m === 'GET') {
      const u = requireUser(req);
      return send(res, 200, { level: aiLevel(u), ready: ai.configured() });
    }
    if (p === '/api/ai/insight' && m === 'POST') {
      const u = requireUser(req);
      if (aiLevel(u) === 'none') return send(res, 402, { error: 'AI-vurderingen er med i Utøver og høyere.', code: 'upgrade_required' });
      const b = await readBody(req);
      if (!b.summary || typeof b.summary !== 'object') throw new HttpError(400, 'Mangler sammendrag');
      aiQuota(u, 'insight');
      return send(res, 200, await aiRun(() => ai.insight(b.summary, String(b.lang || 'no'))));
    }
    if (p === '/api/ai/ask' && m === 'POST') {
      const u = requireUser(req);
      if (aiLevel(u) !== 'full') return send(res, 402, { error: 'AI-søk og spørsmål er med i Toppidrettsutøver. Utøver har AI-vurdering av restitusjon, kosthold og aktivitet.', code: 'upgrade_required' });
      const b = await readBody(req);
      aiQuota(u, 'ask');
      const scope = ['exercise', 'food', 'all'].includes(b.scope) ? b.scope : 'all';
      return send(res, 200, await aiRun(() => ai.ask({ q: b.q, scope, summary: b.summary && typeof b.summary === 'object' ? b.summary : null, catalog: b.catalog, lang: String(b.lang || 'no') })));
    }

    // Bilde av et treningsprogram (skjermbilde eller foto) → tekstlinjer klienten leser som et program. Utøver og høyere.
    if (p === '/api/ai/program-photo' && m === 'POST') {
      const u = requireUser(req);
      if (aiLevel(u) === 'none') return send(res, 402, { error: 'Å lese program fra bilde med AI er med i Utøver og høyere.', code: 'upgrade_required' });
      const b = await readBody(req);
      if (typeof b.image !== 'string' || !/^data:(image\/|application\/pdf)/.test(b.image)) throw new HttpError(400, 'Mangler bilde');
      aiQuota(u, 'photo');
      return send(res, 200, await aiRun(() => ai.programPhoto({ image: b.image, lang: String(b.lang || 'no') })));
    }

    // Bilde av maten eller av en ingrediensliste → ingredienser med matvare og gram. Pro og Coaching.
    if (p === '/api/ai/food-photo' && m === 'POST') {
      const u = requireUser(req);
      if (aiLevel(u) === 'none') return send(res, 402, { error: 'Matbilde med AI er med i Utøver og høyere.', code: 'upgrade_required' });
      const b = await readBody(req);
      if (typeof b.image !== 'string' || !b.image.startsWith('data:image/')) throw new HttpError(400, 'Mangler bilde');
      aiQuota(u, 'photo');
      const mode = ['plate', 'list', 'dish'].includes(b.mode) ? b.mode : null;
      const r = await aiRun(() => ai.photo({ image: b.image, mode, lang: String(b.lang || 'no') }));
      // Ferdig mat (tallerken eller hel rett) har anslåtte gram. Viser bildet mat selv om brukeren valgte
      // ingrediensliste, behandles det som mat, og klienten får vite det (kind).
      const estimated = r.kind === 'plate';
      const lines = r.items.length ? await food.recipeItems(r.items, { estimated }) : [];
      if (estimated) checkPhotoKcal(lines, r.items);
      const kcal = lines.reduce((a, l) => a + (l.item && l.item.n ? (l.item.n.kcal || 0) * (l.grams || 0) / 100 : 0), 0);
      return send(res, 200, { kind: r.kind, title: r.title, servings: r.servings, lines, kcal: Math.round(kcal), aiKcal: r.totalKcal, margin: r.margin });
    }

    if (m === 'POST' && p === '/api/register') {
      const b = await readBody(req);
      if (signupCode) {
        const tries = limited(signupTries, clientIp(req), LOGIN_MAX_TRIES);
        if (!safeEqual(String(b.signupCode || '').trim(), signupCode)) {
          tries.push(Date.now());
          throw new HttpError(403, 'Feil registreringskode. Spør den som satte opp appen.');
        }
      }
      const username = String(b.username || '').toLowerCase().trim();
      const name = String(b.name || '').trim();
      const role = b.role === 'coach' ? 'coach' : 'utover';
      // S7: «Forelder» er en utøverkonto som starter med bare barna (parentMode). Kan slå på egen trening senere.
      const parentMode = b.role === 'forelder';
      if (b.consent !== true) throw new HttpError(400, 'Du må bekrefte alder og vilkår');
      if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new HttpError(400, 'Brukernavn: 3–20 tegn, bare a–z, 0–9 og _');
      if (!name || name.length > 40) throw new HttpError(400, 'Skriv navnet ditt (maks 40 tegn)');
      if (typeof b.password !== 'string' || b.password.length < 8) throw new HttpError(400, 'Passordet må ha minst 8 tegn');
      if (db.users.some((u) => u.username === username)) throw new HttpError(409, 'Brukernavnet er tatt');
      const { salt, hash } = hashPassword(b.password);
      const user = { id: crypto.randomUUID(), username, name, role, salt, hash, createdAt: new Date().toISOString(), consentAt: new Date().toISOString(), introPending: !parentMode };
      if (parentMode) user.parentMode = true;
      db.users.push(user);
      db.purged = db.purged.filter((h) => h !== sha(username));
      const token = issueSession(user.id);
      save();
      return send(res, 201, { token, user: publicUser(user) });
    }

    if (m === 'POST' && p === '/api/login') {
      const b = await readBody(req);
      const username = String(b.username || '').toLowerCase().trim();
      const tries = limited(loginTries, username, LOGIN_MAX_TRIES);
      const user = db.users.find((u) => u.username === username);
      if (!user && db.purged.includes(sha(username))) {
        throw new HttpError(410, 'Kontoen din er slettet fordi appen er nullstilt. Lag en ny bruker for å fortsette.');
      }
      if (!user || !checkPassword(String(b.password || ''), user)) {
        tries.push(Date.now());
        throw new HttpError(401, 'Feil brukernavn eller passord');
      }
      loginTries.delete(username);
      const token = issueSession(user.id);
      save();
      return send(res, 200, { token, user: publicUser(user) });
    }

    if (m === 'POST' && p === '/api/logout') {
      const h = /^Bearer (.+)$/.exec(req.headers.authorization || '');
      if (h) db.sessions = db.sessions.filter((s) => s.hash !== sha(h[1]));
      save();
      return send(res, 200, { ok: true });
    }

    if (m === 'GET' && p === '/api/me') {
      return send(res, 200, { user: publicUser(requireUser(req)) });
    }

    // Forelderkonto (S7): slå egen trening på (parentMode av) eller tilbake til bare barna.
    if (m === 'POST' && p === '/api/me/parent-mode') {
      const u = requireUser(req);
      const b = await readBody(req);
      if (u.role !== 'utover') throw new HttpError(400, 'Bare for utøverkontoer');
      if (b.on === true) u.parentMode = true; else { delete u.parentMode; u.introPending = true; }
      save();
      return send(res, 200, { user: publicUser(u) });
    }

    // Introduksjonen vises første gang en ny konto logger inn. Appen sier fra når den er sett eller hoppet over.
    if (m === 'POST' && p === '/api/me/intro') {
      const u = requireUser(req);
      if (u.introPending) { delete u.introPending; save(); }
      return send(res, 200, { user: publicUser(u) });
    }

    if (m === 'GET' && p === '/api/notifications') {
      const u = requireUser(req);
      const mine = db.notifications.filter((x) => x.userId === u.id);
      const items = mine.slice(-50).reverse().map(({ userId, ...x }) => x);
      return send(res, 200, { items, unread: mine.filter((x) => !x.read).length });
    }

    if (m === 'POST' && p === '/api/notifications/read') {
      const u = requireUser(req);
      const b = await readBody(req);
      const ids = Array.isArray(b.ids) ? new Set(b.ids.map(String)) : null;
      let changed = 0;
      for (const x of db.notifications) {
        if (x.userId === u.id && !x.read && (!ids || ids.has(x.id))) { x.read = true; changed++; }
      }
      if (changed) save();
      return send(res, 200, { ok: true, unread: db.notifications.filter((x) => x.userId === u.id && !x.read).length });
    }

    if (m === 'POST' && p === '/api/password') {
      const u = requireUser(req);
      const b = await readBody(req);
      const tries = limited(loginTries, u.username, LOGIN_MAX_TRIES);
      if (!checkPassword(String(b.oldPassword || ''), u)) {
        tries.push(Date.now());
        throw new HttpError(401, 'Nåværende passord er feil');
      }
      if (typeof b.newPassword !== 'string' || b.newPassword.length < 8) throw new HttpError(400, 'Nytt passord må ha minst 8 tegn');
      Object.assign(u, hashPassword(b.newPassword));
      delete u.mustChangePassword;
      // Logg ut alle andre enheter, behold denne.
      const current = sha(/^Bearer (.+)$/.exec(req.headers.authorization)[1]);
      db.sessions = db.sessions.filter((s) => s.userId !== u.id || s.hash === current);
      save();
      return send(res, 200, { ok: true, user: publicUser(u) });
    }

    if (m === 'DELETE' && p === '/api/account') {
      // Sletter kontoen og alle data om brukeren (krav i App Store, Google Play og GDPR).
      const u = requireUser(req);
      const b = await readBody(req);
      const tries = limited(loginTries, u.username, LOGIN_MAX_TRIES);
      if (!checkPassword(String(b.password || ''), u)) {
        tries.push(Date.now());
        throw new HttpError(401, 'Feil passord');
      }
      removeUser(u.id);
      loginTries.delete(u.username);
      save();
      return send(res, 200, { ok: true });
    }

    if (m === 'POST' && p === '/api/billing/revenuecat') {
      // RevenueCat-webhook. app_user_id er brukerens id (appen logger inn i RevenueCat med den).
      if (!webhookAuth || !safeEqual(req.headers.authorization || '', webhookAuth)) throw new HttpError(401, 'Ugyldig webhook');
      const b = await readBody(req);
      const ev = b.event || {};
      const ids = [ev.app_user_id, ev.original_app_user_id].concat(ev.aliases || []).filter(Boolean);
      const target = db.users.find((x) => ids.includes(x.id));
      if (!target) return send(res, 200, { ok: true, ignored: 'ukjent bruker' });
      const exp = Number(ev.expiration_at_ms) || 0;
      // Trener (coaching) gir coachingUntil, Toppidrettsutøver (topp) toppUntil, alt annet (Utøver) proUntil.
      const product = String(ev.new_product_id || ev.product_id || '');
      const ents = Array.isArray(ev.entitlement_ids) ? ev.entitlement_ids : ev.entitlement_id ? [ev.entitlement_id] : [];
      const field = ents.includes('coaching') || /coach/i.test(product) ? 'coachingUntil'
        : ents.includes('topp') || /topp|elite/i.test(product) ? 'toppUntil' : 'proUntil';
      if (['INITIAL_PURCHASE', 'RENEWAL', 'PRODUCT_CHANGE', 'UNCANCELLATION', 'NON_RENEWING_PURCHASE', 'SUBSCRIPTION_EXTENDED', 'TEMPORARY_ENTITLEMENT_GRANT'].includes(ev.type)) {
        if (exp > (target[field] || 0)) target[field] = exp;
      } else if (ev.type === 'EXPIRATION') {
        target[field] = Math.min(target[field] || 0, exp || Date.now());
      } // CANCELLATION og BILLING_ISSUE: abonnementet gjelder til utløpsdato, som kommer som EXPIRATION.
      target.billingEvent = { type: ev.type, at: Date.now() };
      const planName = PLAN_NAME[field.replace('Until', '')];
      if (ev.type === 'INITIAL_PURCHASE' || ev.type === 'PRODUCT_CHANGE') {
        notify(target.id, 'billing', `${planName} er aktiv`, 'Takk! Alle funksjonene er låst opp.', { tab: 'mer', sub: 'pro' });
      } else if (ev.type === 'EXPIRATION') {
        notify(target.id, 'billing', `${planName} er utløpt`, 'Alt du har logget er tatt vare på, og du kan fortsette å logge. Forny for å se dagsform og progresjon igjen.', { tab: 'mer', sub: 'pro' });
      }
      save();
      return send(res, 200, { ok: true });
    }

    if (m === 'GET' && p === '/api/insights/population') {
      // Fellesmønstre: bare gjennomsnitt per gruppe, og en gruppe vises bare når minst 20 brukere har bidratt.
      requireUser(req);
      const now = Date.now();
      if (!popCache || now - popCache.at > 3600e3) {
        const contribs = [];
        for (const id of Object.keys(db.data || {})) { try { contribs.push(PC.patternContrib(db.data[id] || {})); } catch { /* hopper over ødelagte data */ } }
        popCache = { at: now, pop: PC.patternPopulation(contribs, 20) };
      }
      return send(res, 200, popCache.pop);
    }

    // Matoppføringer som ser feil ut (svært høy energi i én oppføring), på tvers av brukere.
    if (m === 'GET' && p === '/api/admin/food-check') {
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare moderator');
      const min = Math.max(500, Math.min(20000, Number(url.searchParams.get('min')) || 2000));
      const rows = [];
      for (const x of db.users) {
        for (const e of ((db.data[x.id] || {}).foods || [])) {
          const kcal = entryKcal(e);
          if (kcal >= min) rows.push({ type: 'entry', userId: x.id, user: x.name, username: x.username, id: e.id, date: e.date, meal: e.meal, name: String(e.name || ''), grams: e.grams, kcal: Math.round(kcal), source: e.source || '' });
        }
        // Mine retter: energi i én porsjon
        for (const d of ((db.data[x.id] || {}).dishes || [])) {
          const kcal = dishPortionKcal(d);
          if (kcal >= min) rows.push({ type: 'dish', userId: x.id, user: x.name, username: x.username, id: d.id, name: String(d.name || ''), servings: d.servings || 1, grams: Math.round((Number(d.totalG) || 0) / (d.servings || 1)), kcal: Math.round(kcal), totalKcal: Math.round(kcal * (d.servings || 1)) });
        }
      }
      rows.sort((a, b) => b.kcal - a.kcal);
      return send(res, 200, { min, rows: rows.slice(0, 200) });
    }
    if (m === 'POST' && p === '/api/admin/food-check') {
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare moderator');
      const b = await readBody(req);
      const st = db.data[b.userId];
      const fx = db.foodFixes[b.userId] || (db.foodFixes[b.userId] = { del: [], kcal: {} });
      if (b.type === 'dish') {
        const d = st && (st.dishes || []).find((x) => x.id === b.id);
        if (!d) throw new HttpError(404, 'Fant ikke retten');
        fx.dishDel = fx.dishDel || []; fx.dishKcal = fx.dishKcal || {};
        if (b.action === 'delete') { if (!fx.dishDel.includes(d.id)) fx.dishDel.push(d.id); delete fx.dishKcal[d.id]; }
        else if (b.action === 'kcal') {
          const k = Number(b.kcal);
          if (!(k > 0 && k <= 5000)) throw new HttpError(400, 'Skriv kcal per porsjon mellom 1 og 5000');
          if (!(dishPortionKcal(d) > 0)) throw new HttpError(400, 'Retten mangler energiverdi');
          fx.dishKcal[d.id] = { kcal: Math.round(k), at: Date.now() };
        } else throw new HttpError(400, 'Ukjent handling');
        applyFoodFixes(b.userId, st);
        st._updatedAt = Date.now();
        save();
        return send(res, 200, { ok: true });
      }
      const e = st && (st.foods || []).find((x) => x.id === b.id);
      if (!e) throw new HttpError(404, 'Fant ikke oppføringen');
      if (b.action === 'delete') { if (!fx.del.includes(e.id)) fx.del.push(e.id); delete fx.kcal[e.id]; }
      else if (b.action === 'kcal') {
        const k = Number(b.kcal);
        if (!(k > 0 && k <= 5000)) throw new HttpError(400, 'Skriv kcal mellom 1 og 5000');
        if (!(e.n && e.n.kcal > 0)) throw new HttpError(400, 'Oppføringen mangler energiverdi');
        fx.kcal[e.id] = Math.round(k);
      } else throw new HttpError(400, 'Ukjent handling');
      applyFoodFixes(b.userId, st);
      // Nyere tidsstempel, så telefonen henter den rettede versjonen ved neste synk.
      st._updatedAt = Date.now();
      save();
      return send(res, 200, { ok: true });
    }

    if (m === 'GET' && p === '/api/admin/users') {
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare moderator');
      const users = db.users.map((x) => ({ id: x.id, username: x.username, name: x.name, role: x.role, moderator: isAdmin(x), fixedModerator: isEnvAdmin(x), createdAt: x.createdAt, tier: tierOf(x), proUntil: x.proUntil || null, toppUntil: x.toppUntil || null, coachingUntil: x.coachingUntil || null, proVia: !(x.proUntil > Date.now()) && !hasCoaching(x) && sponsorOf(x) ? sponsorOf(x).name : null }));
      return send(res, 200, { users });
    }

    if (m === 'POST' && p === '/api/admin/purge') {
      // Nullstiller appen: sletter alle brukere unntatt moderatoren som ber om det og de faste moderatorene (PC_ADMINS).
      // Brukernavnene huskes bare som hash, så de får beskjed om å lage ny bruker når de prøver å logge inn.
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare moderator');
      const b = await readBody(req);
      if (b.confirm !== 'SLETT') throw new HttpError(400, 'Skriv SLETT for å bekrefte');
      const gone = db.users.filter((x) => x.id !== u.id && !isEnvAdmin(x));
      for (const x of gone) {
        removeUser(x.id);
        loginTries.delete(x.username);
        const h = sha(x.username);
        if (!db.purged.includes(h)) db.purged.push(h);
      }
      save();
      return send(res, 200, { deleted: gone.length, kept: db.users.length });
    }

    const proMatch = /^\/api\/admin\/users\/([\w-]+)\/pro$/.exec(p);
    if (m === 'POST' && proMatch) {
      // Gi Utøver, Toppidrettsutøver eller Trener manuelt (testing, gaver, samarbeid, Apples gjennomgang). days = 0 fjerner.
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare moderator');
      const target = db.users.find((x) => x.id === proMatch[1]);
      if (!target) throw new HttpError(404, 'Fant ikke brukeren');
      const b = await readBody(req);
      const plan = b.plan === 'coaching' || (b.plan == null && target.role === 'coach') ? 'coaching' : b.plan === 'topp' ? 'topp' : 'pro';
      const days = Math.max(0, Math.min(3650, Number(b.days) || 0));
      const field = plan + 'Until';
      target[field] = days ? Date.now() + days * DAY_MS : 0;
      if (days && target.id !== u.id) {
        notify(target.id, 'billing', `Du har fått ${PLAN_NAME[plan]}`, `Gjelder til ${new Date(target[field]).toLocaleDateString('no-NO')}.`, { tab: 'mer', sub: 'pro' });
      }
      save();
      return send(res, 200, { plan, until: target[field], tier: tierOf(target) });
    }

    const roleMatch = /^\/api\/admin\/users\/([\w-]+)\/role$/.exec(p);
    if (m === 'POST' && roleMatch) {
      // Endre rolle (utøver/coach) og moderatorstatus.
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare moderator');
      const target = db.users.find((x) => x.id === roleMatch[1]);
      if (!target) throw new HttpError(404, 'Fant ikke brukeren');
      const b = await readBody(req);
      if (b.role != null) {
        if (b.role !== 'utover' && b.role !== 'coach') throw new HttpError(400, 'Ugyldig rolle');
        target.role = b.role;
      }
      if (b.moderator != null) {
        if (!b.moderator && isEnvAdmin(target)) throw new HttpError(400, 'Denne moderatoren er satt i serveroppsettet (PC_ADMINS) og kan ikke fjernes her');
        if (!b.moderator && target.id === u.id) throw new HttpError(400, 'Du kan ikke fjerne deg selv som moderator');
        const was = isAdmin(target);
        target.moderator = !!b.moderator;
        if (!was && isAdmin(target)) notify(target.id, 'billing', 'Du er nå moderator', 'Du har alle funksjoner og kan gi tilgang til andre under Mer.', { tab: 'mer', sub: 'admin' });
      }
      save();
      return send(res, 200, { user: publicUser(target) });
    }

    const resetMatch = /^\/api\/admin\/users\/([\w-]+)\/reset$/.exec(p);
    if (m === 'POST' && resetMatch) {
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare moderator');
      const target = db.users.find((x) => x.id === resetMatch[1]);
      if (!target) throw new HttpError(404, 'Fant ikke brukeren');
      if (target.id === u.id) throw new HttpError(400, 'Bytt ditt eget passord under Konto');
      const password = tempPassword();
      Object.assign(target, hashPassword(password), { mustChangePassword: true });
      db.sessions = db.sessions.filter((s) => s.userId !== target.id);
      loginTries.delete(target.username);
      save();
      return send(res, 200, { username: target.username, password });
    }

    if (p === '/api/data' && m === 'GET') {
      const u = requireUser(req);
      return send(res, 200, { state: db.data[u.id] || null });
    }

    if (p === '/api/data' && m === 'PUT') {
      const u = requireUser(req);
      const b = await readBody(req);
      if (!b || b.version !== 1 || !Array.isArray(b.sessions) || !Array.isArray(b.checkins)) {
        throw new HttpError(400, 'Ugyldig datastruktur');
      }
      // Rettinger fra moderator gjelder også når telefonen sender en eldre kopi.
      applyFoodFixes(u.id, b);
      const updatedAt = Date.now();
      // Aktivitet til trenerne: hva er nytt siden forrige synk?
      if (followersOf(u.id).length) ACT.record(db, u.id, ACT.diff(db.data[u.id], b), updatedAt);
      db.data[u.id] = Object.assign(b, { _updatedAt: updatedAt });
      // Rødt lys: si fra til trenerne, én gang per dag.
      const day = PC.dayKey(new Date());
      // Notat til trener i dagens innsjekk: trenerne får beskjed når det er nytt eller endret.
      const ci = (b.checkins || []).find((c) => c && c.date === day);
      const note = ci && typeof ci.note === 'string' ? ci.note.trim().slice(0, 300) : '';
      if (note && u.noteNotified !== day + ':' + sha(note).slice(0, 12)) {
        u.noteNotified = day + ':' + sha(note).slice(0, 12);
        for (const f of followersOf(u.id)) notify(f.id, 'checkin', `${u.name} skrev i innsjekken`, note, { tab: 'hjem', athleteId: u.id });
      }
      parentFoodCheck(u);
      if (u.redNotified !== day && followersOf(u.id).length) {
        const sum = summaryOf(db, u.id);
        if (sum.traffic === 'rød') {
          u.redNotified = day;
          for (const f of followersOf(u.id)) {
            notify(f.id, 'red', `${u.name} har rødt lys i dag`, (sum.recs && sum.recs[0]) || 'Sjekk dagsformen før neste økt.', { tab: 'hjem', athleteId: u.id });
          }
        }
      }
      save();
      return send(res, 200, { updatedAt });
    }

    // ---------- Foreldre ----------
    // Egen kobling, atskilt fra trenerne: gir bare foreldrevisningen og påminnelser, ingen chat eller plan.
    if (m === 'POST' && p === '/api/parent-invites') {
      const u = requireUser(req);
      if (!canBeFollowed(u)) throw new HttpError(403, 'Bare utøvere kan lage foreldrekode');
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      const expires = Date.now() + INVITE_TTL_MS;
      db.invites.push({ code, athleteId: u.id, expires, used: false, kind: 'forelder' });
      save();
      return send(res, 201, { code, expires });
    }
    if (m === 'POST' && p === '/api/parents/accept') {
      const u = requireUser(req);
      const b = await readBody(req);
      const code = String(b.code || '').toUpperCase().trim();
      const invite = db.invites.find((i) => i.code === code && !i.used && i.expires > Date.now());
      if (!invite) throw new HttpError(404, 'Ugyldig eller utløpt kode');
      if (invite.kind !== 'forelder') throw new HttpError(400, 'Dette er en trenerkode. Be om en foreldrekode fra Mer → Foreldre hos barnet.');
      if (invite.athleteId === u.id) throw new HttpError(400, 'Du kan ikke følge deg selv');
      if (db.parents.some((l) => l.childId === invite.athleteId && l.parentId === u.id)) throw new HttpError(409, 'Du har allerede en forespørsel hit');
      if (db.parents.filter((l) => l.parentId === u.id).length >= 8) throw new HttpError(400, 'Du kan følge opptil 8 barn');
      invite.used = true;
      const link = { id: crypto.randomUUID(), childId: invite.athleteId, parentId: u.id, status: 'pending', createdAt: new Date().toISOString() };
      db.parents.push(link);
      notify(invite.athleteId, 'request', 'Ny forelder', `${u.name} vil se treningen din som forelder. Godkjenn eller avslå under Mer → Foreldre.`, { tab: 'mer', sub: 'foreldre' });
      save();
      return send(res, 201, { link });
    }
    if (m === 'GET' && p === '/api/parents') {
      const u = requireUser(req);
      const asChild = db.parents.filter((l) => l.childId === u.id).map((l) => ({ id: l.id, status: l.status, person: nameOf(db, l.parentId), createdAt: l.createdAt }));
      const asParent = db.parents.filter((l) => l.parentId === u.id).map((l) => {
        const out = { id: l.id, status: l.status, person: nameOf(db, l.childId), childId: l.childId, createdAt: l.createdAt };
        if (l.status === 'approved') {
          const v = parentViewOf(db, l.childId);
          out.traffic = v.traffic || null; out.low40 = !!(v.food && v.food.low40); out.foodStatus = v.food ? v.food.status : null; out.today = v.status || null; out.next = v.events && v.events[0] || null;
        }
        return out;
      });
      return send(res, 200, { asChild, asParent });
    }
    const parMatch = /^\/api\/parents\/([\w-]+)(?:\/(approve|view|remind))?$/.exec(p);
    if (parMatch) {
      const u = requireUser(req);
      const link = db.parents.find((l) => l.id === parMatch[1]);
      if (!link) throw new HttpError(404, 'Fant ikke koblingen');
      const isChild = link.childId === u.id, isParent = link.parentId === u.id;
      if (!isChild && !isParent) throw new HttpError(403, 'Ingen tilgang');
      const act = parMatch[2];
      if (m === 'POST' && act === 'approve') {
        if (!isChild) throw new HttpError(403, 'Bare utøveren kan godkjenne');
        link.status = 'approved';
        notify(link.parentId, 'approved', 'Forespørsel godkjent', `${u.name} har godkjent deg. Du ser nå belastning, restitusjon og kosthold.`, { tab: 'mer', sub: 'barn', parentLink: link.id });
        save();
        return send(res, 200, { link });
      }
      if (m === 'GET' && act === 'view') {
        if (!isParent || link.status !== 'approved') throw new HttpError(403, 'Venter på godkjenning');
        return send(res, 200, { view: Object.assign(parentViewOf(db, link.childId), { remindedAt: link.remindedAt || null }) });
      }
      if (m === 'POST' && act === 'remind') {
        if (!isParent || link.status !== 'approved') throw new HttpError(403, 'Venter på godkjenning');
        if (link.remindedAt && Date.now() - link.remindedAt < 2 * 3600 * 1000) throw new HttpError(429, 'Du sendte en påminnelse for under to timer siden');
        link.remindedAt = Date.now();
        notify(link.childId, 'eat', 'Husk å spise', `${u.name} minner deg på å spise et måltid eller et godt mellommåltid. Kroppen trenger energi til treningen.`, { tab: 'kost' });
        save();
        return send(res, 200, { ok: true, remindedAt: link.remindedAt });
      }
      if (m === 'DELETE' && !act) {
        db.parents = db.parents.filter((l) => l.id !== link.id);
        save();
        return send(res, 200, { ok: true });
      }
      throw new HttpError(405, 'Metode ikke støttet');
    }

    if (m === 'POST' && p === '/api/invites') {
      const u = requireUser(req);
      if (!canBeFollowed(u)) throw new HttpError(403, 'Bare utøvere kan lage invitasjonskoder');
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      const expires = Date.now() + INVITE_TTL_MS;
      db.invites.push({ code, athleteId: u.id, expires, used: false });
      save();
      return send(res, 201, { code, expires });
    }

    if (m === 'POST' && p === '/api/links/accept') {
      const u = requireUser(req);
      if (!canFollow(u)) throw new HttpError(403, 'Bare trenere kan bruke en invitasjonskode');
      const b = await readBody(req);
      const code = String(b.code || '').toUpperCase().trim();
      const invite = db.invites.find((i) => i.code === code && !i.used && i.expires > Date.now());
      if (!invite) throw new HttpError(404, 'Ugyldig eller utløpt kode');
      if (invite.kind === 'forelder') throw new HttpError(400, 'Dette er en foreldrekode. Foreldre legger den inn under Mer → Foreldre.');
      if (invite.athleteId === u.id) throw new HttpError(400, 'Du kan ikke følge deg selv');
      if (db.links.some((l) => l.athleteId === invite.athleteId && l.followerId === u.id)) {
        throw new HttpError(409, 'Du har allerede en forespørsel til denne utøveren');
      }
      if (linksOf(u).length >= limitOf(u)) {
        return send(res, 402, { error: 'Personlig oppfølging krever Trener (37,99 kr/mnd). Da kan du følge så mange utøvere du vil.', code: 'upgrade_required' });
      }
      invite.used = true;
      const link = { id: crypto.randomUUID(), athleteId: invite.athleteId, followerId: u.id, status: 'pending', createdAt: new Date().toISOString() };
      db.links.push(link);
      notify(invite.athleteId, 'request', 'Ny forespørsel', `${u.name} vil følge deg. Godkjenn eller avslå under Oppfølging → Trener og tilgang.`, { tab: 'innsjekk', sub: 'folgere' });
      save();
      return send(res, 201, { link });
    }

    if (m === 'GET' && p === '/api/links') {
      const u = requireUser(req);
      const asAthlete = db.links.filter((l) => l.athleteId === u.id)
        .map((l) => ({ id: l.id, status: l.status, person: nameOf(db, l.followerId), createdAt: l.createdAt }));
      const asFollower = linksOf(u)
        .map((l) => ({ id: l.id, status: l.status, person: nameOf(db, l.athleteId), athleteId: l.athleteId, createdAt: l.createdAt, locked: !withinLimit(u, l) }));
      return send(res, 200, { asAthlete, asFollower });
    }

    // Siste aktivitet fra utøverne treneren følger (det de har logget eller endret).
    if (m === 'GET' && p === '/api/coach/activity') {
      const u = requireUser(req);
      const out = {};
      for (const l of linksOf(u)) {
        if (l.status !== 'approved' || !withinLimit(u, l)) continue;
        out[l.athleteId] = ((db.activity || {})[l.athleteId] || []).slice(0, 40).map(({ key, ...x }) => x);
      }
      return send(res, 200, { activity: out });
    }

    const linkMatch = /^\/api\/links\/([\w-]+)(\/approve)?$/.exec(p);
    if (linkMatch) {
      const u = requireUser(req);
      const link = db.links.find((l) => l.id === linkMatch[1]);
      if (!link) throw new HttpError(404, 'Fant ikke forespørselen');
      const isAthlete = link.athleteId === u.id;
      const isFollower = link.followerId === u.id;
      if (!isAthlete && !isFollower) throw new HttpError(403, 'Ingen tilgang');
      if (m === 'POST' && linkMatch[2]) {
        if (!isAthlete) throw new HttpError(403, 'Bare utøveren kan godkjenne');
        link.status = 'approved';
        notify(link.followerId, 'approved', 'Forespørsel godkjent', `${u.name} har godkjent deg. Du ser nå dagsformen og ukeplanen.`, { tab: 'hjem' });
        save();
        return send(res, 200, { link });
      }
      if (m === 'DELETE') {
        db.links = db.links.filter((l) => l.id !== link.id);
        db.messages = db.messages.filter((x) => x.linkId !== link.id);
        save();
        return send(res, 200, { ok: true });
      }
      throw new HttpError(405, 'Metode ikke støttet');
    }

    // Ukesmaler. Hver bruker har sine egne; trenere kan bruke sine i utøvernes planer.
    const tplMatch = /^\/api\/templates(?:\/([\w-]+))?$/.exec(p);
    if (tplMatch) {
      const u = requireUser(req);
      const list = db.templates[u.id] || (db.templates[u.id] = []);
      const id = tplMatch[1];
      if (m === 'GET' && !id) return send(res, 200, { templates: list });
      if (!isPro(u)) return send(res, 402, { error: 'Maler er med i Utøver.', code: 'upgrade_required' });
      if (m === 'POST' && !id) {
        const b = await readBody(req);
        const name = str(b.name, 60);
        if (!name) throw new HttpError(400, 'Gi malen et navn');
        if (list.length >= TEMPLATE_MAX) throw new HttpError(400, `Du kan ha opptil ${TEMPLATE_MAX} maler. Slett en gammel først.`);
        const span = templateSpan(b.span);
        const tpl = { id: crypto.randomBytes(9).toString('base64url'), name, span, items: templateItems(b.items, span), createdAt: Date.now() };
        list.push(tpl);
        save();
        return send(res, 201, { template: tpl });
      }
      const tpl = id && list.find((x) => x.id === id);
      if (!tpl) throw new HttpError(404, 'Fant ikke malen');
      if (m === 'PATCH') {
        const b = await readBody(req);
        if ('name' in b) { tpl.name = str(b.name, 60); if (!tpl.name) throw new HttpError(400, 'Gi malen et navn'); }
        if ('items' in b) tpl.items = templateItems(b.items, tpl.span);
        save();
        return send(res, 200, { template: tpl });
      }
      if (m === 'DELETE') {
        db.templates[u.id] = list.filter((x) => x !== tpl);
        save();
        return send(res, 200, { ok: true });
      }
      throw new HttpError(405, 'Metode ikke støttet');
    }

    // Ukeplan. /api/plan er egen plan; /api/athletes/:id/plan er en utøvers plan sett fra følger/coach.
    const planMatch = /^\/api\/(?:athletes\/([\w-]+)\/)?plan(?:\/([\w-]+))?$/.exec(p);
    if (planMatch) {
      const u = requireUser(req);
      const athleteId = planMatch[1] || u.id;
      let canWrite = true;
      if (planMatch[1] && planMatch[1] !== u.id) {
        const link = db.links.find((l) => l.athleteId === athleteId && l.followerId === u.id && l.status === 'approved');
        if (!link) throw new HttpError(403, 'Utøveren har ikke godkjent tilgang til deg');
        if (!withinLimit(u, link)) throw new HttpError(402, 'Abonnementet er utløpt. Forny Trener for å se denne utøveren.');
        canWrite = canFollow(u);
      }
      const list = db.plans[athleteId] || (db.plans[athleteId] = []);
      const itemId = planMatch[2];

      if (m === 'GET' && !itemId) {
        const from = DATE_RE.test(url.searchParams.get('from') || '') ? url.searchParams.get('from') : null;
        const to = DATE_RE.test(url.searchParams.get('to') || '') ? url.searchParams.get('to') : null;
        return send(res, 200, { items: planRange(list, from, to), canWrite });
      }
      if (!canWrite) throw new HttpError(403, 'Bare utøveren og trenere kan endre planen');

      if (m === 'POST' && !itemId) {
        const b = await readBody(req);
        const input = Array.isArray(b.items) ? b.items : [b];
        if (!input.length || input.length > PLAN_BATCH_MAX) throw new HttpError(400, `Mellom 1 og ${PLAN_BATCH_MAX} punkter om gangen`);
        if (list.length + input.length > PLAN_MAX) throw new HttpError(400, 'Planen er full. Slett gamle punkter først.');
        const items = input.map((x) => newPlanItem(x || {}, u));
        list.push(...items);
        if (athleteId !== u.id) {
          const first = items[0];
          notify(athleteId, 'plan', `${u.name} la inn i planen din`,
            items.length === 1 ? `${first.title} · ${shortDate(first.date)}` : `${items.length} punkter, fra ${shortDate(first.date)}`,
            { tab: 'plan', date: first.date });
        }
        save();
        return send(res, 201, Array.isArray(b.items) ? { items } : { item: items[0] });
      }

      const item = itemId && list.find((x) => x.id === itemId);
      if (!item) throw new HttpError(404, 'Finnes ikke i planen');
      const owner = item.createdBy === u.id;

      if (m === 'PATCH') {
        const b = await readBody(req);
        const touchesContent = ['date', 'kind', 'time', 'title', 'details', 'minutes', 'rpe', 'sessionType', 'exercises'].some((k) => k in b);
        if (touchesContent && !owner) throw new HttpError(403, `Bare ${item.createdByName || 'den som la det inn'} kan endre dette punktet`);
        const wasDone = item.done;
        const oldNote = item.athleteNote;
        if (touchesContent) Object.assign(item, planFields(b));
        planProgress(b, item);
        item.updatedAt = Date.now();
        if (athleteId === u.id && item.createdBy && item.createdBy !== u.id) {
          // Utøveren krysser av eller kommenterer et punkt treneren la inn.
          const to = { tab: 'plan', athleteId, date: item.date };
          if (!wasDone && item.done && item.missed) {
            notify(item.createdBy, 'plan-done', `${u.name} fullførte ikke`, `${item.title} · ${shortDate(item.date)}`, to);
            ACT.record(db, u.id, [{ kind: 'plan-missed', ic: 'close', text: `Fullførte ikke ${item.title}`, date: item.date, key: 'pd:' + item.id }]);
          } else if (!wasDone && item.done) {
            notify(item.createdBy, 'plan-done', `${u.name} fullførte`, `${item.title} · ${shortDate(item.date)}`, to);
            ACT.record(db, u.id, [{ kind: 'plan-done', ic: 'ok', text: `Fullførte ${item.title}`, date: item.date, key: 'pd:' + item.id }]);
          }
          if (item.athleteNote && item.athleteNote !== oldNote) {
            notify(item.createdBy, 'plan-note', `${u.name} kommenterte ${item.title}`, item.athleteNote, to);
            ACT.record(db, u.id, [{ kind: 'plan-note', ic: 'chat', text: `Om ${item.title}: «${String(item.athleteNote).slice(0, 90)}»`, date: item.date, key: 'pn:' + item.id }]);
          }
        } else if (athleteId !== u.id && touchesContent) {
          notify(athleteId, 'plan', `${u.name} endret planen din`, `${item.title} · ${shortDate(item.date)}`, { tab: 'plan', date: item.date });
        }
        save();
        return send(res, 200, { item });
      }
      if (m === 'DELETE') {
        // Utøveren kan slette alt i egen plan; trenere bare det de selv har lagt inn.
        if (!owner && athleteId !== u.id) throw new HttpError(403, 'Du kan bare slette punkter du har lagt inn');
        db.plans[athleteId] = list.filter((x) => x !== item);
        save();
        return send(res, 200, { ok: true });
      }
      throw new HttpError(405, 'Ikke støttet');
    }

    // ---------- Chat mellom coach og utøver ----------
    // Én samtale per godkjent kobling. Bare avsenderen kan endre eller slette egne meldinger.
    if (m === 'GET' && p === '/api/chat') {
      const u = requireUser(req);
      const threads = db.links.filter((l) => l.status === 'approved' && (l.athleteId === u.id || l.followerId === u.id))
        .filter((l) => chatOpen(u, l))
        .map((l) => {
          const other = l.athleteId === u.id ? l.followerId : l.athleteId;
          const msgs = db.messages.filter((x) => x.linkId === l.id);
          const last = msgs[msgs.length - 1] || null;
          const read = db.chatRead[`${u.id}:${l.id}`] || 0;
          return {
            linkId: l.id, personId: other, person: nameOf(db, other), role: l.athleteId === u.id ? 'coach' : 'utover',
            last: last ? { text: last.deleted ? '' : last.text, from: last.from, at: last.at, deleted: !!last.deleted } : null,
            unread: msgs.filter((x) => x.from !== u.id && x.at > read && !x.deleted).length,
          };
        })
        .sort((a, b) => ((b.last && b.last.at) || 0) - ((a.last && a.last.at) || 0));
      return send(res, 200, { threads });
    }
    const chatMatch = /^\/api\/chat\/([\w-]+)(?:\/([\w-]+))?$/.exec(p);
    if (chatMatch) {
      const u = requireUser(req);
      const link = db.links.find((l) => l.id === chatMatch[1] && l.status === 'approved' && (l.athleteId === u.id || l.followerId === u.id));
      if (!link) throw new HttpError(404, 'Fant ikke samtalen');
      if (!chatOpen(u, link)) throw new HttpError(402, 'Chat med utøvere krever Trener.');
      const other = link.athleteId === u.id ? link.followerId : link.athleteId;
      const msgId = chatMatch[2];
      const view = (x) => ({ id: x.id, from: x.from, text: x.deleted ? '' : x.text, ref: x.deleted ? null : x.ref || null, at: x.at, editedAt: x.editedAt || null, deleted: !!x.deleted });
      if (m === 'GET' && !msgId) {
        const list = db.messages.filter((x) => x.linkId === link.id);
        const key = `${u.id}:${link.id}`;
        if (list.length && url.searchParams.get('read') !== '0') db.chatRead[key] = Math.max(db.chatRead[key] || 0, list[list.length - 1].at);
        const otherRead = db.chatRead[`${other}:${link.id}`] || 0;
        return send(res, 200, { messages: list.slice(-300).map(view), otherRead, person: nameOf(db, other) });
      }
      if (m === 'POST' && !msgId) {
        const b = await readBody(req);
        const text = str(b.text, 2000);
        if (!text) throw new HttpError(400, 'Skriv en melding');
        const tries = limited(chatTries, u.id, 200);
        tries.push(Date.now());
        const ref = b.ref && typeof b.ref === 'object' ? { kind: str(b.ref.kind, 20), label: str(b.ref.label, 140) } : null;
        const at = Math.max(Date.now(), ...db.messages.filter((x) => x.linkId === link.id).map((x) => x.at + 1));
        const msg = { id: crypto.randomBytes(9).toString('base64url'), linkId: link.id, from: u.id, text, ref: ref && ref.label ? ref : null, at };
        db.messages.push(msg);
        db.chatRead[`${u.id}:${link.id}`] = at;
        // Høyst 2000 meldinger per samtale.
        const mine = db.messages.filter((x) => x.linkId === link.id);
        if (mine.length > 2000) { const drop = new Set(mine.slice(0, mine.length - 2000).map((x) => x.id)); db.messages = db.messages.filter((x) => !drop.has(x.id)); }
        // Ett varsel per samtale til mottakeren har lest: et nytt erstatter det forrige uleste.
        db.notifications = db.notifications.filter((x) => !(x.userId === other && x.type === 'chat' && !x.read && x.target && x.target.chat === link.id));
        notify(other, 'chat', `Melding fra ${u.name}`, text, { chat: link.id });
        save();
        return send(res, 201, { message: view(msg) });
      }
      const msg = msgId && db.messages.find((x) => x.id === msgId && x.linkId === link.id);
      if (!msg) throw new HttpError(404, 'Fant ikke meldingen');
      if (msg.from !== u.id) throw new HttpError(403, 'Du kan bare endre dine egne meldinger');
      if (m === 'PATCH') {
        const b = await readBody(req);
        const text = str(b.text, 2000);
        if (!text) throw new HttpError(400, 'Meldingen kan ikke være tom');
        if (msg.deleted) throw new HttpError(400, 'Meldingen er slettet');
        if (text !== msg.text) { msg.text = text; msg.editedAt = Date.now(); }
        save();
        return send(res, 200, { message: view(msg) });
      }
      if (m === 'DELETE') {
        msg.deleted = true; msg.text = ''; msg.ref = null;
        save();
        return send(res, 200, { message: view(msg) });
      }
      throw new HttpError(405, 'Metode ikke støttet');
    }

    // ---------- Trenerens verktøy ----------
    // Justeringer (kostholdsmål, belastning, fokus, faste vurderinger) og trenerens uke- og månedsvurderinger.
    const coachMatch = /^\/api\/athletes\/([\w-]+)\/(settings|assessments)(?:\/([\w-]+))?$/.exec(p);
    if (coachMatch) {
      const u = requireUser(req);
      const athleteId = coachMatch[1];
      const link = db.links.find((l) => l.athleteId === athleteId && l.followerId === u.id && l.status === 'approved');
      if (!link) throw new HttpError(403, 'Utøveren har ikke godkjent tilgang til deg');
      if (!withinLimit(u, link)) throw new HttpError(402, 'Abonnementet er utløpt. Forny Trener for å se denne utøveren.');
      if (m !== 'GET' && !canFollow(u)) throw new HttpError(403, 'Bare trenere kan gjøre dette');
      if (coachMatch[2] === 'settings') {
        if (m === 'GET') return send(res, 200, { settings: db.coachSet[athleteId] || {} });
        if (m !== 'PUT') throw new HttpError(405, 'Metode ikke støttet');
        const b = await readBody(req);
        const prev = db.coachSet[athleteId] || {};
        const next = CT.cleanSettings(b || {}, prev);
        next.by = u.id; next.byName = u.name; next.updatedAt = Date.now();
        db.coachSet[athleteId] = next;
        const what = [];
        if ('foodGoal' in b) what.push(next.foodGoal ? `kostholdsmål ${next.foodGoal.kcal} kcal` : 'kostholdsmålet er fjernet');
        if ('load' in b) what.push(next.load ? 'belastning denne perioden' : 'belastningsgrensen er fjernet');
        if ('focus' in b && next.focus) what.push(`fokus: ${next.focus}`);
        if ('checkins' in b) what.push(next.checkins && next.checkins.weekly ? 'ukentlig oppfølging' : 'oppfølging');
        if (what.length) notify(athleteId, 'coach-set', `${u.name} har justert planen din`, what.join(' · '), { tab: 'innsjekk' });
        save();
        return send(res, 200, { settings: next });
      }
      const list = db.assessments[athleteId] || (db.assessments[athleteId] = []);
      const aid = coachMatch[3];
      if (m === 'GET' && !aid) return send(res, 200, { assessments: list.slice().sort((a, b) => b.at - a.at) });
      if (m === 'POST' && !aid) {
        const b = CT.cleanAssessment(await readBody(req) || {});
        if (!b.period) throw new HttpError(400, 'Velg uke eller måned');
        if (!b.text && !Object.keys(b.ratings).length) throw new HttpError(400, 'Skriv en vurdering eller gi en karakter');
        const old = list.find((x) => x.kind === b.kind && x.period === b.period && x.by === u.id);
        const item = Object.assign(old || { id: crypto.randomBytes(9).toString('base64url') }, b, { by: u.id, byName: u.name, at: Date.now() });
        if (!old) list.push(item);
        if (list.length > 200) list.splice(0, list.length - 200);
        notify(athleteId, 'assessment', b.kind === 'mnd' ? `Månedsvurdering fra ${u.name}` : `Ukevurdering fra ${u.name}`,
          b.text ? b.text.slice(0, 200) : 'Se vurderingen under Oppfølging.', { tab: 'innsjekk' });
        save();
        return send(res, old ? 200 : 201, { assessment: item });
      }
      const item = aid && list.find((x) => x.id === aid);
      if (!item) throw new HttpError(404, 'Fant ikke vurderingen');
      if (m === 'DELETE') {
        if (item.by !== u.id) throw new HttpError(403, 'Du kan bare slette egne vurderinger');
        db.assessments[athleteId] = list.filter((x) => x !== item);
        save();
        return send(res, 200, { ok: true });
      }
      throw new HttpError(405, 'Metode ikke støttet');
    }

    // ---------- Sosialt: profil, følge og feed ----------
    if (p.startsWith('/api/social/')) {
      const u = requireUser(req);
      const today = PC.dayKey(new Date());
      // Uten lagret valg er profilen på (standard). Den som har slått den av, er skjult.
      const socOf = (id) => db.social[id] || SO.cleanProfile({}, null);
      const prof = (id) => (userOf(id) && socOf(id).on ? socOf(id) : null);
      const userOf = (id) => db.users.find((x) => x.id === id);
      const sport = (id) => { const a = (db.data[id] && db.data[id].athlete) || {}; return PC.athleteType(a.sport); };
      const card = (id) => { const x = userOf(id); return x ? { id: x.id, name: x.name, username: x.username, sport: sport(id) } : null; };
      const rel = (from, to) => db.follows.find((f) => f.from === from && f.to === to) || null;
      const followingOk = (id) => db.follows.filter((f) => f.from === id && f.status === 'ok' && prof(f.to)).map((f) => f.to);
      const followersOk = (id) => db.follows.filter((f) => f.to === id && f.status === 'ok' && prof(f.from)).map((f) => f.from);
      // Innleggene og tallene ser man selv og følgere man har godkjent.
      const canSee = (id) => id === u.id || (prof(id) && (rel(u.id, id) || {}).status === 'ok');
      const kudosOf = (owner, pid) => db.kudos[owner + ':' + pid] || [];
      const decorate = (owner, posts) => posts.map((x) => {
        const k = kudosOf(owner, x.id);
        return Object.assign({ owner: card(owner), kudos: k.length, mine: k.includes(u.id), kudosBy: k.slice(-3).map((id) => (userOf(id) || {}).name).filter(Boolean) }, x);
      });

      if (m === 'GET' && p === '/api/social/me') {
        const mine = Object.assign({}, socOf(u.id), { fresh: !db.social[u.id] });
        const requests = db.follows.filter((f) => f.to === u.id && f.status === 'pending' && userOf(f.from))
          .map((f) => ({ id: f.id, at: f.at, user: card(f.from) }));
        return send(res, 200, {
          profile: mine,
          followers: followersOk(u.id).map(card).filter(Boolean),
          following: db.follows.filter((f) => f.from === u.id && prof(f.to)).map((f) => Object.assign(card(f.to) || {}, { status: f.status })),
          requests,
          hasData: !!db.data[u.id],
        });
      }
      if (m === 'PUT' && p === '/api/social/me') {
        const b = await readBody(req);
        const prev = db.social[u.id];
        db.social[u.id] = SO.cleanProfile(b || {}, prev);
        save();
        return send(res, 200, { profile: db.social[u.id] });
      }
      if (m === 'GET' && p === '/api/social/users') {
        const q = String(url.searchParams.get('q') || '').trim().toLowerCase().replace(/^@/, '');
        let list;
        if (q.length >= 2) {
          list = db.users.filter((x) => x.id !== u.id && prof(x.id) && (x.username.toLowerCase().includes(q) || String(x.name || '').toLowerCase().includes(q)));
        } else {
          // Forslag: de som følger deg som du ikke følger, og trenere og utøvere du er koblet til.
          const ids = new Set(followersOk(u.id).filter((id) => !rel(u.id, id)));
          for (const l of db.links) if (l.status === 'approved') { if (l.athleteId === u.id) ids.add(l.followerId); if (l.followerId === u.id) ids.add(l.athleteId); }
          // Så venners venner, deretter folk med samme idrettstype, og til slutt de sist aktive.
          for (const f of followingOk(u.id)) for (const id of followingOk(f)) ids.add(id);
          const mySport = sport(u.id), pool = db.users.filter((x) => x.id !== u.id);
          const seen = (id) => { const d = db.data[id]; return (d && d.updatedAt) || ''; };
          for (const x of pool.filter((x) => mySport && sport(x.id) === mySport).sort((a, b) => String(seen(b.id)).localeCompare(String(seen(a.id))))) ids.add(x.id);
          for (const x of pool.slice().sort((a, b) => String(seen(b.id)).localeCompare(String(seen(a.id))))) ids.add(x.id);
          list = [...ids].filter((id) => id !== u.id && prof(id) && !rel(u.id, id)).map(userOf).filter(Boolean);
        }
        const users = list.slice(0, 20).map((x) => Object.assign(card(x.id), { status: (rel(u.id, x.id) || {}).status || null }));
        return send(res, 200, { users, suggested: q.length < 2 });
      }
      const userMatch = /^\/api\/social\/users\/([\w-]+)$/.exec(p);
      if (m === 'GET' && userMatch) {
        const id = userMatch[1];
        if (id !== u.id && !prof(id)) throw new HttpError(404, 'Fant ikke profilen');
        const sp = socOf(id);
        const r = rel(u.id, id);
        const out = Object.assign(card(id) || {}, {
          bio: sp.bio, me: id === u.id, status: r ? r.status : null,
          followsYou: (rel(id, u.id) || {}).status === 'ok',
          followers: followersOk(id).length, following: followingOk(id).length,
          visible: canSee(id),
        });
        if (out.visible) {
          const st = db.data[id] || {};
          out.stats = SO.statsOf(st, sp.share, today);
          out.posts = decorate(id, SO.postsOf(st, sp.share, today, 90, db.plans[id]).slice(0, 40));
        }
        return send(res, 200, { profile: out });
      }
      const followMatch = /^\/api\/social\/follow\/([\w-]+)$/.exec(p);
      if (followMatch) {
        const id = followMatch[1];
        if (m === 'POST') {
          if (!prof(u.id)) throw new HttpError(409, 'Slå på den sosiale profilen din først, så andre ser hvem som følger dem.');
          if (id === u.id) throw new HttpError(400, 'Du kan ikke følge deg selv');
          const target = prof(id);
          if (!target) throw new HttpError(404, 'Fant ikke profilen');
          if (rel(u.id, id)) throw new HttpError(409, 'Du følger allerede, eller har sendt en forespørsel');
          if (db.follows.filter((f) => f.from === u.id).length >= 1000) throw new HttpError(429, 'Du følger for mange');
          const f = { id: crypto.randomUUID(), from: u.id, to: id, status: 'pending', at: Date.now() };
          db.follows.push(f);
          notify(id, 'follow-req', `${u.name} vil følge deg`, 'Godta eller avslå under Venner. Godtar du, ser hen øktene, aktivitetsnivået og testene dine.', { sub: 'sosial', social: 'requests' });
          save();
          return send(res, 201, { status: f.status });
        }
        if (m === 'DELETE') {
          db.follows = db.follows.filter((f) => !(f.from === u.id && f.to === id));
          save();
          return send(res, 200, { ok: true });
        }
      }
      const reqMatch = /^\/api\/social\/requests\/([\w-]+)(\/approve)?$/.exec(p);
      if (reqMatch) {
        const f = db.follows.find((x) => x.id === reqMatch[1] && x.to === u.id);
        if (!f) throw new HttpError(404, 'Fant ikke forespørselen');
        if (m === 'POST' && reqMatch[2]) {
          f.status = 'ok';
          notify(f.from, 'follow', `${u.name} godtok forespørselen din`, 'Nå ser du øktene og fremgangen i feeden.', { sub: 'sosial', user: u.id });
          save();
          return send(res, 200, { ok: true });
        }
        if (m === 'DELETE') { db.follows = db.follows.filter((x) => x !== f); save(); return send(res, 200, { ok: true }); }
      }
      const folMatch = /^\/api\/social\/followers\/([\w-]+)$/.exec(p);
      if (m === 'DELETE' && folMatch) {
        db.follows = db.follows.filter((f) => !(f.from === folMatch[1] && f.to === u.id));
        save();
        return send(res, 200, { ok: true });
      }
      if (m === 'GET' && p === '/api/social/feed') {
        const skip = Math.max(0, Math.min(400, Number(url.searchParams.get('skip')) || 0));
        const ids = [u.id, ...followingOk(u.id)];
        let all = [];
        for (const id of ids) {
          const sp = id === u.id ? socOf(u.id) : prof(id);
          if (!sp) continue;
          all = all.concat(decorate(id, SO.postsOf(db.data[id] || {}, sp.share, today, 30, db.plans[id])));
        }
        all.sort((a, b) => b.date.localeCompare(a.date) || (a.owner.id === u.id) - (b.owner.id === u.id));
        return send(res, 200, { posts: all.slice(skip, skip + 30), more: all.length > skip + 30, following: ids.length - 1 });
      }
      if (m === 'POST' && p === '/api/social/kudos') {
        const b = await readBody(req);
        const owner = String(b.owner || ''), pid = String(b.post || '').slice(0, 80);
        if (!owner || !pid || !canSee(owner)) throw new HttpError(403, 'Ingen tilgang');
        if (owner !== u.id && !prof(u.id)) throw new HttpError(409, 'Slå på den sosiale profilen din først.');
        const key = owner + ':' + pid;
        const list = db.kudos[key] || [];
        const on = !list.includes(u.id);
        db.kudos[key] = on ? list.concat(u.id) : list.filter((x) => x !== u.id);
        if (!db.kudos[key].length) delete db.kudos[key];
        if (on && owner !== u.id) notify(owner, 'kudos', `${u.name} heiet på deg`, b.title ? str(b.title, 120) : '', { sub: 'sosial', user: owner });
        save();
        return send(res, 200, { kudos: (db.kudos[key] || []).length, mine: on });
      }
      throw new HttpError(404, 'Finnes ikke');
    }

    // Utøveren: det treneren har satt, og trenerens vurderinger.
    if (m === 'GET' && p === '/api/coach-settings') {
      const u = requireUser(req);
      const has = db.links.some((l) => l.athleteId === u.id && l.status === 'approved');
      const settings = has ? db.coachSet[u.id] || {} : {};
      const assessments = has ? (db.assessments[u.id] || []).slice().sort((a, b) => b.at - a.at).slice(0, 12) : [];
      const today = PC.dayKey(new Date());
      return send(res, 200, { settings, assessments, due: CT.dueOf(settings, assessments, db.data[u.id] || {}, today) });
    }

    const sumMatch = /^\/api\/athletes\/([\w-]+)\/summary$/.exec(p);
    if (m === 'GET' && sumMatch) {
      const u = requireUser(req);
      const link = db.links.find((l) => l.athleteId === sumMatch[1] && l.followerId === u.id && l.status === 'approved');
      if (!link) throw new HttpError(403, 'Utøveren har ikke godkjent tilgang til deg');
      if (!withinLimit(u, link)) throw new HttpError(402, 'Abonnementet er utløpt. Forny Trener for å se denne utøveren.');
      return send(res, 200, { summary: summaryOf(db, sumMatch[1]) });
    }

    // Utøverens ukestruktur for treneren (S6): samme utregning som utøveren ser, med utøverens normale uke,
    // tilpasning for uka, kalender og plan. Bare lesing.
    const weekMatch = /^\/api\/athletes\/([\w-]+)\/week$/.exec(p);
    if (m === 'GET' && weekMatch) {
      const u = requireUser(req);
      const link = db.links.find((l) => l.athleteId === weekMatch[1] && l.followerId === u.id && l.status === 'approved');
      if (!link) throw new HttpError(403, 'Utøveren har ikke godkjent tilgang til deg');
      if (!withinLimit(u, link)) throw new HttpError(402, 'Abonnementet er utløpt. Forny Trener for å se denne utøveren.');
      const today = PC.dayKey(new Date());
      const q = url.searchParams.get('mon');
      const mon = /^\d{4}-\d{2}-\d{2}$/.test(q || '') ? q : CT.weekStart(today);
      return send(res, 200, { week: weekOf(db, weekMatch[1], mon, today) });
    }

    const bodyMatch = /^\/api\/athletes\/([\w-]+)\/body$/.exec(p);
    if (m === 'GET' && bodyMatch) {
      const u = requireUser(req);
      const link = db.links.find((l) => l.athleteId === bodyMatch[1] && l.followerId === u.id && l.status === 'approved');
      if (!link) throw new HttpError(403, 'Utøveren har ikke godkjent tilgang til deg');
      if (!withinLimit(u, link)) throw new HttpError(402, 'Abonnementet er utløpt. Forny Trener for å se denne utøveren.');
      return send(res, 200, { body: bodyOf(db, bodyMatch[1]) });
    }

    throw new HttpError(404, 'Finnes ikke');
  }

  function serveStatic(req, res, url) {
    let rel = decodeURIComponent(url.pathname);
    if (rel === '/') rel = '/index.html';
    const full = path.normalize(path.join(APP_DIR, rel));
    if (!full.startsWith(APP_DIR + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(full, (err, buf) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Ikke funnet');
        return;
      }
      const ext = path.extname(full);
      const zip = buf.length > 1024 && GZIP_EXT.has(ext) && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
      const out = zip ? gzipped(full, buf) : buf;
      res.writeHead(200, Object.assign(securityHeaders(req), {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
        Vary: 'Accept-Encoding',
      }, zip ? { 'Content-Encoding': 'gzip' } : {}));
      res.end(out);
    });
  }

  function securityHeaders(req) {
    const h = {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; worker-src 'self'; img-src 'self' data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
    };
    if (req.headers['x-forwarded-proto'] === 'https') h['Strict-Transport-Security'] = 'max-age=15552000';
    return h;
  }

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const origin = req.headers.origin;
    if (url.pathname.startsWith('/api/') && origin && corsOrigins.has(origin)) {
      // Mobilappen kjører fra en annen opprinnelse og bruker Bearer-token (ingen cookies).
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
      res.setHeader('Access-Control-Max-Age', '600');
      if (req.method === 'OPTIONS') return res.writeHead(204).end();
    }
    if (!url.pathname.startsWith('/api/')) {
      if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Metode ikke støttet' });
      return serveStatic(req, res, url);
    }
    try {
      await route(req, res, url);
    } catch (e) {
      const status = e instanceof HttpError ? e.status : 500;
      if (status === 500) console.error(e);
      if (!res.headersSent) send(res, status, { error: status === 500 ? 'Serverfeil' : e.message });
    }
  });
  server.db = db;
  return server;
}

module.exports = { createServer, summaryOf };

if (require.main === module) {
  const port = Number(process.env.PORT) || 8080;
  const pg = process.env.DATABASE_URL ? require('./pgstore.js').createPgStore(process.env.DATABASE_URL) : null;
  (async () => {
    if (pg) {
      const found = await pg.restore(DATA_FILE);
      console.log(found ? 'Hentet databasen fra Postgres.' : 'Postgres er tom. Starter med ny database.');
    }
    const server = createServer(pg ? { onPersist: pg.onPersist } : {});
    server.listen(port, () => {
      console.log(`Tenata kjører på http://localhost:${port}`);
      console.log(`Data: ${DATA_FILE}${pg ? ' (kopi i Postgres)' : ''}`);
      if (!process.env.PC_SIGNUP_CODE) console.warn('ADVARSEL: PC_SIGNUP_CODE er ikke satt. Hvem som helst kan lage konto.');
      if (!process.env.PC_RC_WEBHOOK_AUTH) console.warn('MERK: PC_RC_WEBHOOK_AUTH er ikke satt. Kjøp i appen oppdaterer ikke abonnementene.');
      if (!pg && storageKind(DATA_FILE) !== 'varig') console.warn('ADVARSEL: Databasen ligger ikke på varig lagring. Alle kontoer slettes ved omstart. Sett DATABASE_URL (Postgres) eller bruk en disk (PC_DATA).');
      if (!process.env.PC_ADMINS) console.warn('ADVARSEL: PC_ADMINS er ikke satt. Ingen kan nullstille glemte passord.');
    });
    const stop = async () => {
      if (pg) await pg.flush(); // siste endringer til Postgres før Render stopper serveren
      setTimeout(() => process.exit(0), 5000).unref();
      server.close(async () => { if (pg) await pg.close(); process.exit(0); });
    };
    process.on('SIGTERM', stop);
    process.on('SIGINT', stop);
  })().catch((e) => { console.error(e); process.exit(1); });
}
