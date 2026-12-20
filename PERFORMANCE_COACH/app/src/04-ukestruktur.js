  // ---------- Ukestruktur ----------
  // Et lite dashboard for å planlegge uka: søvn, måltider og trening lagt rundt skole, jobb, reiser og hendelser.
  // Normal uke (state.normalWeek) er utgangspunktet. En enkelt uke kan tilpasses (state.weekPlans[mandag]),
  // og uker kan lagres som maler (state.weekTemplates) og brukes på andre uker fremover.
  const WS_DAYN = ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag', 'Søndag'];
  const WS_DS = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];
  const WS_IC = { skole: 'book', jobb: 'bag', reise: 'car', jobbreise: 'plane', hendelse: 'party', trening: 'strength', fritid: 'mood' };
  const WS_LOAD = { hard: 'Hard', moderat: 'Middels', lett: 'Rolig', hvile: 'Hvile' };
  const WS_T0 = 5 * 60, WS_T1 = 24 * 60;
  const WS = { week: null, edit: null, setup: null, tplPick: null, range: 'denne', scope: 'uke' };
  const WS_SETS = [['hard', 'Hard', 'Tunge løft, harde intervaller, sparring eller kamp.'], ['moderat', 'Middels', 'En vanlig økt i jevnt tempo.'],
    ['lett', 'Rolig', 'Teknikk, rolig kondisjon eller bevegelighet.'], ['hvile', 'Hvile', 'Ingen trening. En gåtur og litt tøying er fint.']];

  const wsM = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const wsPct = (t, end) => {
    let n = wsM(t);
    if (n == null) return 0;
    if (end && n < WS_T0) n += 1440;
    return Math.max(0, Math.min(100, ((n - WS_T0) / (WS_T1 - WS_T0)) * 100));
  };
  const wsClone = (x) => JSON.parse(JSON.stringify(x));
  const wsMonday = () => WS.week || weekStartOf(today());
  const wsDefaults = () => Array.from({ length: 7 }, (_, i) => ({ wake: i >= 5 ? '08:30' : '07:00', bed: i >= 5 ? '23:30' : '23:00', blocks: [] }));

  function wsSource(mon) {
    const o = state.weekPlans && state.weekPlans[mon];
    if (o && Array.isArray(o.days)) return { days: o.days, kind: o.name ? 'mal' : 'egen', name: o.name || '' };
    if (state.normalWeek && Array.isArray(state.normalWeek.days)) return { days: state.normalWeek.days, kind: 'normal' };
    return { days: null, kind: 'standard' };
  }
  // Har uka treningsøkter i planen, viser ukestrukturen dem (G2). noPlan gir appens forslag, til «Legg inn i planen».
  function wsCompute(mon, days, o) {
    const s = wsSource(mon);
    const plan = o && o.noPlan ? null : WeekPlans.get(mon);
    const r = PC.weekStructure(state, { today: today(), monday: mon, days: days || s.days, trainTime: state.normalWeek && state.normalWeek.trainTime, events: state.events || [], plan });
    r.src = s;
    return r;
  }
  function wsWeekNo(mon) {
    const d = new Date(mon + 'T12:00:00');
    d.setDate(d.getDate() + 3);
    const y0 = new Date(d.getFullYear(), 0, 4);
    return 1 + Math.round(((d - y0) / 864e5 - 3 + ((y0.getDay() + 6) % 7)) / 7);
  }

  // Liten ukestripe til kapselen på Oppfølging.
  function wsCapHtml() {
    const t = today();
    const r = wsCompute(weekStartOf(t));
    const bars = r.days.map((d, i) => `<i class="l-${d.load}${d.date === t ? ' now' : ''}" style="--i:${i}"></i>`).join('');
    return { body: `<span class="fh-wk" aria-hidden="true">${bars}</span>`,
      foot: evCapFoot() || (state.normalWeek ? `<b>${r.sessions}</b><small>${esc(tr(r.sessions === 1 ? 'økt i uka' : 'økter i uka'))}</small>` : `<b>${esc(tr('Lag uka'))}</b><small>${esc(tr('Søvn, skole, trening'))}</small>`) };
  }

  // En dag som en tidslinje fra 05 til 24: søvn i endene, faste ting, trening og måltider.
  function wsTrack(d, isToday) {
    const seg = (from, to, cls, title) => {
      const l = wsPct(from), r = wsPct(to, true);
      return r > l ? `<i class="ws-seg ${cls}" style="left:${l}%;width:${Math.max(1.2, r - l)}%" title="${esc(title || '')}"></i>` : '';
    };
    const out = [];
    out.push(`<i class="ws-sleep" style="left:0;width:${wsPct(d.wake)}%"></i>`);
    out.push(`<i class="ws-sleep" style="left:${wsPct(d.bed, true)}%;right:0"></i>`);
    for (const b of d.blocks) out.push(seg(b.from, b.to, 'k-' + b.kind, b.title || tr(PC.WS_KINDS[b.kind].label)));
    for (const x of d.items) if (!x.fixed) out.push(seg(x.from, x.to, 'k-trening i-' + x.intensity, x.title));
    for (const m of d.meals) out.push(`<i class="ws-meal${m.kind !== 'main' ? ' x' : ''}" style="left:${wsPct(m.at)}%"></i>`);
    if (isToday) { const n = new Date(); out.push(`<i class="ws-now" style="left:${wsPct(`${n.getHours()}:${String(n.getMinutes()).padStart(2, '0')}`)}%"></i>`); }
    return `<span class="ws-track">${out.join('')}</span>`;
  }

  function wsDayLine(d) {
    const tr0 = d.items[0];
    const fixed = (d.blocks.filter((b) => b.kind !== 'trening' && b.kind !== 'reise').concat(d.blocks.filter((b) => b.kind === 'reise'))).slice(0, 1).map((b) => `${b.title || tr(PC.WS_KINDS[b.kind].label)} ${b.from}–${b.to}`);
    const parts = [];
    if (tr0 && tr0.event) parts.push(`<b class="ev-b">${esc(tr0.title)}</b> ${esc(tr0.from)}`);
    else if (tr0) parts.push(`<b>${esc(tr(tr0.title))}</b> ${esc(tr0.from)}${d.items.length > 1 ? ` <b class="ws-more">+${d.items.length - 1}</b>` : ''}`);
    else if (d.phase === 'etter') parts.push(`<b>${esc(tr('Hvile etter konkurransen'))}</b>`);
    else parts.push(`<b>${esc(tr(d.busy ? (d.why === 'hendelse' ? 'Hendelse, hvile' : 'Reisedag, hvile') : 'Hviledag'))}</b>`);
    if (fixed.length) parts.push(esc(fixed[0]));
    return parts.join(' · ');
  }

  // Fasen styrer hvilke økter uka får. Trykk for å lese om fasene og velge.
  function wsPhasePill(r) {
    const ph = r.phase ? PC.PHASES.find((x) => x.id === r.phase) : null;
    return `<button type="button" class="pill ws-ph-pill" data-action="ws-phase">${glyph('trend')} ${esc(tr('Fase'))}: ${esc(ph ? tr(ph.short) : tr('Ikke valgt'))}${r.phaseAuto ? ` <small>(${esc(tr('fra kalenderen'))})</small>` : ''}</button>`;
  }
  // Helhetlig vurdering: fem områder som avgjør prestasjon over tid.
  const HOLI_IC = { hverdag: 'moon', trening: 'strength', forb: 'bag', konk: 'target', rest: 'sleep' };
  function holiHtml(r) {
    let list;
    try { let need = null; try { need = Food.need(); } catch (e) { need = null; } list = PC.holistic(state, today(), { ws: r, need, events: state.events || [] }); } catch (e) { return ''; }
    const lab = { ok: 'Bra', warn: 'Se på', info: 'Info' };
    const items = list.map((a) => `<details class="holi-a s-${a.status}"${a.status === 'warn' ? ' open' : ''}>
        <summary><span class="holi-ic" aria-hidden="true">${glyph(HOLI_IC[a.key])}</span><span class="holi-t"><b>${esc(tr(a.label))}</b><small>${esc(tr(a.focus))}</small></span>
          <span class="holi-st">${esc(tr(lab[a.status]))}</span><span class="chev" aria-hidden="true">›</span></summary>
        <ul>${a.lines.map((l) => `<li class="${l.warn ? 'warn' : l.ok ? 'ok' : l.check ? 'chk' : ''}"><i aria-hidden="true"></i><span>${esc(tr(l.text))}</span></li>`).join('')}</ul>
        <p class="holi-pit"><b>${esc(tr('Vanlig fallgruve'))}</b>: ${esc(tr(a.pitfall))}</p></details>`).join('');
    const warn = list.filter((a) => a.status === 'warn').length;
    return `<section class="card holi">
        <div class="holi-head"><h3>${esc(tr('Helhetlig vurdering'))}</h3><span class="pill${warn ? ' warn' : ' ok'}">${warn ? `${warn} ${esc(tr(warn === 1 ? 'område å se på' : 'områder å se på'))}` : esc(tr('Alt ser bra ut'))}</span></div>
        <p class="small muted">${esc(tr('Prestasjon handler om mer enn trening. Hverdagsliv, forberedelser, konkurranse og restitusjon teller like mye.'))}</p>
        ${items}</section>`;
  }
  // Forebygging denne uka (#36): områdene fra kartleggingen (tidligere skader og svake områder) og hvor mange økter
  // som har dem. Målet er to økter per område. own = brukerens egen visning (kan endre områdene).
  function prehabCardHtml(r, own) {
    const L = (r.prehab || []).filter((f) => f.k !== 'hjerte');
    if (!L.length) {
      if (!own || isFollower()) return '';
      return `<button type="button" class="card tap ws-ph ws-ph-cta" data-action="kart-fokus"><span class="ws-ph-ic" aria-hidden="true">${glyph('shield')}</span>
        <span><b>${esc(tr('Har du hatt skader eller svake områder?'))}</b><small>${esc(tr('Velg dem, så legger uka inn 10 minutter forebygging på to økter per område.'))}</small></span><span class="chev">›</span></button>`;
    }
    const rows = L.map((f) => `<li class="${f.n >= 2 ? 'ok' : f.n ? 'half' : 'none'}"><span class="ws-ph-n" aria-label="${f.n} ${esc(tr('av'))} 2">${[0, 1].map((i) => `<i class="${i < f.n ? 'on' : ''}"></i>`).join('')}</span>
      <span class="ws-ph-t"><b>${esc(tr(f.name))}</b><small>${esc(tr(PC.FOCUS_KIND[f.kind]))}</small></span></li>`).join('');
    const miss = L.filter((f) => f.n < 2).length;
    return `<section class="card ws-ph"><div class="ws-ph-h"><span class="ws-ph-ic" aria-hidden="true">${glyph('shield')}</span><b>${esc(tr('Forebygging denne uka'))}</b>
      ${own && !isFollower() ? `<button type="button" class="linkbtn" data-action="kart-fokus">${esc(tr('Endre'))}</button>` : ''}</div>
      <ul class="ws-ph-l">${rows}</ul>
      <p class="tiny muted">${esc(tr(miss ? (r.mode === 'plan' ? 'For få økter i planen til to per område. Legg til en kort økt, eller gjør forebyggingen hjemme.' : 'For få økter til to per område denne uka.') : '10 minutter etter øktene. Trykk på en dag for å se hva du skal gjøre.'))}</p></section>`;
  }
  function viewUkestruktur() {
    const mon = wsMonday();
    const cur = weekStartOf(today());
    const r = wsCompute(mon);
    const end = PC.addDays(mon, 6);
    const range = `${shortDate(mon, { day: 'numeric', month: 'short' })} – ${shortDate(end, { day: 'numeric', month: 'short' })}`;
    const pm = r.mode === 'plan';
    const srcTxt = pm ? 'Viser planen' : { normal: 'Din normale uke', mal: `${tr('Mal')}: ${r.src.name}`, egen: 'Tilpasset denne uka', standard: 'Standardforslag' }[r.src.kind];
    const nav = `<div class="ws-nav">
      <button type="button" class="iconbtn" data-action="ws-week" data-id="-1" aria-label="${esc(tr('Forrige uke'))}">${glyph('left')}</button>
      <div class="ws-nav-t"><b>${esc(tr('Uke'))} ${wsWeekNo(mon)}</b><small>${esc(range)}</small></div>
      <button type="button" class="iconbtn" data-action="ws-week" data-id="1" aria-label="${esc(tr('Neste uke'))}">${glyph('right')}</button></div>
      <div class="ws-src"><button type="button" class="pill ev-pill" data-sub="kalender">${glyph('calendar')} ${esc(tr('Kalender'))}</button><span class="pill${r.src.kind === 'standard' && !pm ? '' : ' ok'}">${esc(tr(srcTxt))}</span>${wsPhasePill(r)}${mon !== cur ? `<button type="button" class="pill" data-action="ws-week" data-id="0">${esc(tr('Til denne uka'))}</button>` : ''}</div>`;
    const done = pm ? r.days.reduce((n, d) => n + d.items.filter((x) => x.done).length, 0) : 0;
    const prec = pm ? `<section class="ws-prec ws-planmode"><span class="ws-pm-ic" aria-hidden="true">${glyph('calendar')}</span>
      <span><b>${esc(tr('Uka følger planen din'))}</b>
      <small>${r.planned} ${esc(tr(r.planned === 1 ? 'økt i planen' : 'økter i planen'))}${done ? `, ${done} ${esc(tr('gjennomført'))}` : ''}. ${esc(tr('Søvn, skole og måltider kommer fra normal uke.'))}</small></span>
      <button type="button" class="pill" data-action="ws-open-plan">${esc(tr('Åpne Plan'))}</button></section>`
      : `<section class="ws-prec">
      <span class="ws-prec-bars" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<i class="${i < r.weeksLogged ? 'on' : ''}"></i>`).join('')}</span>
      <span><b>${esc(tr(r.weeksLogged >= 4 ? 'Bygget på treningsloggen din' : 'Et forslag ut fra kartlegging og mål'))}</b>
      <small>${esc(tr(r.weeksLogged >= 4 ? 'Forslaget følger det du faktisk har trent de siste fire ukene.' : 'Logg treningen i fire uker, så blir forslaget mest presist.'))} ${r.weeksLogged} ${esc(tr('av 4 uker'))}.</small></span></section>`;
    const setupCta = state.normalWeek ? '' : `<button type="button" class="card tap ws-cta" data-open-sheet="ws-setup">
      <span class="ws-cta-ic" aria-hidden="true">${glyph('week')}</span>
      <span><b>${esc(tr('Lag din normale uke'))}</b><small>${esc(tr('Fortell når du har skole eller jobb, og når du står opp og legger deg. Tar ett minutt.'))}</small></span><span class="chev">›</span></button>`;
    const stat = (v, l, warn) => `<div class="ws-stat${warn ? ' warn' : ''}"><b>${v}</b><span>${esc(tr(l))}</span></div>`;
    const stats = `<div class="ws-stats">${stat(`${fmt(r.avgSleep, 1)} ${esc(tr('t'))}`, `${tr('søvn, mål')} ${fmt(r.need.target, 1)}`, r.avgSleep < r.need.min)}
      ${stat(r.sessions, 'økter')}${stat(r.hard, 'harde')}${stat(r.days.filter((d) => d.load === 'hvile').length, 'hviledager')}</div>`;
    const axis = `<div class="ws-axis" aria-hidden="true"><span></span><span class="ws-ticks">${[6, 9, 12, 15, 18, 21].map((h) => `<i style="left:${wsPct(String(h).padStart(2, '0') + ':00')}%">${String(h).padStart(2, '0')}</i>`).join('')}</span><span></span></div>`;
    // Raden: trykk på dagen for å se og endre tidene, trykk på merket for å velge hvor hard dagen skal være.
    const rows = r.days.map((d, i) => `<div class="ws-row${d.date === today() ? ' today' : ''}" style="--i:${i}">
      <button type="button" class="ws-rb" data-open-sheet="ws-day" data-id="${i}"><span class="ws-dn">${esc(tr(WS_DS[i]))}<small>${Number(d.date.slice(8))}.</small></span>
      <span class="ws-mid">${wsTrack(d, d.date === today())}<span class="ws-line">${wsDayLine(d)}</span></span></button>
      ${d.comp ? `<span class="ws-load l-${d.load}">${esc(tr('Kamp'))}</span>`
        : pm ? `<span class="ws-load l-${d.load}">${esc(tr(WS_LOAD[d.load]))}</span>`
        : `<button type="button" class="ws-load l-${d.load}${d.set ? ' set' : ''}" data-open-sheet="ws-load" data-id="${i}" aria-label="${esc(tr(WS_DAYN[i]))}: ${esc(tr(WS_LOAD[d.load]))}. ${esc(tr('Endre'))}">${esc(tr(d.phase === 'taper' && d.load !== 'hvile' && !d.set ? 'Ned' : WS_LOAD[d.load]))}${glyph('down')}</button>`}</div>`).join('');
    const editBar = pm ? `<div class="ws-edit"><span>${esc(tr('Øktene kommer fra planen'))}<small>${esc(tr('Endre øktene i Plan. Trykk på en dag for å se hele dagen.'))}</small></span></div>`
      : `<div class="ws-edit"><span>${esc(tr(r.own ? 'Du har valgt dagene selv' : 'Forslag fra appen'))}<small>${esc(tr('Trykk på Hard, Middels, Rolig eller Hvile for å endre en dag.'))}</small></span>
      ${r.own ? `<button type="button" class="pill" data-action="ws-auto">${esc(tr('Tilbake til forslaget'))}</button>` : ''}</div>`;
    const legend = [['sleep', 'Søvn', 'moon'], ['k-skole', 'Skole/jobb', 'book'], ['k-reise', 'Reise', 'car'], ['k-hendelse', 'Hendelse', 'party'], ['k-trening', 'Trening', 'strength'], ['meal', 'Måltid', 'food']]
      .map(([c, l]) => `<span class="ws-lg"><i class="${c}"></i>${esc(tr(l))}</span>`).join('');
    const tips = r.tips.map((x) => `<li class="pat-row${x.warn ? ' warn' : ''}"><span class="pat-ic" aria-hidden="true">${glyph(x.key === 'sleep' ? 'moon' : x.warn ? 'alert' : 'bulb')}</span>
      <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    const tpls = state.weekTemplates || [];
    return `${subHead('Ukestruktur')}
      ${nav}
      ${setupCta}
      ${evFocusHtml(r)}
      ${prec}
      ${stats}
      ${prehabCardHtml(r, true)}
      <section class="card ws-board">${editBar}${axis}${rows}<div class="ws-legend">${legend}</div>
        <p class="tiny muted ws-hint">${esc(tr('Trykk på en dag for å se hele dagen og endre tidene.'))}</p></section>
      ${tips ? `<ul class="pat-list ws-tips">${tips}</ul>` : ''}
      ${holiHtml(r)}
      <button type="button" class="btn block${pm ? ' ghost' : ''}" data-action="ws-plan">${glyph('calendar')} ${esc(tr(pm ? 'Legg inn appens forslag' : 'Legg øktene inn i planen'))}</button>
      <div class="ws-acts">
        <button type="button" class="btn ghost" data-open-sheet="ws-save">${esc(tr('Lagre som mal'))}</button>
        <button type="button" class="btn ghost" data-open-sheet="ws-apply">${esc(tr(tpls.length ? 'Bruk en mal' : 'Bruk på flere uker'))}</button></div>
      <div class="ws-links">
        <button type="button" class="back small" data-open-sheet="ws-setup">${esc(tr(state.normalWeek ? 'Endre normal uke' : 'Lag normal uke'))} ›</button>
        ${r.src.kind === 'egen' || r.src.kind === 'mal' ? `<button type="button" class="back small" data-action="ws-reset">${esc(tr('Tilbake til normal uke'))}</button>` : ''}</div>
      <p class="tiny muted ws-note">${esc(tr('Søvnbehov for din alder'))}: ${esc(tr(r.need.src))}. ${esc(tr(pm ? 'Uker uten plan viser et forslag fra appen.' : 'Ukestrukturen er et forslag. Du bestemmer selv.'))}</p>
      ${cnsCardHtml()}
      ${adviceCardHtml()}`;
  }

  // ---------- Ark: én dag ----------
  function wsDayAgenda(d) {
    const ev = [];
    ev.push({ at: d.wake, ic: 'sun', t: 'Stå opp', c: 'sleep' });
    for (const b of d.blocks) if (b.kind !== 'trening') ev.push({ at: b.from, to: b.to, ic: WS_IC[b.kind], t: b.title || PC.WS_KINDS[b.kind].label, c: 'k-' + b.kind });
    for (const x of d.items) ev.push({ at: x.from, to: x.to, ic: 'strength', t: x.title, c: 'k-trening', sub: x.plan ? `${tr(x.done ? 'Gjennomført' : 'Fra planen')} · ${tr(WS_LOAD[x.intensity])}${x.timed ? '' : ` · ${tr('uten fast tid')}`}`
      : x.fixed && !x.own ? 'Fast trening' : `${WS_LOAD[x.intensity]}${x.rpe ? ` · RPE ${x.rpe}` : ''}`,
      more: x.plan && x.prehab ? [x.details, `${prehabLine(x.prehab)}. ${x.prehab.map((f) => `${tr(f.name)}: ${tr(f.short || f.tip)}`).join(' ')}`].filter(Boolean).join(' · ') : x.details });
    for (const m of d.meals) ev.push({ at: m.at, ic: 'food', t: m.label, c: 'meal' + (m.kind !== 'main' ? ' x' : '') });
    ev.push({ at: d.bed, ic: 'moon', t: 'Legg deg', c: 'sleep', sub: d.lateBy ? `${tr('Tidligere er bedre')}: ${d.bedGoal}` : '' });
    const key = (x) => { const n = wsM(x.at); return x.t === 'Legg deg' && n < 300 ? n + 1440 : n; };
    ev.sort((a, b) => key(a) - key(b));
    return `<ol class="ws-ag">${ev.map((x) => `<li class="${x.c}"><time>${esc(x.at)}${x.to ? `<small>${esc(x.to)}</small>` : ''}</time><span class="ws-ag-ic" aria-hidden="true">${glyph(x.ic)}</span>
      <span class="ws-ag-t"><b>${esc(tr(x.t))}</b>${x.sub ? `<small>${esc(tr(x.sub))}</small>` : ''}${x.more ? `<small class="muted">${esc(tr(x.more))}</small>` : ''}</span></li>`).join('')}</ol>`;
  }

  function wsTime(path, val, label) {
    return `<label class="ws-time"><span>${esc(tr(label))}</span><input type="time" step="900" value="${esc(val || '')}" data-ws-time="${esc(path)}"></label>`;
  }

  function wsDayBody() {
    const e = WS.edit;
    const i = e.i;
    const r = wsCompute(wsMonday(), e.days);
    const d = r.days[i];
    const src = e.days[i];
    const ses = src.blocks.map((b, k) => [b, k]).filter(([b]) => b.kind === 'trening').sort((x, y) => wsM(x[0].from) - wsM(y[0].from)).map(([b, k]) => `<div class="ws-blk ws-ses k-trening"><span class="ws-blk-ic" aria-hidden="true">${glyph('strength')}</span>
        <span class="ws-blk-main"><input type="text" maxlength="40" placeholder="${esc(tr('Navn på økta'))}" value="${esc(tr(b.title || ''))}" data-ws-text="${k}" aria-label="${esc(tr('Navn'))}">
        <span class="ws-blk-t">${wsTime(`b.${k}.from`, b.from, 'Fra')}${wsTime(`b.${k}.to`, b.to, 'Til')}</span>
        <span class="ws-ints">${[['lett', 'Rolig'], ['moderat', 'Middels'], ['hard', 'Hard']].map(([v, l]) => `<button type="button" class="ws-int l-${v}${(b.int || 'moderat') === v ? ' on' : ''}" data-action="ws-int" data-id="${k}" data-v="${v}">${esc(tr(l))}</button>`).join('')}</span></span>
        <button type="button" class="gl-x" data-action="ws-del" data-id="${k}" aria-label="${esc(tr('Fjern økta'))}">×</button></div>`).join('');
    const blocks = src.blocks.map((b, k) => b.kind === 'trening' ? '' : `<div class="ws-blk k-${b.kind}"><span class="ws-blk-ic" aria-hidden="true">${glyph(WS_IC[b.kind])}</span>
        <span class="ws-blk-main"><input type="text" maxlength="40" placeholder="${esc(tr(PC.WS_KINDS[b.kind].label))}" value="${esc(b.title || '')}" data-ws-text="${k}" aria-label="${esc(tr('Navn'))}">
        <span class="ws-blk-t">${wsTime(`b.${k}.from`, b.from, 'Fra')}${wsTime(`b.${k}.to`, b.to, 'Til')}</span>
        ${b.kind === 'hendelse' && !b.title ? `<span class="ws-sugg">${PC.WS_EVENTS.map((x) => `<button type="button" class="idea" data-action="ws-title" data-id="${k}" data-v="${esc(x)}">${esc(tr(x))}</button>`).join('')}</span>` : ''}</span>
        <button type="button" class="gl-x" data-action="ws-del" data-id="${k}" aria-label="${esc(tr('Fjern'))}">×</button></div>`).join('');
    const add = Object.keys(PC.WS_KINDS).filter((k) => k !== 'trening').map((k) => `<button type="button" class="ws-add k-${k}" data-action="ws-add" data-id="${k}">${glyph(WS_IC[k])}<span>${esc(tr(PC.WS_KINDS[k].label))}</span></button>`).join('');
    return `<div class="ws-day-sum"><span class="ws-load l-${d.load}">${esc(tr(WS_LOAD[d.load]))}</span>
        <span>${glyph('moon')} ${fmt(d.sleepH, 1)} ${esc(tr('t søvn natta før'))}</span></div>
      ${wsDayAgenda(d)}
      ${d.prep ? `<div class="ws-prep"><b>${esc(tr(d.phase === 'etter' ? 'Etter konkurransen' : d.phase === 'konk' ? 'På konkurransedagen' : 'Dagen før'))}</b><ul>${d.prep.map((x) => `<li>${esc(tr(x))}</li>`).join('')}</ul></div>` : ''}
      <h4 class="ws-h">${esc(tr('Økter'))}</h4>
      ${d.comp ? `<p class="small muted">${esc(tr('Konkurransedag. Endre den i kalenderen.'))}</p>` : r.mode === 'plan' ? `<p class="small muted">${esc(tr('Uka følger planen, så øktene endres i Plan.'))}</p>
      <button type="button" class="btn block ghost" data-action="ws-open-plan">${glyph('calendar')} ${esc(tr('Åpne Plan'))}</button>` : `${ses ? `<div class="ws-blks">${ses}</div>` : `<p class="small muted">${esc(tr('Ingen økter denne dagen.'))}</p>`}
      <button type="button" class="btn block ghost ws-add-s" data-action="ws-add-s">${glyph('strength')} ${esc(tr(ses ? 'Legg til en økt til' : 'Legg til økt'))}</button>`}
      <h4 class="ws-h">${esc(tr('Endre dagen'))}</h4>
      <div class="ws-times">${wsTime('wake', src.wake, 'Står opp')}${wsTime('bed', src.bed, 'Legger meg')}</div>
      ${blocks.trim() ? `<div class="ws-blks">${blocks}</div>` : `<p class="small muted">${esc(tr('Ingenting fast denne dagen.'))}</p>`}
      <p class="nf-q">${esc(tr('Legg til'))}</p>
      <div class="ws-adds">${add}</div>
      <div class="ws-copy"><span class="small muted">${esc(tr('Kopier dagen til'))}</span>
        <button type="button" class="pill" data-action="ws-copy" data-id="hverdag">${esc(tr('Alle hverdager'))}</button>
        <button type="button" class="pill" data-action="ws-copy" data-id="alle">${esc(tr('Hele uka'))}</button></div>
      <button type="button" class="btn block" data-action="ws-day-save" data-id="uke">${esc(tr('Lagre for denne uka'))}</button>
      <button type="button" class="btn block ghost" data-action="ws-day-save" data-id="normal" style="margin-top:8px">${esc(tr('Lagre i normal uke (alle uker)'))}</button>`;
  }

  // ---------- Ark: normal uke ----------
  const WS_OCC = [['skole', 'Skole', '08:15', '15:00'], ['jobb', 'Jobb', '08:00', '16:00'], ['studier', 'Studier', '09:00', '15:00'], ['hjemme', 'Hjemme eller pensjonist', '', ''], ['turnus', 'Turnus', '', '']];
  function wsSetupInit() {
    const nw = state.normalWeek;
    const age = state.athlete.birthYear ? new Date().getFullYear() - Number(state.athlete.birthYear) : null;
    const need = PC.sleepNeed(age);
    const back = (wake) => { const n = (wsM(wake) - need.target * 60 + 1440) % 1440; return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; };
    if (nw && nw.setup) return wsClone(nw.setup);
    const occ = age != null && age < 20 ? 'skole' : age != null && age >= 67 ? 'hjemme' : 'jobb';
    const o = WS_OCC.find((x) => x[0] === occ);
    return { occ, from: o[2], to: o[3], travel: 15, wakeW: '07:00', wakeE: '08:30', bedW: back('07:00'), bedE: back('08:30'), trainTime: 'ettermiddag', fixedDays: [], fixedFrom: '18:00', fixedTo: '19:30', fixedName: '' };
  }
  function wsSetupBody() {
    const s = WS.setup;
    const chip = (act, v, l, on) => `<button type="button" class="pk-c${on ? ' on' : ''}" data-action="${act}" data-id="${esc(v)}"><span>${esc(tr(l))}</span></button>`;
    const hasHours = s.occ !== 'hjemme' && s.occ !== 'turnus';
    const first = WS.first ? `<div class="ws-first"><span class="ws-cta-ic" aria-hidden="true">${glyph('week')}</span><span><b>${esc(tr('Hvordan ser en vanlig uke ut for deg?'))}</b>
        <small>${esc(tr('Appen bruker dette til å foreslå når du bør trene, spise og sove. Det er bare et forslag. Logg treningen i fire uker, så blir det mest presist.'))}</small></span></div>` : '';
    return `${first}<p class="muted small" style="margin-top:0">${esc(tr('Svar på det som passer. Appen lager et forslag til hele uka, og du kan endre hver dag etterpå.'))}</p>
      <p class="nf-q">${esc(tr('Hva gjør du på hverdager?'))}</p>
      <div class="pq pk-wrap">${WS_OCC.map(([v, l]) => chip('ws-s-occ', v, l, s.occ === v)).join('')}</div>
      ${hasHours ? `<div class="ws-times">${wsTime('s.from', s.from, 'Fra')}${wsTime('s.to', s.to, 'Til')}</div>
        <p class="nf-q">${esc(tr('Reisetid hver vei'))}</p>
        <div class="pq pk-wrap">${[0, 15, 30, 45, 60].map((m) => chip('ws-s-travel', m, m ? `${m} min` : 'Ingen', Number(s.travel) === m)).join('')}</div>` : s.occ === 'turnus' ? `<p class="small muted">${esc(tr('Med turnus legger du inn vaktene på hver dag etterpå.'))}</p>` : ''}
      <p class="nf-q">${esc(tr('Når står du opp og legger deg?'))}</p>
      <div class="ws-sl"><span>${esc(tr('Hverdager'))}</span>${wsTime('s.wakeW', s.wakeW, 'Står opp')}${wsTime('s.bedW', s.bedW, 'Legger meg')}</div>
      <div class="ws-sl"><span>${esc(tr('Helg'))}</span>${wsTime('s.wakeE', s.wakeE, 'Står opp')}${wsTime('s.bedE', s.bedE, 'Legger meg')}</div>
      <p class="nf-q">${esc(tr('Når passer det best å trene?'))}</p>
      <div class="pq">${[['morgen', 'Morgen'], ['ettermiddag', 'Ettermiddag'], ['kveld', 'Kveld']].map(([v, l]) => chip('ws-s-tt', v, l, s.trainTime === v)).join('')}</div>
      <p class="nf-q">${esc(tr('Har du faste treninger, for eksempel lagtrening?'))} <span class="muted small">${esc(tr('Valgfritt'))}</span></p>
      <div class="ws-dpick">${WS_DS.map((l, i) => `<button type="button" class="ws-dp${s.fixedDays.includes(i) ? ' on' : ''}" data-action="ws-s-day" data-id="${i}">${esc(tr(l))}</button>`).join('')}</div>
      ${s.fixedDays.length ? `<div class="ws-times">${wsTime('s.fixedFrom', s.fixedFrom, 'Fra')}${wsTime('s.fixedTo', s.fixedTo, 'Til')}</div>
        <input class="nf-in" type="text" maxlength="40" placeholder="${esc(tr('Navn, for eksempel Lagtrening'))}" value="${esc(s.fixedName)}" data-ws-sname>` : ''}
      <button type="button" class="btn block nf-go" data-action="ws-s-save">${esc(tr('Lag uka mi'))}</button>
      ${WS.first ? `<button type="button" class="btn block ghost" data-action="ws-s-skip" style="margin-top:8px">${esc(tr('Gjør det senere'))}</button>` : ''}`;
  }
  function wsSetupDays(s) {
    const add = (m, n) => { const x = (wsM(m) + n + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
    return Array.from({ length: 7 }, (_, i) => {
      const we = i >= 5;
      const blocks = [];
      if (!we && s.occ !== 'hjemme' && s.occ !== 'turnus' && wsM(s.from) != null && wsM(s.to) != null) {
        const kind = s.occ === 'jobb' ? 'jobb' : 'skole';
        const title = s.occ === 'studier' ? 'Studier' : '';
        const tv = Number(s.travel) || 0;
        if (tv) blocks.push({ kind: 'reise', from: add(s.from, -tv), to: s.from, title: '' });
        blocks.push({ kind, from: s.from, to: s.to, title });
        if (tv) blocks.push({ kind: 'reise', from: s.to, to: add(s.to, tv), title: '' });
      }
      if (s.fixedDays.includes(i)) blocks.push({ kind: 'trening', from: s.fixedFrom, to: s.fixedTo, title: s.fixedName || 'Fast trening' });
      // Leggetiden følger morgenen etter: fredag og lørdag har helgetid, søndag hverdagstid.
      return { wake: we ? s.wakeE : s.wakeW, bed: i === 4 || i === 5 ? s.bedE : s.bedW, blocks };
    });
  }

  // ---------- Ark: hvor hard dagen skal være ----------
  function wsLoadBody() {
    const i = WS.loadDay;
    const mon = wsMonday();
    const r = wsCompute(mon);
    const d = r.days[i];
    const cur = d.set || 'auto';
    const opt = (v, l, sub, cls) => `<button type="button" class="ws-lopt${cur === v ? ' on' : ''}" data-action="ws-load-set" data-id="${v}">
      <span class="ws-load l-${cls}">${esc(tr(l))}</span><small>${esc(tr(sub))}</small><i class="ws-lchk" aria-hidden="true">${cur === v ? glyph('ok') : ''}</i></button>`;
    const auto = r.own ? `${tr('Appen velger ut fra resten av uka.')}` : `${tr('Nå')}: ${tr(WS_LOAD[d.load])}. ${tr('Ut fra mål, grunnform og treningsloggen.')}`;
    return `<p class="muted small" style="margin-top:0">${esc(tr('Velg selv hvor hard dagen skal være. Appen finner en økt som passer, og sier fra hvis uka blir for hard eller for lett.'))}</p>
      <div class="ws-lopts">${WS_SETS.map(([v, l, sub]) => opt(v, l, sub, v)).join('')}${opt('auto', 'Forslag', auto, 'auto')}</div>
      <p class="nf-q">${esc(tr('Gjelder'))}</p>
      <div class="pq">${[['uke', 'Bare denne uka'], ['normal', 'Alle uker']].map(([v, l]) => `<button type="button" class="pk-c${WS.scope === v ? ' on' : ''}" data-action="ws-scope" data-id="${v}"><span>${esc(tr(l))}</span></button>`).join('')}</div>`;
  }

  // ---------- Ark: legg uka inn i planen ----------
  // Planen for en uke, uansett hvilken uke Plan-siden viser.
  async function wsPlanWeek(mon) {
    const to = PC.addDays(mon, 6);
    if (Plan.local()) return (state.plan || []).filter((x) => x.date >= mon && x.date <= to);
    const r = await api('GET', `/api/plan?from=${mon}&to=${to}`);
    return r.items || [];
  }
  // Hva hvert valg gjør: erstatt (fjern øktene som ligger der), legg sammen (alt nytt, uten like dubletter)
  // eller bare dager uten økter.
  function wsPlanSplit(mode) {
    const P = WS.plan;
    const same = new Set(P.ex.map((x) => `${x.date}|${x.title}`));
    const busy = new Set(P.ex.map((x) => x.date));
    if (mode === 'erstatt') return { add: P.items, del: P.ex };
    if (mode === 'tomme') return { add: P.items.filter((x) => !busy.has(x.date)), del: [] };
    return { add: P.items.filter((x) => !same.has(`${x.date}|${x.title}`)), del: [] };
  }
  function wsPlanBody() {
    const P = WS.plan;
    const n = (k, one, many) => `${k} ${tr(k === 1 ? one : many)}`;
    const days = new Set(P.ex.map((x) => x.date)).size;
    const opt = (mode, l, sub) => {
      const s = wsPlanSplit(mode);
      const what = [s.del.length ? `${tr('fjerner')} ${n(s.del.length, 'økt', 'økter')}` : '', `${tr('legger inn')} ${n(s.add.length, 'økt', 'økter')}`].filter(Boolean).join(', ');
      return `<button type="button" class="ws-lopt ws-popt" data-action="ws-plan-go" data-id="${mode}" ${s.add.length || s.del.length ? '' : 'disabled'}>
        <span><b>${esc(tr(l))}</b><small>${esc(tr(sub))}</small><em>${esc(what.charAt(0).toUpperCase() + what.slice(1))}</em></span><i class="ws-lchk" aria-hidden="true">›</i></button>`;
    };
    return `<p class="muted small" style="margin-top:0">${esc(`${tr('Planen har allerede')} ${n(P.ex.length, 'økt', 'økter')} ${tr('på')} ${n(days, 'dag', 'dager')} ${tr('denne uka. Hva vil du gjøre?')}`)}</p>
      <div class="ws-lopts">
        ${opt('erstatt', 'Erstatt planen', 'Øktene som ligger der nå, fjernes. Avkryssede økter og andre punkter blir stående.')}
        ${opt('sammen', 'Legg sammen', 'Begge blir liggende. Like økter samme dag legges ikke inn to ganger.')}
        ${opt('tomme', 'Bare dager uten plan', 'Legger bare inn økter på dager som ikke har noen økt fra før.')}
      </div>`;
  }
  async function wsPlanGo(mode) {
    const P = WS.plan;
    if (!P) return;
    const s = wsPlanSplit(mode);
    if (!s.add.length && !s.del.length) { toast(tr('Øktene ligger allerede i planen')); return; }
    try {
      let gone = 0;
      for (const x of s.del) {
        if (Plan.local()) state.plan = (state.plan || []).filter((y) => y.id !== x.id);
        else await api('DELETE', `/api/plan/${x.id}`);
        gone++;
      }
      if (gone && Plan.local()) touch();
      if (s.add.length) await Plan.add(s.add);
      WS.plan = null;
      Plan.week = P.mon; Plan.loadedKey = null;
      const msg = `${s.add.length} ${tr(s.add.length === 1 ? 'økt lagt inn i planen' : 'økter lagt inn i planen')}`;
      toast(gone ? `${msg}, ${gone} ${tr('fjernet')}` : msg);
      tab = 'plan'; sub = null; render(); window.scrollTo(0, 0);
    } catch (e) { Plan.loadedKey = null; toast(e.message || tr('Fikk ikke lagt inn øktene'), true); }
  }

  // ---------- Ark: maler ----------
  function wsSaveBody() {
    const ideas = ['Skoleuke', 'Jobbuke', 'Ferieuke', 'Eksamensuke', 'Reiseuke', 'Konkurranseuke'];
    return `<p class="muted small" style="margin-top:0">${esc(tr('Lagre uka slik den ser ut nå, så kan du bruke den igjen på andre uker.'))}</p>
      <input class="nf-big" type="text" maxlength="40" placeholder="${esc(tr('Navn på malen'))}" data-ws-tname autocomplete="off">
      <div class="nf-ideas">${ideas.map((x) => `<button type="button" class="idea" data-action="ws-tname" data-v="${esc(tr(x))}">${esc(tr(x))}</button>`).join('')}</div>
      <button type="button" class="btn block nf-go" data-action="ws-t-save">${esc(tr('Lagre mal'))}</button>`;
  }
  function wsApplyBody() {
    const tpls = state.weekTemplates || [];
    const list = [{ id: 'normal', name: tr('Normal uke'), sub: tr('Uka du har satt opp som vanlig') }, { id: 'denne', name: tr('Denne uka slik den er nå'), sub: tr('Kopier uka du ser på') }]
      .concat(tpls.map((x) => ({ id: x.id, name: x.name, sub: `${tr('Lagret')} ${shortDate(x.at || today())}`, del: true })));
    const sel = WS.tplPick || (tpls[0] ? tpls[0].id : 'denne');
    const ranges = [['denne', 'Uka du ser på'], ['neste', 'Uka etter'], ['4', 'De neste 4 ukene'], ['8', 'De neste 8 ukene']];
    return `<p class="nf-q" style="margin-top:0">${esc(tr('Hvilken uke vil du bruke?'))}</p>
      <div class="ws-tpls">${list.map((x) => `<div class="ws-tpl${sel === x.id ? ' on' : ''}"><button type="button" class="ws-tpl-b" data-action="ws-tpl" data-id="${esc(x.id)}">
        <span class="ws-tpl-ic" aria-hidden="true">${glyph(x.id === 'normal' ? 'week' : 'calendar')}</span><span><b>${esc(x.name)}</b><small>${esc(x.sub)}</small></span></button>
        ${x.del ? `<button type="button" class="gl-x" data-action="ws-t-del" data-id="${esc(x.id)}" aria-label="${esc(tr('Slett mal'))}">×</button>` : ''}</div>`).join('')}</div>
      <p class="nf-q">${esc(tr('Hvor vil du bruke den?'))}</p>
      <div class="pq pk-wrap">${ranges.map(([v, l]) => `<button type="button" class="pk-c${WS.range === v ? ' on' : ''}" data-action="ws-range" data-id="${v}"><span>${esc(tr(l))}</span></button>`).join('')}</div>
      <button type="button" class="btn block nf-go" data-action="ws-apply">${esc(tr('Bruk'))}</button>`;
  }

  // Arkene får innholdet sitt herfra. Endringer tegner bare innholdet på nytt, ikke hele arket.
  function wsSheet(kind, extra) {
    if (kind.startsWith('ev-')) return evSheet(kind, extra);
    if (kind === 'ws-day') {
      const i = Number(extra) || 0;
      const mon = wsMonday();
      const s = wsSource(mon);
      const days = wsClone(s.days || wsDefaults());
      // Øktene appen har foreslått blir vanlige økter i utkastet, så de kan endres, fjernes eller få selskap av flere.
      const before = wsCompute(mon, days);
      const d = before.days[i];
      const day = days[i];
      if (!d.comp) {
        day.blocks = day.blocks || [];
        if (day.set === 'hvile') day.blocks = day.blocks.filter((b) => b.kind !== 'trening');
        else {
          for (const b of day.blocks) if (b.kind === 'trening' && !b.int) { const x = d.items.find((y) => y.fixed && y.from === b.from); b.int = x ? x.intensity : 'moderat'; }
          for (const x of d.items) if (!x.fixed) day.blocks.push({ kind: 'trening', from: x.from, to: x.to, title: x.title, int: x.intensity, details: x.details || '', sessionType: x.sessionType || null, auto: true });
          delete day.set;
        }
      }
      WS.edit = { i, days, before };
      return [`${tr(WS_DAYN[i])} ${shortDate(PC.addDays(mon, i), { day: 'numeric', month: 'short' })}`, `<div id="ws-sheet">${wsDayBody()}</div>`];
    }
    if (kind === 'ws-setup') { WS.setup = wsSetupInit(); WS.first = extra === 'first'; return [tr(WS.first ? 'Lag din normale uke' : 'Din normale uke'), `<div id="ws-sheet">${wsSetupBody()}</div>`]; }
    if (kind === 'ws-load') {
      const i = Number(extra) || 0;
      WS.loadDay = i;
      return [`${tr(WS_DAYN[i])} ${shortDate(PC.addDays(wsMonday(), i), { day: 'numeric', month: 'short' })}`, `<div id="ws-sheet">${wsLoadBody()}</div>`];
    }
    if (kind === 'ws-plan') return [tr('Legg øktene inn i planen'), `<div id="ws-sheet">${wsPlanBody()}</div>`];
    if (kind === 'ws-save') return [tr('Lagre som mal'), `<div id="ws-sheet">${wsSaveBody()}</div>`];
    if (kind === 'ws-apply') { WS.tplPick = null; return [tr('Bruk på flere uker'), `<div id="ws-sheet">${wsApplyBody()}</div>`]; }
    return null;
  }
  function wsPaint(fn) {
    const el = $('#ws-sheet');
    if (!el) return;
    const sh = el.closest('.sheet');
    const y = sh ? sh.scrollTop : 0;
    el.innerHTML = fn();
    if (sh) sh.scrollTop = y;
  }

  function wsSaveWeek(mon, days, name) {
    state.weekPlans = Object.assign({}, state.weekPlans || {});
    state.weekPlans[mon] = { days: wsClone(days), name: name || '' };
    // Hold lista kort: uker som er mer enn åtte uker gamle forsvinner.
    const old = PC.addDays(weekStartOf(today()), -56);
    for (const k of Object.keys(state.weekPlans)) if (k < old) delete state.weekPlans[k];
  }

  async function wsAct(action, id, btn) {
    if (action.startsWith('ev-')) { evAct(action, id, btn); return; }
    const mon = wsMonday();
    if (action === 'ws-week') {
      WS.week = id === '0' ? null : PC.addDays(mon, 7 * Number(id));
      if (WS.week === weekStartOf(today())) WS.week = null;
      render(); return;
    }
    if (action === 'ws-phase') {
      if (tab === 'plan') tab = 'innsjekk'; sub = 'plan'; render();
      setTimeout(() => { const el = $('#phase-sec'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
      return;
    }
    if (action === 'ws-scope') { WS.scope = id; wsPaint(wsLoadBody); return; }
    if (action === 'ws-load-set') {
      const i = WS.loadDay;
      const src = wsSource(mon);
      const r = wsCompute(mon);
      const days = wsClone(src.days || wsDefaults());
      // Første gang en dag endres, låses resten av uka slik den er nå, så ingen økter flytter seg av seg selv.
      if (!days.some((d) => d && d.set)) r.days.forEach((d, k) => { if (!d.comp && days[k]) days[k].set = d.load; });
      if (id === 'auto') delete days[i].set; else days[i].set = id;
      if (WS.scope === 'normal') {
        state.normalWeek = Object.assign({}, state.normalWeek || {}, { days, at: Date.now() });
        if (state.weekPlans && state.weekPlans[mon]) { state.weekPlans = Object.assign({}, state.weekPlans); delete state.weekPlans[mon]; }
      } else wsSaveWeek(mon, days, src.kind === 'mal' ? src.name : '');
      touch(); closeSheet(); render();
      const lab = id === 'auto' ? tr('Forslag') : tr(WS_LOAD[id]);
      toast(`${tr(WS_DAYN[i])}: ${lab}${WS.scope === 'normal' ? ` · ${tr('alle uker')}` : ''}`);
      return;
    }
    if (action === 'ws-auto') {
      // Øktene appen foreslo går tilbake til forslaget. Økter du har lagt inn selv blir stående som faste økter.
      const strip = (o) => (o && Array.isArray(o.days) ? Object.assign({}, o, { days: o.days.map((d) => {
        const x = Object.assign({}, d); delete x.set;
        x.blocks = (x.blocks || []).filter((b) => !b.auto).map((b) => { const y = Object.assign({}, b); delete y.int; return y; });
        return x; }) }) : o);
      if (state.weekPlans && state.weekPlans[mon]) state.weekPlans = Object.assign({}, state.weekPlans, { [mon]: strip(state.weekPlans[mon]) });
      else if (state.normalWeek) state.normalWeek = strip(state.normalWeek);
      touch(); toast(tr('Uka følger forslaget igjen')); render(); return;
    }
    if (action === 'ws-reset') {
      if (state.weekPlans) { state.weekPlans = Object.assign({}, state.weekPlans); delete state.weekPlans[mon]; }
      touch(); toast(tr('Uka følger normal uke igjen')); render(); return;
    }
    if (action === 'ws-open-plan') { tab = 'plan'; sub = null; Plan.week = mon; Plan.loadedKey = null; render(); window.scrollTo(0, 0); return; }
    if (action === 'ws-plan') {
      const r = wsCompute(mon, null, { noPlan: true });
      const t = today();
      const items = [];
      r.days.forEach((d) => {
        for (const x of d.items) {
          if ((x.fixed && !x.own) || d.date < t) continue;
          items.push({ date: d.date, kind: 'trening', time: x.from, title: tr(x.title), details: tr(x.details || ''), minutes: x.minutes || null, rpe: x.rpe || null, sessionType: x.sessionType || null });
        }
      });
      if (!items.length) { toast(tr('Ingen økter å legge inn fra i dag og ut uka')); return; }
      // Det som alt ligger i planen den uka (bare treningsøkter fra i dag, ikke avkryssede).
      let have;
      try { have = await wsPlanWeek(mon); } catch (e) { toast(e.message || tr('Fikk ikke hentet planen'), true); return; }
      const ex = have.filter((x) => x.kind === 'trening' && x.date >= t && !x.done);
      WS.plan = { mon, items, ex };
      if (!ex.length) { await wsPlanGo('sammen'); return; }
      openSheet('ws-plan');
      return;
    }
    if (action === 'ws-plan-go') { closeSheet(); await wsPlanGo(id); return; }
    // Dagsarket
    const e = WS.edit;
    if (e && action === 'ws-add') {
      const k = PC.WS_KINDS[id];
      e.days[e.i].blocks.push({ kind: id, from: k.from, to: k.to, title: '' });
      wsPaint(wsDayBody); return;
    }
    if (e && action === 'ws-int') { const b = e.days[e.i].blocks[Number(id)]; if (b) b.int = btn.dataset.v; wsPaint(wsDayBody); return; }
    if (e && action === 'ws-add-s') {
      const day = e.days[e.i];
      delete day.set;
      const tb = day.blocks.filter((b) => b.kind === 'trening').sort((x, y) => wsM(x.to) - wsM(y.to));
      const last = tb[tb.length - 1];
      // Neste økt: to timer etter den siste, ellers kl. 18.
      let st = last ? wsM(last.to) + 120 : 18 * 60;
      if (st + 60 > 22 * 60) st = Math.max(wsM(day.wake) + 60, 7 * 60);
      const hm = (n) => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
      day.blocks.push({ kind: 'trening', from: hm(st), to: hm(st + 60), title: '', int: 'moderat' });
      wsPaint(wsDayBody);
      setTimeout(() => { const ins = document.querySelectorAll('#ws-sheet .ws-ses input[type=text]'); const el = ins[ins.length - 1]; if (el) el.focus(); }, 30);
      return;
    }
    if (e && action === 'ws-del') {
      const day = e.days[e.i];
      const wasTr = day.blocks[Number(id)] && day.blocks[Number(id)].kind === 'trening';
      day.blocks.splice(Number(id), 1);
      // Fjernes den siste økta, blir dagen hviledag, så appen ikke fyller den igjen.
      if (wasTr && !day.blocks.some((b) => b.kind === 'trening')) day.set = 'hvile';
      wsPaint(wsDayBody); return;
    }
    if (e && action === 'ws-title') { const b = e.days[e.i].blocks[Number(id)]; if (b) b.title = btn.dataset.v; wsPaint(wsDayBody); return; }
    if (e && action === 'ws-copy') {
      const src = e.days[e.i];
      e.days.forEach((d, i) => { if (i !== e.i && (id === 'alle' || i < 5)) e.days[i] = wsClone(src); });
      toast(tr(id === 'alle' ? 'Kopiert til hele uka' : 'Kopiert til alle hverdager'));
      wsPaint(wsDayBody); return;
    }
    if (e && action === 'ws-day-save') {
      for (const d of e.days) for (const b of d.blocks || []) if (b.kind === 'trening' && b.int && !String(b.title || '').trim()) b.title = 'Økt';
      // Resten av uka låses slik den så ut, så ingen økter flytter seg av seg selv når én dag endres.
      if (e.before) e.days.forEach((day, k) => {
        const d0 = e.before.days[k];
        if (k === e.i || !day || !d0 || d0.comp || day.set || (day.blocks || []).some((b) => b.kind === 'trening' && b.int)) return;
        day.blocks = day.blocks || [];
        if (!d0.items.length) { day.set = 'hvile'; return; }
        for (const b of day.blocks) if (b.kind === 'trening') { const x = d0.items.find((y) => y.fixed && y.from === b.from); b.int = x ? x.intensity : 'moderat'; }
        for (const x of d0.items) if (!x.fixed) day.blocks.push({ kind: 'trening', from: x.from, to: x.to, title: x.title, int: x.intensity, details: x.details || '', sessionType: x.sessionType || null, auto: true });
      });
      if (id === 'normal') {
        state.normalWeek = Object.assign({}, state.normalWeek || {}, { days: wsClone(e.days), at: Date.now() });
        if (state.weekPlans && state.weekPlans[mon]) { state.weekPlans = Object.assign({}, state.weekPlans); delete state.weekPlans[mon]; }
        toast(tr('Lagret for alle uker'));
      } else {
        wsSaveWeek(mon, e.days);
        toast(tr('Lagret for denne uka'));
      }
      WS.edit = null; touch(); closeSheet(); render(); return;
    }
    // Normal uke
    const s = WS.setup;
    if (s && action === 'ws-s-occ') { const o = WS_OCC.find((x) => x[0] === id); s.occ = id; if (o && o[2]) { s.from = o[2]; s.to = o[3]; } wsPaint(wsSetupBody); return; }
    if (s && action === 'ws-s-travel') { s.travel = Number(id); wsPaint(wsSetupBody); return; }
    if (s && action === 'ws-s-tt') { s.trainTime = id; wsPaint(wsSetupBody); return; }
    if (s && action === 'ws-s-day') { const n = Number(id); s.fixedDays = s.fixedDays.includes(n) ? s.fixedDays.filter((x) => x !== n) : s.fixedDays.concat(n).sort(); wsPaint(wsSetupBody); return; }
    if (s && action === 'ws-s-skip') { WS.setup = null; WS.first = false; closeSheet(); if (!profileDone()) Kart.open(); else render(); return; }
    if (s && action === 'ws-s-save') {
      state.normalWeek = { days: wsSetupDays(s), trainTime: s.trainTime, setup: wsClone(s), at: Date.now() };
      WS.setup = null; touch(); closeSheet();
      if (WS.first) { WS.first = false; toast(tr('Uka er klar. Logg treningen i fire uker, så blir forslaget mest presist.')); if (!profileDone()) Kart.open(); else render(); return; }
      if ((tab !== 'innsjekk' && tab !== 'plan') || sub !== 'ukestruktur') { tab = 'innsjekk'; sub = 'ukestruktur'; }
      render(); window.scrollTo(0, 0);
      toast(tr('Uka er klar. Logg treningen i fire uker, så blir forslaget mest presist.'));
      return;
    }
    // Maler
    if (action === 'ws-tname') { const inp = $('[data-ws-tname]'); if (inp) inp.value = btn.dataset.v; return; }
    if (action === 'ws-t-save') {
      const inp = $('[data-ws-tname]');
      const name = String(inp && inp.value || '').trim().slice(0, 40);
      if (!name) { toast(tr('Gi malen et navn'), true); return; }
      const days = wsSource(mon).days || wsDefaults();
      state.weekTemplates = (state.weekTemplates || []).filter((x) => x.name !== name).concat({ id: uid(), name, days: wsClone(days), at: today() }).slice(-20);
      touch(); closeSheet(); toast(tr('Malen er lagret')); render(); return;
    }
    if (action === 'ws-tpl') { WS.tplPick = id; wsPaint(wsApplyBody); return; }
    if (action === 'ws-range') { WS.range = id; wsPaint(wsApplyBody); return; }
    if (action === 'ws-t-del') {
      state.weekTemplates = (state.weekTemplates || []).filter((x) => x.id !== id);
      if (WS.tplPick === id) WS.tplPick = null;
      touch(); wsPaint(wsApplyBody); return;
    }
    if (action === 'ws-apply') {
      const tpls = state.weekTemplates || [];
      const pick = WS.tplPick || (tpls[0] ? tpls[0].id : 'denne');
      let days = null, name = '';
      if (pick === 'normal') { if (!state.normalWeek) { toast(tr('Lag en normal uke først'), true); return; } }
      else if (pick === 'denne') days = wsSource(mon).days || wsDefaults();
      else { const tp = tpls.find((x) => x.id === pick); if (!tp) return; days = tp.days; name = tp.name; }
      const weeks = WS.range === 'neste' ? [PC.addDays(mon, 7)] : WS.range === '4' ? [1, 2, 3, 4].map((n) => PC.addDays(mon, 7 * n)) : WS.range === '8' ? [1, 2, 3, 4, 5, 6, 7, 8].map((n) => PC.addDays(mon, 7 * n)) : [mon];
      for (const w of weeks) {
        if (pick === 'normal') { if (state.weekPlans) { state.weekPlans = Object.assign({}, state.weekPlans); delete state.weekPlans[w]; } }
        else wsSaveWeek(w, days, name);
      }
      touch(); closeSheet();
      toast(weeks.length === 1 ? tr('Uka er oppdatert') : `${weeks.length} ${tr('uker er oppdatert')}`);
      render(); return;
    }
  }

  // Klokkeslett og navn skrives rett inn i utkastet, uten å tegne arket på nytt mens man skriver.
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (!el || !el.dataset) return;
    const p = el.dataset.wsTime;
    if (p == null) return;
    const v = el.value;
    if (!/^\d{2}:\d{2}$/.test(v)) return;
    if (p.startsWith('s.') && WS.setup) { WS.setup[p.slice(2)] = v; return; }
    const e = WS.edit;
    if (!e) return;
    const d = e.days[e.i];
    if (p === 'wake' || p === 'bed') d[p] = v;
    else { const [, k, f] = p.split('.'); if (d.blocks[Number(k)]) d.blocks[Number(k)][f] = v; }
    wsPaint(wsDayBody);
  });
  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (!el || !el.dataset) return;
    if (el.dataset.wsText != null && WS.edit) { const b = WS.edit.days[WS.edit.i].blocks[Number(el.dataset.wsText)]; if (b) b.title = el.value.slice(0, 40); }
    if (el.dataset.wsSname != null && WS.setup) WS.setup.fixedName = el.value.slice(0, 40);
  });

  // ---------- Kalender: konkurranser, kamper og hendelser fremover ----------
  // Uka bygges rundt det som står her: nedtrapping før hovedmål, aktivering dagen før og rolig dag etter.
  const EV_IC = { konkurranse: 'star', kamp: 'users', stevne: 'run', turnering: 'star', test: 'trend', hendelse: 'party', reise: 'plane' };
  const EV_IDEAS = { kamp: ['Seriekamp', 'Treningskamp', 'Cupkamp'], konkurranse: ['Mesterskap', 'Løp', 'Kretsmesterskap'], stevne: ['Stevne', 'Friidrettsstevne', 'Svømmestevne'],
    turnering: ['Turnering', 'Cup'], test: ['Testdag', 'Fysisk test'], hendelse: PC.WS_EVENTS, reise: ['Ferie', 'Jobbreise', 'Treningsleir'] };
  const EVC = { month: null };
  const evList = () => (state.events || []).filter((e) => e && e.date).sort((a, b) => a.date.localeCompare(b.date));
  const evSport = (e) => !!(PC.EV_KINDS[e.kind] && PC.EV_KINDS[e.kind].sport);
  const evEnd = (e) => (e.end && e.end >= e.date ? e.end : e.date);
  const evDays = (d) => PC.daysBetween(today(), d);
  const evWhen = (n) => (n === 0 ? tr('I dag') : n === 1 ? tr('I morgen') : n < 0 ? tr('Ferdig') : `${tr('om')} ${n} ${tr('dager')}`);
  function evNext() { const t = today(); return evList().find((e) => evSport(e) && evEnd(e) >= t) || null; }
  // Fase for en dato, til fargene i kalenderen.
  function evPhaseOn(date) {
    const L = evList();
    if (L.some((e) => evSport(e) && e.date <= date && evEnd(e) >= date)) return 'konk';
    if (L.some((e) => !evSport(e) && e.date <= date && evEnd(e) >= date)) return 'hend';
    const nx = L.find((e) => evSport(e) && e.date > date);
    if (nx && (nx.prio || 'B') === 'A' && PC.daysBetween(date, nx.date) <= 14) return 'taper';
    return '';
  }

  function evCapFoot() {
    const nx = evNext();
    if (!nx) return null;
    const n = evDays(nx.date);
    if (n > 21) return null;
    return n <= 0 ? `<b>${esc(tr('I dag'))}</b><small>${esc(tr(PC.EV_KINDS[nx.kind].label))}</small>` : `<b>${n}</b><small>${esc(tr(n === 1 ? 'dag igjen' : 'dager igjen'))}</small>`;
  }

  function evFocusHtml(r) {
    const f = r && r.focus;
    if (!f || f.days > 56) return '';
    const e = f.ev;
    return `<button type="button" class="card tap ev-focus ph-${f.phase}" data-sub="kalender">
      <span class="ev-count"><b>${f.days <= 0 ? '!' : f.days}</b><small>${esc(tr(f.days <= 0 ? 'i dag' : f.days === 1 ? 'dag' : 'dager'))}</small></span>
      <span class="ev-ft"><b>${esc(e.title || tr(PC.EV_KINDS[e.kind].label))}</b><small>${esc(tr(PC.EV_PHASE[f.phase]))}</small></span><span class="chev">›</span></button>`;
  }

  function viewKalender() {
    const t = today();
    const m0 = EVC.month || t.slice(0, 7) + '-01';
    const first = new Date(m0 + 'T12:00:00');
    const title = first.toLocaleDateString(LOC, { month: 'long', year: 'numeric' });
    const start = weekStartOf(m0);
    const L = evList();
    const cells = [];
    for (let k = 0; k < 42; k++) {
      const d = PC.addDays(start, k);
      if (k >= 35 && d.slice(0, 7) !== m0.slice(0, 7)) break;
      const on = L.filter((e) => e.date <= d && evEnd(e) >= d);
      const ph = evPhaseOn(d);
      const dots = on.slice(0, 3).map((e) => `<i class="ev-dot ${evSport(e) ? 'sp p-' + (e.prio || 'B') : 'k-' + (e.kind === 'reise' ? 'jobbreise' : 'hendelse')}"></i>`).join('');
      cells.push(`<button type="button" class="ev-cell${d.slice(0, 7) !== m0.slice(0, 7) ? ' out' : ''}${d === t ? ' today' : ''}${ph ? ' ph-' + ph : ''}${d < t ? ' past' : ''}" data-action="ev-day" data-id="${d}" aria-label="${esc(shortDate(d, { weekday: 'long', day: 'numeric', month: 'long' }))}${on.length ? ': ' + esc(on.map((e) => e.title || tr(PC.EV_KINDS[e.kind].label)).join(', ')) : ''}">
        <span>${Number(d.slice(8))}</span><span class="ev-dots">${dots}</span></button>`);
    }
    const nx = evNext();
    const hero = nx ? (() => {
      const n = evDays(nx.date);
      const pr = PC.EV_PRIO[nx.prio || 'B'];
      const r = wsCompute(weekStartOf(t));
      const ph = r.focus && r.focus.ev === nx ? r.focus.phase : 'vanlig';
      const pct = nx.prio === 'A' ? Math.max(0, Math.min(1, 1 - n / 56)) : Math.max(0, Math.min(1, 1 - n / 14));
      return `<section class="card ev-hero"><span class="ev-ring" style="--p:${Math.round(pct * 100)}%"><b>${n <= 0 ? '0' : n}</b><small>${esc(tr(n === 1 ? 'dag' : 'dager'))}</small></span>
        <span class="ev-ht"><small class="ev-kicker">${esc(tr('Neste'))} · ${esc(tr(pr.label))}</small><b>${esc(nx.title || tr(PC.EV_KINDS[nx.kind].label))}</b>
        <small>${esc(shortDate(nx.date, { weekday: 'long', day: 'numeric', month: 'long' }))}${nx.time ? ` ${esc(tr('kl.'))} ${esc(nx.time)}` : ''}</small>
        <span class="ev-phase ph-${ph}">${esc(tr(PC.EV_PHASE[ph]))}</span></span></section>`;
    })() : `<section class="card ev-empty"><span class="ws-cta-ic" aria-hidden="true">${glyph('calendar')}</span><span><b>${esc(tr('Har du noe viktig fremover?'))}</b>
        <small>${esc(tr('Legg inn kamper, konkurranser, stevner og hendelser. Appen trapper ned treningen før det viktigste og gjør uka rolig rundt bryllup, reiser og eksamen.'))}</small></span></section>`;
    const up = L.filter((e) => evEnd(e) >= t).slice(0, 12).map((e) => {
      const n = evDays(e.date);
      return `<button type="button" class="ev-row" data-action="ev-edit" data-id="${esc(e.id)}">
        <span class="ev-date"><b>${Number(e.date.slice(8))}</b><small>${esc(shortDate(e.date, { month: 'short' }))}</small></span>
        <span class="ev-ic ${evSport(e) ? 'sp' : 'k-' + (e.kind === 'reise' ? 'jobbreise' : 'hendelse')}" aria-hidden="true">${glyph(EV_IC[e.kind] || 'calendar')}</span>
        <span class="ev-rt"><b>${esc(e.title || tr(PC.EV_KINDS[e.kind].label))}</b><small>${esc(tr(PC.EV_KINDS[e.kind].label))}${evSport(e) ? ` · ${esc(tr(PC.EV_PRIO[e.prio || 'B'].label))}` : ''}${e.end && e.end > e.date ? ` · ${tr('til')} ${esc(shortDate(e.end, { day: 'numeric', month: 'short' }))}` : ''}</small></span>
        <span class="ev-in${n <= 7 ? ' soon' : ''}">${esc(evWhen(n))}</span></button>`;
    }).join('');
    return `${subHead('Kalender')}
      ${hero}
      <button type="button" class="btn block" data-action="ev-new">+ ${esc(tr('Legg til kamp, konkurranse eller hendelse'))}</button>
      <section class="card ev-cal">
        <div class="ws-nav ev-nav"><button type="button" class="iconbtn" data-action="ev-month" data-id="-1" aria-label="${esc(tr('Forrige måned'))}">${glyph('left')}</button>
          <div class="ws-nav-t"><b>${esc(title.charAt(0).toUpperCase() + title.slice(1))}</b>${m0.slice(0, 7) !== t.slice(0, 7) ? `<button type="button" class="back small" data-action="ev-month" data-id="0">${esc(tr('Til i dag'))}</button>` : ''}</div>
          <button type="button" class="iconbtn" data-action="ev-month" data-id="1" aria-label="${esc(tr('Neste måned'))}">${glyph('right')}</button></div>
        <div class="ev-grid">${WS_DS.map((x) => `<span class="ev-wd">${esc(tr(x))}</span>`).join('')}${cells.join('')}</div>
        <div class="ws-legend"><span class="ws-lg"><i class="ev-lg-a"></i>${esc(tr('Hovedmål'))}</span><span class="ws-lg"><i class="ev-lg-b"></i>${esc(tr('Kamp eller konkurranse'))}</span>
          <span class="ws-lg"><i class="k-hendelse"></i>${esc(tr('Hendelse'))}</span><span class="ws-lg"><i class="ev-lg-t"></i>${esc(tr('Nedtrapping'))}</span></div>
        <p class="tiny muted ws-hint">${esc(tr('Trykk på en dag for å legge til eller endre.'))}</p></section>
      ${up ? `<h2>${esc(tr('Kommende'))}</h2><section class="card ev-list">${up}</section>` : ''}
      <details class="card adv-ev ev-how"><summary>${esc(tr('Slik bygger appen uka rundt konkurranser'))}</summary>
        <ul><li>${esc(tr('Hovedmål: to uker med nedtrapping. Mengden går ned med 40–60 prosent, men farten og antall økter holdes.'))}<small>Bosquet mfl. 2007, Med Sci Sports Exerc</small></li>
        <li>${esc(tr('Viktige kamper: et par lettere dager før, ingen harde økter dagen før.'))}</li>
        <li>${esc(tr('Dagen før: kort aktivering med noen raske drag. Dagen etter: rolig restitusjon.'))}</li>
        <li>${esc(tr('Hendelser og lange reiser blir hviledager, og øktene flyttes til dager med plass.'))}</li></ul></details>`;
  }

  // Ark: ny eller endre hendelse.
  function evBody() {
    const e = WS.ev;
    const kinds = Object.keys(PC.EV_KINDS);
    const sp = PC.EV_KINDS[e.kind].sport;
    const quick = [[7, '1 uke'], [14, '2 uker'], [28, '4 uker'], [56, '8 uker']];
    return `<p class="nf-q" style="margin-top:0">${esc(tr('Hva er det?'))}</p>
      <div class="ev-kinds">${kinds.map((k) => `<button type="button" class="ws-add ${PC.EV_KINDS[k].sport ? 'k-trening' : k === 'reise' ? 'k-jobbreise' : 'k-hendelse'}${e.kind === k ? ' on' : ''}" data-action="ev-kind" data-id="${k}">${glyph(EV_IC[k])}<span>${esc(tr(PC.EV_KINDS[k].label))}</span></button>`).join('')}</div>
      <input class="nf-big" type="text" maxlength="40" placeholder="${esc(tr('Navn, for eksempel'))} ${esc(tr((EV_IDEAS[e.kind] || [''])[0]))}" value="${esc(e.title)}" data-ev-f="title" autocomplete="off">
      <div class="nf-ideas">${(EV_IDEAS[e.kind] || []).map((x) => `<button type="button" class="idea" data-action="ev-title" data-v="${esc(tr(x))}">${esc(tr(x))}</button>`).join('')}</div>
      <p class="nf-q">${esc(tr('Når?'))}</p>
      <div class="ws-times"><label class="ws-time"><span>${esc(tr('Dato'))}</span><input type="date" value="${esc(e.date)}" min="${today()}" data-ev-f="date"></label>
        <label class="ws-time"><span>${esc(tr('Klokkeslett (valgfritt)'))}</span><input type="time" step="900" value="${esc(e.time || '')}" data-ev-f="time"></label></div>
      <div class="pq pk-wrap ev-quick">${quick.map(([n, l]) => `<button type="button" class="pk-c" data-action="ev-in" data-id="${n}"><span>${esc(tr('Om'))} ${esc(tr(l))}</span></button>`).join('')}</div>
      <label class="ev-multi"><input type="checkbox" data-ev-f="multi" ${e.multi ? 'checked' : ''}><span>${esc(tr('Varer flere dager'))}</span></label>
      ${e.multi ? `<div class="ws-times"><label class="ws-time"><span>${esc(tr('Siste dag'))}</span><input type="date" value="${esc(e.end || e.date)}" min="${esc(e.date)}" data-ev-f="end"></label></div>` : ''}
      ${sp ? `<p class="nf-q">${esc(tr('Hvor viktig er den?'))}</p>
        <div class="pq pk-col">${Object.entries(PC.EV_PRIO).map(([k, v]) => `<button type="button" class="pk-c${e.prio === k ? ' on' : ''}" data-action="ev-prio" data-id="${k}"><span>${esc(tr(v.label))}<small>${esc(tr(v.sub))}</small></span></button>`).join('')}</div>` : ''}
      <button type="button" class="btn block nf-go" data-action="ev-save">${esc(tr(e.id ? 'Lagre endringer' : 'Legg til'))}</button>
      ${e.id ? `<button type="button" class="btn block ghost" data-action="ev-del" style="margin-top:8px;color:var(--red)">${esc(tr('Slett'))}</button>` : ''}`;
  }
  function evDayBody(date) {
    const on = evList().filter((e) => e.date <= date && evEnd(e) >= date);
    return `${on.map((e) => `<button type="button" class="ev-row" data-action="ev-edit" data-id="${esc(e.id)}">
        <span class="ev-ic ${evSport(e) ? 'sp' : 'k-hendelse'}" aria-hidden="true">${glyph(EV_IC[e.kind] || 'calendar')}</span>
        <span class="ev-rt"><b>${esc(e.title || tr(PC.EV_KINDS[e.kind].label))}</b><small>${esc(tr(PC.EV_KINDS[e.kind].label))}${e.time ? ` · ${esc(e.time)}` : ''}</small></span><span class="chev">›</span></button>`).join('')}
      <button type="button" class="btn block" data-action="ev-new" data-id="${esc(date)}" style="margin-top:12px">+ ${esc(tr('Legg til på denne dagen'))}</button>`;
  }
  function evSheet(kind, extra) {
    if (kind === 'ev-new') {
      const ex = extra && extra.id ? (state.events || []).find((x) => x.id === extra.id) : null;
      WS.ev = ex ? Object.assign({ multi: !!(ex.end && ex.end > ex.date) }, wsClone(ex)) : { kind: (extra && extra.kind) || 'kamp', title: '', date: (extra && extra.date) || PC.addDays(today(), 14), time: '', prio: 'B', multi: false, end: '' };
      return [tr(ex ? 'Endre' : 'Legg til i kalenderen'), `<div id="ws-sheet">${evBody()}</div>`];
    }
    if (kind === 'ev-day') return [shortDate(extra, { weekday: 'long', day: 'numeric', month: 'long' }), `<div id="ws-sheet">${evDayBody(extra)}</div>`];
    return null;
  }

  function evAct(action, id, btn) {
    if (action === 'ev-month') {
      const m = EVC.month || today().slice(0, 7) + '-01';
      if (id === '0') EVC.month = null;
      else { const d = new Date(m + 'T12:00:00'); d.setMonth(d.getMonth() + Number(id)); EVC.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; }
      render(); return;
    }
    if (action === 'ev-day') {
      const on = evList().filter((e) => e.date <= id && evEnd(e) >= id);
      if (on.length) openSheet('ev-day', id); else if (id >= today()) openSheet('ev-new', { date: id }); else toast(tr('Velg en dag fremover'));
      return;
    }
    if (action === 'ev-new') { openSheet('ev-new', id ? { date: id } : null); return; }
    if (action === 'ev-edit') { openSheet('ev-new', { id }); return; }
    const e = WS.ev;
    if (!e) return;
    if (action === 'ev-kind') { e.kind = id; if (!PC.EV_KINDS[id].sport) e.prio = 'B'; wsPaint(evBody); return; }
    if (action === 'ev-title') { e.title = btn.dataset.v; wsPaint(evBody); return; }
    if (action === 'ev-prio') { e.prio = id; wsPaint(evBody); return; }
    if (action === 'ev-in') { e.date = PC.addDays(today(), Number(id)); if (e.end && e.end < e.date) e.end = e.date; wsPaint(evBody); return; }
    if (action === 'ev-del') {
      state.events = (state.events || []).filter((x) => x.id !== e.id);
      WS.ev = null; touch(); closeSheet(); toast(tr('Slettet')); render(); return;
    }
    if (action === 'ev-save') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) { toast(tr('Velg en dato'), true); return; }
      const out = { id: e.id || uid(), kind: e.kind, title: String(e.title || '').trim().slice(0, 40), date: e.date, time: /^\d{2}:\d{2}$/.test(e.time || '') ? e.time : '',
        end: e.multi && e.end && e.end > e.date ? e.end : '', prio: PC.EV_KINDS[e.kind].sport ? e.prio || 'B' : '' };
      state.events = (state.events || []).filter((x) => x.id !== out.id).concat(out);
      // Gamle hendelser ryddes bort etter et halvt år.
      const old = PC.addDays(today(), -183);
      state.events = state.events.filter((x) => evEnd(x) >= old).slice(-200);
      WS.ev = null; touch(); closeSheet();
      const n = evDays(out.date);
      toast(PC.EV_KINDS[out.kind].sport && out.prio === 'A' && n > 14 ? tr('Lagt inn. Appen trapper ned treningen de to siste ukene før.') : tr('Lagt inn i kalenderen'));
      render(); return;
    }
  }
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (!el || !el.dataset || el.dataset.evF == null || !WS.ev) return;
    const f = el.dataset.evF;
    if (f === 'multi') { WS.ev.multi = el.checked; if (el.checked && !WS.ev.end) WS.ev.end = PC.addDays(WS.ev.date, 1); wsPaint(evBody); return; }
    if (f === 'title') return;
    WS.ev[f] = el.value;
    if (f === 'date' && WS.ev.end && WS.ev.end < el.value) WS.ev.end = el.value;
    if (f === 'date' || f === 'end') wsPaint(evBody);
  });
  document.addEventListener('input', (ev) => { const el = ev.target; if (el && el.dataset && el.dataset.evF === 'title' && WS.ev) WS.ev.title = el.value.slice(0, 40); });
