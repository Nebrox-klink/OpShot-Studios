(function () {
  'use strict';

  const PC = window.PC;
  const STORE_KEY = 'performance-coach.v1';
  const TABS = [
    ['idag', 'I dag'],
    ['innsjekk', 'Innsjekk'],
    ['okter', 'Økter'],
    ['tester', 'Tester'],
    ['mal', 'Mål og skader'],
    ['vekt', 'Vekt'],
    ['uke', 'Ukeoppfølging'],
    ['plan', 'Plan og profil'],
    ['data', 'Data'],
  ];
  const RPE_LABELS = {
    0: 'Hvile', 1: 'Svært lett', 2: 'Lett', 3: 'Moderat', 4: 'Litt hard', 5: 'Hard',
    6: 'Hard', 7: 'Svært hard', 8: 'Svært hard', 9: 'Ekstremt hard', 10: 'Maksimal',
  };
  const RATING_ITEMS = [
    ['progresjon', 'Progresjon mot mål'],
    ['soevn', 'Søvn og restitusjon'],
    ['helse', 'Skader og helse'],
    ['motivasjon', 'Motivasjon og engasjement'],
    ['kvalitet', 'Kvalitet i treningen'],
  ];

  let state = load();
  let tab = 'idag';
  let flash = null;

  // ---------- Lagring ----------

  function emptyState() {
    return {
      version: 1,
      athlete: { name: '', sport: 'fotball', phase: 'akkumulering', targetWeightKg: null, weighInDate: null },
      sessions: [], checkins: [], tests: [], goals: [], injuries: [], reviews: [],
    };
  }

  function normalize(s) {
    const base = emptyState();
    return Object.assign(base, s, { athlete: Object.assign(base.athlete, s.athlete || {}) });
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY));
      if (raw && raw.version === 1) return normalize(raw);
    } catch (e) { /* tom eller ødelagt lagring: start på nytt */ }
    return emptyState();
  }

  function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }

  // ---------- Hjelpere ----------

  const $ = (sel) => document.querySelector(sel);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const today = () => PC.dayKey(new Date());
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const numOrNull = (v) => {
    if (v == null || String(v).trim() === '') return null;
    const n = Number(String(v).replace(',', '.'));
    return isFinite(n) ? n : null;
  };
  const fmt = (n, d = 1) => (n == null ? '–' : Number(n).toLocaleString('no-NO', { maximumFractionDigits: d, minimumFractionDigits: 0 }));
  const sportOf = () => PC.SPORTS[state.athlete.sport] || PC.SPORTS.fotball;
  const testLabel = (id) => (PC.TESTS[id] ? PC.TESTS[id].label : id);
  const trafficCls = (t) => (['grønn', 'gul', 'rød'].includes(t) ? t : 'ukjent');
  const sortDesc = (arr, key) => [...arr].sort((a, b) => String(b[key]).localeCompare(String(a[key])));
  const optionList = (items, selected) => Object.entries(items)
    .map(([v, label]) => `<option value="${esc(v)}"${String(v) === String(selected) ? ' selected' : ''}>${esc(label)}</option>`).join('');
  const scaleField = (name, label, hint, current) => `
    <label>${esc(label)} <small>${esc(hint)}</small>
      <select name="${name}">
        <option value="">–</option>
        ${[1, 2, 3, 4, 5].map((v) => `<option value="${v}"${Number(current) === v ? ' selected' : ''}>${v}</option>`).join('')}
      </select>
    </label>`;

  function weekStartOf(key) {
    const d = new Date(key + 'T12:00:00');
    const wd = (d.getDay() + 6) % 7;
    return PC.addDays(key, -wd);
  }

  // Enkel SVG-linjegraf. points: [{date, y}]. Ignorerer manglende verdier.
  function chart(points, unit) {
    const pts = points.filter((p) => p.y != null);
    if (pts.length < 2) return '<p class="muted">For lite data til graf (minst to målinger).</p>';
    const W = 640, H = 180, P = 28;
    const ys = pts.map((p) => p.y);
    let lo = Math.min(...ys), hi = Math.max(...ys);
    if (hi === lo) { hi = lo + 1; lo = lo - 1; }
    const coords = pts.map((p, i) => [
      P + (i * (W - 2 * P)) / (pts.length - 1),
      H - P - ((p.y - lo) / (hi - lo)) * (H - 2 * P),
    ]);
    const line = coords.map((c) => c[0].toFixed(1) + ',' + c[1].toFixed(1)).join(' ');
    const dots = coords.map((c) => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3"></circle>`).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Utvikling">
      <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2"></polyline>${dots}
      <text x="4" y="14">${fmt(hi, 2)} ${esc(unit || '')}</text>
      <text x="4" y="${H - 6}">${fmt(lo, 2)} ${esc(unit || '')}</text>
      <text x="${W - P}" y="14" text-anchor="end">${esc(pts[0].date)} – ${esc(pts[pts.length - 1].date)}</text>
    </svg>`;
  }

  // ---------- Visninger ----------

  function viewIdag() {
    const S = PC.computeState(state, today());
    const phaseRange = S.phase ? `${fmt(S.phase.acwr[0])}–${fmt(S.phase.acwr[1])}` : '–';
    const recent = sortDesc(state.sessions, 'date').slice(0, 6);
    const w = S.weight;
    const weightCard = w
      ? `<div class="big">${fmt(w.nowKg)} kg</div><p class="muted">Mål ${fmt(w.targetKg)} kg · skal ned ${fmt(w.toLoseKg)} kg · risiko ${esc(w.risk)}</p>`
      : `<p class="muted">Ikke satt opp. Gå til Vekt for måltall og veiedato.</p>`;
    return `
      <section>
        <h2>I dag, ${esc(S.today)}</h2>
        <p class="lead">${esc(state.athlete.name || 'Utøver')} · ${esc(sportOf().label)} · fase: ${esc(S.phase ? S.phase.label : '–')}</p>
      </section>
      <section class="grid">
        <div class="card traffic t-${trafficCls(S.traffic)}">
          <h3>Trafikklys</h3>
          <div class="big">${esc(S.traffic.toUpperCase())}</div>
          <p class="muted">${S.readiness ? 'Beredskap ' + S.readiness.score + '/100' + (S.readiness.adj ? ' (HRV-justert)' : '') : 'Ingen innsjekk i dag'}</p>
          ${S.checkin ? '' : '<p><a href="#" data-tab="innsjekk">Gjør dagens innsjekk →</a></p>'}
        </div>
        <div class="card">
          <h3>ACWR (akutt:kronisk)</h3>
          <div class="big">${fmt(S.load.ratio, 2)}</div>
          <p class="muted">Sone: ${esc(S.load.zone)} · fasens område ${esc(phaseRange)}</p>
        </div>
        <div class="card">
          <h3>Siste 7 dager</h3>
          <div class="big">${fmt(S.monotony.weekLoad, 0)}</div>
          <p class="muted">Monotoni ${fmt(S.monotony.monotony, 2)} · strain ${fmt(S.monotony.strain, 0)}</p>
        </div>
        <div class="card">
          <h3>Vekt</h3>
          ${weightCard}
        </div>
        <div class="card">
          <h3>Aktive skader</h3>
          ${S.activeInjuries.length
            ? `<ul class="recs">${S.activeInjuries.map((i) => `<li>${esc(i.area)} · alvorlighet ${esc(i.severity)}/10 · ${esc(i.status)}</li>`).join('')}</ul>`
            : '<p class="muted">Ingen aktive skader registrert.</p>'}
        </div>
      </section>
      <section class="card">
        <h3>Varsler og veiledning</h3>
        <ul class="recs">${S.recs.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      </section>
      <section class="card">
        <h3>Beredskap siste 14 dager</h3>
        ${chart(S.readinessTrend, '/100')}
      </section>
      <section class="card">
        <h3>Siste økter</h3>
        ${recent.length ? sessionTable(recent) : '<p class="muted">Ingen økter registrert ennå.</p>'}
      </section>`;
  }

  function sessionTable(list) {
    return `<table>
      <thead><tr><th>Dato</th><th>Type</th><th class="num">Min</th><th class="num">RPE</th><th class="num">Belastning</th><th></th></tr></thead>
      <tbody>${list.map((s) => `<tr>
        <td>${esc(s.date)}</td>
        <td>${esc(PC.TYPES[s.type] || s.type)}${s.sprints != null ? ` · ${esc(s.sprints)} sprinter` : ''}${s.rounds != null ? ` · ${esc(s.rounds)} runder` : ''}</td>
        <td class="num">${esc(s.minutes)}</td>
        <td class="num">${esc(s.rpe)}</td>
        <td class="num">${fmt(PC.sessionLoad(s), 0)}</td>
        <td class="row-actions"><button class="ghost small danger" data-action="del" data-coll="sessions" data-id="${esc(s.id)}">Slett</button></td>
      </tr>`).join('')}</tbody></table>`;
  }

  function viewInnsjekk() {
    const d = today();
    const c = state.checkins.find((x) => x.date === d) || {};
    const painInputs = state.injuries.filter((i) => i.status !== 'gjenopptatt').map((i) => {
      const existing = (c.pain || []).find((p) => p.area === i.area);
      return `<label>${esc(i.area)} <small>smerte 0–10</small>
        <input type="number" min="0" max="10" name="pain__${esc(i.id)}" value="${existing ? esc(existing.score) : ''}"></label>`;
    }).join('');
    return `
      <section><h2>Daglig innsjekk</h2>
      <p class="lead">Ta innsjekk før første økt. Samme dato overskrives.</p></section>
      <form class="card" data-form="checkin">
        <label>Dato <input type="date" name="date" value="${esc(d)}" required></label>
        <label>Søvn (timer) <input type="number" step="0.5" min="0" max="14" name="sleepHours" value="${esc(c.sleepHours ?? '')}"></label>
        ${scaleField('sleepQuality', 'Søvnkvalitet', '1 = svært dårlig, 5 = svært god', c.sleepQuality)}
        ${scaleField('fatigue', 'Energi / uthvilt', '1 = helt utslitt, 5 = veldig uthvilt', c.fatigue)}
        ${scaleField('soreness', 'Muskelømhet', '1 = svært støl, 5 = ingen støl', c.soreness)}
        ${scaleField('mood', 'Humør / motivasjon', '1 = svært lavt, 5 = svært høyt', c.mood)}
        ${scaleField('stress', 'Stress utenfor trening', '1 = svært stresset, 5 = ingen stress', c.stress)}
        <label>HRV (rMSSD, ms) <small>valgfritt, sammenlignes mot 7 dager</small>
          <input type="number" step="1" min="0" name="hrv" value="${esc(c.hrv ?? '')}"></label>
        <label>Kroppsvekt (kg) <small>valgfritt, brukes i Vekt</small>
          <input type="number" step="0.1" min="0" name="bodyMassKg" value="${esc(c.bodyMassKg ?? '')}"></label>
        <fieldset>
          <legend>Smerte i aktive skader</legend>
          ${painInputs || '<p class="muted full">Ingen aktive skader. Legg til under Mål og skader ved behov.</p>'}
          <label>Annet område <input name="painOther" placeholder="f.eks. skulder"></label>
          <label>Smerte 0–10 <input type="number" min="0" max="10" name="painOtherScore"></label>
        </fieldset>
        <label class="full">Notat <textarea name="note">${esc(c.note || '')}</textarea></label>
        <button type="submit">Lagre innsjekk</button>
      </form>`;
  }

  function viewOkter() {
    const s = sportOf();
    const extra = s.combat
      ? `<label>Runder (sparring/kamp) <input type="number" min="0" name="rounds"></label>`
      : `<label>Sprinter (antall) <input type="number" min="0" name="sprints"></label>`;
    return `
      <section><h2>Økter</h2>
      <p class="lead">Logg økter med session-RPE (CR-10). Belastning = RPE × minutter.</p></section>
      <form class="card" data-form="session">
        <label>Dato <input type="date" name="date" value="${esc(today())}" required></label>
        <label>Type <select name="type">${optionList(PC.TYPES, 'styrke')}</select></label>
        <label>Varighet (min) <input type="number" min="1" max="300" name="minutes" required></label>
        <label>RPE (0–10) <select name="rpe" required>${Object.keys(RPE_LABELS).map((v) => `<option value="${v}"${v === '5' ? ' selected' : ''}>${v} – ${RPE_LABELS[v]}</option>`).join('')}</select></label>
        ${extra}
        <label class="full">Notat <textarea name="note"></textarea></label>
        <button type="submit">Lagre økt</button>
      </form>
      <section class="card">
        <h3>Siste 30 økter</h3>
        ${state.sessions.length ? sessionTable(sortDesc(state.sessions, 'date').slice(0, 30)) : '<p class="muted">Ingen økter ennå.</p>'}
      </section>`;
  }

  function viewTester() {
    const s = sportOf();
    const recommended = s.tests.filter((t) => PC.TESTS[t]);
    const testOptions = recommended.map((t) => [t, PC.TESTS[t].label]);
    const cards = recommended.map((id) => {
      const series = PC.testSeries(state.tests, id);
      const last = series[series.length - 1];
      const d = PC.testDelta(series, PC.TESTS[id].higher);
      const deltaTxt = d
        ? `Endring: ${d.delta > 0 ? '+' : ''}${fmt(d.delta, 2)} ${PC.TESTS[id].unit} (${d.better === null ? 'uendret' : d.better ? 'bedre' : 'dårligere'})`
        : 'For lite data til endring';
      return `<section class="card">
        <h3>${esc(PC.TESTS[id].label)}</h3>
        <div class="big">${last ? fmt(last.value, 2) : '–'} <span class="muted">${esc(PC.TESTS[id].unit)}</span></div>
        <p class="muted">${esc(deltaTxt)}</p>
        ${chart(series.map((x) => ({ date: x.date, y: x.value })), PC.TESTS[id].unit)}
      </section>`;
    }).join('');
    return `
      <section><h2>Tester</h2>
      <p class="lead">Standardiser testforhold (underlag, oppvarming, tidspunkt på dagen) for å gjøre målingene sammenlignbare.</p></section>
      <form class="card" data-form="test">
        <label>Dato <input type="date" name="date" value="${esc(today())}" required></label>
        <label>Test <select name="test">${optionList(Object.fromEntries(testOptions), recommended[0])}</select></label>
        <label>Verdi <input type="number" step="0.01" name="value" required></label>
        <label>Notat <input name="note"></label>
        <button type="submit">Lagre test</button>
      </form>
      <div class="grid" style="grid-template-columns: 1fr">${cards}</div>`;
  }

  function viewMal() {
    const goals = state.goals.map((g) => `<tr>
      <td><input type="checkbox" data-action="goal" data-id="${esc(g.id)}" ${g.done ? 'checked' : ''} aria-label="Fullført"></td>
      <td>${esc(g.text)} <span class="pill">${esc(g.kind)}</span></td>
      <td>${esc(g.due || '')}</td>
      <td class="row-actions"><button class="ghost small danger" data-action="del" data-coll="goals" data-id="${esc(g.id)}">Slett</button></td></tr>`).join('');
    const injuries = state.injuries.map((i) => `<tr>
      <td>${esc(i.area)}<br><span class="muted">${esc(i.note || '')}</span></td>
      <td class="num">${esc(i.severity)}/10</td>
      <td>${esc(i.startDate || '')}</td>
      <td><select data-change="injstatus" data-id="${esc(i.id)}">${optionList({ aktiv: 'Aktiv', 'under behandling': 'Under behandling', gjenopptatt: 'Gjenopptatt' }, i.status)}</select></td>
      <td class="row-actions"><button class="ghost small danger" data-action="del" data-coll="injuries" data-id="${esc(i.id)}">Slett</button></td></tr>`).join('');
    return `
      <section><h2>Mål og skader</h2>
      <p class="lead">Prosessmål er kontrollerbare handlinger. Prestasjonsmål er resultater som må følge av prosessen.</p></section>
      <form class="card" data-form="goal">
        <h3>Nytt mål</h3>
        <label class="full">Tekst <input name="text" required></label>
        <label>Type <select name="kind">${optionList({ prestasjon: 'Prestasjon', prosess: 'Prosess', utvikling: 'Utvikling' }, 'prosess')}</select></label>
        <label>Frist <input type="date" name="due"></label>
        <button type="submit">Legg til mål</button>
      </form>
      <section class="card"><h3>Mål</h3>
        ${state.goals.length ? `<table><tbody>${goals}</tbody></table>` : '<p class="muted">Ingen mål ennå.</p>'}</section>
      <form class="card" data-form="injury">
        <h3>Ny skade eller ømhet</h3>
        <label>Område <input name="area" required></label>
        <label>Alvorlighet (0–10) <input type="number" min="0" max="10" name="severity" value="3"></label>
        <label>Startdato <input type="date" name="startDate" value="${esc(today())}"></label>
        <label>Status <select name="status">${optionList({ aktiv: 'Aktiv', 'under behandling': 'Under behandling', gjenopptatt: 'Gjenopptatt' }, 'aktiv')}</select></label>
        <label class="full">Notat <input name="note" placeholder="Ikke medisinsk diagnose; henvis til lege/fysioterapeut"></label>
        <button type="submit">Registrer</button>
      </form>
      <section class="card"><h3>Skader og ømhet</h3>
        ${state.injuries.length ? `<table><tbody>${injuries}</tbody></table>` : '<p class="muted">Ingen registrerte skader.</p>'}</section>`;
  }

  function viewVekt() {
    const a = state.athlete;
    const S = PC.computeState(state, today());
    const w = S.weight;
    const entries = state.checkins
      .filter((c) => c.bodyMassKg != null && c.bodyMassKg !== '')
      .sort((x, y) => x.date.localeCompare(y.date))
      .slice(-30)
      .map((c) => ({ date: c.date, y: Number(c.bodyMassKg) }));
    const status = w
      ? `<p>Startvekt ${fmt(w.startKg)} kg · nå ${fmt(w.nowKg)} kg · mål ${fmt(w.targetKg)} kg</p>
         <p>Gjenstående: ${fmt(w.toLoseKg)} kg (${fmt(w.toLosePct, 2)} %) · ${w.daysLeft != null ? w.daysLeft + ' dager til veiing' : 'ingen veiedato'}${w.perDayPct != null && w.daysLeft > 0 ? ` · krever ${fmt(w.perDayPct, 2)} % per dag` : ''}</p>
         <p>Risiko: <span class="pill ${w.risk === 'ok' ? 'done' : ''}">${esc(w.risk)}</span></p>`
      : '<p class="muted">Sett måltall under for å få status.</p>';
    return `
      <section><h2>Vekt og vektkutt</h2>
      <p class="lead">Mest relevant for kampsport. Vekten registreres i Innsjekk. Terskler i modellen: over 0,5 % per dag eller over 3 % totalt gir middels risiko, over 1 % per dag eller over 5 % totalt gir høy risiko. Dette er veiledende.</p></section>
      <form class="card" data-form="weight">
        <h3>Måltall</h3>
        <label>Måltall (kg) <input type="number" step="0.1" min="0" name="targetWeightKg" value="${esc(a.targetWeightKg ?? '')}"></label>
        <label>Veiedato <input type="date" name="weighInDate" value="${esc(a.weighInDate || '')}"></label>
        <button type="submit">Lagre</button>
      </form>
      <section class="card"><h3>Status</h3>${status}</section>
      <section class="card"><h3>Kroppsvekt (siste 30 registreringer)</h3>${chart(entries, 'kg')}</section>`;
  }

  function viewUke() {
    const d = today();
    const weekStart = weekStartOf(d);
    const weekKeys = PC.dayRange(d, 7);
    const weekSessions = state.sessions.filter((s) => weekKeys.includes(s.date));
    const weekCheckins = state.checkins.filter((c) => weekKeys.includes(c.date));
    const S = PC.computeState(state, d);
    const readinessVals = S.readinessTrend.slice(-7).map((p) => p.y).filter((v) => v != null);
    const avgReady = readinessVals.length ? readinessVals.reduce((a, b) => a + b, 0) / readinessVals.length : null;
    const weekLoad = weekSessions.reduce((a, s) => a + PC.sessionLoad(s), 0);
    const existing = state.reviews.find((r) => r.weekStart === weekStart) || {};
    const ratings = existing.ratings || {};
    const history = sortDesc(state.reviews, 'weekStart').slice(0, 8);
    return `
      <section><h2>Ukeoppfølging</h2>
      <p class="lead">Ukens trenerdialog. Oppsummeringen under er beregnet fra registreringene.</p></section>
      <section class="card">
        <h3>Ukens data (${esc(weekKeys[0])} – ${esc(d)})</h3>
        <p>Økter: ${weekSessions.length} · total belastning: ${fmt(weekLoad, 0)} · innsjekker: ${weekCheckins.length}/7</p>
        <p>Gjennomsnittlig beredskap: ${avgReady == null ? '–' : fmt(avgReady, 0) + '/100'} · aktive skader: ${S.activeInjuries.length}</p>
      </section>
      <form class="card" data-form="review">
        <h3>Vurdering for uke fra ${esc(weekStart)}</h3>
        ${RATING_ITEMS.map(([k, label]) => `<label>${esc(label)} <small>1–10</small>
          <input type="number" min="1" max="10" name="r_${k}" value="${esc(ratings[k] ?? '')}"></label>`).join('')}
        <label class="full">Høydepunkter <textarea name="highlights">${esc(existing.highlights || '')}</textarea></label>
        <label class="full">Utfordringer <textarea name="problems">${esc(existing.problems || '')}</textarea></label>
        <label class="full">Fokus neste uke <textarea name="nextFocus">${esc(existing.nextFocus || '')}</textarea></label>
        <label class="full">Trenerens tilbakemelding <textarea name="coachNote">${esc(existing.coachNote || '')}</textarea></label>
        <input type="hidden" name="weekStart" value="${esc(weekStart)}">
        <button type="submit">Lagre ukeoppfølging</button>
      </form>
      <section class="card"><h3>Tidligere uker</h3>
        ${history.length ? history.map((r) => `<details><summary>Uke fra ${esc(r.weekStart)}</summary>
          <p>Fokus: ${esc(r.nextFocus || '–')}</p>
          <p>Høydepunkter: ${esc(r.highlights || '–')}</p>
          <p>Utfordringer: ${esc(r.problems || '–')}</p>
          <p>Tilbakemelding: ${esc(r.coachNote || '–')}</p>
          <button class="ghost small danger" data-action="del" data-coll="reviews" data-id="${esc(r.id)}">Slett</button>
        </details>`).join('') : '<p class="muted">Ingen tidligere uker.</p>'}
      </section>`;
  }

  function viewPlan() {
    const a = state.athlete;
    const rows = PC.PHASES.map((p) => `<tr class="${p.id === a.phase ? 'current' : ''}">
      <td><strong>${esc(p.label)}</strong></td><td>${esc(p.focus)}</td><td>${esc(p.intensity)}</td><td>${esc(p.volume)}</td>
      <td class="num">${fmt(p.acwr[0])}–${fmt(p.acwr[1])}</td></tr>`).join('');
    return `
      <section><h2>Plan og profil</h2></section>
      <form class="card" data-form="athlete">
        <h3>Utøver</h3>
        <label>Navn <input name="name" value="${esc(a.name)}"></label>
        <label>Idrett <select name="sport">${optionList(Object.fromEntries(Object.entries(PC.SPORTS).map(([k, v]) => [k, v.label])), a.sport)}</select></label>
        <label>Aktiv fase <select name="phase">${optionList(Object.fromEntries(PC.PHASES.map((p) => [p.id, p.label])), a.phase)}</select></label>
        <button type="submit">Lagre profil</button>
      </form>
      <section class="card">
        <h3>Periodisering (veiledende)</h3>
        <table><thead><tr><th>Fase</th><th>Fokus</th><th>Intensitet</th><th>Volum</th><th class="num">ACWR</th></tr></thead>
        <tbody>${rows}</tbody></table>
      </section>
      <details open>
        <summary>Oppfølgingssyklus og kilder</summary>
        <ul>
          <li><strong>Daglig:</strong> innsjekk (søvn, energi, ømhet, humør, stress, smerte) og trafikklys før økt.</li>
          <li><strong>Etter hver økt:</strong> session-RPE og varighet, samt sprinter eller runder i kamp og sparring.</li>
          <li><strong>Ukentlig:</strong> ukeoppfølging med trener. Se belastning, ACWR, monotoni og beredskapstrend.</li>
          <li><strong>Hver 4.–6. uke:</strong> testbatteri (CMJ, sprint, Yo-Yo, styrke, Nordic). Sammenlign med forrige test.</li>
          <li><strong>Kilder for bakgrunn:</strong> Issurin (2010) om blokkperiodisering; Bompa &amp; Haff (2009) Periodization;
            Haff &amp; Triplett (2016) NSCA Essentials; Foster et al. (2001) session-RPE; Gabbett (2016) belastning og skadeforebygging;
            Impellizzeri et al. (2020) om ACWR-tolkning; Hooper &amp; Mackinnon (1995) wellness-skåring;
            Kellmann et al. (2018) om restitusjon i idrett; Halson (2014) om søvn hos eliteutøvere;
            Bosquet et al. (2007) om taper; Bangsbo et al. (2006) om fysiske krav i fotball;
            Reale et al. (2017) om vektkutt i kampsport.</li>
        </ul>
        <p class="muted">Referansene brukes som bakgrunn for modell og terskler. Verifiser før formell bruk, og tilpass til utøver og fagmiljø.</p>
      </details>`;
  }

  function viewData() {
    return `
      <section><h2>Data</h2>
      <p class="lead">Dataene ligger i denne nettleseren. Eksporter jevnlig som sikkerhetskopi. Helsedata er sensitive: behandle filer deretter.</p></section>
      <section class="card">
        <h3>Oversikt</h3>
        <p>${state.sessions.length} økter · ${state.checkins.length} innsjekker · ${state.tests.length} tester · ${state.goals.length} mål · ${state.injuries.length} skader · ${state.reviews.length} ukeoppfølginger</p>
        <div class="row-actions">
          <button data-action="export">Eksporter JSON</button>
          <label class="btn ghost" style="display:inline-block">Importer JSON <input type="file" accept="application/json" data-change="import" hidden></label>
        </div>
      </section>
      <section class="card">
        <h3>Demo og tilbakestilling</h3>
        <p class="muted">Demodata er fiktiv og overskriver gjeldende data.</p>
        <div class="row-actions">
          <button class="ghost" data-action="demo">Last inn demodata</button>
          <button class="ghost danger" data-action="reset">Slett alle lokale data</button>
        </div>
      </section>`;
  }

  const VIEWS = { idag: viewIdag, innsjekk: viewInnsjekk, okter: viewOkter, tester: viewTester, mal: viewMal, vekt: viewVekt, uke: viewUke, plan: viewPlan, data: viewData };

  // ---------- Skjemahandlere ----------

  const FORMS = {
    checkin(fd) {
      const date = fd.get('date');
      if (!date) return ['Velg dato', true];
      const prev = state.checkins.find((c) => c.date === date) || {};
      const pain = [];
      for (const [k, v] of fd.entries()) {
        if (!k.startsWith('pain__')) continue;
        const inj = state.injuries.find((i) => i.id === k.slice(6));
        const score = numOrNull(v);
        if (inj && score != null) pain.push({ area: inj.area, score });
      }
      const other = numOrNull(fd.get('painOtherScore'));
      if (other != null && fd.get('painOther')) pain.push({ area: String(fd.get('painOther')), score: other });
      const c = {
        id: prev.id || uid(), date,
        sleepHours: numOrNull(fd.get('sleepHours')),
        sleepQuality: numOrNull(fd.get('sleepQuality')),
        fatigue: numOrNull(fd.get('fatigue')),
        soreness: numOrNull(fd.get('soreness')),
        mood: numOrNull(fd.get('mood')),
        stress: numOrNull(fd.get('stress')),
        hrv: numOrNull(fd.get('hrv')),
        bodyMassKg: numOrNull(fd.get('bodyMassKg')),
        pain,
        note: String(fd.get('note') || ''),
      };
      state.checkins = state.checkins.filter((x) => x.date !== date).concat(c);
      return ['Innsjekk lagret'];
    },
    session(fd) {
      const minutes = numOrNull(fd.get('minutes'));
      if (!minutes || minutes <= 0) return ['Varighet må være over 0', true];
      const s = {
        id: uid(), date: fd.get('date'), type: fd.get('type'),
        minutes, rpe: numOrNull(fd.get('rpe')) ?? 0, note: String(fd.get('note') || ''),
      };
      const sprints = numOrNull(fd.get('sprints'));
      const rounds = numOrNull(fd.get('rounds'));
      if (sprints != null) s.sprints = sprints;
      if (rounds != null) s.rounds = rounds;
      state.sessions.push(s);
      return [`Økt lagret (belastning ${fmt(PC.sessionLoad(s), 0)})`];
    },
    test(fd) {
      const value = numOrNull(fd.get('value'));
      if (value == null) return ['Ugyldig verdi', true];
      state.tests.push({ id: uid(), date: fd.get('date'), test: fd.get('test'), value, note: String(fd.get('note') || '') });
      return ['Test lagret'];
    },
    goal(fd) {
      const text = String(fd.get('text') || '').trim();
      if (!text) return ['Skriv et mål', true];
      state.goals.push({ id: uid(), text, kind: fd.get('kind'), due: fd.get('due') || null, done: false });
      return ['Mål lagt til'];
    },
    injury(fd) {
      const area = String(fd.get('area') || '').trim();
      if (!area) return ['Oppgi område', true];
      state.injuries.push({
        id: uid(), area,
        severity: numOrNull(fd.get('severity')) ?? 0,
        startDate: fd.get('startDate') || today(),
        status: fd.get('status'),
        note: String(fd.get('note') || ''),
      });
      return ['Skade registrert'];
    },
    weight(fd) {
      state.athlete.targetWeightKg = numOrNull(fd.get('targetWeightKg'));
      state.athlete.weighInDate = fd.get('weighInDate') || null;
      return ['Vektmål lagret'];
    },
    review(fd) {
      const weekStart = fd.get('weekStart');
      const ratings = {};
      for (const [k] of RATING_ITEMS) {
        const v = numOrNull(fd.get('r_' + k));
        if (v != null) ratings[k] = Math.min(10, Math.max(1, v));
      }
      const review = {
        id: state.reviews.find((r) => r.weekStart === weekStart)?.id || uid(),
        weekStart, ratings,
        highlights: String(fd.get('highlights') || ''),
        problems: String(fd.get('problems') || ''),
        nextFocus: String(fd.get('nextFocus') || ''),
        coachNote: String(fd.get('coachNote') || ''),
      };
      state.reviews = state.reviews.filter((r) => r.weekStart !== weekStart).concat(review);
      return ['Ukeoppfølging lagret'];
    },
    athlete(fd) {
      state.athlete.name = String(fd.get('name') || '').trim();
      state.athlete.sport = fd.get('sport') || 'fotball';
      state.athlete.phase = fd.get('phase') || 'akkumulering';
      return ['Profil lagret'];
    },
  };

  // ---------- Handlinger ----------

  function exportJson() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-coach-${today()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    flash = ['Eksport startet'];
  }

  function importJson(file) {
    file.text().then((txt) => {
      const obj = JSON.parse(txt);
      if (!obj || obj.version !== 1 || !Array.isArray(obj.sessions) || !Array.isArray(obj.checkins)) {
        throw new Error('Ugyldig format');
      }
      if (!confirm('Erstatte gjeldende data med filen?')) return;
      state = normalize(obj);
      save();
      flash = ['Data importert'];
      render();
    }).catch(() => {
      flash = ['Kunne ikke importere: ugyldig fil', true];
      render();
    });
  }

  document.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
      e.preventDefault();
      tab = tabBtn.dataset.tab;
      flash = null;
      render();
      return;
    }
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;
    if (action === 'export') return exportJson();
    if (action === 'goal') {
      const g = state.goals.find((x) => x.id === btn.dataset.id);
      if (g) g.done = btn.checked;
    } else if (action === 'del') {
      if (!confirm('Slette denne posten?')) return;
      const coll = btn.dataset.coll;
      state[coll] = state[coll].filter((x) => x.id !== btn.dataset.id);
    } else if (action === 'demo') {
      if (!confirm('Erstatte gjeldende data med demodata?')) return;
      state = normalize(PC.makeDemo(today()));
      flash = ['Demodata lastet inn'];
    } else if (action === 'reset') {
      if (!confirm('Slette ALLE lokale data? Dette kan ikke angres.')) return;
      state = emptyState();
      flash = ['Data slettet'];
    } else {
      return;
    }
    save();
    render();
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.change === 'injstatus') {
      const inj = state.injuries.find((x) => x.id === t.dataset.id);
      if (inj) inj.status = t.value;
    } else if (t.dataset.change === 'import' && t.files && t.files[0]) {
      importJson(t.files[0]);
      t.value = '';
      return;
    } else {
      return;
    }
    save();
    render();
  });

  document.addEventListener('submit', (e) => {
    const name = e.target.dataset.form;
    if (!name || !FORMS[name]) return;
    e.preventDefault();
    const [msg, isError] = FORMS[name](new FormData(e.target));
    if (isError) {
      flash = [msg, true];
    } else {
      save();
      flash = [msg];
    }
    tab = name === 'checkin' ? 'innsjekk'
      : name === 'session' ? 'okter'
      : name === 'test' ? 'tester'
      : name === 'goal' || name === 'injury' ? 'mal'
      : name === 'weight' ? 'vekt'
      : name === 'review' ? 'uke'
      : name === 'athlete' ? 'plan'
      : tab;
    render();
  });

  // ---------- Rendering ----------

  function render() {
    $('#nav').innerHTML = TABS.map(([id, label]) =>
      `<button data-tab="${id}" class="${id === tab ? 'on' : ''}" ${id === tab ? 'aria-current="page"' : ''}>${esc(label)}</button>`).join('');
    $('#athlete-label').textContent = state.athlete.name ? `· ${state.athlete.name}` : '';
    const flashHtml = flash ? `<div class="flash${flash[1] ? ' warn' : ''}" role="status">${esc(flash[0])}</div>` : '';
    $('#main').innerHTML = flashHtml + VIEWS[tab]();
  }

  render();
})();
