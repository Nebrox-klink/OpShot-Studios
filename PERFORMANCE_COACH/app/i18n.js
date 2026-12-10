// Språk. Appen er skrevet på norsk; for andre språk oversettes teksten på skjermen etter at den er tegnet.
// Ordlisten (i18n-data.js) har den norske teksten som nøkkel. {} i en nøkkel er en verdi som settes inn,
// og {0}, {1} … i en oversettelse velger hvilken verdi som brukes hvor.
// Lastes i <head>. Valget lagres på enheten; bytte av språk laster appen på nytt.
(function () {
  'use strict';
  var KEY = 'pc.lang';
  var NAMES = { nb: 'Norsk', en: 'English', es: 'Español', sh: 'Srpskohrvatski', de: 'Deutsch' };
  var LOCALES = { nb: 'nb-NO', en: 'en-GB', es: 'es-ES', sh: 'hr-HR', de: 'de-DE' };
  var HTML_LANG = { nb: 'no', en: 'en', es: 'es', sh: 'hr', de: 'de' };

  function fromBrowser() {
    var list = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || '']);
    var codes = [];
    for (var i = 0; i < list.length; i++) codes.push(String(list[i] || '').toLowerCase().split('-')[0]);
    // Står norsk noe sted i listen, er det norsk (mange nordmenn har telefonen på engelsk).
    for (var j = 0; j < codes.length; j++) if (codes[j] === 'nb' || codes[j] === 'nn' || codes[j] === 'no') return 'nb';
    for (var k = 0; k < codes.length; k++) {
      var c = codes[k];
      if (c === 'en' || c === 'es' || c === 'de') return c;
      if (c === 'sr' || c === 'hr' || c === 'bs' || c === 'sh' || c === 'cnr') return 'sh';
    }
    return 'nb';
  }
  function stored() { try { var v = localStorage.getItem(KEY); return NAMES[v] ? v : null; } catch (e) { return null; } }
  var lang = stored() || fromBrowser();
  document.documentElement.setAttribute('lang', HTML_LANG[lang]);

  var exact = null; var buckets = null; var wild = null; var cache = null;
  var LETTER = /[A-Za-zÀ-ÿĀ-žА-я]/;

  function norm(s) { return s.replace(/\s+/g, ' ').trim(); }
  function words(s) { var n = 0; var w = s.split(/\s+/); for (var i = 0; i < w.length; i++) if (LETTER.test(w[i])) n++; return n; }
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function build() {
    var data = window.PC_I18N_DATA;
    if (!data || lang === 'nb') return false;
    var col = data.langs.indexOf(lang) + 1;
    if (col < 1) return false;
    exact = new Map(); buckets = new Map(); wild = []; cache = new Map();
    for (var i = 0; i < data.rows.length; i++) {
      var r = data.rows[i]; var key = r[0]; var tr = r[col];
      if (!tr) continue;
      if (key.indexOf('{}') < 0) { exact.set(key, tr); continue; }
      var lit = key.split('{}').join('');
      if (!LETTER.test(lit) && lit.trim().length < 3) continue;
      var re = new RegExp('^' + key.split('{}').map(escRe).join('([\\s\\S]*?)') + '$');
      var p = { re: re, tr: tr, weight: lit.length };
      if (key.indexOf('{}') === 0) wild.push(p);
      else {
        var c = key.charAt(0);
        if (!buckets.has(c)) buckets.set(c, []);
        buckets.get(c).push(p);
      }
    }
    var byWeight = function (a, b) { return b.weight - a.weight; };
    buckets.forEach(function (list) { list.sort(byWeight); });
    wild.sort(byWeight);
    return true;
  }

  function fill(tr, vals) {
    if (/\{\d\}/.test(tr)) return tr.replace(/\{(\d)\}/g, function (m, d) { return vals[Number(d)] == null ? '' : vals[Number(d)]; });
    var i = 0;
    return tr.replace(/\{\}/g, function () { var v = vals[i++]; return v == null ? '' : v; });
  }

  // Oversetter en tekst uten mellomrom rundt. Gir null når ingenting passer.
  function core(s, depth) {
    if (!s || !LETTER.test(s)) return null;
    var hit = exact.get(s);
    if (hit != null) return hit;
    if (depth > 3) return null;
    var lists = [buckets.get(s.charAt(0)) || [], wild];
    for (var l = 0; l < 2; l++) {
      var list = lists[l];
      for (var i = 0; i < list.length; i++) {
        var m = list[i].re.exec(s);
        if (!m) continue;
        var vals = []; var mixed = false;
        for (var j = 1; j < m.length; j++) {
          var v = wrap(m[j], depth + 1);
          // Et kort mønster («Velg {}», «{} av {}») skal ikke gi halvt oversatt tekst rundt en lang norsk setning.
          if (v === m[j] && list[i].weight < 12 && words(m[j]) >= 4) { mixed = true; break; }
          vals.push(v);
        }
        if (mixed) continue;
        return fill(list[i].tr, vals);
      }
    }
    // Tekst rett etter et uthevet ord, f.eks. «: rød ved …».
    var lead = /^([:=–—-]\s*)([\s\S]+)$/.exec(s);
    if (lead) { var rest = core(lead[2], depth + 1); if (rest != null) return lead[1] + rest; }
    // Sammensatte tekster: «A · B · C» oversettes del for del.
    if (s.indexOf(' · ') > 0) {
      var parts = s.split(' · '); var any = false;
      for (var k = 0; k < parts.length; k++) { var t = core(parts[k].trim(), depth + 1); if (t != null) { parts[k] = t; any = true; } }
      if (any) return parts.join(' · ');
    }
    return null;
  }
  // Beholder mellomrom foran og bak.
  function wrap(s, depth) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    var t = core(norm(m[2]), depth || 0);
    return t == null ? s : m[1] + t + m[3];
  }
  function t(s) {
    if (!exact || s == null) return s;
    s = String(s);
    if (s.length > 3000) return s; // data, ikke skjermtekst
    if (cache.has(s)) return cache.get(s);
    var out = wrap(s, 0);
    if (cache.size > 5000) cache.clear();
    cache.set(s, out);
    return out;
  }

  // ---------- DOM ----------
  var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
  var SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1, CODE: 1, PRE: 1 };
  var doneText = new WeakMap();
  function skipEl(el) { return SKIP[el.tagName] || el.getAttribute('translate') === 'no' || (el.classList && el.classList.contains('notranslate')); }
  function textNode(n) {
    var d = n.data;
    if (doneText.get(n) === d || !LETTER.test(d)) return;
    var p = n.parentNode;
    for (var e = p; e && e.nodeType === 1; e = e.parentNode) if (skipEl(e)) { doneText.set(n, d); return; }
    var out = t(d);
    if (out !== d) n.data = out;
    doneText.set(n, n.data);
  }
  function attrs(el) {
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      if (v && LETTER.test(v)) { var o = t(v); if (o !== v) el.setAttribute(ATTRS[i], o); }
    }
    if (el.tagName === 'INPUT' && (el.type === 'submit' || el.type === 'button') && el.value) { var w = t(el.value); if (w !== el.value) el.value = w; }
  }
  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { textNode(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) { if (skipEl(root)) { attrs(root); return; } attrs(root); }
    var tw = document.createTreeWalker(root, 5 /* ELEMENT | TEXT */, {
      acceptNode: function (n) {
        if (n.nodeType === 1) { attrs(n); return skipEl(n) ? 2 /* REJECT */ : 3 /* SKIP, men gå inn */; }
        return 1;
      },
    });
    var n;
    while ((n = tw.nextNode())) textNode(n);
  }
  function start() {
    if (!build()) return;
    walk(document.body);
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'childList') { for (var j = 0; j < m.addedNodes.length; j++) walk(m.addedNodes[j]); }
        else if (m.type === 'characterData') textNode(m.target);
        else if (m.type === 'attributes' && m.target.nodeType === 1) attrs(m.target);
      }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    // Dialoger som appen åpner med tekst.
    var c = window.confirm, a = window.alert, p = window.prompt;
    window.confirm = function (m) { return c.call(window, t(m)); };
    window.alert = function (m) { return a.call(window, t(m)); };
    window.prompt = function (m, d) { return p.call(window, t(m), d); };
  }

  window.PCI18N = {
    lang: lang,
    locale: LOCALES[lang],
    names: NAMES,
    t: function (s) { return t(s); },
    set: function (l) {
      if (!NAMES[l]) return;
      try { localStorage.setItem(KEY, l); } catch (e) { /* */ }
      location.reload();
    },
  };

  if (lang !== 'nb') {
    // Ordlisten lastes bare når den trengs. Mens siden leses inn kan den skrives rett inn, så den er klar før appen tegnes.
    if (document.readyState === 'loading') {
      document.write('<script src="i18n-data.js"><\/script>');
      document.addEventListener('DOMContentLoaded', start);
    } else {
      var s = document.createElement('script');
      s.src = 'i18n-data.js';
      s.onload = start;
      document.head.appendChild(s);
    }
  }
})();
