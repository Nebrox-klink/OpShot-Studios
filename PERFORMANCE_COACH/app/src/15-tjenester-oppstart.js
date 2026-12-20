  // ---------- Varsler ----------
  // Serveren lager varsler (forespørsler, godkjenninger, plan, rødt lys, abonnement). Appen henter dem hvert
  // 30. sekund når den er åpen, viser et banner øverst for nye, og en liste bak bjelleikonet på Hjem.
  const NOTIF_SEEN_KEY = 'pc.notifSeen';
  const NOTIF_ICON = { request: 'adduser', approved: 'ok', plan: 'calendar', 'plan-done': 'ok', 'plan-note': 'chat', red: 'alert', billing: 'star', chat: 'chat', checkin: 'note', 'coach-set': 'target', assessment: 'trend', follow: 'users', 'follow-req': 'adduser', kudos: 'heart' };
  const Notif = {
    items: [],
    unread: 0,
    timer: null,
    reset() { this.items = []; this.unread = 0; this.hideBanner(); },
    bell() {
      if (!token) return '';
      const n = this.unread;
      return `<button class="bell" data-open-sheet="varsler" aria-label="Varsler${n ? `, ${n} uleste` : ''}">${BELL}<span class="bell-badge"${n ? '' : ' hidden'}>${n > 9 ? '9+' : n}</span></button>`;
    },
    paintBell() {
      document.querySelectorAll('.bell').forEach((b) => {
        const badge = b.querySelector('.bell-badge');
        badge.textContent = this.unread > 9 ? '9+' : String(this.unread);
        badge.hidden = !this.unread;
        b.setAttribute('aria-label', `Varsler${this.unread ? `, ${this.unread} uleste` : ''}`);
      });
    },
    async load() {
      if (!token) return;
      let r;
      try { r = await api('GET', '/api/notifications'); } catch (e) { return; }
      const seen = Number(localStorage.getItem(NOTIF_SEEN_KEY)) || 0;
      // En melding i samtalen som er åpen nå, er allerede lest.
      const openChat = r.items.filter((x) => !x.read && x.type === 'chat' && Chat.link && x.target && x.target.chat === Chat.link);
      if (openChat.length) { openChat.forEach((x) => { x.read = true; }); r.unread = Math.max(0, r.unread - openChat.length); api('POST', '/api/notifications/read', { ids: openChat.map((x) => x.id) }).catch(() => {}); }
      const fresh = r.items.filter((x) => !x.read && x.createdAt > seen);
      this.items = r.items;
      this.unread = r.unread;
      this.paintBell();
      if (!fresh.length) return;
      localStorage.setItem(NOTIF_SEEN_KEY, String(Math.max(...fresh.map((x) => x.createdAt))));
      this.banner(fresh[0], fresh.length - 1);
      this.refreshFor(fresh);
    },
    // Henter det som er endret, så skjermen viser det varselet handler om.
    async refreshFor(list) {
      const types = new Set(list.map((x) => x.type));
      if (types.has('billing')) { try { await refreshMe(); } catch (e) { /* offline */ } }
      if (types.has('request') || types.has('approved') || types.has('eat-low')) await loadLinks();
      else if (types.has('coach-set') || types.has('assessment')) await loadCoachSet();
      if (isFollower() && (types.has('approved') || types.has('red'))) await loadFollowed();
      if (types.has('plan') || types.has('plan-done') || types.has('plan-note')) Plan.loadedKey = null;
      if (types.has('chat')) await Chat.loadThreads();
      if (isFollower() && types.has('checkin')) await loadFollowed();
      if (!$('#sheet-root').innerHTML) render();
    },
    // Varsler om meldinger i en samtale som nettopp ble åpnet, merkes som lest.
    readChat(linkId) {
      const ids = this.items.filter((x) => !x.read && x.type === 'chat' && x.target && x.target.chat === linkId).map((x) => x.id);
      if (!ids.length) return;
      this.items.forEach((x) => { if (ids.includes(x.id)) x.read = true; });
      this.unread = Math.max(0, this.unread - ids.length);
      this.paintBell();
      api('POST', '/api/notifications/read', { ids }).catch(() => {});
    },
    start() {
      clearInterval(this.timer);
      this.load();
      this.timer = setInterval(() => { if (document.visibilityState === 'visible') this.load(); }, 30000);
    },
    listHtml() {
      if (!this.items.length) return '<div class="empty">Ingen varsler ennå. Her dukker forespørsler, endringer i planen og annet viktig opp.</div>';
      const ago = (ms) => {
        const min = Math.round((Date.now() - ms) / 60000);
        if (min < 1) return 'nå';
        if (min < 60) return `${min} min siden`;
        if (min < 1440) return `${Math.round(min / 60)} t siden`;
        return new Date(ms).toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
      };
      return `<div class="list notif-list">${this.items.map((x) => `<button class="item notif ${x.read ? '' : 'unread'}" data-notif="${esc(x.id)}">
          <span class="ni" aria-hidden="true">${glyph(NOTIF_ICON[x.type] || 'bell')}</span>
          <div style="flex:1;min-width:0"><div class="t">${esc(x.title)}</div>${x.body ? `<div class="s">${esc(x.body)}</div>` : ''}</div>
          <span class="muted small" style="white-space:nowrap">${esc(ago(x.createdAt))}</span></button>`).join('')}</div>`;
    },
    async markAllRead() {
      if (!this.unread) return;
      this.unread = 0;
      this.paintBell();
      try { await api('POST', '/api/notifications/read'); this.items.forEach((x) => { x.read = true; }); } catch (e) { /* prøver igjen neste gang */ }
    },
    banner(x, more) {
      let el = $('#nbanner');
      if (!el) {
        el = document.createElement('button');
        el.id = 'nbanner';
        el.className = 'nbanner';
        document.body.appendChild(el);
      }
      el.dataset.notif = x.id;
      el.innerHTML = `<span class="nb-app" aria-hidden="true"><img src="tenata-192.png" alt=""><i>${glyph(NOTIF_ICON[x.type] || 'bell')}</i></span>
        <span class="nb-text"><b>${esc(x.title)}</b>${x.body ? `<span>${esc(x.body)}</span>` : ''}${more > 0 ? `<span class="muted">+${more} til</span>` : ''}</span>`;
      el.setAttribute('aria-live', 'polite');
      el.hidden = false;
      el.classList.remove('show');
      void el.offsetWidth;
      el.classList.add('show');
      clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => this.hideBanner(), 6000);
    },
    hideBanner() {
      const el = $('#nbanner');
      if (el) el.hidden = true;
      clearTimeout(this.bannerTimer);
    },
    // Trykk på et varsel: merk som lest og gå dit det handler om.
    async open(id) {
      const x = this.items.find((n) => n.id === id);
      this.hideBanner();
      closeSheet();
      if (!x) return;
      if (!x.read) {
        x.read = true;
        this.unread = Math.max(0, this.unread - 1);
        api('POST', '/api/notifications/read', { ids: [id] }).catch(() => {});
      }
      const t = x.target || { tab: 'hjem' };
      if (t.chat) { await Chat.open(t.chat); return; }
      if (t.athleteId && (isFollower() || isMod()) && (t.tab || 'hjem') === 'hjem') { await openAthlete(t.athleteId); return; }
      if (t.athleteId && !isFollower() && isMod()) await switchModView('coach');
      if (t.sub === 'sosial') { await Social.open(t.social === 'requests' ? 'finn' : 'feed', t.user); return; }
      if (t.tab === 'kost') { tab = 'okter'; logMode = 'mat'; sub = null; Food.date = today(); render(); return; }
      if (t.parentLink) { parentSel = t.parentLink; ParentView.drop(t.parentLink); await loadParents(); }
      tab = t.tab || 'hjem';
      sub = t.sub || null;
      if (FOLG_SUBS.includes(sub)) tab = isFollower() ? 'hjem' : 'innsjekk';
      if (sub === 'folgere') await loadLinks();
      if (tab === 'plan') {
        if (t.athleteId && isFollower()) Plan.athleteId = t.athleteId;
        if (t.date) Plan.week = weekStartOf(t.date);
        Plan.loadedKey = null;
      }
      render();
    },
  };

  // ---------- Apple Helse / Health Connect ----------
  // Leser søvn, HRV, hvilepuls, vekt og treningsøkter (også fra Apple Watch) når utøveren har gitt tilgang.
  // Bare lesing. Dataene brukes til å fylle ut innsjekken og foreslå økter; utøveren bekrefter alltid selv.
  const Health = {
    READ: ['sleep', 'heartRateVariability', 'restingHeartRate', 'weight', 'workouts', 'oxygenSaturation', 'respiratoryRate', 'steps'],
    data: null,
    loading: null,
    fetchedAt: 0,
    error: null,
    plugin() {
      return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Health) || null;
    },
    supported() { return isNative() && !!this.plugin() && !isFollower(); },
    ios() { return !!(window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'ios'); },
    name() { return this.ios() ? 'Apple Helse' : 'Health Connect'; },
    enabled() { return this.supported() && localStorage.getItem(HEALTH_KEY) === '1'; },
    skipped() { try { return JSON.parse(localStorage.getItem(HEALTH_SKIP_KEY)) || []; } catch (e) { return []; } },
    skip(id) { localStorage.setItem(HEALTH_SKIP_KEY, JSON.stringify(this.skipped().concat(id).slice(-200))); },
    async connect() {
      const P = this.plugin();
      if (!P) throw new Error('Bare tilgjengelig i mobilappen');
      const a = await P.isAvailable();
      if (!a || !a.available) {
        throw new Error(this.ios() ? 'Apple Helse finnes ikke på denne enheten' : 'Installer Health Connect fra Google Play først');
      }
      await P.requestAuthorization({ read: this.READ });
      localStorage.setItem('pc.health.read', this.READ.join(',')); // allerede spurt, ikke spør igjen i refresh
      localStorage.setItem(HEALTH_KEY, '1');
      await this.refresh(true);
    },
    disconnect() {
      localStorage.removeItem(HEALTH_KEY);
      this.data = null;
      this.fetchedAt = 0;
    },
    // Henter på nytt høyst hvert 5. minutt. Tegner skjermen på nytt når noe er endret.
    auto() {
      if (!this.enabled() || this.loading || Date.now() - this.fetchedAt < 5 * 60e3) return;
      const before = JSON.stringify(this.data);
      this.refresh().then(() => { if (JSON.stringify(this.data) !== before) render(); });
    },
    refresh(force) {
      if (!this.enabled()) return Promise.resolve(null);
      if (this.loading && !force) return this.loading;
      const P = this.plugin();
      const key = today();
      const now = new Date();
      const since = (days) => new Date(now.getTime() - days * 864e5).toISOString();
      const read = (dataType, days, limit) => P.readSamples({ dataType, startDate: since(days), endDate: now.toISOString(), limit })
        .then((r) => (r && r.samples) || []).catch(() => []);
      this.fetchedAt = Date.now();
      // Nye datatyper (oksygenmetning, pust, skritt) krever at tilgangen spørres om på nytt én gang.
      const ask = localStorage.getItem('pc.health.read') === this.READ.join(',') ? Promise.resolve()
        : P.requestAuthorization({ read: this.READ }).then(() => localStorage.setItem('pc.health.read', this.READ.join(','))).catch(() => {});
      this.loading = ask.then(() => Promise.all([
        read('sleep', 2, 500),
        read('heartRateVariability', 2, 300),
        read('restingHeartRate', 3, 20),
        read('weight', 7, 20),
        P.queryWorkouts({ startDate: since(7), endDate: now.toISOString(), limit: 50 }).then((r) => (r && r.workouts) || []).catch(() => []),
        read('oxygenSaturation', 2, 300),
        read('respiratoryRate', 2, 300),
        read('steps', 1, 500),
      ])).then(([sleep, hrv, rhr, weight, workouts, spo2, resp, steps]) => {
        const midnight = new Date(key + 'T00:00:00').getTime();
        const stepSum = steps.filter((x) => new Date(x.startDate).getTime() >= midnight).reduce((a, x) => a + (Number(x.value) || 0), 0);
        const avg = (v) => (v == null ? null : Math.round(v * 10) / 10);
        const w = PC.latestFrom(weight, key, 3);
        const r = PC.latestFrom(rhr, key, 1);
        this.data = {
          date: key,
          sleepHours: PC.sleepHoursFrom(sleep, key),
          hrv: PC.averageFrom(hrv, key, now),
          restingHr: r == null ? null : Math.round(r),
          weightKg: w == null ? null : Math.round(w * 10) / 10,
          workouts,
          spo2: avg(PC.averageFrom(spo2, key, now)),
          respRate: avg(PC.averageFrom(resp, key, now)),
          steps: stepSum > 0 ? Math.round(stepSum) : null,
        };
        this.error = null;
        return this.data;
      }).catch((e) => { this.error = e.message || String(e); return null; })
        .finally(() => { this.loading = null; });
      return this.loading;
    },
    today() { return this.data && this.data.date === today() ? this.data : null; },
    hasVitals(d) { return !!d && (d.sleepHours != null || d.hrv != null || d.restingHr != null); },
    pending() { return this.enabled() && this.data ? PC.pendingWorkouts(this.data.workouts, state.sessions, this.skipped()) : []; },
  };

  function healthStatsHtml(d) {
    const sm = Math.round((d.sleepHours || 0) * 60);
    const sleep = d.sleepHours == null ? '–' : `${Math.floor(sm / 60)} t${sm % 60 ? ` ${sm % 60} min` : ''}`;
    return `<div class="grid3">
      <div class="stat"><div class="l">Søvn</div><div class="v">${sleep}</div></div>
      <div class="stat"><div class="l">HRV</div><div class="v">${d.hrv == null ? '–' : esc(d.hrv) + '<small> ms</small>'}</div></div>
      <div class="stat"><div class="l">Hvilepuls</div><div class="v">${d.restingHr == null ? '–' : esc(d.restingHr) + '<small> bpm</small>'}</div></div>
    </div>`;
  }

  // ---------- Betaling (Pro og Coaching) ----------
  // Bruker RevenueCat-pluginen i mobilappen. Serveren får beskjed via webhook og er den som
  // bestemmer om brukeren har Pro. Appen spør serveren etter kjøp.
  const Billing = {
    ready: null,
    plugin() {
      const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Purchases;
      if (!P) throw new Error('Kjøp er bare tilgjengelig i mobilappen');
      return P;
    },
    async init() {
      if (!isNative() || !me) return;
      const P = this.plugin();
      const platform = window.Capacitor.getPlatform();
      const apiKey = (CFG.revenuecat || {})[platform];
      if (!apiKey) throw new Error('Kjøp er ikke satt opp i denne versjonen');
      if (!this.ready) this.ready = P.configure({ apiKey, appUserID: me.id });
      await this.ready;
      await P.logIn({ appUserID: me.id });
    },
    // Har kjøpet gitt en av tilgangene (eller den som er nevnt)?
    active(info, plan) {
      const ent = info && info.customerInfo ? info.customerInfo.entitlements : info && info.entitlements;
      const names = plan ? [CFG.plans[plan].entitlement] : Object.values(CFG.plans).map((x) => x.entitlement);
      return !!(ent && ent.active && names.some((n) => ent.active[n]));
    },
    async buy(plan) {
      await this.init();
      const P = this.plugin();
      const offerings = await P.getOfferings();
      // Én «offering» per abonnement i RevenueCat: «pro» (Utøver), «topp» og «coaching» (Trener).
      const off = (offerings.all && offerings.all[CFG.plans[plan].offering]) || null;
      const pkg = off && off.availablePackages && off.availablePackages[0];
      if (!pkg) throw new Error('Fant ikke abonnementet i butikken. Prøv igjen senere.');
      try {
        const r = await P.purchasePackage({ aPackage: pkg });
        await this.waitForServer(plan);
        return this.active(r, plan);
      } catch (e) {
        if (e && (e.userCancelled || e.code === '1' || /cancel/i.test(e.message || ''))) return false;
        throw e;
      }
    },
    async restore() {
      await this.init();
      const r = await this.plugin().restorePurchases();
      if (this.active(r)) await this.waitForServer();
      return this.active(r);
    },
    async waitForServer(plan) {
      // Webhooken kommer vanligvis innen sekunder.
      for (let i = 0; i < 10; i++) {
        await refreshMe();
        if (plan === 'coaching' ? me.coaching : plan === 'topp' ? isTopp() : isPaid()) return;
        await new Promise((r) => setTimeout(r, 1500));
      }
    },
    manage() {
      const url = window.Capacitor && window.Capacitor.getPlatform() === 'ios'
        ? 'https://apps.apple.com/account/subscriptions'
        : 'https://play.google.com/store/account/subscriptions';
      window.open(url, '_blank');
    },
  };

  async function loadAdminUsers() {
    try {
      adminUsers = (await api('GET', '/api/admin/users')).users;
    } catch (err) { adminUsers = []; toast(err.message, true); }
  }

  async function linkCall(method, path, msg) {
    try {
      await api(method, path);
      await loadLinks();
      toast(msg);
    } catch (err) {
      toast(err.message, true);
    }
    render();
  }

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.form && t.form.dataset.form === 'athlete') profLivePaint(t.form);
    if (t.id === 'sess-type-own' && sessDraft) { sessDraft.type = t.value.trim().slice(0, 40); return; }
    if (t.id === 'ex3d-t' && View3D.v) { View3D.v.playing = false; View3D.v.setT(Number(t.value) / 1000); playBtn(); return; }
    if (t.dataset && t.dataset.exQ != null) { Ex.q = t.value; const x = t.parentNode.querySelector('.exq-x'); if (x) x.hidden = !t.value; paintExResults(); return; }
    if (t.dataset && t.dataset.sportQ != null) {
      const form = t.closest('form'); const cur = form.elements.sport.value;
      const ids = PC.searchSports(t.value);
      $('#sport-res').innerHTML = ids.length ? sportChips(ids, cur) : '<span class="muted small">' + tr('Ingen treff. Velg «Annen» og skriv navnet.') + '</span>' + sportChips(Object.keys(PC.SPORTS).filter((k) => PC.SPORTS[k].other), cur);
      return;
    }
    if (t.dataset && t.dataset.exF && Ex.open >= 0 && Ex.draft[Ex.open]) {
      const x = Ex.draft[Ex.open]; const k = t.dataset.exF;
      x[k] = t.type === 'number' ? (t.value === '' ? null : Number(t.value)) : t.value;
      if (k === 'rpe') { x.rpe = Number(t.value) || null; const h = t.parentNode.querySelector('.exrpe'); if (h) h.textContent = rpeText(x.rpe); }
      if (x.sec) { const hd = t.closest('.exhd'); const tt = hd && hd.querySelector('.exhd-t'); if (tt) tt.innerHTML = `<b>${esc(x.title || exBlk(x).label)}</b><small>${esc(exBlkMeta(x) || exBlk(x).hint)}</small>`; return; }
      if (k === 'name' || k === 'p' || k !== 'cue') { const row = t.closest('.exrow'); const sm = row && row.querySelector('.ext'); if (sm) sm.innerHTML = `<b>${esc(Ex.name(x))}</b><small>${esc(exDose(x))}</small>`; }
      return;
    }
    if (t.id === 'admin-q') {
      adminQuery = t.value;
      render();
      const q = $('#admin-q');
      if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
      return;
    }
    if (t.id === 'rec-name') { Recipe.name = t.value; return; }
    if (t.id === 'rec-text') { Recipe.text = t.value; return; }
    if (t.id === 'rec-serv') { Recipe.servings = numOrNull(t.value) || 1; paintRecipeSum(); return; }
    if (t.dataset.recAmt != null) { recAmtSet(Number(t.dataset.recAmt), t.value); return; }
    if (t.id === 'rec-q') {
      const l = Recipe.lines && Recipe.lines[Recipe.searchRow];
      if (l) l.query = t.value;
      clearTimeout(Recipe.timer);
      Recipe.timer = setTimeout(() => Recipe.search(t.value), 280);
      return;
    }
    if (t.id === 'food-q') {
      clearTimeout(Food.timer);
      Food.timer = setTimeout(() => Food.search(t.value), 280);
      return;
    }
    if (t.id === 'food-amt') { if (Food.previewItem) amtUpdate(Food.amtItem()); return; }
    if (t.dataset.live === 'rpe' && sessDraft) {
      sessDraft.rpe = Number(t.value);
      const txt = $('#rpe-txt');
      if (txt) txt.textContent = `${sessDraft.rpe} · ${RPE_TEXT[sessDraft.rpe]}`;
      const lp = $('#load-prev');
      if (lp) lp.textContent = sessLoadWord(Math.round(sessDraft.rpe * sessDraft.minutes));
    } else if (t.dataset.wizRange && wiz) {
      wiz.draft[t.dataset.wizRange] = Number(t.value);
      const out = $('#pain-out');
      if (out) out.textContent = `${t.value} / 10`;
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.name === 'food-date' && e.target.value) { const v = e.target.value; Food.date = v > today() ? today() : v; render(); return; }
    if (e.target.id === 'ex3d-speed' && View3D.v) { View3D.v.speed = Number(e.target.value) || 1; return; }
    if (e.target.dataset && e.target.dataset.cal) {
      const [y, mo] = Cal.m.split('-');
      const v = String(e.target.value);
      Cal.m = e.target.dataset.cal === 'y' ? `${v}-${mo}` : `${y}-${v.padStart(2, '0')}`;
      calPaint();
      return;
    }
    if (e.target.dataset && e.target.dataset.exF === 'p' && Ex.open >= 0) { Ex.draft[Ex.open].p = e.target.value; return; }
    const langSel = e.target.closest && e.target.closest('[data-lang-set]');
    if (langSel && window.PCI18N) { window.PCI18N.set(langSel.value); return; }
    const t = e.target;
    if (t.dataset.recPhoto && t.files && t.files[0]) { const f = t.files[0]; t.value = ''; Recipe.photo(f, t.dataset.recPhoto); return; }
    if (t.dataset.recSel != null && Recipe.lines) {
      const i = Number(t.dataset.recSel);
      const l = Recipe.lines[i];
      if (t.value === 'search') {
        Recipe.searchRow = i;
        Recipe.searchResults = null;
        paintRecipe();
        const q = $('#rec-q');
        if (q) { q.focus(); Recipe.search(q.value); }
      } else if (t.value === 'off') { l.off = true; paintRecipe(); }
      else if (t.value !== '') Recipe.pick(i, l.options[Number(t.value)]);
      return;
    }
    if (t.name === 'kind' && t.closest('.plan-form')) {
      const form = t.closest('.plan-form');
      form.dataset.kind = t.value;
      form.elements.details.placeholder = PLAN_DETAILS_HINT[t.value] || '';
      return;
    }
    if (t.dataset.change === 'injstatus') {
      const inj = state.injuries.find((x) => x.id === t.dataset.id);
      if (inj) { inj.status = t.value; touch(); }
      render();
    } else if (t.dataset.change === 'import' && t.files && t.files[0]) {
      importFile(t.files[0]).then(render);
      t.value = '';
    }
  });

  // Ett steg tilbake: 3D-visning, så ark, så innsjekk/underside, så Hjem. Gir false når det ikke er noe å gå tilbake fra.
  function goBack(full) {
    if (Intro.on) { Intro.finish(); return true; }
    if (Kart.on) { Kart.close(); render(); return true; }
    if (Chat.link) {
      if (Chat.editing) Chat.action('chat-edit-cancel');
      else if (Chat.sel) { Chat.sel = null; Chat.paint(); } else Chat.close();
      return true;
    }
    if (Rec.open && !Rec.min) { Rec.hide(); return true; }
    const ex = $('#ex-root');
    if (ex && ex.innerHTML.trim()) { closeExercise(); return true; }
    { const ep = $('#exp-root'); if (ep && ep.innerHTML.trim()) { Ex.picking = false; paintEx(); return true; } }
    if ($('#sheet-root').innerHTML.trim()) { closeSheet(); return true; }
    if (Social.isOpen) { if (Social.view === 'profil') { Social.view = 'feed'; Social.profile = null; render(); } else Social.close(); return true; }
    if (!full) return false;
    if (wiz) { wiz = null; render(); return true; }
    if (sub) { sub = null; render(); return true; }
    if (tab !== 'hjem') { AI.reset(); tab = 'hjem'; render(); return true; }
    return false;
  }
  document.addEventListener('change', (e) => {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-cycle-share')) {
      state.athlete.cycleShare = e.target.checked;
      touch();
      toast(e.target.checked ? 'Syklusen deles med treneren din' : 'Syklusen deles ikke lenger');
      render();
      return;
    }
    // Profil: syklusen slås på via oppsettet.
    if (e.target && e.target.name === 'cycle' && e.target.form && e.target.form.dataset.form === 'athlete' && e.target.checked && !(state.periods || []).length) {
      openSheet('cycle-setup');
      return;
    }
    if (e.target && e.target.id === 'rec-maxhr') {
      const v = Number(e.target.value);
      if (v >= 120 && v <= 230) state.athlete.maxHr = Math.round(v); else delete state.athlete.maxHr;
      touch(); paintRec();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.id === 'ai-q-all') { e.preventDefault(); AI.run('all', e.target.value); }
    if (e.key === 'Enter' && e.target && e.target.dataset && e.target.dataset.symOwn) { e.preventDefault(); const b = e.target.parentElement.querySelector('[data-action="sym-own-add"]'); if (b) b.click(); }
    if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('own-in') && !e.target.form) { e.preventDefault(); e.target.blur(); }
    if (e.key === 'Escape' && goBack(false)) e.preventDefault();
  });
  // Android: tilbakeknappen skal gå ett steg tilbake i appen, ikke lukke den.
  (function () {
    const A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (!A || !isNative()) return;
    try { A.addListener('backButton', () => { if (!goBack(true)) A.minimizeApp ? A.minimizeApp() : A.exitApp(); }); } catch (err) { /* eldre app */ }
  })();

  document.addEventListener('submit', async (e) => {
    const name = e.target.dataset.form;
    if (!name || !FORMS[name]) return;
    e.preventDefault();
    const fd = new FormData(e.target);
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      const [msg, isErr] = await FORMS[name](fd);
      if (isErr) {
        if (name === 'auth') $('#auth-err').textContent = msg;
        else toast(msg, true);
        return;
      }
      if (name === 'scan-code') return;
      if (e.target.reset) e.target.reset(); // ellers holder paint() på det som ble skrevet
      if (name === 'auth') { return; }
      if (name === 'accept-code') { await loadLinks(); toast(msg); closeSheet(); render(); return; }
      if (name === 'parent-code') { await loadParents(); toast(msg); render(); return; }
      if (name === 'password') { toast(msg); render(); return; }
      if (name === 'delete-account' || name === 'admin-purge') { toast(msg); render(); return; }
      if (name === 'plan' && Drafts.key) { Drafts.drop(Drafts.key); Drafts.base = Drafts.planSnap(); }
      if (name === 'session') { Drafts.drop('session'); sessFresh = true; }
      toast(msg);
      closeSheet();
      if (name === 'session') { tab = sessFromPlan ? 'plan' : 'hjem'; sessFromPlan = false; }
      if (name === 'test' || name === 'goal' || name === 'injury') sub = name === 'test' ? 'progresjon' : 'mal';
      if (name === 'test' || name === 'goal' || name === 'injury') tab = 'innsjekk';
      render();
      if (afterSubmit) { const f = afterSubmit; afterSubmit = null; f(); }
    } catch (err) {
      if (name === 'auth') $('#auth-err').textContent = err.message;
      else toast(err.message, true);
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // ---------- Rendering ----------

  function tabsFor() { return isFollower() ? FOLLOWER_TABS : isParentOnly() ? PARENT_TABS : ATHLETE_TABS; }

  function renderTabbar() {
    const bar = $('#tabbar');
    const icon = (k, on) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k][on ? 1 : 0]}</svg>`;
    bar.hidden = false;
    bar.style.setProperty('--tabs', tabsFor().length);
    bar.innerHTML = tabsFor().map((k) => {
      const on = tab === k;
      if (k === 'okter') {
        return `<button class="plus ${on ? 'on' : ''}" data-tab="okter" aria-label="Logg økt eller mat" aria-current="${on ? 'page' : 'false'}"><span class="fab" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span><span>Logg</span></button>`;
      }
      const label = isFollower() ? ({ start: 'Hjem', hjem: 'Oppfølging' }[k] || TAB_LABEL[k]) : TAB_LABEL[k];
      const ik = isFollower() ? ({ start: 'hjem', hjem: 'innsjekk' }[k] || k) : k;
      return `<button data-tab="${k}" class="${on ? 'on' : ''}" aria-current="${on ? 'page' : 'false'}">${icon(ik, on)}<span>${esc(label)}</span></button>`;
    }).join('');
  }

  function render() {
    const authed = !!token || localStorage.getItem(DEMO_KEY) === '1';
    const app = $('#app');
    if (!authed) {
      $('#tabbar').hidden = true;
      paint(app, viewAuth());
      return;
    }
    if (isFollower() && !coachStartShown) { coachStartShown = true; if (tab === 'hjem' && !sub) tab = 'start'; }
    if (!tabsFor().includes(tab)) tab = isFollower() ? 'start' : 'hjem';
    renderTabbar();
    const fn = VIEWS[tab] || viewHjem;
    const keep = document.activeElement && document.activeElement.id;
    const mustChange = me && me.mustChangePassword && !(tab === 'mer' && sub === 'data')
      ? `<button class="card tap" data-go="mer" data-sub="data" style="border-color:var(--yellow);width:100%;text-align:left"><b>Velg nytt passord</b><div class="muted small">Du logget inn med et midlertidig passord. Trykk her for å bytte det.</div></button>`
      : '';
    paint(app, mustChange + fn());
    paintSocial();
    Anat.mount();
    lastPaintedTab = tab;
    countUp(app);
    Health.auto();
    Connect.auto();
    if (tab === 'hjem' && !isFollower() && isPaid()) AI.insight();
    if (tab === 'hjem' && !isFollower() && token && !Social.homeTried) {
      Social.homeTried = true;
      Social.loadMe().then(() => (Social.on() ? Social.loadFeed() : null)).then(render).catch(() => {});
    }
    if (!isFollower() && !isParentOnly()) Kart.maybeAsk();
    if (Social.me) Social.maybeSetup();
    else if (token && me && !me.introPending && !isFollower() && !isParentOnly() && localStorage.getItem(Social.setupKey()) !== 'done' && !Social.meTried) { Social.meTried = true; Social.loadMe().then(() => Social.maybeSetup()).catch(() => {}); }
    if ((tab === 'hjem' || tab === 'plan') && isFollower() && followed == null) loadFollowed().then(render);
    if (keep) { const el = document.getElementById(keep); if (el && el.focus) el.focus(); }
  }

  // Tegner skjermen på nytt uten å miste det brukeren har skrevet i et skjema
  // (f.eks. når data lastes ferdig i bakgrunnen mens man skriver inn en kode).
  function paint(root, html) {
    const typed = [];
    root.querySelectorAll('form[data-form] input[name], form[data-form] textarea[name], form[data-form] select[name]').forEach((i) => {
      if (i.type === 'file' || i.type === 'hidden') return;
      const dirty = i.type === 'checkbox' || i.type === 'radio' ? i.checked !== i.defaultChecked
        : i.tagName === 'SELECT' ? false : i.value !== i.defaultValue;
      if (dirty) typed.push({ form: i.form.dataset.form, name: i.name, value: i.value, checked: i.checked });
    });
    const focused = document.activeElement && document.activeElement.form && document.activeElement.form.dataset.form
      ? [document.activeElement.form.dataset.form, document.activeElement.name] : null;
    root.innerHTML = html;
    for (const t of typed) {
      const el = root.querySelector(`form[data-form="${t.form}"] [name="${t.name}"]`);
      if (!el) continue;
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = t.checked; else el.value = t.value;
    }
    if (focused) {
      const el = root.querySelector(`form[data-form="${focused[0]}"] [name="${focused[1]}"]`);
      if (el && el.focus) el.focus();
    }
  }

  // ---------- Oppstart ----------

  async function boot() {
    fixPortions();
    Rec.restore();
    render();
    paintRec();
    api('GET', '/api/health').then((h) => {
      signupRequired = !!h.signupCodeRequired;
      if (!token) render();
    }).catch(() => {});
    if (token) {
      try {
        const r = await api('GET', '/api/me');
        me = r.user;
        saveMe();
        await pullData();
        await loadLinks();
        if (isFollower()) await loadFollowed();
        Notif.start();
        if (location.hash === '#koble') { tab = 'mer'; sub = 'koble'; history.replaceState(null, '', location.pathname); }
        Connect.load().then(render);
        if (Intro.due()) Intro.open();
      } catch (e) {
        if (e.status === 401) clearSession();
        else setSync('Offline – bruker lokale data');
      }
      render();
    }
    if (!isNative() && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Rec.status === 'running') { Rec.keepAwake(true); Rec.tick(); }
    if (document.visibilityState === 'visible') { Health.fetchedAt = 0; Health.auto(); Connect.at = 0; Connect.auto(); Notif.load(); }
  });

  boot();
})();
