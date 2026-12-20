'use strict';
(function () {
  var QTIME = 25;
  var LEVELS = [
    { at: 0, name: 'Grusbanen' }, { at: 100, name: 'Bydelsserien' }, { at: 250, name: 'Eliteserien' },
    { at: 450, name: 'Premier League' }, { at: 700, name: 'Champions League' }, { at: 1000, name: 'VM-finalen' }
  ];
  var PIPC = ['', '#7A8A82', '#A5B1BD', '#6FCF97', '#2ECC71', '#F5C518', '#FFB000'];
  var LABEL = ['', 'Redning!', 'Stang ut!', 'Mål!', 'Mål!', 'Mål!', 'Mål!'];
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };
  var store = load();
  var daily, answers, idx, total, timer, started, busy, animating = false, raf;

  function load() {
    try { var s = JSON.parse(localStorage.getItem('toppscorer.v1')); if (s && s.playerId) return s; } catch (e) {}
    var id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now();
    return { playerId: id, days: {} };
  }
  function persist() { try { localStorage.setItem('toppscorer.v1', JSON.stringify(store)); } catch (e) {} }
  function api(path, body) {
    var opt = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
    return fetch(path, opt).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function levelIndex(p) { var i = 0; for (var k = 0; k < LEVELS.length; k++) if (p >= LEVELS[k].at) i = k; return i; }

  // ---------- Scene: bak skytteren, mot mål ----------
  var G = {};
  function geom(W, H) {
    G = { W: W, H: H, gl: H * 0.44, gx0: W * 0.27, gx1: W * 0.73, gtop: H * 0.21, r0: Math.max(7, Math.min(W, H) * 0.034),
      sx: W * 0.5, sy: H * 0.90, kx: W * 0.5, k: H * 0.125, st: H * 0.0021 };
  }
  function lcg(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  function person(kit, shorts, skin, hair, back) {
    return '<circle cx="0" cy="-92" r="8" fill="' + skin + '"/><path d="M-8-93a8 8 0 0 1 16 0z" fill="' + hair + '"/>' +
      '<rect x="-12" y="-82" width="24" height="38" rx="7" fill="' + kit + '"/>' +
      '<rect x="-17" y="-80" width="6" height="26" rx="3" fill="' + kit + '"/><rect x="11" y="-80" width="6" height="26" rx="3" fill="' + kit + '"/>' +
      '<rect x="-12" y="-47" width="24" height="9" rx="3" fill="' + shorts + '"/>' +
      '<rect x="-10" y="-40" width="8" height="40" rx="3" fill="' + skin + '"/>' +
      '<rect x="2" y="-40" width="8" height="40" rx="3" fill="' + skin + '"/>' +
      '<rect x="-10" y="-7" width="8" height="7" fill="#17231C"/><rect x="2" y="-7" width="8" height="7" fill="#17231C"/>';
  }
  function buildScene(W, H) {
    geom(W, H);
    var r = lcg(7), s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
    s += '<defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A1226"/><stop offset="1" stop-color="#1B2748"/></linearGradient></defs>';
    s += '<rect width="' + W + '" height="' + H * 0.31 + '" fill="url(#gs)"/>';
    var pal = ['#E5533D', '#F4F1E8', '#F5C518', '#3C6FD6', '#C9D3CD', '#2ECC71'];
    for (var i = 0; i < 260; i++) s += '<circle cx="' + (r() * W).toFixed(0) + '" cy="' + (r() * H * 0.30).toFixed(0) + '" r="' + (1.4 + r() * 1.6).toFixed(1) + '" fill="' + pal[Math.floor(r() * pal.length)] + '" opacity="' + (0.55 + r() * 0.4).toFixed(2) + '"/>';
    var adC = ['#F5C518', '#E5533D', '#F4F1E8', '#3C6FD6'];
    for (var a = 0; a < 6; a++) s += '<rect x="' + (a * W / 6) + '" y="' + H * 0.30 + '" width="' + (W / 6 + 1) + '" height="' + H * 0.045 + '" fill="' + adC[a % 4] + '" opacity=".92"/>';
    var y0 = H * 0.345, n = 10;
    for (var b = 0; b < n; b++) {
      var ya = y0 + (H - y0) * Math.pow(b / n, 1.5), yb = y0 + (H - y0) * Math.pow((b + 1) / n, 1.5);
      s += '<rect x="0" y="' + ya.toFixed(1) + '" width="' + W + '" height="' + (yb - ya + 1).toFixed(1) + '" fill="' + (b % 2 ? '#2C7A42' : '#276F3B') + '"/>';
    }
    var L = '#F4F1E8';
    s += '<g stroke="' + L + '" stroke-width="2" fill="none" opacity=".75"><path d="M0 ' + G.gl + 'H' + W + '"/><path d="M' + W * .2 + ' ' + G.gl + 'L' + W * .1 + ' ' + H * .62 + 'H' + W * .9 + 'L' + W * .8 + ' ' + G.gl + '"/><path d="M' + W * .04 + ' ' + G.gl + 'L-' + W * .1 + ' ' + H * .84 + 'M' + W * .96 + ' ' + G.gl + 'L' + W * 1.1 + ' ' + H * .84 + '"/></g>';
    // mål med nett
    s += '<g opacity=".28" stroke="#fff" stroke-width="1">';
    for (var x = G.gx0; x <= G.gx1; x += W * 0.024) s += '<path d="M' + x.toFixed(1) + ' ' + G.gtop + 'V' + G.gl + '"/>';
    for (var y = G.gtop; y <= G.gl; y += H * 0.03) s += '<path d="M' + G.gx0 + ' ' + y.toFixed(1) + 'H' + G.gx1 + '"/>';
    s += '</g><rect id="netflash" x="' + G.gx0 + '" y="' + G.gtop + '" width="' + (G.gx1 - G.gx0) + '" height="' + (G.gl - G.gtop) + '" fill="#fff" opacity="0"/>';
    s += '<path d="M' + G.gx0 + ' ' + G.gl + 'V' + G.gtop + 'H' + G.gx1 + 'V' + G.gl + '" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/>';
    // keeper
    var kk = G.k / 100;
    s += '<g id="keeper" transform="translate(' + G.kx + ' ' + (G.gl - 2) + ') scale(' + kk + ')"><g id="kbody">' + person('#F5C518', '#1B2748', '#E8B891', '#2B1B10') + '<rect x="-24" y="-82" width="10" height="6" rx="3" fill="#F5C518" transform="rotate(-25 -20 -80)"/><rect x="14" y="-82" width="10" height="6" rx="3" fill="#F5C518" transform="rotate(25 20 -80)"/></g></g>';
    // mur
    var wx = [.37, .46, .54, .63];
    wx.forEach(function (f) { s += '<g transform="translate(' + (W * f) + ' ' + (H * .60) + ') scale(' + (H * .00085) + ')">' + person('#F4F1E8', '#F4F1E8', '#D9A07E', '#3A2A1C') + '</g>'; });
    // skytter
    s += '<g id="striker" transform="translate(' + (W * .40) + ' ' + (H * .965) + ') scale(' + (H * .0022) + ')">' +
      '<rect x="-10" y="-40" width="8" height="40" rx="3" fill="#D9A07E"/><rect x="-10" y="-7" width="8" height="7" fill="#17231C"/>' +
      '<g id="kickleg" transform="rotate(0 6 -42)"><rect x="2" y="-40" width="8" height="40" rx="3" fill="#D9A07E"/><rect x="2" y="-7" width="8" height="7" fill="#17231C"/></g>' +
      '<rect x="-13" y="-48" width="26" height="10" rx="3" fill="#F4F1E8"/>' +
      '<rect x="-14" y="-86" width="28" height="40" rx="8" fill="#E5533D"/><rect x="-14" y="-72" width="28" height="4" fill="#F4F1E8"/>' +
      '<rect x="-20" y="-84" width="7" height="28" rx="3" fill="#E5533D"/><rect x="13" y="-84" width="7" height="28" rx="3" fill="#E5533D"/>' +
      '<circle cx="0" cy="-95" r="9" fill="#D9A07E"/><path d="M-9-96a9 9 0 0 1 18 0z" fill="#2B1B10"/></g>';
    s += '<path id="trail" d="" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0"/>';
    s += '<ellipse id="bshadow" cx="' + G.sx + '" cy="' + (G.sy + G.r0 * .9) + '" rx="' + G.r0 * .9 + '" ry="' + G.r0 * .3 + '" fill="#000" opacity=".3"/>';
    s += '<g id="ball" transform="translate(' + G.sx + ' ' + G.sy + ')"><circle r="' + G.r0 + '" fill="#fff" stroke="#17231C" stroke-width="1.5"/><path d="M0-' + G.r0 * .45 + 'l' + G.r0 * .4 + ' ' + G.r0 * .3 + '-' + G.r0 * .15 + ' ' + G.r0 * .5 + 'h-' + G.r0 * .5 + 'l-' + G.r0 * .15 + '-' + G.r0 * .5 + 'z" fill="#17231C"/></g>';
    return s + '</svg>';
  }
  function drawStatic() {
    var el = $('scene'); var W = Math.max(el.clientWidth, 200), H = Math.max(el.clientHeight, 160);
    el.innerHTML = buildScene(W, H);
  }
  var lastW = 0, lastH = 0, rzt;
  function rescene() {
    if ($('stage').hidden || animating) return;
    var el = $('scene');
    if (Math.abs(el.clientWidth - lastW) < 3 && Math.abs(el.clientHeight - lastH) < 3) return;
    lastW = el.clientWidth; lastH = el.clientHeight; drawStatic();
  }
  if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(rzt); rzt = setTimeout(rescene, 80); }).observe($('scene'));

  function bez(p0, p1, p2, t) { var u = 1 - t; return { x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y }; }
  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function run(dur, fn, done) {
    if (reduce) { fn(1); if (done) done(); return; }
    var st = performance.now();
    (function f(now) { var t = Math.min(1, (now - st) / dur); fn(t); if (t < 1) raf = requestAnimationFrame(f); else if (done) done(); })(st);
  }
  function P(fx, fy) { return { x: G.W * fx, y: G.H * fy }; }

  // Plan for hvert poengtrinn. tier 0 = skutt over.
  function plan(tier) {
    var S = { x: G.sx, y: G.sy };
    var pl = {
      0: { T: P(.55, .03), C: P(.52, .45), dur: 900, rot: 0 },
      1: { T: P(.45, .335), C: P(.46, .55), dur: 1000, keeper: { dx: -.05, rot: -18, dy: 0 }, after: { T: P(.20, .47), C: P(.30, .30), dur: 550 } },
      2: { T: P(.27, .30), C: P(.30, .52), dur: 1000, keeper: { dx: .10, rot: 62, dy: 0 }, after: { T: P(.13, .53), C: P(.18, .36), dur: 600 } },
      3: { T: P(.64, .35), C: P(.56, .46), dur: 1100, keeper: { dx: -.10, rot: -62, dy: 0 }, into: P(.65, .385) },
      4: { T: P(.315, .405), C: P(.42, .62), dur: 760, keeper: { dx: -.13, rot: -78, dy: .01 }, into: P(.31, .425) },
      5: { T: P(.715, .225), C: P(.14, .50), dur: 1350, keeper: { dx: .15, rot: 68, dy: -.05 }, trail: '#F5C518', into: P(.72, .24) },
      6: { T: P(.285, .225), C: P(.90, .50), dur: 1450, keeper: { dx: -.14, rot: -68, dy: -.05 }, trail: '#FFB000', rabona: true, into: P(.28, .24) }
    }[tier];
    pl.S = S; return pl;
  }
  function playShot(tier, cb) {
    animating = true;
    var pl = plan(tier), ball = $('ball'), sh = $('bshadow'), kp = $('keeper'), kick = $('kickleg'), str = $('striker'), trail = $('trail'), flash = $('netflash');
    var pts = [], r1 = G.r0 * 0.45;
    if (pl.trail) { trail.setAttribute('stroke', pl.trail); trail.setAttribute('opacity', '.8'); } else trail.setAttribute('opacity', '0');
    var sk = G.st;
    // skudd
    run(260, function (t) { kick.setAttribute('transform', 'rotate(' + ((pl.rabona ? 55 : -38) * ease(t)) + ' 6 -42)'); if (pl.rabona) str.setAttribute('transform', 'translate(' + G.W * .40 + ' ' + G.H * .965 + ') scale(' + sk + ') rotate(' + (-10 * ease(t)) + ')'); }, function () {
      run(pl.dur, function (t) {
        var p = bez(pl.S, pl.C, pl.T, ease(t) * .35 + t * .65);
        var rr = G.r0 + (r1 - G.r0) * t;
        ball.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')');
        ball.firstChild.setAttribute('r', rr.toFixed(1));
        sh.setAttribute('cx', p.x.toFixed(1)); sh.setAttribute('cy', (G.gl + (G.sy - G.gl) * (1 - t) + 4).toFixed(1)); sh.setAttribute('rx', (rr * .9).toFixed(1));
        if (pl.trail) { pts.push(p.x.toFixed(1) + ' ' + p.y.toFixed(1)); trail.setAttribute('d', 'M' + pts.join('L')); }
        if (pl.keeper) {
          var kt = Math.max(0, (t - .25) / .75), e = ease(kt), kv = pl.keeper;
          kp.setAttribute('transform', 'translate(' + (G.kx + G.W * kv.dx * e).toFixed(1) + ' ' + (G.gl - 2 + G.H * kv.dy * e).toFixed(1) + ') scale(' + G.k / 100 + ') rotate(' + (kv.rot * e).toFixed(1) + ' 0 -50)');
        }
      }, function () {
        function end() {
          if (tier >= 3) { run(350, function (t) { flash.setAttribute('opacity', (0.5 * Math.sin(Math.PI * t)).toFixed(2)); }); }
          animating = false; if (cb) cb();
        }
        if (pl.after) {
          run(pl.after.dur, function (t) { var p = bez(pl.T, pl.after.C, pl.after.T, t); ball.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')'); ball.firstChild.setAttribute('r', (r1 * (1 + t * .5)).toFixed(1)); }, end);
        } else if (pl.into) {
          run(260, function (t) { var p = { x: pl.T.x + (pl.into.x - pl.T.x) * t, y: pl.T.y + (pl.into.y - pl.T.y) * t }; ball.setAttribute('transform', 'translate(' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + ')'); }, end);
        } else end();
      });
    });
  }

  // ---------- Spillflyt ----------
  function dayRec() { return store.days[daily.date] || (store.days[daily.date] = { answers: [], finished: false }); }
  function setHud() {
    var h = '';
    for (var i = 0; i < 5; i++) {
      var a = answers[i];
      h += '<i class="' + (a ? (a.valid ? 't' + a.tier : 't0') : (i === idx ? 'now' : '')) + '"></i>';
    }
    $('balls').innerHTML = h; $('pts').textContent = total;
  }
  function begin() {
    api('/api/daily').then(function (d) {
      daily = d;
      var rec = dayRec();
      answers = rec.answers; idx = answers.length;
      total = answers.reduce(function (s, a) { return s + a.points; }, 0);
      $('introDay').textContent = 'Dag ' + d.day + '. Fem nye skudd i dag.';
      var t = '';
      d.tiers.forEach(function (x) { t += '<div class="trow"><span>' + x.name + '<small>' + x.shot + '</small></span><b>+' + x.points + '</b></div>'; });
      $('introTiers').innerHTML = t;
      if (rec.finished) showFinal();
      else if (idx > 0) { $('intro').hidden = true; enterGame(); }
    }).catch(function () { $('introDay').textContent = 'Fikk ikke kontakt med serveren. Prøv igjen.'; });
  }
  function enterGame() {
    ['hud', 'qcard', 'stage', 'dock'].forEach(function (id) { $(id).hidden = false; });
    lastW = 0; lastH = 0;
    drawStatic();
    nextQuestion();
  }
  function nextQuestion() {
    $('panel').hidden = true; $('verdict').hidden = true;
    if (idx >= 5) return finish();
    var q = daily.questions[idx];
    busy = false; started = false;
    $('qn').textContent = 'Skudd ' + (idx + 1) + ' av 5';
    $('qtext').textContent = q.text; $('qhint').textContent = q.hint;
    $('answer').value = ''; $('answer').disabled = false; $('go').disabled = true;
    $('dock').hidden = false;
    $('tmsg').textContent = 'Klokka starter når du begynner å skrive'; $('tmsg').hidden = false;
    $('bar').style.width = '100%'; $('bar').parentNode.classList.remove('low'); $('secs').textContent = QTIME;
    setHud(); drawStatic();
    clearInterval(timer); clearTimeout(window.__idleStart);
    window.__idleStart = setTimeout(startClock, 8000);
    setTimeout(function () { $('answer').focus(); }, 60);
  }
  function startClock() {
    if (started || busy) return;
    started = true; clearTimeout(window.__idleStart);
    $('tmsg').hidden = true;
    var end = Date.now() + QTIME * 1000;
    timer = setInterval(function () {
      var left = Math.max(0, (end - Date.now()) / 1000);
      $('bar').style.width = (left / QTIME * 100) + '%';
      $('secs').textContent = Math.ceil(left);
      if (left <= 6) $('bar').parentNode.classList.add('low');
      if (left <= 0) { clearInterval(timer); submit(true); }
    }, 100);
  }
  $('answer').addEventListener('input', function () {
    $('go').disabled = $('answer').value.trim().length < 1;
    if ($('answer').value.length) startClock();
  });
  $('dock').addEventListener('submit', function (e) { e.preventDefault(); submit(false); });

  function submit(timeout) {
    if (busy) return;
    var text = $('answer').value.trim();
    if (!text && !timeout) return;
    busy = true; clearInterval(timer); clearTimeout(window.__idleStart);
    $('answer').blur(); $('answer').disabled = true; $('go').disabled = true;
    var q = daily.questions[idx];
    if (!text) return result(q, text, { valid: false }, true);
    api('/api/answer', { qid: q.id, answer: text, playerId: store.playerId }).then(function (r) {
      if (r._status === 409) r = { valid: false, dup: true };
      result(q, text, r, false);
    }).catch(function () { busy = false; $('answer').disabled = false; $('go').disabled = false; $('tmsg').hidden = false; $('tmsg').textContent = 'Fikk ikke kontakt med serveren. Trykk Skyt igjen.'; });
  }
  function result(q, text, r, empty) {
    var item = r.valid ? { qid: q.id, text: q.text, answer: r.name, tier: r.tier, tierName: r.tierName, shot: r.shot, points: r.points, valid: true } : { qid: q.id, text: q.text, answer: text, tier: 0, tierName: '', shot: empty ? 'Rakk ikke skuddet' : 'Skutt over', points: 0, valid: false };
    var rec = dayRec(); answers.push(item); rec.answers = answers; persist();
    total += item.points;
    $('dock').hidden = true;
    var go = function () {
      var delay = empty ? 0 : 0;
      if (empty) { show(); return; }
      playShot(item.tier, show);
    };
    function show() {
      setHud();
      var v = $('verdict');
      v.className = 'verdict' + (item.tier >= 5 ? ' top' : '') + (item.tier <= 2 ? ' bad' : '');
      v.innerHTML = '<b>' + (item.valid ? LABEL[item.tier] : (empty ? 'Tiden gikk ut' : 'Over mål!')) + '</b><span>+' + item.points + '</span>';
      v.hidden = false;
      setTimeout(function () { showPanel(item, r, text); }, reduce ? 0 : 500);
    }
    setTimeout(go, reduce ? 0 : 380); // la tastaturet gå ned først
  }
  function showPanel(item, r, text) {
    var s = $('panel'), last = idx >= 4;
    var go = '<button class="btn" id="next">' + (last ? 'Se resultatet' : 'Neste skudd') + '</button>';
    if (item.valid) {
      var others = r.others === 0 ? 'Ingen andre har skutt dette i dag.' : (r.others === 1 ? '1 annen har skutt dette i dag.' : r.others.toLocaleString('nb-NO') + ' andre har skutt dette i dag.');
      var pips = '', pl = '';
      daily.tiers.forEach(function (t) { pips += '<i class="' + (t.tier === r.tier ? 'on' : '') + '" style="--c:' + PIPC[t.tier] + '"></i>'; pl += '<span class="' + (t.tier === r.tier ? 'on' : '') + '">' + t.points + '</span>'; });
      s.innerHTML = '<div class="row"><span class="who">' + esc(item.answer) + '</span><span class="who">Trinn ' + r.tier + ' av 6</span></div><div class="row"><span class="tier">' + esc(r.tierName) + '</span><span class="plus">+' + r.points + '</span></div><div class="who">' + esc(r.shot) + '</div><div class="pips">' + pips + '</div><div class="pl">' + pl + '</div><p class="others">' + others + '</p>' + go;
    } else {
      s.innerHTML = '<div class="row"><span class="tier">' + (text ? 'Ukjent svar' : 'Tiden gikk ut') + '</span><span class="plus">+0</span></div><p class="others">' + (text ? 'Vi fant ikke «' + esc(text) + '» blant svarene våre. Sjekk stavemåten, eller meld det inn hvis det burde telle.' : 'Du rakk ikke å svare på denne.') + '</p>' + (text ? '<button class="btn sec" id="rep">Dette burde telle</button>' : '') + go;
      var rep = s.querySelector('#rep');
      if (rep) rep.onclick = function () { api('/api/report', { qid: item.qid, answer: text }); rep.textContent = 'Takk, vi ser på det'; rep.disabled = true; };
    }
    s.hidden = false;
    s.querySelector('#next').onclick = function () { idx++; nextQuestion(); };
  }
  function finish() {
    $('panel').hidden = true;
    api('/api/finish', { playerId: store.playerId }).then(function (f) {
      var rec = dayRec(); rec.finished = true; rec.result = f; persist(); showFinal();
    }).catch(function () { var rec = dayRec(); rec.finished = true; rec.result = { total: total, avg: null, better: null }; persist(); showFinal(); });
  }
  function showFinal() {
    var rec = dayRec(); var f = rec.result || { total: 0 };
    answers = rec.answers; total = answers.reduce(function (s, a) { return s + a.points; }, 0);
    var lv = LEVELS[levelIndex(total)];
    var rows = '';
    answers.forEach(function (a) { rows += '<div class="r"><span><b>' + esc(a.answer) + '</b><small>' + esc(a.shot || '') + '</small></span><em>' + (a.valid ? '+' + a.points : '0') + '</em></div>'; });
    var sub = 'Nivå: ' + lv.name + '.';
    if (f.avg != null && f.players > 1) sub += ' Snittet i dag er ' + f.avg + ' poeng' + (f.better != null ? ', og du slo ' + f.better + ' % av spillerne.' : '.');
    else sub += ' Du er blant de første som har spilt i dag.';
    var fin = $('final');
    fin.innerHTML = '<p class="lead" style="margin-bottom:4px">Dag ' + daily.day + '</p><div class="big">' + total + '</div><div class="lead" style="margin-bottom:0">poeng</div><p class="fin-sub">' + sub + '</p><div class="res">' + rows + '</div><div class="final-btns"><button class="btn" id="share">Del resultatet</button></div><p class="note">Nye spørsmål i morgen.</p>';
    fin.hidden = false; $('intro').hidden = true;
    $('share').onclick = function () {
      var shots = answers.map(function (a) { return a.valid ? a.tierName : 'Bom'; }).join(', ');
      var txt = 'Toppscorer dag ' + daily.day + ': ' + total + ' poeng (' + lv.name + ')\n' + shots + '\n' + location.origin;
      if (navigator.share) navigator.share({ text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { $('share').textContent = 'Kopiert'; });
    };
  }
  $('start').onclick = function () { $('intro').hidden = true; enterGame(); };
  $('howto').onclick = function () { var t = $('introTiers'); t.hidden = !t.hidden; };
  window.Toppscorer = { play: function (t, cb) { drawStatic(); playShot(t, cb); }, draw: drawStatic };
  begin();
})();
