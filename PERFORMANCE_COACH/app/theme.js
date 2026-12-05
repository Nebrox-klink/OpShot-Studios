// Lys/mørk modus. Lastes i <head> før appen tegnes, så det ikke blinker. Valget (system, lys, mørk) lagres på enheten.
(function () {
  'use strict';
  var KEY = 'pc.theme';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function pref() {
    try { var t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : 'system'; } catch (e) { return 'system'; }
  }
  function apply() {
    var t = pref();
    var dark = t === 'dark' || (t === 'system' && !!(mq && mq.matches));
    var root = document.documentElement;
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    var metas = document.querySelectorAll('meta[name="theme-color"]');
    for (var i = 0; i < metas.length; i++) { metas[i].removeAttribute('media'); metas[i].setAttribute('content', dark ? '#000000' : '#f2f2f7'); }
    // Statuslinjen i mobilappen følger valget.
    var SB = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.StatusBar;
    if (SB) {
      try { SB.setStyle({ style: dark ? 'DARK' : 'LIGHT' }); } catch (e) { /* eldre app uten tillegget */ }
      try { if (window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'android') SB.setBackgroundColor({ color: dark ? '#000000' : '#f2f2f7' }); } catch (e) { /* */ }
    }
  }
  apply();
  if (mq) { try { mq.addEventListener('change', apply); } catch (e) { try { mq.addListener(apply); } catch (e2) { /* */ } } }
  window.PCTheme = {
    get: pref,
    set: function (t) { try { localStorage.setItem(KEY, t); } catch (e) { /* */ } apply(); },
    apply: apply,
  };
})();
