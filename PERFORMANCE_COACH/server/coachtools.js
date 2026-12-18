'use strict';
/*
 * Verktøy for trenere: justeringer treneren setter for en utøver (kostholdsmål, belastning, fokus og
 * faste vurderinger), trenerens egne uke- og månedsvurderinger, og tallene og forslagene som vises
 * på utøverprofilen hos treneren.
 */
const PC = require('../app/model.js');

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const num = (v, lo, hi) => { const n = Number(v); return v === '' || v == null || !isFinite(n) ? null : Math.min(hi, Math.max(lo, Math.round(n))); };
const round = (v, d = 0) => (v == null || !isFinite(v) ? null : Math.round(v * 10 ** d) / 10 ** d);

const RATING_KEYS = ['progresjon', 'belastning', 'restitusjon', 'kosthold', 'motivasjon'];

// Mandag i uken datoen ligger i.
function weekStart(date) {
  const d = new Date(date + 'T12:00:00');
  return PC.addDays(date, -((d.getDay() + 6) % 7));
}

// Bare feltene som er med i b endres. null eller tom verdi fjerner en justering.
function cleanSettings(b, prev) {
  const out = Object.assign({}, prev || {});
  if ('foodGoal' in b) {
    const g = b.foodGoal || {};
    const kcal = num(g.kcal, 800, 8000);
    out.foodGoal = kcal ? { kcal, prot: num(g.prot, 0, 600), carb: num(g.carb, 0, 1500), fat: num(g.fat, 0, 500), note: str(g.note, 200) } : null;
  }
  if ('load' in b) {
    const l = b.load || {};
    const v = { change: num(l.change, -60, 40), maxRpe: num(l.maxRpe, 1, 10), maxSessions: num(l.maxSessions, 0, 21), restDays: num(l.restDays, 0, 7), note: str(l.note, 200) };
    if (v.change === 0) v.change = null;
    out.load = v.change != null || v.maxRpe != null || v.maxSessions != null || v.restDays != null || v.note ? v : null;
  }
  if ('focus' in b) out.focus = str(b.focus, 200) || null;
  if ('checkins' in b) {
    const c = b.checkins || {};
    out.checkins = { weekly: c.weekly === true, monthly: c.monthly === true };
  }
  for (const k of Object.keys(out)) if (out[k] == null) delete out[k];
  return out;
}

function cleanAssessment(b) {
  const kind = b.kind === 'mnd' ? 'mnd' : 'uke';
  const ratings = {};
  for (const k of RATING_KEYS) { const v = num((b.ratings || {})[k], 1, 10); if (v != null) ratings[k] = v; }
  const period = kind === 'mnd'
    ? (/^\d{4}-\d{2}$/.test(b.period || '') ? b.period : null)
    : (/^\d{4}-\d{2}-\d{2}$/.test(b.period || '') ? weekStart(b.period) : null);
  return { kind, period, ratings, text: str(b.text, 1500), nextFocus: str(b.nextFocus, 300) };
}

// Gjennomsnitt av innsjekkene de siste dagene (ikke medregnet tomme felt).
function checkinAverages(state, today, days = 7) {
  const from = PC.addDays(today, -(days - 1));
  const list = (state.checkins || []).filter((c) => c.date >= from && c.date <= today);
  const avg = (k) => {
    const v = list.map((c) => Number(c[k])).filter((x) => x > 0);
    return v.length ? round(v.reduce((a, x) => a + x, 0) / v.length, 1) : null;
  };
  return { days: list.length, sleepHours: avg('sleepHours'), sleepQuality: avg('sleepQuality'), fatigue: avg('fatigue'), soreness: avg('soreness'), mood: avg('mood'), stress: avg('stress') };
}

function latestWeight(state) {
  const c = (state.checkins || []).filter((x) => x.bodyMassKg != null).sort((a, b) => b.date.localeCompare(a.date))[0];
  const a = state.athlete || {};
  if (a.weightKg && (!c || (a.weightAt || '') >= c.date)) return Number(a.weightKg);
  return c ? Number(c.bodyMassKg) : Number(a.weightKg) || null;
}

