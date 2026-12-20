  // ---------- Hendelser ----------

  // ---------- Tydelig trykk ----------
  // Markerer elementet man trykker på (.pressed) til fingeren slippes, minst 180 ms, så korte trykk også synes.
  // Avbrytes når man begynner å scrolle. I mobilappen gir trykket også en liten vibrasjon.
  const PRESSABLE = 'button, a, label.btn, .tap, .item, .setting, [data-action], [data-open-sheet], [data-sub], [data-tab], [data-go], .seg4 label';
  let pressedEl = null, pressedAt = 0, pressStart = null;
  function releasePress() {
    const el = pressedEl;
    if (!el) return;
    pressedEl = null;
    const wait = Math.max(0, 180 - (Date.now() - pressedAt));
    setTimeout(() => el.classList.remove('pressed'), wait);
  }
  document.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const el = e.target.closest(PRESSABLE);
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    releasePress();
    pressedEl = el;
    pressedAt = Date.now();
    pressStart = { x: e.clientX, y: e.clientY };
    el.classList.add('pressed');
  }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    if (pressedEl && pressStart && Math.hypot(e.clientX - pressStart.x, e.clientY - pressStart.y) > 10) {
      pressedEl.classList.remove('pressed');
      pressedEl = null;
    }
  }, { passive: true });
  document.addEventListener('pointerup', releasePress, { passive: true });
  document.addEventListener('pointercancel', () => { if (pressedEl) { pressedEl.classList.remove('pressed'); pressedEl = null; } }, { passive: true });
  function haptic() {
    const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
    if (H && isNative()) { try { H.impact({ style: 'LIGHT' }); } catch (err) { /* eldre app */ } }
  }
  document.addEventListener('click', (e) => { if (e.target.closest(PRESSABLE)) haptic(); }, true);

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('#chat-root')) {
      const a = t.closest('[data-action]');
      if (!a) return;
      e.preventDefault();
      if (a.dataset.action === 'athlete-open') { openAthlete(a.dataset.id); return; }
      Chat.action(a.dataset.action, a.dataset.id);
      return;
    }
    if (t.closest('[data-ex-close]') || (t.matches('[data-ex-close-backdrop]') && e.target === t)) { closeExercise(); return; }
    if (t.matches('[data-jv-close-backdrop]') && e.target === t) { Jump.close(); return; }
    if (t.closest('#ex-root')) { exViewClick(t); return; }
    const sx = t.closest('[data-sex]');
    if (sx && sx.closest('form')) {
      e.preventDefault();
      const form = sx.closest('form');
      form.elements.sex.value = sx.dataset.sex;
      form.querySelectorAll('[data-sex]').forEach((b) => b.setAttribute('aria-pressed', String(b === sx)));
      const c = form.querySelector('.cycle-opt'); if (c) c.hidden = sx.dataset.sex !== 'kvinne';
      profLivePaint(form);
      return;
    }
    const cs = t.closest('[data-cyc-step]');
    if (cs) {
      e.preventDefault();
      const k = cs.dataset.cycStep;
      const inp = cs.closest('form').elements[k];
      const v = Math.max(Number(cs.dataset.lo), Math.min(Number(cs.dataset.hi), Number(inp.value) + Number(cs.dataset.d)));
      inp.value = v;
      const out = document.getElementById('cyc-' + k); if (out) out.textContent = `${v} ${tr('dager')}`;
      if (k === 'cycleLen') { const u = cs.closest('form').elements.unsure; if (u) u.checked = false; }
      return;
    }
    const sp = t.closest('[data-sport]');
    if (sp) {
      e.preventDefault();
      const id = sp.dataset.sport; const x = PC.SPORTS[id]; const form = sp.closest('form');
      form.elements.sport.value = id;
      $$('[data-sport]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sport === id)));
      const k = $('#sport-kind'); if (k) k.textContent = tr(PC.KINDS[x.kind]);
      const o = form.querySelector('.sport-other'); if (o) o.hidden = !x.other;
      if (!state.athlete.goal) form.elements.goal.value = PC.goalOf({ sport: id });
      profLivePaint(form);
      return;
    }
    if (t.closest('.exsec, #exp-root, [data-ex-view]') && exFormClick(t, e)) return;
    const go = t.closest('[data-go]');
    if (go) {
      e.preventDefault();
      if (go.closest('.sheet')) closeSheet();
      if (go.dataset.go !== tab) AI.reset();
      tab = go.dataset.go;
      sub = go.dataset.sub || null;
      if (go.dataset.planPick) proPick = go.dataset.planPick;
      if (FOLG_SUBS.includes(sub)) tab = isFollower() ? 'hjem' : 'innsjekk';
      if (tab === 'innsjekk') wiz = null;
      if (sub === 'folgere') loadLinks().then(render);
      if (sub === 'pro') refreshMe().then(render).catch(() => {});
      render();
      return;
    }
    const tabBtn = t.closest('[data-tab]');
    if (tabBtn) {
      e.preventDefault();
      if (tab === 'innsjekk' && tabBtn.dataset.tab !== 'innsjekk') wiz = null;
      AI.reset();
      sub = null;
      tab = tabBtn.dataset.tab;
      if (tab === 'mer' || tab === 'innsjekk') loadLinks().then(render);
      if (tab === 'innsjekk' || (tab === 'hjem' && isFollower())) Chat.loadThreads().then(render);
      if (tab === 'hjem' && isFollower()) { loadFollowed().then(render); }
      if (tab === 'hjem' && !isFollower() && Plan.week) Plan.week = weekStartOf(today());
      render();
      window.scrollTo(0, 0);
      return;
    }
    const subBtn = t.closest('[data-sub]');
    if (subBtn && subBtn.closest('#app')) {
      e.preventDefault();
      sub = subBtn.dataset.sub || null;
      // Fra Ukestruktur åpnet i Plan: andre undersider hører hjemme under Oppfølging.
      if (tab === 'plan' && sub && sub !== 'ukestruktur') tab = isFollower() ? 'hjem' : 'innsjekk';
      if (sub === 'folgere') loadLinks().then(render);
      if (sub === 'admin') { adminReset = null; loadAdminUsers().then(render); }
      if (sub === 'foreldre') loadParents().then(render);
      if (sub === 'barn' && parentSel) ParentView.drop(parentSel);
      if (sub === 'pro') refreshMe().then(render).catch(() => {});
      render();
      return;
    }
    const pick = t.closest('[data-pick]');
    if (pick) {
      const kind = pick.dataset.pick;
      if (kind === 'type' && sessDraft) { sessDraft.type = pick.dataset.value; sessDraft.typeOwn = false; }
      if (kind === 'type-own' && sessDraft) { sessDraft.typeOwn = true; if (SESSION_TYPES[sessDraft.type]) sessDraft.type = ''; setTimeout(() => { const i = $('#sess-type-own'); if (i) i.focus(); }, 60); }
      if (kind === 'test') progTest = pick.dataset.value;
      if (kind === 'feel' && sessDraft) { sessDraft.feel = Number(pick.dataset.value); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
      render();
      return;
    }
    const qmin = t.closest('[data-qmin]');
    if (qmin && sessDraft) { sessDraft.minutes = Number(qmin.dataset.qmin); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    const stepBtn = t.closest('[data-step]');
    if (stepBtn && sessDraft) {
      const k = stepBtn.dataset.step;
      const d = Number(stepBtn.dataset.d);
      const min = k === 'minutes' ? 5 : 0;
      const max = k === 'minutes' ? 300 : 50;
      sessDraft[k] = Math.max(min, Math.min(max, sessDraft[k] + d));
      const y = window.scrollY; render(); window.scrollTo(0, y);
      return;
    }
    const openSum = t.closest('[data-open-summary]');
    if (openSum) { openAthlete(openSum.dataset.openSummary); return; }
    const openSh = t.closest('[data-open-sheet]');
    if (openSh) { openSheet(openSh.dataset.openSheet, openSh.dataset.id); return; }
    const rset = t.closest('[data-rpe-set]');
    if (rset) {
      const f = rset.closest('form');
      if (f && f.elements.rpe) { f.elements.rpe.value = rset.dataset.rpeSet; f.elements.rpe.dispatchEvent(new Event('input', { bubbles: true })); }
      return;
    }
    const preset = t.closest('[data-plan-preset]');
    if (preset) {
      const form = preset.closest('form');
      form.elements.title.value = preset.dataset.planPreset;
      if (preset.dataset.type) form.elements.sessionType.value = preset.dataset.type;
      return;
    }
    if (t.closest('[data-close]') || (t.matches('[data-close-backdrop]') && e.target === t)) { closeSheet(); return; }
    const pwBtn = t.closest('[data-pw-toggle]');
    if (pwBtn) { const i = pwBtn.parentElement.querySelector('input'); const on = i.type === 'password'; i.type = on ? 'text' : 'password'; pwBtn.setAttribute('aria-pressed', String(on)); pwBtn.setAttribute('aria-label', tr(on ? 'Skjul passord' : 'Vis passord')); pwBtn.innerHTML = glyph(on ? 'eyeoff' : 'eye'); return; }
    const authModeBtn = t.closest('[data-auth-mode]');
    if (authModeBtn) { authMode = authModeBtn.dataset.authMode; render(); return; }
    const roleBtn = t.closest('[data-auth-role]');
    if (roleBtn) { authRole = roleBtn.dataset.authRole; render(); return; }
    const notifBtn = t.closest('[data-notif]');
    if (notifBtn) { e.preventDefault(); Notif.open(notifBtn.dataset.notif); return; }
    const themeBtn = t.closest('[data-theme-set]');
    if (themeBtn && window.PCTheme) {
      window.PCTheme.set(themeBtn.dataset.themeSet);
      render();
      toast({ system: 'Følger telefonen', light: 'Lys modus', dark: 'Mørk modus' }[themeBtn.dataset.themeSet]);
      return;
    }
    const advBtn = t.closest('[data-adv-day]');
    if (advBtn) { const i = Number(advBtn.dataset.advDay); advDay = advDay === i ? null : i; render(); return; }
    const ccBtn = t.closest('[data-cc]');
    if (ccBtn) { ccOpen = ccOpen === ccBtn.dataset.cc ? null : ccBtn.dataset.cc; render(); return; }
    const trendBtn = t.closest('[data-home-trend]');
    if (trendBtn) { homeTrend = trendBtn.dataset.homeTrend; render(); return; }
    const modBtn = t.closest('[data-mod-view]');
    if (modBtn && isMod()) { switchModView(modBtn.dataset.modView); return; }
    const wizSetBtn = t.closest('[data-wiz-set]');
    if (wizSetBtn && wiz) {
      wiz.draft[wizSetBtn.dataset.wizSet] = Number(wizSetBtn.dataset.v);
      advanceWizard();
      return;
    }
    const wizStepBtn = t.closest('[data-wiz-step]');
    if (wizStepBtn && wiz) {
      const k = wizStepBtn.dataset.wizStep;
      const v = (wiz.draft[k] ?? 7) + Number(wizStepBtn.dataset.d);
      wiz.draft[k] = Math.max(0, Math.min(14, Math.round(v * 2) / 2));
      render();
      return;
    }
    if (t.closest('[data-wiz-next]') && wiz) { advanceWizard(); return; }
    if (t.closest('[data-wiz-back]') && wiz) { wiz.step = Math.max(0, wiz.step - 1); render(); return; }
    const hit = t.closest('[data-food-hit]');
    if (hit) {
      const list = hit.dataset.list === 'recent' ? Food.recent() : hit.dataset.list === 'dishes' ? (state.dishes || []).map(dishItem) : Array.isArray(Food.results) ? Food.results : [];
      const item = list[Number(hit.dataset.foodHit)];
      if (hit.dataset.meal) Food.meal = hit.dataset.meal;
      if (hit.dataset.date) Food.date = hit.dataset.date;
      if (item) { Food.pick = item; openSheet('food-amount'); }
      return;
    }
    const recPick = t.closest('[data-rec-pick]');
    if (recPick && Array.isArray(Recipe.searchResults)) { Recipe.pick(Recipe.searchRow, Recipe.searchResults[Number(recPick.dataset.recPick)]); return; }
    const unitBtn = t.closest('[data-amt-unit]');
    if (unitBtn && Food.previewItem) { amtPickUnit(Food.amtItem(), unitBtn.dataset.amtUnit); return; }
    const amtStepBtn = t.closest('[data-amt-step]');
    if (amtStepBtn && Food.previewItem) { amtStep(Food.amtItem(), Number(amtStepBtn.dataset.amtStep)); return; }
    const recRow = t.closest('[data-rec-x],[data-rec-undo],[data-rec-swap],[data-rec-alt]');
    if (recRow && Recipe.lines) {
      const d = recRow.dataset, i = Number(d.recX ?? d.recUndo ?? d.recSwap ?? d.recAlt), l = Recipe.lines[i];
      if (!l) return;
      if (d.recX != null) { l.off = true; if (Recipe.searchRow === i) Recipe.searchRow = null; }
      else if (d.recUndo != null) { l.off = false; if (!(l.grams > 0) && l.item) Recipe.pick(i, l.item); }
      else if (d.recAlt != null) { Recipe.pick(i, l.options[Number(d.j)]); return; }
      else {
        Recipe.searchRow = i; Recipe.searchResults = null; paintRecipe();
        const q = $('#rec-q'); if (q) { q.focus(); q.select(); Recipe.search(q.value); }
        return;
      }
      const y = window.scrollY; paintRecipe(); paintRecipeSum(); window.scrollTo(0, y);
      return;
    }
    const recUnit = t.closest('[data-rec-unit]');
    if (recUnit && Recipe.lines) { recAmtPick(Number(recUnit.dataset.recUnit), recUnit.dataset.k); return; }
    const act = t.closest('[data-action]');
    if (!act) return;
    handleAction(act, e);
  });

  function advanceWizard() {
    if (wiz.single) {
      // Ett svar endret fra Oppfølging: lagre med en gang og bli der.
      const d = wiz.draft;
      saveWizard({ hrv: d.hrv, restingHr: d.restingHr, weight: d.bodyMassKg, note: d.note });
      tab = 'innsjekk';
      render();
      return;
    }
    const steps = wizSteps();
    if (wiz.step >= steps.length - 1) { render(); return; }
    wiz.step++;
    render();
  }

  async function planAction(action, id, btn) {
    try {
      if (action === 'plan-week') {
        Plan.week = id === '0' ? weekStartOf(today()) : PC.addDays(Plan.week, 7 * Number(id));
      } else if (action === 'plan-jump' && planView === 'dag') {
        planDaySel = id;
      } else if (action === 'plan-dstep') {
        const nd = PC.addDays(planDaySel || today(), Number(id));
        const wk = weekStartOf(nd);
        planDaySel = nd;
        if (wk !== Plan.week) Plan.week = wk; else { render(); return; }
      } else if (action === 'plan-jump') {
        const el = document.getElementById('day-' + id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      } else if (action === 'plan-reload') {
        Plan.loadedKey = null;
      } else if (action === 'plan-athlete') {
        Plan.athleteId = id;
        Plan.loadedKey = null;
        closeSheet();
        tab = 'plan';
      } else if (action === 'plan-toggle') {
        const x = Plan.find(id);
        if (!x) return;
        const was = x.done;
        // Åpent punkt: velg Fullført eller Ikke fullført. Lukket punkt: åpnes igjen.
        if (!was) { openSheet('plan-mark', id); return; }
        btn.disabled = true;
        await Plan.update(id, { done: false, missed: false });
        if ($('#sheet-root').innerHTML) openSheet('plan-item', id);
        if (!was) toast('Gjort');
      } else if (action === 'plan-delete') {
        if (!confirm('Slette dette fra planen?')) return;
        await Plan.remove(id);
        closeSheet();
        toast('Slettet');
      } else if (action === 'plan-hist-add') {
        const date = btn.dataset.date || today();
        const item = planHistItem(id, date);
        if (!item) { toast(tr('Fant ikke dette i loggen lenger'), true); return; }
        btn.disabled = true;
        await Plan.add([item]);
        btn.classList.add('added');
        const dayIdx = (new Date(date + 'T12:00:00').getDay() + 6) % 7;
        toast(`${item.title} ${tr('lagt inn')} ${tr(DAY_NAMES[dayIdx]).toLowerCase()} ${shortDate(date)}`);
        Plan.week = weekStartOf(date);
        Plan.loadedKey = null;
        Plan.load();
        return;
      } else if (action === 'plan-move') {
        const date = btn.dataset.date;
        const x = Plan.find(id);
        if (!x || !date || x.date === date) return;
        await Plan.update(id, { date });
        Plan.loadedKey = null;
        closeSheet();
        const dayIdx = (new Date(date + 'T12:00:00').getDay() + 6) % 7;
        toast(`${tr('Flyttet til')} ${tr(DAY_NAMES[dayIdx]).toLowerCase()} ${shortDate(date)}`);
      } else if (action === 'plan-tpl-del') {
        if (!confirm(`Slette malen «${btn.dataset.name}»? Planer der den allerede er brukt, endres ikke.`)) return;
        await Templates.remove(id);
        const el = $('#tpl-body');
        if (el) el.innerHTML = tplListHtml();
        toast('Malen er slettet');
        return;
      } else if (action === 'plan-copy' || action === 'plan-copy-prev') {
        if (action === 'plan-copy-prev') {
          const cur = Plan.week;
          Plan.week = PC.addDays(cur, -7);
          await Plan.load();
          const n = await Plan.copyWeek(1);
          Plan.week = cur;
          Plan.loadedKey = null;
          toast(n ? `Hentet ${n} punkter fra forrige uke` : 'Forrige uke var tom');
        } else {
          const weeks = Number(id);
          let n = 0;
          for (let w = 1; w <= weeks; w++) n += await Plan.copyWeek(w);
          toast(weeks > 1 ? `Uken er gjentatt ${weeks} ganger (${n} punkter)` : `Kopiert ${n} punkter til neste uke`);
        }
      } else if (action === 'plan-start') {
        const x = Plan.find(id);
        if (!x) return;
        closeSheet();
        Rec.begin(x);
      } else if (action === 'plan-quick') {
        // S2: planlagt økt registreres som planlagt, med tid og innsats fra planen. Se G3 i docs/DESIGN.md.
        const x = Plan.find(id);
        if (!x || x.done) return;
        const s = { id: uid(), date: x.date, type: x.sessionType || 'styrke', minutes: x.minutes || PC.estimateMinutes(x.exercises) || 60, rpe: x.rpe, note: '' };
        if (x.title) s.title = String(x.title).slice(0, 80);
        logSession(s, x.id);
        x.done = true; x.sessionId = s.id;
        toast(tr('Logget som planlagt'));
      } else if (action === 'plan-log') {
        const x = Plan.find(id);
        if (!x) return;
        sessDraft = { step: 2, type: x.sessionType || 'styrke', minutes: x.minutes || 60, rpe: x.rpe != null ? x.rpe : 5, sprints: 0, rounds: 0,
          note: '', date: x.date, planId: x.id, label: x.title };
        sessFromPlan = true;
        closeSheet();
        tab = 'okter';
        window.scrollTo(0, 0);
      }
    } catch (err) {
      toast(err.message || 'Noe gikk galt', true);
    }
    render();
  }

  // Snarveiene for treneren: planlegg uke, vurdering eller justering for én utøver.
  async function coachDo(id, kind) {
    closeSheet();
    if (kind === 'msg') { Chat.openWith(id); return; }
    if (kind === 'plan' || kind === 'plan-next') {
      Plan.athleteId = id;
      Plan.loadedKey = null;
      if (kind === 'plan-next') { Plan.week = PC.addDays(weekStartOf(today()), 7); planDaySel = Plan.week; }
      tab = 'plan';
      render(); window.scrollTo(0, 0);
      return;
    }
    if (kind === 'uke' || kind === 'mnd') { openSheet('coach-assess', { id, kind }); return; }
    if (kind === 'juster') openSheet('coach-adjust-menu', id);
  }

  async function handleAction(btn, e) {
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if (action && (action.startsWith('ws-') || action.startsWith('ev-'))) { wsAct(action, id, btn); return; }
    if (action && action.startsWith('ns-')) { await nsAct(action, id); return; }
    if (action === 'chat-open') { closeSheet(); Chat.open(id); return; }
    if (action === 'pro-pick') { proPick = id; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (action === 'intro-open') { Intro.open(); return; }
    if (action === 'kart-start') { Kart.open(); return; }
    if (action === 'kart-fokus') { Kart.open('fokus'); return; }
    if (action === 'kart-dom') { Kart.open(id); return; }
    if (action === 'prof-done') {
      closeSheet();
      // Ny profil: lag en normal uke, så kartleggingen.
      if (id === 'first' && !state.normalWeek) { openSheet('ws-setup', 'first'); return; }
      if (id === 'first' && !profileDone()) { Kart.open(); return; }
      tab = 'hjem'; sub = null; render(); window.scrollTo(0, 0); return;
    }
    if (action === 'phase-set') {
      const p = PC.PHASES.find((x) => x.id === id);
      if (!p) return;
      state.athlete.phase = p.id; phaseOpen = null; touch();
      toast(tr('Fase') + ': ' + tr(p.short));
      render();
      const el = $('#phase-sec'); if (el) el.scrollIntoView({ block: 'start' });
      return;
    }
    if (action === 'phase-show') {
      phaseOpen = id; render();
      const el = $('#ph-' + id); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    if (action === 'phase-go') { tab = 'mer'; sub = 'plan'; render(); setTimeout(() => { const el = $('#phase-sec'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); return; }
    if (action === 'phase-jump') { const el = $('#phase-sec'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (action === 'soc-open') { await Social.open(btn.dataset.kind || 'feed', id || null); return; }
    if (action === 'soc-close') { Social.close(); return; }
    if (action === 'soc-view') { Social.view = id; Social.profile = null; Social.showN = 10; if (id === 'feed') Social.feed = null; if (id === 'finn') { Social.users = null; Social.loadMe().then(render); } render(); socTop(); return; }
    if (action === 'soc-user') {
      closeSheet();
      if (me && id === me.id) { Social.view = 'meg'; Social.profile = null; render(); socTop(); return; }
      await Social.openProfile(id); return;
    }
    if (action === 'soc-follow' || action === 'soc-unfollow') {
      btn.disabled = true;
      try { await (action === 'soc-follow' ? Social.follow(id) : Social.unfollow(id)); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (action === 'soc-approve' || action === 'soc-deny') {
      btn.disabled = true;
      try { await api(action === 'soc-approve' ? 'POST' : 'DELETE', '/api/social/requests/' + id + (action === 'soc-approve' ? '/approve' : '')); await Social.refresh(); toast(action === 'soc-approve' ? 'Godtatt' : 'Avslått'); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (action === 'soc-remove') {
      if (!confirm(tr('Fjerne denne følgeren? Personen ser ikke lenger treningen din.'))) return;
      try { await api('DELETE', '/api/social/followers/' + id); await Social.refresh(); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (action === 'soc-kudos') {
      const art = btn.closest('.sp');
      const title = art && art.querySelector('.sp-title') ? art.querySelector('.sp-title').textContent.trim() : '';
      Social.popId = btn.getAttribute('aria-pressed') === 'true' ? null : id;
      setTimeout(() => { Social.popId = null; }, 800);
      try { await Social.kudos(btn.dataset.owner, id, title); } catch (err) { toast(err.message, true); }
      const y = Social.isOpen ? null : window.scrollY; render(); if (y != null) window.scrollTo(0, y); return;
    }
    if (action === 'soc-showmore') { Social.showN = (Social.showN || 10) + 20; render(); return; }
    if (action === 'soc-more') { try { await Social.loadFeed(true); } catch (err) { toast(err.message, true); } render(); return; }
    if (action === 'soc-off') {
      if (!confirm(tr('Slå av den sosiale profilen? Ingen ser treningen din før du slår den på igjen.'))) return;
      try { await Social.save({ on: false }); closeSheet(); toast('Profilen er slått av'); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (action === 'chat-list') { await Chat.loadThreads(); openSheet('chats'); return; }
    if (action === 'ath-tab') { athTab = id; const y = window.scrollY; render(); window.scrollTo(0, Math.min(y, 260)); return; }
    if (action === 'coach-pick') {
      const list = (followed || []).filter((f) => !f.locked && f.summary && !f.summary.empty);
      if (list.length === 1) { await coachDo(list[0].athleteId, btn.dataset.kind); return; }
      openSheet('coach-pick', btn.dataset.kind); return;
    }
    if (action === 'coach-do') { await coachDo(id, btn.dataset.kind); return; }
    if (action === 'cs-overview') { CoachHome.ov = !CoachHome.ov; if (!CoachHome.ov) CoachHome.sel = null; render(); if (CoachHome.ov) setTimeout(() => { const o = $('.ov'); if (o) o.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); return; }
    if (action === 'cs-pick') {
      if (btn.dataset.open) { CoachHome.ov = true; CoachHome.sel = id; } else CoachHome.sel = CoachHome.sel === id ? null : id;
      if (CoachHome.sel) { Activity.markSeen(CoachHome.sel); Activity.load(true).then(() => { if (tab === 'start') render(); }); }
      render(); if (CoachHome.sel) setTimeout(() => { const c = $('.cw'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); return; }
    if (action === 'cs-view') { CoachHome.view = id === 'uke' ? 'uke' : 'plan'; render(); return; }
    if (action === 'cs-week') { Plan.week = PC.addDays(Plan.week, Number(btn.dataset.d)); Plan.loadedKey = null; render(); return; }
    if (action === 'coach-adjust-menu') { openSheet('coach-adjust-menu', id); return; }
    if (action === 'coach-fix') {
      // S6: treneren legger inn forslagene på sine egne økter hos utøveren (samme regler som utøverens «Juster øktene»).
      const f = (followed || []).find((x) => x.athleteId === id);
      const cf = ((f && f.summary && f.summary.conflicts) || []).filter((c) => me && c.by === me.id);
      let n = 0;
      for (const c of cf) {
        const patch = { rpe: c.rpe };
        if (c.minutes) patch.minutes = c.minutes;
        try { await api('PATCH', `/api/athletes/${encodeURIComponent(id)}/plan/${encodeURIComponent(c.id)}`, patch); n++; } catch (e) { toast(e.message || tr('Noe gikk galt'), true); break; }
      }
      if (f && f.summary) f.summary.conflicts = (f.summary.conflicts || []).filter((c) => !(me && c.by === me.id));
      Plan.loadedKey = null; CoachWeek.key = null;
      toast(`${n} ${tr(n === 1 ? 'økt justert' : 'økter justert')}`);
      loadFollowed().then(render).catch(render);
      return;
    }
    if (action === 'coach-adjust') { openSheet('coach-adjust', { id, sec: btn.dataset.kind }); return; }
    if (action === 'coach-assess') { openSheet('coach-assess', { id, kind: btn.dataset.kind, period: btn.dataset.period }); return; }
    if (action === 'coach-kcal') {
      const inp = btn.closest('form').elements.kcal;
      inp.value = Math.max(800, (Number(inp.value) || 0) + Number(btn.dataset.kind));
      return;
    }
    if (action === 'coach-focus-pick') { btn.closest('form').elements.focus.value = btn.dataset.kind; return; }
    if (action === 'coach-set-clear') {
      const key = { food: 'foodGoal', load: 'load', focus: 'focus' }[btn.dataset.kind];
      btn.disabled = true;
      try { await Trener.saveSettings(id, { [key]: null }); toast('Fjernet'); closeSheet(); render(); } catch (err) { toast(err.message, true); btn.disabled = false; }
      return;
    }
    if (action === 'coach-assess-del') {
      if (!confirm('Slette vurderingen?')) return;
      try { await api('DELETE', `/api/athletes/${id}/assessments/${btn.dataset.kind}`); await Trener.refresh(id); toast('Slettet'); render(); } catch (err) { toast(err.message, true); }
      return;
    }
    if (action === 'chat-coach') { closeSheet(); tab = 'innsjekk'; sub = null; render(); return; }
    if (action === 'athlete-open') { openAthlete(id); return; }
    if (action === 'chat-athlete') { Chat.openWith(id); return; }
    if (action === 'coach-body-focus') {
      try { await Trener.saveSettings(id, { focus: btn.dataset.label }); toast(tr('Fokus er satt og vises hos utøveren')); render(); } catch (err) { toast(err.message, true); }
      return;
    }
    if (action === 'chat-ref') { Chat.openWith(id, { ref: { kind: btn.dataset.kind, label: btn.dataset.label } }); return; }
    if (action === 'chat-remind') { Chat.openWith(id, { text: 'Hei! Husker du innsjekken i dag?' }); return; }
    if (action === 'fw-plan') {
      const ids = Notif.items.filter((x) => !x.read && x.type === 'plan').map((x) => x.id);
      if (ids.length) {
        Notif.items.forEach((x) => { if (ids.includes(x.id)) x.read = true; });
        Notif.unread = Math.max(0, Notif.unread - ids.length); Notif.paintBell();
        api('POST', '/api/notifications/read', { ids }).catch(() => {});
      }
      AI.reset(); tab = 'plan'; sub = null; Plan.loadedKey = null; render(); window.scrollTo(0, 0);
      return;
    }
    if (action === 'ci-open') {
      const d = document.querySelector('.ci-det');
      if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return;
    }
    if (action === 'wiz-start' || action === 'wiz-edit') {
      tab = 'innsjekk'; sub = null;
      startWizard();
      if (action === 'wiz-edit') { const i = wizSteps().findIndex((x) => x.id === id); if (i >= 0) { wiz.step = i; wiz.single = true; } }
      render(); window.scrollTo(0, 0); return;
    }
    if (action === 'wiz-cancel') { wiz = null; render(); return; }
    if (action === 'wiz-save') {
      saveWizard({ hrv: $('#wiz-hrv').value, restingHr: $('#wiz-rhr').value, weight: $('#wiz-weight').value, note: $('#wiz-note').value });
      render();
      return;
    }
    if (action === 'export') { exportJson(); return; }
    if (action === 'log-mode') { logMode = id === 'mat' ? 'mat' : 'okt'; render(); window.scrollTo(0, 0); return; }
    if (action === 'adv-plan') { advToPlan(); return; }
    if (btn.dataset.date && /^food-(add|scan|photo|open)$/.test(action)) Food.date = btn.dataset.date > today() ? today() : btn.dataset.date;
    if (action === 'food-open') { tab = 'okter'; logMode = 'mat'; Food.date = btn.dataset.date ? Food.date : today(); render(); window.scrollTo(0, 0); return; }
    if (action === 'food-add') { Food.meal = id || PC.mealFor(); openSheet('food-search'); return; }
    if (action === 'rec-new') { Recipe.start(); openSheet('recipe'); return; }
    if (action === 'food-photo') { if (id) Food.meal = id; Recipe.start(null, 'plate'); openSheet('recipe'); return; }
    if (action === 'rec-parse') { Recipe.parse(); return; }
    if (action === 'rec-serv-fix') { Recipe.servings = Number(id) || Recipe.servings; const f = $('#rec-serv'); if (f) f.value = Recipe.servings; paintRecipe(); return; }
    if (action === 'food-myportion') {
      const it = Food.pick;
      if (!it) return;
      state.myPortions = Object.assign({}, state.myPortions || {});
      if (id === 'reset') { delete state.myPortions[it.id]; toast(tr('Bruker normal porsjon igjen')); }
      else {
        const g = Number(($('#food-grams') || {}).value);
        if (!(g > 0 && g <= 3000)) { toast(tr('Skriv inn mengden først'), true); return; }
        state.myPortions[it.id] = Math.round(g * 10) / 10;
        toast(`${tr('Din porsjon')}: ${fmt(g, 0)} g`);
      }
      touch();
      const base = Object.assign({}, it); delete base.myPortion;
      Food.pick = base;
      openSheet('food-amount');
      return;
    }
    if (action === 'rec-back') { Recipe.lines = null; Recipe.shot = null; Recipe.est = null; Recipe.wasFood = false; if (Recipe.mode === 'plate') Recipe.text = ''; paintRecipe(); return; }
    if (action === 'rec-log') {
      const dish = Recipe.build(tr('Måltid'));
      if (!dish) return;
      const it = dishItem(dish);
      Food.add(it, dish.totalG, Food.meal || PC.mealFor(), Food.date || today(), it.portions[0].name);
      closeSheet();
      tab = 'okter';
      logMode = 'mat';
      toast(`${dish.name} ${tr('er lagt til')}`);
      render();
      return;
    }
    if (action === 'rec-paste') {
      try {
        const txt = await navigator.clipboard.readText();
        if (txt) { Recipe.text = (Recipe.text.trim() ? Recipe.text.trim() + '\n' : '') + txt.trim(); paintRecipe(); } else toast('Utklippstavlen er tom', true);
      } catch (err) { toast('Fikk ikke lese utklippstavlen. Hold inne i feltet og velg Lim inn.', true); }
      return;
    }
    if (action === 'rec-addline') {
      Recipe.lines.push({ raw: '', name: '', qty: null, unit: null, grams: 100, amtText: null, options: [], item: null, off: false, query: '' });
      Recipe.searchRow = Recipe.lines.length - 1;
      Recipe.searchResults = null;
      paintRecipe();
      setTimeout(() => { const q = $('#rec-q'); if (q) q.focus(); }, 30);
      return;
    }
    if (action === 'rec-save' || action === 'rec-save-log') {
      const dish = Recipe.save();
      if (!dish) return;
      closeSheet();
      tab = 'okter';
      logMode = 'mat';
      if (action === 'rec-save-log') {
        const it = dishItem(dish);
        Food.add(it, it.portions[0].g, Food.meal || PC.mealFor(), Food.date || today(), it.portions[0].name);
        toast(`${dish.name} er lagret og lagt til`);
      } else toast(`${dish.name} er lagret under Mine retter`);
      render();
      return;
    }
    if (action === 'dish-log' || action === 'dish-edit') {
      const d = (state.dishes || []).find((x) => x.id === id);
      if (!d) return;
      if (action === 'dish-edit') { Recipe.start(d); openSheet('recipe'); return; }
      Food.pick = dishItem(d);
      Food.meal = Food.meal || PC.mealFor();
      openSheet('food-amount');
      return;
    }
    if (action === 'dish-del') {
      if (!confirm('Slette retten? Det du allerede har logget blir liggende.')) return;
      state.dishes = (state.dishes || []).filter((x) => x.id !== id);
      touch();
      closeSheet();
      toast('Retten er slettet');
      render();
      return;
    }
    if (action === 'food-scan') { if (!btn.closest('.sheet') || !Food.meal) Food.meal = PC.mealFor(); closeSheet(); Scanner.open(); return; }
    if (action === 'scan-close') { Scanner.close(); return; }
    if (action.startsWith('vp-')) { vpAction(action, id); return; }
    if (action.startsWith('idea-')) { ideaAction(action, id); return; }
    if (action.startsWith('prog-')) { progAction(action, id); return; }
    if (action === 'sess-next' && sessDraft) {
      const f = $('form[data-form="session"]');
      if (f) { const fd = new FormData(f); sessDraft.date = String(fd.get('date') || today()); sessDraft.note = String(fd.get('note') || ''); }
      const own = $('#sess-type-own');
      if (own) sessDraft.type = own.value.trim();
      if (!sessDraft.type) { toast(tr('Skriv hva slags økt det var, eller velg en type')); if (own) own.focus(); return; }
      sessDraft.step = 2; render(); window.scrollTo(0, 0); return;
    }
    if (action === 'sess-cover' && sessDraft) { sessDraft.cover = id || ''; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (action === 'sess-photo-del' && sessDraft) { delete sessDraft.photo; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (action === 'sess-back' && sessDraft) { sessDraft.step = 1; render(); return; }
    if (action === 'sess-rpe' && sessDraft) { sessDraft.rpe = Number(id); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (action === 'jump-video') { if (!isTopp()) { proPick = 'topp'; tab = 'mer'; sub = 'pro'; render(); window.scrollTo(0, 0); toast(tr('Hopp målt med video er med i Toppidrettsutøver')); return; } Jump.open(id); return; }
    if (action === 'jv-close') { Jump.close(); return; }
    if (action === 'jv-run') { Jump.run(); return; }
    if (action === 'jv-fps') { Jump.fps = Number(id); if (Jump.frames) { Jump.frames = null; Jump.run(); } else { const c = $('#jv-ctl .jv-fps'); if (c) c.outerHTML = Jump.fpsHtml(); } return; }
    if (action === 'jv-adj') { const [w, d] = id.split(':').map(Number); Jump.adj(w, d); return; }
    if (action === 'jv-see') { Jump.see(Number(id)); return; }
    if (action === 'jv-save') { Jump.save(); return; }
    if (action === 'jv-again') { const r = $('#jv-body'); Jump.reset(); if (r) r.innerHTML = Jump.guideHtml(); return; }
    if (action === 'test-cat') { progCat = id; render(); return; }
    if (action === 'test-open') { progTest = progTest === id ? null : id; render(); if (progTest) { const d = $('#tdet'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
    if (action === 'an-pick') { if (Anat.sel === btn.dataset.anG) Anat.close(); else Anat.show(btn.dataset.anG); return; }
    if (action === 'an-close') { Anat.close(); return; }
    if (action === 'fig-view') { figView = id === 'back' ? 'back' : 'front'; render(); return; }
    if (action === 'bg-pick') {
      const g = BODY_GOALS[id];
      if (!g) return;
      const a = state.athlete;
      a.bodyGoal = id;
      a.goal = g.goal;
      const wp = a.weightPlan;
      const wdir = wp ? (wp.targetKg < wp.startKg ? 'ned' : wp.targetKg > wp.startKg ? 'opp' : 'hold') : null;
      if (wp && wdir !== g.dir) { delete a.weightPlan; if (a.foodGoal && a.foodGoal.note === 'Vektplan') delete a.foodGoal; }
      if (a.foodGoal && a.foodGoal.note !== 'Vektplan') delete a.foodGoal;
      touch();
      render();
      toast(`${tr('Mål')}: ${tr(g.t).replace('\u00ad', '')}`);
      return;
    }
    if (action === 'plan-ws') { WS.week = id || null; sub = 'ukestruktur'; render(); window.scrollTo(0, 0); return; }
    if (action === 'en-day') { enDay = id === today() ? null : id; render(); return; }
    if (action === 'en-step') { enStep(Number(id)); return; }
    if (action === 'fd-show') { localStorage.setItem('pc.fdShow', id); render(); return; }
    if (action === 'food-day') {
      const d = PC.addDays(Food.date || today(), Number(id));
      Food.date = d > today() ? today() : d;
      render();
      return;
    }
    if (action === 'te-day') { teDay = Number(id) || 0; const r = $('#te-root'); if (r) r.innerHTML = todayEditHtml(); return; }
    if (action === 'te-log') {
      const d = PC.addDays(today(), -teDay);
      closeSheet();
      tab = 'okter'; sub = null; logMode = id === 'mat' ? 'mat' : 'okt';
      if (logMode === 'mat') Food.date = d;
      render(); window.scrollTo(0, 0);
      return;
    }
    if (action === 'se-min') {
      const i = btn.closest('form') && btn.closest('form').elements.minutes;
      if (i) i.value = Math.max(1, Math.min(600, (Number(i.value) || 0) + Number(id)));
      return;
    }
    if (action === 'sess-del') {
      const s = state.sessions.find((x) => x.id === id);
      if (!s || !confirm(tr('Slette økta fra loggen?'))) return;
      state.sessions = state.sessions.filter((x) => x.id !== id);
      touch();
      const x = s.planId && !isFollower() ? Plan.find(s.planId) : null;
      if (x && x.sessionId === s.id) Plan.update(x.id, { done: false, sessionId: null }).then(() => { Plan.loadedKey = null; render(); }).catch(() => {});
      closeSheet();
      toast('Økta er slettet');
      render();
      return;
    }
    if (action === 'food-del') {
      state.foods = (state.foods || []).filter((x) => x.id !== id);
      touch();
      closeSheet();
      toast('Fjernet');
      render();
      return;
    }
    if (action === 'food-again') {
      const x = (state.foods || []).find((f) => f.id === id);
      if (x) { Food.add({ id: x.ref, name: x.name, brand: x.brand, source: x.source, n: x.n, proc: x.proc, portions: Food.itemFor(x).portions }, x.grams, x.meal, today(), x.portion, x.amt); toast('Lagt til i dag'); }
      closeSheet();
      render();
      return;
    }
    if (action === 'fg-pick') {
      const w = fgWeight();
      if (w != null) { state.athlete.weightKg = w; state.athlete.weightAt = today(); }
      state.athlete.goal = btn.dataset.goal;
      delete state.athlete.foodGoal;
      touch();
      const n = Food.need();
      closeSheet();
      render();
      toast(`${tr(PC.GOALS[btn.dataset.goal])}${n ? ': ' + fmt(n.kcal, 0) + ' kcal' : ''}`);
      return;
    }
    if (action === 'food-goal-reset') { delete state.athlete.foodGoal; touch(); closeSheet(); toast('Bruker forslaget'); render(); return; }
    if (action === 'cal-open') { openSheet('plan-cal'); return; }
    if (action === 'cal-step') { calStep(Number(id)); return; }
    if (action === 'cal-pick') { calPick(id); return; }
    if (action === 'plan-view') { planView = id === 'dag' ? 'dag' : 'uke'; localStorage.setItem('pc.planView', planView); render(); return; }
    if (action === 'ptodo-tick') { openSheet('plan-mark', id); return; }
    if (action === 'plan-mark') {
      const x = Plan.find(id); if (!x) return;
      const missed = btn.dataset.v === 'missed';
      btn.disabled = true;
      try { await Plan.update(id, { done: true, missed }); } catch (e) { toast(e.message, true); btn.disabled = false; return; }
      closeSheet();
      render();
      const nx = Plan.find(id);
      if (missed) toast(tr('Logget som ikke fullført'));
      else if (!askPlanDone(nx)) toast(tr('Gjort'));
      return;
    }
    if (action === 'plan-backlog') { const b = (Plan.backlog || [])[0]; if (b) openSheet('plan-done', b.id + '|chain'); return; }
    if (action === 'ptodo-undo') { PlanTick.undo(id); return; }
    if (action && action.startsWith('plan-')) { await planAction(action, id, btn); return; }
    if (action === 'health-connect' || action === 'health-refresh') {
      btn.disabled = true;
      try {
        if (action === 'health-connect') await Health.connect(); else await Health.refresh(true);
        if (btn.closest('.sheet')) closeSheet();
        const d = Health.today();
        toast(Health.hasVitals(d) || (d && d.workouts.length) ? `Hentet fra ${Health.name()}` : 'Tilkoblet. Ingen data funnet ennå.');
      } catch (err) { toast(err.message || 'Fikk ikke tilgang', true); }
      btn.disabled = false;
      render();
      return;
    }
    if (action && action.startsWith('rr-')) {
      const c = Rounds.cfg;
      if (action === 'rr-toggle') c.on = !c.on;
      else if (action === 'rr-preset') { Object.assign(c, PC.ROUND_PRESETS[id] || {}, { preset: id }); delete c.label; }
      else if (action === 'rr-sound') c.sound = !c.sound;
      else if (action === 'rr-test') { Bell.ring(1); setTimeout(() => Bell.clack(2), 1400); return; }
      else if (action === 'rr-step') {
        const k = PC.roundCfg(c);
        const lim = { rounds: [1, 50], work: [5, 3600], rest: [0, 1800], warn: [0, 60], prep: [0, 60] }[id];
        if (lim) { c[id] = Math.max(lim[0], Math.min(lim[1], k[id] + Number(btn.dataset.d))); c.preset = null; }
      }
      Rounds.save(); paintRec(); return;
    }
    if (action && action.startsWith('hrrec-')) {
      if (action === 'hrrec-open' || action === 'hrrec-show') Rec.show();
      else if (action === 'hrrec-hide') Rec.hide();
      else if (action === 'hrrec-hist') { Rec.open = false; paintRec(); openSheet('hr', id); }
      else if (action === 'hrrec-connect') await Rec.connect();
      else if (action === 'hrrec-disconnect') { await Rec.disconnect(); paintRec(); }
      else if (action === 'hrrec-type') { Rec.type = id; paintRec(); }
      else if (action === 'hrrec-start') Rec.start();
      else if (action === 'hrrec-pause') Rec.pause();
      else if (action === 'hrrec-resume') Rec.resume();
      else if (action === 'hrrec-finish') { if (Rec.elapsed() < 10 || confirm(tr('Avslutte økta?'))) Rec.finish(); }
      else if (action === 'hrrec-save') Rec.save();
      else if (action === 'hrrec-savenow') Rec.saveNow();
      else if (action === 'hrrec-feel') { Rec.feel = Number(id); Rec.persist(); paintRec(); }
      else if (action === 'hrrec-rpe') { Rec.rpe = Number(id); Rec.persist(); paintRec(); }
      else if (action === 'hrrec-begin') Rec.begin(null);
      else if (action === 'hrrec-discard') { if (confirm(tr('Forkaste opptaket? Det kan ikke angres.'))) Rec.discard(); }
      else if (action === 'hrrec-drop') { if (sessDraft) sessDraft.hr = null; render(); }
      return;
    }
    if (action === 'dev-plat') { devPlat = id; openSheet('device', btn.dataset.dev); return; }
    if (action === 'health-disconnect') { Health.disconnect(); toast('Henter ikke lenger data'); render(); return; }
    if (action === 'health-settings') { Health.plugin().openHealthConnectSettings().catch(() => {}); return; }
    if (action === 'health-skip') { Health.skip(id); render(); return; }
    if (action === 'ai-refresh') { AI.insight(true); return; }
    if (action === 'ai-ask') {
      const scope = btn.dataset.scope || 'all';
      const input = scope === 'food' ? $('#food-q') : scope === 'exercise' ? $('[data-ex-q]') : $('#ai-q-all');
      await AI.run(scope, input ? input.value : '');
      return;
    }
    if (action === 'ai-food') {
      const q = btn.dataset.q || '';
      if (!$('#food-q')) openSheet('food-search');
      setTimeout(() => { const inp = $('#food-q'); if (inp) { inp.value = q; Food.search(q); } }, 80);
      return;
    }
    if (action === 'connect-start') {
      btn.disabled = true;
      try { await Connect.start(id); toast('Fullfør i nettleseren, og kom tilbake hit'); } catch (e) { toast(e.message, true); }
      btn.disabled = false;
      return;
    }
    if (action === 'connect-stop') {
      const name = id === 'whoop' ? 'Whoop' : 'Strava';
      const broken = Connect.status && Connect.status[id] && Connect.status[id].broken;
      if (!broken && !confirm(tr('Koble fra') + ' ' + name + '?')) return;
      try { await Connect.stop(id); if (broken) await Connect.start(id); else toast(name + ' er koblet fra'); } catch (e) { toast(e.message, true); }
      render();
      return;
    }
    if (action === 'metric-toggle') {
      const cur = chosenMetrics();
      const next = cur.includes(id) ? cur.filter((k) => k !== id) : cur.length < 5 ? cur.concat(id) : cur;
      state.athlete.connectMetrics = next;
      touch();
      render();
      return;
    }
    if (action === 'cycle-add' || action === 'cycle-end') {
      const d = ($('#cycle-date') || {}).value || today();
      if (d > today()) { toast('Velg en dato som ikke er frem i tid', true); return; }
      state.periods = (state.periods || []).slice();
      if (action === 'cycle-end') {
        const x = state.periods.find((p) => p.start === id);
        if (x && d >= x.start) x.end = d; else { toast('Sluttdatoen må være etter start', true); return; }
      } else {
        if (state.periods.some((p) => Math.abs(PC.daysBetween(p.start, d)) < 10)) { toast('Det er allerede logget en mens nær denne datoen', true); return; }
        state.periods.push({ start: d });
      }
      touch();
      toast('Lagret');
      render();
      return;
    }
    if (action === 'cycle-del') {
      if (!confirm(tr('Slette denne mensen?'))) return;
      state.periods = (state.periods || []).filter((p) => p.start !== id);
      touch();
      closeSheet();
      render();
      return;
    }
    if (action === 'sym-own') {
      symOwn = { kind: btn.dataset.kind, date: btn.dataset.date };
      const sheetDay = btn.closest('.sheet') && btn.dataset.kind === 'cyc' ? btn.dataset.date : null;
      const y = window.scrollY; render(); window.scrollTo(0, y);
      if (sheetDay) openSheet('cycle-day', sheetDay);
      setTimeout(() => { const i = $(`[data-sym-own="${btn.dataset.kind}"]`); if (i) i.focus(); }, 60);
      return;
    }
    if (action === 'sym-own-add') {
      const inp = btn.parentElement.querySelector('[data-sym-own]');
      const v = ((inp && inp.value) || '').trim().slice(0, 40);
      if (!v) { toast('Skriv symptomet først', true); if (inp) inp.focus(); return; }
      const d = btn.dataset.date || today();
      symOwn = null;
      if (d > today()) return;
      const meno = btn.dataset.kind === 'meno';
      const logKey = meno ? 'menoLog' : 'cycleLog';
      state[logKey] = Object.assign({}, state[logKey]);
      const L = Object.assign(meno ? { sym: [] } : { flow: 0, sym: [] }, state[logKey][d]);
      if (!L.sym.includes(v)) L.sym = L.sym.concat(v);
      state[logKey][d] = L;
      touch(); toast('Lagret');
      const sheetDay = btn.closest('.sheet') && !meno ? d : null;
      const y = window.scrollY; render(); window.scrollTo(0, y);
      if (sheetDay) openSheet('cycle-day', sheetDay);
      return;
    }
    if (action === 'meno-sym') {
      const d = btn.dataset.date || today();
      if (d > today()) return;
      state.menoLog = Object.assign({}, state.menoLog);
      const L = Object.assign({ sym: [] }, state.menoLog[d]);
      L.sym = L.sym.includes(id) ? L.sym.filter((x) => x !== id) : L.sym.concat(id);
      if (L.sym.length) state.menoLog[d] = L; else delete state.menoLog[d];
      touch();
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
      return;
    }
    if (action === 'cyc-flow' || action === 'cyc-sym' || action === 'cyc-start' || action === 'cyc-end') {
      const d = btn.dataset.date || today();
      if (d > today()) return;
      if (action === 'cyc-flow') cycleSetFlow(d, Number(id) || 0);
      else if (action === 'cyc-sym') {
        state.cycleLog = Object.assign({}, state.cycleLog);
        const L = Object.assign({ flow: 0, sym: [] }, state.cycleLog[d]);
        L.sym = L.sym.includes(id) ? L.sym.filter((x) => x !== id) : L.sym.concat(id);
        state.cycleLog[d] = L;
        touch();
      } else if (action === 'cyc-start') {
        if ((state.periods || []).some((p) => Math.abs(PC.daysBetween(p.start, d)) < 10)) { toast('Det er allerede logget en mens nær denne datoen', true); return; }
        cycleSetFlow(d, Math.max(2, cycleLogFor(d).flow || 0));
        toast('Lagret');
      } else {
        const x = (state.periods || []).find((p) => p.start === id);
        if (!x || d < x.start) { toast('Sluttdatoen må være etter start', true); return; }
        x.end = d;
        touch();
        toast('Lagret');
      }
      const sheetDay = $('#sheet-root .sheet') && btn.closest('.sheet') ? d : null;
      render();
      if (sheetDay) openSheet('cycle-day', sheetDay);
      return;
    }
    if (action === 'cyc-month') {
      const base = cycMonth || today().slice(0, 8) + '01';
      const dt = new Date(base + 'T12:00:00');
      dt.setMonth(dt.getMonth() + Number(id));
      cycMonth = PC.dayKey(dt).slice(0, 8) + '01';
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
      return;
    }
    if (action === 'cycle-off') {
      if (!confirm(tr('Slå av syklusoppfølgingen? Det du har logget, blir liggende.'))) return;
      state.athlete.cycle = false;
      touch();
      sub = null;
      render();
      return;
    }
    if (action === 'health-use') {
      const w = Health.pending().concat(Connect.pending()).find((x) => x.healthId === id);
      if (w) sessDraft = { step: 2, type: w.type, minutes: w.minutes, rpe: 5, sprints: 0, rounds: 0, note: '', date: w.date, healthId: w.healthId, label: w.label, source: w.source };
      tab = 'okter'; sub = null;
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (action === 'demo-start') {
      localStorage.setItem(DEMO_KEY, '1');
      tab = 'hjem';
      render();
      return;
    }
    if (action === 'auth-open') {
      localStorage.removeItem(DEMO_KEY);
      clearSession();
      render();
      return;
    }
    if (action === 'demo') {
      if (!confirm('Erstatte dataene på denne enheten med demodata?')) return;
      state = normalize(PC.makeDemo(today()));
      touch();
      toast('Demodata lastet inn');
      return;
    }
    if (action === 'reset') {
      if (!confirm('Slette alle data på denne enheten?' + (token ? ' Data på serveren slettes ikke.' : ''))) return;
      state = emptyState();
      saveLocal();
      toast('Data slettet på denne enheten');
    } else if (action === 'del') {
      if (!confirm('Slette denne posten?')) return;
      state[btn.dataset.coll] = state[btn.dataset.coll].filter((x) => x.id !== id);
      touch();
    } else if (action === 'inj-status') {
      const inj = state.injuries.find((x) => x.id === id);
      if (inj) { inj.status = btn.dataset.v; touch(); }
    } else if (action === 'cut-clear') {
      state.athlete.targetWeightKg = null; state.athlete.weighInDate = null; touch(); toast(tr('Vektkutt fjernet'));
    } else if (action === 'goal') {
      const g = state.goals.find((x) => x.id === id);
      if (g) { g.done = btn.checked; touch(); }
      return;
    } else if (action === 'refresh-follow') {
      followed = null;
      render();
      await Promise.all([loadFollowed(), Chat.loadThreads()]);
    } else if (action === 'parent-invite') {
      try { parentInvite = await api('POST', '/api/parent-invites'); render(); toast('Ny foreldrekode laget'); } catch (err) { toast(err.message, true); }
      return;
    } else if (action === 'parent-mode') {
      try {
        const r = await api('POST', '/api/me/parent-mode', { on: id === 'on' });
        me = r.user; saveMe(); tab = 'hjem'; sub = null;
        toast(tr(id === 'on' ? 'Hjem viser nå bare barna dine.' : 'Hele appen er slått på. Velkommen!'));
        render();
        if (id !== 'on' && Intro.due()) Intro.open();
      } catch (err) { toast(err.message, true); }
      return;
    } else if (action === 'parent-home') {
      sub = null; tab = 'hjem'; render(); window.scrollTo(0, 0); return;
    } else if (action === 'parent-open') {
      parentSel = id; tab = isParentOnly() ? 'hjem' : 'mer'; sub = 'barn'; render(); window.scrollTo(0, 0); return;
    } else if (action === 'parent-approve' || action === 'parent-unlink') {
      try {
        if (action === 'parent-approve') await api('POST', `/api/parents/${id}/approve`); else await api('DELETE', `/api/parents/${id}`);
        await loadParents(); toast(action === 'parent-approve' ? 'Godkjent. Forelderen ser nå treningen din.' : 'Fjernet');
      } catch (err) { toast(err.message, true); }
      render(); return;
    } else if (action === 'parent-remind') {
      try {
        const r = await api('POST', `/api/parents/${id}/remind`);
        const c = ParentView.cache[id]; if (c && c.v) c.v.remindedAt = r.remindedAt;
        toast('Påminnelsen er sendt');
      } catch (err) { toast(err.message, true); }
      render(); return;
    } else if (action === 'invite') {
      try {
        const inv = await api('POST', '/api/invites');
        invite = inv;
        render();
        toast('Ny kode laget');
      } catch (err) { toast(err.message, true); }
      return;
    } else if (action === 'approve') {
      if (!confirm(`Godkjenne at ${btn.dataset.name} ser dagsform, belastning, skader og siste økter? Du kan fjerne tilgangen når som helst.`)) return;
      await linkCall('POST', `/api/links/${id}/approve`, 'Tilgang godkjent');
      return;
    } else if (action === 'unlink') {
      if (!confirm('Fjerne denne tilgangen?')) return;
      await linkCall('DELETE', `/api/links/${id}`, 'Tilgang fjernet');
      return;
    } else if (action === 'admin-reset') {
      if (!confirm(`Nullstille passordet til ${btn.dataset.name}? Personen logges ut på alle enheter.`)) return;
      try {
        adminReset = await api('POST', `/api/admin/users/${id}/reset`);
      } catch (err) { toast(err.message, true); }
      closeSheet();
      render();
      return;
    } else if (action === 'admin-pro' || action === 'admin-role' || action === 'admin-mod') {
      try {
        if (action === 'admin-pro') {
          if (!Number(btn.dataset.days) && !confirm(`Fjerne ${TIER_TEXT[btn.dataset.plan]}?`)) return;
          await api('POST', `/api/admin/users/${id}/pro`, { plan: btn.dataset.plan, days: Number(btn.dataset.days) });
          toast(`${TIER_TEXT[btn.dataset.plan]} ${Number(btn.dataset.days) ? 'gitt' : 'fjernet'}`);
        } else if (action === 'admin-role') {
          await api('POST', `/api/admin/users/${id}/role`, { role: btn.dataset.role });
          toast(btn.dataset.role === 'coach' ? 'Rolle: trener' : 'Rolle: utøver');
        } else {
          const on = btn.dataset.on === '1';
          if (!confirm(on ? 'Gjøre denne brukeren til moderator? De får alle funksjoner og kan gi tilgang til andre.' : 'Fjerne som moderator?')) return;
          await api('POST', `/api/admin/users/${id}/role`, { moderator: on });
          toast(on ? 'Er nå moderator' : 'Ikke lenger moderator');
        }
        await loadAdminUsers();
        if (id === me.id) await refreshMe();
        openSheet('admin-user', id);
      } catch (err) { toast(err.message, true); }
      render();
      return;
    } else if (action === 'pro-buy' || action === 'pro-restore') {
      btn.disabled = true;
      try {
        const plan = btn.dataset.plan || (isCoach() ? 'coaching' : 'pro');
        const ok = action === 'pro-buy' ? await Billing.buy(plan) : await Billing.restore();
        if (ok) {
          await refreshMe();
          Plan.reset();
          if (isPaid()) await pullData();
          toast(isPaid() ? `${TIER_TEXT[tier()]} er aktiv` : 'Kjøpet er registrert. Det kan ta litt tid før det vises.');
        }
        else if (action === 'pro-restore') toast('Fant ingen aktive kjøp', true);
      } catch (err) { toast(err.message, true); }
      render();
      return;
    } else if (action === 'pro-manage') {
      Billing.manage();
      return;
    } else if (action === 'admin-food-load') {
      adminFood = 'loading'; render();
      try { adminFood = await api('GET', '/api/admin/food-check?min=' + (Number(btn.dataset.min) || 2000)); } catch (err) { adminFood = null; toast(err.message, true); }
      render();
      return;
    } else if (action === 'admin-food') {
      const [uid, eid] = String(id).split('|');
      const typ = btn.dataset.t || 'entry';
      const row = adminFood && adminFood.rows ? adminFood.rows.find((r) => r.userId === uid && r.id === eid && (r.type || 'entry') === typ) : null;
      if (!row) return;
      let body;
      if (btn.dataset.v === 'kcal') {
        const inp = document.querySelector(`[data-af-kcal="${CSS.escape(id + '|' + typ)}"]`);
        const k = Number(inp && inp.value);
        if (!(k > 0 && k <= 5000)) { toast('Skriv riktig energi i kcal (1–5000)', true); return; }
        if (!confirm(typ === 'dish' ? `Sette én porsjon av retten «${row.name}» hos ${row.user} til ${k} kcal i stedet for ${row.kcal}? Alle ingrediensmengdene skaleres.` : `Sette «${row.name}» hos ${row.user} (${row.date}) til ${k} kcal i stedet for ${row.kcal}?`)) return;
        body = { type: typ, userId: uid, id: eid, action: 'kcal', kcal: k };
      } else {
        if (!confirm(typ === 'dish' ? `Slette retten «${row.name}» fra Mine retter hos ${row.user}? Kan ikke angres.` : `Slette «${row.name}» (${row.kcal} kcal) hos ${row.user}, ${row.date}? Kan ikke angres.`)) return;
        body = { type: typ, userId: uid, id: eid, action: 'delete' };
      }
      try {
        await api('POST', '/api/admin/food-check', body);
        toast(body.action === 'delete' ? (typ === 'dish' ? 'Retten er slettet' : 'Oppføringen er slettet') : 'Energien er rettet');
        adminFood = await api('GET', '/api/admin/food-check?min=' + (adminFood.min || 2000));
        if (uid === me.id) await pullData();
      } catch (err) { toast(err.message, true); }
      render();
      return;
    } else if (action === 'admin-hide') {
      adminReset = null;
      render();
      return;
    } else if (action === 'logout') {
      if (!confirm('Logge ut?')) return;
      try { await api('POST', '/api/logout'); } catch (err) { /* offline: logg ut lokalt likevel */ }
      clearSession();
      state = emptyState();
      localStorage.removeItem(LOCAL_KEY);
      localStorage.removeItem(OWNER_KEY);
      toast('Logget ut');
    } else {
      return;
    }
    saveLocal();
    render();
  }

  async function refreshMe() {
    const r = await api('GET', '/api/me');
    me = r.user;
    saveMe();
  }

