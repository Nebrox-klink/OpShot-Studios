/* Frispark: videoklipp for skuddene.
 * Hvert poengtrinn har ett eller flere klipp. hit er sekundet der utfallet er tydelig,
 * og da vises dommen. Klippet spiller ferdig og blir stående på siste bilde.
 * Blokkerer nettleseren video (f.eks. iPhone i strømsparing), brukes de samme klippene
 * som animerte WebP-bilder. De spilles alltid av, men uten lyd. */
(function (root) {
  'use strict';
  var BASE = 'clips/';
  var CLIPS = {
    1: [{ id: 't1a', hit: 2.3, note: 'Keeperen tipper ballen over tverrliggeren' },
        { id: 't1b', hit: 2.3, note: 'Keeperen tipper ballen utenfor stolpen' }],
    2: [{ id: 't2', hit: 1.9, note: 'I vinkelen og ut igjen' }],
    3: [{ id: 't3', hit: 2.45, note: 'Muren hopper, ballen går over og inn' }],
    4: [{ id: 't5', hit: 2.65, note: 'Keeperen strekker seg forgjeves' }],
    5: [{ id: 't4', hit: 2.55, note: 'Skrudd inn i krysset' }],
    6: [{ id: 't6', hit: 2.5, note: 'Kameraet følger ballen helt inn i nettet' }]
  };
  var POSTER = BASE + 'poster.jpg', CLIP_LEN = 3.04;
  var wrap = null, poster = null, pool = {}, active = null, raf = 0, guard = 0, sound = false;
  // 'video' som standard, 'image' når nettleseren ikke lar oss spille video uten trykk.
  var mode = 'video', modeCbs = [], blobs = {}, imgEl = null, imgUrl = '', imgEnd = 0;
  function setMode(m) {
    if (mode === m) return;
    mode = m;
    if (m === 'image') preloadImages();
    modeCbs.forEach(function (f) { try { f(m); } catch (e) {} });
  }
  function preloadImages() {
    if (!window.fetch || !window.URL || !URL.createObjectURL) return;
    ['intro'].concat(Object.keys(pool)).forEach(function (id) {
      if (blobs[id]) return;
      blobs[id] = 'loading';
      fetch(BASE + id + '.webp').then(function (r) { if (!r.ok) throw 0; return r.blob(); })
        .then(function (b) { blobs[id] = b; }, function () { delete blobs[id]; });
    });
  }
  var nImg = 0;
  function imageSrc(id) {
    if (imgUrl) { try { URL.revokeObjectURL(imgUrl); } catch (e) {} imgUrl = ''; }
    var b = blobs[id];
    // Ny adresse hver gang, så animasjonen starter fra første bilde.
    if (b && b !== 'loading') { imgUrl = URL.createObjectURL(b); return imgUrl; }
    return BASE + id + '.webp?n=' + (++nImg);
  }
  function isBlocked(err) { return err && (err.name === 'NotAllowedError'); }
  try { sound = localStorage.getItem('frispark.sound') === '1'; } catch (e) {}

  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }
  function video(src, attrs) {
    var v = el('video');
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.preload = 'auto'; v.disablePictureInPicture = true;
    for (var k in attrs || {}) v.setAttribute(k, attrs[k]);
    v.src = src;
    return v;
  }

  // Legg klippene i en beholder (scenen i spillet). Alle lastes på forhånd.
  function mount(container) {
    wrap = container; wrap.innerHTML = '';
    poster = el('img', 'clip-poster'); poster.src = POSTER; poster.alt = '';
    wrap.appendChild(poster);
    imgEl = el('img', 'clip-img'); imgEl.alt = ''; imgEl.setAttribute('aria-hidden', 'true');
    wrap.appendChild(imgEl);
    pool = {};
    Object.keys(CLIPS).forEach(function (t) {
      CLIPS[t].forEach(function (c) {
        var v = video(BASE + c.id + '.mp4', { 'aria-hidden': 'true', poster: POSTER });
        v.className = 'clip';
        wrap.appendChild(v); pool[c.id] = v;
      });
    });
    idle();
  }
  function stopLoop() { cancelAnimationFrame(raf); clearTimeout(guard); }
  // Klar til neste skudd: første bilde, ingen video synlig.
  function idle() {
    stopLoop();
    for (var id in pool) { var v = pool[id]; v.pause(); v.classList.remove('on'); }
    if (imgEl) { imgEl.classList.remove('on'); imgEl.onload = imgEl.onerror = null; imgEl.removeAttribute('src'); }
    active = null; imgEnd = 0;
    if (poster) poster.classList.add('on');
  }
  function pick(tier, key) { var l = CLIPS[tier] || []; return l.length ? l[(key >>> 0) % l.length] : null; }

  // Spill klippet for et trinn. cb kalles når utfallet er tydelig; fail kalles hvis video ikke går.
  function play(tier, opt, cb, fail) {
    opt = opt || {};
    var c = pick(tier, opt.key || 0);
    var v = c && pool[c.id];
    if (!v) { if (fail) fail(); else if (cb) cb(); return; }
    stopLoop();
    if (mode === 'image') return playImage(c, opt, cb, fail);
    var fired = false, started = false;
    function hit() { if (fired) return; fired = true; stopLoop(); if (cb) cb(c); }
    function show() {
      for (var id in pool) if (pool[id] !== v) { pool[id].pause(); pool[id].classList.remove('on'); }
      v.classList.add('on'); poster.classList.remove('on'); active = v;
    }
    if (opt.reduce) {
      // Redusert bevegelse: hopp rett til slutten av klippet.
      var end = function () { show(); hit(); };
      try { v.currentTime = Math.max(0, (v.duration || 3) - 0.05); } catch (e) {}
      if (v.readyState >= 2) end(); else { v.addEventListener('seeked', end, { once: true }); guard = setTimeout(end, 1500); }
      return;
    }
    try { v.currentTime = 0; } catch (e) {}
    v.muted = !sound;
    // Vis videoen med en gang (første bilde er likt startbildet). Safari spiller ikke av usynlige videoer.
    show();
    var tick = function () {
      if (v.currentTime > 0.02 && !started) started = true;
      if (v.currentTime >= c.hit || v.ended) return hit();
      raf = requestAnimationFrame(tick);
    };
    var p = v.play();
    var onFail = function () {
      if (started) return hit();
      if (!v.muted) { v.muted = true; v.play().then(function () { raf = requestAnimationFrame(tick); }, onFail); return; }
      // Video er blokkert: spill samme klipp som animert bilde.
      if (!fired && mode === 'video') { stopLoop(); setMode('image'); v.pause(); v.classList.remove('on'); active = null; return playImage(c, opt, cb, fail); }
      stopLoop(); idle(); if (fail) fail(); else hit();
    };
    if (p && p.then) p.then(function () { raf = requestAnimationFrame(tick); }, function (err) { if (isBlocked(err)) { v.muted = true; } onFail(); });
    else raf = requestAnimationFrame(tick);
    // Hvis klippet henger (treg linje), gi opp og bruk reserven.
    guard = setTimeout(function () { if (!started) onFail(); else hit(); }, (c.hit + 3) * 1000);
  }

  // Animert bilde: tiden regnes fra bildet er lastet (da starter animasjonen).
  function playImage(c, opt, cb, fail) {
    var fired = false;
    function hit() { if (fired) return; fired = true; clearTimeout(guard); if (cb) cb(c); }
    if (opt.reduce) { idle(); hit(); return; }
    imgEl.onload = function () {
      imgEl.onload = imgEl.onerror = null;
      for (var id in pool) pool[id].classList.remove('on');
      imgEl.classList.add('on'); poster.classList.remove('on'); active = imgEl;
      imgEnd = Date.now() + CLIP_LEN * 1000;
      clearTimeout(guard); guard = setTimeout(hit, c.hit * 1000);
    };
    imgEl.onerror = function () { imgEl.onload = imgEl.onerror = null; idle(); if (fail) fail(); else hit(); };
    imgEl.src = imageSrc(c.id);
    // Treg linje: vis dommen likevel etter en stund.
    guard = setTimeout(function () { imgEl.onload = imgEl.onerror = null; idle(); if (fail) fail(); else hit(); }, (c.hit + 6) * 1000);
  }

  // Lås opp klippene mens spilleren trykker (iPhone krever et trykk i strømsparing og enkelte nettlesere).
  var primed = {};
  function prime() {
    if (mode === 'image') return;
    for (var id in pool) (function (id, v) {
      if (primed[id] || v === active) return;
      var p; try { p = v.play(); } catch (e) { return; }
      if (p && p.then) p.then(function () { primed[id] = true; if (v !== active) { v.pause(); try { v.currentTime = 0; } catch (e) {} } }, function () {});
    })(id, pool[id]);
    if (introVideo && introVideo.paused && document.body.contains(introVideo)) { var q = introVideo.play(); if (q && q.catch) q.catch(function () {}); }
  }
  ['touchend', 'click', 'keydown'].forEach(function (ev) { document.addEventListener(ev, prime, true); });

  // Forsiden: introklippet går i løkke.
  var introVideo = null;
  function intro(container) {
    container.innerHTML = '';
    var v = video(BASE + 'intro.mp4', { poster: POSTER, 'aria-hidden': 'true' });
    v.className = 'clip on'; v.loop = true; v.autoplay = true; v.setAttribute('autoplay', ''); v.setAttribute('loop', '');
    container.appendChild(v); introVideo = v;
    var toImage = function () {
      if (introVideo !== v || !document.body.contains(v)) return;
      setMode('image');
      var im = el('img', 'clip on'); im.alt = ''; im.setAttribute('aria-hidden', 'true');
      im.src = BASE + 'intro.webp';
      im.onload = function () { if (v.parentNode) v.parentNode.removeChild(v); };
      container.appendChild(im); introVideo = null;
    };
    if (mode === 'image') { toImage(); return v; }
    var p = v.play();
    if (p && p.then) p.then(null, function (err) { if (isBlocked(err)) toImage(); });
    // Noen nettlesere avviser ikke, men starter heller aldri: sjekk etter litt.
    setTimeout(function () { if (introVideo === v && v.paused && v.readyState >= 2) toImage(); }, 2500);
    return v;
  }
  // Kall fn når klippet som spilles er ferdig (eller straks hvis ingen spilles).
  function afterClip(fn) {
    var v = active;
    if (v && v === imgEl) { setTimeout(fn, Math.max(0, imgEnd - Date.now())); return; }
    if (!v || v.ended || v.paused || !wrap || wrap.hidden) { fn(); return; }
    var done = false, t;
    var go = function () { if (done) return; done = true; clearTimeout(t); v.removeEventListener('ended', go); fn(); };
    v.addEventListener('ended', go);
    t = setTimeout(go, Math.max(0, ((v.duration || 3.1) - v.currentTime) * 1000) + 1500);
  }
  function setSound(on) {
    sound = !!on;
    try { localStorage.setItem('frispark.sound', sound ? '1' : '0'); } catch (e) {}
    if (active && active !== imgEl) active.muted = !sound;
  }

  root.FrisparkClips = { CLIPS: CLIPS, mount: mount, idle: idle, play: play, intro: intro, afterClip: afterClip, prime: prime, mode: function () { return mode; }, onMode: function (f) { modeCbs.push(f); }, setSound: setSound, sound: function () { return sound; } };
})(window);
