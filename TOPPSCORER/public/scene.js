/* Frispark: stilisert frisparkscene, animert med GSAP og MotionPathPlugin.
 *
 * Verden i meter: x sideveis, y avstand fra mållinjen, z høyde. Kameraet står bak skytteren.
 * P(x, y, z) projiserer til skjermen og gir skala (piksler per meter) for den dybden.
 * Ballens bakkespor går langs en MotionPath i (x, y). Høyden er egne tweens, så skyggen
 * (samme x, y på bakken) og ballens størrelse alltid henger sammen med høyde og dybde.
 * Spillerne er enkle ledd-figurer. Tidslinjene tweener poseverdier, og én render tegner alt. */
(function (root) {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var F = 1022, YC = 34, ZC = 2.2, HY = 240, CX = 200;
  var POST = 3.66, BAR = 2.44, BR = 0.11, BALL = { x: 0.3, y: 22 }, WALL_Y = 12.85, KEEP_Y = 0.45, NET_D = 1.8, NET_TOP = 2.1;
  var WALL_X = [-1.95, -1.4, -0.85, -0.3], KEEP_X = 0.65, R_REACH = 1.14;
  var LABEL_TIERS = { 1: 'Reddet', 2: 'Stang ut', 3: 'Over muren', 4: 'Lavt i hjørnet', 5: 'Skru i krysset', 6: 'Rabona i krysset' };

  function P(x, y, z) { var d = YC - y; if (d < 0.6) d = 0.6; return { x: CX + F * x / d, y: HY + F * (ZC - z) / d, s: F / d }; }
  function mk(tag, attrs, parent) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function rad(a) { return a * Math.PI / 180; }
  function polar(x, y, len, a, mir) { a = rad(a); return [x + (mir ? -1 : 1) * len * Math.sin(a), y + len * Math.cos(a)]; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  var uid = 0;

  // ---------- Figurer ----------
  var KITS = {
    striker: { shirt: '#f26a2e', shorts: '#c8521f', socks: '#f26a2e', band: '#f4f2f0', boots: '#f4f2f0', skin: '#c98d68', hair: '#2b1d16', back: true, number: '10' },
    keeper: { shirt: '#ffd43b', shorts: '#1b1a1f', socks: '#ffd43b', band: '#1b1a1f', boots: '#1b1a1f', skin: '#e0ae8a', hair: '#3a2a1c', gloves: '#f4f2f0' },
    wall: { shirt: '#e9ecef', shorts: '#c5ccd6', socks: '#f8f9fa', band: '#2f3a52', boots: '#1d2230', hair: '#1b1410' }
  };
  var WALL_SKIN = ['#d9a37f', '#8d5a3b', '#c08460', '#6b4128'];
  function basePose() { return { x: 0, y: 0, hz: 0.95, rot: 0, lean: 0, sq: 1, tL: -4, kL: 0, fL: 1, tR: 4, kR: 0, fR: 1, aL: 10, eL: 12, aR: 10, eR: 12, cross: 0 }; }

  function Fig(layer, shadowLayer, kit) {
    var g = mk('g', {}, layer), inner = mk('g', {}, g);
    this.kit = kit; this.g = g; this.inner = inner;
    this.shadow = mk('ellipse', { fill: '#000', opacity: '.32' }, shadowLayer);
    var limb = function (c, w) { return mk('path', { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, inner); };
    this.legBack = mk('g', {}, inner);
    this.legs = {};
    var self = this;
    ['L', 'R'].forEach(function (s) {
      var lg = mk('g', {}, inner);
      self.legs[s] = { g: lg, thigh: null, shin: null, band: null, boot: null };
      var L = self.legs[s];
      L.thigh = mk('path', { fill: 'none', stroke: kit.skin || '#c98d68', 'stroke-width': 0.15, 'stroke-linecap': 'round' }, lg);
      L.shin = mk('path', { fill: 'none', stroke: kit.socks, 'stroke-width': 0.125, 'stroke-linecap': 'round' }, lg);
      L.band = mk('path', { fill: 'none', stroke: kit.band, 'stroke-width': 0.13, 'stroke-linecap': 'butt' }, lg);
      L.boot = mk('ellipse', { fill: kit.boots, rx: 0.075, ry: 0.05 }, lg);
      L.short = mk('path', { fill: 'none', stroke: kit.shorts, 'stroke-width': 0.2, 'stroke-linecap': 'round' }, lg);
    });
    this.seat = mk('rect', { x: -0.2, y: -0.13, width: 0.4, height: 0.2, rx: 0.06, fill: kit.shorts }, inner);
    var torso = this.torso = mk('g', {}, inner);
    this.arms = {};
    ['L', 'R'].forEach(function (s) {
      var ag = mk('g', {}, torso);
      self.arms[s] = {
        g: ag,
        upper: mk('path', { fill: 'none', stroke: kit.skin || '#c98d68', 'stroke-width': 0.1, 'stroke-linecap': 'round' }, ag),
        sleeve: mk('path', { fill: 'none', stroke: kit.shirt, 'stroke-width': 0.13, 'stroke-linecap': 'round' }, ag),
        fore: mk('path', { fill: 'none', stroke: kit.skin || '#c98d68', 'stroke-width': 0.092, 'stroke-linecap': 'round' }, ag),
        hand: mk('circle', { r: kit.gloves ? 0.075 : 0.05, fill: kit.gloves || kit.skin || '#c98d68' }, ag)
      };
    });
    this.body = mk('path', { d: 'M-0.17 -0.04 L0.17 -0.04 L0.22 -0.53 L-0.22 -0.53 Z', fill: kit.shirt, stroke: kit.shirt, 'stroke-width': 0.07, 'stroke-linejoin': 'round' }, torso);
    if (kit.number) {
      var t = mk('text', { x: 0, y: -0.25, 'text-anchor': 'middle', 'font-size': 0.2, 'font-weight': 800, fill: '#f4f2f0', 'font-family': 'Inter Tight, Inter, sans-serif' }, torso);
      t.textContent = kit.number;
    }
    // Armene skal ligge over brystet når de er foran kroppen (muren), ellers bak (sett bakfra).
    if (!kit.back) { torso.appendChild(this.arms.L.g); torso.appendChild(this.arms.R.g); }
    this.neck = mk('path', { d: 'M0 -0.55 L0 -0.62', stroke: kit.skin || '#c98d68', 'stroke-width': 0.09, 'stroke-linecap': 'round' }, torso);
    this.head = mk('circle', { cx: 0, cy: -0.72, r: 0.115, fill: kit.skin || '#c98d68' }, torso);
    this.hair = kit.back
      ? mk('path', { d: 'M-0.118 -0.72 A0.118 0.118 0 1 1 0.118 -0.72 Q0.11 -0.64 0 -0.625 Q-0.11 -0.64 -0.118 -0.72Z', fill: kit.hair }, torso)
      : mk('path', { d: 'M-0.12 -0.73 A0.12 0.12 0 0 1 0.12 -0.73 Q0.06 -0.775 -0.12 -0.73Z', fill: kit.hair }, torso);
    this.p = basePose();
  }
  Fig.prototype.render = function () {
    var p = this.p, s = P(p.x, p.y, p.hz);
    this.g.setAttribute('transform', 'translate(' + r2(s.x) + ' ' + r2(s.y) + ') scale(' + r2(s.s) + ')');
    this.inner.setAttribute('transform', 'rotate(' + r2(p.rot) + ') scale(1 ' + r2(p.sq) + ')');
    this.torso.setAttribute('transform', 'rotate(' + r2(p.lean) + ')');
    var g = P(p.x, p.y, 0), lift = clamp((p.hz - 0.95) / 1.2, 0, 1), lying = Math.abs(Math.sin(rad(p.rot)));
    this.shadow.setAttribute('cx', r2(g.x)); this.shadow.setAttribute('cy', r2(g.y));
    this.shadow.setAttribute('rx', r2(g.s * (0.34 + lying * 0.6) * (1 - lift * 0.3)));
    this.shadow.setAttribute('ry', r2(g.s * 0.075)); this.shadow.setAttribute('opacity', r2(0.34 * (1 - lift * 0.6)));
    var self = this;
    ['L', 'R'].forEach(function (k) {
      var mir = k === 'L', hipx = mir ? -0.09 : 0.09, L = self.legs[k];
      var t = mir ? p.tL : p.tR, kn = mir ? p.kL : p.kR, f = mir ? p.fL : p.fR;
      var knee = polar(hipx, 0, 0.45, t, mir), ank = polar(knee[0], knee[1], 0.45 * f, t + kn, mir);
      var mid = polar(hipx, 0, 0.2, t, mir), band = polar(knee[0], knee[1], 0.07, t + kn, mir);
      L.thigh.setAttribute('d', 'M' + r2(hipx) + ' 0L' + r2(knee[0]) + ' ' + r2(knee[1]));
      L.short.setAttribute('d', 'M' + r2(hipx) + ' -0.02L' + r2(mid[0]) + ' ' + r2(mid[1]));
      L.shin.setAttribute('d', 'M' + r2(knee[0]) + ' ' + r2(knee[1]) + 'L' + r2(ank[0]) + ' ' + r2(ank[1]));
      L.band.setAttribute('d', 'M' + r2(knee[0]) + ' ' + r2(knee[1]) + 'L' + r2(band[0]) + ' ' + r2(band[1]));
      L.boot.setAttribute('cx', r2(ank[0])); L.boot.setAttribute('cy', r2(ank[1] + 0.02));
      var A = self.arms[k], a = mir ? p.aL : p.aR, e = mir ? p.eL : p.eR, shx = mir ? -0.21 : 0.21;
      var elb = polar(shx, -0.5, 0.29, a, mir), wr = polar(elb[0], elb[1], 0.27, a + e, mir);
      var sl = polar(shx, -0.5, 0.12, a, mir);
      A.upper.setAttribute('d', 'M' + r2(shx) + ' -0.5L' + r2(elb[0]) + ' ' + r2(elb[1]));
      A.sleeve.setAttribute('d', 'M' + r2(shx) + ' -0.5L' + r2(sl[0]) + ' ' + r2(sl[1]));
      A.fore.setAttribute('d', 'M' + r2(elb[0]) + ' ' + r2(elb[1]) + 'L' + r2(wr[0]) + ' ' + r2(wr[1]));
      A.hand.setAttribute('cx', r2(wr[0])); A.hand.setAttribute('cy', r2(wr[1]));
    });
    // Rabona: sparkebeinet (høyre) tegnes foran standbeinet når det krysser.
    if (p.cross > 0.5) this.inner.insertBefore(this.legs.L.g, this.legs.R.g);
    else this.inner.insertBefore(this.legs.R.g, this.legs.L.g);
  };
  // Fingertuppene i verden (x, z) når armene er strakt langs kroppen (dykk).
  function reach(p) { return { x: p.x + Math.sin(rad(p.rot)) * R_REACH, z: p.hz + Math.cos(rad(p.rot)) * R_REACH }; }

  // ---------- Scenen ----------
  function Scene(container, opt) {
    opt = opt || {};
    this.el = container; this.id = 'fs' + (++uid); this.opt = opt;
    this.reduce = !!opt.reduce;
    container.innerHTML = '';
    var svg = this.svg = mk('svg', { class: 'fs-scene', 'aria-hidden': 'true', preserveAspectRatio: 'xMidYMid slice' }, container);
    this.defs = mk('defs', {}, svg);
    var cam = this.cam = mk('g', {}, svg);
    this.L = {};
    var self = this;
    ['bg', 'pitch', 'shadows', 'netBack', 'ballGoal', 'frame', 'keeper', 'ballFar', 'wall', 'ballNear', 'striker', 'fx'].forEach(function (n) { self.L[n] = mk('g', {}, cam); });
    this.CAM = { z: 1, sx: 0, sy: 0 };
    this.B = { x: BALL.x, y: BALL.y, z: BR, spin: 0, trail: 0, vis: 1 };
    this.N = { amp: 0, cx: 0, cz: 1.2, glow: 0 };
    this.trail = [];
    this.drawBackground(); this.drawPitch(); this.drawGoal(); this.drawActors(); this.drawBall(); this.drawFx();
    this.fit();
    if (root.ResizeObserver) { this.ro = new ResizeObserver(function () { self.fit(); }); this.ro.observe(container); }
    this.reset(); this.render();
    if (root.gsap) { this._tick = function () { self.render(); }; root.gsap.ticker.add(this._tick); this.ambient(); }
  }
  var SP = Scene.prototype;

  // viewBox følger beholderens form, men holder alltid mål, mur, ball og skytter i bildet.
  SP.fit = function () {
    var w = this.el.clientWidth || 360, h = this.el.clientHeight || 420, rw = 340, rh = 330, cx = 200, cy = 318;
    var vw, vh;
    if (w / h > rw / rh) { vh = rh; vw = rh * w / h; } else { vw = rw; vh = rw * h / w; }
    if (vh > 520) { vh = 520; vw = 520 * w / h; }
    this.svg.setAttribute('viewBox', r2(cx - vw / 2) + ' ' + r2(cy - vh / 2 + (vh - rh) * 0.12) + ' ' + r2(vw) + ' ' + r2(vh));
  };
  SP.ref = function (id) { return this.id + '-' + id; };
  // Importer en forhåndslastet SVG, med unike id-er per scene.
  SP.importSvg = function (node, parent) {
    var pre = this.id + '-', txt = new XMLSerializer().serializeToString(node);
    txt = txt.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '')
      .replace(/id="([^"]+)"/g, 'id="' + pre + '$1"').replace(/url\(#([^)]+)\)/g, 'url(#' + pre + '$1)').replace(/href="#([^"]+)"/g, 'href="#' + pre + '$1"');
    var g = mk('g', {}, parent);
    g.innerHTML = txt;
    return g;
  };
  SP.drawBackground = function () {
    var A = root.FrisparkAssets, st = A && A.get('stadium'), bg = this.L.bg;
    if (st) { this.stadium = this.importSvg(st, bg); return; }
    // Reserve uten stadiongrafikk: ren kveldshimmel og tribunekant.
    mk('rect', { x: -600, y: -600, width: 1600, height: 900, fill: '#0b0e17' }, bg);
    mk('rect', { x: -600, y: 150, width: 1600, height: 146, fill: '#10131d' }, bg);
  };
  SP.drawPitch = function () {
    var g = this.L.pitch, defs = this.defs;
    var lg = mk('radialGradient', { id: this.ref('light'), cx: '.5', cy: '.42', r: '.65' }, defs);
    mk('stop', { offset: '0', 'stop-color': '#ffffff', 'stop-opacity': '.10' }, lg);
    mk('stop', { offset: '1', 'stop-color': '#000000', 'stop-opacity': '.38' }, lg);
    var y0 = -6, i = 0;
    for (var y = y0; y < 34; y += 3.2, i++) {
      var y2 = Math.min(y + 3.2, 33.4), a = P(-70, y, 0), b = P(70, y, 0), c = P(70, y2, 0), d = P(-70, y2, 0);
      mk('path', { d: 'M' + r2(a.x) + ' ' + r2(a.y) + 'L' + r2(b.x) + ' ' + r2(b.y) + 'L' + r2(c.x) + ' ' + r2(c.y) + 'L' + r2(d.x) + ' ' + r2(d.y) + 'Z', fill: i % 2 ? '#1a6a3b' : '#1d7441' }, g);
    }
    var lines = mk('g', { fill: '#eaf6ee', opacity: '.82' }, g);
    var quad = function (x1, y1, x2, y2, w) {
      var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy), nx = -dy / L * w / 2, ny = dx / L * w / 2;
      var pts = [P(x1 + nx, y1 + ny, 0), P(x2 + nx, y2 + ny, 0), P(x2 - nx, y2 - ny, 0), P(x1 - nx, y1 - ny, 0)];
      mk('path', { d: 'M' + pts.map(function (p) { return r2(p.x) + ' ' + r2(p.y); }).join('L') + 'Z' }, lines);
    };
    quad(-40, 0, 40, 0, 0.12);
    quad(-9.16, 5.5, 9.16, 5.5, 0.12); quad(-9.16, 0, -9.16, 5.5, 0.12); quad(9.16, 0, 9.16, 5.5, 0.12);
    quad(-20.16, 16.5, 20.16, 16.5, 0.12); quad(-20.16, 0, -20.16, 16.5, 0.12); quad(20.16, 0, 20.16, 16.5, 0.12);
    var arc = [], a0 = Math.acos(5.5 / 9.15);
    for (var k = 0; k <= 16; k++) { var t = lerp(-(Math.PI / 2 - a0), Math.PI / 2 - a0, k / 16); arc.push([9.15 * Math.sin(t), 11 + 9.15 * Math.cos(t)]); }
    for (k = 0; k < arc.length - 1; k++) quad(arc[k][0], arc[k][1], arc[k + 1][0], arc[k + 1][1], 0.12);
    var sp = P(0, 11, 0); mk('ellipse', { cx: r2(sp.x), cy: r2(sp.y), rx: r2(sp.s * 0.13), ry: r2(sp.s * 0.05) }, lines);
    var bs = P(BALL.x, BALL.y, 0);
    this.spot = mk('ellipse', { cx: r2(bs.x), cy: r2(bs.y + 1), rx: r2(bs.s * 0.5), ry: r2(bs.s * 0.12), fill: '#000', opacity: '.12' }, g);
    mk('rect', { x: -600, y: 160, width: 1600, height: 800, fill: 'url(#' + this.ref('light') + ')' }, g);
  };
  SP.drawGoal = function () {
    var nb = this.L.netBack, fr = this.L.frame;
    var back = [P(-POST, -NET_D, 0), P(POST, -NET_D, 0), P(POST, -NET_D, NET_TOP), P(-POST, -NET_D, NET_TOP)];
    mk('path', { d: 'M' + back.map(function (p) { return r2(p.x) + ' ' + r2(p.y); }).join('L') + 'Z', fill: '#05070c', opacity: '.42' }, nb);
    this.netPath = mk('path', { fill: 'none', stroke: '#dfe7f2', 'stroke-width': '.7', opacity: '.42', 'stroke-linejoin': 'round' }, nb);
    this.netGlow = mk('ellipse', { fill: '#f26a2e', opacity: 0 }, nb);
    this.drawNet();
    var frame = this.frame = mk('g', {}, fr);
    var line = function (a, b, w, c) { mk('path', { d: 'M' + r2(a.x) + ' ' + r2(a.y) + 'L' + r2(b.x) + ' ' + r2(b.y), stroke: c, 'stroke-width': r2(w), 'stroke-linecap': 'round', fill: 'none' }, frame); };
    var pl = P(-POST, 0, 0), plt = P(-POST, 0, BAR), pr = P(POST, 0, 0), prt = P(POST, 0, BAR);
    line(plt, P(-POST, -NET_D, NET_TOP), 1.2, '#8b93a3'); line(prt, P(POST, -NET_D, NET_TOP), 1.2, '#8b93a3');
    line(P(-POST, -NET_D, 0), P(-POST, -NET_D, NET_TOP), 1.2, '#8b93a3'); line(P(POST, -NET_D, 0), P(POST, -NET_D, NET_TOP), 1.2, '#8b93a3');
    var w = pl.s * 0.12;
    line(pl, plt, w, '#f4f6f8'); line(pr, prt, w, '#f4f6f8'); line(plt, prt, w, '#f4f6f8');
    this.goalC = P(0, 0, BAR / 2);
  };
  // Nettet: linjer på bakveggen, taket og sidene. Bula skyver punktene bakover rundt treffpunktet.
  SP.drawNet = function () {
    var N = this.N, d = [], amp = N.amp;
    var bulge = function (x, y, z) {
      if (!amp) return P(x, y, z);
      var g = Math.exp(-((x - N.cx) * (x - N.cx) + (z - N.cz) * (z - N.cz)) / 1.1) * amp;
      return P(x + (x - N.cx) * 0.12 * g, y - g * 0.9, z - g * 0.12);
    };
    var poly = function (pts) { d.push('M' + pts.map(function (p) { return r2(p.x) + ' ' + r2(p.y); }).join('L')); };
    var i, j, pts, x, z, y;
    for (i = 0; i <= 18; i++) {
      x = -POST + i * (2 * POST / 18); pts = [];
      for (j = 0; j <= 8; j++) pts.push(bulge(x, -NET_D, j * NET_TOP / 8));
      for (j = 1; j <= 4; j++) { var t = j / 4; pts.push(bulge(x, -NET_D * (1 - t), lerp(NET_TOP, BAR, t))); }
      poly(pts);
    }
    for (j = 0; j <= 8; j++) {
      z = j * NET_TOP / 8; pts = [];
      for (i = 0; i <= 3; i++) pts.push(bulge(-POST, -NET_D * i / 3, lerp(z, z * BAR / NET_TOP, i / 3)));
      pts.reverse();
      for (i = 0; i <= 12; i++) pts.push(bulge(-POST + i * (2 * POST / 12), -NET_D, z));
      for (i = 1; i <= 3; i++) pts.push(bulge(POST, -NET_D * (1 - i / 3), lerp(z, z * BAR / NET_TOP, i / 3)));
      poly(pts);
    }
    for (i = 1; i <= 3; i++) { y = -NET_D * i / 4; pts = []; for (j = 0; j <= 12; j++) pts.push(bulge(-POST + j * (2 * POST / 12), y, lerp(BAR, NET_TOP, i / 4))); poly(pts); }
    this.netPath.setAttribute('d', d.join(''));
    if (amp) {
      var c = P(N.cx, -NET_D, N.cz);
      this.netGlow.setAttribute('cx', r2(c.x)); this.netGlow.setAttribute('cy', r2(c.y));
      this.netGlow.setAttribute('rx', r2(c.s * 1.4)); this.netGlow.setAttribute('ry', r2(c.s * 1.0));
      this.netGlow.setAttribute('fill', this.fxOk ? 'url(#' + this.ref('netglow') + ')' : '#f26a2e');
    }
    this.netGlow.setAttribute('opacity', r2(this.fxOk ? N.glow : N.glow * 0.25));
    this._netAmp = amp;
  };
  SP.drawActors = function () {
    var self = this;
    this.keeper = new Fig(this.L.keeper, this.L.shadows, KITS.keeper);
    this.wall = WALL_X.map(function (x, i) {
      var kit = {}; for (var k in KITS.wall) kit[k] = KITS.wall[k];
      kit.skin = WALL_SKIN[i];
      return new Fig(self.L.wall, self.L.shadows, kit);
    });
    this.striker = new Fig(this.L.striker, this.L.shadows, KITS.striker);
  };
  SP.drawBall = function () {
    var defs = this.defs, cp = mk('clipPath', { id: this.ref('ballclip') }, defs);
    mk('circle', { r: 1 }, cp);
    this.ballShadow = mk('ellipse', { fill: '#000', opacity: '.4' }, this.L.shadows);
    this.trailG = mk('g', { fill: 'none', 'stroke-linecap': 'round' }, this.L.ballNear);
    this.trailSegs = [];
    for (var i = 0; i < 9; i++) this.trailSegs.push(mk('path', { stroke: '#fff', opacity: 0 }, this.trailG));
    var g = this.ballG = mk('g', {}, this.L.ballNear);
    mk('circle', { r: 1, fill: '#f6f7f9' }, g);
    var pat = this.ballPat = mk('g', { 'clip-path': 'url(#' + this.ref('ballclip') + ')', fill: '#1b1a1f' }, g);
    mk('path', { d: 'M0 -0.32L0.3 -0.1 0.19 0.26 -0.19 0.26 -0.3 -0.1Z' }, pat);
    [0, 72, 144, 216, 288].forEach(function (a) { mk('path', { d: 'M-0.2 -1.05L0.2 -1.05 0.26 -0.78 0 -0.66 -0.26 -0.78Z', transform: 'rotate(' + a + ')' }, pat); });
    mk('circle', { r: 1, fill: 'none', stroke: '#c9ced8', 'stroke-width': 0.08 }, g);
    mk('ellipse', { cx: -0.3, cy: -0.35, rx: 0.35, ry: 0.22, fill: '#fff', opacity: 0.5 }, g);
  };
  SP.drawFx = function () {
    var A = root.FrisparkAssets, fx = A && A.get('fx');
    this.fxOk = !!fx;
    if (fx) this.importSvg(fx, this.defs);
    var L = this.L.fx;
    this.flash = mk('circle', { r: 10, fill: this.fxOk ? 'url(#' + this.ref('glow') + ')' : '#fff', opacity: 0 }, L);
    this.spark = this.fxOk ? mk('use', { href: '#' + this.ref('spark'), width: 20, height: 20, x: -10, y: -10, opacity: 0 }, L) : null;
    this.ring = this.fxOk ? mk('use', { href: '#' + this.ref('ring'), width: 20, height: 20, x: -10, y: -10, opacity: 0 }, L) : null;
    this.burst = this.fxOk ? mk('use', { href: '#' + this.ref('burst'), width: 20, height: 20, x: -10, y: -10, opacity: 0 }, L) : null;
  };

  // ---------- Tilstand og tegning ----------
  SP.reset = function () {
    var B = this.B; B.x = BALL.x; B.y = BALL.y; B.z = BR; B.spin = 0; B.trail = 0; B.vis = 1;
    this.trail = []; this.N.amp = 0; this.N.glow = 0;
    this.CAM.z = 1; this.CAM.sx = 0; this.CAM.sy = 0;
    var k = this.keeper.p, nk = basePose(); for (var key in nk) k[key] = nk[key];
    k.x = KEEP_X; k.y = KEEP_Y; k.hz = 0.9; k.aL = 32; k.aR = 32; k.eL = 25; k.eR = 25; k.tL = -12; k.tR = 12;
    this.wall.forEach(function (f, i) {
      var p = f.p, n = basePose(); for (var key in n) p[key] = n[key];
      p.x = WALL_X[i]; p.y = WALL_Y; p.aL = -32; p.aR = -32; p.eL = -48; p.eR = -48;
    });
    var s = this.striker.p, ns = basePose(); for (key in ns) s[key] = ns[key];
    s.x = BALL.x - 1.5; s.y = BALL.y + 2.6; s.aL = 14; s.aR = 14;
    this.S = { run: 0, runAmt: 0, kick: 0, rab: 0, cele: 0, sad: 0, rel: 0, hop: 0 };
    if (this.frame) this.frame.removeAttribute('transform');
    [this.flash, this.spark, this.ring, this.burst].forEach(function (e) { if (e) e.setAttribute('opacity', 0); });
    if (this.N && this.netPath) this.drawNet();
  };
  SP.poseStriker = function () {
    var S = this.S, p = this.striker.p;
    if (!S) return;
    var ph = S.run * Math.PI * 2, w = S.runAmt, sn = Math.sin(ph);
    p.tL = -4 + 24 * sn * w; p.tR = 4 + 24 * sn * w;
    p.fL = 1 - 0.55 * Math.max(0, sn) * w; p.fR = 1 - 0.55 * Math.max(0, -sn) * w;
    p.kL = 8 * Math.max(0, sn) * w; p.kR = -8 * Math.max(0, -sn) * w;
    p.aL = 14 + 26 * Math.max(0, -sn) * w; p.aR = 14 + 26 * Math.max(0, sn) * w; p.eL = 20 + 30 * w; p.eR = 20 + 30 * w;
    p.hz = 0.95 - 0.05 * Math.abs(sn) * w; p.rot = 0; p.lean = 0; p.cross = 0;
    var k = S.kick, keep = null;
    if (k > 0 && S.rel > 0) { keep = {}; for (var kk in p) if (typeof p[kk] === 'number' && kk !== 'x' && kk !== 'y') keep[kk] = p[kk]; }
    if (k > 0) {
      var u;
      if (!S.rab) {
        p.tL = lerp(p.tL, -9, Math.min(1, k * 3)); p.fL = lerp(p.fL, 1, Math.min(1, k * 3)); p.kL = 0;
        if (k < 0.45) { u = k / 0.45; p.tR = 10 + 12 * u; p.fR = 1 - 0.7 * u; p.kR = 30 * u; }
        else if (k < 0.58) { u = (k - 0.45) / 0.13; p.tR = lerp(22, -6, u); p.fR = lerp(0.3, 0.62, u); p.kR = lerp(30, 0, u); }
        else { u = (k - 0.58) / 0.42; p.tR = lerp(-6, -20, u); p.fR = lerp(0.62, 0.4, u); p.kR = 0; p.rot = -5 * u; }
        p.aL = lerp(p.aL, 72, Math.min(1, k * 2)); p.eL = 10; p.aR = lerp(p.aR, 28, Math.min(1, k * 2));
        p.lean = -6 * Math.min(1, k * 2);
      } else {
        // Rabona: sparkebeinet svinges bak og rundt standbeinet.
        p.tL = lerp(p.tL, 8, Math.min(1, k * 3)); p.fL = 1; p.kL = 0;
        if (k < 0.45) { u = k / 0.45; p.tR = 12 - 10 * u; p.fR = 1 - 0.6 * u; p.kR = -20 * u; }
        else if (k < 0.6) { u = (k - 0.45) / 0.15; p.tR = lerp(2, -40, u); p.fR = lerp(0.4, 0.75, u); p.kR = lerp(-20, -8, u); }
        else { u = (k - 0.6) / 0.4; p.tR = lerp(-40, -52, u); p.fR = lerp(0.75, 0.55, u); p.kR = -8; }
        p.cross = k > 0.4 ? 1 : 0;
        p.aL = lerp(p.aL, 110, Math.min(1, k * 2)); p.eL = -20; p.aR = lerp(p.aR, 55, Math.min(1, k * 2));
        p.lean = 12 * Math.min(1, k * 2); p.rot = 6 * Math.min(1, k * 1.5);
      }
    }
    if (keep) for (kk in keep) p[kk] = lerp(p[kk], keep[kk], S.rel);
    p.hz += S.hop;
    if (S.cele > 0) { var c = S.cele; p.aL = lerp(p.aL, 168, c); p.aR = lerp(p.aR, 168, c); p.eL = lerp(p.eL, -8, c); p.eR = lerp(p.eR, -8, c); p.tL = lerp(p.tL, -6, c); p.tR = lerp(p.tR, 6, c); p.fR = lerp(p.fR, 1, c); p.fL = lerp(p.fL, 1, c); p.kR = lerp(p.kR, 0, c); p.rot = lerp(p.rot, 0, c); p.lean = lerp(p.lean, 0, c); p.cross = c > 0.5 ? 0 : p.cross; }
    if (S.sad > 0) { var d = S.sad; p.aL = lerp(p.aL, 150, d); p.aR = lerp(p.aR, 150, d); p.eL = lerp(p.eL, 125, d); p.eR = lerp(p.eR, 125, d); p.tL = lerp(p.tL, -5, d); p.tR = lerp(p.tR, 5, d); p.fR = lerp(p.fR, 1, d); p.fL = lerp(p.fL, 1, d); p.kR = lerp(p.kR, 0, d); p.rot = lerp(p.rot, 0, d); p.lean = lerp(p.lean, 0, d); p.cross = 0; }
  };
  SP.render = function () {
    var C = this.CAM, o = this.goalC;
    this.cam.setAttribute('transform', 'translate(' + r2(o.x + C.sx) + ' ' + r2(o.y + C.sy) + ') scale(' + r2(C.z) + ') translate(' + r2(-o.x) + ' ' + r2(-o.y) + ')');
    this.poseStriker();
    this.keeper.render(); this.wall.forEach(function (f) { f.render(); }); this.striker.render();
    var B = this.B, p = P(B.x, B.y, B.z), g = P(B.x, B.y, 0);
    var layer = B.y < -0.05 ? this.L.ballGoal : B.y < WALL_Y ? this.L.ballFar : this.L.ballNear;
    if (this.ballG.parentNode !== layer) { layer.appendChild(this.trailG); layer.appendChild(this.ballG); }
    var r = BR * p.s * (1 + 0.55 * clamp(1 - B.y / 20, 0, 1));
    this.ballG.setAttribute('transform', 'translate(' + r2(p.x) + ' ' + r2(p.y) + ') scale(' + r2(r) + ')');
    this.ballPat.setAttribute('transform', 'rotate(' + r2(B.spin) + ')');
    this.ballG.setAttribute('opacity', B.vis);
    var h = Math.max(0, B.z - BR), rx = BR * g.s * (1.25 + h * 0.18);
    this.ballShadow.setAttribute('cx', r2(g.x)); this.ballShadow.setAttribute('cy', r2(g.y));
    this.ballShadow.setAttribute('rx', r2(rx)); this.ballShadow.setAttribute('ry', r2(rx * 0.34));
    this.ballShadow.setAttribute('opacity', r2(B.vis * 0.42 / (1 + h * 0.9)));
    // Spor bak ballen (skru- og lave skudd).
    var T = this.trail;
    if (B.trail > 0) { T.push([p.x, p.y, r]); if (T.length > 10) T.shift(); } else if (T.length) T.shift();
    for (var i = 0; i < this.trailSegs.length; i++) {
      var seg = this.trailSegs[i], a = T[i], b = T[i + 1];
      if (!a || !b) { seg.setAttribute('opacity', 0); continue; }
      var f = (i + 1) / T.length;
      seg.setAttribute('d', 'M' + r2(a[0]) + ' ' + r2(a[1]) + 'L' + r2(b[0]) + ' ' + r2(b[1]));
      seg.setAttribute('stroke-width', r2(b[2] * 1.5 * f));
      seg.setAttribute('stroke', this.trailColor || '#fff');
      seg.setAttribute('opacity', r2(B.trail * 0.55 * f));
    }
    if (this.N.amp !== this._netAmp || this.N.glow !== this._netGlow) { this._netGlow = this.N.glow; this.drawNet(); }
  };

  // ---------- Bevegelse når ingenting skjer ----------
  SP.ambient = function () {
    var gsap = root.gsap; if (!gsap || this.reduce) return;
    this.amb = gsap.timeline({ repeat: -1, yoyo: true });
    var k = this.keeper.p;
    this.amb.to(k, { x: KEEP_X + 0.18, duration: 1.6, ease: 'sine.inOut' }, 0);
    this.amb.to(this.wall.map(function (f) { return f.p; }), { sq: 1.012, duration: 1.1, ease: 'sine.inOut', stagger: 0.18 }, 0);
    this.amb.to(this.striker.p, { sq: 1.01, duration: 1.3, ease: 'sine.inOut' }, 0);
    if (this.stadium) {
      var sp = this.stadium.querySelectorAll('.spark');
      this.amb2 = gsap.to(sp, { opacity: function () { return 0.05 + Math.random() * 0.55; }, duration: 0.9, ease: 'sine.inOut', repeat: -1, yoyo: true, stagger: { each: 0.04, from: 'random', repeat: -1, yoyo: true } });
    }
  };

  // ---------- Skuddene ----------
  // Bakkespor (x, y), høyde over tid, keeperplan og hva som skjer etterpå. s = side (+1 høyre, -1 venstre).
  function plan(tier, s) {
    var bx = BALL.x, wallSide = s < 0;
    switch (tier) {
      case 1: return { T: 0.95, track: [[bx, 22], [s * (wallSide ? 1.3 : 1.45), 11], [s * 2.55, 0.62]], apex: wallSide ? 3.0 : 2.3, ka: 0.45, end: 1.35, keep: 'save', after: 'parry', hitAt: 'end' };
      case 2: return { T: 0.9, track: [[bx, 22], [s * 2.55, 12.85], [s * (POST - 0.17), 0.08]], apex: 2.35, ka: 0.5, end: 1.3, keep: 'short', short: 0.75, after: 'post', hitAt: 'end' };
      case 3: return { T: 1.18, track: [[bx, 22], [-1.1, 12.85], [s * 1.55, 0.02], [s * 1.6, -1.25]], cut: 0.9, apex: 3.55, ka: 0.42, end: 1.95, net: 1.7, keep: 'late', after: 'goal', hitAt: 'line' };
      case 4: return { T: 0.78, track: [[bx, 22], [wallSide ? -1.12 : 1.5, 12.85], [s * 3.15, 0.02], [s * 3.3, -1.2]], cut: 0.92, low: true, keep: 'short', short: 0.95, after: 'goal', hitAt: 'line' };
      case 5: return { T: 1.1, track: [[bx, 22], [s * 3.9, 9.2], [s * 3.3, 0.02], [s * 3.25, -1.15]], cut: 0.93, curvy: 1.5, apex: 3.0, ka: 0.5, end: 2.2, net: 2.0, keep: 'short', short: 0.55, after: 'goal', hitAt: 'line', trail: '#ffd43b' };
      default: return { T: 1.05, track: [[bx, 22], [s * 4.6, 7.2], [s * 3.42, 0.02], [s * 3.3, -1.1]], cut: 0.93, curvy: 1.7, apex: 3.1, ka: 0.52, end: 2.28, net: 2.05, keep: 'short', short: 0.45, after: 'goal', hitAt: 'line', trail: '#f26a2e', rabona: true };
    }
  }
  function toPath(track) { return track.map(function (p) { return { x: p[0], y: p[1] }; }); }

  // Spill av et utfall. opt: { side, onHit(), onEnd() }.
  SP.play = function (tier, opt) {
    opt = opt || {};
    var self = this, gsap = root.gsap, s = opt.side < 0 ? -1 : 1, onHit = opt.onHit || function () {}, onEnd = opt.onEnd || function () {};
    this.stop(); this.reset();
    if (!gsap) { this.render(); setTimeout(onHit, 250); setTimeout(onEnd, 600); return; }
    var mp = !!(root.MotionPathPlugin && gsap.plugins && gsap.plugins.motionPath);
    var pl = plan(tier, s), B = this.B, S = this.S, k = this.keeper.p, sp = this.striker.p;
    var tl = this.tl = gsap.timeline({ defaults: { ease: 'none' } });
    var rab = !!pl.rabona, tS = rab ? 1.0 : 0.82, T = pl.T;
    this.trailColor = pl.trail || '#fff';
    if (this.amb) this.amb.pause();

    // Skytteren: tilløp (MotionPath i bakkeplanet), treff og reaksjon.
    var startX = rab ? BALL.x + 1.75 : BALL.x - 1.6, hitX = rab ? BALL.x + 0.36 : BALL.x - 0.4;
    sp.x = startX; sp.y = BALL.y + 2.7;
    var run = [{ x: startX, y: BALL.y + 2.7 }, { x: lerp(startX, hitX, 0.55) + (rab ? 0.25 : -0.2), y: BALL.y + 1.35 }, { x: hitX, y: BALL.y + 0.42 }];
    tl.to(S, { runAmt: 1, duration: 0.18, ease: 'power1.out' }, 0.06);
    if (mp) tl.to(sp, { motionPath: { path: run, curviness: 1.2 }, duration: tS - 0.14, ease: 'power1.in' }, 0.08);
    else tl.to(sp, { x: hitX, y: BALL.y + 0.42, duration: tS - 0.14, ease: 'power1.in' }, 0.08);
    tl.to(S, { run: rab ? 2.6 : 2.3, duration: tS - 0.1, ease: 'none' }, 0.06);
    if (rab) tl.to(S, { hop: 0.13, duration: 0.14, ease: 'power2.out', yoyo: true, repeat: 1 }, tS - 0.36);
    tl.to(S, { runAmt: 0, duration: 0.16 }, tS - 0.2);
    tl.set(S, { rab: rab ? 1 : 0 }, 0);
    tl.to(S, { kick: 0.45, duration: 0.2, ease: 'power2.out' }, tS - 0.22);
    tl.to(S, { kick: 0.58, duration: 0.04 }, tS - 0.02);
    tl.to(S, { kick: 1, duration: 0.45, ease: 'power2.out' }, tS + 0.02);
    tl.to(sp, { y: '-=0.35', duration: 0.5, ease: 'power2.out' }, tS);
    // Etter skuddet jogger skytteren ut til siden, så målet er fritt i bildet.
    var aside = rab ? (s > 0 ? -2.4 : 0.9) : -s * 1.5, tA = tS + 0.42;
    tl.to(S, { rel: 1, duration: 0.25, ease: 'power1.out' }, tA);
    tl.to(S, { runAmt: 0.75, duration: 0.15 }, tA).to(S, { runAmt: 0, duration: 0.25 }, tA + 0.6);
    tl.to(S, { run: '+=1.6', duration: 0.85, ease: 'none' }, tA);
    tl.to(sp, { x: hitX + aside, y: '+=0.5', duration: 0.85, ease: 'power2.inOut' }, tA);

    // Muren hopper i takt med skuddet.
    var wp = this.wall.map(function (f) { return f.p; });
    tl.to(wp, { hz: 1.4, sq: 1.03, aL: -10, aR: -10, eL: -60, eR: -60, duration: 0.22, ease: 'power2.out', stagger: 0.035 }, tS + 0.02);
    tl.to(wp, { hz: 0.95, sq: 1, aL: -32, aR: -32, eL: -48, eR: -48, duration: 0.26, ease: 'power2.in', stagger: 0.035 }, tS + (pl.low ? 0.36 : 0.26));

    // Ballen: bakkespor langs MotionPath, høyden som egne tweens.
    var track = pl.track, cut = pl.cut || 1, flight = T, lineT = tS + T * cut;
    tl.to(B, { spin: '+=' + (s * (pl.rabona ? -1500 : 1100)), duration: T * 1.6, ease: 'power2.out' }, tS);
    if (pl.trail || pl.low) tl.to(B, { trail: 1, duration: 0.1 }, tS).to(B, { trail: 0, duration: 0.3 }, tS + T * 0.95);
    if (mp) tl.to(B, { motionPath: { path: toPath(track), curviness: pl.curvy || 1.1 }, duration: flight, ease: pl.low ? 'power1.out' : 'sine.out' }, tS);
    else tl.to(B, { x: track[track.length - 1][0], y: track[track.length - 1][1], duration: flight, ease: 'sine.out' }, tS);
    if (pl.low) {
      tl.to(B, { z: 0.24, duration: T * 0.18, ease: 'power1.out' }, tS).to(B, { z: BR, duration: T * 0.16, ease: 'power1.in' })
        .to(B, { z: 0.16, duration: T * 0.14, ease: 'power1.out' }).to(B, { z: BR, duration: T * 0.14, ease: 'power1.in' });
    } else {
      var ka = pl.ka, endFrac = cut;
      tl.to(B, { z: pl.apex, duration: T * ka, ease: 'sine.out' }, tS);
      tl.to(B, { z: pl.end, duration: T * (endFrac - ka), ease: 'sine.in' }, tS + T * ka);
      if (pl.net) tl.to(B, { z: pl.net, duration: T * (1 - endFrac), ease: 'power1.out' }, tS + T * endFrac);
    }

    // Keeperen: klar, fraspark, dykk langs MotionPath (x, hofte), landing.
    var endPt = track[pl.cut ? track.length - 2 : track.length - 1];
    var gz = pl.low ? BR : pl.end, gx = endPt[0];
    if (pl.keep !== 'save') gx = gx - s * (pl.short || 0.8);
    if (pl.keep === 'late') gx = s * 0.5;
    var th = gz > 1.9 ? 52 : gz > 1.0 ? 64 : 78, ds = gx >= k.x ? 1 : -1;
    var hx = gx - ds * Math.sin(rad(th)) * R_REACH, hz = Math.max(0.3, gz - Math.cos(rad(th)) * R_REACH);
    var tDive = tS + T * (pl.keep === 'late' ? 0.55 : 0.32), tContact = tS + T * cut, dDur = Math.max(0.2, tContact - tDive + (pl.keep === 'save' ? 0 : 0.06));
    tl.to(k, { hz: 0.78, aL: 40, aR: 40, tL: -16, tR: 16, x: KEEP_X, duration: 0.25, ease: 'power2.out' }, tS - 0.3);
    tl.to(k, { x: KEEP_X + ds * 0.18, duration: 0.12, ease: 'power1.inOut' }, tDive - 0.12);
    if (mp) tl.to(k, { motionPath: { path: [{ x: KEEP_X + ds * 0.18, hz: 0.78 }, { x: lerp(KEEP_X, hx, 0.5), hz: Math.max(hz, 0.95) + 0.25 }, { x: hx, hz: hz }], curviness: 1 }, duration: dDur, ease: 'power2.out' }, tDive);
    else tl.to(k, { x: hx, hz: hz, duration: dDur, ease: 'power2.out' }, tDive);
    tl.to(k, { rot: ds * th, aL: 172, aR: 172, eL: 0, eR: 0, tL: -6, tR: 22, duration: dDur * 0.75, ease: 'power2.out' }, tDive);
    tl.to(k, { hz: 0.2, rot: ds * 88, duration: 0.36, ease: 'power2.in' }, tDive + dDur + 0.05);
    tl.to(k, { x: '+=' + ds * 0.35, duration: 0.4, ease: 'power2.out' }, tDive + dDur + 0.38);

    var hitTime = pl.hitAt === 'line' ? lineT : tS + T;
    var fxAt = function (e, x, y, z, sc, t, dur) {
      if (!e) return;
      tl.call(function () { var p = P(x, y, z); e.setAttribute('transform', 'translate(' + r2(p.x) + ' ' + r2(p.y) + ') scale(' + r2(p.s * sc / 10) + ')'); }, null, t);
      tl.fromTo(e, { opacity: 1 }, { opacity: 0, duration: dur, ease: 'power2.in', immediateRender: false }, t);
    };
    var last = track[track.length - 1];
    if (pl.after === 'parry') {
      // Keeperen slår ballen ut i ny retning, ut til siden.
      var a0 = { x: last[0], y: last[1] };
      fxAt(this.ring, a0.x, a0.y, pl.end, 1.6, hitTime, 0.4); fxAt(this.flash, a0.x, a0.y, pl.end, 1.2, hitTime, 0.3);
      if (mp) tl.to(B, { motionPath: { path: [a0, { x: s * 4.6, y: 1.6 }, { x: s * 6.4, y: 4.2 }], curviness: 1 }, duration: 0.85, ease: 'power2.out' }, hitTime);
      else tl.to(B, { x: s * 6.4, y: 4.2, duration: 0.85, ease: 'power2.out' }, hitTime);
      tl.to(B, { z: 2.2, duration: 0.3, ease: 'power2.out' }, hitTime).to(B, { z: BR, duration: 0.4, ease: 'power2.in' }).to(B, { z: 0.45, duration: 0.18, ease: 'power2.out' }).to(B, { z: BR, duration: 0.18, ease: 'power2.in' });
      tl.to(B, { spin: '-=900', duration: 1, ease: 'power2.out' }, hitTime);
      tl.to(S, { sad: 1, duration: 0.4, ease: 'power2.out' }, hitTime + 0.25);
    } else if (pl.after === 'post') {
      // Stolpen: gnist, risting og retur ut i feltet.
      var px = s * (POST - 0.17), pz = pl.end;
      fxAt(this.spark, s * POST, 0, pz, 1.5, hitTime, 0.35); fxAt(this.flash, s * POST, 0, pz, 1.4, hitTime, 0.3);
      tl.to(this.frame, { keyframes: { x: [0, -2.4 * s, 2.0 * s, -1.4 * s, 0.9 * s, -0.4 * s, 0] }, duration: 0.45, ease: 'none' }, hitTime);
      if (mp) tl.to(B, { motionPath: { path: [{ x: px, y: 0.08 }, { x: s * 2.6, y: 3.4 }, { x: s * 1.4, y: 8.5 }], curviness: 1 }, duration: 1.0, ease: 'power2.out' }, hitTime);
      else tl.to(B, { x: s * 1.4, y: 8.5, duration: 1.0, ease: 'power2.out' }, hitTime);
      tl.to(B, { z: 1.6, duration: 0.25, ease: 'power2.out' }, hitTime).to(B, { z: BR, duration: 0.38, ease: 'power2.in' }).to(B, { z: 0.4, duration: 0.18, ease: 'power2.out' }).to(B, { z: BR, duration: 0.18, ease: 'power2.in' });
      tl.to(B, { spin: '+=' + (-s * 700), duration: 1, ease: 'power2.out' }, hitTime);
      tl.to(S, { sad: 1, duration: 0.4, ease: 'power2.out' }, hitTime + 0.25);
    } else {
      // Mål: nettet buler ut, glød, kamera rykker mot målet.
      var nz = pl.low ? 0.35 : (pl.net || 1.6);
      tl.call(function () { self.N.cx = last[0]; self.N.cz = nz; }, null, hitTime);
      tl.to(this.N, { amp: pl.rabona ? 1.1 : 0.9, glow: 0.9, duration: 0.14, ease: 'power3.out' }, hitTime + 0.05);
      tl.to(this.N, { amp: 0, duration: 1.2, ease: 'elastic.out(1,0.35)' }, hitTime + 0.19);
      tl.to(this.N, { glow: 0, duration: 1.2, ease: 'power2.out' }, hitTime + 0.3);
      tl.to(B, { y: last[1] - 0.25, duration: 0.25, ease: 'power2.out' }, tS + T);
      tl.to(B, { z: BR, duration: 0.42, ease: 'bounce.out' }, tS + T + 0.05);
      tl.to(B, { y: last[1] + 0.2, duration: 0.6, ease: 'power2.out' }, tS + T + 0.3);
      fxAt(this.burst, last[0], -NET_D, nz, pl.rabona ? 3.4 : 2.4, hitTime + 0.06, 0.55);
      tl.to(this.CAM, { z: pl.rabona ? 1.07 : 1.04, duration: 0.25, ease: 'power2.out' }, hitTime).to(this.CAM, { z: 1, duration: 0.9, ease: 'power2.inOut' }, hitTime + 0.5);
      tl.to(this.CAM, { keyframes: { sy: [0, 2.2, -1.6, 1, 0] }, duration: 0.32 }, hitTime + 0.04);
      tl.to(S, { cele: 1, duration: 0.45, ease: 'back.out(1.6)' }, hitTime + 0.2);
      tl.to(S, { hop: 0.2, duration: 0.2, ease: 'power2.out', yoyo: true, repeat: 3 }, hitTime + 0.3);
    }
    tl.call(onHit, null, hitTime);
    tl.call(function () { if (self.amb) self.amb.resume(); onEnd(); }, null, hitTime + 1.35);
    if (opt.speed && opt.speed !== 1) tl.timeScale(opt.speed);
    if (this.reduce) { tl.progress(1, true); this.render(); onHit(); onEnd(); }
    return tl;
  };
  SP.stop = function () { if (this.tl) { this.tl.kill(); this.tl = null; } };
  SP.idle = function () { this.stop(); this.reset(); if (this.amb) this.amb.resume(); this.render(); };
  // Forsiden: spill mål etter hverandre i løkke.
  SP.demo = function (on) {
    var self = this;
    clearTimeout(this._demo);
    if (!on || this.reduce || !root.gsap) return;
    var list = [6, 3, 5, 1, 4, 2], i = 0;
    var next = function () {
      var t = list[i++ % list.length];
      self.play(t, { side: i % 2 ? 1 : -1, onEnd: function () { self._demo = setTimeout(function () { root.gsap.to(self.svg, { opacity: 0, duration: 0.3, onComplete: function () { self.idle(); root.gsap.to(self.svg, { opacity: 1, duration: 0.35 }); self._demo = setTimeout(next, 900); } }); }, 900); } });
    };
    this._demo = setTimeout(next, 900);
  };
  SP.destroy = function () {
    clearTimeout(this._demo); this.stop();
    if (this.amb) this.amb.kill(); if (this.amb2) this.amb2.kill();
    if (this._tick && root.gsap) root.gsap.ticker.remove(this._tick);
    if (this.ro) this.ro.disconnect();
    this.el.innerHTML = '';
  };

  root.FrisparkScene = { create: function (el, opt) { return new Scene(el, opt); }, plan: plan, project: P, TIERS: LABEL_TIERS, reach: reach };
})(window);
