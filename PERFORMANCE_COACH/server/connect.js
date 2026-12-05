// Koble til andre apper: Whoop og Strava via OAuth. Tilgangsnøklene lagres bare på serveren
// (db.connections) og sendes aldri til appen. Appen får ferdig sammenstilte tall.
// Vi henter bare rådata som er nyttige for treningen (HRV, hvilepuls, søvn, økter, distanse),
// ikke appenes egne poengsummer (Whoop strain/recovery, Strava relative effort).
'use strict';
const crypto = require('node:crypto');

const PROVIDERS = {
  whoop: {
    label: 'Whoop',
    auth: 'https://api.prod.whoop.com/oauth/oauth2/auth',
    token: 'https://api.prod.whoop.com/oauth/oauth2/token',
    api: 'https://api.prod.whoop.com/developer/v2',
    scope: 'offline read:recovery read:sleep read:workout',
    env: ['WHOOP_CLIENT_ID', 'WHOOP_CLIENT_SECRET'],
  },
  strava: {
    label: 'Strava',
    auth: 'https://www.strava.com/oauth/authorize',
    token: 'https://www.strava.com/oauth/token',
    api: 'https://www.strava.com/api/v3',
    deauth: 'https://www.strava.com/oauth/deauthorize',
    scope: 'read,activity:read_all',
    env: ['STRAVA_CLIENT_ID', 'STRAVA_CLIENT_SECRET'],
  },
};

const STATE_TTL = 15 * 60e3;
const DATA_TTL = 10 * 60e3;
const TIMEOUT_MS = 8000;
const DAYS = 28;

const r1 = (v) => (v == null || !isFinite(v) ? null : Math.round(v * 10) / 10);
const dayOf = (iso, tz) => {
  if (!iso) return null;
  // Whoop gir UTC + timezone_offset (f.eks. "+01:00"). Lokal dato er det brukeren mener med «i natt».
  const d = new Date(iso);
  if (isNaN(d)) return null;
  const m = /^([+-])(\d\d):?(\d\d)$/.exec(tz || '');
  const off = m ? (m[1] === '-' ? -1 : 1) * (Number(m[2]) * 60 + Number(m[3])) : 0;
  return new Date(d.getTime() + off * 60e3).toISOString().slice(0, 10);
};

// ---------- Normalisering ----------

function whoopData(recovery, sleep, workouts) {
  const sleeps = (sleep || []).filter((s) => !s.nap && s.score_state === 'SCORED' && s.score && s.score.stage_summary).map((s) => {
    const st = s.score.stage_summary;
    const h = (ms) => r1((ms || 0) / 3600e3);
    const asleep = (st.total_light_sleep_time_milli || 0) + (st.total_slow_wave_sleep_time_milli || 0) + (st.total_rem_sleep_time_milli || 0);
    return {
      id: s.id, date: dayOf(s.end, s.timezone_offset), hours: h(asleep), deep: h(st.total_slow_wave_sleep_time_milli),
      rem: h(st.total_rem_sleep_time_milli), light: h(st.total_light_sleep_time_milli), awake: h(st.total_awake_time_milli),
      resp: r1(s.score.respiratory_rate), efficiency: s.score.sleep_efficiency_percentage != null ? Math.round(s.score.sleep_efficiency_percentage) : null,
    };
  }).filter((x) => x.date && x.hours > 0);
  const sleepById = new Map(sleeps.map((s) => [s.id, s]));
  const rec = (recovery || []).filter((r) => r.score_state === 'SCORED' && r.score).map((r) => {
    const s = sleepById.get(r.sleep_id);
    return {
      date: s ? s.date : dayOf(r.created_at), hrv: r.score.hrv_rmssd_milli != null ? Math.round(r.score.hrv_rmssd_milli) : null,
      rhr: r.score.resting_heart_rate != null ? Math.round(r.score.resting_heart_rate) : null,
      spo2: r1(r.score.spo2_percentage), skinTemp: r1(r.score.skin_temp_celsius),
    };
  }).filter((x) => x.date);
  const wk = (workouts || []).filter((w) => w.start && w.end).map((w) => ({
    id: 'whoop:' + w.id, date: dayOf(w.start, w.timezone_offset), type: String(w.sport_name || 'Økt').replace(/[-_]/g, ' '),
    minutes: Math.round((new Date(w.end) - new Date(w.start)) / 60e3),
    avgHr: w.score && w.score.average_heart_rate ? Math.round(w.score.average_heart_rate) : null,
    maxHr: w.score && w.score.max_heart_rate ? Math.round(w.score.max_heart_rate) : null,
    km: w.score && w.score.distance_meter ? r1(w.score.distance_meter / 1000) : null,
    kcal: w.score && w.score.kilojoule ? Math.round(w.score.kilojoule / 4.184) : null,
  })).filter((x) => x.date && x.minutes > 0);
  return { recovery: rec, sleep: sleeps.map(({ id, ...x }) => x), workouts: wk };
}