// Kostholdet siste 7 hele dager (i dag er ikke ferdig) mot målet: trenerens, utøverens eget eller utregnet behov.
function nutritionOf(state, today, coachGoal) {
  const ath = state.athlete || {};
  let goal = null, source = null;
  if (coachGoal && coachGoal.kcal) { goal = coachGoal; source = 'coach'; }
  else if (ath.foodGoal && ath.foodGoal.kcal) { goal = ath.foodGoal; source = 'utøver'; }
  else {
    try {
      const n = PC.energyNeeds(Object.assign({}, ath, { weightKg: latestWeight(state), sessions: state.sessions || [], checkins: state.checkins || [], profileAnswers: state.profile && state.profile.answers, profileRaw: state.profile && state.profile.raw, profileOwn: state.profile && state.profile.own }), today);
      if (n) { goal = { kcal: n.kcal, prot: n.prot, carb: n.carb, fat: n.fat }; source = 'beregnet'; }
    } catch (e) { goal = null; }
  }
  const foods = state.foods || [];
  const days = [];
  for (let i = 7; i >= 1; i--) {
    const d = PC.addDays(today, -i);
    const list = foods.filter((x) => x.date === d);
    if (!list.length) continue;
    const s = PC.foodTotals(list).sum;
    days.push({ date: d, kcal: s.kcal || 0, prot: s.prot || 0, carb: s.carb || 0, fat: s.fat || 0 });
  }
  const avg = (k) => (days.length ? Math.round(days.reduce((a, x) => a + x[k], 0) / days.length) : null);
  const todayList = foods.filter((x) => x.date === today);
  return {
    loggedDays: days.length,
    avg: days.length ? { kcal: avg('kcal'), prot: avg('prot'), carb: avg('carb'), fat: avg('fat') } : null,
    today: todayList.length ? (() => { const s = PC.foodTotals(todayList).sum; return { kcal: Math.round(s.kcal || 0), prot: Math.round(s.prot || 0) }; })() : null,
    goal: goal ? { kcal: Math.round(goal.kcal), prot: goal.prot ? Math.round(goal.prot) : null, carb: goal.carb ? Math.round(goal.carb) : null, fat: goal.fat ? Math.round(goal.fat) : null } : null,
    goalSource: source,
    weightKg: latestWeight(state),
  };
}

// Hva som venter: utøverens ukeoppfølging og trenerens egne vurderinger.
function dueOf(settings, assessments, state, today) {
  const c = (settings && settings.checkins) || {};
  const wk = weekStart(today);
  const dow = (new Date(today + 'T12:00:00').getDay() + 6) % 7; // 0 = mandag
  const month = today.slice(0, 7);
  const list = assessments || [];
  const reviewDone = (state.reviews || []).some((r) => r.weekStart === wk);
  return {
    athleteReview: !!c.weekly && dow >= 4 && !reviewDone,
    reviewDone,
    coachWeek: !!c.weekly && dow >= 4 && !list.some((a) => a.kind === 'uke' && a.period === wk),
    coachMonth: !!c.monthly && Number(today.slice(8, 10)) >= 24 && !list.some((a) => a.kind === 'mnd' && a.period === month),
  };
}

