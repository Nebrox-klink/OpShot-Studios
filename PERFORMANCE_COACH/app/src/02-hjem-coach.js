  // ---------- Hjem: visualiseringer ----------
  // Innganger animeres når man kommer til Hjem (ikke ved hver omtegning). Bevegelse i bakgrunnen går hele tiden,
  // men stoppes når telefonen ber om mindre bevegelse (prefers-reduced-motion, i CSS).
  let homeAnimAt = 0;
  let lastPaintedTab = null;
  let homeTrend = '14';
  function homeAnim() {
    const now = Date.now();
    if (lastPaintedTab !== 'hjem' || now - homeAnimAt > 120000) { homeAnimAt = now; return ' anim'; }
    return '';
  }
  // Teller opp tall med data-count når skjermen vises.
  function countUp(root) {
    if (!root.querySelector('.anim') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    root.querySelectorAll('.anim [data-count]').forEach((el) => {
      const to = Number(el.dataset.count); const dec = Number(el.dataset.dec || 0);
      if (!Number.isFinite(to)) return;
      const t0 = performance.now(); const dur = 1100;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(to * e, dec);
        if (p < 1) requestAnimationFrame(step);
      };
      el.textContent = fmt(0, dec);
      requestAnimationFrame(step);
    });
  }

  // Formmåler: halvsirkel 0–100 delt i soner (lav, middels, god, topp). Fargen fylles inn opp til verdien og en markør
  // viser hvor du ligger. Fem nivåer à 20 poeng, hvert med en kort forklaring av hva kroppen er klar for.
  const ZONES = [
    { k: 'lav', from: 0, to: 20, label: 'Lav', act: 'Lett', long: 'Lav form', say: 'Kroppen trenger en lett dag' },
    { k: 'littlav', from: 20, to: 40, label: 'Litt lav', act: 'Rolig', long: 'Litt lav form', say: 'Kroppen trenger en roligere dag' },
    { k: 'god', from: 40, to: 60, label: 'God', act: 'Moderat', long: 'God form', say: 'Kroppen er klar for vanlig trening' },
    { k: 'vgod', from: 60, to: 80, label: 'Veldig god', act: 'Hard', long: 'Veldig god form', say: 'Kroppen er klar for intensiv trening' },
    { k: 'topp', from: 80, to: 100, label: 'Topp', act: 'Maks', long: 'Toppform', say: 'Kroppen er klar for å yte maks' },
  ];
  const zoneOf = (v) => (v == null ? null : ZONES[levelOf(v)]);
  // Formskala: én stripe 0–100 med sonene. Samlet form er hovedmarkøren; kort (K) og lang sikt (L) er små markører
  // på samme skala, så man ser hvor de ligger i forhold til hverandre og til sonene.
  // Når dagsformen tilsier hardere trening enn linjen viser, forklar hvorfor (svakere grunnform, eller omvendt).
  function formWhy(F) {
    const k = F.short, l = F.long, v = F.total;
    if (k == null || l == null || v == null) return null;
    const lk = levelOf(k), ll = levelOf(l), lv = levelOf(v);
    if (lk > lv && ll < lk) return 'Dagsformen er høy, men grunnformen er lavere. Kroppen tåler hardere trening når grunnformen bygges opp gradvis.';
    if (ll > lv && lk < ll) return 'Grunnformen er god, men dagsformen er lavere i dag. Ta det litt roligere, så er du fort tilbake.';
    return null;
  }
  function formScale(F, opts) {
    const cl = (x) => (x == null ? null : Math.max(0, Math.min(100, x)));
    const v = cl(F.total);
    const z = zoneOf(v);
    const hint = v == null ? (opts && opts.hint) || 'Gjør innsjekk for å se formen'
      : z.say;
    return `<div class="fscale${v == null ? ' empty' : ''}">
      <div class="fs-head">${formBars(v)}
        <div><span class="fs-z">${z ? esc(z.long) : 'Samlet form'}</span><span class="fs-hint">${esc(hint)}</span></div></div>
      <div class="fs-cap">Treningsintensitet i dag</div>
      <div class="fs-zl">${ZONES.map((x) => `<span style="flex:${x.to - x.from}"${z === x ? ' class="on"' : ''}>${esc(x.act)}</span>`).join('')}</div>
      <div class="fs-bar">
        ${ZONES.map((x) => `<i style="flex:${x.to - x.from}"></i>`).join('')}
        ${v == null ? '' : `<b class="fs-fill" style="width:${v}%"></b><em class="fs-mk" style="left:${v}%"></em>`}
      </div>
      ${opts && opts.why && formWhy(F) ? `<p class="fs-why"><b>Hvorfor ikke hardere?</b> ${esc(formWhy(F))}</p>` : ''}
    </div>`;
  }
  // Formnivå i fem trinn (hvert trinn er 20 poeng): fem små, loddrette streker side om side (som romertall),
  // som fylles nedenfra som et batteri. Erstatter det store tallet.
  const LEVELS = ['Lav', 'Litt lav', 'God', 'Veldig god', 'Topp'];
  function levelOf(v) { return v == null ? null : v <= 0 ? 0 : Math.min(4, Math.ceil(v / 20) - 1); }
  function formBars(v) {
    const fill = (i) => (v == null ? 0 : Math.max(0, Math.min(100, (v - i * 20) * 5)));
    const lv = levelOf(v);
    return `<span class="fvb${v == null ? ' empty' : ''}" role="img" aria-label="${v == null ? 'Ukjent' : esc(LEVELS[lv])}">${LEVELS.map((x, i) =>
      `<i class="${i === lv ? 'cur' : ''}"><b style="height:${fill(i)}%;--d:${(i * 0.14).toFixed(2)}s"></b></i>`).join('')}</span>`;
  }
  // Dagens hovedbeskjed: et kort, veiledende tips ut fra formen, målet og idretten.
  // Lav form betyr ikke automatisk hviledag: mosjonister får rolig, oppbyggende aktivitet, idrettsutøvere
  // får en lett økt som passer idretten (for eksempel sone 2). Hvile anbefales ved mye smerte.
  const LOW_TIPS = {
    utholdenhet: [['Rolig sone 2-økt', '30–45 minutter i et tempo der du kan prate. Bygger formen uten å slite deg ut.'],
      ['Hold det i sone 2', 'Dropp intervallene i dag. Rolig distanse holder formen ved like.']],
    styrke: [['Lett teknikkøkt', 'Lette vekter, få sett og god teknikk. Avslutt med litt bevegelighet.'],
      ['Senk vektene litt', 'Gjør økta som planlagt, men med litt lavere vekter eller færre sett.']],
    lag: [['Lett teknikk og ballføling', 'Kort økt i rolig tempo. Ingen sprint eller kamp i dag.'],
      ['Hold intensiteten nede', 'Bli med på trening, men skru ned på sprint og dueller.']],
    racket: [['Lett teknikkøkt', 'Slag og fotarbeid i rolig tempo. Ingen kamp i dag.'],
      ['Hold intensiteten nede', 'Fokuser på teknikk og spar de harde ballvekslingene.']],
    kamp: [['Lett drilling', 'Teknikk i rolig tempo, uten sparring. Litt bevegelighet etterpå.'],
      ['Teknikk fremfor sparring', 'Drill og lett sparring. Spar de harde rundene til en annen dag.']],
    funksjonell: [['Rolig kondisjon', 'Lett sone 2 og bevegelighet. Spar den harde økta.'],
      ['Skaler ned økta', 'Lavere vekter og roligere tempo enn planlagt.']],
    teknikk: [['Rolig teknikkøkt', 'Kort økt med fokus på presisjon, ikke mengde.'],
      ['Kortere økt', 'Fokuser på kvalitet og ta flere pauser enn vanlig.']],
    mosjon: [['Litt bevegelse gjør godt', 'En rolig gåtur eller sykkeltur på 20–30 minutter. Det bygger formen gradvis.'],
      ['Moderat trening', 'Velg en økt der du kan prate underveis. Litt og jevnt er det som bygger form.']],
  };
  // Dagens plan for utøveren selv, eller null når den ikke er lastet (da sier rådet ingenting om plan).
  function planTodayOrNull() {
    Plan.ensure();
    const t = today();
    const wk = WeekPlans.get(weekStartOf(t));
    return wk ? wk.filter((x) => x.date === t).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')) : null;
  }
  // Én beslutning for dagen (PC.dayDecision), som dagsformkortet og hovedrådet leser. Se G1 i docs/DESIGN.md.
  function dayDecisionOf(S) {
    const cns = isPaid() ? PC.cnsLoad(state, today()) : null;
    return PC.dayDecision(S, planTodayOrNull(), { cnsHigh: !!(cns && cns.status === 'hoy'), cns });
  }
  const ZONE_WORD = ['lett', 'rolig', 'moderat', 'hard', 'maks'];

  // ---------- S5 Noe skjer: skade, sykdom eller reise (R5) ----------
  // Registreres én gang. Dagens svar (S1) leser det med en gang, og planlagte økter som ikke passer får et forslag
  // som legges inn med ett trykk. Se docs/DESIGN.md 7.5.
  function nsConflicts() {
    if (isFollower()) return [];
    const t = today();
    const mon = weekStartOf(t);
    const a = WeekPlans.get(mon), b = WeekPlans.get(PC.addDays(mon, 7));
    const items = (a || []).concat(b || []);
    return PC.planConflicts(items, state, t, { events: state.events || [] });
  }
  const NS_WHY = { syk: 'temp', skade: 'pain', reise: 'car' };
  const nsText = (x) => x.v ? `${tr(x.t)}: ${x.v}` : tr(x.text.split('. ')[0]);
  function noeSkjerHtml() {
    if (isFollower()) return '';
    const t = today();
    const ill = PC.illnessOn(state, t);
    const c = nsConflicts();
    const day = (d) => d === t ? tr('i dag') : d === PC.addDays(t, 1) ? tr('i morgen') : new Date(d + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'long' });
    const illRow = ill ? `<div class="ns-ill"><span class="ns-ic" aria-hidden="true">${glyph('temp')}</span><span><b>${esc(tr(ill.kind === 'kropp' ? 'Syk' : 'Forkjølet'))}</b>
      <small>${esc(tr('Registrert'))} ${esc(day(ill.from))}. ${esc(tr(ill.kind === 'kropp' ? 'Hvil til du har vært feberfri et døgn.' : 'Bare rolig aktivitet til du er frisk.'))}</small></span>
      <button type="button" class="pill" data-action="ns-well">${esc(tr('Frisk igjen'))}</button></div>` : '';
    const rows = c.slice(0, 4).map((x) => `<div class="ns-row"><span class="ns-ic" aria-hidden="true">${glyph(NS_WHY[x.why] || 'alert')}</span>
      <span><b>${esc(x.title)} · ${esc(day(x.date))}</b><small>${esc(nsText(x))}${x.fromRpe != null && intWord(x.fromRpe) !== intWord(x.rpe) ? ` · ${intWord(x.fromRpe)} → ${intWord(x.rpe)}` : ''}${x.minutes && x.fromMinutes && x.minutes < x.fromMinutes ? ` · ${x.fromMinutes} → ${x.minutes} min` : ''}</small></span></div>`).join('');
    const plan = c.length ? `<div class="ns-plan"><div class="ns-h"><b>${c.length} ${esc(tr(c.length === 1 ? 'planlagt økt passer ikke nå' : 'planlagte økter passer ikke nå'))}</b></div>${rows}
      ${c.length > 4 ? `<p class="tiny muted">+${c.length - 4} ${esc(tr('til'))}</p>` : ''}
      <button type="button" class="btn block" data-action="ns-fix">${esc(tr(c.length === 1 ? 'Juster økta' : 'Juster øktene'))}</button></div>` : '';
    if (ill || c.length) return `<section class="card ns-card">${illRow}${plan}</section>`;
    return `<button type="button" class="ns-entry" data-open-sheet="ns-menu"><span class="ns-ic" aria-hidden="true">${glyph('alert')}</span>
      <span><b>${esc(tr('Noe skjer?'))}</b><small>${esc(tr('Skade, syk eller reise. Planen og rådene tilpasses.'))}</small></span><span class="chev" aria-hidden="true">›</span></button>`;
  }
  function nsSheet(kind) {
    if (kind !== 'ns-menu') return null;
    const opt = (action, id, ic, t, s) => `<button type="button" class="ns-opt" data-action="${action}"${id ? ` data-id="${id}"` : ''}><span class="ns-ic" aria-hidden="true">${glyph(ic)}</span><span><b>${esc(tr(t))}</b><small>${esc(tr(s))}</small></span></button>`;
    return [tr('Noe skjer?'), `<div class="ns-opts">
      ${opt('ns-injury', '', 'pain', 'Skade eller vondt', 'Vis hvor på kroppen. Harde økter blir moderate til det er bedre.')}
      <div class="ns-grp"><div class="lg-lbl">${esc(tr('Syk'))}</div>
      ${opt('ns-sick', 'hals', 'temp', 'Forkjølet, bare over halsen', 'Tett nese eller sår hals uten feber. Rolig aktivitet går an.')}
      ${opt('ns-sick', 'kropp', 'temp', 'Feber eller syk i kroppen', 'Hvile. Ingen trening før du har vært feberfri et døgn.')}</div>
      ${opt('ns-trip', '', 'car', 'Reise', 'Legg reisen i kalenderen. Harde økter på reisedager blir kortere og roligere.')}
      <p class="tiny muted">${esc(tr('Du registrerer det én gang. Dagens råd og planen tar hensyn til det med en gang.'))}</p></div>`];
  }
  async function nsAct(action, id) {
    const t = today();
    const home = () => { tab = 'hjem'; sub = null; render(); const c = document.querySelector('.ns-card'); if (c) c.scrollIntoView({ block: 'center' }); };
    if (action === 'ns-injury') { closeSheet(); openSheet('injury'); afterSubmit = home; return; }
    if (action === 'ns-trip') { closeSheet(); openSheet('ev-new', { date: t, kind: 'reise' }); return; }
    if (action === 'ns-sick') {
      state.illness = { from: t, kind: id === 'kropp' ? 'kropp' : 'hals' };
      touch(); closeSheet(); toast(tr('Registrert. Dagens råd er oppdatert.')); home(); return;
    }
    if (action === 'ns-well') {
      const x = state.illness;
      state.illness = x && x.from < t ? Object.assign({}, x, { until: PC.addDays(t, -1) }) : null;
      touch(); toast(tr('Fint at du er frisk. Start rolig de første dagene.')); render(); return;
    }
    if (action === 'ns-fix') {
      const c = nsConflicts();
      let n = 0, coach = 0;
      // Hent alle punktene først: hver lagring tømmer ukecachen som Plan.find søker i.
      const found = new Map(c.map((x) => [x.id, Plan.find(x.id)]));
      for (const x of c) {
        const p = found.get(x.id);
        if (!p) continue;
        if (!(Plan.local() || Plan.mine(p))) { coach++; continue; }
        const patch = { rpe: x.rpe };
        if (x.minutes) patch.minutes = x.minutes;
        const note = `${tr('Justert')}: ${nsText(x)}`;
        patch.athleteNote = p.athleteNote && !p.athleteNote.includes(note) ? `${p.athleteNote} · ${note}` : note;
        try { await Plan.update(x.id, patch); n++; } catch (e) { toast(e.message || tr('Noe gikk galt'), true); return; }
      }
      Plan.loadedKey = null;
      toast(coach ? `${n} ${tr('justert')}. ${coach} ${tr('er fra treneren og ble ikke endret. Si fra til treneren.')}` : `${n} ${tr(n === 1 ? 'økt justert' : 'økter justert')}`);
      render();
    }
  }
  // Begrunnelse på brukerens språk: fast tekst oversettes, verdien (smerte, skadeområde) settes inn etterpå.
  const reasonText = (x) => (x.t ? (x.k === 'skade' ? `${tr(x.t)}: ${x.v}` : `${tr(x.t)} (${x.v})`) : tr(x.text));
  function formTip(S, D) {
    D = D || dayDecisionOf(S);
    const v = S.form.total; const lv = levelOf(v); const goal = PC.goalOf(state.athlete);
    const why = D.reasons.map(reasonText).join('. ');
    const zw = D.zone == null ? '' : tr(ZONE_WORD[D.zone]);
    const titles = (D.planned || []).map((x) => x.title || tr('Økt')).join(' og ');
    const low = () => {
      const kind = goal === 'helse' || goal === 'vektned' ? 'mosjon' : sportOf().kind;
      return (LOW_TIPS[kind] || LOW_TIPS.mosjon)[lv === 0 || S.traffic === 'rød' ? 0 : 1];
    };
    if (D.key === 'innsjekk') return { t: 'Sjekk inn for dagens råd', p: 'Ett minutt, så tilpasser appen dagen til deg.' };
    if (D.key === 'hvil') {
      if ((S.maxPain || 0) >= 7) return { t: 'Prioriter hvile', p: 'Du har mye vondt i dag. Hvil den vonde kroppsdelen, og snakk med trener eller fysio hvis det ikke går over.' };
      const syk = D.reasons.find((x) => x.k === 'syk');
      if (syk && syk.cold) return { t: 'Rolig i dag', p: 'Du er forkjølet. Bare rolig aktivitet, som en gåtur eller lett sykling, til du er frisk. Ingen harde økter.' };
      if (syk) return { t: 'Hvil i dag', p: 'Du er syk. Ingen trening før du har vært feberfri et døgn. Rolig gange er nok.' };
      const x = low(); return { t: x[0], p: x[1] };
    }
    if (D.key === 'lettere') {
      return { t: 'Gjør dagens økt lettere', p: `${titles} ${tr('er planlagt som')} ${tr(ZONE_WORD[D.planZone])}. ${why}, ${tr('så hold den')} ${zw} ${tr('i dag, og ikke tren gjennom smerte.')}` };
    }
    if (D.key === 'tilpass') {
      return { t: D.injuries.length ? 'Tren rundt skaden' : 'Ta det roligere i dag', p: `${why}. ${tr('Hold intensiteten')} ${zw}${D.injuries.length ? `, ${tr('og ikke tren gjennom smerte')}` : ''}.` };
    }
    if (D.key === 'fri') {
      if (D.limited) return { t: 'Ingen økt planlagt i dag', p: `${why}. ${tr('Hvil, eller gjør noe')} ${zw} ${tr('hvis du vil bevege deg.')}` };
      return { t: 'Ingen økt planlagt i dag', p: `${tr('Hviledag er en del av treningen. Vil du trene likevel, passer en')} ${zw} ${tr('økt.')}` };
    }
    if (lv <= 1) { const x = low(); return { t: x[0], p: x[1] }; }
    if (D.cap < 4 && D.reasons.some((x) => x.k === 'nerve')) {
      const td = D.cns && D.cns.tips ? D.cns.tips.find((x) => x.key === 'today') : null;
      return { t: 'Skån nervesystemet i dag', p: td ? td.tip : 'Mange tunge økter tett på hverandre. Velg en rolig økt eller teknikk, og spar de tunge løftene og sprintene til du er uthvilt.' };
    }
    const hi = {
      prestasjon: 'Bra dag for kvalitet og fart. Gå for det i hovedøkta.',
      styrke: 'Gå for de tunge løftene i dag, med god teknikk på de tyngste settene.',
      utholdenhet: 'Godt tidspunkt for intervaller eller en lengre økt.',
      helse: 'Du har overskudd i dag. Bruk det på en aktiv og god økt.',
      vektned: 'Tren godt og spis nok rundt økta, så holder du kvaliteten oppe.',
      vektklasse: 'Hold kvaliteten på økta. Spis karbohydrater rundt treningen.',
    };
    const mid = {
      prestasjon: 'Følg planen og hold kvaliteten. Lytt til kroppen underveis.',
      styrke: 'Følg planen. Velg vekter du kontrollerer godt i dag.',
      utholdenhet: 'Følg planen, og hold de rolige øktene rolige.',
      helse: 'Fin dag for en moderat økt. Litt mer enn sist bygger formen gradvis.',
      vektned: 'Følg planen, og spis nok protein gjennom dagen.',
      vektklasse: 'Følg planen, og drikk og spis jevnt gjennom dagen.',
    };
    // Planlagt økt: følg planen. Ellers er planen ukjent (ikke lastet), og rådet nevner den ikke.
    const pre = D.key === 'plan' && titles ? `${tr('I dag')}: ${titles}. ` : '';
    const head = D.key === 'plan' ? 'Gjennomfør planen' : lv === 4 ? 'Bruk overskuddet' : 'God dag for trening';
    if (lv >= 3) return { t: head, p: pre + (hi[goal] || hi.prestasjon) };
    return { t: head, p: pre + (mid[goal] || mid.prestasjon) };
  }
  // Under skalaen: hva dagsform og grunnform betyr, med vanlige ord, og én setning om hva de to sammen sier i dag.
  function formMix(F) {
    const k = F.short, l = F.long;
    let note = '';
    if (k != null && l != null) {
      const d = k - l;
      note = d >= 10 ? 'Du er i god form i dag. Bygg videre gradvis, så holder det seg.'
        : d <= -10 ? 'Dagen er tyngre enn vanlig, men du har et godt fundament å stå på.'
        : 'Dagen din og treningen over tid henger godt sammen.';
    } else if (k == null) note = 'Gjør dagens innsjekk, så ser du hvordan du er i dag.';
    else note = 'Grunnformen kommer etter noen uker med trening og innsjekk.';
    // Liten ring som fylles 0–100 i stedet for tallet, med nivået i ord ved siden av.
    const ring = (v) => {
      const C = 2 * Math.PI * 12; const p = v == null ? 0 : Math.max(0, Math.min(100, v)) / 100;
      return `<svg class="fm-ring" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12"></circle>
        <circle class="on" cx="16" cy="16" r="12" style="stroke-dasharray:${C.toFixed(1)};--off:${(C * (1 - p)).toFixed(1)}"></circle></svg>`;
    };
    const row = (cls, name, v, text) => `<div class="fm-row fm-${cls}">
        <div class="fm-n"><b>${esc(name)}</b><small>${esc(text)}</small></div>
        <div class="fm-c" aria-label="${v == null ? 'Ukjent' : esc(LEVELS[levelOf(v)])}"><span>${v == null ? '–' : esc(LEVELS[levelOf(v)])}</span>${ring(v)}</div></div>`;
    return `<div class="fmix">
      ${row('k', 'Dagsform', k, 'Hvordan du er i dag')}
      ${row('l', 'Grunnform', l, 'Det du har bygget de siste ukene')}
      ${formWhy(F) ? '' : `<p class="fm-note">${esc(note)}</p>`}</div>`;
  }

  function formHero(S, anim) {
    const F = S.form; const tip = formTip(S);
    return `<button type="button" class="formhero t-${esc(S.traffic)}${anim}" data-open-sheet="form" aria-label="Form: ${F.total == null ? 'ukjent' : esc(LEVELS[levelOf(F.total)])}">
      <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="fh-top"><span class="fh-chip"><i></i>${esc(TRAFFIC_TEXT[S.traffic])}</span>
        <span class="fh-src">${S.checkin ? 'Basert på dagens innsjekk' : 'Du har ikke gjort innsjekk i dag'}${S.readiness && S.readiness.adj ? ' · HRV-justert' : ''}</span></div>
      <div class="fh-tip"><b>${esc(tip.t)}</b><span>${esc(tip.p)}</span></div>
      ${formScale(F)}
      <div class="fh-more"><span>Dagsform, grunnform og detaljer</span><i aria-hidden="true">›</i></div>
    </button>
    ${S.checkin ? '' : '<button class="btn block cta-pulse" data-action="wiz-start" style="margin:-4px 0 16px">Start innsjekk</button>'}`;
  }

  // ---------- Hjem: toppen ----------
  // Dagsformen fylles opp blokk for blokk. Under: mål og progresjon, melding og «endre» (økt og måltid).
  // Samme kapselstil som Oppfølging. Egne SVG-symboler, ingen emojier.
  const HH_LV = ['l0', 'l1', 'l2', 'l3', 'l4'];
  // Dagsformkortet: brukes både på utøverens Hjem og i trenerens utøverprofil, så de ser like ut.
  function hhFormHtml(v, traffic, tipText, attr, anim, tag, zi, lvlText) {
    const li = levelOf(v);
    const n = v == null ? 0 : Math.max(1, Math.min(10, Math.round(v / 10)));
    const segs = Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}" style="--i:${i}"></i>`).join('');
    // zi: anbefalt intensitet fra dagens beslutning (kan være lavere enn formen tilsier, f.eks. ved skade).
    const z = zi != null ? ZONES[zi] : zoneOf(v);
    const el = tag || 'div';
    return `<${el}${el === 'button' ? ' type="button"' : ''} class="hh-form ${v == null ? 'none' : HH_LV[li]}${anim || ''}" ${attr || ''} aria-label="${esc(tr('Dagsform'))}: ${v == null ? esc(tr('ukjent')) : v}">
      <span class="hh-top"><span class="hh-lab">${esc(tr('Dagsform'))}</span>
        <span class="hh-ready">${z ? (zi != null && v != null && zi < levelOf(v) ? `${esc(tr('Anbefalt i dag'))}: <b>${esc(tr(z.act))}</b>` : `${esc(tr('Klar for'))} <b>${esc(tr(z.act))}</b> ${esc(tr('trening'))}`) : esc(tr(el === 'button' ? 'Sjekk inn' : 'Venter på innsjekk'))}${el === 'button' ? '<i aria-hidden="true">›</i>' : ''}</span></span>
      <span class="hh-mid"><b class="hh-num">${v == null ? '–' : `<span data-count="${v}">${v}</span>`}</b>
        <span class="hh-lvl"><b>${esc(lvlText ? tr(lvlText) : v == null ? tr('Ikke sjekket inn') : tr(LEVELS[li]))}<span class="hh-tr t-${esc(traffic || 'ukjent')}"><i></i>${esc(tr(TRAFFIC_TEXT[traffic] || TRAFFIC_TEXT.ukjent))}</span></b>
          <small>${esc(tipText || '')}</small></span></span>
      <span class="hh-seg" aria-hidden="true">${segs}</span>
      <span class="hh-zones" aria-hidden="true">${ZONES.map((x) => `<span${z === x ? ' class="on"' : ''}>${esc(tr(x.act))}</span>`).join('')}</span>
      ${v == null ? '' : `<span class="hh-zcap">${esc(tr('Anbefalt innsats og belastning på trening i dag'))}</span>`}</${el}>`;
  }
  // Kapselknapp i samme stil som Mål/Melding/Logg/Mat på Hjem, med eget symbol.
  function capHtml(attr, chip, ic, b, small, cls, badge) {
    return `<button type="button" class="fh-cap hh-cap cap-g${cls ? ' ' + cls : ''}" ${attr}><span class="fh-chip">${esc(tr(chip))}</span>
      <span class="hh-ic cap-ic">${glyph(ic)}${badge ? `<b class="hh-badge">${esc(badge)}</b>` : ''}</span>
      <span class="fh-foot"><b>${esc(tr(b))}</b><small>${esc(tr(small))}</small></span></button>`;
  }
  function homeHero(S, anim) {
    const F = S.form; const v = F.total; const D = dayDecisionOf(S); const tip = formTip(S, D);
    const tipLine = D.limited && D.reasons[0] && D.key !== 'innsjekk' ? `${tr(tip.t)}. ${reasonText(D.reasons[0])}.` : tip.t;
    // Syk eller forkjølet går foran dagsformen i toppen, så den ikke sier «Veldig god · Grønn» samtidig.
    const syk = D.reasons.find((x) => x.k === 'syk');
    const form = hhFormHtml(v, syk ? (syk.cold ? 'gul' : 'rød') : S.traffic, tipLine, `data-open-sheet="form"`, anim, 'button', D.zone, syk ? (syk.cold ? 'Forkjølet' : 'Syk') : null) + `
      ${S.checkin ? '' : `<button class="btn block cta-pulse" data-action="wiz-start" style="margin:-2px 0 4px">${esc(tr('Start innsjekk'))}</button>`}`;
    // Mål og progresjon
    const goals = state.goals.filter((g) => !g.done);
    const allG = state.goals.length, doneG = allG - goals.length;
    const tests = (state.tests || []).filter((x) => PC.TESTS[x.test] && Number(x.value) > 0);
    const trs = [...new Set(tests.map((x) => x.test))].map(testTrend).filter((x) => x && x.d != null);
    const nUp = trs.filter((x) => x.good).length;
    const R = 19, C = 2 * Math.PI * R, gp = allG ? doneG / allG : 0;
    const target = `<span class="hh-ic hh-target"><svg viewBox="0 0 48 48" aria-hidden="true">
      <circle class="t-bg" cx="24" cy="24" r="${R}"/><circle class="t-v" cx="24" cy="24" r="${R}" stroke-dasharray="${C.toFixed(1)}" style="--off:${(C * (1 - gp)).toFixed(1)};--c:${C.toFixed(1)}" transform="rotate(-90 24 24)"/>
      <g class="t-rot"><circle cx="24" cy="24" r="11" class="t-o"/><circle cx="24" cy="24" r="4.5" class="t-c"/><path class="t-x" d="M24 8.5v6M24 33.5v6M8.5 24h6M33.5 24h6"/></g></svg></span>`;
    const goalCap = `<button type="button" class="fh-cap hh-cap c-goal" data-go="innsjekk" data-sub="mal"><span class="fh-chip">${esc(tr('Mål'))}</span>${target}
      <span class="fh-foot"><b>${goals.length ? `${goals.length} ${esc(tr('mål'))}` : esc(tr('Sett mål'))}</b>
      <small>${trs.length ? `${nUp}/${trs.length} ${esc(tr('bedre'))}` : allG ? `${doneG} ${esc(tr('nådd'))}` : esc(tr('Fremgang'))}</small></span></button>`;
    // Melding
    if (Chat.threads == null && token) Chat.loadThreads().then(() => { if (tab === 'hjem') render(); });
    const coaches = (Chat.threads || []).filter((x) => x.role === 'coach');
    const unread = coaches.reduce((a, x) => a + x.unread, 0);
    const c0 = coaches.find((x) => x.unread) || coaches[0];
    const mAttr = !c0 ? 'data-go="innsjekk" data-sub="folgere"' : coaches.filter((x) => x.unread).length > 1 ? 'data-open-sheet="chats"' : `data-action="chat-open" data-id="${esc(c0.linkId)}"`;
    const msgCap = `<button type="button" class="fh-cap hh-cap c-msg${unread ? ' has' : ''}" ${mAttr}><span class="fh-chip">${esc(tr('Melding'))}</span>
      <span class="hh-ic hh-bubble"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="b-b" d="M6 14a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v13a8 8 0 0 1-8 8H20l-8 7v-7.4A8 8 0 0 1 6 27z"/>
        <circle class="b-d" cx="16.5" cy="20.5" r="2.6"/><circle class="b-d d2" cx="24" cy="20.5" r="2.6"/><circle class="b-d d3" cx="31.5" cy="20.5" r="2.6"/></svg>
        ${unread ? `<b class="hh-badge">${unread > 9 ? '9+' : unread}</b>` : ''}</span>
      <span class="fh-foot"><b>${c0 ? esc(String(c0.person).split(/\s+/)[0]) : esc(tr('Trener'))}</b><small>${esc(!c0 ? tr('Koble til') : unread ? tr(unread === 1 ? 'Ny melding' : 'Nye meldinger') : tr('Skriv'))}</small></span></button>`;
    // Endre: økt og måltid
    const editCap = `<button type="button" class="fh-cap hh-cap c-edit" data-open-sheet="today-edit"><span class="fh-chip">${esc(tr('Logg'))}</span>
      <span class="hh-ic hh-quill"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="q-line" d="M6 40c4-3 6 2 10-1s5-4 8-1 5 1 8-1"/>
        <g class="q-pen"><path class="q-f" d="M40 4c-9 2-17 9-21 19l-3 9 9-4c9-5 15-13 15-24z"/><path class="q-s" d="M38 7 17 31"/><path class="q-v" d="M33 10l-4 1M30 15l-5 1M26 20l-5 1"/></g></svg></span>
      <span class="fh-foot"><b>${esc(tr('Endre'))}</b><small>${esc(tr('Økt og mat'))}</small></span></button>`;
    const scanCap = `<button type="button" class="fh-cap hh-cap c-scan" data-action="food-scan" data-date="${today()}"><span class="fh-chip">${esc(tr('Mat'))}</span>
      <span class="hh-ic hh-scan"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="s-fr" d="M7 16v-5a4 4 0 0 1 4-4h5M32 7h5a4 4 0 0 1 4 4v5M41 32v5a4 4 0 0 1-4 4h-5M16 41h-5a4 4 0 0 1-4-4v-5"/>
        <path class="s-bc" d="M15 15v18M19 15v18M22.5 15v18M27 15v18M30 15v18M33.5 15v18"/><path class="s-las" d="M10 24h28"/></svg></span>
      <span class="fh-foot"><b>${esc(tr('Skann'))}</b><small>${esc(tr('Strekkode'))}</small></span></button>`;
    return `<section class="fh hh">${form}<div class="hh-caps">${goalCap}${msgCap}${editCap}${scanCap}</div></section>`;
  }

  // ---------- Endre: økter og måltider for en dag ----------
  let teDay = 0;
  const TYPE_GLYPH = { styrke: 'strength', kraft: 'jump', kondisjon: 'run', teknikk: 'target', sparring: 'users', kamp: 'star' };
  function todayEditHtml() {
    const d = PC.addDays(today(), -teDay);
    const wd2 = new Date(PC.addDays(today(), -2) + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'long' });
    const dayBtn = (i, l) => `<button type="button" class="te-day${teDay === i ? ' on' : ''}" data-action="te-day" data-id="${i}">${esc(tr(l))}</button>`;
    const row = (attr, ic, title, meta, tag) => `<button type="button" class="te-row" ${attr}><span class="te-ic" aria-hidden="true">${glyph(ic)}</span>
      <span class="te-tx"><b>${esc(title)}</b><small>${esc(meta)}</small></span>${tag ? `<span class="te-tag">${esc(tr(tag))}</span>` : ''}<span class="chev" aria-hidden="true">›</span></button>`;
    const sess = state.sessions.filter((x) => x.date === d);
    const used = new Set(sess.map((x) => x.planId).filter(Boolean));
    const thisWeek = !Plan.athleteId && Plan.loadedKey === Plan.key();
    const planned = thisWeek ? Plan.items.filter((x) => x.date === d && x.kind === 'trening' && !x.done && !used.has(x.id)) : [];
    const sRows = sess.map((s) => row(`data-open-sheet="sess-edit" data-id="${esc(s.id)}"`, TYPE_GLYPH[s.type] || 'spark', s.title || tr(SESSION_TYPES[s.type] || s.type || 'Økt'),
      `${s.minutes} min${s.rpe != null ? ' · ' + intWord(s.rpe) : ''}`, ''))
      .concat(planned.map((x) => row(`data-open-sheet="plan-item" data-id="${esc(x.id)}"`, 'calendar', x.title || tr('Økt'), planMeta(x) || tr('Ikke gjennomført ennå'), 'Planlagt')));
    const foods = (state.foods || []).filter((x) => x.date === d);
    const meals = Object.keys(PC.MEALS).filter((m) => foods.some((x) => x.meal === m));
    const mHtml = meals.map((m) => {
      const list = foods.filter((x) => x.meal === m);
      const kcal = Math.round(PC.foodTotals(list).sum.kcal || 0);
      return `<div class="te-meal"><div class="te-mh"><span>${esc(tr(PC.MEALS[m]))}</span><small>${kcal} kcal</small></div>
        ${list.map((x) => { const a = PC.foodAmount(x); return row(`data-open-sheet="food-entry" data-id="${esc(x.id)}"`, 'food', x.name, `${x.portion || fmt(x.grams, 0) + ' g'} · ${Math.round(a.kcal || 0)} kcal`, ''); }).join('')}</div>`;
    }).join('');
    return `<div class="te">
      <div class="te-days">${dayBtn(0, 'I dag')}${dayBtn(1, 'I går')}${dayBtn(2, wd2.charAt(0).toUpperCase() + wd2.slice(1))}</div>
      <div class="te-sec"><div class="te-h"><span class="te-hic" aria-hidden="true">${glyph('strength')}</span><b>${esc(tr('Økter'))}</b><button type="button" class="te-add" data-action="te-log" data-id="okt">+ ${esc(tr('Logg økt'))}</button></div>
        ${sRows.length ? sRows.join('') : `<p class="te-empty">${esc(tr('Ingen økter denne dagen.'))}</p>`}</div>
      <div class="te-sec"><div class="te-h"><span class="te-hic" aria-hidden="true">${glyph('food')}</span><b>${esc(tr('Måltider'))}</b><button type="button" class="te-add" data-action="te-log" data-id="mat">+ ${esc(tr('Legg til mat'))}</button></div>
        ${mHtml || `<p class="te-empty">${esc(tr('Ingen mat logget denne dagen.'))}</p>`}</div>
      <p class="te-hint">${esc(tr('Trykk på en økt eller matvare for å endre den.'))}</p></div>`;
  }

  // Endre en logget økt: type, dato, varighet, innsats (RPE) og notat.
  function sessEditSheet(s) {
    const types = Object.assign({}, SESSION_TYPES);
    if (s.type && !types[s.type]) types[s.type] = s.type;
    const rpe = Array.from({ length: 10 }, (_, i) => `<label><input type="radio" name="rpe" value="${i + 1}"${Number(s.rpe) === i + 1 ? ' checked' : ''}><span>${i + 1}</span></label>`).join('');
    return `<form data-form="sess-edit" class="se" novalidate><input type="hidden" name="id" value="${esc(s.id)}">
      <div class="se-grid"><div class="field"><span>${esc(tr('Type'))}</span><select name="type">${optionHtml(types, s.type)}</select></div>
        <div class="field"><span>${esc(tr('Dato'))}</span><input type="date" name="date" value="${esc(s.date)}" max="${today()}"></div></div>
      <div class="field"><span>${esc(tr('Varighet'))}</span><div class="se-min"><button type="button" class="se-step" data-action="se-min" data-id="-5" aria-label="${esc(tr('5 minutter mindre'))}">−</button>
        <input type="number" inputmode="numeric" name="minutes" min="1" max="600" value="${esc(s.minutes)}"><em>min</em>
        <button type="button" class="se-step" data-action="se-min" data-id="5" aria-label="${esc(tr('5 minutter mer'))}">+</button></div></div>
      <div class="field"><span>${esc(tr('Hvor hardt (RPE)'))}</span><div class="se-rpe">${rpe}</div><div class="se-rpe-l"><span>${esc(tr('Lett'))}</span><span>${esc(tr('Hardt'))}</span><span>${esc(tr('Maks'))}</span></div></div>
      <div class="field"><span>${esc(tr('Notat'))}</span><textarea name="note" rows="2" maxlength="500" placeholder="${esc(tr('Hvordan gikk det?'))}">${esc(s.note || '')}</textarea></div>
      <button class="btn block" type="submit">${esc(tr('Lagre endringene'))}</button>
      <button type="button" class="btn block danger" style="margin-top:10px" data-action="sess-del" data-id="${esc(s.id)}">${esc(tr('Slett økta'))}</button></form>`;
  }

  // Ukebelastning, 12 uker: siste uke (kort sikt) mot snittet av de fire siste (lang sikt).
  // G4: belastningen som ord, målt mot brukerens eget vanlige nivå (siste 7 dager mot snittet av 4 uker).
  function loadWordOf(r) {
    if (r == null) return { t: '', say: '', cls: 'na' };
    if (r < 0.8) return { t: 'Mye mindre enn vanlig', say: 'Du har trent mye mindre enn vanlig den siste uka.', cls: 'lo' };
    if (r < 0.95) return { t: 'Litt mindre enn vanlig', say: 'Du har trent litt mindre enn vanlig den siste uka.', cls: 'ok' };
    if (r <= 1.1) return { t: 'Som vanlig', say: 'Du har trent omtrent som vanlig den siste uka.', cls: 'ok' };
    if (r <= 1.3) return { t: 'Litt mer enn vanlig', say: 'Du har trent litt mer enn vanlig den siste uka. Det er greit.', cls: 'ok' };
    if (r <= 1.5) return { t: 'Mer enn vanlig', say: 'Du har trent en del mer enn vanlig. Pass på søvn og hvile.', cls: 'gul' };
    return { t: 'Mye mer enn vanlig', say: 'Treningen har økt for raskt. Ta en lettere uke for å unngå skade.', cls: 'rod' };
  }
  function loadCard(S, anim) {
    const F = S.form; const W = 320, H = 120, P = 6;
    const max = Math.max(1, ...F.weeks, F.chronicWeek || 0);
    const bw = (W - P * 2) / 12;
    const bars = F.weeks.map((v, i) => {
      const h = Math.max(v ? 3 : 0, (v / max) * (H - 22));
      return `<rect class="lb${i === 11 ? ' now' : ''}" style="--i:${i}" x="${(P + i * bw + 3).toFixed(1)}" y="${(H - 14 - h).toFixed(1)}" width="${(bw - 6).toFixed(1)}" height="${h.toFixed(1)}" rx="4"></rect>`;
    }).join('');
    const cy = H - 14 - ((F.chronicWeek || 0) / max) * (H - 22);
    const ratio = F.ratio;
    const pos = ratio == null ? null : Math.max(0, Math.min(1, (ratio - 0.5) / 1.5)) * 100;
    const ph = phaseNow();
    const st = phaseStatus(ph, ratio);
    return `<section class="card loadcard${anim}">
      <div class="row" style="align-items:flex-start"><div><h3 style="margin:0">${esc(tr('Belastning'))}</h3><div class="muted small">${esc(tr('Siste 12 uker'))}</div></div>
        ${ratio != null ? `<span class="pill lw-${loadWordOf(ratio).cls}">${esc(tr(loadWordOf(ratio).t))}</span>` : ''}</div>
      ${ratio != null ? `<p class="lc-say"><b>${esc(tr(loadWordOf(ratio).say))}</b></p>` : ''}
      <svg class="loadbars" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <defs><linearGradient id="lbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2cc5c0"></stop><stop offset="1" stop-color="#2cc5c0" stop-opacity=".45"></stop></linearGradient></defs>
        ${bars}
        ${F.chronicWeek ? `<line class="chron" x1="${P}" x2="${W - P}" y1="${cy.toFixed(1)}" y2="${cy.toFixed(1)}"></line>` : ''}
        <line class="base" x1="${P}" x2="${W - P}" y1="${H - 14}" y2="${H - 14}"></line>
      </svg>
      <p class="muted tiny" style="margin:4px 0 0">${esc(tr('Hver stolpe er en uke. Streken er det vanlige nivået ditt.'))}</p>
      ${pos == null ? `<p class="muted small" style="margin:8px 0 0">${esc(tr('Sammenligningen med vanlig nivå vises etter tre uker med økter.'))}</p>` : `<div class="acwr">
        <div class="acwr-band"><i class="z1"></i><i class="z2"></i><i class="z3"></i><i class="z4"></i></div>
        ${ph ? `<div class="acwr-target" style="left:${((ph.acwr[0] - 0.5) / 1.5 * 100).toFixed(1)}%;width:${((ph.acwr[1] - ph.acwr[0]) / 1.5 * 100).toFixed(1)}%"></div>` : ''}
        <div class="acwr-mark" style="--p:${pos.toFixed(1)}%"><span>${esc(tr('Nå'))}</span></div>
        <div class="acwr-l"><span>${esc(tr('Mindre'))}</span><span class="c">${esc(tr('Som vanlig'))}</span><span>${esc(tr('Mer'))}</span></div></div>`}
      <details class="par-num"><summary>${esc(tr('Se tallene'))}</summary>
        <div class="lc-nums">
          <div><div class="l">${esc(tr('Siste 7 dager'))}</div><div class="v"><b>${fmt(F.acute7, 0)}</b></div></div>
          <div><div class="l">${esc(tr('Vanlig uke (snitt 4 uker)'))}</div><div class="v"><b>${fmt(F.chronicWeek, 0)}</b></div></div>
        </div>
        <p class="muted small" style="margin:6px 0 0">${ratio != null ? `${esc(tr('Belastningsforhold'))}: <b>${Number(ratio).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</b>. ` : ''}${esc(tr('Belastning er minutter ganger hvor hardt økta kjentes (RPE 1–10). Forholdet er siste 7 dager delt på en vanlig uke. Rundt 0,8–1,3 er passe.'))}</p></details>
      ${ph ? `<button type="button" class="lc-phase ${st ? st.cls : ''}" data-go="mer" data-sub="plan"><span><b>${esc(tr('Fase'))}: ${esc(tr(ph.short))}</b> · ${esc(tr(PC.loadTargetShort(ph.acwr)))}${st ? `<small>${esc(tr(st.cls === 'ok' ? 'Innenfor målet for fasen' : st.cls === 'hi' ? 'Over målet for fasen. Vurder en lettere uke.' : 'Under målet for fasen'))}</small>` : ''}</span><span class="chev">›</span></button>`
        : `<button type="button" class="lc-phase" data-go="mer" data-sub="plan"><span><b>${esc(tr('Velg treningsfase'))}</b><small>${esc(tr('Da får du et belastningsmål som passer perioden du er i.'))}</small></span><span class="chev">›</span></button>`}
    </section>`;
  }

  // Rullende EKG-stripe. Ett slag er 65 enheter bredt, og stripen flyttes ett slag
  // per hjerteslag, så farten følger hvilepulsen (40 til 100 slag i minuttet).
  function heartArt(rhr) {
    const bpm = Math.min(100, Math.max(40, Number(rhr) || 60));
    const beat = 'h14 l3 -5 l3 5 h6 l3 6 l4 -34 l4 44 l3 -16 h8 q5 -9 10 0 h7';
    const d = 'M0 40 ' + Array(4).fill(beat).join(' ');
    return `<svg viewBox="0 0 130 70" class="hb" style="--beat:${(60 / bpm).toFixed(2)}s">
      <g class="hb-run"><path class="hb-glow" d="${d}"></path><path class="hb-line" d="${d}"></path></g>
      <path class="hb-heart" d="M112 14c-3-5-11-4-11 3 0 5 6 9 11 13 5-4 11-8 11-13 0-7-8-8-11-3z"></path></svg>`;
  }

  // Fargerike fliser med små animasjoner for hvert tema.
  function topicTiles(S, paid) {
    const t = today();
    const recent = sortDesc(state.checkins, 'date').filter((c) => PC.daysBetween(c.date, t) <= 7);
    const pick = (k) => { const c = recent.find((x) => x[k] != null && x[k] !== ''); return c ? c[k] : null; };
    const sleep = pick('sleepHours'), hrv = pick('hrv'), rhr = pick('restingHr');
    const tiles = [];
    const tile = (cls, attrs, title, val, unit, sub, art) => `<button type="button" class="tile ${cls}" ${attrs}>
      <div class="tile-art" aria-hidden="true">${art}</div>
      <div class="tile-t">${esc(title)}</div>
      <div class="tile-v">${val}${unit ? `<small> ${esc(unit)}</small>` : ''}</div>
      <div class="tile-s">${esc(sub)}</div></button>`;
    const stars = [[18, 22], [46, 12], [70, 30], [96, 14], [112, 40], [30, 48]].map(([x, y], i) => `<circle class="star" style="--i:${i}" cx="${x}" cy="${y}" r="1.6"></circle>`).join('');
    tiles.push(tile('tl-sleep', 'data-tab="innsjekk"', 'Søvn', sleep == null ? '–' : fmt(sleep), sleep == null ? '' : 't',
      sleep == null ? 'Logg i innsjekken' : 'siste natt',
      `<svg viewBox="0 0 130 70">${stars}<path class="moon" d="M100 18a22 22 0 1 0 22 30 18 18 0 1 1-22-30z"></path>
        <path class="zz" d="M20 58h8l-8 8h8"></path></svg>`));
    tiles.push(tile('tl-heart', Health.supported() ? 'data-go="mer" data-sub="helse"' : 'data-tab="innsjekk"', 'Puls og HRV',
      hrv != null ? esc(hrv) : rhr != null ? esc(rhr) : '–', hrv != null ? 'ms' : rhr != null ? 'bpm' : '',
      hrv != null ? (rhr != null ? 'HRV · hvilepuls ' + rhr : 'HRV') : rhr != null ? 'hvilepuls' : 'Fra klokken eller innsjekk',
      heartArt(rhr)));
    if (paid) {
      const tot = PC.foodTotals(Food.entries(t)).sum; const g = Food.goal() || {};
      const kcal = Math.round(tot.kcal || 0); const goal = g.kcal ? Math.round(g.kcal) : null;
      const pct = goal ? Math.min(1, kcal / goal) : 0; const C = 2 * Math.PI * 22;
      const m = (v, gv) => (gv ? Math.min(1, (v || 0) / gv) : 0);
      const arc = (r, p, cls) => { const c = 2 * Math.PI * r; return `<circle class="${cls}" cx="100" cy="35" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" style="--c:${c.toFixed(1)}"></circle>`; };
      tiles.push(tile('tl-food', 'data-action="food-open"', 'Kosthold', kcal ? `<span data-count="${kcal}">${fmt(kcal, 0)}</span>` : '0', 'kcal',
        goal ? `av ${fmt(goal, 0)} kcal` : 'Logg dagens mat',
        `<svg viewBox="0 0 130 70"><g class="donut">${arc(28, pct, 'd0')}${arc(21, m(tot.prot, g.prot), 'd1')}${arc(14, m(tot.carb, g.carb), 'd2')}</g>
          <circle class="seed" cx="22" cy="48" r="5"></circle><circle class="seed s2" cx="38" cy="56" r="3.5"></circle></svg>`));
    } else {
      tiles.push(tile('tl-food', 'data-action="food-open"', 'Kosthold', '?', '', 'Hva er i maten?',
        `<svg viewBox="0 0 130 70"><g class="donut"><circle class="d0" cx="100" cy="35" r="28" stroke-dasharray="176" stroke-dashoffset="60" style="--c:176"></circle></g><circle class="seed" cx="22" cy="48" r="5"></circle></svg>`));
    }
    const streak = streakDays();
    tiles.push(tile('tl-streak', 'data-tab="innsjekk"', 'På rad', String(streak), streak === 1 ? 'dag' : 'dager', streak ? 'med innsjekk' : 'Start i dag',
      `<svg viewBox="0 0 130 70"><path class="flame f1" d="M98 8c3 12 18 18 18 34a18 18 0 0 1-36 0c0-7 4-12 8-15 0 5 3 9 6 10-2-12 2-21 4-29z"></path>
        <path class="flame f2" d="M98 30c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 2 5 3 5-1-6 1-10 2-14z"></path></svg>`));
    if (paid && !isFollower()) {
      const inj = S.activeInjuries.length;
      tiles.push(tile('tl-inj', 'data-go="innsjekk" data-sub="mal"', 'Skader', String(inj), '', inj ? S.activeInjuries.map((x) => x.area).slice(0, 2).join(', ') : 'ingen aktive',
        `<svg viewBox="0 0 130 70"><g class="body"><circle cx="100" cy="12" r="7"></circle><path d="M100 20v24M100 26l-14 10M100 26l14 10M100 44l-9 22M100 44l9 22"></path></g>
          ${inj ? '<circle class="ping" cx="109" cy="56" r="4"></circle><circle class="ping p2" cx="109" cy="56" r="4"></circle>' : ''}</svg>`));
      if (S.weight) tiles.push(tile('tl-weight', 'data-go="innsjekk" data-sub="vekt"', 'Vekt', fmt(S.weight.nowKg), 'kg', `mål ${fmt(S.weight.targetKg)} kg`,
        `<svg viewBox="0 0 130 70"><path class="scale" d="M76 60a26 26 0 0 1 52 0"></path><line class="needle" x1="102" y1="60" x2="102" y2="38"></line></svg>`));
      const tests = (state.tests || []).length;
      tiles.push(tile('tl-tests', 'data-go="innsjekk" data-sub="progresjon"', 'Tester', String(tests), tests === 1 ? 'måling' : 'målinger', 'progresjon over tid',
        `<svg viewBox="0 0 130 70"><polyline class="tspark" points="70,58 84,50 96,54 108,34 122,22"></polyline><circle class="sparkdot" cx="122" cy="22" r="4"></circle></svg>`));
    }
    return `<div class="tiles" role="list">${tiles.join('')}</div>`;
  }

  function trendCard(S) {
    const F = S.form;
    const pts = homeTrend === '12' ? F.weekReadiness.map((y, i) => ({ y, x: F.weekStarts[i] })) : S.readinessTrend;
    return `<section class="card trendcard">
      <div class="row"><h3 style="margin:0">Dagsform over tid</h3>
        <div class="seg mini" role="group" aria-label="Periode">
          <button type="button" data-home-trend="14" aria-pressed="${homeTrend !== '12'}">14 dager</button>
          <button type="button" data-home-trend="12" aria-pressed="${homeTrend === '12'}">12 uker</button></div></div>
      ${chart(pts, '/100')}
      <p class="muted small" style="margin:6px 0 0">${homeTrend === '12' ? 'Snitt per uke: utviklingen i grunnformen.' : 'Hver dag: svingningene i dagsformen.'}</p></section>`;
  }

  // Dagens råd: begrunnelsen for dagens beslutning først (samme svar som dagsformkortet), så de andre rådene.
  function dayRecs(S) {
    const D = dayDecisionOf(S); const tip = formTip(S, D);
    const rest = S.recs.filter((x) => x !== 'Ingen varsler i dag.');
    return D.key === 'innsjekk' ? (rest.length ? rest : S.recs) : [`${tr(tip.t)}. ${tip.p}`, ...rest];
  }
  function adviceHtml(recs) {
    const icon = (x) => glyph(/smerte|pain/i.test(x) ? 'pain' : /ACWR|belastning/i.test(x) ? 'trend' : /dagsform/i.test(x) ? 'battery' : /vekt/i.test(x) ? 'scale' : /Monotoni/i.test(x) ? 'repeat' : 'ok');
    return `<div class="advice">${recs.map((x, i) => `<div class="adv" style="--i:${i}"><span class="adv-i" aria-hidden="true">${icon(x)}</span><p>${esc(x)}</p></div>`).join('')}</div>`;
  }

  // G5: Hjem viser det viktigste rådet. Resten ligger ett trykk unna.
  function homeAdviceHtml(recs) {
    if (recs.length <= 1) return adviceHtml(recs);
    return `${adviceHtml(recs.slice(0, 1))}<details class="adv-more"><summary>${esc(recs.length - 1 === 1 ? tr('Ett råd til') : `${recs.length - 1} ${tr('råd til')}`)}</summary>${adviceHtml(recs.slice(1))}</details>`;
  }

  // Langsiktig råd: de neste ukene og månedene, eget kort under dagens råd.
  const LONG_IC = { event: 'target', phase: 'trend', load: 'repeat', hverdag: 'moon', trening: 'strength', rest: 'sleep' };
  function longAdviceHtml() {
    let list = [];
    try { let need = null; try { need = Food.need(); } catch (e) { need = null; } list = PC.longAdvice(state, today(), need); } catch (e) { return ''; }
    if (!list.length) return '';
    return `<h2>${esc(tr('Langsiktig råd'))}</h2>
      <p class="muted small" style="margin-top:-6px">${esc(tr('Det store bildet for de neste ukene og månedene.'))}</p>
      <div class="advice long">${list.map((x, i) => `<div class="adv" style="--i:${i}"${x.key === 'phase' ? ' data-action="phase-go" role="button" tabindex="0"' : x.key === 'event' ? ' data-go="innsjekk" data-sub="kalender" role="button" tabindex="0"' : ''}>
        <span class="adv-i" aria-hidden="true">${glyph(LONG_IC[x.key] || 'bulb')}</span><p><b>${esc(tr(x.title))}</b><span>${esc(tr(x.text))}</span></p></div>`).join('')}</div>`;
  }

  function recentStrip(list) {
    if (!list.length) return `<div class="empty">Ingen økter ennå. Trykk <b>+</b> i menyen for å logge en.</div>`;
    const max = Math.max(...list.map((s) => PC.sessionLoad(s)), 1);
    return `<div class="sessstrip">${list.map((s) => {
      const l = PC.sessionLoad(s);
      const tag = s.hr ? 'button' : 'div';
      return `<${tag} class="sess ty-${esc(s.type)}${s.hr ? ' tap' : ''}"${s.hr ? ` type="button" data-open-sheet="hr" data-id="${esc(s.id)}"` : ''}><div class="sess-b" style="--h:${Math.round(20 + 80 * l / max)}%"></div>
        <div class="sess-t">${esc(SESSION_TYPES[s.type] || s.type)}</div>
        <div class="sess-s">${esc(shortDate(s.date))} · ${esc(s.minutes)} min${s.rpe != null ? ` · ${esc(intWord(s.rpe))}` : ''}${s.feel ? ` · ${FEEL_FACE[s.feel]} ${s.feel}/5` : ''}${s.hr ? ` · ${glyph('heart', 'inl hr')} ${esc(s.hr.avg)}` : ''}</div>
        </${tag}>`;
    }).join('')}</div>`;
  }

  // Forklaring av formscoren: hva kort og lang sikt består av.
  // Utvidbar rad: kort sammendrag, og ved trykk korte fakta og tips i punkter (ikke lange tekster).
  function fsMore(head, facts, tips) {
    return `<details class="fs-x"><summary>${head}<i class="fs-chev" aria-hidden="true">›</i></summary><div class="fs-xb">
      ${facts && facts.length ? `<dl>${facts.map((f) => `<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl>` : ''}
      ${tips && tips.length ? `<div class="fs-tips"><b>Slik påvirker du den</b><ul>${tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    </div></details>`;
  }
  function formSheet() {
    const S = PC.computeState(state, today()); const F = S.form; const P = F.parts; const C = S.checkin || {};
    const lvl = (v) => (v == null ? '–' : LEVELS[levelOf(v)]);
    const ring = (v, cls) => {
      const L = 2 * Math.PI * 12; const p = v == null ? 0 : Math.max(0, Math.min(100, v)) / 100;
      return `<svg class="fm-ring ${cls}" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12"></circle>
        <circle class="on" cx="16" cy="16" r="12" style="stroke-dasharray:${L.toFixed(1)};--off:${(L * (1 - p)).toFixed(1)}"></circle></svg>`;
    };
    const tile = (cls, name, when, v) => `<div class="fs-tile ${cls}">${ring(v, cls)}
        <div><small>${esc(name)}</small><b>${esc(lvl(v))}</b><span>${esc(when)}</span></div></div>`;
    const dots = (n) => `<span class="fs-dots" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i${n != null && i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
    const why = formWhy(F);
    const k = F.short, l = F.long;
    const note = why || (k == null ? 'Gjør dagens innsjekk, så ser du hvordan du er i dag.'
      : l == null ? 'Grunnformen kommer etter noen uker med trening og innsjekk.'
      : k - l >= 10 ? 'Du er i god form i dag. Bygg videre gradvis, så holder det seg.'
      : k - l <= -10 ? 'Dagen er tyngre enn vanlig, men du har et godt fundament å stå på.'
      : 'Dagen din og treningen over tid henger godt sammen.');
    // Dagsform: hver del av innsjekken med verdi, og tips ved trykk.
    const n = (x) => (x == null || x === '' ? null : Number(x));
    const hrs = n(C.sleepHours);
    const sleepN = hrs == null ? null : hrs >= 8 ? 5 : hrs >= 7 ? 4 : hrs >= 6 ? 3 : hrs >= 5 ? 2 : 1;
    const scaleTxt = (key) => { const v = n(C[key]); return !v ? '–' : SCALES[key].labels[v - 1] || '–'; };
    const dRow = (name, val, dn, facts, tips) => fsMore(`<span class="fs-xn">${esc(name)}</span><span class="fs-xv">${esc(val)}</span>${dots(dn)}`, facts, tips);
    const daily = [
      dRow('Søvn', hrs == null ? '–' : `${fmt(hrs, 1)} t`, sleepN,
        [['Din søvn', hrs == null ? 'Ikke registrert i dag' : `${fmt(hrs, 1)} timer` + (n(C.sleepQuality) ? ` · ${scaleTxt('sleepQuality').toLowerCase()}` : '')], ['Best for formen', '8 timer eller mer']],
        ['Legg deg til samme tid hver kveld', 'Mørkt, kjølig soverom', 'Unngå skjerm og koffein sent på dagen']),
      dRow('Energi', scaleTxt('fatigue'), n(C.fatigue), [['Hva det er', 'Hvor mye overskudd du kjenner nå']],
        ['Spis et skikkelig måltid 2–3 timer før trening', 'Drikk jevnt gjennom dagen', 'Lav energi flere dager på rad: legg inn en rolig dag']),
      dRow('Stølhet', scaleTxt('soreness'), n(C.soreness), [['Hva det er', 'Hvor støle musklene er etter trening']],
        ['Rolig bevegelse og lett aktivitet', 'Nok protein gjennom dagen', 'Søvn gir mest restitusjon']),
      dRow('Humør', scaleTxt('mood'), n(C.mood), [['Hva det er', 'Hvordan du har det mentalt i dag']],
        ['Trening med andre gir ofte bedre humør', 'Dagslys og en kort tur hjelper']),
      dRow('Stress', scaleTxt('stress'), n(C.stress), [['Hva det er', 'Stress utenfor trening, som jobb, skole og hverdag']],
        ['Mye stress tåler mindre hard trening', 'Rolig pust i noen minutter før sengetid']),
    ];
    if (C.hrv != null && C.hrv !== '') daily.push(dRow('HRV', `${C.hrv} ms`, null, [['Hva det er', 'Variasjonen mellom hjerteslagene. Høyere enn din normal er bra']], ['Påvirkes av søvn, stress, alkohol og sykdom']));
    if (C.restingHr != null && C.restingHr !== '') daily.push(dRow('Hvilepuls', `${C.restingHr} slag/min`, null, [['Hva det er', 'Pulsen når du våkner. 5 eller flere slag over din normal kan bety at kroppen trenger hvile']], ['Mål på samme måte hver morgen']));
    // Grunnform: delene med nivå og strek, og ved trykk hva det er og hvordan du bygger det.
    const gRow = (name, v, what, now, tips) => fsMore(`<span class="fs-xn">${esc(name)}</span><span class="fs-xv">${esc(v == null ? 'Ikke nok data' : lvl(v))}</span><span class="fbar"><i style="width:${v == null ? 0 : v}%"></i></span>`,
      [['Hva det er', what], ['Din status', v == null ? 'Ikke nok data ennå' : now]], tips);
    const base = [
      gRow('Treningsmengde', P.capacity, 'Hvor mye du har trent de siste 4 ukene, sammenlignet med ditt beste nivå', P.capacity >= 80 ? 'Nær ditt beste nivå' : P.capacity >= 50 ? 'Litt under ditt beste nivå' : 'Godt under ditt beste nivå',
        ['Øk treningen litt hver uke, ikke mye på en gang', 'Hver 3.–4. uke kan være litt lettere']),
      gRow('Jevnhet', P.consistency, 'Hvor mange av de siste 6 ukene du har trent minst to ganger', `${Math.round((P.consistency || 0) / 100 * 6)} av 6 uker med minst to økter`,
        ['To økter i uka er nok til å holde formen', 'Logg alle øktene, også de korte']),
      gRow('Dagsform over tid', P.readiness, 'Snittet av dagsformen din de siste 4 ukene', 'Basert på innsjekkene dine',
        ['Sjekk inn hver dag, så blir bildet riktigere', 'Lav over tid: se på søvn, mat og stress']),
      gRow('Søvn over tid', P.sleep, 'Snittet av søvnen din de siste 4 ukene', 'Basert på innsjekkene dine',
        ['8 timer eller mer gir best effekt', 'Jevne tider er viktigere enn å sove lenge i helgene']),
    ];
    const how = fsMore('<span class="fs-xn">Slik regnes det ut</span><span></span><span></span>',
      [['Samlet form', '60 % dagsform + 40 % grunnform'], ['Skala', '0 til 100, delt i fem nivåer'], ['Nivåene', ZONES.map((x) => `${x.label} ${x.from}–${x.to}`).join(' · ')],
        ['Dine tall', `Dagsform ${k == null ? '–' : k} · Grunnform ${l == null ? '–' : l} · Samlet ${F.total == null ? '–' : F.total}`]], null);
    return `<div class="fsheet">
      <section class="fs-card">${formScale(F)}</section>
      <h4 class="fs-h">Hva formen består av</h4>
      <section class="fs-card">
        <div class="fs-tiles">${tile('fm-k', 'Dagsform', 'I dag', k)}${tile('fm-l', 'Grunnform', 'Siste ukene', l)}</div>
        <p class="fs-note">${why ? '<b>Hvorfor ikke hardere?</b> ' : ''}${esc(note)}</p>
      </section>
      <h4 class="fs-h">Dagsform i dag</h4>
      <section class="fs-card fs-list">${S.checkin ? daily.join('') : '<p class="fs-sub" style="margin:0">Gjør dagens innsjekk, så ser du hva som påvirker dagsformen.</p>'}
        ${F.penalty ? '<p class="fs-sub">Trukket litt ned fordi du har trent mye mer enn vanlig siste uka.</p>' : ''}</section>
      <h4 class="fs-h">Grunnform</h4>
      <section class="fs-card fs-list">${base.join('')}</section>
      <section class="fs-card fs-list" style="margin-top:16px">${how}</section>
      <p class="fs-sub" style="text-align:center">Trykk på en rad for å se mer</p>
    </div>`;
  }



  function viewHjem() {
    if (isFollower()) return viewFolgerHjem();
    if (!isPaid()) return viewHjemFree();
    const S = PC.computeState(state, today());
    const streak = streakDays();
    const newUser = !hasData(state);
    const anim = homeAnim();
    return `<div class="home${anim}">
      <div class="screen-head">
        <div><div class="greet">${esc(new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }))}</div>
          <h1>Hei, ${esc(state.athlete.name || me?.name || 'der')}</h1></div>
        <div class="head-right">${streak > 0 ? `<span class="streak" aria-label="${streak} dager på rad">${FLAME}${streak}</span>` : ''}${socBtnHtml()}${Notif.bell()}</div>
      </div>
      ${socStoriesHtml()}
      ${newUser ? `<div class="ok-note"><b>Velkommen!</b> Start med innsjekk, logg en økt, og legg inn en test når du er klar.</div>` : ''}
      ${coachSetCardHtml(true)}
      ${parentHomeHtml()}
      ${homeHero(S, anim)}
      ${noeSkjerHtml()}
      ${todayPlanHtml()}
      <h2>Dagens råd</h2>
      ${homeAdviceHtml(dayRecs(S))}
      ${energyCardHtml(true)}
      ${topicTiles(S, true)}
      ${profileFocusHtml()}
      ${connectCard()}
      <button type="button" class="card tap home-more" data-tab="innsjekk"><span class="fic" aria-hidden="true">${glyph('trend')}</span>
        <span><b>${esc(tr('Uka di og trendene'))}</b><small>${esc(tr('Belastning, trender og siste økter i Oppfølging.'))}</small></span><span class="chev">›</span></button>
      ${socHomeHtml()}
      ${syncBar()}</div>`;
  }

  // G5: dybden fra Hjem, vist i Oppfølging. Hjem svarer på «hva nå».
  function folgDepthHtml() {
    const S = PC.computeState(state, today());
    const recent = sortDesc(state.sessions, 'date').slice(0, 6);
    return `<h2>${esc(tr('Uka di og trendene'))}</h2>
      ${longAdviceHtml()}
      ${loadCard(S, '')}
      ${trendCard(S)}
      ${assessHtml()}
      ${recent.length ? `<h2>${esc(tr('Siste økter'))}</h2>${recentStrip(recent)}` : ''}`;
  }

  function syncBar() {
    return token ? `<p class="muted small" style="margin-top:18px;text-align:center">Synk: <span id="sync-text">${esc(syncText)}</span></p>`
      : `<p class="muted small" style="margin-top:18px;text-align:center">Lokal modus. <button class="back small" data-go="mer" data-sub="data">Logg inn for å synke</button></p>`;
  }

  // ---------- Fra treneren (utøversiden) ----------
  // Det treneren har satt: kostholdsmål (brukes i stedet for utøverens eget), belastning, fokus,
  // faste ukeoppfølginger og trenerens vurderinger. Hentes fra serveren når utøveren har en godkjent coach.
  let coachSet = null;
  async function loadCoachSet() {
    if (!token || isFollower() || !links || !links.asAthlete.some((l) => l.status === 'approved')) { coachSet = null; return; }
    try { coachSet = await api('GET', '/api/coach-settings'); } catch (e) { /* beholder det vi har */ }
  }
  function coachFoodGoal() {
    const g = coachSet && coachSet.settings && coachSet.settings.foodGoal;
    return g && g.kcal ? g : null;
  }
  // Kostholdsmålet som gjelder: trenerens først, så utøverens eget.
  function foodGoalNow() { return coachFoodGoal() || state.athlete.foodGoal; }
  function loadLimitParts(l) {
    if (!l) return [];
    const out = [];
    if (l.change) out.push(`${l.change > 0 ? '+' : '−'}${Math.abs(l.change)} % belastning`);
    if (l.maxRpe) out.push(`${tr('maks intensitet')}: ${intWord(l.maxRpe).toLowerCase()}`);
    if (l.maxSessions != null) out.push(`maks ${l.maxSessions} ${l.maxSessions === 1 ? 'økt' : 'økter'} i uken`);
    if (l.restDays) out.push(`${l.restDays} ${l.restDays === 1 ? 'hviledag' : 'hviledager'}`);
    return out;
  }
  const ASSESS_KEYS = [['progresjon', 'Progresjon'], ['belastning', 'Belastning'], ['restitusjon', 'Restitusjon'], ['kosthold', 'Kosthold'], ['motivasjon', 'Motivasjon']];
  const monthName = (p) => { const d = new Date(p + '-15T12:00:00'); return d.toLocaleDateString(LOC, { month: 'long', year: 'numeric' }); };
  const assessTitle = (a) => (a.kind === 'mnd' ? `Månedsvurdering ${monthName(a.period)}` : `Ukevurdering uke ${isoWeek(a.period)}`);
  function assessmentHtml(a, canDelete, athleteId) {
    const r = Object.entries(a.ratings || {});
    return `<section class="card assess">
      <div class="row"><b>${esc(assessTitle(a))}</b><span class="muted small">${esc(a.byName || '')}</span></div>
      ${r.length ? `<div class="chips" style="margin:8px 0">${r.map(([k, v]) => `<span class="pill">${esc((ASSESS_KEYS.find((x) => x[0] === k) || [k, k])[1])} ${esc(v)}/10</span>`).join('')}</div>` : ''}
      ${a.text ? `<p class="small" style="white-space:pre-wrap">${esc(a.text)}</p>` : ''}
      ${a.nextFocus ? `<p class="small"><b>Fokus videre:</b> ${esc(a.nextFocus)}</p>` : ''}
      ${canDelete ? `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn small ghost" data-action="coach-assess" data-id="${esc(athleteId)}" data-kind="${esc(a.kind)}" data-period="${esc(a.period)}">Endre</button>
        <button class="btn small danger" data-action="coach-assess-del" data-id="${esc(athleteId)}" data-kind="${esc(a.id)}">Slett</button></div>` : ''}</section>`;
  }

  // Kortet på Oppfølging (utøver). compact = kort versjon på Hjem, bare når det er noe å gjøre eller vite.
  function coachSetCardHtml(compact) {
    if (!coachSet) return '';
    const s = coachSet.settings || {};
    const due = coachSet.due || {};
    const last = (coachSet.assessments || [])[0];
    const load = loadLimitParts(s.load);
    const fg = s.foodGoal;
    if (compact) {
      if (!due.athleteReview && !s.focus && !load.length) return '';
      return `<button class="card tap coachset-mini" data-go="innsjekk" data-sub="${due.athleteReview ? 'uke' : ''}">${glyph('users', 'inl')}
        <span style="flex:1;min-width:0"><b>${esc(due.athleteReview ? 'Treneren ber om ukeoppfølging' : 'Fra treneren')}</b>
          <span class="muted small">${esc(due.athleteReview ? 'Tar et par minutter. Trykk for å starte.' : [s.focus, load.join(' · ')].filter(Boolean).join(' · '))}</span></span><span class="chev">›</span></button>`;
    }
    const rows = [];
    if (due.athleteReview) rows.push(`<button class="setting frow cs-due" data-sub="uke"><span class="fic">${glyph('week')}</span><span class="frl"><b>Ukeoppfølging</b><small>Treneren ber om en oppsummering av uken</small></span><span class="pill warn">Ta nå</span></button>`);
    if (s.focus) rows.push(`<div class="cs-row"><span class="fic">${glyph('target')}</span><span><small>Fokus</small><b>${esc(s.focus)}</b></span></div>`);
    if (load.length) rows.push(`<div class="cs-row"><span class="fic">${glyph('trend')}</span><span><small>Belastning</small><b>${esc(load.join(' · '))}</b>${s.load.note ? `<em>${esc(s.load.note)}</em>` : ''}</span></div>`);
    if (fg) rows.push(`<button class="cs-row tap" data-open-sheet="food-goal"><span class="fic">${glyph('food')}</span><span><small>Kostholdsmål</small><b>${fmt(fg.kcal, 0)} kcal${fg.prot ? ` · ${fg.prot} g protein` : ''}</b>${fg.note ? `<em>${esc(fg.note)}</em>` : ''}</span><span class="chev">›</span></button>`);
    if (last) rows.push(`<button class="cs-row tap" data-open-sheet="coach-assess-list"><span class="fic">${glyph('bulb')}</span><span><small>${esc(assessTitle(last))}</small><b>${esc((last.text || 'Se vurderingen').slice(0, 90))}${(last.text || '').length > 90 ? '…' : ''}</b></span><span class="chev">›</span></button>`);
    if (!rows.length) return '';
    return `<h2>Fra treneren${s.byName ? ` <span class="muted">${esc(s.byName)}</span>` : ''}</h2><section class="card coachset">${rows.join('')}</section>`;
  }

  // ---------- Trenerens verktøy ----------
  let athTab = 'oversikt';
  const Trener = {
    find(id) { return (followed || []).find((x) => x.athleteId === id); },
    async refresh(id) {
      try {
        const r = await api('GET', `/api/athletes/${id}/summary`);
        const f = Trener.find(id);
        if (f) f.summary = r.summary;
      } catch (e) { /* viser det vi har */ }
    },
    async saveSettings(id, patch) {
      const r = await api('PUT', `/api/athletes/${id}/settings`, patch);
      const f = Trener.find(id);
      if (f && f.summary) f.summary.settings = r.settings;
      await Trener.refresh(id);
    },
  };
  const dowNow = () => (new Date(today() + 'T12:00:00').getDay() + 6) % 7;

  // Oppgaver for treneren denne uken, samlet fra alle utøvere.
  function coachTodo() {
    const out = [];
    for (const f of followed || []) {
      const s = f.summary;
      if (f.locked || !s || s.empty) continue;
      const id = f.athleteId;
      const due = s.due || {};
      const top = (s.insights || []).find((x) => x.level === 'høy');
      if (top) out.push({ p: 0, name: s.name, text: top.title, btn: 'Se', attr: `data-action="athlete-open" data-id="${esc(id)}"` });
      if (due.coachWeek) out.push({ p: 1, name: s.name, text: 'Ukevurdering', btn: 'Vurder', attr: `data-action="coach-assess" data-id="${esc(id)}" data-kind="uke"` });
      if (due.coachMonth) out.push({ p: 1, name: s.name, text: 'Månedsvurdering', btn: 'Vurder', attr: `data-action="coach-assess" data-id="${esc(id)}" data-kind="mnd"` });
      if (s.nextWeekPlanned === 0 && dowNow() >= 2) out.push({ p: 2, name: s.name, text: 'Ingen plan for neste uke', btn: 'Planlegg', attr: `data-action="coach-do" data-id="${esc(id)}" data-kind="plan-next"` });
    }
    return out.sort((a, b) => a.p - b.p).slice(0, 8);
  }

  function coachShortcutsHtml() {
    const b = (kind, ic, chip, label, sub) => capHtml(`data-action="coach-pick" data-kind="${kind}"`, chip, ic, label, sub);
    return `<div class="hh-caps coach-caps">
      ${b('plan-next', 'calendar', 'Plan', 'Planlegg', 'neste uke')}
      ${b('uke', 'week', 'Uke', 'Vurder', 'progresjon')}
      ${b('mnd', 'trend', 'Måned', 'Vurder', 'utvikling')}
      ${b('juster', 'target', 'Juster', 'Mål', 'mat og last')}</div>`;
  }

  function coachTodoHtml() {
    const list = coachTodo();
    if (!list.length) return '';
    return `<h2 class="grp">Å gjøre <span class="muted">${list.length}</span></h2><section class="card todo">
      ${list.map((x) => `<div class="todo-row"><span style="flex:1;min-width:0"><b>${esc(x.name)}</b><span class="muted small">${esc(x.text)}</span></span>
        <button class="btn small" ${x.attr}>${esc(x.btn)}</button></div>`).join('')}</section>`;
  }

  // ---------- Trenerens Hjem ----------
  // Fire store widgets for det man gjør oftest, og en oversikt der utøverne rister (som når man redigerer
  // hjemskjermen på iPhone). Velger man en utøver, kommer ukeplanen hennes eller hans rett under.
  let coachStartShown = false;
  const CoachHome = { ov: false, sel: null, view: 'plan' };
  function coachActive() { return (followed || []).filter((f) => !f.locked && f.summary); }
  // Aktivitet fra utøverne: det de logger eller endrer. Vises stille under hver utøver, uten å riste.
  const Activity = {
    data: null, at: 0, loading: null, prev: {},
    load(force) {
      if (this.loading || (!force && this.data && Date.now() - this.at < 60e3)) return this.loading;
      this.loading = api('GET', '/api/coach/activity').then((r) => { this.data = r.activity || {}; this.at = Date.now(); })
        .catch(() => { this.data = this.data || {}; this.at = Date.now(); }).finally(() => { this.loading = null; });
      return this.loading;
    },
    key() { return 'pc.act.seen.' + (me ? me.id : ''); },
    seenMap() { try { return JSON.parse(localStorage.getItem(this.key()) || '{}'); } catch (e) { return {}; } },
    seenAt(id) { return Number(this.seenMap()[id]) || 0; },
    list(id) { return (this.data && this.data[id]) || []; },
    unseen(id) { const t = this.seenAt(id); return this.list(id).filter((x) => x.at > t).length; },
    markSeen(id) {
      this.prev[id] = this.seenAt(id);
      const m = this.seenMap(); m[id] = Date.now();
      try { localStorage.setItem(this.key(), JSON.stringify(m)); } catch (e) { /* fullt lager: ikke så farlig */ }
    },
  };
  function actRowHtml(x, fresh) {
    return `<li class="act-i${fresh ? ' new' : ''}"><span class="act-ic k-${esc(x.kind)}">${glyph(x.ic || 'dot')}</span><span class="act-t">${esc(x.text)}</span><time>${esc(agoShort(x.at))}</time></li>`;
  }
  // Lista under valgt utøver: det nyeste først, nye markert, resten bak «Vis alle».
  function coachActHtml(f) {
    const list = Activity.list(f.athleteId);
    if (!list.length) return Activity.data ? `<p class="act-none muted small">${esc(tr('Ingen ny aktivitet ennå. Det utøveren logger eller endrer dukker opp her.'))}</p>` : '';
    const prev = Activity.prev[f.athleteId] != null ? Activity.prev[f.athleteId] : Activity.seenAt(f.athleteId);
    const nNew = list.filter((x) => x.at > prev).length;
    const first = list.slice(0, Math.max(4, Math.min(nNew, 8)));
    const rest = list.slice(first.length, 30);
    return `<div class="act"><div class="act-h"><b>${esc(tr('Siste fra'))} ${esc(String(f.summary.name || '').split(' ')[0])}</b>${nNew ? `<span class="act-n">${nNew} ${esc(tr(nNew === 1 ? 'ny' : 'nye'))}</span>` : ''}</div>
      <ul class="act-l">${first.map((x) => actRowHtml(x, x.at > prev)).join('')}</ul>
      ${rest.length ? `<details class="act-more"><summary>${esc(tr('Vis alle'))} (${list.length})</summary><ul class="act-l">${rest.map((x) => actRowHtml(x, false)).join('')}</ul></details>` : ''}</div>`;
  }
  // Når oversikten er lukket: én linje per utøver med det siste de gjorde. Trykk for å åpne utøveren.
  function coachFeedHtml(list) {
    if (!Activity.data) return '';
    const rows = list.map((f) => ({ f, last: Activity.list(f.athleteId)[0], n: Activity.unseen(f.athleteId) }))
      .filter((r) => r.last && Date.now() - r.last.at < 7 * 864e5).sort((a, b) => (b.n > 0) - (a.n > 0) || b.last.at - a.last.at).slice(0, 6);
    if (!rows.length) return '';
    return `<section class="feed"><div class="act-h"><b>${esc(tr('Siste nytt'))}</b></div>
      ${rows.map(({ f, last, n }) => `<button type="button" class="feed-r${n ? ' new' : ''}" data-action="cs-pick" data-id="${esc(f.athleteId)}" data-open="1">
        <span class="ov-av xs t-${esc(traffOf(f.summary))}">${esc(initialsOf(f.summary.name))}</span>
        <span class="feed-m"><b>${esc(String(f.summary.name || '').split(' ')[0])}</b><small>${esc(last.text)}</small></span>
        <span class="feed-s">${n ? `<i class="act-dot">${n > 9 ? '9+' : n}</i>` : ''}<time>${esc(agoShort(last.at))}</time></span></button>`).join('')}</section>`;
  }
  // Legg til utøver: samme knapp øverst på Hjem og Oppfølging, så den alltid er lett å finne.
  function addAthBtn() {
    return `<button type="button" class="hbtn" data-open-sheet="add-athlete" aria-label="${esc(tr('Legg til utøver'))}">${glyph('adduser')}</button>`;
  }
  function addAthleteSheet() {
    const pend = (links ? links.asFollower : []).filter((l) => l.status !== 'approved');
    return `<div class="add-sheet">
      <ol class="add-steps">
        <li><span>1</span><p>${esc(tr('Utøveren åpner Oppfølging → Trener og tilgang og trykker Lag kode.'))}</p></li>
        <li><span>2</span><p>${esc(tr('Du skriver inn koden her.'))}</p></li>
        <li><span>3</span><p>${esc(tr('Utøveren godkjenner. Da ser du dagsform, plan og økter, og dere kan chatte.'))}</p></li></ol>
      <form data-form="accept-code" novalidate class="add-form">
        <input type="text" name="code" autocapitalize="characters" autocomplete="off" placeholder="${esc(tr('Kode, f.eks. 1A2B3C4D'))}" maxlength="8" required>
        <button class="btn block" type="submit">${esc(tr('Send forespørsel'))}</button></form>
      ${pend.length ? `<p class="nf-q">${esc(tr('Venter på godkjenning'))}</p><div class="list">${pend.map((l) => `<div class="item"><div><div class="t">${esc(l.person)}</div><div class="s">${esc(tr('Sendt, venter på utøveren'))}</div></div>
        <button class="btn small ghost" data-action="unlink" data-id="${esc(l.id)}">${esc(tr('Trekk tilbake'))}</button></div>`).join('')}</div>` : ''}
    </div>`;
  }
  function viewCoachStart() {
    if (followed == null) { loadFollowed().then(render).catch(() => {}); }
    if (Chat.threads == null) Chat.loadThreads().then(() => { if (tab === 'start') render(); });
    { const ld = Activity.load(); if (ld) ld.then(() => { if (tab === 'start') render(); }); }
    const h = new Date().getHours();
    const hi = h < 10 ? 'God morgen' : h < 17 ? 'Hei' : 'God kveld';
    const head = `<div class="screen-head"><div><div class="greet">${esc(tr(hi))}${me && me.name ? ', ' + esc(me.name.split(' ')[0]) : ''}</div><h1>${esc(tr('Hjem'))}</h1></div><div class="head-right">${addAthBtn()}${Notif.bell()}</div></div>`;
    if (followed == null) return `${head}<p class="muted">${esc(tr('Laster…'))}</p>`;
    const parBox = parentHomeHtml();
    const list = coachActive();
    if (!list.length) {
      return `${head}<button type="button" class="card tap empty-cta" data-open-sheet="add-athlete"><span class="ec-ic">${glyph('adduser')}</span><b>${esc(tr('Legg til din første utøver'))}</b>
        <span class="muted small">${esc(tr('Utøveren lager en kode under Oppfølging → Trener og tilgang. Trykk her og skriv den inn.'))}</span></button>${parBox}`;
    }
    const unread = Chat.unread();
    const need = list.filter((f) => attLevel(f.summary) <= 1).length;
    const noPlan = list.filter((f) => f.summary.nextWeekPlanned === 0).length;
    const noCi = list.filter((f) => traffOf(f.summary) === 'ukjent').length;
    const nAct = list.reduce((n, f) => n + Activity.unseen(f.athleteId), 0);
    const w = [
      { ic: 'chat', t: 'Send melding', v: esc(unread ? `${unread} ${tr(unread === 1 ? 'ulest' : 'uleste')}` : tr('Skriv til en utøver')), s: unread ? tr('Trykk for å lese og svare') : tr('Velg hvem du vil skrive til'), alert: unread > 0, badge: unread ? (unread > 9 ? '9+' : unread) : '', attr: unread ? 'data-action="chat-list"' : 'data-action="coach-pick" data-kind="msg"' },
      { ic: 'calendar', t: 'Plan', v: esc(tr('Lag eller endre')), s: noPlan ? `${noPlan} ${tr(noPlan === 1 ? 'mangler plan neste uke' : 'mangler plan neste uke')}` : tr('Alle har plan neste uke'), alert: noPlan > 0, badge: noPlan || '', attr: 'data-action="coach-pick" data-kind="plan"' },
      { ic: 'bell', t: 'Påminnelse', v: esc(tr('Send varsel')), s: noCi ? `${noCi} ${tr('har ikke sjekket inn i dag')}` : tr('Innsjekk, møte eller frist'), attr: 'data-open-sheet="coach-remind"' },
      { ic: 'users', t: 'Oversikt', v: esc(`${list.length} ${tr(list.length === 1 ? 'utøver' : 'utøvere')}`), s: need ? `${need} ${tr('trenger deg nå')}` : nAct ? `${nAct} ${tr(nAct === 1 ? 'ny hendelse' : 'nye hendelser')}` : tr('Se uka til hver utøver'), tone: CoachHome.ov ? 'sel' : '', attr: 'data-action="cs-overview"' },
    ];
    return `${head}${fwGrid(w)}${CoachHome.ov ? coachOverviewHtml(list) : coachFeedHtml(list) || `<p class="muted small cs-hint">${esc(tr('Trykk på Oversikt for å velge en utøver og se uka.'))}</p>`}`;
  }
  // S6 (R6): hvem trenger oppmerksomhet nå. Nivå og grunner kommer fra serveren (attentionOf), med samme regler
  // som utøverens eget dagssvar. Eldre server uten attention: trafikklyset.
  function attLevel(s) {
    if (!s || s.empty) return 5;
    if (s.attention) return s.attention.level;
    const t = traffOf(s);
    return t === 'rød' ? 0 : t === 'gul' ? 1 : t === 'ukjent' ? 2 : 3;
  }
  const attText = (x) => (x.v ? (x.k === 'skade' ? `${tr(x.t)}: ${x.v}` : `${tr(x.t)} (${x.v})`) : tr(x.t));
  // Kortet øverst hos valgt utøver: hvorfor hun eller han trenger deg, dagens svar, og økter som bør justeres.
  function coachAttentionHtml(f) {
    const s = f.summary, a = s.attention;
    if (!a) return '';
    const dz = !s.decision ? '' : s.decision.key === 'hvil' ? `${tr('Dagens svar')}: ${tr('hvile')}` : s.decision.zoneName ? `${tr('Dagens svar')}: ${tr(s.decision.zoneName)}` : '';
    const cf = s.conflicts || [];
    const mine = cf.filter((c) => me && c.by === me.id);
    const head = a.level === 0 ? 'Trenger deg nå' : a.level === 1 ? 'Følg med' : a.level === 2 ? 'Ikke sjekket inn i dag' : 'Ser bra ut';
    return `<div class="att t${a.level}">
      <div class="att-h"><span class="att-ic">${glyph(a.level <= 1 ? 'bell' : 'ok')}</span><b>${esc(tr(head))}</b>${dz ? `<small>${esc(dz)}</small>` : ''}</div>
      ${a.items.length && !(a.level === 2 && a.items.length === 1) ? `<ul class="att-l">${a.items.map((x) => `<li>${esc(attText(x))}</li>`).join('')}</ul>` : ''}
      ${cf.length ? `<div class="att-cf">${cf.map((c, i) => `<div class="att-c"><span><b>${esc(c.title)}</b><small>${esc(shortDate(c.date))} · ${esc(c.fromRpe != null ? `RPE ${c.fromRpe}` : '')} → RPE ${c.rpe}${c.minutes ? ` · ${c.minutes} min` : ''}</small></span>${i && nsText(cf[i - 1]) === nsText(c) ? '' : `<small class="muted">${esc(nsText(c))}</small>`}</div>`).join('')}</div>
        ${mine.length ? `<button type="button" class="btn small block" data-action="coach-fix" data-id="${esc(f.athleteId)}">${esc(tr(mine.length === 1 ? 'Juster økta' : 'Juster øktene'))} (${mine.length})</button>` : ''}
        ${mine.length < cf.length ? `<p class="muted small att-note">${esc(tr('Øktene utøveren har lagt inn selv kan bare utøveren endre. Send en melding.'))}</p>` : ''}` : ''}
    </div>`;
  }
  // Utøverens ukestruktur sett fra treneren (S6): samme utregning som utøveren ser, hentet fra serveren. Bare lesing.
  const CoachWeek = { key: null, data: null, loading: null, err: false };
  function coachStructHtml(f) {
    const key = `${f.athleteId}:${Plan.week}`;
    if (CoachWeek.key !== key && !CoachWeek.loading) {
      CoachWeek.key = key; CoachWeek.data = null; CoachWeek.err = false;
      CoachWeek.loading = api('GET', `/api/athletes/${encodeURIComponent(f.athleteId)}/week?mon=${Plan.week}`)
        .then((r) => { if (CoachWeek.key === key) CoachWeek.data = r.week; })
        .catch(() => { if (CoachWeek.key === key) CoachWeek.err = true; })
        .finally(() => { CoachWeek.loading = null; if (tab === 'start') render(); });
    }
    if (CoachWeek.err) return `<p class="muted small">${esc(tr('Fikk ikke hentet ukestrukturen. Prøv igjen senere.'))}</p>`;
    const r = CoachWeek.key === key && CoachWeek.data;
    if (!r) return `<p class="muted small">${esc(tr('Henter ukestrukturen…'))}</p>`;
    const first = String(f.summary.name || '').split(' ')[0];
    const pm = r.mode === 'plan';
    const srcTxt = pm ? tr('Viser planen') : { normal: tr('Normal uke'), mal: `${tr('Mal')}: ${r.src.name}`, egen: tr('Tilpasset denne uka'), standard: tr('Standardforslag') }[r.src.kind];
    const stat = (v, l, warn) => `<div class="ws-stat${warn ? ' warn' : ''}"><b>${v}</b><span>${esc(tr(l))}</span></div>`;
    const t = today();
    const axis = `<div class="ws-axis" aria-hidden="true"><span></span><span class="ws-ticks">${[6, 9, 12, 15, 18, 21].map((h) => `<i style="left:${wsPct(String(h).padStart(2, '0') + ':00')}%">${String(h).padStart(2, '0')}</i>`).join('')}</span><span></span></div>`;
    const rows = r.days.map((d, i) => `<details class="ws-row cws-row${d.date === t ? ' today' : ''}"><summary class="ws-rb"><span class="ws-dn">${esc(tr(WS_DS[i]))}<small>${Number(d.date.slice(8))}.</small></span>
      <span class="ws-mid">${wsTrack(d, d.date === t)}<span class="ws-line">${wsDayLine(d)}</span></span>
      <span class="ws-load l-${d.load}">${esc(tr(d.comp ? 'Kamp' : WS_LOAD[d.load]))}</span></summary>${wsDayAgenda(d)}</details>`).join('');
    const legend = [['sleep', 'Søvn'], ['k-skole', 'Skole/jobb'], ['k-reise', 'Reise'], ['k-hendelse', 'Hendelse'], ['k-trening', 'Trening'], ['meal', 'Måltid']]
      .map(([c, l]) => `<span class="ws-lg"><i class="${c}"></i>${esc(tr(l))}</span>`).join('');
    const tips = (r.tips || []).filter((x) => x.warn).slice(0, 3).map((x) => `<li class="pat-row warn"><span class="pat-ic" aria-hidden="true">${glyph(x.key === 'sleep' ? 'moon' : 'alert')}</span>
      <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    return `<div class="cws">
      <div class="ws-src"><span class="pill${r.src.kind === 'standard' && !pm ? '' : ' ok'}">${esc(srcTxt)}</span>${r.hasNormal ? '' : `<span class="pill">${esc(first)} ${esc(tr('har ikke laget normal uke'))}</span>`}</div>
      <div class="ws-stats">${stat(`${fmt(r.avgSleep, 1)} ${esc(tr('t'))}`, `${tr('søvn, mål')} ${fmt(r.need.target, 1)}`, r.avgSleep < r.need.min)}
        ${stat(r.sessions, 'økter')}${stat(r.hard, 'harde')}${stat(r.days.filter((d) => d.load === 'hvile').length, 'hviledager')}</div>
      ${prehabCardHtml(r, false)}
      <section class="card ws-board">${axis}${rows}<div class="ws-legend">${legend}</div>
        <p class="tiny muted ws-hint">${esc(tr('Trykk på en dag for å se hele dagen.'))} ${esc(tr(pm ? 'Øktene kommer fra planen.' : 'Uten plan viser uka appens forslag til utøveren.'))}</p></section>
      ${tips ? `<ul class="pat-list ws-tips">${tips}</ul>` : ''}</div>`;
  }
  function coachOverviewHtml(list) {
    const sel = CoachHome.sel && list.find((f) => f.athleteId === CoachHome.sel);
    const tiles = sortTeam(list).map((f, i) => {
      const s = f.summary, t = s.attention ? ['rød', 'gul', 'ukjent', 'grønn'][s.attention.level] : traffOf(s);
      const n = sel && sel.athleteId === f.athleteId ? 0 : Activity.unseen(f.athleteId);
      return `<button type="button" class="ov-a t-${esc(t)}${sel && sel.athleteId === f.athleteId ? ' on' : ''}" data-action="cs-pick" data-id="${esc(f.athleteId)}" style="--i:${i}">
        <span class="ov-av">${esc(initialsOf(s.name))}${n ? `<i class="act-dot" aria-label="${n} ${esc(tr('nye hendelser'))}">${n > 9 ? '9+' : n}</i>` : ''}</span><b>${esc(String(s.name || '').split(' ')[0])}</b><small>${esc(s.attention ? (s.attention.items[0] ? attText(s.attention.items[0]) : tr('Klar')) : t === 'rød' ? tr('Trenger hvile') : t === 'gul' ? tr('Følg med') : t === 'grønn' ? tr('Klar') : tr('Ikke sjekket inn'))}</small></button>`;
    }).join('');
    return `<section class="ov${sel ? '' : ' wiggle'}">
      <div class="ov-h"><b>${esc(tr(sel ? 'Utøvere' : 'Velg en utøver'))}</b><button type="button" class="sec-add" data-action="cs-overview">${esc(tr('Ferdig'))}</button></div>
      <div class="ov-grid">${tiles}<button type="button" class="ov-a ov-add" data-open-sheet="add-athlete"><span class="ov-av">${glyph('adduser')}</span><b>${esc(tr('Legg til'))}</b><small>${esc(tr('Ny utøver'))}</small></button></div></section>
      ${sel ? coachWeekHtml(sel) : ''}`;
  }
  function coachWeekHtml(f) {
    const s = f.summary;
    if (Plan.athleteId !== f.athleteId) { Plan.athleteId = f.athleteId; Plan.week = weekStartOf(today()); Plan.loadedKey = null; }
    if (Plan.loadedKey !== Plan.key()) { Plan.ensure(); if (Plan.loading) Plan.loading.then(() => { if (tab === 'start') render(); }); }
    const days = [];
    for (let i = 0; i < 7; i++) days.push(PC.addDays(Plan.week, i));
    const ready = Plan.loadedKey === Plan.key();
    const total = ready ? Plan.items.length : 0;
    const done = ready ? Plan.items.filter((x) => x.done && !x.missed).length : 0;
    const t = today();
    return `<section class="cw">
      <div class="cw-h"><span class="ov-av sm t-${esc(traffOf(s))}">${esc(initialsOf(s.name))}</span>
        <span class="cw-n"><b>${esc(s.name)}</b><small>${ready ? `${total} ${tr(total === 1 ? 'punkt' : 'punkter')} · ${done} ${tr('gjort')}` : esc(tr('Henter planen…'))}</small></span></div>
      <div class="cw-wk"><button type="button" class="iconbtn" data-action="cs-week" data-d="-7" aria-label="${esc(tr('Forrige uke'))}">‹</button>
        <b>${esc(tr('Uke'))} ${isoWeek(Plan.week)}</b><span class="muted small">${esc(shortDate(Plan.week))}–${esc(shortDate(days[6]))}</span>
        <button type="button" class="iconbtn" data-action="cs-week" data-d="7" aria-label="${esc(tr('Neste uke'))}">›</button></div>
      <div class="cw-acts">
        <button type="button" class="cw-b" data-action="chat-athlete" data-id="${esc(f.athleteId)}">${glyph('chat')}<span>${esc(tr('Melding'))}</span></button>
        <button type="button" class="cw-b" data-action="coach-do" data-id="${esc(f.athleteId)}" data-kind="plan">${glyph('calendar')}<span>${esc(tr('Åpne i Plan'))}</span></button>
        <button type="button" class="cw-b" data-action="coach-adjust-menu" data-id="${esc(f.athleteId)}">${glyph('target')}<span>${esc(tr('Juster'))}</span></button>
        <button type="button" class="cw-b" data-action="athlete-open" data-id="${esc(f.athleteId)}">${glyph('trend')}<span>${esc(tr('Profil'))}</span></button></div>
      <div class="seg seg2 cw-view" role="group" aria-label="${esc(tr('Visning'))}">
        <button type="button" data-action="cs-view" data-id="plan" aria-pressed="${CoachHome.view !== 'uke'}">${esc(tr('Plan'))}</button>
        <button type="button" data-action="cs-view" data-id="uke" aria-pressed="${CoachHome.view === 'uke'}">${esc(tr('Ukestruktur'))}</button></div>
      ${coachAttentionHtml(f)}
      ${CoachHome.view === 'uke' ? coachStructHtml(f) : coachActHtml(f)}
      ${!ready || CoachHome.view === 'uke' ? '' : days.map((d, i) => {
        const its = Plan.items.filter((x) => x.date === d).sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
        return `<div class="cw-day${d === t ? ' today' : ''}${d < t ? ' past' : ''}"><div class="cw-dl"><b>${esc(tr(DAY_NAMES[i]).slice(0, 3))}</b><small>${esc(shortDate(d, { day: 'numeric' }))}</small></div>
          <div class="cw-items">${its.length ? its.map(planItemHtml).join('') : `<span class="cw-free">${esc(tr('Fri'))}</span>`}
          ${Plan.canWrite ? `<button type="button" class="cw-add" data-open-sheet="plan-new" data-id="${esc(d)}">+ ${esc(tr('Legg til'))}</button>` : ''}</div></div>`;
      }).join('')}
    </section>`;
  }
  // Påminnelse til én eller flere utøvere. Sendes som melding i chatten, så de får varsel.
  function coachRemindSheet() {
    const list = coachActive().filter((f) => Chat.byPerson(f.athleteId));
    if (!list.length) return `<div class="empty">${esc(tr('Ingen utøvere du kan sende til ennå.'))}</div>`;
    const pre = CoachHome.sel && list.some((f) => f.athleteId === CoachHome.sel) ? CoachHome.sel : null;
    return `<form data-form="remind" novalidate class="nf">
      <p class="nf-q">${esc(tr('Hva gjelder det?'))}</p>
      ${pickChips('rtype', [['innsjekk', tr('Innsjekk')], ['mote', tr('Møte')], ['frist', tr('Frist')], ['annet', tr('Annet')]], 'innsjekk')}
      <p class="nf-q">${esc(tr('Til hvem?'))}</p>
      <div class="pq pk-wrap">${list.length > 1 ? `<label class="pk-c"><input type="checkbox" data-all-to><span>${esc(tr('Alle'))}</span></label>` : ''}
        ${list.map((f) => `<label class="pk-c"><input type="checkbox" name="to" value="${esc(f.athleteId)}" ${pre === f.athleteId || list.length === 1 ? 'checked' : ''}><span>${esc(f.summary.name)}</span></label>`).join('')}</div>
      <p class="nf-q">${esc(tr('Når?'))}</p>
      ${dateQuick('when', today(), { items: [['today', tr('I dag')], ['1', tr('I morgen')], ['7', tr('Om en uke')]] })}
      <label class="rm-time"><span>${esc(tr('Klokkeslett (valgfritt)'))}</span><input type="time" name="time"></label>
      <input class="nf-in" type="text" name="note" maxlength="200" placeholder="${esc(tr('Melding (valgfritt), f.eks. ta med pulsbelte'))}">
      <button class="btn block nf-go" type="submit">${esc(tr('Send påminnelse'))}</button></form>`;
  }

  // Velg utøver for en snarvei. Med én utøver går man rett videre.
  function coachPickSheet(kind) {
    const list = (followed || []).filter((f) => !f.locked && f.summary && !f.summary.empty);
    if (!list.length) return '<div class="empty">Ingen utøvere med data ennå.</div>';
    return `<div class="list">${list.map((f) => {
      const s = f.summary, due = s.due || {};
      const hint = kind === 'uke' ? (due.coachWeek ? 'Forfaller nå' : '') : kind === 'mnd' ? (due.coachMonth ? 'Forfaller nå' : '') : kind === 'plan-next' ? (s.nextWeekPlanned === 0 ? 'Ingen plan neste uke' : `${s.nextWeekPlanned} punkter neste uke`) : (s.insights && s.insights[0] ? s.insights[0].title : '');
      return `<button class="item tap" data-action="coach-do" data-id="${esc(f.athleteId)}" data-kind="${esc(kind)}"><span class="avatar t-${esc(traffOf(s))}">${esc(initialsOf(s.name))}</span>
        <div style="flex:1;min-width:0"><div class="t">${esc(s.name)}</div>${hint ? `<div class="s">${esc(hint)}</div>` : ''}</div><span class="chev">›</span></button>`;
    }).join('')}</div>`;
  }

  // Hva treneren kan justere, med det som er satt nå.
  function coachAdjustMenu(id) {
    const f = Trener.find(id);
    const s = (f && f.summary) || {};
    const st = s.settings || {};
    const n = s.nutrition || {};
    const row = (sec, ic, label, val) => `<button class="setting frow" data-action="coach-adjust" data-id="${esc(id)}" data-kind="${sec}"><span class="fic">${glyph(ic)}</span><span class="frl"><b>${esc(label)}</b><small>${esc(val)}</small></span><span class="chev">›</span></button>`;
    const c = st.checkins || {};
    return `<section class="card" style="padding:6px 16px">
      ${row('food', 'food', 'Kostholdsmål', st.foodGoal ? `${st.foodGoal.kcal} kcal${st.foodGoal.prot ? ` · ${st.foodGoal.prot} g protein` : ''}` : n.goal ? `Bruker ${n.goalSource === 'utøver' ? 'utøverens eget' : 'utregnet'} mål: ${n.goal.kcal} kcal` : 'Ikke satt')}
      ${row('load', 'trend', 'Belastning', loadLimitParts(st.load).join(' · ') || 'Ingen grense')}
      ${row('focus', 'target', 'Fokus for perioden', st.focus || 'Ikke satt')}
      ${row('checkins', 'week', 'Faste vurderinger', [c.weekly && 'ukentlig', c.monthly && 'månedlig'].filter(Boolean).join(' og ') || 'Av')}</section>
      <p class="muted small">Utøveren får varsel og ser endringene under Oppfølging. Kostholdsmålet brukes i matdagboken i stedet for utøverens eget.</p>`;
  }

  function coachAdjustSheet(id, sec) {
    const f = Trener.find(id);
    const s = (f && f.summary) || {};
    const st = s.settings || {};
    const n = s.nutrition || {};
    const hid = `<input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="sec" value="${esc(sec)}">`;
    const clear = (label) => `<button type="button" class="btn block ghost" style="margin-top:8px" data-action="coach-set-clear" data-id="${esc(id)}" data-kind="${esc(sec)}">${esc(label)}</button>`;
    if (sec === 'food') {
      const g = st.foodGoal || n.goal || {};
      const avg = n.avg;
      return `<form data-form="coach-set" novalidate>${hid}
        <div class="cs-ref">${avg ? `<div><small>Spiser i snitt (${n.loggedDays} d)</small><b>${fmt(avg.kcal, 0)} kcal · ${fmt(avg.prot, 0)} g protein</b></div>` : '<div><small>Spiser</small><b>Ingen dager logget siste uke</b></div>'}
          ${n.goal ? `<div><small>${n.goalSource === 'coach' ? 'Ditt mål nå' : n.goalSource === 'utøver' ? 'Utøverens eget mål' : 'Utregnet behov'}</small><b>${fmt(n.goal.kcal, 0)} kcal${n.goal.prot ? ` · ${n.goal.prot} g protein` : ''}</b></div>` : ''}
          ${n.weightKg ? `<div><small>Vekt</small><b>${fmt(n.weightKg, 1)} kg${n.goal && n.goal.prot ? ` · ${fmt(n.goal.prot / n.weightKg, 1)} g protein/kg` : ''}</b></div>` : ''}</div>
        <div class="field"><span>Kalorier per dag (snitt)</span><input type="text" inputmode="numeric" name="kcal" value="${esc(g.kcal || '')}" required></div>
        <div class="chips" style="margin:-4px 0 12px">${[-300, -150, 150, 300, 500].map((d) => `<button type="button" class="chip" data-action="coach-kcal" data-kind="${d}">${d > 0 ? '+' : '−'}${Math.abs(d)}</button>`).join('')}</div>
        <div class="grid2" style="margin:0">
          <div class="field"><span>Protein (g)</span><input type="text" inputmode="numeric" name="prot" value="${esc(g.prot ?? '')}"></div>
          <div class="field"><span>Karbo (g)</span><input type="text" inputmode="numeric" name="carb" value="${esc(g.carb ?? '')}"></div>
          <div class="field"><span>Fett (g)</span><input type="text" inputmode="numeric" name="fat" value="${esc(g.fat ?? '')}"></div></div>
        <div class="field"><span>Beskjed til utøveren (valgfritt)</span><input type="text" name="note" maxlength="200" value="${esc((st.foodGoal && st.foodGoal.note) || '')}" placeholder="f.eks. Mer karbo før og etter økter"></div>
        <p class="muted small">Tallene er et snitt. Appen fordeler dem fortsatt etter treningen: mer på treningsdager, mindre på hviledager.</p>
        <button class="btn block" type="submit">Lagre kostholdsmål</button>
        ${st.foodGoal ? clear('Fjern målet (utøveren bruker sitt eget)') : ''}</form>`;
    }
    if (sec === 'load') {
      const l = st.load || {};
      const opt = (vals, cur, label) => vals.map((v) => `<option value="${v}"${String(cur ?? '') === String(v) ? ' selected' : ''}>${label(v)}</option>`).join('');
      return `<form data-form="coach-set" novalidate>${hid}
        <div class="cs-ref"><div><small>Belastningsforhold</small><b>${fmt(s.acwr, 2)} · ${esc(acwrText(s.acwr))}</b></div>
          <div><small>Siste 7 dager</small><b>${s.weekSessions ?? 0} økter · belastning ${fmt(s.weekLoad, 0)}</b></div></div>
        <div class="field"><span>Endring i belastning</span><select name="change">${opt([-50, -40, -30, -20, -10, '', 10, 20, 30], l.change, (v) => (v === '' ? 'Ingen endring' : `${v > 0 ? '+' : '−'}${Math.abs(v)} %`))}</select></div>
        <div class="grid2" style="margin:0">
          <div class="field"><span>Maks intensitet (RPE)</span><select name="maxRpe">${opt(['', 4, 5, 6, 7, 8, 9], l.maxRpe, (v) => (v === '' ? 'Ingen grense' : `RPE ${v}`))}</select></div>
          <div class="field"><span>Maks økter i uken</span><select name="maxSessions">${opt(['', 2, 3, 4, 5, 6, 7, 8, 10, 12], l.maxSessions, (v) => (v === '' ? 'Ingen grense' : v))}</select></div>
          <div class="field"><span>Hviledager i uken</span><select name="restDays">${opt(['', 1, 2, 3, 4], l.restDays, (v) => (v === '' ? 'Ikke satt' : v))}</select></div></div>
        <div class="field"><span>Beskjed til utøveren (valgfritt)</span><input type="text" name="note" maxlength="200" value="${esc(l.note || '')}" placeholder="f.eks. Rolig uke etter sykdom"></div>
        <button class="btn block" type="submit">Lagre belastning</button>
        <button type="button" class="btn block ghost" style="margin-top:8px" data-action="coach-do" data-id="${esc(id)}" data-kind="plan">Endre øktene i planen</button>
        ${st.load ? clear('Fjern grensene') : ''}</form>`;
    }
    if (sec === 'focus') {
      return `<form data-form="coach-set" novalidate>${hid}
        <div class="field"><span>Fokus for perioden</span><input type="text" name="focus" maxlength="200" value="${esc(st.focus || '')}" placeholder="f.eks. Søvn før kl. 23 og spis etter økt"></div>
        <div class="chips" style="margin:-4px 0 12px">${['Søvn og restitusjon', 'Spis nok rundt øktene', 'Teknikk før fart', 'Rolig oppbygging etter skade', 'Konkurranseforberedelse'].map((t) => `<button type="button" class="chip" data-action="coach-focus-pick" data-kind="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <button class="btn block" type="submit">Lagre fokus</button>
        ${st.focus ? clear('Fjern fokus') : ''}</form>`;
    }
    const c = st.checkins || {};
    return `<form data-form="coach-set" novalidate>${hid}
      <label class="switchrow"><input type="checkbox" name="weekly" ${c.weekly ? 'checked' : ''}><span><b>Ukentlig</b><small>Utøveren blir bedt om ukeoppfølging fra fredag, og du får påminnelse om å vurdere uken.</small></span></label>
      <label class="switchrow"><input type="checkbox" name="monthly" ${c.monthly ? 'checked' : ''}><span><b>Månedlig</b><small>Du får påminnelse om månedsvurdering mot slutten av måneden.</small></span></label>
      <button class="btn block" type="submit">Lagre</button></form>`;
  }

  // Trenerens uke- eller månedsvurdering, med tallene fra perioden øverst.
  function coachAssessSheet(id, kind, period) {
    const f = Trener.find(id);
    const s = (f && f.summary) || {};
    const per = period || (kind === 'mnd' ? today().slice(0, 7) : weekStartOf(today()));
    const old = (s.assessments || []).find((a) => a.kind === kind && a.period === per && a.by === me.id) || {};
    const a = s.avg || {}, n = s.nutrition || {}, pl = s.plan;
    const r = s.review;
    const ctx = [
      a.days ? `Innsjekk ${a.days}/7 d · søvn ${a.sleepHours ?? '–'} t · overskudd ${a.fatigue ?? '–'}/5 · stress ${a.stress ?? '–'}/5` : 'Ingen innsjekk siste uke',
      `${s.weekSessions ?? 0} økter · belastningsforhold ${fmt(s.acwr, 2)}${pl && pl.total ? ` · plan ${pl.done}/${pl.total}` : ''}`,
      n.avg ? `Kosthold ${n.avg.kcal}${n.goal ? `/${n.goal.kcal}` : ''} kcal · ${n.avg.prot} g protein (${n.loggedDays} d)` : 'Kosthold ikke logget',
    ];
    const rate = (k, label) => `<div class="rate-row"><span>${esc(label)}</span><div class="rate">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<label><input type="radio" name="r_${k}" value="${v}" ${(old.ratings || {})[k] === v ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div></div>`;
    return `<form data-form="coach-assess" novalidate>
      <input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="kind" value="${esc(kind)}">
      <div class="field"><span>${kind === 'mnd' ? 'Måned' : 'Uke (velg en dag i uken)'}</span><input type="${kind === 'mnd' ? 'month' : 'date'}" name="period" value="${esc(per)}"></div>
      <div class="cs-ref">${ctx.map((x) => `<div><b>${esc(x)}</b></div>`).join('')}
        ${r && kind === 'uke' && r.weekStart === per ? `<div><small>Utøverens ukeoppfølging</small><b>${esc([r.highlights, r.problems].filter(Boolean).join(' · ').slice(0, 160) || 'Levert')}</b></div>` : ''}</div>
      <p class="muted small" style="margin:4px 0 6px">Karakter 1–10 (valgfritt)</p>
      ${ASSESS_KEYS.map(([k, l]) => rate(k, l)).join('')}
      <div class="field"><span>Vurdering</span><textarea name="text" rows="4" maxlength="1500" placeholder="Hva gikk bra, hva bør justeres?">${esc(old.text || '')}</textarea></div>
      <div class="field"><span>Fokus videre</span><input type="text" name="nextFocus" maxlength="300" value="${esc(old.nextFocus || '')}"></div>
      <label class="switchrow"><input type="checkbox" name="setFocus"><span><b>Bruk som fokus for perioden</b><small>Vises for utøveren under Fra treneren.</small></span></label>
      <button class="btn block" type="submit">${old.id ? 'Lagre endringer' : 'Send vurdering'}</button></form>`;
  }

  // Forslag fra dataene, med knapper som åpner riktig verktøy.
  function insightsHtml(s, id) {
    const list = s.insights || [];
    if (!list.length) return `<section class="card cins-ok"><b>${glyph('ok', 'inl')} Ingenting å justere nå</b><p class="muted small" style="margin:4px 0 0">Søvn, overskudd, belastning og kosthold ser greit ut ut fra det som er logget.</p></section>`;
    const btn = (a, x) => a === 'food' ? `<button class="btn small" data-action="coach-adjust" data-id="${esc(id)}" data-kind="food">Juster kosthold</button>`
      : a === 'load' ? `<button class="btn small" data-action="coach-adjust" data-id="${esc(id)}" data-kind="load">Juster belastning</button>`
      : a === 'plan' ? `<button class="btn small ghost" data-action="coach-do" data-id="${esc(id)}" data-kind="plan">Åpne plan</button>`
      : `<button class="btn small ghost" data-action="chat-ref" data-id="${esc(id)}" data-kind="insight" data-label="${esc(x.title)}">Send melding</button>`;
    return `<h2>Forslag til justering</h2>${list.slice(0, 4).map((x) => `<section class="card cins cins-${esc(x.level === 'høy' ? 'hi' : x.level === 'middels' ? 'mid' : 'lo')}">
      <b>${esc(x.title)}</b><p class="small" style="margin:4px 0 10px">${esc(x.text)}</p>
      <div class="ins-acts">${x.actions.map((a) => btn(a, x)).join('')}</div></section>`).join('')}`;
  }

  function nutritionCardHtml(s, id) {
    const n = s.nutrition || {};
    const g = n.goal || {};
    const bar = (label, v, goal, unit) => {
      const pct = goal ? Math.min(130, Math.round((v / goal) * 100)) : null;
      const cls = pct == null ? '' : pct < 80 ? 'low' : pct > 115 ? 'hi' : 'ok';
      return `<div class="cnbar"><div class="row"><span>${esc(label)}</span><b>${v == null ? '–' : fmt(v, 0)}${goal ? ` / ${fmt(goal, 0)}` : ''} ${unit}</b></div>
        ${pct != null && v != null ? `<div class="pbar ${cls}"><i style="width:${Math.min(100, pct)}%"></i></div>` : ''}</div>`;
    };
    const src = { coach: 'Målet ditt', 'utøver': 'Utøverens eget mål', beregnet: 'Utregnet behov' }[n.goalSource] || 'Ingen mål (mangler vekt)';
    return `<section class="card">
      <div class="row"><b>Snitt per dag</b><span class="muted small">${n.loggedDays || 0} av 7 dager logget</span></div>
      ${n.avg ? `<div style="margin-top:10px">${bar('Energi', n.avg.kcal, g.kcal, 'kcal')}${bar('Protein', n.avg.prot, g.prot, 'g')}${bar('Karbo', n.avg.carb, g.carb, 'g')}${bar('Fett', n.avg.fat, g.fat, 'g')}</div>`
        : '<p class="muted small">Ingen mat logget de siste 7 dagene. Be utøveren føre kosthold noen dager, så ser du snittet her.</p>'}
      ${n.today ? `<p class="muted small" style="margin:8px 0 0">I dag så langt: ${fmt(n.today.kcal, 0)} kcal · ${fmt(n.today.prot, 0)} g protein</p>` : ''}
      <p class="muted small" style="margin:8px 0 0">${esc(src)}${g.kcal ? `: ${fmt(g.kcal, 0)} kcal` : ''}${n.weightKg ? ` · vekt ${fmt(n.weightKg, 1)} kg` : ''}</p>
      <div class="ins-acts" style="margin-top:12px"><button class="btn small" data-action="coach-adjust" data-id="${esc(id)}" data-kind="food">${s.settings && s.settings.foodGoal ? 'Endre kostholdsmål' : 'Sett kostholdsmål'}</button>
        <button class="btn small ghost" data-action="chat-ref" data-id="${esc(id)}" data-kind="food" data-label="Kosthold siste uke">Kommenter</button></div></section>`;
  }

  function settingsSummaryHtml(s, id) {
    const st = s.settings || {};
    const load = loadLimitParts(st.load);
    const c = st.checkins || {};
    const row = (sec, label, val) => `<button class="cs-row tap" data-action="coach-adjust" data-id="${esc(id)}" data-kind="${sec}"><span><small>${esc(label)}</small><b>${esc(val)}</b></span><span class="chev">›</span></button>`;
    return `<h2>Dine justeringer</h2><section class="card coachset">
      ${row('focus', 'Fokus', st.focus || 'Ikke satt')}
      ${row('food', 'Kostholdsmål', st.foodGoal ? `${st.foodGoal.kcal} kcal${st.foodGoal.prot ? ` · ${st.foodGoal.prot} g protein` : ''}` : 'Utøveren bruker sitt eget')}
      ${row('load', 'Belastning', load.join(' · ') || 'Ingen grense')}
      ${row('checkins', 'Faste vurderinger', [c.weekly && 'Ukentlig', c.monthly && 'månedlig'].filter(Boolean).join(' og ') || 'Av')}</section>`;
  }


  // ---------- Treningsfaser (periodisering) ----------
  // Fasen styrer målområdet for belastningsforholdet på Hjem. Forklart i klartekst, med typisk uke og når man bytter.
  const phaseNow = () => PC.PHASES.find((p) => p.id === state.athlete.phase) || null;
  const meter = (v, label) => `<span class="ph-meter" aria-label="${esc(tr(label))} ${v} av 5"><small>${esc(tr(label))}</small><span>${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= v ? 'on' : ''}"></i>`).join('')}</span></span>`;
  function phaseRatio() {
    try { const S = PC.computeState(state, today()); return S.form && S.form.ratio != null ? S.form.ratio : S.load.ratio; } catch (e) { return null; }
  }
  function phaseStatus(p, ratio) {
    if (ratio == null || !p) return null;
    const now = PC.loadNowText(ratio);
    if (ratio > p.acwr[1]) return { cls: 'hi', now, text: 'Det er mer enn målet for fasen. Kroppen trenger tid til å venne seg til mer trening, så ta en lettere uke.' };
    if (ratio < p.acwr[0]) return { cls: 'lo', now, text: 'Det er mindre enn målet for fasen. Greit i en rolig periode, men gir lite fremgang over tid.' };
    return { cls: 'ok', now, text: 'Det er innenfor målet for fasen.' };
  }
  // Typisk uke med idretten til utøveren: idrettsøktene først, så resten av uka.
  function phaseWeekHtml(p) {
    const w = PC.phaseWeek(p.id, state.athlete.sport);
    if (!w) return `<div class="kv"><span>${esc(tr('Typisk uke'))}</span><b>${esc(tr(p.week))}</b></div>`;
    return `<div class="ph-week"><span>${esc(tr('Typisk uke'))}</span>
        <ul><li class="ph-sport"><b>${esc(tr(w.sport))}</b>: ${esc(tr(w.id))}${w.examples.length ? `<small>${esc(tr('For eksempel'))}: ${w.examples.map((x) => esc(tr(x))).join(' · ')}</small>` : ''}</li>
        ${w.rest.map((x) => `<li>${esc(tr(x))}</li>`).join('')}</ul></div>`;
  }
  // Belastningsmålet forklart uten tall først: hvor mye du bør trene sammenlignet med det du pleier.
  // Skalaen går fra halvparten (0,5) til 60 % mer enn vanlig (1,6). Streken er der du er nå.
  function phaseLoadHtml(p, current) {
    const pos = (v) => Math.max(0, Math.min(100, (v - 0.5) / 1.1 * 100));
    const r = current ? phaseRatio() : null;
    return `<div class="ph-load"><span>${esc(tr('Hvor mye du bør trene'))}</span>
        <b>${esc(tr(PC.loadTargetText(p.acwr)))}</b>
        <div class="ph-scale" aria-hidden="true"><i class="band" style="left:${pos(p.acwr[0])}%;width:${pos(p.acwr[1]) - pos(p.acwr[0])}%"></i><i class="mid" style="left:${pos(1)}%"></i>${r != null ? `<i class="now" style="left:${pos(r)}%"></i>` : ''}</div>
        <div class="ph-scale-l"><small>${esc(tr('Mindre'))}</small><small class="c" style="left:${pos(1)}%">${esc(tr('Som vanlig'))}</small><small>${esc(tr('Mer'))}</small></div>
        <small class="ph-load-why">${esc(tr('«Vanlig» er snittet ditt de siste fire ukene. Både hvor lenge og hvor hardt du trener teller: en time som kjennes tung teller mer enn en rolig time.'))} <span class="ph-num">(${esc(tr('belastningsforhold'))} ${fmt(p.acwr[0])}–${fmt(p.acwr[1])})</span></small></div>`;
  }
  function phaseDetailHtml(p, current) {
    return `<div class="ph-body">
        <p>${esc(tr(p.what))}</p>
        <div class="ph-meters">${meter(p.int, 'Intensitet')}${meter(p.vol, 'Mengde')}</div>
        <div class="kv"><span>${esc(tr('Når og hvor lenge'))}</span><b>${esc(tr(p.when))}</b></div>
        ${phaseWeekHtml(p)}
        ${phaseLoadHtml(p, current)}
        <div class="kv"><span>${esc(tr('Neste steg'))}</span><b>${esc(tr(p.next))}</b></div>
        ${current ? '' : `<button type="button" class="btn block ghost" data-action="phase-set" data-id="${esc(p.id)}" style="margin-top:10px">${esc(tr('Bytt til'))} ${esc(tr(p.short).toLowerCase())}</button>`}
      </div>`;
  }
  function phaseSectionHtml() {
    const cur = phaseNow();
    const ratio = phaseRatio();
    const st = phaseStatus(cur, ratio);
    const steps = PC.PHASES.map((p, i) => `<button type="button" class="ph-step${cur && cur.id === p.id ? ' on' : ''}" data-action="phase-show" data-id="${esc(p.id)}"><i>${i + 1}</i><span>${esc(tr(p.short))}</span></button>`).join('');
    return `<h2 id="phase-sec">${esc(tr('Treningsfase'))}</h2>
      <p class="muted small" style="margin-top:-4px">${esc(tr('En sesong deles ofte i faser med ulikt mål: først bygge, så bli sterk, så rask, og til slutt prestere og hvile. Velg fasen du er i nå.'))}</p>
      <div class="ph-steps" role="list">${steps}</div>
      ${cur ? `<section class="card ph-cur">
          <div class="row"><div><small class="muted">${esc(tr('Du er i'))}</small><h3 style="margin:0">${esc(tr(cur.label))}</h3></div><span class="pill pro">${esc(tr('Nå'))}</span></div>
          ${phaseDetailHtml(cur, true)}
          ${st ? `<div class="ph-status ${st.cls}"><b>${esc(tr(st.now))}</b> ${esc(tr(st.text))}</div>` : `<p class="muted small" style="margin:8px 0 0">${esc(tr('Hvor mye du trener sammenlignet med vanlig vises etter tre uker med økter.'))}</p>`}
        </section>` : `<section class="card"><p class="muted small" style="margin:0">${esc(tr('Ingen fase er valgt. Trykk på en fase over for å lese om den og velge den.'))}</p></section>`}
      <details class="card ph-what"><summary><b>${esc(tr('Hva betyr fasen i appen?'))}</b><span class="chev" aria-hidden="true">›</span></summary>
        <ul class="small">
          <li>${esc(tr('Appen sammenligner treningen den siste uka med det du pleier å trene, altså snittet de siste fire ukene.'))}</li>
          <li>${esc(tr('Hver fase har et mål for hvor mye du bør trene. I styrkefasen kan du trene litt mer enn vanlig, før en konkurranse litt mindre.'))}</li>
          <li>${esc(tr('Øker du mye på kort tid, rekker ikke kroppen å henge med, og risikoen for skader øker. Trener du mye mindre enn vanlig over tid, går formen ned.'))}</li>
          <li>${esc(tr('Målene er veiledende. Hvordan du føler deg, teller like mye. Trenere kaller tallet belastningsforhold (ACWR), der 1,0 betyr like mye som vanlig.'))}</li></ul></details>
      <h4 class="sec">${esc(tr('Alle faser'))}</h4>
      ${PC.PHASES.map((p) => `<details class="card ph-item${cur && cur.id === p.id ? ' on' : ''}" id="ph-${esc(p.id)}"${phaseOpen === p.id ? ' open' : ''}>
          <summary><span><b>${esc(tr(p.label))}</b><small>${esc(tr(p.focus))}</small></span><span class="pill">${esc(tr(PC.loadTargetShort(p.acwr)))}</span></summary>
          ${phaseDetailHtml(p, cur && cur.id === p.id)}</details>`).join('')}`;
  }
  let phaseOpen = null;

