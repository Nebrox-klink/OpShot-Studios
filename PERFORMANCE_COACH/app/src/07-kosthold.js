  // ---------- Felles skjemadeler: valg man trykker på i stedet for felt man fyller ut ----------
  // Knapper der ett valg er aktivt. Virker som vanlige radioknapper, så FormData får verdien.
  function pickChips(name, items, cur, opts) {
    const o = opts || {};
    return `<div class="pq ${o.cls || ''}" role="radiogroup">${items.map((it) => {
      const [v, l, sub, extra] = Array.isArray(it) ? it : [it, it];
      return `<label class="pk-c"><input type="radio" name="${esc(name)}" value="${esc(v)}" ${String(v) === String(cur) ? 'checked' : ''} ${extra || ''}><span>${o.html ? l : esc(l)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></label>`;
    }).join('')}</div>`;
  }
  // En skala man trykker på (f.eks. 1–10), med et ord under som endrer seg etter valget.
  function scalePick(name, lo, hi, cur, say, ends) {
    const word = (v) => (say ? say(v) : '');
    const n = [];
    for (let v = lo; v <= hi; v++) n.push(`<label class="sc-n" style="--t:${(v - lo) / (hi - lo)}"><input type="radio" name="${esc(name)}" value="${v}" ${Number(cur) === v && cur !== '' && cur != null ? 'checked' : ''} data-say="${esc(word(v))}"><span>${v}</span></label>`);
    return `<div class="sc${hi - lo > 6 ? ' many' : ''}"><div class="sc-row">${n.join('')}</div>
      <div class="sc-foot"><small>${esc(ends ? ends[0] : '')}</small><b class="sc-say">${cur != null && cur !== '' ? esc(word(Number(cur))) : ''}</b><small>${esc(ends ? ends[1] : '')}</small></div></div>`;
  }
  // Datoknapper: «I dag», «I går» eller en annen dato. Verdien ligger i et skjult datofelt.
  function dateQuick(name, cur, opts) {
    const o = opts || {};
    const t = today(), y = PC.addDays(t, -1);
    const items = o.items || [['today', tr('I dag')], ['yesterday', tr('I går')]];
    const val = (q) => q === 'today' ? t : q === 'yesterday' ? y : q === 'none' ? '' : /^[+-]?\d+$/.test(q) ? PC.addDays(t, Number(q)) : null;
    let sel = items.find(([q]) => val(q) === (cur || ''));
    const other = !sel;
    return `<div class="dq">${pickChips(name + '__q', items.concat([['other', tr('Velg dato')]]).map(([q, l]) => [q, l, '', `data-dq="${esc(name)}"`]), sel ? sel[0] : 'other')}
      <input type="date" name="${esc(name)}" value="${esc(cur || '')}" class="dq-date"${other ? '' : ' hidden'}></div>`;
  }
  function dqValue(q) {
    const t = today();
    return q === 'today' ? t : q === 'yesterday' ? PC.addDays(t, -1) : q === 'none' ? '' : /^[+-]?\d+$/.test(q) ? PC.addDays(t, Number(q)) : null;
  }
  // Stort tall med − og +.
  function numStep(name, cur, step, unit, opts) {
    const o = opts || {};
    return `<div class="ns"><button type="button" class="ns-b" data-num-step="${esc(name)}" data-d="-${step}" aria-label="${esc(tr('Mindre'))}">−</button>
      <label class="ns-v"><input type="text" inputmode="decimal" autocomplete="off" name="${esc(name)}" value="${esc(cur ?? '')}" placeholder="${esc(o.ph || '–')}" ${o.req ? 'required' : ''}><span class="ns-u">${esc(unit || '')}</span></label>
      <button type="button" class="ns-b" data-num-step="${esc(name)}" data-d="${step}" aria-label="${esc(tr('Mer'))}">+</button></div>`;
  }
  // Kroppskart for skader, sett forfra. Venstre side på skjermen er utøverens høyre.
  const BODY_PARTS = {
    hode: ['Hode og nakke'], skulder: ['Skulder', 1], bryst: ['Bryst og ribbein'], mage: ['Mage og hofteleddsbøyer'],
    arm: ['Arm og albue', 1], haand: ['Håndledd og hånd', 1], hofte: ['Hofte og lyske', 1], laar: ['Lår', 1],
    kne: ['Kne', 1], legg: ['Legg og akilles', 1], fot: ['Ankel og fot', 1],
    nakke: ['Nakke'], ovrerygg: ['Øvre rygg'], korsrygg: ['Korsrygg'], baksidelaar: ['Baksiden av låret', 1], annet: ['Annet'],
  };
  function bodyMap() {
    const P = (part, side, shape) => shape.replace('<', `<`).replace(/^<(\w+)/, `<$1 class="bm-p" data-part="${part}" data-side="${side}"`);
    const pair = (part, l, r) => P(part, 'høyre', l) + P(part, 'venstre', r);
    return `<div class="bm"><svg viewBox="0 0 160 290" role="img" aria-label="${esc(tr('Trykk der det gjør vondt'))}">
      <text x="34" y="14" class="bm-lbl">H</text><text x="120" y="14" class="bm-lbl">V</text>
      ${P('hode', '', '<circle cx="80" cy="24" r="16"/>')}
      ${pair('skulder', '<ellipse cx="54" cy="62" rx="13" ry="10"/>', '<ellipse cx="106" cy="62" rx="13" ry="10"/>')}
      ${P('bryst', '', '<rect x="66" y="54" width="28" height="40" rx="9"/>')}
      ${P('mage', '', '<rect x="66" y="96" width="28" height="34" rx="9"/>')}
      ${pair('arm', '<rect x="36" y="74" width="15" height="56" rx="7.5"/>', '<rect x="109" y="74" width="15" height="56" rx="7.5"/>')}
      ${pair('haand', '<rect x="34" y="133" width="15" height="26" rx="7"/>', '<rect x="111" y="133" width="15" height="26" rx="7"/>')}
      ${pair('hofte', '<rect x="62" y="133" width="17" height="22" rx="7"/>', '<rect x="81" y="133" width="17" height="22" rx="7"/>')}
      ${pair('laar', '<rect x="62" y="157" width="17" height="45" rx="8"/>', '<rect x="81" y="157" width="17" height="45" rx="8"/>')}
      ${pair('kne', '<rect x="63" y="204" width="15" height="17" rx="7"/>', '<rect x="82" y="204" width="15" height="17" rx="7"/>')}
      ${pair('legg', '<rect x="63" y="223" width="15" height="42" rx="7"/>', '<rect x="82" y="223" width="15" height="42" rx="7"/>')}
      ${pair('fot', '<rect x="59" y="267" width="19" height="14" rx="6"/>', '<rect x="82" y="267" width="19" height="14" rx="6"/>')}
      </svg>
      <div class="bm-side">
        <p class="bm-say"><span class="muted">${esc(tr('Trykk der det gjør vondt'))}</span></p>
        <p class="muted small">${esc(tr('Eller baksiden:'))}</p>
        <div class="pq pk-col">${['nakke', 'ovrerygg', 'korsrygg', 'baksidelaar', 'annet'].map((k) => `<button type="button" class="pk-c bm-chip" data-part="${k}" data-side=""><span>${esc(tr(BODY_PARTS[k][0]))}</span></button>`).join('')}</div>
      </div>
      <input type="hidden" name="part"><input type="hidden" name="side"></div>`;
  }
  // Ord for skalaene.
  const sayPain = (v) => tr(v === 0 ? 'Merker det knapt' : v <= 3 ? 'Litt øm' : v <= 6 ? 'Gjør vondt' : v <= 8 ? 'Begrenser treningen' : 'Kan ikke trene');
  const sayWeek = (v) => tr(v <= 3 ? 'Dårlig' : v <= 5 ? 'Middels' : v <= 7 ? 'Bra' : v <= 9 ? 'Veldig bra' : 'Perfekt');
  const INJ_STATUS = [['aktiv', 'Gjør vondt nå'], ['under behandling', 'Får behandling'], ['gjenopptatt', 'Bra igjen']];
  const GOAL_KINDS = [['prosess', 'Prosess', 'Det du gjør hver uke'], ['prestasjon', 'Prestasjon', 'Et resultat du vil nå'], ['utvikling', 'Utvikling', 'Noe du vil bli bedre på']];
  const TEST_STEP = { s: 0.01, cm: 0.5, kg: 2.5, m: 20, reps: 1, repetisjoner: 1, sek: 1, "m/s": 0.05, W: 10, min: 0.1, "nivå": 0.5, "slag/min": 1, ms: 1 };
  function allWeighIns() {
    const m = new Map();
    for (const c of state.checkins) if (c.bodyMassKg != null) m.set(c.date, Number(c.bodyMassKg));
    for (const w of state.weighIns || []) m.set(w.date, Number(w.kg));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([date, kg]) => ({ date, kg }));
  }

  function optionHtml(items, selected) {
    return Object.entries(items).map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(selected) ? ' selected' : ''}>${esc(l)}</option>`).join('');
  }
  // Valgliste med «Annet, skriv selv» til slutt. Et eget svar som er lagret fra før, vises i tekstfeltet.
  // Før skjemaet sendes, gjøres teksten om til selve verdien (se submit-lytteren), så FORMS leser den som vanlig.
  const OWN = '__own';
  function ownSelect(name, items, cur, attrs) {
    const custom = cur != null && cur !== '' && !Object.prototype.hasOwnProperty.call(items, cur);
    return `<span class="own-sel"><select name="${esc(name)}" data-own-sel ${attrs || ''}>${optionHtml(items, custom ? OWN : cur)}<option value="${OWN}"${custom ? ' selected' : ''}>Annet, skriv selv …</option></select>
      <input type="text" class="own-in" maxlength="80" placeholder="Skriv ditt eget svar" aria-label="Eget svar" value="${custom ? esc(cur) : ''}"${custom ? '' : ' hidden'}></span>`;
  }

  // ---------- Kosthold: matdagbok, matvaresøk og strekkodeskanner ----------
  // Søk går via serveren (/api/food), som slår opp i Matvaretabellen, Livsmedelsverket, USDA FoodData Central og Open Food Facts.
  // Hver loggført matvare lagrer næringsinnhold per 100 g, så dagbok og summer virker uten nett.

  const SCAN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8V5.5a2 2 0 0 1 2-2H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16M8 20.5H5.5a2 2 0 0 1-2-2V16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7 8v8M10 8v8M12.5 8v8M15 8v8M17.5 8v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  const SOURCE_TEXT = { mvt: 'Matvaretabellen', slv: 'Livsmedelsverket (Sverige)', fdc: 'USDA (USA)', off: 'Open Food Facts', kassal: 'Norsk dagligvare (Kassalapp)', est: 'Estimat for en typisk rett', egen: 'Egen', dish: 'Egen rett' };
  const NUT = Object.fromEntries(PC.NUTRIENTS.map((x) => [x.k, x]));

  const Food = {
    date: null,
    results: null,
    query: '',
    pick: null,
    meal: null,
    timer: null,
    seq: 0,
    entries(date) { return (state.foods || []).filter((x) => x.date === date); },
    recent() { return state.foodRecent || []; },
    // Personlig dagsbehov ut fra profil (alder, kjønn, høyde, hverdagsaktivitet, idrett), vekt, logget trening og søvn.
    need() {
      return PC.energyNeeds(Object.assign({}, state.athlete, Food.needInput()));
    },
    needInput() {
      const mon = weekStartOf(today());
      return { weightKg: latestWeight(), weighIns: state.weighIns, weekSessions: state.sessions.filter((x) => x.date >= mon), sessions: state.sessions, checkins: state.checkins, profileAnswers: state.profile && state.profile.answers, profileRaw: state.profile && state.profile.raw, profileOwn: state.profile && state.profile.own, reviews: state.reviews, foods: state.foods, injuries: state.injuries };
    },
    goal() {
      const g = foodGoalNow();
      if (g && g.kcal) return g;
      return Food.need();
    },
    async search(q) {
      const my = ++Food.seq;
      Food.query = q;
      if (q.trim().length < 2) { Food.results = null; paintFoodResults(); return; }
      Food.results = 'loading';
      paintFoodResults();
      try {
        const r = await api('GET', '/api/food/search?q=' + encodeURIComponent(q.trim()));
        if (my !== Food.seq) return;
        Food.results = r.items || [];
        Food.brandedDown = !!r.brandedUnavailable;
      } catch (e) {
        if (my !== Food.seq) return;
        Food.results = { error: e.status === 0 ? 'Ingen nettforbindelse. Søk krever nett, men nylig brukte matvarer virker uten.' : e.message };
      }
      paintFoodResults();
    },
    async barcode(code) {
      const r = await api('GET', '/api/food/barcode/' + encodeURIComponent(code));
      return r.item;
    },
    // Brukerens egen standardporsjon for en matvare («min porsjon»), lagret per matvare.
    withMine(item) { const g = item && state.myPortions && state.myPortions[item.id]; return g > 0 ? Object.assign({}, item, { myPortion: g }) : item; },
    amtItem() { const x = Food.previewItem; return x && x.ref && !x.portions ? Food.itemFor(x) : x; },
    // Matvaren bak en loggført linje, med mål (fedd, dl …): fra linjen selv eller fra «nylig brukt».
    itemFor(x) {
      if (x.portions) return x;
      const r = Food.recent().find((y) => y.id === x.ref);
      return Object.assign({}, x, { portions: (r && r.portions) || [] });
    },
    add(item, grams, meal, date, portion, amt) {
      const entry = {
        id: uid(), date, meal, grams: Math.round(grams * 10) / 10,
        name: item.name, brand: item.brand || '', source: item.source, ref: item.id, n: item.n, proc: item.proc || undefined,
        portions: (item.portions || []).slice(0, 12), portion: portion || null, amt: amt || null, createdAt: Date.now(),
      };
      state.foods = (state.foods || []).concat(entry);
      // Nylig brukt: siste 40 ulike matvarer, med porsjoner, til raske valg og bruk uten nett.
      const rest = Food.recent().filter((x) => x.id !== item.id);
      state.foodRecent = [{ id: item.id, name: item.name, brand: item.brand || '', source: item.source, n: item.n, proc: item.proc || undefined, portions: item.portions || [], lastGrams: entry.grams, lastAmt: entry.amt }]
        .concat(rest).slice(0, 40);
      touch();
      return entry;
    },
  };

  // ---------- Egne retter fra ingredienslister ----------
  // Lim inn tekst eller ta bilde/skjermbilde av ingrediensene. Serveren finner matvarene, appen regner ut
  // næringsinnholdet per 100 g og per porsjon, og retten lagres (Pro) så den kan logges med ett trykk.
  const dishItem = (d) => ({
    id: 'dish:' + d.id, dishId: d.id, name: d.name, source: 'dish', n: d.n,
    portions: [{ name: d.servings > 1 ? `porsjon (1/${d.servings})` : 'porsjon', g: Math.round(d.totalG / (d.servings || 1)) },
      ...(d.servings > 1 ? [{ name: 'hele retten', g: d.totalG }] : [])],
  });

  const Recipe = {
    editId: null, name: '', text: '', servings: 4, lines: null, busy: false, ocr: '', searchRow: null, searchResults: null, timer: null, seq: 0, mode: 'list', shot: null,
    start(dish, mode) {
      Object.assign(Recipe, { wasFood: false, est: null, editId: null, name: '', text: '', servings: mode === 'plate' ? 1 : 4, lines: null, busy: false, ocr: '', searchRow: null, searchResults: null, mode: mode === 'plate' ? 'plate' : 'list', shot: null });
      if (dish) {
        Recipe.editId = dish.id;
        Recipe.name = dish.name;
        Recipe.servings = dish.servings || 1;
        Recipe.text = (dish.ingredients || []).map((x) => x.raw || x.name).join('\n');
        Recipe.lines = (dish.ingredients || []).map((x) => Object.assign({}, x, { options: x.item ? [x.item] : [] }));
      }
    },
    setLines(lines) {
      Recipe.lines = (lines || []).map((l) => Object.assign(l, { options: [l.item, ...(l.alts || [])].filter(Boolean), off: l.optional && !l.grams }));
    },
    aiOn() { return AI.level() !== 'none' && AI.ready(); },
    // Bilde → AI leser ingrediensene (liste) eller anslår ingredienser og gram (tallerken).
    // Uten AI leses ingredienslister med tekstgjenkjenning på telefonen.
    async photo(file, mode) {
      if (!file) return;
      if (!Recipe.aiOn()) {
        if (mode === 'plate') { toast(AI.level() === 'none' ? 'Matbilde med AI er med i Utøver.' : 'AI er ikke satt opp på serveren ennå.', true); return; }
        await Recipe.ocrImage(file);
        return;
      }
      Recipe.ocr = mode === 'plate' ? 'Ser på maten og anslår mengdene…' : mode === 'dish' ? 'Ser på hele retten og anslår mengdene…' : 'Leser ingredienslisten…';
      Recipe.busy = true;
      paintRecipe();
      try {
        const image = await imgToData(file, 1400, 1500000);
        Recipe.shot = await imgToData(file, 360, 60000);
        const r = await api('POST', '/api/ai/food-photo', { image, mode, lang: LANG });
        if (r.kind === 'none' || !(r.lines || []).length) throw new Error(mode === 'list' ? 'Fant ingen ingredienser i bildet. Prøv et skarpere bilde.' : 'Fant ingen mat i bildet. Prøv et bilde rett ovenfra med god belysning.');
        Recipe.setLines(r.lines);
        // Ferdig mat (kind plate) har anslått vekt. Valgte brukeren ingrediensliste men tok bilde av maten, sier vi det.
        Recipe.est = r.kind === 'plate' && r.margin != null ? { ai: r.aiKcal, margin: r.margin, whole: Recipe.mode !== 'plate' } : null;
        Recipe.wasFood = mode === 'list' && r.kind === 'plate';
        if (Recipe.wasFood) toast(tr('Bildet viste ferdig mat, ikke en ingrediensliste. Mengdene er anslått fra bildet.'));
        if (!Recipe.name && r.title) Recipe.name = r.title;
        if (Recipe.mode !== 'plate') { Recipe.servings = r.servings || 1; Recipe.fixServings(!r.servings); }
        Recipe.text = Recipe.lines.map((l) => l.raw || l.name).join('\n');
      } catch (e) {
        toast(e.status === 0 ? 'Ingen nettforbindelse. Bildeanalysen krever nett.' : (e && e.message) || 'Klarte ikke å lese bildet', true);
      }
      Recipe.ocr = '';
      Recipe.busy = false;
      paintRecipe();
    },
    async parse(ocr) {
      if (Recipe.text.trim().length < 3) { toast('Lim inn ingrediensene først', true); return; }
      Recipe.busy = true;
      paintRecipe();
      try {
        const r = await api('POST', '/api/food/recipe', { text: Recipe.text, ocr: !!ocr });
        Recipe.setLines(r.lines);
        if (!Recipe.name && r.title) Recipe.name = r.title;
        if (r.servings) Recipe.servings = r.servings;
        Recipe.fixServings(!r.servings);
        if (!Recipe.lines.length) toast('Fant ingen ingredienser i teksten. Én ingrediens per linje, gjerne med mengde.', true);
      } catch (e) {
        toast(e.status === 0 ? 'Ingen nettforbindelse. Å finne ingrediensene krever nett.' : e.message, true);
      }
      Recipe.busy = false;
      paintRecipe();
    },
    pick(i, item) {
      const l = Recipe.lines[i];
      if (!l || !item) return;
      if (!l.options.some((o) => o.id === item.id)) l.options.unshift(item);
      l.item = item;
      if (!l.name) { l.name = item.name; l.raw = item.name; }
      const g = PC.ingredientGrams(l, item);
      const typed = l.amtText != null ? parseAmt(l.amtText, item) : null;
      if (typed) { l.grams = typed.grams; l.estimated = typed.guess; }
      else if (!l.userGrams && g.grams > 0) { l.grams = Math.round(g.grams * 10) / 10; l.estimated = g.estimated; }
      l.off = false;
      Recipe.searchRow = null;
      Recipe.searchResults = null;
      paintRecipe();
    },
    used() { return (Recipe.lines || []).filter((l) => !l.off && l.item && l.grams > 0); },
    // Antall porsjoner: står det ikke, regnes det ut fra totalvekten og en normal porsjon av retten.
    // Står det et urimelig tall (én porsjon på 1200 g brownies), foreslås et normalt antall.
    fixServings(missing) {
      const T = Recipe.totals();
      if (!T.count) return;
      const d = { name: Recipe.name, totalG: T.totalG, n: T.n, servings: Recipe.servings };
      if (missing) { Recipe.servings = Math.max(1, Math.min(50, Math.round(T.totalG / PC.normalPortion({ name: Recipe.name, n: T.n, source: 'oppskrift' }).g))); return; }
      const sv = PC.suggestServings(d);
      if (sv) Recipe.servings = sv;
    },
    totals() { return PC.dishNutrition(Recipe.used()); },
    async search(q) {
      const my = ++Recipe.seq;
      if (q.trim().length < 2) { Recipe.searchResults = null; paintRecipeSearch(); return; }
      Recipe.searchResults = 'loading';
      paintRecipeSearch();
      try {
        const r = await api('GET', '/api/food/search?q=' + encodeURIComponent(q.trim()));
        if (my === Recipe.seq) Recipe.searchResults = r.items || [];
      } catch (e) { if (my === Recipe.seq) Recipe.searchResults = { error: e.message }; }
      if (my === Recipe.seq) paintRecipeSearch();
    },
    save() {
      const dish = Recipe.build();
      if (!dish) return null;
      state.dishes = (state.dishes || []).filter((x) => x.id !== dish.id).concat(dish);
      touch();
      return dish;
    },
    build(fallbackName) {
      const T = Recipe.totals();
      const name = Recipe.name.trim() || fallbackName || '';
      if (!name) { toast('Gi retten et navn', true); return null; }
      if (!T.count) { toast('Ingen ingredienser med mengde', true); return null; }
      const keep = (it) => ({ id: it.id, name: it.name, brand: it.brand || '', source: it.source, n: it.n, portions: it.portions || [] });
      const dish = {
        id: Recipe.editId || uid(), name, servings: Math.max(1, Math.round(Recipe.servings) || 1), totalG: T.totalG, n: T.n,
        ingredients: Recipe.used().map((l) => ({ raw: l.raw || l.name, name: l.name, qty: l.qty, unit: l.unit, grams: l.grams, item: keep(l.item) })),
        updatedAt: Date.now(),
      };
      return dish;
    },
    // Tekstgjenkjenning på telefonen (Tesseract, lastes først her). Bildet sendes ikke noe sted.
    async ocrImage(file) {
      Recipe.ocr = 'Laster tekstgjenkjenning…';
      paintRecipeOcr();
      try {
        if (!window.Tesseract) {
          await new Promise((ok, fail) => {
            const sc = document.createElement('script');
            sc.src = 'vendor/ocr/tesseract.min.js';
            sc.onload = ok; sc.onerror = () => fail(new Error('Fikk ikke lastet tekstgjenkjenningen'));
            document.head.appendChild(sc);
          });
        }
        const base = new URL('vendor/ocr/', location.href).href;
        const worker = await window.Tesseract.createWorker('nor', 1, {
          workerPath: base + 'worker.min.js', corePath: base, langPath: base, workerBlobURL: false,
          logger: (m) => {
            if (m.status === 'recognizing text') { Recipe.ocr = `Leser teksten… ${Math.round((m.progress || 0) * 100)} %`; paintRecipeOcr(); }
            else if (/loading|initializ/.test(m.status || '')) { Recipe.ocr = 'Gjør klar tekstgjenkjenning…'; paintRecipeOcr(); }
          },
        });
        const { data } = await worker.recognize(file);
        await worker.terminate();
        const txt = String(data.text || '').replace(/\n{3,}/g, '\n\n').trim();
        if (!txt) throw new Error('Fant ingen tekst i bildet. Prøv et skarpere bilde, eller lim inn teksten.');
        Recipe.text = (Recipe.text.trim() ? Recipe.text.trim() + '\n' : '') + txt;
        Recipe.ocr = '';
        Recipe.lines = null;
        await Recipe.parse(true);
      } catch (e) {
        Recipe.ocr = '';
        paintRecipe();
        toast((e && e.message) || 'Klarte ikke å lese bildet', true);
      }
    },
  };

  function latestWeight() {
    const c = sortDesc(state.checkins.filter((x) => x.bodyMassKg != null), 'date')[0];
    const a = state.athlete;
    // Vekt fra profilen brukes når den er nyere enn siste veiing i innsjekken.
    if (a.weightKg && (!c || (a.weightAt || '') >= c.date)) return a.weightKg;
    return c ? c.bodyMassKg : null;
  }

  const fmtN = (v, unit) => {
    if (v == null) return '–';
    const d = unit === 'kcal' || v >= 100 ? 0 : v >= 10 ? 1 : v >= 1 ? 1 : 2;
    return fmt(v, d);
  };

  function macroBar(label, val, goal, color) {
    const pct = goal ? Math.min(100, Math.round(val / goal * 100)) : 0;
    return `<div class="mbar"><div class="mbar-top"><span>${esc(label)}</span><span><b>${fmt(val, 0)}</b>${goal ? ` / ${fmt(goal, 0)}` : ''} g</span></div>
      <div class="mbar-track"><i style="width:${pct}%;background:${color}"></i></div></div>`;
  }

  // Under tallene i dagboka: hvorfor målet er som det er, påminnelse for i dag, eller hva som mangler for å få et mål.
  function foodTargetNote(date, g, s) {
    if (!g) {
      return `<button type="button" class="food-need" data-open-sheet="food-goal">${glyph('target')}<span><b>Få ditt eget dagsmål</b>
        <small>Skriv inn vekten, så regner appen ut resten.</small></span><span class="chev">›</span></button>`;
    }
    const parts = [];
    if (g.sessions != null) parts.push(g.sessions ? `${glyph('run', 'inl')} ${g.planned ? 'Planlagt treningsdag' : 'Treningsdag'}: ${g.sessions} ${g.sessions === 1 ? 'økt' : 'økter'}, ${fmt(g.carbPerKg, 1)} g karbo per kg`
      : `${glyph('sleep', 'inl')} Hviledag: litt mindre energi og karbohydrater`);
    let tip = '';
    if (date === today() && g.sessions != null) {
      const list = Food.entries(date);
      const r = PC.intakeReminder({ kcal: s.kcal || 0, prot: s.prot || 0, carb: s.carb || 0, fat: s.fat || 0 }, g, new Date().getHours(), { logged: list.length > 0 });
      if (r && r.text) tip = `<div class="en-tip t-${r.tone}">${glyph(r.tone === 'warn' ? 'alert' : r.tone === 'ok' ? 'ok' : 'bulb')}<p>${esc(r.text)}</p></div>`;
    }
    return `${parts.length ? `<p class="food-why">${parts.join('')}</p>` : ''}${date === today() ? fdAroundHtml() : ''}${tip}`;
  }
  // S4 Mat i dag: når neste økt i dag er, og når du bør spise før og etter. Samme plan som Hjem og Ukestruktur.
  function fdAroundHtml() {
    const items = planTodayOrNull();
    if (!items) return '';
    const n = new Date();
    const f = PC.fuelAround(items, n.getHours() * 60 + n.getMinutes());
    if (!f) return '';
    const head = f.time ? `${esc(f.title)} ${esc(tr('kl.'))} ${esc(f.time)}` : esc(f.title);
    return `<div class="fd-around"><span class="fd-ar-ic" aria-hidden="true">${glyph('clock')}</span><span><b>${esc(tr('Rundt økta'))}: ${head}</b>
      ${f.pre ? `<small>${esc(tr('Før'))}: ${esc(trTimes(f.pre))}</small>` : ''}<small>${esc(tr('Etter'))}: ${esc(trTimes(f.post))}</small></span></div>`;
  }
  // Oversetter en setning med klokkeslett: tiden tas ut, setningen slås opp, og tiden settes inn igjen.
  function trTimes(t) {
    const m = String(t).match(/\d{2}:\d{2}/);
    return m ? tr(t.replace(m[0], '{t}')).replace('{t}', m[0]) : tr(t);
  }
  // Nylig brukt: det du pleier å spise, ett trykk åpner mengden (starter på én normal porsjon).
  function fdRecentHtml(d) {
    const rec = Food.recent().slice(0, 8);
    if (!rec.length) return '';
    return `<div class="fd-rec"><div class="lg-lbl">${esc(tr('Nylig brukt'))}</div><div class="fd-rec-row">${rec.map((x, i) => `<button type="button" class="fd-rc" data-food-hit="${i}" data-list="recent" data-meal="${PC.mealFor()}" data-date="${esc(d)}">
      <b>${esc(x.name)}</b><small>${x.lastGrams ? `${esc(tr('sist'))} ${fmt(x.lastGrams, 0)} g` : esc(tr('Legg til'))}</small></button>`).join('')}</div></div>`;
  }

  function foodSummaryHtml(date, compact) {
    const T = PC.foodTotals(Food.entries(date));
    const s = T.sum;
    const g = dayTarget(date) || Food.goal();
    const kcal = s.kcal || 0;
    const left = g ? g.kcal - kcal : null;
    const pct = g ? Math.min(100, Math.round(kcal / g.kcal * 100)) : 0;
    return `<div class="food-sum">
        ${compact ? '' : `<div class="fd-top"><span class="lg-lbl">Energi</span>
          <span class="fd-links"><button type="button" data-open-sheet="food-nutr" data-id="${esc(date)}">Næring</button><button type="button" data-open-sheet="food-goal">${foodGoalNow() ? 'Endre mål' : 'Dagsmål'}</button></span></div>`}
        <div class="food-kcal"><div><span class="big">${fmt(kcal, 0)}</span> <span class="muted">${g ? `av ${fmt(g.kcal, 0)} ` : ''}kcal</span></div>
          ${g ? `<span class="pill ${left < 0 ? 'warn' : ''}">${left < 0 ? `${fmt(-left, 0)} over` : `${fmt(left, 0)} igjen`}</span>` : ''}</div>
        ${g ? `<div class="mbar-track lg"><i style="width:${pct}%;background:var(--accent)"></i></div>` : ''}
        <div class="mbars">${macroBar('Protein', s.prot || 0, g && g.prot, 'var(--blue)')}${macroBar('Karbo', s.carb || 0, g && g.carb, 'var(--green)')}${macroBar('Fett', s.fat || 0, g && g.fat, 'var(--yellow, #ffcc00)')}</div>
        ${compact ? '' : foodTargetNote(date, g, s)}
      </div>`;
  }

  function foodHomeCard() {
    const t = today();
    const list = Food.entries(t);
    return `<h2>Kosthold i dag</h2>
      <button class="card tap" data-action="food-open">${list.length ? foodSummaryHtml(t, true)
        : `<b>Ingen mat logget i dag</b><div class="muted small">Søk eller skann strekkoden, så regner appen ut kalorier, makro og vitaminer.</div>`}</button>`;
  }

  function logSeg() {
    return `<div class="seg" role="group" aria-label="Hva vil du logge?">
      <button type="button" data-action="log-mode" data-id="okt" aria-pressed="${logMode !== 'mat'}">Økt</button>
      <button type="button" data-action="log-mode" data-id="mat" aria-pressed="${logMode === 'mat'}">Mat</button></div>`;
  }

  function foodDayName(d) {
    return d === today() ? tr('i dag') : d === PC.addDays(today(), -1) ? tr('i går')
      : new Date(d + 'T12:00').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function viewMat() {
    const d = Food.date || today();
    const entries = Food.entries(d);
    const label = foodDayName(d);
    const show = fdShow();
    const meals = Object.entries(PC.MEALS).map(([k, name]) => {
      const list = entries.filter((x) => x.meal === k);
      const sum = PC.foodTotals(list).sum;
      return `<div class="fd-meal">
        <div class="fd-mh"><b>${esc(name)}</b><span>${list.length ? fdEnergy(sum.kcal || 0, show) : ''}</span>
          <button type="button" class="fd-add" data-action="food-add" data-id="${k}" aria-label="Legg til i ${esc(name.toLowerCase())}">+</button></div>
        ${list.length ? fdMacroLine(sum) : ''}
        ${list.map((x) => { const a = PC.foodAmount(x); return `<button type="button" class="fd-item" data-open-sheet="food-entry" data-id="${esc(x.id)}">
            <span><b>${esc(x.name)}</b><small>${esc(x.brand ? x.brand + ' · ' : '')}${fmt(x.grams, 0)} g${entryAmountText(x) ? ' · ' + esc(entryAmountText(x)) : ''}</small></span>
            ${show === 'makro' ? `<span class="fd-mac">${fdMacroChips(a)}</span>` : `<em class="fd-en">${fdEnergy(a.kcal || 0, show)}</em>`}</button>`; }).join('')}</div>`;
    }).join('');
    const showSeg = `<div class="fd-show" role="group" aria-label="${esc(tr('Vis for hver matvare'))}"><span>${esc(tr('Vis per matvare'))}</span>
      ${[['kcal', 'kcal'], ['kj', 'kJ'], ['makro', tr('Makro')]].map(([k, l]) => `<button type="button" data-action="fd-show" data-id="${k}" aria-pressed="${show === k}">${esc(l)}</button>`).join('')}</div>`;
    const dishes = state.dishes || [];
    return `<div class="screen-head"><h1>Logg</h1></div>
      ${logSeg()}
      <div class="daynav"><button class="iconbtn" data-action="food-day" data-id="-1" aria-label="Forrige dag">‹</button>
        <label class="daypick"><b>${esc(label.charAt(0).toUpperCase() + label.slice(1))}</b>${glyph('calendar', 'inl')}
          <input type="date" name="food-date" value="${d}" max="${today()}" aria-label="${esc(tr('Velg dag'))}"></label>
        <button class="iconbtn" data-action="food-day" data-id="1" aria-label="Neste dag" ${d >= today() ? 'disabled' : ''}>›</button></div>
      <section class="card fd-sum">${foodSummaryHtml(d)}</section>
      <div class="fd-search"><button type="button" class="fd-q" data-action="food-add">${glyph('search')}<span>Søk etter mat</span></button>
        <button type="button" class="fd-scan" data-action="food-photo" aria-label="${esc(tr('Ta bilde av maten'))}">${glyph('camera')}</button>
        <button type="button" class="fd-scan" data-action="food-scan" aria-label="Skann strekkode eller QR-kode">${SCAN_ICON}</button></div>
      ${fdRecentHtml(d)}
      ${showSeg}
      <section class="card fd-meals">${meals}</section>
      <div class="lg-lbl fd-sec">Mine retter</div>
      <section class="card fd-meals">
        ${moreRows(dishes.map((x) => `<button type="button" class="fd-item" data-open-sheet="dish" data-id="${esc(x.id)}">
          <span><b>${esc(x.name)}</b><small>${x.servings} porsjon${x.servings > 1 ? 'er' : ''} · ${(x.ingredients || []).length} ingredienser</small></span>
          <em>${fmt((x.n.kcal || 0) * x.totalG / 100 / (x.servings || 1), 0)}</em></button>`), '')}
        <button type="button" class="fd-new" data-action="rec-new"><span class="fd-add" aria-hidden="true">+</span><span><b>Ny rett</b><small>Bilde av hele retten eller ingrediensliste</small></span></button>
      </section>
      <p class="muted small fd-src">Næringsinnhold fra Matvaretabellen (Mattilsynet), Livsmedelsverket, USDA FoodData Central, norske dagligvarer via Kassalapp og Open Food Facts. Merkevarer i Open Food Facts legges inn av frivillige og kan mangle vitaminer og mineraler.</p>`;
  }

  // Hva hver matvare i dagboken viser: kcal, kJ eller makro (protein, karbo, fett). Lagres på enheten.
  function fdShow() { const v = localStorage.getItem('pc.fdShow'); return v === 'kj' || v === 'makro' ? v : 'kcal'; }
  function fdEnergy(kcal, show) { return show === 'kj' ? `${fmt(kcal * 4.184, 0)} <small>kJ</small>` : `${fmt(kcal, 0)} <small>kcal</small>`; }
  const FD_MAC = [['prot', 'P', '#0a84ff'], ['carb', 'K', '#ff9f0a'], ['fat', 'F', '#bf5af2']];
  function fdMacroChips(a) { return FD_MAC.map(([k, l, c]) => `<i style="--mc:${c}"><b>${l}</b>${fmt(a[k] || 0, a[k] && a[k] < 10 ? 1 : 0)}</i>`).join(''); }
  // Måltidets makro: gram og en stripe som viser fordelingen av energien.
  function fdMacroLine(sum) {
    const e = FD_MAC.map(([k, , c]) => [c, (sum[k] || 0) * (k === 'fat' ? 9 : 4)]); const tot = e.reduce((x, y) => x + y[1], 0);
    return `<div class="fd-mm"><span class="fd-mbar">${tot ? e.map(([c, v]) => `<i style="flex:${v} 1 0;background:${c}"></i>`).join('') : ''}</span>
      ${FD_MAC.map(([k, l, c]) => `<span style="--mc:${c}"><i></i>${esc(tr({ P: 'Protein', K: 'Karbo', F: 'Fett' }[l]))} <b>${fmt(sum[k] || 0, 0)} g</b></span>`).join('')}</div>`;
  }
  // Retter (estimater og egne retter) vises per porsjon, matvarer og ingredienser per 100 g.
  function servingOf(x) {
    if (!x || (x.source !== 'est' && x.source !== 'dish')) return null;
    const np = PC.normalPortion(x);
    const p = { name: np.q > 1 ? `${np.q} ${np.k}` : np.k, g: np.g };
    const name = tr(p.name);
    return { name, short: name.replace(/\s*\(.*\)\s*/g, '').trim() || 'porsjon', g: p.g, kcal: ((x.n && x.n.kcal) || 0) * p.g / 100 };
  }
  function kcalText(x) {
    const s = servingOf(x);
    return s ? `${fmt(s.kcal, 0)} kcal per ${s.short} (${fmt(s.g, 0)} g) · ${fmt(x.n.kcal, 0)} kcal per 100 g` : `${fmt(x.n.kcal, 0)} kcal per 100 g`;
  }
  function foodHitHtml(x, i, list) {
    const s = servingOf(x);
    return `<button class="item tap food-hit" data-food-hit="${i}" data-list="${list}">
      <div><div class="t">${esc(x.name)}</div><div class="s">${esc(x.brand ? x.brand + ' · ' : '')}${esc(SOURCE_TEXT[x.source] || '')}${s ? ` · ${esc(s.name)} ${fmt(s.g, 0)} g` : ''}${x.lastGrams ? ` · sist ${fmt(x.lastGrams, 0)} g` : ''}</div></div>
      <span class="kc"><b>${fmt(s ? s.kcal : x.n.kcal, 0)}</b><small>${s ? 'kcal/' + esc(s.short) : 'kcal/100 g'}</small></span></button>`;
  }

  function foodResultsHtml() {
    const r = Food.results;
    const dishes = (state.dishes || []).map(dishItem);
    const q = (Food.query || '').trim().toLowerCase();
    const myHits = (q ? dishes.filter((d) => d.name.toLowerCase().includes(q)) : dishes).slice(0, 10);
    const mine = myHits.length ? `<h4 class="sec">Mine retter</h4><div class="list">${moreRows(myHits.map((x) => foodHitHtml(x, dishes.indexOf(x), 'dishes')), '', q ? 10 : 3)}</div>` : '';
    if (r == null) {
      const rec = Food.recent();
      return mine + (rec.length ? `<h4 class="sec">Nylig brukt</h4><div class="list">${moreRows(rec.slice(0, 15).map((x, i) => foodHitHtml(x, i, 'recent')), '')}</div>`
        : mine ? '' : '<p class="muted small" style="text-align:center;margin:18px 0">Skriv for eksempel «havregryn», «egg» eller et merke som «Tine».<br>Eller skann strekkoden på pakken.</p>');
    }
    if (r === 'loading') return mine + '<p class="muted small" style="text-align:center;margin:18px 0">Søker…</p>';
    if (r.error) return mine + `<div class="empty">${esc(r.error)}</div>`;
    if (!r.length) return mine + `<div class="empty">Fant ingen treff på «${esc(Food.query)}». Prøv et kortere eller annet ord.</div>`;
    // Matvarer: offisielle tabeller uten strekkode. Merkevarer: varer med strekkode (USDA og Open Food Facts).
    const est = r.map((x, i) => [x, i]).filter(([x]) => x.source === 'est');
    const isGen = (x) => x.source === 'mvt' || x.source === 'slv' || (x.source === 'fdc' && !x.code);
    const gen = r.map((x, i) => [x, i]).filter(([x]) => isGen(x));
    const br = r.map((x, i) => [x, i]).filter(([x]) => !isGen(x) && x.source !== 'est');
    const estHtml = est.length ? `<h4 class="sec">Retter (estimat)</h4><div class="list">${est.map(([x, i]) => foodHitHtml(x, i, 'results')).join('')}</div>` : '';
    const genHtml = gen.length ? `<h4 class="sec">Matvarer</h4><div class="list">${gen.map(([x, i]) => foodHitHtml(x, i, 'results')).join('')}</div>` : '';
    // Retter først når søket ser ut som et rettnavn («kebabpizza»), ellers etter de rene matvarene («egg»).
    const fold = (t) => String(t || '').toLowerCase();
    const estFirst = est.length && (!gen.length || fold(est[0][0].name).startsWith(q) || !fold(gen[0][0].name).startsWith(q));
    return mine + (estFirst ? estHtml + genHtml : genHtml + estHtml)
      + (br.length ? `<h4 class="sec">Merkevarer</h4><div class="list">${br.map(([x, i]) => foodHitHtml(x, i, 'results')).join('')}</div>` : '')
      + (Food.brandedDown ? '<p class="muted small">Merkevaresøket svarer ikke akkurat nå. Prøv igjen om litt.</p>' : '');
  }

  function paintFoodResults() {
    const el = $('#food-results');
    if (el) el.innerHTML = foodResultsHtml();
  }

  function foodPreviewHtml(item, grams) {
    const a = PC.foodAmount({ n: item.n, grams });
    const cell = (l, v, u) => `<div><b>${fmtN(v, u)}</b><span>${l}</span></div>`;
    return `<div class="food-prev">${cell('kcal', a.kcal, 'kcal')}${cell('protein', a.prot, 'g')}${cell('karbo', a.carb, 'g')}${cell('fett', a.fat, 'g')}</div>`;
  }

  function nutrientTableHtml(sum, has, count) {
    const groups = { makro: 'Energi og makro', detalj: 'Fett, sukker og salt', vitamin: 'Vitaminer', mineral: 'Mineraler' };
    return Object.entries(groups).map(([g, title]) => {
      const rows = PC.NUTRIENTS.filter((x) => x.group === g).map((x) => {
        const v = sum[x.k];
        const ref = x.ref || x.max;
        const pct = v != null && ref ? Math.round(v / ref * 100) : null;
        const partial = count != null && has && has[x.k] && has[x.k] < count;
        return `<div class="nrow"><span>${esc(x.label)}</span><span>${v == null ? '<span class="muted">mangler</span>' : `${fmtN(v, x.unit)} ${esc(x.unit)}${partial ? '<sup title="Noen matvarer mangler tall">*</sup>' : ''}`}</span>
          <span class="npct ${x.max && pct > 100 ? 'over' : ''}">${pct != null ? `${pct} %` : ''}</span>
          ${pct != null ? `<i class="nbar"><i style="width:${Math.min(100, pct)}%;${x.max ? 'background:var(--red)' : ''}"></i></i>` : ''}</div>`;
      }).join('');
      return `<h4 class="sec">${title}</h4><div class="ntable">${rows}</div>`;
    }).join('');
  }

  // Kort vurdering per makronæringsstoff, og en pil som åpner alle mikronæringsstoffer. I alle versjoner.
  const TONE_TEXT = { green: 'Svært bra', lightgreen: 'Bra', yellow: 'Moderat', red: 'Lite gunstig' };
  // Vurderingen tilpasses mengden og dagsbehovet ditt (eget mål eller beregnet behov).
  function insightRows(n, grams, proc) {
    const g = Food.goal();
    const list = PC.foodInsights(n, { grams, kcal: g && g.kcal, proc });
    return list.map((x) => `<div class="ins ${x.tone}">
        <i aria-hidden="true" title="${esc(TONE_TEXT[x.tone])}"></i><div><b>${esc(x.label)}</b><span>${esc(x.text)}</span></div></div>`).join('');
  }
  function foodInsightsHtml(n, grams, proc) {
    const g = Food.goal();
    const hint = g ? '' : `<p class="muted small" style="margin:-2px 2px 10px">Vurderingen bruker et vanlig dagsbehov (2000 kcal). Legg inn vekt i innsjekken og alder, høyde og aktivitet under <button type="button" class="back small" data-go="mer" data-sub="plan">Profil</button> for å tilpasse den til deg.</p>`;
    return `<div class="insights" id="food-ins" aria-live="polite" aria-label="Vurdering">${insightRows(n, grams, proc)}</div>${hint}
      <div class="ins-legend" aria-hidden="true">${Object.entries(TONE_TEXT).map(([k, t]) => `<span><i style="background:var(--${k})"></i>${t}</span>`).join('')}</div>
      <details class="ndetails"><summary><span>Mikronæringsstoffer og detaljer</span><span class="chev" aria-hidden="true">›</span></summary>
        <p class="muted small" style="margin:6px 2px 0">Per 100 g. Prosent er av omtrentlig dagsbehov for voksne.</p>${nutrientTableHtml(n)}</details>`;
  }

  // ---------- Mengde: skriv «2 ss», «1 fedd» eller «150 g» ----------
  // Måleenhetene vises på brukerens språk, men tolkes på norsk: oversatte navn byttes tilbake før PC.parseAmount.
  // Mål der entall og flertall er likt på norsk (fedd, glass) har egen flertallsrad i ordlisten: «fedd (flere)».
  const unitLabel = (u, q) => {
    if (q > 1 && u.one === u.many) { const k = u.many + ' (flere)', t = tr(k); if (t !== k) return t; }
    return tr(q > 1 ? u.many : u.one);
  };
  const amtOf = (fd) => { const [k, q] = String(fd.get('amt') || '').split('|'); return k && Number(q) > 0 ? { k, q: Number(q) } : null; };
  function parseAmt(text, item) {
    let t = String(text || '').toLowerCase();
    if (LANG !== 'nb') {
      const units = PC.unitsFor(item).flatMap((u) => [[unitLabel(u, 2), u.many], [tr(u.many), u.many], [tr(u.one), u.one]])
        .filter(([a, b]) => a && a.toLowerCase() !== b.toLowerCase()).sort((a, b) => b[0].length - a[0].length);
      // Hele ord: «2 cloves» skal ikke treffe «clove».
      const edge = (c) => c === undefined || /[\s\d(),.]/.test(c);
      for (const [a, b] of units) {
        const w = a.toLowerCase();
        const i = t.indexOf(w);
        if (i >= 0 && edge(t[i - 1]) && edge(t[i + w.length])) { t = t.slice(0, i) + b + t.slice(i + w.length); break; }
      }
    }
    return PC.parseAmount(t, item);
  }
  const amtText = (q, k, item) => {
    const u = PC.unitsFor(item).find((x) => x.k === k) || PC.AMOUNT_UNITS[k] || { one: k, many: k };
    return `${PC.qtyText(q)} ${unitLabel(u, q)}`;
  };
  // Linjen under feltet: «= 20 g» for mål, «≈ 2 ss» for gram.
  function amtEqHtml(a, item) {
    if (!a) return `<span class="muted">${esc(tr('Skriv f.eks. 2 ss, 1 fedd eller 150 g'))}</span>`;
    const est = a.guess ? ` <span class="muted">(${esc(tr('anslått'))})</span>` : '';
    if (a.k !== 'g') return `= <b>${fmt(a.grams, a.grams < 10 ? 1 : 0)} g</b>${est}`;
    const h = PC.gramsAs(a.grams, item);
    return h ? `≈ <b>${esc(amtText(h.qty, h.k, item))}</b>${h.guess ? ` <span class="muted">(${esc(tr('anslått'))})</span>` : ''}` : '';
  }
  // Startteksten i feltet: lagret mål («2 ss») hvis det fortsatt gir samme gram, ellers gram.
  function amtStart(item, grams, amt) {
    if (amt && amt.k && amt.q > 0) {
      const ug = PC.unitGrams(amt.k, item);
      if (ug && Math.abs(ug.g * amt.q - grams) < 0.6) return amtText(amt.q, amt.k, item);
    }
    return `${fmt(grams, grams < 10 ? 1 : 0)} g`;
  }
  function amountFieldHtml(item, grams, amt) {
    const units = PC.unitsFor(item).slice(0, 9);
    const start = amtStart(item, grams, amt);
    const a = parseAmt(start, item);
    return `<div class="amt">
      <div class="field" style="margin-bottom:8px"><span>${esc(tr('Mengde'))}</span>
        <div class="amt-row">
          <button type="button" class="amt-step" data-amt-step="-1" aria-label="${esc(tr('Mindre'))}">−</button>
          <input type="text" id="food-amt" value="${esc(start)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${esc(tr('f.eks. 2 ss, 1 fedd eller 150 g'))}" aria-describedby="amt-eq">
          <button type="button" class="amt-step" data-amt-step="1" aria-label="${esc(tr('Mer'))}">+</button>
        </div></div>
      <p class="amt-eq" id="amt-eq" aria-live="polite">${amtEqHtml(a, item)}</p>
      <div class="chips amt-units" role="group" aria-label="${esc(tr('Velg mål'))}">${units.map((u) => `<button type="button" class="chip" data-amt-unit="${esc(u.k)}" aria-pressed="${a && a.k === u.k}">${u.k === 'g' ? esc(tr('gram')) : `1 ${esc(unitLabel(u, 1))}<small> ${u.guess ? '≈' : '='} ${fmt(u.g, u.g < 10 ? 1 : 0)} g</small>`}</button>`).join('')}</div>
      <input type="hidden" name="grams" id="food-grams" value="${a ? a.grams : ''}">
      <input type="hidden" name="amt" id="food-amt-k" value="${a && a.k !== 'g' ? esc(a.k + '|' + a.qty) : ''}">
    </div>`;
  }
  // Oppdaterer feltet etter at teksten er endret (skrevet, +/− eller valgt mål).
  function amtUpdate(item) {
    const inp = $('#food-amt');
    if (!inp || !item) return;
    const a = parseAmt(inp.value, item);
    const eq = $('#amt-eq');
    if (eq) eq.innerHTML = amtEqHtml(a, item);
    const gi = $('#food-grams');
    if (gi) gi.value = a ? a.grams : '';
    const ki = $('#food-amt-k');
    if (ki) ki.value = a && a.k !== 'g' ? a.k + '|' + a.qty : '';
    document.querySelectorAll('[data-amt-unit]').forEach((b) => b.setAttribute('aria-pressed', String(!!a && b.dataset.amtUnit === a.k)));
    if (!a || !(a.grams > 0)) return;
    const pv = $('#food-prev');
    if (pv) pv.innerHTML = foodPreviewHtml(item, a.grams);
    const ins = $('#food-ins');
    if (ins) ins.innerHTML = insightRows(item.n, a.grams, item.proc);
  }
  // + og −: gram i steg på 10 (50 over 500 g), mål i kvarte, halve eller hele.
  function amtStep(item, dir) {
    const inp = $('#food-amt');
    if (!inp) return;
    const a = parseAmt(inp.value, item) || { qty: 0, k: 'g' };
    let q = a.qty;
    if (a.k === 'g') { const st = q >= 500 ? 50 : 10; q = dir > 0 ? Math.floor(q / st) * st + st : Math.ceil(q / st) * st - st; q = Math.max(st, q); inp.value = `${q} g`; }
    else {
      const st = (dir > 0 ? q : q - 0.01) < 1 ? 0.25 : (dir > 0 ? q : q - 0.01) < 3 ? 0.5 : 1;
      q = Math.max(0.25, Math.round((q + dir * st) / st) * st);
      inp.value = amtText(q, a.k, item);
    }
    amtUpdate(item);
  }
  // Velg mål fra knappene under feltet.
  function amtPickUnit(item, k) {
    const inp = $('#food-amt');
    if (!inp) return;
    const a = parseAmt(inp.value, item);
    const ug = PC.unitGrams(k, item);
    if (!ug) return;
    // Gram: samme mengde i gram. Andre mål: start på 1, så justeres det med + og −.
    if (k === 'g') { inp.value = `${a ? fmt(a.grams, a.grams < 10 ? 1 : 0) : 100} g`; amtUpdate(item); return; }
    inp.value = amtText(1, k, item);
    amtUpdate(item);
  }
  // Teksten som vises i dagboken: «150 g · 1½ dl».
  function entryAmountText(x) {
    if (x.amt && x.amt.k && x.amt.q > 0) {
      const u = (PC.unitsFor(Food.itemFor(x)).find((y) => y.k === x.amt.k)) || PC.AMOUNT_UNITS[x.amt.k] || { one: x.amt.k, many: x.amt.k };
      return `${PC.qtyText(x.amt.q)} ${unitLabel(u, x.amt.q)}`;
    }
    return x.portion ? tr(x.portion) : '';
  }

  function foodAmountSheet(item, meal, grams) {
    // Standard er én normal porsjon av matvaren (aldri hele pakken). Sist brukte mengde vinner, med mindre den
    // var «hele pakken» eller «hele retten» og langt over en vanlig porsjon (gammel feil).
    const np = PC.normalPortion(item);
    const whole = (item.portions || []).find((p) => p.g > 0 && Math.abs(p.g - (item.lastGrams || 0)) < 0.6 && /^(hel|hele)\b/i.test(String(p.name)));
    const last = item.lastGrams && !(whole && item.lastGrams > np.g * 2.5) ? item.lastGrams : null;
    const g = grams || last || np.g;
    const npU = PC.unitsFor(item).find((u) => u.k === np.k);
    const startAmt = grams ? null : last ? item.lastAmt : npU ? { k: np.k, q: Math.round(np.g / npU.g * 2) / 2 || 1 } : null;
    const paid = true;
    return `<form data-form="food-add" novalidate>
      <p class="muted small" style="margin-top:-6px">${esc(item.brand ? item.brand + ' · ' : '')}${esc(SOURCE_TEXT[item.source] || '')} · ${kcalText(item)}</p>
      ${amountFieldHtml(item, g, startAmt)}
      <p class="amt-mine">${item.myPortion ? `${esc(tr('Din porsjon'))}: ${fmt(item.myPortion, 0)} g · <button type="button" class="linkbtn" data-action="food-myportion" data-id="reset">${esc(tr('Bruk normal porsjon igjen'))}</button>`
        : `${esc(tr('Normal porsjon'))}: ${fmt(np.g, 0)} g · <button type="button" class="linkbtn" data-action="food-myportion">${esc(tr('Lagre mengden som min porsjon'))}</button>`}</p>
      ${item.source === 'est' ? '<p class="muted small food-est">Dette er et anslag for en vanlig variant av retten. Størrelse, saus og oppskrift varierer, så de faktiske tallene kan avvike en del.</p>' : ''}
      <div id="food-prev">${foodPreviewHtml(item, g)}</div>
      ${servingOf(item) ? '<p class="muted small" style="margin:0 2px 8px">Energi i vurderingen gjelder mengden du velger. Øvrige tall i vurderingen er per 100 g.</p>' : ''}
      ${foodInsightsHtml(item.n, g, item.proc)}
      ${paid ? `<div class="field"><span>Måltid</span><select name="meal">${optionHtml(PC.MEALS, meal)}</select></div>
      <button class="btn block" type="submit">Legg til i dagboken</button>`
    : `${proLock('Matdagbok og dagsinntak', 'Lagre det du spiser og se kalorier, makro og vitaminer for hele dagen mot målet ditt.')}
      <button type="button" class="btn block ghost" data-action="food-add">Sjekk en annen matvare</button>`}</form>`;
  }

  function foodNutrSheet(date) {
    const T = PC.foodTotals(Food.entries(date));
    if (!T.count) return '<p class="muted">Ingen mat logget denne dagen.</p>';
    return `<p class="muted small" style="margin-top:-6px">Sum for ${T.count} matvarer. Prosent er av omtrentlig dagsbehov for voksne (nordiske anbefalinger 2023). For salt er det maksgrensen.
      ${Object.keys(T.has).some((k) => T.has[k] < T.count) ? 'Tall med * mangler for noen matvarer, så summen kan være for lav.' : ''}</p>
      ${nutrientTableHtml(T.sum, T.has, T.count)}`;
  }

  function recipeSummaryHtml() {
    const T = Recipe.totals();
    const serv = Math.max(1, Math.round(Recipe.servings) || 1);
    const pg = T.totalG / serv;
    const kcal = (T.n.kcal || 0) * T.totalG / 100;
    if (!T.count) return '<p class="muted small" style="margin:0">Velg matvare og mengde for ingrediensene, så regnes retten ut.</p>';
    const sv = Recipe.mode === 'plate' ? null : PC.suggestServings({ name: Recipe.name, totalG: T.totalG, n: T.n, servings: serv });
    const np = sv ? PC.normalPortion({ name: Recipe.name, n: T.n, source: 'oppskrift' }) : null;
    const warn = sv ? `<div class="rp-serv"><span><b>${esc(`${tr('Én porsjon blir')} ${fmt(pg, 0)} g ${tr('og')} ${fmt(kcal / serv, 0)} kcal.`)}</b>
        <small>${esc(`${tr('En vanlig porsjon er rundt')} ${fmt(np.g, 0)} g, ${tr('så retten rekker omtrent')} ${sv} ${tr('porsjoner')}.`)}</small></span>
        <button type="button" class="btn small" data-action="rec-serv-fix" data-id="${sv}">${esc(`${tr('Bruk')} ${sv}`)}</button></div>` : '';
    return `<p class="small" style="margin:0 0 8px"><b>${fmt(T.totalG, 0)} g</b> totalt · ${fmt(kcal, 0)} kcal ${Recipe.mode === 'plate' ? 'i alt' : 'for hele retten'} · ${fmt(T.n.kcal, 0)} kcal per 100 g</p>
      ${warn}<p class="muted small" style="margin:0 0 6px">Per porsjon (${fmt(pg, 0)} g):</p>${foodPreviewHtml({ n: T.n }, pg)}`;
  }

  // Én ingrediens: matvaren som er funnet, hva som stod, mengde, og knapper for å bytte eller fjerne.
  // Matbilde: hvor sikkert anslaget er. Målet er maks ±100 kcal for hele måltidet.
  function estHtml(T) {
    const e = Recipe.est; const db = Math.round(T.n && T.totalG ? (T.n.kcal || 0) * T.totalG / 100 : 0);
    const gap = e.ai ? Math.abs(db - e.ai) : 0;
    const ok = e.margin <= 100 && gap <= 100;
    return `<div class="rp-est${ok ? ' ok' : ''}"><span class="rp-est-v"><b>${db}</b><small>${esc(tr(e.whole ? 'kcal hele retten' : 'kcal'))}</small></span>
      <span class="rp-est-t"><b>${esc(ok ? `${tr('Sikkert anslag')} · ±${Math.max(25, e.margin)} kcal` : `${tr('Usikkert anslag')} · ±${e.margin} kcal`)}</b>
      <small>${esc(ok ? tr('Innenfor ±100 kcal. Juster gjerne mengdene hvis du vet dem.') : tr('Sjekk ingrediensene som er merket Usikker. Med riktig mengde på dem kommer du innenfor ±100 kcal.'))}</small></span></div>`;
  }
  function recipeRowHtml(l, i) {
    if (l.off) {
      return `<div class="rec-row off"><span class="rr2-off">${esc(tr('Ikke med'))}: ${esc(l.raw || l.name || '')}</span>
        <button type="button" class="chip mini" data-rec-undo="${i}">${esc(tr('Ta med'))}</button></div>`;
    }
    const search = Recipe.searchRow === i
      ? `<div class="food-search" style="margin-top:8px"><input type="search" id="rec-q" placeholder="Søk etter matvare" value="${esc(l.query != null ? l.query : l.name || '')}" autocomplete="off" aria-label="Søk etter matvare"></div><div id="rec-results">${recipeSearchHtml()}</div>` : '';
    const miss = !l.item;
    const flag = miss ? `<span class="rr2-tag miss">${esc(tr('Mangler matvare'))}</span>`
      : l.unsure ? `<span class="rr2-tag chk">${esc(tr('Usikker'))}</span>`
        : l.estimated && !l.userGrams ? `<span class="rr2-tag chk">${esc(tr('Anslått mengde'))}</span>` : '';
    const raw = l.raw || l.name || '';
    const showRaw = raw && (!l.item || raw.toLowerCase() !== String(l.item.name).toLowerCase());
    const alts = (l.options || []).filter((o) => !l.item || o.id !== l.item.id).slice(0, 2);
    return `<div class="rec-row${miss ? ' miss' : flag ? ' chk' : ''}">
      <div class="rr2-h"><span class="rr2-n"><b>${esc(miss ? tr('Fant ikke matvaren') : l.item.name)}</b>${showRaw ? `<small>${esc(tr(Recipe.mode === 'plate' ? 'AI så' : 'Fra listen'))}: ${esc(raw)}</small>` : ''}</span>
        ${flag}<button type="button" class="rr2-x" data-rec-x="${i}" aria-label="${esc(tr('Fjern'))} ${esc(raw)}">${glyph('close')}</button></div>
      ${miss ? '' : `<div class="rr2-amt"><input type="text" class="rec-amt" data-rec-amt="${i}" value="${esc(recAmtValue(l))}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(tr('f.eks. 2 ss'))}" aria-label="${esc(tr('Mengde'))}">
        <div class="rec-eq small" id="rec-eq-${i}">${recEqHtml(l, i)}</div></div>`}
      ${Recipe.searchRow === i ? '' : `<div class="rr2-act"><button type="button" class="rr2-btn${miss ? ' main' : ''}" data-rec-swap="${i}">${glyph(miss ? 'search' : 'swap')}<span>${esc(tr(miss ? 'Finn matvare' : 'Bytt matvare'))}</span></button>
        ${alts.map((o) => `<button type="button" class="chip mini rr2-alt" data-rec-alt="${i}" data-j="${(l.options || []).indexOf(o)}">${esc(o.name.length > 28 ? o.name.slice(0, 27) + '…' : o.name)}</button>`).join('')}</div>`}
      ${search}</div>`;
  }

  // Mengden i en ingredienslinje: skrevet tekst («3 fedd»), ellers gram.
  function recAmtValue(l) {
    if (l.amtText != null) return l.amtText;
    const g = Number(l.grams) || 0;
    return g > 0 ? `${fmt(g, g < 10 ? 1 : 0)} g` : '';
  }
  function recEqHtml(l, i) {
    if (!l.item) return '';
    const a = parseAmt(recAmtValue(l), l.item);
    const est = '';
    const chips = PC.unitsFor(l.item).filter((u) => u.k !== 'g').slice(0, 4).map((u) => `<button type="button" class="chip mini" data-rec-unit="${i}" data-k="${esc(u.k)}">${esc(unitLabel(u, 1))}</button>`).join('');
    return `<span class="rec-eqv">${amtEqHtml(a, l.item)}${est}</span>${chips ? `<span class="rec-units">${chips}</span>` : ''}`;
  }
  function recAmtSet(i, text) {
    const l = Recipe.lines && Recipe.lines[i];
    if (!l) return;
    l.amtText = text;
    const a = l.item ? parseAmt(text, l.item) : null;
    if (a) { l.grams = a.grams; l.userGrams = true; l.estimated = a.guess; }
    else if (!String(text).trim()) { l.grams = 0; l.userGrams = true; }
    const eq = $('#rec-eq-' + i);
    if (eq) eq.innerHTML = recEqHtml(l, i);
    paintRecipeSum();
  }
  // Trykk på et mål i en ingredienslinje: 1 av det målet.
  function recAmtPick(i, k) {
    const l = Recipe.lines && Recipe.lines[i];
    if (!l || !l.item) return;
    const ug = PC.unitGrams(k, l.item);
    if (!ug) return;
    const text = amtText(1, k, l.item);
    const inp = document.querySelector(`[data-rec-amt="${i}"]`);
    if (inp) inp.value = text;
    recAmtSet(i, text);
  }

  function recipeSearchHtml() {
    const r = Recipe.searchResults;
    if (r == null) return '';
    if (r === 'loading') return '<p class="muted small">Søker…</p>';
    if (r.error) return `<p class="muted small">${esc(r.error)}</p>`;
    if (!r.length) return '<p class="muted small">Ingen treff.</p>';
    return `<div class="list" style="margin-top:6px">${r.slice(0, 8).map((x, j) => `<button type="button" class="item tap" data-rec-pick="${j}">
      <div><div class="t">${esc(x.name)}</div><div class="s">${esc(x.brand ? x.brand + ' · ' : '')}${esc(SOURCE_TEXT[x.source] || '')}</div></div>
      <span class="pill">${fmt(x.n.kcal, 0)} kcal</span></button>`).join('')}</div>`;
  }

  function recipeBodyHtml() {
    const ai = Recipe.aiOn();
    const plate = Recipe.mode === 'plate';
    const nameField = `<div class="field"><span>${esc(tr(plate ? 'Navn på måltidet' : 'Navn på retten'))}</span><input type="text" id="rec-name" maxlength="60" placeholder="${esc(tr(plate ? 'For eksempel middag' : 'For eksempel butter chicken'))}" value="${esc(Recipe.name)}"></div>`;
    const busy = Recipe.busy || Recipe.ocr ? `<div class="rp-busy" id="rec-ocr"><span class="rp-spin" aria-hidden="true"></span><span>${esc(tr(Recipe.ocr || 'Finner ingrediensene…'))}</span></div>` : '<div id="rec-ocr"></div>';
    const pick = (mode, cap, ic, t, sub) => `<label class="rp-tile${cap ? ' main' : ''}">${glyph(ic)}<span><b>${esc(tr(t))}</b><small>${esc(tr(sub))}</small></span>
      <input type="file" accept="image/*" ${cap ? 'capture="environment"' : ''} data-rec-photo="${mode}" hidden ${Recipe.busy ? 'disabled' : ''}></label>`;
    if (!Recipe.lines && plate) {
      if (!ai) return AI.level() === 'none' ? proLock('Matbilde med AI', 'Ta bilde av maten, så finner AI ingrediensene og anslår vekten.') : `<p class="muted">${esc(tr('AI er ikke satt opp på serveren ennå.'))}</p>`;
      return `<div class="rp-hero">${glyph('plate')}<p>${esc(tr('Ta bilde av maten rett ovenfra. AI finner ingrediensene og anslår vekten av hver, så kan du rette før du logger.'))}</p></div>
        ${busy}
        <div class="rp-tiles">${pick('plate', true, 'camera', 'Ta bilde', 'Med kameraet')}${pick('plate', false, 'image', 'Velg bilde', 'Fra bildene dine')}</div>
        <p class="muted small" style="margin-top:12px">${esc(tr('Bildet sendes til AI-tjenesten for analyse og lagres ikke. Vekten er et anslag.'))}</p>`;
    }
    if (!Recipe.lines) {
      return `${nameField}${busy}
        ${ai ? `<div class="rp-dish">${pick('dish', true, 'plate', 'Bilde av hele retten', 'Gryte, langpanne, form eller pizza. AI anslår alt og hvor mange porsjoner det blir.')}</div>
        <p class="rp-or">${esc(tr('Eller fra en ingrediensliste'))}</p>` : ''}
        <div class="rp-tiles">${pick('list', !ai, 'camera', 'Ta bilde av listen', 'Oppskrift eller pakke')}${pick('list', false, 'image', 'Skjermbilde', 'Av oppskriften')}
          ${navigator.clipboard && navigator.clipboard.readText ? `<button type="button" class="rp-tile" data-action="rec-paste">${glyph('paste')}<span><b>${esc(tr('Lim inn'))}</b><small>${esc(tr('Kopiert tekst'))}</small></span></button>` : ''}</div>
        <div class="field" style="margin-top:12px"><span>${esc(tr('Eller skriv ingrediensene, én per linje'))}</span><textarea id="rec-text" rows="6" placeholder="600 g kyllingfilet&#10;2 dl yoghurt naturell&#10;3 fedd hvitløk&#10;1 boks hakkede tomater">${esc(Recipe.text)}</textarea></div>
        <p class="muted small" style="margin:0 0 12px">${esc(tr(ai ? 'Bilde av listen: kun for skrevne ingredienslister. AI leser bare det som står, med mengde. Har du bilde av ferdig mat, bruk Bilde av hele retten.' : 'Tekst fra bilder leses på telefonen, og bildet sendes ikke noe sted.'))}</p>
        <button type="button" class="btn block" data-action="rec-parse" ${Recipe.busy ? 'disabled' : ''}>${esc(tr(Recipe.busy ? 'Finner ingrediensene…' : 'Finn ingrediensene'))}</button>`;
    }
    const T = Recipe.totals();
    const serv = Math.max(1, Math.round(Recipe.servings) || 1);
    const live = Recipe.lines.filter((l) => !l.off);
    const need = live.filter((l) => !l.item || l.unsure || (l.estimated && !l.userGrams)).length;
    const guide = `<div class="rp-guide${need ? '' : ' ok'}"><b>${esc(need ? `${need} ${tr(need === 1 ? 'ingrediens bør sjekkes' : 'ingredienser bør sjekkes')}` : tr('Alt ser riktig ut'))}</b>
      <small>${esc(tr('Skriv mengden rett i feltet, for eksempel 150 g, 2 dl eller 1 stk. Bytt matvare hvis treffet er feil, eller fjern det som ikke skal med.'))}</small></div>`;
    return `${Recipe.shot ? `<img class="rp-shot" src="${esc(Recipe.shot)}" alt="">` : ''}${nameField}
      ${plate ? '' : `<div class="field"><span>Antall porsjoner</span><input type="number" inputmode="numeric" min="1" max="50" id="rec-serv" value="${esc(Recipe.servings)}"></div>`}
      <section class="card" id="rec-sum" style="padding:12px">${recipeSummaryHtml()}</section>
      ${Recipe.est ? `<div id="rec-est">${estHtml(T)}</div>` : ''}
      <h4 class="sec">${esc(tr('Ingredienser'))} <span class="muted small">${live.length}</span></h4>
      ${guide}
      <div class="rec-list">${Recipe.lines.map(recipeRowHtml).join('')}</div>
      <button type="button" class="addrow" data-action="rec-addline">+ ${esc(tr('Legg til ingrediens'))}</button>
      ${T.count && !plate ? `<h4 class="sec">Vurdering</h4><p class="muted small" style="margin:-4px 2px 8px">Energi og mettet fett gjelder én porsjon. Øvrige tall er per 100 g.</p><div id="rec-ins">${foodInsightsHtml(T.n, T.totalG / serv)}</div>` : ''}
      ${plate ? `<button type="button" class="btn block" style="margin-top:14px" data-action="rec-log">${esc(tr('Logg måltidet'))}</button>
         <button type="button" class="btn block ghost" style="margin-top:10px" data-action="rec-save-log">${esc(tr('Lagre som rett og logg'))}</button>`
      : `<button type="button" class="btn block" style="margin-top:14px" data-action="rec-save">${Recipe.editId ? 'Lagre endringene' : 'Lagre retten'}</button>
         <button type="button" class="btn block ghost" style="margin-top:10px" data-action="rec-save-log">Lagre og logg én porsjon</button>`}
      <button type="button" class="btn block ghost" style="margin-top:10px" data-action="rec-back">${esc(tr(plate || Recipe.est ? 'Ta nytt bilde' : 'Endre teksten'))}</button>`;
  }

  function paintRecipe() {
    const el = $('#recipe-body');
    if (!el) return;
    const keep = document.activeElement && document.activeElement.id;
    el.innerHTML = recipeBodyHtml();
    if (keep) { const k = document.getElementById(keep); if (k) k.focus(); }
  }
  function paintRecipeSum() {
    const s1 = $('#rec-sum');
    if (s1) s1.innerHTML = recipeSummaryHtml();
    const ins = $('#rec-ins');
    const T = Recipe.totals();
    if (ins && T.count) ins.innerHTML = foodInsightsHtml(T.n, T.totalG / Math.max(1, Math.round(Recipe.servings) || 1));
    const est = $('#rec-est');
    if (est && Recipe.est) est.innerHTML = estHtml(T);
  }
  function paintRecipeSearch() { const el = $('#rec-results'); if (el) el.innerHTML = recipeSearchHtml(); }
  function paintRecipeOcr() { if (Recipe.lines) return; paintRecipe(); }

  function dishSheet(d) {
    const it = dishItem(d);
    return `<p class="muted small" style="margin-top:-6px">Egen rett · ${d.servings} porsjon${d.servings > 1 ? 'er' : ''} · ${fmt(d.totalG, 0)} g · ${fmt(d.n.kcal, 0)} kcal per 100 g</p>
      <p class="muted small" style="margin:0 0 6px">Per porsjon (${fmt(it.portions[0].g, 0)} g):</p>${foodPreviewHtml(it, it.portions[0].g)}
      <h4 class="sec">Ingredienser</h4>
      <div class="list">${(d.ingredients || []).map((x) => `<div class="item"><div><div class="t">${esc(x.item.name)}</div><div class="s">${esc(x.raw || '')}</div></div><span class="pill">${fmt(x.grams, 0)} g</span></div>`).join('')}</div>
      <button type="button" class="btn block" style="margin-top:14px" data-action="dish-log" data-id="${esc(d.id)}">Logg en porsjon</button>
      <button type="button" class="btn block ghost" style="margin-top:10px" data-action="dish-edit" data-id="${esc(d.id)}">Endre retten</button>
      <button type="button" class="btn block danger" style="margin-top:10px" data-action="dish-del" data-id="${esc(d.id)}">Slett retten</button>`;
  }

  // Forklaring av det beregnede dagsbehovet.
  function needExplainHtml(x) {
    const row = (a, b) => `<div class="needrow"><span>${a}</span><b>${b}</b></div>`;
    return `<div class="card" style="margin:-6px 0 14px;padding:12px">
      <p class="small" style="margin:0 0 8px"><b>Forslag for deg: ${fmt(x.kcal, 0)} kcal</b> · ${x.prot} g protein · ${x.carb} g karbo · ${x.fat} g fett</p>
      ${row('Idrett og mål', esc(tr(x.sport)) + ' · ' + esc(tr(PC.GOALS[x.goal] || x.goal || '')))}
      ${row('Hvilestoffskifte', fmt(x.bmr, 0) + ' kcal')}
      ${row('Hverdagsaktivitet (× ' + fmt(x.pal, 2) + ')', '+' + fmt(x.base - x.bmr, 0) + ' kcal')}
      ${row(`Trening (snitt ${x.trainingMin} min/dag)`, '+' + fmt(x.training, 0) + ' kcal')}
      ${row('Karbohydrater etter treningsmengde', fmt(x.carbPerKg, 1) + ' g/kg')}
      ${row('Protein', fmt(x.protPerKg, 1) + ' g/kg')}
      ${x.sleep != null ? row('Søvn siste 14 dager', fmt(x.sleep) + ' t') : ''}
      ${x.notes.map((t) => `<p class="small" style="margin:8px 0 0">${esc(t)}</p>`).join('')}
      ${x.missing.length ? `<p class="muted small" style="margin:8px 0 0">Mangler ${esc(x.missing.join(', '))}. <button type="button" class="back small" data-go="mer" data-sub="plan">Fyll ut profilen</button></p>` : ''}
      <p class="muted small" style="margin:8px 0 0">Brukes også til å vurdere matvarene: energi og mettet fett ses mot behovet ditt.</p></div>`;
  }

  // Dagsmål: ferdig utregnede forslag per mål. Ingen tomme felter; tallene justeres dag for dag etter treningen.
  function fgCardsHtml(w) {
    const cur = state.athlete.foodGoal ? null : PC.goalOf(state.athlete);
    const extra = w ? { weightKg: w } : {};
    const cards = Object.keys(PC.GOALS).map((k) => {
      const n = needFor(Object.assign({ goal: k }, extra));
      if (!n) return '';
      const cut = k === 'vektned' || k === 'vektklasse';
      const held = cut && !n.cutOk;
      return `<button type="button" class="fg-card${k === cur ? ' on' : ''}" data-action="fg-pick" data-goal="${k}">
        <div class="fg-top"><b>${esc(tr(PC.GOALS[k]))}</b>${k === cur ? `<span class="fg-tag">${esc(tr('Valgt'))}</span>` : ''}</div>
        <p>${esc(tr(PC.GOAL_INFO[k]))}</p>
        <div class="fg-num"><b>${fmt(n.kcal, 0)}</b><span>${esc(tr('kcal per dag i snitt'))}</span></div>
        <div class="fg-mac"><span><b>${n.prot} g</b> ${esc(tr('protein'))}</span><span><b>${n.carb} g</b> ${esc(tr('karbo'))}</span><span><b>${n.fat} g</b> ${esc(tr('fett'))}</span></div>
        ${held ? `<p class="fg-held">${glyph('alert', 'inl')} ${esc(tr(n.lowEA ? 'Uten underskudd: kartleggingen tyder på at du trenger mer energi nå.' : n.age != null && n.age < 18 ? 'Uten underskudd: under 18 år trenger kroppen energi til å vokse.' : 'Du er allerede innenfor vektklassen, så målet holder vekten.'))}</p>` : ''}
      </button>`;
    }).join('');
    return cards;
  }
  function foodGoalSheet() {
    const cg = coachFoodGoal();
    if (cg) {
      const by = (coachSet.settings && coachSet.settings.byName) || 'treneren';
      return `<div class="fg"><div class="fg-own"><b>${esc(tr('Satt av'))} ${esc(by)}</b></div>
        <div class="fg-card on" style="cursor:default"><div class="fg-num"><b>${fmt(cg.kcal, 0)}</b><span>${esc(tr('kcal per dag i snitt'))}</span></div>
          <div class="fg-mac">${cg.prot ? `<span><b>${cg.prot} g</b> ${esc(tr('protein'))}</span>` : ''}${cg.carb ? `<span><b>${cg.carb} g</b> ${esc(tr('karbo'))}</span>` : ''}${cg.fat ? `<span><b>${cg.fat} g</b> ${esc(tr('fett'))}</span>` : ''}</div>
          ${cg.note ? `<p>${esc(cg.note)}</p>` : ''}</div>
        <p class="muted small">${esc(tr('Tallene er et snitt. Du får mer på treningsdager og mindre på hviledager. Snakk med treneren om du vil endre målet.'))}</p>
        <button type="button" class="btn block ghost" data-action="chat-coach">${esc(tr('Send melding til treneren'))}</button></div>`;
    }
    const w = latestWeight();
    const sug = Food.need();
    const g = Food.goal() || {};
    const own = !!state.athlete.foodGoal;
    return `<div class="fg">
      ${w ? vpCardHtml(state.athlete.weightPlan) : ''}
      ${w ? '' : `<div class="fg-weight"><p class="small" style="margin:0 0 8px">${esc(tr('Skriv inn vekten din, så regner appen ut alt for deg.'))}</p>
        <div class="field" style="margin:0"><span>${esc(tr('Vekt (kg)'))}</span><input id="fg-w" type="text" inputmode="decimal" autocomplete="off" placeholder="70"></div></div>`}
      <p class="muted small" style="margin:${w ? '-6px' : '12px'} 0 10px">${esc(tr('Velg det målet som passer deg. Tallene er regnet ut fra profilen, kartleggingen og treningen din, og blir høyere på treningsdager.'))}</p>
      ${own ? `<div class="fg-own">${esc(tr('Du bruker egne tall nå'))}: <b>${fmt(g.kcal, 0)} kcal</b>. <button type="button" class="back small" data-action="food-goal-reset">${esc(tr('Bruk forslaget'))}</button></div>` : ''}
      <div id="fg-sug" class="fg-list">${w ? fgCardsHtml() : `<p class="muted small fg-wait">${esc(tr('Forslagene kommer her når du har skrevet inn vekten.'))}</p>`}</div>
      ${sug ? `<details class="ndetails fg-more"><summary><span>${esc(tr('Slik er tallene regnet ut'))}</span><span class="chev" aria-hidden="true">›</span></summary>${needExplainHtml(sug)}</details>` : ''}
      ${sug ? `<details class="ndetails fg-more"><summary><span>${esc(tr('Juster tallene selv'))}</span><span class="chev" aria-hidden="true">›</span></summary>
        <form data-form="food-goal" novalidate style="margin-top:10px">
          <p class="muted small" style="margin:0 0 8px">${esc(tr('Fylt ut med forslaget ditt. Endre bare det du vil, for eksempel etter avtale med ernæringsfysiolog.'))}</p>
          <div class="field"><span>${esc(tr('Kalorier per dag'))}</span><input type="text" inputmode="numeric" autocomplete="off" name="kcal" value="${esc(g.kcal || '')}"></div>
          <div class="grid2" style="margin:0">
            <div class="field"><span>${esc(tr('Protein (g)'))}</span><input type="text" inputmode="numeric" autocomplete="off" name="prot" value="${esc(g.prot ?? '')}"></div>
            <div class="field"><span>${esc(tr('Karbo (g)'))}</span><input type="text" inputmode="numeric" autocomplete="off" name="carb" value="${esc(g.carb ?? '')}"></div>
            <div class="field"><span>${esc(tr('Fett (g)'))}</span><input type="text" inputmode="numeric" autocomplete="off" name="fat" value="${esc(g.fat ?? '')}"></div></div>
          <button class="btn block" type="submit">${esc(tr('Lagre egne tall'))}</button></form></details>` : ''}
    </div>`;
  }
  // Hurtigvalg i ukeoppfølgingen. Tredje felt = noe som trakk ned.
  const WEEK_TAGS = [
    ['Trening', [['gjennomfort', 'Gjennomført trening'], ['fulgt', 'Fulgt planen'], ['styrke', 'Økt styrke'], ['kondis', 'Bedre kardiovaskulær utholdenhet'], ['vunnet', 'Vunnet'], ['pers', 'Ny pers'], ['teknikk', 'Bedre teknikk']]],
    ['Hode', [['disiplin', 'Disiplin'], ['motivasjon', 'Motivasjon'], ['humor', 'Godt humør'], ['fokus', 'Fokus']]],
    ['Kropp', [['sovn', 'God søvn'], ['energi', 'Mye energi'], ['kosthold', 'Spiste bra'], ['restitusjon', 'Restituerte godt']]],
    ['Trakk ned', [['lite-sovn', 'Lite søvn', 1], ['sliten', 'Sliten', 1], ['vondt', 'Vondt eller skade', 1], ['syk', 'Syk', 1], ['stress', 'Stress', 1], ['lite-tid', 'Lite tid', 1]]],
  ];
  const WEEK_TAG_TXT = Object.fromEntries(WEEK_TAGS.flatMap(([, l]) => l.map(([k, t, n]) => [k, [t, !!n]])));

