  // ---------- Introduksjon ----------
  // Vises første gang en ny konto logger inn: noen korte skjermer om hvordan appen virker.
  // Kan åpnes igjen fra Mer → Se introduksjonen. Utøvere og coacher får hver sin versjon.
  const INTRO_ICON = {
    hei: '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
    logg: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    plan: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    form: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 9 9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
    folg: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M12 15.5s-3.5-2-3.5-4.3a1.8 1.8 0 0 1 3.5-.6 1.8 1.8 0 0 1 3.5.6c0 2.3-3.5 4.3-3.5 4.3z"/>',
    klar: '<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-6.5"/>',
    mer: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    folk: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .8 3.2 2.5 3.6 5.2"/>',
    kode: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    lys: '<rect x="8" y="2.5" width="8" height="19" rx="4"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="17" r="1.6"/>',
    profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-6.5 8-6.5s7 2 8 6.5"/>',
  };
  const Intro = {
    on: false, i: 0, slides: [], tx: null,
    key() { return 'pc.intro.' + (me && me.id); },
    due() {
      if (!me) return false;
      if (me.introPending && !localStorage.getItem(this.key())) return true;
      return !isFollower() && !localStorage.getItem(this.key() + '.v3');
    },
    build() {
      const pro = unlocked() ? '' : ' <span class="pill pro">Utøver</span>';
      if (isFollower()) {
        return [
          { ic: 'hei', t: 'Velkommen, coach', p: 'Tenata gjør det enkelt å følge utøverne dine 1:1: se hvordan de har det, lag planer og skriv sammen. Her er det viktigste på ett minutt.' },
          { ic: 'kode', t: 'Legg til en utøver', p: 'Utøveren lager en kode under Oppfølging → Coach og tilgang. Du skriver inn koden, og utøveren godkjenner deg. Ingen ser noe uten at utøveren sier ja.' },
          { ic: 'lys', t: 'Hvem trenger deg i dag?', p: 'Oversikten sorterer utøverne for deg. Rødt: trenger hvile. Gult: følg med. Grønt: klar for trening. Du ser også hvem som ikke har sjekket inn.' },
          { ic: 'profil', t: 'Utøverprofilen', p: 'Trykk på en utøver for å se dagsformen forklart i klartekst, dagens innsjekk, de siste 14 dagene, skader og mål.' },
          { ic: 'folg', t: 'Chat og tilbakemelding', p: 'Trykk Svar eller Kommenter ved en innsjekk, økt eller skade, så havner det rett i chatten. Med ett trykk kan du minne om innsjekken.' },
          { ic: 'plan', t: 'Planlegging', p: 'Under Plan lager du ukeplaner med økter, øvelser og måltider for hver utøver, og maler du kan bruke om igjen.' },
          { ic: 'klar', t: 'Klar!', p: 'Innstillinger, språk, utseende og abonnement finner du under Mer. Du kan se denne introduksjonen igjen der.', end: true },
        ];
      }
      const fresh = !!(me && me.introPending);
      return [
        { ic: 'hei', vis: 'hei', t: fresh ? 'Velkommen til Tenata' : 'Nytt i Tenata', p: fresh ? 'Treneren i lomma: tren smart, spis riktig og hvil nok. Tre minutter nå, så kjenner appen deg.' : 'Nytt utseende og smartere råd. Her er det viktigste.' },
        { ic: 'form', vis: 'form', t: 'Hvordan er formen i dag?' + pro, p: 'Seks trykk hver morgen gir deg en dagsform fra 0 til 100: <b>grønt</b> kjør på, <b>gult</b> følg med, <b>rødt</b> ta det rolig.' },
        { ic: 'form', vis: 'hjem', t: 'Mat som passer treningen', p: 'Appen regner ut hva <b>akkurat du</b> trenger. Treningsdager får mer, hviledager litt mindre.' },
        { ic: 'logg', vis: 'logg', t: 'Alt logges med +', p: 'Økt, mat eller test. Mat kan du søke opp, skanne eller ta bilde av.' },
        { ic: 'plan', vis: 'plan', t: 'Vet ikke hva du skal trene?', p: 'Trykk <b>Foreslå økt</b>, svar på tre spørsmål og velg blant tre ferdige økter.' },
        { ic: 'folk', vis: 'venner', t: 'Tren sammen med venner', p: 'Se hverandres økter i feeden. Bare treningen deles, aldri mat, vekt eller innsjekk.' },
        { ic: 'klar', vis: 'klar', t: fresh ? 'Nå skal appen bli din' : 'Klar!', p: fresh ? 'Noen raske trykk om deg, så får du ditt eget energibehov og din første profil.' : 'Du finner denne gjennomgangen igjen under Mer → Slik bruker du Tenata.' + (unlocked() ? '' : ' Gratis gir deg Logg og Plan.'), end: true },
      ];
    },
    // Små levende utsnitt av appen, så man kjenner igjen det man ser etterpå.
    vis(k) {
      const G = (n) => glyph(n);
      const V = {
        hei: `<div class="iv-hei"><img src="tenata-192.png" alt=""><i></i><i></i><i></i></div>`,
        logg: `<div class="iv-logg"><span class="iv-chip c1">${G('run')} Økt</span><span class="iv-chip c2">${G('food')} Mat</span><span class="iv-chip c3">${G('trend')} Test</span><span class="iv-plus">+</span></div>`,
        hjem: `<div class="iv-hjem"><div class="iv-card"><small>Energi i dag</small><b>1 850 <em>/ 2 600 kcal</em></b><span class="iv-bar"><i></i></span></div>
          <div class="iv-card"><small>Belastning</small><span class="iv-band"><i class="z1"></i><i class="z2"></i><i class="z3"></i><i class="z4"></i><u></u><s></s></span><em class="iv-ok">Innenfor målet for fasen</em></div></div>`,
        form: `<div class="iv-form"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="bg"/><circle cx="60" cy="60" r="50" class="fg"/></svg><b>80</b><span class="iv-lights"><i class="g"></i><i class="y"></i><i class="r"></i></span></div>`,
        folg: `<div class="iv-folg"><span class="iv-t">${G('ok')}<b>80</b></span><span class="iv-t alert">${G('chat')}<b>1 ny</b><i>1</i></span><span class="iv-t alert a2">${G('calendar')}<b>Ny plan</b><i>1</i></span><span class="iv-t">${G('week')}<b>Uka</b></span></div>`,
        venner: `<div class="iv-ven"><span class="on"><i>KH</i></span><span class="on"><i>JL</i></span><span><i>AN</i></span><span class="add"><i>+</i></span></div>`,
        coach: `<div class="iv-coach"><span class="iv-code">7F3A 9C21</span><span class="iv-arrow">→</span><span class="iv-av">${G('users')}</span></div>`,
        plan: `<div class="iv-plan"><span class="iv-pbtn">${G('bulb')} Foreslå økt</span><div class="iv-pcards"><span style="--i:0"><b>Styrke</b><small>45 min</small></span><span style="--i:1" class="on"><b>Intervall</b><small>40 min</small></span><span style="--i:2"><b>Mobilitet</b><small>30 min</small></span></div></div>`,
        kart: `<div class="iv-kart">${[['Søvn', 'ok'], ['Energi', 'ok'], ['Kropp', 'gul'], ['Grunnform', 'new']].map(([n, l], i) => `<span style="--i:${i}" class="l-${l}"><i></i>${n}</span>`).join('')}</div>`,
        fase: `<div class="iv-fase">${['Grunnlag', 'Styrke', 'Kraft', 'Konk.', 'Taper', 'Hvile'].map((n, i) => `<span style="--i:${i}"><i></i><small>${n}</small></span>`).join('')}</div>`,
        klar: `<div class="iv-klar">${G('ok')}</div>`,
      };
      return V[k] || '';
    },
    open() {
      this.on = true; this.i = 0; this.slides = this.build();
      let r = $('#intro-root');
      if (!r) {
        r = document.createElement('div'); r.id = 'intro-root'; document.body.appendChild(r);
        r.addEventListener('click', (e) => { const b = e.target.closest('[data-intro]'); if (b) this.act(b.dataset.intro); });
        r.addEventListener('touchstart', (e) => { this.tx = e.touches[0].clientX; }, { passive: true });
        r.addEventListener('touchend', (e) => {
          if (this.tx == null) return;
          const dx = e.changedTouches[0].clientX - this.tx; this.tx = null;
          if (dx < -50) this.act('next'); else if (dx > 50) this.act('prev');
        });
      }
      document.body.classList.add('intro-open');
      this.paint();
      setTimeout(() => { const b = $('#intro-root [data-intro="next"], #intro-root [data-intro="go"]'); if (b) b.focus(); }, 60);
    },
    paint() {
      const r = $('#intro-root'); if (!r) return;
      const s = this.slides[this.i]; const n = this.slides.length; const last = this.i === n - 1;
      const fresh = !!(me && me.introPending);
      const first = isFollower() ? 'Legg til første utøver' : fresh ? 'Kom i gang' : unlocked() ? 'Gjør første innsjekk' : 'Logg første økt';
      let box = r.querySelector('.intro');
      if (!box) { r.innerHTML = '<div class="intro" role="dialog" aria-modal="true" aria-label="Introduksjon til appen"></div>'; box = r.querySelector('.intro'); }
      box.innerHTML = `
        <div class="intro-top"><span class="muted small">${this.i + 1} av ${n}</span>${last ? '' : '<button type="button" class="btn small ghost" data-intro="skip">Hopp over</button>'}</div>
        <div class="intro-body" aria-live="polite">
          ${s.vis ? `<div class="intro-vis" aria-hidden="true">${this.vis(s.vis)}</div>` : `<div class="intro-ic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${INTRO_ICON[s.ic]}</svg></div>`}
          <h2>${s.t}</h2>
          <p>${s.p}</p>
        </div>
        <div class="intro-dots" aria-hidden="true">${this.slides.map((_, k) => `<span class="${k === this.i ? 'on' : ''}"></span>`).join('')}</div>
        <div class="intro-foot">
          ${last ? `<button type="button" class="btn full" data-intro="go">${first}</button>` : ''}
          ${this.i > 0 ? '<button type="button" class="btn ghost" data-intro="prev">Tilbake</button>' : ''}
          ${last && fresh && !isFollower() ? '' : last ? '<button type="button" class="btn ghost" data-intro="done">Gå til appen</button>'
            : '<button type="button" class="btn" data-intro="next">Neste</button>'}
        </div>`;
    },
    act(a) {
      if (a === 'next' && this.i < this.slides.length - 1) { this.i++; this.paint(); }
      else if (a === 'prev' && this.i > 0) { this.i--; this.paint(); }
      else if (a === 'skip' || a === 'done') this.finish();
      else if (a === 'go' && me && me.introPending && !isFollower()) this.finish();
      else if (a === 'go') {
        this.finish(true);
        if (isFollower()) { tab = 'hjem'; sub = null; render(); setTimeout(() => { const i = $('#app input[name="code"]'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } }, 120); }
        else { tab = unlocked() ? 'innsjekk' : 'okter'; sub = null; render(); }
      }
    },
    finish(quiet) {
      this.on = false;
      const firstRun = !!(me && me.introPending);
      const r = $('#intro-root'); if (r) r.remove();
      document.body.classList.remove('intro-open');
      if (me) localStorage.setItem(this.key() + '.v3', '1');
      if (me && me.introPending) {
        localStorage.setItem(this.key(), '1');
        me.introPending = false; localStorage.setItem(ME_KEY, JSON.stringify(me));
        api('POST', '/api/me/intro').catch(() => {});
      }
      if (!quiet) render();
      if (firstRun && !isFollower()) {
        const a = state.athlete;
        if (!a.birthYear || !a.heightCm || !latestWeight()) Onb.open();
        else if (!profileDone()) Kart.open();
      }
    },
  };

  // ---------- Første oppsett: «Om deg» som en rask, levende flyt ----------
  // Ett spørsmål per skjerm, glidebrytere og store kort. Energibehovet vokser fram øverst mens man svarer,
  // så man ser hva svarene gjør. Lagres med samme skjema-handler som profilen (FORMS.athlete).
  const Onb = {
    on: false, i: 0, touched: false,
    steps: ['sex', 'age', 'height', 'weight', 'sport', 'goal', 'activity', 'result'],
    open() {
      this.on = true; this.i = 0;
      const a = state.athlete; const y = new Date().getFullYear(); const w = latestWeight();
      const r = document.createElement('div'); r.id = 'onb-root'; document.body.appendChild(r);
      const sexDef = a.sex === 'kvinne' ? [168, 64] : a.sex === 'mann' ? [181, 80] : [174, 72];
      r.innerHTML = `<div class="intro onb" role="dialog" aria-modal="true" aria-label="${esc(tr('Om deg'))}"><form id="onb-form" novalidate onsubmit="return false">
        <input type="hidden" name="sex" value="${esc(a.sex || '')}" data-picked="${a.sex ? 1 : ''}"><input type="hidden" name="goal" value="${esc(PC.GOALS[a.goal] ? a.goal : '')}"><input type="hidden" name="activity" value="${esc(a.activity || '')}">
        <input type="hidden" name="birthYear" value="${esc(a.birthYear || y - 25)}"><input type="hidden" name="heightCm" value="${esc(a.heightCm || sexDef[0])}"><input type="hidden" name="weightKg" value="${esc(w != null ? w : sexDef[1])}"><input type="hidden" name="sport" value="${esc(PC.SPORTS[a.sport] ? a.sport : 'mosjon')}"><input type="hidden" name="sportName" value="${esc(a.sportName || '')}">
        <div class="intro-top"><div class="kart-bar" role="progressbar" aria-label="${esc(tr('Fremdrift'))}"><i></i></div><span class="onb-kcal" aria-live="polite"></span></div>
        <div class="kart-scroll"><div class="onb-step"></div></div>
        <div class="intro-foot"></div></form></div>`;
      r.addEventListener('click', (e) => { const b = e.target.closest('[data-onb]'); if (b) this.act(b.dataset.onb, b); else if (e.target.closest('[data-sport]')) setTimeout(() => this.kcal(), 0); });
      r.addEventListener('input', (e) => {
        const t = e.target;
        if (t.hasAttribute('data-onb-sn')) { this.form().elements.sportName.value = t.value; return; }
        if (t.dataset.sportQ != null) setTimeout(() => this.kcal(), 0);
        if (!t.dataset.onbRange) return;
        this.set(t.dataset.onbRange, t.value); this.touched = true;
      });
      document.body.classList.add('intro-open');
      this.paint();
    },
    form() { return $('#onb-form'); },
    val(n) { const f = this.form(); return f && f.elements[n] ? f.elements[n].value : ''; },
    set(n, v) {
      const f = this.form(); if (!f) return;
      f.elements[n].value = v;
      const big = $('#onb-root [data-onb-big]'); if (big) big.innerHTML = this.bigHtml();
      this.kcal();
    },
    kcal() {
      const el = $('#onb-root .onb-kcal'); if (!el) return;
      const n = needFor(athleteDraft(this.form()));
      el.innerHTML = n && this.i >= 3 && this.steps[this.i] !== 'result' ? `${glyph('food', 'inl')}<b>${fmt(n.kcal, 0)}</b> kcal` : '';
      el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    },
    bigHtml() {
      const k = this.steps[this.i]; const y = new Date().getFullYear();
      if (k === 'age') { const by = Number(this.val('birthYear')); return `<b>${y - by}</b><span>${esc(tr('år'))}</span><small>${esc(tr('født'))} ${by}</small>`; }
      if (k === 'height') return `<b>${this.val('heightCm')}</b><span>cm</span>`;
      if (k === 'weight') return `<b>${String(this.val('weightKg')).replace('.', ',')}</b><span>kg</span>`;
      return '';
    },
    slider(name, min, max, step, rev) {
      const v = this.val(name);
      return `<div class="onb-big" data-onb-big>${this.bigHtml()}</div>
        <div class="onb-range"><button type="button" class="onb-pm" data-onb="pm" data-n="${name}" data-d="${rev ? step : -step}" aria-label="${esc(tr('Mindre'))}">−</button>
          <input type="range" data-onb-range="${name}" min="${min}" max="${max}" step="${step}" value="${v}"${rev ? ' class="rev"' : ''} aria-label="${esc(tr('Velg'))}">
          <button type="button" class="onb-pm" data-onb="pm" data-n="${name}" data-d="${rev ? -step : step}" aria-label="${esc(tr('Mer'))}">+</button></div>`;
    },
    cards(name, items) {
      const cur = name === 'sex' && !this.form().elements.sex.dataset.picked ? null : this.val(name);
      return `<div class="onb-cards">${items.map(([v, l, d, g]) => `<button type="button" class="onb-card" data-onb="pick" data-n="${name}" data-v="${esc(v)}" aria-pressed="${cur === v}">
        ${g ? `<span class="onb-ic">${glyph(g)}</span>` : ''}<span class="onb-ct"><b>${esc(tr(l))}</b>${d ? `<small>${esc(tr(d))}</small>` : ''}</span><span class="onb-tick">${glyph('ok')}</span></button>`).join('')}</div>`;
    },
    stepHtml() {
      const k = this.steps[this.i]; const y = new Date().getFullYear();
      const H = (t, p) => `<h2>${esc(tr(t))}</h2>${p ? `<p class="onb-why">${esc(tr(p))}</p>` : ''}`;
      if (k === 'sex') return `${H(`Hei${(state.athlete.name || (me && me.name)) ? ', ' + String(state.athlete.name || me.name).split(' ')[0] : ''}! La oss gjøre appen til din.`, 'Sju raske trykk, så regner appen ut hva kroppen din trenger. Først: er du')}
        ${this.cards('sex', [['kvinne', 'Jente / kvinne', '', 'female'], ['mann', 'Gutt / mann', '', 'male'], ['', 'Vil ikke oppgi', 'Appen bruker et snitt', 'dot']])}`;
      if (k === 'age') return `${H('Hvor gammel er du?', 'Forbrenningen endrer seg med alderen. Under 18 får du aldri kaloriunderskudd.')}${this.slider('birthYear', y - 90, y - 8, 1, true)}`;
      if (k === 'height') return `${H('Hvor høy er du?', 'Høyde og vekt gir hvileforbrenningen, grunnmuren i energibehovet.')}${this.slider('heightCm', 120, 220, 1)}`;
      if (k === 'weight') return `${H('Og vekten?', 'Protein og karbohydrater regnes per kilo. Ingen andre ser tallet.')}${this.slider('weightKg', 35, 160, 0.5)}`;
      if (k === 'sport') return `${H('Hva trener du mest?', 'Matrådene, testene og ukeplanen følger idretten din.')}${sportPicker({ sport: this.val('sport'), sportName: this.val('sportName') }).replace('<span>Idrett eller aktivitet</span>', '').replace(/<input type="hidden" name="sport"[^>]*>/, '').replace('name="sportName"', 'data-onb-sn')}`;
      if (k === 'goal') return `${H('Hva vil du oppnå?', 'Målet styrer om du får litt over, likt eller litt under det du forbruker.')}
        ${this.cards('goal', Object.keys(PC.GOALS).filter((g) => g !== 'vektklasse').map((g) => [g, PC.GOALS[g], PC.GOAL_INFO ? PC.GOAL_INFO[g] : '', { prestasjon: 'star', styrke: 'strength', utholdenhet: 'lungs', helse: 'heart', vektned: 'scale' }[g]]))}`;
      if (k === 'activity') return `${H('Hvordan ser hverdagen ut, utenom trening?', 'Trening legges til av seg selv fra øktene du logger.')}
        ${this.cards('activity', Object.entries(PC.ACTIVITY).map(([v, x]) => [v, x.label, '', { lav: 'book', middels: 'move', hoy: 'bag' }[v]]))}`;
      const n = needFor(athleteDraft(this.form()));
      return `<div class="onb-res">${H('Dette trenger kroppen din', 'Et snitt per dag. På treningsdager får du mer, særlig karbohydrater, og på hviledager litt mindre.')}
        ${n ? `<div class="onb-kbig"><b data-count="${Math.round(n.kcal)}">0</b><span>kcal ${esc(tr('per dag'))}</span></div>
        <div class="onb-mac">${[['protein', n.prot, 'g'], ['karbo', n.carb, 'g'], ['fett', n.fat, 'g']].map(([l, v, u], j) => `<span style="--j:${j}"><b>${v} ${u}</b>${esc(tr(l))}</span>`).join('')}</div>` : `<p class="muted">${esc(tr('Legg inn vekten for å få et tall.'))}</p>`}
        <p class="onb-next">${glyph('spark', 'inl')} ${esc(tr('Neste: 8 raske spørsmål om søvn, energi og form, så blir rådene dine personlige.'))}</p></div>`;
    },
    paint() {
      const root = $('#onb-root'); if (!root) return;
      const n = this.steps.length; const k = this.steps[this.i]; const last = k === 'result';
      root.querySelector('.kart-bar i').style.width = Math.round((this.i / (n - 1)) * 100) + '%';
      const st = root.querySelector('.onb-step');
      st.innerHTML = this.stepHtml(); st.classList.remove('in'); void st.offsetWidth; st.classList.add('in');
      root.querySelector('.kart-scroll').scrollTop = 0;
      const tapOnly = ['sex', 'goal', 'activity'].includes(k);
      root.querySelector('.intro-foot').innerHTML = `
        ${this.i > 0 ? `<button type="button" class="btn ghost" data-onb="prev">${esc(tr('Tilbake'))}</button>` : `<button type="button" class="btn ghost" data-onb="skip">${esc(tr('Senere'))}</button>`}
        ${last ? `<button type="button" class="btn" data-onb="save">${esc(tr('Fortsett'))}</button>`
          : tapOnly ? `<button type="button" class="btn ghost" data-onb="next">${esc(tr('Hopp over'))}</button>`
          : `<button type="button" class="btn" data-onb="next">${esc(tr('Neste'))}</button>`}`;
      this.kcal();
      if (last) this.countUp();
    },
    countUp() {
      const b = $('#onb-root [data-count]'); if (!b) return;
      const to = Number(b.dataset.count); const t0 = performance.now();
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const step = (t) => { const x = reduce ? 1 : Math.min(1, (t - t0) / 900); b.textContent = fmt(Math.round(to * (1 - Math.pow(1 - x, 3))), 0); if (x < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    },
    act(a, b) {
      if (a === 'pick') {
        if (b.dataset.n === 'sex') {
          const E = this.form().elements; E.sex.dataset.picked = '1';
          // Forslaget til høyde og vekt følger kjønnet, så glidebryteren starter nær der folk flest er.
          if (!this.touched && !state.athlete.heightCm && latestWeight() == null) { const d = b.dataset.v === 'kvinne' ? [168, 64] : b.dataset.v === 'mann' ? [181, 80] : [174, 72]; E.heightCm.value = d[0]; E.weightKg.value = d[1]; }
        }
        this.set(b.dataset.n, b.dataset.v);
        b.parentElement.querySelectorAll('.onb-card').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        clearTimeout(this.t); this.t = setTimeout(() => { this.i++; this.paint(); }, 260); return;
      }
      if (a === 'pm') {
        const n = b.dataset.n; const r = $(`#onb-root [data-onb-range="${n}"]`);
        const v = Math.min(Number(r.max), Math.max(Number(r.min), Math.round((Number(this.val(n)) + Number(b.dataset.d)) * 10) / 10));
        r.value = v; this.set(n, v); return;
      }
      if (a === 'next') { this.i = Math.min(this.i + 1, this.steps.length - 1); this.paint(); return; }
      if (a === 'prev') { this.i = Math.max(0, this.i - 1); this.paint(); return; }
      if (a === 'skip') { this.close(); afterOnb(); return; }
      if (a === 'save') {
        const f = this.form(); const fd = new FormData(f);
        if (!fd.get('goal')) fd.set('goal', PC.goalOf({ sport: fd.get('sport') }));
        if (!fd.get('activity')) fd.set('activity', 'lav');
        FORMS.athlete(fd); afterSubmit = null;
        this.close(); render(); afterOnb();
      }
    },
    close() { this.on = false; const r = $('#onb-root'); if (r) r.remove(); document.body.classList.remove('intro-open'); },
  };
  // Etter «Om deg» første gang: normal uke, så kartleggingen.
  function afterOnb() {
    if (!state.normalWeek) { openSheet('ws-setup', 'first'); return; }
    if (!profileDone()) Kart.open();
  }

  const QUICK = {
    coach: ['Bra jobba!', 'Hvordan kjennes kroppen?', 'Ta det rolig i dag', 'Husk søvn og mat'],
    utover: ['Takk!', 'Kjennes bra', 'Litt sliten i dag', 'Kan vi justere planen?'],
  };
  const Chat = {
    threads: null, link: null, person: '', msgs: [], otherRead: 0, timer: null, busy: false,
    sel: null, editing: null, ref: null, loadingThreads: null,
    reset() { this.close(true); this.threads = null; },
    hasCoach() { return !!(this.threads && this.threads.some((t) => t.role === 'coach')); },
    unread() { return (this.threads || []).reduce((a, t) => a + t.unread, 0); },
    thread(linkId) { return (this.threads || []).find((t) => t.linkId === linkId); },
    byPerson(id) { return (this.threads || []).find((t) => t.personId === id); },
    async loadThreads() {
      if (!token) { this.threads = []; return; }
      if (this.loadingThreads) return this.loadingThreads;
      this.loadingThreads = (async () => {
        try { this.threads = (await api('GET', '/api/chat')).threads; } catch (e) { this.threads = this.threads || []; }
        finally { this.loadingThreads = null; }
      })();
      return this.loadingThreads;
    },
    // Kortet øverst på Oppfølging (utøver): samtalen med coachen, eller hvordan man får en.
    cardHtml() {
      if (this.threads == null) { this.loadThreads().then(() => { if (tab === 'innsjekk' && !sub) render(); }); return ''; }
      const list = this.threads.filter((t) => t.role === 'coach');
      if (!list.length) {
        return `<button class="card tap coach-cta" data-sub="folgere"><span class="avatar ghost">＋</span>
          <span style="flex:1;min-width:0"><b>Har du en coach?</b><span class="muted small">Del en kode, så kan dere chatte og følge opp her.</span></span><span class="chev">›</span></button>`;
      }
      return list.map((t) => this.rowHtml(t, 'Coach')).join('');
    },
    // På Hjem: bare når det finnes uleste meldinger.
    homeHtml() {
      if (this.threads == null) { if (token) this.loadThreads().then(() => { if (tab === 'hjem' && this.unread()) render(); }); return ''; }
      return this.threads.filter((t) => t.unread).map((t) => `<button class="card tap chat-home" data-action="chat-open" data-id="${esc(t.linkId)}">
        <span class="avatar sm">${esc(initialsOf(t.person))}</span><span style="flex:1;min-width:0"><b>${t.unread === 1 ? 'Ny melding' : `${t.unread} nye meldinger`} fra ${esc(t.person)}</b>
        <span class="muted small cr-last">${esc(t.last && !t.last.deleted ? t.last.text : '')}</span></span><span class="cr-badge">${t.unread > 9 ? '9+' : t.unread}</span></button>`).join('');
    },
    rowHtml(t, roleLabel) {
      const last = t.last ? (t.last.deleted ? 'Meldingen ble slettet' : (t.last.from === (me && me.id) ? 'Du: ' : '') + t.last.text) : 'Ingen meldinger ennå. Si hei!';
      return `<button class="card tap chat-row${t.unread ? ' unread' : ''}" data-action="chat-open" data-id="${esc(t.linkId)}">
        <span class="avatar">${esc(initialsOf(t.person))}</span>
        <span class="cr-main"><span class="cr-top"><b>${esc(t.person)}</b>${roleLabel ? `<span class="muted small">${esc(roleLabel)}</span>` : ''}<span class="cr-when">${t.last ? esc(agoShort(t.last.at)) : ''}</span></span>
          <span class="cr-last">${esc(last)}</span></span>
        ${t.unread ? `<span class="cr-badge">${t.unread > 9 ? '9+' : t.unread}</span>` : '<span class="chev">›</span>'}</button>`;
    },
    async open(linkId, opts) {
      const o = opts || {};
      if (!this.threads) await this.loadThreads();
      const t = this.thread(linkId);
      this.link = linkId; this.person = t ? t.person : o.person || ''; this.msgs = []; this.sel = null; this.editing = null;
      this.ref = o.ref || null;
      this.draft = o.text || '';
      this.mount();
      await this.fetch(true);
      clearInterval(this.timer);
      this.timer = setInterval(() => { if (document.visibilityState === 'visible') this.fetch(); }, 4000);
      if (t && t.unread) { t.unread = 0; Notif.readChat(linkId); }
      setTimeout(() => { const i = $('#chat-in'); if (i && !isNative()) i.focus(); }, 80);
    },
    async openWith(personId, opts) {
      if (!this.threads) await this.loadThreads();
      const t = this.byPerson(personId);
      if (!t) { toast('Chat er ikke tilgjengelig ennå. Utøveren må godkjenne deg først.', true); return; }
      return this.open(t.linkId, opts);
    },
    close(silent) {
      clearInterval(this.timer); this.timer = null;
      const r = $('#chat-root');
      if (r) r.remove();
      const was = this.link;
      this.link = null; this.msgs = []; this.sel = null; this.editing = null; this.ref = null;
      document.body.classList.remove('chat-open');
      if (was && !silent) { this.loadThreads().then(render); }
    },
    async fetch(first) {
      if (!this.link) return;
      const id = this.link;
      try {
        const r = await api('GET', `/api/chat/${id}`);
        if (id !== this.link) return;
        const changed = JSON.stringify(r.messages) !== JSON.stringify(this.msgs) || r.otherRead !== this.otherRead;
        this.person = r.person || this.person;
        this.msgs = r.messages; this.otherRead = r.otherRead;
        if (changed || first) this.paint(first);
      } catch (e) {
        if (first) { this.close(true); toast(e.message, true); }
      }
    },
    mount() {
      let r = $('#chat-root');
      if (!r) { r = document.createElement('div'); r.id = 'chat-root'; document.body.appendChild(r); }
      document.body.classList.add('chat-open');
      const role = me && isFollower() ? 'coach' : 'utover';
      r.innerHTML = `<div class="chat" role="dialog" aria-modal="true" aria-label="Chat med ${esc(this.person)}">
        <div class="chat-head"><button class="iconbtn" data-action="chat-close" aria-label="Tilbake">‹</button>
          <span class="avatar sm">${esc(initialsOf(this.person))}</span><b>${esc(this.person)}</b>
          ${isFollower() && this.thread(this.link) ? `<button class="btn small ghost" data-action="athlete-open" data-id="${esc(this.thread(this.link).personId)}">Profil</button>` : ''}</div>
        <div class="chat-list" id="chat-list"><p class="muted small" style="text-align:center">Laster…</p></div>
        <div class="chat-foot">
          <div id="chat-ctx"></div>
          <div class="chat-quick" id="chat-quick">${QUICK[role].map((q) => `<button type="button" class="chip" data-action="chat-quick" data-id="${esc(q)}">${esc(q)}</button>`).join('')}</div>
          <form class="chat-form" data-chat-form>
            <textarea id="chat-in" rows="1" maxlength="2000" placeholder="Skriv en melding" aria-label="Melding">${esc(this.draft || '')}</textarea>
            <button class="chat-send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6l.1 6.5L15 12 3.5 13.9z" fill="currentColor"/></svg></button>
          </form></div></div>`;
      this.paintCtx();
      this.grow();
    },
    paintCtx() {
      const el = $('#chat-ctx');
      if (!el) return;
      const q = $('#chat-quick');
      if (this.editing) {
        el.innerHTML = `<div class="chat-ctx"><span><b>Endrer melding</b></span><button type="button" class="linkbtn" data-action="chat-edit-cancel">Avbryt</button></div>`;
      } else if (this.ref) {
        el.innerHTML = `<div class="chat-ctx"><span class="cref">${esc(this.ref.label)}</span><button type="button" class="iconbtn sm" data-action="chat-ref-clear" aria-label="Fjern">✕</button></div>`;
      } else el.innerHTML = '';
      if (q) q.hidden = !!this.editing || !!(($('#chat-in') || {}).value || '').trim();
    },
    grow() {
      const i = $('#chat-in');
      if (!i) return;
      i.style.height = 'auto';
      i.style.height = Math.min(140, i.scrollHeight) + 'px';
    },
    listHtml() {
      if (!this.msgs.length) return `<div class="chat-empty"><span class="avatar lg">${esc(initialsOf(this.person))}</span><b>${esc(this.person)}</b><p class="muted small">Her kan dere skrive sammen. Trykk på en melding du har sendt for å endre eller slette den.</p></div>`;
      let lastDay = null;
      const mine = (x) => me && x.from === me.id;
      const lastMine = [...this.msgs].reverse().find((x) => mine(x) && !x.deleted);
      return this.msgs.map((x) => {
        const d = new Date(x.at);
        const day = PC.dayKey(d);
        const sep = day !== lastDay ? `<div class="chat-day">${esc(day === today() ? tr('I dag') : day === PC.addDays(today(), -1) ? tr('I går') : d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }))}</div>` : '';
        lastDay = day;
        const time = d.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
        const cls = `bub ${mine(x) ? 'me' : 'them'}${x.deleted ? ' del' : ''}${this.sel === x.id ? ' sel' : ''}`;
        const body = x.deleted ? `<i>${esc(tr('Meldingen ble slettet'))}</i>`
          : `${x.ref ? `<span class="cref">${esc(x.ref.label)}</span>` : ''}<span class="bt">${esc(x.text)}</span>`;
        const meta = `<span class="bm">${esc(time)}${x.editedAt && !x.deleted ? ' · ' + esc(tr('endret')) : ''}</span>`;
        const acts = this.sel === x.id && mine(x) && !x.deleted ? `<div class="bub-acts"><button type="button" data-action="chat-edit" data-id="${esc(x.id)}">Endre</button><button type="button" data-action="chat-copy" data-id="${esc(x.id)}">Kopier</button><button type="button" class="danger" data-action="chat-del" data-id="${esc(x.id)}">Slett</button></div>` : '';
        const seen = lastMine && x.id === lastMine.id ? `<div class="chat-seen">${esc(tr(this.otherRead >= x.at ? 'Sett' : 'Sendt'))}</div>` : '';
        return `${sep}<div class="brow ${mine(x) ? 'me' : 'them'}"><button type="button" class="${cls}" ${mine(x) && !x.deleted ? `data-action="chat-sel" data-id="${esc(x.id)}"` : 'tabindex="-1"'}>${body}${meta}</button></div>${acts}${seen}`;
      }).join('');
    },
    paint(scroll) {
      const el = $('#chat-list');
      if (!el) return;
      const near = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
      el.innerHTML = this.listHtml();
      if (scroll || near) el.scrollTop = el.scrollHeight;
      this.paintCtx();
    },
    async send() {
      const i = $('#chat-in');
      const text = i ? i.value.trim() : '';
      if (!text || this.busy || !this.link) return;
      this.busy = true;
      try {
        if (this.editing) {
          const r = await api('PATCH', `/api/chat/${this.link}/${this.editing}`, { text });
          const k = this.msgs.findIndex((x) => x.id === this.editing);
          if (k >= 0) this.msgs[k] = r.message;
          this.editing = null;
        } else {
          const r = await api('POST', `/api/chat/${this.link}`, { text, ref: this.ref });
          this.msgs.push(r.message);
          this.ref = null;
        }
        i.value = ''; this.sel = null;
        this.grow();
        this.paint(true);
        haptic();
      } catch (e) { toast(e.message, true); }
      finally { this.busy = false; }
    },
    async action(a, id) {
      const x = this.msgs.find((m) => m.id === id);
      if (a === 'chat-close') { this.close(); return; }
      if (a === 'chat-sel') { this.sel = this.sel === id ? null : id; this.paint(); return; }
      if (a === 'chat-quick') { const i = $('#chat-in'); if (i) { i.value = id; this.send(); } return; }
      if (a === 'chat-ref-clear') { this.ref = null; this.paintCtx(); return; }
      if (a === 'chat-edit-cancel') { this.editing = null; const i = $('#chat-in'); if (i) i.value = ''; this.grow(); this.paintCtx(); return; }
      if (!x) return;
      if (a === 'chat-edit') {
        this.editing = id; this.sel = null;
        const i = $('#chat-in');
        if (i) { i.value = x.text; this.grow(); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
        this.paint(); return;
      }
      if (a === 'chat-copy') { try { await navigator.clipboard.writeText(x.text); toast('Kopiert'); } catch (e) { toast('Fikk ikke kopiere', true); } this.sel = null; this.paint(); return; }
      if (a === 'chat-del') {
        if (!confirm('Slette meldingen? Den forsvinner for begge.')) return;
        try {
          const r = await api('DELETE', `/api/chat/${this.link}/${id}`);
          const k = this.msgs.findIndex((m) => m.id === id);
          if (k >= 0) this.msgs[k] = r.message;
          this.sel = null; this.paint();
        } catch (e) { toast(e.message, true); }
      }
    },
  };
  const initialsOf = (name) => String(name || '?').trim().split(/\s+/).map((w) => w[0] || '').slice(0, 2).join('').toUpperCase() || '?';
  const agoShort = (ms) => {
    const min = Math.round((Date.now() - ms) / 60000);
    if (min < 1) return tr('nå');
    if (min < 60) return `${min} min`;
    if (min < 1440 && PC.dayKey(new Date(ms)) === today()) return new Date(ms).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
    if (PC.dayKey(new Date(ms)) === PC.addDays(today(), -1)) return tr('i går');
    return new Date(ms).toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
  };
  document.addEventListener('input', (e) => {
    if (!e.target || e.target.id !== 'fg-w') return;
    const box = $('#fg-sug'); const w = fgWeight();
    if (box) box.innerHTML = w ? fgCardsHtml(w) : `<p class="muted small fg-wait">${esc(tr('Forslagene kommer her når du har skrevet inn vekten.'))}</p>`;
  });
  document.addEventListener('input', (e) => {
    if (!e.target || e.target.id !== 'soc-q') return;
    Social.q = e.target.value;
    clearTimeout(Social.timer);
    Social.timer = setTimeout(() => { Social.loadUsers().then(() => { render(); const i = $('#soc-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }).catch((err) => toast(err.message, true)); }, 250);
  });
  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'test-q') {
      const q = e.target.value.trim().toLowerCase(); let n = 0;
      if (q && progCat !== 'alle') { progCat = 'alle'; const v = e.target.value; render(); const i = $('#test-q'); if (i) { i.value = v; i.focus(); i.dispatchEvent(new Event('input', { bubbles: true })); } return; }
      $$('#tcards .tcard').forEach((c) => { const on = !q || q.split(/\s+/).every((w) => c.dataset.q.includes(w)); c.hidden = !on; if (on) n++; });
      const none = $('#tcards .tq-none'); if (none) none.hidden = n > 0;
    }
    if (e.target && e.target.id === 'an-rot' && Anat.v) { Anat.v.touched = true; Anat.v.goalAz = null; Anat.v.az = Number(e.target.value); Anat.v.draw(); }
  });
  document.addEventListener('input', (e) => { if (e.target && e.target.id === 'chat-in') { Chat.grow(); Chat.paintCtx(); } });
  document.addEventListener('toggle', (e) => { if (e.target.classList && e.target.classList.contains('ptools')) planToolsOpen = e.target.open; }, true);
  // Skriver hun inn syklusens lengde selv, er den kjent: fjern «Vet ikke».
  document.addEventListener('input', (e) => { const t = e.target; if (t && t.name === 'cycleLen' && t.form && t.form.elements.unsure) t.form.elements.unsure.checked = false; });
  // «Annet, skriv selv»: vis tekstfeltet når det velges.
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t.matches || !t.matches('select[data-own-sel]')) return;
    const inp = t.parentElement.querySelector('.own-in');
    if (inp) { inp.hidden = t.value !== OWN; if (t.value === OWN) setTimeout(() => inp.focus(), 30); }
    if (t.value === OWN) e.stopImmediatePropagation();
  }, true);
  // Et eget svar må være skrevet før skjemaet sendes. Teksten blir verdien til valglista.
  document.addEventListener('submit', (e) => {
    const f = e.target; if (!f || !f.querySelectorAll) return;
    for (const sel of f.querySelectorAll('select[data-own-sel]')) {
      if (sel.value !== OWN) continue;
      const inp = sel.parentElement.querySelector('.own-in');
      const v = ((inp && inp.value) || '').trim().slice(0, 80);
      if (!v) { e.preventDefault(); e.stopImmediatePropagation(); toast('Skriv ditt eget svar, eller velg fra lista', true); if (inp) { inp.hidden = false; inp.focus(); } return; }
      let o = sel.querySelector('option[data-own-tmp]');
      if (!o) { o = document.createElement('option'); o.dataset.ownTmp = '1'; sel.appendChild(o); }
      o.value = v; o.textContent = v; sel.value = v;
    }
  }, true);
  // Skadestatus rett i lista: lagres når feltet forlates eller Enter trykkes.
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t.classList || !t.classList.contains('own-in')) return;
    const sel = t.parentElement.querySelector('select[data-change="injstatus"]');
    const v = t.value.trim().slice(0, 80);
    if (!sel || !v) return;
    const inj = state.injuries.find((x) => x.id === sel.dataset.id);
    if (inj) { inj.status = v; touch(); toast('Lagret'); render(); }
  });
  document.addEventListener('submit', (e) => { if (e.target && e.target.matches && e.target.matches('[data-chat-form]')) { e.preventDefault(); Chat.send(); } });
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.id === 'chat-in' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && !isNative()) { e.preventDefault(); Chat.send(); }
  });

  // ---------- Ark (bottom sheet) ----------

  // Moderator: én bruker. Gi eller fjern Utøver/Toppidrettsutøver/Trener, endre rolle, moderator og passord.
  function adminUserSheet(u) {
    const until = (t) => (t && t > Date.now() ? 'til ' + new Date(t).toLocaleDateString(LOC) : '');
    const plan = (key, label, desc) => {
      const t = u[key + 'Until'];
      const has = t && t > Date.now();
      return `<section class="card" style="padding:14px">
        <div class="row"><h3 style="margin:0">${label}</h3>${has ? `<span class="pill pro">Aktiv ${esc(until(t))}</span>` : '<span class="pill">Ikke gitt</span>'}</div>
        <p class="muted small" style="margin:6px 0 10px">${desc}</p>
        <div class="chips">${[[30, '1 måned'], [90, '3 måneder'], [365, '1 år'], [3650, 'Uten slutt']].map(([d, l]) =>
          `<button type="button" class="chip" data-action="admin-pro" data-id="${esc(u.id)}" data-plan="${key}" data-days="${d}">${l}</button>`).join('')}
          ${has ? `<button type="button" class="chip" style="color:var(--red)" data-action="admin-pro" data-id="${esc(u.id)}" data-plan="${key}" data-days="0">Fjern</button>` : ''}</div></section>`;
    };
    const self = u.id === me.id;
    return `<p class="muted small" style="margin-top:-6px">@${esc(u.username)} · ${esc(TIER_TEXT[u.tier] || 'Gratis')}${u.proVia ? ` (Utøver via ${esc(u.proVia)})` : ''}${u.createdAt ? ' · med siden ' + new Date(u.createdAt).toLocaleDateString(LOC) : ''}</p>
      <section class="card" style="padding:14px"><h3 style="margin:0 0 10px">Rolle</h3>
        <div class="seg" role="group" aria-label="Rolle" style="margin:0">
          <button type="button" data-action="admin-role" data-id="${esc(u.id)}" data-role="utover" aria-pressed="${u.role !== 'coach'}">Utøver</button>
          <button type="button" data-action="admin-role" data-id="${esc(u.id)}" data-role="coach" aria-pressed="${u.role === 'coach'}">Coach</button></div>
        <div class="setting" style="cursor:default;padding:12px 0 0"><span>Moderator<br><span class="muted small">Alle funksjoner, kan gi tilgang til andre</span></span>
          ${u.fixedModerator ? '<span class="pill">Fast</span>' : self ? '<span class="pill">Deg</span>'
            : `<button type="button" class="btn small ${u.moderator ? 'danger' : 'ghost'}" data-action="admin-mod" data-id="${esc(u.id)}" data-on="${u.moderator ? '0' : '1'}">${u.moderator ? 'Fjern' : 'Gjør til moderator'}</button>`}</div></section>
      ${plan('pro', 'Utøver', 'Dagsform, trender, progresjon og AI-vurdering.')}
      ${plan('topp', 'Toppidrettsutøver', 'Alt i Utøver, pluss videohopp, 3D-anatomi, mønstre og full AI-coach.')}
      ${plan('coaching', 'Trener', 'Alt, og personlig oppfølging av utøvere. Utøverne treneren følger får Utøver inkludert.')}
      ${self ? '' : `<button type="button" class="btn block ghost" data-action="admin-reset" data-id="${esc(u.id)}" data-name="${esc(u.name)}">Nullstill passord</button>`}`;
  }


  // ---------- Profil som styrer energibehovet ----------
  // Feltene brukes både første gang (eget ark) og under Mer → Profil.
  function profileFieldsHtml(a, onb) {
    const yMax = new Date().getFullYear() - 8;
    const w = latestWeight();
    return `<h4 class="sec">Om deg</h4>
      <div class="field"><span>Kjønn</span>
        <input type="hidden" name="sex" value="${esc(a.sex || '')}">
        <div class="seg seg3" role="group" aria-label="Kjønn">${[['kvinne', 'Kvinne'], ['mann', 'Mann'], ['', 'Vil ikke oppgi']].map(([k, l]) => `<button type="button" data-sex="${k}" aria-pressed="${(a.sex || '') === k}">${l}</button>`).join('')}</div></div>
      ${onb ? '' : `<label class="switchrow cycle-opt" ${a.sex === 'kvinne' ? '' : 'hidden'}>
        <span><b>Følg menstruasjonssyklus</b><small>Settes opp med tre korte spørsmål. Fase, råd, kalender og prognose finner du under Oppfølging → Syklus.</small></span>
        <input type="checkbox" class="switch" name="cycle" value="1" ${a.cycle ? 'checked' : ''}></label>`}
      <div class="grid3">
        <div class="field"><span>Fødselsår</span><input type="number" inputmode="numeric" name="birthYear" min="1920" max="${yMax}" placeholder="f.eks. 1998" value="${esc(a.birthYear || '')}"></div>
        <div class="field"><span>Høyde (cm)</span><input type="number" inputmode="numeric" name="heightCm" min="120" max="230" placeholder="175" value="${esc(a.heightCm || '')}"></div>
        <div class="field"><span>Vekt (kg)</span><input type="text" inputmode="decimal" autocomplete="off" step="0.1" name="weightKg" min="30" max="250" placeholder="70" value="${esc(w != null ? String(w).replace('.', ',') : '')}"></div></div>
      <h4 class="sec">Idrett og mål</h4>
      ${sportPicker(a)}
      <div class="field"><span>Mål med treningen</span>${ownSelect('goal', PC.GOALS, PC.GOALS[a.goal] ? a.goal : a.goal || PC.goalOf(a))}</div>
      <h4 class="sec">Hverdagen</h4>
      <div class="field"><span>Aktivitet i hverdagen, utenom trening</span><select name="activity">${optionHtml(Object.fromEntries(Object.entries(PC.ACTIVITY).map(([k, v]) => [k, v.label])), a.activity || 'lav')}</select>
        <small>Trening hentes fra øktene du logger og planlegger, og legges til på dagene du trener.</small></div>`;
  }
  // Det skjemaet viser nå, som et utkast av profilen. Bare gyldige verdier tas med.
  function athleteDraft(form) {
    const E = form.elements; const o = {};
    const num = (n, lo, hi) => { const v = numOrNull(E[n] && String(E[n].value).replace(',', '.')); return v != null && v >= lo && v <= hi ? v : null; };
    if (E.sex) o.sex = ['mann', 'kvinne'].includes(E.sex.value) ? E.sex.value : null;
    if (E.birthYear) o.birthYear = num('birthYear', 1920, new Date().getFullYear() - 8);
    if (E.heightCm) o.heightCm = num('heightCm', 120, 230);
    if (E.weightKg) { const w = num('weightKg', 30, 250); if (w != null) o.weightKg = w; }
    if (E.sport && PC.SPORTS[E.sport.value]) o.sport = E.sport.value;
    if (E.goal) o.goal = E.goal.value === OWN ? 'egen' : E.goal.value;
    if (E.activity) o.activity = E.activity.value;
    return o;
  }
  function needFor(extra) {
    try { return PC.energyNeeds(Object.assign({}, state.athlete, Food.needInput(), extra || {}), today()); } catch (e) { return null; }
  }
  // Energibehovet slik profilen er nå, og hvor mye det endrer seg fra det lagrede.
  function profLiveHtml(draft) {
    const before = needFor();
    const after = needFor(draft);
    if (!after) return `<div class="prof-live empty">${glyph('food')}<span>Skriv inn vekten din, så regner appen ut hvor mye energi, protein og karbohydrater du trenger.</span></div>`;
    const d = before ? after.kcal - before.kcal : 0;
    const diff = (a, b, unit) => (b != null && a !== b ? `<i class="${a > b ? 'up' : 'down'}">${a > b ? '+' : '−'}${fmt(Math.abs(a - b), 0)}${unit}</i>` : '');
    const miss = after.missing.filter((x) => x !== 'hverdagsaktivitet');
    return `<div class="prof-live">
        <div class="pl-top"><span>Ditt energibehov</span>${d ? `<span class="pl-diff ${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${fmt(Math.abs(d), 0)} kcal</span>` : ''}</div>
        <div class="pl-kcal"><b>${fmt(after.kcal, 0)}</b><span>kcal per dag i snitt</span></div>
        <div class="pl-mac"><span><b>${after.prot} g</b>protein ${diff(after.prot, before && before.prot, ' g')}</span><span><b>${after.carb} g</b>karbo ${diff(after.carb, before && before.carb, ' g')}</span><span><b>${after.fat} g</b>fett ${diff(after.fat, before && before.fat, ' g')}</span></div>
        <div class="pl-why">
          <span>Hvile ${fmt(after.bmr, 0)} kcal${after.age != null ? ` · ${after.age} år` : ''}</span>
          <span>Hverdag ×${fmt(after.pal, 2)}</span>
          <span>Trening +${fmt(after.training, 0)} kcal/dag</span>
          <span>${esc(tr(after.sport))} · ${esc(tr(PC.GOALS[after.goal] || ''))}</span></div>
        ${miss.length ? `<p class="pl-miss">${glyph('alert', 'inl')} Mangler ${esc(miss.join(', '))}. Fyll ut for et mer treffsikkert tall.</p>` : ''}
      </div>`;
  }
  function profLivePaint(form) {
    const el = form && form.querySelector('.prof-live-wrap');
    if (el) el.innerHTML = profLiveHtml(athleteDraft(form));
  }
  // Etter lagring: hva som ble endret, og hva det betyr.
  function profileResultHtml(r) {
    const A = r.after; const B = r.before;
    const row = (label, a, b, unit) => `<div class="pr-row"><span>${esc(label)}</span><span>${b != null && b !== a ? `<s class="muted">${fmt(b, 0)}</s> → ` : ''}<b>${fmt(a, 0)} ${unit}</b>${b != null && b !== a ? ` <i class="${a > b ? 'up' : 'down'}">${a > b ? '+' : '−'}${fmt(Math.abs(a - b), 0)}</i>` : ''}</span></div>`;
    const body = A ? `<div class="pr-table">${row('Energi', A.kcal, B && B.kcal, 'kcal')}${row('Protein', A.prot, B && B.prot, 'g')}${row('Karbohydrater', A.carb, B && B.carb, 'g')}${row('Fett', A.fat, B && B.fat, 'g')}</div>`
      : '<p class="muted">Legg inn vekten din for å få energibehovet regnet ut.</p>';
    return `${r.first ? '<p class="muted" style="margin-top:0">Dette er utgangspunktet ditt. På treningsdager får du mer, særlig karbohydrater, og på hviledager litt mindre.</p>' : ''}
      ${body}
      ${r.changes.length ? `<h4 class="sec">Dette ble endret</h4><ul class="pr-list">${r.changes.map((c) => `<li>${glyph('ok', 'inl')}<span>${esc(c)}</span></li>`).join('')}</ul>` : ''}
      ${!r.first && A && B && A.kcal === B.kcal && !r.changes.length ? '<p class="muted small">Ingen endring i energibehovet.</p>' : ''}
      <button type="button" class="btn block" data-action="prof-done" data-id="${r.first ? 'first' : ''}" style="margin-top:14px">${r.first && !profileDone() ? 'Fortsett' : 'Se energi i dag'}</button>`;
  }

  // Idrettsvelger: de vanligste som knapper, søk gir forslag, og «Annen» med eget navn.
  function sportChips(ids, cur) {
    return ids.map((id) => { const x = PC.SPORTS[id]; return `<button type="button" class="chip" data-sport="${esc(id)}" aria-pressed="${id === cur}">${esc(x.label)}</button>`; }).join('');
  }
  function sportPicker(a) {
    const cur = PC.SPORTS[a.sport] ? a.sport : 'mosjon';
    const list = PC.POPULAR_SPORTS.includes(cur) ? PC.POPULAR_SPORTS : [cur].concat(PC.POPULAR_SPORTS);
    const x = PC.SPORTS[cur];
    return `<div class="field sportpick"><span>Idrett eller aktivitet</span>
        <input type="hidden" name="sport" value="${esc(cur)}">
        <input type="search" data-sport-q placeholder="Søk: f.eks. padel, maraton, Hyrox, klatring" autocomplete="off">
        <div class="chips" id="sport-res">${sportChips(list, cur)}</div>
        <small id="sport-kind">${esc(PC.KINDS[x.kind])}</small></div>
      <div class="field sport-other" ${x.other ? '' : 'hidden'}><span>Navn på idretten</span><input type="text" name="sportName" maxlength="40" value="${esc(a.sportName || '')}" placeholder="f.eks. Sandvolleyball"></div>`;
  }

  // ---------- Koble til (Whoop, Strava, Apple Helse / Health Connect, syklus) ----------
  // Serveren henter fra Whoop og Strava; appen viser bare rådata som er nyttige for treningen.
  const SRC_COLOR = { Whoop: '#2b2b2b', Strava: '#fc4c02', 'Apple Helse': '#ff2d55', 'Health Connect': '#4285f4', Syklus: '#e0569b', Innsjekk: 'var(--accent)' };
  const Connect = {
    status: null, data: null, at: 0, loading: null, error: null,
    async load(force) {
      if (!token || isFollower()) return null;
      if (this.loading && !force) return this.loading;
      this.at = Date.now();
      this.loading = (async () => {
        try {
          this.status = (await api('GET', '/api/connect')).providers;
          const any = Object.values(this.status).some((x) => x.connected);
          this.data = any ? await api('GET', '/api/connect/data' + (force ? '?force=1' : '')) : null;
          this.error = null;
        } catch (e) { this.error = e.message; }
        finally { this.loading = null; }
      })();
      return this.loading;
    },
    auto() {
      if (!token || isFollower() || this.loading || Date.now() - this.at < 10 * 60e3) return;
      const before = JSON.stringify([this.status, this.data]);
      this.load().then(() => { if (JSON.stringify([this.status, this.data]) !== before) render(); });
    },
    async start(p) {
      const r = await api('POST', `/api/connect/${p}/start`);
      const B = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
      if (B) await B.open({ url: r.url });
      else if (!window.open(r.url, '_blank', 'noopener')) location.href = r.url;
      this.at = 0;
    },
    async stop(p) { await api('DELETE', `/api/connect/${p}`); await this.load(true); },
    get(p) { return this.data && this.data[p] && !this.data[p].error ? this.data[p] : null; },
    // Økter fra Whoop og Strava som ikke er lagt inn i loggen eller skjult, i samme form som fra helseappen.
    pending() {
      const used = new Set(state.sessions.map((x) => x.healthId).filter(Boolean));
      const skip = new Set(Health.skipped());
      return PC.connectWorkouts({ whoop: this.get('whoop'), strava: this.get('strava') })
        .filter((w) => w.minutes >= 5 && !used.has(w.id) && !skip.has(w.id) && PC.daysBetween(w.date, today()) <= 7)
        .map((w) => ({ healthId: w.id, date: w.date, type: w.kind || 'kondisjon', minutes: w.minutes, label: w.type, source: w.source, km: w.km }));
    },
  };
  const cycleOn = () => state.athlete.sex === 'kvinne' && !!state.athlete.cycle;
  const menoOn = () => cycleOn() && state.athlete.cycleMode === 'overgang';
  // Hvor lenge en mens uten sluttdato regnes som pågående: forventet lengde + litt slingring, inntil 99 dager.
  function mensWin() { const a = state.athlete || {}; const c = cycleNow(); const pl = Math.max(Number(a.periodLen) || 0, c ? c.periodLen : 5); return Math.min(99, Math.max(10, pl + 3)); }
  // Mensen som dagen d hører til: innenfor start–slutt, eller dagen rett etter siste blødningsdag.
  function mensFor(d) {
    const win = mensWin();
    return (state.periods || []).filter((p) => p && p.start && d >= p.start && PC.daysBetween(p.start, d) < 99)
      .sort((x, y) => y.start.localeCompare(x.start))
      .find((p) => (p.end ? d <= p.end || PC.daysBetween(p.end, d) <= 1 : PC.daysBetween(p.start, d) < win || (cycleLogFor(PC.addDays(d, -1)).flow || 0) >= 1));
  }
  function cycleNow() { return cycleOn() && !menoOn() ? PC.cycleInfo(state.periods, today(), { cycleLen: state.athlete.cycleLen, periodLen: state.athlete.periodLen }) : null; }

  // ---------- AI-coach (Claude på serveren) ----------
  // Nivå fra serveren: 'full' (Toppidrettsutøver, Trener og utøvere med coach), 'tracking' (Utøver: bare vurdering), 'none' (Gratis).
  // Vurderingen regnes alltid ut lokalt (PC.assessAthlete). AI-rådene hentes på toppen, høyst hver 6. time automatisk.
  const AI_INS_KEY = 'pc.ai.ins';
  const AI = {
    loading: false, err: null, ask: {}, gen: 0,
    // Tømmer spørsmål og svar når man går ut av skjermen, så neste gang starter blankt.
    // Svar som kommer etter at man har gått videre, kastes (gen).
    reset(...scopes) { if (!scopes.length) this.err = null; (scopes.length ? scopes : Object.keys(this.ask)).forEach((k) => { delete this.ask[k]; }); this.gen++; },
    level() { return (me && me.ai) || 'none'; },
    ready() { return !!(me && me.aiReady) && !!token; },
    assess() { return PC.assessAthlete({ state, today: today(), needs: Food.need(), cycle: cycleNow(), week: energyWeek() }); },
    cached() { try { const c = JSON.parse(localStorage.getItem(AI_INS_KEY) || 'null'); return c && me && c.user === me.id ? c : null; } catch (e) { return null; } },
    async insight(force) {
      if (this.loading || this.level() === 'none' || !this.ready()) return;
      const A = this.assess();
      if (A.markers.every((m) => m.status === 'unknown')) { if (force) toast('Logg mat, søvn og økter i noen dager først', true); return; }
      const c = this.cached();
      if (!force && c && c.date === today() && Date.now() - c.at < 6 * 3600e3) return;
      // Etter en feil prøver vi ikke automatisk igjen på 10 minutter (ellers nytt kall ved hver opptegning).
      if (!force && this.failedAt && Date.now() - this.failedAt < 10 * 60e3) return;
      this.loading = true; this.err = null;
      paintAssess();
      try {
        const res = await api('POST', '/api/ai/insight', { summary: A.summary, lang: LANG });
        localStorage.setItem(AI_INS_KEY, JSON.stringify({ user: me.id, date: today(), at: Date.now(), res }));
        this.failedAt = 0;
      } catch (e) { this.err = e.message; this.failedAt = Date.now(); }
      this.loading = false;
      paintAssess();
    },
    catalog() {
      const L = Ex.lib(); if (!L) return [];
      return L.list.map((e) => ({ id: e.id, name: L.name(e, LANG), cat: e.cat }));
    },
    async run(scope, q) {
      q = String(q || '').trim();
      if (this.level() !== 'full') { toast(this.level() === 'tracking' ? 'AI-søk er med i Toppidrettsutøver. Utøver har AI-vurdering av kosthold og restitusjon.' : 'AI-søk er med i Toppidrettsutøver', true); return; }
      if (q.length < 2) { toast('Skriv hva du leter etter først', true); return; }
      if (!this.ready()) { toast('AI-coachen er ikke satt opp ennå', true); return; }
      if (scope !== 'food') await Ex.load().catch(() => {});
      if (this.ask[scope] && this.ask[scope].loading) return;
      const gen = this.gen;
      const st = this.ask[scope] = { q, loading: true };
      paintAi(scope);
      try {
        const body = { q, scope, lang: LANG, catalog: scope === 'food' ? [] : this.catalog() };
        if (scope !== 'exercise' || q.split(/\s+/).length > 2) body.summary = this.assess().summary;
        st.res = await api('POST', '/api/ai/ask', body);
      } catch (e) { st.err = e.message; }
      st.loading = false;
      if (gen !== this.gen || this.ask[scope] !== st) return;
      paintAi(scope);
    },
  };
  function assessHtml() {
    if (isFollower()) return '';
    const A = AI.assess();
    const lvl = AI.level();
    const c = lvl !== 'none' ? AI.cached() : null;
    const ai = c && c.date === today() ? c.res : null;
    const rows = A.markers.map((m) => `<details class="as-row">
        <summary><span class="sdot st-${m.status}"></span><b>${esc(tr(m.label))}</b><span class="as-v st-${m.status}">${esc(tr(m.verdict))}</span></summary>
        <p>${esc(m.tip)}</p>${ai && ai.markers[m.k] && m.status !== 'unknown' ? `<p class="ai-tip"><span class="ai-mark">${glyph('spark')}</span> ${esc(ai.markers[m.k])}</p>` : ''}</details>`).join('');
    let foot = '';
    if (lvl === 'none') foot = `<button class="ai-lock" data-go="mer" data-sub="pro"><span class="ai-mark">${glyph('spark')}</span> ${esc(tr('Personlige AI-råd er med i Utøver og Toppidrettsutøver'))}</button>`;
    else if (!AI.ready()) foot = `<p class="muted small">${esc(tr('AI-coachen er ikke satt opp på serveren ennå. Rådene over er appens egne.'))}</p>`;
    else {
      const status = AI.loading ? tr('AI-coachen ser på tallene…') : AI.err ? AI.err : ai ? `${tr('AI-råd oppdatert')} ${new Date(c.at).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' })}` : tr('Personlige råd fra AI-coachen');
      foot = `<div class="as-foot"><span class="muted small">${esc(status)}</span>
        <button class="back small" data-action="ai-refresh" ${AI.loading ? 'disabled' : ''}>${ai ? esc(tr('Oppdater')) : glyph('spark', 'inl') + ' ' + esc(tr('Få AI-råd'))}</button></div>`;
    }
    const askBox = lvl === 'full' && AI.ready() ? `<div class="ai-ask"><input type="search" id="ai-q-all" placeholder="${esc(tr('Spør AI-coachen om trening, mat eller restitusjon'))}" enterkeyhint="send" maxlength="300" value="${esc((AI.ask.all && AI.ask.all.q) || '')}">
        <button class="btn small" data-action="ai-ask" data-scope="all" aria-label="${esc(tr('Spør'))}">${glyph('spark')}</button></div><div id="ai-all">${aiResultHtml('all')}</div>` : '';
    return `<section class="card assess" id="assess">
      <div class="as-head"><h3>${esc(tr('Helhetsvurdering'))}</h3><span class="muted small">${esc(tr('siste 7 dager'))}</span></div>
      ${ai && ai.overall ? `<p class="ai-overall"><span class="ai-mark">${glyph('spark')}</span> ${esc(ai.overall)}</p>` : ''}
      <div class="as-list">${rows}</div>${foot}${askBox}</section>`;
  }
  function paintAssess() {
    const el = $('#assess');
    if (!el) return;
    const open = $$('#assess details[open] summary b').map((b) => b.textContent);
    const tmp = document.createElement('div'); tmp.innerHTML = assessHtml();
    const n = tmp.firstElementChild; if (!n) return;
    n.querySelectorAll('details').forEach((d) => { if (open.includes(d.querySelector('summary b').textContent)) d.open = true; });
    el.replaceWith(n);
  }
  function aiResultHtml(scope) {
    const st = AI.ask[scope];
    if (!st) return '';
    if (st.loading) return `<p class="muted small ai-wait"><span class="ai-mark">${glyph('spark')}</span> ${esc(tr('AI-coachen tenker…'))}</p>`;
    if (st.err) return `<p class="small danger-t">${esc(st.err)}</p>`;
    const r = st.res || {};
    const L = Ex.lib();
    const ex = (r.exercises || []).filter((x) => L && L.byId[x.id]);
    return `<div class="ai-res">${r.answer ? `<p><span class="ai-mark">${glyph('spark')}</span> ${esc(r.answer)}</p>` : ''}
      ${ex.map((x) => scope === 'exercise'
        ? `<button type="button" class="exhit" data-ex-add="${esc(x.id)}"><b>${esc(L.name(L.byId[x.id], LANG))}</b><small>${esc(x.why)}</small><span>+</span></button>`
        : `<div class="ai-item"><b>${esc(L.name(L.byId[x.id], LANG))}</b><small>${esc(x.why)}</small></div>`).join('')}
      ${(r.foods || []).map((f) => `<button type="button" class="ai-item tap" data-action="ai-food" data-q="${esc(f.name)}"><b>${esc(f.name)}</b><small>${esc(f.why)}</small></button>`).join('')}</div>`;
  }
  function paintAi(scope) {
    const el = $('#ai-' + scope);
    if (el) el.innerHTML = aiResultHtml(scope);
  }
  function aiButton(scope) {
    const lvl = AI.level();
    if (lvl === 'none' || isFollower()) return '';
    return `<button type="button" class="ai-btn${lvl === 'full' ? '' : ' locked'}" data-action="ai-ask" data-scope="${scope}"><span class="ai-mark">${glyph('spark')}</span> ${esc(tr(scope === 'food' ? 'Spør AI hva du bør spise' : 'Spør AI om øvelser'))}${lvl === 'full' ? '' : ' · Topp'}</button>`;
  }
  function connectSrc() {
    return { health: Health.enabled() ? Health.data : null, healthName: Health.name(), whoop: Connect.get('whoop'), strava: Connect.get('strava'), cycle: cycleNow(), cycleSource: 'Syklus', checkins: state.checkins };
  }
  function chosenMetrics() { return PC.pickMetrics(state.athlete.connectMetrics, cycleOn() && !menoOn()); }
  function metricValue(k, m) {
    if (!m) return '–';
    const v = m.value;
    if (typeof v !== 'number') return esc(tr(String(v)));
    if (k === 'sleep' || k === 'deep') { const m = Math.round(v * 60); return `${Math.floor(m / 60)}<small> t</small>${m % 60 ? ` ${m % 60}<small> min</small>` : ''}`; }
    return `<span data-count="${v}">${fmt(v, k === 'skinTemp' || k === 'spo2' || k === 'resp' || k === 'km7' ? 1 : 0)}</span>`;
  }
  function sparkline(series) {
    const v = (series || []).filter((x) => x != null);
    if (v.length < 2) return '';
    const min = Math.min(...v), max = Math.max(...v), span = max - min || 1;
    const pts = v.map((x, i) => `${(i / (v.length - 1) * 100).toFixed(1)},${(26 - (x - min) / span * 22).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"></polyline></svg>`;
  }
  function srcDot(name) {
    const key = String(name || '').split(' · ')[0];
    return `<i class="sdot" style="background:${SRC_COLOR[key] || 'var(--muted)'}"></i>`;
  }
  function metricTile(k, m, i) {
    const def = PC.METRICS[k];
    const unit = m && typeof m.value === 'number' && k !== 'sleep' && k !== 'deep' ? def.unit : '';
    return `<div class="cc-tile" style="--i:${i}">
      <div class="cc-l">${esc(def.label)}</div>
      <div class="cc-v">${metricValue(k, m)}${unit ? `<small> ${esc(unit)}</small>` : ''}</div>
      ${m && m.series && m.series.length > 1 ? sparkline(m.series) : `<div class="cc-sub">${m && m.sub ? esc(m.sub) : m ? '' : esc(tr('Ingen data ennå'))}</div>`}
      <div class="cc-s">${m ? srcDot(m.source) + esc(m.source) : ''}</div></div>`;
  }
  function connectedNames() {
    const out = [];
    if (Health.enabled()) out.push(Health.name());
    for (const [p, x] of Object.entries(Connect.status || {})) if (x.connected) out.push(x.label);
    if (cycleOn()) out.push('Syklus');
    return out;
  }
  const METRIC_HELP = {
    hrv: 'Variasjonen mellom hjerteslagene. Høyere enn det som er vanlig for deg tyder på god restitusjon. Lavere kan bety stress, sykdom eller for lite søvn.',
    rhr: 'Pulsen i hvile, best målt om morgenen. Noen slag over det vanlige kan bety at kroppen ikke har hentet seg inn.',
    sleep: 'Total søvn siste natt. De fleste som trener mye, trenger 7 til 9 timer.',
    deep: 'Dyp søvn er når kroppen reparerer mest. Den varierer mye fra natt til natt.',
    spo2: 'Hvor mye oksygen blodet frakter. Normalt ligger det mellom 95 og 100 prosent.',
    skinTemp: 'Avvik i hudtemperatur fra det vanlige. En økning kan komme før sykdom eller henge sammen med syklusen.',
    resp: 'Pust per minutt under søvn. En tydelig økning kan tyde på sykdom eller stress.',
    train7: 'Minutter med trening de siste sju dagene, fra alle kildene dine.',
    km7: 'Distanse de siste sju dagene fra løping, sykling og gåing.',
    last: 'Den siste økta som er hentet fra klokken eller appene dine.',
    steps: 'Skritt i dag. Hverdagsaktivitet teller også for restitusjon og energibruk.',
    cycle: 'Hvor du er i syklusen. Rådene tilpasses fasen.',
    nextPeriod: 'Når neste mens ventes, beregnet fra syklusene du har logget.',
  };
  let ccOpen = null;
  function ccDetail(k, m) {
    const def = PC.METRICS[k];
    const unit = m && typeof m.value === 'number' && k !== 'sleep' && k !== 'deep' ? def.unit : '';
    return `<div class="cc-detail" id="cc-detail">
      <div class="cc-dh"><div><div class="cc-l">${esc(tr(def.label))}</div>
        <div class="cc-dv">${metricValue(k, m)}${unit ? `<small> ${esc(unit)}</small>` : ''}</div></div>
        ${m && m.series && m.series.length > 1 ? sparkline(m.series) : ''}</div>
      ${m && m.sub ? `<div class="cc-sub">${esc(m.sub)}</div>` : ''}
      <p class="cc-help">${esc(tr(METRIC_HELP[k] || ''))}</p>
      <div class="cc-s">${m ? srcDot(m.source) + esc(m.source) + (m.date ? ' · ' + esc(shortDate(m.date)) : '') : esc(tr('Ingen data ennå'))}</div></div>`;
  }
  function connectCard() {
    if (isFollower()) return '';
    const M = PC.connectMetrics(connectSrc(), today());
    // Søvn, HRV og hvilepuls vises allerede i flisene på Hjem, så de tas ikke med to ganger.
    const keys = chosenMetrics().filter((k) => !['sleep', 'hrv', 'rhr'].includes(k));
    const names = connectedNames();
    const has = keys.some((k) => M[k]);
    if (ccOpen && !keys.includes(ccOpen)) ccOpen = null;
    const unitOf = (k) => (M[k] && typeof M[k].value === 'number' && k !== 'sleep' && k !== 'deep' ? PC.METRICS[k].unit : '');
    const chip = (k, i) => `<button type="button" class="cc-chip${ccOpen === k ? ' on' : ''}${M[k] ? '' : ' none'}" data-cc="${k}" aria-expanded="${ccOpen === k}" aria-controls="cc-detail" style="--i:${i}">
      <span class="cc-l">${esc(tr(PC.METRICS[k].label))}</span>
      <span class="cc-v">${metricValue(k, M[k])}${unitOf(k) ? `<small> ${esc(unitOf(k))}</small>` : ''}</span></button>`;
    return `<section class="card connect-card">
      <button type="button" class="cc-head" data-go="mer" data-sub="koble"><h3>Koble til</h3>
        <span class="cc-srcs">${names.length ? names.map((n) => `<span>${srcDot(n)}${esc(n)}</span>`).join('') : `<span class="muted">${esc(tr('Apple Watch, Garmin, Polar, Samsung og alle andre klokker'))}</span>`}</span>
        <span class="chev" aria-hidden="true">›</span></button>
      ${has ? `<div class="cc-chips">${keys.map(chip).join('')}</div>${ccOpen ? ccDetail(ccOpen, M[ccOpen]) : ''}`
        : names.length || state.checkins.some((c) => c.hrv != null || c.restingHr != null) ? ''
        : `<p class="muted small" style="margin:2px 0 2px;text-align:left">${esc(tr('Hent søvn, HRV, hvilepuls og økter fra klokken eller appene du bruker.'))}</p>`}
    </section>`;
  }

  function cycleRing(c) {
    const R = 52, C = 2 * Math.PI * R, L = c.length;
    const seg = (from, to, cls) => { const a = (from - 1) / L, b = Math.min(1, to / L); return `<circle class="${cls}" cx="70" cy="70" r="${R}" stroke-dasharray="${((b - a) * C - 2).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-a * C).toFixed(1)}"></circle>`; };
    const ang = ((Math.min(c.day, L) - 0.5) / L) * 2 * Math.PI - Math.PI / 2;
    const mx = 70 + R * Math.cos(ang), my = 70 + R * Math.sin(ang);
    return `<svg class="cring" viewBox="0 0 140 140" aria-hidden="true"><g transform="rotate(-90 70 70)">
      ${seg(1, c.periodLen, 'c-mens')}${seg(c.periodLen + 1, c.ovulationDay - 2, 'c-fol')}${seg(c.ovulationDay - 1, c.ovulationDay + 1, 'c-ov')}${seg(c.ovulationDay + 2, L, 'c-lut')}</g>
      <circle class="c-mark" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7"></circle>
      <text x="70" y="66" text-anchor="middle" class="c-day">${esc(tr('Dag'))} ${c.day}</text>
      <text x="70" y="86" text-anchor="middle" class="c-of">${esc(tr('av'))} ${L}</text></svg>`;
  }

