  // ---------- Ukeplan ----------
  // Planlagte økter, måltider, restitusjon og kommentarer, vist som en ukekalender.
  // Innlogget: lagres på serveren (treneren kan legge inn). Lokal modus: i state.plan på enheten.
  const PLAN_KINDS = {
    trening: { label: 'Trening', color: 'var(--accent)', icon: '<path d="M6.5 7v10M17.5 7v10M3.8 9.5v5M20.2 9.5v5M6.5 12h11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' },
    maltid: { label: 'Måltid', color: 'var(--green)', icon: '<path d="M7.5 3.5v17M5 3.5v4.5a2.5 2.5 0 0 0 5 0V3.5M16.5 20.5v-17c-2.3 1.3-3.3 4-3.3 7.5h3.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' },
    restitusjon: { label: 'Restitusjon', color: 'var(--indigo)', icon: '<path d="M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5a6.2 6.2 0 0 0 10.1 10.1z" fill="currentColor"/>' },
    notat: { label: 'Kommentar', color: 'var(--grey)', icon: '<path d="M4.5 5.5h15v10.5h-9l-4.5 3.8V16H4.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' },
  };
  const PLAN_PRESETS = {
    trening: [],
    maltid: ['Frokost', 'Lunsj', 'Mellommåltid', 'Middag', 'Kveldsmat', 'Før trening', 'Etter trening'],
    restitusjon: ['Tøying', 'Mobilitet', 'Foam roller', 'Massasje', 'Isbad', 'Badstue', 'Rolig jogg', 'Hviledag', 'Søvn 9 t'],
    notat: ['Fokus denne uken', 'Husk', 'Beskjed fra treneren'],
  };
  const PLAN_DETAILS_HINT = {
    trening: 'Øvelser, sett × reps, pauser…',
    maltid: 'Hva skal spises, mengde, makro…',
    restitusjon: 'Hva og hvor lenge…',
    notat: 'Kommentar eller beskjed…',
  };
  const DAY_NAMES = ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag', 'Søndag'];
  // Treningsikoner: manual for styrke, og en figur i bevegelse for resten (løp, hopp, boksing …).
  const ST = 'fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"';
  const TRAIN_ICONS = {
    vekt: `<g transform="rotate(-35 12 12)"><path d="M8 12h8" ${ST} stroke-width="2.4"/><rect x="4.6" y="6.6" width="3.6" height="10.8" rx="1.3" fill="currentColor"/><rect x="15.8" y="6.6" width="3.6" height="10.8" rx="1.3" fill="currentColor"/><rect x="2" y="9.2" width="2.8" height="5.6" rx="1" fill="currentColor"/><rect x="19.2" y="9.2" width="2.8" height="5.6" rx="1" fill="currentColor"/></g>`,
    lop: `<circle cx="15.2" cy="4.4" r="2.1" fill="currentColor"/><path d="M13.6 8.2 11 13.8M7.6 10.2l3.4-1.9 3 .9 2.4 2.6M11 13.8l3.2 2.6-1 4.4M11 13.8l-2.8 2.4-3.6-.3" ${ST}/>`,
    hopp: `<circle cx="12" cy="4.6" r="2.1" fill="currentColor"/><path d="M12 8.2v5.4M6.8 4.6 12 9.4l5.2-4.8M12 13.6l-4 4.6M12 13.6l4 4.6M8.5 21.8h7" ${ST}/>`,
    boks: `<circle cx="6.2" cy="4.6" r="2.1" fill="currentColor"/><path d="M7 8.4l2 5.4M7.6 9.6l3.2.6.4-2.6M7.4 10.2 4.8 12l-.6-2.6M9 13.8l-.4 7.4M9 13.8l12-4.6" ${ST}/>`,
    sykkel: `<circle cx="6" cy="16" r="3.6" ${ST}/><circle cx="18" cy="16" r="3.6" ${ST}/><path d="M6 16l3.6-6.4h5.6L18 16M9.6 9.6 12 16h-6M15.2 9.6l-1-2.6h-2" ${ST}/><circle cx="15.6" cy="4.2" r="1.8" fill="currentColor"/>`,
    svom: `<circle cx="17.5" cy="8.2" r="2.1" fill="currentColor"/><path d="M3.5 12.5 8 8.6l4.2 2.6 3.2-.4M2.5 17.5c1.9 0 1.9-1.4 3.8-1.4s1.9 1.4 3.8 1.4 1.9-1.4 3.8-1.4 1.9 1.4 3.8 1.4 1.9-1.4 3.8-1.4" ${ST}/>`,
    ball: `<circle cx="12" cy="12" r="8.6" ${ST}/><path d="m12 8.2 3.4 2.5-1.3 4h-4.2l-1.3-4zM12 8.2V3.4M15.4 10.7l4.4-1.4M14.1 14.7l2.7 3.9M9.9 14.7l-2.7 3.9M8.6 10.7l-4.4-1.4" ${ST} stroke-width="1.7"/>`,
    racket: `<ellipse cx="14.5" cy="9" rx="5.2" ry="6" transform="rotate(40 14.5 9)" ${ST}/><path d="M10.6 13.4 4 20M12 6.4l5.4 5.4M10.6 9.4l3.8 3.8" ${ST} stroke-width="1.5"/><circle cx="5.4" cy="5.6" r="1.8" fill="currentColor"/>`,
    toy: `<circle cx="9.4" cy="6.6" r="2.1" fill="currentColor"/><path d="M4.6 17.6 8.8 10.2M8.8 10.4l5 2.6 4.6 1.6M4.6 17.6h14.2l.8-3.4M2.8 21h18.4" ${ST}/>`,
  };
  const RX = [
    ['boks', /boks|sparr|mitts|pads|sekk|kick|mma|bryt|judo|karate|taekwon|jiu|muay|kampsport/],
    ['sykkel', /sykk|spinning|ftp|watt|landevei|terreng/],
    ['svom', /svøm|swim|crawl|bryst ?svøm/],
    ['racket', /tennis|padel|badminton|squash|bordtennis|racket/],
    ['hopp', /hopp|plyo|spenst|cmj|spretth/],
    ['toy', /tøy|mobilit|yoga|stretch|foam/],
    ['lop', /løp|jogg|sprint|intervall|4x4|terskel|langtur|\d+ ?km|cooper|yo-?yo/],
    ['vekt', /styrke|knebøy|markløft|benk|press|vekt|1rm|gym|manual|kettlebell/],
    ['ball', /fotball|håndball|basket|volley|innebandy|hockey|bandy|ballspill|spill ?form|rugby/],
  ];
  function planSportKind() {
    if (Plan.athleteId && me && Plan.athleteId !== me.id) {
      const f = (followed || []).find((x) => x.athleteId === Plan.athleteId);
      return (f && f.summary && f.summary.sportKind) || null;
    }
    return sportOf().kind;
  }
  function trainIconKey(x, sk) {
    const t = String((x && x.title) || '').toLowerCase();
    for (const [k, re] of RX) if (re.test(t)) return k;
    const own = sk === 'kamp' ? 'boks' : sk === 'lag' ? 'ball' : sk === 'racket' ? 'racket' : sk === 'styrke' ? 'vekt' : null;
    if (/kamp|match|konkurranse|turnering|cup|stevne|trening med laget|lagtrening/.test(t)) return own || 'lop';
    if (x && Array.isArray(x.exercises) && x.exercises.some((e) => e && e.p === 'run')) return 'lop';
    switch (x && x.sessionType) {
      case 'kraft': return 'hopp';
      case 'kondisjon': return sk === 'kamp' ? 'boks' : 'lop';
      case 'teknikk': case 'sparring': case 'kamp': return own || 'lop';
      case 'restitusjon': return 'toy';
      default: return 'vekt';
    }
  }
  const kindIcon = (k, cls, x) => {
    const icon = k === 'trening' && x ? TRAIN_ICONS[trainIconKey(x, planSportKind())] : (PLAN_KINDS[k] || PLAN_KINDS.notat).icon;
    return `<span class="pk ${cls || ''}" style="background:${PLAN_KINDS[k] ? PLAN_KINDS[k].color : 'var(--grey)'}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></span>`;
  };

  function isoWeek(key) {
    const d = new Date(key + 'T12:00:00');
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - y) / 864e5 + 1) / 7);
  }
  const shortDate = (key, opts) => new Date(key + 'T12:00:00').toLocaleDateString(LOC, opts || { day: 'numeric', month: 'short' });

  const Plan = {
    week: null,          // mandag i uken som vises
    athleteId: null,     // null = egen plan; ellers utøveren en trener/følger ser på
    items: [],
    canWrite: true,
    loadedKey: null,
    loading: null,
    error: null,
    reset() { this.items = []; this.loadedKey = null; this.athleteId = null; this.error = null; },
    local() { return !token; },
    base() { return this.athleteId ? `/api/athletes/${this.athleteId}/plan` : '/api/plan'; },
    key() { return `${token ? 'srv' : 'local'}:${this.athleteId || 'me'}:${this.week}`; },
    range() { return [this.week, PC.addDays(this.week, 6)]; },
    mine(x) { return this.local() || (me && x.createdBy === me.id); },
    // Utøveren kan slette alt i egen plan; trenere bare det de selv har lagt inn.
    canDelete(x) { return this.canWrite && (this.local() || !this.athleteId || this.mine(x)); },
    ensure() {
      if (!this.week) this.week = weekStartOf(today());
      if (isFollower() && !this.athleteId) {
        const first = (followed || []).find((f) => !f.locked);
        if (!first) return;
        this.athleteId = first.athleteId;
      }
      if (this.loadedKey !== this.key() && !this.loading) this.load();
    },
    async load() {
      const key = this.key();
      const [from, to] = this.range();
      if (this.local()) {
        this.items = (state.plan || []).filter((x) => x.date >= from && x.date <= to);
        this.canWrite = true;
        this.loadedKey = key;
        return;
      }
      this.loading = (async () => {
        try {
          if (!this.athleteId) await this.migrate();
          const r = await api('GET', `${this.base()}?from=${from}&to=${to}`);
          if (key !== this.key()) return;
          this.items = r.items;
          this.canWrite = r.canWrite;
          this.error = null;
        } catch (e) {
          this.error = e.status === 0 ? 'Ingen nettforbindelse' : e.message;
          this.items = [];
        }
        this.loadedKey = key;
      })();
      await this.loading;
      this.loading = null;
      render();
    },
    // Planpunkter laget i lokal modus flyttes til kontoen ved første innlogging.
    async migrate() {
      const local = (state.plan || []).slice();
      if (!local.length || isFollower()) return;
      for (let i = 0; i < local.length; i += 60) {
        await api('POST', '/api/plan', { items: local.slice(i, i + 60).map((x) => this.clean(x)) });
      }
      state.plan = [];
      touch();
    },
    clean(x) {
      const o = {};
      for (const k of ['date', 'kind', 'time', 'title', 'details', 'minutes', 'rpe', 'sessionType', 'exercises']) if (x[k] != null) o[k] = x[k];
      return o;
    },
    all() { return this.items; },
    day(key) {
      return this.items.filter((x) => x.date === key)
        .sort((a, b) => (a.time || '99').localeCompare(b.time || '99') || (a.createdAt || 0) - (b.createdAt || 0));
    },
    find(id) {
      return this.items.find((x) => x.id === id) || (this.backlog || []).find((x) => x.id === id)
        || Object.values(WeekPlans.cache).flatMap((l) => l || []).find((x) => x.id === id);
    },
    // Avkryssede treningsøkter de siste 60 dagene som mangler tid eller intensitet (feeden og belastningen trenger begge).
    backlog: null,
    backlogLoading: false,
    async loadBacklog() {
      if (this.backlog || this.backlogLoading || this.local() || isFollower() || this.athleteId || !token) return;
      this.backlogLoading = true;
      try {
        const t = today();
        const r = await api('GET', `/api/plan?from=${PC.addDays(t, -60)}&to=${t}`);
        this.backlog = (r.items || []).filter((x) => x.kind === 'trening' && x.done && !x.missed && !x.sessionId
          && (!(x.doneMinutes || x.minutes) || (x.doneRpe == null && x.rpe == null))).sort((a, b) => b.date.localeCompare(a.date));
        if (this.backlog.length && tab === 'plan') render();
      } catch (e) { this.backlog = []; } finally { this.backlogLoading = false; }
    },
    async add(list) {
      if (this.local()) {
        const now = Date.now();
        const made = list.map((x) => Object.assign({ id: uid(), time: '', details: '', minutes: null, rpe: null, sessionType: null,
          done: false, doneAt: null, athleteNote: '', sessionId: null, createdBy: 'local', createdByName: '', createdAt: now, updatedAt: now }, this.clean(x)));
        state.plan = (state.plan || []).concat(made);
        touch();
        this.loadedKey = null;
        return made;
      }
      const r = await api('POST', this.base(), { items: list });
      this.loadedKey = null;
      return r.items;
    },
    async update(id, patch) {
      if (this.local()) {
        const x = (state.plan || []).find((y) => y.id === id);
        if (!x) return null;
        Object.assign(x, patch, { updatedAt: Date.now() });
        if ('done' in patch) x.doneAt = patch.done ? Date.now() : null;
        touch();
        this.loadedKey = null;
        return x;
      }
      const r = await api('PATCH', `${this.base()}/${id}`, patch);
      const i = this.items.findIndex((y) => y.id === id);
      if (i >= 0) this.items[i] = r.item;
      if (this.backlog) { const j = this.backlog.findIndex((y) => y.id === id); if (j >= 0) this.backlog[j] = r.item; }
      if ('done' in patch && !this.athleteId) Social.stale();
      return r.item;
    },
    async remove(id) {
      if (this.local()) {
        state.plan = (state.plan || []).filter((y) => y.id !== id);
        touch();
      } else {
        await api('DELETE', `${this.base()}/${id}`);
      }
      this.items = this.items.filter((y) => y.id !== id);
      this.loadedKey = null;
    },
    // Kopierer ukens punkter `weeks` uker frem (uten avkrysning og kommentarer).
    async copyWeek(weeks) {
      const list = this.items.map((x) => Object.assign(this.clean(x), { date: PC.addDays(x.date, 7 * weeks) }));
      if (!list.length) return 0;
      for (let i = 0; i < list.length; i += 60) await this.add(list.slice(i, i + 60));
      return list.length;
    },
    stats() {
      const t = this.items.filter((x) => x.kind === 'trening');
      return {
        total: this.items.length,
        done: this.items.filter((x) => x.done && !x.missed).length,
        sessions: t.length,
        minutes: t.reduce((a, x) => a + (x.minutes || 0), 0),
        load: t.reduce((a, x) => a + (x.minutes || 0) * (x.rpe || 0), 0),
      };
    },
  };

  // Én uke, én sannhet (G2): utøverens egen plan for en hvilken som helst uke. Ukestrukturen, «Denne uka» på
  // Oppfølging og dagens råd leser herfra, så de viser de samme øktene som Plan. null betyr ukjent (henter eller feil).
  const WeekPlans = {
    cache: {}, busy: {},
    get(mon) {
      if (isFollower()) return null;
      const to = PC.addDays(mon, 6);
      if (Plan.local()) return (state.plan || []).filter((x) => x.date >= mon && x.date <= to);
      if (!Plan.athleteId && Plan.week === mon && Plan.loadedKey === Plan.key() && !Plan.error) return Plan.items;
      if (Object.prototype.hasOwnProperty.call(this.cache, mon)) return this.cache[mon];
      if (!this.busy[mon]) {
        this.busy[mon] = api('GET', `/api/plan?from=${mon}&to=${to}`)
          .then((r) => { this.cache[mon] = r.items || []; render(); })
          .catch(() => { this.cache[mon] = null; })
          .finally(() => { delete this.busy[mon]; });
      }
      return null;
    },
    clear() { this.cache = {}; },
  };
  // Endres planen, hentes ukene på nytt neste gang de vises.
  for (const m of ['load', 'add', 'update', 'remove', 'copyWeek']) {
    const f = Plan[m];
    Plan[m] = function () { WeekPlans.clear(); return f.apply(this, arguments); };
  }

  function planMeta(x) {
    const parts = [];
    if (x.time) parts.push(x.time);
    if (x.kind === 'trening' && x.sessionType) parts.push(SESSION_TYPES[x.sessionType] || x.sessionType);
    if (x.minutes) parts.push(`${x.minutes} min`);
    else if (x.kind === 'trening' && PC.estimateMinutes(x.exercises)) parts.push(`ca. ${PC.estimateMinutes(x.exercises)} min`);
    if (x.kind === 'trening' && x.rpe != null) parts.push(intWord(x.rpe));
    if (exCount(x.exercises)) parts.push(`${exCount(x.exercises)} øvelser`);
    if (!Plan.local() && x.createdByRole === 'coach' && !(me && x.createdBy === me.id)) parts.push(`fra ${x.createdByName}`);
    return parts.join(' · ');
  }

  // Forebygging fra kartleggingen (#36): ukestrukturen fordeler områdene (svake områder og tidligere skader) på
  // planens økter, to økter per område. Bare for egen plan; treneren ser det i utøverens ukestruktur.
  const PrehabMemo = { key: null, map: null };
  function planPrehab(x) {
    if (!x || x.kind !== 'trening' || x.done || Plan.athleteId || isFollower()) return null;
    const focus = state.profile && state.profile.focus;
    if (!focus) return null;
    const mon = weekStartOf(x.date);
    const wk = WeekPlans.get(mon);
    if (!wk) return null;
    const key = `${mon}|${wk.map((y) => y.id + (y.done ? 1 : 0) + y.date + (y.rpe || '')).join(',')}|${JSON.stringify(focus)}`;
    if (PrehabMemo.key !== key) {
      let map = {};
      try { map = wsCompute(mon).prehabByPlan || {}; } catch (e) { map = {}; }
      PrehabMemo.key = key; PrehabMemo.map = map;
    }
    return PrehabMemo.map[x.id] || null;
  }
  const prehabLine = (ph) => `${tr('Forebygging etterpå, 10 min')}: ${ph.map((f) => tr(f.name)).join(', ')}`;
  function planItemHtml(x) {
    const ph = planPrehab(x);
    const canTick = Plan.canWrite && !isFollower();
    const k = PLAN_KINDS[x.kind] || PLAN_KINDS.notat;
    const drag = Plan.canWrite && Plan.mine(x) && !(isFollower() && !Plan.athleteId);
    return `<div class="pitem ${x.done ? 'done' : ''}${x.missed ? ' missed' : ''}"${drag ? ` data-drag="${esc(x.id)}"` : ''}>
      ${canTick ? `<button class="pcheck" data-action="plan-toggle" data-id="${esc(x.id)}" aria-pressed="${x.done}" aria-label="${x.done ? 'Marker som ikke gjort' : 'Marker som gjort'}" style="--kc:${k.color}"></button>`
        : `<span class="pcheck ro" aria-hidden="true" style="--kc:${k.color}" ${x.done ? 'data-on' : ''}></span>`}
      <button class="pbody" data-open-sheet="plan-item" data-id="${esc(x.id)}">
        ${kindIcon(x.kind, '', x)}
        <span class="ptext"><span class="t">${esc(x.title)}</span>
          ${x.missed ? `<span class="s pmiss">${esc(tr('Ikke fullført'))}</span>` : planMeta(x) ? `<span class="s">${esc(planMeta(x))}</span>` : ''}
          ${x.details ? `<span class="d">${esc(x.details)}</span>` : ''}
          ${ph ? `<span class="s pph">${glyph('shield', 'inl')} ${esc(prehabLine(ph))}</span>` : ''}
          ${x.athleteNote ? `<span class="n">${glyph('chat', 'inl')} ${esc(x.athleteNote)}</span>` : ''}</span>
      </button></div>`;
  }

  // En trening krysset av uten logget økt: spør kort om tid og intensitet, så innlegget i feeden og belastningen blir riktige.
  function askPlanDone(x) {
    if (!x || x.kind !== 'trening' || x.sessionId || x.missed || isFollower() || Plan.athleteId) return false;
    if (x.doneRpe && (x.doneMinutes || x.minutes)) return false;
    openSheet('plan-done', x.id);
    return true;
  }

  function planBacklogHtml() {
    Plan.loadBacklog();
    const n = (Plan.backlog || []).length;
    if (!n) return '';
    return `<button type="button" class="card tap pback" data-action="plan-backlog">
      <span class="pback-ic">${glyph('watch')}</span>
      <span class="pback-t"><b>${n} ${esc(tr(n === 1 ? 'avkrysset økt mangler tid' : 'avkryssede økter mangler tid'))}</b><small>${esc(tr('Fyll inn hvor lenge og hvor hardt, så blir belastningen og innleggene riktige.'))}</small></span>
      <span class="pback-go">${esc(tr('Fyll inn'))}</span></button>`;
  }

  // Visning i Plan: hele uken, eller én dag om gangen. Huskes på enheten.
  let planToolsOpen = false;
  let planView = localStorage.getItem('pc.planView') === 'dag' ? 'dag' : 'uke';
  let planDaySel = null;
  // «Ikke gjort»-widgeten: avhuket rad står med Angre i 2 sekunder før den lagres og forsvinner.
  const PlanTick = {
    pending: new Map(),
    tick(id) {
      if (this.pending.has(id)) return;
      const row = document.querySelector(`.ptodo-row[data-id="${CSS.escape(id)}"]`);
      if (row) { row.classList.add('ticked'); const c = row.querySelector('.pcheck'); if (c) c.setAttribute('aria-pressed', 'true'); }
      const t = setTimeout(async () => {
        this.pending.delete(id);
        const r = document.querySelector(`.ptodo-row[data-id="${CSS.escape(id)}"]`);
        if (r) r.classList.add('gone');
        try { await Plan.update(id, { done: true }); const x = Plan.find(id); if (x) askPlanDone(x); } catch (e) { toast(e.message, true); }
        setTimeout(() => { if (tab === 'plan') render(); }, r ? 220 : 0);
      }, 2000);
      this.pending.set(id, t);
    },
    undo(id) {
      clearTimeout(this.pending.get(id)); this.pending.delete(id);
      const row = document.querySelector(`.ptodo-row[data-id="${CSS.escape(id)}"]`);
      if (row) { row.classList.remove('ticked'); const c = row.querySelector('.pcheck'); if (c) c.setAttribute('aria-pressed', 'false'); }
    },
  };
  function planTodoHtml(days, todayK) {
    if (!Plan.canWrite || isFollower()) return '';
    const open = [];
    for (const d of days) for (const x of Plan.day(d)) if (!x.done || PlanTick.pending.has(x.id)) open.push([d, x]);
    if (!open.length) return '';
    const dayLabel = (d) => (d === todayK ? 'I dag' : d === PC.addDays(todayK, 1) ? 'I morgen' : d < todayK ? `${tr(DAY_NAMES[(new Date(d + 'T12:00').getDay() + 6) % 7])} · ikke gjort` : tr(DAY_NAMES[(new Date(d + 'T12:00').getDay() + 6) % 7]));
    const show = open.slice(0, 6);
    return `<section class="card ptodo"><div class="ptodo-h"><b>Ikke gjort</b><span class="muted small">${open.length} igjen denne uken</span></div>
      ${show.map(([d, x]) => {
        const k = PLAN_KINDS[x.kind] || PLAN_KINDS.notat; const pend = PlanTick.pending.has(x.id);
        return `<div class="ptodo-row${pend ? ' ticked' : ''}${d < todayK ? ' late' : ''}" data-id="${esc(x.id)}">
          <button class="pcheck" data-action="ptodo-tick" data-id="${esc(x.id)}" aria-pressed="${pend}" aria-label="Marker som gjort" style="--kc:${k.color}"></button>
          <button class="ptodo-t" data-open-sheet="plan-item" data-id="${esc(x.id)}"><span class="t">${esc(x.title)}</span><span class="s">${esc(dayLabel(d))}${planMeta(x) ? ' · ' + esc(planMeta(x)) : ''}</span></button>
          <button class="ptodo-undo" data-action="ptodo-undo" data-id="${esc(x.id)}">Angre</button></div>`;
      }).join('')}
      ${open.length > show.length ? `<p class="muted small" style="margin:6px 0 0">+ ${open.length - show.length} til lenger ned</p>` : ''}</section>`;
  }

  function viewPlan() {
    Plan.ensure();
    const follower = isFollower();
    const [from, to] = Plan.range();
    const todayK = today();
    const st = Plan.stats();
    const picker = follower && followed && followed.filter((f) => !f.locked).length > 1
      ? `<div class="chips" style="margin-bottom:12px">${followed.filter((f) => !f.locked).map((f) => `<button class="chip" data-action="plan-athlete" data-id="${esc(f.athleteId)}" aria-pressed="${f.athleteId === Plan.athleteId}">${esc(f.summary.name)}</button>`).join('')}</div>`
      : '';
    const who = follower ? (followed || []).find((f) => f.athleteId === Plan.athleteId) : null;
    if (follower && !Plan.athleteId) {
      return `<div class="screen-head"><h1>Plan</h1></div>
        <div class="empty">${followed == null ? 'Laster…' : 'Du følger ingen utøvere ennå. Når en utøver godkjenner deg, kan du se og lage ukeplanen deres her.'}</div>`;
    }
    const days = Array.from({ length: 7 }, (_, i) => PC.addDays(from, i));
    const strip = days.map((d, i) => {
      const its = Plan.day(d);
      const kinds = [...new Set(its.map((x) => x.kind))].slice(0, 4);
      return `<button class="dcell ${d === todayK ? 'today' : ''}${planView === 'dag' && d === planDaySel ? ' sel' : ''}" data-action="plan-jump" data-id="${d}" ${planView === 'dag' ? `aria-pressed="${d === planDaySel}"` : ''}>
        <span class="dn">${esc(tr(DAY_NAMES[i]).slice(0, 2))}</span><span class="dd">${Number(d.slice(8))}</span>
        <span class="dots">${kinds.map((k) => `<i style="background:${PLAN_KINDS[k].color}"></i>`).join('')}</span></button>`;
    }).join('');
    if (!planDaySel || planDaySel < from || planDaySel > to) planDaySel = todayK >= from && todayK <= to ? todayK : from;
    const dayMode = planView === 'dag';
    const ready = Plan.loadedKey === Plan.key() && !Plan.error;
    const body = Plan.loadedKey !== Plan.key() ? '<p class="muted">Laster…</p>'
      : Plan.error ? `<div class="empty">${esc(Plan.error)}<br><button class="btn small ghost" style="margin-top:10px" data-action="plan-reload">Prøv igjen</button></div>`
      : dayMode ? planDayFull(planDaySel, days.indexOf(planDaySel), todayK)
      : days.map((d, i) => {
        const its = Plan.day(d);
        return `<section class="pday" id="day-${d}">
          <div class="pday-h"><h2>${DAY_NAMES[i]} <span class="muted">${esc(shortDate(d))}</span>${d === todayK ? ' <span class="pill">I dag</span>' : ''}</h2>
            ${Plan.canWrite ? `<button class="addbtn" data-open-sheet="plan-new" data-id="${d}" aria-label="Legg til ${LANG === 'nb' ? DAY_NAMES[i].toLowerCase() : DAY_NAMES[i]}">+</button>` : ''}</div>
          ${its.length ? `<div class="list plist">${its.map(planItemHtml).join('')}</div>`
            : `<div class="pempty">${Plan.canWrite ? `<button class="back" data-open-sheet="plan-new" data-id="${d}">Ingenting planlagt · Legg til</button><button class="pe-idea" data-open-sheet="idea" data-id="${d}">${glyph('bulb', 'inl')} ${esc(tr('Foreslå økt'))}</button>` : 'Ingenting planlagt'}</div>`}
        </section>`;
      }).join('');
    return `<div class="screen-head"><div><div class="greet">${who ? esc(who.summary.name) : 'Ukeplan'}</div><h1>Plan</h1></div>
        ${Plan.canWrite ? `<div class="ph-btns"><button class="btn small idea-btn" data-open-sheet="idea" data-id="${dayMode ? planDaySel : todayK >= from && todayK <= to ? todayK : from}">${glyph('bulb', 'inl')} ${esc(tr('Foreslå økt'))}</button><button class="btn small" data-open-sheet="plan-new" data-id="${todayK >= from && todayK <= to ? todayK : from}">+ Legg til</button></div>` : ''}</div>
      ${picker}
      <div class="weeknav">
        <button class="iconbtn" data-action="plan-week" data-id="-1" aria-label="Forrige uke">‹</button>
        <button class="wk" data-action="cal-open" aria-label="Velg dato i kalenderen"><b>Uke ${isoWeek(from)} <span class="calico" aria-hidden="true">▾</span></b><span class="muted small">${esc(shortDate(from))} – ${esc(shortDate(to))}</span></button>
        <button class="iconbtn" data-action="plan-week" data-id="1" aria-label="Neste uke">›</button>
      </div>
      ${weekStartOf(todayK) !== from ? `<div style="text-align:center;margin:-4px 0 8px"><button class="back small" data-action="plan-week" data-id="0">Gå til denne uken</button></div>` : ''}
      <div class="seg seg2 pview" role="group" aria-label="Visning">
        <button type="button" data-action="plan-view" data-id="uke" aria-pressed="${!dayMode}">Uke</button>
        <button type="button" data-action="plan-view" data-id="dag" aria-pressed="${dayMode}">Dag</button></div>
      <div class="dstrip">${strip}</div>
      ${!follower ? planBacklogHtml() : ''}
      ${!dayMode && ready ? planTodoHtml(days, todayK) : ''}
      ${!dayMode && st.total ? `<div class="psum">
        <div><b>${st.done}/${st.total}</b><span>gjort</span></div>
        <div><b>${st.sessions}</b><span>økter</span></div>
        <div><b>${st.minutes}</b><span>min trening</span></div>
        <div><b>${fmt(st.load, 0)}</b><span>planlagt belastning</span></div>
      </div><div class="pbar"><i style="width:${Math.round((st.done / st.total) * 100)}%"></i></div>` : ''}
      ${!follower && !dayMode ? planWsHtml(from) : ''}
      ${body}
      ${Plan.canWrite && ready && st.total && !follower ? `<p class="muted small pdrag-hint">${glyph('move', 'inl')} ${esc(tr('Hold på et punkt og dra det til en annen dag.'))}</p>` : ''}
      ${Plan.canWrite && Plan.loadedKey === Plan.key() && !Plan.error ? `<details class="ptools"${planToolsOpen ? ' open' : ''}><summary><span>${glyph('repeat', 'inl')} Maler og kopiering</span><span class="chev" aria-hidden="true">›</span></summary><div class="list">
        ${dayMode && Plan.day(planDaySel).length ? `<button class="setting" data-open-sheet="tpl-save" data-id="dag:${planDaySel}"><span>Lagre dagen som mal</span><span>›</span></button>` : ''}
        ${st.total ? `<button class="setting" data-open-sheet="tpl-save" data-id="uke"><span>Lagre uken som mal</span><span>›</span></button>` : ''}
        <button class="setting" data-open-sheet="tpl-save" data-id="maned"><span>Lagre fire uker som mal</span><span>›</span></button>
        <button class="setting" data-open-sheet="tpl-list"><span>Bruk en mal</span><span>›</span></button>
        <button class="setting" data-open-sheet="prog-import"><span>Importer program (PDF eller bilde)</span><span>›</span></button>
        ${st.total ? `<button class="setting" data-action="plan-copy" data-id="1"><span>Kopier uken til neste uke</span><span>›</span></button>
        <button class="setting" data-action="plan-copy" data-id="4"><span>Gjenta uken de neste 4 ukene</span><span>›</span></button>`
          : `<button class="setting" data-action="plan-copy-prev"><span>Hent fra forrige uke</span><span>›</span></button>`}
      </div></details>` : ''}
      ${follower && !Plan.canWrite ? '<p class="muted small" style="margin-top:14px">Du kan se planen. Bare utøveren og trenere kan endre den.</p>' : ''}
`;
  }

  // Inngang til Ukestruktur fra ukeplanen: samme uke sett som hele hverdagen, ikke bare øktene.
  // Kortet sier hva funksjonen er, viser belastningen dag for dag og det viktigste den ser.
  function planWsHtml(from) {
    let r;
    try { r = wsCompute(from); } catch (e) { return ''; }
    const L = ['M', 'T', 'O', 'T', 'F', 'L', 'S'];
    const bars = r.days.map((d, i) => `<span class="pws-d${d.date === today() ? ' now' : ''}"><i class="l-${d.load}" style="--i:${i}"></i><small>${L[i]}</small></span>`).join('');
    const rest = r.days.filter((d) => d.load === 'hvile').length;
    const warn = (r.tips || []).find((x) => x.warn);
    const facts = state.normalWeek
      ? `${r.hard} ${esc(tr(r.hard === 1 ? 'hard dag' : 'harde dager'))} · ${rest} ${esc(tr(rest === 1 ? 'hviledag' : 'hviledager'))} · ${esc(tr('søvn'))} ${fmt(r.avgSleep, 1)} ${esc(tr('t'))}`
      : esc(tr('Start med din normale uke. Tar ett minutt.'));
    return `<button type="button" class="card tap pws" data-action="plan-ws" data-id="${from}">
      <span class="pws-top"><span class="pws-ic" aria-hidden="true">${glyph('week')}</span>
        <span class="pws-t"><b>${esc(tr('Ukestruktur'))}</b><small>${esc(tr('Planen sett som hele hverdagen: søvn, skole eller jobb og trening. Viser om harde økter og hvile ligger riktig.'))}</small></span>
        <span class="chev" aria-hidden="true">›</span></span>
      <span class="pws-row"><span class="pws-bars" aria-hidden="true">${bars}</span>
        <span class="pws-f"><b>${facts}</b>${warn ? `<em>${glyph('alert', 'inl')} ${esc(tr(warn.text))}</em>` : `<small>${esc(tr('Trykk for å se dagene og flytte ting rundt'))}</small>`}</span></span>
    </button>`;
  }

  // Dagvisning: én dag med alt, oppsummering og bla til forrige/neste dag.
  function planDayFull(d, i, todayK) {
    const its = Plan.day(d);
    const tr0 = its.filter((x) => x.kind === 'trening');
    const min = tr0.reduce((a, x) => a + (Number(x.minutes) || 0), 0);
    const done = its.filter((x) => x.done && !x.missed).length;
    const name = DAY_NAMES[i >= 0 ? i : (new Date(d + 'T12:00').getDay() + 6) % 7];
    return `<section class="pday pday-full" id="day-${d}">
      <div class="pdf-nav"><button class="iconbtn" data-action="plan-dstep" data-id="-1" aria-label="Forrige dag">‹</button>
        <div class="pdf-title"><h2>${esc(tr(name))}${d === todayK ? ' <span class="pill">I dag</span>' : ''}</h2><span class="muted">${esc(shortDate(d, { day: 'numeric', month: 'long' }))}</span></div>
        <button class="iconbtn" data-action="plan-dstep" data-id="1" aria-label="Neste dag">›</button></div>
      ${its.length ? `<div class="pdf-sum"><div><b>${done}/${its.length}</b><span>gjort</span></div><div><b>${tr0.length}</b><span>${tr0.length === 1 ? 'økt' : 'økter'}</span></div><div><b>${min}</b><span>min trening</span></div></div>
        <div class="pbar"><i style="width:${Math.round(done / its.length * 100)}%"></i></div>` : ''}
      ${its.length ? `<div class="list plist">${its.map(planItemHtml).join('')}</div>`
        : `<div class="empty">Ingenting planlagt denne dagen.</div>`}
      ${Plan.canWrite ? `<button class="btn block ghost" style="margin-top:12px" data-open-sheet="plan-new" data-id="${d}">+ Legg til ${esc(tr(name).toLowerCase())}</button>
        <button class="btn block idea-btn" style="margin-top:8px" data-open-sheet="idea" data-id="${d}">${glyph('bulb', 'inl')} ${esc(tr('Foreslå en økt for meg'))}</button>
        <div class="pdf-more"><button class="back small" data-open-sheet="plan-hist" data-id="${d}">${esc(tr('Hent fra loggen'))}</button>${its.length ? `<button class="back small" data-open-sheet="tpl-save" data-id="dag:${d}">${esc(tr('Lagre dagen som mal'))}</button>` : ''}</div>` : ''}
    </section>`;
  }

  // ---------- Kalender i planen ----------
  // Måned for måned som på iPhone: piler eller sveip for å bla, måned og år velges fra hjul (native select),
  // og et trykk på en dato åpner den uken og blar til dagen.
  const Cal = { m: null };
  function calHtml() {
    const [y, mo] = Cal.m.split('-').map(Number);
    const dim = new Date(y, mo, 0).getDate();
    const last = `${Cal.m}-${String(dim).padStart(2, '0')}`;
    const weeks = [];
    for (let w = weekStartOf(Cal.m + '-01'); w <= last; w = PC.addDays(w, 7)) weeks.push(w);
    const todayK = today();
    const yNow = Number(todayK.slice(0, 4));
    const years = [];
    for (let i = Math.min(y, yNow - 5); i <= Math.max(y, yNow + 5); i++) years.push(i);
    const months = Array.from({ length: 12 }, (_, i) => new Date(2026, i, 15).toLocaleDateString(LOC, { month: 'long' }));
    const sel = Plan.week;
    return `<div class="calhead">
        <button type="button" class="iconbtn" data-action="cal-step" data-id="-1" aria-label="Forrige måned">‹</button>
        <div class="calsel">
          <select data-cal="m" aria-label="Måned">${months.map((n, i) => `<option value="${i + 1}" ${i + 1 === mo ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
          <select data-cal="y" aria-label="År">${years.map((n) => `<option value="${n}" ${n === y ? 'selected' : ''}>${n}</option>`).join('')}</select>
        </div>
        <button type="button" class="iconbtn" data-action="cal-step" data-id="1" aria-label="Neste måned">›</button>
      </div>
      <div class="calgrid" id="cal-grid">
        <span class="calwk">${esc(tr('Uke'))}</span>${DAY_NAMES.map((d) => `<span class="caldn">${esc(tr(d).slice(0, 2))}</span>`).join('')}
        ${weeks.map((w) => `<span class="calwk">${isoWeek(w)}</span>` + Array.from({ length: 7 }, (_, i) => {
          const d = PC.addDays(w, i);
          const cls = [d.slice(0, 7) !== Cal.m ? 'out' : '', d === todayK ? 'today' : '', w === sel ? 'sel' : ''].filter(Boolean).join(' ');
          return `<button type="button" class="calday ${cls}" data-action="cal-pick" data-id="${d}" aria-label="${esc(shortDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}">${Number(d.slice(8))}</button>`;
        }).join('')).join('')}
      </div>
      <button type="button" class="btn block ghost" style="margin-top:14px" data-action="cal-pick" data-id="${todayK}">I dag</button>`;
  }
  function calPaint() { const r = $('#cal-root'); if (r) r.innerHTML = calHtml(); }
  function calStep(n) {
    const [y, mo] = Cal.m.split('-').map(Number);
    const d = new Date(y, mo - 1 + n, 1);
    Cal.m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    calPaint();
  }
  function calPick(d) {
    Plan.week = weekStartOf(d);
    planDaySel = d;
    closeSheet();
    render();
    // Planen for uken lastes kanskje fra serveren først: prøv å bla til dagen en liten stund.
    let n = 0;
    const go = () => {
      const el = document.getElementById('day-' + d);
      if (el && Plan.loadedKey === Plan.key()) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('flash');
        setTimeout(() => el.classList.remove('flash'), 1400);
      } else if (n++ < 25) setTimeout(go, 120);
    };
    setTimeout(go, 60);
  }
  // Energikortet: sveip til siden (eller trykk på en dag) for å se målet for hver dag i uken.
  let enDay = null, enTouch = null;
  function enStep(dir) {
    const mon = weekStartOf(today()); const cur = enDay || today();
    const n = PC.addDays(cur, dir);
    if (n < mon || n > PC.addDays(mon, 6)) return;
    enDay = n === today() ? null : n;
    render();
    const c = document.querySelector('.energy-card'); if (c) { c.classList.remove('en-swipe-l', 'en-swipe-r'); void c.offsetWidth; c.classList.add(dir > 0 ? 'en-swipe-l' : 'en-swipe-r'); }
  }
  document.addEventListener('touchstart', (e) => {
    enTouch = e.target.closest && e.target.closest('.energy-card') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!enTouch) return;
    const dx = e.changedTouches[0].clientX - enTouch.x, dy = e.changedTouches[0].clientY - enTouch.y;
    enTouch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) enStep(dx < 0 ? 1 : -1);
  }, { passive: true });
  let calTouch = null;
  document.addEventListener('touchstart', (e) => {
    calTouch = e.target.closest && e.target.closest('#cal-grid') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!calTouch) return;
    const dx = e.changedTouches[0].clientX - calTouch.x, dy = e.changedTouches[0].clientY - calTouch.y;
    calTouch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) calStep(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ---------- Ukesmaler ----------
  // En uke med planpunkter lagret under et navn. Kan legges inn i én eller flere uker fremover,
  // i egen plan eller (for trenere) i en utøvers plan. Gratis og lokal modus lagrer malene på enheten.
  const Templates = {
    list: null,
    local() { return !token || !isPaid(); },
    async load() {
      if (this.local()) { this.list = (state.templates || []).slice(); return this.list; }
      try {
        // Maler laget i gratisversjonen flyttes til kontoen ved første lasting som Pro.
        for (const t of (state.templates || []).splice(0)) await api('POST', '/api/templates', { name: t.name, items: t.items, span: tplSpan(t) });
        if (state.templates && !state.templates.length) { delete state.templates; touch(); }
        this.list = (await api('GET', '/api/templates')).templates;
      } catch (e) { this.list = this.list || []; throw e; }
      return this.list;
    },
    find(id) { return (this.list || []).find((x) => x.id === id); },
    // Punktene som dager etter start (0 = startdagen). days = hvor mange dager malen dekker.
    fromRange(items, start, days) {
      return items.map((x) => Object.assign(Plan.clean(x), { day: Math.round((new Date(x.date + 'T12:00:00') - new Date(start + 'T12:00:00')) / 864e5) }))
        .map(({ date, ...x }) => x)
        .filter((x) => x.day >= 0 && x.day < days);
    },
    fromWeek(items, monday) { return this.fromRange(items, monday, 7); },
    async save(name, items, span) {
      span = TPL_SPANS[span] ? span : 'uke';
      if (this.local()) {
        const t = { id: uid(), name, items, span, createdAt: Date.now() };
        state.templates = (state.templates || []).concat(t);
        touch();
        this.list = state.templates.slice();
        return t;
      }
      const r = await api('POST', '/api/templates', { name, items, span });
      this.list = (this.list || []).concat(r.template);
      return r.template;
    },
    async remove(id) {
      if (this.local()) { state.templates = (state.templates || []).filter((x) => x.id !== id); touch(); }
      else await api('DELETE', `/api/templates/${id}`);
      this.list = (this.list || []).filter((x) => x.id !== id);
    },
    // Legger malen inn fra hver startdato (mandager for uke og måned, vanlige datoer for økt og dag). Returnerer antall punkter.
    async apply(tpl, starts) {
      const all = [];
      for (const mon of starts) for (const x of tpl.items) {
        const { day, ...rest } = x;
        all.push(Object.assign({}, rest, { date: PC.addDays(mon, day) }));
      }
      for (let i = 0; i < all.length; i += 60) await Plan.add(all.slice(i, i + 60));
      return all.length;
    },
    summary(items) {
      const n = (k) => items.filter((x) => x.kind === k).length;
      const parts = [[n('trening'), 'økt', 'økter'], [n('maltid'), 'måltid', 'måltider'], [n('restitusjon'), 'restitusjon', 'restitusjon'], [n('notat'), 'notat', 'notater']]
        .filter(([c]) => c).map(([c, one, many]) => `${c} ${c === 1 ? one : many}`);
      const days = new Set(items.map((x) => x.day)).size;
      return days > 1 ? `${parts.join(' · ') || 'Tom'} · ${days} dager` : parts.join(' · ') || 'Tom';
    },
  };

  // ---------- Maler: én økt, én dag, én uke eller fire uker ----------
  const TPL_SPANS = {
    okt: { label: 'Økt', days: 1 },
    dag: { label: 'Dag', days: 1 },
    uke: { label: 'Uke', days: 7 },
    maned: { label: 'Måned', days: 28 },
  };
  const tplSpan = (t) => (TPL_SPANS[t && t.span] ? t.span : 'uke');
  // Henter planpunktene i et datointervall (for å lagre fire uker som mal).
  async function planRange(from, to) {
    if (Plan.local()) return (state.plan || []).filter((x) => x.date >= from && x.date <= to);
    return (await api('GET', `${Plan.base()}?from=${from}&to=${to}`)).items || [];
  }
  // Hva som lagres som mal, ut fra hvor man trykket: «okt:ID», «dag:DATO», «uke» eller «maned».
  async function tplSource(ref) {
    const [span, arg] = String(ref || 'uke').split(':');
    if (span === 'okt') { const x = Plan.find(arg); return { span, start: x ? x.date : today(), items: x ? [x] : [] }; }
    if (span === 'dag') return { span, start: arg, items: Plan.day(arg) };
    if (span === 'maned') { const to = PC.addDays(Plan.week, 27); return { span, start: Plan.week, items: await planRange(Plan.week, to) }; }
    return { span: 'uke', start: Plan.week, items: Plan.items };
  }
  function tplSaveTitle(ref) {
    const span = String(ref || 'uke').split(':')[0];
    return { okt: 'Lagre økten som mal', dag: 'Lagre dagen som mal', maned: 'Lagre fire uker som mal' }[span] || 'Lagre uken som mal';
  }

  // ---------- Fra loggen: økter og måltider du har logget, inn i planen ----------
  function planHistHtml(date) {
    const since = PC.addDays(today(), -42);
    const seen = new Set();
    const sess = sortDesc((state.sessions || []).filter((s) => s.date >= since), 'date').filter((s) => {
      const k = [s.title || '', s.type, s.minutes || '', s.rpe || ''].join('|');
      if (seen.has(k)) return false; seen.add(k); return true;
    }).slice(0, 12);
    const meals = new Map();
    for (const f of (state.foods || []).filter((x) => x.date >= PC.addDays(today(), -21))) {
      const k = f.date + '|' + f.meal;
      if (!meals.has(k)) meals.set(k, []);
      meals.get(k).push(f);
    }
    const mealRows = [...meals.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12);
    const dishes = (state.dishes || []).slice(-8).reverse();
    const sessRow = (s) => {
      const name = s.title || tr(SESSION_TYPES[s.type] || s.type || 'Økt');
      const meta = [shortDate(s.date), s.minutes ? `${s.minutes} min` : '', s.rpe != null ? intWord(s.rpe) : ''].filter(Boolean).join(' · ');
      return `<button type="button" class="ph-row" data-action="plan-hist-add" data-id="s:${esc(s.id)}" data-date="${date}">
        ${kindIcon('trening', '', { kind: 'trening', sessionType: s.type })}<span class="ph-t"><b>${esc(name)}</b><small>${esc(meta)}</small></span><span class="ph-add" aria-hidden="true">+</span></button>`;
    };
    const mealRow = ([k, list]) => {
      const [d, meal] = k.split('|');
      const kcal = Math.round(PC.foodTotals(list).sum.kcal || 0);
      const names = list.map((x) => x.name).slice(0, 3).join(', ') + (list.length > 3 ? ` +${list.length - 3}` : '');
      return `<button type="button" class="ph-row" data-action="plan-hist-add" data-id="m:${esc(k)}" data-date="${date}">
        ${kindIcon('maltid', '', { kind: 'maltid' })}<span class="ph-t"><b>${esc(tr(PC.MEALS[meal] || 'Måltid'))} · ${esc(shortDate(d))}</b><small>${esc(names)}${kcal ? ` · ${kcal} kcal` : ''}</small></span><span class="ph-add" aria-hidden="true">+</span></button>`;
    };
    const dishRow = (x) => `<button type="button" class="ph-row" data-action="plan-hist-add" data-id="r:${esc(x.id)}" data-date="${date}">
        ${kindIcon('maltid', '', { kind: 'maltid' })}<span class="ph-t"><b>${esc(x.name)}</b><small>${esc(tr('Egen rett'))}</small></span><span class="ph-add" aria-hidden="true">+</span></button>`;
    const dayIdx = (new Date(date + 'T12:00:00').getDay() + 6) % 7;
    return `<p class="muted small" style="margin-top:-4px">${esc(tr('Trykk for å legge inn i planen'))} <b>${esc(tr(DAY_NAMES[dayIdx]).toLowerCase())} ${esc(shortDate(date))}</b></p>
      <h4 class="sec">${esc(tr('Økter du har logget'))}</h4>
      ${sess.length ? `<div class="ph-list">${moreRows(sess.map(sessRow), 'ph-list')}</div>` : `<p class="muted small">${esc(tr('Ingen økter de siste seks ukene.'))}</p>`}
      <h4 class="sec">${esc(tr('Måltider du har logget'))}</h4>
      ${mealRows.length ? `<div class="ph-list">${moreRows(mealRows.map(mealRow), 'ph-list')}</div>` : `<p class="muted small">${esc(tr('Ingen måltider de siste tre ukene.'))}</p>`}
      ${dishes.length ? `<h4 class="sec">${esc(tr('Mine retter'))}</h4><div class="ph-list">${moreRows(dishes.map(dishRow), 'ph-list')}</div>` : ''}`;
  }
  // Gjør en logget økt, et måltid eller en rett om til et planpunkt.
  function planHistItem(ref, date) {
    const [k, ...rest] = String(ref).split(':');
    const id = rest.join(':');
    if (k === 's') {
      const s = (state.sessions || []).find((x) => x.id === id);
      if (!s) return null;
      return { date, kind: 'trening', title: (s.title || tr(SESSION_TYPES[s.type] || s.type || 'Økt')).slice(0, 80), sessionType: s.type || null,
        minutes: s.minutes || null, rpe: s.rpe != null ? s.rpe : null, details: s.note || '', exercises: Array.isArray(s.exercises) && s.exercises.length ? s.exercises : undefined };
    }
    if (k === 'm') {
      const [d, meal] = id.split('|');
      const list = (state.foods || []).filter((x) => x.date === d && x.meal === meal);
      if (!list.length) return null;
      const kcal = Math.round(PC.foodTotals(list).sum.kcal || 0);
      return { date, kind: 'maltid', title: tr(PC.MEALS[meal] || 'Måltid'), time: '',
        details: list.map((x) => `${x.name}${x.grams ? ` (${fmt(x.grams, 0)} g)` : ''}`).join('\n') + (kcal ? `\n${kcal} kcal` : '') };
    }
    if (k === 'r') {
      const x = (state.dishes || []).find((y) => y.id === id);
      if (!x) return null;
      return { date, kind: 'maltid', title: String(x.name).slice(0, 80), details: tr('Egen rett') };
    }
    return null;
  }

  // ---------- Dra et planpunkt til en annen dag ----------
  // Hold fingeren på punktet litt, så kan det dras til en annen dag (i ukevisningen eller i dagstripen øverst).
  const PlanDrag = {
    t: null, x0: 0, y0: 0, id: null, el: null, ghost: null, on: false, target: null, swallow: false,
    down(e) {
      const it = e.target.closest('.pitem[data-drag]');
      if (!it || e.button > 0 || tab !== 'plan') return;
      this.cancel();
      this.id = it.dataset.drag; this.el = it; this.x0 = e.clientX; this.y0 = e.clientY;
      this.t = setTimeout(() => this.start(e), 380);
    },
    start() {
      const x = Plan.find(this.id);
      if (!x || !this.el) return;
      if (!(Plan.canWrite && Plan.mine(x))) { toast(tr('Bare den som la inn punktet kan flytte det'), true); return this.cancel(); }
      this.on = true;
      const r = this.el.getBoundingClientRect();
      const g = this.el.cloneNode(true);
      g.className = 'pitem pdrag-ghost';
      g.style.width = r.width + 'px';
      document.body.appendChild(g);
      this.ghost = g; this.dx = this.x0 - r.left; this.dy = this.y0 - r.top;
      this.el.classList.add('pdrag-src');
      document.body.classList.add('pdragging');
      if (navigator.vibrate) navigator.vibrate(12);
      this.place(this.x0, this.y0);
    },
    move(e) {
      if (!this.id) return;
      if (!this.on) {
        if (Math.hypot(e.clientX - this.x0, e.clientY - this.y0) > 8) this.cancel();
        return;
      }
      e.preventDefault();
      this.place(e.clientX, e.clientY);
      if (e.clientY < 90) window.scrollBy(0, -14); else if (e.clientY > window.innerHeight - 120) window.scrollBy(0, 14);
    },
    place(cx, cy) {
      if (!this.ghost) return;
      this.ghost.style.transform = `translate(${cx - this.dx}px, ${cy - this.dy}px)`;
      this.ghost.style.visibility = 'hidden';
      const under = document.elementFromPoint(cx, cy);
      this.ghost.style.visibility = '';
      const cell = under && under.closest('.dcell[data-id], .pday[id^="day-"]');
      const date = cell ? (cell.dataset.id || cell.id.slice(4)) : null;
      if (this.target && this.target !== cell) this.target.classList.remove('pdrop');
      this.target = cell; this.date = date;
      if (cell) cell.classList.add('pdrop');
    },
    async up() {
      const was = this.on, id = this.id, date = this.date;
      this.cancel();
      if (!was) return;
      this.swallow = true; setTimeout(() => { this.swallow = false; }, 400);
      const x = Plan.find(id);
      if (!x || !date || date === x.date) return;
      try {
        await Plan.update(id, { date });
        Plan.loadedKey = null;
        const dayIdx = (new Date(date + 'T12:00:00').getDay() + 6) % 7;
        toast(`${tr('Flyttet til')} ${tr(DAY_NAMES[dayIdx]).toLowerCase()} ${shortDate(date)}`);
        render();
      } catch (err) { toast(err.message, true); }
    },
    cancel() {
      clearTimeout(this.t); this.t = null;
      if (this.ghost) this.ghost.remove();
      if (this.el) this.el.classList.remove('pdrag-src');
      if (this.target) this.target.classList.remove('pdrop');
      document.body.classList.remove('pdragging');
      Object.assign(this, { id: null, el: null, ghost: null, on: false, target: null, date: null });
    },
  };
  document.addEventListener('pointerdown', (e) => PlanDrag.down(e));
  document.addEventListener('pointermove', (e) => PlanDrag.move(e), { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (!PlanDrag.on) return;
    e.preventDefault();
    const t = e.touches[0]; if (t) PlanDrag.place(t.clientX, t.clientY);
  }, { passive: false });
  document.addEventListener('touchend', () => { if (PlanDrag.on) PlanDrag.up(); });
  document.addEventListener('pointerup', () => PlanDrag.up());
  document.addEventListener('pointercancel', () => { if (!PlanDrag.on) PlanDrag.cancel(); });
  document.addEventListener('contextmenu', (e) => { if (PlanDrag.id) e.preventDefault(); });
  document.addEventListener('click', (e) => { if (PlanDrag.swallow) { e.preventDefault(); e.stopPropagation(); PlanDrag.swallow = false; } }, true);

  function tplListHtml() {
    if (Templates.list == null) return '<p class="muted">Laster…</p>';
    const target = Plan.athleteId ? ((followed || []).find((f) => f.athleteId === Plan.athleteId) || { summary: { name: 'utøveren' } }).summary.name : null;
    return `${target ? `<p class="muted small" style="margin-top:-4px">Legges inn i planen til <b>${esc(target)}</b>.</p>` : ''}
      ${Templates.list.length ? `<div class="list">${Templates.list.slice().sort((a, b) => Object.keys(TPL_SPANS).indexOf(tplSpan(a)) - Object.keys(TPL_SPANS).indexOf(tplSpan(b))).map((t) => `<div class="item"><div style="flex:1;min-width:0">
          <div class="t"><span class="tpl-span s-${tplSpan(t)}">${esc(tr(TPL_SPANS[tplSpan(t)].label))}</span>${esc(t.name)}</div><div class="s">${esc(Templates.summary(t.items))}</div></div>
          <div style="display:flex;gap:6px">
            <button class="btn small" data-open-sheet="tpl-apply" data-id="${esc(t.id)}">Bruk</button>
            <button class="btn small ghost danger" data-action="plan-tpl-del" data-id="${esc(t.id)}" data-name="${esc(t.name)}" aria-label="Slett ${esc(t.name)}">Slett</button>
          </div></div>`).join('')}</div>`
        : '<div class="empty">Ingen maler ennå.<br>Lagre en økt (trykk på den i planen), en dag, en uke eller fire uker under <b>Maler og kopiering</b>.</div>'}`;
  }

  function tplApplyHtml(t) {
    const span = tplSpan(t);
    const start = Plan.week || weekStartOf(today());
    const chip = (x) => `<span class="tpl-chip" style="border-color:${(PLAN_KINDS[x.kind] || PLAN_KINDS.notat).color}">${esc(x.time ? x.time + ' ' : '')}${esc(x.title)}</span>`;
    let preview, pick;
    if (span === 'okt' || span === 'dag') {
      // Én økt eller én dag: velg en eller flere datoer de neste to ukene.
      const t0 = today();
      const first = start > t0 ? start : t0;
      const dates = Array.from({ length: 21 }, (_, i) => PC.addDays(first, i));
      preview = `<div class="tpl-days"><div>${t.items.map(chip).join('')}</div></div>`;
      pick = `<h3 style="margin:16px 0 6px">${esc(tr('Legg inn på'))}</h3>
        <div class="tpl-dates">${dates.map((d, i) => { const di = (new Date(d + 'T12:00:00').getDay() + 6) % 7;
          return `<label class="tpl-date${di === 0 ? ' mon' : ''}"><input type="checkbox" name="week" value="${d}"${i === 0 ? ' checked' : ''}><span><small>${esc(tr(DAY_NAMES[di]).slice(0, 2))}</small><b>${Number(d.slice(8))}</b></span></label>`; }).join('')}</div>`;
    } else {
      const span4 = span === 'maned';
      const weeks = Array.from({ length: span4 ? 16 : 12 }, (_, i) => PC.addDays(start, 7 * i));
      const byDay = Array.from({ length: span4 ? 28 : 7 }, (_, i) => [i, t.items.filter((x) => x.day === i)]).filter(([, its]) => its.length);
      preview = `<div class="tpl-days">${byDay.map(([i, its]) => `<div><b>${span4 ? `${esc(tr('Uke'))} ${Math.floor(i / 7) + 1} · ` : ''}${esc(tr(DAY_NAMES[i % 7]).slice(0, 3))}</b> ${its.map(chip).join('')}</div>`).join('')}</div>`;
      pick = `<h3 style="margin:16px 0 6px">${esc(tr(span4 ? 'Start i uke' : 'Legg inn i uke'))}</h3>
      <div class="list tpl-weeks">${weeks.map((w, i) => `<label class="setting" style="cursor:pointer"><span>Uke ${isoWeek(w)}${span4 ? `–${isoWeek(PC.addDays(w, 21))}` : ''} <span class="muted small">${esc(shortDate(w))} – ${esc(shortDate(PC.addDays(w, span4 ? 27 : 6)))}</span></span>
          <input type="checkbox" name="week" value="${w}"${i === 0 ? ' checked' : ''}></label>`).join('')}</div>`;
    }
    return `<form data-form="tpl-apply" novalidate>
      <input type="hidden" name="id" value="${esc(t.id)}">
      <p class="muted small" style="margin-top:-4px">${esc(Templates.summary(t.items))}</p>
      ${preview}${pick}
      <p class="muted small" style="margin:10px 0">Punktene legges til ved siden av det som allerede står i planen. Ingenting slettes.</p>
      <button class="btn block" type="submit">Legg inn</button></form>`;
  }


  // Energi i dag på Hjem: dagsmål tilpasset dagens trening, hva som mangler, og uken dag for dag.
  // Loggede økter teller; dager uten loggede økter fra i dag og fremover bruker planlagte økter.
  function energyWeek() {
    const t = today();
    const mon = weekStartOf(t);
    // Samme plan som Ukestruktur og Hjem (G2). I dag og fremover teller loggede økter pluss planlagte som gjenstår.
    const wk = WeekPlans.get(mon) || [];
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = PC.addDays(mon, i);
      const own = state.sessions.filter((x) => x.date === d);
      const used = new Set(own.map((x) => x.planId).filter(Boolean));
      const logged = own.map((x) => ({ minutes: x.minutes, rpe: x.rpe, type: x.type }));
      const rest = d >= t ? wk.filter((x) => x.date === d && x.kind === 'trening' && !x.done && !used.has(x.id) && Number(x.minutes) > 0)
        .map((x) => ({ minutes: x.minutes, rpe: x.rpe, type: x.sessionType })) : [];
      days.push({ date: d, sessions: logged.concat(rest), planned: rest.length > 0 && !logged.length });
    }
    const W = PC.weekEnergy(Object.assign({}, state.athlete, Food.needInput()), days);
    if (!W) return null;
    // Eget mål under Kosthold (eller satt av treneren): brukes som snitt, og fordeles likevel etter treningen.
    const g = foodGoalNow();
    if (g && g.kcal && W.avg) {
      const avgCarb = W.days.reduce((a, x) => a + x.carb, 0) / 7;
      for (const x of W.days) {
        const f = x.kcal / W.avg;
        x.kcal = Math.round(g.kcal * f / 10) * 10;
        x.carb = Math.round((g.carb || avgCarb) * (avgCarb ? x.carb / avgCarb : 1));
        x.prot = g.prot || x.prot; x.fat = g.fat || x.fat;
      }
      W.avg = Math.round(W.days.reduce((a, x) => a + x.kcal, 0) / 7 / 10) * 10;
      W.custom = true;
    }
    return W;
  }

  // Dagsmålet for én dato: samme tall som energikortet på Hjem (mer på treningsdager, mindre på hviledager).
  function dayTarget(date) {
    const W = energyWeek();
    const D = W && W.days.find((x) => x.date === date);
    if (D) return D;
    if (foodGoalNow() && foodGoalNow().kcal) return Food.goal();
    const sessions = state.sessions.filter((x) => x.date === date).map((x) => ({ minutes: x.minutes, rpe: x.rpe, type: x.type }));
    const one = PC.weekEnergy(Object.assign({}, state.athlete, Food.needInput()), [{ date, sessions }]);
    return one ? one.days[0] : null;
  }

  // noScan: Hjem for Utøver har skanning i kapselen øverst, så knappen vises ikke to ganger.
  function energyCardHtml(noScan) {
    Plan.ensure();
    const W = energyWeek();
    // Knappene bærer datoen: på en tidligere dag havner maten på den dagen, ikke i dag.
    const quickFor = (d, scan) => `<div class="en-quick${scan ? '' : ' two'}">
        ${scan ? `<button type="button" class="en-qb" data-action="food-scan" data-date="${d}">${SCAN_ICON}<span>Skann</span></button>` : ''}
        <button type="button" class="en-qb" data-action="food-add" data-date="${d}">${glyph('search')}<span>Søk mat</span></button>
        <button type="button" class="en-qb" data-action="food-open" data-date="${d}">${glyph('food')}<span>${esc(tr('Mat'))}</span></button></div>`;
    const quick = quickFor(today(), !noScan);
    if (!W) {
      return `<section class="card energy-card">${quick}
        <button type="button" class="en-empty" data-open-sheet="onboard-profile">
        <span class="en-head"><span class="en-ic">${glyph('food')}</span><b>Energi og makro</b></span>
        <span class="muted small">Legg inn vekten i innsjekken, og høyde, fødselsår og aktivitet under Profil. Da regner appen ut hva du trenger hver dag, tilpasset treningen.</span></button></section>`;
    }
    const t0 = today();
    const t = enDay && W.days.some((x) => x.date === enDay) ? enDay : t0;
    const D = W.days.find((x) => x.date === t);
    const isToday = t === t0, future = t > t0;
    const list = Food.entries(t);
    const e = PC.foodTotals(list).sum;
    const eaten = { kcal: e.kcal || 0, prot: e.prot || 0, carb: e.carb || 0, fat: e.fat || 0 };
    const tip = !isToday ? null : isPaid() ? PC.intakeReminder(eaten, D, new Date().getHours(), { logged: list.length > 0 })
      : { tone: 'info', text: 'Med Utøver får du beskjed om hva du mangler gjennom dagen.' };
    const pct = Math.min(100, Math.round(eaten.kcal / D.kcal * 100));
    const dayLabel = D.sessions ? `${D.planned || future ? 'Planlagt treningsdag' : 'Treningsdag'} · ${D.sessions} ${D.sessions === 1 ? 'økt' : 'økter'}` : 'Hviledag';
    const wname = (d) => new Date(d + 'T12:00').toLocaleDateString(LOC, { weekday: 'long' });
    const title = isToday ? 'Energi i dag' : t === PC.addDays(t0, -1) ? 'Energi i går' : t === PC.addDays(t0, 1) ? 'Energi i morgen' : `Energi ${wname(t)}`;
    const mon = W.days[0].date, sun = W.days[6].date;
    const trainings = Plan.loadedKey === Plan.key() && !Plan.athleteId ? Plan.day(t).filter((x) => x.kind === 'trening') : [];
    const max = Math.max(...W.days.map((x) => x.kcal));
    const min = Math.min(...W.days.map((x) => x.kcal));
    const letters = ['M', 'T', 'O', 'T', 'F', 'L', 'S'];
    // Hver dag er en boks: høyden er målet, oransje fyll er det som er spist (helt full når målet er nådd).
    // Tallet inne i boksen er målet i kcal. Dager fremover er bare omrisset (stripet når trening er planlagt).
    const bars = W.days.map((x, i) => {
      const h = max === min ? 78 : 56 + Math.round((x.kcal - min) / (max - min) * 44);
      const ate = x.date <= t0 ? PC.foodTotals(Food.entries(x.date)).sum.kcal || 0 : 0;
      const p = x.kcal ? Math.min(100, Math.round(ate / x.kcal * 100)) : 0;
      const st = x.date > t0 ? 'fut' : p >= 100 ? 'full' : p > 0 ? 'part' : 'none';
      const lbl = `${wname(x.date)}: mål ${fmt(x.kcal, 0)} kcal${x.date <= t0 ? `, spist ${fmt(ate, 0)} kcal` : ''}${x.sessions ? `, ${x.sessions} ${x.sessions === 1 ? 'økt' : 'økter'}` : ', hviledag'}`;
      return `<button type="button" data-action="en-day" data-id="${x.date}" class="en-day ${st}${x.date === t ? ' on' : ''}${x.date === t0 ? ' today' : ''}${x.sessions ? ' train' : ''}${x.planned ? ' planned' : ''}" aria-label="${esc(lbl)}" aria-pressed="${x.date === t}">
        <span class="en-bar" style="height:${h}%"><i class="en-fill" style="height:${p}%"></i><span class="en-n">${Math.round(x.kcal)}</span>${st === 'full' ? `<span class="en-ok">${glyph('ok')}</span>` : ''}</span>
        <span class="en-dots">${'<b></b>'.repeat(Math.min(3, x.sessions))}</span>
        <span class="en-l">${letters[i]}</span></button>`;
    }).join('');
    const legend = `<div class="en-leg"><span><i class="lg-f"></i>Spist</span><span><i class="lg-t"></i>Mål</span><span><i class="lg-p"></i>Planlagt trening</span></div>`;
    const tipIc = !tip ? '' : tip.tone === 'warn' ? 'alert' : tip.tone === 'ok' ? 'ok' : 'bulb';
    const miss = W.need.missing && W.need.missing.length ? `<p class="muted small en-miss">Legg inn ${esc(PC.joinList ? PC.joinList(W.need.missing) : W.need.missing.join(', '))} under <button type="button" class="back small" data-open-sheet="onboard-profile">Profil</button> for et riktigere tall.</p>` : '';
    return `<section class="card energy-card">
        <div class="en-top"><span class="en-nav"><button type="button" class="en-arr" data-action="en-step" data-id="-1" aria-label="Dagen før" ${t <= mon ? 'disabled' : ''}>‹</button>
            <b class="en-title">${esc(title.charAt(0).toUpperCase() + title.slice(1))}</b>
            <button type="button" class="en-arr" data-action="en-step" data-id="1" aria-label="Dagen etter" ${t >= sun ? 'disabled' : ''}>›</button></span>
          <span class="en-chip${D.sessions ? ' train' : ''}">${glyph(D.sessions ? 'run' : 'sleep', 'inl')} ${esc(dayLabel)}</span></div>
        ${future ? `<div class="en-kcal"><span class="big">${fmt(D.kcal, 0)}</span><span class="muted"> kcal planlagt</span></div>
          <div class="en-plan">${[['Protein', D.prot, 'var(--blue)'], ['Karbo', D.carb, 'var(--green)'], ['Fett', D.fat, 'var(--yellow, #ffcc00)']].map(([l, v, c]) => `<div style="--c:${c}"><small>${l}</small><b>${fmt(v, 0)} g</b></div>`).join('')}</div>
          ${trainings.length ? `<div class="en-sess">${trainings.map((x) => `<span>${kindIcon('trening', 'sm', x)}${esc(x.title)}${x.minutes ? ` · ${x.minutes} min` : ''}</span>`).join('')}</div>` : ''}
          <p class="muted small" style="margin:8px 0 0">${D.sessions ? 'Mer energi og karbohydrater fordi det er trening denne dagen.' : 'Hviledag: litt mindre energi og karbohydrater, samme protein.'}</p>`
        : `<div class="en-kcal"><span class="big">${fmt(eaten.kcal, 0)}</span><span class="muted"> av ${fmt(D.kcal, 0)} kcal${isToday ? '' : ' spist'}</span></div>
        <div class="mbar-track lg"><i style="width:${pct}%;background:var(--accent)"></i></div>
        <div class="mbars">${macroBar('Protein', eaten.prot, D.prot, 'var(--blue)')}${macroBar('Karbo', eaten.carb, D.carb, 'var(--green)')}${macroBar('Fett', eaten.fat, D.fat, 'var(--yellow, #ffcc00)')}</div>`}
        ${isToday ? quick : future ? `<button type="button" class="back small en-back" data-action="en-day" data-id="${t0}">Tilbake til i dag</button>`
          : `<p class="en-past">${esc(tr('Legg til mat i etterkant for {}').replace('{}', title.replace(/^Energi /, '')))}</p>${quickFor(t, true)}<button type="button" class="back small en-back" data-action="en-day" data-id="${t0}">Tilbake til i dag</button>`}
        ${tip ? `<div class="en-tip t-${tip.tone}">${glyph(tipIc)}<p>${esc(tip.text)}</p></div>` : ''}
        <div class="en-week" role="group" aria-label="Energibehov denne uken, velg dag">${bars}</div>
        ${legend}
        <p class="muted small en-foot">Sveip eller trykk på en dag for å se målet. Snitt ${fmt(W.avg, 0)} kcal per dag denne uken. Målet regnes ut én gang i uka fra treningen de siste fire ukene, hverdagsaktiviteten, restitusjonen og grunnformen din, så det står stille gjennom uka. Treningsdager får litt mer, mest karbohydrater, og hviledager litt mindre. Protein er likt hver dag.${W.custom ? ' Bygger på målet du har satt under Kosthold.' : ''}</p>
        ${W.need.lowEA ? `<p class="small en-warn">${glyph('alert', 'inl')} Svarene i kartleggingen kan tyde på at kroppen får for lite energi. Målet viser derfor ikke underskudd.</p>` : ''}
        ${miss}
      </section>`;
  }

  // Dagens plan på Hjem-skjermen.
  function todayPlanHtml() {
    Plan.ensure();
    if (Plan.athleteId || Plan.week !== weekStartOf(today()) || Plan.loadedKey !== Plan.key()) return '';
    const its = Plan.day(today());
    return `<div class="row" style="margin:22px 0 8px"><h2 style="margin:0">I dag</h2><button class="back small" data-tab="plan">Ukeplan ›</button></div>
      ${its.length ? `<div class="list plist">${its.map(planItemHtml).join('')}</div>`
        : `<button class="card tap" data-open-sheet="plan-new" data-id="${today()}"><b>Ingenting planlagt i dag</b><div class="muted small">Legg inn økter, måltider og restitusjon for uken under Plan.</div></button>`}`;
  }

  function planFormHtml(x, date) {
    const kind = x ? x.kind : 'trening';
    const seg = Object.entries(PLAN_KINDS).map(([k, v]) => `<label><input type="radio" name="kind" value="${k}" ${k === kind ? 'checked' : ''}><span>${esc(v.label)}</span></label>`).join('');
    const presets = Object.entries(PLAN_PRESETS).map(([k, list]) => `<div class="chips only-${k}">${(k === 'trening'
      ? Object.entries(SESSION_TYPES).map(([t, l]) => `<button type="button" class="chip" data-plan-preset="${esc(l)}" data-type="${t}">${esc(l)}</button>`)
      : list.map((l) => `<button type="button" class="chip" data-plan-preset="${esc(l)}">${esc(l)}</button>`)).join('')}</div>`).join('');
    return `${x || isFollower() ? '' : `<button type="button" class="pf-hist" data-open-sheet="plan-hist" data-id="${esc(date)}">${glyph('repeat', 'inl')}<span><b>${esc(tr('Hent fra loggen'))}</b><small>${esc(tr('Økter og måltider du har logget før'))}</small></span><span class="chev" aria-hidden="true">›</span></button>`}
    <form data-form="plan" class="plan-form" data-kind="${kind}" novalidate>
      <input type="hidden" name="id" value="${esc(x ? x.id : '')}">
      <div class="seg seg4">${seg}</div>
      <div class="field"><span>Tittel</span><input type="text" name="title" required maxlength="80" value="${esc(x ? x.title : '')}" placeholder="f.eks. Styrke underkropp"></div>
      ${presets}
      <div class="grid2" style="margin:0">
        <div class="field"><span>Dato</span><input type="date" name="date" value="${esc(x ? x.date : date)}"></div>
        <div class="field"><span>Klokkeslett</span><input type="time" name="time" value="${esc(x ? x.time : '')}"></div>
      </div>
      <div class="pf-3 not-maltid not-notat">
        <div class="field only-trening"><span>Økttype</span>${ownSelect('sessionType', SESSION_TYPES, x && x.sessionType ? x.sessionType : 'styrke')}</div>
        <div class="field"><span>Minutter</span><input type="number" inputmode="numeric" min="0" max="600" name="minutes" value="${esc(x && x.minutes != null ? x.minutes : '')}" placeholder="${esc(PC.estimateMinutes(Ex.draft) ? '≈ ' + PC.estimateMinutes(Ex.draft) : tr('auto'))}"></div>
        <div class="field only-trening"><span>RPE</span><input type="number" inputmode="numeric" min="0" max="10" name="rpe" placeholder="1–10" value="${esc(x && x.rpe != null ? x.rpe : '')}"></div>
      </div>
      <div class="rpe-key only-trening" aria-label="${esc(tr('Hva betyr RPE'))}">${RPE_LEVELS.map(([v, l, d]) => `<button type="button" class="r${v}" data-rpe-set="${v}"><b>${v === 10 ? 10 : `${v - 1}–${v}`}</b><span>${esc(tr(l))}</span><small>${esc(tr(d))}</small></button>`).join('')}</div>
      ${exSection()}
      <details class="pf-more"${x && x.details ? ' open' : ''}><summary>${esc(tr('Detaljer og notater'))}<small>${esc(x && x.details ? '' : tr('valgfritt'))}</small></summary>
        <div class="field"><textarea name="details" rows="3" maxlength="2000" placeholder="${esc(PLAN_DETAILS_HINT[kind])}">${esc(x ? x.details : '')}</textarea></div></details>
      ${x ? '' : `<div class="field pf-rep"><span>Gjenta</span><select name="repeat">${optionHtml({ 0: 'Bare denne dagen', 1: 'Hver uke, 2 uker', 3: 'Hver uke, 4 uker', 7: 'Hver uke, 8 uker', 11: 'Hver uke, 12 uker' }, 0)}</select></div>`}
      <div class="pf-save"><button class="btn block" type="submit">${x ? 'Lagre' : 'Legg til i planen'}</button></div>
    </form>`;
  }

  function planItemSheet(x) {
    const k = PLAN_KINDS[x.kind] || PLAN_KINDS.notat;
    const isAthlete = !isFollower();
    const canEdit = Plan.canWrite && Plan.mine(x);
    const dayIdx = (new Date(x.date + 'T12:00:00').getDay() + 6) % 7;
    return `<div class="pdetail">
        <div class="row" style="justify-content:flex-start;gap:12px">${kindIcon(x.kind, 'lg', x)}
          <div><div class="muted small">${esc(k.label)} · ${esc(DAY_NAMES[dayIdx])} ${esc(shortDate(x.date))}${x.time ? ' kl. ' + esc(x.time) : ''}</div>
          <div style="font-size:20px;font-weight:700">${esc(x.title)}</div></div></div>
        ${planMeta(x) ? `<p class="muted small" style="margin:10px 0 0">${esc(planMeta(x))}</p>` : ''}
        ${x.details ? `<div class="pdesc">${esc(x.details)}</div>` : ''}
        ${(() => { const ph = planPrehab(x); return ph ? `<div class="pph-box"><b>${glyph('shield', 'inl')} ${esc(tr('Forebygging etterpå, 10 min'))}</b>
          <ul>${ph.map((f) => `<li><b>${esc(tr(f.name))}</b> <small>${esc(tr(PC.FOCUS_KIND[f.kind]))}</small><span>${esc(tr(f.short || f.tip))}</span></li>`).join('')}</ul>
          <small class="muted">${esc(tr('Fra kartleggingen din. Hvert område får to økter i uka.'))}</small></div>` : ''; })()}
        ${Array.isArray(x.exercises) && x.exercises.length ? `<h3 style="margin:16px 0 8px">Øvelser</h3>${exRows(x.exercises, false).replace(/data-ex-view="/g, `data-plan-id="${esc(x.id)}" data-ex-view="`)}` : ''}
        ${x.missed ? `<p class="small pmiss" style="font-weight:600;margin-top:12px">✕ ${esc(tr('Ikke fullført'))}</p>` : x.done ? `<p class="small" style="color:var(--green);font-weight:600;margin-top:12px">✓ Gjort${x.doneAt ? ' ' + esc(new Date(x.doneAt).toLocaleDateString(LOC, { weekday: 'long', hour: '2-digit', minute: '2-digit' })) : ''}</p>` : ''}
      </div>
      ${isAthlete && Plan.canWrite ? `
        ${x.kind === 'trening' && !x.sessionId ? `<button class="btn block start-btn" data-action="plan-start" data-id="${esc(x.id)}">▶ Start økta</button>
          <p class="muted small" style="margin:6px 2px 10px">Tiden tas automatisk. Når du avslutter, svarer du på hvordan kroppen føltes og hvor tungt det var.</p>
          <button class="btn block ghost" data-action="plan-log" data-id="${esc(x.id)}">Logg i etterkant</button>` : ''}
        <button class="btn block ${x.kind === 'trening' && !x.sessionId ? 'ghost' : ''}" style="margin-top:10px" data-action="plan-toggle" data-id="${esc(x.id)}">${x.done ? 'Åpne igjen' : 'Marker som gjort'}</button>
        <form data-form="plan-note" novalidate style="margin-top:14px">
          <input type="hidden" name="id" value="${esc(x.id)}">
          <div class="field"><span>Kommentar${x.createdByRole === 'coach' && !Plan.local() ? ' til treneren' : ''}</span><textarea name="athleteNote" rows="2" maxlength="1000" placeholder="Hvordan gikk det?">${esc(x.athleteNote || '')}</textarea></div>
          <button class="btn small ghost" type="submit">Lagre kommentar</button>
        </form>`
      : x.athleteNote ? `<div class="pdesc"><b>Kommentar fra utøveren</b><br>${esc(x.athleteNote)}</div>` : ''}
      ${canEdit ? `<h4 class="sec" style="margin-top:16px">${esc(tr('Flytt til'))}</h4><div class="pmove">${Array.from({ length: 7 }, (_, i) => PC.addDays(weekStartOf(x.date), i)).map((d, i) => `<button type="button" class="pmove-d" data-action="plan-move" data-id="${esc(x.id)}" data-date="${d}" aria-pressed="${d === x.date}"><small>${esc(tr(DAY_NAMES[i]).slice(0, 2))}</small><b>${Number(d.slice(8))}</b></button>`).join('')}
        <button type="button" class="pmove-d nx" data-action="plan-move" data-id="${esc(x.id)}" data-date="${PC.addDays(x.date, 7)}"><small>+1</small><b>${esc(tr('uke'))}</b></button></div>` : ''}
      ${canEdit || Plan.canDelete(x) ? `<div class="list" style="margin-top:16px">
        ${canEdit ? `<button class="setting" data-open-sheet="plan-edit" data-id="${esc(x.id)}"><span>Rediger</span><span>›</span></button>` : ''}
        ${Plan.canWrite ? `<button class="setting" data-open-sheet="tpl-save" data-id="okt:${esc(x.id)}"><span>Lagre som mal</span><span>›</span></button>` : ''}
        ${Plan.canDelete(x) ? `<button class="setting" data-action="plan-delete" data-id="${esc(x.id)}" style="color:var(--red)"><span>Slett fra planen</span><span></span></button>` : ''}
      </div>` : ''}`;
  }

  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.4" fill="currentColor"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  // Kort som viser at noe krever Pro, med vei videre til abonnementssiden.
  function proLock(title, text, plan) {
    const pl = plan || 'pro';
    return `<button type="button" class="card tap lockcard${pl === 'topp' ? ' lk-topp' : ''}" data-go="mer" data-sub="pro" data-plan-pick="${pl}">
      <span class="lk">${LOCK}</span>
      <div><div class="row" style="justify-content:flex-start;gap:8px"><b>${esc(title)}</b><span class="pill pro">${esc(TIER_SHORT[pl])}</span></div>
      <div class="muted small">${esc(text)}</div></div><span class="chev">›</span></button>`;
  }

  // Pris delt i beløp og periode («19,90 kr» + «per måned»), så den kan settes pent.
  function priceParts(plan) {
    const raw = String((CFG.plans[plan] || {}).price || '');
    const m = raw.match(/^(.*?)\s*\/\s*mnd\.?$/i);
    return m ? { amt: m[1], per: 'per måned' } : { amt: raw, per: '' };
  }
  function priceTag(plan, cls) {
    const p = priceParts(plan);
    return `<span class="price-tag${cls ? ' ' + cls : ''}"><span class="amt">${esc(p.amt)}</span>${p.per ? `<span class="per">${esc(p.per)}</span>` : ''}</span>`;
  }

  function freeBanner() {
    if (isPaid() || isFollower()) return '';
    // Smakebit på Utøver: viser dagsformen som venter, låst, og hva du får.
    const R = 34; const C = 2 * Math.PI * R;
    const c = state.checkins.find((x) => x.date === today());
    return `<button type="button" class="card tap pt" data-go="mer" data-sub="pro">
      <span class="pt-glow" aria-hidden="true"></span>
      <span class="pt-top"><span class="pt-badge">${glyph('star')}${esc(tr('Utøver'))}</span><span class="pt-free">${esc(tr('Du bruker Gratis'))}</span></span>
      <span class="pt-hero">
        <span class="pt-ring" aria-hidden="true"><svg viewBox="0 0 84 84">
          <defs><linearGradient id="ptg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb37a"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>
          <circle cx="42" cy="42" r="${R}" class="pt-track"/>
          <circle cx="42" cy="42" r="${R}" class="pt-arc" stroke-dasharray="${C.toFixed(1)}" style="--c:${C.toFixed(1)};--to:${(C * 0.26).toFixed(1)}" transform="rotate(-90 42 42)"/>
        </svg><b>74</b>${glyph('lock', 'pt-lock')}</span>
        <span class="pt-copy"><b>${esc(tr('Dagsformen din venter'))}</b><span>${esc(tr(c ? 'Innsjekken din er gjort. Se hva den betyr for treningen i dag.' : 'Sjekk inn hver morgen og få svar på om du bør trene hardt eller rolig.'))}</span></span>
      </span>
      <span class="pt-list">
        ${[['heart', 'Dagsform og trafikklys hver morgen'], ['trend', 'Trender, belastning og progresjon'], ['spark', 'AI-trener som kjenner treningen din']].map(([g, t], i) => `<span style="--i:${i}">${glyph(g)}${esc(tr(t))}</span>`).join('')}
      </span>
      <span class="pt-foot">${priceTag('pro')}<span class="pt-cta">${esc(tr('Se Utøver'))}${glyph('right')}</span></span>
    </button>`;
  }

  // Hjem i Gratis: dagens innsjekk, plan og økter, uten score og trender.
  function viewHjemFree() {
    const t = today();
    const todays = state.sessions.filter((x) => x.date === t);
    const S = PC.computeState(state, t);
    const anim = homeAnim();
    return `<div class="home${anim}">
      <div class="screen-head">
        <div><div class="greet">${esc(new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }))}</div>
          <h1>Hei, ${esc(state.athlete.name || (me && me.name) || 'der')}</h1></div>
        ${Notif.bell()}
      </div>
      ${parentHomeHtml()}
      ${profileDone() ? profileFocusHtml() : profileCardHtml()}
      ${freeBanner()}
      ${topicTiles(S, false)}
      ${energyCardHtml()}
      ${todayPlanHtml()}
      <h2>Økter i dag</h2>
      ${recentStrip(todays)}
      <div style="margin-top:14px">${proLock('Trender og belastning', 'Belastningsforhold, 14-dagers graf, ukesummer og progresjon over tid.')}</div></div>`;
  }

