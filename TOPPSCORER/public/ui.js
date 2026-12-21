/* Frispark: UI-overganger med Motion (fjærfysikk, stagger, høydeoverganger).
 * Motion lastes i bakgrunnen via FrisparkAssets ('ui'). Før den er klar, eller ved
 * prefers-reduced-motion, vises alt direkte uten animasjon, så ingenting venter på den. */
(function (root) {
  'use strict';
  var mq = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)');
  function M() { return (!mq || !mq.matches) && root.Motion && root.Motion.animate ? root.Motion : null; }
  var SOFT = { type: 'spring', stiffness: 380, damping: 32, mass: 0.9 };
  var BOUNCY = { type: 'spring', stiffness: 520, damping: 18 };
  function list(x) { return !x ? [] : x.length != null && !x.nodeType ? [].slice.call(x) : [x]; }
  function opts(base, extra) { var o = {}, k; for (k in base) o[k] = base[k]; for (k in extra || {}) o[k] = extra[k]; return o; }

  // Kort inn fra under med fjær.
  function enter(el, o) {
    var m = M(); o = o || {};
    if (!m || !el) return;
    m.animate(el, { opacity: [0, 1], y: [o.y == null ? 18 : o.y, 0], scale: [o.scale || 0.985, 1] }, opts(SOFT, { delay: o.delay || 0 }));
  }
  // Liste inn med dempet stagger.
  function stagger(els, o) {
    var m = M(); o = o || {}; els = list(els);
    if (!m || !els.length) return;
    m.animate(els, { opacity: [0, 1], y: [o.y == null ? 10 : o.y, 0] }, opts(SOFT, { delay: m.stagger(o.gap || 0.045, { startDelay: o.delay || 0 }) }));
  }
  // Dommen: et kort sprett.
  function pop(el) {
    var m = M();
    if (!m || !el) return;
    var kids = list(el.children);
    m.animate(el, { opacity: [0, 1], scale: [0.6, 1] }, BOUNCY);
    if (kids.length > 1) m.animate(kids[1], { opacity: [0, 1], y: [10, 0], scale: [0.8, 1] }, opts(BOUNCY, { delay: 0.12 }));
  }
  // Poengtrinn-stripen: hver bit vokser ut, valgt trinn spretter.
  function pips(els) {
    var m = M(); els = list(els);
    if (!m || !els.length) return;
    m.animate(els, { scaleX: [0, 1], opacity: [0, 1] }, opts(SOFT, { delay: m.stagger(0.04, { startDelay: 0.12 }) }));
  }
  // Høydeovergang: kortet skrumper bort, så scenen over vokser jevnt.
  function collapse(el, done) {
    var m = M();
    if (!el || el.hidden) { if (done) done(); return; }
    if (!m) { el.hidden = true; if (done) done(); return; }
    var h = el.offsetHeight;
    el.style.overflow = 'hidden';
    m.animate(el, { height: [h + 'px', '0px'], opacity: [1, 0], marginTop: '0px', marginBottom: '0px', paddingTop: '0px', paddingBottom: '0px' }, { type: 'spring', stiffness: 420, damping: 40 }).then(function () {
      el.hidden = true; el.style.cssText = ''; if (done) done();
    });
  }
  function expand(el) {
    var m = M();
    if (!el) return;
    el.hidden = false; el.style.cssText = '';
    if (!m) return;
    var h = el.offsetHeight;
    el.style.overflow = 'hidden';
    m.animate(el, { height: ['0px', h + 'px'], opacity: [0, 1] }, { type: 'spring', stiffness: 380, damping: 38 }).then(function () { el.style.cssText = ''; });
  }
  // Tall som teller opp (sluttskjermen).
  function count(el, to) {
    var m = M();
    if (!el) return;
    if (!m || !to) { el.textContent = to; return; }
    el.textContent = '0';
    m.animate(0, to, { duration: Math.min(1.4, 0.5 + to / 900), ease: [0.16, 1, 0.3, 1], onUpdate: function (v) { el.textContent = Math.round(v); } });
  }
  // Fanebytte: innholdet glir inn fra siden det kom fra.
  function swap(el, dir) {
    var m = M();
    if (!m || !el) return;
    m.animate(el, { opacity: [0, 1], x: [(dir || 1) * 16, 0] }, SOFT);
  }

  root.FrisparkUI = { enter: enter, stagger: stagger, pop: pop, pips: pips, collapse: collapse, expand: expand, count: count, swap: swap, on: function () { return !!M(); } };
})(window);
