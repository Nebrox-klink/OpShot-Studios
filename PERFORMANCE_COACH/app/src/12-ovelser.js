  // ---------- Øvelser i planen ----------
  // Biblioteket (exercises.js) og 3D-visningen (three.js + ex3d.js + modell) lastes først når de trengs.
  const scriptCache = {};
  function loadScript(src) {
    if (!scriptCache[src]) scriptCache[src] = new Promise((ok, fail) => {
      const sc = document.createElement('script');
      sc.src = src; sc.onload = ok; sc.onerror = () => { delete scriptCache[src]; fail(new Error('Fikk ikke lastet ' + src)); };
      document.head.appendChild(sc);
    });
    return scriptCache[src];
  }
  // Utkast: det man har fylt ut i planskjemaet eller loggen lagres på enheten mens man skriver,
  // så det ikke forsvinner om man lukker arket eller appen. Neste gang spør vi: fortsett eller forkast.
  const Drafts = {
    t: null, base: null, key: null, resuming: false,
    k(name) { return 'pc.draft.' + (me ? me.id : 'local') + '.' + name; },
    get(name) { try { return JSON.parse(localStorage.getItem(this.k(name)) || 'null'); } catch (e) { return null; } },
    put(name, v) { try { localStorage.setItem(this.k(name), JSON.stringify(Object.assign(v, { at: Date.now() }))); } catch (e) { /* fullt */ } },
    drop(name) { clearTimeout(this.t); this.t = null; if (name) localStorage.removeItem(this.k(name)); },
    fields(form) {
      const o = {};
      if (!form) return o;
      for (const el of form.elements) {
        if (!el.name || el.name === 'id' || el.type === 'hidden' || el.type === 'submit' || el.type === 'button') continue;
        if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) continue;
        o[el.name] = el.value;
      }
      return o;
    },
    fill(form, f) {
      if (!form || !f) return;
      for (const [n, v] of Object.entries(f)) {
        const el = form.elements[n]; if (!el) continue;
        if (el instanceof RadioNodeList || (el.length && !el.tagName)) { for (const r of el) if (r.value === v) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
        else if (el.type === 'checkbox' || el.type === 'radio') { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
        else el.value = v;
      }
      const d = form.querySelector('.pf-more'); if (d && f.details) d.open = true;
    },
    // Planskjemaet
    planSnap() { const f = $('form[data-form="plan"]'); return f ? JSON.stringify({ fields: this.fields(f), ex: Ex.draft }) : null; },
    planLater() {
      if (!this.key || !$('form[data-form="plan"]')) return;
      clearTimeout(this.t);
      this.t = setTimeout(() => {
        const snap = this.planSnap(); if (!snap || snap === this.base) return;
        const v = JSON.parse(snap); v.title = v.fields.title || '';
        this.put(this.key, v);
      }, 350);
    },
    // Loggen
    sessLater() {
      clearTimeout(this.t);
      this.t = setTimeout(() => {
        const f = $('form[data-form="session"]'); if (!f || !sessDraft) return;
        sessFresh = false;
        this.put('session', { sess: sessDraft, fields: this.fields(f), title: SESSION_TYPES[sessDraft.type] || sessDraft.type || '' });
      }, 350);
    },
    bar(name, d) {
      return `<div class="draft-bar" data-draft-name="${esc(name)}"><span class="draft-ic">${glyph('note')}</span>
        <span class="draft-t"><b>${esc(tr('Du har et utkast'))}</b><small>${esc(d.title || tr('Uten tittel'))} · ${esc(agoShort(d.at))}</small></span>
        <button type="button" class="draft-go" data-draft="resume">${esc(tr('Fortsett'))}</button>
        <button type="button" class="draft-x" data-draft="discard">${esc(tr('Forkast'))}</button></div>`;
    },
  };
  let sessFresh = false;
  const Ex = {
    draft: [],          // øvelsene i skjemaet som er åpent
    open: -1,           // raden som redigeres
    q: '', cat: '', into: -1, sort: false, added: 0,
    lib() { return window.PCExercises || null; },
    load() { return loadScript('exercises.js'); },
    async load3d() { await this.load(); await loadScript('vendor/three/three.pc.min.js'); await loadScript('ex3d.js'); },
    name(x) { const L = this.lib(); if (x.ex && L && L.byId[x.ex]) return L.name(L.byId[x.ex], LANG); return x.name || ''; },
    mine() { try { return JSON.parse(localStorage.getItem('pc.myex') || '[]'); } catch (e) { return []; } },
    saveMine(x) {
      const list = this.mine().filter((y) => y.name !== x.name);
      list.unshift({ name: x.name, p: x.p, cue: x.cue || '' });
      try { localStorage.setItem('pc.myex', JSON.stringify(list.slice(0, 60))); } catch (e) { /* */ }
    },
    fromLib(id) {
      const L = this.lib(); const e = L.byId[id]; const d = e.dose || {};
      return { ex: e.id, name: e.names[0], p: e.p, eq: e.eq || '', sets: d.sets || null, reps: d.reps != null ? String(d.reps) : (d.secs ? d.secs + ' s' : ''),
        load: '', rest: d.reps || d.secs ? 90 : null, tempo: '', work: d.work || null, workRest: d.rest != null && d.work ? d.rest : null,
        rounds: d.rounds || null, minutes: d.minutes || null, note: '', cue: '' };
    },
  };
  const secTxt = (v) => (v == null || v === '' ? '' : v >= 60 && v % 60 === 0 ? `${v / 60} min` : v >= 60 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')} min` : `${v} s`);
  function exDose(x) {
    const parts = [];
    if (x.work) parts.push(`${x.sets && x.sets > 1 ? x.sets + ' × ' : ''}${x.rounds || 1} × ${secTxt(x.work)}${x.workRest ? ' / ' + secTxt(x.workRest) + ' pause' : ''}`);
    else if (x.minutes) parts.push(`${x.minutes} min`);
    else if (x.sets || x.reps) parts.push(`${x.sets || 1} × ${x.reps || '–'}`);
    if (x.load) parts.push(x.load);
    if (x.rpe != null && x.rpe !== '') parts.push(intWord(x.rpe));
    if (!x.work && x.rest) parts.push(`${secTxt(x.rest)} pause`);
    if (x.tempo) parts.push(`tempo ${x.tempo}`);
    return parts.join(' · ');
  }
  // RPE (Borg CR-10) for styrke: hvor mange repetisjoner man har igjen (RIR). For kondisjon: hvor hardt det kjennes.
  function rpeText(r) {
    if (r == null || r === '' || Number(r) === 0) return 'Ikke satt. Dra for å velge innsats.';
    r = Number(r);
    if (r >= 10) return 'RPE 10: maks, ingen repetisjoner igjen';
    if (r >= 9) return 'RPE 9: veldig hardt, 1 repetisjon igjen';
    if (r >= 8) return 'RPE 8: hardt, 2 repetisjoner igjen';
    if (r >= 7) return 'RPE 7: ganske hardt, 3 repetisjoner igjen';
    if (r >= 5) return `RPE ${r}: moderat, kan snakke i korte setninger`;
    if (r >= 3) return `RPE ${r}: lett, kan prate uanstrengt`;
    return `RPE ${r}: veldig lett`;
  }
  // Deler av økta: overskrifter i øvelseslista. Øvelsene under hører til delen til neste overskrift.
  // Del = oppvarming/hoveddel/avslutning. Gruppe = øvelser som gjøres sammen i runder (A1, A2 …).
  const EX_BLOCKS = {
    oppvarming: { label: 'Oppvarming', c: '#e0a526', hint: 'Gjør øvelsene i rekkefølge, rolig opp i fart' },
    hoveddel: { label: 'Hoveddel', c: 'var(--accent)', hint: 'Det viktigste i økta' },
    supersett: { label: 'Supersett', c: '#3fa66b', group: true, rounds: 3, rest: 90, hint: 'To øvelser rett etter hverandre, så pause' },
    sirkel: { label: 'Sirkeltrening', c: '#2f9fc2', group: true, rounds: 3, rest: 60, hint: 'Alle øvelsene etter hverandre, pause etter hver runde' },
    power: { label: 'Power circuit', c: '#e5484d', group: true, rounds: 4, rest: 120, hint: 'Eksplosivt og med full innsats, god pause mellom rundene' },
    amrap: { label: 'AMRAP', c: '#8e6bd6', group: true, minutes: 12, hint: 'Så mange runder som mulig på tiden' },
    emom: { label: 'EMOM', c: '#d46aa5', group: true, minutes: 10, hint: 'Start en ny runde hvert minutt' },
    avslutning: { label: 'Avslutning', c: 'var(--indigo)', hint: 'Nedtrapping og tøying' },
  };
  const exBlk = (x) => EX_BLOCKS[x.sec] || EX_BLOCKS.hoveddel;
  function exBlkMeta(x) {
    const parts = [];
    if (x.minutes) parts.push(`${x.minutes} min`);
    if (x.rounds) parts.push(`${x.rounds} ${x.rounds === 1 ? 'runde' : 'runder'}`);
    if (x.rest) parts.push(`${secTxt(x.rest)} pause ${exBlk(x).group ? 'etter runden' : ''}`.trim());
    return parts.join(' · ');
  }
  const exCount = (list) => (list || []).filter((e) => e && !e.sec).length;
  // Slutten av delen som starter på h (der neste del begynner).
  function exBlkEnd(list, h) { let j = h + 1; while (j < list.length && !list[j].sec) j++; return j; }
  function exNewBlock(sec) { const b = EX_BLOCKS[sec]; return { sec, title: '', rounds: b.rounds || null, rest: b.rest || null, minutes: b.minutes || null }; }
  function exBlockHead(x, i, editable) {
    const b = exBlk(x);
    const meta = exBlkMeta(x);
    const open = editable && Ex.open === i;
    const f = (k, label, extra) => `<label class="field"><span>${esc(label)}</span><input type="number" inputmode="numeric" data-ex-f="${k}" value="${esc(x[k] == null ? '' : x[k])}" ${extra}></label>`;
    return `<div class="exhd${open ? ' open' : ''}">
      <${editable ? `button type="button" data-ex-edit="${i}"` : 'div'} class="exhd-main">
        ${x.title ? `<span class="exhd-tag">${esc(b.label)}</span>` : ''}
        <span class="exhd-t"><b>${esc(x.title || b.label)}</b><small>${esc(meta || b.hint)}</small></span>
        ${editable ? `<span class="exhd-ed">${open ? '✓' : '✎'}</span>` : ''}</${editable ? 'button' : 'div'}>
      ${open ? `<div class="exedit">
        <label class="field"><span>${esc(tr('Navn på delen (valgfritt)'))}</span><input type="text" data-ex-f="title" maxlength="40" value="${esc(x.title || '')}" placeholder="${esc(b.label)}"></label>
        <div class="grid3">${b.minutes || x.sec === 'amrap' || x.sec === 'emom' ? f('minutes', 'Minutter', 'min="1" max="120"') : f('rounds', 'Runder', 'min="1" max="50"')}
          ${x.sec === 'amrap' || x.sec === 'emom' ? '' : f('rest', b.group ? 'Pause etter runden (s)' : 'Pause (s)', 'min="0" max="900"')}
          ${b.group || x.sec === 'amrap' || x.sec === 'emom' ? '' : f('minutes', 'Minutter', 'min="0" max="120"')}</div>
        <div class="row exbtns"><button type="button" class="btn small ghost" data-ex-move="-1" data-i="${i}" ${i ? '' : 'disabled'}>↑</button>
          <button type="button" class="btn small ghost" data-ex-move="1" data-i="${i}" ${i < Ex.draft.length - 1 ? '' : 'disabled'}>↓</button>
          <button type="button" class="btn small ghost danger-t" data-ex-del="${i}">${esc(tr('Fjern delen'))}</button></div></div>` : ''}
    </div>`;
  }
  // Valg for å dele opp økta, under lista.
  function exBlockAdd() {
    const has = Ex.draft.some((e) => e.sec);
    return `<div class="exba">
      ${has ? '' : `<button type="button" class="exba-std" data-ex-std>${glyph('week')}<span><b>${esc(tr('Del opp økten'))}</b><small>${esc(tr('Oppvarming, hoveddel og avslutning'))}</small></span></button>`}
      <div class="exba-chips">${Object.entries(EX_BLOCKS).map(([k, b]) => `<button type="button" class="exba-c" data-ex-blk="${k}" style="--bc:${b.c}">+ ${esc(b.label)}</button>`).join('')}</div></div>`;
  }
  // Lite piktogram av mønsteret når 3D ikke er lastet: kategori-farge og forbokstav.
  // Rediger: flat liste der hver rad kan dras i håndtaket (≡) eller fjernes.
  function exSortRows(list) {
    return `<div class="exs">${list.map((x, i) => x.sec
      ? `<div class="exs-r hd" data-i="${i}" style="--bc:${exBlk(x).c}"><button type="button" class="exs-del" data-ex-del="${i}" aria-label="${esc(tr('Fjern'))}">−</button><span class="exs-t"><b>${esc(x.title || exBlk(x).label)}</b></span><span class="exs-h" data-ex-drag aria-label="${esc(tr('Dra for å flytte'))}">≡</span></div>`
      : `<div class="exs-r" data-i="${i}"><button type="button" class="exs-del" data-ex-del="${i}" aria-label="${esc(tr('Fjern'))}">−</button><span class="exs-t"><b>${esc(Ex.name(x))}</b><small>${esc(exDose(x))}</small></span><span class="exs-h" data-ex-drag aria-label="${esc(tr('Dra for å flytte'))}">≡</span></div>`).join('')}</div>
      <p class="muted small exs-tip">${esc(tr('Dra i ≡ for å flytte. Øvelsene hører til delen over seg.'))}</p>`;
  }
  function exRows(list, editable) {
    if (editable && Ex.sort && list.length) return exSortRows(list);
    if (!list.length) return editable ? '<p class="muted small" style="margin:4px 2px 10px">Ingen øvelser ennå. Legg til fra banken eller lag din egen, og del gjerne opp økten.</p>' : '';
    const out = [];
    let blk = null, letter = 0, n = 0, inBlk = false;
    list.forEach((x, i) => {
      if (x.sec) {
        if (inBlk) out.push('</div></div>');
        blk = exBlk(x); n = 0;
        if (blk.group) letter++;
        out.push(`<div class="exblk${blk.group ? ' grp' : ''}" style="--bc:${blk.c}">${exBlockHead(x, i, editable)}<div class="exblk-l">`);
        inBlk = true;
        if (editable && exBlkEnd(list, i) === i + 1) out.push(`<p class="exblk-empty">${esc(tr('Ingen øvelser i denne delen ennå.'))}</p>`);
        if (editable) out.push(`<!--add:${i}-->`);
        return;
      }
      n++;
      const label = blk && blk.group ? String.fromCharCode(64 + Math.min(26, letter)) + n : (blk ? n : i + 1);
      out.push(`<div class="exrow${editable && Ex.open === i ? ' open' : ''}">
      <button type="button" class="exmain" ${editable ? `data-ex-edit="${i}"` : `data-ex-view="${i}"`}>
        <span class="exn">${label}</span>
        <span class="ext"><b>${esc(Ex.name(x))}</b><small>${esc(exDose(x))}</small></span>
        ${editable ? `<span class="exchev">${Ex.open === i ? '⌃' : '⌄'}</span>` : `<span class="explay" data-ex-view="${i}" aria-label="Vis øvelsen">${glyph('play')}</span>`}</button>
      ${editable && Ex.open === i ? exEditor(x, i) : ''}</div>`);
    });
    if (inBlk) out.push('</div></div>');
    // «+ Øvelse» nederst i hver del
    let html = out.join('');
    if (editable) html = html.replace(/<!--add:(\d+)-->([\s\S]*?)(<\/div><\/div>)/g, (m, h, body, end) => `${body}<button type="button" class="exblk-add${Ex.into === Number(h) && Ex.picking ? ' on' : ''}" data-ex-into="${h}">+ ${esc(tr('Øvelse i denne delen'))}</button>${end}`);
    return `<div class="exlist${editable ? ' dense' : ''}">${html}</div>`;
  }
  function exEditor(x, i) {
    const L = Ex.lib();
    const isInt = !!x.work;
    const custom = !x.ex;
    const pat = L ? L.patternList().map((p) => `<option value="${p}" ${p === x.p ? 'selected' : ''}>${esc(p)}</option>`).join('') : '';
    const f = (k, label, type, extra) => `<label class="field"><span>${esc(label)}</span><input type="${type}" data-ex-f="${k}" value="${esc(x[k] == null ? '' : x[k])}" ${extra || ''}></label>`;
    return `<div class="exedit">
      ${custom ? `${f('name', 'Navn', 'text', 'maxlength="80" placeholder="f.eks. Sandsekk, 3 min"')}
        <label class="field"><span>Animasjon (bevegelsesmønster)</span><select data-ex-f="p">${pat}</select></label>` : ''}
      <div class="seg seg2 exmode"><button type="button" data-ex-mode="sett" aria-pressed="${!isInt}">Sett og reps</button><button type="button" data-ex-mode="int" aria-pressed="${isInt}">Intervall</button></div>
      ${isInt ? `<div class="grid3">${f('rounds', 'Drag', 'number', 'min="1" max="100" inputmode="numeric"')}${f('work', 'Arbeid (s)', 'number', 'min="1" max="3600" inputmode="numeric"')}${f('workRest', 'Pause (s)', 'number', 'min="0" max="3600" inputmode="numeric"')}</div>
        <div class="grid3">${f('sets', 'Serier', 'number', 'min="1" max="20" inputmode="numeric"')}${f('load', 'Intensitet', 'text', 'maxlength="30" placeholder="90 % makspuls"')}${f('tempo', 'Fart/watt', 'text', 'maxlength="12"')}</div>`
      : `<div class="grid3">${f('sets', 'Sett', 'number', 'min="1" max="20" inputmode="numeric"')}${f('reps', 'Reps', 'text', 'maxlength="20" placeholder="8–10"')}${f('load', 'Belastning', 'text', 'maxlength="30" placeholder="60 kg / RPE 8"')}</div>
        <div class="grid3">${f('rest', 'Pause (s)', 'number', 'min="0" max="900" inputmode="numeric"')}${f('tempo', 'Tempo', 'text', 'maxlength="12" placeholder="3-1-1"')}${f('minutes', 'Minutter', 'number', 'min="0" max="600" inputmode="numeric"')}</div>`}
      <label class="field"><span>RPE, innsats (1–10)</span><input type="range" min="0" max="10" step="1" data-ex-f="rpe" value="${x.rpe == null ? 0 : x.rpe}"><small class="exrpe">${esc(rpeText(x.rpe))}</small></label>
      <label class="field"><span>Instruksjon</span><textarea data-ex-f="cue" rows="2" maxlength="600" placeholder="${esc(custom ? 'Hvordan øvelsen gjøres' : 'Egne punkter i tillegg til standardinstruksjonen')}">${esc(x.cue || '')}</textarea></label>
      ${f('note', 'Notat', 'text', 'maxlength="300" placeholder="f.eks. øk vekten hvis lett"')}
      <div class="row exbtns"><button type="button" class="btn small ghost" data-ex-move="-1" data-i="${i}" ${i ? '' : 'disabled'}>↑</button>
        <button type="button" class="btn small ghost" data-ex-move="1" data-i="${i}" ${i < Ex.draft.length - 1 ? '' : 'disabled'}>↓</button>
        <button type="button" class="btn small ghost" data-ex-view="${i}">Vis øvelsen</button>
        <button type="button" class="btn small ghost danger-t" data-ex-del="${i}">Fjern</button></div></div>`;
  }
  function exPicker() {
    const L = Ex.lib();
    if (!L) return '<p class="muted small">Laster øvelsesbanken…</p>';
    const res = L.search(Ex.q, Ex.cat, LANG).slice(0, 120);
    const mine = Ex.mine().filter((m) => !Ex.q || m.name.toLowerCase().includes(Ex.q.toLowerCase()));
    const into = Ex.into >= 0 && Ex.draft[Ex.into] && Ex.draft[Ex.into].sec ? Ex.draft[Ex.into] : null;
    return `<div class="expick">
      ${into ? `<p class="expick-into" style="--bc:${exBlk(into).c}">${esc(tr('Legger til i'))} <b>${esc(into.title || exBlk(into).label)}</b></p>` : ''}
      <div class="exq-w"><input type="search" class="exq" data-ex-q placeholder="Søk i ${L.list.length} øvelser, intervaller og teknikker" value="${esc(Ex.q)}" autocomplete="off">
        <button type="button" class="exq-x" data-ex-qclear aria-label="Tøm søket" ${Ex.q ? '' : 'hidden'}>✕</button></div>
      ${aiButton('exercise')}<div id="ai-exercise">${aiResultHtml('exercise')}</div>
      <div class="chips excats"><button type="button" class="chip${Ex.cat ? '' : ' on'}" data-ex-cat="">Alle</button>${L.cats.map((c) => `<button type="button" class="chip${Ex.cat === c[0] ? ' on' : ''}" data-ex-cat="${c[0]}">${esc(c[1 + Math.max(0, L.langs.indexOf(LANG))])}</button>`).join('')}</div>
      <div class="exres">${!Ex.cat && mine.length ? mine.slice(0, 8).map((m, i) => `<button type="button" class="exhit" data-ex-mine="${i}"><b>${esc(m.name)}</b><small>Egen øvelse</small><span>+</span></button>`).join('') : ''}
        ${res.map((e, i) => `<div class="exhit-w"><button type="button" class="exhit" data-ex-add="${esc(e.id)}"><b>${esc(L.name(e, LANG))}</b><small>${esc(exDose(Ex.fromLib(e.id)))}</small><span>+</span></button><button type="button" class="exhit-v" data-ex-peek="${i}" aria-label="${esc(tr('Se øvelsen'))}">${glyph('eye')}</button></div>`).join('') || '<p class="muted small">Ingen treff. Lag en egen øvelse.</p>'}</div>
      <button type="button" class="btn small ghost block" data-ex-custom>+ Lag egen øvelse eller oppgave</button></div>`;
  }
  // Øvelsesbanken åpnes som eget lag over skjemaet, med søket låst øverst.
  function exPickLayer() {
    let root = $('#exp-root');
    if (!Ex.picking) { if (root) root.innerHTML = ''; return; }
    if (!root) { root = document.createElement('div'); root.id = 'exp-root'; document.body.appendChild(root); }
    const into = Ex.into >= 0 && Ex.draft[Ex.into] && Ex.draft[Ex.into].sec ? Ex.draft[Ex.into] : null;
    const done = `${tr('Ferdig')}${Ex.added ? ` (${Ex.added})` : ''}`;
    if (!root.innerHTML) {
      root.innerHTML = `<div class="sheet-backdrop ex-layer exp-layer" data-exp-backdrop><div class="sheet exp" role="dialog" aria-modal="true" aria-label="${esc(tr('Legg til øvelser'))}">
        <div class="exp-top"><div class="grab"></div><div class="sheet-head"><h3>${esc(tr('Legg til øvelser'))}</h3><button type="button" class="back small exp-done" data-ex-pick>${esc(done)}</button></div></div>
        <div id="ex-pick">${exPicker()}</div></div></div>`;
      setTimeout(() => { const q = $('#exp-root [data-ex-q]'); if (q && !('ontouchstart' in window)) q.focus(); }, 60);
    } else {
      const pk = $('#ex-pick'); if (pk) pk.innerHTML = exPicker();
    }
    const d = $('#exp-root .exp-done'); if (d) d.textContent = done;
    const sh = $('#exp-root .sheet'); if (sh && into) sh.style.setProperty('--bc', exBlk(into).c);
  }
  function exSection() {
    return `<div class="exsec only-trening">
      <div class="row"><b>Øvelser <small class="ex-est" id="ex-est">${exEstTxt()}</small></b><span class="exsec-b">${exSortBtn()}<button type="button" class="back small" data-ex-pick>+ ${esc(tr('Legg til'))}</button></span></div>
      <div id="ex-list">${exRows(Ex.draft, true)}</div>
      <div id="ex-blk">${Ex.sort ? '' : exBlockAdd()}</div></div>`;
  }
  const exEstTxt = () => { const m = PC.estimateMinutes(Ex.draft); return m ? `≈ ${m} min` : ''; };
  const exSortBtn = () => Ex.draft.length > 1 ? `<button type="button" class="back small" data-ex-sort>${esc(tr(Ex.sort ? 'Ferdig' : 'Rediger'))}</button>` : '';
  function paintEx() {
    const l = $('#ex-list'); if (l) l.innerHTML = exRows(Ex.draft, true);
    const es = $('#ex-est'); if (es) es.textContent = exEstTxt();
    const mi = document.querySelector('form[data-form="plan"] input[name="minutes"]'); if (mi) mi.placeholder = PC.estimateMinutes(Ex.draft) ? `≈ ${PC.estimateMinutes(Ex.draft)}` : '';
    const bl = $('#ex-blk'); if (bl) bl.innerHTML = Ex.sort ? '' : exBlockAdd();
    const sb = $('.exsec-b'); if (sb) sb.innerHTML = `${exSortBtn()}<button type="button" class="back small" data-ex-pick>+ ${esc(tr('Legg til'))}</button>`;
    exPickLayer();
    Drafts.planLater();
  }
  function paintExResults() {
    const pk = $('#ex-pick .exres'); if (!pk) return paintEx();
    const tmp = document.createElement('div'); tmp.innerHTML = exPicker();
    pk.innerHTML = tmp.querySelector('.exres').innerHTML;
    $$('#ex-pick [data-ex-cat]').forEach((b) => b.classList.toggle('on', b.dataset.exCat === Ex.cat));
  }

  // 3D-arket: øvelsen med tidslinje, avspilling, kameravinkler, muskler og instruksjon.
  const View3D = { v: null, raf: 0, x: null };
  // Illustrasjon som bildestripe: halv fart (360 ms per bilde), fram og tilbake, unntatt løp og lignende som går i ring.
  function exSprite(id, alt, still) {
    const L = Ex.lib(), m = L && L.mediaInfo ? L.mediaInfo(id) : null;
    if (!m) return '';
    const ar = 384 / m.h, w = Math.min(100, ar / (4 / 3) * 100);
    const n = m.n, st = m.loop ? `--s:${n};--to:${(n / (n - 1) * 100).toFixed(3)}%;--j:jump-end;--dir:normal;--d:${(n * 0.36).toFixed(2)}s` : `--s:${n - 1};--to:100%;--j:jump-none;--dir:alternate;--d:${((n - 1) * 0.36).toFixed(2)}s`;
    return `<div class="exspr${still ? ' still' : ''}" role="img" aria-label="${esc(alt || '')}" style="background-image:url('${esc(m.src)}');background-size:${n * 100}% 100%;--n:${n};width:${w.toFixed(2)}%;aspect-ratio:${ar.toFixed(4)};${st}"></div>`;
  }
  function exSheet(x) {
    const L = Ex.lib();
    const lid = Math.max(0, L ? L.langs.indexOf(LANG) : 0);
    const known = !!(x.p || x.ex), anim = L && known ? L.anim(x.p, x.eq || null) : null;
    const muscles = anim ? (anim.muscles || []).map((m) => L.muscles[m] ? L.muscles[m][lid] : m) : [];
    const cues = L && known ? L.cues(x.p, LANG, x.ex) : [];
    const own = String(x.cue || '').split('\n').map((c) => c.trim()).filter(Boolean);
    const int = x.work ? protocolChart(x) : '';
    const img = L && x.ex ? L.media(x.ex) : null;
    const cr = L ? L.mediaCredit : null;
    const stage = img ? `<div class="exillu">${exSprite(x.ex, Ex.name(x))}</div>
      <p class="exillu-cr">Illustrasjon: <a href="${esc(cr.url)}" target="_blank" rel="noopener">${esc(cr.name)}</a> av ${esc(cr.author)}, <a href="${esc(cr.licenseUrl)}" target="_blank" rel="noopener">${esc(cr.license)}</a>. Nedskalert.</p>` : null;
    // Øvelser uten treff i banken (f.eks. importert fra et program) har ingen bevegelse å vise. Da viser vi ingen figur,
    // i stedet for en knebøy som ikke stemmer.
    const none = !img && !x.ex && !x.p;
    return `<div class="ex3d">
      ${none ? `<div class="card exnone"><p class="muted small" style="margin:0">${esc(tr('Denne øvelsen finnes ikke i øvelsesbanken, så den har ingen animasjon.'))}</p></div>` : stage || `<div class="ex3d-stage"><canvas id="ex3d-c" aria-label="3D-animasjon av øvelsen"></canvas>
        <div class="ex3d-load" id="ex3d-load">Laster 3D…</div>
        <div class="ex3d-phase" id="ex3d-phase"></div><div class="ex3d-angle" id="ex3d-angle"></div>
        <div class="ex3d-cams" role="group" aria-label="Kameravinkel">
          <button type="button" data-cam="0">Forfra</button><button type="button" data-cam="70">Side</button><button type="button" data-cam="180">Bak</button><button type="button" data-cam="top">Over</button></div></div>
      <div class="ex3d-ctl">
        <button type="button" class="iconbtn" id="ex3d-play" aria-label="Pause">${glyph('pause')}</button>
        <input type="range" id="ex3d-t" min="0" max="1000" value="0" aria-label="Tidslinje">
        <select id="ex3d-speed" aria-label="Fart"><option value="0.25">0,25×</option><option value="0.5">0,5×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option></select></div>
      <div class="ex3d-marks" id="ex3d-marks"></div>
      <p class="muted small" style="margin:2px 0 10px">Dra i tidslinjen for å se hver fase, og dra i figuren for å snu den.</p>`}
      ${exDose(x) ? `<div class="pill" style="margin-bottom:10px">${esc(exDose(x))}</div>` : ''}
      ${x.rpe ? `<p class="small" style="margin:-4px 2px 10px"><b>Innsats:</b> ${esc(rpeText(x.rpe))}</p>` : ''}
      ${int}
      ${muscles.length ? `<div class="exmus"><span class="muted small">Muskler</span>${muscles.map((m) => `<span class="mchip">${esc(m)}</span>`).join('')}</div>` : ''}
      ${own.length || cues.length ? `<h3 style="margin:14px 0 6px">Slik gjør du det</h3><ol class="excues">${own.map((c) => `<li><b>${esc(c)}</b></li>`).join('')}${(x.ex ? cues : own.length ? [] : cues).map((c) => `<li>${esc(c)}</li>`).join('')}</ol>` : ''}
      ${x.note ? `<div class="pdesc"><b>Notat</b><br>${esc(x.note)}</div>` : ''}
    </div>`;
  }
  // Arbeid og pause som stolper, så protokollen er lett å lese.
  function protocolChart(x) {
    const rounds = Math.min(40, x.rounds || 1), sets = Math.min(6, x.sets || 1);
    const tot = sets * rounds * ((x.work || 0) + (x.workRest || 0));
    const bars = [];
    for (let s2 = 0; s2 < sets; s2++) for (let r = 0; r < rounds; r++) {
      bars.push(`<i class="w" style="flex:${x.work}"></i>`);
      if (x.workRest) bars.push(`<i class="r" style="flex:${x.workRest}"></i>`);
    }
    return `<div class="proto"><div class="proto-bars">${bars.join('')}</div>
      <div class="row muted small"><span><i class="dot w"></i> Arbeid ${esc(secTxt(x.work))}</span><span><i class="dot r"></i> Pause ${esc(secTxt(x.workRest || 0))}</span><span>${esc(secTxt(Math.round(tot)))} totalt</span></div></div>`;
  }
  async function startView3D(x) {
    View3D.x = x;
    if (!$('#ex3d-c')) return; // Øvelsen har illustrasjon i stedet for 3D
    try { await Ex.load3d(); } catch (e) { const l = $('#ex3d-load'); if (l) l.textContent = 'Fikk ikke lastet 3D-visningen'; return; }
    const cv = $('#ex3d-c'); if (!cv) return;
    // Løp, sprint og løpsskolering står på en bane, alt annet i et treningsrom.
    const v = await window.PCEx3D.create(cv, { env: /^(run|sprint|highKnees|aSkip|walk)$/.test(x.p) && x.cat !== 'styrke' ? 'track' : 'gym' });
    if (!document.body.contains(cv)) { v.dispose(); return; }
    stopView3D();
    View3D.v = v;
    const L = Ex.lib();
    v.load(L.anim(x.p, x.eq || null));
    const ld = $('#ex3d-load'); if (ld) ld.remove();
    const marks = $('#ex3d-marks');
    // Fasemerker under tidslinjen. Merker som står tett, vises som strek uten tekst.
    if (marks) {
      let prev = -1; let prevLab = '';
      marks.innerHTML = v.keys.filter((k) => k.label && k.t < 1).map((k) => {
        const room = k.t - prev > 0.3 && k.label !== prevLab;
        if (room) { prev = k.t; prevLab = k.label; }
        return `<button type="button" style="left:${(k.t * 100).toFixed(1)}%" data-ex-t="${k.t}" aria-label="${esc(k.label)}">${room ? esc(tr(k.label)) : ''}</button>`;
      }).join('');
    }
    const slider = $('#ex3d-t'), ph = $('#ex3d-phase'), an = $('#ex3d-angle');
    let lastPhase = '';
    const loop = (now) => {
      if (!document.body.contains(cv)) { stopView3D(); return; }
      if (cv.clientWidth && (cv.width !== Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)))) v.resize();
      v.tick(now);
      if (v.playing && slider) slider.value = Math.round(v.t * 1000);
      const p = v.phase(); if (ph && p !== lastPhase) { ph.textContent = p ? tr(p) : ''; lastPhase = p; }
      const a = v.angle(); if (an) an.textContent = a ? `${tr(a.label)} ${a.deg}°` : '';
      View3D.raf = requestAnimationFrame(loop);
    };
    View3D.raf = requestAnimationFrame(loop);
  }
  function stopView3D() {
    if (View3D.raf) cancelAnimationFrame(View3D.raf);
    View3D.raf = 0;
    if (View3D.v) { try { View3D.v.dispose(); View3D.v.renderer.forceContextLoss(); } catch (e) { /* */ } View3D.v = null; }
  }
  // Lignende øvelser: samme bevegelse først, så samme kategori med de samme musklene.
  function exRelated(x) {
    const L = Ex.lib(); if (!L) return [];
    const me = x.ex && L.byId[x.ex];
    const mus = ((L.patterns[x.p] || {}).muscles || []);
    const score = (e) => (e.p === x.p ? 3 : 0) + (me && e.cat === me.cat ? 1 : 0) + ((L.patterns[e.p] || {}).muscles || []).filter((m) => mus.indexOf(m) >= 0).length * 0.6;
    return L.list.filter((e) => e.id !== x.ex && (!x.name || L.name(e, LANG) !== x.name)).map((e) => [e, score(e)]).filter((r) => r[1] >= 2)
      .sort((a, b) => b[1] - a[1]).slice(0, 10).map((r) => r[0]);
  }
  // Øvelsen vises i et eget lag over arket, så skjemaet under står urørt.
  // ctx: listen man kom fra ({ items, i }), så man kan bla med pilene eller sveipe uten å søke på nytt.
  const ExNav = { items: null, i: 0, lib: false };
  function openExercise(x, ctx) {
    stopView3D();
    if (ctx) { ExNav.items = ctx.items; ExNav.i = ctx.i; ExNav.lib = !!ctx.lib; } else if (ctx !== false) { ExNav.items = null; ExNav.lib = false; }
    Ex.load().then(() => {
      let root = $('#ex-root');
      if (!root) { root = document.createElement('div'); root.id = 'ex-root'; document.body.appendChild(root); }
      const n = ExNav.items ? ExNav.items.length : 0;
      const nav = n > 1 ? `<div class="exnav"><button type="button" class="iconbtn" data-ex-nav="-1" aria-label="${esc(tr('Forrige øvelse'))}"${ExNav.i <= 0 ? ' disabled' : ''}>${glyph('left')}</button>
        <span class="tiny muted">${ExNav.i + 1} / ${n}</span>
        <button type="button" class="iconbtn" data-ex-nav="1" aria-label="${esc(tr('Neste øvelse'))}"${ExNav.i >= n - 1 ? ' disabled' : ''}>${glyph('right')}</button></div>` : '';
      const rel = exRelated(x);
      const L = Ex.lib();
      const take = ExNav.lib && Ex.picking && x.ex ? `<button type="button" class="btn block" data-ex-take="${esc(x.ex)}">+ ${esc(tr('Legg til i økta'))}</button>` : '';
      root.innerHTML = `<div class="sheet-backdrop ex-layer" data-ex-close-backdrop>
        <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(Ex.name(x))}">
          <div class="grab"></div>
          <div class="sheet-head"><h3>${esc(Ex.name(x) || 'Øvelse')}</h3><button class="iconbtn" data-ex-close aria-label="Lukk">✕</button></div>
          ${nav}
          ${exSheet(x)}
          ${take}
          ${rel.length ? `<h3 class="exrel-h">${esc(tr('Lignende øvelser'))}</h3><div class="exrel">${rel.map((e, i) => `<button type="button" class="exrel-c" data-ex-rel="${i}">${L.media(e.id) ? exSprite(e.id, '', true) : `<i>${glyph('body')}</i>`}<span>${esc(L.name(e, LANG))}</span></button>`).join('')}</div>` : ''}
        </div></div>`;
      ExNav.rel = rel.map((e) => e.id);
      swipeNav(root.querySelector('.sheet'));
      startView3D(x);
    }).catch(() => toast('Fikk ikke lastet øvelsesbanken', true));
  }
  function exGo(d) {
    if (!ExNav.items) return;
    const j = ExNav.i + d; if (j < 0 || j >= ExNav.items.length) return;
    ExNav.i = j;
    const it = ExNav.items[j];
    openExercise(typeof it === 'string' ? Ex.fromLib(it) : it, false);
    const sh = $('#ex-root .sheet'); if (sh) { sh.classList.add(d > 0 ? 'in-r' : 'in-l'); sh.scrollTop = 0; }
  }
  // Sveip til siden på arket (ikke på 3D-figuren, som roteres ved å dra) for å bla.
  function swipeNav(el) {
    if (!el) return;
    let s = null;
    el.addEventListener('touchstart', (e) => { if (e.target.closest('canvas, input, .exrel')) { s = null; return; } const t = e.touches[0]; s = { x: t.clientX, y: t.clientY }; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (!s) return; const t = e.changedTouches[0]; const dx = t.clientX - s.x, dy = t.clientY - s.y; s = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 45) exGo(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
  function exViewClick(t) {
    const nv = t.closest('[data-ex-nav]');
    if (nv) { exGo(Number(nv.dataset.exNav)); return; }
    const rl = t.closest('[data-ex-rel]');
    if (rl && ExNav.rel) { const ids = ExNav.rel; openExercise(Ex.fromLib(ids[Number(rl.dataset.exRel)]), { items: ids, i: Number(rl.dataset.exRel), lib: ExNav.lib }); return; }
    const tk = t.closest('[data-ex-take]');
    if (tk) {
      const h = Ex.into >= 0 && Ex.draft[Ex.into] && Ex.draft[Ex.into].sec ? Ex.into : -1;
      const at = h >= 0 ? exBlkEnd(Ex.draft, h) : Ex.draft.length;
      const x = Ex.fromLib(tk.dataset.exTake);
      if (h >= 0 && exBlk(Ex.draft[h]).group && !x.work) x.rest = null;
      Ex.draft.splice(at, 0, x); Ex.added = (Ex.added || 0) + 1;
      toast('La til ' + Ex.name(x)); tk.disabled = true; tk.textContent = tr('Lagt til');
      paintEx(); return;
    }
    const v = View3D.v;
    const cam = t.closest('[data-cam]');
    if (cam && v) { if (cam.dataset.cam === 'top') { v.el = 70; } else { v.az = Number(cam.dataset.cam) + 0.0001; v.el = 10; } v.draw(); return; }
    const mk = t.closest('[data-ex-t]');
    if (mk && v) { v.playing = false; v.setT(Number(mk.dataset.exT)); const s2 = $('#ex3d-t'); if (s2) s2.value = Math.round(v.t * 1000); playBtn(); return; }
    if (t.closest('#ex3d-play') && v) { v.playing = !v.playing; v.last = 0; playBtn(); }
  }
  function playBtn() { const b = $('#ex3d-play'); const v = View3D.v; if (b && v) { b.innerHTML = glyph(v.playing ? 'pause' : 'play'); b.setAttribute('aria-label', v.playing ? 'Pause' : 'Spill av'); } }
  // Klikk i øvelsesdelen av øktskjemaet og øvelseslisten i øktvisningen. Gir true når klikket er håndtert.
  function exFormClick(t, e) {
    const L = Ex.lib();
    const view = t.closest('[data-ex-view]');
    if (view) {
      e.preventDefault(); e.stopPropagation();
      const i = Number(view.dataset.exView);
      const pid = view.dataset.planId;
      const list = pid ? ((Plan.find(pid) || {}).exercises || []) : Ex.draft;
      const items = list.filter((y) => !y.sec);
      if (list[i]) openExercise(list[i], { items, i: Math.max(0, items.indexOf(list[i])) });
      return true;
    }
    const peek = t.closest('[data-ex-peek]');
    if (peek && L) {
      e.preventDefault();
      const ids = L.search(Ex.q, Ex.cat, LANG).slice(0, 120).map((r) => r.id);
      const i = Number(peek.dataset.exPeek);
      if (ids[i]) openExercise(Ex.fromLib(ids[i]), { items: ids, i, lib: true });
      return true;
    }
    if (t.matches('[data-exp-backdrop]') && e.target === t) { Ex.picking = false; paintEx(); return true; }
    const b = t.closest('[data-ex-pick],[data-ex-edit],[data-ex-add],[data-ex-mine],[data-ex-custom],[data-ex-cat],[data-ex-del],[data-ex-move],[data-ex-mode],[data-ex-into],[data-ex-blk],[data-ex-std],[data-ex-sort],[data-ex-qclear]');
    if (!b) return false;
    e.preventDefault();
    const d = b.dataset;
    // Ny øvelse havner nederst i delen man valgte, ellers nederst i økta.
    const put = (x) => {
      const h = Ex.into >= 0 && Ex.draft[Ex.into] && Ex.draft[Ex.into].sec ? Ex.into : -1;
      const at = h >= 0 ? exBlkEnd(Ex.draft, h) : Ex.draft.length;
      if (h >= 0 && exBlk(Ex.draft[h]).group && !x.work) x.rest = null; // pausen kommer etter runden
      Ex.draft.splice(at, 0, x);
      return at;
    };
    if (d.exQclear != null) { Ex.q = ''; const q = $('[data-ex-q]'); if (q) { q.value = ''; q.focus(); } b.hidden = true; paintExResults(); return true; }
    if (d.exSort != null) { Ex.sort = !Ex.sort; Ex.open = -1; paintEx(); return true; }
    if (d.exInto != null) { const h = Number(d.exInto); const same = Ex.picking && Ex.into === h; Ex.into = same ? -1 : h; Ex.picking = !same; Ex.added = 0; Ex.open = -1; paintEx(); if (Ex.picking) setTimeout(() => { const pk = $('#ex-pick'); if (pk) pk.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); return true; }
    if (d.exBlk != null) {
      // Nye deler legges før avslutningen (avslutning og oppvarming på sine faste plasser).
      const endAt = Ex.draft.findIndex((e) => e.sec === 'avslutning');
      const at = d.exBlk === 'oppvarming' ? 0 : d.exBlk !== 'avslutning' && endAt >= 0 ? endAt : Ex.draft.length;
      Ex.draft.splice(at, 0, exNewBlock(d.exBlk)); Ex.into = at; Ex.open = -1; Ex.picking = true; Ex.added = 0; paintEx();
      setTimeout(() => { const pk = $('#ex-pick'); if (pk) pk.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
      return true;
    }
    if (d.exStd != null) {
      Ex.draft = [exNewBlock('oppvarming'), exNewBlock('hoveddel')].concat(Ex.draft, [exNewBlock('avslutning')]);
      Ex.into = 0; Ex.open = -1; Ex.picking = true; Ex.added = 0; paintEx();
      return true;
    }
    if (d.exPick != null) { Ex.picking = !Ex.picking; Ex.sort = false; if (Ex.picking) { Ex.into = -1; Ex.added = 0; } paintEx(); return true; }
    if (d.exEdit != null) { const i = Number(d.exEdit); Ex.open = Ex.open === i ? -1 : i; paintEx(); if (Ex.open >= 0) setTimeout(() => { const o = $('#ex-list .open'); if (o) o.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 30); return true; }
    if (d.exAdd != null && L) { const at = put(Ex.fromLib(d.exAdd)); Ex.added = (Ex.added || 0) + 1; toast('La til ' + Ex.name(Ex.draft[at])); b.classList.add('added'); paintEx(); return true; }
    if (d.exMine != null) {
      const m = Ex.mine().filter((y) => !Ex.q || y.name.toLowerCase().includes(Ex.q.toLowerCase()))[Number(d.exMine)];
      if (m) { put(Object.assign(cleanEx({}), { name: m.name, p: m.p, cue: m.cue, sets: 3, reps: '10' })); Ex.added = (Ex.added || 0) + 1; toast('La til ' + m.name); paintEx(); }
      return true;
    }
    if (d.exCustom != null) {
      Ex.open = put(Object.assign(cleanEx({}), { name: '', p: 'squat', sets: 3, reps: '10' })); Ex.picking = false; paintEx();
      const n = $('.exedit [data-ex-f="name"]'); if (n) n.focus();
      return true;
    }
    if (d.exCat != null) { Ex.cat = d.exCat; paintExResults(); return true; }
    if (d.exDel != null) { const i = Number(d.exDel); Ex.draft.splice(i, 1); Ex.open = -1; if (Ex.into === i) Ex.into = -1; else if (Ex.into > i) Ex.into--; paintEx(); return true; }
    if (d.exMove != null) {
      const i = Number(d.i), j = i + Number(d.exMove);
      if (j >= 0 && j < Ex.draft.length) { const x = Ex.draft.splice(i, 1)[0]; Ex.draft.splice(j, 0, x); Ex.open = j; Ex.into = -1; paintEx(); }
      return true;
    }
    if (d.exMode != null && Ex.open >= 0 && !Ex.draft[Ex.open].sec) {
      const x = Ex.draft[Ex.open];
      if (d.exMode === 'int' && !x.work) { x.work = 240; x.workRest = 180; x.rounds = 4; x.sets = 1; x.reps = ''; x.rest = null; }
      if (d.exMode === 'sett' && x.work) { x.work = null; x.workRest = null; x.rounds = null; x.sets = 3; x.reps = '10'; }
      paintEx();
      return true;
    }
    return false;
  }
  // Utkast: lagres mens man skriver, og «Fortsett»/«Forkast» i baren øverst.
  const draftWatch = (e) => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest('form[data-form="plan"]')) Drafts.planLater();
    else if (t.closest('form[data-form="session"]') && !t.closest('[data-draft]')) Drafts.sessLater();
  };
  document.addEventListener('input', draftWatch);
  document.addEventListener('change', draftWatch);
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-draft]');
    if (!b) { draftWatch(e); return; }
    e.preventDefault(); e.stopPropagation();
    const bar = b.closest('.draft-bar'); const name = bar.dataset.draftName;
    const d = Drafts.get(name);
    if (b.dataset.draft === 'discard' || !d) { Drafts.drop(name); bar.remove(); toast(tr('Utkastet er forkastet')); return; }
    if (name === 'session') {
      sessDraft = Object.assign({ type: 'styrke', minutes: 60, rpe: 5, sprints: 0, rounds: 0, note: '' }, d.sess); sessFresh = false;
      render();
      Drafts.fill($('form[data-form="session"]'), d.fields);
      return;
    }
    Ex.draft = Array.isArray(d.ex) ? d.ex : []; Ex.keep = true; Ex.open = -1; Ex.picking = false; Ex.into = -1; Ex.sort = false;
    const [kind, extra] = Drafts.open || ['plan-new'];
    Drafts.resuming = true; openSheet(kind, extra); Drafts.resuming = false;
    Drafts.fill($('form[data-form="plan"]'), d.fields);
  }, true);
  // Dra og slipp i Rediger-lista. Pekerhendelser, så det virker likt med finger og mus.
  const ExDrag = { d: null };
  document.addEventListener('pointerdown', (e) => {
    const h = e.target.closest && e.target.closest('[data-ex-drag]');
    if (!h) return;
    const row = h.closest('.exs-r'); const list = row && row.parentNode; if (!list) return;
    e.preventDefault();
    const rows = [...list.children];
    const box = row.closest('.sheet') || document.scrollingElement;
    ExDrag.d = { row, rows, from: rows.indexOf(row), to: rows.indexOf(row), y0: e.clientY, s0: box.scrollTop, box,
      rects: rows.map((r) => r.getBoundingClientRect()), id: e.pointerId };
    try { h.setPointerCapture(e.pointerId); } catch (err) { /* */ }
    row.classList.add('drag'); list.classList.add('dragging');
    if (navigator.vibrate) navigator.vibrate(8);
  });
  document.addEventListener('pointermove', (e) => {
    const d = ExDrag.d; if (!d || e.pointerId !== d.id) return;
    e.preventDefault();
    // Rull arket når fingeren er nær kanten.
    const br = d.box.getBoundingClientRect ? d.box.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    if (e.clientY < Math.max(0, br.top) + 60) d.box.scrollTop -= 8; else if (e.clientY > Math.min(innerHeight, br.bottom) - 60) d.box.scrollTop += 8;
    const dy = e.clientY - d.y0 + (d.box.scrollTop - d.s0);
    d.row.style.transform = `translateY(${dy}px)`;
    const r0 = d.rects[d.from]; const h = r0.height + 6; const mid = r0.top + r0.height / 2 + dy;
    let to = 0;
    d.rects.forEach((r, i) => { if (i !== d.from && r.top + r.height / 2 < mid) to++; });
    d.to = to;
    d.rows.forEach((r, i) => {
      if (i === d.from) return;
      const shift = d.from < to && i > d.from && i <= to ? -h : d.from > to && i >= to && i < d.from ? h : 0;
      r.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  }, { passive: false });
  const exDragEnd = (e) => {
    const d = ExDrag.d; if (!d || (e && e.pointerId !== d.id)) return;
    ExDrag.d = null;
    if (d.to !== d.from) { const x = Ex.draft.splice(d.from, 1)[0]; Ex.draft.splice(d.to, 0, x); }
    paintEx();
  };
  document.addEventListener('pointerup', exDragEnd);
  document.addEventListener('pointercancel', exDragEnd);
  function closeExercise() { stopView3D(); const r = $('#ex-root'); if (r) r.innerHTML = ''; }


  function openSheet(kind, extra) {
    const root = $('#sheet-root');
    let title = '', body = '';
    if (kind === 'onboard-profile') {
      const first = extra === 'first';
      title = 'Om deg';
      body = `<p class="muted" style="margin-top:0">Alder, kjønn, kropp og idrett bestemmer hvor mye energi, protein og karbohydrater du trenger. Tallet oppdateres mens du fyller ut.</p>
        <form class="prof-form" data-form="athlete" novalidate><input type="hidden" name="onb" value="${first ? 'first' : 'sheet'}">
          <div class="prof-live-wrap">${profLiveHtml({})}</div>
          ${profileFieldsHtml(state.athlete, true)}
          <button class="btn block" type="submit">${first ? 'Lagre og fortsett' : 'Lagre'}</button>
          ${first ? '<button type="button" class="btn block ghost" data-action="prof-done" data-id="first" style="margin-top:8px">Hopp over</button>' : ''}</form>`;
    } else if (kind === 'profile-result') {
      title = extra.first ? 'Ditt energibehov' : 'Profilen er oppdatert';
      body = profileResultHtml(extra);
    } else if (kind === 'goal') {
      title = 'Nytt mål';
      const t0 = sportOf().tests.find((t) => PC.TESTS[t]);
      const ideas = ['Trene 3 ganger i uka', 'Sjekke inn hver morgen', 'Sove minst 8 timer', t0 ? `Ny pers i ${PC.TESTS[t0].label}` : 'Ny pers', 'Komme tilbake etter skade'];
      body = `<form data-form="goal" novalidate class="nf">
        <input class="nf-big" type="text" name="text" required maxlength="120" placeholder="${esc(tr('Hva vil du oppnå?'))}" autocomplete="off">
        <div class="nf-ideas">${ideas.map((x) => `<button type="button" class="idea" data-fill="text">${esc(tr(x))}</button>`).join('')}</div>
        <p class="nf-q">${esc(tr('Hva slags mål?'))}</p>
        ${pickChips('kind', GOAL_KINDS.map(([v, l, d]) => [v, tr(l), tr(d)]), 'prosess', { cls: 'pk-col' })}
        <p class="nf-q">${esc(tr('Når vil du nå det?'))}</p>
        ${dateQuick('due', '', { items: [['none', tr('Ingen frist')], ['30', tr('1 mnd')], ['91', tr('3 mnd')], ['182', tr('6 mnd')]] })}
        <button class="btn block nf-go" type="submit">${esc(tr('Legg til mål'))}</button></form>`;
    } else if (kind === 'injury') {
      title = 'Hvor gjør det vondt?';
      body = `<form data-form="injury" novalidate class="nf">
        ${bodyMap()}
        <input class="nf-in" type="text" name="areaText" maxlength="60" placeholder="${esc(tr('Skriv hvor'))}" hidden>
        <p class="nf-q">${esc(tr('Hvor vondt?'))}</p>
        ${scalePick('severity', 0, 10, 3, sayPain, [tr('Ingenting'), tr('Verst')])}
        <p class="nf-q">${esc(tr('Hvordan er det nå?'))}</p>
        ${pickChips('status', INJ_STATUS.map(([v, l]) => [v, tr(l)]), 'aktiv')}
        <input class="nf-in" type="text" name="note" maxlength="200" placeholder="${esc(tr('Hva skjedde? (valgfritt)'))}">
        <button class="btn block nf-go" type="submit">${esc(tr('Lagre'))}</button></form>`;
    } else if (kind === 'test') {
      // extra = "test" eller "test|verdi|notat" (fra videomålingen)
      const [xT, xV, xN] = String(extra || '').split('|');
      const pre = PC.TESTS[xT] ? xT : progTest && PC.TESTS[progTest] ? progTest : null;
      const tests = [...new Set([pre, ...sportOf().tests, ...state.tests.map((x) => x.test)].filter((t) => t && PC.TESTS[t]))];
      const cur = pre || tests[0];
      const lastOf = (t) => sortDesc(state.tests.filter((x) => x.test === t), 'date')[0];
      const meta = (t) => { const d = PC.TESTS[t]; const l = lastOf(t); return `data-unit="${esc(d.unit || '')}" data-step="${TEST_STEP[d.unit] || 1}" data-prev="${l ? esc(`${fmt(Number(l.value), 2)} ${d.unit || ''} · ${shortDate(l.date)}`) : ''}" data-val="${l ? esc(l.value) : ''}"`; };
      const d0 = PC.TESTS[cur]; const l0 = lastOf(cur);
      title = 'Ny testmåling';
      body = `<form data-form="test" novalidate class="nf">
        <p class="nf-q">${esc(tr('Hvilken test?'))}</p>
        ${pickChips('test', tests.map((t) => [t, tr(PC.TESTS[t].label), '', `data-test-pick ${meta(t)}`]), cur, { cls: 'pk-wrap' })}
        <p class="nf-q">${esc(tr('Resultat'))} <span class="muted small tp-prev">${l0 ? `${esc(tr('Forrige'))}: ${esc(`${fmt(Number(l0.value), 2)} ${d0.unit || ''} · ${shortDate(l0.date)}`)}` : ''}</span></p>
        ${numStep('value', xV ? xV : l0 ? l0.value : '', TEST_STEP[d0.unit] || 1, d0.unit, { req: true })}
        <p class="nf-q">${esc(tr('Når?'))}</p>
        ${dateQuick('date', today())}
        <input class="nf-in" type="text" name="note" maxlength="120" value="${esc(xN || '')}" placeholder="${esc(tr('Notat (valgfritt)'))}">
        <button class="btn block nf-go" type="submit">${esc(tr('Lagre måling'))}</button></form>`;
    } else if (kind === 'plan-new' || kind === 'plan-edit') {
      const x = kind === 'plan-edit' ? Plan.find(extra) : null;
      if (!Ex.keep) { Ex.draft = x && Array.isArray(x.exercises) ? x.exercises.map((e) => Object.assign({}, e)) : []; Ex.open = -1; Ex.picking = false; Ex.q = ''; Ex.into = -1; Ex.sort = false; }
      Ex.keep = false;
      Ex.load().then(() => paintEx()).catch(() => {});
      title = x ? 'Rediger' : 'Legg til i planen';
      const dk = kind === 'plan-new' ? 'plan-new' : 'plan-edit:' + extra;
      const dd = Drafts.resuming ? null : Drafts.get(dk);
      Drafts.key = dk; Drafts.open = [kind, extra];
      body = (dd ? Drafts.bar(dk, dd) : '') + planFormHtml(x, extra && kind === 'plan-new' ? extra : today());
      setTimeout(() => { Drafts.base = Drafts.planSnap(); }, 0);
    } else if (kind === 'plan-mark') {
      // Krysse av: fullført eller ikke fullført. Begge lukker punktet.
      const x = Plan.find(extra);
      if (!x) return;
      title = x.title;
      body = `<p class="muted" style="margin-top:0">${esc(tr('Ble det gjort?'))}</p>
        <div class="pmark">
          <button type="button" class="pmark-b ok" data-action="plan-mark" data-id="${esc(x.id)}" data-v="done">${glyph('ok')}<b>${esc(tr('Fullført'))}</b><small>${esc(tr(x.kind === 'trening' ? 'Økta ble gjennomført' : 'Det ble gjort'))}</small></button>
          <button type="button" class="pmark-b no" data-action="plan-mark" data-id="${esc(x.id)}" data-v="missed">${glyph('close')}<b>${esc(tr('Ikke fullført'))}</b><small>${esc(tr('Hoppet over eller avbrutt'))}</small></button>
        </div>`;
    } else if (kind === 'plan-done') {
      // Rett etter avkryssing: to raske trykk så feeden og belastningen får riktige tall.
      const [pid, chain] = String(extra).split('|');
      const x = Plan.find(pid);
      if (!x) return;
      title = 'Hvordan gikk det?';
      const m0 = x.doneMinutes || x.minutes || 60;
      const opts = [20, 30, 45, 60, 75, 90, 120];
      const cur = opts.reduce((a, b) => (Math.abs(b - m0) < Math.abs(a - m0) ? b : a), opts[0]);
      const left = chain ? (Plan.backlog || []).length : 0;
      body = `<form data-form="plandone" novalidate class="nf"><input type="hidden" name="id" value="${esc(x.id)}">${chain ? '<input type="hidden" name="chain" value="1">' : ''}
        <p class="muted" style="margin-top:0">${esc(x.title)}${chain ? ` · ${esc(shortDate(x.date))}${left > 1 ? ` · ${esc(tr('{} igjen').replace('{}', left))}` : ''}` : ''}</p>
        <p class="nf-q">${esc(tr('Hvor lenge?'))}</p>
        ${pickChips('minutes', opts.map((v) => [v, socDur(v)]), cur, { cls: 'pk-wrap' })}
        <p class="nf-q">${esc(tr('Hvor hardt?'))}</p>
        ${scalePick('rpe', 1, 10, x.doneRpe || x.rpe || '', (v) => tr(RPE_TEXT[v]), [tr('Lett'), tr('Maks')])}
        <button class="btn block nf-go" type="submit">${esc(tr('Lagre'))}</button>
        <button type="button" class="btn block ghost" data-close style="margin-top:8px">${esc(tr('Hopp over'))}</button></form>`;
    } else if (kind === 'plan-item') {
      const x = Plan.find(extra);
      if (!x) return;
      title = (PLAN_KINDS[x.kind] || PLAN_KINDS.notat).label;
      body = planItemSheet(x);
    } else if (kind === 'plan-cal') {
      Cal.m = (Plan.week || today()).slice(0, 7);
      title = 'Velg dato';
      body = `<div id="cal-root">${calHtml()}</div>`;
    } else if (kind === 'tpl-save') {
      const ref = extra || 'uke';
      const span = ref.split(':')[0];
      title = tplSaveTitle(ref);
      const ph = { okt: 'f.eks. Intervaller 4x4', dag: 'f.eks. Kampdag, Hviledag', uke: 'f.eks. Grunntrening, Konkurranseuke', maned: 'f.eks. Oppkjøring, Grunnperiode' }[span] || '';
      body = `<form data-form="tpl-save" novalidate><input type="hidden" name="ref" value="${esc(ref)}">
        <p class="muted small" style="margin-top:-4px" id="tpl-sum">${esc(tr('Teller opp…'))}</p>
        <div class="field"><span>Navn på malen</span><input type="text" name="name" maxlength="60" required placeholder="${esc(ph)}" value="${esc(span === 'okt' && Plan.find(ref.slice(4)) ? Plan.find(ref.slice(4)).title : '')}"></div>
        <button class="btn block" type="submit">Lagre mal</button></form>`;
      tplSource(ref).then((src) => {
        const items = Templates.fromRange(src.items, src.start, TPL_SPANS[src.span].days);
        const el = $('#tpl-sum');
        if (el) el.textContent = items.length ? `${Templates.summary(items)}. ${tr('Avkrysninger og kommentarer tas ikke med.')}` : tr('Det er ingenting å lagre her ennå.');
      }).catch((e) => toast(e.message, true));
    } else if (kind === 'plan-hist') {
      title = 'Hent fra loggen';
      body = `<div id="ph-body">${planHistHtml(extra || today())}</div>`;
    } else if (kind === 'tpl-list') {
      title = 'Maler';
      body = `<div id="tpl-body">${tplListHtml()}</div>`;
      if (Templates.list == null) Templates.load().catch((e) => toast(e.message, true)).then(() => { const el = $('#tpl-body'); if (el) el.innerHTML = tplListHtml(); });
    } else if (kind === 'tpl-apply') {
      const t = Templates.find(extra);
      if (!t) return;
      title = t.name;
      body = tplApplyHtml(t);
    } else if (kind === 'food-search') {
      Food.results = null;
      Food.query = '';
      title = isPaid() ? `Legg til i ${(PC.MEALS[Food.meal] || 'dagboken').toLowerCase()}${Food.date && Food.date < today() ? ` · ${foodDayName(Food.date)}` : ''}` : 'Sjekk matvare';
      body = `<div class="food-search"><input type="search" id="food-q" placeholder="Søk på matvare eller merke" autocomplete="off" enterkeyhint="search" aria-label="Søk etter mat">
          <button class="btn ghost scanbtn" data-action="food-scan" aria-label="Skann strekkode">${SCAN_ICON}</button></div>
        ${aiButton('food')}<div id="ai-food">${aiResultHtml('food')}</div>
        <div class="rp-entry"><button type="button" class="rp-tile main" data-action="food-photo">${glyph('camera')}<span><b>${esc(tr('Ta bilde av maten'))}</b><small>${esc(tr('AI anslår ingredienser og vekt'))}</small></span></button>
          <button type="button" class="rp-tile" data-action="rec-new">${glyph('paste')}<span><b>${esc(tr('Ny rett'))}</b><small>${esc(tr('Hel rett i bilde, eller fra ingrediensliste'))}</small></span></button></div>
        <div id="food-results">${foodResultsHtml()}</div>
        <p class="muted small" style="margin-top:14px">Kilder: Matvaretabellen (Mattilsynet, CC BY 4.0), Livsmedelsdatabasen (Livsmedelsverket, CC BY 4.0), USDA FoodData Central (offentlig eiendom) og Open Food Facts (ODbL).</p>`;
    } else if (kind === 'recipe') {
      title = Recipe.mode === 'plate' ? tr('Matbilde') : Recipe.editId ? 'Endre rett' : 'Ny rett';
      body = `<div id="recipe-body">${recipeBodyHtml()}</div>`;
    } else if (kind === 'dish') {
      const d = (state.dishes || []).find((x) => x.id === extra);
      if (!d) return;
      title = d.name;
      body = dishSheet(d);
    } else if (kind === 'food-amount') {
      const item = Food.withMine(Food.pick);
      if (!item) return;
      Food.pick = item;
      Food.previewItem = item;
      title = item.name;
      body = foodAmountSheet(item, Food.meal || PC.mealFor());
    } else if (kind === 'food-entry') {
      const x = (state.foods || []).find((f) => f.id === extra);
      if (!x) return;
      Food.previewItem = x;
      title = x.name;
      body = foodEntrySheet(x);
    } else if (kind === 'food-nutr') {
      title = 'Næringsinnhold';
      body = foodNutrSheet(extra || Food.date || today());
    } else if (kind === 'prog-import') {
      title = 'Importer program';
      body = progSheet();
    } else if (kind === 'idea') {
      title = 'Forslag til økt';
      Idea.date = extra || today();
      if (!Idea.type) Idea.type = ideaDefaultType();
      body = ideaSheet();
    } else if (kind === 'vektplan') {
      title = 'Vektplan';
      vpInit();
      body = `<div class="vp" id="vp">${vpInner()}</div>`;
    } else if (kind === 'food-goal') {
      title = 'Dagsmål';
      body = foodGoalSheet();
    } else if (kind === 'admin-user') {
      const u = (adminUsers || []).find((x) => x.id === extra);
      title = u ? u.name : 'Bruker';
      body = u ? adminUserSheet(u) : '<p class="muted">Fant ikke brukeren.</p>';
    } else if (kind === 'form') {
      title = 'Formen din';
      body = formSheet();
    } else if (kind === 'today-edit') {
      title = 'Endre økt og måltid';
      teDay = 0;
      body = `<div id="te-root">${todayEditHtml()}</div>`;
    } else if (kind === 'sess-edit') {
      const x = state.sessions.find((q) => q.id === extra);
      if (!x) return;
      title = x.title || tr(SESSION_TYPES[x.type] || x.type || 'Økt');
      body = sessEditSheet(x);
    } else if (kind === 'hr') {
      const x = state.sessions.find((q) => q.id === extra);
      if (!x || !x.hr) return;
      title = `${tr(SESSION_TYPES[x.type] || x.type)} · ${shortDate(x.date)}`;
      body = hrSessionHtml(x.hr);
    } else if (kind === 'device') {
      ({ title, body } = deviceSheet(extra));
    } else if (kind === 'varsler') {
      title = 'Varsler';
      body = Notif.listHtml();
      Notif.markAllRead();
    } else if (kind === 'soc-settings') {
      title = 'Din sosiale profil';
      body = socSettingsForm((Social.me && Social.me.profile) || {}, false);
    } else if (kind === 'add-athlete') {
      title = 'Legg til utøver';
      body = addAthleteSheet();
    } else if (kind === 'coach-remind') {
      title = 'Send påminnelse';
      body = coachRemindSheet();
    } else if (kind === 'coach-pick') {
      title = { msg: 'Send melding til', plan: 'Lag eller endre plan for', 'plan-next': 'Planlegg neste uke for', uke: 'Ukevurdering for', mnd: 'Månedsvurdering for', juster: 'Juster for' }[extra] || 'Velg utøver';
      body = coachPickSheet(extra);
    } else if (kind === 'coach-adjust-menu') {
      const f = Trener.find(extra);
      title = `Juster for ${f && f.summary ? f.summary.name : 'utøver'}`;
      body = coachAdjustMenu(extra);
    } else if (kind === 'coach-adjust') {
      title = { food: 'Kostholdsmål', load: 'Belastning', focus: 'Fokus for perioden', checkins: 'Faste vurderinger' }[extra.sec] || 'Juster';
      body = coachAdjustSheet(extra.id, extra.sec);
    } else if (kind === 'coach-assess') {
      const f = Trener.find(extra.id);
      title = `${extra.kind === 'mnd' ? 'Månedsvurdering' : 'Ukevurdering'}${f && f.summary ? ': ' + f.summary.name : ''}`;
      body = coachAssessSheet(extra.id, extra.kind, extra.period);
    } else if (kind === 'coach-assess-list') {
      title = 'Vurderinger fra treneren';
      body = (coachSet && coachSet.assessments || []).map((a) => assessmentHtml(a, false)).join('') || '<div class="empty">Ingen vurderinger ennå.</div>';
    } else if (kind === 'chats') {
      title = 'Meldinger';
      body = chatListSheet();
    } else if (kind === 'cycle-setup') {
      title = 'Følg syklusen';
      body = cycleSetupHtml();
    } else if (kind === 'meno-setup') {
      title = 'Overgangsalder';
      body = menoSetupHtml();
    } else if (kind === 'cycle-day') {
      title = shortDate(extra, { weekday: 'long', day: 'numeric', month: 'long' });
      body = cycleDayHtml(extra);
    }
    if (String(kind).startsWith('ws-') || String(kind).startsWith('ev-')) { const w = wsSheet(kind, extra); if (w) [title, body] = w; }
    if (String(kind).startsWith('ns-')) { const w = nsSheet(kind, extra); if (w) [title, body] = w; }
    root.innerHTML = `<div class="sheet-backdrop" data-close-backdrop>
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="grab"></div>
        <div class="sheet-head"><h3>${esc(title)}</h3><button class="iconbtn" data-close aria-label="Lukk">✕</button></div>
        ${body}
      </div></div>`;
    if (kind === 'food-search') setTimeout(() => { const q = $('#food-q'); if (q) q.focus(); }, 60);
  }

  function closeSheet() {
    if (Drafts.key && $('form[data-form="plan"]')) { const snap = Drafts.planSnap(); if (snap && snap !== Drafts.base) { const v = JSON.parse(snap); v.title = v.fields.title || ''; Drafts.put(Drafts.key, v); } }
    clearTimeout(Drafts.t); Drafts.key = null;
    closeExercise();
    Ex.picking = false; { const ep = $('#exp-root'); if (ep) ep.innerHTML = ''; }
    AI.reset('food', 'exercise');
    $('#sheet-root').innerHTML = '';
    // Avbrutt syklusoppsett: bryteren i profilen går tilbake til av.
    const cb = document.querySelector('form[data-form="athlete"] input[name="cycle"]');
    if (cb && cb.checked && !(state.periods || []).length) cb.checked = false;
  }

