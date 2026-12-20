'use strict';
// Ligaer og cuper: lag, invitasjonskode og tabeller beregnet av dagsresultatene.
const fs = require('fs');
const crypto = require('crypto');

const COUNTRIES = ['Norge', 'Sverige', 'Danmark', 'Finland', 'Island', 'England', 'Skottland', 'Wales', 'Irland', 'Tyskland', 'Frankrike', 'Spania', 'Italia', 'Portugal', 'Nederland', 'Belgia', 'Sveits', 'Østerrike', 'Polen', 'Tsjekkia', 'Ungarn', 'Romania', 'Kroatia', 'Serbia', 'Hellas', 'Tyrkia', 'Ukraina', 'Brasil', 'Argentina', 'Uruguay', 'Colombia', 'USA', 'Canada', 'Mexico', 'Japan', 'Sør-Korea', 'Australia', 'Nigeria', 'Ghana', 'Senegal', 'Marokko', 'Egypt', 'Sør-Afrika'];
const CUP_DAYS = [3, 7, 14];
const SEASON_LEN = 38;
const MAX_MEMBERS = 30;
const MAX_TEAMS_PER_PLAYER = 20;
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const DAY = 86400000;

const d2n = (s) => Math.round(Date.parse(s + 'T00:00:00Z') / DAY);
const n2d = (n) => new Date(n * DAY).toISOString().slice(0, 10);

// Poeng for én dag: høyest score 3, nest høyest 1, resten 0. Lik score deler plassering.
function dayPoints(entries) {
  const sorted = entries.slice().sort((a, b) => b.score - a.score);
  const out = {};
  let rank = 0;
  sorted.forEach((e, i) => {
    if (i === 0 || e.score !== sorted[i - 1].score) rank = i + 1;
    out[e.pid] = rank === 1 ? 3 : rank === 2 ? 1 : 0;
  });
  return out;
}

function cleanText(s, min, max) {
  const t = String(s == null ? '' : s).replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim();
  return t.length >= min && t.length <= max ? t : null;
}
function cleanEmblem(e) {
  if (!e || typeof e !== 'object') return null;
  const shape = Number(e.shape), color = Number(e.color), symbol = Number(e.symbol), color2 = Number(e.color2);
  const ok = (v, n) => Number.isInteger(v) && v >= 0 && v < n;
  if (!ok(shape, 4) || !ok(color, 8) || !ok(symbol, 8) || !ok(color2, 8)) return null;
  return { shape, color, symbol, color2 };
}
function cleanTeam(t) {
  if (!t) return null;
  const name = cleanText(t.name, 2, 22);
  const emblem = cleanEmblem(t.emblem);
  return name && emblem ? { name, emblem } : null;
}

// Tabell for tidsrommet [fromN, toN] (dagsnummer). scores: { dato: { pid: sum } }
function table(league, scores, fromN, toN) {
  const rows = new Map();
  for (const m of league.members) {
    rows.set(m.pid, { pid: m.pid, team: m.team, played: 0, w: 0, d: 0, l: 0, pts: 0, score: 0, best: 0, daily: [], joined: m.joined });
  }
  for (let n = fromN; n <= toN; n++) {
    const date = n2d(n);
    const day = scores[date] || {};
    const active = league.members.filter((m) => d2n(m.joined) <= n);
    const entries = active.filter((m) => day[m.pid] !== undefined).map((m) => ({ pid: m.pid, score: day[m.pid] }));
    const pts = dayPoints(entries);
    for (const m of active) {
      const r = rows.get(m.pid);
      if (day[m.pid] === undefined) {
        r.daily.push(null);
        if (entries.length) r.l++; // ikke spilt (walkover) teller som tap når noen andre spilte
        continue;
      }
      const s = day[m.pid];
      r.played++; r.score += s; r.best = Math.max(r.best, s); r.daily.push(s);
      r.pts += pts[m.pid];
      if (pts[m.pid] === 3) r.w++; else if (pts[m.pid] === 1) r.d++; else r.l++;
    }
    for (const m of league.members) if (d2n(m.joined) > n) rows.get(m.pid).daily.push(undefined);
  }
  return Array.from(rows.values());
}

function view(league, scores, today, pid) {
  const startN = d2n(league.start), todayN = d2n(today);
  const md = Math.max(1, todayN - startN + 1);
  const base = {
    code: league.code, type: league.type, name: league.name, country: league.country, start: league.start,
    members: league.members.length, isMember: league.members.some((m) => m.pid === pid), today
  };
  const mapRow = (r, i) => ({ pos: i + 1, team: r.team, played: r.played, w: r.w, d: r.d, l: r.l, pts: r.pts, score: r.score, best: r.best, daily: r.daily, me: r.pid === pid });
  const todayScores = {};
  const todayDay = scores[today] || {};
  const todayRows = league.members.filter((m) => d2n(m.joined) <= todayN)
    .map((m) => ({ team: m.team, score: todayDay[m.pid] === undefined ? null : todayDay[m.pid], me: m.pid === pid }))
    .sort((a, b) => (b.score === null ? -1 : b.score) - (a.score === null ? -1 : a.score));
  void todayScores;
  if (league.type === 'league') {
    const season = Math.floor((md - 1) / SEASON_LEN) + 1;
    const from = startN + (season - 1) * SEASON_LEN;
    const rows = table(league, scores, from, Math.min(todayN, from + SEASON_LEN - 1))
      .sort((a, b) => b.pts - a.pts || b.score - a.score || a.team.name.localeCompare(b.team.name, 'nb'))
      .map(mapRow);
    let previous = null;
    if (season > 1) {
      const pf = from - SEASON_LEN;
      const pr = table(league, scores, pf, from - 1).sort((a, b) => b.pts - a.pts || b.score - a.score)[0];
      if (pr && pr.played) previous = { season: season - 1, champion: pr.team, pts: pr.pts };
    }
    return Object.assign(base, { season, matchday: ((md - 1) % SEASON_LEN) + 1, seasonLength: SEASON_LEN, table: rows, previous, todayRows });
  }
  const endN = startN + league.days - 1;
  const finished = todayN > endN;
  const rows = table(league, scores, startN, Math.min(todayN, endN))
    .sort((a, b) => b.score - a.score || b.best - a.best || d2n(a.joined) - d2n(b.joined))
    .map(mapRow);
  const winner = finished && rows.length && rows[0].played ? rows[0].team : null;
  return Object.assign(base, {
    days: league.days, day: Math.min(md, league.days), daysLeft: Math.max(0, endN - todayN), end: n2d(endN),
    finished, winner, table: rows, todayRows
  });
}

