'use strict';
(function () {
  var QTIME = 25;
  var LEVELS = [
    { at: 0, name: 'Grusbanen' }, { at: 100, name: 'Bydelsserien' }, { at: 250, name: 'Eliteserien' },
    { at: 450, name: 'Premier League' }, { at: 700, name: 'Champions League' }, { at: 1000, name: 'VM-finalen' }
  ];
  var PIPC = ['', '#6f6a76', '#8a8590', '#4dabf7', '#51cf66', '#ffd43b', '#f26a2e'];
  var LABEL = ['', 'Redning!', 'Stang ut!', 'Mål!', 'Mål!', 'Mål!', 'Perfekt!'];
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

  // ---------- Scene: bak skytteren, mot mål (tegnes av shot.js) ----------
  // Videoklippene (clips.js) er hovedvisningen. SVG-motoren (shot.js) ligger under som reserve.
  var FS = window.FrisparkShot, FC = window.FrisparkClips;
  function drawStatic() { FS.mount($('scene')); }
  function showIdle() { $('clips').hidden = false; FC.idle(); drawStatic(); }
  function syncSnd() { var on = FC.sound(); $('snd').setAttribute('aria-pressed', on ? 'true' : 'false'); $('snd').setAttribute('aria-label', on ? 'Slå av lyd' : 'Slå på lyd'); }
  $('snd').onclick = function () { FC.setSound(!FC.sound()); syncSnd(); };
  syncSnd();
  FC.mount($('clips'));
  var lastW = 0, lastH = 0, rzt;
  function rescene() {
    if ($('stage').hidden || animating) return;
    var el = $('scene');
    if (Math.abs(el.clientWidth - lastW) < 3 && Math.abs(el.clientHeight - lastH) < 3) return;
    lastW = el.clientWidth; lastH = el.clientHeight; drawStatic();
  }
  if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(rzt); rzt = setTimeout(rescene, 80); }).observe($('scene'));

  // Side og variant følger svaret, så samme svar gir samme skudd.
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function playShot(tier, cb, key) {
    animating = true;
    var h = hash(String(key || '') + ':' + tier);
    var done = function () { animating = false; if (cb) cb(); };
    if (!tier) { done(); return; }
    FC.play(tier, { key: h >>> 3, reduce: reduce }, done, function () {
      // Reserve hvis videoen ikke kan spilles: den tegnede animasjonen.
      $('clips').hidden = true;
      FS.play(tier, { side: h & 1 ? 1 : -1, variant: tier === 2 && (h & 6) === 6 ? 'bar' : '', reduce: reduce }, done);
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
  function drawIntro() { FC.intro($('introScene')); }
  function enterGame() {
    $('introScene').innerHTML = '';
    ['hud', 'qcard', 'stage', 'dock'].forEach(function (id) { $(id).hidden = false; });
    lastW = 0; lastH = 0;
    showIdle();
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
    setHud(); showIdle();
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
      playShot(item.tier, show, item.qid + '|' + item.answer);
    };
    function show() {
      setHud();
      var v = $('verdict');
      v.className = 'verdict' + (item.tier >= 5 ? ' top' : '') + (item.tier <= 2 ? ' bad' : '');
      v.innerHTML = '<b>' + (item.valid ? LABEL[item.tier] : (empty ? 'Tiden gikk ut' : 'Over mål!')) + '</b><span>+' + item.points + '</span>';
      v.hidden = false;
      FC.afterClip(function () { setTimeout(function () { showPanel(item, r, text); }, reduce ? 0 : 400); });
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
      var txt = 'Frispark dag ' + daily.day + ': ' + total + ' poeng (' + lv.name + ')\n' + shots + '\n' + location.origin;
      if (navigator.share) navigator.share({ text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { $('share').textContent = 'Kopiert'; });
    };
  }
  $('start').onclick = function () { $('intro').hidden = true; enterGame(); };
  $('leaguesBtn').onclick = function () { window.TopLeagues.open(); };
  $('howto').onclick = function () { var t = $('introTiers'); t.hidden = !t.hidden; };
  window.Toppscorer = { play: function (t, cb, key) { showIdle(); playShot(t, cb, key); }, draw: showIdle };
  begin();
})();
