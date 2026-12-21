/* Frispark: sentral laster for animasjonsressurser.
 * Alt som trengs for å spille et skudd lastes ned og klargjøres før avspilling.
 * - load(gruppe): starter nedlasting i bakgrunnen (minnes, så ingenting lastes to ganger).
 * - ready(grupper, ms): venter på at gruppene er klare, men aldri lenger enn ms. Svarer true/false.
 * - Utviklerbryter: ?slow=3000 (eller setDelay) forsinker hver ressurs for å teste nettverk.
 * Filene under vendor/ og scene/ caches lenge av serveren; versjonen i adressen styrer oppdatering. */
(function (root) {
  'use strict';
  var V = '3';
  var MANIFEST = {
    // Kjernen: motorene og grafikken scenen trenger.
    core: [
      { id: 'gsap', type: 'script', url: 'vendor/gsap.min.js', test: function () { return !!root.gsap; } },
      { id: 'motionpath', type: 'script', url: 'vendor/MotionPathPlugin.min.js', needs: 'gsap', test: function () { return !!root.MotionPathPlugin; } },
      { id: 'stadium', type: 'svg', url: 'scene/stadium.svg' }
    ],
    // Effekter som brukes i skuddene (spor, gnist, nettbule-glød, utbrudd).
    fx: [{ id: 'fx', type: 'svg', url: 'scene/fx.svg' }],
    // UI-animasjon. Ikke nødvendig for å spille et skudd.
    ui: [{ id: 'motion', type: 'script', url: 'vendor/motion.min.js', test: function () { return !!root.Motion; } }]
  };
  var items = {}, data = {}, listeners = [], delay = 0, bust = 0;
  try { var q = /[?&]slow=(\d+)/.exec(location.search); if (q) delay = +q[1]; } catch (e) {}

  function byId(id) { for (var g in MANIFEST) for (var i = 0; i < MANIFEST[g].length; i++) if (MANIFEST[g][i].id === id) return MANIFEST[g][i]; return null; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function emit() { var s = progress(); listeners.forEach(function (f) { try { f(s); } catch (e) {} }); }
  function url(a) { return a.url + '?v=' + V + (bust ? '&r=' + bust : ''); }

  function fetchText(a, tries) {
    return fetch(url(a), { cache: bust ? 'reload' : 'default' }).then(function (r) {
      if (!r.ok) throw new Error(a.url + ' ' + r.status);
      return r.text();
    }).catch(function (err) {
      if (tries > 0) return wait(400).then(function () { return fetchText(a, tries - 1); });
      throw err;
    });
  }
  function loadScript(a, tries) {
    if (a.test && a.test()) return Promise.resolve(true);
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = url(a); s.async = false;
      s.onload = function () { res(true); };
      s.onerror = function () { s.remove(); rej(new Error(a.url)); };
      document.head.appendChild(s);
    }).catch(function (err) {
      if (tries > 0) return wait(400).then(function () { return loadScript(a, tries - 1); });
      throw err;
    });
  }
  function one(id) {
    if (items[id]) return items[id].p;
    var a = byId(id);
    var it = items[id] = { state: 'loading' };
    var pre = a.needs ? one(a.needs) : Promise.resolve();
    it.p = pre.then(function () { return delay ? wait(delay) : null; }).then(function () {
      if (a.type === 'script') return loadScript(a, 1);
      return fetchText(a, 1).then(function (t) {
        if (a.type === 'svg') {
          var doc = new DOMParser().parseFromString(t, 'image/svg+xml');
          if (doc.getElementsByTagName('parsererror').length) throw new Error('svg ' + a.url);
          return doc.documentElement;
        }
        return t;
      });
    }).then(function (v) {
      data[id] = v; it.state = 'ready';
      if (a.id === 'motionpath' && root.gsap && root.MotionPathPlugin) root.gsap.registerPlugin(root.MotionPathPlugin);
      emit(); return v;
    }, function (err) {
      it.state = 'error'; delete items[id]; emit();
      throw err;
    });
    emit();
    return it.p;
  }
  function load(group) {
    var list = MANIFEST[group] || [];
    return Promise.all(list.map(function (a) { return one(a.id); }));
  }
  // Vent på grupper med tidsgrense. Avviser aldri: spillet skal ikke henge.
  function ready(groups, ms) {
    groups = [].concat(groups);
    var all = Promise.all(groups.map(load)).then(function () { return true; }, function () { return false; });
    if (!ms) return all;
    return Promise.race([all, wait(ms).then(function () { return false; })]);
  }
  function isReady(groups) {
    return [].concat(groups).every(function (g) { return (MANIFEST[g] || []).every(function (a) { return items[a.id] && items[a.id].state === 'ready'; }); });
  }
  function progress() {
    var n = 0, done = 0;
    for (var g in MANIFEST) MANIFEST[g].forEach(function (a) { n++; if (items[a.id] && items[a.id].state === 'ready') done++; });
    return { done: done, total: n };
  }

  root.FrisparkAssets = {
    load: load, ready: ready, isReady: isReady, progress: progress,
    get: function (id) { return data[id]; },
    onProgress: function (f) { listeners.push(f); },
    // Utvikler: simuler tregt nett, og tøm minnet så alt lastes på nytt.
    setDelay: function (ms) { delay = ms | 0; },
    delay: function () { return delay; },
    reset: function () { items = {}; data = {}; bust = Date.now(); emit(); }
  };
})(window);
