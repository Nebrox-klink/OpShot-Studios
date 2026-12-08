  // ---------- Hopptest med video ----------
  // Måler flytiden mellom avsats og landing i videoen. Hopphøyde = g · t² / 8 (flytidsmetoden).
  // Avsats og landing finnes automatisk ved å følge endringen i bildet rundt føttene; brukeren kan finjustere bilde for bilde.
  const Jump = { url: null, test: 'cmj', fps: 0, slow: 1, frames: null, t0: null, t1: null, roi: null, busy: false, cancel: false,
    open(test) {
      this.reset(); this.test = PC.TESTS[test] ? test : 'cmj';
      let root = $('#jv-root');
      if (!root) { root = document.createElement('div'); root.id = 'jv-root'; document.body.appendChild(root); }
      root.innerHTML = `<div class="sheet-backdrop ex-layer" data-jv-close-backdrop><div class="sheet jv" role="dialog" aria-modal="true" aria-label="${esc(tr('Mål hopp med video'))}">
        <div class="grab"></div><div class="sheet-head"><h3>${esc(tr('Mål hopp med video'))}</h3><button class="iconbtn" data-action="jv-close" aria-label="${esc(tr('Lukk'))}">${glyph('close')}</button></div>
        <div id="jv-body">${this.guideHtml()}</div></div></div>`;
    },
    close() { this.cancel = true; this.reset(); const r = $('#jv-root'); if (r) r.innerHTML = ''; },
    reset() { if (this.url) URL.revokeObjectURL(this.url); this.url = null; this.frames = null; this.t0 = this.t1 = null; this.roi = null; this.fps = 0; this.slow = 1; this.busy = false; },
    guideHtml() {
      const steps = [
        ['Still mobilen stødig', 'På gulvet eller et stativ, 2–3 meter unna. Kameraet i ankelhøyde, helt i ro.'],
        ['Hele føttene i bildet', 'Film fra siden. Gulvet og begge føttene må synes hele tiden, også i lufta.'],
        ['Sakte film gir best presisjon', 'Velg sakte film (120 eller 240 bilder i sekundet) hvis mobilen har det. Vanlig video (30–60) går også, men er mindre presis.'],
        ['Hopp riktig', 'Hendene på hoftene. Land på samme sted med strake bein, som du tok av. Ikke trekk knærne opp.'],
        ['Godt lys', 'Jevnt lys og en rolig bakgrunn bak føttene.'],
      ];
      return `<div class="jv-ill">${this.illustration()}</div>
        <ol class="jv-steps">${steps.map(([h, t], i) => `<li><span>${i + 1}</span><div><b>${esc(tr(h))}</b><small>${esc(tr(t))}</small></div></li>`).join('')}</ol>
        <div class="jv-pick">
          <label class="btn block">${glyph('video', 'inl')} ${esc(tr('Film hoppet'))}<input type="file" accept="video/*" capture="environment" data-jv-file hidden></label>
          <label class="btn block ghost">${esc(tr('Velg video fra galleriet'))}<input type="file" accept="video/*" data-jv-file hidden></label>
        </div>
        <p class="tiny muted">${esc(tr('Videoen behandles bare på mobilen din og lastes ikke opp.'))}</p>`;
    },
    illustration() {
      // Mobil på gulvet til venstre, utøver i lufta til høyre, målepil for avstand.
      return `<svg viewBox="0 0 320 150" role="img" aria-label="${esc(tr('Mobilen står på gulvet 2–3 meter fra utøveren'))}">
        <line x1="10" y1="128" x2="310" y2="128" stroke="currentColor" stroke-width="2" opacity=".35"/>
        <rect x="22" y="96" width="18" height="32" rx="4" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
        <circle cx="31" cy="103" r="3" fill="var(--accent)"/>
        <path d="M44 106 L230 70 M44 106 L230 140" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"/>
        <g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="232" cy="26" r="9" stroke-width="4"/>
          <path d="M232 37 L232 72"/><path d="M232 46 L220 58 L230 66"/><path d="M232 46 L244 58 L234 66"/>
          <path d="M232 72 L228 104 L229 110"/><path d="M232 72 L237 104 L238 110"/>
        </g>
        <path d="M222 118 L246 118" stroke="var(--accent)" stroke-width="2"/><path d="M234 112 L234 124" stroke="var(--accent)" stroke-width="2" opacity=".5"/>
        <path d="M48 142 L222 142" stroke="currentColor" stroke-width="1.5" marker-start="url(#jva)" marker-end="url(#jva)" opacity=".6"/>
        <defs><marker id="jva" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="currentColor"/></marker></defs>
        <text x="135" y="138" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">2–3 m</text>
        <text x="31" y="90" text-anchor="middle" font-size="10" fill="var(--accent)">${esc(tr('Ankelhøyde'))}</text>
      </svg>`;
    },
    async file(f) {
      if (!f) return;
      this.reset(); this.cancel = false;
      this.url = URL.createObjectURL(f);
      const body = $('#jv-body'); if (!body) return;
      body.innerHTML = `<div class="jv-stage"><video id="jv-v" playsinline muted preload="auto" src="${this.url}"></video><canvas id="jv-ov"></canvas></div>
        <p class="small jv-hint" id="jv-hint">${esc(tr('Laster videoen …'))}</p><div id="jv-ctl"></div>`;
      const v = $('#jv-v');
      try {
        await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('video')); setTimeout(() => rej(new Error('tid')), 15000); });
      } catch (e) { $('#jv-hint').textContent = tr('Fikk ikke åpnet videoen. Prøv å filme på nytt.'); return; }
      this.fps = await this.detectFps(v);
      await this.seek(v, Math.min(0.1, v.duration / 2));
      this.drawRoi();
      $('#jv-hint').textContent = tr('Trykk på føttene i bildet, så finner appen avsatsen og landingen.');
      $('#jv-ctl').innerHTML = this.fpsHtml() + `<button class="btn block" data-action="jv-run">${esc(tr('Finn hoppet automatisk'))}</button>`;
      $('#jv-ov').onclick = (e) => {
        const r = e.target.getBoundingClientRect(); const vw = this.view; if (!vw) return;
        const cx = (e.clientX - r.left) / r.width * vw.cw, cy = (e.clientY - r.top) / r.height * vw.ch;
        this.roi = { x: (cx - vw.ox) / vw.s / v.videoWidth, y: (cy - vw.oy) / vw.s / v.videoHeight };
        this.drawRoi();
      };
    },
    fpsHtml() {
      const opts = [30, 60, 120, 240];
      return `<div class="jv-fps"><small>${esc(tr('Bilder i sekundet'))}${this.fps ? ` · ${esc(tr('funnet'))} ${this.fps}` : ''}</small>
        <div class="seg">${opts.map((n) => `<button type="button" data-action="jv-fps" data-id="${n}" aria-pressed="${this.fps === n}">${n}</button>`).join('')}</div></div>`;
    },
    // Finner bildefrekvensen ved å spille av et øyeblikk og se på tidsstemplene til hvert bilde.
    detectFps(v) {
      return new Promise((res) => {
        if (!v.requestVideoFrameCallback) { res(30); return; }
        const ts = []; let done = false;
        const fin = () => { if (done) return; done = true; v.pause();
          const d = []; for (let i = 1; i < ts.length; i++) { const x = ts[i] - ts[i - 1]; if (x > 0.0005) d.push(x); }
          d.sort((a, b) => a - b);
          const med = d.length ? d[Math.floor(d.length / 2)] : 1 / 30;
          const raw = 1 / med; const near = [30, 60, 120, 240].reduce((a, b) => Math.abs(b - raw) < Math.abs(a - raw) ? b : a);
          res(near);
        };
        const cb = (now, m) => { ts.push(m.mediaTime); if (ts.length > 14) fin(); else v.requestVideoFrameCallback(cb); };
        v.requestVideoFrameCallback(cb);
        v.playbackRate = 0.5; v.play().catch(fin);
        setTimeout(fin, 2500);
      });
    },
    seek(v, t) {
      return new Promise((res) => {
        const done = () => { v.removeEventListener('seeked', done); res(); };
        v.addEventListener('seeked', done); v.currentTime = Math.max(0, Math.min(v.duration - 0.001, t));
        setTimeout(done, 1500);
      });
    },
    roiBox(w, h) {
      const r = this.roi || { x: 0.5, y: 0.85 };
      const bw = w * 0.36, bh = h * 0.12;
      return { x: Math.max(0, Math.min(w - bw, r.x * w - bw / 2)), y: Math.max(0, Math.min(h - bh, r.y * h - bh * 0.6)), w: bw, h: bh };
    },
    drawRoi(mark) {
      const v = $('#jv-v'), c = $('#jv-ov'); if (!v || !c) return;
      c.width = c.clientWidth * 2; c.height = c.clientHeight * 2;
      const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
      // Videoen vises med object-fit: contain; regn ut hvor bildet ligger.
      const s = Math.min(c.width / v.videoWidth, c.height / v.videoHeight), ow = v.videoWidth * s, oh = v.videoHeight * s, ox = (c.width - ow) / 2, oy = (c.height - oh) / 2;
      this.view = { s, ox, oy, cw: c.width, ch: c.height };
      if (!this.roi) return;
      const b = this.roiBox(v.videoWidth, v.videoHeight);
      g.strokeStyle = mark || '#f26a2e'; g.lineWidth = 4; g.setLineDash([12, 8]);
      g.strokeRect(ox + b.x * s, oy + b.y * s, b.w * s, b.h * s);
    },
    // Går gjennom videoen bilde for bilde og måler hvor mye området rundt føttene endrer seg fra stående stilling.
    async run() {
      const v = $('#jv-v'); if (!v || this.busy) return;
      this.busy = true;
      const fps = this.fps || 30; const dt = 1 / fps;
      const dur = Math.min(v.duration, 12);
      const n = Math.min(900, Math.floor(dur / dt));
      const step = n < Math.floor(dur / dt) ? dur / n : dt;
      const W = 64, H = 24; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
      const b = this.roiBox(v.videoWidth, v.videoHeight);
      const hint = $('#jv-hint'); const frames = [];
      for (let i = 0; i < n; i++) {
        if (this.cancel) { this.busy = false; return; }
        const t = i * step;
        await this.seek(v, t);
        g.drawImage(v, b.x, b.y, b.w, b.h, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H).data; const gray = new Float32Array(W * H);
        for (let k = 0; k < W * H; k++) gray[k] = d[k * 4] * 0.3 + d[k * 4 + 1] * 0.59 + d[k * 4 + 2] * 0.11;
        frames.push({ t, gray });
        if (hint && i % 10 === 0) hint.textContent = `${tr('Analyserer')} ${Math.round(i / n * 100)} %`;
      }
      this.frames = frames; this.step = step; this.busy = false;
      this.detect();
    },
    detect() {
      const F = this.frames; if (!F || F.length < 8) { this.fail(); return; }
      const base = F[0].gray; const diff = F.map((f) => { let s = 0; for (let k = 0; k < base.length; k++) s += Math.abs(f.gray[k] - base[k]); return s / base.length; });
      // Glatter litt og finner perioden der føttene er borte fra der de sto.
      const sorted = diff.slice().sort((a, b) => a - b);
      const noise = sorted[Math.floor(sorted.length * 0.2)], peak = sorted[Math.floor(sorted.length * 0.98)];
      if (peak - noise < 6) { this.fail(); return; }
      const thr = noise + (peak - noise) * 0.45;
      // Lengste sammenhengende periode over terskelen.
      let best = null, st = -1;
      for (let i = 0; i <= diff.length; i++) {
        const on = i < diff.length && diff[i] > thr;
        if (on && st < 0) st = i;
        if (!on && st >= 0) { if (!best || i - st > best[1] - best[0]) best = [st, i]; st = -1; }
      }
      if (!best || best[1] - best[0] < 3) { this.fail(); return; }
      this.diff = diff; this.thr = thr;
      this.i0 = best[0]; this.i1 = best[1];
      this.showResult();
    },
    fail() {
      const h = $('#jv-hint'); if (h) h.textContent = tr('Fant ikke hoppet. Trykk nøyaktig på føttene og prøv igjen, eller sjekk at hele føttene synes i hele videoen.');
    },
    result() {
      const t = (this.i1 - this.i0) * this.step / (this.slow || 1);
      const h = 9.81 * t * t / 8 * 100;
      const err = 9.81 * t * (this.step / (this.slow || 1)) / 4 * 100;
      return { t, h, err };
    },
    async showResult() {
      let r = this.result();
      // Sakte film som spilles av saktere: flytiden blir urealistisk lang. Foreslå riktig faktor.
      if (this.slow === 1 && r.t > 1.1) { this.slow = r.t / 0.55 > 6 ? 8 : 4; r = this.result(); }
      const v = $('#jv-v');
      await this.seek(v, this.frames[Math.max(0, this.i0 - 1)].t); this.drawRoi('#2b8a3e');
      const ctl = $('#jv-ctl'); const h = $('#jv-hint');
      if (h) h.textContent = tr('Sjekk at det grønne bildet er siste bilde med tærne i gulvet, og juster om nødvendig.');
      const spark = this.diff ? `<svg class="jv-curve" viewBox="0 0 ${this.diff.length} 40" preserveAspectRatio="none"><rect x="${this.i0}" y="0" width="${this.i1 - this.i0}" height="40" fill="var(--accent-soft)"/><polyline fill="none" stroke="currentColor" stroke-width="1.2" vector-effect="non-scaling-stroke" points="${this.diff.map((d, i) => `${i},${(40 - Math.min(40, d / (this.thr * 2) * 40)).toFixed(1)}`).join(' ')}"/></svg>` : '';
      ctl.innerHTML = `<div class="jv-res"><div class="jv-h"><b>${fmt(r.h, 1)}</b><span>cm</span></div>
          <p>${esc(tr('Flytid'))} ${Math.round(r.t * 1000)} ms · ${esc(tr('usikkerhet'))} ±${fmt(Math.max(0.1, r.err), 1)} cm</p></div>
        ${spark}
        <div class="jv-adj"><div><small>${esc(tr('Avsats'))}</small><div class="seg"><button data-action="jv-adj" data-id="0:-1" aria-label="${esc(tr('Ett bilde tilbake'))}">‹</button><button data-action="jv-see" data-id="0">${esc(tr('Vis'))}</button><button data-action="jv-adj" data-id="0:1" aria-label="${esc(tr('Ett bilde fram'))}">›</button></div></div>
          <div><small>${esc(tr('Landing'))}</small><div class="seg"><button data-action="jv-adj" data-id="1:-1" aria-label="${esc(tr('Ett bilde tilbake'))}">‹</button><button data-action="jv-see" data-id="1">${esc(tr('Vis'))}</button><button data-action="jv-adj" data-id="1:1" aria-label="${esc(tr('Ett bilde fram'))}">›</button></div></div></div>
        ${this.fpsHtml()}
        <label class="jv-slow"><input type="checkbox" data-jv-slow ${this.slow > 1 ? 'checked' : ''}> ${esc(tr('Videoen er sakte film som spilles av saktere'))}${this.slow > 1 ? ` (${this.slow}×)` : ''}</label>
        ${this.fps < 120 ? `<p class="tiny muted">${esc(tr('Med 30–60 bilder i sekundet blir målingen mindre presis. Bruk sakte film for testing over tid.'))}</p>` : ''}
        <button class="btn block" data-action="jv-save">${esc(tr('Bruk resultatet'))}</button>
        <button class="btn block ghost" data-action="jv-again">${esc(tr('Ny video'))}</button>`;
    },
    async adj(which, d) {
      if (!this.frames) return;
      if (which === 0) this.i0 = Math.max(0, Math.min(this.i1 - 2, this.i0 + d));
      else this.i1 = Math.max(this.i0 + 2, Math.min(this.frames.length - 1, this.i1 + d));
      await this.showResult();
      await this.see(which);
    },
    async see(which) {
      const v = $('#jv-v'); if (!v || !this.frames) return;
      await this.seek(v, this.frames[which ? this.i1 : Math.max(0, this.i0 - 1)].t);
      this.drawRoi(which ? '#1c7ed6' : '#2b8a3e');
      const h = $('#jv-hint'); if (h) h.textContent = tr(which ? 'Blått: første bilde der tærne treffer gulvet igjen.' : 'Grønt: siste bilde med tærne i gulvet før hoppet.');
    },
    save() {
      const r = this.result();
      const note = `${tr('Video')}: ${tr('flytid')} ${Math.round(r.t * 1000)} ms, ${this.fps} fps${this.slow > 1 ? `, ${tr('sakte film')} ${this.slow}×` : ''}`;
      const test = this.test;
      this.close();
      openSheet('test', `${test}|${Math.round(r.h * 10) / 10}|${note}`);
    },
  };
  const TEST_CAT_IC = { eksplosiv: 'jump', fart: 'run', vo2: 'lungs', styrke: 'strength', muskel: 'repeat', hjerte: 'heart' };
  let progCat = 'mine';
  // Utvikling for én test: siste verdi, endring siden forrige og siden første, og om det går riktig vei.
  function testTrend(id) {
    const def = PC.TESTS[id]; const ser = PC.testSeries(state.tests, id);
    if (!ser.length) return null;
    const last = ser[ser.length - 1], prev = ser[ser.length - 2], first = ser[0];
    const good = (d) => d === 0 ? null : (d > 0) === def.higher;
    const d = prev ? Number(last.value) - Number(prev.value) : null;
    const dAll = ser.length > 1 ? Number(last.value) - Number(first.value) : null;
    const pct = dAll != null && Number(first.value) ? Math.round(Math.abs(dAll) / Math.abs(Number(first.value)) * 1000) / 10 : null;
    return { ser, last, prev, d, good: d == null ? null : good(d), dAll, goodAll: dAll == null ? null : good(dAll), pct };
  }
  const signed = (x, n) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${fmt(Math.abs(x), n)}`;
  function testCardHtml(id) {
    const def = PC.TESTS[id]; const t = testTrend(id);
    const q = `${tr(def.label)} ${tr(PC.TEST_CATS[def.cat] || '')} ${def.what ? tr(def.what) : ''} ${def.video ? 'hopp video' : ''}`.toLowerCase();
    const delta = t && t.d != null ? `<span class="tc-d ${t.good === null ? '' : t.good ? 'up' : 'down'}">${signed(t.d, 2)}</span>` : '';
    return `<button type="button" class="tcard c-${def.cat || 'x'}" data-action="test-open" data-id="${id}" data-q="${esc(q)}" aria-pressed="${progTest === id}">
      <span class="tc-ic">${glyph(TEST_CAT_IC[def.cat] || 'trend')}</span>
      <span class="tc-m"><b>${esc(tr(def.label))}</b><small>${esc(tr(def.what || PC.TEST_CATS[def.cat] || ''))}</small></span>
      <span class="tc-v">${t ? `<b>${fmt(Number(t.last.value), 2)}<small> ${esc(def.unit)}</small></b>${delta}` : `<small class="tc-new">${esc(tr('Ikke testet'))}</small>`}
        ${t && t.ser.length > 1 ? sparkline(t.ser.slice(-8).map((x) => Number(x.value))) : ''}</span></button>`;
  }
  function testDetailHtml(id) {
    const def = PC.TESTS[id]; const t = testTrend(id);
    const series = t ? t.ser : [];
    const sum = !t ? tr('Ingen målinger ennå. Følg stegene under og legg inn første resultat.')
      : t.d == null ? tr('Én måling. Test igjen om 4–8 uker for å se utviklingen.')
      : `${signed(t.d, 2)} ${def.unit} ${tr('siden forrige')} · ${t.good === null ? tr('uendret') : t.good ? tr('bedre') : tr('svakere')}`;
    return `<section class="card tdet" id="tdet">
      <div class="tdet-h"><span class="tc-ic c-${def.cat}">${glyph(TEST_CAT_IC[def.cat] || 'trend')}</span><div><small>${esc(tr(PC.TEST_CATS[def.cat] || ''))}</small><h3>${esc(tr(def.label))}</h3></div>
        <button class="iconbtn sm" data-action="test-open" data-id="${id}" aria-label="${esc(tr('Lukk'))}">${glyph('close')}</button></div>
      <div class="tdet-v"><b>${t ? fmt(Number(t.last.value), 2) : '–'}</b><span>${esc(def.unit)}</span>
        ${t && t.pct != null && t.dAll ? `<em class="${t.goodAll ? 'up' : 'down'}">${t.goodAll ? '+' : '−'}${fmt(t.pct, 1)} % ${esc(tr('totalt'))}</em>` : ''}</div>
      <p class="muted small tdet-s">${esc(sum)}</p>
      ${series.length < 2 ? '' : `<div class="tdet-ch">${isPaid() ? chart(series.map((x) => ({ date: x.date, y: Number(x.value) })), def.unit) : proLock('Graf og utvikling', 'Se alle målinger over tid og endring siden forrige.')}</div>`}
      <div class="tdet-act"><button class="btn" data-open-sheet="test" data-id="${id}">${esc(tr('Legg inn resultat'))}</button>
        ${def.video ? `<button class="btn ghost" data-action="jump-video" data-id="${id}">${glyph('video', 'inl')} ${esc(tr('Mål med video'))}</button>` : ''}</div>
      ${def.how ? `<details class="tdet-how" ${t ? '' : 'open'}><summary>${esc(tr('Slik gjør du testen'))}</summary>
        <ol>${def.how.map((x) => `<li>${esc(tr(x))}</li>`).join('')}</ol>
        ${def.eq ? `<p class="small muted"><b>${esc(tr('Utstyr'))}:</b> ${esc(tr(def.eq))}</p>` : ''}</details>` : ''}
      ${series.length ? `<div class="tdet-list">${sortDesc(series, 'date').slice(0, 6).map((x) => `<div class="tdet-row"><span>${esc(shortDate(x.date))}${x.note ? ` · <i>${esc(x.note)}</i>` : ''}</span><b>${fmt(Number(x.value), 2)} ${esc(def.unit)}</b>
          <button class="iconbtn sm" data-action="del" data-coll="tests" data-id="${esc(x.id)}" aria-label="${esc(tr('Slett'))}">${glyph('close')}</button></div>`).join('')}</div>` : ''}
    </section>`;
  }
  function viewProgresjon() {
    const mine = sportOf().tests.filter((t) => PC.TESTS[t]);
    const done = Object.keys(PC.TESTS).filter((t) => state.tests.some((x) => x.test === t));
    if (progTest && !PC.TESTS[progTest]) progTest = null;
    const all = Object.keys(PC.TESTS);
    const list = progCat === 'mine' ? [...new Set([...done, ...mine])] : progCat === 'alle' ? all : all.filter((t) => PC.TESTS[t].cat === progCat);
    // Oversikt: hvor mange tester går riktig vei
    const tr2 = done.map(testTrend).filter((x) => x && x.d != null);
    const up = tr2.filter((x) => x.good).length, down = tr2.filter((x) => x.good === false).length;
    const cats = [['mine', 'Mine'], ['alle', 'Alle'], ...Object.entries(PC.TEST_CATS)];
    return `<div class="screen-head"><button class="back" data-sub="">‹ Mer</button>
        <button class="btn small" data-open-sheet="test">+ ${esc(tr('Ny måling'))}</button></div><h1 style="margin:0 0 12px">${esc(tr('Tester og progresjon'))}</h1>
      ${tr2.length ? `<div class="tsum"><div class="tsum-n up"><b>${up}</b><span>${esc(tr(up === 1 ? 'test bedre' : 'tester bedre'))}</span></div>
        <div class="tsum-n"><b>${tr2.length - up - down}</b><span>${esc(tr('uendret'))}</span></div><div class="tsum-n down"><b>${down}</b><span>${esc(tr('svakere'))}</span></div>
        <p>${esc(tr('Siste måling mot forrige, for hver test du har tatt.'))}</p></div>` : ''}
      <label class="tsearch">${glyph('search')}<input id="test-q" type="search" placeholder="${esc(tr('Søk etter test, for eksempel hopp eller VO2'))}" autocomplete="off"></label>
      <div class="tcats" role="tablist">${cats.map(([k, l]) => `<button type="button" role="tab" class="tcat" data-action="test-cat" data-id="${k}" aria-selected="${progCat === k}">${TEST_CAT_IC[k] ? glyph(TEST_CAT_IC[k]) : ''}${esc(tr(l))}</button>`).join('')}</div>
      <div class="tcards" id="tcards">${list.map(testCardHtml).join('')}<p class="empty tq-none" hidden>${esc(tr('Ingen tester passer søket.'))}</p></div>
      ${progTest ? testDetailHtml(progTest) : ''}
      ${progFigCard()}
      <p class="muted small" style="margin-top:14px">${esc(tr('Test i samme forhold hver gang: samme underlag, oppvarming og tidspunkt på dagen.'))}</p>`;
  }

