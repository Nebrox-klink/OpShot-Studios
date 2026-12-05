(function () {
  'use strict';

  const PC = window.PC;
  const LOCAL_KEY = 'performance-coach.v2';
  const OLD_KEY = 'performance-coach.v1';
  const TOKEN_KEY = 'pc.token';
  const ME_KEY = 'pc.me';
  const OWNER_KEY = 'pc.owner';
  const DEMO_KEY = 'pc.demo';
  const HEALTH_KEY = 'pc.health';
  const HEALTH_SKIP_KEY = 'pc.health.skip';
  const RPE_TEXT = ['Hvile', 'Svært lett', 'Lett', 'Moderat', 'Litt hard', 'Hard', 'Hard', 'Svært hard', 'Svært hard', 'Ekstremt hard', 'Maksimal'];
  const SCALES = {
    sleepQuality: { q: 'Hvordan sov du?', labels: ['Veldig dårlig', 'Dårlig', 'Ok', 'God', 'Veldig god'] },
    fatigue: { q: 'Hvordan er energien?', labels: ['Helt tom', 'Lav', 'Ok', 'Bra', 'Full gass'] },
    soreness: { q: 'Hvor støl er du?', labels: ['Veldig støl', 'Støl', 'Litt støl', 'Lite støl', 'Ingen støl'] },
    mood: { q: 'Hvordan er humøret?', labels: ['Veldig lavt', 'Lavt', 'Ok', 'Bra', 'Kjempebra'] },
    stress: { q: 'Hvor mye stress har du utenfor trening?', labels: ['Veldig mye', 'Mye', 'Litt', 'Lite', 'Ingen'] },
  };
  const SESSION_TYPES = PC.TYPES;
  const TRAFFIC_TEXT = { grønn: 'Grønn', gul: 'Gul', rød: 'Rød', ukjent: 'Ingen data' };
  const TABS = ['hjem', 'innsjekk', 'okter', 'progresjon', 'mer'];
  // Ikoner i SF Symbols-stil: kontur når fanen ikke er valgt, fylt når den er valgt.
  const ICONS = {
    hjem: ['<path d="M3.5 10.6 12 3.8l8.5 6.8V20a1 1 0 0 1-1 1H15v-6.2H9V21H4.5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
      '<path d="M3.5 10.6 12 3.8l8.5 6.8V20a1 1 0 0 1-1 1H15v-6.2H9V21H4.5a1 1 0 0 1-1-1z" fill="currentColor"/>'],
    innsjekk: ['<path d="M12 20.3s-7.8-4.6-9.3-9.6C1.6 7 4 4 7.2 4c2 0 3.6 1.1 4.8 2.9C13.2 5.1 14.8 4 16.8 4 20 4 22.4 7 21.3 10.7c-1.5 5-9.3 9.6-9.3 9.6z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
      '<path d="M12 20.3s-7.8-4.6-9.3-9.6C1.6 7 4 4 7.2 4c2 0 3.6 1.1 4.8 2.9C13.2 5.1 14.8 4 16.8 4 20 4 22.4 7 21.3 10.7c-1.5 5-9.3 9.6-9.3 9.6z" fill="currentColor"/>'],
    okter: ['<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
      '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'],
    progresjon: ['<rect x="3.5" y="12" width="4" height="8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="10" y="7.5" width="4" height="12.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="16.5" y="3.5" width="4" height="16.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/>',
      '<rect x="3" y="11.5" width="5" height="9" rx="1.4" fill="currentColor"/><rect x="9.5" y="7" width="5" height="13.5" rx="1.4" fill="currentColor"/><rect x="16" y="3" width="5" height="17.5" rx="1.4" fill="currentColor"/>'],
    mer: ['<circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="7.8" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="16.2" cy="12" r="1.3" fill="currentColor"/>',
      '<circle cx="12" cy="12" r="10" fill="currentColor"/><circle cx="7.8" cy="12" r="1.4" fill="#fff"/><circle cx="12" cy="12" r="1.4" fill="#fff"/><circle cx="16.2" cy="12" r="1.4" fill="#fff"/>'],
  };
  const FLAME = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8.3 1c.4 2.2 3.9 4 3.9 8a4.2 4.2 0 0 1-8.4 0c0-1.6.8-2.8 1.7-3.6.1 1.2.6 2 1.4 2.4C6.6 5.6 7.4 3 8.3 1z"/></svg>';
  const HEART = '<svg class="hk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.8-4.6-9.3-9.6C1.6 7 4 4 7.2 4c2 0 3.6 1.1 4.8 2.9C13.2 5.1 14.8 4 16.8 4 20 4 22.4 7 21.3 10.7c-1.5 5-9.3 9.6-9.3 9.6z"/></svg>';
  const TAB_LABEL = { hjem: 'Hjem', innsjekk: 'Innsjekk', okter: 'Logg', progresjon: 'Progresjon', mer: 'Mer' };

  // ---------- Tilstand ----------

  function emptyState() {
    return {
      version: 1,
      athlete: { name: '', sport: 'fotball', phase: 'akkumulering', targetWeightKg: null, weighInDate: null },
      sessions: [], checkins: [], tests: [], goals: [], injuries: [], reviews: [],
    };
  }

  function normalize(s) {
    const base = emptyState();
    return Object.assign(base, s, { athlete: Object.assign(base.athlete, (s && s.athlete) || {}) });
  }

  function readLocal() {
    try {
      const v2 = JSON.parse(localStorage.getItem(LOCAL_KEY));
      if (v2 && v2.version === 1) return normalize(v2);
      const v1 = JSON.parse(localStorage.getItem(OLD_KEY));
      if (v1 && v1.version === 1) return normalize(v1);
    } catch (e) { /* ødelagt lagring: start på nytt */ }
    return emptyState();
  }

  let state = readLocal();
  let token = localStorage.getItem(TOKEN_KEY);
  let me = JSON.parse(localStorage.getItem(ME_KEY) || 'null');
  let online = true;
  let syncText = token ? 'Synker…' : 'Lokal modus';
  let tab = 'hjem';
  let sub = null;
  let wiz = null;
  let sessDraft = null;
  let progTest = null;
  let followed = null;
  let links = null;
  let invite = null;
  let authMode = 'login';
  let authRole = 'utover';
  let signupRequired = false;
  let adminUsers = null;
  let adminReset = null;
  let syncTimer = null;
  let pendingTimer = null;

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
  // Følger (familie) og coach ser andre utøvere. Coach kan i tillegg ha Coach Pro.
  const isFollower = () => !!me && (me.role === 'folger' || me.role === 'coach');
  const isCoach = () => !!me && me.role === 'coach';
  const ROLE_TEXT = { utover: 'Utøver', folger: 'Familie', coach: 'Coach' };
  const CFG = window.PC_CONFIG || { apiBase: '', revenuecat: {}, entitlement: 'coach_pro', price: '79,90 kr/mnd' };
  const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const hasData = (s) => (s.sessions.length + s.checkins.length + s.tests.length + s.goals.length + s.injuries.length) > 0;
  const sortDesc = (arr, key) => [...arr].sort((a, b) => String(b[key]).localeCompare(String(a[key])));

  function toast(msg, isErr) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = 'toast' + (isErr ? ' err' : '');
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  // ---------- Lagring og synk ----------

  function saveLocal() {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  }

  function touch() {
    state._updatedAt = Date.now();
    state._pending = true;
    saveLocal();
    scheduleSync();
  }

  async function api(method, path, body) {
    let res;
    try {
      res = await fetch((CFG.apiBase || '') + path, {
        method,
        headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
        body: body ? JSON.stringify(body) : undefined,
      });
    } catch (e) {
      const err = new Error('Ingen nettforbindelse');
      err.status = 0;
      throw err;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'Noe gikk galt');
      err.status = res.status;
      err.code = data.code;
      throw err;
    }
    return data;
  }

  function scheduleSync() {
    if (!token) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushData, 1500);
    setSync('Venter på synk…');
  }

  function setSync(text, ok) {
    syncText = text;
    const el = $('#sync-text');
    if (el) el.textContent = text;
    void ok;
  }

  async function pushData() {
    if (!token) return;
    const payload = Object.assign({}, state);
    delete payload._pending;
    try {
      const r = await api('PUT', '/api/data', payload);
      state._updatedAt = r.updatedAt;
      state._pending = false;
      saveLocal();
      online = true;
      setSync('Synket ' + new Date().toLocaleTimeString('no-NO', { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      if (e.status === 0) { online = false; setSync('Offline – synker når du er tilbake'); }
      else if (e.status === 401) { setSync('Logget ut – logg inn igjen'); }
      else { setSync('Synk feilet: ' + e.message); }
    }
  }

  async function pullData() {
    if (!token) return;
    try {
      const r = await api('GET', '/api/data');
      const remote = r.state;
      if (remote && (remote._updatedAt || 0) > (state._updatedAt || 0)) {
        state = normalize(remote);
        state._pending = false;
        saveLocal();
      } else if (state._pending || (!remote && hasData(state))) {
        await pushData();
        return;
      }
      setSync('Synket ' + new Date().toLocaleTimeString('no-NO', { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      if (e.status === 401) { clearSession(); render(); return; }
      setSync(e.status === 0 ? 'Offline – bruker lokale data' : 'Synk feilet: ' + e.message);
    }
  }

  function clearSession() {
    token = null;
    me = null;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(ME_KEY);
  }

  // ---------- Innlogging ----------

  async function afterAuth(data) {
    const prevOwner = localStorage.getItem(OWNER_KEY);
    token = data.token;
    me = data.user;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(ME_KEY, JSON.stringify(me));
    localStorage.removeItem(DEMO_KEY);
    if (prevOwner && prevOwner !== me.id) {
      state = emptyState();
    } else if (!prevOwner && hasData(state) && !confirm('Vil du ta med dataene som ligger på denne enheten inn på kontoen?')) {
      state = emptyState();
    }
    localStorage.setItem(OWNER_KEY, me.id);
    if (!state.athlete.name && me.role === 'utover') state.athlete.name = me.name;
    if (hasData(state) || state._pending) state._pending = true;
    saveLocal();
    await pullData();
    if (!isFollower() && state._pending) scheduleSync();
    render();
  }

  // ---------- Beregninger ----------

  function streakDays() {
    const byDate = new Set(state.checkins.map((c) => c.date));
    let d = today();
    if (!byDate.has(d)) d = PC.addDays(d, -1);
    let n = 0;
    while (byDate.has(d)) { n++; d = PC.addDays(d, -1); }
    return n;
  }

  function ringSvg(score, traffic) {
    const r = 52, C = 2 * Math.PI * r;
    const pct = score == null ? 0 : Math.max(0, Math.min(100, score));
    const off = C * (1 - pct / 100);
    const gid = 'rg-' + String(traffic).replace(/[^a-z]/gi, '');
    return `<div class="ring t-${esc(traffic)}">
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style="stop-color:var(--tc,#8e8e93);stop-opacity:.7"></stop>
          <stop offset="1" style="stop-color:var(--tc,#8e8e93)"></stop></linearGradient></defs>
        <circle class="track" cx="64" cy="64" r="${r}" fill="none" stroke-width="16"></circle>
        <circle class="bar" cx="64" cy="64" r="${r}" fill="none" stroke-width="16" stroke-linecap="round"
          stroke="url(#${gid})" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${pct ? off.toFixed(1) : C.toFixed(1)}"></circle>
      </svg>
      <div class="val"><div><b>${score == null ? '–' : score}</b><span>beredskap</span></div></div>
    </div>`;
  }

  function chart(points, unit) {
    const pts = points.filter((p) => p.y != null);
    if (pts.length < 2) return '<p class="muted small">Trenger minst to målinger for å vise graf.</p>';
    const W = 320, H = 150, P = 14;
    const ys = pts.map((p) => p.y);
    let lo = Math.min(...ys), hi = Math.max(...ys);
    if (hi === lo) { hi += 1; lo -= 1; }
    const coords = pts.map((p, i) => [
      P + (i * (W - 2 * P)) / (pts.length - 1),
      H - P - ((p.y - lo) / (hi - lo)) * (H - 2 * P),
    ]);
    const line = coords.map((c) => c[0].toFixed(1) + ',' + c[1].toFixed(1)).join(' ');
    const dots = coords.map((c) => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3.5"></circle>`).join('');
    const area = `${coords[0][0].toFixed(1)},${H - P} ${line} ${coords[coords.length - 1][0].toFixed(1)},${H - P}`;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graf over tid">
      <defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--accent);stop-opacity:.28"></stop>
        <stop offset="1" style="stop-color:var(--accent);stop-opacity:0"></stop></linearGradient></defs>
      <polygon class="area" points="${area}"></polygon>
      <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"></polyline>${dots}
      <text x="${P}" y="12">${fmt(hi, 2)} ${esc(unit || '')}</text>
      <text x="${P}" y="${H - 2}">${fmt(lo, 2)} ${esc(unit || '')}</text>
    </svg>
    <p class="muted small">${esc(pts[0].date)} – ${esc(pts[pts.length - 1].date)}</p>`;
  }

  // ---------- Visninger ----------

  function viewAuth() {
    const isReg = authMode === 'register';
    return `<div class="auth">
      <img class="logo" src="icon.svg" alt="">
      <h1>Performance Coach</h1>
      <p class="lead">Beredskap, belastning og oppfølging. For utøveren og for den som følger med.</p>
      <div class="seg" role="group" aria-label="Velg innlogging">
        <button type="button" data-auth-mode="login" aria-pressed="${!isReg}">Logg inn</button>
        <button type="button" data-auth-mode="register" aria-pressed="${isReg}">Ny konto</button>
      </div>
      <form data-form="auth" novalidate>
        <label class="field"><span>Brukernavn</span>
          <input type="text" name="username" autocomplete="username" autocapitalize="none" required placeholder="f.eks. kari_23"></label>
        ${isReg ? `<label class="field"><span>Navn</span>
          <input type="text" name="name" autocomplete="name" required maxlength="40"></label>` : ''}
        <label class="field"><span>Passord</span>
          <input type="password" name="password" autocomplete="${isReg ? 'new-password' : 'current-password'}" required minlength="8"></label>
        ${isReg && signupRequired ? `<label class="field"><span>Familiekode</span>
          <input type="text" name="signupCode" autocomplete="off" autocapitalize="none" required placeholder="Får du av den som satte opp appen"></label>` : ''}
        ${isReg ? `<div class="field"><span>Jeg er</span>
          <div class="chips">
            <button type="button" class="chip" data-auth-role="utover" aria-pressed="${authRole === 'utover'}">Utøver</button>
            <button type="button" class="chip" data-auth-role="folger" aria-pressed="${authRole === 'folger'}">Familie</button>
            <button type="button" class="chip" data-auth-role="coach" aria-pressed="${authRole === 'coach'}">Coach</button>
          </div>
          <p class="muted small" style="margin-top:6px">${esc({ utover: 'Du logger trening og helse, og velger selv hvem som får se.', folger: 'Følg opptil 3 utøvere i familien gratis.', coach: `Følg 1 utøver gratis. Coach Pro (${CFG.price}) gir ubegrenset antall.` }[authRole])}</p></div>
          <label class="row" style="justify-content:flex-start;gap:10px;margin:6px 0 14px;align-items:flex-start;cursor:pointer">
            <input type="checkbox" name="consent" value="1" style="width:22px;height:22px;flex:none;margin-top:2px">
            <span class="small">Jeg er minst 13 år. Er jeg under 18, vet en foresatt om kontoen. Jeg godtar <a href="personvern.html" target="_blank" rel="noopener" style="color:var(--accent)">personvern og vilkår</a>.</span>
          </label>` : ''}
        <p class="err-text" id="auth-err"></p>
        <button class="btn block" type="submit">${isReg ? 'Lag konto' : 'Logg inn'}</button>
      </form>
      <button class="btn ghost block" style="margin-top:10px" data-action="demo-start">Prøv uten konto</button>
      <p class="muted small" style="margin-top:18px">Passord: minst 8 tegn. Dataene lagres på serveren du bruker og synkes mellom enhetene dine.
        Er du under 18 år, bør foresatt være med når dere lager konto og godkjenner tilgang.
        <a href="personvern.html" target="_blank" rel="noopener" style="color:var(--accent)">Personvern og vilkår</a></p>
    </div>`;
  }

  function viewHjem() {
    if (isFollower()) return viewFolgerHjem();
    const S = PC.computeState(state, today());
    const r = S.readiness ? S.readiness.score : null;
    const streak = streakDays();
    const ratio = S.load.ratio;
    const newUser = !hasData(state);
    const recent = sortDesc(state.sessions, 'date').slice(0, 3);
    const w = S.weight;
    return `
      <div class="screen-head">
        <div><div class="greet">${esc(new Date().toLocaleDateString('no-NO', { weekday: 'long', day: 'numeric', month: 'long' }))}</div>
          <h1>Hei, ${esc(state.athlete.name || me?.name || 'der')}</h1></div>
        ${streak > 0 ? `<span class="streak" aria-label="${streak} dager på rad">${FLAME}${streak}</span>` : ''}
      </div>
      ${newUser ? `<div class="ok-note"><b>Velkommen!</b> Start med innsjekk, logg en økt, og legg inn en test når du er klar.</div>` : ''}
      <section class="card hero">
        ${ringSvg(r, S.traffic)}
        <div>
          <div class="status">${esc(TRAFFIC_TEXT[S.traffic])}</div>
          <p class="muted small">${S.checkin ? 'Basert på dagens innsjekk' : 'Du har ikke gjort innsjekk i dag'}${S.readiness && S.readiness.adj ? ' · HRV-justert' : ''}</p>
          ${S.checkin ? '' : `<button class="btn small" data-action="wiz-start">Start innsjekk</button>`}
        </div>
      </section>
      <div class="grid2">
        <div class="stat"><div class="l">Belastningsforhold</div><div class="v">${fmt(ratio, 2)}</div><div class="l">${esc(S.load.zone)} · ${esc(S.phase ? S.phase.label.split(' ')[0] : '')}</div></div>
        <div class="stat"><div class="l">Siste 7 dager</div><div class="v">${fmt(S.monotony.weekLoad, 0)}</div><div class="l">belastningspoeng</div></div>
        ${w ? `<div class="stat"><div class="l">Vekt</div><div class="v">${fmt(w.nowKg)} kg</div><div class="l">mål ${fmt(w.targetKg)} kg</div></div>` : ''}
        <div class="stat"><div class="l">Aktive skader</div><div class="v">${S.activeInjuries.length}</div><div class="l">${S.activeInjuries.length ? esc(S.activeInjuries[0].area) : 'ingen'}</div></div>
      </div>
      <h2>Dagens råd</h2>
      <ul class="tips">${S.recs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      <h2>Beredskap, 14 dager</h2>
      <section class="card">${chart(S.readinessTrend, '/100')}</section>
      <h2>Siste økter</h2>
      ${recent.length ? `<div class="list">${recent.map((s) => `<div class="item">
          <div><div class="t">${esc(SESSION_TYPES[s.type] || s.type)}</div><div class="s">${esc(s.date)} · ${esc(s.minutes)} min · RPE ${esc(s.rpe)}</div></div>
          <span class="pill">${fmt(PC.sessionLoad(s), 0)}</span></div>`).join('')}</div>`
        : `<div class="empty">Ingen økter ennå. Trykk <b>+</b> i menyen for å logge en.</div>`}
      ${syncBar()}`;
  }

  function syncBar() {
    return token ? `<p class="muted small" style="margin-top:18px;text-align:center">Synk: <span id="sync-text">${esc(syncText)}</span></p>`
      : `<p class="muted small" style="margin-top:18px;text-align:center">Lokal modus. <button class="back small" data-go="mer" data-sub="data">Logg inn for å synke</button></p>`;
  }

  function viewFolgerHjem() {
    const cards = followed == null ? '<p class="muted">Laster…</p>'
      : followed.length === 0 ? `<div class="empty">Du følger ingen ennå.<br>Gå til <b>Mer → Følgere</b> og skriv inn koden du har fått av utøveren.</div>`
      : sortTeam(followed).map((f) => {
        const s = f.summary;
        if (f.locked) return `<button class="card tap" data-go="mer" data-sub="pro"><div class="row"><h3>${esc(s.name)}</h3><span class="badge ukjent">Låst</span></div><p class="muted small">Krever Coach Pro. Trykk for å fornye.</p></button>`;
        if (!s || s.empty) return `<button class="card tap" data-open-summary="${esc(f.athleteId)}"><div class="row"><h3>${esc(s ? s.name : 'Utøver')}</h3><span class="badge ukjent">Ingen data</span></div><p class="muted small">Utøveren har ikke synket data ennå.</p></button>`;
        return `<button class="card tap" data-open-summary="${esc(f.athleteId)}">
          <div class="row"><h3>${esc(s.name)}</h3><span class="badge ${esc(s.traffic)}">${esc(TRAFFIC_TEXT[s.traffic])}</span></div>
          <p class="muted small">Beredskap ${s.readiness == null ? '–' : s.readiness + '/100'} · belastning ${esc(s.zone)} · sist innsjekk ${esc(s.lastCheckin || 'aldri')}</p>
          ${s.activeInjuries.length ? `<p class="small">⚠︎ ${esc(s.activeInjuries.map((i) => i.area).join(', '))}</p>` : ''}
        </button>`;
      }).join('');
    return `
      <div class="screen-head"><div><div class="greet">${isCoach() ? (me.pro ? 'Coach Pro' : 'Coach') : 'Familie'}</div><h1>${isCoach() ? 'Team' : 'Utøvere'}</h1></div>
        <button class="btn small ghost" data-action="refresh-follow">Oppdater</button></div>
      ${teamCounts()}
      <p class="muted">Du ser bare sammendrag av utøvere som har godkjent tilgangen din. Notater vises ikke.</p>
      ${cards}
      ${isCoach() && !me.pro ? `<button class="card tap" data-go="mer" data-sub="pro" style="border-color:var(--accent);width:100%;text-align:left"><b>Flere utøvere?</b><div class="muted small">Coach Pro gir ubegrenset antall utøvere for ${esc(CFG.price)}.</div></button>` : ''}`;
  }

  const TRAFFIC_ORDER = { rød: 0, gul: 1, ukjent: 2, grønn: 3 };
  // Den som trenger oppfølging først, øverst: rød, gul, ingen data, grønn. Låste nederst.
  function sortTeam(list) {
    const rank = (f) => (f.locked ? 9 : !f.summary || f.summary.empty ? 2 : TRAFFIC_ORDER[f.summary.traffic] ?? 2);
    return list.slice().sort((a, b) => rank(a) - rank(b) || String(a.summary && a.summary.name).localeCompare(String(b.summary && b.summary.name)));
  }

  function teamCounts() {
    if (!followed || followed.length < 2) return '';
    const c = { rød: 0, gul: 0, grønn: 0 };
    followed.forEach((f) => { const t = f.summary && !f.summary.empty && f.summary.traffic; if (t in c) c[t]++; });
    return `<div class="chips" style="margin-bottom:10px">
      <span class="badge rød">${c.rød} rød</span><span class="badge gul">${c.gul} gul</span><span class="badge grønn">${c.grønn} grønn</span></div>`;
  }

  function summarySheetHtml(s) {
    return `
      <div class="row"><span class="badge ${esc(s.traffic)}">${esc(TRAFFIC_TEXT[s.traffic])}</span><span class="muted small">Sist innsjekk ${esc(s.lastCheckin || 'aldri')}</span></div>
      <div class="grid2" style="margin-top:14px">
        <div class="stat"><div class="l">Beredskap</div><div class="v">${s.readiness == null ? '–' : s.readiness + '/100'}</div></div>
        <div class="stat"><div class="l">Belastningsforhold</div><div class="v">${fmt(s.acwr, 2)}</div><div class="l">${esc(s.zone)}</div></div>
        <div class="stat"><div class="l">Siste 7 dager</div><div class="v">${fmt(s.weekLoad, 0)}</div></div>
        <div class="stat"><div class="l">Aktive skader</div><div class="v">${s.activeInjuries.length}</div></div>
      </div>
      ${s.vitals && Health.hasVitals(s.vitals) ? `<h2>Siste innsjekk${s.vitals.fromHealth ? ' · fra helseappen' : ''}</h2>${healthStatsHtml(s.vitals)}` : ''}
      <h2>Råd</h2>
      <ul class="tips">${s.recs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
      ${s.activeInjuries.length ? `<h2>Skader</h2><div class="list">${s.activeInjuries.map((i) => `<div class="item"><div class="t">${esc(i.area)}</div><div class="s">${esc(i.status)} · ${esc(i.severity)}/10</div></div>`).join('')}</div>` : ''}
      <h2>Siste økter</h2>
      ${s.recentSessions.length ? `<div class="list">${s.recentSessions.map((x) => `<div class="item"><div><div class="t">${esc(SESSION_TYPES[x.type] || x.type)}</div><div class="s">${esc(x.date)} · ${esc(x.minutes)} min · RPE ${esc(x.rpe)}</div></div></div>`).join('')}</div>` : '<p class="muted">Ingen økter registrert.</p>'}`;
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

  function viewInnsjekk() {
    if (!wiz) {
      const done = state.checkins.find((c) => c.date === today());
      if (done && !wiz) {
        return `<div class="screen-head"><h1>Innsjekk</h1></div>
          ${healthCard()}
          <section class="card"><h3>Gjort i dag</h3>
            <p class="muted">Beredskap ${PC.computeState(state, today()).readiness?.score ?? '–'}/100. Du kan oppdatere svarene dine.</p>
            <button class="btn" data-action="wiz-start">Oppdater innsjekk</button></section>`;
      }
      return `<div class="screen-head"><h1>Innsjekk</h1></div>
        ${healthCard()}
        <section class="card"><h3>Hvordan har du det i dag?</h3>
          <p class="muted">Tar under ett minutt. Svar på ett spørsmål om gangen.${Health.hasVitals(Health.today()) ? ` Søvn, HRV og hvilepuls fylles ut fra ${esc(Health.name())}.` : ''}</p>
          <button class="btn block" data-action="wiz-start">Start innsjekk</button></section>`;
    }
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
        <div class="field"><span>HRV (ms, valgfritt)</span><input type="number" inputmode="decimal" id="wiz-hrv" value="${esc(wiz.draft.hrv ?? '')}"></div>
        <div class="field"><span>Hvilepuls (valgfritt)</span><input type="number" inputmode="numeric" id="wiz-rhr" value="${esc(wiz.draft.restingHr ?? '')}"></div>
        </div>
        <div class="field"><span>Kroppsvekt i kg (valgfritt)</span><input type="number" inputmode="decimal" step="0.1" id="wiz-weight" value="${esc(wiz.draft.bodyMassKg ?? '')}"></div>
        <div class="field"><span>Notat til trener</span><textarea id="wiz-note">${esc(wiz.draft.note || '')}</textarea></div>
        <button class="btn block" data-action="wiz-save">Lagre innsjekk</button>`;
    }
    return `<div class="screen-head"><button class="back" data-action="wiz-cancel">Avbryt</button><span class="muted small">${wiz.step + 1} / ${steps.length}</span></div>
      <div class="steps"><i style="width:${pct}%"></i></div>
      <div class="question">${esc(step.q)}</div>
      ${step.area ? `<p class="muted">${esc(step.area)}</p>` : ''}
      ${body}
      ${wiz.step > 0 ? `<button class="back" style="margin-top:14px" data-wiz-back>‹ Tilbake</button>` : ''}`;
  }

  function workoutsCard() {
    const list = Health.pending().slice(0, 5);
    if (!list.length) return '';
    const when = (d) => (d === today() ? 'i dag' : d === PC.addDays(today(), -1) ? 'i går' : new Date(d + 'T12:00:00').toLocaleDateString('no-NO', { weekday: 'long' }));
    return `<h2 style="margin-top:4px">Fra ${esc(Health.name())}</h2>
      <div class="list" style="margin-bottom:18px">${list.map((w) => `<div class="item">
        <div style="flex:1;min-width:0"><div class="t">${esc(w.label)}</div>
          <div class="s">${esc(when(w.date))} · ${esc(w.minutes)} min${w.km ? ' · ' + fmt(w.km) + ' km' : ''}${w.source ? ' · ' + esc(w.source) : ''}</div></div>
        <button class="btn small ghost" data-action="health-skip" data-id="${esc(w.healthId)}">Skjul</button>
        <button class="btn small" data-action="health-use" data-id="${esc(w.healthId)}">Legg til</button></div>`).join('')}</div>`;
  }

  function viewOkter() {
    const s = sportOf();
    if (!sessDraft) sessDraft = { type: 'styrke', minutes: 60, rpe: 5, sprints: 0, rounds: 0, note: '' };
    const load = Math.round(sessDraft.rpe * sessDraft.minutes);
    const fromHealth = sessDraft.healthId ? `<p class="hk-note">${HEART}${esc(sessDraft.label || 'Økt')} fra ${esc(Health.name())}. Velg hvor hard den føltes.</p>` : '';
    return `<div class="screen-head"><h1>Logg økt</h1></div>
      ${sessDraft.healthId ? '' : workoutsCard()}
      ${fromHealth}
      <form data-form="session" novalidate>
        <h2 style="margin-top:4px">Type</h2>
        <div class="chips">${Object.entries(SESSION_TYPES).map(([k, v]) => `<button type="button" class="chip" data-pick="type" data-value="${k}" aria-pressed="${sessDraft.type === k}">${esc(v)}</button>`).join('')}</div>
        <h2>Varighet</h2>
        <div class="stepper"><button type="button" data-step="minutes" data-d="-5" aria-label="Kortere">−</button>
          <output>${sessDraft.minutes} min</output><button type="button" data-step="minutes" data-d="5" aria-label="Lengre">+</button></div>
        <h2>Hvor hardt føltes det? <span class="load-pre" id="rpe-txt">${sessDraft.rpe} · ${RPE_TEXT[sessDraft.rpe]}</span></h2>
        <input type="range" min="0" max="10" step="1" value="${sessDraft.rpe}" data-live="rpe" aria-label="RPE 0 til 10">
        <p class="muted small">Belastning: <span class="load-pre" id="load-prev">${load}</span> (RPE × minutter)</p>
        ${s.combat
          ? `<h2>Runder</h2><div class="stepper"><button type="button" data-step="rounds" data-d="-1" aria-label="Færre">−</button><output>${sessDraft.rounds}</output><button type="button" data-step="rounds" data-d="1" aria-label="Flere">+</button></div>`
          : `<h2>Sprinter</h2><div class="stepper"><button type="button" data-step="sprints" data-d="-1" aria-label="Færre">−</button><output>${sessDraft.sprints}</output><button type="button" data-step="sprints" data-d="1" aria-label="Flere">+</button></div>`}
        <div class="field"><span>Dato</span><input type="date" name="date" value="${esc(sessDraft.date || today())}"></div>
        <div class="field"><span>Notat</span><textarea name="note" placeholder="Hvordan gikk det?">${esc(sessDraft.note)}</textarea></div>
        <button class="btn block" type="submit">Lagre økt</button>
      </form>`;
  }

  function viewProgresjon() {
    const s = sportOf();
    const tests = s.tests.filter((t) => PC.TESTS[t]);
    if (!progTest || !tests.includes(progTest)) progTest = tests[0];
    const series = PC.testSeries(state.tests, progTest);
    const last = series[series.length - 1];
    const d = PC.testDelta(series, PC.TESTS[progTest].higher);
    const deltaTxt = d
      ? `${d.delta > 0 ? '+' : ''}${fmt(d.delta, 2)} ${PC.TESTS[progTest].unit} siden forrige · ${d.better === null ? 'uendret' : d.better ? 'bedre' : 'dårligere'}`
      : 'Trenger to målinger for å se endring';
    return `<div class="screen-head"><h1>Progresjon</h1>
        <button class="btn small" data-open-sheet="test">+ Ny måling</button></div>
      <div class="chips" style="margin-bottom:14px">${tests.map((t) => `<button class="chip" data-pick="test" data-value="${t}" aria-pressed="${t === progTest}">${esc(PC.TESTS[t].label)}</button>`).join('')}</div>
      <section class="card">
        <div class="row"><h3>${esc(PC.TESTS[progTest].label)}</h3></div>
        <div class="big" style="font-size:40px;font-weight:800;margin:6px 0">${last ? fmt(last.value, 2) : '–'} <span class="muted" style="font-size:16px">${esc(PC.TESTS[progTest].unit)}</span></div>
        <p class="muted small">${esc(deltaTxt)}</p>
        <div style="margin-top:10px">${chart(series.map((x) => ({ date: x.date, y: x.value })), PC.TESTS[progTest].unit)}</div>
      </section>
      <h2>Målinger</h2>
      ${series.length ? `<div class="list">${sortDesc(series, 'date').slice(0, 8).map((x) => `<div class="item">
          <div><div class="t">${fmt(x.value, 2)} ${esc(PC.TESTS[progTest].unit)}</div><div class="s">${esc(x.date)}${x.note ? ' · ' + esc(x.note) : ''}</div></div>
          <button class="btn small danger" data-action="del" data-coll="tests" data-id="${esc(x.id)}">Slett</button></div>`).join('')}</div>`
        : '<div class="empty">Ingen målinger for denne testen ennå.</div>'}
      <p class="muted small" style="margin-top:14px">Test i samme forhold hver gang: samme underlag, oppvarming og tidspunkt på dagen.</p>`;
  }

  function viewMer() {
    if (sub) return SUB[sub] ? SUB[sub]() : viewMerList();
    return viewMerList();
  }

  function viewMerList() {
    const pending = links && !isFollower() ? links.asAthlete.filter((l) => l.status === 'pending').length : 0;
    const row = (s, label, extra) => `<button class="setting" data-sub="${s}"><span>${esc(label)}</span><span>${extra || '›'}</span></button>`;
    return `<div class="screen-head"><h1>Mer</h1></div>
      <section class="card" style="padding:6px 16px">
        <div class="setting" style="cursor:default"><span>${esc(me ? me.name : 'Lokal modus')}</span><span>${me ? esc(ROLE_TEXT[me.role] || 'Utøver') + (me.pro ? ' · Pro' : '') : 'Ikke innlogget'}</span></div>
        ${isCoach() ? row('pro', 'Coach Pro', me.pro ? '<span class="pill">Aktiv</span>' : `<span class="pill warn">Oppgrader</span>`) : ''}
        ${row('folgere', 'Følgere og tilgang', pending ? `<span class="pill warn">${pending} venter</span>` : '›')}
        ${isFollower() ? '' : row('mal', 'Mål og skader')}
        ${isFollower() ? '' : row('uke', 'Ukeoppfølging')}
        ${Health.supported() ? row('helse', Health.name(), Health.enabled() ? '<span class="pill">På</span>' : '›') : ''}
        ${isFollower() ? '' : row('vekt', 'Vekt og vektkutt')}
        ${isFollower() ? '' : row('plan', 'Profil og plan')}
        ${row('data', 'Konto og data', me && me.mustChangePassword ? '<span class="pill warn">Bytt passord</span>' : '›')}
        ${me && me.admin ? row('admin', 'Admin: brukere og passord') : ''}
        ${row('om', 'Om modellen og kilder')}
        <a class="setting" href="personvern.html" target="_blank" rel="noopener"><span>Personvern og vilkår</span><span>›</span></a>
      </section>`;
  }

  function subHead(title) {
    return `<div class="screen-head"><button class="back" data-sub="">‹ Mer</button></div><h1 style="margin:0 0 14px">${esc(title)}</h1>`;
  }

  const SUB = {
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
          <div class="item"><div><div class="t">Pulsvariasjon (HRV)</div><div class="s">Snitt for natten. Fall under din normal trekker beredskapen.</div></div></div>
          <div class="item"><div><div class="t">Hvilepuls</div><div class="s">5 slag eller mer over din normal trekker beredskapen.</div></div></div>
          <div class="item"><div><div class="t">Vekt</div><div class="s">Siste veiing, til vektoppfølging</div></div></div>
          <div class="item"><div><div class="t">Treningsøkter</div><div class="s">Type, varighet og distanse. Du velger selv hvor hard økten var.</div></div></div>
        </div>
        <p class="muted small" style="margin-top:12px">Appen skriver ingenting til ${n}. Tallene du lagrer i innsjekken synkes til kontoen din og vises i sammendraget for dem du har godkjent som følgere. De brukes aldri til reklame.</p>
        ${Health.ios() ? `<section class="card" style="margin-top:14px"><h3>Apple Watch</h3>
          <p class="small">Bruk klokken når du sover og trener. Den lagrer søvn, HRV, hvilepuls og økter i Apple Helse, og appen henter dem derfra. Du trenger ingen egen app på klokken.</p></section>` : ''}
        ${on ? `<p class="muted small">${Health.ios()
          ? 'Endre eller fjern tilgang: Innstillinger → Helse → Datatilgang og enheter → Performance Coach.'
          : 'Endre eller fjern tilgang i Health Connect.'}</p>
          ${Health.ios() ? '' : '<button class="btn block ghost" data-action="health-settings">Åpne Health Connect</button>'}
          <button class="btn block ghost" style="margin-top:10px;color:var(--red)" data-action="health-disconnect">Slutt å hente data</button>` : ''}`;
    },
    mal() {
      const goals = state.goals.map((g) => `<div class="item">
          <label class="row" style="justify-content:flex-start;gap:10px;cursor:pointer"><input type="checkbox" data-action="goal" data-id="${esc(g.id)}" ${g.done ? 'checked' : ''} style="width:20px;height:20px"><span class="t ${g.done ? 'muted' : ''}" style="${g.done ? 'text-decoration:line-through' : ''}">${esc(g.text)}</span></label>
          <span class="pill">${esc(g.kind)}</span></div>`).join('');
      const inj = state.injuries.map((i) => `<div class="item"><div style="flex:1"><div class="t">${esc(i.area)}</div>
          <select data-change="injstatus" data-id="${esc(i.id)}" style="margin-top:6px;padding:8px;font-size:14px">${optionHtml({ aktiv: 'Aktiv', 'under behandling': 'Under behandling', gjenopptatt: 'Gjenopptatt' }, i.status)}</select></div>
          <button class="btn small danger" data-action="del" data-coll="injuries" data-id="${esc(i.id)}">Slett</button></div>`).join('');
      return `${subHead('Mål og skader')}
        <h2>Mål</h2>
        <div class="list">${goals || '<div class="empty">Ingen mål ennå.</div>'}</div>
        <button class="btn block ghost" style="margin-top:10px" data-open-sheet="goal">+ Nytt mål</button>
        <h2>Skader og ømhet</h2>
        <div class="list">${inj || '<div class="empty">Ingen registrerte skader.</div>'}</div>
        <button class="btn block ghost" style="margin-top:10px" data-open-sheet="injury">+ Registrer skade eller ømhet</button>
        <p class="muted small" style="margin-top:14px">Ikke medisinsk diagnose. Henvis til lege eller fysioterapeut ved vedvarende smerte.</p>`;
    },
    vekt() {
      const S = PC.computeState(state, today());
      const w = S.weight;
      const status = w
        ? `<p>Nå ${fmt(w.nowKg)} kg · mål ${fmt(w.targetKg)} kg · skal ned ${fmt(w.toLoseKg)} kg</p>
           <p>${w.daysLeft != null ? w.daysLeft + ' dager til veiing' : 'Ingen veiedato'}${w.perDayPct != null && w.daysLeft > 0 ? ` · krever ${fmt(w.perDayPct, 2)} % per dag` : ''}</p>
           <p>Risiko: <span class="pill ${w.risk === 'ok' ? 'ok' : w.risk === 'lav' ? '' : 'warn'}">${esc(w.risk)}</span></p>`
        : '<p class="muted">Legg inn måltall og veiedato for å få status.</p>';
      return `${subHead('Vekt og vektkutt')}
        <section class="card">${status}</section>
        <form class="card" data-form="weight" novalidate>
          <div class="field"><span>Måltall (kg)</span><input type="number" inputmode="decimal" step="0.1" name="targetWeightKg" value="${esc(state.athlete.targetWeightKg ?? '')}"></div>
          <div class="field"><span>Veiedato</span><input type="date" name="weighInDate" value="${esc(state.athlete.weighInDate || '')}"></div>
          <button class="btn block" type="submit">Lagre</button>
        </form>
        <p class="muted small">Veiledende terskler: over 0,5 % per dag eller 3 % totalt gir middels risiko, over 1 % per dag eller 5 % totalt gir høy risiko. Diskuter kutt med lege eller ernæringsfysiolog.</p>`;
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
      const RATINGS = [['progresjon', 'Progresjon mot mål'], ['soevn', 'Søvn og restitusjon'], ['helse', 'Helse og skader'], ['motivasjon', 'Motivasjon']];
      const hist = sortDesc(state.reviews, 'weekStart').slice(0, 6);
      return `${subHead('Ukeoppfølging')}
        <section class="card"><div class="grid2">
          <div><div class="l muted small">Økter</div><div class="v" style="font-size:24px;font-weight:750">${ws.length}</div></div>
          <div><div class="l muted small">Belastning</div><div class="v" style="font-size:24px;font-weight:750">${fmt(load, 0)}</div></div>
          <div><div class="l muted small">Innsjekker</div><div class="v" style="font-size:24px;font-weight:750">${wc.length}/7</div></div>
        </div></section>
        <form class="card" data-form="review" novalidate>
          <h3>Vurdering, uke fra ${esc(weekStart)}</h3>
          ${RATINGS.map(([k, l]) => `<div class="field"><span>${esc(l)} (1–10)</span><input type="number" min="1" max="10" name="r_${k}" value="${esc(ratings[k] ?? '')}"></div>`).join('')}
          <div class="field"><span>Høydepunkter</span><textarea name="highlights">${esc(existing.highlights || '')}</textarea></div>
          <div class="field"><span>Utfordringer</span><textarea name="problems">${esc(existing.problems || '')}</textarea></div>
          <div class="field"><span>Fokus neste uke</span><textarea name="nextFocus">${esc(existing.nextFocus || '')}</textarea></div>
          <div class="field"><span>Tilbakemelding fra trener</span><textarea name="coachNote">${esc(existing.coachNote || '')}</textarea></div>
          <input type="hidden" name="weekStart" value="${esc(weekStart)}">
          <button class="btn block" type="submit">Lagre ukeoppfølging</button>
        </form>
        <h2>Tidligere uker</h2>
        ${hist.length ? hist.map((r) => `<details class="card" style="padding:12px 14px"><summary style="font-weight:700">Uke fra ${esc(r.weekStart)}</summary>
          <p class="small" style="margin-top:8px"><b>Fokus:</b> ${esc(r.nextFocus || '–')}</p>
          <p class="small"><b>Høydepunkter:</b> ${esc(r.highlights || '–')}</p>
          <p class="small"><b>Utfordringer:</b> ${esc(r.problems || '–')}</p>
          <p class="small"><b>Trener:</b> ${esc(r.coachNote || '–')}</p>
          <button class="btn small danger" data-action="del" data-coll="reviews" data-id="${esc(r.id)}">Slett uke</button></details>`).join('') : '<p class="muted">Ingen tidligere uker.</p>'}`;
    },
    folgere() {
      const pendingCount = links ? links.asAthlete.filter((l) => l.status === 'pending').length : 0;
      if (isFollower()) {
        const mine = links ? links.asFollower : [];
        return `${subHead('Følgere og tilgang')}
          <section class="card">
            <h3>Følg en utøver</h3>
            <p class="muted small">Skriv inn koden du har fått. Utøveren må godkjenne forespørselen før du ser noe.
              ${me.limit != null ? `Du kan følge ${me.limit} ${me.limit === 1 ? 'utøver' : 'utøvere'}${isCoach() ? ' gratis' : ''}.` : 'Coach Pro: ingen grense.'}</p>
            <form data-form="accept-code" novalidate class="field" style="margin-top:10px">
              <input type="text" name="code" autocapitalize="characters" placeholder="F.eks. 1A2B3C4D" maxlength="8" required>
              <button class="btn block" type="submit" style="margin-top:10px">Send forespørsel</button>
            </form>
          </section>
          <h2>Utøvere du følger</h2>
          <div class="list">${mine.length ? mine.map((l) => `<div class="item"><div><div class="t">${esc(l.person)}</div><div class="s">${l.locked ? 'Låst – krever Coach Pro' : l.status === 'approved' ? 'Godkjent' : 'Venter på godkjenning'}</div></div>
              <button class="btn small danger" data-action="unlink" data-id="${esc(l.id)}">${l.status === 'approved' ? 'Slutt å følge' : 'Trekk tilbake'}</button></div>`).join('') : '<div class="empty">Ingen ennå.</div>'}</div>`;
      }
      const asA = links ? links.asAthlete : [];
      return `${subHead('Følgere og tilgang')}
        <section class="card">
          <h3>Del tilgang</h3>
          <p class="muted small">Lag en engangskode til den som skal følge deg, f.eks. søsken eller forelder. Koden gjelder i 7 dager. Du godkjenner før noen ser data.</p>
          ${invite ? `<div class="code">${esc(invite.code)}</div><p class="muted small" style="text-align:center">Utløper ${new Date(invite.expires).toLocaleDateString('no-NO')}</p>` : ''}
          <button class="btn block" style="margin-top:8px" data-action="invite">${invite ? 'Lag ny kode' : 'Lag kode'}</button>
          <p class="muted small" style="margin-top:12px">Er du under 18 år, bør foresatt være enig før dere deler koden. Du kan fjerne tilgang når som helst.</p>
        </section>
        <h2>Forespørsler og følgere${pendingCount ? ` (${pendingCount} venter)` : ''}</h2>
        <div class="list">${asA.length ? asA.map((l) => `<div class="item"><div><div class="t">${esc(l.person)}</div><div class="s">${l.status === 'approved' ? 'Ser sammendrag' : 'Venter på din godkjenning'}</div></div>
            <div class="row-actions" style="display:flex;gap:6px">
              ${l.status === 'pending' ? `<button class="btn small" data-action="approve" data-id="${esc(l.id)}" data-name="${esc(l.person)}">Godkjenn</button>` : ''}
              <button class="btn small danger" data-action="unlink" data-id="${esc(l.id)}">Fjern</button></div></div>`).join('') : '<div class="empty">Ingen forespørsler ennå.</div>'}</div>`;
    },
    plan() {
      const a = state.athlete;
      const rows = PC.PHASES.map((p) => `<div class="item" style="${p.id === a.phase ? 'outline:2px solid var(--accent)' : ''}">
          <div><div class="t">${esc(p.label)}</div><div class="s">${esc(p.focus)}</div></div><span class="pill">${fmt(p.acwr[0])}–${fmt(p.acwr[1])}</span></div>`).join('');
      return `${subHead('Profil og plan')}
        <form class="card" data-form="athlete" novalidate>
          <div class="field"><span>Navn</span><input type="text" name="name" value="${esc(a.name)}" maxlength="40"></div>
          <div class="field"><span>Idrett</span><select name="sport">${optionHtml(Object.fromEntries(Object.entries(PC.SPORTS).map(([k, v]) => [k, v.label])), a.sport)}</select></div>
          <div class="field"><span>Aktiv fase</span><select name="phase">${optionHtml(Object.fromEntries(PC.PHASES.map((p) => [p.id, p.label])), a.phase)}</select></div>
          <button class="btn block" type="submit">Lagre profil</button>
        </form>
        <h2>Periodisering</h2>
        <div class="list">${rows}</div>
        <p class="muted small" style="margin-top:10px">Tallene er veiledende ACWR-områder for hver fase.</p>`;
    },
    data() {
      const acct = me
        ? `<section class="card"><h3>Konto</h3><p>${esc(me.name)} · @${esc(me.username)} · ${esc((ROLE_TEXT[me.role] || 'Utøver').toLowerCase())}</p>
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
      if (!isCoach()) return viewMerList();
      const until = me.proUntil ? new Date(me.proUntil).toLocaleDateString('no-NO') : null;
      const status = me.pro
        ? `<section class="card" style="border-color:var(--green)"><h3>Coach Pro er aktiv</h3><p class="muted small">Gjelder til ${esc(until)}. Fornyes automatisk til du avslutter i ${isNative() ? 'butikken' : 'App Store eller Google Play'}.</p></section>`
        : `<section class="card" style="border-color:var(--accent)"><h3>Coach Pro</h3><div style="font-size:30px;font-weight:800;margin:4px 0">${esc(CFG.price)}</div><p class="muted small">Avslutt når som helst. Betales gjennom App Store eller Google Play.</p></section>`;
      const buy = me.pro ? '' : isNative()
        ? `<button class="btn block" data-action="pro-buy">Start Coach Pro</button>`
        : `<section class="card"><p class="small">Coach Pro kjøpes i mobilappen fra App Store eller Google Play. Logg inn med samme konto der, så gjelder abonnementet her også.</p></section>`;
      return `${subHead('Coach Pro')}
        ${status}
        <section class="card"><h3>Dette får du</h3>
          <ul class="tips">
            <li>Følg så mange utøvere du vil (gratis: 1).</li>
            <li>Teamoversikt sortert etter hvem som trenger oppfølging først.</li>
            <li>Beredskap, belastning, skader og siste økter for hver utøver.</li>
          </ul></section>
        ${buy}
        ${isNative() ? `<button class="btn block ghost" style="margin-top:10px" data-action="pro-restore">Gjenopprett kjøp</button>
          <button class="btn block ghost" style="margin-top:10px" data-action="pro-manage">Administrer abonnement</button>` : ''}
        <p class="muted small" style="margin-top:14px">Abonnementet fornyes hver måned til det avsluttes, senest 24 timer før ny periode. Se <a href="personvern.html" target="_blank" rel="noopener" style="color:var(--accent)">vilkår</a>.</p>`;
    },
    admin() {
      if (!me || !me.admin) return viewMerList();
      const shown = adminReset
        ? `<section class="card" style="border-color:var(--accent)"><h3>Nytt midlertidig passord</h3>
            <p>Brukernavn: <b>${esc(adminReset.username)}</b><br>Passord: <b style="font-size:20px;letter-spacing:1px;user-select:all">${esc(adminReset.password)}</b></p>
            <p class="muted small">Gi dette til personen. Det vises bare nå. De blir bedt om å bytte det etter innlogging.</p>
            <button class="btn block ghost" data-action="admin-hide">Ferdig</button></section>`
        : '';
      const rows = adminUsers == null ? '<p class="muted">Laster…</p>'
        : adminUsers.map((u) => `<div class="item"><div style="flex:1"><div class="t">${esc(u.name)}</div>
            <div class="muted small">@${esc(u.username)} · ${esc((ROLE_TEXT[u.role] || 'Utøver').toLowerCase())}${u.pro ? ' · Pro' : ''}</div></div>
            <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end">
            ${u.id === me.id ? '<span class="pill">Deg</span>' : `<button class="btn small ghost" data-action="admin-reset" data-id="${esc(u.id)}" data-name="${esc(u.name)}">Nullstill passord</button>`}
            ${u.role === 'coach' ? `<button class="btn small ghost" data-action="admin-pro" data-id="${esc(u.id)}" data-days="${u.pro ? 0 : 365}">${u.pro ? 'Fjern Pro' : 'Gi Pro 1 år'}</button>` : ''}
            </div></div>`).join('');
      return `${subHead('Brukere og passord')}
        ${shown}
        <p class="muted small">Har noen glemt passordet, trykk Nullstill. Da får du et midlertidig passord som du gir videre. Alle innlogginger for den brukeren avsluttes.</p>
        <div class="list" style="margin-top:10px">${rows}</div>`;
    },
    om() {
      return `${subHead('Om modellen og kilder')}
        <section class="card">
          <h3>Slik regnes det</h3>
          <ul class="tips">
            <li><b>Belastning</b> = session-RPE × minutter (Foster et al., 2001).</li>
            <li><b>Belastningsforhold</b> = akutt (7 dager) / kronisk (28 dager). Brukes som ett signal blant flere (Gabbett, 2016; Impellizzeri et al., 2020).</li>
            <li><b>Beredskap</b> = søvn, energi, ømhet, humør og stress, med trekk for HRV-fall under baseline og forhøyet hvilepuls.</li>
            <li><b>Trafikklys</b>: rød ved smerte 7+ eller beredskap under 40. Gul ved smerte 4–6, beredskap under 60 eller belastningsforhold over 1,5.</li>
          </ul>
        </section>
        <section class="card">
          <h3>Kilder</h3>
          <p class="small">Issurin (2010) · Bompa &amp; Haff (2009) · Haff &amp; Triplett (2016, NSCA) · Foster et al. (2001) · Gabbett (2016) · Impellizzeri et al. (2020) · Hooper &amp; Mackinnon (1995) · Kellmann et al. (2018) · Halson (2014) · Bosquet et al. (2007) · Bangsbo et al. (2006) · Reale et al. (2017).</p>
          <p class="muted small">Referansene er bakgrunn for modell og terskler, og bør verifiseres før formell bruk. Appen er ikke et medisinsk verktøy.</p>
        </section>`;
    },
  };

  function weekStartOf(key) {
    const d = new Date(key + 'T12:00:00');
    return PC.addDays(key, -((d.getDay() + 6) % 7));
  }

  function optionHtml(items, selected) {
    return Object.entries(items).map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(selected) ? ' selected' : ''}>${esc(l)}</option>`).join('');
  }

  const VIEWS = { hjem: viewHjem, innsjekk: viewInnsjekk, okter: viewOkter, progresjon: viewProgresjon, mer: viewMer };

  // ---------- Ark (bottom sheet) ----------

  function openSheet(kind, extra) {
    const root = $('#sheet-root');
    let title = '', body = '';
    if (kind === 'goal') {
      title = 'Nytt mål';
      body = `<form data-form="goal" novalidate>
        <div class="field"><span>Hva vil du oppnå?</span><input type="text" name="text" required maxlength="120"></div>
        <div class="field"><span>Type</span><select name="kind">${optionHtml({ prestasjon: 'Prestasjon', prosess: 'Prosess (det du gjør)', utvikling: 'Utvikling' }, 'prosess')}</select></div>
        <div class="field"><span>Frist (valgfritt)</span><input type="date" name="due"></div>
        <button class="btn block" type="submit">Legg til</button></form>`;
    } else if (kind === 'injury') {
      title = 'Ny skade eller ømhet';
      body = `<form data-form="injury" novalidate>
        <div class="field"><span>Område</span><input type="text" name="area" required maxlength="60" placeholder="f.eks. kne, skulder"></div>
        <div class="field"><span>Alvorlighet 0–10</span><input type="number" min="0" max="10" name="severity" value="3"></div>
        <div class="field"><span>Status</span><select name="status">${optionHtml({ aktiv: 'Aktiv', 'under behandling': 'Under behandling', gjenopptatt: 'Gjenopptatt' }, 'aktiv')}</select></div>
        <div class="field"><span>Notat</span><input type="text" name="note" maxlength="200"></div>
        <button class="btn block" type="submit">Registrer</button></form>`;
    } else if (kind === 'test') {
      const tests = sportOf().tests.filter((t) => PC.TESTS[t]);
      title = 'Ny testmåling';
      body = `<form data-form="test" novalidate>
        <div class="field"><span>Test</span><select name="test">${optionHtml(Object.fromEntries(tests.map((t) => [t, PC.TESTS[t].label])), progTest || tests[0])}</select></div>
        <div class="field"><span>Verdi</span><input type="number" inputmode="decimal" step="0.01" name="value" required></div>
        <div class="field"><span>Dato</span><input type="date" name="date" value="${today()}"></div>
        <div class="field"><span>Notat</span><input type="text" name="note" maxlength="120"></div>
        <button class="btn block" type="submit">Lagre måling</button></form>`;
    } else if (kind === 'summary') {
      const f = followed && followed.find((x) => x.athleteId === extra);
      title = f && f.summary ? f.summary.name : 'Utøver';
      body = f && f.summary && !f.summary.empty ? summarySheetHtml(f.summary) : '<p class="muted">Ingen data å vise ennå.</p>';
    }
    root.innerHTML = `<div class="sheet-backdrop" data-close-backdrop>
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="grab"></div>
        <div class="sheet-head"><h3>${esc(title)}</h3><button class="iconbtn" data-close aria-label="Lukk">✕</button></div>
        ${body}
      </div></div>`;
  }

  function closeSheet() {
    $('#sheet-root').innerHTML = '';
  }

  // ---------- Skjemahandlere ----------

  const FORMS = {
    session(fd) {
      const minutes = sessDraft.minutes;
      const s = { id: uid(), date: String(fd.get('date') || today()), type: sessDraft.type, minutes, rpe: sessDraft.rpe, note: String(fd.get('note') || '') };
      if (sessDraft.healthId) s.healthId = sessDraft.healthId;
      if (sportOf().combat) { if (sessDraft.rounds) s.rounds = sessDraft.rounds; }
      else if (sessDraft.sprints) s.sprints = sessDraft.sprints;
      state.sessions.push(s);
      touch();
      sessDraft = null;
      return ['Økt lagret · belastning ' + Math.round(PC.sessionLoad(s))];
    },
    test(fd) {
      const value = numOrNull(fd.get('value'));
      if (value == null) return ['Skriv inn en verdi', true];
      progTest = String(fd.get('test'));
      state.tests.push({ id: uid(), date: String(fd.get('date') || today()), test: progTest, value, note: String(fd.get('note') || '') });
      touch();
      return ['Måling lagret'];
    },
    goal(fd) {
      const text = String(fd.get('text') || '').trim();
      if (!text) return ['Skriv hva målet er', true];
      state.goals.push({ id: uid(), text, kind: String(fd.get('kind')), due: fd.get('due') || null, done: false });
      touch();
      return ['Mål lagt til'];
    },
    injury(fd) {
      const area = String(fd.get('area') || '').trim();
      if (!area) return ['Skriv hvilket område', true];
      state.injuries.push({ id: uid(), area, severity: numOrNull(fd.get('severity')) ?? 0, startDate: today(), status: String(fd.get('status')), note: String(fd.get('note') || '') });
      touch();
      return ['Registrert'];
    },
    weight(fd) {
      state.athlete.targetWeightKg = numOrNull(fd.get('targetWeightKg'));
      state.athlete.weighInDate = fd.get('weighInDate') || null;
      touch();
      return ['Vektmål lagret'];
    },
    review(fd) {
      const weekStart = String(fd.get('weekStart'));
      const ratings = {};
      for (const k of ['progresjon', 'soevn', 'helse', 'motivasjon']) {
        const v = numOrNull(fd.get('r_' + k));
        if (v != null) ratings[k] = Math.min(10, Math.max(1, v));
      }
      const prev = state.reviews.find((r) => r.weekStart === weekStart);
      const rev = {
        id: prev ? prev.id : uid(), weekStart, ratings,
        highlights: String(fd.get('highlights') || ''), problems: String(fd.get('problems') || ''),
        nextFocus: String(fd.get('nextFocus') || ''), coachNote: String(fd.get('coachNote') || ''),
      };
      state.reviews = state.reviews.filter((r) => r.weekStart !== weekStart).concat(rev);
      touch();
      return ['Ukeoppfølging lagret'];
    },
    athlete(fd) {
      state.athlete.name = String(fd.get('name') || '').trim();
      state.athlete.sport = String(fd.get('sport') || 'fotball');
      state.athlete.phase = String(fd.get('phase') || 'akkumulering');
      touch();
      return ['Profil lagret'];
    },
    async 'accept-code'(fd) {
      const code = String(fd.get('code') || '').toUpperCase().replace(/\s/g, '');
      if (code.length < 6) return ['Skriv inn koden du har fått', true];
      try {
        await api('POST', '/api/links/accept', { code });
      } catch (err) {
        if (err.code === 'upgrade_required' && isCoach()) { sub = 'pro'; render(); }
        throw err;
      }
      return ['Forespørsel sendt. Utøveren må godkjenne.'];
    },
    async password(fd) {
      const oldPassword = String(fd.get('oldPassword') || '');
      const newPassword = String(fd.get('newPassword') || '');
      if (newPassword.length < 8) return ['Nytt passord må ha minst 8 tegn', true];
      const r = await api('POST', '/api/password', { oldPassword, newPassword });
      me = r.user;
      localStorage.setItem(ME_KEY, JSON.stringify(me));
      return ['Passordet er byttet'];
    },
    async 'delete-account'(fd) {
      const password = String(fd.get('password') || '');
      if (!password) return ['Skriv passordet ditt', true];
      if (!confirm('Slette kontoen og alle data for godt?')) return ['Ikke slettet', true];
      await api('DELETE', '/api/account', { password });
      clearSession();
      state = emptyState();
      localStorage.removeItem(LOCAL_KEY);
      localStorage.removeItem(OWNER_KEY);
      saveLocal();
      tab = 'hjem';
      sub = null;
      return ['Kontoen er slettet'];
    },
    async auth(fd) {
      const username = String(fd.get('username') || '').trim().toLowerCase();
      const password = String(fd.get('password') || '');
      if (authMode === 'register') {
        const name = String(fd.get('name') || '').trim();
        if (!name) return ['Skriv navnet ditt', true];
        const signupCode = String(fd.get('signupCode') || '').trim();
        if (signupRequired && !signupCode) return ['Skriv inn familiekoden', true];
        if (!fd.get('consent')) return ['Du må bekrefte alder og vilkår', true];
        const data = await api('POST', '/api/register', { username, password, name, role: authRole, signupCode, consent: true });
        await afterAuth(data);
      } else {
        const data = await api('POST', '/api/login', { username, password });
        await afterAuth(data);
      }
      return ['Velkommen'];
    },
  };

  // ---------- Handlinger ----------

  async function loadLinks() {
    if (!token) return;
    try {
      links = await api('GET', '/api/links');
    } catch (e) { links = links || { asAthlete: [], asFollower: [] }; }
  }

  async function loadFollowed() {
    if (!token || !isFollower()) { followed = followed || []; return; }
    await loadLinks();
    const approved = links.asFollower.filter((l) => l.status === 'approved');
    followed = [];
    for (const l of approved) {
      if (l.locked) { followed.push({ athleteId: l.athleteId, locked: true, summary: { name: l.person, empty: true } }); continue; }
      try {
        const r = await api('GET', `/api/athletes/${l.athleteId}/summary`);
        followed.push({ athleteId: l.athleteId, summary: r.summary });
      } catch (e) {
        followed.push({ athleteId: l.athleteId, summary: { name: l.person, empty: true } });
      }
    }
  }

  function exportJson() {
    const payload = Object.assign({}, state);
    delete payload._pending;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-coach-${today()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Eksport startet');
  }

  async function importFile(file) {
    try {
      const obj = JSON.parse(await file.text());
      if (!obj || obj.version !== 1 || !Array.isArray(obj.sessions) || !Array.isArray(obj.checkins)) throw new Error('format');
      if (!confirm('Erstatte dataene på denne enheten med filen?')) return;
      state = normalize(obj);
      touch();
      toast('Data importert');
    } catch (e) {
      toast('Kunne ikke importere: ugyldig fil', true);
    }
  }

  function startWizard() {
    wiz = { step: 0, draft: {} };
    const done = state.checkins.find((c) => c.date === today());
    if (done) wiz.draft = Object.assign({}, done);
    const h = Health.enabled() ? Health.today() : null;
    if (h) {
      wiz.fromHealth = [];
      const fill = (k, v) => { if (v != null && wiz.draft[k] == null) { wiz.draft[k] = v; wiz.fromHealth.push(k); } };
      fill('sleepHours', h.sleepHours);
      fill('hrv', h.hrv);
      fill('restingHr', h.restingHr);
      fill('bodyMassKg', h.weightKg);
    }
    wiz.draft.pain = wiz.draft.pain || [];
    for (const p of wiz.draft.pain) wiz.draft['pain__' + (state.injuries.find((i) => i.area === p.area) || {}).id] = p.score;
  }

  function saveWizard(extra) {
    const d = wiz.draft;
    const pain = [];
    for (const inj of state.injuries.filter((i) => i.status !== 'gjenopptatt')) {
      const v = d['pain__' + inj.id];
      if (v != null) pain.push({ area: inj.area, score: v });
    }
    const prev = state.checkins.find((c) => c.date === today());
    const c = {
      id: prev ? prev.id : uid(), date: today(),
      sleepHours: d.sleepHours ?? null,
      sleepQuality: d.sleepQuality ?? null, fatigue: d.fatigue ?? null, soreness: d.soreness ?? null,
      mood: d.mood ?? null, stress: d.stress ?? null,
      hrv: numOrNull(extra.hrv), restingHr: numOrNull(extra.restingHr), bodyMassKg: numOrNull(extra.weight),
      pain, note: String(extra.note || ''),
    };
    if ((wiz.fromHealth && wiz.fromHealth.length) || (prev && prev.fromHealth)) c.fromHealth = true;
    state.checkins = state.checkins.filter((x) => x.date !== c.date).concat(c);
    touch();
    wiz = null;
    tab = 'hjem';
    toast('Innsjekk lagret');
  }

  // ---------- Hendelser ----------

  document.addEventListener('click', (e) => {
    const t = e.target;
    const go = t.closest('[data-go]');
    if (go) {
      e.preventDefault();
      tab = go.dataset.go;
      sub = go.dataset.sub || null;
      if (tab === 'innsjekk') wiz = null;
      render();
      return;
    }
    const tabBtn = t.closest('[data-tab]');
    if (tabBtn) {
      e.preventDefault();
      if (tab === 'innsjekk' && tabBtn.dataset.tab !== 'innsjekk') wiz = null;
      if (tab === 'mer' && tabBtn.dataset.tab !== 'mer') sub = null;
      tab = tabBtn.dataset.tab;
      if (tab === 'mer') { sub = null; loadLinks().then(render); }
      if (tab === 'hjem' && isFollower()) { loadFollowed().then(render); }
      render();
      return;
    }
    const subBtn = t.closest('[data-sub]');
    if (subBtn && subBtn.closest('#app')) {
      e.preventDefault();
      sub = subBtn.dataset.sub || null;
      if (sub === 'folgere') loadLinks().then(render);
      if (sub === 'admin') { adminReset = null; loadAdminUsers().then(render); }
      if (sub === 'pro') refreshMe().then(render).catch(() => {});
      render();
      return;
    }
    const pick = t.closest('[data-pick]');
    if (pick) {
      const kind = pick.dataset.pick;
      if (kind === 'type' && sessDraft) sessDraft.type = pick.dataset.value;
      if (kind === 'test') progTest = pick.dataset.value;
      render();
      return;
    }
    const stepBtn = t.closest('[data-step]');
    if (stepBtn && sessDraft) {
      const k = stepBtn.dataset.step;
      const d = Number(stepBtn.dataset.d);
      const min = k === 'minutes' ? 5 : 0;
      const max = k === 'minutes' ? 300 : 50;
      sessDraft[k] = Math.max(min, Math.min(max, sessDraft[k] + d));
      render();
      return;
    }
    const openSum = t.closest('[data-open-summary]');
    if (openSum) { openSheet('summary', openSum.dataset.openSummary); return; }
    const openSh = t.closest('[data-open-sheet]');
    if (openSh) { openSheet(openSh.dataset.openSheet); return; }
    if (t.closest('[data-close]') || (t.matches('[data-close-backdrop]') && e.target === t)) { closeSheet(); return; }
    const authModeBtn = t.closest('[data-auth-mode]');
    if (authModeBtn) { authMode = authModeBtn.dataset.authMode; render(); return; }
    const roleBtn = t.closest('[data-auth-role]');
    if (roleBtn) { authRole = roleBtn.dataset.authRole; render(); return; }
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
    const act = t.closest('[data-action]');
    if (!act) return;
    handleAction(act, e);
  });

  function advanceWizard() {
    const steps = wizSteps();
    if (wiz.step >= steps.length - 1) { render(); return; }
    wiz.step++;
    render();
  }

  async function handleAction(btn, e) {
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if (action === 'wiz-start') { startWizard(); tab = 'innsjekk'; render(); return; }
    if (action === 'wiz-cancel') { wiz = null; render(); return; }
    if (action === 'wiz-save') {
      saveWizard({ hrv: $('#wiz-hrv').value, restingHr: $('#wiz-rhr').value, weight: $('#wiz-weight').value, note: $('#wiz-note').value });
      render();
      return;
    }
    if (action === 'export') { exportJson(); return; }
    if (action === 'health-connect' || action === 'health-refresh') {
      btn.disabled = true;
      try {
        if (action === 'health-connect') await Health.connect(); else await Health.refresh(true);
        const d = Health.today();
        toast(Health.hasVitals(d) || (d && d.workouts.length) ? `Hentet fra ${Health.name()}` : 'Tilkoblet. Ingen data funnet ennå.');
      } catch (err) { toast(err.message || 'Fikk ikke tilgang', true); }
      render();
      return;
    }
    if (action === 'health-disconnect') { Health.disconnect(); toast('Henter ikke lenger data'); render(); return; }
    if (action === 'health-settings') { Health.plugin().openHealthConnectSettings().catch(() => {}); return; }
    if (action === 'health-skip') { Health.skip(id); render(); return; }
    if (action === 'health-use') {
      const w = Health.pending().find((x) => x.healthId === id);
      if (w) sessDraft = { type: w.type, minutes: w.minutes, rpe: 5, sprints: 0, rounds: 0, note: '', date: w.date, healthId: w.healthId, label: w.label };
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
    } else if (action === 'goal') {
      const g = state.goals.find((x) => x.id === id);
      if (g) { g.done = btn.checked; touch(); }
      return;
    } else if (action === 'refresh-follow') {
      followed = null;
      render();
      await loadFollowed();
    } else if (action === 'invite') {
      try {
        const inv = await api('POST', '/api/invites');
        invite = inv;
        render();
        toast('Ny kode laget');
      } catch (err) { toast(err.message, true); }
      return;
    } else if (action === 'approve') {
      if (!confirm(`Godkjenne at ${btn.dataset.name} ser beredskap, belastning, skader og siste økter? Du kan fjerne tilgangen når som helst.`)) return;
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
      render();
      return;
    } else if (action === 'admin-pro') {
      try {
        await api('POST', `/api/admin/users/${id}/pro`, { days: Number(btn.dataset.days) });
        await loadAdminUsers();
        toast(Number(btn.dataset.days) ? 'Coach Pro gitt' : 'Coach Pro fjernet');
      } catch (err) { toast(err.message, true); }
      render();
      return;
    } else if (action === 'pro-buy' || action === 'pro-restore') {
      btn.disabled = true;
      try {
        const ok = action === 'pro-buy' ? await Billing.buy() : await Billing.restore();
        if (ok) { await refreshMe(); toast(me.pro ? 'Coach Pro er aktiv' : 'Kjøpet er registrert. Det kan ta litt tid før det vises.'); }
        else if (action === 'pro-restore') toast('Fant ingen aktive kjøp', true);
      } catch (err) { toast(err.message, true); }
      render();
      return;
    } else if (action === 'pro-manage') {
      Billing.manage();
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
    localStorage.setItem(ME_KEY, JSON.stringify(me));
  }

  // ---------- Apple Helse / Health Connect ----------
  // Leser søvn, HRV, hvilepuls, vekt og treningsøkter (også fra Apple Watch) når utøveren har gitt tilgang.
  // Bare lesing. Dataene brukes til å fylle ut innsjekken og foreslå økter; utøveren bekrefter alltid selv.
  const Health = {
    READ: ['sleep', 'heartRateVariability', 'restingHeartRate', 'weight', 'workouts'],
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
      this.loading = Promise.all([
        read('sleep', 2, 500),
        read('heartRateVariability', 2, 300),
        read('restingHeartRate', 3, 20),
        read('weight', 7, 20),
        P.queryWorkouts({ startDate: since(7), endDate: now.toISOString(), limit: 50 }).then((r) => (r && r.workouts) || []).catch(() => []),
      ]).then(([sleep, hrv, rhr, weight, workouts]) => {
        const w = PC.latestFrom(weight, key, 3);
        const r = PC.latestFrom(rhr, key, 1);
        this.data = {
          date: key,
          sleepHours: PC.sleepHoursFrom(sleep, key),
          hrv: PC.averageFrom(hrv, key, now),
          restingHr: r == null ? null : Math.round(r),
          weightKg: w == null ? null : Math.round(w * 10) / 10,
          workouts,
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
    const sleep = d.sleepHours == null ? '–' : `${Math.floor(d.sleepHours)} t ${Math.round((d.sleepHours % 1) * 60)} min`;
    return `<div class="grid3">
      <div class="stat"><div class="l">Søvn</div><div class="v">${sleep}</div></div>
      <div class="stat"><div class="l">HRV</div><div class="v">${d.hrv == null ? '–' : esc(d.hrv) + '<small> ms</small>'}</div></div>
      <div class="stat"><div class="l">Hvilepuls</div><div class="v">${d.restingHr == null ? '–' : esc(d.restingHr) + '<small> bpm</small>'}</div></div>
    </div>`;
  }

  // ---------- Betaling (Coach Pro) ----------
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
    active(info) {
      const ent = info && info.customerInfo ? info.customerInfo.entitlements : info && info.entitlements;
      return !!(ent && ent.active && ent.active[CFG.entitlement]);
    },
    async buy() {
      await this.init();
      const P = this.plugin();
      const offerings = await P.getOfferings();
      const pkg = offerings.current && offerings.current.availablePackages && offerings.current.availablePackages[0];
      if (!pkg) throw new Error('Fant ikke abonnementet i butikken. Prøv igjen senere.');
      try {
        const r = await P.purchasePackage({ aPackage: pkg });
        await this.waitForServer();
        return this.active(r);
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
    async waitForServer() {
      // Webhooken kommer vanligvis innen sekunder.
      for (let i = 0; i < 10; i++) {
        await refreshMe();
        if (me.pro) return;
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
    if (t.dataset.live === 'rpe' && sessDraft) {
      sessDraft.rpe = Number(t.value);
      const txt = $('#rpe-txt');
      if (txt) txt.textContent = `${sessDraft.rpe} · ${RPE_TEXT[sessDraft.rpe]}`;
      const lp = $('#load-prev');
      if (lp) lp.textContent = Math.round(sessDraft.rpe * sessDraft.minutes);
    } else if (t.dataset.wizRange && wiz) {
      wiz.draft[t.dataset.wizRange] = Number(t.value);
      const out = $('#pain-out');
      if (out) out.textContent = `${t.value} / 10`;
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.change === 'injstatus') {
      const inj = state.injuries.find((x) => x.id === t.dataset.id);
      if (inj) { inj.status = t.value; touch(); }
      render();
    } else if (t.dataset.change === 'import' && t.files && t.files[0]) {
      importFile(t.files[0]).then(render);
      t.value = '';
    }
  });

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
      if (e.target.reset) e.target.reset(); // ellers holder paint() på det som ble skrevet
      if (name === 'auth') { return; }
      if (name === 'accept-code') { await loadLinks(); toast(msg); render(); return; }
      if (name === 'password') { toast(msg); render(); return; }
      if (name === 'delete-account') { toast(msg); render(); return; }
      toast(msg);
      closeSheet();
      if (name === 'session') { tab = 'hjem'; }
      if (name === 'test' || name === 'goal' || name === 'injury') sub = name === 'test' ? null : 'mal';
      if (name === 'test') tab = 'progresjon';
      render();
    } catch (err) {
      if (name === 'auth') $('#auth-err').textContent = err.message;
      else toast(err.message, true);
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // ---------- Rendering ----------

  function renderTabbar() {
    const bar = $('#tabbar');
    const icon = (k, on) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k][on ? 1 : 0]}</svg>`;
    bar.hidden = false;
    bar.innerHTML = TABS.map((k) => {
      const on = tab === k;
      if (k === 'okter') {
        return `<button class="plus ${on ? 'on' : ''}" data-tab="okter" aria-label="Logg økt" aria-current="${on ? 'page' : 'false'}">${icon('okter', on)}<span>Logg</span></button>`;
      }
      return `<button data-tab="${k}" class="${on ? 'on' : ''}" aria-current="${on ? 'page' : 'false'}">${icon(k, on)}<span>${esc(TAB_LABEL[k])}</span></button>`;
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
    if (isFollower() && tab === 'innsjekk') tab = 'hjem';
    renderTabbar();
    const fn = VIEWS[tab] || viewHjem;
    const keep = document.activeElement && document.activeElement.id;
    const mustChange = me && me.mustChangePassword && !(tab === 'mer' && sub === 'data')
      ? `<button class="card tap" data-go="mer" data-sub="data" style="border-color:var(--yellow);width:100%;text-align:left"><b>Velg nytt passord</b><div class="muted small">Du logget inn med et midlertidig passord. Trykk her for å bytte det.</div></button>`
      : '';
    paint(app, mustChange + fn());
    Health.auto();
    if (tab === 'hjem' && isFollower() && followed == null) loadFollowed().then(render);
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
    render();
    api('GET', '/api/health').then((h) => {
      signupRequired = !!h.signupCodeRequired;
      if (!token) render();
    }).catch(() => {});
    if (token) {
      try {
        const r = await api('GET', '/api/me');
        me = r.user;
        localStorage.setItem(ME_KEY, JSON.stringify(me));
        await pullData();
        await loadLinks();
        if (isFollower()) await loadFollowed();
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
    if (document.visibilityState === 'visible') { Health.fetchedAt = 0; Health.auto(); }
  });

  boot();
})();
