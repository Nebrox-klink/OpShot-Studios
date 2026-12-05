'use strict';
/*
 * Performance Coach – server.
 * Ingen eksterne avhengigheter. Lagrer i en JSON-fil (server/data/db.json).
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

const APP_DIR = path.join(__dirname, '..', 'app');
const DATA_FILE = process.env.PC_DATA || path.join(__dirname, 'data', 'db.json');
const TOKEN_TTL_MS = 30 * 24 * 3600 * 1000;
const INVITE_TTL_MS = 7 * 24 * 3600 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_TRIES = 10;
const MAX_BODY = 2 * 1024 * 1024;
// Hvor mange utøvere hver rolle kan følge. Coach Pro har ingen grense.
const LIMITS = { folger: 3, coach: 1 };
// Opprinnelser som mobilappen (Capacitor) bruker. Kan utvides med PC_CORS_ORIGINS.
const DEFAULT_CORS = ['capacitor://localhost', 'https://localhost', 'http://localhost'];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
};

// ---------- Lagring ----------

function emptyDb() {
  return { users: [], sessions: [], invites: [], links: [], data: {} };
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
    return Object.assign(emptyDb(), JSON.parse(raw));
  } catch (e) {
    throw new Error(`Kan ikke lese ${file}: ${e.message}. Gjenopprett fra sikkerhetskopi.`);
  }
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
  let S;
  try {
    S = PC.computeState(state, PC.dayKey(new Date()));
  } catch (e) {
    // Ødelagte data hos én utøver skal ikke stoppe coachens oversikt.
    console.error(`summaryOf ${athleteId}:`, e.message);
    return { name: athlete.name, empty: true, error: true };
  }
  const lastCheckin = (state.checkins || []).slice().sort((a, b) => b.date.localeCompare(a.date))[0];
  return {
    name: athlete.name,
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
      .slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
      .map((s) => ({ date: s.date, type: s.type, minutes: s.minutes, rpe: s.rpe })),
    recs: S.recs,
    empty: false,
  };
}

// ---------- Server ----------

function createServer(options = {}) {
  const file = options.dataFile || DATA_FILE;
  const db = loadDb(file);
  const loginTries = new Map();
  const signupTries = new Map();
  // Familiekode: når den er satt, må den oppgis for å lage konto.
  const signupCode = String(options.signupCode != null ? options.signupCode : process.env.PC_SIGNUP_CODE || '').trim();
  // Admin-brukere (brukernavn, kommaseparert) kan nullstille passord for andre.
  const admins = new Set(String(options.admins != null ? options.admins : process.env.PC_ADMINS || '')
    .split(',').map((s) => s.trim().toLowerCase()).filter(Boolean));
  const isAdmin = (u) => admins.has(u.username);
  // Betaling: RevenueCat sender webhook med denne verdien i Authorization-headeren.
  const webhookAuth = String(options.webhookAuth != null ? options.webhookAuth : process.env.PC_RC_WEBHOOK_AUTH || '');
  const corsOrigins = new Set(DEFAULT_CORS.concat(String(process.env.PC_CORS_ORIGINS || '').split(',').map((x) => x.trim()).filter(Boolean)));
  const isPro = (u) => u.role === 'coach' && (u.proUntil || 0) > Date.now();
  const limitOf = (u) => (isPro(u) ? Infinity : LIMITS[u.role] || 0);
  const publicUser = (u) => ({
    id: u.id, username: u.username, name: u.name, role: u.role, admin: isAdmin(u),
    mustChangePassword: !!u.mustChangePassword,
    pro: isPro(u), proUntil: u.proUntil || null,
    limit: Number.isFinite(limitOf(u)) ? limitOf(u) : null,
  });
  // Koblingene en følger/coach har, eldste først. Bare de innenfor grensen gir tilgang.
  const linksOf = (u) => db.links.filter((l) => l.followerId === u.id).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const withinLimit = (u, link) => linksOf(u).findIndex((l) => l.id === link.id) < limitOf(u);

  function limited(map, key, max) {
    const now = Date.now();
    const tries = (map.get(key) || []).filter((t) => t > now - LOGIN_WINDOW_MS);
    map.set(key, tries);
    if (tries.length >= max) throw new HttpError(429, 'For mange forsøk. Vent 15 minutter.');
    return tries;
  }

  function save() {
    persist(db, file);
  }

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

  async function route(req, res, url) {
    const p = url.pathname;
    const m = req.method;

    if (m === 'GET' && p === '/api/health') {
      return send(res, 200, { ok: true, signupCodeRequired: !!signupCode });
    }

    if (m === 'POST' && p === '/api/register') {
      const b = await readBody(req);
      if (signupCode) {
        const tries = limited(signupTries, clientIp(req), LOGIN_MAX_TRIES);
        if (!safeEqual(String(b.signupCode || '').trim(), signupCode)) {
          tries.push(Date.now());
          throw new HttpError(403, 'Feil familiekode. Spør den som satte opp appen.');
        }
      }
      const username = String(b.username || '').toLowerCase().trim();
      const name = String(b.name || '').trim();
      const role = ['folger', 'coach'].includes(b.role) ? b.role : 'utover';
      if (b.consent !== true) throw new HttpError(400, 'Du må bekrefte alder og vilkår');
      if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new HttpError(400, 'Brukernavn: 3–20 tegn, bare a–z, 0–9 og _');
      if (!name || name.length > 40) throw new HttpError(400, 'Skriv navnet ditt (maks 40 tegn)');
      if (typeof b.password !== 'string' || b.password.length < 8) throw new HttpError(400, 'Passordet må ha minst 8 tegn');
      if (db.users.some((u) => u.username === username)) throw new HttpError(409, 'Brukernavnet er tatt');
      const { salt, hash } = hashPassword(b.password);
      const user = { id: crypto.randomUUID(), username, name, role, salt, hash, createdAt: new Date().toISOString(), consentAt: new Date().toISOString() };
      db.users.push(user);
      const token = issueSession(user.id);
      save();
      return send(res, 201, { token, user: publicUser(user) });
    }

    if (m === 'POST' && p === '/api/login') {
      const b = await readBody(req);
      const username = String(b.username || '').toLowerCase().trim();
      const tries = limited(loginTries, username, LOGIN_MAX_TRIES);
      const user = db.users.find((u) => u.username === username);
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
      db.users = db.users.filter((x) => x.id !== u.id);
      db.sessions = db.sessions.filter((s) => s.userId !== u.id);
      db.invites = db.invites.filter((i) => i.athleteId !== u.id);
      db.links = db.links.filter((l) => l.athleteId !== u.id && l.followerId !== u.id);
      delete db.data[u.id];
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
      if (['INITIAL_PURCHASE', 'RENEWAL', 'PRODUCT_CHANGE', 'UNCANCELLATION', 'NON_RENEWING_PURCHASE', 'SUBSCRIPTION_EXTENDED', 'TEMPORARY_ENTITLEMENT_GRANT'].includes(ev.type)) {
        if (exp > (target.proUntil || 0)) target.proUntil = exp;
      } else if (ev.type === 'EXPIRATION') {
        target.proUntil = Math.min(target.proUntil || 0, exp || Date.now());
      } // CANCELLATION og BILLING_ISSUE: abonnementet gjelder til utløpsdato, som kommer som EXPIRATION.
      target.billingEvent = { type: ev.type, at: Date.now() };
      save();
      return send(res, 200, { ok: true });
    }

    if (m === 'GET' && p === '/api/admin/users') {
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare admin');
      const users = db.users.map((x) => ({ id: x.id, username: x.username, name: x.name, role: x.role, createdAt: x.createdAt, pro: isPro(x), proUntil: x.proUntil || null }));
      return send(res, 200, { users });
    }

    const proMatch = /^\/api\/admin\/users\/([\w-]+)\/pro$/.exec(p);
    if (m === 'POST' && proMatch) {
      // Gi Coach Pro manuelt (testing, gaver, samarbeid). days = 0 fjerner.
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare admin');
      const target = db.users.find((x) => x.id === proMatch[1]);
      if (!target || target.role !== 'coach') throw new HttpError(400, 'Bare coach-kontoer kan ha Coach Pro');
      const b = await readBody(req);
      const days = Math.max(0, Math.min(3650, Number(b.days) || 0));
      target.proUntil = days ? Date.now() + days * 24 * 3600 * 1000 : 0;
      save();
      return send(res, 200, { proUntil: target.proUntil });
    }

    const resetMatch = /^\/api\/admin\/users\/([\w-]+)\/reset$/.exec(p);
    if (m === 'POST' && resetMatch) {
      const u = requireUser(req);
      if (!isAdmin(u)) throw new HttpError(403, 'Bare admin');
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
      const updatedAt = Date.now();
      db.data[u.id] = Object.assign(b, { _updatedAt: updatedAt });
      save();
      return send(res, 200, { updatedAt });
    }

    if (m === 'POST' && p === '/api/invites') {
      const u = requireUser(req);
      if (u.role !== 'utover') throw new HttpError(403, 'Bare utøvere kan lage invitasjonskoder');
      const code = crypto.randomBytes(4).toString('hex').toUpperCase();
      const expires = Date.now() + INVITE_TTL_MS;
      db.invites.push({ code, athleteId: u.id, expires, used: false });
      save();
      return send(res, 201, { code, expires });
    }

    if (m === 'POST' && p === '/api/links/accept') {
      const u = requireUser(req);
      if (u.role !== 'folger' && u.role !== 'coach') throw new HttpError(403, 'Bare følgere og coacher kan bruke en invitasjonskode');
      const b = await readBody(req);
      const code = String(b.code || '').toUpperCase().trim();
      const invite = db.invites.find((i) => i.code === code && !i.used && i.expires > Date.now());
      if (!invite) throw new HttpError(404, 'Ugyldig eller utløpt kode');
      if (invite.athleteId === u.id) throw new HttpError(400, 'Du kan ikke følge deg selv');
      if (db.links.some((l) => l.athleteId === invite.athleteId && l.followerId === u.id)) {
        throw new HttpError(409, 'Du har allerede en forespørsel til denne utøveren');
      }
      if (linksOf(u).length >= limitOf(u)) {
        const msg = u.role === 'coach'
          ? `Gratis coach kan følge ${LIMITS.coach} utøver. Oppgrader til Coach Pro for flere.`
          : `Du kan følge opptil ${LIMITS.folger} utøvere. Coacher bruker en coach-konto.`;
        return send(res, 402, { error: msg, code: 'upgrade_required' });
      }
      invite.used = true;
      const link = { id: crypto.randomUUID(), athleteId: invite.athleteId, followerId: u.id, status: 'pending', createdAt: new Date().toISOString() };
      db.links.push(link);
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
        save();
        return send(res, 200, { link });
      }
      if (m === 'DELETE') {
        db.links = db.links.filter((l) => l.id !== link.id);
        save();
        return send(res, 200, { ok: true });
      }
      throw new HttpError(405, 'Metode ikke støttet');
    }

    const sumMatch = /^\/api\/athletes\/([\w-]+)\/summary$/.exec(p);
    if (m === 'GET' && sumMatch) {
      const u = requireUser(req);
      const link = db.links.find((l) => l.athleteId === sumMatch[1] && l.followerId === u.id && l.status === 'approved');
      if (!link) throw new HttpError(403, 'Utøveren har ikke godkjent tilgang til deg');
      if (!withinLimit(u, link)) throw new HttpError(402, 'Abonnementet er utløpt. Forny Coach Pro for å se denne utøveren.');
      return send(res, 200, { summary: summaryOf(db, sumMatch[1]) });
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
      res.writeHead(200, Object.assign(securityHeaders(req), {
        'Content-Type': MIME[path.extname(full)] || 'application/octet-stream',
        'Cache-Control': 'no-cache',
      }));
      res.end(buf);
    });
  }

  function securityHeaders(req) {
    const h = {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'no-referrer',
      'Content-Security-Policy': "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'",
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
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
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
  const server = createServer();
  server.listen(port, () => {
    console.log(`Performance Coach kjører på http://localhost:${port}`);
    console.log(`Data: ${DATA_FILE}`);
    if (!process.env.PC_SIGNUP_CODE) console.warn('ADVARSEL: PC_SIGNUP_CODE er ikke satt. Hvem som helst kan lage konto.');
    if (!process.env.PC_RC_WEBHOOK_AUTH) console.warn('MERK: PC_RC_WEBHOOK_AUTH er ikke satt. Kjøp i appen oppdaterer ikke Coach Pro.');
    if (!process.env.PC_ADMINS) console.warn('ADVARSEL: PC_ADMINS er ikke satt. Ingen kan nullstille glemte passord.');
  });
  process.on('SIGTERM', () => server.close(() => process.exit(0)));
}