function stravaData(activities) {
  return {
    workouts: (activities || []).map((a) => ({
      id: 'strava:' + a.id, date: String(a.start_date_local || a.start_date || '').slice(0, 10), type: String(a.sport_type || a.type || 'Økt'),
      name: String(a.name || '').slice(0, 80), minutes: Math.round((a.moving_time || a.elapsed_time || 0) / 60),
      km: a.distance ? r1(a.distance / 1000) : null, elev: a.total_elevation_gain ? Math.round(a.total_elevation_gain) : null,
      avgHr: a.average_heartrate ? Math.round(a.average_heartrate) : null, maxHr: a.max_heartrate ? Math.round(a.max_heartrate) : null,
      kcal: a.kilojoules ? Math.round(a.kilojoules) : null, // Strava: kJ arbeid ≈ kcal forbrent (effektivitet ~24 %)
    })).filter((x) => x.date && x.minutes > 0),
  };
}

// ---------- Tjenesten ----------

function createConnect(options = {}) {
  const fetchImpl = options.fetch || globalThis.fetch;
  const env = options.env || process.env;
  const states = new Map();
  const cache = new Map();

  const cfg = (p) => {
    const P = PROVIDERS[p];
    if (!P) return null;
    const [id, secret] = P.env.map((k) => String(env[k] || '').trim());
    return id && secret ? { ...P, id, secret } : null;
  };

  async function call(url, init) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetchImpl(url, Object.assign({ signal: ctrl.signal }, init));
      const body = await res.json().catch(() => null);
      if (!res.ok) { const e = new Error(`${res.status}`); e.status = res.status; throw e; }
      return body;
    } finally { clearTimeout(t); }
  }

  function form(obj) {
    return { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json' }, body: new URLSearchParams(obj).toString() };
  }

  function start(db, user, p, redirectUri) {
    const c = cfg(p);
    if (!c) return null;
    for (const [k, v] of states) if (v.exp < Date.now()) states.delete(k);
    const state = crypto.randomBytes(18).toString('base64url');
    states.set(state, { userId: user.id, p, redirectUri, exp: Date.now() + STATE_TTL });
    const u = new URL(c.auth);
    u.searchParams.set('client_id', c.id);
    u.searchParams.set('redirect_uri', redirectUri);
    u.searchParams.set('response_type', 'code');
    u.searchParams.set('scope', c.scope);
    u.searchParams.set('state', state);
    if (p === 'strava') u.searchParams.set('approval_prompt', 'auto');
    return u.toString();
  }

  async function finish(db, p, query) {
    const st = states.get(String(query.state || ''));
    states.delete(String(query.state || ''));
    if (!st || st.p !== p || st.exp < Date.now()) throw new Error('Lenken er utløpt. Prøv igjen fra appen.');
    if (query.error) throw new Error('Tilgang ble ikke gitt.');
    const c = cfg(p);
    if (!c) throw new Error('Ikke satt opp');
    const tok = await call(c.token, form({ grant_type: 'authorization_code', code: String(query.code || ''), client_id: c.id, client_secret: c.secret, redirect_uri: st.redirectUri }));
    if (!tok || !tok.access_token) throw new Error('Fikk ikke tilgang');
    db.connections = (db.connections || []).filter((x) => !(x.userId === st.userId && x.provider === p));
    db.connections.push({
      userId: st.userId, provider: p, access: tok.access_token, refresh: tok.refresh_token || null,
      expires: tok.expires_at ? tok.expires_at * 1000 : Date.now() + (Number(tok.expires_in) || 3600) * 1000,
      connectedAt: new Date().toISOString(),
    });
    cache.delete(st.userId);
    return st.userId;
  }

  async function tokenFor(db, conn) {
    if (conn.expires - 60e3 > Date.now()) return conn.access;
    const c = cfg(conn.provider);
    if (!c || !conn.refresh) throw Object.assign(new Error('Koble til på nytt'), { status: 401 });
    const extra = conn.provider === 'whoop' ? { scope: 'offline' } : {};
    const tok = await call(c.token, form(Object.assign({ grant_type: 'refresh_token', refresh_token: conn.refresh, client_id: c.id, client_secret: c.secret }, extra)));
    conn.access = tok.access_token;
    if (tok.refresh_token) conn.refresh = tok.refresh_token;
    conn.expires = tok.expires_at ? tok.expires_at * 1000 : Date.now() + (Number(tok.expires_in) || 3600) * 1000;
    if (options.onChange) options.onChange();
    return conn.access;
  }

  async function fetchProvider(db, conn) {
    const c = cfg(conn.provider);
    const token = await tokenFor(db, conn);
    const H = { headers: { Authorization: 'Bearer ' + token, Accept: 'application/json' } };
    const since = new Date(Date.now() - DAYS * 864e5);
    if (conn.provider === 'whoop') {
      const list = async (path) => {
        const out = [];
        let next = null;
        for (let i = 0; i < 4; i++) {
          const u = new URL(c.api + path);
          u.searchParams.set('limit', '25');
          u.searchParams.set('start', since.toISOString());
          if (next) u.searchParams.set('nextToken', next);
          const j = await call(u.toString(), H);
          out.push(...((j && j.records) || []));
          next = j && j.next_token;
          if (!next) break;
        }
        return out;
      };
      const [rec, sl, wk] = await Promise.all([list('/recovery'), list('/activity/sleep'), list('/activity/workout')]);
      return whoopData(rec, sl, wk);
    }
    const u = new URL(c.api + '/athlete/activities');
    u.searchParams.set('after', String(Math.floor(since.getTime() / 1000)));
    u.searchParams.set('per_page', '100');
    return stravaData(await call(u.toString(), H));
  }

  function status(db, user) {
    const mine = (db.connections || []).filter((x) => x.userId === user.id);
    return Object.fromEntries(Object.entries(PROVIDERS).map(([p, P]) => {
      const c = mine.find((x) => x.provider === p);
      return [p, { label: P.label, configured: !!cfg(p), connected: !!c, connectedAt: c ? c.connectedAt : null, broken: !!(c && c.broken) }];
    }));
  }

  async function data(db, user, force) {
    const hit = cache.get(user.id);
    if (!force && hit && Date.now() - hit.at < DATA_TTL) return hit.value;
    const mine = (db.connections || []).filter((x) => x.userId === user.id && cfg(x.provider));
    const out = { fetchedAt: new Date().toISOString() };
    await Promise.all(mine.map(async (conn) => {
      try {
        out[conn.provider] = await fetchProvider(db, conn);
        if (conn.broken) { delete conn.broken; if (options.onChange) options.onChange(); }
      } catch (e) {
        out[conn.provider] = { error: e.status === 401 || e.status === 403 ? 'Tilgangen er trukket tilbake. Koble til på nytt.' : 'Fikk ikke hentet data akkurat nå.' };
        if (e.status === 401 || e.status === 403) { conn.broken = true; if (options.onChange) options.onChange(); }
      }
    }));
    cache.set(user.id, { at: Date.now(), value: out });
    return out;
  }

  async function disconnect(db, user, p) {
    const conn = (db.connections || []).find((x) => x.userId === user.id && x.provider === p);
    if (conn && p === 'strava' && cfg(p)) {
      // Strava ber om at tilgangen trekkes tilbake hos dem også.
      await call(PROVIDERS.strava.deauth, form({ access_token: conn.access })).catch(() => {});
    }
    db.connections = (db.connections || []).filter((x) => !(x.userId === user.id && x.provider === p));
    cache.delete(user.id);
  }

  function forget(db, userId) {
    db.connections = (db.connections || []).filter((x) => x.userId !== userId);
    cache.delete(userId);
  }

  return { start, finish, status, data, disconnect, forget, configured: (p) => !!cfg(p) };
}

module.exports = { createConnect, whoopData, stravaData, PROVIDERS };
