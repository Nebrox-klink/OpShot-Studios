(function () {
  'use strict';
  // Ligaer og cuper. Egen skjerm over resten av spillet. Bruker samme spiller-id som selve spillet.
  var COLORS = ['#f26a2e', '#4dabf7', '#51cf66', '#ffd43b', '#ff6b6b', '#b197fc', '#f4f2f0', '#20c997'];
  var SHAPES = [
    'M10 6h44v28c0 16-11 26-22 31C21 60 10 50 10 34z',
    'M32 6a28 28 0 1 1 0 56a28 28 0 1 1 0-56z',
    'M32 4l26 15v30L32 64 6 49V19z',
    'M16 6h32l12 12v30L48 60H16L4 48V18z'
  ];
  var SYMBOLS = [
    '<polygon points="32,16 37.5,28 50.5,29.5 40.8,38.3 43.5,51 32,44.5 20.5,51 23.2,38.3 13.5,29.5 26.5,28"/>',
    '<polygon points="36,14 20,38 30,38 26,56 44,30 34,30"/>',
    '<circle cx="32" cy="34" r="14" fill="none" stroke-width="3"/><polygon points="32,26 38,30.5 35.7,37.5 28.3,37.5 26,30.5"/>',
    '<path d="M16 28L32 17l16 11v9L32 26 16 37zM16 44l16-11 16 11v9L32 42 16 53z"/>',
    '<rect x="19" y="16" width="7" height="36"/><rect x="28.5" y="16" width="7" height="36"/><rect x="38" y="16" width="7" height="36"/>',
    '<path d="M18 50L42 18l7 6-24 32z"/>',
    '<path d="M42 18A17 17 0 1 0 42 50A13 13 0 1 1 42 18z"/>',
    '<path d="M28 16h8v12h12v8H36v16h-8V36H16v-8h12z"/>'
  ];
  var root = document.getElementById('app') || document.body;
  var el = document.createElement('section');
  el.id = 'lg'; el.className = 'screen lg'; el.hidden = true;
  root.appendChild(el);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pid() { try { return JSON.parse(localStorage.getItem('toppscorer.v1')).playerId || ''; } catch (e) { return ''; } }
  function get(path) { return fetch(path).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); }); }
  function post(path, body) {
    body.playerId = pid();
    return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().then(function (j) { j._status = r.status; return j; }); });
  }
  var uid = 0;
  function crest(e, size) {
    e = e || { shape: 0, color: 0, symbol: 0, color2: 6 };
    size = size || 40;
    return '<svg class="crest" width="' + size + '" height="' + size + '" viewBox="0 0 64 70" aria-hidden="true"><path d="' + SHAPES[e.shape] + '" fill="' + COLORS[e.color] + '" stroke="#0e0d10" stroke-width="3"/><g fill="' + COLORS[e.color2] + '" stroke="' + COLORS[e.color2] + '" stroke-width="0">' + SYMBOLS[e.symbol] + '</g></svg>';
  }
  var META = null;
  function meta() { return META ? Promise.resolve(META) : get('/api/leagues/meta').then(function (m) { META = m; return m; }); }
  function inviteLink(code) { return location.origin + '/?join=' + code; }
  function copy(text, btn, done) {
    function ok() { if (btn) { var o = btn.textContent; btn.textContent = done || 'Kopiert'; setTimeout(function () { btn.textContent = o; }, 1600); } }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, ok); else ok();
  }
  function shell(title, body, back) {
    el.innerHTML = '<div class="lgwrap"><div class="lgtop"><button class="lgback" id="lgBack" aria-label="Tilbake"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><h3>' + esc(title) + '</h3></div>' + body + '</div>';
    el.querySelector('#lgBack').onclick = back || close;
    el.scrollTop = 0;
    var UI = window.FrisparkUI;
    if (UI) { var w = el.querySelector('.lgwrap'); UI.stagger([].slice.call(w.children).concat([].slice.call(w.querySelectorAll('.trow,.tbl tr'))), { gap: 0.03, y: 8 }); }
  }
  function open() { el.hidden = false; showList(); }
  function close() { el.hidden = true; }

  // ---------- Liste ----------
  function showList() {
    shell('Ligaer og cuper', '<p class="lgmuted">Laster ...</p>');
    get('/api/leagues?playerId=' + encodeURIComponent(pid())).then(function (d) {
      var rows = (d.leagues || []).map(function (l) {
        var sub = l.type === 'league'
          ? 'Liga, ' + esc(l.country) + ', kampdag ' + l.matchday + ' av ' + 38
          : l.finished ? (l.winner ? 'Cup ferdig, vinner: ' + esc(l.winner.name) : 'Cup ferdig') : 'Cup, ' + l.daysLeft + ' dager igjen';
        var stat = l.type === 'league' ? (l.pos ? l.pos + '. plass, ' + l.pts + ' p' : '') : (l.pos ? l.pos + '. plass, ' + l.score + ' p' : '');
        return '<button class="lgrow" data-c="' + l.code + '">' + crest(l.team.emblem, 44) + '<span><b>' + esc(l.name) + '</b><small>' + sub + '</small><small>' + esc(l.team.name) + (stat ? ' &middot; ' + stat : '') + '</small></span><i>&rsaquo;</i></button>';
      }).join('');
      shell('Ligaer og cuper',
        (rows || '<p class="lgmuted">Du er ikke med i noen liga eller cup ennå. Lag en selv, eller skriv inn en kode du har fått.</p>') +
        '<div class="lgbtns"><button class="btn" id="mkLeague">Opprett liga</button><button class="btn sec" id="mkCup">Opprett cup</button></div>' +
        '<form class="lgjoin" id="joinForm"><input id="joinCode" maxlength="9" placeholder="Skriv inn kode" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn sec" type="submit">Bli med</button></form>' +
        '<p class="lgnote">En liga går over 38 dager før ny sesong. Hver dag er en kamp: høyest score får 3 poeng, nest høyest 1, resten 0. Dagen du ikke spiller gir 0. En cup går over 3, 7 eller 14 dager, og den med flest poeng til sammen vinner.</p>');
      Array.prototype.forEach.call(el.querySelectorAll('.lgrow'), function (b) { b.onclick = function () { showDetail(b.getAttribute('data-c')); }; });
      el.querySelector('#mkLeague').onclick = function () { showCreate('league'); };
      el.querySelector('#mkCup').onclick = function () { showCreate('cup'); };
      el.querySelector('#joinForm').onsubmit = function (e) { e.preventDefault(); var c = el.querySelector('#joinCode').value.trim(); if (c) showDetail(c); };
    }).catch(function () { shell('Ligaer og cuper', '<p class="lgmuted">Fikk ikke kontakt med serveren.</p>'); });
  }

  // ---------- Lag og emblem ----------
  function emblemPicker(st) {
    function sw(arr, key) {
      return arr.map(function (c, i) { return '<button type="button" class="sw' + (st[key] === i ? ' on' : '') + '" data-k="' + key + '" data-i="' + i + '" style="background:' + c + '" aria-label="Farge ' + (i + 1) + '"></button>'; }).join('');
    }
    var shapes = SHAPES.map(function (p, i) { return '<button type="button" class="opt' + (st.shape === i ? ' on' : '') + '" data-k="shape" data-i="' + i + '" aria-label="Form ' + (i + 1) + '"><svg width="30" height="32" viewBox="0 0 64 70"><path d="' + p + '" fill="#6f6a76"/></svg></button>'; }).join('');
    var syms = SYMBOLS.map(function (p, i) { return '<button type="button" class="opt' + (st.symbol === i ? ' on' : '') + '" data-k="symbol" data-i="' + i + '" aria-label="Symbol ' + (i + 1) + '"><svg width="30" height="32" viewBox="0 0 64 70" fill="#f4f2f0" stroke="#f4f2f0" stroke-width="0">' + p + '</svg></button>'; }).join('');
    return '<div class="emb"><div class="embPrev" id="embPrev">' + crest(st, 84) + '</div><div class="embOpts"><label>Form</label><div class="row">' + shapes + '</div><label>Farge</label><div class="row">' + sw(COLORS, 'color') + '</div><label>Symbol</label><div class="row">' + syms + '</div><label>Symbolfarge</label><div class="row">' + sw(COLORS, 'color2') + '</div></div></div>';
  }
  function bindPicker(st) {
    Array.prototype.forEach.call(el.querySelectorAll('[data-k]'), function (b) {
      b.onclick = function () {
        st[b.getAttribute('data-k')] = Number(b.getAttribute('data-i'));
        el.querySelector('#embPrev').innerHTML = crest(st, 84);
        Array.prototype.forEach.call(el.querySelectorAll('[data-k="' + b.getAttribute('data-k') + '"]'), function (x) { x.classList.toggle('on', x === b); });
      };
    });
  }
  function randEmblem() { return { shape: Math.floor(Math.random() * 4), color: Math.floor(Math.random() * 8), symbol: Math.floor(Math.random() * 8), color2: 6 }; }

  // ---------- Opprett ----------
  function showCreate(type) {
    meta().then(function (m) {
      var st = randEmblem(); if (st.color === 6) st.color = 0;
      var days = 7;
      var isCup = type === 'cup';
      shell(isCup ? 'Ny cup' : 'Ny liga',
        '<form id="cf" class="lgform"><label>' + (isCup ? 'Navn på cupen' : 'Navn på ligaen') + '</label><input id="cName" maxlength="28" placeholder="' + (isCup ? 'Julecupen' : 'Kontorligaen') + '" autocomplete="off">' +
        '<label>Land</label><select id="cCountry">' + m.countries.map(function (c) { return '<option' + (c === 'Norge' ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select>' +
        (isCup ? '<label>Varighet</label><div class="row" id="cDays">' + m.cupDays.map(function (d) { return '<button type="button" class="chipb' + (d === days ? ' on' : '') + '" data-d="' + d + '">' + d + ' dager</button>'; }).join('') + '</div>' : '') +
        '<h4>Ditt lag</h4><label>Lagnavn</label><input id="cTeam" maxlength="22" placeholder="F.eks. Bergen Rovers" autocomplete="off">' + emblemPicker(st) +
        '<p class="lgerr" id="cErr" hidden></p><button class="btn" type="submit">' + (isCup ? 'Opprett cup' : 'Opprett liga') + '</button></form>', showList);
      bindPicker(st);
      Array.prototype.forEach.call(el.querySelectorAll('#cDays .chipb'), function (b) {
        b.onclick = function () { days = Number(b.getAttribute('data-d')); Array.prototype.forEach.call(el.querySelectorAll('#cDays .chipb'), function (x) { x.classList.toggle('on', x === b); }); };
      });
      el.querySelector('#cf').onsubmit = function (e) {
        e.preventDefault();
        var btn = el.querySelector('button[type=submit]'); btn.disabled = true;
        post('/api/league/create', { type: type, name: el.querySelector('#cName').value, country: el.querySelector('#cCountry').value, days: days, team: { name: el.querySelector('#cTeam').value, emblem: st } }).then(function (r) {
          if (r.error) { var er = el.querySelector('#cErr'); er.textContent = r.error; er.hidden = false; btn.disabled = false; return; }
          showDetail(r.code);
        });
      };
    });
  }

  // ---------- Detaljer / bli med ----------
  function showDetail(code) {
    shell('Laster', '<p class="lgmuted">Laster ...</p>', showList);
    get('/api/league?code=' + encodeURIComponent(code) + '&playerId=' + encodeURIComponent(pid())).then(function (v) {
      if (v.error) { shell('Fant ikke', '<p class="lgmuted">' + esc(v.error) + '</p><button class="btn sec" id="x">Tilbake</button>', showList); el.querySelector('#x').onclick = showList; return; }
      if (!v.isMember) return showJoin(v);
      renderDetail(v);
    }).catch(function () { shell('Feil', '<p class="lgmuted">Fikk ikke kontakt med serveren.</p>', showList); });
  }
  function renderDetail(v) {
    var isCup = v.type === 'cup';
    var link = inviteLink(v.code);
    var status;
    if (!isCup) status = 'Sesong ' + v.season + ', kampdag ' + v.matchday + ' av ' + v.seasonLength;
    else if (v.finished) status = 'Cupen er ferdig';
    else status = 'Dag ' + v.day + ' av ' + v.days + ', ' + (v.daysLeft ? v.daysLeft + ' dager igjen' : 'siste dag');
    var banner = '';
    if (isCup && v.finished && v.winner) banner = '<div class="lgwin">' + crest(v.winner.emblem, 54) + '<span><small>Vinner</small><b>' + esc(v.winner.name) + '</b></span></div>';
    if (!isCup && v.previous) banner = '<div class="lgwin">' + crest(v.previous.champion.emblem, 54) + '<span><small>Mester forrige sesong</small><b>' + esc(v.previous.champion.name) + '</b></span></div>';
    var head = isCup ? '<tr><th>#</th><th class="l">Lag</th><th>Spilt</th><th>Beste</th><th>Sum</th></tr>' : '<tr><th>#</th><th class="l">Lag</th><th>K</th><th>V</th><th>U</th><th>T</th><th>P</th></tr>';
    var trs = v.table.map(function (r) {
      var cells = isCup ? '<td>' + r.played + '</td><td>' + r.best + '</td><td><b>' + r.score + '</b></td>' : '<td>' + (r.w + r.d + r.l) + '</td><td>' + r.w + '</td><td>' + r.d + '</td><td>' + r.l + '</td><td><b>' + r.pts + '</b></td>';
      return '<tr class="' + (r.me ? 'me' : '') + '"><td>' + r.pos + '</td><td class="l"><span class="tm">' + crest(r.team.emblem, 26) + '<span>' + esc(r.team.name) + '</span></span></td>' + cells + '</tr>';
    }).join('');
    var todays = v.todayRows.map(function (r) {
      return '<div class="trow' + (r.me ? ' me' : '') + '"><span class="tm">' + crest(r.team.emblem, 24) + '<span>' + esc(r.team.name) + '</span></span><em>' + (r.score === null ? 'ikke spilt' : r.score + ' p') + '</em></div>';
    }).join('');
    shell(v.name,
      '<div class="lgtags"><span class="tag">' + (isCup ? 'Cup' : 'Liga') + '</span><span class="tag">' + esc(v.country) + '</span><span class="tag">' + v.members + ' lag</span></div>' +
      '<p class="lgstatus">' + status + '</p>' + banner +
      '<div class="lginv"><small>Invitasjonskode</small><div class="code">' + esc(v.code) + '</div><div class="lgbtns2"><button class="btn sec" id="cpLink">Kopier lenke</button><button class="btn sec" id="cpCode">Kopier kode</button></div></div>' +
      '<h4>' + (isCup ? 'Stilling' : 'Tabell') + '</h4><div class="tbl"><table>' + head + trs + '</table></div>' +
      (isCup ? '<p class="lgnote">Flest poeng til sammen vinner. Dager du ikke spiller gir 0. Lik sum avgjøres av beste enkeltdag.</p>' : '<p class="lgnote">K = kamper, V = seier (3 p), U = uavgjort (1 p), T = tap (0 p). Dag du ikke har spilt telles som tap. Dagens kamp er foreløpig til dagen er over.</p>') +
      '<h4>Dagens kamp</h4><div class="today">' + todays + '</div>' +
      '<button class="link lgleave" id="leave">Forlat ' + (isCup ? 'cupen' : 'ligaen') + '</button>', showList);
    el.querySelector('#cpLink').onclick = function () {
      var t = 'Bli med i ' + v.name + ' på Frispark: ' + link;
      if (navigator.share) navigator.share({ title: v.name, text: 'Bli med i ' + v.name + ' på Frispark', url: link }).catch(function () {});
      else copy(link, el.querySelector('#cpLink'));
      void t;
    };
    el.querySelector('#cpCode').onclick = function () { copy(v.code, el.querySelector('#cpCode')); };
    el.querySelector('#leave').onclick = function () {
      if (!confirm('Vil du forlate ' + v.name + '? Laget og poengene dine fjernes.')) return;
      post('/api/league/leave', { code: v.code }).then(showList);
    };
  }
  function showJoin(v) {
    var st = randEmblem(); if (st.color === 6) st.color = 1;
    var isCup = v.type === 'cup';
    var closed = isCup && v.finished;
    shell('Bli med',
      '<div class="lgwin big">' + '<span><small>' + (isCup ? 'Cup' : 'Liga') + ' &middot; ' + esc(v.country) + '</small><b>' + esc(v.name) + '</b><small>' + v.members + ' lag' + (isCup ? ', ' + v.days + ' dager' : '') + '</small></span></div>' +
      (closed ? '<p class="lgmuted">Denne cupen er ferdig.</p>' :
        '<form id="jf" class="lgform"><h4>Ditt lag</h4><label>Lagnavn</label><input id="jTeam" maxlength="22" placeholder="F.eks. Bergen Rovers" autocomplete="off">' + emblemPicker(st) + '<p class="lgerr" id="jErr" hidden></p><button class="btn" type="submit">Bli med</button></form>'), showList);
    if (closed) return;
    bindPicker(st);
    el.querySelector('#jf').onsubmit = function (e) {
      e.preventDefault();
      var btn = el.querySelector('button[type=submit]'); btn.disabled = true;
      post('/api/league/join', { code: v.code, team: { name: el.querySelector('#jTeam').value, emblem: st } }).then(function (r) {
        if (r.error) { var er = el.querySelector('#jErr'); er.textContent = r.error; er.hidden = false; btn.disabled = false; return; }
        showDetail(r.code);
      });
    };
  }

  window.TopLeagues = { open: open, close: close, openCode: function (c) { el.hidden = false; showDetail(c); } };
  // Invitasjonslenke: /?join=KODE
  var m = /[?&]join=([A-Za-z0-9]{4,9})/.exec(location.search);
  if (m) {
    try { history.replaceState(null, '', location.pathname); } catch (e) {}
    var tries = 0;
    (function wait() { if (pid() || tries++ > 40) window.TopLeagues.openCode(m[1].toUpperCase()); else setTimeout(wait, 100); })();
  }
  void uid;
})();
