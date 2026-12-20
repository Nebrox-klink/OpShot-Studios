  // ---------- Venner: sosial profil, følge og feed ----------
  // Som Strava og Whoop: en profil andre kan følge, og en feed med økter, tester og aktivitetsnivå.
  // Bare treningsdata deles. Innsjekk (søvn, stress, humør, smerte), kosthold, vekt, syklus, skader og notater deles aldri.
  const Social = {
    view: 'feed', me: null, feed: null, more: false, profile: null, profileId: null, q: '', users: null, suggested: true, busy: false, loadingMe: false, timer: null,
    isOpen: false,
    reset() { Object.assign(this, { view: 'feed', me: null, feed: null, more: false, profile: null, profileId: null, q: '', users: null, isOpen: false, homeTried: false }); paintSocial(); },
    // Venner åpnes som en egen skjerm over appen, som i Instagram, og lukkes tilbake dit man var.
    async open(view, userId) {
      closeSheet();
      this.isOpen = true;
      this.view = view || 'feed';
      this.profile = null; this.showN = 10;
      if (this.view === 'feed') this.feed = null;
      if (this.view === 'finn') this.users = null;
      document.documentElement.classList.add('soc-open');
      render(); socTop();
      if (userId) { await this.loadMe(); if (me && userId === me.id) { this.view = 'meg'; render(); } else await this.openProfile(userId); }
    },
    close() {
      this.isOpen = false;
      document.documentElement.classList.remove('soc-open');
      paintSocial();
      render();
    },
    on() { return !!(this.me && this.me.profile && this.me.profile.on); },
    // Første gang: be om å se over den sosiale profilen, så venneforslag. Venter til oppstarten er ferdig.
    setupKey() { return 'pc.socSetup.' + (me ? me.id : ''); },
    setupDue() {
      return !!(token && me && !me.introPending && !isFollower() && !isParentOnly() && this.me && this.me.profile && this.me.profile.fresh && this.me.profile.on
        && localStorage.getItem(this.setupKey()) !== 'done');
    },
    maybeSetup() {
      const idle = () => this.setupDue() && !this.isOpen && !Intro.on && !Kart.on && !$('#sheet-root').innerHTML.trim() && !$('#intro-root') && !$('#kart-root');
      if (!idle() || this.setupT) return;
      this.setupT = setTimeout(() => {
        this.setupT = 0;
        if (!idle()) return;
        localStorage.setItem(this.setupKey(), 'done');
        this.open('oppsett');
      }, 1200);
    },
    async loadMe() {
      if (!token || this.loadingMe) return;
      this.loadingMe = true;
      try { this.me = await api('GET', '/api/social/me'); } catch (e) { toast(e.message, true); } finally { this.loadingMe = false; }
    },
    async loadFeed(more) {
      const skip = more && this.feed ? this.feed.length : 0;
      const r = await api('GET', '/api/social/feed?skip=' + skip);
      this.feed = more && this.feed ? this.feed.concat(r.posts) : r.posts;
      this.more = r.more;
    },
    // Noe i egne data er endret (økt logget, planpunkt krysset av): hent feeden på nytt i stillhet, så den er oppdatert.
    stale() {
      if (!token || !this.feed) return;
      clearTimeout(this.staleT);
      this.staleT = setTimeout(() => {
        if (this.busy) return;
        this.loadFeed().then(() => { if (this.isOpen || tab === 'hjem') render(); }).catch(() => {});
      }, 400);
    },
    async loadUsers() {
      const r = await api('GET', '/api/social/users?q=' + encodeURIComponent(this.q));
      this.users = r.users; this.suggested = r.suggested;
    },
    async openProfile(id) {
      this.showN = 10;
      this.profileId = id; this.profile = null; this.view = 'profil';
      render(); socTop();
      try { this.profile = (await api('GET', '/api/social/users/' + encodeURIComponent(id))).profile; } catch (e) { toast(e.message, true); this.view = 'feed'; }
      render();
    },
    // Henter det som mangler for visningen som vises nå.
    ensure() {
      if (!token) return;
      if (!this.me) { this.loadMe().then(render); return; }
      if (!this.on()) return;
      if (this.view === 'feed' && !this.feed && !this.busy) { this.busy = true; this.loadFeed().catch((e) => toast(e.message, true)).finally(() => { this.busy = false; render(); }); }
      if (this.view === 'finn' && !this.users && !this.busy) { this.busy = true; this.loadUsers().catch((e) => toast(e.message, true)).finally(() => { this.busy = false; render(); }); }
      if (this.view === 'meg' && !this.profile && !this.busy && me) { this.busy = true; api('GET', '/api/social/users/' + me.id).then((r) => { this.profile = r.profile; this.profileId = me.id; }).catch((e) => toast(e.message, true)).finally(() => { this.busy = false; render(); }); }
    },
    async refresh() {
      await this.loadMe();
      if (this.view === 'feed') await this.loadFeed();
      if (this.view === 'finn') await this.loadUsers();
      if ((this.view === 'profil' || this.view === 'meg') && this.profileId) this.profile = (await api('GET', '/api/social/users/' + this.profileId)).profile;
    },
    async save(patch) {
      const r = await api('PUT', '/api/social/me', patch);
      if (this.me) this.me.profile = r.profile; else await this.loadMe();
      this.feed = null; this.profile = null; this.users = null;
      return r.profile;
    },
    async follow(id) {
      const r = await api('POST', '/api/social/follow/' + id);
      toast('Forespørsel sendt. Du ser treningen når den er godtatt.');
      this.feed = null;
      await this.refresh();
    },
    async unfollow(id) { await api('DELETE', '/api/social/follow/' + id); this.feed = null; await this.refresh(); },
    async kudos(owner, post, title) {
      const r = await api('POST', '/api/social/kudos', { owner, post, title });
      for (const list of [this.feed, this.profile && this.profile.posts]) {
        const x = (list || []).find((p) => p.id === post && p.owner && p.owner.id === owner);
        if (x) { x.kudos = r.kudos; x.mine = r.mine; if (r.mine && me && !x.kudosBy.includes(me.name)) x.kudosBy = x.kudosBy.concat(me.name).slice(-3); if (!r.mine && me) x.kudosBy = x.kudosBy.filter((n) => n !== me.name); }
      }
    },
  };

  function socTop() { const r = $('#soc-root .soc-screen'); if (r) r.scrollTop = 0; }
  function paintSocial() {
    let root = document.getElementById('soc-root');
    if (!Social.isOpen) { if (root) root.remove(); return; }
    if (!root) {
      root = document.createElement('div');
      root.id = 'soc-root';
      root.innerHTML = '<div class="soc-screen" role="dialog" aria-modal="true" aria-label="Venner"></div>';
      document.body.appendChild(root);
      // Sveip fra venstre kant for å lukke, som i Instagram.
      let x0 = null, y0 = null;
      root.addEventListener('touchstart', (e) => { const t = e.touches[0]; x0 = t.clientX < 40 ? t.clientX : null; y0 = t.clientY; }, { passive: true });
      root.addEventListener('touchend', (e) => {
        if (x0 == null) return;
        const t = e.changedTouches[0];
        if (t.clientX - x0 > 80 && Math.abs(t.clientY - y0) < 60) { if (Social.view === 'profil') { Social.view = 'feed'; Social.profile = null; render(); } else Social.close(); }
        x0 = null;
      }, { passive: true });
    }
    const scr = root.firstElementChild;
    const y = scr.scrollTop;
    const keep = document.activeElement && document.activeElement.id === 'soc-q';
    scr.innerHTML = viewSosial();
    scr.scrollTop = y;
    if (keep) { const i = $('#soc-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  }
  // Knapp øverst på Hjem: åpner Venner, med tall for forespørsler.
  function socBtnHtml() {
    if (!token) return '';
    const n = Social.me ? Social.me.requests.length : 0;
    return `<button type="button" class="hbtn soc-btn" data-action="soc-open" aria-label="${esc(tr('Venner'))}${n ? `, ${n} ${esc(tr('forespørsler'))}` : ''}">${glyph('users')}<span class="bell-badge"${n ? '' : ' hidden'}>${n}</span></button>`;
  }
  // Rad med venner øverst på Hjem, som stories: ring rundt dem som har trent de siste to dagene.
  function socStoriesHtml() {
    if (!token || !Social.on() || !Social.me) return '';
    const recent = {};
    for (const x of Social.feed || []) if (x.owner && (!recent[x.owner.id] || x.date > recent[x.owner.id])) recent[x.owner.id] = x.date;
    const list = Social.me.following.filter((f) => f.status === 'ok')
      .sort((a, b) => (recent[b.id] || '').localeCompare(recent[a.id] || ''));
    const fresh = (id) => recent[id] && PC.daysBetween(recent[id], today()) <= 1;
    const item = (attrs, inner, label, ring) => `<button type="button" class="st-item" ${attrs}><span class="st-ring${ring ? ' on' : ''}">${inner}</span><small>${esc(label)}</small></button>`;
    return `<div class="stories" role="list" aria-label="${esc(tr('Venner'))}">
      ${item('data-action="soc-open"', `<span class="avatar">${esc(initialsOf((me && me.name) || '?'))}</span>`, tr('Feed'), false)}
      ${list.slice(0, 12).map((f) => item(`data-action="soc-open" data-id="${esc(f.id)}"`, `<span class="avatar">${esc(initialsOf(f.name))}</span>`, (f.name || '').split(' ')[0], fresh(f.id))).join('')}
      ${item('data-action="soc-open" data-kind="finn"', `<span class="avatar st-add">${glyph('adduser')}</span>`, tr('Finn venner'), false)}</div>`;
  }
  const socWhen = (d) => {
    const n = Math.round((new Date(today() + 'T12:00:00') - new Date(d + 'T12:00:00')) / 86400000);
    return n === 0 ? tr('I dag') : n === 1 ? tr('I går') : n < 7 ? `${n} ${tr('dager siden')}` : shortDate(d, { day: 'numeric', month: 'short' });
  };
  const socType = (t) => tr(SESSION_TYPES[t] || t);
  const socFmtVal = (v, unit) => `${fmt(v, unit === 's' ? 2 : v % 1 ? 1 : 0)} ${unit}`;

  // Visualiseringen øverst i et innlegg: bilde, kroppen med musklene økta traff, intensitetsmåler eller store tall.
  function spVisual(x) {
    if (x.photo) return `<div class="spv spv-photo"><img src="${x.photo}" alt="${esc(tr('Bilde fra økta'))}" loading="lazy"></div>`;
    const kind = x.cover || (x.regions && x.regions.length ? 'kropp' : 'tall');
    const feel = x.feel ? `<span class="spv-feel" title="${esc(tr(FEEL_TEXT[x.feel]))}">${FEEL_FACE[x.feel]}<small>${esc(tr(FEEL_TEXT[x.feel]))}</small></span>` : '';
    if (kind === 'kropp' && x.regions && x.regions.length) {
      const lv = Object.fromEntries(x.regions.map((r, i) => [r, 1 - i * 0.22]));
      // Forfra og bakfra side om side når økta traff begge sider, så rygg og sete også synes. Prikken ved navnet har samme farge som muskelen.
      const BACK = ['rygg', 'korsrygg', 'sete', 'baklar', 'nakke'];
      const views = [x.regions.some((r) => !BACK.includes(r)) ? 'front' : null, x.regions.some((r) => BACK.includes(r)) ? 'back' : null].filter(Boolean);
      return `<div class="spv spv-body"><div class="spv-figs n${views.length}">${views.map((v) => `<figure><div class="spv-fig">${bodyFig({ view: v, lv })}</div><figcaption>${esc(tr(v === 'back' ? 'Bak' : 'Foran'))}</figcaption></figure>`).join('')}</div>
        <div class="spv-txt"><small>${esc(tr('Trente'))}</small>${x.regions.slice(0, 4).map((r) => `<b><i style="background:${figMix(lv[r])}"></i>${esc(tr(FIG_REGIONS[r] || r))}</b>`).join('')}${feel}</div></div>`;
    }
    if (kind === 'intensitet' && x.rpe != null) {
      const a = Math.max(0, Math.min(10, x.rpe)) / 10;
      const deg = -90 + a * 180;
      return `<div class="spv spv-int"><svg viewBox="0 0 120 70" aria-hidden="true"><defs><linearGradient id="spvg-${esc(x.id.replace(/\W/g, ''))}" x1="0" x2="1"><stop offset="0" stop-color="#ffd6b0"/><stop offset=".55" stop-color="#f26a2e"/><stop offset="1" stop-color="#c92a2a"/></linearGradient></defs>
        <path d="M12 62a48 48 0 0 1 96 0" fill="none" stroke="rgba(127,127,127,.18)" stroke-width="10" stroke-linecap="round"/>
        <path d="M12 62a48 48 0 0 1 96 0" fill="none" stroke="url(#spvg-${esc(x.id.replace(/\W/g, ''))})" stroke-width="10" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.round(a * 100)} 100"/>
        <g style="transform:rotate(${deg}deg);transform-origin:60px 62px"><path d="M60 62 L60 22" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></g><circle cx="60" cy="62" r="5" fill="currentColor"/></svg>
        <div class="spv-txt"><small>${esc(tr('Intensitet'))}</small><b>${x.rpe}/10</b><span>${esc(tr(RPE_TEXT[x.rpe] || ''))}</span>${feel}</div></div>`;
    }
    // Varighet og intensitet står allerede øverst; her vises belastningen stort, ellers bare kroppsfølelsen.
    if (x.load == null && !feel) return '';
    return `<div class="spv spv-num">${x.load != null ? `<b>${fmt(x.load, 0)}<small> ${esc(tr('belastning'))}</small></b>` : ''}${feel}</div>`;
  }

  // Belastning (minutter × anstrengelse) vises som fem streker som fylles opp, med ordet ved siden av. Ikke tall.
  // Nivået følger total belastning, men kan aldri gå over intensiteten: 8/10 gir høyst fire streker, bare 9–10/10 kan gi fem.
  const LOAD_LV = ['Lett', 'Moderat', 'Middels', 'Hard', 'Svært hard'];
  function socLoadHtml(x) {
    const L = Number(x.load); if (!(L > 0)) return '';
    let n = L < 120 ? 1 : L < 250 ? 2 : L < 450 ? 3 : L < 800 ? 4 : 5;
    if (x.rpe != null) n = Math.min(n, Math.max(1, Math.ceil(Number(x.rpe) / 2)));
    return `<div class="sp-load l${n}" role="img" aria-label="${esc(tr('Belastning'))}: ${esc(tr(LOAD_LV[n - 1]))}, ${n} ${esc(tr('av'))} 5">
      <span class="sp-lbar" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>
      <span class="sp-ltx"><b>${esc(tr('Belastning'))}</b><small>${esc(tr(LOAD_LV[n - 1]))}</small></span></div>`;
  }
  const socDur = (m) => { m = Math.round(Number(m) || 0); return m >= 60 ? `${Math.floor(m / 60)} t${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; };
  function socPostHtml(x, showOwner) {
    const o = x.owner || {};
    const head = showOwner !== false ? `<button type="button" class="sp-head" data-action="soc-user" data-id="${esc(o.id)}">
        <span class="avatar sm">${esc(initialsOf(o.name || '?'))}</span>
        <span><b>${esc(o.name || '')}</b><small>${esc(socWhen(x.date))}${o.sport ? ' · ' + esc(tr(o.sport)) : ''}</small></span></button>` : `<div class="sp-date muted small">${esc(socWhen(x.date))}</div>`;
    let body;
    if (x.kind === 'test') {
      const better = x.delta != null && x.delta !== 0 && (x.higher ? x.delta > 0 : x.delta < 0);
      body = `<div class="sp-title">${x.pr ? `<span class="pill ok">${glyph('star')} ${esc(tr('Personlig rekord'))}</span> ` : ''}${esc(tr(x.label))}</div>
        <div class="sp-big">${esc(socFmtVal(x.value, x.unit))}${x.delta != null && x.delta !== 0 ? ` <small class="${better ? 'up' : 'down'}">${x.delta > 0 ? '+' : ''}${esc(fmt(x.delta, x.unit === 's' ? 2 : 1))} ${esc(x.unit)}</small>` : ''}</div>`;
    } else {
      // Øverst: tittel, varighet og intensitet, så det er lett å se hva økta var. Visualiseringen og resten av tallene under.
      const st = [x.km ? [fmt(x.km, 1) + ' km', 'Distanse'] : null, x.load != null && (x.cover === 'kropp' || x.cover === 'intensitet' || (!x.cover && x.regions && x.regions.length) || x.photo) ? ['load'] : null,
        x.hrAvg ? [x.hrAvg + ' bpm', 'Snittpuls'] : null, x.rounds ? [String(x.rounds), 'Runder'] : null, x.sprints ? [String(x.sprints), 'Sprinter'] : null].filter(Boolean).slice(0, 3);
      const iz = x.rpe == null ? null : x.rpe <= 3 ? 'lett' : x.rpe <= 6 ? 'mod' : x.rpe <= 8 ? 'hard' : 'maks';
      const izTxt = { lett: 'Lett', mod: 'Moderat', hard: 'Hard', maks: 'Maks' };
      body = `<div class="sp-top"><b class="sp-tt">${esc(x.title || socType(x.type))}</b>
          <div class="sp-meta">${x.minutes ? `<span class="sp-dur">${glyph('watch', 'inl')} ${esc(socDur(x.minutes))}</span>` : ''}
            ${iz ? `<span class="sp-int i-${iz}"><span class="sp-ib">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= Math.ceil(x.rpe / 2) ? 'on' : ''}"></i>`).join('')}</span>${esc(tr(izTxt[iz]))} · ${x.rpe}/10</span>` : ''}
            ${x.title ? `<span class="sp-type">${esc(socType(x.type))}</span>` : ''}${x.fromPlan ? `<span class="pill plan">${glyph('target')} ${esc(tr('Fra planen'))}</span>` : ''}</div></div>
        ${spVisual(x)}
        ${st.length ? `<div class="sp-stats">${st.map(([v, l]) => (v === 'load' ? socLoadHtml(x) : `<div><b>${esc(v)}</b><small>${esc(tr(l))}</small></div>`)).join('')}</div>` : ''}`;
    }
    const by = x.kudosBy && x.kudosBy.length ? `<span class="muted small">${esc(x.kudosBy.join(', '))}${x.kudos > x.kudosBy.length ? ` ${esc(tr('og'))} ${x.kudos - x.kudosBy.length} ${esc(tr('til'))}` : ''}</span>` : '';
    const own = me && o.id === me.id;
    return `<article class="card sp">${head}${body}
      <div class="sp-foot"><button type="button" class="sp-kudos${x.mine ? ' on' : ''}${x.id === Social.popId ? ' pop' : ''}" data-action="soc-kudos" data-owner="${esc(o.id)}" data-id="${esc(x.id)}" ${own && !x.kudos ? 'disabled' : ''} aria-pressed="${!!x.mine}">
        ${glyph('heart')}<span>${x.kudos ? x.kudos : ''} ${esc(tr(own ? 'Heia' : x.mine ? 'Heiet' : 'Heia'))}</span></button>${by}</div></article>`;
  }

  function socUserRow(x, extra) {
    const st = x.status;
    const btn = extra != null ? extra
      : st === 'ok' ? `<button type="button" class="btn small ghost" data-action="soc-unfollow" data-id="${esc(x.id)}">${esc(tr('Følger'))}</button>`
      : st === 'pending' ? `<button type="button" class="btn small ghost" data-action="soc-unfollow" data-id="${esc(x.id)}">${esc(tr('Venter'))}</button>`
      : `<button type="button" class="btn small" data-action="soc-follow" data-id="${esc(x.id)}">${esc(tr('Følg'))}</button>`;
    return `<div class="soc-user"><button type="button" class="sp-head" data-action="soc-user" data-id="${esc(x.id)}">
        <span class="avatar sm">${esc(initialsOf(x.name || '?'))}</span>
        <span><b>${esc(x.name)}</b><small>@${esc(x.username)}${x.sport ? ' · ' + esc(tr(x.sport)) : ''}</small></span></button>${btn}</div>`;
  }

  function socActivityHtml(a) {
    if (!a) return '';
    const max = Math.max(60, ...a.weeks.map((w) => w.minutes));
    return `<section class="card soc-act">
      <div class="row"><h3 style="margin:0">${esc(tr('Aktivitetsnivå'))}</h3>${a.level ? `<span class="pill lvl-${esc(a.level.key)}">${esc(tr(a.level.label))}</span>` : ''}</div>
      <div class="soc-kpis">
        <div><b>${fmt(a.minPerWeek, 0)}</b><small>${esc(tr('min per uke'))}</small></div>
        <div><b>${fmt(a.sessionsPerWeek, 1)}</b><small>${esc(tr('økter per uke'))}</small></div>
        <div><b>${a.activeWeeks}</b><small>${esc(tr('aktive uker på rad'))}</small></div></div>
      <div class="soc-bars" aria-label="${esc(tr('Minutter per uke, siste 12 uker'))}">${a.weeks.map((w, i) => `<i style="height:${Math.max(4, Math.round(w.minutes / max * 100))}%" class="${i === a.weeks.length - 1 ? 'now' : ''}" title="${esc(tr('Uke'))} ${isoWeek(w.week)}: ${w.minutes} min"></i>`).join('')}</div>
      <p class="muted small" style="margin:6px 0 0">${esc(tr('Minutter per uke, siste 12 uker. Anbefalt for voksne er 150–300 minutter.'))}</p></section>`;
  }

  function socProfileHtml(p) {
    if (!p) return '<p class="muted">Laster …</p>';
    const followBtn = p.me ? `<button type="button" class="btn small ghost" data-open-sheet="soc-settings">${esc(tr('Rediger'))}</button>`
      : p.status === 'ok' ? `<button type="button" class="btn small ghost" data-action="soc-unfollow" data-id="${esc(p.id)}">${esc(tr('Følger'))}</button>`
      : p.status === 'pending' ? `<button type="button" class="btn small ghost" data-action="soc-unfollow" data-id="${esc(p.id)}">${esc(tr('Forespørsel sendt'))}</button>`
      : `<button type="button" class="btn small" data-action="soc-follow" data-id="${esc(p.id)}">${esc(tr(p.followsYou ? 'Be om å følge tilbake' : 'Be om å følge'))}</button>`;
    const s = p.stats || {};
    return `<section class="card soc-prof">
        <span class="avatar lg">${esc(initialsOf(p.name || '?'))}</span>
        <div class="sp-who"><b>${esc(p.name)}</b>${p.sport ? `<span class="soc-type">${glyph('run', 'inl')} ${esc(tr(p.sport))}</span>` : ''}<small>@${esc(p.username)}</small>
          ${p.bio ? `<p class="small" style="margin:6px 0 0">${esc(p.bio)}</p>` : ''}</div>
        <div class="soc-counts"><div><b>${p.followers}</b><small>${esc(tr('følgere'))}</small></div><div><b>${p.following}</b><small>${esc(tr('følger'))}</small></div>
          ${s.total ? `<div><b>${s.total.sessions}</b><small>${esc(tr('økter'))}</small></div>` : ''}</div>
        <div class="soc-act-btn">${followBtn}${p.followsYou && !p.me ? `<span class="muted small">${esc(tr('Følger deg'))}</span>` : ''}</div></section>
      ${!p.visible ? `<section class="card empty-hero"><span class="eh-ic">${glyph('users')}</span><b>${esc(tr(p.status === 'pending' ? 'Venter på svar' : 'Send en forespørsel'))}</b>
          <p class="muted small">${esc(tr(p.status === 'pending' ? 'Du ser øktene og fremgangen når forespørselen er godtatt.' : 'Når forespørselen er godtatt, ser du øktene, aktivitetsnivået og testene.'))}</p></section>` : `
      ${socActivityHtml(s.activity)}
      ${s.topTypes && s.topTypes.length ? `<section class="card"><h3 style="margin:0 0 8px">${esc(tr('Mest trent siste 4 uker'))}</h3>
        <div class="chips">${s.topTypes.map((t) => `<span class="pill">${esc(socType(t.type))} · ${t.n}</span>`).join('')}</div></section>` : ''}
      ${s.bests && s.bests.length ? `<section class="card"><h3 style="margin:0 0 6px">${esc(tr('Beste resultater'))}</h3>
        ${s.bests.map((b) => `<div class="kv"><span>${esc(tr(b.label))}</span><b>${esc(socFmtVal(b.value, b.unit))}${b.change ? ` <small class="${(b.higher ? b.change > 0 : b.change < 0) ? 'up' : 'down'}">${b.change > 0 ? '+' : ''}${esc(fmt(b.change, b.unit === 's' ? 2 : 1))}</small>` : ''}</b></div>`).join('')}
        <p class="muted small" style="margin:6px 0 0">${esc(tr('Endring fra første test til beste resultat.'))}</p></section>` : ''}
      <h2>${esc(tr('Aktivitet'))}</h2>
      ${(p.posts || []).length ? p.posts.slice(0, Social.showN || 10).map((x) => socPostHtml(x, false)).join('') + (p.posts.length > (Social.showN || 10) ? `<button type="button" class="btn block ghost" data-action="soc-showmore">${esc(tr('Vis flere'))}</button>` : '') : `<p class="muted">${esc(tr(p.me ? 'Øktene og testene du logger, vises her.' : 'Ingen økter eller tester de siste 90 dagene.'))}</p>`}`}`;
  }

  function socIntroHtml() {
    const pr = (Social.me && Social.me.profile) || { share: { sessions: true, tests: true, activity: true }, private: true };
    return `<section class="card soc-intro"><span class="eh-ic">${glyph('users')}</span>
      <h3>${esc(tr('Følg venner og treningspartnere'))}</h3>
      <p class="muted small">${esc(tr('Lag en profil som andre kan følge. Da ser dere hverandres økter, aktivitetsnivå og fremgang i en felles feed, og kan heie på hverandre.'))}</p>
      ${socSettingsForm(pr, true)}</section>`;
  }

  function socSettingsForm(pr, first, label) {
    const sh = pr.share || {};
    const chk = (k, label, help) => `<label class="soc-chk"><input type="checkbox" name="share_${k}" ${sh[k] !== false ? 'checked' : ''}><span><b>${esc(tr(label))}</b><small>${esc(tr(help))}</small></span></label>`;
    return `<form data-form="soc-set" novalidate>
      <input type="hidden" name="first" value="${first ? '1' : ''}">
      <h4 class="sec">${esc(tr('Dette deles'))}</h4>
      ${chk('sessions', 'Økter', 'Type, tid, belastning, intensitet, puls og distanse')}
      ${chk('activity', 'Aktivitetsnivå', 'Minutter og økter per uke, siste 12 uker')}
      ${chk('tests', 'Tester og progresjon', 'Resultater, personlige rekorder og fremgang')}
      <p class="muted small soc-never">${glyph('ok')} ${esc(tr('Deles aldri: innsjekk (søvn, stress, humør, smerte), kosthold, vekt, syklus, skader, notater og mål.'))}</p>
      <h4 class="sec">${esc(tr('Hvem kan se'))}</h4>
      <p class="muted small" style="margin:0 2px 6px">${esc(tr('Bare følgere du har godtatt. Alle som vil følge deg, sender en forespørsel som du godtar eller avslår, på samme måte som en trener. Navnet og brukernavnet ditt kan søkes opp.'))}</p>
      <div class="soc-cmp">
        <div><b>${glyph('users')} ${esc(tr('Venner'))}</b><span>${esc(tr('Sender forespørsel som du godtar. Ser bare treningen du deler her.'))}</span></div>
        <div><b>${glyph('target')} ${esc(tr('Trener'))}</b><span>${esc(tr('Kobles med kode du lager. Ser også innsjekk, kosthold, vekt, skader og plan.'))}</span></div></div>
      <label class="field"><span>${esc(tr('Om deg (valgfritt)'))}</span><input name="bio" maxlength="160" value="${esc(pr.bio || '')}" placeholder="${esc(tr('F.eks. Løper og bryter fra Bergen'))}"></label>
      <button class="btn block" type="submit">${esc(tr(label || (first ? 'Slå på profilen' : 'Lagre')))}</button>
      ${!first && pr.on ? `<button type="button" class="btn block danger" style="margin-top:10px" data-action="soc-off">${esc(tr('Slå av profilen'))}</button>
        <p class="muted small" style="margin:6px 2px 0">${esc(tr('Når profilen er av, ser ingen treningen din, og du vises ikke i søk. Følgerne beholdes til du slår den på igjen.'))}</p>` : ''}</form>`;
  }

  function viewSosial() {
    Social.ensure();
    const n0 = Social.me ? Social.me.requests.length : 0;
    const head = `<div class="soc-top"><button type="button" class="soc-x" data-action="soc-close" aria-label="${esc(tr('Lukk'))}">‹</button><h1>${esc(tr('Venner'))}</h1>
      ${Social.on() ? `<button type="button" class="soc-x" data-action="soc-view" data-id="finn" aria-label="${esc(tr('Finn venner'))}">${glyph('adduser')}${n0 ? `<span class="bell-badge">${n0}</span>` : ''}</button>` : '<span></span>'}</div>`;
    if (!token) return `${head}<p class="muted">${esc(tr('Venner og feed krever at du er logget inn.'))}</p>`;
    if (!Social.me) return `${head}<p class="muted">Laster …</p>`;
    if (!Social.on()) return head + socIntroHtml();
    if (Social.view === 'oppsett') {
      const pr = Social.me.profile;
      return `${head}<section class="card soc-intro"><span class="eh-ic">${glyph('users')}</span>
        <h3>${esc(tr('Din sosiale profil'))}</h3>
        <p class="muted small">${esc(tr('Venner kan følge deg og se økter og fremgang, og dere kan heie på hverandre. Se over hva som deles og skriv litt om deg selv.'))}</p>
        ${socSettingsForm(pr, true, 'Lagre og finn venner')}
        <button type="button" class="btn block ghost" style="margin-top:8px" data-action="soc-view" data-id="finn">${esc(tr('Hopp over'))}</button></section>`;
    }
    const reqs = Social.me.requests.length;
    const tabs = [['feed', 'Feed'], ['finn', 'Finn venner'], ['meg', 'Min profil']];
    const seg = `<div class="seg soc-seg" role="tablist">${tabs.map(([k, l]) => `<button type="button" data-action="soc-view" data-id="${k}" aria-pressed="${Social.view === k || (k === 'feed' && Social.view === 'profil')}">${esc(tr(l))}${k === 'finn' && reqs ? ` <span class="soc-badge">${reqs}</span>` : ''}</button>`).join('')}</div>`;
    let body = '';
    if (Social.view === 'profil') {
      body = `<button type="button" class="back small" data-action="soc-view" data-id="feed" style="margin-bottom:8px">‹ ${esc(tr('Feed'))}</button>${socProfileHtml(Social.profile)}`;
    } else if (Social.view === 'meg') {
      const hasData = Social.me.hasData;
      body = `${!hasData ? `<div class="ok-note">${esc(tr('Øktene dine vises når de er synket.'))}</div>` : ''}
        ${socProfileHtml(Social.profile)}`;
    } else if (Social.view === 'finn') {
      const m = Social.me;
      body = `<div class="field"><input id="soc-q" type="search" placeholder="${esc(tr('Søk på navn eller brukernavn'))}" value="${esc(Social.q)}" autocomplete="off" enterkeyhint="search"></div>
        ${m.requests.length ? `<h4 class="sec">${esc(tr('Forespørsler'))}</h4><section class="card soc-list">${m.requests.map((r) => socUserRow(r.user, `<span class="soc-btns"><button type="button" class="btn small" data-action="soc-approve" data-id="${esc(r.id)}">${esc(tr('Godta'))}</button><button type="button" class="btn small ghost" data-action="soc-deny" data-id="${esc(r.id)}">${esc(tr('Avslå'))}</button></span>`)).join('')}</section>` : ''}
        <h4 class="sec">${esc(tr(Social.suggested ? 'Forslag' : 'Resultater'))}</h4>
        ${Social.users == null ? '<p class="muted">Laster …</p>' : Social.users.length ? `<section class="card soc-list">${Social.users.map((x) => socUserRow(x)).join('')}</section>`
          : `<p class="muted small">${esc(tr(Social.suggested ? 'Søk etter venner med navn eller brukernavn. Bare de som har slått på profilen sin, vises.' : 'Fant ingen. Bare de som har slått på profilen sin, kan søkes opp.'))}</p>`}
        <p class="muted small">${esc(tr('Brukernavnet ditt er'))} <b>@${esc(me ? me.username : '')}</b>. ${esc(tr('Del det med venner så de finner deg.'))}</p>
        ${m.following.length ? `<h4 class="sec">${esc(tr('Du følger'))} (${m.following.length})</h4><section class="card soc-list">${m.following.map((x) => socUserRow(x)).join('')}</section>` : ''}
        ${m.followers.length ? `<h4 class="sec">${esc(tr('Følgere'))} (${m.followers.length})</h4><section class="card soc-list">${m.followers.map((x) => socUserRow(x, `<button type="button" class="btn small ghost" data-action="soc-remove" data-id="${esc(x.id)}">${esc(tr('Fjern'))}</button>`)).join('')}</section>` : ''}`;
    } else {
      const f = Social.feed;
      body = f == null ? '<p class="muted">Laster …</p>'
        : !f.length ? `<section class="card empty-hero"><span class="eh-ic">${glyph('users')}</span><b>${esc(tr('Feeden er tom'))}</b>
            <p class="muted small">${esc(tr('Følg venner, så kommer øktene og fremgangen deres her. Dine egne økter vises også.'))}</p>
            <button type="button" class="btn" data-action="soc-view" data-id="finn">${esc(tr('Finn venner'))}</button></section>`
        : f.map((x) => socPostHtml(x)).join('') + (Social.more ? `<button type="button" class="btn block ghost" data-action="soc-more">${esc(tr('Vis flere'))}</button>` : '');
    }
    return `${head}${seg}${body}`;
  }

  // Liten oppsummering på Hjem: siste fra dem du følger.
  function socHomeHtml() {
    if (!token || !Social.on() || !Social.feed) return '';
    const list = Social.feed.filter((x) => me && x.owner && x.owner.id !== me.id).slice(0, 2);
    if (!list.length) return '';
    return `<h2>${esc(tr('Venner'))}</h2>${list.map((x) => socPostHtml(x)).join('')}
      <button type="button" class="btn block ghost" data-action="soc-open" style="margin-bottom:8px">${esc(tr('Se hele feeden'))}</button>`;
  }

