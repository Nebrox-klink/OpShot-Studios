  // ---------- Idé: tre øktforslag ut fra aktivitet, tid og hvor tungt ----------
  // RPE forklart med pratetesten, så den er lett å forstå.
  const RPE_LEVELS = [
    [2, 'Lett', 'Du kan synge'], [4, 'Rolig', 'Du kan prate i hele setninger'], [6, 'Hardt', 'Bare korte setninger'],
    [8, 'Veldig hardt', 'Bare noen få ord'], [10, 'Maks', 'Du kan ikke prate'],
  ];
  const rpeWord = (n) => (n == null ? '' : n <= 3 ? 'Lett' : n <= 5 ? 'Rolig' : n <= 7 ? 'Hardt' : n <= 9 ? 'Veldig hardt' : 'Maks');
  // G4: intensitet som ord på hovedflatene. RPE-tallet står bare i skjemaene og bak et trykk.
  const intWord = (n) => (n == null || n === '' ? '' : tr(rpeWord(Number(n))));
  const FAM = {
    squat: ['squat', 'squatBar', 'frontSquat', 'goblet', 'lunge', 'splitSquat', 'bulgarian', 'stepUp'],
    hinge: ['hinge', 'rdl', 'hipThrust', 'singleLegRdl', 'sumoDl', 'nordic'],
    push: ['bench', 'benchDb', 'inclineDb', 'pushup', 'ohp', 'dbPress', 'dip'],
    pull: ['row', 'dbRow', 'pullup', 'latPulldown', 'seatedRow', 'facePull'],
    arms: ['curl', 'triceps', 'lateralRaise', 'skullcrusher', 'pushdown', 'reverseFly'],
    core: ['plank', 'sidePlank', 'deadBug', 'pallof', 'woodchop', 'legRaise', 'hangingLegRaise', 'birdDog', 'abRollout'],
    power: ['squatJump', 'boxJump', 'broadJump', 'clean', 'kbSwing', 'ballSlam', 'pushPress'],
    cond: ['run', 'bike', 'rower', 'skiErg', 'jumpRope', 'burpee', 'mountainClimber', 'highKnees'],
    mob: ['hamstringStretch', 'hipFlexorStretch', 'legSwing', 'catCow', 'worldsGreatest', 'thoracicRotation'],
  };
  const IDEA_T = {
    styrke: [['Helkropp', ['squat', 'push', 'hinge', 'pull', 'core', 'arms', 'squat', 'pull']], ['Bein og kjerne', ['squat', 'hinge', 'squat', 'core', 'hinge', 'core', 'squat']], ['Overkropp', ['push', 'pull', 'push', 'pull', 'arms', 'core', 'arms']]],
    kraft: [['Spenst', ['power', 'power', 'squat', 'core', 'power']], ['Kraft og styrke', ['power', 'squat', 'power', 'hinge', 'core', 'pull']], ['Eksplosiv helkropp', ['power', 'push', 'power', 'pull', 'core', 'power']]],
    kondisjon: [['Intervaller', 'intervall'], ['Rolig langtur', 'lang'], ['Sirkel', ['cond', 'power', 'core', 'cond', 'squat', 'core']]],
    teknikk: [['Teknikk', 'sport'], ['Teknikk og fart', 'sport'], ['Teknikk og styrke', 'sport']],
    sparring: [['Spillform', 'sport'], ['Kamptrening', 'sport'], ['Situasjoner', 'sport']],
    kamp: [['Kampforberedelse', 'sport'], ['Aktivering', 'sport'], ['Kort og skarp', 'sport']],
    restitusjon: [['Mobilitet', ['mob', 'mob', 'mob', 'core', 'mob', 'mob']], ['Rolig og tøy', 'lang'], ['Kjerne og mobilitet', ['mob', 'core', 'mob', 'core', 'mob']]],
  };
  const IDEA_TAG = ['Klassisk', 'Variasjon', 'Utfordring'];
  const Idea = { type: null, min: 45, rpe: 6, date: null, seed: 1, list: [], pick: -1 };
  function ideaRand(seed) { let x = seed % 2147483647 || 1; return () => (x = x * 16807 % 2147483647) / 2147483647; }
  function ideaSportCat() {
    const k = PC.sportOf(state.athlete.sport).kind;
    return k === 'kamp' ? 'kamp' : k === 'lag' ? 'lag' : k === 'funksjonell' ? 'funksjonell' : 'idrett';
  }
  function ideaBuild(tpl, i, rnd) {
    const L = Ex.lib();
    const type = Idea.type;
    const min = Idea.min;
    const rpe = type === 'restitusjon' ? Math.min(3, Idea.rpe) : Idea.rpe;
    const used = new Set();
    const byFam = (f) => {
      const ids = L.list.filter((e) => FAM[f].includes(e.p) && !used.has(e.id) && !/^(eldre|rehab|turn|intervall|lag|kamp)$/.test(e.cat) && !(f === 'cond' && e.dose && e.dose.work));
      if (!ids.length) return null;
      const e = ids[Math.floor(rnd() * ids.length)];
      used.add(e.id);
      return Ex.fromLib(e.id);
    };
    const byCat = (c) => {
      const ids = L.list.filter((e) => e.cat === c && !used.has(e.id) && !(e.dose && e.dose.minutes > 30));
      if (!ids.length) return null;
      const e = ids[Math.floor(rnd() * ids.length)];
      used.add(e.id);
      return Ex.fromLib(e.id);
    };
    const heavy = rpe >= 8, mid = rpe >= 5;
    const dose = (x, f) => {
      if (['squat', 'hinge', 'push', 'pull', 'arms'].includes(f)) { x.sets = heavy ? 4 : mid ? 3 : 2; x.reps = f === 'arms' ? '12' : heavy ? '5' : mid ? '8' : '12'; x.rest = heavy ? 150 : mid ? 90 : 60; }
      else if (f === 'power') { x.sets = heavy ? 5 : 3; x.reps = heavy ? '3' : '5'; x.rest = 120; }
      return x;
    };
    let ex = [];
    const warm = (m) => { const w = byFam('mob'); if (w) { w.sets = 1; w.reps = ''; w.minutes = m; w.rest = null; } return w; };
    if (tpl[1] === 'intervall') {
      const all = L.list.filter((e) => e.cat === 'intervall' && e.dose && e.dose.work);
      const fit = all.filter((e) => (heavy ? e.dose.work >= 180 : mid ? e.dose.work <= 120 : e.dose.work >= 300));
      const pool = fit.length ? fit : all;
      const e = pool[Math.floor(rnd() * pool.length)];
      ex = [Object.assign(byFam('cond') || {}, { sets: null, reps: '', minutes: 10, note: 'Oppvarming, rolig' }), Ex.fromLib(e.id)];
    } else if (tpl[1] === 'lang') {
      const c = byFam(type === 'restitusjon' ? 'cond' : 'cond') || {};
      ex = [Object.assign(c, { sets: null, reps: '', rest: null, minutes: Math.max(10, min - (type === 'restitusjon' ? 10 : 0)), note: rpe <= 4 ? 'Så rolig at du kan prate' : 'Jevnt tempo' })];
      if (type === 'restitusjon') { const m = warm(10); if (m) ex.push(m); }
    } else if (tpl[1] === 'sport') {
      const cat = ideaSportCat();
      const n = Math.max(3, Math.min(7, Math.round(min / 10)));
      const w = warm(8); if (w) ex.push(w);
      for (let j = 0; j < n; j++) { const x = byCat(cat); if (x) ex.push(x); }
      if (i === 2) { const a = byFam('squat'), b = byFam('core'); if (a) ex.push(dose(a, 'squat')); if (b) ex.push(b); }
      if (i === 1) { const a = byFam('power'); if (a) ex.push(dose(a, 'power')); }
    } else {
      const fams = tpl[1];
      const n = Math.max(3, Math.min(fams.length, Math.round((min - 8) / 7)));
      if (type !== 'restitusjon') { const w = warm(6); if (w) ex.push(w); }
      for (let j = 0; j < n; j++) { const x = byFam(fams[j]); if (x) ex.push(dose(x, fams[j])); }
      if (Array.isArray(fams) && tpl[0] === 'Sirkel') ex.forEach((x) => { if (!x.minutes) { x.sets = null; x.reps = ''; x.work = rpe >= 7 ? 40 : 30; x.workRest = rpe >= 7 ? 20 : 30; x.rounds = 1; x.rest = null; } });
      if (tpl[0] === 'Sirkel') ex.forEach((x, j) => { if (j > 0) x.sets = 3; });
    }
    ex = ex.filter((x) => x && (x.ex || x.name));
    // Tilpass økta til tiden: skaler minutter, runder og sett til anslaget treffer.
    const est = () => PC.estimateMinutes(ex) || 0;
    for (let k = 0; k < 15; k++) {
      const e = est();
      if (!e || Math.abs(e - min) <= min * 0.12) break;
      const r = min / e;
      ex.forEach((x, j) => {
        if (x.work) { if (x.sets && x.sets > 1) x.sets = Math.max(1, Math.min(8, Math.round(x.sets * r))); else x.rounds = Math.max(1, Math.min(30, Math.round((x.rounds || 1) * r))); }
        else if (x.minutes) { if (j > 0 || ex.length === 1) x.minutes = Math.max(3, Math.min(120, Math.round(x.minutes * r))); }
        else if (x.sets) x.sets = Math.max(1, Math.min(6, Math.round(x.sets * r) || (r > 1 ? x.sets + 1 : x.sets - 1)));
      });
    }
    return {
      title: `${tr(tpl[0])}`, tag: IDEA_TAG[i], sessionType: type, rpe: Math.min(type === 'restitusjon' ? 3 : 10, rpe + (i === 2 ? 1 : 0)),
      minutes: est() || min, exercises: ex,
    };
  }
  async function ideaMake() {
    await Ex.load();
    const rnd = ideaRand(Idea.seed * 7919 + Idea.min * 31 + Idea.rpe);
    const tpls = IDEA_T[Idea.type] || IDEA_T.styrke;
    Idea.list = tpls.map((t, i) => ideaBuild(t, i, rnd));
    Idea.pick = -1;
  }
  function ideaDefaultType() {
    const k = PC.sportOf(state.athlete.sport).kind;
    return k === 'utholdenhet' ? 'kondisjon' : k === 'kamp' || k === 'lag' ? 'teknikk' : 'styrke';
  }
  function rpePicker(name, cur) {
    return `<div class="rpe5" role="radiogroup">${RPE_LEVELS.map(([v, l, d]) => `<button type="button" role="radio" data-action="${name}" data-id="${v}" aria-checked="${cur != null && Math.abs(cur - v) <= 1 && (cur <= v || v === 10 || cur < v + 1)}" class="r${v}">
      <b>${esc(tr(l))}</b><small>${esc(tr(d))}</small><i>RPE ${v === 10 ? 10 : `${v - 1}–${v}`}</i></button>`).join('')}</div>`;
  }
  function ideaSheet() {
    const T = Object.entries(SESSION_TYPES);
    return `<div class="idea-in">
      <p class="muted idea-lead">${esc(tr('Svar på tre spørsmål, så lager appen tre ferdige økter med øvelser. Velg den du liker, og den legges rett inn i planen.'))}</p>
      <p class="nf-q">${esc(tr('Hva vil du trene?'))}</p>
      <div class="vp-chips idea-ty">${T.map(([k, l]) => `<button type="button" data-action="idea-type" data-id="${k}" aria-pressed="${Idea.type === k}">${esc(tr(l))}</button>`).join('')}</div>
      <p class="nf-q">${esc(tr('Hvor lang tid har du?'))}</p>
      <div class="vp-chips">${[20, 30, 45, 60, 75, 90].map((m) => `<button type="button" data-action="idea-min" data-id="${m}" aria-pressed="${Idea.min === m}">${m} min</button>`).join('')}</div>
      <p class="nf-q">${esc(tr('Hvor tungt skal det være?'))}</p>
      ${rpePicker('idea-rpe', Idea.rpe)}
      <button type="button" class="btn block idea-go" data-action="idea-go">${glyph('bulb', 'inl')} ${esc(tr('Vis tre forslag'))}</button>
      <button type="button" class="back small" data-open-sheet="prog-import" style="align-self:center">${esc(tr('Har du et program som PDF? Importer det'))}</button></div>`;
  }
  function ideaCard(x, i) {
    const n = x.exercises.filter((e) => !e.sec).length;
    return `<button type="button" class="icard t-${esc(x.sessionType)}${Idea.pick === i ? ' on' : ''}${Idea.pick >= 0 && Idea.pick !== i ? ' off' : ''}" data-action="idea-pick" data-id="${i}" style="--d:${i * 90}ms">
      <span class="ic-top"><span class="ic-rpe"><b>${esc(intWord(x.rpe))}</b></span><span class="ic-tag">${esc(tr(x.tag))}</span></span>
      <span class="ic-art"><svg viewBox="0 0 24 24" aria-hidden="true">${TRAIN_ICONS[trainIconKey(x, sportOf().kind)]}</svg></span>
      <span class="ic-name">${esc(x.title)}</span>
      <span class="ic-type">${esc(tr(SESSION_TYPES[x.sessionType] || ''))}</span>
      <span class="ic-stats"><span><b>${x.minutes}</b><small>MIN</small></span><span><b>${n}</b><small>${esc(tr('ØVELSER'))}</small></span><span><b>${x.minutes * x.rpe}</b><small>${esc(tr('LAST'))}</small></span></span>
    </button>`;
  }
  function ideaOverlay() {
    let el = $('#idea-ov');
    if (!el) { el = document.createElement('div'); el.id = 'idea-ov'; el.className = 'idea-ov'; document.body.appendChild(el); }
    const x = Idea.pick >= 0 ? Idea.list[Idea.pick] : null;
    el.innerHTML = `<div class="io-in" role="dialog" aria-modal="true" aria-label="${esc(tr('Tre forslag'))}">
      <div class="io-head"><div><small>${esc(tr(SESSION_TYPES[Idea.type] || ''))} · ${Idea.min} min · ${esc(tr(rpeWord(Idea.list[0] ? Idea.list[0].rpe : Idea.rpe)))}</small><h3>${esc(tr(x ? 'Ditt valg' : 'Velg et kort'))}</h3></div>
        <button type="button" class="iconbtn" data-action="idea-close" aria-label="${esc(tr('Lukk'))}">✕</button></div>
      <div class="io-cards">${Idea.list.map(ideaCard).join('')}</div>
      ${x ? `<div class="io-detail">${exRows(x.exercises, false)}
        <p class="muted small io-rpe">${esc(tr('Hvor tungt'))}: <b>${esc(tr(rpeWord(x.rpe)))}</b> · ${esc(tr((RPE_LEVELS.find(([v]) => x.rpe <= v) || RPE_LEVELS[4])[2]))}</p>
        <div class="io-btns"><button type="button" class="btn block" data-action="idea-add">${esc(tr('Legg i planen'))} · ${esc(shortDate(Idea.date || today()))}</button>
        <button type="button" class="btn block ghost" data-action="idea-edit">${esc(tr('Rediger først'))}</button></div></div>`
        : `<p class="muted small io-hint">${esc(tr('Trykk på et kort for å se øvelsene.'))}</p>`}
      <button type="button" class="back small io-new" data-action="idea-new">${glyph('repeat', 'inl')} ${esc(tr('Nye forslag'))}</button></div>`;
    requestAnimationFrame(() => el.classList.add('show'));
  }
  function ideaClose() { const el = $('#idea-ov'); if (el) el.remove(); }
  async function ideaAction(action, id) {
    if (action === 'idea-type') { Idea.type = id; }
    else if (action === 'idea-min') Idea.min = Number(id);
    else if (action === 'idea-rpe') Idea.rpe = Number(id);
    else if (action === 'idea-go' || action === 'idea-new') {
      if (action === 'idea-new') Idea.seed++;
      try { await ideaMake(); } catch (e) { toast(tr('Klarte ikke å hente øvelsene'), true); return; }
      closeSheet();
      ideaOverlay();
      return;
    } else if (action === 'idea-pick') { const i = Number(id); Idea.pick = Idea.pick === i ? -1 : i; ideaOverlay(); return; }
    else if (action === 'idea-close') { ideaClose(); return; }
    else if (action === 'idea-add' || action === 'idea-edit') {
      const x = Idea.list[Idea.pick];
      if (!x) return;
      const date = Idea.date || today();
      if (action === 'idea-add') {
        try {
          await Plan.add([{ kind: 'trening', title: x.title, date, minutes: x.minutes, rpe: x.rpe, sessionType: x.sessionType, exercises: x.exercises.map(cleanEx) }]);
        } catch (e) { toast((e && e.message) || tr('Klarte ikke å lagre'), true); return; }
        ideaClose();
        if (weekStartOf(date) !== Plan.week) Plan.week = weekStartOf(date);
        render();
        toast(`${x.title} ${tr('er lagt i planen')}`);
        return;
      }
      ideaClose();
      Ex.draft = x.exercises.map((e) => Object.assign({}, e)); Ex.open = -1; Ex.keep = true;
      openSheet('plan-new', date);
      const f = $('form[data-form="plan"]');
      if (f) {
        f.title.value = x.title; f.rpe.value = x.rpe; f.minutes.value = x.minutes;
        if (f.sessionType) f.sessionType.value = x.sessionType;
      }
      return;
    }
    const b = $('#sheet-root .idea-in');
    if (b) b.outerHTML = ideaSheet();
  }

  // ---------- Import av treningsprogram fra PDF eller tekst ----------
  const Prog = { p: null, start: null, days: [0, 2, 4], type: 'styrke', busy: false, err: '', name: '' };
  const DAY_SHORT = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];
  function progNextMonday() { return PC.addDays(weekStartOf(today()), 7); }
  const progTitle = (x, w) => x.title || `${Prog.p && Prog.p.title ? Prog.p.title : tr('Økt')} · ${tr('uke')} ${w}`;
  // Finner øvelsen i banken også når navnet er langt: «Heavy sled push» → Sledeskyv, «Rumenske markløft (RDL) med stang»
  // → Rumensk markløft, «Nedtrekk eller Chins» → Nedtrekk. Treffet må bestå av ord som står i navnet.
  function progMatch(ex) {
    const L = Ex.lib();
    if (!L || !ex.name || !/[a-zæøå]{3}/i.test(ex.name)) return ex;
    const f = (x) => String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const toks = (x) => f(x).split(' ').filter((w) => w && !['med', 'og', 'the', 'and', 'with', 'ev', 'for'].includes(w)).map((w) => (w.length > 4 ? w.replace(/(?:er|e|s)$/, '') : w));
    const paren = (ex.name.match(/\(([^)]+)\)/g) || []).map((p) => p.slice(1, -1));
    const base = ex.name.replace(/\([^)]*\)/g, ' ');
    const cands = [base].concat(paren, base.split(/\s+eller\s+|\s*\/\s*/i), String(ex.note || '').replace(/^.*?eller\s+/i, '').split(/\s*\/\s*/)).map((c) => c.trim()).filter((c) => /[a-zæøå]{3}/i.test(c));
    let best = null, bestN = 0;
    cands.forEach((c, ci) => {
      const ct = toks(c); if (!ct.length) return;
      const words = c.split(/\s+/);
      const seen = new Set();
      for (let a = 0; a < words.length; a++) for (let b = a + 1; b <= Math.min(words.length, a + 4); b++) {
        for (const h of (L.search(words.slice(a, b).join(' ')) || []).slice(0, 6)) {
          if (seen.has(h.id)) continue; seen.add(h.id);
          for (const n of h.names) {
            const ht = toks(n);
            if (!ht.length || !ht.every((w) => ct.includes(w))) continue;
            // Flere ord i treffet er bedre; navnet fra selve øvelsen (ikke alternativet) foretrekkes.
            const score = ht.length * 10 - ci + (ht.length / ct.length) * 5;
            if (score > bestN) { bestN = score; best = h; }
          }
        }
      }
    });
    if (best) return Object.assign({}, ex, { ex: best.id, p: best.p, eq: best.eq || '' });
    return ex;
  }
  function progSheet() {
    const P = Prog.p;
    if (!P) return `<div class="pi">
      <p class="muted small" style="margin:0">${esc(tr('Velg en PDF, et skjermbilde eller ta bilde av programmet. Appen finner uker, dager og øvelser og legger dem i planen. Du ser alt før noe lagres.'))}</p>
      ${Prog.busy ? `<div class="pi-drop pi-busy">${glyph('doc')}<b>${esc(Prog.msg || tr('Leser programmet …'))}</b><small>${esc(Prog.name)}</small></div>${Prog.cancel ? `<button type="button" class="btn ghost pi-stop" data-action="prog-stop">${esc(tr('Avbryt'))}</button>` : ''}` : `
      <label class="pi-drop">${glyph('doc')}<b>${esc(tr('Velg PDF'))}</b><small>${esc(Prog.name || tr('eller en tekstfil'))}</small>
        <input type="file" accept="application/pdf,.pdf,text/plain,.txt" data-change="prog-file" hidden></label>
      <div class="pi-img">
        <label class="pi-drop pi-sm">${glyph('camera')}<b>${esc(tr('Ta bilde'))}</b><small>${esc(tr('Ark, tavle eller skjerm'))}</small>
          <input type="file" accept="image/*" capture="environment" data-change="prog-img" hidden></label>
        <label class="pi-drop pi-sm">${glyph('image')}<b>${esc(tr('Skjermbilde'))}</b><small>${esc(tr('Ett eller flere bilder'))}</small>
          <input type="file" accept="image/*" multiple data-change="prog-img" hidden></label>
      </div>`}
      ${Prog.err ? `<p class="vp-warn">${glyph('alert', 'inl')} ${esc(Prog.err)}</p>` : ''}
      <details class="vk-more"><summary>${esc(tr('Lim inn teksten i stedet'))}<span class="chev" aria-hidden="true">›</span></summary>
        <textarea id="pi-text" rows="7" placeholder="${esc(tr('Uke 1\nMandag\nKnebøy 4x6 @ 75%\nBenkpress 3x8\n…'))}"></textarea>
        <button type="button" class="btn block ghost" data-action="prog-paste" style="margin-top:8px">${esc(tr('Les teksten'))}</button></details></div>`;
    const sched = PC.scheduleProgram(P, Prog.start, Prog.days);
    const free = P.weeks.some((w) => w.sessions.some((x) => x.day == null));
    const starts = [[weekStartOf(today()), 'Denne uka'], [progNextMonday(), 'Neste mandag'], [PC.addDays(progNextMonday(), 7), 'Om to uker']];
    let k = 0;
    return `<div class="pi">
      <div class="pi-sum"><div><b>${P.weeks.length}</b><small>${esc(tr(P.weeks.length === 1 ? 'uke' : 'uker'))}</small></div><div><b>${P.sessions}</b><small>${esc(tr('økter'))}</small></div><div><b>${P.weeks.reduce((a, w) => a + w.sessions.reduce((b, x) => b + x.exercises.length, 0), 0)}</b><small>${esc(tr('øvelser'))}</small></div></div>
      ${P.title ? `<p class="pi-title"><b>${esc(P.title)}</b>${P.intro ? `<small class="muted"> · ${esc(P.intro.slice(0, 120))}</small>` : ''}</p>` : ''}
      <p class="nf-q">${esc(tr('Start'))}</p>
      <div class="vp-chips">${starts.map(([d, l]) => `<button type="button" data-action="prog-start" data-id="${d}" aria-pressed="${Prog.start === d}">${esc(tr(l))} · ${esc(shortDate(d))}</button>`).join('')}</div>
      ${free ? `<p class="nf-q">${esc(tr('Hvilke dager trener du?'))}</p>
      <div class="pi-days">${DAY_SHORT.map((d, i) => `<button type="button" data-action="prog-day" data-id="${i}" aria-pressed="${Prog.days.includes(i)}">${esc(tr(d))}</button>`).join('')}</div>` : ''}
      <p class="nf-q">${esc(tr('Økttype'))}</p>
      <div class="vp-chips">${Object.entries(SESSION_TYPES).map(([t, l]) => `<button type="button" data-action="prog-type" data-id="${t}" aria-pressed="${Prog.type === t}">${esc(tr(l))}</button>`).join('')}</div>
      <div class="pi-list">${P.weeks.map((w) => `<div class="pi-wk"><b>${esc(tr('Uke'))} ${w.n}</b>${w.sessions.map((x) => {
        const it = sched[k++];
        return `<div class="pi-row"><span class="pi-d">${esc(tr(DAY_SHORT[(new Date(it.date + 'T12:00:00').getDay() + 6) % 7]))}<small>${esc(shortDate(it.date))}</small></span>
          <span class="pi-t"><b>${esc(progTitle(x, w.n))}</b><small>${esc(x.exercises.slice(0, 4).map((e) => e.name).join(', '))}${x.exercises.length > 4 ? ' …' : ''}</small></span><span class="pill">${x.exercises.length}</span></div>`;
      }).join('')}</div>`).join('')}</div>
      <button type="button" class="btn block" data-action="prog-add">${esc(tr('Legg'))} ${P.sessions} ${esc(tr('økter i planen'))}</button>
      <button type="button" class="back small" data-action="prog-reset" style="align-self:center">${esc(tr('Velg en annen fil'))}</button></div>`;
  }
  function progPaint() { const b = $('#sheet-root .pi'); if (b) b.outerHTML = progSheet(); }
  async function progRead(text) {
    const p = PC.parseProgram(text);
    if (!p.sessions) { Prog.err = tr('Fant ingen økter. Sjekk at programmet har dager (f.eks. «Mandag» eller «Dag 1») og øvelser (f.eks. «Knebøy 4x6»). Skannede PDF-er uten tekst kan ikke leses.'); Prog.p = null; return; }
    try { await Ex.load(); p.weeks.forEach((w) => w.sessions.forEach((x) => { x.exercises = x.exercises.map(progMatch); })); } catch (e) { /* uten bank */ }
    Prog.p = p; Prog.err = '';
    if (!Prog.start) Prog.start = progNextMonday();
  }
  // Avbryt: en lovnad som avvises når brukeren trykker, slik at ventingen stopper med en gang.
  function progStopper() {
    const st = { stopped: false };
    st.p = new Promise((ok, fail) => { Prog.cancel = () => { st.stopped = true; fail(new Error('stopp')); }; });
    st.p.catch(() => {});
    return st;
  }
  // Ett AI-kall med sekundteller, så det synes at appen jobber (kan ta et halvt til ett minutt).
  async function progAi(getData, lbl, st) {
    const t0 = Date.now();
    const show = () => { Prog.msg = `${lbl} … ${Math.round((Date.now() - t0) / 1000)} s`; progPaint(); };
    show(); const tick = setInterval(show, 1000);
    try {
      const image = await Promise.race([getData(), st.p]);
      return await Promise.race([api('POST', '/api/ai/program-photo', { image, lang: LANG }), st.p]);
    } finally { clearInterval(tick); }
  }
  const fileData = (file) => new Promise((ok, fail) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = fail; r.readAsDataURL(file); });
  async function progFile(file) {
    if (!file) return;
    const pdf = /pdf/i.test(file.type) || /\.pdf$/i.test(file.name);
    Prog.busy = true; Prog.err = ''; Prog.name = file.name; Prog.msg = ''; progPaint();
    const st = progStopper();
    try {
      // PDF med AI: Claude ser tabellene slik de står i dokumentet. Lokal tekstlesing blander kolonnene.
      if (pdf && AI.level() !== 'none' && AI.ready() && file.size <= 2.5e6) {
        try {
          const r = await progAi(() => fileData(file).then((d) => d.replace(/^data:[^;]*;/, 'data:application/pdf;')), tr('AI leser programmet'), st);
          if (r.found) {
            await progRead((r.title ? r.title + '\n' : '') + r.lines.join('\n'));
            if (Prog.p && r.title && !Prog.p.title) Prog.p.title = r.title;
            if (Prog.p) return;
          }
        } catch (e) { if (st.stopped) return; toast(`${tr('AI-en svarte ikke. Leser fila på telefonen i stedet.')} ${(e && e.message) || ''}`.trim()); }
        Prog.msg = tr('Leser programmet …'); progPaint();
      }
      const buf = await file.arrayBuffer();
      let text;
      if (pdf) { await loadScript('pdf.js'); text = await window.PCPdf.text(buf); }
      else text = new TextDecoder().decode(buf);
      if (!text.trim()) Prog.err = tr('Fant ingen tekst i fila. Er den skannet? Lim inn teksten i stedet.');
      else await progRead(text);
    } catch (e) { if (!st.stopped) Prog.err = tr('Klarte ikke å lese fila.') + ' ' + ((e && e.message) || ''); }
    finally { Prog.busy = false; Prog.msg = ''; Prog.cancel = null; if (st.stopped) Prog.name = ''; progPaint(); }
  }
  // Bilder av programmet: AI skriver av programmet når det er med i abonnementet, ellers tekstgjenkjenning
  // på telefonen. Flere skjermbilder leses i rekkefølge og settes sammen til ett program.
  async function progOcr(file, i, n) {
    if (!window.Tesseract) {
      await new Promise((ok, fail) => { const sc = document.createElement('script'); sc.src = 'vendor/ocr/tesseract.min.js'; sc.onload = ok; sc.onerror = () => fail(new Error(tr('Fikk ikke lastet tekstgjenkjenningen'))); document.head.appendChild(sc); });
    }
    const base = new URL('vendor/ocr/', location.href).href;
    const worker = await window.Tesseract.createWorker('nor', 1, { workerPath: base + 'worker.min.js', corePath: base, langPath: base, workerBlobURL: false,
      logger: (m) => { if (m.status === 'recognizing text') { Prog.msg = `${tr('Leser teksten')}${n > 1 ? ` (${i + 1}/${n})` : ''} ${Math.round((m.progress || 0) * 100)} %`; progPaint(); } } });
    try { const { data } = await worker.recognize(file); return String(data.text || ''); } finally { await worker.terminate(); }
  }
  async function progImages(files) {
    const list = [...(files || [])].filter((f) => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name)).slice(0, 8);
    if (!list.length) return;
    let useAi = AI.level() !== 'none' && AI.ready();
    Prog.busy = true; Prog.err = ''; Prog.name = list.length === 1 ? list[0].name : `${list.length} ${tr('bilder')}`; Prog.msg = ''; progPaint();
    const st = progStopper();
    const parts = []; let title = '';
    try {
      for (let i = 0; i < list.length; i++) {
        if (useAi) {
          try {
            const r = await progAi(() => imgToData(list[i], 1800, 2400000), `${tr('AI leser programmet')}${list.length > 1 ? ` (${i + 1}/${list.length})` : ''}`, st);
            if (r.found) { if (!title && r.title) title = r.title; parts.push(r.lines.join('\n')); }
          } catch (e) {
            if (st.stopped) throw e;
            // AI-en svarte ikke (tidsavbrudd, overbelastet, kvote): les resten på telefonen i stedet.
            useAi = false; toast(tr('AI-en svarte ikke. Leser bildet på telefonen i stedet.')); i--;
          }
        } else parts.push(await Promise.race([progOcr(list[i], i, list.length), st.p]));
      }
      const text = parts.join('\n').trim();
      if (!text) Prog.err = tr(useAi ? 'Fant ikke et treningsprogram i bildet. Prøv et skarpere bilde med hele programmet.' : 'Fant ingen tekst i bildet. Prøv et skarpere bilde, eller lim inn teksten.');
      else { await progRead((title ? title + '\n' : '') + text); if (Prog.p && title && !Prog.p.title) Prog.p.title = title; }
    } catch (e) { if (!st.stopped) Prog.err = tr('Klarte ikke å lese bildet.') + ' ' + ((e && e.message) || ''); }
    Prog.busy = false; Prog.msg = ''; Prog.cancel = null; if (st.stopped) Prog.name = ''; progPaint();
  }
  async function progAction(action, id) {
    if (action === 'prog-stop') { if (Prog.cancel) Prog.cancel(); return; }
    if (action === 'prog-start') Prog.start = id;
    else if (action === 'prog-day') { const i = Number(id); Prog.days = Prog.days.includes(i) ? Prog.days.filter((d) => d !== i) : Prog.days.concat(i); if (!Prog.days.length) Prog.days = [i]; }
    else if (action === 'prog-type') Prog.type = id;
    else if (action === 'prog-reset') { Prog.p = null; Prog.name = ''; }
    else if (action === 'prog-paste') { const t = $('#pi-text'); await progRead(t ? t.value : ''); }
    else if (action === 'prog-add') {
      const list = PC.scheduleProgram(Prog.p, Prog.start, Prog.days).map((x) => {
        const exercises = x.exercises.map((e) => cleanEx(Object.assign({ eq: '', tempo: '', cue: '', work: null, workRest: null, rounds: null }, e)));
        return { kind: 'trening', title: progTitle(x, x.week), date: x.date, sessionType: Prog.type,
          minutes: PC.estimateMinutes(exercises), details: x.notes.join('\n'), exercises };
      });
      try { await Plan.add(list); } catch (e) { toast((e && e.message) || tr('Klarte ikke å lagre'), true); return; }
      Plan.week = weekStartOf(Prog.start);
      const n = list.length;
      Prog.p = null; Prog.name = '';
      closeSheet(); render();
      toast(`${n} ${tr('økter er lagt i planen')}`);
      return;
    }
    progPaint();
  }

  // ---------- Anatomisk figur ----------
  // Stilisert kropp med muskelgrupper, forfra og bakfra, ulik for kvinne og mann. Skygger gir dybde.
  // lv: { region: 0..1 } farger fra lys turkis (lite) til neonblå (mye). mark: regioner som er forsømt (rød puls).
  // focus: regioner som er viktige for målet (lyser opp). Gjenbrukes for fremgang (Fysikk/form).
  const FIG_REGIONS = {
    hjerne: 'Hjerne og nerver', nakke: 'Nakke og trapes', skuldre: 'Skuldre', bryst: 'Bryst', armer: 'Armer', underarmer: 'Underarmer',
    mage: 'Mage', core: 'Sidemage og core', rygg: 'Rygg', korsrygg: 'Korsrygg', sete: 'Sete', lar: 'Forside lår', baklar: 'Bakside lår', legger: 'Legger', hjerte: 'Hjerte og kondisjon',
  };
  let figSeq = 0;
  const figMix = (t) => {
    // Lys fersken → dyp oransje, samme skala som 3D-figuren
    const a = [255, 214, 176], b = [226, 84, 10];
    const c = a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
    return `rgb(${c.join(',')})`;
  };
  function bodyFig(o) {
    o = o || {};
    const f = o.sex === 'kvinne';
    const back = o.view === 'back';
    const id = 'fg' + (++figSeq);
    const sw = f ? 40 : 48, ww = f ? 25 : 30, hw = f ? 38 : 33;
    const X = (d) => (100 - d).toFixed(1);
    const P = (pts) => pts.replace(/\{(-?[\d.]+)\}/g, (m, d) => X(Number(d)));
    const lv = o.lv || {}, mark = o.mark || {}, focus = o.focus || [];
    const fill = (r) => lv[r] != null ? figMix(lv[r]) : focus.includes(r) ? figMix(0.75) : null;
    const low = o.low || {};
    const cls = (r) => `fig-m${mark[r] ? ' weak' : low[r] ? ' low' : ''}${fill(r) ? ' on' : ''}`;
    const mus = (r, d) => `<path data-r="${r}" class="${cls(r)}" ${fill(r) ? `style="fill:${fill(r)}"` : ''} d="${P(d)}"><title>${esc(tr(FIG_REGIONS[r]))}</title></path>`;
    const half = (inner) => `<g>${inner}</g><g transform="translate(200 0) scale(-1 1)">${inner}</g>`;
    const torso = P(`M100,62 L{12},62 C{20},68 {${sw - 6}},71 {${sw}},84 C{${sw + 2}},96 {${sw - 4}},108 {${sw - 8}},116 C{${ww + 6}},138 {${ww}},152 {${ww}},170 C{${ww}},186 {${hw}},196 {${hw}},212 L{${hw - 3}},234 L100,240 Z`);
    const arm = P(`M{${sw - 4}},80 C{${sw + 12}},88 {${sw + 14}},130 {${sw + 12}},160 C{${sw + 16}},185 {${sw + 15}},205 {${sw + 12}},222 L{${sw + 2}},222 C{${sw + 1}},200 {${sw - 2}},180 {${sw - 2}},162 C{${sw - 4}},140 {${sw - 8}},122 {${sw - 10}},112 Z`);
    const leg = P(`M{${hw}},208 C{${hw + 4}},250 {${hw - 2}},290 {${hw - 9}},318 C{${hw - 4}},345 {${hw - 8}},368 {${hw - 14}},384 L{11},384 C{12},365 {8},340 {10},318 C{11},290 {4},262 {2},238 Z`);
    const body = `<path d="${torso}"/><path d="${arm}"/><path d="${leg}"/><ellipse cx="${X(sw + 8)}" cy="232" rx="6" ry="10"/><ellipse cx="${X(hw - 13)}" cy="390" rx="9" ry="5"/>`;
    const front = mus('skuldre', `M{${sw - 14}},76 C{${sw}},74 {${sw + 9}},92 {${sw + 6}},112 C{${sw - 2}},106 {${sw - 8}},96 {${sw - 14}},90 Z`)
      + mus('bryst', f ? `M{3},84 C{18},80 {${sw - 14}},82 {${sw - 12}},98 C{${sw - 12}},116 {22},124 {6},116 Z` : `M{3},82 C{20},78 {${sw - 14}},82 {${sw - 12}},96 C{${sw - 14}},112 {24},122 {3},118 Z`)
      + mus('armer', `M{${sw - 1}},114 C{${sw + 9}},116 {${sw + 11}},140 {${sw + 9}},156 C{${sw + 4}},158 {${sw}},150 {${sw - 2}},136 Z`)
      + mus('underarmer', `M{${sw + 3}},166 C{${sw + 13}},172 {${sw + 14}},196 {${sw + 12}},216 L{${sw + 4}},216 C{${sw + 3}},200 {${sw + 1}},182 {${sw + 3}},166 Z`)
      + [0, 1, 2, 3].map((i) => mus('mage', `M{${f ? 13 : 15}},${126 + i * 17} L{2},${126 + i * 17} L{2},${140 + i * 17} L{${f ? 13 : 15}},${140 + i * 17} Z`)).join('')
      + mus('core', `M{${f ? 15 : 17}},126 C{${ww + 5}},138 {${ww + 2}},160 {${ww - 2}},192 L{${f ? 15 : 17}},194 Z`)
      + mus('lar', `M{${hw - 4}},222 C{${hw - 2}},258 {${hw - 8}},294 {${hw - 12}},312 C{20},316 {12},300 {10},272 C{10},252 {14},238 {20},230 Z`)
      + mus('legger', `M{${hw - 10}},330 C{${hw - 4}},344 {${hw - 8}},366 {${hw - 13}},378 L{${hw - 18}},378 C{${hw - 18}},360 {${hw - 16}},342 {${hw - 10}},330 Z`);
    const rear = mus('nakke', `M100,60 L{12},64 C{${sw - 8}},74 {${sw - 12}},84 {24},102 L100,126 Z`)
      + mus('skuldre', `M{${sw - 12}},78 C{${sw}},76 {${sw + 9}},92 {${sw + 6}},112 C{${sw - 2}},106 {${sw - 6}},96 {${sw - 12}},88 Z`)
      + mus('rygg', `M{${sw - 10}},104 C{${sw - 10}},130 {${ww + 2}},158 {${ww - 2}},176 L{9},170 L{10},128 C{18},116 {24},108 {${sw - 10}},104 Z`)
      + mus('korsrygg', `M{8},172 L{${ww - 4}},178 L{${ww - 6}},196 L{2},198 L{2},176 Z`)
      + mus('armer', `M{${sw - 1}},112 C{${sw + 10}},116 {${sw + 12}},140 {${sw + 10}},158 C{${sw + 4}},158 {${sw}},150 {${sw - 2}},136 Z`)
      + mus('underarmer', `M{${sw + 3}},166 C{${sw + 13}},172 {${sw + 14}},196 {${sw + 12}},216 L{${sw + 4}},216 C{${sw + 3}},200 {${sw + 1}},182 {${sw + 3}},166 Z`)
      + mus('sete', `M{2},202 C{12},196 {${hw - 2}},200 {${hw - 1}},216 C{${hw - 2}},232 {16},240 {2},236 Z`)
      + mus('baklar', `M{${hw - 4}},244 C{${hw - 4}},270 {${hw - 9}},296 {${hw - 12}},312 C{20},316 {12},300 {9},276 C{8},260 {10},248 {16},242 Z`)
      + mus('legger', `M{${hw - 9}},326 C{${hw - 1}},338 {${hw - 3}},356 {${hw - 11}},372 L{${hw - 18}},374 C{${hw - 20}},356 {${hw - 18}},338 {${hw - 9}},326 Z`);
    const brainOn = fill('hjerne') || mark.hjerne || low.hjerne;
    const heart = !back ? `<path data-r="hjerte" class="${cls('hjerte')}" ${fill('hjerte') ? `style="fill:${fill('hjerte')}"` : ''} d="M112,98 c0,-4 6,-6 8,-2 c2,-4 8,-2 8,2 c0,6 -8,10 -8,12 c0,-2 -8,-6 -8,-12z"><title>${esc(tr(FIG_REGIONS.hjerte))}</title></path>` : '';
    const nerves = brainOn ? `<path class="fig-nerve${mark.hjerne ? ' weak' : low.hjerne ? ' low' : ''}" d="M100,50 L100,232 M100,90 L${X(sw - 4)},100 M100,90 L${200 - X(sw - 4)},100 M100,200 L${X(hw - 8)},300 M100,200 L${200 - X(hw - 8)},300" style="${fill('hjerne') ? `stroke:${fill('hjerne')}` : ''}"/>` : '';
    return `<svg class="fig${f ? ' f' : ' m'}" viewBox="0 0 200 400" role="img" aria-label="${esc(tr(f ? 'Kvinnekropp' : 'Mannskropp'))}, ${esc(tr(back ? 'bakfra' : 'forfra'))}">
      <defs><radialGradient id="${id}b" cx="50%" cy="35%" r="70%"><stop offset="0" class="fig-s0"/><stop offset="1" class="fig-s1"/></radialGradient>
        <linearGradient id="${id}h" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
        <filter id="${id}g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <ellipse cx="100" cy="396" rx="${hw + 18}" ry="5" class="fig-shadow"/>
      <g class="fig-body" fill="url(#${id}b)">${half(body)}<rect x="91" y="54" width="18" height="16" rx="5"/><ellipse cx="100" cy="36" rx="${f ? 18 : 19}" ry="23"/></g>
      ${f && !back ? '' : ''}
      <g class="fig-mus" filter="url(#${id}g)">${half(back ? rear : front)}${heart}</g>
      <ellipse data-r="hjerne" cx="100" cy="28" rx="13" ry="11" class="${cls('hjerne')}" ${fill('hjerne') ? `style="fill:${fill('hjerne')}"` : ''}><title>${esc(tr(FIG_REGIONS.hjerne))}</title></ellipse>
      ${nerves}
      <g class="fig-sheen" fill="url(#${id}h)" pointer-events="none">${half(body)}</g>
      ${back ? '<path class="fig-spine" d="M100,66 L100,200"/>' : '<path class="fig-line" d="M100,124 L100,196"/>'}
    </svg>`;
  }

  // ---------- Vekt og kroppssammensetning: måltype og samlet plan ----------
  const BODY_GOALS = {
    konkurranse: { t: 'Vektklasse', s: 'Ned til en veiing', goal: 'vektklasse', dir: 'ned', focus: ['core', 'mage', 'lar', 'rygg', 'hjerte'],
      tren: 'Hold vanlig trening. Harde økter tidlig i uka, lettere de siste dagene før veiing.', rest: 'Sov 8–9 timer. Vei deg hver morgen på samme måte.' },
    vektned: { t: 'Ned i vekt', s: 'Mindre kroppsvekt', goal: 'vektned', dir: 'ned', focus: ['lar', 'sete', 'rygg', 'core', 'hjerte'],
      tren: '3 styrkeøkter og 2–3 rolige kondisjonsøkter i uka. Gå mye i hverdagen.', rest: 'Sov 7–9 timer. Lite søvn gjør deg mer sulten.' },
    kropp: { t: 'Kropps\u00adsammensetning', s: 'Mindre fett, mer muskler', goal: 'vektned', dir: 'ned', pace: 'rolig', focus: ['skuldre', 'bryst', 'rygg', 'lar', 'sete', 'core'],
      tren: '3–4 styrkeøkter i uka med tunge basisøvelser. Litt mer vekt eller flere reps hver uke.', rest: 'Sov 8 timer. Musklene bygges når du hviler.' },
    styrke: { t: 'Styrke', s: 'Løfte tyngre', goal: 'styrke', dir: 'opp', focus: ['lar', 'sete', 'rygg', 'korsrygg', 'bryst', 'skuldre'],
      tren: '3–4 økter med knebøy, markløft, press og trekk. Tunge sett med 3–6 reps.', rest: 'Ca. 48 timer hvile før du tar tungt for de samme musklene igjen.' },
    kondisjon: { t: 'Kondisjon', s: 'Holde lenger', goal: 'utholdenhet', dir: 'hold', focus: ['hjerte', 'lar', 'legger', 'core'],
      tren: 'Mest rolig trening der du kan prate. 1–2 intervalløkter i uka.', rest: 'En lettere uke hver 3. eller 4. uke.' },
    fysikk: { t: 'Fysikk', s: 'Bygge muskler og form', goal: 'styrke', dir: 'opp', pace: 'rolig', focus: ['skuldre', 'bryst', 'armer', 'rygg', 'mage', 'lar'],
      tren: '4–5 økter. Hver muskel to ganger i uka, 8–12 reps nær utmattelse.', rest: 'Sov 8 timer. Ta bilde og mål midjen annenhver uke.' },
  };
  let figView = 'front';
  function bodyGoalOf() {
    const a = state.athlete;
    if (a.bodyGoal && BODY_GOALS[a.bodyGoal]) return a.bodyGoal;
    return { vektklasse: 'konkurranse', vektned: 'vektned', styrke: 'styrke', utholdenhet: 'kondisjon' }[a.goal] || null;
  }
  function bodyGoalChips(bg) {
    return `<div class="bg-chips" role="radiogroup" aria-label="${esc(tr('Hva er målet ditt?'))}">${Object.entries(BODY_GOALS).map(([k, g]) =>
      `<button type="button" role="radio" data-action="bg-pick" data-id="${k}" aria-checked="${bg === k}"><b>${esc(tr(g.t))}</b><small>${esc(tr(g.s))}</small></button>`).join('')}</div>`;
  }
  // Svake områder ut fra det utøveren har svart: lite søvn gir hjerne og nervesystem.
  // Skadeområder fra skadelisten → muskelgrupper på figuren.
  const INJ_REGION = [[/skulder/i, 'skuldre'], [/nakke/i, 'nakke'], [/bryst|ribb/i, 'bryst'], [/arm|albue/i, 'armer'], [/hånd/i, 'underarmer'], [/mage|lyske|hofteledd/i, 'core'],
    [/korsrygg/i, 'korsrygg'], [/rygg/i, 'rygg'], [/hofte|sete/i, 'sete'], [/baksiden av låret|hamstring/i, 'baklar'], [/lår|kne/i, 'lar'], [/legg|akilles|ankel|fot/i, 'legger']];
  function bodyWeak() {
    const sg = PC.signals(Object.assign({}, state, { foods: state.foods }), today());
    const m = {};
    if (sg.flags.lowSleep || sg.flags.stressed || sg.flags.lowMood) m.hjerne = 1;
    for (const i of (state.injuries || []).filter((x) => x.status !== 'gjenopptatt')) {
      const hit = INJ_REGION.find(([re]) => re.test(i.area || ''));
      if (hit) m[hit[1]] = 1;
    }
    m._sg = sg;
    return m;
  }
  function bodyPlanCard(bg) {
    const g = bg ? BODY_GOALS[bg] : null;
    const wp = state.athlete.weightPlan;
    const on = wp && wp.date >= today();
    const n = needFor(g ? { goal: g.goal } : {});
    const mat = on ? `${fmt(wp.kcal, 0)} kcal ${tr('per dag')} · ${tr('mot')} ${kgTxt(wp.targetKg)} kg ${tr('innen')} ${shortDate(wp.date)}`
      : n ? `${fmt(n.kcal, 0)} kcal ${tr('per dag')} · ${n.prot} g ${tr('protein')}` : tr('Legg inn vekten din først');
    const weak = bodyWeak();
    const rows = g ? [['food', 'Mat', mat], ['strength', 'Trening', tr(g.tren)], ['sleep', 'Hvile', tr(g.rest)]] : [];
    return `<section class="card bp">
      <div class="bp-fig">${bodyFig({ sex: state.athlete.sex, view: figView, focus: g ? g.focus : [], mark: Object.fromEntries(Object.entries(weak).filter(([k]) => k !== '_sg')) })}
        <div class="bp-view"><button type="button" data-action="fig-view" data-id="front" aria-pressed="${figView === 'front'}">${esc(tr('Forfra'))}</button><button type="button" data-action="fig-view" data-id="back" aria-pressed="${figView === 'back'}">${esc(tr('Bakfra'))}</button></div></div>
      <div class="bp-plan">${g ? `<small class="muted">${esc(tr('Din samlede plan'))}</small><b class="bp-t">${esc(tr(g.t))}</b>
        ${rows.map(([ic, l, t]) => `<div class="bp-row">${glyph(ic)}<div><b>${esc(tr(l))}</b><span>${esc(t)}</span></div></div>`).join('')}
        ${weak.hjerne ? `<p class="bp-weak">${glyph('alert', 'inl')} ${esc(tr(weak._sg.flags.lowSleep ? 'Lite søvn siste uker. Hjernen og nervesystemet trenger mer hvile.' : weak._sg.flags.stressed ? 'Mye stress siste uker. Hjernen og nervesystemet trenger ro.' : 'Lavt humør siste uker. Ta vare på hodet også.'))}</p>` : ''}
        ${Object.keys(weak).some((k) => k !== 'hjerne' && k !== '_sg') ? `<p class="bp-weak">${glyph('pain', 'inl')} ${esc(tr('Rødt område: skade eller vondt. Tren rundt det og følg opp.'))}</p>` : ''}`
        : `<b class="bp-t">${esc(tr('Hva er målet ditt?'))}</b><p class="muted small">${esc(tr('Velg et mål over. Da viser figuren hvilke deler av kroppen som er viktigst, og appen lager én plan for mat, trening og hvile.'))}</p>`}</div>
    </section>`;
  }
  function vpOverview() {
    const wp = state.athlete.weightPlan;
    if (!(wp && wp.date >= today())) return vpCardHtml(wp);
    vpInit();
    const x = vpCalc();
    if (!x) return vpCardHtml(wp);
    return `<section class="card vp-ov">${vpHead(x)}${x.dir !== 'hold' ? vpCurve(x) : ''}
      <button type="button" class="btn block ghost" data-open-sheet="vektplan">${esc(tr('Åpne vektplanen'))}</button></section>`;
  }
  function compCard() {
    const list = (state.weighIns || []).filter((x) => x.fatPct != null || x.waistCm != null).sort((a, b) => a.date.localeCompare(b.date));
    const h = Number(state.athlete.heightCm) || null;
    if (!list.length) return `<p class="muted small vk-tip">${glyph('bulb', 'inl')} ${esc(tr('Vekten alene viser ikke om du mister fett eller bygger muskler. Legg inn fettprosent eller midjemål når du veier deg, så ser du forskjellen her.'))}</p>`;
    const fats = list.filter((x) => x.fatPct != null), waists = list.filter((x) => x.waistCm != null);
    const lf = fats[fats.length - 1], ff = fats[0], lw = waists[waists.length - 1], fw = waists[0];
    const fm = (x) => x.kg * x.fatPct / 100;
    const ch = (a, b, d, u, inv) => (a != null && b != null && a !== b ? `<i class="${(a < b) !== !!inv ? 'good' : 'bad'}">${a > b ? '+' : '−'}${fmt(Math.abs(a - b), d)}${u}</i>` : '');
    const cells = [];
    if (lf) {
      cells.push([tr('Fett'), `${fmt(lf.fatPct, 1)} %`, ch(lf.fatPct, ff.fatPct, 1, ' %')]);
      cells.push([tr('Fettmasse'), `${fmt(fm(lf), 1)} kg`, ch(Math.round(fm(lf) * 10) / 10, Math.round(fm(ff) * 10) / 10, 1, ' kg')]);
      cells.push([tr('Fettfri masse'), `${fmt(lf.kg - fm(lf), 1)} kg`, ch(Math.round((lf.kg - fm(lf)) * 10) / 10, Math.round((ff.kg - fm(ff)) * 10) / 10, 1, ' kg', true)]);
    }
    if (lw) cells.push([tr('Midje'), `${fmt(lw.waistCm, 0)} cm`, ch(lw.waistCm, fw.waistCm, 0, ' cm')]);
    const ratio = lw && h ? lw.waistCm / h : null;
    return `<section class="card comp"><div class="vk-h"><b>${esc(tr('Kroppssammensetning'))}</b><small class="muted">${esc(tr('siden'))} ${esc(shortDate((ff || fw).date))}</small></div>
      <div class="comp-g">${cells.map(([l, v, c]) => `<div><small>${esc(l)}</small><b>${esc(v)}</b>${c}</div>`).join('')}</div>
      ${ratio ? `<p class="small comp-r">${esc(tr('Midje delt på høyde'))}: <b>${fmt(ratio, 2)}</b> · ${esc(tr(ratio < 0.5 ? 'under 0,5 er bra for helsa' : 'målet er under 0,5'))}</p>` : ''}</section>`;
  }

  // ---------- Vektplan: vei til en målvekt innen en dato ----------
  // Fire faner uten lang scrolling: Mål (vekt og dato), Tempo (tre trygge valg), Hvorfor (energiregnskapet) og Hva og når.
  const VP = { tab: 'mal', target: null, date: null, pace: null };
  const VP_PACE = { rolig: ['Rolig', 'Lett å holde ut. Nesten ingen sult.'], moderat: ['Moderat', 'Godt tempo for de fleste.'], rask: ['Rask', 'Krever mer. Høyst noen uker.'] };
  const VP_TABS = [['mal', 'Mål'], ['tempo', 'Tempo'], ['hvorfor', 'Hvorfor'], ['hva', 'Hva og når']];
  function vpInit() {
    const a = state.athlete;
    const w = latestWeight();
    VP.tab = 'mal';
    const bgd = BODY_GOALS[bodyGoalOf()] || {};
    VP.pace = (a.weightPlan && a.weightPlan.pace) || bgd.pace || null;
    VP.target = a.targetWeightKg != null ? Number(a.targetWeightKg) : w ? Math.round(w + (bgd.dir === 'opp' ? 2 : bgd.dir === 'hold' ? 0 : -3)) : null;
    VP.date = a.weighInDate && a.weighInDate > today() ? a.weighInDate : PC.addDays(today(), 84);
  }
  function vpCalc(pace) {
    const w = latestWeight();
    if (!w || VP.target == null) return null;
    const n = needFor({ goal: 'prestasjon' });
    if (!n) return null;
    const days = VP.date ? Math.max(1, PC.daysBetween(today(), VP.date)) : null;
    return PC.weightPlan({ weightKg: w, targetKg: VP.target, days, maintenance: n.base + n.training, bmr: n.bmr, age: n.age, lowEA: n.lowEA, pace: pace || VP.pace });
  }
  const kgTxt = (v) => fmt(Math.abs(v), Math.abs(v) < 10 && v % 1 ? 1 : v % 1 ? 1 : 0);
  // Vektkurve: planlagt linje uke for uke fram til målet, dato markert.
  function vpCurve(x) {
    const c = x.curve, W = 300, H = 120, L = 34, R = 10, T = 14, B = 22;
    const lo = Math.min(...c, x.targetKg) - 0.5, hi = Math.max(...c, x.targetKg) + 0.5;
    const n = Math.max(1, c.length - 1);
    const X = (i) => L + (W - L - R) * i / n, Y = (v) => T + (H - T - B) * (hi - v) / (hi - lo);
    const pts = c.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const dw = x.days ? Math.min(n, x.days / 7) : null;
    const reach = x.weeks != null ? Math.min(n, x.weeks) : null;
    return `<svg class="vp-curve" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tr('Planlagt vekt uke for uke'))}">
      <line x1="${L}" x2="${W - R}" y1="${Y(x.targetKg)}" y2="${Y(x.targetKg)}" class="vp-goal"/>
      <text x="${L - 4}" y="${Y(x.targetKg) + 3}" text-anchor="end" class="vp-ax">${kgTxt(x.targetKg)}</text>
      <text x="${L - 4}" y="${Y(c[0]) + 3}" text-anchor="end" class="vp-ax">${kgTxt(c[0])}</text>
      ${dw != null ? `<line x1="${X(dw)}" x2="${X(dw)}" y1="${T - 6}" y2="${H - B}" class="vp-date"/><text x="${X(dw)}" y="${H - 6}" text-anchor="${X(dw) > W - 40 ? 'end' : 'middle'}" class="vp-ax">${esc(shortDate(VP.date))}</text>` : ''}
      <polyline points="${pts}" class="vp-line"/>
      ${c.map((v, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${i === 0 ? 4 : 2.2}" class="vp-dot${i === 0 ? ' now' : ''}"/>`).join('')}
      ${reach != null && x.dir !== 'hold' ? `<circle cx="${X(reach).toFixed(1)}" cy="${Y(x.targetKg).toFixed(1)}" r="5" class="vp-hit"/>` : ''}
      <text x="${L}" y="${H - 6}" class="vp-ax">${esc(tr('I dag'))}</text></svg>`;
  }
  function vpHead(x) {
    const word = x.dir === 'ned' ? 'ned' : x.dir === 'opp' ? 'opp' : 'hold';
    const line = x.dir === 'hold' ? tr('Hold vekten') : `${kgTxt(x.weightKg)} → ${kgTxt(x.targetKg)} kg`;
    return `<div class="vp-head">
      <div><small>${esc(tr(word === 'ned' ? 'Ned' : word === 'opp' ? 'Opp' : 'Mål'))} ${x.dir !== 'hold' ? esc(kgTxt(x.diffKg) + ' kg') : ''}</small><b>${esc(line)}</b></div>
      <div class="vp-kcal"><b>${fmt(x.kcal, 0)}</b><small>${esc(tr('kcal per dag'))}</small></div></div>`;
  }
  function vpTabMal(x) {
    const chips = [[28, '4 uker'], [56, '8 uker'], [84, '12 uker'], [112, '16 uker'], [168, '24 uker']];
    const d = PC.daysBetween(today(), VP.date);
    return `<div class="vp-row"><span class="vp-l">${esc(tr('Målvekt'))}</span>
        <div class="vp-step"><button type="button" data-action="vp-kg" data-id="-0.5" aria-label="${esc(tr('Mindre'))}">−</button><b>${esc(kgTxt(VP.target))} kg</b><button type="button" data-action="vp-kg" data-id="0.5" aria-label="${esc(tr('Mer'))}">+</button></div></div>
      <div class="vp-row"><span class="vp-l">${esc(tr('Innen'))}</span>
        <div class="vp-step"><button type="button" data-action="vp-day" data-id="-7" aria-label="${esc(tr('En uke tidligere'))}">‹</button><b>${esc(shortDate(VP.date))}</b><button type="button" data-action="vp-day" data-id="7" aria-label="${esc(tr('En uke senere'))}">›</button></div></div>
      <div class="vp-chips">${chips.map(([n, l]) => `<button type="button" data-action="vp-date" data-id="${n}" aria-pressed="${d === n}">${esc(tr(l))}</button>`).join('')}</div>
      ${vpCurve(x)}
      ${x.tooSoon ? `<p class="vp-warn">${glyph('alert', 'inl')} ${esc(tr('For kort tid til å gjøre det trygt.'))} <button type="button" class="back small" data-action="vp-date" data-id="${x.earliestDays}">${esc(tr('Bruk'))} ${esc(shortDate(PC.addDays(today(), x.earliestDays)))}</button></p>`
        : x.dir !== 'hold' && x.weeks != null ? `<p class="vp-ok">${glyph('ok', 'inl')} ${esc(tr('Med tempoet'))} <b>${esc(tr(VP_PACE[x.pace] ? VP_PACE[x.pace][0] : ''))}</b> ${esc(tr('er du i mål rundt'))} <b>${esc(shortDate(PC.addDays(today(), Math.ceil(x.weeks * 7))).replace(/\.$/, ''))}</b>.</p>` : ''}`;
  }
  function vpTabTempo(x) {
    if (x.dir === 'hold') return `<p class="vp-plain">${esc(tr('Målet er så nær vekten din at du bare trenger å holde den. Spis omtrent like mye som kroppen bruker.'))}</p>`;
    const max = Math.max(x.paces.rask.pct, x.needPct || 0, 1);
    const need = x.needPct;
    return `<div class="vp-paces">${['rolig', 'moderat', 'rask'].map((k) => {
        const p = x.paces[k];
        const ok = x.days == null || p.days <= x.days;
        return `<button type="button" class="vp-pace${x.pace === k ? ' on' : ''}" data-action="vp-pace" data-id="${k}" aria-pressed="${x.pace === k}">
          <span class="vp-bars" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i <= ['rolig', 'moderat', 'rask'].indexOf(k) ? 'f' : ''}"></i>`).join('')}</span>
          <b>${esc(tr(VP_PACE[k][0]))}</b>
          <span class="vp-pk">${fmt(p.kgWeek, 2)} kg</span><small>${esc(tr('per uke'))}</small>
          <span class="vp-pc">${fmt(p.kcal, 0)} kcal</span>
          <small class="${ok ? 'ok' : 'no'}">${esc(ok ? tr('Rekker datoen') : tr('Klar') + ' ' + shortDate(PC.addDays(today(), p.days)))}</small></button>`;
      }).join('')}</div>
      <p class="vp-plain">${esc(tr(VP_PACE[x.pace] ? VP_PACE[x.pace][1] : ''))}</p>
      <div class="vp-meter" aria-hidden="true"><div class="vp-mz"><i style="width:${(x.paces.rolig.pct / max * 100).toFixed(0)}%"></i><i style="width:${((x.paces.rask.pct - x.paces.rolig.pct) / max * 100).toFixed(0)}%"></i></div>
        ${need != null ? `<span class="vp-need${x.tooSoon ? ' over' : ''}" style="left:${Math.min(100, need / max * 100).toFixed(0)}%"></span>` : ''}</div>
      <p class="muted small vp-legend">${need != null ? `${esc(tr('Datoen krever'))} <b>${fmt(x.needKgWeek, 2)} kg</b> ${esc(tr('per uke'))} (${fmt(x.needPct, 1)} %). ` : ''}${esc(tr(x.dir === 'ned' ? 'Trygg sone er opptil ca. 1 % av kroppsvekten per uke.' : 'Rolig vektøkning gir mer muskler og mindre fett.'))}</p>`;
  }
  function vpTabWhy(x) {
    const keep = x.maintenance, k = x.kcal;
    const max = Math.max(keep, k);
    const gap = Math.abs(k - keep);
    const lines = x.blocked ? [
      ['alert', x.blocked === 'ung' ? 'Under 18 år bruker kroppen energi på å vokse. Derfor gir planen ikke underskudd. Snakk med lege eller ernæringsfysiolog først.' : 'Svarene i kartleggingen tyder på at kroppen får for lite energi nå. Planen holder derfor energien oppe. Snakk gjerne med lege eller ernæringsfysiolog.'],
    ] : x.dir === 'ned' ? [
      ['scale', `Kroppen bruker ca. ${fmt(keep, 0)} kcal om dagen. Spiser du ${fmt(k, 0)}, henter kroppen de siste ${fmt(gap, 0)} fra lagrene sine.`],
      ['target', `1 kg kroppsfett er ca. 7700 kcal. ${fmt(gap, 0)} kcal × 7 dager ≈ ${fmt(gap * 7 / 7700, 2)} kg per uke.`],
      ['strength', `Mye protein (${fmt(x.protPerKg, 1)} g per kg) og styrketrening gjør at du mister fett, ikke muskler.`],
      ['battery', `Aldri under ca. ${fmt(x.floor, 0)} kcal. Da får hjernen, hormonene og treningen nok energi.`],
    ] : x.dir === 'opp' ? [
      ['scale', `Kroppen bruker ca. ${fmt(keep, 0)} kcal om dagen. ${fmt(gap, 0)} kcal ekstra gir byggesteiner til nye muskler.`],
      ['strength', 'Styrketrening bestemmer hvor vekten havner. Uten trening blir mer av den til fett.'],
      ['trend', 'Litt overskudd hver dag er bedre enn mye. Kroppen klarer bare å bygge noen hundre gram muskler i måneden.'],
    ] : [['scale', `Kroppen bruker ca. ${fmt(keep, 0)} kcal om dagen. Spis omtrent så mye, så holder du vekten.`]];
    return `<div class="vp-energy">
        <div class="vp-eb"><span>${esc(tr('Kroppen bruker'))}</span><div class="vp-tr"><i style="width:${(keep / max * 100).toFixed(0)}%"><b>${fmt(keep, 0)}</b></i></div></div>
        <div class="vp-eb plan ${x.dir}"><span>${esc(tr('Du spiser'))}</span><div class="vp-tr"><i style="width:${(k / max * 100).toFixed(0)}%"><b>${fmt(k, 0)}</b></i>${gap && x.dir === 'ned' ? `<em style="width:${(gap / max * 100).toFixed(0)}%">−${fmt(gap, 0)}</em>` : ''}</div></div></div>
      <ul class="vp-why">${lines.map(([g, t]) => `<li>${glyph(g)}<span>${esc(tr(t))}</span></li>`).join('')}</ul>`;
  }
  function vpTabWhat(x) {
    const tot = x.prot * 4 + x.carb * 4 + x.fat * 9 || 1;
    const M = [['prot', 'Protein', x.prot, 4, 'Kylling, fisk, egg, kvarg, bønner'], ['carb', 'Karbohydrater', x.carb, 4, 'Havre, ris, poteter, brød, frukt'], ['fat', 'Fett', x.fat, 9, 'Olivenolje, nøtter, avokado, laks']];
    const meals = [['07', 'Frokost', 0.25, 0.25], ['12', 'Lunsj', 0.25, 0.25], ['15', 'Før trening', 0.1, 0.1], ['18', 'Etter trening', 0.25, 0.25], ['21', 'Kvelds', 0.15, 0.15]];
    return `<div class="vp-mac">${M.map(([k, , g, f]) => `<i class="m-${k}" style="width:${(g * f / tot * 100).toFixed(1)}%"></i>`).join('')}</div>
      <div class="vp-macl">${M.map(([k, l, g, , ex]) => `<div class="m-${k}"><b>${fmt(g, 0)} g</b><span>${esc(tr(l))}</span><small>${esc(tr(ex))}</small></div>`).join('')}</div>
      <p class="vp-sub">${esc(tr('En treningsdag'))}</p>
      <ol class="vp-day">${meals.map(([h, l, f, pf]) => `<li><span class="vp-t">${h}</span><b>${esc(tr(l))}</b><span>${fmt(Math.round(x.kcal * f / 10) * 10, 0)} kcal · ${fmt(Math.round(x.prot * pf), 0)} g ${esc(tr('protein'))}</span></li>`).join('')}</ol>
      <p class="muted small" style="margin:6px 0 0">${esc(tr('Hviledag: litt mindre karbohydrater, samme protein. Før trening: lett mat med karbohydrater. Etter: protein og karbohydrater innen et par timer.'))}</p>`;
  }
  function vpInner() {
    const w = latestWeight();
    if (!w) return `<div class="vp-empty">${glyph('scale')}<p>${esc(tr('Skriv inn vekten din først, så lager appen planen.'))}</p>
      <div class="field" style="margin:0"><span>${esc(tr('Vekt (kg)'))}</span><input id="vp-w" type="text" inputmode="decimal" autocomplete="off" placeholder="70"></div>
      <button type="button" class="btn block" data-action="vp-w" style="margin-top:10px">${esc(tr('Fortsett'))}</button></div>`;
    const x = vpCalc();
    if (!x) return `<p class="muted">${esc(tr('Fyll ut profilen, så regner appen ut planen.'))}</p>`;
    const body = VP.tab === 'tempo' ? vpTabTempo(x) : VP.tab === 'hvorfor' ? vpTabWhy(x) : VP.tab === 'hva' ? vpTabWhat(x) : vpTabMal(x);
    const coach = !!coachFoodGoal();
    return `${vpHead(x)}
      <div class="vp-tabs" role="tablist">${VP_TABS.map(([k, l]) => `<button type="button" role="tab" data-action="vp-tab" data-id="${k}" aria-selected="${VP.tab === k}">${esc(tr(l))}</button>`).join('')}</div>
      <div class="vp-panel" role="tabpanel">${body}</div>
      <button type="button" class="btn block" data-action="vp-apply">${esc(tr(coach ? 'Lagre mål og dato' : 'Bruk planen'))}</button>
      ${coach ? `<p class="muted small" style="margin:6px 0 0">${esc(tr('Treneren setter dagsmålet ditt. Planen lagrer målvekt og dato, og treneren ser den.'))}</p>` : ''}`;
  }
  function vpCardHtml(wp) {
    const on = wp && wp.date >= today();
    return `<button type="button" class="card tap vp-card" data-open-sheet="vektplan">
      <span class="vp-ci">${glyph('target')}</span>
      <span><b>${esc(tr(on ? 'Din vektplan' : 'Lag en vektplan'))}</b>
      <small class="muted">${on ? `${esc(kgTxt(wp.startKg))} → ${esc(kgTxt(wp.targetKg))} kg · ${esc(shortDate(wp.date))} · ${fmt(wp.kcal, 0)} kcal` : esc(tr('Velg målvekt og dato. Appen viser trygt tempo, hvor mye du skal spise og når.'))}</small></span>
      <span class="chev" aria-hidden="true">›</span></button>`;
  }
  function vpPaint() { const el = $('#vp'); if (el) el.innerHTML = vpInner(); }
  function vpAction(action, id) {
    if (action === 'vp-tab') VP.tab = id;
    else if (action === 'vp-kg') VP.target = Math.max(30, Math.min(250, Math.round((VP.target + Number(id)) * 2) / 2));
    else if (action === 'vp-day') { const d = PC.addDays(VP.date, Number(id)); if (d > today()) VP.date = d; }
    else if (action === 'vp-date') VP.date = PC.addDays(today(), Number(id));
    else if (action === 'vp-pace') VP.pace = id;
    else if (action === 'vp-w') {
      const el = $('#vp-w');
      const v = el ? numOrNull(String(el.value).replace(',', '.')) : null;
      if (!(v >= 30 && v <= 250)) { toast(tr('Skriv inn en vekt mellom 30 og 250 kg'), true); return; }
      state.athlete.weightKg = v; state.athlete.weightAt = today();
      if (VP.target == null) VP.target = Math.round(v - 3);
      touch();
    } else if (action === 'vp-apply') {
      const x = vpCalc();
      if (!x) return;
      const a = state.athlete;
      a.targetWeightKg = x.targetKg;
      a.weighInDate = VP.date;
      a.weightPlan = { pace: x.pace, start: today(), startKg: x.weightKg, targetKg: x.targetKg, date: VP.date, kcal: x.kcal };
      if (!coachFoodGoal()) a.foodGoal = { kcal: x.kcal, prot: x.prot, carb: x.carb, fat: x.fat, note: 'Vektplan' };
      if (x.dir === 'ned' && a.goal !== 'vektned' && a.goal !== 'vektklasse') a.goal = 'vektned';
      touch();
      closeSheet();
      render();
      toast(`${tr('Vektplanen er lagret')} · ${fmt(x.kcal, 0)} kcal`);
      return;
    }
    vpPaint();
  }

  function fgWeight() {
    const el = $('#fg-w');
    if (!el) return null;
    const v = numOrNull(String(el.value).replace(',', '.'));
    return v != null && v >= 30 && v <= 250 ? v : null;
  }

  function foodEntrySheet(x) {
    return `<form data-form="food-edit" novalidate>
      <input type="hidden" name="id" value="${esc(x.id)}">
      <p class="muted small" style="margin-top:-6px">${esc(x.brand ? x.brand + ' · ' : '')}${esc(SOURCE_TEXT[x.source] || '')} · ${kcalText(Food.itemFor(x))}</p>
      ${amountFieldHtml(Food.itemFor(x), x.grams, x.amt)}
      <div id="food-prev">${foodPreviewHtml(x, x.grams)}</div>
      <div class="field"><span>Måltid</span><select name="meal">${optionHtml(PC.MEALS, x.meal)}</select></div>
      ${foodInsightsHtml(x.n, x.grams, x.proc)}
      <details class="ndetails"><summary><span>Næringsstoffer i denne mengden</span><span class="chev" aria-hidden="true">›</span></summary>${nutrientTableHtml(PC.foodAmount(x))}</details>
      <button class="btn block" type="submit">Lagre</button>
      <button type="button" class="btn block ghost" style="margin-top:10px" data-action="food-again" data-id="${esc(x.id)}">Legg til igjen i dag</button>
      <button type="button" class="btn block danger" style="margin-top:10px" data-action="food-del" data-id="${esc(x.id)}">Fjern</button></form>`;
  }

  // Strekkoden i en QR-kode: rene tall, eller GS1 Digital Link (…/01/<GTIN>).
  function barcodeFrom(text) {
    const s = String(text || '').trim();
    if (/^\d{8,14}$/.test(s)) return s;
    const m = /\/01\/(\d{8,14})(?:[/?#]|$)/.exec(s) || /^\(?01\)?(\d{14})/.exec(s);
    if (m) return m[1].replace(/^0+(?=\d{13}$)/, '');
    return null;
  }

  // Kameraskanner: BarcodeDetector der nettleseren har det (Android/Chrome), ellers ZXing (lastes ved behov).
  const Scanner = {
    stream: null,
    timer: null,
    busy: false,
    async open() {
      const root = document.createElement('div');
      root.className = 'scanner';
      root.id = 'scanner';
      root.innerHTML = `<video playsinline muted autoplay></video><div class="scan-frame"><i></i></div>
        <div class="scan-top"><button class="iconbtn" data-action="scan-close" aria-label="Lukk">✕</button></div>
        <div class="scan-bottom"><p id="scan-msg">Hold strekkoden eller QR-koden inne i rammen</p>
          <form data-form="scan-code" class="scan-manual" novalidate><input type="text" name="code" inputmode="numeric" pattern="[0-9]*" placeholder="Eller skriv inn tallene under strekkoden" autocomplete="off"><button class="btn small" type="submit">Søk</button></form></div>`;
      document.body.appendChild(root);
      const msg = (t) => { const m = $('#scan-msg'); if (m) m.textContent = t; };
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg('Kameraet er ikke tilgjengelig her. Skriv inn tallene under strekkoden.'); return; }
      try {
        Scanner.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      } catch (e) {
        msg(e && e.name === 'NotAllowedError'
          ? 'Appen har ikke tilgang til kameraet. Gi tilgang i innstillingene på telefonen, eller skriv inn tallene.'
          : 'Fikk ikke startet kameraet. Skriv inn tallene under strekkoden.');
        return;
      }
      if (!$('#scanner')) { Scanner.stop(); return; }
      const video = root.querySelector('video');
      video.srcObject = Scanner.stream;
      await video.play().catch(() => {});
      let detect;
      try { detect = await Scanner.detector(); } catch (e) { msg('Skanneren kunne ikke lastes. Skriv inn tallene under strekkoden.'); return; }
      const loop = async () => {
        if (!Scanner.stream) return;
        if (!Scanner.busy && video.readyState >= 2) {
          Scanner.busy = true;
          const text = await detect(video).catch(() => null);
          Scanner.busy = false;
          if (text && Scanner.stream) {
            const code = barcodeFrom(text);
            if (code) { if (navigator.vibrate) navigator.vibrate(40); Scanner.found(code); return; }
            msg('Fant en kode, men den er ikke en strekkode for mat. Prøv strekkoden på pakken.');
          }
        }
        Scanner.timer = setTimeout(loop, 180);
      };
      loop();
    },
    async detector() {
      if ('BarcodeDetector' in window) {
        const want = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code'];
        const have = await window.BarcodeDetector.getSupportedFormats().catch(() => []);
        const formats = want.filter((f) => have.includes(f));
        if (formats.includes('ean_13')) {
          const bd = new window.BarcodeDetector({ formats });
          return async (video) => { const r = await bd.detect(video); return r[0] ? r[0].rawValue : null; };
        }
      }
      if (!window.ZXing) {
        await new Promise((ok, fail) => {
          const s = document.createElement('script');
          s.src = 'vendor/zxing.min.js';
          s.onload = ok;
          s.onerror = fail;
          document.head.appendChild(s);
        });
      }
      const Z = window.ZXing;
      const hints = new Map();
      hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E, Z.BarcodeFormat.QR_CODE]);
      hints.set(Z.DecodeHintType.TRY_HARDER, true);
      const reader = new Z.MultiFormatReader();
      reader.setHints(hints);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      return async (video) => {
        // Midten av bildet, der rammen er. Mindre bilde gir raskere avlesning.
        const vw = video.videoWidth, vh = video.videoHeight;
        if (!vw || !vh) return null;
        const cw = Math.round(vw * 0.8), ch = Math.round(vh * 0.6);
        const scale = Math.min(1, 900 / cw);
        canvas.width = Math.round(cw * scale);
        canvas.height = Math.round(ch * scale);
        ctx.drawImage(video, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, canvas.width, canvas.height);
        try {
          const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas)));
          return reader.decodeWithState(bmp).getText();
        } catch (e) {
          return null;
        } finally {
          reader.reset();
        }
      };
    },
    stop() {
      clearTimeout(Scanner.timer);
      if (Scanner.stream) Scanner.stream.getTracks().forEach((t) => t.stop());
      Scanner.stream = null;
      Scanner.busy = false;
    },
    close() {
      Scanner.stop();
      const el = $('#scanner');
      if (el) el.remove();
    },
    async found(code) {
      Scanner.stop();
      const m = $('#scan-msg');
      if (m) m.textContent = `Slår opp ${code}…`;
      try {
        const item = await Food.barcode(code);
        Scanner.close();
        Food.pick = item;
        openSheet('food-amount');
      } catch (e) {
        Scanner.close();
        toast(e.status === 404 ? 'Fant ikke varen. Søk på navnet i stedet.' : e.message, true);
        openSheet('food-search');
      }
    },
  };

  const VIEWS = { start: () => viewCoachStart(), hjem: () => (isParentOnly() ? viewParentHome() : viewHjem()), plan: () => (sub === 'ukestruktur' && !isFollower() ? viewUkestruktur() : viewPlan()), innsjekk: viewInnsjekk, okter: viewOkter, mer: viewMer };

