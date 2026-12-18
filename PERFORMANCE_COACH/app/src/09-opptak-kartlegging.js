  // ---------- Opptak av økt med live puls (Bluetooth) ----------
  // Leser standard pulsmåling (Heart Rate Service 0x180D) fra pulsbelte eller klokke som sender puls.
  // I mobilappen via BluetoothLe-pluginen, i Chrome via Web Bluetooth. Ett punkt per sekund mens opptaket går.
  const HR_SVC = '0000180d-0000-1000-8000-00805f9b34fb';
  const HR_CHR = '00002a37-0000-1000-8000-00805f9b34fb';
  const REC_KEY = 'pc.rec';
  const fmtDur = (sec) => {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  };
  // Rundetimer som en bokseklokke: runder, rundelengde, pause, varsel før slutt og bjelle.
  const ROUNDS_KEY = 'pc.rounds';
  const Rounds = {
    cfg: (() => { try { return Object.assign({ on: false, sound: true, preset: 'boksing' }, PC.ROUND_PRESETS.boksing, JSON.parse(localStorage.getItem(ROUNDS_KEY) || '{}')); } catch (e) { return Object.assign({ on: false, sound: true, preset: 'boksing' }, PC.ROUND_PRESETS.boksing); } })(),
    last: null,
    save() { try { localStorage.setItem(ROUNDS_KEY, JSON.stringify(this.cfg)); } catch (e) { /* fullt */ } },
    phase(sec) { return this.cfg.on ? PC.roundPhase(this.cfg, sec) : null; },
  };
  // Lyd laget i nettleseren: en bjelle (flere toner som klinger ut) og et kort klikk som varsel.
  const Bell = {
    ctx: null,
    ac() { try { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) this.ctx = new A(); } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) { this.ctx = null; } return this.ctx; },
    ring(times) {
      const c = this.ac(); if (!c || !Rounds.cfg.sound) return;
      for (let i = 0; i < (times || 1); i++) {
        const t0 = c.currentTime + i * 0.45;
        for (const [f, g, d] of [[880, 0.32, 2.2], [1320, 0.14, 1.6], [2210, 0.08, 1.0], [3150, 0.04, 0.6]]) {
          const o = c.createOscillator(), v = c.createGain();
          o.type = 'sine'; o.frequency.value = f;
          v.gain.setValueAtTime(0.0001, t0); v.gain.exponentialRampToValueAtTime(g, t0 + 0.005); v.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
          o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + d + 0.05);
        }
      }
    },
    clack(times) {
      const c = this.ac(); if (!c || !Rounds.cfg.sound) return;
      for (let i = 0; i < (times || 2); i++) {
        const t0 = c.currentTime + i * 0.16;
        const o = c.createOscillator(), v = c.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(1800, t0); o.frequency.exponentialRampToValueAtTime(600, t0 + 0.05);
        v.gain.setValueAtTime(0.18, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
        o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + 0.08);
      }
    },
    beep() {
      const c = this.ac(); if (!c || !Rounds.cfg.sound) return;
      const t0 = c.currentTime, o = c.createOscillator(), v = c.createGain();
      o.type = 'sine'; o.frequency.value = 660; v.gain.setValueAtTime(0.2, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + 0.2);
    },
  };

  const Rec = {
    open: false, min: false, status: 'idle', // idle | running | paused | done
    startAt: 0, pausedMs: 0, pauseAt: 0, samples: [], bpm: null, bpmAt: 0, type: 'kondisjon',
    planId: null, label: '', ex: null, feel: null, rpe: null, // økt fra planen, og svarene når økta avsluttes
    dev: null, conn: 'none', // none | connecting | on | lost
    timer: null, wake: null, savedAt: 0, webDev: null, retries: 0,
    ble() { return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothLe) || null; },
    canBle() { return isNative() ? !!this.ble() : !!(navigator.bluetooth && navigator.bluetooth.requestDevice); },
    maxHr() { return PC.maxHrOf(state.athlete, Number(today().slice(0, 4))); },
    elapsed() {
      if (!this.startAt) return 0;
      const now = Date.now();
      return Math.max(0, (now - this.startAt - this.pausedMs - (this.status === 'paused' ? now - this.pauseAt : 0)) / 1000);
    },
    live() { return this.bpm && Date.now() - this.bpmAt < 5000 ? this.bpm : null; },
    onBpm(b) {
      if (b == null) return;
      this.bpm = b; this.bpmAt = Date.now(); this.retries = 0;
      if (this.conn !== 'on') { this.conn = 'on'; paintRec(); } else if (this.status !== 'running') paintRec(true);
    },
    show() {
      this.open = true; this.min = false; this.enter = true;
      if (this.status === 'idle' && !this.planId) this.type = (sessDraft && sessDraft.type) || 'kondisjon';
      paintRec();
    },
    // Start en økt med tidtaker, fra planen eller rett fra loggen. Puls er valgfritt.
    begin(x) {
      if (this.status === 'running' || this.status === 'paused') { this.show(); return; }
      this.reset();
      Object.assign(this, x ? { planId: x.id, label: x.title || '', ex: Array.isArray(x.exercises) && x.exercises.length ? x.exercises : null, type: x.sessionType || 'styrke' }
        : { planId: null, label: '', ex: null, type: (sessDraft && sessDraft.type) || 'styrke' });
      this.show(); this.start();
    },
    hide() { if (this.status === 'running' || this.status === 'paused') { this.min = true; } else { this.open = false; } paintRec(); },
    async connect() {
      if (!this.canBle()) { toast(isNative() ? 'Bluetooth er ikke med i denne versjonen av appen' : 'Nettleseren støtter ikke Bluetooth. Bruk mobilappen.', true); return; }
      this.conn = 'connecting'; paintRec();
      try {
        if (isNative()) {
          const P = this.ble();
          await P.initialize({ androidNeverForLocation: true });
          const d = await P.requestDevice({ services: [HR_SVC] });
          this.dev = { id: d.deviceId, name: d.name || tr('Pulsmåler') };
        } else {
          const d = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
          this.webDev = d;
          d.addEventListener('gattserverdisconnected', () => this.lost());
          this.dev = { id: d.id, name: d.name || tr('Pulsmåler') };
        }
        await this.attach();
        toast(tr('Koblet til') + ' ' + this.dev.name);
      } catch (e) {
        this.conn = this.dev ? 'lost' : 'none';
        const msg = String((e && (e.message || e.name)) || e);
        if (!/cancel|NotFound|avbrutt|chooser/i.test(msg)) toast(tr('Fikk ikke koblet til pulsmåleren') + (msg ? ': ' + msg : ''), true);
      }
      paintRec();
    },
    // Kobler til og starter pulsmeldinger for enheten vi har valgt (også ved ny tilkobling etter brudd).
    async attach() {
      if (isNative()) {
        const P = this.ble(); const id = this.dev.id;
        await P.addListener('disconnected|' + id, () => this.lost());
        await P.connect({ deviceId: id });
        await P.addListener(`notification|${id}|${HR_SVC}|${HR_CHR}`, (ev) => this.onBpm(PC.parseHrMeasurement(PC.hexToBytes(ev && ev.value))));
        await P.startNotifications({ deviceId: id, service: HR_SVC, characteristic: HR_CHR });
      } else {
        const srv = await this.webDev.gatt.connect();
        const ch = await (await srv.getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
        ch.addEventListener('characteristicvaluechanged', (e) => {
          const v = e.target.value;
          this.onBpm(PC.parseHrMeasurement(Array.from(new Uint8Array(v.buffer, v.byteOffset, v.byteLength))));
        });
        await ch.startNotifications();
      }
      this.conn = 'on';
    },
    // Mistet kontakt (belte for løst, utenfor rekkevidde): prøv igjen hvert 3. sekund så lenge opptaket er åpent.
    lost() {
      if (!this.dev || this.conn === 'none') return;
      this.conn = 'lost'; paintRec();
      if (this.retries++ > 40 || !this.open) return;
      setTimeout(() => { if (this.conn === 'lost' && this.dev) this.attach().then(() => paintRec()).catch(() => this.lost()); }, 3000);
    },
    async disconnect() {
      const d = this.dev; this.dev = null; this.conn = 'none'; this.bpm = null;
      try {
        if (d && isNative()) await this.ble().disconnect({ deviceId: d.id });
        else if (this.webDev && this.webDev.gatt.connected) this.webDev.gatt.disconnect();
      } catch (e) { /* allerede frakoblet */ }
      this.webDev = null;
    },
    async keepAwake(on) {
      try {
        if (on && !this.wake && navigator.wakeLock) { this.wake = await navigator.wakeLock.request('screen'); this.wake.addEventListener('release', () => { this.wake = null; }); }
        if (!on && this.wake) { await this.wake.release(); this.wake = null; }
      } catch (e) { /* ikke støttet */ }
    },
    start() {
      this.status = 'running'; this.startAt = Date.now(); this.pausedMs = 0; this.samples = []; Rounds.last = null; Bell.ac();
      this.run(); paintRec();
    },
    run() {
      clearInterval(this.timer);
      this.timer = setInterval(() => this.tick(), Rounds.cfg.on ? 250 : 1000);
      this.keepAwake(true);
    },
    pause() { if (this.status !== 'running') return; this.status = 'paused'; this.pauseAt = Date.now(); clearInterval(this.timer); this.persist(); paintRec(); },
    resume() { if (this.status !== 'paused') return; this.pausedMs += Date.now() - this.pauseAt; this.status = 'running'; this.run(); paintRec(); },
    finish() {
      if (this.status === 'running') this.pause();
      clearInterval(this.timer); this.keepAwake(false);
      this.status = 'done'; this.min = false; this.open = true;
      if (this.rpe == null) { const S = this.summary(); const pct = S.avg ? S.avg / S.maxHr : 0; this.rpe = pct ? (pct < 0.6 ? 2 : pct < 0.7 ? 3 : pct < 0.78 ? 5 : pct < 0.85 ? 6 : pct < 0.9 ? 7 : 8) : null; }
      this.persist(); // resultatet overlever at appen lukkes før det er lagret som økt
      paintRec();
    },
    reset() {
      clearInterval(this.timer); this.keepAwake(false);
      Object.assign(this, { status: 'idle', startAt: 0, pausedMs: 0, pauseAt: 0, samples: [], min: false, planId: null, label: '', ex: null, feel: null, rpe: null });
      localStorage.removeItem(REC_KEY);
    },
    tick() {
      if (this.status !== 'running') return;
      if (Rounds.cfg.on && this.roundTick()) return;
      const t = Math.round(this.elapsed());
      const last = this.samples[this.samples.length - 1];
      if (!last || last.t !== t) this.samples.push({ t, bpm: this.live() });
      if (Date.now() - this.savedAt > 15e3) this.persist();
      paintRec(true);
    },
    // Rundetimer: bjelle når en runde starter, tre slag når den slutter, klikk ved varseltiden, pip de siste sekundene før start.
    // Etter siste runde avsluttes økta, og spørsmålene kommer.
    roundTick() {
      const ph = Rounds.phase(this.elapsed());
      const prev = Rounds.last; Rounds.last = ph;
      if (!prev) { if (ph.phase === 'work') Bell.ring(1); return false; }
      if (ph.phase !== prev.phase || ph.round !== prev.round) {
        if (ph.phase === 'work') Bell.ring(1);
        else if (ph.phase === 'rest' || ph.phase === 'done') Bell.ring(3);
        if (ph.phase === 'done') { this.finish(); return true; }
      } else if (ph.warn && !prev.warn) Bell.clack(2);
      else if ((ph.phase === 'prep' || ph.phase === 'rest') && Math.ceil(ph.left) !== Math.ceil(prev.left) && Math.ceil(ph.left) <= 3) Bell.beep();
      return false;
    },
    // Lagres underveis, så et opptak overlever at appen lukkes eller telefonen starter på nytt.
    persist() {
      this.savedAt = Date.now();
      try {
        localStorage.setItem(REC_KEY, JSON.stringify({ startAt: this.startAt, pausedMs: this.pausedMs, pauseAt: this.status === 'running' ? Date.now() : this.pauseAt, type: this.type, done: this.status === 'done', planId: this.planId, label: this.label, ex: this.ex, feel: this.feel, rpe: this.rpe,
          s: this.samples.map((x) => [x.t, x.bpm || 0]) }));
      } catch (e) { /* fullt lager */ }
    },
    restore() {
      try {
        const r = JSON.parse(localStorage.getItem(REC_KEY) || 'null');
        if (!r || !r.startAt) return;
        Object.assign(this, { status: r.done ? 'done' : 'paused', startAt: r.startAt, pausedMs: r.pausedMs || 0, pauseAt: r.pauseAt || Date.now(), type: r.type || 'kondisjon',
          samples: (r.s || []).map(([t, b]) => ({ t, bpm: b || null })), open: true, min: !r.done,
          planId: r.planId || null, label: r.label || '', ex: r.ex || null, feel: r.feel || null, rpe: r.rpe != null ? r.rpe : null });
      } catch (e) { localStorage.removeItem(REC_KEY); }
    },
    summary() { return PC.hrSummary(this.samples, this.maxHr()); },
    // Lagrer økta rett: tiden fra tidtakeren, svarene om kropp og innsats, og pulsen hvis den ble målt.
    saveNow() {
      if (!this.feel || !this.rpe) { toast('Svar på hvordan kroppen føltes og hvor tungt det var', true); return; }
      const S = this.summary();
      const dur = Math.max(this.samples.length ? this.samples[this.samples.length - 1].t : 0, Math.round(this.elapsed()));
      const s = { id: uid(), date: today(), type: this.type, minutes: Math.max(1, Math.round(dur / 60)), rpe: this.rpe, feel: this.feel, note: '' };
      if (S.avg) s.hr = { avg: S.avg, max: S.max, maxHr: S.maxHr, zones: S.zones, duration: dur, device: this.dev ? this.dev.name : null, series: PC.hrDownsample(this.samples, 600) };
      const planId = this.planId;
      this.disconnect(); this.reset(); this.open = false;
      logSession(s, planId);
      paintRec(); render();
      toast('Økt lagret · ' + s.minutes + ' min · lagt i planen');
    },
    // Til loggskjemaet: tid, pulsdata og en RPE foreslått ut fra snittpulsen.
    save() {
      const S = this.summary();
      const dur = this.samples.length ? this.samples[this.samples.length - 1].t : Math.round(this.elapsed());
      const pct = S.avg ? S.avg / S.maxHr : 0;
      sessDraft = Object.assign(sessDraft || { sprints: 0, rounds: 0, note: '' }, {
        type: this.type, minutes: Math.max(1, Math.round(dur / 60)),
        rpe: this.rpe || (!pct ? ((sessDraft && sessDraft.rpe) || 5) : pct < 0.6 ? 2 : pct < 0.7 ? 3 : pct < 0.78 ? 5 : pct < 0.85 ? 6 : pct < 0.9 ? 7 : 8), feel: this.feel || null,
        planId: this.planId || (sessDraft && sessDraft.planId) || null, label: this.label || (sessDraft && sessDraft.label) || '',
        hr: S.avg ? { avg: S.avg, max: S.max, maxHr: S.maxHr, zones: S.zones, duration: dur, device: this.dev ? this.dev.name : null, series: PC.hrDownsample(this.samples, 600) } : null,
      });
      this.disconnect(); this.reset(); this.open = false;
      tab = 'okter'; logMode = 'okt';
      paintRec(); render();
      toast(S.avg ? 'Sjekk hvor hard økta føltes, og lagre' : 'Tiden er fylt inn. Lagre økta.');
    },
    discard() { this.disconnect(); this.reset(); this.open = false; paintRec(); },
  };

  // Pulsgraf med fargede soner bak (grønn til rød). Streken får fargen til sonen den ligger i.
  function hrGraph(samples, maxHr, opts) {
    const o = opts || {};
    const W = 340, H = o.h || 170, PL = 4, PR = 26, PT = 6, PB = 18;
    const pts = PC.hrDownsample(samples, 420);
    const bpms = pts.map((x) => x.bpm);
    const lo = Math.floor(Math.min(maxHr * 0.5, ...(bpms.length ? bpms : [maxHr])) / 5) * 5 - 3;
    const hi = Math.max(maxHr, ...(bpms.length ? bpms : [0])) + 3;
    const dur = Math.max(o.dur || 0, pts.length ? pts[pts.length - 1].t : 0, 60);
    const x = (t) => PL + (t / dur) * (W - PL - PR);
    const y = (b) => PT + (1 - (b - lo) / (hi - lo)) * (H - PT - PB);
    const bands = PC.HR_ZONES.map((z) => {
      const y1 = y(Math.min(hi, z.k === 5 ? hi : z.hi * maxHr)), y2 = y(Math.max(lo, z.lo * maxHr));
      return y2 > y1 ? `<rect x="${PL}" y="${y1.toFixed(1)}" width="${W - PL - PR}" height="${(y2 - y1).toFixed(1)}" fill="${z.color}" opacity=".16"></rect>
        <text x="${W - PR + 4}" y="${((y1 + y2) / 2 + 4).toFixed(1)}" fill="${z.color}" class="hrg-z">Z${z.k}</text>` : '';
    }).join('');
    const id = 'hrg' + (o.id || '');
    const stops = [];
    PC.HR_ZONES.forEach((z) => {
      const a = Math.max(0, Math.min(1, (y(z.lo * maxHr) - PT) / (H - PT - PB))), b = Math.max(0, Math.min(1, (y(z.k === 5 ? hi : z.hi * maxHr) - PT) / (H - PT - PB)));
      stops.push(`<stop offset="${b.toFixed(3)}" stop-color="${z.color}"></stop><stop offset="${a.toFixed(3)}" stop-color="${z.color}"></stop>`);
    });
    stops.reverse();
    // Brudd i kurven der sensoren mistet kontakten (mer enn 10 s uten puls).
    const segs = []; let cur = [];
    const raw = (samples || []).length > 420 ? pts : (samples || []).filter((p) => p.bpm > 0);
    raw.forEach((p, i) => { if (cur.length && p.t - raw[i - 1].t > 10) { segs.push(cur); cur = []; } cur.push(p); });
    if (cur.length) segs.push(cur);
    const lines = segs.map((sg) => `<polyline points="${sg.map((p) => x(p.t).toFixed(1) + ',' + y(p.bpm).toFixed(1)).join(' ')}" fill="none" stroke="url(#${id})" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>`).join('');
    const lastP = raw[raw.length - 1];
    const dot = o.live && lastP ? `<circle cx="${x(lastP.t).toFixed(1)}" cy="${y(lastP.bpm).toFixed(1)}" r="5.5" fill="${(PC.HR_ZONES[PC.hrZone(lastP.bpm, maxHr) - 1] || { color: '#8e8e93' }).color}" stroke="var(--surface)" stroke-width="2"></circle>` : '';
    return `<svg class="hrg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tr('Puls over tid med pulssoner'))}">
      <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${PT}" x2="0" y2="${H - PB}">${stops.join('')}</linearGradient></defs>
      ${bands}${lines}${dot}
      <text x="${PL}" y="${H - 4}" class="hrg-t">0:00</text><text x="${W - PR}" y="${H - 4}" class="hrg-t" text-anchor="end">${fmtDur(dur)}</text>
      ${raw.length ? '' : `<text x="${(W - PR) / 2}" y="${H / 2}" class="hrg-t" text-anchor="middle">${esc(tr('Pulsen vises her'))}</text>`}
    </svg>`;
  }
  function zoneBars(zones) {
    const total = zones.reduce((a, b) => a + b, 0) || 1;
    return `<div class="zbars">${PC.HR_ZONES.slice().reverse().map((z) => {
      const sec = zones[z.k] || 0;
      return `<div class="zbar"><span class="zl" style="color:${z.color}">Z${z.k}</span><span class="zn">${esc(tr(z.name))}</span>
        <span class="zt"><i style="width:${Math.round((sec / total) * 100)}%;background:${z.color}"></i></span><span class="zs">${fmtDur(sec)}</span></div>`;
    }).join('')}</div>`;
  }
  // Når økta avsluttes: to raske spørsmål. Kroppen 1–5 og hvor tungt 1–10.
  const FEEL_TEXT = ['', 'Veldig dårlig', 'Dårlig', 'Greit', 'Bra', 'Veldig bra'];
  // Egne ansiktssymboler for kroppsfølelse 1–5 (ingen emojier): ring, øyne og en munn som går fra trist til glad.
  const FEEL_MOUTH = ['', 'M8 16.6c1.2-1.9 6.8-1.9 8 0', 'M8.6 16c1.1-1 5.7-1 6.8 0', 'M8.6 15.4h6.8', 'M8.6 14.6c1.1 1.2 5.7 1.2 6.8 0', 'M8 14c1.2 2.6 6.8 2.6 8 0'];
  const feelIcon = (n) => `<svg class="feel-ic f${n}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/>
    <circle cx="9" cy="10" r="1.25" fill="currentColor"/><circle cx="15" cy="10" r="1.25" fill="currentColor"/>
    <path d="${FEEL_MOUTH[n]}" fill="${n === 5 ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const FEEL_FACE = [0, 1, 2, 3, 4, 5].map((n) => (n ? feelIcon(n) : ''));
  function recAsk() {
    return `<section class="rec-ask">
      <h3>${esc(tr('Hvordan føltes kroppen?'))}</h3>
      <div class="feel5">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-action="hrrec-feel" data-id="${n}" aria-pressed="${Rec.feel === n}"><span>${FEEL_FACE[n]}</span><b>${n}</b><small>${esc(tr(FEEL_TEXT[n]))}</small></button>`).join('')}</div>
      <h3>${esc(tr('Hvor tungt var det?'))} ${Rec.rpe ? `<span class="muted">${Rec.rpe} · ${esc(tr(RPE_TEXT[Rec.rpe]))}</span>` : ''}</h3>
      <div class="rpe10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button type="button" data-action="hrrec-rpe" data-id="${n}" aria-pressed="${Rec.rpe === n}" style="--h:${120 - n * 12}">${n}</button>`).join('')}</div>
      <div class="rpe-ends"><span>${esc(tr('Veldig lett'))}</span><span>${esc(tr('Maks'))}</span></div></section>`;
  }
  // Toppen av loggen: to små ruter. Start en økt med tidtaker nå, eller åpne rundetimer og pulssoner.
  function logStartHtml() {
    const busy = Rec.status === 'running' || Rec.status === 'paused';
    const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
    if (busy) return `<button type="button" class="lg-busy" data-action="hrrec-show"><span class="rcl-dot"></span><b>${esc(tr(Rec.status === 'paused' ? 'Økta er på pause' : 'Økt pågår'))}</b><span>${fmtDur(Rec.elapsed())}</span><span class="chev" aria-hidden="true">›</span></button>`;
    return `<div class="lg-start">
      <button type="button" class="lg-st go" data-action="hrrec-begin"><span class="lg-st-ic">${play}</span><b>${esc(tr('Start økt'))}</b><small>${esc(tr('Tiden tas automatisk'))}</small></button>
      <button type="button" class="lg-st" data-action="hrrec-open"><span class="lg-st-ic">${bellIcon()}</span><b>${esc(tr('Runder og puls'))}</b><small>${esc(tr(Rounds.cfg.on ? 'Rundetimer på' : 'Bokseklokke og soner'))}</small></button>
    </div><p class="lg-or">${esc(tr('Ferdig med økta? Logg den her:'))}</p>`;
  }
  // Inngangen i loggen: viser at dette er en live pulsmåler med soner, ikke bare et opptak.
  function recEntryHtml() {
    const busy = Rec.status === 'running' || Rec.status === 'paused';
    const zs = PC.HR_ZONES.map((z) => `<i style="background:${z.color}"></i>`).join('');
    return `<button type="button" class="rec-entry live" data-action="${busy ? 'hrrec-show' : 'hrrec-open'}">
      <span class="rec-ic" aria-hidden="true"><span class="rec-ic-h">${glyph('heart')}</span></span>
      <span class="rec-ent-t"><b>${esc(tr('Live puls og soner'))} <em class="live-tag"><span class="dotlive"></span>LIVE</em></b>
        <small>${esc(tr(busy ? 'Opptak pågår. Trykk for å se pulsen.' : 'Se pulsen og sonen din i sanntid. Alt lagres når du stopper.'))}</small>
        <svg class="ecg" viewBox="0 0 120 18" aria-hidden="true"><path class="base" d="M0 10 H30 L35 10 L39 2 L44 17 L48 10 H70 L75 10 L79 2 L84 17 L88 10 H120"></path><path class="run" pathLength="100" d="M0 10 H30 L35 10 L39 2 L44 17 L48 10 H70 L75 10 L79 2 L84 17 L88 10 H120"></path></svg>
        <span class="zstripe" aria-hidden="true">${zs}</span></span>
      <span class="chev" aria-hidden="true">›</span></button>`;
  }
  // Sonemåler: en bue i fem soner, markør for pulsen nå og et hjerte som slår i takt med pulsen.
  const GA = { cx: 130, cy: 128, r: 104, a0: 135, sweep: 270 };
  const gPt = (deg, r) => { const a = (deg * Math.PI) / 180; return [GA.cx + r * Math.cos(a), GA.cy + r * Math.sin(a)]; };
  const gArc = (d0, d1, r) => { const [x0, y0] = gPt(d0, r), [x1, y1] = gPt(d1, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const gFrac = (b, max) => Math.max(0, Math.min(1, (b / max - 0.5) / 0.5));
  function recGauge(b, max) {
    const zk = PC.hrZone(b, max);
    const segs = PC.HR_ZONES.map((z, i) => {
      const d0 = GA.a0 + (GA.sweep / 5) * i + 1.5, d1 = GA.a0 + (GA.sweep / 5) * (i + 1) - 1.5;
      const [lx, ly] = gPt((d0 + d1) / 2, GA.r + 25);
      return `<path class="gz${zk === z.k ? ' on' : ''}" data-z="${z.k}" d="${gArc(d0, d1, GA.r)}" stroke="${z.color}"></path>
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" class="gzl" fill="${z.color}">Z${z.k}</text>`;
    }).join('');
    const deg = GA.a0 + GA.sweep * gFrac(b || 0, max);
    const z = PC.HR_ZONES[zk - 1];
    return `<div class="rgauge" id="rec-gauge" style="--zc:${z ? z.color : 'var(--grey)'}">
      <svg viewBox="-14 -18 288 254" aria-hidden="true">
        <path d="${gArc(GA.a0, GA.a0 + GA.sweep, GA.r)}" class="gtrack"></path>${segs}
        <g id="rec-mark" style="transform:rotate(${deg.toFixed(1)}deg);transform-origin:${GA.cx}px ${GA.cy}px;${b ? '' : 'opacity:0'}">
          <circle cx="${GA.cx + GA.r}" cy="${GA.cy}" r="11" class="gmark"></circle></g>
      </svg>
      <div class="rg-mid">
        <span class="rg-heart${b ? ' beat' : ''}" id="rec-heart" style="--beat:${b ? (60 / b).toFixed(3) : 1}s">${glyph('heart')}</span>
        <div class="rg-bpm" id="rec-bpm">${b || '–'}</div><div class="rg-unit">bpm</div>
        <div class="rg-zone" id="rec-zname">${esc(recZoneText(b, max))}</div>
      </div></div>`;
  }
  function recZoneText(b, max) {
    if (!b) return tr(Rec.conn === 'on' ? 'Venter på puls…' : Rec.conn === 'lost' ? 'Mistet kontakt' : 'Ingen pulsmåler');
    const z = PC.HR_ZONES[PC.hrZone(b, max) - 1];
    return `${z ? `${tr('Sone')} ${z.k} · ${tr(z.name)}` : tr('Under sone 1')} · ${Math.round((b / max) * 100)} %`;
  }
  // Tid i hver sone, live: én stablet stripe og fem ruter. Sonen du er i nå lyser.
  function recZoneStrip(zones, cur) {
    const total = PC.HR_ZONES.reduce((a, z) => a + (zones[z.k] || 0), 0);
    return `<div class="rzs">${PC.HR_ZONES.map((z) => `<i style="flex:${total ? zones[z.k] || 0 : 1} 1 0;background:${z.color};${total ? '' : 'opacity:.25'}"></i>`).join('')}</div>
      <div class="rzc">${PC.HR_ZONES.map((z) => `<div class="${cur === z.k ? 'on' : ''}" style="--zc:${z.color}"><b>Z${z.k}</b><span>${fmtDur(zones[z.k] || 0)}</span><small>${esc(tr(z.name))}</small></div>`).join('')}</div>`;
  }
  function recLiveRest() {
    const max = Rec.maxHr(); const b = Rec.live();
    if (Rec.status === 'idle') return '';
    const S = Rec.summary();
    return `<div class="rec-stats">
        <div class="wide"><small>${esc(tr('Tid'))}</small><b>${fmtDur(Rec.elapsed())}</b></div>
        <div><small>${esc(tr('Snitt'))}</small><b>${S.avg || '–'}</b></div>
        <div><small>${esc(tr('Maks'))}</small><b>${S.max || '–'}</b></div></div>
      <h3 class="rec-h">${esc(tr('Tid i sonene'))}</h3>${recZoneStrip(S.zones, b ? PC.hrZone(b, max) : 0)}
      ${hrGraph(Rec.samples, max, { live: true, dur: Rec.elapsed(), h: 140 })}`;
  }
  // Tidspanelet: grønn tid når økta går, grå på pause, rød når den er stoppet. Med runder vises nedtelling og runde.
  const mmss = (sec) => { const v = Math.max(0, Math.ceil(sec)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
  function recClockState() {
    const st = Rec.status === 'running' ? 'run' : Rec.status === 'paused' ? 'pause' : Rec.status === 'done' ? 'stop' : 'idle';
    const sec = Rec.elapsed();
    const ph = Rounds.cfg.on && Rec.status !== 'done' ? Rounds.phase(sec) : null;
    const PH = { prep: 'Gjør deg klar', work: 'Runde', rest: 'Pause', done: 'Ferdig' };
    const label = Rec.status === 'idle' ? tr(Rounds.cfg.on ? 'Klar' : 'Klar til start') : Rec.status === 'paused' ? tr('På pause') : Rec.status === 'done' ? tr('Stoppet')
      : ph ? (ph.phase === 'work' ? `${tr('Runde')} ${ph.round} ${tr('av')} ${ph.rounds}` : tr(PH[ph.phase])) : tr('Tiden går');
    const big = ph && Rec.status !== 'idle' ? mmss(ph.left) : Rec.status === 'idle' && Rounds.cfg.on ? mmss(PC.roundCfg(Rounds.cfg).work) : fmtDur(sec);
    return { st, sec, ph, label, big };
  }
  function recClock() {
    const c = recClockState();
    const dots = Rounds.cfg.on ? `<div class="rcl-dots" id="rcl-dots">${recDots(c.ph || (Rec.status === 'done' ? Rounds.phase(c.sec) : null))}</div>` : '';
    return `<div class="rclock ${c.st}${c.ph ? ' ph-' + c.ph.phase : ''}${c.ph && c.ph.warn ? ' warn' : ''}" id="rec-clock" role="timer" aria-live="off">
      <div class="rcl-top"><span class="rcl-dot"></span><span id="rcl-l">${esc(c.label)}</span>${Rounds.cfg.on && Rec.status !== 'idle' ? `<span class="rcl-tot" id="rcl-t">${esc(tr('Totalt'))} ${fmtDur(c.sec)}</span>` : ''}</div>
      <b class="rcl-big" id="rcl-b">${c.big}</b>${dots}</div>`;
  }
  function recDots(ph) {
    const n = PC.roundCfg(Rounds.cfg).rounds;
    if (n > 15) return '';
    const done = !ph ? 0 : ph.phase === 'done' ? n : ph.phase === 'rest' ? ph.round : ph.round - 1;
    return Array.from({ length: n }, (_, i) => `<i class="${i < done ? 'on' : ph && ph.phase === 'work' && i === ph.round - 1 ? 'now' : ''}"></i>`).join('');
  }
  function recClockUpdate() {
    const el = document.getElementById('rec-clock'); if (!el) return;
    const c = recClockState();
    el.className = `rclock ${c.st}${c.ph ? ' ph-' + c.ph.phase : ''}${c.ph && c.ph.warn ? ' warn' : ''}`;
    document.getElementById('rcl-l').textContent = c.label;
    document.getElementById('rcl-b').textContent = c.big;
    const t = document.getElementById('rcl-t'); if (t) t.textContent = `${tr('Totalt')} ${fmtDur(c.sec)}`;
    const d = document.getElementById('rcl-dots'); if (d) d.innerHTML = recDots(c.ph || (Rec.status === 'done' ? Rounds.phase(c.sec) : null));
  }
  // Innstillinger for rundetimeren, før økta starter.
  const rrSec = (v) => (v >= 60 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` : `${v} s`);
  function recRoundsHtml() {
    const c = Rounds.cfg, k = PC.roundCfg(c);
    const row = (key, label, val, d) => `<div class="rr-row"><span>${esc(tr(label))}</span><div class="lg-mini"><button type="button" data-action="rr-step" data-id="${key}" data-d="${-d}" aria-label="${esc(tr('Mindre'))}">−</button><output>${val}</output><button type="button" data-action="rr-step" data-id="${key}" data-d="${d}" aria-label="${esc(tr('Mer'))}">+</button></div></div>`;
    return `<section class="rr${c.on ? ' on' : ''}">
      <button type="button" class="rr-head" data-action="rr-toggle" aria-pressed="${!!c.on}"><span class="rr-ic" aria-hidden="true">${bellIcon()}</span>
        <span class="rr-t"><b>${esc(tr('Rundetimer'))}</b><small>${esc(c.on ? `${k.rounds} × ${rrSec(k.work)} · ${tr('pause')} ${rrSec(k.rest)}` : tr('Runder, pauser og bjelle, som en bokseklokke'))}</small></span>
        <span class="rr-sw" aria-hidden="true"><i></i></span></button>
      ${c.on ? `<div class="rr-body">
        <div class="rr-presets">${Object.entries(PC.ROUND_PRESETS).map(([id, p]) => `<button type="button" data-action="rr-preset" data-id="${id}" aria-pressed="${c.preset === id}"><b>${esc(tr(p.label))}</b><small>${p.rounds}×${rrSec(p.work)}</small></button>`).join('')}</div>
        ${row('rounds', 'Runder', k.rounds, 1)}${row('work', 'Rundelengde', rrSec(k.work), k.work >= 60 ? 30 : 5)}${row('rest', 'Pause', rrSec(k.rest), k.rest >= 60 ? 15 : 5)}
        ${row('warn', 'Varsel før slutt', k.warn ? rrSec(k.warn) : tr('Av'), 5)}${row('prep', 'Nedtelling før start', k.prep ? rrSec(k.prep) : tr('Av'), 5)}
        <div class="rr-row"><span>${esc(tr('Lyd'))}</span><button type="button" class="rr-snd" data-action="rr-sound" aria-pressed="${!!c.sound}">${esc(tr(c.sound ? 'Bjelle på' : 'Lyd av'))}</button>
          <button type="button" class="linkbtn" data-action="rr-test">${esc(tr('Test lyden'))}</button></div>
        <p class="tiny muted">${esc(tr('Hele økta tar'))} ${fmtDur(PC.roundPhase(k, 0).total)}. ${esc(tr('Etter siste runde stopper klokka, og du svarer på hvordan økta var.'))}</p>
      </div>` : ''}</section>`;
  }
  const bellIcon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0M12 3v2"/></svg>';

  // Uten pulsmåler under en økt: stor tidtaker med ring mot planlagt eller beregnet tid.
  const recTimerMode = () => Rec.status !== 'idle' && !Rec.live() && !Rec.samples.some((x) => x.bpm);
  const recPlanMin = () => { const x = Rec.planId && Plan.find(Rec.planId); return (x && x.minutes) || PC.estimateMinutes(Rec.ex) || null; };
  function recTimer() {
    if (Rounds.cfg.on) return `<p class="muted small" style="text-align:center;margin:0 0 12px">${esc(tr('Puls er valgfritt. Koble til et pulsbelte eller en klokke for å se sonene live.'))}</p>`;
    const sec = Rec.elapsed(); const pm = recPlanMin(); const f = pm ? Math.min(1, sec / (pm * 60)) : (sec % 60) / 60;
    const C = 2 * Math.PI * 108;
    return `<div class="rtimer" id="rec-timer"><svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="108" class="rt-track"></circle>
        <circle cx="120" cy="120" r="108" class="rt-fill" id="rec-tf" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - f)).toFixed(1)}"></circle></svg>
      <div class="rt-mid"><small>${esc(tr(Rec.status === 'paused' ? 'På pause' : 'Tid'))}</small><b id="rec-tt">${fmtDur(sec)}</b>
        <span id="rec-tp">${pm ? esc(tr('av ca.')) + ' ' + pm + ' min' : ''}</span></div></div>
      <p class="muted small" style="text-align:center;margin:0 0 12px">${esc(tr('Puls er valgfritt. Koble til et pulsbelte eller en klokke for å se sonene live.'))}</p>`;
  }
  function recLive() {
    if (Rec.status === 'idle' && Rec.conn !== 'on') return '';
    if (recTimerMode()) return recTimer();
    return `${recGauge(Rec.live(), Rec.maxHr())}<div id="rec-rest">${recLiveRest()}</div>`;
  }
  // Hvert sekund: flytt markøren og bytt tall uten å tegne måleren på nytt, så hjertet slår jevnt.
  function recLiveUpdate() {
    const tm = document.getElementById('rec-timer');
    recClockUpdate();
    if (recTimerMode()) {
      if (Rounds.cfg.on) return true;
      if (!tm) return false;
      const sec = Rec.elapsed(); const pm = recPlanMin(); const f = pm ? Math.min(1, sec / (pm * 60)) : (sec % 60) / 60; const C = 2 * Math.PI * 108;
      document.getElementById('rec-tt').textContent = fmtDur(sec);
      document.getElementById('rec-tf').setAttribute('stroke-dashoffset', (C * (1 - f)).toFixed(1));
      return true;
    }
    const g = document.getElementById('rec-gauge'); if (!g) return false;
    const max = Rec.maxHr(); const b = Rec.live(); const zk = PC.hrZone(b, max); const z = PC.HR_ZONES[zk - 1];
    g.style.setProperty('--zc', z ? z.color : 'var(--grey)');
    document.getElementById('rec-bpm').textContent = b || '–';
    document.getElementById('rec-zname').textContent = recZoneText(b, max);
    const m = document.getElementById('rec-mark');
    m.style.transform = `rotate(${(GA.a0 + GA.sweep * gFrac(b || 0, max)).toFixed(1)}deg)`; m.style.opacity = b ? '' : '0';
    const h = document.getElementById('rec-heart'); h.classList.toggle('beat', !!b); if (b) h.style.setProperty('--beat', (60 / b).toFixed(3) + 's');
    g.querySelectorAll('.gz').forEach((p) => p.classList.toggle('on', Number(p.dataset.z) === zk));
    const r = document.getElementById('rec-rest'); if (r) r.innerHTML = recLiveRest();
    return true;
  }
  // Tidligere økter med puls, så historikken er lett å finne igjen.
  function recHistory() {
    const list = (state.sessions || []).filter((x) => x && x.hr && x.hr.avg).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5);
    if (!list.length) return `<p class="muted small">${esc(tr('Når du stopper en økt, lagres puls, soner og graf her og på økta.'))}</p>`;
    return `<div class="rec-hist">${list.map((x) => {
      const zz = x.hr.zones || []; const tot = PC.HR_ZONES.reduce((a, z) => a + (zz[z.k] || 0), 0) || 1;
      return `<button type="button" class="rh" data-action="hrrec-hist" data-id="${esc(x.id)}">
        <span class="rh-t"><b>${esc(tr(SESSION_TYPES[x.type] || x.type))}</b><small>${esc(shortDate(x.date))} · ${fmtDur(x.hr.duration || x.minutes * 60 || 0)}</small></span>
        <span class="rh-bar">${PC.HR_ZONES.map((z) => `<i style="flex:${(zz[z.k] || 0) / tot} 1 0;background:${z.color}"></i>`).join('')}</span>
        <span class="rh-n"><b>${x.hr.avg}</b><small>${esc(tr('snitt'))}</small></span></button>`;
    }).join('')}</div>`;
  }
  function recConn() {
    if (Rec.conn === 'on' && Rec.dev) return `<div class="rec-conn on"><span class="dotlive"></span>${esc(Rec.dev.name)} <button type="button" class="linkbtn" data-action="hrrec-disconnect">${esc(tr('Koble fra'))}</button></div>`;
    if (Rec.conn === 'connecting') return `<div class="rec-conn"><span class="muted">${esc(tr('Kobler til…'))}</span></div>`;
    if (Rec.conn === 'lost') return `<div class="rec-conn lost">${esc(tr('Mistet kontakt med pulsmåleren. Prøver igjen…'))} <button type="button" class="linkbtn" data-action="hrrec-connect">${esc(tr('Velg på nytt'))}</button></div>`;
    if (!Rec.canBle()) return `<div class="dev-note"><p>${esc(tr(isNative() ? 'Bluetooth er ikke med i denne versjonen av appen. Oppdater appen.' : /iPhone|iPad/.test(navigator.userAgent) ? 'Safari på iPhone støtter ikke Bluetooth. Bruk Tenata-appen for å ta opp puls.' : 'Denne nettleseren støtter ikke Bluetooth. Bruk Tenata-appen eller Chrome.'))}</p></div>`;
    return `<button type="button" class="btn block ghost rec-pair" data-action="hrrec-connect">${glyph('heart', 'inl')} ${esc(tr('Koble til pulsmåler'))}</button>`;
  }
  function recHtml() {
    if (!Rec.open) return '';
    if (Rec.min) {
      return Rec.status === 'running' || Rec.status === 'paused'
        ? `<button type="button" id="rec-pill" class="rec-pill" data-action="hrrec-show"><span class="dotlive${Rec.status === 'paused' ? ' paused' : ''}"></span><b id="rec-pill-t">${fmtDur(Rec.elapsed())}</b><span id="rec-pill-b">${Rec.live() ? Rec.live() + ' bpm' : ''}</span><span>${esc(tr(Rec.status === 'paused' ? 'På pause' : 'Live puls'))}</span></button>` : '';
    }
    const max = Rec.maxHr();
    const typeChips = `<div class="chips rec-types">${Object.entries(SESSION_TYPES).map(([k, v]) => `<button type="button" class="chip" data-action="hrrec-type" data-id="${k}" aria-pressed="${Rec.type === k}">${esc(tr(v))}</button>`).join('')}</div>`;
    let body = '';
    if (Rec.status === 'done') {
      const S = Rec.summary();
      body = `${recClock()}<div class="rec-sum">
          <div><b>${fmtDur(S.duration)}</b><small>${esc(tr('Tid'))}</small></div>
          <div><b>${S.avg || '–'}</b><small>${esc(tr('Snittpuls'))}</small></div>
          <div><b>${S.max || '–'}</b><small>${esc(tr('Makspuls'))}</small></div></div>
        ${recAsk()}
        ${S.avg ? `<h3 class="rec-h">${esc(tr('Tid i sonene'))}</h3>${recZoneStrip(S.zones, 0)}${hrGraph(Rec.samples, max, { id: 'sum' })}` : ''}
        <div class="hrr-ctl"><button type="button" class="btn ghost" data-action="hrrec-discard">${esc(tr('Forkast'))}</button>
          <button type="button" class="btn" data-action="hrrec-savenow">${esc(tr('Lagre økt'))}</button></div>
        <button type="button" class="linkbtn rec-edit" data-action="hrrec-save">${esc(tr('Juster type, tid eller notat før du lagrer'))}</button>`;
    } else {
      body = Rec.status === 'idle' ? `${recClock()}${recRoundsHtml()}${recConn()}<div id="rec-live">${recLive()}</div>`
        : `${recClock()}${recConn()}<div id="rec-live">${recLive()}</div>`;
      if (Rec.status === 'idle') {
        body += `<h3 class="rec-h">${esc(tr('Type økt'))}</h3>${typeChips}
          <div class="hrr-ctl"><button type="button" class="btn block rec-go" data-action="hrrec-start">${esc(tr(Rounds.cfg.on ? 'Start runde 1' : 'Start økta'))}</button></div>
          <label class="field rec-max"><span>${esc(tr('Makspuls'))}</span><input type="number" inputmode="numeric" min="120" max="230" id="rec-maxhr" value="${esc(state.athlete.maxHr || '')}" placeholder="${max}"></label>
          <p class="muted small" style="margin-top:-8px">${esc(tr(state.athlete.maxHr ? 'Sonene regnes ut fra makspulsen din.' : 'Anslått fra alderen din. Skriv inn din egen hvis du vet den, så blir sonene riktigere.'))}</p>
          <h3 class="rec-h">${esc(tr('Historikk'))}</h3>${recHistory()}
          <p class="muted small">${esc(tr('Virker med pulsbelter som Polar H10, Garmin HRM og Wahoo TICKR, og med klokker som kan sende puls over Bluetooth, som Garmin, Polar, Suunto og Coros. Slå på «Send puls» på klokken. Apple Watch trenger en egen app for å sende puls.'))}</p>`;
      } else {
        body += `<div class="hrr-ctl">${Rec.status === 'running'
          ? `<button type="button" class="btn ghost" data-action="hrrec-pause">${esc(tr('Pause'))}</button>`
          : `<button type="button" class="btn ghost" data-action="hrrec-resume">${esc(tr('Fortsett'))}</button>`}
          <button type="button" class="btn danger" data-action="hrrec-finish">${esc(tr('Avslutt økt'))}</button></div>
          ${Rec.ex ? `<h3 class="rec-h">${esc(tr('Øvelser i økta'))}</h3><div class="rec-ex">${exRows(Rec.ex, false)}</div>` : ''}`;
      }
    }
    const busy = Rec.status === 'running' || Rec.status === 'paused';
    const enter = Rec.enter; Rec.enter = false;
    return `<div class="rec${enter ? ' enter' : ''}" role="dialog" aria-modal="true" aria-label="${esc(tr('Live puls og soner'))}">
      <div class="rec-head"><h2>${Rec.status === 'done' ? esc(tr('Økta er ferdig')) : `<span class="live-tag big${Rec.status === 'paused' ? ' paused' : ''}"><span class="dotlive${Rec.status === 'paused' ? ' paused' : ''}"></span>${Rec.status === 'paused' ? esc(tr('PAUSE')) : 'LIVE'}</span> ${esc(tr(Rec.status === 'idle' ? 'Puls og soner' : 'Økt pågår'))}`}
          <small class="muted">${esc(Rec.label || tr(SESSION_TYPES[Rec.type] || Rec.type || ''))}</small></h2>
        <button type="button" class="iconbtn" data-action="hrrec-hide" aria-label="${esc(tr(busy ? 'Skjul' : 'Lukk'))}">${busy ? '⌄' : '✕'}</button></div>
      ${body}</div>`;
  }
  // Tegner opptaket. lite = bare tallene og grafen (hvert sekund), så knapper og felt ikke tegnes på nytt.
  function paintRec(lite) {
    let root = document.getElementById('rec-root');
    if (!root) { root = document.createElement('div'); root.id = 'rec-root'; document.body.appendChild(root); }
    if (lite) {
      const live = document.getElementById('rec-live');
      if (live && Rec.open && !Rec.min) { if (!recLiveUpdate()) live.innerHTML = recLive(); return; }
      const pt = document.getElementById('rec-pill-t');
      if (pt && Rec.min) { pt.textContent = fmtDur(Rec.elapsed()); document.getElementById('rec-pill-b').textContent = Rec.live() ? Rec.live() + ' bpm' : ''; return; }
    }
    root.innerHTML = recHtml();
    document.body.classList.toggle('rec-on', Rec.open && !Rec.min);
  }
  // Etter en økt: grafen og sonene, åpnet fra økta.
  function hrSessionHtml(hr) {
    return `<div class="rec-sum">
        <div><b>${fmtDur(hr.duration || 0)}</b><small>${esc(tr('Tid'))}</small></div>
        <div><b>${hr.avg || '–'}</b><small>${esc(tr('Snittpuls'))}</small></div>
        <div><b>${hr.max || '–'}</b><small>${esc(tr('Makspuls'))}</small></div></div>
      ${hrGraph(hr.series || [], hr.maxHr || 190, { id: 'sess' })}
      ${zoneBars(hr.zones || [0, 0, 0, 0, 0, 0])}
      <p class="muted small">${esc(tr('Soner ut fra makspuls'))} ${hr.maxHr || ''}${hr.device ? ' · ' + esc(hr.device) : ''}</p>`;
  }

  // ---------- Chat mellom coach og utøver ----------
  // Én samtale per kobling, som i en meldingsapp: åpnes over alt annet, lukkes med ‹ eller tilbakeknappen.
  // Egne meldinger kan endres eller slettes (trykk på dem). Henter nye meldinger hvert 4. sekund mens den er åpen.
  // ---------- Kartlegging ----------
  // Første gang utøveren logger inn (etter introduksjonen): seks korte deler med enkle spørsmål om hode og hverdag,
  // kropp, mat og mage, hormoner, søvn og energi. Svarene lagres i utøverens data, gir råd her i appen og
  // vises for treneren når dere er koblet. Kvinner kan velge å dele syklusen med treneren til slutt.
  const LEVEL = { ok: ['Bra', 'ok'], gul: ['Følg med', 'warn'], rod: ['Ta tak i', 'bad'] };
  const levelPill = (l) => l ? `<span class="pill ${LEVEL[l][1]}">${esc(LEVEL[l][0])}</span>` : '<span class="pill">Ikke svart</span>';
  const profileDone = () => !!(state.profile && state.profile.at);
  const profileSum = () => state.profile ? PC.profileSummary(state.profile.answers, { sex: state.athlete.sex, raw: state.profile.raw, own: state.profile.own, sessions: state.sessions, ref: today() }) : null;

  // Rask kartlegging: symbol per område, hvorfor vi spør, og et vennlig svar på tallet.
  const DOM_GLYPH = { hode: 'mood', kropp: 'body', form: 'run', mage: 'food', hormon: 'hormone', sovn: 'sleep', energi: 'battery' };
  const QUICK_WHY = {
    'energi.sliten': 'Sliten hele tiden kan bety at kroppen får for lite energi til treningen.',
    'hode.stress': 'Stress tærer på restitusjonen like mye som hard trening.',
    'kropp.vondt': 'Da kan ukeplanen trene rundt det som gjør vondt.',
    'hormon.mens': 'Mensen er et av de beste tegnene på at kroppen får nok energi.',
    'hormon.vekttap': 'Vekttap du ikke vil ha, er et tidlig tegn på for lite energi.',
    'form.jogg': 'Utholdenheten din bestemmer hvor hardt planen kan starte.',
    'form.jevnt': 'Jevn trening over tid løfter grunnformen mer enn enkeltøkter.',
    'sovn.timer': 'Søvn er den beste restitusjonen som finnes, og helt gratis.',
    'mage.maltid': 'Jevne måltider gir jevn energi gjennom økta.',
  };
  const NUM_SAY = [['Sterkt', 'ok'], ['Godt utgangspunkt', 'warn'], ['Mye å hente her', 'bad']];
  const Kart = {
    on: false, step: 0, ans: {}, raw: {}, own: {}, ownOpen: {}, sex: null, share: false, only: null, isNew: false, quick: false,
    // Nye deler i kartleggingen: de som allerede har svart på resten, får bare den nye delen som popup.
    NEW_PARTS: ['form', 'fokus'],
    missingPart() {
      if (isFollower() || !profileDone()) return null;
      const a = (state.profile && state.profile.answers) || {}, o = (state.profile && state.profile.own) || {};
      return this.NEW_PARTS.find((d) => d === 'fokus' ? !state.profile.focus : !Object.keys(a).concat(Object.keys(o)).some((k) => k.startsWith(d + '.'))) || null;
    },
    fStep() { return PC.PROFILE.length + 1; },
    // Fokusområder: tre grupper med valg og et eget notat. Brukes i ukeplanen og 3D-balansen.
    focusHtml() {
      const F = this.focus;
      const chip = (g, k, label) => `<button type="button" class="kart-chip" data-kart="fx" data-g="${g}" data-k="${k}" aria-pressed="${F[g].includes(k)}">${esc(tr(label))}</button>`;
      const n = F.str.length + F.end.length + F.inj.length;
      return `<div class="kart-body">
        <p class="kart-area">${this.isNew ? '<span class="pill pro">Ny del</span> · ' : this.only ? '' : `<span>Del ${PC.PROFILE.length + 1} av ${PC.PROFILE.length + 1}</span> · `}<span>${esc(tr('Planlegging'))}</span></p>
        <h2>${esc(tr('Hva bør planen ta hensyn til?'))}</h2>
        ${this.isNew ? `<p class="kart-new">${esc(tr('Ny del i kartleggingen: fortell hva du vil styrke og hvilke skader du har hatt. Ukeplanen legger da inn forebygging der det trengs.'))}</p>` : ''}
        <p class="muted">${esc(tr('Velg så mange du vil, eller ingen. Ukeplanen legger inn korte øvelser for det du velger, og 3D-figuren viser om du får trent det.'))} <span class="kart-count">${n ? `${n} ${esc(tr('valgt'))}` : ''}</span></p>
        <fieldset class="kart-q${F.str.length ? ' done' : ''}"><legend>${esc(tr('Hvilke områder vil du bli sterkere i?'))}</legend>
          <div class="kart-chips">${PC.FOCUS_WEAK.map((k) => chip('str', k, PC.BODY_NAME[k])).join('')}</div></fieldset>
        <fieldset class="kart-q${F.end.length ? ' done' : ''}"><legend>${esc(tr('Hva blir fort slitent? (utholdenhet)'))}</legend>
          <div class="kart-chips">${PC.FOCUS_END.map((k) => chip('end', k, PC.FOCUS_END_NAME[k] || PC.BODY_NAME[k])).join('')}</div></fieldset>
        <fieldset class="kart-q${F.inj.length ? ' done' : ''}"><legend>${esc(tr('Har du hatt en skade som kan komme tilbake?'))}</legend>
          <div class="kart-chips">${Object.entries(PC.FOCUS_INJ).map(([k, v]) => chip('inj', k, v.name)).join('')}</div>
          <p class="small muted" style="margin:8px 0 0">${esc(tr('Gjelder skader du er ferdig med. En skade du har nå, logger du under Mål og skader.'))}</p></fieldset>
        <fieldset class="kart-q${F.note.trim() ? ' done' : ''}"><legend>${esc(tr('Noe annet planen bør vite?'))}</legend>
          <input type="text" class="kart-own-in" data-kart-fnote maxlength="300" placeholder="${esc(tr('For eksempel: operert kne i 2023, stiv i hoftene'))}" value="${esc(F.note)}"></fieldset>
      </div>`;
    },
    askKey(d) { return 'pc.kartAsk.' + d + '.' + ((me && me.id) || 'local'); },
    maybeAsk() {
      const d = this.missingPart();
      if (!d || this.askT) return;
      if (state.profile.at && PC.daysBetween(state.profile.at, today()) < 3) return;
      const later = Number(localStorage.getItem(this.askKey(d))) || 0;
      if (Date.now() - later < 3 * 864e5) return;
      const idle = () => !this.on && !Intro.on && !Intro.due() && !Social.isOpen && !$('#sheet-root').innerHTML.trim() && !$('#intro-root') && !$('#kart-root') && !(me && me.introPending);
      if (!idle()) return;
      this.askT = setTimeout(() => { this.askT = 0; if (idle() && this.missingPart() === d) this.open(d, true); }, 1500);
    },
    steps() { return PC.PROFILE.length + 3; },
    q(k) { const [d, id] = k.split('.'); const dom = PC.PROFILE.find((x) => x.id === d); return dom && dom.qs.find((x) => x.id === id); },
    done(k) { return this.ans[k] != null || !!(this.own[k] && this.own[k].trim()); },
    // Ett spørsmål: tall med −/+ og et forslag i midten, eller knapper. Alle har «Skriv selv» for et eget svar.
    qHtml(d, q) {
      const k = d.id + '.' + q.id;
      const ownOn = !!this.ownOpen[k];
      let ctl;
      if (q.num) {
        const has = this.raw[k] != null && !ownOn;
        const v = has ? this.raw[k] : q.num.def;
        ctl = `<div class="kart-num${has ? '' : ' sugg'}">
            <button type="button" data-kart="num" data-k="${k}" data-d="-1" aria-label="Mindre">−</button>
            <label class="cyc-val"><input type="text" inputmode="decimal" autocomplete="off" data-kart-in="${k}" min="${q.num.min}" max="${q.num.max}" step="${q.num.step}" value="${String(v).replace('.', ',')}" aria-label="${esc(q.q)}"><span>${esc(q.num.unit)}</span></label>
            <button type="button" data-kart="num" data-k="${k}" data-d="1" aria-label="Mer">+</button></div>
          <p class="kart-hint small muted">${has ? '' : 'Forslag. Trykk − eller +, eller trykk på tallet hvis det stemmer.'}</p>`;
      } else {
        ctl = `<div class="kart-opts">${q.opts.map((o, v) => `<button type="button" data-kart="ans" data-k="${k}" data-v="${v}" aria-pressed="${!ownOn && this.ans[k] === v}">${esc(o)}</button>`).join('')}</div>`;
      }
      const first = q.elite && d.qs.find((x) => x.elite) === q;
      return `${first ? `<p class="kart-elite small"><b>${esc(tr('Du har en sterk grunnform.'))}</b> ${esc(tr('Noen spørsmål til skiller topp fra veldig god. Forskjellen er liten, men avgjør hvor mye og hvor hardt planen legger opp til.'))}</p>` : ''}<fieldset class="kart-q${q.elite ? ' elite' : ''}${this.done(k) ? ' done' : ''}" data-q="${k}"><legend>${esc(q.q)}</legend>${ctl}
        <div class="kart-ownrow"><button type="button" class="linkbtn" data-kart="own" data-k="${k}" aria-expanded="${ownOn}">${ownOn ? 'Velg fra forslagene' : 'Annet, skriv selv'}</button></div>
        ${ownOn ? `<input type="text" class="kart-own-in" data-kart-own="${k}" maxlength="300" placeholder="Skriv svaret ditt" value="${esc(this.own[k] || '')}">` : ''}</fieldset>`;
    },
    mark(k) {
      const f = $(`#kart-root [data-q="${k}"]`); if (f) f.classList.toggle('done', this.done(k));
      const d = PC.PROFILE[this.step - 1];
      const c = $('#kart-root .kart-count');
      if (d && c) { const qs = PC.profileQuestions(d, this.sex, this.ans); c.textContent = `${qs.filter((q) => this.done(d.id + '.' + q.id)).length} av ${qs.length} besvart`; }
    },
    // Etter et svar: rull rolig ned til neste spørsmål som mangler svar.
    nextQ(k) {
      const all = [...document.querySelectorAll('#kart-root .kart-q')];
      const i = all.findIndex((f) => f.dataset.q === k);
      const nx = all.slice(i + 1).find((f) => !f.classList.contains('done'));
      if (nx) setTimeout(() => nx.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }), 180);
    },
    setNum(k, v, keepInput) {
      const q = this.q(k); if (!q || !q.num) return;
      const n = q.num;
      const x = Math.min(n.max, Math.max(n.min, Math.round(Number(v) / n.step) * n.step));
      if (!Number.isFinite(x)) return;
      this.raw[k] = x; this.ans[k] = PC.profileNumIndex(q, x); delete this.own[k];
      { const rg = $(`#kart-root [data-kart-range="${k}"]`); if (rg && document.activeElement !== rg) rg.value = x; const sy = $(`#kart-root [data-kq-say="${k}"]`); if (sy) sy.innerHTML = this.sayHtml(k, q, x); }
      const f = $(`#kart-root [data-q="${k}"]`);
      if (f) {
        f.querySelector('.kart-num').classList.remove('sugg');
        const h = f.querySelector('.kart-hint'); if (h) h.textContent = '';
        const inp = f.querySelector('[data-kart-in]'); if (inp && !keepInput) inp.value = String(x).replace('.', ',');
      }
      this.mark(k);
    },
    open(only, isNew) {
      this.on = true; this.isNew = !!isNew;
      // Første gang: rask variant med åtte spørsmål. «Endre svarene» og ett område om gangen viser alt.
      this.quick = !only && !profileDone();
      this.only = typeof only === 'string' && (only === 'fokus' || PC.PROFILE.some((x) => x.id === only)) ? only : null;
      this.step = this.only === 'fokus' ? this.fStep() : this.only ? PC.PROFILE.findIndex((x) => x.id === this.only) + 1 : 0;
      { const f = PC.profileFocus(state.profile && state.profile.focus); this.focus = { str: f.str, end: f.end, inj: f.inj, note: f.note }; }
      this.ans = Object.assign({}, (state.profile && state.profile.answers) || {});
      this.raw = Object.assign({}, (state.profile && state.profile.raw) || {});
      this.own = Object.assign({}, (state.profile && state.profile.own) || {});
      this.ownOpen = {}; for (const k of Object.keys(this.own)) if (this.own[k]) this.ownOpen[k] = true;
      this.sex = state.athlete.sex || null; this.share = !!state.athlete.cycleShare;
      let r = $('#kart-root');
      if (!r) {
        r = document.createElement('div'); r.id = 'kart-root'; document.body.appendChild(r);
        r.innerHTML = '<div class="intro kart" role="dialog" aria-modal="true" aria-label="Kartlegging"></div>';
        r.addEventListener('click', (e) => { const b = e.target.closest('[data-kart]'); if (b) this.act(b.dataset.kart, b); });
        r.addEventListener('change', (e) => { if (e.target.name === 'kart-share') this.share = e.target.checked; });
        r.addEventListener('input', (e) => {
          const t = e.target;
          if (t.dataset.kartRange) {
            const k = t.dataset.kartRange; this.setNum(k, t.value);
            const q = this.q(k); const sy = $(`#kart-root [data-kq-say="${k}"]`); if (sy && q) sy.innerHTML = this.sayHtml(k, q, this.raw[k]);
            return;
          }
          if (t.dataset.kartIn && t.value !== '') { const e0 = PC.eliteOpen(this.ans); this.setNum(t.dataset.kartIn, t.value.replace(',', '.'), true); this.eliteCheck(e0); }
          if (t.dataset.kartOwn) {
            const k = t.dataset.kartOwn; this.own[k] = t.value; this.mark(k);
            // Et tall skrevet selv (f.eks. over det telleren går til) teller som tall.
            const q = this.q(k); const x = PC.ownNum(t.value);
            if (q && q.num) { const e0 = PC.eliteOpen(this.ans); if (x != null) { this.raw[k] = x; this.ans[k] = PC.profileNumIndex(q, x); } else { delete this.raw[k]; delete this.ans[k]; } this.eliteCheck(e0); }
          }
          if (t.hasAttribute('data-kart-fnote')) { this.focus.note = t.value; t.closest('.kart-q').classList.toggle('done', !!t.value.trim()); }
        });
        // Trykk på forslaget = «det stemmer».
        r.addEventListener('focusin', (e) => { const k = e.target.dataset && e.target.dataset.kartIn; if (k && this.raw[k] == null) this.setNum(k, e.target.value.replace(',', '.')); });
        r.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.kart-own-in, [data-kart-in], [data-kart-fnote]')) { e.preventDefault(); e.target.blur(); } });
      }
      if (this.quick) { this.qkeys = (this.sex ? [] : ['sex']).concat(PC.profileQuick(this.sex)); this.step = 0; }
      document.body.classList.add('intro-open');
      this.paint();
    },
    // Rask kartlegging: ett spørsmål per skjerm. Trykk på et svar går videre av seg selv.
    quickHtml() {
      const ks = this.qkeys; const i = this.step; const n = ks.length;
      if (i >= n) {
        const sum = PC.profileSummary(this.ans, { sex: this.sex, raw: this.raw, own: this.own, sessions: state.sessions, ref: today() });
        return `<div class="kart-body">
          <h2>${esc(tr('Profilen din er klar'))}</h2>
          ${this.ringHtml(sum)}
          <div class="kq-unlock">${[['scale', 'Kalorimålet er justert etter formen din'], ['calendar', 'Ukeplanen vet hvor hardt du tåler'], ['sun', 'Sjekk inn i morgen tidlig og få din første dagsform']].map(([g, t], j) => `<div style="--j:${j}"><span class="kq-ic">${glyph(g)}</span><span>${esc(tr(t))}</span></div>`).join('')}</div>
          ${this.sex === 'kvinne' ? `<label class="checkrow kart-share"><input type="checkbox" name="kart-share" ${this.share ? 'checked' : ''}>
            <span><b>Del syklusen med treneren min</b><small class="muted">Treneren ser fase, syklusdag og når neste mens kommer, så treningen kan tilpasses. Symptomer deles aldri. Kan slås av når som helst.</small></span></label>` : ''}
          <p class="small muted">${esc(tr('Vil du at rådene skal treffe enda bedre, kan du svare på flere spørsmål om hvert område under Oppfølging → Kartlegging. Dette er ikke en diagnose.'))}</p>
        </div>`;
      }
      const k = ks[i];
      const head = `<p class="kart-area"><span>${i + 1} ${esc(tr('av'))} ${n}</span>${i === 0 ? ` · <span>${esc(tr('Under ett minutt'))}</span>` : ''}</p>`;
      if (k === 'sex') {
        return `<div class="kart-body kart-quick">${head}<h2>${esc(tr('Er du'))}</h2>
          <div class="kart-opts col">${[['kvinne', 'Jente / kvinne'], ['mann', 'Gutt / mann']].map(([v, l]) => `<button type="button" data-kart="qsex" data-v="${v}" aria-pressed="${this.sex === v}">${esc(tr(l))}</button>`).join('')}</div>
          <p class="small muted">${esc(tr('Noen få spørsmål om søvn, energi, kropp og grunnform. Ingen riktige eller gale svar, og ingen andre ser dem uten at du deler.'))}</p></div>`;
      }
      const [did] = k.split('.'); const d = PC.PROFILE.find((x) => x.id === did); const q = this.q(k);
      const ctl = q.num ? this.qHtml(d, q).replace(/<legend>[\s\S]*?<\/legend>/, '').replace(/<p class="kart-hint[^>]*>[\s\S]*?<\/p>/, this.rangeHtml(k, q))
          + `<button type="button" class="linkbtn kart-skip" data-kart="qnext">${esc(tr('Hopp over'))}</button>`
        : `<div class="kart-opts col">${q.opts.map((o, v) => `<button type="button" data-kart="qans" data-k="${k}" data-v="${v}" aria-pressed="${this.ans[k] === v}">${esc(o)}</button>`).join('')}</div>`;
      return `<div class="kart-body kart-quick"><div class="kq-head"><span class="kq-ic">${glyph(DOM_GLYPH[did] || 'dot')}</span>${head.replace('</p>', ` · <span>${esc(d.label)}</span></p>`)}</div><h2>${esc(q.q)}</h2>
        ${QUICK_WHY[k] ? `<p class="kq-why">${esc(tr(QUICK_WHY[k]))}</p>` : ''}${ctl}
        ${i === 0 && this.sex ? `<p class="small muted">${esc(tr('Noen få spørsmål om søvn, energi, kropp og grunnform. Ingen riktige eller gale svar, og ingen andre ser dem uten at du deler.'))}</p>` : ''}</div>`;
    },
    rangeHtml(k, q) {
      const n = q.num; const v = this.raw[k] != null ? this.raw[k] : n.def;
      const hi = Math.min(n.max, Math.max(n.cut[0] * 2, n.cut[1] * 2, n.def * 2, 10));
      return `<input type="range" class="kart-range" data-kart-range="${k}" min="${n.min}" max="${hi}" step="${n.step}" value="${Math.min(v, hi)}" aria-label="${esc(q.q)}">
        <p class="kq-say" data-kq-say="${k}">${this.sayHtml(k, q, v)}</p>`;
    },
    sayHtml(k, q, v) {
      const ix = PC.profileNumIndex(q, v); if (ix == null) return '';
      const [t, c] = NUM_SAY[ix];
      return `<span class="kq-dot ${c}"></span>${esc(tr(t))}`;
    },
    // Sju områder som en ring: grønt bra, gult følg med, rødt ta tak i, grått ikke svart.
    ringHtml(sum) {
      const D = sum.domains; const n = D.length; const R = 52; const C = 2 * Math.PI * R; const gap = 4; const seg = C / n - gap;
      const col = { ok: 'var(--green)', gul: 'var(--accent)', rod: 'var(--red)' };
      const good = D.filter((x) => x.level === 'ok').length;
      return `<div class="kq-ring"><svg viewBox="0 0 128 128" aria-hidden="true">${D.map((x, j) => `<circle cx="64" cy="64" r="${R}" fill="none" stroke="${col[x.level] || 'var(--surface-2)'}" stroke-width="12" stroke-linecap="butt"
          stroke-dasharray="${seg.toFixed(1)} ${(C - seg).toFixed(1)}" stroke-dashoffset="${(-j * (seg + gap)).toFixed(1)}" transform="rotate(-90 64 64)" style="--j:${j}"/>`).join('')}</svg>
          <div class="kq-rc"><b>${good}</b><span>${esc(tr('av'))} ${n} ${esc(tr('bra'))}</span></div></div>
        <div class="kq-legend">${D.map((x) => `<span><i style="background:${col[x.level] || 'var(--surface-2)'}"></i>${esc(tr(x.label))}</span>`).join('')}</div>`;
    },
    paintQuick() {
      const box = $('#kart-root .kart'); if (!box) return;
      const n = this.qkeys.length; const i = this.step; const end = i >= n;
      const k = this.qkeys[i]; const q = k && k !== 'sex' ? this.q(k) : null;
      const pct = Math.round((Math.min(i, n) / n) * 100);
      box.innerHTML = `
        <div class="intro-top"><div class="kart-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(tr('Fremdrift'))}"><i style="width:${pct}%"></i></div>
          ${end ? '' : `<button type="button" class="btn small ghost" data-kart="later">${esc(tr('Senere'))}</button>`}</div>
        <div class="kart-scroll">${this.quickHtml()}</div>
        <div class="intro-foot">
          ${i > 0 ? `<button type="button" class="btn ghost" data-kart="qprev">${esc(tr('Tilbake'))}</button>` : ''}
          ${end ? `<button type="button" class="btn" data-kart="save">${esc(tr('Ferdig'))}</button>`
            : q && q.num ? `<button type="button" class="btn" data-kart="qnext" data-accept="1">${esc(tr('Neste'))}</button>`
            : `<button type="button" class="btn ghost" data-kart="qnext">${esc(tr('Hopp over'))}</button>`}
        </div>`;
      const sc = box.querySelector('.kart-scroll'); if (sc) sc.scrollTop = 0;
    },
    paint(keepScroll) {
      if (this.quick) { this.paintQuick(); return; }
      const box = $('#kart-root .kart'); if (!box) return;
      const n = this.steps(); const i = this.step;
      const pct = Math.round((i / (n - 1)) * 100);
      let body = '';
      if (i === 0) {
        body = `<div class="intro-body"><div class="intro-ic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6M10 2.5h4"/><rect x="5" y="4" width="14" height="17.5" rx="2.5"/><path d="M8.5 10l1.5 1.5 3-3M8.5 16l1.5 1.5 3-3M15 11h1.5M15 17h1.5"/></svg></div>
          <h2>Bli kjent med deg</h2>
          <p>Noen enkle spørsmål om hvordan du har det, kroppen, mat, søvn og energi. Det tar rundt tre minutter.</p>
          <p class="small">Det finnes ingen riktige eller gale svar. Svar det som passer best nå. Hopper du over et spørsmål, går det fint.</p>
          ${this.sex ? '' : `<div class="kart-sex"><span class="small muted">Er du</span><div class="seg" role="group" aria-label="Kjønn">
            <button type="button" data-kart="sex" data-v="kvinne" aria-pressed="${this.sex === 'kvinne'}">Jente / kvinne</button>
            <button type="button" data-kart="sex" data-v="mann" aria-pressed="${this.sex === 'mann'}">Gutt / mann</button></div></div>`}
        </div>`;
      } else if (i === this.fStep()) {
        body = this.focusHtml();
      } else if (i <= PC.PROFILE.length) {
        const d = PC.PROFILE[i - 1];
        const qs = PC.profileQuestions(d, this.sex, this.ans);
        body = `<div class="kart-body">
          <p class="kart-area">${this.isNew ? '<span class="pill pro">Ny del</span> · ' : this.only ? '' : `<span>Del ${i} av ${PC.PROFILE.length + 1}</span> · `}<span>${esc(d.area)}</span></p>
          <h2>${esc(d.label)}</h2>
          ${this.isNew ? `<p class="kart-new">${esc(tr('Vi har lagt til fire korte spørsmål i kartleggingen. Svarene gjør kalorimålet og rådene dine riktigere. Det tar under ett minutt.'))}</p>` : ''}
          <p class="muted">${esc(d.intro)} <span class="kart-count">${qs.filter((q) => this.done(d.id + '.' + q.id)).length} av ${qs.length} besvart</span></p>
          ${qs.map((q) => this.qHtml(d, q)).join('')}
        </div>`;
      } else {
        const sum = PC.profileSummary(this.ans, { sex: this.sex, raw: this.raw, own: this.own, sessions: state.sessions, ref: today() });
        body = `<div class="kart-body">
          <h2>Takk!</h2>
          <p class="muted">Slik ser det ut nå. Rådene finner du under Oppfølging → Kartlegging, og du kan endre svarene når du vil.</p>
          <div class="kart-sum">${sum.domains.map((x) => `<div class="kart-row"><span>${esc(x.label)}</span>${levelPill(x.level)}</div>`).join('')}</div>
          ${focusListHtml(this.focus)}
          ${this.sex === 'kvinne' ? `<label class="checkrow kart-share"><input type="checkbox" name="kart-share" ${this.share ? 'checked' : ''}>
            <span><b>Del syklusen med treneren min</b><small class="muted">Treneren ser fase, syklusdag og når neste mens kommer, så treningen kan tilpasses. Symptomer deles aldri. Kan slås av når som helst.</small></span></label>` : ''}
          <p class="small muted">Treneren din ser vurderingen når dere er koblet, så hen kan hjelpe deg bedre. Dette er ikke en diagnose. Er du bekymret for noe, snakk med lege eller helsesykepleier.</p>
        </div>`;
      }
      const last = i === n - 1 || !!this.only;
      box.innerHTML = `
        <div class="intro-top"><div class="kart-bar"${this.only ? ' style="visibility:hidden"' : ''} role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Fremdrift"><i style="width:${pct}%"></i></div>
          ${last ? '' : '<button type="button" class="btn small ghost" data-kart="later">Senere</button>'}</div>
        <div class="kart-scroll">${body}</div>
        <div class="intro-foot">
          ${this.only ? `<button type="button" class="btn ghost" data-kart="later">${this.isNew ? 'Senere' : 'Avbryt'}</button>` : i > 0 ? '<button type="button" class="btn ghost" data-kart="prev">Tilbake</button>' : ''}
          <button type="button" class="btn" data-kart="${last ? 'save' : 'next'}">${this.only ? 'Lagre' : last ? 'Ferdig' : i === 0 ? 'Start' : 'Neste'}</button>
        </div>`;
      if (!keepScroll) { const sc = box.querySelector('.kart-scroll'); if (sc) sc.scrollTop = 0; }
    },
    // Toppspørsmålene i Grunnform kommer fram når svarene er på høyeste nivå. Tegn delen på nytt når det endrer seg.
    eliteCheck(before) {
      if (PC.eliteOpen(this.ans) === before) return;
      const d = PC.PROFILE[this.step - 1];
      if (d && d.id === 'form') { this.paint(true); if (PC.eliteOpen(this.ans)) setTimeout(() => { const f = $('#kart-root .kart-q.elite'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 200); }
    },
    act(a, b) {
      const e0 = PC.eliteOpen(this.ans);
      const r = this.act0(a, b);
      if (a === 'ans' || a === 'num') this.eliteCheck(e0);
      return r;
    },
    act0(a, b) {
      if (a === 'qsex') { this.sex = b.dataset.v; this.qkeys = ['sex'].concat(PC.profileQuick(this.sex)); b.setAttribute('aria-pressed', 'true'); setTimeout(() => { this.step = 1; this.paint(); }, 200); return; }
      if (a === 'qans') {
        const k = b.dataset.k; this.ans[k] = Number(b.dataset.v); delete this.own[k]; delete this.raw[k];
        b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        clearTimeout(this.qT); this.qT = setTimeout(() => { this.step++; this.paint(); }, 220); return;
      }
      if (a === 'qnext') {
        // «Neste» på et tallspørsmål godtar tallet som står (forslaget). «Hopp over» lar det stå tomt.
        const k = this.qkeys[this.step]; const q = k && k !== 'sex' ? this.q(k) : null;
        if (b.dataset.accept && q && q.num && this.raw[k] == null && !(this.own[k] || '').trim()) { const inp = $(`#kart-root [data-kart-in="${k}"]`); this.setNum(k, inp ? inp.value.replace(',', '.') : q.num.def); }
        this.step++; this.paint(); return;
      }
      if (a === 'qprev') { this.step = Math.max(0, this.step - 1); this.paint(); return; }
      if (a === 'ans') {
        const k = b.dataset.k; const v = Number(b.dataset.v);
        if (this.ownOpen[k]) { delete this.ownOpen[k]; delete this.own[k]; }
        if (this.ans[k] === v) delete this.ans[k]; else this.ans[k] = v;
        const f = b.closest('.kart-q');
        if (f && f.querySelector('.kart-own-in')) { this.paint(true); return; }
        b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(this.ans[k] === Number(x.dataset.v))));
        this.mark(k);
        if (this.ans[k] != null) this.nextQ(k);
        return;
      }
      if (a === 'num') {
        const k = b.dataset.k; const q = this.q(k); if (!q) return;
        if (this.ownOpen[k]) { delete this.ownOpen[k]; delete this.own[k]; this.raw[k] = q.num.def; this.ans[k] = PC.profileNumIndex(q, q.num.def); this.paint(true); return; }
        const cur = this.raw[k] != null ? this.raw[k] : q.num.def;
        this.setNum(k, cur + Number(b.dataset.d) * q.num.step);
        return;
      }
      if (a === 'own') {
        const k = b.dataset.k;
        if (this.ownOpen[k]) { delete this.ownOpen[k]; delete this.own[k]; }
        else { this.ownOpen[k] = true; delete this.ans[k]; delete this.raw[k]; }
        this.paint(true);
        if (this.ownOpen[k]) setTimeout(() => { const i = $(`#kart-root [data-kart-own="${k}"]`); if (i) i.focus(); }, 40);
        return;
      }
      if (a === 'sex') { this.sex = b.dataset.v; this.paint(true); return; }
      if (a === 'fx') {
        const L = this.focus[b.dataset.g]; const k = b.dataset.k;
        const j = L.indexOf(k); if (j >= 0) L.splice(j, 1); else L.push(k);
        b.setAttribute('aria-pressed', String(j < 0));
        b.closest('.kart-q').classList.toggle('done', L.length > 0);
        const c = $('#kart-root .kart-count'); const n = this.focus.str.length + this.focus.end.length + this.focus.inj.length;
        if (c) c.textContent = n ? `${n} ${tr('valgt')}` : '';
        return;
      }
      if (a === 'next') {
        // Et eget svar må skrives før vi går videre, ellers blir det borte.
        const empty = Object.keys(this.ownOpen).find((k) => this.ownOpen[k] && !(this.own[k] || '').trim() && $(`#kart-root [data-kart-own="${k}"]`));
        if (empty) { toast('Skriv svaret ditt, eller velg et av forslagene', true); const i = $(`#kart-root [data-kart-own="${empty}"]`); i.focus(); return; }
        this.step = Math.min(this.step + 1, this.steps() - 1); this.paint(); return;
      }
      if (a === 'prev') { this.step = Math.max(this.step - 1, 0); this.paint(); return; }
      if (a === 'later') {
        if (this.only && this.isNew) localStorage.setItem(this.askKey(this.only), String(Date.now()));
        const quiet = this.only && !this.isNew;
        this.close(); if (!quiet) toast(this.only ? 'Vi spør igjen om noen dager. Du finner den under Oppfølging → Kartlegging.' : 'Du finner kartleggingen under Oppfølging'); render(); return;
      }
      if (a === 'save') this.save();
    },
    save() {
      const answers = {};
      const raw = {}; const own = {};
      for (const [k, v] of Object.entries(this.ans)) if (Number.isInteger(v) && v >= 0 && v < 6) answers[k] = v;
      for (const [k, v] of Object.entries(this.raw)) { const q = this.q(k); if (q && q.num && Number.isFinite(v) && answers[k] != null) raw[k] = v; }
      for (const [k, v] of Object.entries(this.own)) {
        const t = String(v || '').trim().slice(0, 300); const q = this.q(k); if (!t || !q) continue;
        const x = q.num ? PC.ownNum(t) : null;
        // Rent tall («200», «200 stk»): lagres som tall. Ellers som eget svar, med tallet i tillegg hvis det finnes.
        if (x != null && /^\D{0,6}\d+([.,]\d+)?\s*[a-zæøå.]{0,8}$/i.test(t)) { raw[k] = x; answers[k] = PC.profileNumIndex(q, x); continue; }
        own[k] = t; delete answers[k]; delete raw[k];
        if (x != null) { raw[k] = x; answers[k] = PC.profileNumIndex(q, x); }
      }
      const fo = PC.profileFocus(this.focus);
      state.profile = { v: 2, answers, raw, own, focus: { str: fo.str, end: fo.end, inj: fo.inj, note: fo.note }, at: today() };
      if (this.sex && !state.athlete.sex) state.athlete.sex = this.sex;
      if (state.athlete.sex === 'kvinne') state.athlete.cycleShare = this.share;
      touch();
      const part = this.only;
      this.close();
      toast(!this.isNew && part ? 'Lagret' : part === 'form' ? 'Takk! Kalorimålet ditt tar nå hensyn til grunnformen.' : part === 'fokus' ? (fo.any ? 'Takk! Ukeplanen tar nå hensyn til dette.' : 'Lagret') : 'Kartleggingen er lagret');
      if (part) { render(); return; }
      if (state.athlete.sex === 'kvinne' && this.share && !cycleOn()) { render(); openSheet(answers['hormon.mens'] === 5 ? 'meno-setup' : 'cycle-setup'); return; }
      render();
    },
    close() {
      this.on = false; this.only = null;
      const r = $('#kart-root'); if (r) r.remove();
      document.body.classList.remove('intro-open');
    },
  };

  // Grunnformnivå: topp, veldig god, god, lav. Mellom topp og veldig god vises hva som mangler.
  const FIT_TXT = { topp: ['Topp grunnform', 'ok'], god: ['Veldig god grunnform', 'ok'], middels: ['God grunnform, på vei', 'gul'], lav: ['Mye å gå på', 'gul'] };
  // Topp deles i to sjikt, så det går an å se hvor du ligger og hva som løfter deg.
  function fitTierHtml(fit) {
    const top = fit.top; const n = top.hits.length;
    const up = fit.tier === 'ovre';
    const bar = `<div class="kart-tier" role="img" aria-label="${esc(tr('Topp grunnform'))}: ${esc(tr(up ? 'øvre sjikt' : 'nedre sjikt'))}">
      <span class="${up ? '' : 'on'}">${esc(tr('Nedre sjikt'))}<small>6–7 ${esc(tr('tegn'))}</small></span>
      <span class="${up ? 'on' : ''}">${esc(tr('Øvre sjikt'))}<small>8–9 ${esc(tr('tegn'))}${esc(tr(', med logg'))}</small></span></div>`;
    const why = up
      ? `<p class="small muted">${esc(tr('Du er i øvre sjikt. Hold kontinuiteten, og bruk planen til å finslipe kvaliteten på de harde øktene.'))}</p>`
      : `<p class="small muted">${esc(tr('Du har'))} ${n} ${esc(tr('av 9 tegn.'))} ${esc(tr(n >= 8 ? 'Loggen må bekrefte mengden for øvre sjikt.' : 'Øvre sjikt krever minst 8, og at loggen bekrefter mengden.'))}</p>`;
    const nx = (top.next || []).slice(0, up ? 1 : 3);
    const list = nx.length ? `<p class="small muted">${esc(tr(up ? 'Det siste tegnet' : 'Fokus for øvre sjikt'))}:</p><ul class="kart-next">${nx.map((x) => `<li><b>${esc(tr(x.label))}</b><span>${esc(tr(x.tip))}</span></li>`).join('')}</ul>` : '';
    return `${bar}${why}${list}<p class="small muted">${esc(tr('Planen legger opp til flere økter og mer kvalitet, med ekstra vekt på restitusjon.'))}</p>`;
  }
  function fitLevelHtml(fit) {
    if (!fit || !fit.level) return '';
    const t = FIT_TXT[fit.level];
    const top = fit.top;
    return `<div class="kart-fit"><span class="pill lv-${t[1]}">${esc(tr(t[0]))}</span>
      ${fit.level === 'topp' ? fitTierHtml(fit) : ''}
      ${fit.level === 'god' && top ? `<p class="small muted">${esc(tr('Topp krever minst'))} ${top.need} ${esc(tr('av'))} ${top.hits.length + top.missing.length} ${esc(tr('tegn. Du har'))} ${top.hits.length}.</p>
        ${(top.next || []).length ? `<p class="small muted">${esc(tr('Mangler for topp'))}:</p><ul class="kart-next">${top.next.slice(0, 3).map((x) => `<li><b>${esc(tr(x.label))}</b><span>${esc(tr(x.tip))}</span></li>`).join('')}</ul>` : ''}` : ''}</div>`;
  }

  // Fokusområdene fra kartleggingen, gruppert. Tom streng når ingenting er valgt.
  function focusListHtml(focus) {
    const L = PC.focusList(focus); const note = PC.profileFocus(focus).note;
    if (!L.length && !note) return '';
    const grp = ['skade', 'styrke', 'utholdenhet'].map((g) => [g, L.filter((x) => x.kind === g)]).filter(([, a]) => a.length);
    return `<div class="kart-fl">${grp.map(([g, a]) => `<div class="kart-fg"><span class="small muted">${esc(tr(PC.FOCUS_KIND[g]))}</span>
      <div class="kart-fp">${a.map((x) => `<span class="pill${g === 'skade' ? ' warn' : ''}">${esc(tr(x.name))}</span>`).join('')}</div></div>`).join('')}
      ${note ? `<p class="small kart-det">«${esc(note)}»</p>` : ''}</div>`;
  }

  function profileCardHtml() {
    if (isFollower()) return '';
    if (!profileDone()) {
      // Inngangen til kartleggingen: kort, visuell og lett å si ja til.
      const areas = [['sovn', 'Søvn'], ['energi', 'Energi'], ['hode', 'Hode'], ['kropp', 'Kropp'], ['form', 'Form'], ['mage', 'Mat'], ['hormon', 'Hormon']];
      return `<section class="card kh">
        <span class="kh-glow" aria-hidden="true"></span>
        <span class="kh-eye">${glyph('clock')}${esc(tr('Under ett minutt'))}</span>
        <h3>${esc(tr('Hvordan har du det egentlig?'))}</h3>
        <p>${esc(tr('Noen raske trykk om søvn, energi, kropp og mat. Du får en profil med råd som passer deg.'))}</p>
        <div class="kh-orbs" aria-hidden="true">${areas.map(([k, l], i) => `<span style="--i:${i}"><i>${glyph(DOM_GLYPH[k])}</i><small>${esc(tr(l))}</small></span>`).join('')}</div>
        <button class="kh-go" data-action="kart-start">${esc(tr('Lag profilen min'))}${glyph('right', 'kh-arrow')}</button></section>`;
    }
    const sum = profileSum();
    return `<button class="card tap kart-mini" data-sub="kartlegging"><span style="flex:1;min-width:0"><b>Kartlegging</b>
        <span class="kart-dots" aria-hidden="true">${sum.domains.map((d) => `<i class="lv-${d.level || 'na'}"></i>`).join('')}</span>
        <span class="muted small">${sum.attention ? `${sum.attention} ${sum.attention === 1 ? 'område' : 'områder'} å ta tak i` : 'Se rådene dine'}</span></span><span class="chev">›</span></button>`;
  }

  // Det viktigste rådet fra kartleggingen, til Hjem.
  function profileFocusHtml() {
    if (isFollower() || !profileDone()) return '';
    const sum = profileSum();
    const d = sum.domains.find((x) => x.level === 'rod') || sum.domains.find((x) => x.level === 'gul');
    if (!d) return '';
    return `<button class="card tap kart-focus" data-go="innsjekk" data-sub="kartlegging"><span class="pill ${LEVEL[d.level][1]}">${esc(d.label)}</span>
      <span class="small">${esc(d.tip)}</span></button>`;
  }

  function viewKartlegging() {
    const head = subHead('Kartlegging');
    if (!profileDone()) return `${head}${profileCardHtml()}`;
    const sum = profileSum();
    return `${head}
      <p class="muted small" style="margin-top:0">Svart ${esc(shortDate(state.profile.at, { day: 'numeric', month: 'long', year: 'numeric' }))}. Fargen viser hvor du står nå, og rådet sier hva du kan gjøre.</p>
      ${sum.domains.map((d) => `<section class="card kart-dom lv-${d.level || 'na'}"><div class="row"><h3 style="margin:0">${esc(d.label)}</h3>${levelPill(d.level)}</div>
        <p class="small" style="margin:8px 0 0">${esc(d.tip || 'Ikke svart ennå.')}</p>
        ${d.id === 'form' ? fitLevelHtml(d.fitness) : ''}
        ${PC.profileDetails(state.profile.answers, state.profile.raw, state.profile.own, { sex: state.athlete.sex }).filter((x) => x.domain === d.id && x.own).map((x) => `<p class="small kart-det"><span class="muted">${esc(x.q)}</span> «${esc(x.a)}»</p>`).join('')}
        ${(() => { const left = PC.profileQuestions(PC.PROFILE.find((x) => x.id === d.id), state.athlete.sex || null).length - d.answered; return left > 0 ? `<button type="button" class="linkbtn kart-more" data-action="kart-dom" data-id="${d.id}">${esc(tr(d.answered ? `Svar på ${left} spørsmål til` : `Svar på ${left} korte spørsmål`))} ›</button>` : ''; })()}</section>`).join('')}
      <section class="card kart-dom kart-fokus"><div class="row"><h3 style="margin:0">${esc(tr('Planlegging'))}</h3><button type="button" class="linkbtn" data-action="kart-fokus">${esc(tr('Endre'))}</button></div>
        ${focusListHtml(state.profile.focus) || `<p class="small" style="margin:8px 0 0">${esc(tr('Ingen områder valgt. Velg hva du vil styrke og hvilke skader du har hatt, så legger ukeplanen inn forebygging.'))}</p>`}</section>
      <button class="btn block" data-action="kart-start" style="margin-top:8px">Endre svarene</button>
      ${state.athlete.sex === 'kvinne' ? `<div class="list" style="margin-top:14px"><label class="setting"><span>Del syklusen med treneren min</span><input type="checkbox" class="switch" data-cycle-share ${state.athlete.cycleShare ? 'checked' : ''}></label></div>` : ''}
      <p class="muted small" style="margin-top:14px">Treneren din ser vurderingen når dere er koblet. Dette er ikke en diagnose. Er du bekymret for noe, snakk med lege eller helsesykepleier.</p>`;
  }

  // Til utøverprofilen hos treneren.
  function coachProfileHtml(s, ref) {
    const p = s.profile;
    if (!p) return `<h2>Kartlegging</h2><section class="card"><p class="muted small" style="margin:0">Utøveren har ikke svart på kartleggingen ennå.</p></section>`;
    return `<h2>Kartlegging</h2><section class="card">
      <p class="muted small" style="margin:0 0 8px">Svart ${esc(shortDate(p.at, { day: 'numeric', month: 'long' }))}.</p>
      ${p.flags && p.flags.length ? `<div class="kart-flags">${p.flags.map((f) => `<p class="small"><b>Ta opp:</b> ${esc(f.text)}</p>`).join('')}</div>` : ''}
      ${p.domains.map((d) => `<div class="kart-crow"><div class="row"><b class="small">${esc(d.label)}</b>${levelPill(d.level)}</div>
        ${d.level && d.level !== 'ok' ? `<p class="small muted" style="margin:4px 0 0">${esc(d.coach)}</p>` : ''}
        ${(p.details || []).filter((x) => x.domain === d.id && (x.own || /\d/.test(x.a))).map((x) => `<p class="small kart-det"><span class="muted">${esc(x.q)}</span> ${x.own ? '«' + esc(x.a) + '»' : esc(x.a)}</p>`).join('')}</div>`).join('')}
      ${p.fitness && p.fitness.level ? `<div class="kart-crow"><b class="small">${esc(tr('Grunnform'))}</b>${fitLevelHtml(p.fitness)}</div>` : ''}
      ${p.focus ? `<div class="kart-crow"><b class="small">${esc(tr('Bør tas med i planleggingen'))}</b>${focusListHtml(p.focus)}</div>` : ''}
      ${p.attention ? `<button class="btn block ghost" ${ref('profile', 'Kartlegging')} style="margin-top:10px">Snakk om kartleggingen</button>` : ''}</section>`;
  }

  function coachCycleHtml(s) {
    const c = s.cycle;
    if (!c) return '';
    if (c.meno) return `<h2>Overgangsalder</h2><section class="card"><b>${esc(tr(c.label))}</b>${c.age ? `<span class="muted small"> · ${c.age} ${esc(tr('år'))}</span>` : ''}
      ${c.hrt ? '<p class="small muted" style="margin:6px 0 0">Bruker hormonbehandling.</p>' : ''}
      <p class="small" style="margin:8px 0 0">${esc(tr(c.guide))}</p>
      <p class="small" style="margin:8px 0 0">${esc(tr(c.coach))}</p>
      <p class="muted small" style="margin:6px 0 0">Delt av utøveren. Symptomer deles ikke.</p></section>`;
    if (c.none) return `<h2>Syklus</h2><section class="card"><p class="muted small" style="margin:0">Deles med deg, men ingen mens er logget ennå.</p></section>`;
    return `<h2>Syklus</h2><section class="card"><div class="row"><b>Dag ${c.day} · ${esc(tr(c.label))}</b>
      <span class="muted small">${c.daysToNext > 0 ? `Neste mens om ${c.daysToNext} ${c.daysToNext === 1 ? 'dag' : 'dager'}` : c.daysToNext === 0 ? 'Mensen ventes i dag' : 'Mensen er forsinket'}</span></div>
      ${c.hormonal ? '<p class="small muted" style="margin:6px 0 0">Bruker hormonell prevensjon, så fasene er mindre forutsigbare.</p>' : c.guide ? `<p class="small" style="margin:8px 0 0">${esc(c.guide)}</p>` : ''}
      <p class="muted small" style="margin:6px 0 0">Delt av utøveren. Symptomer deles ikke.</p></section>`;
  }

