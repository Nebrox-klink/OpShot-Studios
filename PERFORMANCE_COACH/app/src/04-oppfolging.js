  // ---------- Trener: Oppfølging og utøverprofil ----------
  // Oversikten sorterer etter hvem som trenger treneren nå. Et trykk åpner profilen: dagsform forklart i klartekst,
  // dagens innsjekk, 14 dager med dagsform og belastning, plan, økter, skader, mål og ukeoppfølging.
  // Alt kan kommenteres rett inn i chatten.
  let coachAthlete = null;
  const STATUS = {
    rød: ['Trenger hvile eller en lett dag', 'Dagsformen er lav eller smerten høy. Bytt ut harde økter i dag.'],
    gul: ['Følg med og juster ved behov', 'Noen signaler er svakere enn vanlig. Hold planen, men vær klar til å dempe.'],
    grønn: ['Klar for planlagt trening', 'Dagsformen er god og belastningen er under kontroll.'],
    ukjent: ['Ikke sjekket inn i dag', 'Uten dagens innsjekk vet du ikke hvordan utøveren har det.'],
  };
  const acwrText = (r) => (r == null ? 'For lite data ennå (trenger noen uker med økter)'
    : r < 0.8 ? 'Lavere enn vanlig: rom for mer' : r <= 1.3 ? 'Innenfor trygg sone (0,8–1,3)'
    : r <= 1.5 ? 'Litt høyt: følg med' : 'Høyt: økt skaderisiko, vurder å trappe ned');
  const readyWord = (v) => (v == null ? '–' : v >= 75 ? 'God' : v >= 60 ? 'Ok' : v >= 40 ? 'Redusert' : 'Lav');
  const relDay = (d) => (!d ? 'aldri' : d === today() ? 'i dag' : d === PC.addDays(today(), -1) ? 'i går' : `${PC.daysBetween(d, today())} dager siden`);
  const traffOf = (s) => (!s || s.empty ? 'ukjent' : s.lastCheckin !== today() ? 'ukjent' : s.traffic || 'ukjent');

  function miniSpark(trend) {
    const pts = (trend || []).map((x, i) => [i, x.readiness]).filter((x) => x[1] != null);
    if (pts.length < 2) return '';
    const w = 64, h = 22;
    const d = pts.map(([i, v], k) => `${k ? 'L' : 'M'}${((i / 13) * w).toFixed(1)},${(h - 2 - (v / 100) * (h - 4)).toFixed(1)}`).join('');
    return `<svg class="mspark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}"/></svg>`;
  }

  // Formen til utøveren for treneren: fem streker, et ord og retningen siden i går, i stedet for et tall.
  function athForm(s, t) {
    const v = s.readiness == null || t === 'ukjent' ? null : s.readiness;
    const z = zoneOf(v);
    const tr0 = (s.trend || []).map((x) => x.readiness).filter((x) => x != null);
    const prev = tr0.length > 1 ? tr0[tr0.length - 2] : null;
    const d = v != null && prev != null ? v - prev : null;
    const dir = d == null ? '' : d >= 5 ? `<em class="up" title="Bedre enn i går">↑</em>` : d <= -5 ? `<em class="down" title="Dårligere enn i går">↓</em>` : `<em class="flat" title="Som i går">→</em>`;
    return `<span class="ath-form${v == null ? ' none' : ''} z-${z ? z.k : 'na'}">${formBars(v)}
      <span class="af-w">${v == null ? 'Ukjent' : esc(z.label)}${dir}</span>
      <small>${v == null ? 'ingen innsjekk' : esc({ lav: 'lett dag', littlav: 'rolig dag', god: 'vanlig trening', vgod: 'hard trening', topp: 'kan gi maks' }[z.k])}</small></span>`;
  }
  function athleteCard(f) {
    const s = f.summary || {};
    const th = Chat.byPerson(f.athleteId);
    const unread = th && th.unread ? `<span class="cr-badge">${th.unread > 9 ? '9+' : th.unread}</span>` : '';
    if (f.locked) {
      return `<button class="card tap ath" data-go="mer" data-sub="pro"><span class="avatar">${esc(initialsOf(s.name))}</span>
        <span class="ath-main"><b>${esc(s.name)}</b><span class="ath-status muted">Låst: krever Trener</span></span><span class="chev">›</span></button>`;
    }
    const t = traffOf(s);
    const meta = s.empty ? ['Har ikke synket data ennå']
      : [`Innsjekk ${relDay(s.lastCheckin)}`, `${s.weekSessions ?? 0} ${(s.weekSessions ?? 0) === 1 ? 'økt' : 'økter'} siste 7 d`].concat(s.activeInjuries && s.activeInjuries.length ? [`${glyph('alert', 'inl')} ${s.activeInjuries.map((i) => i.area).join(', ')}`] : []);
    return `<button class="card tap ath" data-action="athlete-open" data-id="${esc(f.athleteId)}">
      <span class="avatar t-${esc(t)}">${esc(initialsOf(s.name))}</span>
      <span class="ath-main"><span class="ath-top"><b>${esc(s.name)}</b>${unread}</span>
        <span class="ath-status s-${esc(t)}">${esc(STATUS[t][0])}</span>
        <span class="ath-meta">${meta.map(esc).join(' · ')}</span></span>
      ${athForm(s, t)}</button>`;
  }

  function viewFolgerHjem() {
    if (sub) return SUB[sub] ? SUB[sub]() : (sub = null, viewFolgerHjem());
    if (Chat.threads == null) Chat.loadThreads().then(() => { if (tab === 'hjem' && !sub) render(); });
    const head = `<div class="screen-head"><div><div class="greet">${isMod() ? 'Moderator' : me.coaching ? 'Trener' : 'Trener'}</div><h1>Oppfølging</h1></div>
      <div class="head-right"><button class="iconbtn" data-action="refresh-follow" aria-label="Oppdater">↻</button>${isFollower() ? addAthBtn() : ''}${Notif.bell()}</div></div>`;
    const addCard = `<section class="card add-ath"><h3>Legg til utøver</h3>
        <p class="muted small">Utøveren lager en kode under <b>Oppfølging → Trener og tilgang</b> og godkjenner deg etterpå.</p>
        <form data-form="accept-code" novalidate class="row" style="gap:8px;margin-top:8px">
          <input type="text" name="code" autocapitalize="characters" placeholder="Kode, f.eks. 1A2B3C4D" maxlength="8" required style="flex:1">
          <button class="btn" type="submit">Legg til</button></form></section>`;
    const upsell = isCoach() && !me.coaching && !isMod()
      ? `<button class="card tap upsell" data-go="mer" data-sub="pro"><b>Start personlig oppfølging</b><span class="muted small">Trener (${esc(CFG.plans.coaching.price)}): følg så mange utøvere du vil, chat 1:1, lag ukeplaner og se dagsformen deres. Utøverne får Utøver inkludert.</span></button>` : '';
    if (followed == null) return `${head}<p class="muted">Laster…</p>`;
    if (!followed.length) {
      return `${head}${upsell}
        <div class="empty-hero"><span class="eh-ic" aria-hidden="true">${glyph('adduser')}</span><b>Ingen utøvere ennå</b>
          <ol class="steps-list"><li>Be utøveren åpne <b>Oppfølging → Trener og tilgang</b> og lage en kode.</li><li>Skriv inn koden under.</li><li>Når utøveren godkjenner, ser du dagsform, innsjekk og plan, og dere kan chatte.</li></ol></div>
        ${addCard}
        <p class="muted small" style="text-align:center"><button class="back small" data-sub="folgere">Forespørsler og tilgang ›</button></p>`;
    }
    const groups = { need: [], todo: [], ready: [], locked: [] };
    for (const f of sortTeam(followed)) {
      const t = traffOf(f.summary);
      if (f.locked) groups.locked.push(f);
      else if (t === 'rød' || t === 'gul') groups.need.push(f);
      else if (t === 'ukjent') groups.todo.push(f);
      else groups.ready.push(f);
    }
    const unread = Chat.unread();
    const sec = (title, list, cls) => (list.length ? `<h2 class="grp ${cls || ''}">${esc(title)} <span class="muted">${list.length}</span></h2>${list.map(athleteCard).join('')}` : '');
    return `${head}${upsell}
      <div class="team-sum">
        <div><b>${followed.filter((f) => !f.locked).length}</b><span>utøvere</span></div>
        <div class="${groups.need.length ? 'warn' : ''}"><b>${groups.need.length}</b><span>trenger deg</span></div>
        <div><b>${groups.todo.length}</b><span>uten innsjekk</span></div>
        <button type="button" data-action="chat-list" class="${unread ? 'warn' : ''}"><b>${unread}</b><span>uleste</span></button>
      </div>
      ${coachShortcutsHtml()}
      ${coachTodoHtml()}
      ${sec('Trenger deg nå', groups.need, 'need')}
      ${sec('Ikke sjekket inn i dag', groups.todo)}
      ${sec('Klar for trening', groups.ready, 'ready')}
      ${sec('Låst', groups.locked)}
      ${addCard}
      <p class="muted small" style="text-align:center"><button class="back small" data-sub="folgere">Forespørsler og tilgang ›</button></p>`;
  }

  // 14 dager: søyler for belastning, linje for dagsform (0–100).
  function trendChart(trend) {
    if (!trend || !trend.length) return '';
    const W = 320, H = 120, P = 18, bw = (W - 2 * P) / trend.length;
    const maxLoad = Math.max(1, ...trend.map((x) => x.load));
    const bars = trend.map((x, i) => {
      const h = (x.load / maxLoad) * (H - 2 * P);
      return x.load ? `<rect x="${(P + i * bw + bw * 0.18).toFixed(1)}" y="${(H - P - h).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${h.toFixed(1)}" rx="2.5" class="tl-bar"/>` : '';
    }).join('');
    const pts = trend.map((x, i) => [P + i * bw + bw / 2, x.readiness]).filter((p) => p[1] != null);
    const y = (v) => H - P - (v / 100) * (H - 2 * P);
    const line = pts.length > 1 ? `<path class="tl-line" d="${pts.map(([px, v], k) => `${k ? 'L' : 'M'}${px.toFixed(1)},${y(v).toFixed(1)}`).join('')}"/>` : '';
    const dots = pts.map(([px, v]) => `<circle class="tl-dot" cx="${px.toFixed(1)}" cy="${y(v).toFixed(1)}" r="3"/>`).join('');
    const lbl = (i) => `<text x="${(P + i * bw + bw / 2).toFixed(1)}" y="${H - 3}" text-anchor="middle" class="tl-x">${esc(shortDate(trend[i].date))}</text>`;
    return `<svg class="tl" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dagsform og belastning siste 14 dager">
      <line x1="${P}" x2="${W - P}" y1="${y(60)}" y2="${y(60)}" class="tl-ref"/>
      ${bars}${line}${dots}${lbl(0)}${lbl(6)}${lbl(13)}</svg>
      <div class="tl-leg"><span><i class="lg-line"></i>Dagsform</span><span><i class="lg-bar"></i>Belastning</span><span><i class="lg-ref"></i>60 = ok</span></div>`;
  }

  function viewAthlete() {
    const f = (followed || []).find((x) => x.athleteId === coachAthlete);
    if (!f) { sub = null; return viewFolgerHjem(); }
    const s = f.summary || {};
    const t = traffOf(s);
    const th = Chat.byPerson(f.athleteId);
    const id = esc(f.athleteId);
    const head = `<div class="screen-head"><button class="back" data-sub="">‹ Oppfølging</button></div>
      <div class="ath-head"><span class="avatar lg t-${esc(t)}">${esc(initialsOf(s.name))}</span>
        <div style="flex:1;min-width:0"><h1 style="margin:0">${esc(s.name)}</h1><div class="muted small">Sist innsjekk ${esc(relDay(s.lastCheckin))}</div></div></div>
      <div class="hh-caps ath-caps">
        ${capHtml(`data-action="chat-athlete" data-id="${id}"`, 'Melding', 'chat', th && th.unread ? (th.unread === 1 ? 'Ny melding' : 'Nye meldinger') : 'Skriv', 'Chat', th && th.unread ? 'has' : '', th && th.unread ? (th.unread > 9 ? '9+' : th.unread) : '')}
        ${capHtml(`data-action="coach-do" data-id="${id}" data-kind="plan"`, 'Plan', 'calendar', 'Ukeplan', 'Endre')}
        ${capHtml(`data-action="coach-assess" data-id="${id}" data-kind="uke"`, 'Vurder', 'week', 'Vurdering', s.due && (s.due.coachWeek || s.due.coachMonth) ? 'Venter' : 'Uke og mnd', s.due && (s.due.coachWeek || s.due.coachMonth) ? 'has' : '')}
        ${capHtml(`data-action="coach-adjust-menu" data-id="${id}"`, 'Juster', 'target', 'Juster', 'Mat og last')}</div>
      ${s.empty ? '' : `<div class="seg ath-tabs" role="tablist">${[['oversikt', 'Oversikt'], ['kropp', 'Kropp'], ['kost', 'Kosthold'], ['trening', 'Trening'], ['vurdering', 'Vurdering']].map(([k, l]) => `<button type="button" role="tab" aria-pressed="${athTab === k}" data-action="ath-tab" data-id="${k}">${l}</button>`).join('')}</div>`}`;
    if (s.empty) return `${head}<div class="empty">${esc(s.name)} har ikke synket data ennå. Data vises når utøveren har Utøver (eller får det gjennom deg) og har sjekket inn eller logget en økt.</div>`;
    const ref = (kind, label) => `data-action="chat-ref" data-id="${id}" data-kind="${esc(kind)}" data-label="${esc(label)}"`;
    const c = s.checkin && s.checkin.date === s.lastCheckin ? s.checkin : null;
    const v0 = t === 'ukjent' ? null : s.readiness;
    const status = `<section class="fh hh ath-hh">${hhFormHtml(v0, t === 'ukjent' ? 'ukjent' : s.traffic, t === 'ukjent' ? STATUS.ukjent[1] : STATUS[t][0], '', '', 'div')}
        ${t === 'ukjent' ? `<button class="btn block ghost" data-action="chat-remind" data-id="${id}">Minn om innsjekken</button>`
          : s.recs && s.recs.length ? `<p class="small asc-rec">${glyph('bulb', 'inl')} ${esc(s.recs[0])}</p>` : ''}</section>`;
    const ci = c ? `<h2>Innsjekk ${esc(relDay(c.date))}</h2>
        <section class="card">${checkinGrid(c)}
          ${c.note ? `<div class="ci-quote"><span>«${esc(c.note)}»</span><button class="linkbtn" ${ref('checkin', `Innsjekk ${shortDate(c.date)}: «${c.note.slice(0, 80)}»`)}>Svar</button></div>`
            : `<button class="linkbtn" ${ref('checkin', `Innsjekk ${shortDate(c.date)}`)}>Kommenter innsjekken</button>`}
          ${s.vitals && (s.vitals.hrv != null || s.vitals.restingHr != null) ? `<div style="margin-top:10px">${healthStatsHtml(s.vitals)}</div>` : ''}</section>` : '';
    const stats = `<h2>Belastning</h2>
      <section class="card">
        <div class="kv"><span>Dagsform</span><b>${s.readiness == null ? '–' : `${s.readiness}/100 · ${readyWord(s.readiness)}`}</b></div>
        <div class="kv"><span>Belastningsforhold</span><b>${fmt(s.acwr, 2)}</b></div>
        <p class="muted small kv-note">${esc(acwrText(s.acwr))}</p>
        <div class="kv"><span>Belastning siste 7 dager</span><b>${fmt(s.weekLoad, 0)}</b></div>
        <div class="kv"><span>Økter siste 7 dager</span><b>${s.weekSessions ?? 0}</b></div>
        <h4 class="sec" style="margin-top:14px">Siste 14 dager</h4>
        ${trendChart(s.trend)}</section>`;
    const pl = s.plan;
    const plan = pl ? `<h2>Ukeplan</h2><section class="card">
        ${pl.total ? `<div class="row"><b>${pl.done}/${pl.total} gjort</b><span class="muted small">uke ${isoWeek(pl.from)}</span></div>
          <div class="pbar" style="margin:8px 0 10px"><i style="width:${Math.round((pl.done / pl.total) * 100)}%"></i></div>
          ${pl.next.length ? `<div class="list">${pl.next.map((x) => `<div class="item"><div>${kindIcon(x.kind, '', x)}</div><div style="flex:1;min-width:0"><div class="t">${esc(x.title)}</div><div class="s">${esc(shortDate(x.date))}${x.time ? ' · ' + esc(x.time) : ''}</div></div></div>`).join('')}</div>` : '<p class="muted small">Alt i uken er gjort.</p>'}`
          : '<p class="muted small" style="margin-top:0">Ingenting planlagt denne uken.</p>'}
        <button class="btn block ghost" style="margin-top:10px" data-action="plan-athlete" data-id="${id}">${pl.total ? 'Åpne ukeplanen' : 'Lag ukeplan'}</button></section>` : '';
    const sess = `<h2>Siste økter</h2>${s.recentSessions && s.recentSessions.length ? `<div class="list">${s.recentSessions.map((x) => {
        const label = `${SESSION_TYPES[x.type] || x.type} · ${shortDate(x.date)} · ${x.minutes} min · RPE ${x.rpe}`;
        return `<div class="item"><div style="flex:1;min-width:0"><div class="t">${esc(SESSION_TYPES[x.type] || x.type)}</div>
          <div class="s">${esc(shortDate(x.date))} · ${esc(x.minutes)} min · RPE ${esc(x.rpe)}${x.hrAvg ? ` · ${glyph('heart', 'inl hr')} ${esc(x.hrAvg)}` : ''}</div></div>
          <button class="btn small ghost" ${ref('session', label)}>Kommenter</button></div>`;
      }).join('')}</div>` : '<p class="muted">Ingen økter registrert.</p>'}`;
    const inj = s.activeInjuries && s.activeInjuries.length ? `<h2>Skader</h2><div class="list">${s.activeInjuries.map((i) => `<div class="item"><div style="flex:1"><div class="t">${esc(i.area)}</div><div class="s">${esc(i.status)} · smerte ${esc(i.severity)}/10</div></div>
        <button class="btn small ghost" ${ref('injury', `Skade: ${i.area}`)}>Spør</button></div>`).join('')}</div>` : '';
    const goals = s.goals && s.goals.length ? `<h2>Mål</h2><div class="list">${s.goals.map((g) => `<div class="item"><div class="t">${glyph('target', 'inl')} ${esc(g)}</div></div>`).join('')}</div>` : '';
    const r = s.review;
    const RL = { progresjon: 'Progresjon', soevn: 'Søvn', helse: 'Helse', motivasjon: 'Motivasjon' };
    const review = r ? `<h2>Ukeoppfølging</h2><section class="card">
        <div class="muted small">Uke ${isoWeek(r.weekStart)}</div>
        ${Object.keys(r.ratings || {}).length ? `<div class="chips" style="margin:8px 0">${Object.entries(r.ratings).filter(([, v]) => v != null && v !== '').map(([k, v]) => `<span class="pill">${esc(RL[k] || k)} ${esc(v)}/10</span>`).join('')}</div>` : ''}
        ${(r.tags || []).length ? `<div class="uk-chips uk-done">${r.tags.filter((k) => WEEK_TAG_TXT[k]).map((k) => `<span class="uk-chip${WEEK_TAG_TXT[k][1] ? ' neg' : ''}"><span>${esc(tr(WEEK_TAG_TXT[k][0]))}</span></span>`).join('')}</div>` : ''}
        ${r.highlights ? `<p class="small"><b>Høydepunkter:</b> ${esc(r.highlights)}</p>` : ''}
        ${r.problems ? `<p class="small"><b>Utfordringer:</b> ${esc(r.problems)}</p>` : ''}
        ${r.nextFocus ? `<p class="small"><b>Fokus neste uke:</b> ${esc(r.nextFocus)}</p>` : ''}
        <button class="btn block ghost" ${ref('review', `Ukeoppfølging uke ${isoWeek(r.weekStart)}`)}>Gi tilbakemelding på uken</button></section>` : '';
    const recs = s.recs && s.recs.length > 1 ? `<h2>Råd fra modellen</h2><ul class="tips">${s.recs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const st = s.settings || {};
    const loadLim = loadLimitParts(st.load);
    const loadCard = `<section class="card coachset"><button class="cs-row tap" data-action="coach-adjust" data-id="${id}" data-kind="load"><span><small>Belastningsgrense</small><b>${esc(loadLim.join(' · ') || 'Ingen grense satt')}</b>${st.load && st.load.note ? `<em>${esc(st.load.note)}</em>` : ''}</span><span class="chev">›</span></button></section>`;
    const cin = st.checkins || {};
    const due = s.due || {};
    const mine = (s.assessments || []);
    const vurd = `<section class="card coachset">
        <button class="cs-row tap" data-action="coach-adjust" data-id="${id}" data-kind="checkins"><span><small>Faste vurderinger</small><b>${esc([cin.weekly && 'Ukentlig', cin.monthly && 'månedlig'].filter(Boolean).join(' og ') || 'Av: trykk for å slå på')}</b></span><span class="chev">›</span></button></section>
      <div class="ins-acts" style="margin:4px 0 14px">
        <button class="btn" data-action="coach-assess" data-id="${id}" data-kind="uke">${due.coachWeek ? '● ' : ''}Ny ukevurdering</button>
        <button class="btn ghost" data-action="coach-assess" data-id="${id}" data-kind="mnd">${due.coachMonth ? '● ' : ''}Ny månedsvurdering</button></div>
      ${review || `<h2>Ukeoppfølging</h2><p class="muted small">${cin.weekly ? 'Utøveren blir bedt om ukeoppfølging fra fredag.' : 'Utøveren har ikke levert ukeoppfølging. Slå på ukentlig vurdering, så blir utøveren bedt om det.'}</p>`}
      <h2>Dine vurderinger</h2>${mine.length ? mine.map((a) => assessmentHtml(a, a.by === me.id, f.athleteId)).join('') : '<p class="muted small">Ingen vurderinger ennå.</p>'}`;
    const body = athTab === 'kropp' ? coachBodyHtml(f)
      : athTab === 'kost' ? `<h2>Kosthold siste 7 dager</h2>${nutritionCardHtml(s, id)}`
      : athTab === 'trening' ? `${stats}${loadCard}${plan}${sess}${inj}`
      : athTab === 'vurdering' ? `${vurd}${coachProfileHtml(s, ref)}`
      : `${status}${bodyTeaserHtml(f)}${insightsHtml(s, id)}${ci}${settingsSummaryHtml(s, id)}${coachCycleHtml(s)}${inj}${goals}${recs}`;
    return `${head}${body}
      <p class="muted small" style="margin-top:16px">Private notater på økter deles ikke med trenere. Syklus vises bare når utøveren har valgt å dele den.</p>`;
  }

  // ---------- Trener: Kropp ----------
  // 3D-figuren til utøveren, og hva som henger etter mot det idretten og målet krever.
  const CoachBody = { data: {}, loading: {},
    get(id) {
      const d = this.data[id];
      if ((!d || Date.now() - d.at > 120e3) && !this.loading[id]) {
        this.loading[id] = api('GET', `/api/athletes/${id}/body`).then((r) => { this.data[id] = { at: Date.now(), body: r.body }; })
          .catch(() => { this.data[id] = { at: Date.now(), body: { empty: true, error: true } }; })
          .finally(() => { delete this.loading[id]; if (tab === 'hjem' && sub === 'utover') render(); });
      }
      return d ? d.body : null;
    },
  };
  const LVL_TXT = { ikke: 'Ikke trent siste 4 uker', lite: 'Lite trent', litt: 'Litt for lite' };
  function bodyTeaserHtml(f) {
    const b = CoachBody.get(f.athleteId);
    if (!b || b.empty || !b.balance) return '';
    const bl = b.balance;
    const n = bl.items.length + bl.pairs.length;
    const top = bl.items.slice(0, 2).map((x) => tr(x.name)).join(', ');
    return `<button type="button" class="card tap body-teaser" data-action="ath-tab" data-id="kropp">
      <span class="bt-ic">${glyph('strength')}</span>
      <span class="bt-tx"><b>${esc(tr('Kropp og balanse'))}</b><small>${esc(!bl.enough ? tr('For lite logget trening ennå') : n ? `${tr('Bør få mer fokus')}: ${top}` : tr('Godt dekket for idretten og målet'))}</small></span>
      ${bl.enough && bl.score != null ? `<span class="bt-sc ${bl.score >= 75 ? 'ok' : bl.score >= 50 ? 'mid' : 'low'}">${bl.score} %</span>` : ''}<span class="chev">›</span></button>`;
  }
  function coachBodyHtml(f) {
    const id = esc(f.athleteId);
    const b = CoachBody.get(f.athleteId);
    if (!b) return `<p class="muted">${esc(tr('Henter kroppsdata…'))}</p>`;
    if (b.empty) return `<div class="empty">${esc(tr(b.error ? 'Klarte ikke å hente kroppsdata akkurat nå.' : 'Utøveren har ikke logget trening ennå.'))}</div>`;
    const bl = b.balance, rp = b.rp;
    Anat.inj = b.injuries || []; Anat.sexFor = b.sex || ''; Anat.data = rp;
    if (Anat.sel && !AN_UNITS[Anat.sel]) Anat.sel = null;
    const first = String(f.summary.name || '').split(' ')[0];
    const goalTxt = bl.goal ? ` ${tr('og målet')}` : '';
    const lvOn = Object.fromEntries(Object.entries(rp.lv).filter(([k, v]) => v != null && v > 0 && k !== 'hjerne'));
    const mark = Object.fromEntries((b.injuries || []).filter((i) => i.k).map((i) => [i.k, 1]));
    const sc = bl.score;
    const ref = (label) => `data-action="chat-ref" data-id="${id}" data-kind="kropp" data-label="${esc(label)}"`;
    const item = (x) => `<div class="bf-i${x.w === 3 ? ' hi' : ''}">
        <button type="button" class="bf-h" ${bfUnit(x.k) ? `data-action="an-pick" data-an-g="${esc(bfUnit(x.k))}"` : ''}><span class="bf-dot" style="background:${orangeMix(x.lv)}"></span>
          <span class="bf-t"><b>${esc(tr(x.name))}</b><small>${esc(tr(LVL_TXT[x.level]))} · ${esc(tr(x.w === 3 ? 'avgjørende' : x.w === 2 ? 'viktig' : 'nyttig'))}${x.from === 'goal' || x.from === 'kart' ? '' : ` ${esc(tr('i'))} ${esc(tr(bl.sport.label || ''))}`}${x.kartText ? ` · ${esc(tr('Kartlegging'))}: ${esc(tr(x.kartText).toLowerCase())}` : ''}</small></span>
          <span class="bf-bar"><i style="width:${Math.max(4, Math.round(x.lv / x.need * 100))}%"></i></span></button>
        <p class="bf-why">${esc(tr(x.why))}</p>
        ${x.inj ? `<p class="bf-inj">${glyph('alert', 'inl')} ${esc(tr(x.kart === 'skade' ? 'Tidligere skade. Styrk området jevnlig så den ikke kommer tilbake.' : 'Skadet område. Bygg opp forsiktig, i samråd med behandler.'))}</p>` : ''}
        <p class="bf-tip">${glyph('target', 'inl')} <span>${esc(tr(x.tip))}</span></p>
        <div class="bf-acts"><button type="button" class="btn small ghost" data-action="coach-body-focus" data-id="${id}" data-label="${esc(tr(x.name))}">${esc(tr('Sett som fokus'))}</button>
          <button type="button" class="btn small ghost" ${ref(`${tr('Mer fokus')}: ${tr(x.name)}. ${tr(x.tip)}`)}>${esc(tr('Send forslag'))}</button></div></div>`;
    return `<section class="card bf-head">
        <div class="bf-sc"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" class="bf-r0"/>
          <circle cx="32" cy="32" r="27" class="bf-r1 ${sc >= 75 ? 'ok' : sc >= 50 ? 'mid' : 'low'}" stroke-dasharray="${(2 * Math.PI * 27).toFixed(1)}" stroke-dashoffset="${(2 * Math.PI * 27 * (1 - (bl.enough ? sc : 0) / 100)).toFixed(1)}" transform="rotate(-90 32 32)"/></svg>
          <b>${bl.enough ? `${sc}<small>%</small>` : '–'}</b></div>
        <div><h3>${esc(tr('Kropp og balanse'))}</h3>
          <p class="muted small">${esc(bl.enough ? `${tr('Hvor godt treningen siste 4 uker dekker det')} ${tr(bl.sport.label || 'idretten')}${goalTxt} ${tr('krever')}.` : `${first} ${tr('har logget for lite trening til at vi kan si noe sikkert ennå.')}`)}</p></div></section>
      <div class="an3d">
        <div class="an-svg">${bodyFig({ sex: b.sex, view: figView, lv: lvOn, low: rp.low, mark })}
          <div class="bp-view"><button type="button" data-action="fig-view" data-id="front" aria-pressed="${figView === 'front'}">${esc(tr('Forfra'))}</button><button type="button" data-action="fig-view" data-id="back" aria-pressed="${figView === 'back'}">${esc(tr('Bakfra'))}</button></div></div>
        <div id="an-slot" class="an-slot"></div>
        <div id="an-bub" class="an-bub" role="status" hidden></div>
        <div class="an-ctl"><span class="an-rot-ic">${glyph('swap')}</span><input id="an-rot" type="range" min="-180" max="180" step="1" value="18" aria-label="${esc(tr('Roter figuren'))}"><button type="button" class="an-home" data-action="an-close">${esc(tr('Hele kroppen'))}</button></div>
        <p class="an-credit">${esc(tr('3D-modell'))}: <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 JP</a>. ${esc(tr('Endret av Tenata.'))}</p>
      </div>
      <div class="an-key"><span class="an-k-sc"><small>${esc(tr('Lite'))}</small><i></i><small>${esc(tr('Mye trent'))}</small></span><span class="an-k-f"><i></i>${esc(tr('Mer fokus'))}</span>${Object.keys(mark).length ? `<span class="an-k-i"><i></i>${esc(tr('Skade'))}</span>` : ''}</div>
      ${bl.enough && bl.items.length ? `<h2>${esc(tr('Bør få mer fokus'))} <span class="muted">${bl.items.length}</span></h2><section class="card bf-list">${bl.items.map(item).join('')}</section>` : ''}
      ${bl.pairs.length ? `<h2>${esc(tr('Ubalanse'))}</h2><section class="card bf-list">${bl.pairs.map((x) => `<div class="bf-i"><p class="bf-why" style="margin-top:0"><b>${esc(tr(PC.BODY_NAME[x.a]))} / ${esc(tr(PC.BODY_NAME[x.b]))}.</b> ${esc(tr(x.text))}</p>
        <p class="bf-tip">${glyph('target', 'inl')} <span>${esc(tr(x.tip))}</span></p></div>`).join('')}</section>` : ''}
      ${bl.enough && !bl.items.length && !bl.pairs.length ? `<p class="bf-ok">${glyph('ok', 'inl')} ${esc(tr('Treningen dekker det idretten og målet krever. Fortsett slik.'))}</p>` : ''}
      ${bl.strong.length ? `<h2>${esc(tr('Godt dekket'))}</h2><div class="chips bf-strong">${bl.strong.map((x) => `<button type="button" class="pill" ${bfUnit(x.k) ? `data-action="an-pick" data-an-g="${esc(bfUnit(x.k))}"` : ''}>${esc(tr(x.name))}</button>`).join('')}</div>` : ''}
      <p class="muted small" style="margin-top:14px">${esc(tr('Regnes ut fra øvelser, sett, innsats og kosthold siste 28 dager, mot det som er viktig i idretten og for målet. Private notater brukes ikke.'))}</p>`;
  }
  // Område i modellen → muskelgruppe i 3D-figuren.
  function bfUnit(k) { return Object.keys(AN_UNITS).find((g) => AN_UNITS[g].r.includes(k)) || ''; }

  async function openAthlete(id) {
    Chat.close(true);
    closeSheet();
    if (isMod() && !isFollower()) await switchModView('coach');
    if (followed == null) await loadFollowed();
    if (coachAthlete !== id) athTab = 'oversikt';
    tab = 'hjem'; sub = 'utover'; coachAthlete = id; AI.reset();
    render(); window.scrollTo(0, 0);
    // Hent ferskt sammendrag for akkurat denne utøveren.
    try {
      const r = await api('GET', `/api/athletes/${id}/summary`);
      const f = (followed || []).find((x) => x.athleteId === id);
      if (f) { f.summary = r.summary; if (tab === 'hjem' && sub === 'utover' && coachAthlete === id) render(); }
    } catch (e) { /* viser det vi har */ }
  }

  // Alle samtaler (coach): fra «uleste» på oversikten.
  function chatListSheet() {
    const list = Chat.threads || [];
    return list.length ? list.map((t) => Chat.rowHtml(t, '')).join('') : '<div class="empty">Ingen samtaler ennå.</div>';
  }

  const TRAFFIC_ORDER = { rød: 0, gul: 1, ukjent: 2, grønn: 3 };
  // Den som trenger oppfølging først, øverst: rød, gul, ingen data, grønn. Låste nederst.
  function sortTeam(list) {
    // S6: hvem trenger treneren nå (serverens attention), ellers trafikklyset.
    const rank = (f) => (f.locked ? 9 : !f.summary || f.summary.empty ? 5 : f.summary.attention ? f.summary.attention.level : TRAFFIC_ORDER[f.summary.traffic] ?? 2);
    return list.slice().sort((a, b) => rank(a) - rank(b) || String(a.summary && a.summary.name).localeCompare(String(b.summary && b.summary.name)));
  }

  function teamCounts() {
    if (!followed || followed.length < 2) return '';
    const c = { rød: 0, gul: 0, grønn: 0 };
    followed.forEach((f) => { const t = f.summary && !f.summary.empty && f.summary.traffic; if (t in c) c[t]++; });
    return `<div class="chips" style="margin-bottom:10px">
      <span class="badge rød">${c.rød} rød</span><span class="badge gul">${c.gul} gul</span><span class="badge grønn">${c.grønn} grønn</span></div>`;
  }

  // Innsjekk: ett spørsmål om gangen.
  function wizSteps() {
    const steps = [{ id: 'sleepHours', kind: 'hours', q: 'Hvor mange timer sov du?' }];
    for (const k of Object.keys(SCALES)) steps.push({ id: k, kind: 'scale', q: SCALES[k].q });
    for (const inj of state.injuries.filter((i) => i.status !== 'gjenopptatt')) {
      steps.push({ id: 'pain__' + inj.id, kind: 'pain', q: `Smerte i ${inj.area}?`, area: inj.area });
    }
    steps.push({ id: 'extras', kind: 'extras', q: 'Valgfritt' });
    return steps;
  }

  // Kort med nattens tall fra Apple Helse, eller tilbud om å koble til.
  function healthCard() {
    if (!Health.supported()) return '';
    if (!Health.enabled()) {
      return `<button class="card tap health-cta" data-go="mer" data-sub="helse">${HEART}
        <div><b>Koble til ${esc(Health.name())}</b><div class="muted small">Fyll ut søvn, HRV og hvilepuls automatisk${Health.ios() ? ' fra Apple Watch' : ''}.</div></div><span class="chev">›</span></button>`;
    }
    const d = Health.today();
    if (!d) return `<section class="card"><div class="hk-head">${HEART}<span>${esc(Health.name())}</span></div><p class="muted small">Henter…</p></section>`;
    return `<section class="card"><div class="hk-head">${HEART}<span>I natt · ${esc(Health.name())}</span></div>
      ${Health.hasVitals(d) ? healthStatsHtml(d) : `<p class="muted small">Ingen søvn- eller pulsdata for i natt. ${Health.ios() ? 'Sov med Apple Watch på, eller sjekk tilgangen under Mer → Apple Helse.' : 'Sjekk tilgangen under Mer → Health Connect.'}</p>`}
    </section>`;
  }

  function healthNote(fields) {
    const used = wiz && wiz.fromHealth ? fields.filter((f) => wiz.fromHealth.includes(f)) : [];
    return used.length ? `<p class="hk-note">${HEART}Fylt ut fra ${esc(Health.name())}. Juster om det ikke stemmer.</p>` : '';
  }

  // Dagens svar som små ruter, 1–5 der 5 er best (grønn), så man ser innsjekken uten å åpne den.
  function checkinGrid(c, editable) {
    const cells = [['sleepHours', 'Søvn'], ['sleepQuality', 'Søvnkvalitet'], ['fatigue', 'Overskudd'], ['soreness', 'Stølhet'], ['mood', 'Humør'], ['stress', 'Stress']]
      .filter(([k]) => Number(c[k]) > 0)
      .map(([k, l]) => {
        const v = Number(c[k]);
        const lvl = k === 'sleepHours' ? (v >= 7 ? 'ok' : v >= 6 ? 'mid' : 'low') : v >= 4 ? 'ok' : v >= 3 ? 'mid' : 'low';
        const inner = `<b>${k === 'sleepHours' ? fmt(v, 1) + ' ' + tr('t') : v + '/5'}</b><small>${esc(tr(l))}</small>`;
        return editable ? `<button type="button" class="ci-cell ci-${lvl}" data-action="wiz-edit" data-id="${k}" aria-label="${esc(tr('Endre'))} ${esc(tr(l))}">${inner}</button>`
          : `<div class="ci-cell ci-${lvl}">${inner}</div>`;
      });
    return cells.length ? `<div class="ci-grid">${cells.join('')}</div>` : '';
  }

  function viewInnsjekk() {
    if (sub) return SUB[sub] && (unlocked() || sub === 'folgere' || sub === 'kartlegging' || sub === 'sosial' || sub === 'ukestruktur' || sub === 'kalender') ? SUB[sub]() : viewFolg();
    if (wiz) return viewWizard();
    wiz = null;
    return viewFolg();
  }

  // Oppfølging (utøver): dagens innsjekk, samtalen med treneren og alt som følges over tid, samlet ett sted.
  function viewFolg() {
    const head = `<div class="screen-head"><div><div class="greet">${esc(new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }))}</div><h1>Oppfølging</h1></div>${Notif.bell()}</div>`;
    const row = (sb, ic, label, extra) => `<button class="setting frow" data-sub="${sb}"><span class="fic" aria-hidden="true">${ic}</span><span class="frl">${esc(label)}</span><span>${extra || '›'}</span></button>`;
    const pending = links ? links.asAthlete.filter((l) => l.status === 'pending').length : 0;
    const coachRow = row('folgere', glyph('users'), 'Trener og tilgang', pending ? `<span class="pill warn">${pending} venter</span>` : '›');
    if (!unlocked()) {
      return `${head}
        <button type="button" class="card tap lockhero" data-go="mer" data-sub="pro">
          <span class="lk">${LOCK}</span>
          <b>Dagsform og oppfølging er med i Utøver</b>
          <span class="muted small">Innsjekken lagres også på Gratis. Med Utøver blir svarene til dagsform, trafikklys, trender, mål, tester og AI-trener.</span>
          <span class="btn block" style="margin-top:12px">Se hva som er med ›</span>
        </button>
        ${state.checkins.some((c) => c.date === today()) ? `<div class="ok-note">${esc(tr('Innsjekken for i dag er lagret.'))}</div>`
          : `<button class="btn block" style="margin:2px 0 14px" data-action="wiz-start">${esc(tr('Gjør dagens innsjekk'))}</button>`}
        <section class="card" style="padding:6px 16px">${row('ukestruktur', glyph('week'), 'Ukestruktur')}</section>
        ${profileCardHtml()}
        <h2>Trener</h2>
        <section class="card" style="padding:6px 16px">${coachRow}</section>
        <p class="muted small">Følger en trener deg med Trener-abonnementet, får du Utøver inkludert.</p>
        ${socRowHtml(row)}`;
    }
    const done = state.checkins.find((c) => c.date === today());
    // Svarene fra i dag ligger sammenfoldet under widgetene, så de ikke tar hele skjermen.
    const checkin = done ? `<details class="card ci-det"><summary><span class="fic" aria-hidden="true">${glyph('note')}</span><span class="frl">${esc(tr('Dagens svar'))}</span><span class="muted small">${esc(tr('Vis og endre'))}</span><span class="chev">›</span></summary>
          ${checkinGrid(done, true)}
          ${done.note ? `<p class="small ci-note">«${esc(done.note)}»</p>` : ''}
          <button class="btn block ghost" data-action="wiz-start">Gå gjennom hele på nytt</button></details>` : '';
    return `${head}
      ${folgHeroHtml(done)}
      ${folgWaitHtml(done)}
      ${checkin}
      ${coachSetCardHtml()}
      ${folgTrackHtml()}
      ${folgDepthHtml()}
      ${patternsCardHtml()}
      ${healthCard()}
      ${profileCardHtml()}`;
  }

  // ---------- Oppfølging: illustrasjoner ----------
  // Små animerte scener for kortene. Tegnet med appens farger (var(--accent) og currentColor), uten emojier.
  function folgIll(k) {
    const A = 'var(--accent)';
    const S = {
      checkin: `<rect x="22" y="14" width="44" height="56" rx="8" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/><rect x="34" y="9" width="20" height="10" rx="4" fill="${A}"/>
        <path d="M31 34h22M31 44h16M31 54h19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".35"/>
        <circle class="il-pop" cx="66" cy="60" r="13" fill="${A}"/><path class="il-draw" d="m60 60 4.5 4.5 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      msg: `<path d="M14 22a10 10 0 0 1 10-10h30a10 10 0 0 1 10 10v16a10 10 0 0 1-10 10H32l-10 9v-9a10 10 0 0 1-8-10z" fill="var(--surface)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
        <circle class="il-dot" cx="29" cy="30" r="3.2" fill="currentColor"/><circle class="il-dot d2" cx="39" cy="30" r="3.2" fill="currentColor"/><circle class="il-dot d3" cx="49" cy="30" r="3.2" fill="currentColor"/>
        <path class="il-float" d="M44 52a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v8a8 8 0 0 1-6 7.7V74l-7-6H52a8 8 0 0 1-8-8z" fill="${A}"/>`,
      plan: `<rect x="12" y="16" width="62" height="54" rx="9" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/><path d="M12 31h62" stroke="currentColor" stroke-width="2.5"/>
        <path d="M27 10v12M59 10v12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        ${[0, 1, 2, 3].map((c) => [0, 1].map((r) => `<rect x="${20 + c * 13}" y="${38 + r * 13}" width="8" height="8" rx="2" fill="currentColor" opacity=".18"/>`).join('')).join('')}
        <rect class="il-pop" x="${20 + 2 * 13 - 2}" y="${38 + 13 - 2}" width="12" height="12" rx="3" fill="${A}"/>`,
      week: `<path d="M12 70h64" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".4"/>
        ${[22, 34, 28, 44, 38, 52].map((h, i) => `<rect class="il-bar" style="--i:${i}" x="${15 + i * 10}" y="${68 - h}" width="7" height="${h}" rx="3" fill="${i === 5 ? A : 'currentColor'}" opacity="${i === 5 ? 1 : 0.25}"/>`).join('')}`,
      friends: `<circle cx="32" cy="30" r="10" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/><path d="M14 66c0-11 8-18 18-18s18 7 18 18" fill="var(--surface)" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        <g class="il-float"><circle cx="58" cy="34" r="9" fill="${A}"/><path d="M42 68c0-10 7-16 16-16s16 6 16 16z" fill="${A}"/></g>`,
      coach: `<circle cx="34" cy="26" r="10" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/><path d="M16 68c0-12 8-20 18-20s18 8 18 20" fill="var(--surface)" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        <g class="il-float"><rect x="50" y="34" width="24" height="32" rx="5" fill="${A}"/><path d="M56 44h12M56 51h12M56 58h7" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`,
      goal: `<circle cx="42" cy="42" r="28" fill="var(--surface)" stroke="currentColor" stroke-width="2.5" opacity=".9"/><circle cx="42" cy="42" r="18" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".4"/>
        <circle class="il-pop" cx="42" cy="42" r="8" fill="${A}"/><path class="il-arrow" d="M76 8 47 37M76 8h-9M76 8v9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      session: `<path d="M20 42h46" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect class="il-lift" x="12" y="28" width="10" height="28" rx="3" fill="${A}"/><rect class="il-lift" x="64" y="28" width="10" height="28" rx="3" fill="${A}"/>
        <rect x="4" y="34" width="8" height="16" rx="3" fill="currentColor" opacity=".35"/><rect x="74" y="34" width="8" height="16" rx="3" fill="currentColor" opacity=".35"/>`,
      done: `<circle class="il-pop" cx="42" cy="42" r="26" fill="${A}" opacity=".14"/><circle cx="42" cy="42" r="18" fill="${A}"/><path class="il-draw" d="m33 42 6 6 12-13" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    };
    return `<svg class="fil" viewBox="0 0 86 80" aria-hidden="true">${S[k] || S.done}</svg>`;
  }
  // Det som venter på brukeren, i rekkefølge etter hvor viktig det er.
  function folgWaiting(done) {
    if (Chat.threads == null && token) Chat.loadThreads().then(() => { if (tab === 'innsjekk' && !sub) render(); });
    if (token && !Social.me && !Social.loadingMe) Social.loadMe().then(() => { if (tab === 'innsjekk' && !sub && Social.me) render(); });
    if (token && !isFollower()) Plan.ensure();
    const w = [];
    const coaches = (Chat.threads || []).filter((t) => t.role === 'coach');
    const unread = coaches.reduce((a, t) => a + t.unread, 0);
    if (unread) {
      const t0 = coaches.find((t) => t.unread);
      const last = t0.last && !t0.last.deleted ? t0.last.text : '';
      w.push({ k: 'msg', tag: 'Melding', t: `${unread} ${tr(unread === 1 ? 'ny melding' : 'nye meldinger')}`, s: last ? `${t0.person}: ${last}` : `${tr('Fra')} ${t0.person}`, btn: 'Les og svar',
        attr: coaches.filter((t) => t.unread).length > 1 ? 'data-open-sheet="chats"' : `data-action="chat-open" data-id="${esc(t0.linkId)}"` });
    }
    if (!done) w.push({ k: 'checkin', tag: 'Innsjekk', t: tr('Dagens innsjekk'), s: tr('Under ett minutt. Gir dagsformen din') + (Chat.hasCoach() ? tr(' og sendes til treneren.') : '.'), btn: 'Start', attr: 'data-action="wiz-start"' });
    const newPlan = Notif.items.filter((x) => !x.read && x.type === 'plan').length;
    if (newPlan) w.push({ k: 'plan', tag: 'Plan', t: tr('Ny plan fra treneren'), s: tr('Se hva som er lagt inn denne uka.'), btn: 'Se uka', attr: 'data-action="fw-plan"' });
    const due = coachSet && coachSet.due && coachSet.due.athleteReview;
    const dow = new Date().getDay();
    if (due) w.push({ k: 'week', tag: 'Frist', t: tr('Ukeoppfølging'), s: tr('Treneren venter på vurderingen din. Tar et par minutter.'), btn: 'Fyll ut', attr: 'data-sub="uke"' });
    else if (dow === 0 || dow === 1) w.push({ k: 'week', tag: 'Uka', t: tr('Oppsummer uka'), s: tr('Hvordan gikk uka? Det gjør neste uke bedre.'), btn: 'Start', attr: 'data-sub="uke"', soft: true });
    const pend = links ? links.asAthlete.filter((l) => l.status === 'pending').length : 0;
    if (pend) w.push({ k: 'coach', tag: 'Trener', t: `${pend} ${tr(pend === 1 ? 'trener venter' : 'trenere venter')}`, s: tr('Godkjenn eller avslå tilgang.'), btn: 'Svar', attr: 'data-sub="folgere"' });
    const nReq = Social.me ? Social.me.requests.length : 0;
    if (nReq) w.push({ k: 'friends', tag: 'Venner', t: `${nReq} ${tr(nReq === 1 ? 'venneforespørsel' : 'venneforespørsler')}`, s: tr('Godta eller avslå.'), btn: 'Se', attr: 'data-action="soc-open"' });
    const soon = state.goals.filter((g) => !g.done && g.due && g.due >= today() && g.due <= PC.addDays(today(), 7)).sort((a, b) => a.due.localeCompare(b.due))[0];
    if (soon) {
      const days = Math.round((new Date(soon.due) - new Date(today())) / 864e5);
      w.push({ k: 'goal', tag: 'Frist', t: days === 0 ? tr('Målet har frist i dag') : `${tr('Frist om')} ${days} ${tr(days === 1 ? 'dag' : 'dager')}`, s: soon.text || '', btn: 'Se målet', attr: 'data-sub="mal"', soft: true });
    }
    return w;
  }

  function folgWaitHtml(done) {
    const w = folgWaiting(done);
    const urgent = w.filter((x) => !x.soft).length;
    if (!w.length) return '';
    return `<div class="fq-h"><h2>${esc(tr('Venter på deg'))}</h2>${urgent ? `<span class="fq-n">${urgent}</span>` : ''}</div>
      <div class="fq${w.length === 1 ? ' one' : ''}">${w.map((x, i) => `<button type="button" class="fq-card k-${x.k}${x.soft ? ' soft' : ''}" ${x.attr} style="--i:${i}">
        <span class="fq-tx"><span class="fq-tag">${x.soft ? '' : '<i></i>'}${esc(tr(x.tag))}</span><b>${esc(x.t)}</b><small>${esc(x.s)}</small><span class="fq-btn">${esc(tr(x.btn))}</span></span>
        ${folgIll(x.k)}</button>`).join('')}</div>`;
  }

  // Toppen av Oppfølging: statuspiller, fire høye kapsler og ukeprogresjon.
  // Mørke, avrundede flater med glød og små bevegelser. Egne SVG-symboler, ingen emojier.
  function folgHeroHtml(done) {
    const t = today();
    const coaches = (Chat.threads || []).filter((x) => x.role === 'coach');
    const unread = coaches.reduce((a, x) => a + x.unread, 0);
    const c0 = coaches.find((x) => x.unread) || coaches[0];
    // Statuspiller: innsjekk og de siste sju dagene. Dagsform i dag vises på Hjem.
    const ckPill = done
      ? `<button type="button" class="fh-pill fh-ok" data-action="ci-open" aria-label="${esc(tr('Innsjekk gjort'))}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="fh-ok-c" cx="20" cy="20" r="15"/><path class="fh-ok-p" d="m13 20.5 5 5 9-10"/></svg></button>`
      : `<button type="button" class="fh-pill fh-todo" data-action="wiz-start" aria-label="${esc(tr('Gjør dagens innsjekk'))}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14"/><path d="M20 13v14M13 20h14"/></svg></button>`;
    const days = Array.from({ length: 7 }, (_, i) => PC.addDays(t, i - 6));
    const byDate = new Map(state.checkins.map((c) => [c.date, c]));
    const sc = days.map((d) => { const c = byDate.get(d); const r = c ? PC.readiness(c) : null; return r ? r.score : null; });
    const got = sc.filter((v) => v != null);
    const avg = got.length ? Math.round(got.reduce((a, b) => a + b, 0) / got.length) : null;
    const streak = streakDays();
    const bars = sc.map((v, i) => `<i class="${v == null ? 'off' : v >= 70 ? 'g' : v >= 50 ? 'm' : 'l'}" style="--h:${v == null ? 18 : Math.max(26, v)}%;--i:${i}"></i>`).join('');
    const wave = `<button type="button" class="fh-pill fh-wave" ${done ? 'data-action="ci-open"' : 'data-action="wiz-start"'}><span class="fh-bars" aria-hidden="true">${bars}</span>
      <span class="fh-wt"><b>${esc(tr('INNSJEKK'))}</b><span>${!done ? esc(tr('Ikke gjort i dag')) : avg != null ? `${esc(tr('Snitt'))} ${avg}` : esc(tr('Gjort i dag'))}</span></span>
      ${streak >= 2 ? `<span class="fh-gold">${streak} ${esc(tr('DAGER'))}</span>` : ''}</button>`;
    // Kapsler: det som bare følges opp her (coach, mål, tester, ukestruktur).
    const cap = (cls, attr, label, body, foot, badge) => `<button type="button" class="fh-cap ${cls}" ${attr}><span class="fh-chip">${esc(tr(label)).replace('Ukestruktur', 'Uke\u00adstruktur')}</span>${body}<span class="fh-foot">${foot}</span>${badge || ''}</button>`;
    const coachAttr = unread ? (coaches.filter((x) => x.unread).length > 1 ? 'data-open-sheet="chats"' : `data-action="chat-open" data-id="${esc(c0.linkId)}"`) : 'data-sub="folgere"';
    const coachCap = c0
      ? cap('c-coach', coachAttr, 'Din trener', `<span class="fh-ava"><span>${esc(initialsOf(c0.person))}</span><i class="${unread ? 'on' : ''}"></i></span>`,
        `<b>${esc(String(c0.person).split(/\s+/)[0])}</b><small>${esc(tr(unread ? (unread === 1 ? 'Ny melding' : 'Nye meldinger') : coaches.length > 1 ? `${coaches.length} trenere` : 'Tilkoblet'))}</small>`,
        unread ? `<b class="fh-badge">${unread > 9 ? '9+' : unread}</b>` : '')
      : cap('c-coach', 'data-sub="folgere"', 'Din trener', `<span class="fh-ava none">${glyph('adduser')}</span>`, `<b>${esc(tr('Ingen'))}</b><small>${esc(tr('Koble til treneren'))}</small>`);
    const goals = state.goals.filter((g) => !g.done);
    const allG = state.goals.length, doneG = allG - goals.length;
    const inj = state.injuries.filter((i) => i.status !== 'gjenopptatt');
    const gp = allG ? doneG / allG : 0;
    // Mål og progresjon: et bilde av 3D-figuren, med en tynn ring som viser hvor mange mål som er fullført.
    const goalCap = cap('c-goal', 'data-sub="mal"', 'Mål og skader',
      `<span class="fh-fig"><span class="fh-spin ${state.athlete.sex === 'kvinne' ? 'k' : 'm'}" aria-hidden="true"></span>${allG ? `<i class="fh-fig-p" style="--p:${Math.round(gp * 100)}%"></i>` : ''}</span>`,
      allG || inj.length ? `<b>${goals.length}</b><small>${esc(tr(goals.length === 1 ? 'aktivt mål' : 'aktive mål'))}</small>` : `<b>${esc(tr('Sett mål'))}</b><small>${esc(tr('Hva vil du nå?'))}</small>`,
      inj.length ? `<span class="fh-inj" title="${esc(tr('Skader'))}"><i></i>${inj.length}</span>` : '');
    const tests = (state.tests || []).filter((x) => PC.TESTS[x.test] && Number(x.value) > 0).sort((x, y) => x.date.localeCompare(y.date));
    const trs = [...new Set(tests.map((x) => x.test))].map(testTrend).filter((x) => x && x.d != null);
    const nUp = trs.filter((x) => x.good).length;
    const lt = tests[tests.length - 1];
    const tSeries = lt ? tests.filter((x) => x.test === lt.test).slice(-8).map((x) => Number(x.value)) : [];
    const testCap = cap('c-test', 'data-sub="progresjon"', 'Tester og fremgang',
      `<span class="fh-spark">${tSeries.length > 1 ? sparkline(tSeries) : glyph('trend')}</span>`,
      trs.length ? `<b>${nUp}/${trs.length}</b><small>${esc(tr('tester bedre'))}</small>` : lt ? `<b>${fmt(Number(lt.value), 2)}</b><small>${esc(PC.TESTS[lt.test].unit)}</small>` : `<b>${esc(tr('Ny'))}</b><small>${esc(tr('Ta første test'))}</small>`);
    // Ukestruktur: en liten ukestripe med dagens belastning. Vekt ligger som eget kort lenger ned.
    const wsc = wsCapHtml();
    const weekCap = cap('c-wk', 'data-sub="ukestruktur"', 'Ukestruktur', wsc.body, wsc.foot);
    // Samme kilde som Plan og Ukestruktur (G2): utøverens plan for denne uka.
    const wk = (WeekPlans.get(weekStartOf(t)) || []).filter((x) => x.kind !== 'notat');
    // Ukeprogresjon
    const wdone = wk.filter((x) => x.done && !x.missed);
    const wmin = wdone.reduce((a, x) => a + (Number(x.minutes) || 0), 0);
    const pct = wk.length ? Math.round((wdone.length / wk.length) * 100) : null;
    const nxt = wk.filter((x) => !x.done && x.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0];
    const weekCard = `<button type="button" class="fh-week" data-action="fw-plan">
      <span class="fh-wic" aria-hidden="true">${glyph('calendar')}</span>
      <span class="fh-wtx"><b>${esc(nxt ? nxt.title || tr((PLAN_KINDS[nxt.kind] || PLAN_KINDS.notat).label) : tr('Denne uka'))}</b>
        <small>${wk.length ? `${wdone.length} ${esc(tr('av'))} ${wk.length} ${esc(tr('økter fullført'))}${wmin ? ` · ${wmin} min` : ''}` : esc(tr('Ingen økter planlagt ennå'))}</small>
        ${wk.length ? `<span class="fh-prog"><i style="--p:${pct}%"></i></span>` : ''}</span>
      <span class="fh-pct${pct === 100 ? ' full' : ''}">${pct == null ? esc(tr('Planlegg')) : pct + '%'}</span></button>`;
    return `<section class="fh">
      <div class="fh-pills">${ckPill}${wave}</div>
      <div class="fh-caps named">${coachCap}${goalCap}${testCap}${weekCap}</div>
      ${weekCard}</section>`;
  }

  // Følg opp: færre og større kort. Mål og tester side om side, vekt bredt, syklus, og folk (venner og coach) samlet.
  function folgTrackHtml() {
    const card = (cls, attr, ic, label, body, add) => `<div class="fk ${cls}"><button type="button" class="fa-main" ${attr} aria-label="${esc(tr(label))}"></button>
        <span class="fk-h"><span class="fw-ic" aria-hidden="true">${glyph(ic)}</span><span>${esc(tr(label))}</span></span>${body}
        ${add ? `<button type="button" class="fa-add" ${add[0]} aria-label="${esc(tr(add[1]))}">+</button>` : ''}</div>`;
    const out = [];
    if (state.athlete.sex === 'kvinne') {
      const c = cycleNow();
      if (menoOn()) out.push(card('wide', 'data-sub="syklus"', 'moon', 'Overgangsalder', `<b class="fk-v"><small>${esc(tr((PC.MENO_STAGES[state.athlete.menoStage] || PC.MENO_STAGES.ukjent).label))}</small></b><span class="fk-s">${esc(tr('Logg hvordan du har det'))}</span>`));
      else if (c) {
        const len = Number(state.athlete.cycleLen) || 28;
        out.push(card('wide', 'data-sub="syklus"', 'moon', 'Syklus', `<div class="fk-wrow"><div><b class="fk-v">${esc(tr('Dag'))} ${c.day}</b><span class="fk-s">${esc(tr(c.label))}</span></div>
          <div class="fk-cyc" aria-hidden="true">${Array.from({ length: len }, (_, i) => `<i class="${i + 1 === c.day ? 'on' : i < 5 ? 'm' : ''}"></i>`).join('')}</div></div>`, [`data-open-sheet="cycle-day" data-id="${today()}"`, 'Logg i dag']));
      } else out.push(card('wide', 'data-open-sheet="cycle-setup"', 'moon', 'Syklus', `<b class="fk-v"><small>${esc(tr('Sett opp'))}</small></b><span class="fk-s">${esc(tr('Tilpass treningen til syklusen'))}</span>`));
    }
    // Vekt: siste veiing og kurven for de siste veiingene.
    const ws = allWeighIns().slice(-14).map((x) => x.kg);
    const kg = latestWeight();
    const diff = ws.length > 1 ? ws[ws.length - 1] - ws[0] : null;
    out.push(card('wide fk-weight', 'data-sub="vekt"', 'scale', 'Vekt', `<div class="fk-wrow"><div><b class="fk-v">${kg ? `${fmt(kg, 1)} <small>kg</small>` : '–'}</b>
      <span class="fk-s">${esc(diff != null && Math.abs(diff) >= 0.1 ? `${diff > 0 ? '+' : '−'}${fmt(Math.abs(diff), 1)} kg ${tr('siste veiinger')}` : kg ? tr('Siste veiing') : tr('Logg vekten'))}</span></div>
      ${ws.length > 1 ? `<span class="fk-spark">${sparkline(ws)}</span>` : ''}</div>`, ['data-sub="vekt"', 'Logg vekt']));
    // Venner. Trener, mål, tester og ukestruktur ligger i kapslene øverst.
    const nFr = Social.me && Array.isArray(Social.me.following) ? Social.me.following.length : 0;
    out.push(`<button type="button" class="fk wide fk-friends" data-action="soc-open"><span class="fk-h"><span class="fw-ic" aria-hidden="true">${glyph('users')}</span><span>${esc(tr('Venner'))}</span></span>
      <span class="fk-s">${esc(nFr ? `${nFr} ${tr('følger')}` : Social.on() ? tr('Se feeden') : tr('Følg økter og fremgang'))}</span><span class="chev" aria-hidden="true">›</span></button>`);
    return `<div class="fk-grid">${out.join('')}</div>`;
  }

  const fwTile = (o, i) => `<button type="button" class="fw${o.alert ? ' alert' : ''}${o.wide ? ' wide' : ''}${o.tone ? ' ' + o.tone : ''}" ${o.attr} style="--d:${i * 0.9}s">
      <span class="fw-h"><span class="fw-ic" aria-hidden="true">${glyph(o.ic)}</span><span class="fw-t">${esc(tr(o.t))}</span></span>${o.badge ? `<span class="fw-badge">${o.badge}</span>` : ''}
      <b class="fw-v">${o.v}</b>${o.s ? `<span class="fw-s">${esc(o.s)}</span>` : ''}</button>`;
  // Går ikke rutenettet opp, blir den siste ruten bred.
  const fwGrid = (list, cls) => {
    const small = list.filter((o) => !o.wide).length;
    if (small % 2 && list.length) list[list.length - 1].wide = list[list.length - 1].wide || 'end';
    return `<div class="fw-grid ${cls || ''}">${list.map((o, i) => o.area ? fwArea(o, i) : fwTile(o, i)).join('')}</div>`;
  };

  // En større rute for hvert område: status, en liten graf der det finnes tall, og + for å legge til rett herfra.
  const fwArea = (o, i) => `<div class="fw fa${o.alert ? ' alert' : ''}${o.wide ? ' wide' : ''}" style="--d:${i * 0.9}s">
      <button type="button" class="fa-main" ${o.attr} aria-label="${esc(tr(o.t))}"></button>
      <span class="fw-h"><span class="fw-ic" aria-hidden="true">${glyph(o.ic)}</span><span class="fw-t">${esc(tr(o.t))}</span></span>${o.badge ? `<span class="fw-badge">${o.badge}</span>` : ''}
      <b class="fw-v">${o.v}</b>${o.s ? `<span class="fw-s">${esc(o.s)}</span>` : ''}${o.spark || ''}
      ${o.add ? `<button type="button" class="fa-add" ${o.add} aria-label="${esc(tr(o.addLabel || 'Legg til'))}">+</button>` : ''}</div>`;

  // Smart minne: mønstre appen har funnet i dine egne data, og hva som gjelder for alle brukerne samlet.
  const Pop = { data: null, loading: false, at: 0 };
  const PAT_IC = { sovn: 'moon', hode: 'bulb', kropp: 'heart', plan: 'target' };
  function patternsCardHtml() {
    if (isFollower()) return '';
    if (!isTopp()) return proLock('Mønstre i dine data', 'Appen finner sammenhenger mellom søvn, form, kosthold og hvordan øktene kjennes.', 'topp');
    if (token && !Pop.loading && Date.now() - Pop.at > 3600e3) {
      Pop.loading = true;
      api('GET', '/api/insights/population').then((d) => { Pop.data = d; }).catch(() => {}).finally(() => { Pop.loading = false; Pop.at = Date.now(); if (tab === 'innsjekk' && !sub) render(); });
    }
    const list = PC.patterns(state, today()).slice(0, 4);
    const pop = PC.populationText(Pop.data);
    const n = (state.sessions || []).filter((s) => Number(s.feel) > 0).length + (state.checkins || []).length;
    const rows = list.map((x) => `<li class="pat-row${x.good ? '' : ' warn'}"><span class="pat-ic" aria-hidden="true">${glyph(PAT_IC[x.area] || 'pattern')}</span>
        <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    const empty = list.length ? '' : n >= 30 ? `<p class="small muted pat-empty">${esc(tr('Ingen tydelige mønstre ennå. Appen leter videre hver gang du logger, og sier fra når noe går igjen.'))}</p>`
      : `<p class="small muted pat-empty">${esc(tr('Appen lærer av svarene dine. Logg hvordan øktene kjentes og svar på innsjekken i noen uker, så dukker mønstrene opp her.'))}</p>
        <div class="pat-prog" aria-hidden="true"><i style="width:${Math.round(n / 30 * 100)}%"></i></div><p class="tiny muted">${n} ${esc(tr('av 30 svar'))}</p>`;
    return `<section class="card pat-card"><div class="pat-head"><span class="pat-logo" aria-hidden="true">${glyph('pattern')}</span><div><h3>${esc(tr('Mønstre appen har funnet'))}</h3><p class="tiny muted">${esc(tr('Lærer av dine egne data, siste 120 dager'))}</p></div></div>
      ${rows ? `<ul class="pat-list">${rows}</ul>` : ''}${empty}
      ${pop ? `<p class="pat-pop"><span aria-hidden="true">${glyph('users')}</span>${esc(tr(pop))}</p>` : ''}</section>`;
  }

  // Nervesystemet (CNS): tunge løft, sprint, hopp, harde intervaller og kamp. Fem streker som fylles, ingen tall å tolke.
  const CNS_LV = ['Lav', 'Lav', 'Middels', 'Høy', 'Svært høy'];
  function cnsCardHtml() {
    if (isFollower()) return '';
    if (!isPaid()) return '';
    const c = PC.cnsLoad(state, today());
    if (!c) return '';
    const since = c.sinceHard == null ? tr('Ingen siste 14 dager') : c.sinceHard === 0 ? tr('I dag') : c.sinceHard === 1 ? tr('I går') : `${c.sinceHard} ${tr('dager siden')}`;
    const tips = c.tips.slice(0, 4).map((x) => `<li class="pat-row${c.status === 'hoy' ? ' warn' : ''}"><span class="pat-ic" aria-hidden="true">${glyph(c.status === 'hoy' ? 'alert' : 'bulb')}</span>
      <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    return `<section class="card cns-card s-${c.status}"><div class="pat-head"><span class="pat-logo" aria-hidden="true">${glyph('nerve')}</span><div><h3>${esc(tr('Nervesystemet (CNS)'))}</h3>
      <p class="tiny muted">${esc(tr('Tunge løft, sprint, hopp, harde intervaller og kamp belaster nervesystemet. Det trenger rundt 48 timer før neste like tunge økt.'))}</p></div></div>
      <div class="cns-meter l${c.level}" role="img" aria-label="${esc(tr('CNS-belastning'))}: ${esc(tr(CNS_LV[c.level - 1]))}, ${c.level} ${esc(tr('av'))} 5">
        <span class="sp-lbar" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= c.level ? 'on' : ''}"></i>`).join('')}</span>
        <span class="sp-ltx"><b>${esc(tr('CNS-belastning'))}</b><small>${esc(tr(CNS_LV[c.level - 1]))}</small></span></div>
      <div class="adv-stats"><div class="adv-stat${c.hard7 > c.maxHard ? ' warn' : ''}"><b>${c.hard7} / ${c.maxHard}</b><span>${esc(tr('tunge økter, 7 dager'))}</span></div>
        <div class="adv-stat"><b>${esc(since)}</b><span>${esc(tr('siste tunge økt'))}</span></div></div>
      ${c.signs.length ? `<div class="cns-signs">${c.signs.map((x) => `<span class="pill">${esc(tr(x))}</span>`).join('')}</div>` : ''}
      ${tips ? `<ul class="pat-list">${tips}</ul>` : `<p class="small muted">${esc(tr('Nervesystemet ser ut til å henge med. Fortsett med høyst tre tunge økter i uka og 48 timer imellom.'))}</p>`}</section>`;
  }
  // Ukestruktur: hva de siste fire ukene viser, og en foreslått uke som kan legges rett inn i planen.
  const ADV_LBL = { hard: 'Hard', moderat: 'Moderat', lett: 'Rolig', hvile: 'Hvile' };
  const ADV_DAYS = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];
  function adviceCardHtml() {
    if (isFollower()) return '';
    if (!isPaid()) return proLock('Hva treningsloggen viser', 'Appen ser på treningen, energien og formen din og foreslår hvor mange harde og rolige dager du bør ha.', 'pro');
    const a = PC.trainingAdvice(state, today());
    if (!a) return `<section class="card adv-card"><div class="pat-head"><span class="pat-logo" aria-hidden="true">${glyph('target')}</span><div><h3>${esc(tr('Hva treningsloggen viser'))}</h3>
      <p class="tiny muted">${esc(tr('Logg minst fire økter, så foreslår appen hvordan uka di bør se ut.'))}</p></div></div></section>`;
    const c = a.cur;
    const stat = (v, l) => `<div class="adv-stat"><b>${fmt(v)}</b><span>${esc(tr(l))}</span></div>`;
    const days = a.week.map((d, i) => `<button type="button" class="adv-day i-${d.intensity}" data-adv-day="${i}" aria-pressed="${advDay === i}" style="--i:${i}">
      <span class="adv-dn">${esc(tr(ADV_DAYS[d.day]))}</span><span class="adv-bar" aria-hidden="true"></span><span class="adv-dt">${esc(tr(d.short))}</span></button>`).join('');
    const sel = advDay != null ? a.week[advDay] : null;
    const rows = a.items.map((x) => `<li class="pat-row${x.warn ? ' warn' : ''}"><span class="pat-ic" aria-hidden="true">${glyph(x.warn ? 'pain' : 'bulb')}</span>
      <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    return `<section class="card adv-card"><div class="pat-head"><span class="pat-logo" aria-hidden="true">${glyph('target')}</span><div><h3>${esc(tr('Hva treningsloggen viser'))}</h3>
      <p class="tiny muted">${esc(tr('Siste fire uker, snitt per uke'))}</p></div></div>
      <div class="adv-stats">${stat(c.sessions, 'økter')}${stat(c.hard, 'harde')}${stat(c.strength, 'styrke')}
        <div class="adv-stat${a.deficit ? ' warn' : ''}"><b>${esc(tr(a.deficit ? 'Under' : 'Balanse'))}</b><span>${esc(tr('energi'))}</span></div></div>
      ${rows ? `<ul class="pat-list">${rows}</ul>` : `<p class="small muted">${esc(tr('Treningsuka di ser balansert ut. Fortsett slik.'))}</p>`}
      <h4 class="adv-h">${esc(tr('Foreslått uke'))}<small>${esc(tr(a.split.name))} · ${a.hardMax} ${esc(tr('harde dager'))}</small></h4>
      <div class="adv-week" role="group" aria-label="${esc(tr('Foreslått uke'))}">${days}</div>
      ${sel ? `<div class="adv-sel"><b>${esc(tr(ADV_DAYS[sel.day]))}: ${esc(tr(sel.title))}</b>${sel.minutes ? ` <span class="muted">· ${sel.minutes} min · ${esc(intWord(sel.rpe))}</span>` : ''}<p>${esc(tr(sel.details))}</p></div>`
        : `<p class="tiny muted adv-tap">${esc(tr('Trykk på en dag for å se hva økta inneholder.'))}</p>`}
      <button type="button" class="btn block" data-action="adv-plan">${esc(tr('Legg inn neste uke i planen'))}</button>
      <details class="adv-ev"><summary>${esc(tr('Hva forskningen sier'))}</summary>
        <ul>${a.evidence.map((e) => `<li>${esc(tr(e.text))}<small>${esc(e.src)}</small></li>`).join('')}</ul></details></section>`;
  }
  let advDay = null;
  async function advToPlan() {
    const a = PC.trainingAdvice(state, today());
    if (!a) return;
    const mon = PC.addDays(weekStartOf(today()), 7);
    const items = a.week.filter((d) => d.kind === 'trening').map((d) => ({ date: PC.addDays(mon, d.day), kind: 'trening', title: tr(d.title), details: tr(d.details), minutes: d.minutes, rpe: d.rpe, sessionType: d.sessionType }));
    try {
      await Plan.add(items);
      Plan.week = mon; Plan.loadedKey = null;
      toast(tr('Uka er lagt inn i planen'));
      tab = 'plan'; sub = null; render(); window.scrollTo(0, 0);
    } catch (e) { toast(e.message || tr('Fikk ikke lagt inn uka')); }
  }

  function socRowHtml(row) {
    const n = Social.me ? Social.me.requests.length : 0;
    return `<h2>${esc(tr('Venner'))}</h2>
      <section class="card" style="padding:6px 16px"><button type="button" class="setting frow" data-action="soc-open"><span class="fic" aria-hidden="true">${glyph('users')}</span><span class="frl">${esc(tr('Venner og feed'))}</span><span>${n ? `<span class="pill warn">${n} ${esc(tr('venter'))}</span>` : Social.on() ? '›' : `<span class="pill">${esc(tr('Nytt'))}</span>`}</span></button></section>`;
  }

  function viewWizard() {
    const steps = wizSteps();
    const step = steps[wiz.step];
    const pct = Math.round((wiz.step / steps.length) * 100);
    let body = '';
    if (step.kind === 'hours') {
      const v = wiz.draft.sleepHours ?? 7;
      body = `<div class="stepper"><button type="button" data-wiz-step="sleepHours" data-d="-0.5" aria-label="Mindre">−</button>
        <output id="hours-out">${fmt(v)} t</output><button type="button" data-wiz-step="sleepHours" data-d="0.5" aria-label="Mer">+</button></div>
        ${healthNote(['sleepHours'])}
        <button class="btn block" data-wiz-next>Neste</button>`;
    } else if (step.kind === 'scale') {
      const labels = SCALES[step.id].labels;
      body = `<div class="choices">${labels.map((l, i) => `<button type="button" class="choice" data-wiz-set="${step.id}" data-v="${i + 1}" aria-pressed="${wiz.draft[step.id] === i + 1}"><b>${i + 1}</b><span>${esc(l)}</span></button>`).join('')}</div>`;
    } else if (step.kind === 'pain') {
      const v = wiz.draft[step.id] ?? 0;
      body = `<div class="stepper" style="flex-direction:column;gap:6px"><output id="pain-out">${v} / 10</output>
        <input type="range" min="0" max="10" step="1" value="${v}" data-wiz-range="${esc(step.id)}" aria-label="Smerte 0 til 10"></div>
        <button class="btn block" data-wiz-next>Neste</button>`;
    } else {
      body = `${healthNote(['hrv', 'restingHr', 'bodyMassKg'])}
        <div class="grid2" style="margin:0">
        <div class="field"><span>HRV (ms, valgfritt)</span><input type="text" inputmode="decimal" autocomplete="off" id="wiz-hrv" value="${esc(wiz.draft.hrv ?? '')}"></div>
        <div class="field"><span>Hvilepuls (valgfritt)</span><input type="number" inputmode="numeric" id="wiz-rhr" value="${esc(wiz.draft.restingHr ?? '')}"></div>
        </div>
        <div class="field"><span>Kroppsvekt i kg (valgfritt)</span><input type="text" inputmode="decimal" autocomplete="off" step="0.1" id="wiz-weight" value="${esc(wiz.draft.bodyMassKg ?? '')}"></div>
        <div class="field"><span>Notat til trener</span><textarea id="wiz-note">${esc(wiz.draft.note || '')}</textarea></div>
        <button class="btn block" data-action="wiz-save">Lagre innsjekk</button>`;
    }
    if (wiz.single) body = body.replace('data-wiz-next>Neste<', 'data-wiz-next>Lagre<');
    return `<div class="screen-head"><button class="back" data-action="wiz-cancel">Avbryt</button><span class="muted small">${wiz.single ? 'Endre svar' : `${wiz.step + 1} / ${steps.length}`}</span></div>
      ${wiz.single ? '' : `<div class="steps"><i style="width:${pct}%"></i></div>`}
      <div class="question">${esc(step.q)}</div>
      ${step.area ? `<p class="muted">${esc(step.area)}</p>` : ''}
      ${body}
      ${wiz.step > 0 && !wiz.single ? `<button class="back" style="margin-top:14px" data-wiz-back>‹ Tilbake</button>` : ''}`;
  }

  function workoutsCard() {
    const list = Health.pending().concat(Connect.pending()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    if (!list.length) return '';
    const when = (d) => (d === today() ? 'i dag' : d === PC.addDays(today(), -1) ? 'i går' : new Date(d + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'long' }));
    return `<h2 style="margin-top:4px">${Health.enabled() ? 'Fra ' + esc(Health.name()) + ' og apper' : 'Fra appene dine'}</h2>
      <div class="list" style="margin-bottom:18px">${list.map((w) => `<div class="item">
        <div style="flex:1;min-width:0"><div class="t">${esc(w.label)}</div>
          <div class="s">${esc(when(w.date))} · ${esc(w.minutes)} min${w.km ? ' · ' + fmt(w.km) + ' km' : ''}${w.source ? ' · ' + esc(w.source) : ''}</div></div>
        <button class="btn small ghost" data-action="health-skip" data-id="${esc(w.healthId)}">Skjul</button>
        <button class="btn small" data-action="health-use" data-id="${esc(w.healthId)}">Legg til</button></div>`).join('')}</div>`;
  }

  // S2 Logg fra plan: dagens planlagte økter øverst i Logg. Ett trykk registrerer økta som planlagt
  // og krysser av planpunktet; «Juster» åpner skjemaet med planens verdier. Se G3 i docs/DESIGN.md.
  function planLogHtml() {
    if (isFollower()) return '';
    const items = planTodayOrNull();
    if (!items) return '';
    const d = today();
    const sess = state.sessions.filter((x) => x.date === d && x.planId);
    const used = new Set(sess.map((x) => x.planId));
    const todo = items.filter((x) => x.kind === 'trening' && !x.done && !used.has(x.id));
    const logged = sess.filter((x) => items.some((p) => p.id === x.planId && p.kind === 'trening'));
    if (!todo.length && !logged.length) return '';
    const head = (x) => `<span class="pl-ic" aria-hidden="true">${glyph(TYPE_GLYPH[x.sessionType || x.type] || 'calendar')}</span>`;
    const rows = todo.map((x) => `<div class="pl-row">
        <div class="pl-top">${head(x)}<span class="pl-tx"><b>${esc(x.title || tr('Økt'))}</b><small>${esc(planMeta(x) || tr('Ikke gjennomført ennå'))}</small></span></div>
        <div class="pl-btns">${x.rpe != null
          ? `<button type="button" class="btn small" data-action="plan-quick" data-id="${esc(x.id)}">${glyph('ok', 'inl')}${esc(tr('Gjennomført som planlagt'))}</button>
             <button type="button" class="btn small ghost" data-action="plan-log" data-id="${esc(x.id)}">${esc(tr('Juster'))}</button>`
          : `<button type="button" class="btn small" data-action="plan-log" data-id="${esc(x.id)}">${esc(tr('Logg økta'))}</button>`}</div></div>`)
      .concat(logged.map((s) => `<button type="button" class="pl-row pl-done" data-open-sheet="sess-edit" data-id="${esc(s.id)}">
        <span class="pl-top">${head(s)}<span class="pl-tx"><b>${esc(s.title || tr(SESSION_TYPES[s.type] || s.type || 'Økt'))}</b><small>${esc(tr('Logget'))} · ${s.minutes} min${s.rpe != null ? ` · ${esc(intWord(s.rpe))}` : ''}</small></span><span class="te-tag">${esc(tr('Endre'))}</span></span></button>`));
    return `<section class="card pl-card"><div class="pl-h"><b>${esc(tr('Planlagt i dag'))}</b><small>${esc(tr(todo.length ? 'Trykk når økta er gjort' : 'Alt planlagt er logget'))}</small></div>${rows.join('')}</section>`;
  }

  function viewOkter() {
    if (logMode === 'mat') return viewMat();
    const s = sportOf();
    if (!sessDraft) { sessDraft = { type: 'styrke', minutes: 60, rpe: 5, sprints: 0, rounds: 0, note: '' }; sessFresh = true; }
    const sd = sessFresh && !sessDraft.planId && !sessDraft.healthId ? Drafts.get('session') : null;
    const load = Math.round(sessDraft.rpe * sessDraft.minutes);
    const fromPlan = sessDraft.planId ? `<p class="hk-note">${kindIcon('trening', 'sm')}Fra planen: ${esc(sessDraft.label || 'økt')}. Juster det som ble annerledes.</p>` : '';
    const fromHealth = sessDraft.healthId ? `<p class="hk-note">${HEART}${esc(sessDraft.label || 'Økt')} fra ${esc(/^(strava|whoop):/.test(sessDraft.healthId) ? sessDraft.source : Health.name())}. Velg hvor hard den føltes.</p>` : '';
    return `<div class="screen-head"><h1>Logg</h1></div>
      ${sessDraft.healthId || sessDraft.planId ? '' : logSeg()}
      ${sessDraft.healthId || sessDraft.planId ? '' : planLogHtml()}
      ${sessDraft.healthId || sessDraft.planId ? '' : workoutsCard()}
      ${sd ? Drafts.bar('session', sd) : ''}
      ${fromHealth}${fromPlan}
      ${sessDraft.healthId || sessDraft.hr ? '' : logStartHtml()}
      ${sessDraft.healthId ? '' : sessDraft.hr ? `<div class="card hr-card"><div class="row"><b><span style="color:var(--red)">${glyph('heart', 'inl')}</span> ${esc(tr('Live puls og soner'))}</b><button type="button" class="linkbtn" data-action="hrrec-drop">${esc(tr('Fjern'))}</button></div>
        <p class="muted small" style="margin:2px 0 6px">${fmtDur(sessDraft.hr.duration)} · ${esc(tr('snitt'))} ${sessDraft.hr.avg} · ${esc(tr('maks'))} ${sessDraft.hr.max} bpm</p>${hrGraph(sessDraft.hr.series, sessDraft.hr.maxHr, { id: 'draft', h: 120 })}</div>`
        : ''}
      ${sessDraft.step === 2 ? sessAskHtml(load) : sessBasicsHtml(s)}`;
  }

  // Loggskjemaet i to steg. Steg 1 er kompakt: type, tid og dato, resten bak «Flere detaljer».
  // Steg 2 kommer etterpå, som når du tar opp en økt: hvordan kroppen føltes og hvor tungt det var.
  function sessBasicsHtml(s) {
    const k = s.combat ? 'rounds' : 'sprints';
    const counter = ['kamp', 'lag', 'racket', 'utholdenhet'].includes(s.kind);
    const dt = sessDraft.date || today();
    const extra = (counter && sessDraft[k] > 0) || sessDraft.note;
    return `<form data-form="session" novalidate class="lg lg2">
        <section class="card lg-card">
          <div class="lg-lbl">${esc(tr('Hva trente du?'))}</div>
          <div class="lg-types lg-scroll">${Object.entries(SESSION_TYPES).map(([key, v]) => `<button type="button" class="lg-type" data-pick="type" data-value="${key}" aria-pressed="${!sessDraft.typeOwn && sessDraft.type === key}">${esc(tr(v))}</button>`).join('')}
            <button type="button" class="lg-type ghost" data-pick="type-own" aria-pressed="${!!sessDraft.typeOwn}">+ ${esc(tr('Annet'))}</button></div>
          ${sessDraft.typeOwn ? `<input class="lg-own" type="text" id="sess-type-own" maxlength="40" placeholder="${esc(tr('Hva slags økt? F.eks. yoga, padel'))}" aria-label="${esc(tr('Egen økttype'))}" value="${esc(SESSION_TYPES[sessDraft.type] ? '' : sessDraft.type || '')}">` : ''}
          <div class="lg-div"></div>
          <div class="lg-row lg-tight">
            <div class="lg-lbl">${esc(tr('Varighet'))}</div>
            <div class="lg-mini lg-dur"><button type="button" data-step="minutes" data-d="-5" aria-label="${esc(tr('Kortere'))}">−</button><output>${sessDraft.minutes}<small> min</small></output><button type="button" data-step="minutes" data-d="5" aria-label="${esc(tr('Lengre'))}">+</button></div></div>
          <div class="lg-quick">${[30, 45, 60, 75, 90, 120].map((m) => `<button type="button" data-qmin="${m}" aria-pressed="${sessDraft.minutes === m}">${m}</button>`).join('')}</div>
          <div class="lg-div"></div>
          <label class="lg-row lg-tight"><span class="lg-lbl">${esc(tr('Dato'))}</span><input class="lg-date" type="date" name="date" value="${esc(dt)}"></label>
          <details class="lg-more"${extra ? ' open' : ''}><summary><span>${esc(tr('Flere detaljer'))}</span><small>${esc(tr(counter ? (s.combat ? 'Runder og notat' : 'Sprinter og notat') : 'Notat'))}</small><i aria-hidden="true"></i></summary>
            ${counter ? `<div class="lg-li"><span>${esc(tr(s.combat ? 'Runder' : 'Sprinter'))}</span>
              <div class="lg-mini"><button type="button" data-step="${k}" data-d="-1" aria-label="${esc(tr('Færre'))}">−</button><output>${sessDraft[k]}</output><button type="button" data-step="${k}" data-d="1" aria-label="${esc(tr('Flere'))}">+</button></div></div>` : ''}
            <textarea name="note" rows="2" placeholder="${esc(tr('Notat: øvelser eller hvordan det gikk. F.eks. knebøy, benk'))}">${esc(sessDraft.note || '')}</textarea>
          </details>
        </section>
        <button type="button" class="btn block lg-save" data-action="sess-next">${esc(tr('Neste'))}<small>${esc(tr('Hvordan gikk økta?'))}</small></button>
      </form>`;
  }
  // Del i feeden: velg hvordan økta vises for vennene dine, eller legg til et bilde.
  const COVER_OPT = [['', 'Auto'], ['kropp', 'Kropp'], ['intensitet', 'Intensitet'], ['tall', 'Tall']];
  function sessShareHtml() {
    if (!Social.on()) return '';
    const c = sessDraft.cover || '';
    return `<section class="card lg-share">
      <div class="lg-row lg-tight"><span class="lg-lbl">${esc(tr('Vises i feeden'))}</span><small class="muted">${esc(tr('Bare vennene du har godtatt'))}</small></div>
      ${sessDraft.photo ? `<div class="lg-photo"><img src="${sessDraft.photo}" alt="${esc(tr('Bilde fra økta'))}"><button type="button" class="linkbtn" data-action="sess-photo-del">${esc(tr('Fjern bildet'))}</button></div>`
        : `<div class="lg-covers" role="radiogroup" aria-label="${esc(tr('Visualisering'))}">${COVER_OPT.map(([k, l]) => `<button type="button" role="radio" data-action="sess-cover" data-id="${k}" aria-checked="${c === k}">${coverIcon(k || 'auto')}<span>${esc(tr(l))}</span></button>`).join('')}</div>
      <label class="btn block ghost lg-addphoto">${glyph('image')}<span>${esc(tr('Legg til bilde'))}</span><input type="file" accept="image/*" data-change="sess-photo" hidden></label>`}
    </section>`;
  }
  // Små egne symboler for visualiseringene.
  const coverIcon = (k) => `<svg viewBox="0 0 24 24" class="cov-ic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${{
    auto: '<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>',
    kropp: '<circle cx="12" cy="4.5" r="2"/><path d="M8 8.5h8l-1 6h-6zM10 14.5l-.6 6M14 14.5l.6 6M8 8.5l-2.5 5M16 8.5l2.5 5"/>',
    intensitet: '<path d="M4 17a8 8 0 0 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/>',
    tall: '<path d="M5 19V11M10 19V5M15 19v-6M20 19V8"/>',
  }[k]}</svg>`;
  // Bilde fra fil → nedskalert JPEG som data-URL (sikkerhetsreglene, CSP, tillater ikke blob:-bilder).
  async function imgToData(file, maxSide, maxLen) {
    const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement('canvas');
    cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    let q = 0.8, data = cv.toDataURL('image/jpeg', q);
    while (data.length > maxLen && q > 0.35) { q -= 0.1; data = cv.toDataURL('image/jpeg', q); }
    return data;
  }
  async function sessPhoto(file) {
    if (!file || !sessDraft) return;
    try {
      const data = await imgToData(file, 640, 200000);
      if (data.length > 235000) { toast(tr('Bildet er for stort'), true); return; }
      sessDraft.photo = data;
      const y = window.scrollY; render(); window.scrollTo(0, y);
    } catch (e) { toast(tr('Klarte ikke å lese bildet'), true); }
  }

  // G4: belastningen for økta målt mot en vanlig økt for brukeren (snitt siste 28 dager), ikke som tallet RPE × min.
  function sessLoadWord(load) {
    if (!load) return tr('Velg hvor tungt det var');
    const from = PC.addDays(today(), -28);
    const ls = (state.sessions || []).filter((s) => s.date >= from && s.minutes && s.rpe).map((s) => PC.sessionLoad(s));
    if (ls.length < 3) return tr('Teller med i belastningen din');
    const r = load / (ls.reduce((a, b) => a + b, 0) / ls.length);
    return tr(r < 0.7 ? 'Lettere enn en vanlig økt for deg' : r <= 1.3 ? 'Som en vanlig økt for deg' : 'Tyngre enn en vanlig økt for deg');
  }
  function sessAskHtml(load) {
    const name = SESSION_TYPES[sessDraft.type] ? tr(SESSION_TYPES[sessDraft.type]) : sessDraft.type;
    const dt = sessDraft.date || today();
    return `<form data-form="session" novalidate class="lg lg2">
        <input type="hidden" name="date" value="${esc(dt)}"><input type="hidden" name="note" value="${esc(sessDraft.note || '')}">
        <button type="button" class="lg-sum" data-action="sess-back"><span class="lg-sum-t"><b>${esc(name)}</b><small>${sessDraft.minutes} min · ${esc(dt === today() ? tr('i dag') : shortDate(dt))}</small></span><span class="lg-sum-e">${esc(tr('Endre'))}</span></button>
        <section class="rec-ask lg-ask">
          <h3>${esc(tr('Hvordan føltes kroppen?'))}</h3>
          <div class="feel5">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-pick="feel" data-value="${n}" aria-pressed="${sessDraft.feel === n}"><span>${FEEL_FACE[n]}</span><b>${n}</b><small>${esc(tr(FEEL_TEXT[n]))}</small></button>`).join('')}</div>
          <h3>${esc(tr('Hvor tungt var det?'))} ${sessDraft.rpe ? `<span class="muted" id="rpe-txt">${sessDraft.rpe} · ${esc(tr(RPE_TEXT[sessDraft.rpe]))}</span>` : ''}</h3>
          <div class="rpe10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button type="button" data-action="sess-rpe" data-id="${n}" aria-pressed="${sessDraft.rpe === n}" style="--h:${120 - n * 12}">${n}</button>`).join('')}</div>
          <div class="rpe-ends"><span>${esc(tr('Veldig lett'))}</span><span>${esc(tr('Maks'))}</span></div>
          <div class="lg-load"><span>${esc(tr('Belastning'))}</span><b id="load-prev">${esc(sessLoadWord(load))}</b></div>
        </section>
        ${sessShareHtml()}
        <button class="btn block lg-save" type="submit">${esc(tr('Lagre økt'))}</button>
      </form>`;
  }

  // Fysikk og form: figuren farges etter hvor mye hver muskelgruppe er trent siste 28 dager.
  // Lys turkis = litt, neonblå = mye. Gult stiplet = forsømt i forhold til målet. Rødt = skade.
  const trendIc = (d) => d > 0 ? '<svg class="pf-tr up" viewBox="0 0 12 12" aria-label="Opp"><path d="M6 2.5 10 7H2z" fill="currentColor"/></svg>'
    : d < 0 ? '<svg class="pf-tr down" viewBox="0 0 12 12" aria-label="Ned"><path d="M6 9.5 2 5h8z" fill="currentColor"/></svg>' : '';
  const LOW_WHY = {
    hjerne: 'Søvn og stress trekker ned. Hvile gjør at kroppen faktisk blir sterkere.',
    hjerte: 'Lite kondisjon siste uker. Legg inn 2 rolige turer i uka.', mage: 'Lite magetrening. 10 minutter core etter to økter i uka holder.',
    core: 'Lite coretrening. Planke og sidehev etter økta holder.', legger: 'Leggene blir sjelden trent. Tåhev etter løping eller styrke.',
  };
  const FIG_KEYS_UI = ['nakke', 'skuldre', 'bryst', 'armer', 'underarmer', 'mage', 'core', 'rygg', 'korsrygg', 'sete', 'lar', 'baklar', 'legger', 'hjerte'];
  // 3D-anatomi: muskelgruppene i 3D-modellen og hvilke områder i appen de svarer til.
  const AN_UNITS = {
    shoulders: { r: ['skuldre', 'nakke'], n: 'Skuldre og nakke' }, chest: { r: ['bryst'], n: 'Bryst' }, arms: { r: ['armer'], n: 'Armer' },
    fore: { r: ['underarmer'], n: 'Underarmer og grep' }, core: { r: ['mage', 'core'], n: 'Mage og core' }, back: { r: ['rygg', 'korsrygg'], n: 'Rygg og korsrygg' },
    glutes: { r: ['sete'], n: 'Sete' }, quads: { r: ['lar'], n: 'Forside lår' }, adductors: { r: ['lar'], n: 'Innside lår' },
    hams: { r: ['baklar'], n: 'Bakside lår' }, calves: { r: ['legger'], n: 'Legger' },
  };
  // Kort og enkelt: hva området gjør for deg.
  const AN_INFO = {
    shoulders: 'Løfter og fører armene. Viktig for kast, press over hodet og en stabil skulder.',
    chest: 'Skyver armene fram. Brukes i armhevinger, benkpress og når du dytter fra deg.',
    arms: 'Biceps bøyer albuen, triceps strekker den. Hjelper i alle trekk og press.',
    fore: 'Styrer håndleddet og grepet. Sterkt grep gjør markløft, heng og bæring lettere.',
    core: 'Holder overkroppen stødig. Overfører kraft mellom bein og armer og beskytter ryggen.',
    back: 'Trekker armene bakover og holder ryggen rett. Gir god holdning og sterke løft.',
    glutes: 'Strekker hoften. Den største motoren i sprint, hopp, knebøy og markløft.',
    quads: 'Strekker kneet. Viktig for knebøy, hopp, løp i bakker og når du går i trapper.',
    adductors: 'Fører beinet inn mot midten. Gir stabile knær og hjelper i retningsendringer.',
    hams: 'Bøyer kneet og strekker hoften. Avgjørende for sprint og beskytter mot strekk.',
    calves: 'Strekker ankelen. Gir fraspark i løp og hopp og demper hvert steg.',
  };
  // Hva som gir mer trening på hvert område, når det bør få mer fokus.
  const FOCUS_TIP = {
    skuldre: 'Legg inn skulderpress eller sidehev 2 ganger i uka.', nakke: 'Shrugs og ansiktstrekk et par ganger i uka.',
    bryst: 'Benkpress eller armhevinger 2 ganger i uka.', armer: 'Curl og triceps etter overkroppsøkta.', underarmer: 'Markløft, bondegange eller heng i stanga.',
    mage: '10 minutter mage etter to økter i uka holder.', core: 'Planke og sideplanke etter økta.', rygg: 'Roing og nedtrekk 2 ganger i uka.',
    korsrygg: 'Rygghev og markløft med lett vekt.', sete: 'Hoftehev og utfall 2 ganger i uka.', lar: 'Knebøy eller utfall 2 ganger i uka.',
    baklar: 'Rumensk markløft eller nordic curls.', legger: 'Tåhev etter løping eller styrke.', hjerte: 'Legg inn 2 rolige turer i uka.',
    hjerne: 'Søvn og ro gjør at kroppen faktisk blir sterkere.',
  };
  // Oransje skala: lys fersken = lite trent, dyp oransje = mye trent.
  const orangeMix = (t) => {
    const a = [255, 214, 176], b = [226, 84, 10];
    const c = a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
    return `rgb(${c.join(',')})`;
  };
  const orangeHex = (t) => '#' + orangeMix(t).slice(4, -1).split(',').map((x) => Number(x).toString(16).padStart(2, '0')).join('');
  const AN_FOCUS = '#3d8bfd', AN_INJ = '#e5323b';
  const lvWord = (v) => v == null || v <= 0 ? 'Ikke trent siste 4 uker' : v < 0.25 ? 'Lite trent' : v < 0.5 ? 'Noe trent' : v < 0.8 ? 'Godt trent' : 'Mest trent';
  function injOfRegion(regs) {
    if (Anat.inj) return Anat.inj.filter((i) => i.k && regs.includes(i.k));
    return (state.injuries || []).filter((i) => i.status !== 'gjenopptatt').filter((i) => { const hit = INJ_REGION.find(([re]) => re.test(i.area || '')); return hit && regs.includes(hit[1]); });
  }
  function anatUnit(g) {
    const u = AN_UNITS[g]; const d = Anat.data; if (!u || !d) return null;
    const lvs = u.r.map((k) => d.lv[k]).filter((v) => v != null);
    const lv = lvs.length ? Math.max(...lvs) : null;
    const low = u.r.filter((k) => d.low[k]);
    const trend = u.r.map((k) => d.trend[k] || 0).find((x) => x) || 0;
    return { g, n: u.n, r: u.r, lv, low, trend, inj: injOfRegion(u.r) };
  }
  function anatSpec() {
    const spec = {};
    for (const g of Object.keys(AN_UNITS)) {
      const u = anatUnit(g); if (!u) continue;
      if (u.inj.length) spec[g] = { c: AN_INJ, s: 1, pulse: 1 };
      else if (u.low.length) spec[g] = { c: AN_FOCUS, s: 0.42, pulse: 0.35 };
      else if (u.lv > 0) spec[g] = { c: orangeHex(u.lv), s: 0.5 + 0.5 * u.lv };
    }
    return spec;
  }
  // Hva som har lyst opp området: effektive sett siste 28 dager og de siste øktene som bidro, med kostholdet samme dag.
  function anatWhyHtml(u) {
    const d = Anat.data; if (!d || !d.sets) return '';
    const total = Math.max(...u.r.map((k) => d.sets[k] || 0));
    if (!(total > 0)) return '';
    const k = u.r.reduce((a, b) => ((d.sets[b] || 0) > (d.sets[a] || 0) ? b : a));
    const list = ((d.contrib || {})[k] || []).slice(0, 3);
    const nf = (v) => String(v).replace('.', ',');
    return `<div class="anb-why"><p class="anb-wt"><b>${nf(Math.round(total * 10) / 10)}</b> ${esc(tr('effektive sett siste 4 uker'))} <span>${esc(tr('mål 40'))}</span></p>
      ${list.map((c) => `<div class="anb-wr"><span><b>${esc(c.ex.length ? c.ex.join(', ') : tr(SESSION_TYPES[c.title] || c.title))}</b><small>${esc(shortDate(c.date))}${c.fuel ? ` · ${esc(tr('kosthold'))} ${c.fuel > 0 ? '+' : ''}${c.fuel} %` : ''}</small></span><i>+${nf(c.pts)}</i></div>`).join('')}</div>`;
  }
  function anatBubbleHtml(g) {
    const u = anatUnit(g); if (!u) return '';
    const pct = u.lv == null ? 0 : Math.round(u.lv * 100);
    const tr3 = u.trend > 0 ? 'Mer enn de 4 ukene før' : u.trend < 0 ? 'Mindre enn de 4 ukene før' : '';
    const tips = (u.low.length ? u.low : u.lv != null && u.lv < 0.35 ? u.r : []).map((k) => FOCUS_TIP[k]).filter(Boolean);
    const inj = u.inj.map((i) => `<div class="anb-inj">${glyph('alert', 'inl')}<div><b>${esc(i.area)}</b><span>${esc(tr((INJ_STATUS.find(([v]) => v === i.status) || [0, i.status])[1]))}${i.severity ? ` · ${esc(tr('smerte'))} ${i.severity}/10` : ''}${i.startDate ? ` · ${esc(tr('siden'))} ${esc(shortDate(i.startDate))}` : ''}</span>${i.note ? `<em>${esc(i.note)}</em>` : ''}</div></div>`).join('');
    return `<button type="button" class="anb-x" data-action="an-close" aria-label="${esc(tr('Lukk'))}">${glyph('close')}</button>
      <b class="anb-t">${esc(tr(u.n))}</b>
      ${AN_INFO[g] ? `<p class="anb-d">${esc(tr(AN_INFO[g]))}</p>` : ''}
      <div class="anb-lv"><span class="anb-bar"><i style="width:${Math.max(3, pct)}%;background:${orangeMix(u.lv || 0)}"></i></span><small>${esc(tr(lvWord(u.lv)))}${trendIc(u.trend)}</small></div>
      ${anatWhyHtml(u)}
      ${tr3 ? `<p class="anb-s">${esc(tr(tr3))}</p>` : ''}
      ${inj}
      ${tips.length ? `<p class="anb-tip">${glyph('target', 'inl')} <span><b>${esc(tr(u.low.length ? 'Bør få mer fokus' : 'Tips'))}:</b> ${esc(tr(tips[0]))}</span></p>` : ''}`;
  }
  // Holder på 3D-visningen mellom hver tegning av skjermen: lerretet flyttes inn i den nye plassen i stedet for å lages på nytt.
  // inj og sexFor settes når treneren ser en utøver; ellers brukes egne data.
  const Anat = { v: null, cv: null, loading: false, failed: false, sel: null, data: null, raf: 0, key: '', inj: null, sexFor: null,
    mount() {
      const slot = $('#an-slot');
      if (!slot) { this.stop(); return; }
      if (this.failed) return;
      const sex = this.sexFor != null ? this.sexFor : state.athlete.sex === 'kvinne' ? 'kvinne' : '';
      if (this.v && this.sex !== sex) { this.stop(); this.v.dispose(); this.v = null; if (this.cv) this.cv.remove(); this.cv = null; this.key = ''; }
      this.sex = sex;
      if (this.v) { slot.appendChild(this.cv); this.ready(slot); return; }
      if (this.loading) return;
      this.loading = true;
      const cv = document.createElement('canvas'); cv.className = 'an-cv'; cv.setAttribute('aria-label', tr('3D-figur. Bruk glidebryteren for å rotere, trykk på en muskel for detaljer.'));
      Ex.load3d().then(() => window.PCEx3D.create(cv, { anat: true, lockView: true, sex, bg: getComputedStyle(cv).getPropertyValue('--surface-2').trim(), onTap: (g, x, y) => this.tap(g, x, y), onRotate: (az) => { const r = $('#an-rot'); if (r) r.value = String(Math.round(((az % 360) + 540) % 360 - 180)); } }))
        .then((v) => {
          this.loading = false;
          if (!v.body) { v.dispose(); this.failed = true; return; }
          this.v = v; this.cv = cv;
          const s2 = $('#an-slot'); if (!s2) { this.stop(); return; }
          s2.appendChild(cv); v.resize(); v.anatomy(); this.ready(s2);
        }).catch(() => { this.loading = false; this.failed = true; });
    },
    ready(slot) {
      const box = slot.closest('.an3d'); if (box) box.classList.add('on');
      const rr = $('#an-rot'); if (rr) rr.value = String(Math.round(((this.v.az % 360) + 540) % 360 - 180));
      this.v.resize();
      const k = JSON.stringify(anatSpec());
      if (k !== this.key) { this.key = k; this.v.body.paint(JSON.parse(k)); }
      if (this.sel) this.show(this.sel, null, null, true);
      if (!this.raf) {
        const loop = (now) => {
          if (!this.cv || !document.body.contains(this.cv)) { this.raf = 0; return; }
          if (this.cv.clientWidth && this.cv.width !== Math.round(this.cv.clientWidth * Math.min(2, devicePixelRatio || 1))) this.v.resize();
          this.v.tickAnat(now);
          this.raf = requestAnimationFrame(loop);
        };
        this.raf = requestAnimationFrame(loop);
      }
    },
    tap(g, x, y) {
      if (!g || !AN_UNITS[g]) { this.close(); return; }
      this.show(g, x, y);
    },
    show(g, x, y, keep) {
      this.sel = g;
      const b = $('#an-bub'); if (!b) return;
      b.innerHTML = anatBubbleHtml(g); b.hidden = false;
      b.classList.toggle('lo', y != null && y < (this.cv ? this.cv.clientHeight : 300) * 0.45);
      if (!keep && this.v) this.v.focus(g);
      $$('[data-an-g]').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.anG === g)));
    },
    close() {
      this.sel = null;
      const b = $('#an-bub'); if (b) { b.hidden = true; b.innerHTML = ''; }
      if (this.v) this.v.focus(null);
      $$('[data-an-g]').forEach((el) => el.setAttribute('aria-pressed', 'false'));
    },
    stop() {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    },
  };
  function progFigCard() {
    if (!isTopp()) return `<div style="margin-top:14px">${proLock('3D-anatomi', 'Se hvilke muskler du har trent, hva som henger etter og hvor skadene sitter, på en kropp du kan rotere.', 'topp')}</div>`;
    const bg = bodyGoalOf();
    const focus = bg ? BODY_GOALS[bg].focus : ['lar', 'sete', 'rygg', 'bryst', 'skuldre', 'core', 'hjerte'];
    // Øvelsene i hver økt (fra økta eller planpunktet den kom fra) og muskelgruppene fra øvelsesbanken.
    const L = Ex.lib();
    if (!L && !Anat.libTried) { Anat.libTried = true; Ex.load().then(render).catch(() => {}); }
    const pats = L ? new Set(L.patternList()) : null;
    const need = needFor();
    const rp = PC.regionProgress(state, today(), focus, {
      exercisesOf: (s) => s.exercises || ((s.planId && Plan.find(s.planId)) || {}).exercises,
      musclesOf: (e) => (pats && e.p && pats.has(e.p) ? L.anim(e.p).muscles : null),
      weightKg: latestWeight(), kcalNeed: need && need.kcal,
    });
    const weak = bodyWeak();
    if (weak.hjerne) rp.low.hjerne = 1;
    // Det idretten og målet krever, som treneren også ser.
    try { for (const it of PC.bodyBalance(rp, state.athlete.sport, state.athlete.goal, bodyGoalOf(), [], state.profile && state.profile.focus).items) rp.low[it.k] = 1; } catch (e) { /* bare kroppsmålet */ }
    if (Anat.inj) { Anat.inj = null; Anat.sel = null; }
    Anat.sexFor = null;
    Anat.data = rp;
    const lvOn = Object.fromEntries(Object.entries(rp.lv).filter(([k, v]) => v != null && v > 0 && !(k === 'hjerne' && rp.low.hjerne)));
    const mark = Object.fromEntries(Object.entries(weak).filter(([k]) => k !== '_sg' && k !== 'hjerne'));
    const name = (k) => esc(tr(FIG_REGIONS[k]));
    const units = Object.keys(AN_UNITS).filter((g) => g !== 'adductors').map(anatUnit);
    const focusU = units.filter((u) => u.low.length && !u.inj.length);
    const injU = units.filter((u) => u.inj.length);
    const topU = units.filter((u) => u.lv > 0 && !u.low.length && !u.inj.length).sort((a, b) => b.lv - a.lv).slice(0, 3);
    const extra = ['hjerte', 'hjerne'].filter((k) => rp.lv[k] != null);
    const chip = (u, cls) => `<button type="button" class="an-chip ${cls}" data-action="an-pick" data-an-g="${u.g}" aria-pressed="${Anat.sel === u.g}">
        <i style="${cls === 'top' ? `background:${orangeMix(u.lv)}` : ''}"></i><span><b>${esc(tr(u.n))}</b><small>${esc(cls === 'inj' ? u.inj.map((i) => i.area).join(', ') : cls === 'focus' ? tr(FOCUS_TIP[u.low[0]] || '') : tr(lvWord(u.lv)))}</small></span>${cls === 'top' ? trendIc(u.trend) : ''}</button>`;
    const unmapped = rp.sessions - rp.mapped;
    return `<section class="card pf pf3">
      <div class="pf-head"><div><h3>${esc(tr('Fysikk og form'))}</h3><p class="tiny muted">${esc(tr(rp.sessions ? 'Regnes ut fra øvelse, sett og reps, innsats og kostholdet samme dag, siste 28 dager. Trykk på en muskel for detaljer.' : 'Logg øktene dine, så fylles figuren med farge der du har trent.'))}</p></div></div>
      <div class="an3d">
        <div class="an-svg">${bodyFig({ sex: state.athlete.sex, view: figView, lv: lvOn, low: rp.low, mark })}
          <div class="bp-view"><button type="button" data-action="fig-view" data-id="front" aria-pressed="${figView === 'front'}">${esc(tr('Forfra'))}</button><button type="button" data-action="fig-view" data-id="back" aria-pressed="${figView === 'back'}">${esc(tr('Bakfra'))}</button></div></div>
        <div id="an-slot" class="an-slot"></div>
        <div id="an-bub" class="an-bub" role="status" hidden></div>
        <div class="an-ctl"><span class="an-rot-ic">${glyph('swap')}</span><input id="an-rot" type="range" min="-180" max="180" step="1" value="18" aria-label="${esc(tr('Roter figuren'))}"><button type="button" class="an-home" data-action="an-close">${esc(tr('Hele kroppen'))}</button></div>
        <p class="an-credit">${esc(tr('3D-modell'))}: <a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html" target="_blank" rel="noopener">BodyParts3D</a>, © The Database Center for Life Science, <a href="https://creativecommons.org/licenses/by-sa/2.1/jp/deed.en" target="_blank" rel="noopener">CC BY-SA 2.1 JP</a>. ${esc(tr('Endret av Tenata.'))}</p>
      </div>
      <div class="an-key"><span class="an-k-sc"><small>${esc(tr('Lite'))}</small><i></i><small>${esc(tr('Mye trent'))}</small></span><span class="an-k-f"><i></i>${esc(tr('Mer fokus'))}</span>${Object.keys(mark).length ? `<span class="an-k-i"><i></i>${esc(tr('Skade'))}</span>` : ''}</div>
      ${injU.length ? `<small class="pf-h inj">${esc(tr('Skade'))}</small><div class="an-chips">${injU.map((u) => chip(u, 'inj')).join('')}</div>` : ''}
      ${focusU.length ? `<small class="pf-h fo">${esc(tr('Bør få mer fokus'))}</small><div class="an-chips">${focusU.map((u) => chip(u, 'focus')).join('')}</div>` : ''}
      ${topU.length ? `<small class="pf-h">${esc(tr('Mest trent'))}</small><div class="an-chips">${topU.map((u) => chip(u, 'top')).join('')}</div>` : ''}
      ${extra.length ? `<div class="an-extra">${extra.map((k) => `<div class="pf-row"><span class="pf-n">${name(k)}${trendIc(rp.trend[k])}</span><span class="pf-bar"><i style="width:${Math.max(4, Math.round(rp.lv[k] * 100))}%;background:${rp.low[k] ? AN_FOCUS : orangeMix(rp.lv[k])}"></i></span></div>${rp.low[k] ? `<p class="tiny muted an-x-tip">${esc(tr(FOCUS_TIP[k]))}</p>` : ''}`).join('')}</div>` : ''}
      ${unmapped > 0 ? `<p class="tiny muted pf-note">${unmapped} ${esc(tr(unmapped === 1 ? 'økt kunne ikke plasseres på kroppen. Skriv øvelsene i notatet, for eksempel «knebøy, benk», så blir figuren mer presis.' : 'økter kunne ikke plasseres på kroppen. Skriv øvelsene i notatet, for eksempel «knebøy, benk», så blir figuren mer presis.'))}</p>` : ''}
    </section>`;
  }

