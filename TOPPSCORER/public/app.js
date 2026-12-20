'use strict';
(function () {
  var QTIME = 25;
  var LEVELS = [
    { at: 0, name: 'Grusbanen' },
    { at: 100, name: 'Bydelsserien' },
    { at: 250, name: 'Eliteserien' },
    { at: 450, name: 'Premier League' },
    { at: 700, name: 'Champions League' },
    { at: 1000, name: 'VM-finalen' }
  ];
  var MAXPTS = 1000;
  var $ = function (id) { return document.getElementById(id); };
  var store = load();
  var daily, day, answers, idx, total, timer, started, remaining, busy, lastLevel = -1;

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

  // ---------- Scene ----------
  // Alt tegnes i skjermens egne mål, slik at spilleren alltid er synlig.
  function lightG(lit) {
    var c = lit ? '#FFF6B0' : '#9AA7AE';
    return '<rect x="-2" y="-46" width="4" height="46" fill="#5C6B73"/><rect x="-14" y="-56" width="28" height="12" rx="2" fill="#37454D"/><circle cx="-8" cy="-50" r="3" fill="' + c + '"/><circle cx="0" cy="-50" r="3" fill="' + c + '"/><circle cx="8" cy="-50" r="3" fill="' + c + '"/>';
  }
  var THEMES = [
    { sky: '#BFE3F5', back: '#9CC0D2', hill: '#B8935A', deco: [[.30, '<path d="M0 0V-34h42V0" fill="none" stroke="#fff" stroke-width="3"/><path d="M6-34V-4M14-34V-4M22-34V-4M30-34V-4M38-34V-4M0-26h42M0-18h42M0-10h42" stroke="#fff" stroke-width="1" opacity=".45"/>']] },
    { sky: '#BFE3F5', back: '#8FB5C9', hill: '#4E9A55', deco: [[.70, '<rect x="0" y="-26" width="46" height="26" fill="#F4F1E8"/><path d="M-5-26L23-46 51-26z" fill="#C93A27"/><rect x="18" y="-18" width="10" height="18" fill="#14382A"/>']] },
    { sky: '#BFE3F5', back: '#8FB5C9', hill: '#3E8F4F', deco: [[.14, lightG(0)], [.90, lightG(0)]] },
    { sky: '#C9D3DC', back: '#A5B1BD', hill: '#2F7A45', deco: [[.78, '<rect x="-60" y="-52" width="130" height="10" fill="#7B8793"/><rect x="-60" y="-42" width="130" height="10" fill="#8F9AA6"/><rect x="-60" y="-32" width="130" height="10" fill="#7B8793"/><rect x="-60" y="-22" width="130" height="22" fill="#5C6B73"/>'], [.12, lightG(0)]] },
    { sky: '#14214F', back: '#1F3166', hill: '#2A6B40', stars: true, deco: [[.12, lightG(1)], [.90, lightG(1)]] },
    { sky: '#F6C9A0', back: '#D9A98A', hill: '#2F7A45', confetti: true, deco: [[.88, '<path d="M-9-40h18l-3 16h-12z" fill="#F5C518"/><rect x="-1" y="-24" width="2" height="12" fill="#F5C518"/><rect x="-6" y="-12" width="12" height="4" fill="#F5C518"/>']] }
  ];
  function sceneDims() { var el = $('scene'); return { W: Math.max(el.clientWidth, 200), H: Math.max(el.clientHeight, 140) }; }
  function slopeY(x, W, H) { return H * 0.58 - H * 0.42 * (x / W); }
  function pathPoint(t, W, H) { var x = W * (0.12 + 0.72 * t); return { x: x, y: slopeY(x, W, H) + 2 }; }
  function playerSvg() {
    return '<g class="body"><circle cx="0" cy="-30" r="7" fill="#F1C9A5"/><path d="M-7-33a7 7 0 0 1 14 0z" fill="#2B1B10"/><rect x="-8" y="-23" width="16" height="15" rx="4" fill="#C93A27"/><rect x="-8" y="-17" width="16" height="2" fill="#fff"/><rect x="-6" y="-9" width="5" height="9" fill="#fff"/><rect x="1" y="-9" width="5" height="9" fill="#fff"/><rect x="-6" y="-3" width="5" height="3" fill="#14382A"/><rect x="1" y="-3" width="5" height="3" fill="#14382A"/></g><circle cx="15" cy="-4" r="5" fill="#fff" stroke="#14382A" stroke-width="1.5"/>';
  }
  function renderScene(points, animate) {
    var d = sceneDims(), W = d.W, H = d.H, u = Math.min(Math.max(H / 430, 0.7), 1.25);
    var li = levelIndex(points), th = THEMES[li];
    var t = Math.min(points / MAXPTS, 1);
    var pp = pathPoint(t, W, H);
    var el = $('scene');
    function tf(p) { return 'translate(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px) scale(' + u.toFixed(2) + ')'; }
    if (li !== lastLevel) {
      var prev = pathPoint(Math.min((window.__prevPoints || 0) / MAXPTS, 1), W, H);
      el.style.background = th.sky;
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true"><rect width="' + W + '" height="' + H + '" fill="' + th.sky + '"/>';
      if (th.stars) for (var i = 0; i < 24; i++) svg += '<circle cx="' + (((i * 7919) % 101) / 101 * W).toFixed(0) + '" cy="' + (8 + ((i * 104729) % 97) / 97 * H * 0.45).toFixed(0) + '" r="1.6" fill="#fff"/>';
      svg += '<path d="M0 ' + (H * .55) + 'L' + (W * .2) + ' ' + (H * .30) + ' ' + (W * .36) + ' ' + (H * .46) + ' ' + (W * .6) + ' ' + (H * .20) + ' ' + (W * .82) + ' ' + (H * .42) + ' ' + W + ' ' + (H * .28) + 'V' + H + 'H0z" fill="' + th.back + '"/>';
      svg += '<path d="M0 ' + H + 'V' + slopeY(0, W, H) + 'L' + W + ' ' + slopeY(W, W, H) + 'V' + H + 'z" fill="' + th.hill + '"/>';
      svg += '<path d="M' + (W * .1) + ' ' + (slopeY(W * .1, W, H) + 6) + 'L' + (W * .9) + ' ' + (slopeY(W * .9, W, H) + 6) + '" stroke="#fff" stroke-width="2" stroke-dasharray="7 6" opacity=".7" fill="none"/>';
      th.deco.forEach(function (dd) { var x = W * dd[0]; svg += '<g transform="translate(' + x.toFixed(1) + ' ' + slopeY(x, W, H).toFixed(1) + ') scale(' + u.toFixed(2) + ')">' + dd[1] + '</g>'; });
      if (th.confetti) { var cc = ['#C93A27', '#F5C518', '#1E4FA8', '#fff']; for (var k = 0; k < 34; k++) { var cx = (k * 61) % W, cy = 6 + (k * 37) % (H * 0.5); svg += '<rect x="' + cx + '" y="' + cy + '" width="6" height="3" fill="' + cc[k % 4] + '" transform="rotate(' + (k * 40) + ' ' + cx + ' ' + cy + ')"/>'; } }
      svg += '<g id="player" style="transform:' + tf(prev) + '">' + playerSvg() + '</g></svg>';
      el.innerHTML = svg;
      lastLevel = li;
      void el.offsetWidth;
    }
    var pl = $('player');
    if (animate) { pl.classList.add('walk'); setTimeout(function () { pl.classList.remove('walk'); }, 1200); }
    pl.style.transform = tf(pp);
    window.__prevPoints = points;
  }
  var rzt, lastW = 0, lastH = 0;
  function rescene() {
    if ($('top').hidden) return;
    var el = $('scene');
    if (Math.abs(el.clientWidth - lastW) < 3 && Math.abs(el.clientHeight - lastH) < 3) return;
    lastW = el.clientWidth; lastH = el.clientHeight;
    var p = window.__prevPoints || 0; lastLevel = -1; window.__prevPoints = p;
    renderScene(p, false);
  }
  if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(rzt); rzt = setTimeout(rescene, 80); }).observe($('scene'));
  else window.addEventListener('resize', function () { clearTimeout(rzt); rzt = setTimeout(rescene, 150); });

  // ---------- Flow ----------
  function dayRec() { return store.days[daily.date] || (store.days[daily.date] = { answers: [], finished: false }); }
  function setDots() {
    var h = '';
    for (var i = 0; i < 5; i++) h += '<i class="' + (i < answers.length ? 'done' : (i === idx ? 'now' : '')) + '"></i>';
    $('dots').innerHTML = h;
  }
  function setPts() { $('pts').textContent = total; }

  function begin() {
    api('/api/daily').then(function (d) {
      daily = d;
      var rec = dayRec();
      answers = rec.answers; idx = answers.length;
      total = answers.reduce(function (s, a) { return s + a.points; }, 0);
      $('introDay').textContent = 'Dag ' + d.day + '. Fem nye spørsmål i dag.';
      var t = '';
      d.tiers.forEach(function (x) { t += '<div class="trow"><span>' + x.name + '</span><b>+' + x.points + '</b></div>'; });
      $('introTiers').innerHTML = t;
      if (rec.finished) showFinal();
      else if (idx > 0) { $('intro').hidden = true; enterGame(); }
    }).catch(function () { $('introDay').textContent = 'Fikk ikke kontakt med serveren. Prøv igjen.'; });
  }
  function enterGame() {
    $('top').hidden = false; $('qcard').hidden = false;
    renderScene(total, false);
    nextQuestion();
  }
  function nextQuestion() {
    $('sheet').hidden = true; $('bubble').hidden = true;
    if (idx >= 5) return finish();
    var q = daily.questions[idx];
    busy = false; started = false; remaining = QTIME;
    $('qtext').textContent = q.text; $('qhint').textContent = q.hint;
    $('answer').value = ''; $('answer').disabled = false; $('go').disabled = true;
    $('tmsg').textContent = 'Klokka starter straks'; $('tmsg').hidden = false;
    $('bar').style.width = '100%'; $('bar').parentNode.classList.remove('low'); $('secs').textContent = QTIME;
    setDots(); setPts();
    clearInterval(timer);
    window.__idleStart = setTimeout(startClock, 8000);
    setTimeout(function () { $('answer').focus(); }, 50);
  }
  function startClock() {
    if (started || busy) return;
    started = true; clearTimeout(window.__idleStart);
    $('tmsg').hidden = true;
    var end = Date.now() + QTIME * 1000;
    timer = setInterval(function () {
      var left = Math.max(0, (end - Date.now()) / 1000);
      remaining = left;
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
  $('form').addEventListener('submit', function (e) { e.preventDefault(); submit(false); });

  function submit(timeout) {
    if (busy) return;
    var text = $('answer').value.trim();
    if (!text && !timeout) return;
    busy = true; clearInterval(timer); clearTimeout(window.__idleStart);
    $('answer').blur(); $('answer').disabled = true; $('go').disabled = true;
    var q = daily.questions[idx];
    if (!text) { return result(q, text, { valid: false }, true); }
    api('/api/answer', { qid: q.id, answer: text, playerId: store.playerId }).then(function (r) {
      if (r._status === 409) r = { valid: false, dup: true };
      result(q, text, r, false);
    }).catch(function () { busy = false; $('answer').disabled = false; $('go').disabled = false; $('tmsg').hidden = false; $('tmsg').textContent = 'Fikk ikke kontakt med serveren. Prøv Gå igjen.'; });
  }
  function result(q, text, r, empty) {
    var rec = dayRec();
    var item = r.valid ? { qid: q.id, text: q.text, answer: r.name, tier: r.tier, tierName: r.tierName, points: r.points, valid: true } : { qid: q.id, text: q.text, answer: text, tier: 0, tierName: '', points: 0, valid: false };
    answers.push(item); rec.answers = answers; persist();
    total += item.points; setPts(); setDots();
    var b = $('bubble');
    b.className = 'bubble' + (r.valid ? (r.tier === 6 ? ' top6' : '') : ' bad');
    b.textContent = r.valid ? (r.name + ', +' + r.points) : (empty ? 'Tiden gikk ut' : 'Ukjent svar');
    b.style.top = ($('scene').offsetTop + 16) + 'px';
    b.hidden = false;
    renderScene(total, r.valid);
    showSheet(item, r, text);
  }
  function showSheet(item, r, text) {
    var s = $('sheet');
    var last = idx >= 4;
    var go = '<button class="btn" id="next">' + (last ? 'Se hvor høyt du kom' : 'Videre') + '</button>';
    if (item.valid) {
      var others = r.others === 0 ? 'Ingen andre har hatt dette svaret i dag.' : (r.others === 1 ? '1 annen har hatt dette svaret i dag.' : r.others.toLocaleString('nb-NO') + ' andre har hatt dette svaret i dag.');
      var sc = '';
      daily.tiers.forEach(function (t) { sc += '<span class="' + (t.tier === r.tier ? 'on' : '') + '">' + t.points + '</span>'; });
      s.innerHTML = '<div class="row"><span class="who">' + esc(item.answer) + '</span><span class="who">Poengtrinn ' + r.tier + ' av 6</span></div><div class="row"><span class="tier">' + esc(r.tierName) + '</span><span class="plus">+' + r.points + '</span></div><div class="scale">' + sc + '</div><div class="track"><b style="left:' + ((r.tier - 0.5) / 6 * 100) + '%"></b></div><p class="others">' + others + '</p>' + go;
    } else {
      s.innerHTML = '<div class="row"><span class="tier">' + (text ? 'Ukjent svar' : 'Tiden gikk ut') + '</span><span class="plus">+0</span></div><p class="others">' + (text ? 'Vi fant ikke «' + esc(text) + '» blant svarene våre. Sjekk stavemåten, eller meld det inn hvis det burde telle.' : 'Du rakk ikke å svare på denne.') + '</p>' + (text ? '<button class="btn sec" id="rep">Dette burde telle</button>' : '') + go;
      var rep = s.querySelector('#rep');
      if (rep) rep.onclick = function () { api('/api/report', { qid: item.qid, answer: text }); rep.textContent = 'Takk, vi ser på det'; rep.disabled = true; };
    }
    s.hidden = false;
    s.querySelector('#next').onclick = function () { idx++; nextQuestion(); };
  }
  function finish() {
    $('sheet').hidden = true;
    api('/api/finish', { playerId: store.playerId }).then(function (f) {
      var rec = dayRec(); rec.finished = true; rec.result = f; persist();
      showFinal();
    }).catch(function () { var rec = dayRec(); rec.finished = true; rec.result = { total: total, avg: null, better: null }; persist(); showFinal(); });
  }
  function showFinal() {
    var rec = dayRec(); var f = rec.result || { total: 0 };
    answers = rec.answers; total = answers.reduce(function (s, a) { return s + a.points; }, 0);
    var lv = LEVELS[levelIndex(total)];
    var rows = '';
    answers.forEach(function (a) { rows += '<div class="r"><span><b>' + esc(a.answer) + '</b></span><em>' + (a.valid ? esc(a.tierName) + ' +' + a.points : '0') + '</em></div>'; });
    var sub = 'Du kom til ' + lv.name + '.';
    if (f.avg != null && f.players > 1) sub += ' Snittet i dag er ' + f.avg + ' poeng' + (f.better != null ? ', og du slo ' + f.better + ' % av spillerne.' : '.');
    else sub += ' Du er blant de første som har spilt i dag.';
    var fin = $('final');
    fin.innerHTML = '<p class="lead">Dag ' + daily.day + '</p><div class="big">' + total + '</div><div class="lead">poeng</div><p class="fin-sub">' + sub + '</p><div class="res">' + rows + '</div><div class="final-btns"><button class="btn" id="share">Del resultatet</button></div><p class="note">Nye spørsmål i morgen.</p>';
    fin.hidden = false; $('intro').hidden = true;
    $('share').onclick = function () {
      var tiers = answers.map(function (a) { return a.valid ? a.tierName : 'Bom'; }).join(', ');
      var txt = 'Toppscorer dag ' + daily.day + ': ' + total + ' poeng (' + lv.name + ')\n' + tiers + '\n' + location.origin;
      if (navigator.share) navigator.share({ text: txt }).catch(function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { $('share').textContent = 'Kopiert'; });
    };
  }

  $('start').onclick = function () { $('intro').hidden = true; enterGame(); };
  $('howto').onclick = function () { var t = $('introTiers'); t.hidden = !t.hidden; };
  begin();
})();