// Forslag til treneren, i prioritert rekkefølge. Hver har handlinger som åpner riktig verktøy i appen.
// s: sammendraget av utøveren (avg, nutrition, acwr, readiness, plan, nextWeekPlanned, settings).
function insightsOf(s) {
  const out = [];
  const a = s.avg || {};
  const n = s.nutrition || {};
  const g = n.goal;
  const eatPct = n.avg && g && g.kcal && n.loggedDays >= 3 ? n.avg.kcal / g.kcal : null;
  const protPct = n.avg && g && g.prot && n.loggedDays >= 3 ? n.avg.prot / g.prot : null;
  const highLoad = s.acwr != null && s.acwr > 1.3;
  const add = (id, level, title, text, actions) => out.push({ id, level, title, text, actions });
  const tired = a.fatigue != null && a.fatigue <= 2.5;
  const sleepsOk = a.sleepHours != null && a.sleepHours >= 7 && (a.sleepQuality == null || a.sleepQuality >= 3);

  if (tired && sleepsOk) {
    const why = [];
    if (eatPct != null && eatPct < 0.9) why.push(`spiser i snitt ${Math.round(eatPct * 100)} % av målet`);
    if (highLoad) why.push(`belastningen øker raskt (${round(s.acwr, 2)})`);
    if (a.stress != null && a.stress <= 2.5) why.push('høyt stress');
    add('trott-sover', 'høy', 'Sover nok, men lite overskudd',
      `Snitt ${a.sleepHours} t søvn, men overskudd ${a.fatigue}/5 siste uke.${why.length ? ' Mulige årsaker: ' + why.join(', ') + '.' : ' Vanlige årsaker er for lite energi (mat) eller for høy belastning.'}`,
      eatPct == null || eatPct < 0.95 ? ['food', 'load', 'chat'] : ['load', 'food', 'chat']);
  } else if (tired) {
    add('trott', 'høy', 'Lite overskudd', `Overskudd ${a.fatigue}/5 i snitt siste uke${a.sleepHours != null ? `, og ${a.sleepHours} t søvn` : ''}.`, ['load', 'chat']);
  }
  if (a.sleepHours != null && a.sleepHours < 7) {
    add('sovn', a.sleepHours < 6 ? 'høy' : 'middels', 'Sover for lite', `Snitt ${a.sleepHours} t per natt siste uke. Under 7 timer gir dårligere restitusjon og høyere skaderisiko.`, ['chat', 'load']);
  }
  if (highLoad) {
    add('acwr-hoy', s.acwr > 1.5 ? 'høy' : 'middels', 'Belastningen øker raskt',
      `Belastningsforholdet er ${round(s.acwr, 2)} (trygg sone 0,8–1,3). Vurder en lettere uke.`, ['load', 'plan']);
  } else if (s.acwr != null && s.acwr < 0.8 && !tired) {
    add('acwr-lav', 'lav', 'Rom for mer trening', `Belastningsforholdet er ${round(s.acwr, 2)}. Utøveren tåler trolig mer.`, ['plan', 'load']);
  }
  if (a.soreness != null && a.soreness <= 2.5) {
    add('stol', 'middels', 'Mye stølhet', `Stølhet ${a.soreness}/5 i snitt (lavt er mye). Gi mer tid mellom harde økter.`, ['load', 'plan']);
  }
  if (a.stress != null && a.stress <= 2.5 && !out.some((x) => x.id === 'trott-sover')) {
    add('stress', 'middels', 'Høyt stress', `Stress ${a.stress}/5 i snitt (lavt er mye). En prat kan hjelpe, og lettere økter i perioder med mye stress.`, ['chat', 'load']);
  }
  if (eatPct != null && eatPct < 0.8 && !out.some((x) => x.id === 'trott-sover')) {
    add('lite-mat', 'middels', 'Spiser under målet', `I snitt ${n.avg.kcal} av ${g.kcal} kcal (${Math.round(eatPct * 100)} %) de ${n.loggedDays} dagene som er logget.`, ['food', 'chat']);
  }
  if (protPct != null && protPct < 0.8) {
    add('protein', 'lav', 'Lite protein', `I snitt ${n.avg.prot} av ${g.prot} g protein per dag.`, ['food', 'chat']);
  }
  if (s.nutrition && s.nutrition.loggedDays === 0 && s.settings && s.settings.foodGoal) {
    add('ingen-mat', 'lav', 'Fører ikke kosthold', 'Du har satt et kostholdsmål, men ingen dager er logget siste uke.', ['chat']);
  }
  if (s.nextWeekPlanned === 0) {
    add('plan-neste', 'lav', 'Ingen plan for neste uke', 'Legg inn neste ukes økter, eller bruk en ukesmal.', ['plan']);
  }
  return out;
}

module.exports = { cleanSettings, cleanAssessment, checkinAverages, nutritionOf, dueOf, insightsOf, weekStart, RATING_KEYS };
