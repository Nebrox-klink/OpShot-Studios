'use strict';
(function () {
  var QTIME = 25;
  var LEVELS = [
    { at: 0, name: 'Grusbanen' }, { at: 100, name: 'Bydelsserien' }, { at: 250, name: 'Eliteserien' },
    { at: 450, name: 'Premier League' }, { at: 700, name: 'Champions League' }, { at: 1000, name: 'VM-finalen' }
  ];
  var PIPC = ['', '#6f6a76', '#8a8590', '#4dabf7', '#51cf66', '#ffd43b', '#f26a2e'];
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
      sx: W * 0.5, sy: H * 0.915, kx: W * 0.5, k: H * 0.125, st: H * 0.0021 };
  }
  function lcg(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
  function person(kit, shorts, skin, hair) {
    return '<ellipse cx="0" cy="-92" rx="7.5" ry="8.5" fill="' + skin + '"/><path d="M-8-94a8 8 0 0 1 16 0c-3-3-12-3-16 0z" fill="' + hair + '"/>' +
      '<path d="M-13-82q13-6 26 0l2 30h-30z" fill="' + kit + '"/>' +
      '<path d="M-13-82l-6 26 4 1 7-19zM13-82l6 26-4 1-7-19z" fill="' + kit + '"/>' +
      '<path d="M-14-52h28l1 9h-30z" fill="' + shorts + '"/>' +
      '<path d="M-14-43h13l-1 43h-9zM1-43h13l-3 43h-9z" fill="' + skin + '"/>' +
      '<path d="M-11-8h9v8h-12zM2-8h9l3 8H1z" fill="#0e0d10"/>';
  }
  function buildScene(W, H) {
    geom(W, H);
    var r = lcg(11), s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
    s += '<defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a0f"/><stop offset="1" stop-color="#1c1b24"/></linearGradient>' +
      '<radialGradient id="gl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient></defs>';
    s += '<rect width="' + W + '" height="' + H * 0.31 + '" fill="url(#gs)"/>';
    for (var i = 0; i < 420; i++) s += '<circle cx="' + (r() * W).toFixed(0) + '" cy="' + (4 + r() * H * 0.28).toFixed(0) + '" r="' + (0.7 + r() * 1.1).toFixed(1) + '" fill="' + (r() > .85 ? '#f26a2e' : '#f4f2f0') + '" opacity="' + (0.06 + r() * 0.2).toFixed(2) + '"/>';
    s += '<ellipse cx="' + W * .12 + '" cy="' + H * .02 + '" rx="' + W * .22 + '" ry="' + H * .12 + '" fill="url(#gl)" opacity=".5"/><ellipse cx="' + W * .88 + '" cy="' + H * .02 + '" rx="' + W * .22 + '" ry="' + H * .12 + '" fill="url(#gl)" opacity=".5"/>';
    s += '<rect y="' + H * 0.30 + '" width="' + W + '" height="' + H * 0.042 + '" fill="#17161a"/><rect y="' + H * 0.30 + '" width="' + W + '" height="2" fill="#f26a2e"/>';
    var fs = Math.max(8, Math.min(H * 0.022, W * 0.03));
    for (var a = 0; a < 3; a++) s += '<text x="' + (W * (a * .34 + .06)) + '" y="' + (H * 0.30 + H * 0.028) + '" fill="#f4f2f0" opacity=".7" font-family="Inter Tight,Inter,sans-serif" font-weight="800" font-size="' + fs.toFixed(1) + '" letter-spacing="1.5">TOPPSCORER</text>';
    var y0 = H * 0.342, n = 10;
    for (var b = 0; b < n; b++) {
      var ya = y0 + (H - y0) * Math.pow(b / n, 1.5), yb = y0 + (H - y0) * Math.pow((b + 1) / n, 1.5);
      s += '<rect x="0" y="' + ya.toFixed(1) + '" width="' + W + '" height="' + (yb - ya + 1).toFixed(1) + '" fill="' + (b % 2 ? '#1c4a35' : '#184230') + '"/>';
    }
    s += '<rect y="' + y0 + '" width="' + W + '" height="' + (H - y0) + '" fill="url(#gp)"/>';
    var L = '#f4f2f0';
    s += '<g stroke="' + L + '" stroke-width="1.6" fill="none" opacity=".6"><path d="M0 ' + G.gl + 'H' + W + '"/><path d="M' + W * .2 + ' ' + G.gl + 'L' + W * .1 + ' ' + H * .64 + 'H' + W * .9 + 'L' + W * .8 + ' ' + G.gl + '"/><path d="M' + W * .04 + ' ' + G.gl + 'L-' + W * .1 + ' ' + H * .86 + 'M' + W * .96 + ' ' + G.gl + 'L' + W * 1.1 + ' ' + H * .86 + '"/><path d="M' + W * .36 + ' ' + H * .64 + 'Q' + W * .5 + ' ' + H * .73 + ' ' + W * .64 + ' ' + H * .64 + '"/></g>';
    s += '<circle cx="' + W * .5 + '" cy="' + H * .535 + '" r="2.2" fill="' + L + '" opacity=".7"/>';
    s += '<g opacity=".2" stroke="#fff" stroke-width=".8">';
    for (var x = G.gx0; x <= G.gx1; x += W * 0.02) s += '<path d="M' + x.toFixed(1) + ' ' + G.gtop + 'V' + G.gl + '"/>';
    for (var y = G.gtop; y <= G.gl; y += H * 0.025) s += '<path d="M' + G.gx0 + ' ' + y.toFixed(1) + 'H' + G.gx1 + '"/>';
    s += '</g><rect id="netflash" x="' + G.gx0 + '" y="' + G.gtop + '" width="' + (G.gx1 - G.gx0) + '" height="' + (G.gl - G.gtop) + '" fill="#f26a2e" opacity="0"/>';
    s += '<path d="M' + G.gx0 + ' ' + G.gl + 'V' + G.gtop + 'H' + G.gx1 + 'V' + G.gl + '" stroke="#f4f2f0" stroke-width="3.5" fill="none" stroke-linejoin="round"/>';
    s += '<g id="keeper" transform="translate(' + G.kx + ' ' + (G.gl - 2) + ') scale(' + G.k / 100 + ')"><g id="kbody">' + person('#ffd43b', '#17161a', '#d9a07e', '#2a1d14') + '</g></g>';
    [.35, .445, .555, .65].forEach(function (f) { s += '<g transform="translate(' + (W * f) + ' ' + (H * .70) + ') scale(' + (H * .00105) + ')">' + person('#cfcad4', '#2a2830', '#c99373', '#2a1d14') + '</g>'; });
    s += '<g id="striker" transform="translate(' + (W * .40) + ' ' + (H * .975) + ') scale(' + (H * .0023) + ')">' +
      '<path d="M-10-43h9l-1 43h-9z" fill="#c99373"/><path d="M-11-8h9v8h-12z" fill="#0e0d10"/>' +
      '<g id="kickleg" transform="rotate(0 6 -42)"><path d="M1-43h9l1 43h-9z" fill="#c99373"/><path d="M1-8h9l3 8H0z" fill="#0e0d10"/></g>' +
      '<path d="M-14-52h28l1 10h-30z" fill="#17161a"/>' +
      '<path d="M-14-86q14-6 28 0l1 34h-30z" fill="#f26a2e"/><path d="M-14-86l-7 30 5 1 8-20zM14-86l7 30-5 1-8-20z" fill="#f26a2e"/>' +
      '<ellipse cx="0" cy="-96" rx="8.5" ry="9.5" fill="#c99373"/><path d="M-9-98a9 9 0 0 1 18 0c-3-4-15-4-18 0z" fill="#2a1d14"/></g>';
    s += '<path id="trail" d="" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0"/>';
    s += '<ellipse id="bshadow" cx="' + G.sx + '" cy="' + (G.sy + G.r0 * .9) + '" rx="' + G.r0 * .9 + '" ry="' + G.r0 * .3 + '" fill="#000" opacity=".4"/>';
    s += '<g id="ball" transform="translate(' + G.sx + ' ' + G.sy + ')"><circle r="' + G.r0 + '" fill="#f4f2f0"/><path d="M0-' + G.r0 * .5 + 'l' + G.r0 * .45 + ' ' + G.r0 * .33 + '-' + G.r0 * .17 + ' ' + G.r0 * .55 + 'h-' + G.r0 * .56 + 'l-' + G.r0 * .17 + '-' + G.r0 * .55 + 'z" fill="#17161a"/></g>';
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
      5: { T: P(.715, .225), C: P(.14, .50), dur: 1350, keeper: { dx: .15, rot: 68, dy: -.05 }, trail: '#ffd43b', into: P(.72, .24) },
      6: { T: P(.285, .225), C: P(.90, .50), dur: 1450, keeper: { dx: -.14, rot: -68, dy: -.05 }, trail: '#f26a2e', rabona: true, into: P(.28, .24) }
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
    run(260, function (t) { kick.setAttribute('transform', 'rotate(' + ((pl.rabona ? 55 : -38) * ease(t)) + ' 6 -42)'); if (pl.rabona) str.setAttribute('transform', 'translate(' + G.W * .40 + ' ' + G.H * .975 + ') scale(' + sk + ') rotate(' + (-10 * ease(t)) + ')'); }, function () {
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
      if (store.epoch !== d.epoch) { store.days = {}; store.epoch = d.epoch; persist(); }
      var rec = dayRec();
      answers = rec.answers; idx = answers.length;
      total = answers.reduce(function (s, a) { return s + a.points; }, 0);
      $('introNo').textContent = d.day;
      drawIntro();
      var t = '';
      d.tiers.forEach(function (x) { t += '<div class="trow"><span>' + x.name + '<small>' + x.shot + '</small></span><b>+' + x.points + '</b></div>'; });
      $('introTiers').innerHTML = t;
      if (rec.finished) showFinal();
      else if (idx > 0) { $('intro').hidden = true; enterGame(); }
    }).catch(function () { $('introDay').textContent = 'Fikk ikke kontakt med serveren. Prøv igjen.'; });
  }
  function drawIntro() { var el = $('introScene'); el.innerHTML = buildScene(Math.max(el.clientWidth, 300), Math.max(el.clientHeight, 500)); }
  function enterGame() {
    $('introScene').innerHTML = '';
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
    $('tmsg').textContent = 'Gjør deg klar. Klokka starter om 2 sekunder.'; $('tmsg').hidden = false;
    $('miss').hidden = true;
    $('bar').style.width = '100%'; $('bar').parentNode.classList.remove('low'); $('secs').textContent = QTIME;
    setHud(); drawStatic();
    clearInterval(timer); clearTimeout(window.__idleStart);
    window.__idleStart = setTimeout(startClock, reduce ? 0 : 2000);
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
      if (left <= 0) { clearInterval(timer); (function t() { if (busy) return setTimeout(t, 150); submit(true); })(); }
    }, 100);
  }
  $('answer').addEventListener('input', function () {
    $('go').disabled = $('answer').value.trim().length < 1;
    if (!$('miss').hidden) $('miss').hidden = true;
  });
  $('form').addEventListener('submit', function (e) { e.preventDefault(); submit(false); });

  function lock(on) { $('answer').disabled = on; $('go').disabled = on || $('answer').value.trim().length < 1; }
  function submit(timeout, forced) {
    if (busy) return;
    var text = (forced || $('answer').value).trim();
    if (!text && !timeout) return;
    busy = true;
    lock(true);
    var q = daily.questions[idx];
    var finalize = function () { clearInterval(timer); clearTimeout(window.__idleStart); $('answer').blur(); };
    if (!text) { finalize(); return result(q, text, { valid: false }, true); }
    api('/api/answer', { qid: q.id, answer: text, playerId: store.playerId }).then(function (r) {
      if (r.valid) { finalize(); return result(q, text, r, false); }
      if (timeout) { finalize(); return result(q, text, { valid: false }, false); }
      // Ikke funnet: spilleren kan prøve igjen så lenge klokka går.
      busy = false; lock(false);
      showMiss(text, r.suggestions || []);
      $('answer').focus();
    }).catch(function () { busy = false; lock(false); showMiss(text, null); });
  }
  function showMiss(text, sug) {
    var m = $('miss'), h;
    if (sug === null) h = 'Fikk ikke kontakt med serveren. Prøv igjen.';
    else if (sug.length) {
      h = 'Fant ikke <b>' + esc(text) + '</b>. Mente du:<div class="chips">' + sug.map(function (n) { return '<button type="button" class="chip" data-n="' + esc(n) + '">' + esc(n) + '</button>'; }).join('') + '</div>';
    } else h = 'Fant ikke <b>' + esc(text) + '</b>. Sjekk stavemåten og prøv igjen.';
    if (sug !== null) h += '<button type="button" class="rep">Dette burde telle</button>';
    m.innerHTML = h; m.hidden = false;
    [].forEach.call(m.querySelectorAll('.chip'), function (b) { b.onclick = function () { $('answer').value = b.getAttribute('data-n'); $('miss').hidden = true; submit(false, b.getAttribute('data-n')); }; });
    var rep = m.querySelector('.rep');
    if (rep) rep.onclick = function () { api('/api/report', { qid: daily.questions[idx].id, answer: text }); rep.textContent = 'Takk, vi ser på det. Prøv et annet navn imens.'; rep.disabled = true; };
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
    answers.forEach(function (a) { rows += '<div class="r"><span><b>' + esc(a.answer) + '</b><small>' + esc(a.valid ? a.tierName : (a.shot || '')) + '</small></span><em>' + (a.valid ? '+' + a.points : '0') + '</em></div>'; });
    var sub = 'Nivå: ' + lv.name + '.';
    if (f.avg != null && f.players > 1) sub += ' Snittet i dag er ' + f.avg + ' poeng' + (f.better != null ? ', og du slo ' + f.better + ' % av spillerne.' : '.');
    else sub += ' Du er blant de første som har spilt i dag.';
    var fin = $('final');
    fin.innerHTML = '<p class="lead" style="margin-bottom:4px">Dag ' + daily.day + '</p><div class="big">' + total + '</div><div class="lead" style="margin-bottom:0">poeng</div><p class="fin-sub">' + sub + '</p><div class="res">' + rows + '</div><div class="final-btns"><button class="btn" id="share">Del resultatet</button><button class="btn sec" id="lgFinal" style="margin-top:8px">Ligaer og cuper</button></div><p class="note">Nye spørsmål i morgen.</p>';
    fin.hidden = false; $('intro').hidden = true;
    $('lgFinal').onclick = function () { window.TopLeagues.open(); };
    $('share').onclick = function () {
      var shots = answers.map(function (a) { return a.valid ? a.tierName : 'Bom'; }).join(', ');
      var txt = 'Toppscorer dag ' + daily.day + ': ' + total + ' poeng (' + lv.name + ')\n' + shots + '\n' + location.origin;
      if (navigator.share) navigator.share({ text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { $('share').textContent = 'Kopiert'; });
    };
  }
  $('start').onclick = function () { $('intro').hidden = true; enterGame(); };
  $('leaguesBtn').onclick = function () { window.TopLeagues.open(); };
  $('howto').onclick = function () { var t = $('introTiers'); t.hidden = !t.hidden; };
  window.Toppscorer = { play: function (t, cb) { drawStatic(); playShot(t, cb); }, draw: drawStatic };
  begin();
})();
