  function viewMer() {
    if (sub) return SUB[sub] ? SUB[sub]() : viewMerList();
    return viewMerList();
  }

  function profileMissing() {
    const a = state.athlete; const m = [];
    if (!a.birthYear) m.push('fødselsår'); if (!a.heightCm) m.push('høyde'); if (!latestWeight()) m.push('vekt'); if (!a.sex) m.push('kjønn');
    return m;
  }
  // Profilen øverst i Mer: det som styrer energibehovet, med tallet det gir.
  function profileCardMer() {
    const a = state.athlete; const n = needFor(); const miss = profileMissing();
    const age = a.birthYear ? new Date().getFullYear() - a.birthYear : null;
    const facts = [tr(PC.SPORTS[a.sport] ? PC.SPORTS[a.sport].label : 'Mosjon'), age ? `${age} år` : null, a.heightCm ? `${a.heightCm} cm` : null, latestWeight() ? `${fmt(latestWeight(), 1)} kg` : null].filter(Boolean);
    return `<button type="button" class="card tap prof-card" data-sub="plan">
        <span class="pc-ic">${glyph('body')}</span>
        <span style="flex:1;min-width:0"><b>Din profil</b><span class="muted small">${esc(facts.join(' · '))}</span>
          ${n ? `<span class="pc-k"><b>${fmt(n.kcal, 0)} kcal</b> per dag · ${n.prot} g protein · ${n.carb} g karbo</span>` : ''}
          ${miss.length ? `<span class="pill warn" style="margin-top:6px">Mangler ${esc(miss.join(', '))}</span>` : ''}</span>
        <span class="chev">›</span></button>`;
  }
  function viewMerList() {
    const row = (sb, label, extra) => `<button class="setting" data-sub="${sb}"><span>${esc(label)}</span><span>${extra || '›'}</span></button>`;
    const initials = ((me && me.name) || state.athlete.name || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    return `<div class="screen-head"><h1>Mer</h1></div>
      <section class="card me-card">
        <span class="avatar">${esc(initials)}</span>
        <div style="flex:1;min-width:0"><b>${esc(me ? me.name : 'Lokal modus')}</b>
          <div class="muted small">${me ? `@${esc(me.username)} · ${esc(roleText(me))}` : 'Ikke innlogget'}</div></div>
        <button class="pill ${isPaid() ? 'pro' : 'warn'}" data-sub="pro">${esc(isPaid() ? TIER_TEXT[tier()] : 'Gratis')}</button>
      </section>
      ${isFollower() || isParentOnly() ? '' : profileCardMer()}
      ${me && me.role === 'utover' && !isMod() ? (isParentOnly()
        ? `<button type="button" class="card tap ph-own" data-action="parent-mode" data-id="off"><span class="par-ic">${glyph('run')}</span><span style="flex:1;min-width:0"><b>${esc(tr('Vil du logge din egen trening?'))}</b><small class="muted">${esc(tr('Slå på hele appen for deg selv. Barna ligger fortsatt under Mer → Foreldre.'))}</small></span><span class="chev">›</span></button>`
        : parents && parents.asParent.some((l) => l.status === 'approved') && !(state.sessions || []).length ? `<button type="button" class="setting" data-action="parent-mode" data-id="on"><span>${esc(tr('Bare vis barna mine'))}</span><span>›</span></button>` : '') : ''}
      <h2>Innstillinger</h2>
      <section class="card" style="padding:6px 16px">
        ${isMod() ? `<div class="setting" style="cursor:default"><span>Visning</span><span class="seg" role="group" aria-label="Velg visning" style="margin:0;min-width:170px">
          <button type="button" data-mod-view="utover" aria-pressed="${modView() === 'utover'}">Utøver</button>
          <button type="button" data-mod-view="coach" aria-pressed="${modView() === 'coach'}">Trener</button></span></div>` : ''}
        <div class="setting" style="cursor:default"><span>Språk</span>${langSelect(' class="lang-select"')}</div>
        <div class="setting" style="cursor:default"><span>Utseende</span><span class="seg seg3" role="group" aria-label="Utseende">
          ${[['system', 'System'], ['light', 'Lys'], ['dark', 'Mørk']].map(([k, l]) => `<button type="button" data-theme-set="${k}" aria-pressed="${themePref() === k}">${l}</button>`).join('')}</span></div>
        ${row('pro', 'Abonnement', isPaid() ? `<span class="pill pro">${esc(TIER_TEXT[tier()])}</span>` : '<span class="pill warn">Gratis · Oppgrader</span>')}
        ${isFollower() || isParentOnly() ? '' : row('plan', 'Profil og trening', profileMissing().length ? '<span class="pill warn">Mangler info</span>' : '›')}
        <button type="button" class="setting" data-action="soc-open"><span>${esc(tr('Venner og feed'))}</span><span>›</span></button>
        ${row('foreldre', tr('Foreldre'), (() => { const n = parents ? parents.asChild.filter((l) => l.status === 'pending').length : 0; return n ? `<span class="pill warn">${n} ${esc(tr('venter'))}</span>` : '›'; })())}
        ${row('data', 'Konto og data', me && me.mustChangePassword ? '<span class="pill warn">Bytt passord</span>' : '›')}
        ${isMod() ? row('admin', 'Moderator: brukere og tilgang', '<span class="pill pro">Mod</span>') : ''}
      </section>
      ${isFollower() ? '' : `<h2>Tilkoblinger</h2>
      <section class="card" style="padding:6px 16px">
        ${row('koble', 'Klokker og apper', connectedNames().length ? `<span class="pill">${connectedNames().length} tilkoblet</span>` : '›')}
      </section>`}
      <h2>Om appen</h2>
      <section class="card" style="padding:6px 16px">
        <button type="button" class="setting" data-action="intro-open"><span>Slik bruker du Tenata</span><span>›</span></button>
        ${row('om', 'Om modellen og kilder')}
        <a class="setting" href="personvern.html" target="_blank" rel="noopener"><span>Personvern og vilkår</span><span>›</span></a>
      </section>
      <p class="muted small" style="text-align:center;margin-top:16px">${isFollower() ? 'Utøvere, chat og tilgang finner du under Oppfølging.' : 'Innsjekk, mål, tester, syklus og trener finner du under Oppfølging.'}</p>
      <p class="muted small" style="text-align:center;margin-top:4px;opacity:.6">Versjon ${APP_VERSION}</p>`;
  }

  function subHead(title) {
    const back = tab === 'mer' ? 'Mer' : tab === 'plan' ? 'Plan' : 'Oppfølging';
    return `<div class="screen-head"><button class="back" data-sub="">‹ ${esc(back)}</button></div><h1 style="margin:0 0 14px">${esc(title)}</h1>`;
  }

  // Abonnementssiden: hva hvert abonnement gir, gruppert, og en tabell som sammenligner dem.
  let proPick = null;
  const PLAN_INFO = {
    free: {
      who: 'For deg som vil logge', tag: 'Logg alt du gjør. Alt lagres og vises i planen og i ernæringsmåleren, men appen regner ikke på det for deg.',
      groups: [['Med i Gratis', ['Logg økter med type, tid og hvor hardt det var (RPE)', 'Opptak av økt med live puls og pulssoner over Bluetooth', 'Matdagbok med matvaresøk, strekkodeskanner og ernæringsmåler', 'Daglig innsjekk, vekt og tester lagres', 'Ukeplan som lagres og synkes mellom enhetene']]],
      locked: ['Dagsform, trafikklys og dagens råd', 'Trender, belastning og progresjon over tid', 'AI-trener og klokker', 'Avansert analyse for toppidrett'],
    },
    pro: {
      who: 'For deg som trener selv', tag: 'Appen regner på alt du logger: dagsform, trender, belastning og progresjon, koblet til klokka di.',
      groups: [
        ['Alt i Gratis, pluss', ['Dagsform 0–100 med trafikklys og dagens råd', 'Belastning og belastningsforhold (ACWR)', 'Trender over 14 dager, tester og progresjon med grafer']],
        ['Oppfølging over tid', ['Mål og progresjon med smertelogg', 'Vekt og kroppssammensetning med vektplan', 'Ukeoppfølging med vurdering og historikk', 'Syklus: fase, råd, kalender, prognose og symptomer', 'Ukesmaler og kopiering av planen']],
        ['Koblet sammen', ['Apple Helse, Health Connect og alle klokker: Garmin, Polar, Samsung, Huawei, Suunto, Coros, Fitbit og flere', 'Strava og Whoop', 'AI-trener: helhetsvurdering av restitusjon, kosthold og aktivitet', 'Chat med treneren din, og treneren kan følge deg']],
      ],
    },
    topp: {
      who: 'For deg som satser', tag: 'Alt i Utøver, pluss analysene toppidrettsutøvere bruker for å styre treningen.',
      groups: [
        ['Alt i Utøver, pluss', ['Hopphøyde målt med video fra mobilen', '3D-anatomi: hvilke muskler som er trent, hva som henger etter og hvor skadene sitter', 'Mønstre appen finner i dine data: søvn, form, kosthold og hvordan øktene kjennes']],
        ['Mer AI', ['Full AI-trener med spørsmål og søk', 'Dobbelt så mange AI-vurderinger per dag']],
      ],
    },
    coaching: {
      who: 'For trenere og trenere', tag: 'Personlig 1:1-oppfølging av så mange utøvere du vil, med chat, planer og full oversikt.',
      groups: [
        ['Alt i Toppidrettsutøver, pluss', ['Følg så mange utøvere du vil', 'Utøverne dine får Utøver inkludert']],
        ['Oversikt', ['Lagoversikt sortert etter hvem som trenger deg nå', 'Utøverprofil: dagsform forklart i klartekst, dagens innsjekk, 14-dagers trend, belastning, skader, mål og ukeoppfølging', 'Varsler ved rødt lys, nye notater i innsjekken, fullførte økter og kommentarer']],
        ['1:1-oppfølging', ['Chat med hver utøver: endre og slett meldinger, ferdige svar og «sett»', 'Kommenter økter, innsjekker, skader og ukeoppfølging rett i chatten', 'Minn utøveren på innsjekken med ett trykk']],
        ['Planlegging', ['Lag ukeplaner med økter, øvelser, måltider og restitusjon for hver utøver', 'Ukesmaler du kan bruke på alle utøverne', 'Se hva som er gjort og hva utøveren har kommentert']],
      ],
    },
  };
  const COMPARE = [
    ['Logging'],
    ['Logg økter, mat og innsjekk', true, true, true, true],
    ['Puls-opptak med soner', true, true, true, true],
    ['Ukeplan og ernæringsmåler', true, true, true, true],
    ['Lagring og synk', true, true, true, true],
    ['Analyse'],
    ['Dagsform og trafikklys', false, true, true, true],
    ['Trender, belastning og progresjon', false, true, true, true],
    ['Mål, skader, vekt og syklus', false, true, true, true],
    ['Klokker, Strava og Whoop', false, true, true, true],
    ['AI-trener', false, 'Vurdering', 'Full', 'Full'],
    ['Toppidrett'],
    ['Videohopp og 3D-anatomi', false, false, true, true],
    ['Mønstre i dine data', false, false, true, true],
    ['For trenere'],
    ['Følg utøvere', false, false, false, 'Ubegrenset'],
    ['Lagoversikt og planer for utøvere', false, false, false, true],
    ['Utøverne får Utøver', false, false, false, true],
  ];

  const SUB = {
    koble() { return viewKoble(); },
    utover() { return isFollower() ? viewAthlete() : viewFolg(); },
    syklus() { return viewSyklus(); },
    kalender() { return isFollower() ? viewMerList() : viewKalender(); },
    ukestruktur() { return isFollower() ? viewMerList() : viewUkestruktur(); },
    kartlegging() { return viewKartlegging(); },
    sosial() { return viewSosial(); },
    progresjon() { return isFollower() ? viewMerList() : viewProgresjon(); },
    helse() {
      if (!Health.supported()) return viewMerList();
      const n = esc(Health.name());
      const d = Health.today();
      const on = Health.enabled();
      return `${subHead(Health.name())}
        <section class="card"><div class="hk-head">${HEART}<span>${on ? 'Tilkoblet' : 'Ikke tilkoblet'}</span></div>
          ${on && d && Health.hasVitals(d) ? healthStatsHtml(d) : ''}
          <p class="muted small" style="margin-top:8px">${on
            ? 'Innsjekken fylles ut med nattens søvn, HRV og hvilepuls. Treningsøkter fra de siste 7 dagene kan legges til under Logg.'
            : `Gi appen lov til å lese fra ${n}, så slipper du å skrive inn søvn og puls hver dag.`}</p>
          ${on
            ? '<button class="btn block ghost" data-action="health-refresh">Hent på nytt</button>'
            : `<button class="btn block" data-action="health-connect">Koble til ${n}</button>`}
        </section>
        <h2>Dette leses</h2>
        <div class="list">
          <div class="item"><div><div class="t">Søvn</div><div class="s">Timer søvn i natt</div></div></div>
          <div class="item"><div><div class="t">Pulsvariasjon (HRV)</div><div class="s">Snitt for natten. Fall under din normal trekker ned dagsformen.</div></div></div>
          <div class="item"><div><div class="t">Hvilepuls</div><div class="s">5 slag eller mer over din normal trekker ned dagsformen.</div></div></div>
          <div class="item"><div><div class="t">Vekt</div><div class="s">Siste veiing, til vektoppfølging</div></div></div>
          <div class="item"><div><div class="t">Treningsøkter</div><div class="s">Type, varighet og distanse. Du velger selv hvor hard økten var.</div></div></div>
        </div>
        <p class="muted small" style="margin-top:12px">Appen skriver ingenting til ${n}. Tallene du lagrer i innsjekken synkes til kontoen din og vises i sammendraget for dem du har godkjent som følgere. De brukes aldri til reklame.</p>
        ${Health.ios() ? `<section class="card" style="margin-top:14px"><h3>Apple Watch</h3>
          <p class="small">Bruk klokken når du sover og trener. Den lagrer søvn, HRV, hvilepuls og økter i Apple Helse, og appen henter dem derfra. Du trenger ingen egen app på klokken.</p></section>` : ''}
        ${on ? `<p class="muted small">${Health.ios()
          ? 'Endre eller fjern tilgang: Innstillinger → Helse → Datatilgang og enheter → Tenata.'
          : 'Endre eller fjern tilgang i Health Connect.'}</p>
          ${Health.ios() ? '' : '<button class="btn block ghost" data-action="health-settings">Åpne Health Connect</button>'}
          <button class="btn block ghost" style="margin-top:10px;color:var(--red)" data-action="health-disconnect">Slutt å hente data</button>` : ''}`;
    },
    mal() {
      const kindL = Object.fromEntries(GOAL_KINDS.map(([v, l]) => [v, l]));
      const open = state.goals.filter((g) => !g.done), done = state.goals.filter((g) => g.done);
      const goalRow = (g) => `<div class="gl${g.done ? ' done' : ''}">
          <label class="gl-chk"><input type="checkbox" data-action="goal" data-id="${esc(g.id)}" ${g.done ? 'checked' : ''} aria-label="${esc(tr('Fullført'))}"><i>${glyph('ok')}</i></label>
          <span class="gl-main"><b>${esc(g.text)}</b><small>${esc(tr(kindL[g.kind] || g.kind))}${g.due ? ` · ${esc(tr('frist'))} ${esc(shortDate(g.due))}` : ''}</small></span>
          <button type="button" class="gl-x" data-action="del" data-coll="goals" data-id="${esc(g.id)}" aria-label="${esc(tr('Slett'))}">×</button></div>`;
      const injCard = (i) => {
        const sev = Number(i.severity) || 0;
        return `<section class="card ij${i.status === 'gjenopptatt' ? ' healed' : ''}">
          <div class="ij-top"><span class="ij-ic" aria-hidden="true">${glyph('pain')}</span><span class="ij-main"><b>${esc(i.area)}</b>
            <small>${esc(sayPain(sev))} · ${sev}/10${i.startDate ? ` · ${esc(tr('siden'))} ${esc(shortDate(i.startDate))}` : ''}</small></span>
            <button type="button" class="gl-x" data-action="del" data-coll="injuries" data-id="${esc(i.id)}" aria-label="${esc(tr('Slett'))}">×</button></div>
          <span class="ij-bar" style="--v:${sev / 10}"><i></i></span>
          ${i.note ? `<p class="small muted ij-note">${esc(i.note)}</p>` : ''}
          <div class="pq pk-sm">${INJ_STATUS.map(([v, l]) => `<button type="button" class="pk-c${i.status === v ? ' on' : ''}" data-action="inj-status" data-id="${esc(i.id)}" data-v="${esc(v)}"><span>${esc(tr(l))}</span></button>`).join('')}</div></section>`;
      };
      const inj = sortDesc(state.injuries, 'startDate').sort((x, y) => (x.status === 'gjenopptatt') - (y.status === 'gjenopptatt'));
      return `${subHead('Mål og progresjon')}
        ${progFigCard()}
        <div class="sec-h"><h2>${esc(tr('Mål'))}</h2><button type="button" class="sec-add" data-open-sheet="goal">+ ${esc(tr('Nytt mål'))}</button></div>
        ${open.length ? `<section class="card gl-list">${open.map(goalRow).join('')}</section>`
          : `<button type="button" class="card tap empty-cta" data-open-sheet="goal"><span class="ec-ic">${glyph('target')}</span><b>${esc(tr('Sett deg et mål'))}</b><span class="muted small">${esc(tr('Et mål gjør det lettere å se fremgangen. Det tar ti sekunder.'))}</span></button>`}
        ${done.length ? `<details class="gl-done"><summary>${esc(tr('Fullført'))} (${done.length})</summary><section class="card gl-list">${done.map(goalRow).join('')}</section></details>` : ''}
        <div class="sec-h"><h2>${esc(tr('Skader og ømhet'))}</h2><button type="button" class="sec-add" data-open-sheet="injury">+ ${esc(tr('Registrer'))}</button></div>
        ${inj.length ? inj.map(injCard).join('')
          : `<button type="button" class="card tap empty-cta" data-open-sheet="injury"><span class="ec-ic ok">${glyph('ok')}</span><b>${esc(tr('Ingen skader'))}</b><span class="muted small">${esc(tr('Kjenner du noe? Trykk her og vis hvor på kroppen.'))}</span></button>`}
        <p class="muted small" style="margin-top:14px">${esc(tr('Ikke medisinsk diagnose. Gå til lege eller fysioterapeut ved vedvarende smerte.'))}</p>`;
    },
    vekt() {
      const S = PC.computeState(state, today());
      const w = S.weight;
      const kg = latestWeight();
      const hist = allWeighIns();
      const recent = hist.slice(-12);
      const tgt = state.athlete.targetWeightKg;
      const status = w ? `<div class="vk-stats">
          <div><small>${esc(tr('Igjen'))}</small><b>${fmt(w.toLoseKg)} kg</b></div>
          <div><small>${esc(tr('Dager'))}</small><b>${w.daysLeft != null ? w.daysLeft : '–'}</b></div>
          <div><small>${esc(tr('Per dag'))}</small><b>${w.perDayPct != null && w.daysLeft > 0 ? fmt(w.perDayPct, 2) + ' %' : '–'}</b></div></div>
          <p class="vk-risk r-${esc(w.risk)}">${esc(tr('Risiko'))}: <b>${esc(tr(w.risk))}</b></p>` : '';
      const bg = bodyGoalOf();
      return `${subHead('Vekt og kroppssammensetning')}
        ${bodyGoalChips(bg)}
        ${bodyPlanCard(bg)}
        ${vpOverview()}
        <form class="card nf" data-form="weigh" novalidate>
          <div class="vk-h"><b>${esc(tr('Veiing'))}</b>${recent.length > 1 ? sparkline(recent.map((x) => x.kg)) : ''}</div>
          ${numStep('kg', kg != null ? fmt(kg, 1).replace(',', '.') : '', 0.1, 'kg', { req: true, ph: '70' })}
          ${dateQuick('date', today())}
          <details class="vk-more"><summary>${esc(tr('Fettprosent og midjemål (valgfritt)'))}<span class="chev" aria-hidden="true">›</span></summary>
            <div class="grid2" style="margin:8px 0 0">
              <div class="field"><span>${esc(tr('Fettprosent'))}</span><input type="text" inputmode="decimal" autocomplete="off" name="fatPct" placeholder="${esc(tr('f.eks. 18'))}"></div>
              <div class="field"><span>${esc(tr('Midjemål (cm)'))}</span><input type="text" inputmode="decimal" autocomplete="off" name="waistCm" placeholder="${esc(tr('f.eks. 80'))}"></div></div>
            <p class="muted small" style="margin:0">${esc(tr('Fettprosent får du fra en kroppsanalysevekt eller måling. Midjemål: mål rundt navlen etter du har pustet ut.'))}</p></details>
          <button class="btn block nf-go" type="submit">${esc(tr('Lagre veiing'))}</button>
          ${recent.length ? `<div class="vk-hist">${recent.slice(-5).reverse().map((x) => `<span><b>${fmt(x.kg, 1)}</b> ${esc(shortDate(x.date))}</span>`).join('')}</div>` : ''}
        </form>
        ${compCard()}
        ${bg === 'konkurranse' || tgt ? `<form class="card nf" data-form="weight" novalidate>
          <div class="vk-h"><b>${esc(tr('Veiing til konkurranse'))}</b></div>
          <p class="muted small" style="margin:0 0 10px">${esc(tr('Legg inn måltall og dato for veiingen, så ser du hvor mye som er igjen og om tempoet er trygt.'))}</p>
          ${isPaid() ? status : (tgt ? proLock('Status for vektkutt', 'Hvor mye som gjenstår, tempo per dag og risiko, basert på veiingene dine.') : '')}
          <p class="nf-q">${esc(tr('Måltall'))}</p>
          ${numStep('targetWeightKg', tgt ?? (kg ? fmt(kg - 2, 1).replace(',', '.') : ''), 0.1, 'kg')}
          <p class="nf-q">${esc(tr('Dato for veiing'))}</p>
          ${dateQuick('weighInDate', state.athlete.weighInDate || '', { items: [['7', tr('Om 1 uke')], ['14', tr('2 uker')], ['28', tr('4 uker')], ['56', tr('8 uker')]] })}
          <button class="btn block nf-go" type="submit">${esc(tr(tgt ? 'Oppdater' : 'Lagre'))}</button>
          ${tgt ? `<button type="button" class="btn block ghost" data-action="cut-clear" style="margin-top:8px">${esc(tr('Fjern vektkutt'))}</button>` : ''}
        </form>` : ''}
        ${bg === 'konkurranse' || tgt ? `<p class="muted small">${esc(tr('Veiledende: over 0,5 % per dag eller 3 % totalt gir middels risiko, over 1 % per dag eller 5 % totalt gir høy risiko. Snakk med lege eller ernæringsfysiolog før et kutt.'))}</p>` : ''}`;
    },
    uke() {
      const d = today();
      const weekStart = weekStartOf(d);
      const weekKeys = PC.dayRange(d, 7);
      const ws = state.sessions.filter((s) => weekKeys.includes(s.date));
      const wc = state.checkins.filter((c) => weekKeys.includes(c.date));
      const load = ws.reduce((a, s) => a + PC.sessionLoad(s), 0);
      const existing = state.reviews.find((r) => r.weekStart === weekStart) || {};
      const ratings = existing.ratings || {};
      const Q = [['progresjon', 'Kom du nærmere målet ditt?'], ['soevn', 'Sov og hvilte du nok?'], ['helse', 'Hvordan var kroppen?'], ['motivasjon', 'Hvor motivert var du?']];
      const T = [['highlights', 'Det beste med uka', 'f.eks. ny pers i knebøy'], ['problems', 'Det som var vanskelig', 'f.eks. lite søvn før kampen'], ['nextFocus', 'Fokus neste uke', 'f.eks. legge meg før 23']];
      const hist = sortDesc(state.reviews, 'weekStart').filter((r) => r.weekStart !== weekStart).slice(0, 6);
      const wk = `${tr('Uke')} ${isoWeek(weekStart)} · ${shortDate(weekStart)}–${shortDate(PC.addDays(weekStart, 6))}`;
      return `${subHead('Ukeoppfølging')}
        <div class="uk-stats" ${isPaid() ? '' : 'hidden'}>
          <div><b>${ws.length}</b><small>${esc(tr(ws.length === 1 ? 'økt' : 'økter'))}</small></div>
          <div><b>${fmt(load, 0)}</b><small>${esc(tr('belastning'))}</small></div>
          <div><b>${wc.length}/7</b><small>${esc(tr('innsjekker'))}</small></div></div>
        ${isPaid() ? '' : proLock('Ukesummer og historikk', 'Økter, belastning og innsjekker for uken, og tidligere uker.')}
        <form data-form="review" novalidate class="nf">
          <p class="muted small uk-wk">${esc(wk)}${existing.id ? ` · ${esc(tr('lagret'))}` : ''}</p>
          ${Q.map(([k, q]) => `<section class="card uk-q"><b>${esc(tr(q))}</b>${scalePick('r_' + k, 1, 10, ratings[k] ?? '', sayWeek)}</section>`).join('')}
          <section class="card uk-q"><b>${esc(tr('Hva stemmer for uka?'))}</b><small class="muted">${esc(tr('Trykk på det som passer. Velg så mange du vil.'))}</small>
            ${WEEK_TAGS.map(([grp, list]) => `<div class="uk-grp"><small>${esc(tr(grp))}</small><div class="uk-chips">${list.map(([k, l, neg]) => `<label class="uk-chip${neg ? ' neg' : ''}"><input type="checkbox" name="tag" value="${k}"${(existing.tags || []).includes(k) ? ' checked' : ''}><span>${esc(tr(l))}</span></label>`).join('')}</div></div>`).join('')}</section>
          <section class="card uk-q">${T.map(([k, l, ph]) => `<label class="uk-t"><b>${esc(tr(l))}</b><textarea name="${k}" rows="2" placeholder="${esc(tr(ph))}">${esc(existing[k] || '')}</textarea></label>`).join('')}</section>
          ${existing.coachNote ? `<section class="card uk-coach"><small>${esc(tr('Fra treneren'))}</small><p>${esc(existing.coachNote)}</p></section>` : ''}
          <input type="hidden" name="coachNote" value="${esc(existing.coachNote || '')}">
          <input type="hidden" name="weekStart" value="${esc(weekStart)}">
          <button class="btn block nf-go" type="submit">${esc(tr(existing.id ? 'Oppdater uka' : 'Lagre uka'))}</button>
        </form>
        ${hist.length ? `<h2>${esc(tr('Tidligere uker'))}</h2>${hist.map((r) => {
          const rs = Object.values(r.ratings || {}); const avg = rs.length ? rs.reduce((x, y) => x + y, 0) / rs.length : null;
          return `<details class="card uk-old"><summary><span><b>${esc(tr('Uke'))} ${isoWeek(r.weekStart)}</b><small class="muted"> · ${esc(shortDate(r.weekStart))}</small></span>${avg != null ? `<span class="pill">${fmt(avg, 1)}/10</span>` : ''}<span class="chev">›</span></summary>
          ${(r.tags || []).length ? `<div class="uk-chips uk-done">${r.tags.filter((k) => WEEK_TAG_TXT[k]).map((k) => `<span class="uk-chip${WEEK_TAG_TXT[k][1] ? ' neg' : ''}"><span>${esc(tr(WEEK_TAG_TXT[k][0]))}</span></span>`).join('')}</div>` : ''}
          ${r.highlights ? `<p class="small"><b>${esc(tr('Det beste'))}:</b> ${esc(r.highlights)}</p>` : ''}
          ${r.problems ? `<p class="small"><b>${esc(tr('Vanskelig'))}:</b> ${esc(r.problems)}</p>` : ''}
          ${r.nextFocus ? `<p class="small"><b>${esc(tr('Fokus'))}:</b> ${esc(r.nextFocus)}</p>` : ''}
          ${r.coachNote ? `<p class="small"><b>${esc(tr('Trener'))}:</b> ${esc(r.coachNote)}</p>` : ''}
          <button class="btn small ghost danger" data-action="del" data-coll="reviews" data-id="${esc(r.id)}">${esc(tr('Slett uke'))}</button></details>`;
        }).join('')}` : ''}`;
    },
    folgere() {
      const pendingCount = links ? links.asAthlete.filter((l) => l.status === 'pending').length : 0;
      if (isFollower()) {
        const mine = links ? links.asFollower : [];
        return `${subHead('Utøvere og tilgang')}
          <section class="card">
            <h3>Følg en utøver</h3>
            <p class="muted small">Skriv inn koden du har fått. Utøveren må godkjenne forespørselen før du ser noe.
              ${me.limit == null ? 'Trener: ingen grense.' : 'Personlig oppfølging krever Trener.'}</p>
            <form data-form="accept-code" novalidate class="field" style="margin-top:10px">
              <input type="text" name="code" autocapitalize="characters" placeholder="F.eks. 1A2B3C4D" maxlength="8" required>
              <button class="btn block" type="submit" style="margin-top:10px">Send forespørsel</button>
            </form>
          </section>
          <h2>Utøvere du følger</h2>
          <div class="list">${mine.length ? mine.map((l) => `<div class="item"><div><div class="t">${esc(l.person)}</div><div class="s">${l.locked ? 'Låst – krever Trener' : l.status === 'approved' ? 'Godkjent' : 'Venter på godkjenning'}</div></div>
              <button class="btn small danger" data-action="unlink" data-id="${esc(l.id)}">${l.status === 'approved' ? 'Slutt å følge' : 'Trekk tilbake'}</button></div>`).join('') : '<div class="empty">Ingen ennå.</div>'}</div>`;
      }
      const asA = links ? links.asAthlete : [];
      return `${subHead('Trener og tilgang')}
        <section class="card">
          <h3>Del tilgang</h3>
          <p class="muted small">Lag en engangskode til treneren din. Koden gjelder i 7 dager. Du godkjenner før noen ser data.</p>
          ${invite ? `<div class="code">${esc(invite.code)}</div><p class="muted small" style="text-align:center">Utløper ${new Date(invite.expires).toLocaleDateString(LOC)}</p>` : ''}
          <button class="btn block" style="margin-top:8px" data-action="invite">${invite ? 'Lag ny kode' : 'Lag kode'}</button>
          <p class="muted small" style="margin-top:12px">Er du under 18 år, bør foresatt være enig før dere deler koden. Du kan fjerne tilgang når som helst.</p>
        </section>
        <button type="button" class="card tap par-link" data-go="mer" data-sub="foreldre"><span class="par-ic">${glyph('users')}</span><span style="flex:1;min-width:0"><b>${esc(tr('Foreldre'))}</b><small class="muted">${esc(tr('Gi foreldrene innsyn i belastning, restitusjon og kosthold'))}</small></span><span class="chev">›</span></button>
        <h2>Forespørsler og følgere${pendingCount ? ` (${pendingCount} venter)` : ''}</h2>
        <div class="list">${asA.length ? asA.map((l) => `<div class="item"><div><div class="t">${esc(l.person)}</div><div class="s">${l.status === 'approved' ? 'Ser sammendrag' : 'Venter på din godkjenning'}</div></div>
            <div class="row-actions" style="display:flex;gap:6px">
              ${l.status === 'pending' ? `<button class="btn small" data-action="approve" data-id="${esc(l.id)}" data-name="${esc(l.person)}">Godkjenn</button>` : ''}
              <button class="btn small danger" data-action="unlink" data-id="${esc(l.id)}">Fjern</button></div></div>`).join('') : '<div class="empty">Ingen forespørsler ennå.</div>'}</div>`;
    },
    plan() {
      const a = state.athlete;
      const sp = PC.SPORTS[a.sport];
      const ph = phaseNow();
      const n = needFor();
      return `${subHead('Profil og trening')}
        <section class="card prof-sum">
          <div><small>${esc(tr('Idrett'))}</small><b>${esc(a.sportName || tr(sp ? sp.label : 'Mosjon'))}</b></div>
          <button type="button" data-action="phase-jump"><small>${esc(tr('Fase'))}</small><b>${esc(ph ? tr(ph.short) : tr('Ikke valgt'))}</b></button>
          <div><small>${esc(tr('Behov per dag'))}</small><b>${n ? fmt(n.kcal, 0) + ' kcal' : '–'}</b></div></section>
        <p class="muted small" style="margin-top:0">Alder, kjønn, kropp, idrett og aktivitet bestemmer energibehovet ditt. Tallet under endrer seg mens du fyller ut.</p>
        <form class="card prof-form" data-form="athlete" novalidate>
          <div class="prof-live-wrap">${profLiveHtml({})}</div>
          ${profileFieldsHtml(a, false)}
          <h4 class="sec">Annet</h4>
          <div class="field"><span>Navn</span><input type="text" name="name" value="${esc(a.name)}" maxlength="40"></div>
          <button class="btn block" type="submit">Lagre profil</button>
        </form>
        ${phaseSectionHtml()}`;
    },
    data() {
      const acct = me
        ? `<section class="card"><h3>Konto</h3><p>${esc(me.name)} · @${esc(me.username)} · ${esc(roleText(me).toLowerCase())}</p>
             <p class="muted small">Synk: <span id="sync-text">${esc(syncText)}</span></p>
             <button class="btn block ghost" data-action="logout">Logg ut</button></section>
           <section class="card"><h3>Bytt passord</h3>
             ${me.mustChangePassword ? '<p class="small" style="color:var(--yellow)">Du har fått et midlertidig passord. Velg et nytt nå.</p>' : ''}
             <form data-form="password" novalidate>
               <label class="field"><span>Nåværende passord</span><input type="password" name="oldPassword" autocomplete="current-password" required></label>
               <label class="field"><span>Nytt passord (minst 8 tegn)</span><input type="password" name="newPassword" autocomplete="new-password" required minlength="8"></label>
               <button class="btn block" type="submit">Lagre nytt passord</button>
             </form></section>
           <section class="card"><h3>Slett konto</h3>
             <p class="muted small">Sletter kontoen, alle økter, innsjekker, tester og all tilgang for følgere. Kan ikke angres. Eksporter dataene først hvis du vil ta vare på dem.</p>
             <form data-form="delete-account" novalidate>
               <label class="field"><span>Bekreft med passord</span><input type="password" name="password" autocomplete="current-password" required></label>
               <button class="btn block danger" type="submit">Slett kontoen min</button>
             </form></section>`
        : `<section class="card"><h3>Lokal modus</h3><p class="muted small">Dataene ligger bare på denne enheten. Lag konto for å synke og for å la andre følge deg.</p>
             <button class="btn block" data-action="auth-open">Logg inn eller lag konto</button></section>`;
      return `${subHead('Konto og data')}
        ${acct}
        <section class="card"><h3>Data</h3>
          <p class="muted small">${state.sessions.length} økter · ${state.checkins.length} innsjekker · ${state.tests.length} tester · ${state.injuries.length} skader</p>
          <div class="list" style="margin-top:10px">
            <button class="setting" data-action="export"><span>Eksporter som fil</span><span>›</span></button>
            <label class="setting" style="cursor:pointer"><span>Importer fil</span><span>›</span><input type="file" accept="application/json" data-change="import" hidden></label>
            <button class="setting" data-action="demo"><span>Last inn demodata</span><span>›</span></button>
            <button class="setting" data-action="reset" style="color:var(--red)"><span>Slett alle data på denne enheten</span><span></span></button>
          </div></section>`;
    },
    pro() {
      const cur = tier();
      const until = (ms) => (ms ? new Date(ms).toLocaleDateString(LOC) : null);
      const pick = proPick || (cur !== 'free' ? cur : isCoach() ? 'coaching' : 'pro');
      const PLAN_KEYS = ['free', 'pro', 'topp', 'coaching'];
      const P = PLAN_INFO[pick];
      const buyBtn = (plan, label) => !me
        ? `<button class="btn block" data-action="auth-open">Lag konto for å velge ${esc(label)}</button>`
        : isNative() ? `<button class="btn block cta-pulse buy-btn" data-action="pro-buy" data-plan="${plan}"><span>Velg ${esc(label)}</span><span class="buy-price">${esc(priceParts(plan).amt)} per måned</span></button>`
        : `<p class="muted small" style="text-align:center">Kjøpes i mobilappen (App Store eller Google Play). Logg inn med samme konto der.</p>`;
      const cta = pick === cur ? `<div class="ok-note" style="margin:0"><b>Dette er abonnementet ditt.</b></div>`
        : pick === 'free' ? ''
        : isMod() ? ''
        : pick === 'pro' || pick === 'topp' ? (isCoach() ? `<p class="muted small" style="text-align:center">${esc(TIER_TEXT[pick])} ${esc(tr("er for utøvere."))} ${esc(tr("Som trener velger du abonnementet Trener."))}</p>` : buyBtn(pick, TIER_TEXT[pick]))
        : isCoach() ? buyBtn('coaching', 'Trener') : '<p class="muted small" style="text-align:center">Trener er for trenere: lag en trenerkonto for å følge utøvere. Følger en trener deg med Trener, får du Utøver inkludert.</p>';
      const via = me && me.proVia ? `<div class="ok-note"><b>Utøver er inkludert</b> fordi ${esc(me.proVia)} følger deg med Trener.</div>` : '';
      const status = isMod() ? 'Du er moderator: alle funksjoner er inkludert, uten abonnement.'
        : cur === 'coaching' ? `Trener gjelder til ${esc(until(me.coachingUntil))}. Fornyes automatisk til du avslutter.`
        : cur === 'topp' ? `Toppidrettsutøver gjelder til ${esc(until(me.toppUntil))}. Fornyes automatisk til du avslutter.`
        : cur === 'pro' && !me.proVia ? `Utøver gjelder til ${esc(until(me.proUntil))}. Fornyes automatisk til du avslutter.`
        : cur === 'free' ? 'Du bruker Gratis: alt du logger lagres. Oppgrader for å se dagsform, trender og progresjon.' : '';
      const cell = (v) => (v === true ? '<span class="yes" aria-label="Med">✓</span>' : v === false ? '<span class="no" aria-label="Ikke med">–</span>' : `<span class="txt">${esc(v)}</span>`);
      return `${subHead('Abonnement')}
        ${via}
        <section class="card plan-now"><div class="row"><span class="muted small">Ditt abonnement</span><span class="pill ${cur === 'free' ? 'warn' : 'pro'}">${esc(isMod() ? 'Moderator' : TIER_TEXT[cur])}</span></div>
          ${status ? `<p class="small" style="margin:6px 0 0">${status}</p>` : ''}</section>
        <div class="seg seg4 plan-seg" role="tablist" aria-label="Velg abonnement">
          ${PLAN_KEYS.map((k) => `<button type="button" role="tab" data-action="pro-pick" data-id="${k}" aria-pressed="${pick === k}">${esc(TIER_SHORT[k])}</button>`).join('')}</div>
        <section class="card plan-card p-${pick}">
          <div class="pc-top"><div><h3 style="margin:0">${esc(TIER_TEXT[pick])}</h3><span class="muted small">${esc(P.who)}</span></div>
            ${pick === 'free' ? '<span class="price-tag"><span class="amt">0 kr</span><span class="per">uten abonnement</span></span>' : priceTag(pick)}</div>
          <p class="small pc-tag">${esc(P.tag)}</p>
          ${P.groups.map(([h, items]) => `<h4 class="sec">${esc(h)}</h4><ul class="checks">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
          ${P.locked ? `<h4 class="sec">Ikke med</h4><ul class="checks off">${P.locked.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          ${cta}
        </section>
        <h2>Sammenlign</h2>
        <section class="card cmp-card"><table class="cmp">
          <thead><tr><th></th>${PLAN_KEYS.map((k) => `<th>${esc(TIER_SHORT[k])}</th>`).join('')}</tr></thead>
          <tbody>${COMPARE.map((r) => (r.length === 1 ? `<tr class="cmp-h"><td colspan="5">${esc(r[0])}</td></tr>`
            : `<tr><td>${esc(r[0])}</td>${r.slice(1).map((v) => `<td>${cell(v)}</td>`).join('')}</tr>`)).join('')}</tbody></table></section>
        ${isNative() && me ? `<button class="btn block ghost" style="margin-top:4px" data-action="pro-restore">Gjenopprett kjøp</button>
          <button class="btn block ghost" style="margin-top:10px" data-action="pro-manage">Administrer abonnement</button>` : ''}
        <p class="muted small" style="margin-top:14px">Abonnementene fornyes hver måned til de avsluttes, senest 24 timer før ny periode. Betales gjennom App Store eller Google Play. Se <a href="personvern.html" target="_blank" rel="noopener" style="color:var(--accent)">vilkår</a>.</p>`;
    },
    admin() {
      if (!isMod()) return viewMerList();
      const shown = adminReset
        ? `<section class="card" style="border-color:var(--accent)"><h3>Nytt midlertidig passord</h3>
            <p>Brukernavn: <b>${esc(adminReset.username)}</b><br>Passord: <b style="font-size:20px;letter-spacing:1px;user-select:all">${esc(adminReset.password)}</b></p>
            <p class="muted small">Gi dette til personen. Det vises bare nå. De blir bedt om å bytte det etter innlogging.</p>
            <button class="btn block ghost" data-action="admin-hide">Ferdig</button></section>`
        : '';
      const q = adminQuery.trim().toLowerCase();
      const list = (adminUsers || []).filter((u) => !q || u.name.toLowerCase().includes(q) || u.username.includes(q));
      const count = (f) => (adminUsers || []).filter(f).length;
      const rows = adminUsers == null ? '<p class="muted">Laster…</p>'
        : list.length ? list.map((u) => `<button class="item" data-open-sheet="admin-user" data-id="${esc(u.id)}"><div style="flex:1;text-align:left"><div class="t">${esc(u.name)}${u.id === me.id ? ' (deg)' : ''}</div>
            <div class="muted small">@${esc(u.username)} · ${esc(u.moderator ? 'Moderator' : ROLE_TEXT[u.role] || 'Utøver')}</div></div>
            <span class="pill${u.tier === 'free' ? '' : ' pro'}">${esc(TIER_TEXT[u.tier] || 'Gratis')}</span></button>`).join('')
        : '<div class="empty">Ingen treff.</div>';
      return `${subHead('Moderator')}
        ${shown}
        <section class="card"><div class="grid2" style="margin:0">
          <div><div class="muted small">Brukere</div><b style="font-size:22px">${count(() => true)}</b></div>
          <div><div class="muted small">Trenere</div><b style="font-size:22px">${count((u) => u.role === 'coach')}</b></div>
          <div><div class="muted small">Utøver</div><b style="font-size:22px">${count((u) => u.tier === 'pro')}</b></div>
          <div><div class="muted small">Topp</div><b style="font-size:22px">${count((u) => u.tier === 'topp')}</b></div>
          <div><div class="muted small">Trener</div><b style="font-size:22px">${count((u) => u.tier === 'coaching')}</b></div></div></section>
        <p class="muted small">Trykk på en bruker for å gi Utøver, Toppidrettsutøver eller Trener, endre rolle, gjøre til moderator eller nullstille passord.</p>
        <div class="field" style="margin-top:8px"><input type="search" id="admin-q" placeholder="Søk etter navn eller brukernavn" value="${esc(adminQuery)}" autocomplete="off"></div>
        <div class="list" id="admin-list">${rows}</div>
        ${adminFoodHtml()}
        <section class="card" style="margin-top:24px"><h3>Nullstill appen</h3>
          <p class="muted small">Sletter alle brukere og alle data unntatt din konto og moderatorene i serveroppsettet. De som er slettet får beskjed om å lage ny bruker når de prøver å logge inn. Kan ikke angres.</p>
          <form data-form="admin-purge" novalidate>
            <label class="field"><span>Skriv SLETT for å bekrefte</span><input name="confirm" autocomplete="off" autocapitalize="characters" required></label>
            <button class="btn block danger" type="submit">Slett alle andre brukere</button>
          </form></section>`;
    },
    om() {
      return `${subHead('Om modellen og kilder')}
        <section class="card">
          <h3>Slik regnes det</h3>
          <ul class="tips">
            <li><b>Belastning</b> = session-RPE × minutter (Foster et al., 2001).</li>
            <li><b>Belastningsforhold</b> = akutt (7 dager) / kronisk (28 dager). Brukes som ett signal blant flere (Gabbett, 2016; Impellizzeri et al., 2020).</li>
            <li><b>Dagsform</b> = søvn, energi, ømhet, humør og stress, med trekk for HRV-fall under baseline og forhøyet hvilepuls.</li>
            <li><b>Trafikklys</b>: rød ved smerte 7+ eller dagsform under 40. Gul ved smerte 4–6, dagsform under 60 eller belastningsforhold over 1,5.</li>
          </ul>
        </section>
        <section class="card">
          <h3>Kilder</h3>
          <p class="small">Issurin (2010) · Bompa &amp; Haff (2009) · Haff &amp; Triplett (2016, NSCA) · Foster et al. (2001) · Gabbett (2016) · Impellizzeri et al. (2020) · Hooper &amp; Mackinnon (1995) · Kellmann et al. (2018) · Halson (2014) · Bosquet et al. (2007) · Bangsbo et al. (2006) · Reale et al. (2017).</p>
          <p class="muted small">Referansene er bakgrunn for modell og terskler, og bør verifiseres før formell bruk. Appen er ikke et medisinsk verktøy.</p>
        </section>
        <section class="card">
          <h3>Øvelsesillustrasjoner</h3>
          <p class="small">Animasjonene av øvelsene er fra <a href="https://github.com/laurentwu/open-exercises-dataset" target="_blank" rel="noopener" style="color:var(--accent)">Open Exercises Dataset</a> av Laurent Wu, lisensiert under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" style="color:var(--accent)">CC BY 4.0</a>. Vi har skalert dem ned og koblet dem til øvelsene i appen. Øvelser uten illustrasjon vises med appens egen 3D-figur.</p>
        </section>
        <section class="card">
          <h3>${esc(tr('3D-anatomi'))}</h3>
          <p class="small">${esc(tr('Musklene, skjelettet og huden på hodet i anatomifiguren er fra'))} <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noopener" style="color:var(--accent)">BodyParts3D</a>, © The Database Center for Life Science, ${esc(tr('lisensiert under'))} <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener" style="color:var(--accent)">CC BY-SA 2.1 Japan</a>. ${esc(tr('Vi har slått sammen musklene til grupper, forenklet modellen og lagt til farger og skygger. Den endrede modellen deles videre under samme lisens.'))}</p>
          <p class="muted small">Mitsuhashi N, Fujieda K, Tamura T, Kawamoto S, Takagi T, Okubo K. BodyParts3D: 3D structure database for anatomical concepts. Nucleic Acids Res. 2009;37:D782-5.</p>
        </section>`;
    },
  };

  // Moderator: matoppføringer med svært høy energi (typisk feil fra bildeanalysen før v174). Slett eller sett riktig kcal.
  // Rettingen lagres på serveren og gjelder også om telefonen sender en eldre kopi.
  function adminFoodHtml() {
    const a = adminFood;
    const body = a == null ? `<button class="btn block ghost" data-action="admin-food-load" data-min="2000">Finn oppføringer over 2000 kcal</button>`
      : a === 'loading' ? '<p class="muted">Leter…</p>'
      : !a.rows.length ? `<p class="small">Ingen oppføringer over ${fmt(a.min, 0)} kcal. Alt ser riktig ut.</p>`
      : `<div class="af-list">${a.rows.map((r) => { const d = r.type === 'dish'; const k = `${r.userId}|${r.id}`; const sel = `${k}|${d ? 'dish' : 'entry'}`; return `<div class="af-row">
          <div class="af-t"><b>${d ? '<span class="af-tag">Mine retter</span>' : ''}${esc(r.name)}</b><small>${esc(r.user)} (@${esc(r.username)}) · ${d ? `${r.servings} ${r.servings === 1 ? 'porsjon' : 'porsjoner'} · ${fmt(r.grams, 0)} g per porsjon · ${fmt(r.totalKcal, 0)} kcal hele retten` : `${esc(r.date)} · ${fmt(r.grams, 0)} g`}</small></div>
          <span class="af-k">${fmt(r.kcal, 0)}<small>${d ? 'kcal/porsjon' : 'kcal'}</small></span>
          <div class="af-acts"><input type="number" inputmode="numeric" min="1" max="5000" placeholder="${d ? 'Riktig kcal per porsjon' : 'Riktig kcal'}" data-af-kcal="${esc(sel)}" aria-label="Riktig energi i kcal">
            <button class="btn small ghost" data-action="admin-food" data-t="${d ? 'dish' : 'entry'}" data-v="kcal" data-id="${esc(k)}">Rett</button>
            <button class="btn small danger" data-action="admin-food" data-t="${d ? 'dish' : 'entry'}" data-v="delete" data-id="${esc(k)}">Slett</button></div></div>`; }).join('')}</div>`;
    return `<section class="card" style="margin-top:24px"><h3>Matoppføringer som ser feil ut</h3>
      <p class="muted small">Enkeltoppføringer og retter under Mine retter med svært høy energi (per porsjon), ofte fra matbilder før rettingen i v174. Slett, eller skriv riktig kcal så justeres mengdene. Brukeren får rettingen ved neste synk.</p>
      ${body}${a && a.rows ? `<button class="back small" style="margin-top:8px" data-action="admin-food-load" data-min="1500">Vis også over 1500 kcal</button>` : ''}</section>`;
  }

  function weekStartOf(key) {
    const d = new Date(key + 'T12:00:00');
    return PC.addDays(key, -((d.getDay() + 6) % 7));
  }

  // Oppførselen til de felles skjemadelene.
  document.addEventListener('change', (e) => {
    if (e.target && e.target.matches('[data-jv-file]')) { Jump.file(e.target.files && e.target.files[0]); return; }
    if (e.target && e.target.matches('[data-jv-slow]')) { Jump.slow = e.target.checked ? (Jump.slow > 1 ? Jump.slow : 8) : 1; Jump.showResult(); return; }
    const t = e.target;
    if (!t || !t.matches) return;
    if (t.matches('input[data-change="prog-file"]')) { progFile(t.files && t.files[0]); return; }
    if (t.matches('input[data-change="prog-img"]')) { progImages(t.files); t.value = ''; return; }
    if (t.matches('input[data-change="sess-photo"]')) { sessPhoto(t.files && t.files[0]); return; }
    if (t.matches('input[data-all-to]')) { t.form.querySelectorAll('input[name="to"]').forEach((x) => { x.checked = t.checked; }); return; }
    if (t.matches('input[name="to"]') && t.form) { const all = t.form.querySelector('[data-all-to]'); if (all) all.checked = [...t.form.querySelectorAll('input[name="to"]')].every((x) => x.checked); return; }
    if (t.matches('input[data-dq]')) {
      const f = t.form, inp = f && f.elements[t.dataset.dq];
      if (!inp) return;
      const v = dqValue(t.value);
      if (v == null) { inp.hidden = false; try { inp.showPicker && inp.showPicker(); } catch (er) { inp.focus(); } }
      else { inp.value = v; inp.hidden = true; }
    } else if (t.matches('.sc-n input')) {
      const say = t.closest('.sc').querySelector('.sc-say');
      if (say) { say.textContent = t.dataset.say || ''; say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); }
    } else if (t.matches('input[data-test-pick]')) {
      const f = t.form;
      f.querySelectorAll('.ns-u').forEach((u) => { u.textContent = t.dataset.unit; });
      f.querySelectorAll('[data-num-step="value"]').forEach((b) => { b.dataset.d = (b.dataset.d.startsWith('-') ? '-' : '') + t.dataset.step; });
      const pv = f.querySelector('.tp-prev'); if (pv) pv.textContent = t.dataset.prev ? `${tr('Forrige')}: ${t.dataset.prev}` : '';
      f.elements.value.value = t.dataset.val || '';
    }
  });
  document.addEventListener('click', (e) => {
    const st = e.target.closest && e.target.closest('[data-num-step]');
    if (st) {
      const inp = st.closest('form').elements[st.dataset.numStep];
      const d = Number(st.dataset.d);
      const dec = String(Math.abs(d)).split('.')[1]?.length || 0;
      const cur = parseFloat(String(inp.value).replace(',', '.'));
      const base = isFinite(cur) ? cur : parseFloat(inp.placeholder) || 0;
      inp.value = String(Math.max(0, Math.round((base + (isFinite(cur) ? d : 0)) * 10 ** dec) / 10 ** dec));
      st.classList.remove('tick'); void st.offsetWidth; st.classList.add('tick');
      return;
    }
    const fill = e.target.closest && e.target.closest('[data-fill]');
    if (fill) { const inp = fill.closest('form').elements[fill.dataset.fill]; inp.value = fill.textContent; inp.focus(); return; }
    const bp = e.target.closest && e.target.closest('.bm-p, .bm-chip');
    if (bp) {
      const box = bp.closest('.bm'), f = bp.closest('form');
      const part = bp.dataset.part, side = bp.dataset.side;
      f.elements.part.value = part; f.elements.side.value = side;
      box.querySelectorAll('.bm-p, .bm-chip').forEach((x) => x.classList.toggle('on', x.dataset.part === part && x.dataset.side === side));
      const name = tr(BODY_PARTS[part][0]) + (side ? ` · ${tr(side)}` : '');
      box.querySelector('.bm-say').innerHTML = `<b>${esc(name)}</b>`;
      const other = f.elements.areaText; if (other) { other.hidden = part !== 'annet'; if (part === 'annet') other.focus(); }
      if (navigator.vibrate) navigator.vibrate(8);
    }
  });


  // ---------- Foreldre ----------
  // En forelder bruker sin vanlige konto og kobler seg til barnet med en foreldrekode. Barnet godkjenner.
  // Forelderen ser belastning, aktivitet, anbefalt restitusjon og kostholdsråd, og kan minne om å spise.
  // Ikke: notater, vekt, syklus, chat, plan eller hva som er spist.
  let parents = null, parentInvite = null, parentSel = null, parentsLoading = null;
  function loadParents() {
    if (!token) return Promise.resolve();
    parentsLoading = api('GET', '/api/parents').then((r) => { parents = r; }).catch(() => { parents = parents || { asChild: [], asParent: [] }; }).finally(() => { parentsLoading = null; });
    return parentsLoading;
  }
  // Første gang en side trenger listen: hent den og tegn på nytt.
  function parentsEnsure() {
    if (parents || parentsLoading || !token) return;
    loadParents().then(() => { if (parents.asParent.length || parents.asChild.length) render(); });
  }
  const ParentView = {
    cache: {}, busy: {},
    get(id) {
      const c = this.cache[id];
      if ((!c || Date.now() - c.at > 60000) && !this.busy[id]) {
        this.busy[id] = api('GET', `/api/parents/${id}/view`).then((r) => { this.cache[id] = { at: Date.now(), v: r.view }; })
          .catch((e) => { this.cache[id] = { at: Date.now(), err: e.message }; })
          .finally(() => { delete this.busy[id]; if ((tab === 'mer' || (tab === 'hjem' && isParentOnly())) && sub === 'barn' && parentSel === id) render(); });
      }
      return c || null;
    },
    drop(id) { delete this.cache[id]; },
  };
  const TRAFFIC_TXT = { 'grønn': ['Klar for trening', 'ok'], gul: ['Litt sliten', 'gul'], 'rød': ['Trenger hvile', 'rod'] };
  const FOOD_TXT = { lite: ['Spiser for lite', 'rod'], mye: ['Spiser mer enn behovet', 'gul'], ok: ['Spiser passe', 'ok'], ukjent: ['Ikke nok logget', 'na'] };

  // Kort på Hjem for den som følger barn.
  function parentHomeHtml() {
    parentsEnsure();
    const kids = parents ? parents.asParent.filter((l) => l.status === 'approved') : [];
    if (!kids.length) return '';
    return `<section class="card par-home"><div class="row"><h3 style="margin:0">${esc(tr(kids.length === 1 ? 'Barnet ditt' : 'Barna dine'))}</h3>
        <button type="button" class="linkbtn" data-go="mer" data-sub="foreldre">${esc(tr('Alle'))}</button></div>
      ${kids.map((k) => `<button type="button" class="par-kid" data-action="parent-open" data-id="${esc(k.id)}">
        <span class="par-dot lv-${(TRAFFIC_TXT[k.traffic] || ['', 'na'])[1]}"></span>
        <span class="par-kt"><b>${esc(k.person)}</b><small>${esc(tr((TRAFFIC_TXT[k.traffic] || ['Ingen innsjekk i dag'])[0]))}</small></span>
        ${k.low40 ? `<span class="pill warn">${esc(tr('Har spist lite'))}</span>` : ''}<span class="chev">›</span></button>`).join('')}</section>`;
  }

  // ---------- S7: forelderen ----------
  // Status i dag med samme regler som barnets eget dagssvar (serverens parentStatusOf). Ord først, tall ett trykk inn.
  const PAR_ST = {
    syk: ['Syk', 'Registrert syk med feber. Hvile til kroppen er frisk.'],
    forkjolet: ['Forkjølet', 'Bare rolig aktivitet de neste dagene.'],
    vondt: ['Mye vondt i dag', 'Smerte {v}. Hvile i dag, og følg med i morgen.'],
    hvil: ['Hviledag i dag', 'Kroppen trenger hvile. Tidlig i seng i kveld hjelper.'],
    skade: ['Trener rundt en skade', 'Aktiv skade: {v}. Øktene bør ikke være harde.'],
    lettere: ['Roligere enn planlagt', 'Dagsformen tilsier en lettere økt enn planen i dag.'],
    sliten: ['Litt sliten i dag', 'Lett trening går fint, men ikke press ekstra.'],
    innsjekk: ['Ikke sjekket inn i dag', 'Status kommer når dagens innsjekk er gjort.'],
    klar: ['Klar for trening', 'Kroppen ser klar ut for dagens økt.'],
    fri: ['Fridag i dag', 'Ingen trening planlagt. Fridager gjør kroppen sterkere.'],
  };
  const parSt = (st) => {
    const x = (st && PAR_ST[st.k]) || null;
    if (!x) return null;
    return { title: tr(x[0]), why: tr(x[1]).replace('{v}', st.v || ''), lvl: st.lvl || 'na' };
  };
  const evLabel = (e) => e.title || tr((PC.EV_KINDS[e.kind] || { label: 'Hendelse' }).label);
  const evWhenTxt = (e) => {
    const n = PC.daysBetween(today(), e.date);
    const wd = new Date(e.date + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'long' });
    return n <= 0 ? tr('I dag') : n === 1 ? tr('I morgen') : n < 7 ? wd : shortDate(e.date);
  };
  function viewParentHome() {
    if (sub === 'barn' && parentSel) return SUB.barn();
    parentsEnsure();
    const h = new Date().getHours();
    const hi = h < 10 ? 'God morgen' : h < 17 ? 'Hei' : 'God kveld';
    const head = `<div class="screen-head"><div><div class="greet">${esc(tr(hi))}${me && me.name ? ', ' + esc(me.name.split(' ')[0]) : ''}</div><h1>${esc(tr('Hjem'))}</h1></div><div class="head-right">${Notif.bell()}</div></div>`;
    if (!parents) return `${head}<p class="muted">${esc(tr('Laster…'))}</p>`;
    const kids = parents.asParent.filter((l) => l.status === 'approved');
    const pend = parents.asParent.filter((l) => l.status !== 'approved');
    const card = (k) => {
      const st = parSt(k.today) || { title: tr((TRAFFIC_TXT[k.traffic] || ['Ingen innsjekk i dag'])[0]), why: '', lvl: (TRAFFIC_TXT[k.traffic] || ['', 'na'])[1] };
      return `<button type="button" class="card tap ph-kid lv-${esc(st.lvl)}" data-action="parent-open" data-id="${esc(k.id)}">
        <span class="ph-top"><span class="ph-av">${esc(String(k.person || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase())}</span>
          <span class="ph-n"><b>${esc(k.person)}</b><small>${esc(st.title)}</small></span><span class="chev">›</span></span>
        ${st.why ? `<span class="ph-why">${esc(st.why)}</span>` : ''}
        <span class="ph-chips">${k.low40 ? `<span class="pill warn">${glyph('food', 'inl')} ${esc(tr('Har spist lite'))}</span>` : ''}
          ${k.next ? `<span class="pill">${glyph(k.next.kind === 'reise' ? 'plane' : 'star', 'inl')} ${esc(evLabel(k.next))} · ${esc(evWhenTxt(k.next))}</span>` : ''}</span></button>`;
    };
    const add = `<section class="card par-sec ph-add"><div class="par-h"><span class="par-ic">${glyph('adduser')}</span><div><h3>${esc(tr(kids.length ? 'Legg til et barn til' : 'Koble til barnet ditt'))}</h3>
        <p class="muted small">${esc(tr('Barnet åpner Mer → Foreldre i sin app og trykker Lag foreldrekode. Skriv koden her, så godkjenner barnet deg.'))}</p></div></div>
      <form data-form="parent-code" novalidate class="add-form" style="margin-top:12px">
        <input type="text" name="code" autocapitalize="characters" autocomplete="off" placeholder="${esc(tr('Foreldrekode'))}" maxlength="8" required>
        <button class="btn block" type="submit" style="margin-top:10px">${esc(tr('Send forespørsel'))}</button></form></section>`;
    return `${head}
      ${kids.map(card).join('')}
      ${pend.map((l) => `<div class="card ph-pend"><span class="par-dot lv-na"></span><span style="flex:1;min-width:0"><b>${esc(l.person)}</b><small class="muted">${esc(tr('Venter på at barnet godkjenner deg'))}</small></span></div>`).join('')}
      ${kids.length ? `<details class="ph-more"><summary>${esc(tr('Legg til et barn til'))}</summary>${add}</details>` : add}
      <p class="muted small ph-note">${esc(tr('Du ser hvordan barnet har det og hva som kommer. Notater, vekt, syklus, meldinger og hva som er spist er private.'))}</p>`;
  }

  SUB.foreldre = function () {
    parentsEnsure();
    const P = parents || { asChild: [], asParent: [] };
    const kids = P.asParent;
    const mine = P.asChild;
    const pend = mine.filter((l) => l.status === 'pending').length;
    return `${subHead('Foreldre')}
      <section class="card par-sec">
        <div class="par-h"><span class="par-ic">${glyph('users')}</span><div><h3>${esc(tr('Følg barnet ditt'))}</h3>
          <p class="muted small">${esc(tr('Se treningsbelastning, aktivitet, anbefalt restitusjon og råd om mat. Barnet lager en foreldrekode under Mer → Foreldre og godkjenner deg.'))}</p></div></div>
        <form data-form="parent-code" novalidate class="add-form" style="margin-top:12px">
          <input type="text" name="code" autocapitalize="characters" autocomplete="off" placeholder="${esc(tr('Foreldrekode'))}" maxlength="8" required>
          <button class="btn block" type="submit" style="margin-top:10px">${esc(tr('Send forespørsel'))}</button></form>
        ${kids.length ? `<div class="list" style="margin-top:12px">${kids.map((l) => l.status === 'approved'
          ? `<button type="button" class="item tap" data-action="parent-open" data-id="${esc(l.id)}"><span class="par-dot lv-${(TRAFFIC_TXT[l.traffic] || ['', 'na'])[1]}"></span><div style="flex:1;min-width:0"><div class="t">${esc(l.person)}</div><div class="s">${esc(tr((TRAFFIC_TXT[l.traffic] || ['Ingen innsjekk i dag'])[0]))}</div></div>${l.low40 ? `<span class="pill warn">${esc(tr('Har spist lite'))}</span>` : ''}<span class="chev">›</span></button>`
          : `<div class="item"><div style="flex:1"><div class="t">${esc(l.person)}</div><div class="s">${esc(tr('Venter på godkjenning'))}</div></div><button class="btn small danger" data-action="parent-unlink" data-id="${esc(l.id)}">${esc(tr('Trekk tilbake'))}</button></div>`).join('')}</div>` : ''}
      </section>
      ${isFollower() ? '' : `<h2>${esc(tr('Foreldre som ser deg'))}${pend ? ` (${pend} ${esc(tr('venter'))})` : ''}</h2>
      <section class="card par-sec">
        <p class="small" style="margin-top:0">${esc(tr('Foreldre ser belastning, aktivitet, dagsform, søvn og om du spiser nok til treningen. De kan sende deg en påminnelse om å spise.'))}</p>
        <p class="muted small">${esc(tr('De ser ikke notater, vekt, syklus, meldinger eller hva du har spist.'))}</p>
        ${parentInvite ? `<div class="code">${esc(parentInvite.code)}</div><p class="muted small" style="text-align:center">${esc(tr('Utløper'))} ${new Date(parentInvite.expires).toLocaleDateString(LOC)}</p>` : ''}
        <button class="btn block" style="margin-top:8px" data-action="parent-invite">${esc(tr(parentInvite ? 'Lag ny kode' : 'Lag foreldrekode'))}</button>
        <div class="list" style="margin-top:12px">${mine.length ? mine.map((l) => `<div class="item"><div style="flex:1;min-width:0"><div class="t">${esc(l.person)}</div><div class="s">${esc(tr(l.status === 'approved' ? 'Ser treningen din' : 'Venter på din godkjenning'))}</div></div>
          <div style="display:flex;gap:6px">${l.status === 'pending' ? `<button class="btn small" data-action="parent-approve" data-id="${esc(l.id)}">${esc(tr('Godkjenn'))}</button>` : ''}
          <button class="btn small danger" data-action="parent-unlink" data-id="${esc(l.id)}">${esc(tr('Fjern'))}</button></div></div>`).join('') : `<div class="empty">${esc(tr('Ingen foreldre er koblet til.'))}</div>`}</div>
      </section>`}`;
  };

  SUB.barn = function () {
    parentsEnsure();
    const link = parents && parents.asParent.find((l) => l.id === parentSel);
    const back = isParentOnly() ? `<div class="screen-head"><button class="back" data-action="parent-home">‹ ${esc(tr('Hjem'))}</button></div>`
      : `<div class="screen-head"><button class="back" data-sub="foreldre">‹ ${esc(tr('Foreldre'))}</button></div>`;
    if (!parentSel || (parents && !link)) return `${back}<p class="muted">${esc(tr('Fant ikke barnet.'))}</p>`;
    const c = ParentView.get(parentSel);
    if (!c) return `${back}<h1 style="margin:0 0 14px">${esc(link ? link.person : '')}</h1><p class="muted">${esc(tr('Laster…'))}</p>`;
    if (c.err) return `${back}<p class="muted">${esc(c.err)}</p>`;
    const v = c.v;
    if (v.empty) return `${back}<h1 style="margin:0 0 14px">${esc(v.name)}</h1><section class="card"><p class="muted small" style="margin:0">${esc(tr('Ingen trening er logget ennå.'))}</p></section>`;
    const tt = TRAFFIC_TXT[v.traffic] || ['Ingen innsjekk i dag', 'na'];
    const ft = FOOD_TXT[v.food.status] || FOOD_TXT.ukjent;
    const recent = v.remindedAt && Date.now() - v.remindedAt < 2 * 3600 * 1000;
    const remindBtn = (cls) => `<button type="button" class="btn ${cls || 'block'}" data-action="parent-remind" data-id="${esc(parentSel)}"${recent ? ' disabled' : ''}>${glyph('bell', 'inl')} ${esc(tr(recent ? 'Påminnelse sendt' : 'Send påminnelse om å spise'))}</button>`;
    const max = Math.max(60, ...v.days.map((d) => d.minutes));
    const zone = { lav: ['Lav', 'na'], optimal: ['Passe', 'ok'], 'forhøy': ['Litt høy', 'gul'], 'høy': ['Høy', 'rod'], ukjent: ['For lite data', 'na'] }[v.load.zone] || [v.load.zone || '–', 'na'];
    const pct = v.food.pct;
    const ring = (p, cls) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" class="bf-r0"/><circle cx="32" cy="32" r="27" class="bf-r1 ${cls}" stroke-dasharray="${(2 * Math.PI * 27).toFixed(1)}" stroke-dashoffset="${(2 * Math.PI * 27 * (1 - Math.min(100, p || 0) / 100)).toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`;
    const wd = (d) => new Date(d + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'short' }).replace('.', '');
    return `${back}
      <h1 style="margin:0 0 4px">${esc(v.name)}</h1>
      <p class="muted small" style="margin:0 0 14px">${[v.sport && tr(v.sport), v.age ? `${v.age} ${tr('år')}` : null].filter(Boolean).map(esc).join(' · ')}</p>
      ${(() => { const st = parSt(v.status) || { title: tr(tt[0]), why: tr(v.checkedIn ? 'Sjekket inn i dag' : 'Ikke sjekket inn i dag'), lvl: tt[1] };
        return `<section class="card par-hero lv-${esc(st.lvl)}"><span class="par-dot lv-${esc(st.lvl)}"></span>
        <span style="flex:1;min-width:0"><b>${esc(st.title)}</b><small class="muted">${esc(st.why)}</small>
          ${v.injuries.length && !(v.status && v.status.k === 'skade') ? `<small class="par-inj">${glyph('alert', 'inl')} ${esc(tr('Aktiv skade'))}: ${v.injuries.map(esc).join(', ')}</small>` : ''}</span></section>`; })()}
      ${v.week ? (() => {
        const t = today();
        const strip = v.week.days.map((d) => `<span class="pw-d${d.date === t ? ' now' : ''}${d.date < t ? ' past' : ''}"><small>${esc(new Date(d.date + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'short' }).replace('.', ''))}</small>
          <i class="${d.n ? (d.hard ? 'hard' : 'on') : ''}${d.n && d.done >= d.n ? ' done' : ''}">${d.n > 1 ? d.n : ''}</i></span>`).join('');
        const ev = v.events || [];
        return `<h2>${esc(tr(v.week.next ? 'Neste uke' : 'Denne uka'))}</h2><section class="card par-week"><div class="pw-strip">${strip}</div>
          <p class="small" style="margin:10px 0 0">${v.week.sessions ? `${v.week.sessions} ${esc(tr(v.week.sessions === 1 ? 'økt i planen' : 'økter i planen'))}${v.week.hard ? `, ${v.week.hard} ${esc(tr(v.week.hard === 1 ? 'hard dag' : 'harde dager'))}` : ''}, ${v.week.rest} ${esc(tr(v.week.rest === 1 ? 'dag uten planlagt økt' : 'dager uten planlagt økt'))}.` : esc(tr(v.week.next ? 'Ingen økter i planen neste uke.' : 'Ingen økter i planen denne uka.'))}</p>
          ${v.week.sessions ? '' : '<!--'}<p class="muted tiny" style="margin:4px 0 0"><span class="par-key hard"></span> ${esc(tr('hard'))} <span class="par-key on"></span> ${esc(tr('rolig eller middels'))} <span class="par-key done"></span> ${esc(tr('gjennomført'))}</p>${v.week.sessions ? '' : '-->'}
          ${ev.length ? `<div class="list pw-ev">${ev.map((e) => `<div class="item"><span class="pw-ev-ic">${glyph(e.kind === 'reise' ? 'plane' : e.kind === 'hendelse' ? 'party' : 'star')}</span><div style="flex:1;min-width:0"><div class="t">${esc(evLabel(e))}</div><div class="s">${esc(evWhenTxt(e))}${e.end ? ` – ${esc(shortDate(e.end))}` : ''}</div></div></div>`).join('')}</div>` : ''}</section>`; })() : ''}
      ${v.food.low40 ? `<section class="card par-alert"><div class="par-h"><span class="par-ic warn">${glyph('food')}</span><div><b>${esc(tr('Har spist lite i dag'))}</b>
        <p class="small" style="margin:4px 0 0">${esc(tr('Rundt'))} ${pct} % ${esc(tr('av planlagt mat. Et måltid eller et godt mellommåltid gir energi til treningen.'))}</p></div></div>${remindBtn()}</section>` : ''}
      <h2>${esc(tr('Treningsbelastning'))}</h2>
      <section class="card par-load">
        <div class="par-stats"><div><b>${v.load.sessions}</b><small>${esc(tr('økter'))}</small></div><div><b>${v.load.minutes}</b><small>${esc(tr('minutter'))}</small></div><div><b>${v.load.hard}</b><small>${esc(tr('harde'))}</small></div></div>
        <div class="row" style="margin-top:12px"><span class="small">${esc(tr('Belastning mot vanlig nivå'))}</span><span class="pill lv-${zone[1]}">${esc(tr(zone[0]))}</span></div>
        <details class="par-num"><summary>${esc(tr('Se tallene'))}</summary>
          <p class="small" style="margin:6px 0 0">${v.load.acwr != null ? `${esc(tr('Belastningsforhold'))}: <b>${String(v.load.acwr).replace('.', ',')}</b>. ` : ''}${v.readiness != null ? `${esc(tr('Dagsform'))}: <b>${v.readiness}</b> ${esc(tr('av 100'))}.` : ''}</p>
          <p class="muted small" style="margin:6px 0 0">${esc(tr('Siste 7 dager sammenlignet med snittet siste 4 uker. Rundt 0,8–1,3 er passe. Over 1,5 har treningen økt for raskt.'))}</p></details></section>
      <h2>${esc(tr('Aktivitet siste 7 dager'))}</h2>
      <section class="card par-act"><div class="par-bars">${v.days.map((d) => `<div class="par-bar"><span class="par-m">${d.minutes || ''}</span><i class="${d.hard ? 'hard' : d.minutes ? 'on' : ''}" style="height:${Math.max(3, Math.round(d.minutes / max * 100))}%"></i><small>${esc(wd(d.date))}</small></div>`).join('')}</div>
        <p class="muted small" style="margin:10px 0 0"><span class="par-key hard"></span> ${esc(tr('hard økt'))} <span class="par-key on"></span> ${esc(tr('rolig eller middels'))}</p>
        ${v.recent.length ? `<div class="list par-rec">${v.recent.map((s) => `<div class="item"><div style="flex:1"><div class="t">${esc(tr(SESSION_TYPES[s.type] || s.type || 'Økt'))}</div><div class="s">${esc(shortDate(s.date))} · ${esc(s.minutes || '–')} min${s.rpe ? ` · ${esc(tr('innsats'))} ${esc(s.rpe)}/10` : ''}</div></div></div>`).join('')}</div>` : ''}</section>
      <h2>${esc(tr('Anbefalt restitusjon'))}</h2>
      <section class="card par-recv">
        ${v.sleep != null ? `<div class="row"><span class="small">${glyph('sleep', 'inl')} ${esc(tr('Søvn i natt'))}</span><b>${String(v.sleep).replace('.', ',')} t <small class="muted">/ ${v.sleepNeed.min}–${v.sleepNeed.max} t</small></b></div>` : ''}
        ${v.recovery.map((r) => `<p class="par-tip"><span class="par-dot lv-${r.lvl}"></span><span>${esc(tr(r.text))}</span></p>`).join('')}</section>
      <h2>${esc(tr('Kosthold'))}</h2>
      <section class="card par-food">
        <div class="par-fh">${v.food.goal ? `<div class="bf-sc">${ring(pct, pct >= 40 ? 'ok' : 'low')}<b>${pct}<small>%</small></b></div>` : ''}
          <div style="flex:1;min-width:0"><span class="pill lv-${ft[1]}">${esc(tr(ft[0]))}</span>
            ${v.food.goal ? `<p class="small" style="margin:8px 0 0">${esc(tr('I dag'))}: ${v.food.today} ${esc(tr('av'))} ${v.food.goal} kcal${v.food.avgPct != null ? ` · ${esc(tr('snitt siste uke'))} ${v.food.avgPct} %` : ''}</p>` : ''}</div></div>
        ${v.food.advice.map((t) => `<p class="par-tip"><span class="par-dot lv-na"></span><span>${esc(tr(t))}</span></p>`).join('')}
        ${v.food.low40 ? '' : remindBtn('block ghost')}</section>
      <p class="muted small" style="margin-top:14px">${esc(tr('Du ser ikke notater, vekt, syklus, meldinger eller hva som er spist. Dette er veiledning, ikke en diagnose. Er dere bekymret, snakk med helsesykepleier eller lege.'))}</p>`;
  };
