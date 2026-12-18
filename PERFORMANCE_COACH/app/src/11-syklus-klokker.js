  // ---------- Syklus: oppsett, fase, råd, kalender og symptomer ----------
  // Slås på med et kort oppsett (siste mens, menslengde, sykluslengde). Deretter viser siden fase og råd for
  // trening, kropp, mat og humør, en kalender med logget og forventet mens, og daglig logg av blødning og symptomer.
  // Syklusdata deles aldri med trenere.
  const FLOW = ['Ingen', 'Lett', 'Middels', 'Kraftig'];
  let cycMonth = null;
  const cycleOpts = () => ({ cycleLen: state.athlete.cycleLen, periodLen: state.athlete.periodLen });
  const hormonal = () => ['piller', 'spiral'].includes(state.athlete.cycleHormonal);

  function cycleSetupHtml() {
    const a = state.athlete;
    const last = (state.periods || []).slice().sort((x, y) => y.start.localeCompare(x.start))[0];
    const pl = a.periodLen || 5, cl = a.cycleLen || 28;
    const stepper = (k, v, lo, hi) => `<div class="stepper sm"><button type="button" data-cyc-step="${k}" data-d="-1" data-lo="${lo}" data-hi="${hi}" aria-label="Færre">−</button>
      <label class="cyc-val"><input type="number" inputmode="numeric" name="${k}" min="${lo}" max="${hi}" value="${v}" aria-label="${esc(tr('dager'))}"><span>${esc(tr('dager'))}</span></label>
      <button type="button" data-cyc-step="${k}" data-d="1" data-lo="${lo}" data-hi="${hi}" aria-label="Flere">+</button></div>`;
    return `<form data-form="cycle-setup" novalidate>
      <p class="muted small" style="margin-top:0">Tre raske spørsmål, så regner appen ut syklusdag, fase og når neste mens kommer. Alt kan endres senere.</p>
      <div class="field"><span>Første dag av siste mens</span>
        <input type="date" name="start" required max="${today()}" min="${PC.addDays(today(), -90)}" value="${esc(last ? last.start : '')}"></div>
      <div class="field"><span>Hvor mange dager varer mensen vanligvis?</span>${stepper('periodLen', pl, 1, 99)}</div>
      <div class="field"><span>Hvor lang er syklusen din? (fra én mens starter til neste)</span>${stepper('cycleLen', cl, 15, 99)}
        <label class="checkrow"><input type="checkbox" name="unsure" value="1" ${a.cycleLen ? '' : 'checked'}> Vet ikke, bruk 28 dager til appen har lært</label></div>
      <div class="field"><span>Bruker du hormonell prevensjon?</span>
        ${ownSelect('hormonal', { nei: 'Nei', piller: 'Ja: p-piller, plaster eller ring', spiral: 'Ja: hormonspiral, p-stav eller sprøyte', '': 'Vil ikke oppgi' }, a.cycleHormonal == null ? 'nei' : a.cycleHormonal)}
        <small>Med hormonell prevensjon er eggløsning og faser mindre forutsigbare. Appen viser da blødning, symptomer og prognose for neste blødning.</small></div>
      <button class="btn block" type="submit">${cycleOn() ? 'Lagre' : 'Start syklusoppfølging'}</button>
      <label class="checkrow"><input type="checkbox" name="share" value="1" ${a.cycleShare ? 'checked' : ''}> Del syklusen med treneren min</label>
      <p class="muted small" style="margin-bottom:0">Deler du, ser treneren fase, syklusdag og når neste mens kommer, så treningen kan tilpasses. Symptomer og logg deles aldri. Du kan slå det av når som helst.</p>
      <button type="button" class="btn ghost block" style="margin-top:12px" data-open-sheet="meno-setup">Har du ikke mens lenger? Velg overgangsalder</button></form>`;
  }

  // Egne symptomer: vises som valgte knapper (trykk igjen for å fjerne), pluss «Annet, skriv selv».
  let symOwn = null;
  function symOwnHtml(kind, d, sym, known) {
    const k = new Set(known.map((x) => x[0]));
    const act = kind === 'meno' ? 'meno-sym' : 'cyc-sym';
    const mine = (sym || []).filter((x) => !k.has(x)).map((x) => `<button type="button" class="chip" data-action="${act}" data-date="${d}" data-id="${esc(x)}" aria-pressed="true">${esc(x)}</button>`).join('');
    const open = symOwn && symOwn.kind === kind && symOwn.date === d;
    return mine + (open
      ? `<span class="sym-own"><input type="text" class="own-in" data-sym-own="${kind}" data-date="${d}" maxlength="40" placeholder="Skriv symptomet" aria-label="Eget symptom"><button type="button" class="btn small" data-action="sym-own-add" data-kind="${kind}" data-date="${d}">Legg til</button></span>`
      : `<button type="button" class="chip ghost-chip" data-action="sym-own" data-kind="${kind}" data-date="${d}">＋ Annet, skriv selv</button>`);
  }
  function cycleLogFor(d) { return (state.cycleLog || {})[d] || { flow: 0, sym: [] }; }
  function cycleLogHtml(d) {
    const L = cycleLogFor(d);
    return `<div class="seg seg4 cyc-flow" role="group" aria-label="Blødning">${FLOW.map((l, i) => `<button type="button" data-action="cyc-flow" data-date="${d}" data-id="${i}" aria-pressed="${(L.flow || 0) === i}">${esc(l)}</button>`).join('')}</div>
      <div class="chips cyc-sym">${PC.CYCLE_SYMPTOMS.map(([k, l]) => `<button type="button" class="chip" data-action="cyc-sym" data-date="${d}" data-id="${k}" aria-pressed="${(L.sym || []).includes(k)}">${esc(l)}</button>`).join('')}${symOwnHtml('cyc', d, L.sym, PC.CYCLE_SYMPTOMS)}</div>`;
  }

  function cycleDayHtml(d) {
    if (d > today()) {
      const st = PC.cycleDays(state.periods, d, d, today(), cycleOpts())[d];
      return `<p>${st === 'mens-ventet' ? 'Mensen ventes rundt denne dagen.' : st === 'egg-ventet' && !hormonal() ? 'Eggløsning ventes rundt denne dagen.' : 'Ingen prognose for denne dagen.'}</p>
        <p class="muted small">Prognosen blir mer presis for hver mens du logger.</p>`;
    }
    const inPeriod = (() => { const p = mensFor(d); return p && (!p.end || d <= p.end) ? p : null; })();
    return `<h4 class="sec" style="margin-top:0">Blødning</h4>${cycleLogHtml(d)}
      <div class="row" style="gap:8px;margin-top:14px">
        ${inPeriod && inPeriod.start !== d ? `<button class="btn ghost" style="flex:1" data-action="cyc-end" data-date="${d}" data-id="${esc(inPeriod.start)}">Mensen sluttet denne dagen</button>` : ''}
        ${inPeriod ? (inPeriod.start === d ? `<button class="btn ghost danger" style="flex:1" data-action="cycle-del" data-id="${esc(d)}">Fjern mensstart</button>` : '')
          : `<button class="btn" style="flex:1" data-action="cyc-start" data-date="${d}">Mensen startet denne dagen</button>`}</div>`;
  }

  function cycleCal() {
    const t = today();
    const m = cycMonth || t.slice(0, 8) + '01';
    const d0 = new Date(m + 'T12:00:00');
    const n = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
    const last = m.slice(0, 8) + String(n).padStart(2, '0');
    const st = PC.cycleDays(state.periods, m, last, t, cycleOpts());
    const lead = (d0.getDay() + 6) % 7;
    const cells = Array.from({ length: lead }, () => '<span></span>').join('') + Array.from({ length: n }, (_, i) => {
      const d = m.slice(0, 8) + String(i + 1).padStart(2, '0');
      let k = st[d] || '';
      if (hormonal() && (k === 'egg' || k === 'egg-ventet')) k = '';
      const L = (state.cycleLog || {})[d];
      return `<button type="button" class="cd ${k} ${d === t ? 'today' : ''} ${L && (L.flow || (L.sym && L.sym.length)) ? 'logged' : ''}" data-open-sheet="cycle-day" data-id="${d}" aria-label="${esc(shortDate(d, { day: 'numeric', month: 'long' }))}">${i + 1}</button>`;
    }).join('');
    return `<section class="card ccal">
      <div class="ccal-h"><button class="iconbtn" data-action="cyc-month" data-id="-1" aria-label="Forrige måned">‹</button>
        <b>${esc(d0.toLocaleDateString(LOC, { month: 'long', year: 'numeric' }))}</b>
        <button class="iconbtn" data-action="cyc-month" data-id="1" aria-label="Neste måned">›</button></div>
      <div class="ccal-g">${DAY_NAMES.map((x) => `<span class="cw">${esc(tr(x).slice(0, 2))}</span>`).join('')}${cells}</div>
      <div class="cyc-legend"><span><i class="k-mens"></i>${esc(tr('Mens'))}</span><span><i class="k-mv"></i>${esc(tr('Forventet mens'))}</span>${hormonal() ? '' : `<span><i class="k-egg"></i>${esc(tr('Eggløsning (ca.)'))}</span>`}<span><i class="k-log"></i>${esc(tr('Logget'))}</span></div>
      <p class="muted small" style="margin:6px 0 0">Trykk på en dag for å logge blødning og symptomer.</p></section>`;
  }

  // Vanligste symptomer per fase, fra loggen.
  function cycleInsights(c) {
    const log = state.cycleLog || {};
    const byPhase = {};
    const sorted = (state.periods || []).map((p) => p.start).sort();
    for (const [d, L] of Object.entries(log)) {
      if (!L.sym || !L.sym.length) continue;
      const start = sorted.filter((x) => x <= d).pop();
      if (!start) continue;
      const info = PC.cycleInfo(state.periods, d, cycleOpts());
      if (!info) continue;
      const ph = info.phase;
      byPhase[ph] = byPhase[ph] || {};
      for (const k of L.sym) byPhase[ph][k] = (byPhase[ph][k] || 0) + 1;
    }
    const name = Object.fromEntries(PC.CYCLE_SYMPTOMS);
    const rows = Object.entries(byPhase).map(([ph, cnt]) => {
      const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => name[k] || k).join(', ');
      return `<div class="kv"><span>${esc(tr(PC.CYCLE_PHASES[ph].label))}</span><b>${esc(top)}</b></div>`;
    }).join('');
    const avg = c.lengths.length ? Math.round(c.lengths.reduce((a, b) => a + b, 0) / c.lengths.length) : null;
    return `<section class="card">
      <div class="kv"><span>Syklus</span><b>${avg ? `${avg} ${tr('dager')} (${c.lengths.length} ${tr(c.lengths.length === 1 ? 'syklus' : 'sykluser')})` : `${c.length} ${tr('dager')} · ${tr('fra oppsettet')}`}</b></div>
      ${c.lengths.length >= 2 ? `<div class="kv"><span>Variasjon</span><b>${Math.min(...c.lengths)}–${Math.max(...c.lengths)} ${tr('dager')}</b></div>` : ''}
      <div class="kv"><span>Mens</span><b>${c.periodLen} ${tr('dager')}</b></div>
      ${c.unusual ? `<p class="muted small" style="margin:8px 0 0">${esc(tr('Syklus over 35 dager eller mens over 7 dager er lengre enn vanlig. Ta det gjerne opp med lege, særlig hvis det er nytt for deg.'))}</p>` : ''}
      ${rows ? `<h4 class="sec" style="margin-top:12px">Det du ofte merker</h4>${rows}` : '<p class="muted small" style="margin:8px 0 0">Logg symptomer noen dager, så ser du hva som går igjen i hver fase.</p>'}</section>`;
  }

  // ---------- Overgangsalder ----------
  // For kvinner som ikke har mens lenger: råd i stedet for faser, råd etter alder og hormonbehandling,
  // og en daglig symptomlogg som gir råd for det som går igjen. Deles med coach bare ved avkrysning.
  function menoAge() { const by = Number(state.athlete.birthYear); return by > 1900 ? Number(today().slice(0, 4)) - by : null; }
  function menoSetupHtml() {
    const a = state.athlete;
    return `<form data-form="meno-setup" novalidate>
      <p class="muted small" style="margin-top:0">For deg som ikke har mens lenger. Du får råd om trening, kropp, mat, søvn og hormoner, tilpasset alderen din.</p>
      <div class="field"><span>Når hadde du mens sist?</span>
        ${ownSelect('stage', { nylig: tr('For under ett år siden'), etter: tr('For mer enn ett år siden'), ukjent: tr('Vet ikke') }, a.menoStageOwn || a.menoStage || 'etter')}</div>
      ${a.birthYear ? '' : `<div class="field"><span>Fødselsår</span><input type="number" name="birthYear" inputmode="numeric" min="1920" max="${new Date().getFullYear() - 25}" placeholder="1970"><small>Brukes til råd som passer alderen din.</small></div>`}
      <div class="field"><span>Bruker du hormonbehandling (østrogen)?</span>
        ${ownSelect('hrt', { nei: tr('Nei'), ja: tr('Ja: tabletter, plaster, gel eller spray'), '': tr('Vil ikke oppgi') }, a.menoHrt == null ? 'nei' : a.menoHrt)}</div>
      <button class="btn block" type="submit">${menoOn() ? 'Lagre' : 'Start'}</button>
      <label class="checkrow"><input type="checkbox" name="share" value="1" ${a.cycleShare ? 'checked' : ''}> Del med treneren min</label>
      <p class="muted small" style="margin-bottom:0">Deler du, ser treneren at du er i eller etter overgangsalderen, og hva det betyr for treningen. Symptomer deles aldri.</p></form>`;
  }
  function menoLogHtml(d) {
    const L = (state.menoLog || {})[d] || { sym: [] };
    return `<div class="chips cyc-sym">${PC.MENO_SYMPTOMS.map(([k, l]) => `<button type="button" class="chip" data-action="meno-sym" data-date="${d}" data-id="${k}" aria-pressed="${(L.sym || []).includes(k)}">${esc(tr(l))}</button>`).join('')}${symOwnHtml('meno', d, L.sym, PC.MENO_SYMPTOMS)}</div>`;
  }
  function menoMiniHtml() {
    const st = PC.MENO_STAGES[state.athlete.menoStage] || PC.MENO_STAGES.ukjent;
    const top = PC.menoSummary(state.menoLog, today(), 14).top[0];
    return `<button class="card tap cyc-mini" data-sub="syklus"><span class="cm-day" aria-hidden="true">${glyph('moon')}</span>
      <span style="flex:1;min-width:0"><b>${esc(tr(st.label))}</b><span class="muted small">${top ? `${esc(tr('Mest plaget av'))} ${esc(tr(top.label).toLowerCase())}` : esc(tr('Logg hvordan du har det i dag'))}</span></span><span class="chev">›</span></button>`;
  }
  function viewOvergang() {
    const a = state.athlete;
    const st = PC.MENO_STAGES[a.menoStage] || PC.MENO_STAGES.ukjent;
    const G = PC.MENO_GUIDE;
    const sum = PC.menoSummary(state.menoLog, today(), 30);
    const tips = PC.menoTips({ age: menoAge(), stage: a.menoStage, hrt: a.menoHrt });
    const tile = (ic, t, x) => `<div class="cg-tile"><span class="cg-ic" aria-hidden="true">${glyph(ic)}</span><b>${esc(tr(t))}</b><p>${esc(tr(x))}</p></div>`;
    const tip = (t) => `<div class="meno-tip${t.warn ? ' warn' : ''}"><b>${esc(tr(t.title))}</b><p>${esc(tr(t.text))}</p></div>`;
    const age = menoAge();
    return `${subHead('Overgangsalder')}
      <section class="card cycle-card meno-card"><div class="meno-top"><span class="meno-ic" aria-hidden="true">${glyph('moon')}</span><div>
        <div class="cc-l">${esc(tr(st.label))}</div>
        <div class="muted small">${age ? `${age} ${esc(tr('år'))}` : ''}${age && a.menoHrt === 'ja' ? ' · ' : ''}${a.menoHrt === 'ja' ? esc(tr('Hormonbehandling')) : ''}</div></div></div>
        <p class="small" style="margin:10px 0 0">${esc(tr(st.note))}</p></section>
      <h2>${esc(tr('Råd for deg'))}</h2>
      <div class="cg-grid">${tile('strength', 'Trening', G.train)}${tile('body', 'Kropp', G.body)}${tile('food', 'Mat', G.food)}${tile('sleep', 'Søvn', G.sleep)}${tile('mood', 'Humør', G.mood)}${tile('hormone', 'Hormoner', G.hormones)}</div>
      <h2>${esc(tr('Alder og hormoner'))}</h2>
      <section class="card meno-tips">${tips.map(tip).join('')}</section>
      <h2>${esc(tr('I dag'))}</h2>
      <section class="card"><p class="muted small" style="margin-top:0">Hva kjenner du i dag? Trykk på det som passer.</p>${menoLogHtml(today())}</section>
      <h2>${esc(tr('Det du ofte merker'))}</h2>
      <section class="card meno-tips">${sum.top.length ? sum.top.map((x) => `<div class="meno-tip"><b>${esc(tr(x.label))} · ${x.days} ${esc(tr(x.days === 1 ? 'dag' : 'dager'))}</b><p>${esc(tr(x.tip))}</p></div>`).join('')
        + '<p class="muted small" style="margin:8px 0 0">Siste 30 dager.</p>'
        : '<p class="muted small" style="margin:0">Logg symptomer noen dager, så får du råd for det som går igjen.</p>'}</section>
      <div class="list" style="margin-top:18px">
        <button class="setting" data-open-sheet="meno-setup"><span>Endre oppsett</span><span>›</span></button>
        <label class="setting"><span>Del med treneren min</span><input type="checkbox" class="switch" data-cycle-share ${a.cycleShare ? 'checked' : ''}></label>
        <button class="setting" data-open-sheet="cycle-setup"><span>Har mens igjen? Bytt til syklus</span><span>›</span></button>
        <button class="setting" data-action="cycle-off" style="color:var(--red)"><span>Slå av</span><span></span></button></div>
      <p class="muted small" style="margin-top:12px">${a.cycleShare ? 'Treneren din ser at du er i eller etter overgangsalderen, og råd for treningen. Symptomer deles ikke.' : 'Dette deles ikke med trenere.'} Rådene er generelle og erstatter ikke lege.</p>`;
  }

  function viewSyklus() {
    if (menoOn()) return viewOvergang();
    if (!cycleOn()) {
      return `${subHead('Syklus')}
        <section class="card"><h3>Følg syklusen sammen med treningen</h3>
          <p class="muted small">Se hvilken fase du er i, hva den betyr for trening, kropp, mat og humør, og når neste mens kommer.</p>
          <button class="btn block" data-open-sheet="cycle-setup">Sett opp</button></section>
        <section class="card"><h3>Har du ikke mens lenger?</h3>
          <p class="muted small">Få råd om trening, kropp, mat, søvn og hormoner i og etter overgangsalderen, tilpasset alderen din.</p>
          <button class="btn ghost block" data-open-sheet="meno-setup">Velg overgangsalder</button></section>`;
    }
    const c = cycleNow();
    if (!c) return `${subHead('Syklus')}<section class="card"><p>Legg inn første dag av siste mens for å komme i gang.</p><button class="btn block" data-open-sheet="cycle-setup">Sett opp</button></section>`;
    const g = PC.CYCLE_GUIDE[c.phase];
    const list = (state.periods || []).slice().sort((a, b) => b.start.localeCompare(a.start));
    const open = list[0] && !list[0].end && mensFor(today()) === list[0] ? list[0] : null;
    const tile = (ic, t, x) => `<div class="cg-tile"><span class="cg-ic" aria-hidden="true">${glyph(ic)}</span><b>${esc(tr(t))}</b><p>${esc(tr(x))}</p></div>`;
    return `${subHead('Syklus')}
      <section class="card cycle-card">
        <div class="cycle-top">${cycleRing(c)}<div><div class="cc-l">${esc(tr(hormonal() && c.phase !== 'mens' && c.phase !== 'sen' ? 'Mellom blødninger' : c.label))}</div>
          <div class="cyc-next">${c.daysToNext > 0 ? `${esc(tr('Neste mens om'))} <b>${c.daysToNext}</b> ${esc(tr(c.daysToNext === 1 ? 'dag' : 'dager'))}` : c.daysToNext === 0 ? esc(tr('Mensen ventes i dag')) : esc(tr('Mensen er forsinket'))}</div>
          <p class="small" style="margin:6px 0 0">${esc(tr(c.note))}</p></div></div>
        <div class="cyc-legend"><span><i class="c-mens"></i>${esc(tr('Mens'))}</span><span><i class="c-fol"></i>${esc(tr('Follikulær'))}</span><span><i class="c-ov"></i>${esc(tr('Eggløsning'))}</span><span><i class="c-lut"></i>${esc(tr('Luteal'))}</span></div>
        <div class="row" style="gap:8px;margin-top:10px">
          ${open ? `<button type="button" class="btn ghost" style="flex:1" data-action="cyc-end" data-date="${today()}" data-id="${esc(open.start)}">Mensen sluttet i dag</button>`
            : `<button type="button" class="btn" style="flex:1" data-action="cyc-start" data-date="${today()}">Mensen startet i dag</button>`}</div>
      </section>
      <h2>${esc(tr('I denne fasen'))}</h2>
      <div class="cg-grid">${tile('run', 'Trening', g.train)}${tile('temp', 'Kropp', g.body)}${tile('food', 'Mat', g.food)}${tile('mood', 'Humør', g.mood)}</div>
      <h2>${esc(tr('I dag'))}</h2>
      <section class="card">${cycleLogHtml(today())}</section>
      <h2>${esc(tr('Kalender'))}</h2>
      ${cycleCal()}
      <h2>${esc(tr('Innsikt'))}</h2>
      ${cycleInsights(c)}
      ${list.length ? `<h2>${esc(tr('Tidligere mens'))}</h2><div class="list">${list.slice(0, 8).map((x) => `<div class="item"><div><div class="t">${esc(shortDate(x.start, { day: 'numeric', month: 'long', year: 'numeric' }))}</div>
        <div class="s">${x.end ? `${PC.daysBetween(x.start, x.end) + 1} ${esc(tr('dager'))}` : esc(tr('Pågår eller ikke avsluttet'))}</div></div>
        <button class="btn small ghost" data-action="cycle-del" data-id="${esc(x.start)}" aria-label="Slett">✕</button></div>`).join('')}</div>` : ''}
      <div class="list" style="margin-top:18px">
        <button class="setting" data-open-sheet="cycle-setup"><span>Endre syklusoppsett</span><span>›</span></button>
        <label class="setting"><span>Del syklusen med treneren min</span><input type="checkbox" class="switch" data-cycle-share ${state.athlete.cycleShare ? 'checked' : ''}></label>
        <button class="setting" data-action="cycle-off" style="color:var(--red)"><span>Slå av syklusoppfølging</span><span></span></button></div>
      <p class="muted small" style="margin-top:12px">${state.athlete.cycleShare ? 'Treneren din ser fase, syklusdag og når neste mens kommer. Symptomer og logg deles ikke.' : 'Syklusen deles ikke med trenere.'} Appen er ikke prevensjon og ikke et medisinsk verktøy.</p>`;
  }

  // Logger blødning for en dag. Første blødning som ikke hører til en logget mens, starter en ny.
  function cycleSetFlow(d, flow) {
    state.cycleLog = Object.assign({}, state.cycleLog);
    const L = Object.assign({ flow: 0, sym: [] }, state.cycleLog[d]);
    L.flow = flow;
    state.cycleLog[d] = L;
    const own = mensFor(d);
    if (flow >= 2 || (flow === 1 && own)) {
      state.periods = (state.periods || []).map((p) => (p === own ? Object.assign({}, p) : p));
      const near = own ? state.periods.find((p) => p.start === own.start) : null;
      // Lang mens (opptil 99 dager): blødning dagen etter forrige blødningsdag forlenger den samme mensen.
      if (near) { if ((near.end && near.end < d) || (!near.end && PC.daysBetween(near.start, d) >= mensWin())) near.end = d; }
      else {
        const after = state.periods.find((p) => PC.daysBetween(d, p.start) > 0 && PC.daysBetween(d, p.start) <= 3);
        if (after) after.start = d; else if (flow >= 2 && !state.periods.some((p) => Math.abs(PC.daysBetween(p.start, d)) < 10)) state.periods.push({ start: d });
      }
    }
    touch();
  }

  // ---------- Klokker og pulsmålere ----------
  // Appen leser fra samlepunktene på telefonen (Apple Helse på iPhone, Health Connect på Android), fra Strava og direkte fra Whoop.
  // Nesten alle klokker deler med minst ett av dem. Ruten under er den sikreste per merke og plattform:
  // 'hub' = slå på deling til Apple Helse / Health Connect i klokkens app, 'strava' = del økter til Strava, 'whoop' = direkte.
  const DEVICES = [
    ['apple', 'Apple Watch', 'Helse', 'hub', null],
    ['garmin', 'Garmin', 'Garmin Connect', 'hub', 'hub'],
    ['polar', 'Polar', 'Polar Flow', 'hub', 'hub'],
    ['samsung', 'Samsung Galaxy Watch', 'Samsung Health', 'strava', 'hub'],
    ['huawei', 'Huawei', 'Huawei Helse', 'hub', 'strava'],
    ['fitbit', 'Fitbit og Pixel Watch', 'Fitbit', 'strava', 'hub'],
    ['suunto', 'Suunto', 'Suunto', 'hub', 'strava'],
    ['coros', 'Coros', 'Coros', 'hub', 'strava'],
    ['oura', 'Oura', 'Oura', 'hub', 'hub'],
    ['amazfit', 'Amazfit og Xiaomi', 'Zepp eller Mi Fitness', 'hub', 'strava'],
    ['wahoo', 'Wahoo', 'Wahoo', 'strava', 'strava'],
    ['whoop', 'Whoop', 'Whoop', 'whoop', 'whoop'],
    ['strap', 'Pulsbelte', '', 'hub', 'hub'],
    ['other', 'Annen klokke', '', 'hub', 'hub'],
  ];
  // iPhone eller Android: i mobilappen vet vi det, på nettet gjetter vi ut fra nettleseren.
  let devPlat = null; // valgt på nettet (iPhone/Android-bryteren i veiviseren)
  function devPlatform() {
    if (isNative()) return Health.ios() ? 'ios' : 'android';
    if (devPlat) return devPlat;
    return /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent || '') ? 'ios' : 'android';
  }
  function devicesHtml() {
    return `<h2 style="margin-top:4px">${esc(tr('Klokke eller pulsmåler'))}</h2>
      <p class="muted small" style="margin:-4px 2px 10px">${esc(tr('Appen virker med alle klokker og pulsmålere. Velg din, så viser vi hvordan.'))}</p>
      <div class="dev-grid">${DEVICES.map(([k, label]) => `<button type="button" class="dev-btn" data-open-sheet="device" data-id="${k}"><span>${esc(tr(label))}</span><span class="chev" aria-hidden="true">›</span></button>`).join('')}</div>`;
  }
  // Knappen som faktisk kobler til, eller en tydelig grunn til at den ikke kan brukes her.
  function devAction(route) {
    if (!token) return `<p class="muted small">${esc(tr('Logg inn for å koble til.'))}</p>`;
    if (route === 'hub') {
      if (Health.enabled()) return `<p class="dev-ok">✓ ${esc(tr('Tilkoblet'))}: ${esc(Health.name())}</p><button class="btn block ghost" data-action="health-refresh">${esc(tr('Hent på nytt'))}</button>`;
      if (Health.supported()) return `<button class="btn block" data-action="health-connect">${esc(tr('Koble til'))} ${esc(Health.name())}</button>`;
      return `<div class="dev-note"><b>${esc(tr('Gjøres i mobilappen'))}</b><p>${esc(tr(devPlatform() === 'ios'
        ? 'Apple Helse kan bare leses av appen på iPhone, ikke fra nettleseren. Åpne Tenata-appen på telefonen og koble til der.'
        : 'Health Connect kan bare leses av appen på Android, ikke fra nettleseren. Åpne Tenata-appen på telefonen og koble til der.'))}</p></div>`;
    }
    const p = route === 'whoop' ? 'whoop' : 'strava';
    const x = (Connect.status || {})[p] || {};
    if (x.connected) return `<p class="dev-ok">✓ ${esc(tr('Tilkoblet'))}: ${p === 'whoop' ? 'Whoop' : 'Strava'}</p>`;
    if (x.configured === false) return `<div class="dev-note"><p>${esc(tr(p === 'whoop' ? 'Whoop er ikke satt opp på serveren ennå.' : 'Strava er ikke satt opp på serveren ennå.'))}</p></div>`;
    return `<button class="btn block" data-action="connect-start" data-id="${p}">${esc(tr('Koble til'))} ${p === 'whoop' ? 'Whoop' : 'Strava'}</button>`;
  }
  function deviceSheet(id) {
    const d = DEVICES.find((x) => x[0] === id) || DEVICES[DEVICES.length - 1];
    const [k, label, app] = d;
    const plat = devPlatform();
    const route = plat === 'ios' ? d[3] : d[4];
    const hub = plat === 'ios' ? 'Apple Helse' : 'Health Connect';
    const ol = (items) => `<ol class="dev-steps">${items.map((t) => `<li>${t}</li>`).join('')}</ol>`;
    const T = (t) => esc(tr(t));
    // I mobilappen vet vi plattformen; på nettet kan man velge selv.
    let body = isNative() ? '' : `<div class="seg dev-plat">${['ios', 'android'].map((x) => `<button type="button" data-action="dev-plat" data-id="${x}" data-dev="${k}" aria-pressed="${x === plat}">${x === 'ios' ? 'iPhone' : 'Android'}</button>`).join('')}</div>`;
    if (!route) {
      body += `<div class="dev-note"><p>${T('Apple Watch virker bare sammen med iPhone. Bruker du Android, velg klokken du har nå.')}</p></div>`;
      return { title: label, body };
    }
    if (k === 'strap') body += `<p>${T('Et pulsbelte, som Polar H10, Garmin HRM eller Wahoo TICKR, lagrer ikke data selv. Koble beltet til klokken eller treningsappen du bruker under økta. Da kommer pulsen med økta derfra.')}</p>`;
    if (k === 'other') body += `<p>${T('Nesten alle klokker deler data med Apple Helse på iPhone, Health Connect på Android eller Strava. Slå på deling i klokkens egen app.')}</p>`;
    const appName = app ? `<b>${esc(tr(app))}</b>` : T('klokkens app');
    if (route === 'hub') {
      body += ol([
        k === 'apple' ? T('Apple Watch lagrer alt i Helse-appen automatisk. Du trenger ikke gjøre noe der.')
          : `${T('Åpne')} ${appName}. ${T('Gå til innstillinger og slå på deling til')} <b>${hub}</b>.`,
        `${T('Trykk på knappen under og tillat at appen leser søvn, HRV, hvilepuls og økter.')}`,
        T('Ferdig. Nye data hentes automatisk når du åpner appen.'),
      ]);
      if (k === 'garmin' && plat === 'android') body += `<p class="muted small">${T('Deling til Health Connect krever Android 14 eller nyere. Ser du ikke valget i Garmin Connect, bruk Strava.')}</p>`;
      body += devAction('hub');
      if (k !== 'apple') body += `<p class="muted small dev-alt">${T('Vil du bare ha øktene? Strava virker også, også på nettet.')}</p>${devAction('strava')}`;
    } else if (route === 'strava') {
      body += ol([
        `${T('Åpne')} ${appName} ${T('og koble til Strava. Det ligger ofte under «Partnere» eller «Tilkoblede apper».')}`,
        T('Trykk på knappen under og logg inn på Strava.'),
        T('Ferdig. Øktene dine kommer inn med tid, distanse og puls.'),
      ]);
      body += devAction('strava');
      body += `<p class="muted small dev-alt">${T('Strava gir økter, men ikke søvn og HRV. Logg søvnen i innsjekken.')}</p>`;
    } else {
      body += ol([T('Trykk på knappen under og logg inn på Whoop.'), T('Ferdig. Søvn, HRV, hvilepuls og økter hentes automatisk.')]);
      body += devAction('whoop');
    }
    return { title: label, body };
  }

  function sourcesHtml() {
    const st = Connect.status || {};
    const row = (name, desc, right) => `<div class="item src-row"><div style="flex:1;min-width:0"><div class="t">${srcDot(name)}${esc(name)}</div><div class="s">${esc(tr(desc))}</div></div>${right}</div>`;
    const prov = (p, desc) => {
      const x = st[p] || {};
      const right = !token ? `<span class="pill">${esc(tr('Logg inn'))}</span>`
        : x.connected ? `<button class="btn small ghost" data-action="connect-stop" data-id="${p}">${x.broken ? 'Koble til på nytt' : 'Koble fra'}</button>`
        : x.configured === false ? `<span class="pill warn">${esc(tr('Ikke satt opp'))}</span>`
        : `<button class="btn small" data-action="connect-start" data-id="${p}">Koble til</button>`;
      const err = Connect.data && Connect.data[p] && Connect.data[p].error;
      return row(x.label || (p === 'whoop' ? 'Whoop' : 'Strava'), err || (x.broken ? 'Tilgangen er trukket tilbake. Koble til på nytt.' : desc), right);
    };
    return `<div class="list">
      ${Health.supported()
        ? row(Health.name(), 'Søvn, HRV, hvilepuls, oksygenmetning, skritt og økter fra telefonen og klokken.', Health.enabled() ? `<button class="btn small ghost" data-sub="helse">${esc(tr('Innstillinger'))}</button>` : `<button class="btn small" data-action="health-connect">Koble til</button>`)
        : row(devPlatform() === 'ios' ? 'Apple Helse' : 'Health Connect', 'Apple Helse og Health Connect kobles til i mobilappen.', `<button class="btn small ghost" data-open-sheet="device" data-id="${devPlatform() === 'ios' ? 'apple' : 'other'}">${esc(tr('Slik gjør du'))}</button>`)}
      ${prov('whoop', 'Søvn med søvnfaser, HRV, hvilepuls, oksygenmetning, hudtemperatur og økter. Ikke Whoop sine egne poeng (strain og recovery).')}
      ${prov('strava', 'Økter med type, tid, distanse, høydemeter og puls.')}
      ${state.athlete.sex === 'kvinne' ? row(menoOn() ? 'Overgangsalder' : 'Syklus', menoOn() ? 'Råd, symptomer og tips etter alder.' : cycleOn() ? 'Fase, prognose, symptomer og råd.' : 'Følg syklusen sammen med treningen.', cycleOn() ? `<button class="btn small ghost" data-sub="syklus">${esc(tr('Åpne'))}</button>` : `<button class="btn small" data-open-sheet="cycle-setup">${esc(tr('Sett opp'))}</button>`) : ''}
    </div>`;
  }

  function whoopTable(W) {
    const nights = (W.sleep || []).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
    if (!nights.length) return '';
    const rec = new Map((W.recovery || []).map((r) => [r.date, r]));
    const t = (h) => (h == null ? '–' : `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`);
    return `<h2>Søvn og restitusjon</h2><div class="card dtable-wrap"><table class="dtable">
      <thead><tr><th>${esc(tr('Natt'))}</th><th>${esc(tr('Søvn'))}</th><th>${esc(tr('Dyp'))}</th><th>REM</th><th>HRV</th><th>${esc(tr('Puls'))}</th><th>SpO₂</th><th>°C</th></tr></thead>
      <tbody>${nights.map((n) => { const r = rec.get(n.date) || {}; return `<tr><td>${esc(shortDate(n.date, { weekday: 'short', day: 'numeric' }))}</td><td>${t(n.hours)}</td><td>${t(n.deep)}</td><td>${t(n.rem)}</td>
        <td>${r.hrv ?? '–'}</td><td>${r.rhr ?? '–'}</td><td>${r.spo2 != null ? fmt(r.spo2, 1) : '–'}</td><td>${r.skinTemp != null ? fmt(r.skinTemp, 1) : '–'}</td></tr>`; }).join('')}</tbody></table>
      <p class="muted small" style="margin:8px 2px 0">${esc(tr('Fra Whoop. Puls er hvilepuls, °C er hudtemperatur under søvn.'))}</p></div>`;
  }

  function workoutsList() {
    const list = PC.connectWorkouts(connectSrc()).slice(0, 10);
    if (!list.length) return '';
    const used = new Set(state.sessions.map((x) => x.healthId).filter(Boolean));
    return `<h2>Økter</h2><div class="list">${list.map((w) => `<div class="item">
      <div style="flex:1;min-width:0"><div class="t">${srcDot(w.source)}${esc(tr(w.type))}${w.name ? ` <span class="muted">· ${esc(w.name)}</span>` : ''}</div>
        <div class="s">${esc(shortDate(w.date, { weekday: 'short', day: 'numeric', month: 'short' }))} · ${w.minutes} min${w.km ? ' · ' + fmt(w.km, 1) + ' km' : ''}${w.elev ? ' · ' + w.elev + ' hm' : ''}${w.avgHr ? ' · ' + w.avgHr + ' bpm' : ''}</div></div>
      ${used.has(w.id) ? `<span class="pill">${esc(tr('I loggen'))}</span>` : `<button class="btn small" data-action="health-use" data-id="${esc(w.id)}">Legg til</button>`}</div>`).join('')}</div>`;
  }

  function viewKoble() {
    if (!Connect.status && token && !Connect.loading) Connect.load().then(render);
    const M = PC.connectMetrics(connectSrc(), today());
    const chosen = chosenMetrics();
    const all = Object.keys(PC.METRICS).filter((k) => (cycleOn() && !menoOn()) || (k !== 'cycle' && k !== 'nextPeriod'));
    const W = Connect.get('whoop');
    return `${subHead('Koble til')}
      <p class="muted small" style="margin:-6px 2px 14px">${esc(tr('Data fra appene du bruker, vist sammen med din egen trening. Bare tall som er nyttige for treningen hentes.'))}</p>
      ${devicesHtml()}
      <h2>${esc(tr('Tilkoblinger'))}</h2>
      ${sourcesHtml()}
      <h2>På hjemskjermen</h2>
      <p class="muted small" style="margin:-4px 2px 10px">${esc(tr('Velg fem tall.'))} <b id="mcount">${chosen.length}/5</b></p>
      <div class="chips mchips">${all.map((k) => { const on = chosen.includes(k); return `<button type="button" class="chip" data-action="metric-toggle" data-id="${k}" aria-pressed="${on}" ${!on && chosen.length >= 5 ? 'disabled' : ''}>${esc(PC.METRICS[k].label)}${M[k] ? '' : ' <span class="muted">·</span>'}</button>`; }).join('')}</div>
      <div class="cc-grid cc-big">${chosen.map((k, i) => metricTile(k, M[k], i)).join('')}</div>
      ${W ? whoopTable(W) : ''}
      ${workoutsList()}
      <p class="muted small" style="margin-top:16px">${esc(tr('Tilgangen til Whoop og Strava lagres bare på serveren og kan trekkes tilbake her. Dataene vises ikke for følgere og brukes aldri til reklame.'))}</p>`;
  }