function createStore(file, epoch) {
  let data = { epoch, leagues: {}, scores: {} };
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { /* ny */ }
  if (data.epoch !== epoch) { data.scores = {}; data.epoch = epoch; } // dagsresultater nullstilles, ligaene består
  data.leagues = data.leagues || {}; data.scores = data.scores || {};
  function save() {
    try { fs.writeFileSync(file + '.tmp', JSON.stringify(data)); fs.renameSync(file + '.tmp', file); } catch (e) { console.error('lagring av ligaer feilet', e.message); }
  }
  function newCode() {
    for (let k = 0; k < 50; k++) {
      let c = '';
      for (let i = 0; i < 6; i++) c += CODE_CHARS[crypto.randomInt(CODE_CHARS.length)];
      if (!data.leagues[c]) return c;
    }
    throw new Error('ingen ledig kode');
  }
  const teamsOf = (pid) => Object.values(data.leagues).filter((l) => l.members.some((m) => m.pid === pid)).length;
  function normCode(c) { return String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); }
  return {
    save, data,
    create(pid, b, today) {
      if (!pid) return { error: 'Ugyldig spiller' };
      const type = b.type === 'cup' ? 'cup' : b.type === 'league' ? 'league' : null;
      const name = cleanText(b.name, 2, 28);
      const team = cleanTeam(b.team);
      if (!type) return { error: 'Velg liga eller cup' };
      if (!name) return { error: 'Navnet må være 2 til 28 tegn' };
      if (!COUNTRIES.includes(b.country)) return { error: 'Velg et land' };
      if (!team) return { error: 'Laget trenger navn og emblem' };
      if (type === 'cup' && !CUP_DAYS.includes(Number(b.days))) return { error: 'Velg 3, 7 eller 14 dager' };
      if (teamsOf(pid) >= MAX_TEAMS_PER_PLAYER) return { error: 'Du er med i for mange ligaer' };
      const code = newCode();
      data.leagues[code] = { code, type, name, country: b.country, start: today, days: type === 'cup' ? Number(b.days) : undefined, owner: pid, members: [{ pid, team, joined: today }] };
      save();
      return { code };
    },
    join(pid, b, today) {
      const l = data.leagues[normCode(b.code)];
      if (!pid) return { error: 'Ugyldig spiller' };
      if (!l) return { error: 'Fant ingen liga med den koden' };
      if (l.members.some((m) => m.pid === pid)) return { code: l.code };
      const team = cleanTeam(b.team);
      if (!team) return { error: 'Laget trenger navn og emblem' };
      if (l.type === 'cup' && d2n(today) > d2n(l.start) + l.days - 1) return { error: 'Cupen er ferdig' };
      if (l.members.length >= MAX_MEMBERS) return { error: 'Ligaen er full' };
      if (l.members.some((m) => m.team.name.toLowerCase() === team.name.toLowerCase())) return { error: 'Lagnavnet er tatt i denne ligaen' };
      if (teamsOf(pid) >= MAX_TEAMS_PER_PLAYER) return { error: 'Du er med i for mange ligaer' };
      l.members.push({ pid, team, joined: today });
      save();
      return { code: l.code };
    },
    leave(pid, code) {
      const l = data.leagues[normCode(code)];
      if (!l) return { error: 'Fant ikke ligaen' };
      l.members = l.members.filter((m) => m.pid !== pid);
      if (!l.members.length) delete data.leagues[l.code];
      else if (l.owner === pid) l.owner = l.members[0].pid;
      save();
      return { ok: true };
    },
    get(code, pid, today) {
      const l = data.leagues[normCode(code)];
      return l ? view(l, data.scores, today, pid) : null;
    },
    mine(pid, today) {
      return Object.values(data.leagues).filter((l) => l.members.some((m) => m.pid === pid)).map((l) => {
        const v = view(l, data.scores, today, pid);
        const me = v.table.find((r) => r.me);
        return { code: v.code, type: v.type, name: v.name, country: v.country, members: v.members, team: l.members.find((m) => m.pid === pid).team, pos: me ? me.pos : null, pts: me ? me.pts : 0, score: me ? me.score : 0, matchday: v.matchday, season: v.season, days: v.days, daysLeft: v.daysLeft, finished: v.finished, winner: v.winner };
      });
    },
    record(date, pid, total) {
      (data.scores[date] = data.scores[date] || {})[pid] = total;
      save();
    }
  };
}

module.exports = { createStore, dayPoints, table, view, COUNTRIES, CUP_DAYS, SEASON_LEN, d2n, n2d };
