'use strict';
/*
 * Frispark: skuddmotor.
 *
 * Alt regnes i en 2.5D-verden i meter og projiseres til skjermen:
 *   X sideveis (+ mot høyre), Y avstand fra mållinjen (+ mot skytteren), Z høyde over gresset.
 * Ballbane, keeper, mur og skytter er rene funksjoner av tid (testbare i Node).
 * Tegningen er SVG og oppdateres i én requestAnimationFrame-løkke med dt-normalisering.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.FrisparkShot = api;
})(this, function () {
  // ---------- Verden ----------
  var BALL_Y = 22, WALL_Y = BALL_Y - 9.15, CAM_D = 40, CAM_Y = BALL_Y + CAM_D;
  var POST = 3.66, BAR = 2.44, POST_R = 0.06, KEEP_Y = 0.45, R = 0.17;
  var NET_TOP = 2.3, NET_BT = -1.2, NET_BB = -2.0;
  var WALL_C = 0.35, WALL_GAP = 0.62, WALL_N = 4, BODY_W = 0.25;
  var G_FREE = 7.8;
  var KEEP_X0 = -0.35;
  var LEAD = -0.3; // skytteren står klar før tilløpet

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function sm(u) { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }
  function easeOut(u) { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u); }
  function easeIn(u) { u = clamp(u, 0, 1); return u * u; }
  function rad(a) { return a * Math.PI / 180; }
  function netBackY(z) { return NET_BB + (NET_BT - NET_BB) * clamp(z / NET_TOP, 0, 1); }
  function wallX(i) { return WALL_C + (i - (WALL_N - 1) / 2) * WALL_GAP; }

  // ---------- Kamera ----------
  // Kalibrert slik at mållinjen ligger på 44 % av høyden, ballen på 94 %,
  // og målet fyller 46 % av bredden og 23 % av høyden (samme komposisjon som før).
  function camera(W, H) {
    var A = 0.5 * H / (1 / CAM_D - 1 / CAM_Y);
    return { W: W, H: H, A: A, hor: 0.44 * H - A / CAM_Y, kZ: 0.23 * H * CAM_Y / BAR, kX: 0.46 * W * CAM_Y / (2 * POST) };
  }
  function project(c, x, y, z) {
    var d = Math.max(1, CAM_Y - y);
    return { x: c.W / 2 + c.kX * x / d, y: c.hor + (c.A - c.kZ * z) / d, s: c.kZ / d };
  }

  // ---------- Skuddplan per utfall ----------
  // end: ballens sentrum når flukten slutter. apex: høyeste punkt for ballens underkant.
  // curl: hvor langt ut ballen er ved muren (sideskru). hops: lave sprett for skudd langs bakken.
  function spec(tier, s, variant) {
    switch (tier) {
      case 0: return { T: 1.05, end: { x: s * 1.3, y: 0, z: 3.5 }, apex: 3.75, spin: { x: 0, y: 2.5 }, keeper: 'watch', after: 'over' };
      case 1: return { T: 1.0, end: { x: s * 2.45, y: 0.62, z: 1.35 }, apex: 2.7, bend: s * 0.5, spin: { x: -s * 1, y: 3 }, keeper: 'save', after: 'parry' };
      case 2:
        if (variant === 'bar') {
          var dzb = -0.05, dyb = Math.sqrt(Math.pow(R + POST_R, 2) - dzb * dzb);
          return { T: 1.0, end: { x: s * 2.0, y: dyb, z: BAR + dzb }, apex: 2.95, bend: s * 0.4, spin: { x: -s * 1.5, y: 3 }, keeper: 'beat', after: 'bar', hit: { x: 0, y: dyb, z: dzb } };
        }
        var dxp = s * 0.05, dyp = Math.sqrt(Math.pow(R + POST_R, 2) - dxp * dxp);
        return { T: 1.0, end: { x: s * POST + dxp, y: dyp, z: 1.55 }, apex: 2.8, bend: s * 0.5, spin: { x: -s * 2, y: 2 }, keeper: 'beat', after: 'post', hit: { x: dxp, y: dyp, z: 0 } };
      case 3: return { T: 1.2, end: { x: s * 1.55, y: 0, z: 1.9 }, apex: 3.15, bend: s * 0.4, spin: { x: 0, y: 4 }, keeper: 'wrong', after: 'net' };
      case 4: return { T: 0.85, end: { x: s * 3.22, y: 0, z: R }, hops: [[0, 0.32, 0.3], [0.32, 0.86, 0.2], [0.86, 1.4, 0.07]], spin: { x: 0, y: 6 }, keeper: 'beat', after: 'net', streak: '#f4f2f0', wallJump: 0.55 };
      case 5: return { T: 1.25, end: { x: s * 3.3, y: 0, z: 2.2 }, apex: 2.95, curlAtWall: s * 2.15, spin: { x: -s * 5, y: 1 }, keeper: 'beat', after: 'net', trail: '#ffd43b' };
      default: return { T: 1.2, end: { x: s * 3.43, y: 0, z: 2.26 }, apex: 3.0, curlAtWall: s * 2.55, spin: { x: -s * 7, y: 1.5 }, keeper: 'beat', after: 'net', trail: '#f26a2e', burst: true };
    }
  }

  var DRAG = 0.5;
  function prog(u) { return (1 - Math.exp(-DRAG * u)) / (1 - Math.exp(-DRAG)); }

  function plan(tier, opt) {
    opt = opt || {};
    tier = clamp(tier | 0, 0, 6);
    var s = (opt.side === -1 || opt.side === 'L') ? -1 : 1;
    var sp = spec(tier, s, opt.variant);
    var P = { tier: tier, side: s, variant: opt.variant || '', rabona: tier === 6, spec: sp, T: sp.T };
    P.tk = P.rabona ? 0.8 : 0.62;
    // sideveis bane: X(p) = x1 p + c p (1 - p)
    var pw = (BALL_Y - WALL_Y) / (BALL_Y - sp.end.y);
    P.pw = pw;
    P.bend = sp.curlAtWall !== undefined ? (sp.curlAtWall - sp.end.x * pw) / (pw * (1 - pw)) : (sp.bend || 0);
    // høyde: parabel gjennom 0 -> apex -> mål, løst for tyngde og startfart
    if (!sp.hops) {
      var ht = sp.end.z - R, H = Math.max(sp.apex, ht + 0.01);
      var sg = (Math.sqrt(2 * H) + Math.sqrt(2 * (H - ht))) / sp.T;
      P.g = sg * sg; P.vz = Math.sqrt(2 * P.g * H);
    }
    P.after = simulateAfter(P);
    P.dur = P.tk + P.T + P.after.dur;
    P.outcome = P.tk + P.T + (sp.after === 'net' ? 0.35 : sp.after === 'over' ? 0.25 : 0.55);
    P.keeper = keeperPlan(P);
    return P;
  }

  // Ballen i flukt, t = sekunder etter treff (0..T).
  function flight(P, t) {
    var sp = P.spec, u = clamp(t / P.T, 0, 1.2), p = prog(u);
    var x = sp.end.x * p + P.bend * p * (1 - p);
    var y = BALL_Y - (BALL_Y - sp.end.y) * p;
    var z;
    if (sp.hops) {
      z = 0;
      for (var i = 0; i < sp.hops.length; i++) {
        var h = sp.hops[i];
        if (u >= h[0] && u <= h[1]) { var w = (u - h[0]) / (h[1] - h[0]); z = 4 * h[2] * w * (1 - w); break; }
      }
    } else z = P.vz * t - 0.5 * P.g * t * t;
    return { x: x, y: y, z: Math.max(0, z) };
  }

  // Etter flukten: fysikk med fast steg (stang, keeper, nett, gress). Lagres som samples.
  function simulateAfter(P) {
    var sp = P.spec, T = P.T, e = 1 / 240;
    var a = flight(P, T - e), b = flight(P, T);
    var pos = { x: b.x, y: b.y, z: b.z }, v = { x: (b.x - a.x) / e, y: (b.y - a.y) / e, z: (b.z - a.z) / e };
    var spin = { x: sp.spin.x, y: sp.spin.y };
    var kind = sp.after, s = P.side;
    if (kind === 'parry') {
      v = { x: s * 3.6, y: 5.2, z: 3.4 }; spin = { x: s * 6, y: -4 };
    } else if (kind === 'post' || kind === 'bar') {
      var n = sp.hit, nl = Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z);
      n = { x: n.x / nl, y: n.y / nl, z: n.z / nl };
      var dot = v.x * n.x + v.y * n.y + v.z * n.z, k = kind === 'bar' ? 1.55 : 1.6;
      v = { x: (v.x - k * dot * n.x) * 0.8, y: v.y - k * dot * n.y, z: v.z - k * dot * n.z };
      spin = { x: -spin.x * 1.4 + s * 3, y: -spin.y };
    }
    var dur = kind === 'net' ? 1.5 : kind === 'over' ? 1.1 : 1.45;
    var N = Math.ceil(dur / e), out = { dur: dur, dt: e, x: [], y: [], z: [], px: [], py: [], u: [], nx: [], ny: [], nz: [], side: [], kind: kind };
    var phx = sp.spin.x * T, phy = sp.spin.y * T;
    var nu = 0, nv = 0, last = { x: 0, y: 0, z: 1, side: 0 }, K = 520, C = 52, W = 19, Z = 0.2;
    for (var i = 0; i <= N; i++) {
      out.x.push(pos.x); out.y.push(pos.y); out.z.push(pos.z); out.px.push(phx); out.py.push(phy);
      out.u.push(nu); out.nx.push(last.x); out.ny.push(last.y); out.nz.push(last.z); out.side.push(last.side);
      // krefter
      var ax = 0, ay = 0, az = -G_FREE, contact = 0;
      if (kind === 'net' && pos.y < 0.02 && pos.z < NET_TOP + 0.2) {
        var pen = netBackY(pos.z + R) - (pos.y - R);
        if (pen > 0) { ay += K * pen - C * v.y; contact = pen; last = { x: pos.x, y: netBackY(pos.z + R), z: pos.z + R, side: 0 }; }
        var ps = Math.abs(pos.x) - (POST - R);
        if (ps > 0) { ax += -Math.sign(pos.x) * K * ps - C * v.x; if (ps > contact) { contact = ps; last = { x: Math.sign(pos.x) * POST, y: pos.y, z: pos.z + R, side: Math.sign(pos.x) }; } }
        var pr = pos.z + 2 * R - NET_TOP;
        if (pr > 0) az += -K * pr - C * v.z;
      }
      v.x += ax * e; v.y += ay * e; v.z += az * e;
      var drag = 1 - 0.22 * e; v.x *= drag; v.y *= drag;
      pos.x += v.x * e; pos.y += v.y * e; pos.z += v.z * e;
      if (pos.z < 0) {
        pos.z = 0;
        if (v.z < 0) { v.z = -v.z * 0.45; v.x *= 0.82; v.y *= 0.82; spin.y = -v.y * 0.9; spin.x *= 0.6; }
        if (v.z < 0.45) v.z = 0;
      }
      if (pos.z === 0 && v.z === 0) { var f = 1 - (pos.y < 0 ? 5 : 1.6) * e; v.x *= f; v.y *= f; spin.y = -v.y * 1.2; spin.x = v.x * 1.2; }
      spin.x *= 1 - 0.5 * e; spin.y *= 1 - 0.5 * e;
      phx += spin.x * e; phy += spin.y * e;
      // nettet: følger ballen i kontakt, svinger ut etterpå
      if (contact > 0) { nv = (contact - nu) / e; nu = contact; }
      else { nv += (-W * W * nu - 2 * Z * W * nv) * e; nu += nv * e; }
    }
    return out;
  }

  // Ballens tilstand ved animasjonstid t (sekunder fra start av tilløpet).
  function ball(P, t) {
    var tf = t - P.tk;
    if (tf <= 0) return { x: 0, y: BALL_Y, z: 0, phx: 0, phy: 0, net: null, o: 1, flying: false };
    if (tf <= P.T) {
      var f = flight(P, tf);
      return { x: f.x, y: f.y, z: f.z, phx: P.spec.spin.x * tf, phy: P.spec.spin.y * tf, net: null, o: 1, flying: true };
    }
    var A = P.after, q = (tf - P.T) / A.dt, i = Math.min(A.x.length - 2, Math.floor(q)), w = clamp(q - i, 0, 1);
    function L(arr) { return arr[i] + (arr[i + 1] - arr[i]) * w; }
    var y = L(A.y), o = 1;
    if (A.kind === 'over') o = clamp(1 - (-y - 3) / 4, 0, 1);
    return { x: L(A.x), y: y, z: L(A.z), phx: L(A.px), phy: L(A.py), o: o, flying: true,
      net: { u: L(A.u), x: A.nx[i], y: A.ny[i], z: A.nz[i], side: A.side[i] } };
  }

  // ---------- Kropp (rigg) ----------
  // Vinkler i grader i kroppens eget koordinatsystem: 0 = rett ned, 90 = mot høyre, 180 = rett opp.
  // Lemmer: [overdel, underdel, lengdefaktor overdel, lengdefaktor underdel] (forkortning gir dybde).
  var BD = { tor: 0.6, ua: 0.3, fa: 0.28, th: 0.45, sh: 0.45, hipW: 0.09, shW: 0.18 };
  function pose(tor, la, ra, ll, rl, hd) { return { tor: tor, la: la, ra: ra, ll: ll, rl: rl, hd: hd || 0 }; }
  // Store vinkelsprang interpoleres som vektorer: lemmet svinger da mot/fra kamera (forkortes)
  // i stedet for å feie ut til siden.
  function lerpSeg(a1, l1, a2, l2, u) {
    var d = Math.abs(((a2 - a1) % 360 + 540) % 360 - 180);
    if (d < 100) return [lerp(a1, a2, u), lerp(l1, l2, u)];
    var x = lerp(Math.sin(rad(a1)) * l1, Math.sin(rad(a2)) * l2, u), y = lerp(Math.cos(rad(a1)) * l1, Math.cos(rad(a2)) * l2, u);
    return [Math.atan2(x, y) * 180 / Math.PI, Math.max(0.25, Math.sqrt(x * x + y * y))];
  }
  function lerpArr(a, b, u) { var p = lerpSeg(a[0], a[2], b[0], b[2], u), q = lerpSeg(a[1], a[3], b[1], b[3], u); return [p[0], q[0], p[1], q[1]]; }
  function lerpPose(a, b, u) { return { tor: lerp(a.tor, b.tor, u), hd: lerp(a.hd, b.hd, u), la: lerpArr(a.la, b.la, u), ra: lerpArr(a.ra, b.ra, u), ll: lerpArr(a.ll, b.ll, u), rl: lerpArr(a.rl, b.rl, u) }; }
  function mirror(p) {
    function m(l) { return [-l[0], -l[1], l[2], l[3]]; }
    return { tor: -p.tor, hd: -p.hd, la: m(p.ra), ra: m(p.la), ll: m(p.rl), rl: m(p.ll) };
  }
  function keys(t, list) { // list: [[t, pose], ...] -> jevn overgang
    if (t <= list[0][0]) return list[0][1];
    for (var i = 1; i < list.length; i++) if (t <= list[i][0]) return lerpPose(list[i - 1][1], list[i][1], sm((t - list[i - 1][0]) / (list[i][0] - list[i - 1][0])));
    return list[list.length - 1][1];
  }
  function footDrop(p) {
    function d(l) { return Math.cos(rad(l[0])) * BD.th * l[2] + Math.cos(rad(l[1])) * BD.sh * l[3]; }
    return Math.max(d(p.ll), d(p.rl));
  }
  function joints(p) {
    function seg(o, ang, len) { return [o[0] + Math.sin(rad(ang)) * len, o[1] + Math.cos(rad(ang)) * len]; }
    var ta = 180 - p.tor, J = {};
    J.neck = seg([0, 0], ta, BD.tor);
    var sc = seg([0, 0], ta, BD.tor - 0.06), c = Math.cos(rad(p.tor)), s = Math.sin(rad(p.tor));
    J.shL = [sc[0] - BD.shW * c, sc[1] - BD.shW * s]; J.shR = [sc[0] + BD.shW * c, sc[1] + BD.shW * s];
    J.elL = seg(J.shL, p.la[0], BD.ua * p.la[2]); J.hdL = seg(J.elL, p.la[1], BD.fa * p.la[3]);
    J.elR = seg(J.shR, p.ra[0], BD.ua * p.ra[2]); J.hdR = seg(J.elR, p.ra[1], BD.fa * p.ra[3]);
    J.hipL = [-BD.hipW, 0.02]; J.hipR = [BD.hipW, 0.02];
    J.knL = seg(J.hipL, p.ll[0], BD.th * p.ll[2]); J.ftL = seg(J.knL, p.ll[1], BD.sh * p.ll[3]);
    J.knR = seg(J.hipR, p.rl[0], BD.th * p.rl[2]); J.ftR = seg(J.knR, p.rl[1], BD.sh * p.rl[3]);
    J.head = seg([0, 0], ta - p.hd, BD.tor + 0.16);
    J.bootL = seg(J.ftL, p.ll[1], 0.05); J.bootR = seg(J.ftR, p.rl[1], 0.05);
    J.shoL = seg(J.hipL, p.ll[0], 0.2 * p.ll[2]); J.shoR = seg(J.hipR, p.rl[0], 0.2 * p.rl[2]);
    return J;
  }
  // Rekkevidde fra hofte til hanske med armene strukket over hodet.
  var REACH = BD.tor - 0.06 + BD.ua + BD.fa + 0.05;

  // Keeperposer (dykk mot høyre; speiles for venstre)
  var K_READY = pose(0, [-38, -84, 1, 0.92], [38, 84, 1, 0.92], [-22, 12, 1, 1], [22, -12, 1, 1]);
  var K_READY2 = pose(0, [-40, -90, 1, 0.92], [40, 90, 1, 0.92], [-26, 16, 1, 1], [26, -16, 1, 1]);
  var K_LOAD = pose(4, [-50, -100, 1, 0.9], [46, 96, 1, 0.9], [-30, 20, 1, 1], [34, -22, 1, 1]);
  var K_DIVE = pose(0, [-172, -178, 1, 1], [170, 176, 1, 1], [-14, -8, 1, 1], [16, -24, 0.95, 0.9], -8);
  var K_LIE = pose(0, [-150, -162, 1, 1], [160, 172, 1, 1], [-8, -3, 1, 1], [12, -12, 1, 1], -14);
  var K_WATCH = pose(0, [-34, -70, 1, 0.92], [150, 168, 1, 1], [-14, 6, 1, 1], [14, -6, 1, 1], 6);

  function keeperPlan(P) {
    var sp = P.spec, s = P.side, end = flight(P, P.T), cz = end.z + R;
    var K = { kind: sp.keeper, s: s, x0: KEEP_X0 };
    if (K.kind === 'watch') return K;
    var hand = { x: end.x, z: cz }, tc = P.T;
    if (K.kind === 'save') { hand.x -= s * 0.08; tc = P.T; K.tr = 0.3; }
    else if (K.kind === 'beat') {
      // Fingerspissene skal tydelig mangle ballen, også med ballens forstørrede størrelse.
      var short = P.tier >= 5 ? 0.85 : P.tier === 4 ? 1.6 : 0.55;
      var dx = K.x0 - end.x, dz = 0.9 - cz, dl = Math.sqrt(dx * dx + dz * dz) || 1;
      hand.x += dx / dl * short; hand.z += dz / dl * short;
      tc = P.T + 0.05; K.tr = P.tier === 4 ? 0.3 : 0.34;
    } else if (K.kind === 'wrong') {
      // Skjult bak muren: keeperen tar steg og kaster seg feil vei.
      K.step = -s * 0.35; hand = { x: -s * 2.3, z: 1.55 }; tc = P.T - 0.05; K.tr = 0.3;
    }
    var xs = K.x0 + (K.step || 0), dxh = hand.x - xs;
    var th = clamp(Math.atan2(Math.abs(dxh), Math.max(0.2, hand.z) + 0.25) * 180 / Math.PI, 14, 86) * (dxh >= 0 ? 1 : -1);
    var hip = { x: hand.x - REACH * Math.sin(rad(th)), z: Math.max(0.32, hand.z - REACH * Math.cos(rad(th))) };
    K.dir = dxh >= 0 ? 1 : -1; K.th = th; K.hip = hip; K.hand = hand; K.tc = tc; K.tp = K.tr + 0.14; K.xs = xs;
    K.z0 = footDrop(K_LOAD);
    var tau = Math.max(0.2, K.tc - K.tp), g = 9.5;
    K.vx = (hip.x - xs) / tau; K.vz = (hip.z - K.z0 + 0.5 * g * tau * tau) / tau; K.g = g; K.tau = tau;
    var vzc = K.vz - g * tau, lie = 0.24, zc = hip.z;
    // tid til kroppen ligger på gresset
    var disc = vzc * vzc + 2 * g * (zc - lie);
    K.tl = (vzc + Math.sqrt(Math.max(0, disc))) / g;
    K.vzc = vzc;
    return K;
  }

  // Keeperen ved tid t (relativ til treff). Returnerer hofte i verden, rotasjon og positur.
  function keeper(P, t) {
    var K = P.keeper, tf = t - P.tk, rdy = footDrop(K_READY);
    var bounce = 0.025 * (0.5 + 0.5 * Math.sin(t * 9));
    if (K.kind === 'watch') {
      var hop = tf > P.T - 0.35 ? Math.max(0, Math.sin(clamp((tf - P.T + 0.35) / 0.45, 0, 1) * Math.PI)) * 0.22 : 0;
      var u = clamp((tf - P.T + 0.5) / 0.35, 0, 1);
      var p = lerpPose(K_READY, P.side > 0 ? K_WATCH : mirror(K_WATCH), sm(u));
      return { x: K.x0 + Math.sin(t * 2.3) * 0.04 + P.side * 0.15 * sm(u), z: rdy + hop + (tf < 0 ? bounce : 0), rot: 0, pose: p };
    }
    var dirPose = function (p) { return K.dir > 0 ? p : mirror(p); };
    if (tf < K.tr) {
      var x = K.x0 + Math.sin(t * 2.3) * 0.04, pr = lerpPose(K_READY, K_READY2, 0.5 + 0.5 * Math.sin(t * 9));
      if (K.step) { var su = sm((tf - 0.05) / 0.22); x = lerp(x, K.xs, su); }
      return { x: x, z: rdy + (tf < 0 ? bounce : 0) - 0.03 * sm(tf / 0.2), rot: 0, pose: pr };
    }
    if (tf < K.tp) { // lader: synker ned og lener mot dykkesiden
      var ul = sm((tf - K.tr) / (K.tp - K.tr));
      return { x: K.xs, z: lerp(rdy - 0.03, K.z0 - 0.04, ul), rot: K.th * 0.06 * ul, pose: lerpPose(K_READY2, dirPose(K_LOAD), ul) };
    }
    var tau = tf - K.tp;
    if (tau <= K.tau) { // fraspark og flukt
      var ud = tau / K.tau;
      var rotU = easeOut(clamp((ud - 0.05) / 0.95, 0, 1));
      return { x: K.xs + K.vx * tau, z: K.z0 + K.vz * tau - 0.5 * K.g * tau * tau, rot: lerp(K.th * 0.06, K.th, rotU),
        pose: lerpPose(dirPose(K_LOAD), dirPose(K_DIVE), easeOut(ud * 1.35)) };
    }
    var ta = tau - K.tau;
    if (ta <= K.tl) { // faller mot gresset med farten fra dykket
      var uf = ta / K.tl;
      return { x: K.hip.x + K.vx * 0.35 * ta, z: K.hip.z + K.vzc * ta - 0.5 * K.g * ta * ta, rot: lerp(K.th, K.dir * 90, easeIn(uf)), pose: dirPose(K_DIVE) };
    }
    var tl = ta - K.tl, xl = K.hip.x + K.vx * 0.35 * K.tl;
    var slide = K.vx * 0.06 * (1 - Math.exp(-tl * 6));
    var b = Math.max(0, Math.sin(clamp(tl / 0.22, 0, 1) * Math.PI)) * 0.06 * Math.exp(-tl * 4);
    return { x: xl + slide, z: 0.24 + b, rot: K.dir * (90 - 4 * Math.exp(-tl * 5) * Math.sin(tl * 18)), pose: lerpPose(dirPose(K_DIVE), dirPose(K_LIE), sm(tl / 0.35)) };
  }

  // ---------- Mur ----------
  var W_STAND = pose(0, [-6, 38, 1, 0.82], [6, -38, 1, 0.82], [-4, 0, 1, 1], [4, 0, 1, 1]);
  var W_LOAD = pose(0, [-6, 40, 1, 0.82], [6, -40, 1, 0.82], [-14, 16, 1, 1], [14, -16, 1, 1]);
  var W_AIR = pose(0, [-8, 30, 1, 0.82], [8, -30, 1, 0.82], [-6, 14, 0.92, 0.84], [6, -14, 0.92, 0.84], 0);
  function wall(P, t, i) {
    var tf = t - P.tk, h = P.spec.wallJump || 0.38, air = h > 0.45 ? 0.58 : 0.5;
    var t0 = 0.03 + i * 0.022 + (i % 2) * 0.012;
    var x = wallX(i), lean = 0, p, z;
    if (tf < t0 - 0.16) { p = W_STAND; z = footDrop(W_STAND) + Math.sin(t * 3 + i) * 0.006; }
    else if (tf < t0) { var ul = sm((tf - t0 + 0.16) / 0.16); p = lerpPose(W_STAND, W_LOAD, ul); z = footDrop(p); }
    else if (tf < t0 + air) {
      var ua = (tf - t0) / air;
      p = lerpPose(W_LOAD, W_AIR, sm(ua * 3)); if (ua > 0.7) p = lerpPose(W_AIR, W_LOAD, sm((ua - 0.7) / 0.3));
      z = footDrop(p) + 4 * h * ua * (1 - ua);
    } else {
      var ub = tf - t0 - air, sq = Math.exp(-ub * 9) * 0.05;
      p = lerpPose(W_LOAD, W_STAND, sm(ub / 0.3));
      z = footDrop(p) - sq;
      lean = P.side * 7 * sm(ub / 0.4) * (0.6 + 0.4 * Math.cos(ub * 3 + i));
      p = { tor: lean, hd: P.side * 12 * sm(ub / 0.4), la: p.la, ra: p.ra, ll: p.ll, rl: p.rl };
    }
    return { x: x, z: z, rot: 0, pose: p };
  }

  // ---------- Skytter (sett bakfra) ----------
  var S_STAND = pose(0, [-8, -4, 1, 1], [8, 4, 1, 1], [-4, 0, 1, 1], [4, 0, 1, 1]);
  var S_RUN_A = pose(3, [-16, -40, 0.85, 0.75], [18, 8, 1, 1], [-4, 2, 0.82, 0.86], [8, 152, 1, 0.92]);
  var S_RUN_B = mirror(S_RUN_A);
  var S_PLANT = pose(-9, [-62, -84, 1, 1], [26, 10, 1, 1], [-10, -3, 1, 1], [12, 164, 1, 0.95]);
  var S_STRIKE = pose(-5, [-76, -96, 1, 1], [32, 22, 0.9, 0.9], [-9, -3, 1, 1], [20, 25, 0.8, 0.7]);
  var S_FOLLOW = pose(6, [-70, -104, 1, 1], [42, 62, 1, 1], [-6, 0, 1, 1], [-14, -24, 0.5, 0.45]);
  var S_CELEB = pose(0, [-150, -168, 1, 1], [150, 168, 1, 1], [-6, 0, 1, 1], [6, 0, 1, 1]);
  var S_FIST = pose(-4, [-20, -10, 1, 1], [120, 178, 1, 0.8], [-8, 2, 1, 1], [8, -2, 1, 1]);
  var S_HEAD = pose(0, [-150, 60, 1, 1], [150, -60, 1, 1], [-4, 0, 1, 1], [4, 0, 1, 1]);
  // Rabona: kommer inn fra høyre, sparkefoten krysser bak støttebeinet (nærmest kamera)
  var R_RUN_A = pose(-4, [-20, -46, 0.85, 0.75], [16, 6, 1, 1], [-6, 2, 0.84, 0.86], [6, 150, 1, 0.92]);
  var R_RUN_B = mirror(R_RUN_A);
  var R_SKIP = pose(-6, [-40, -70, 1, 1], [36, 64, 1, 1], [-6, -2, 1, 1], [28, 120, 0.9, 0.9]);
  var R_PLANT = pose(14, [-120, -150, 1, 1], [64, 90, 1, 1], [-2, 0, 1, 1], [24, 156, 1, 0.95]);
  var R_STRIKE = pose(19, [-150, -166, 1, 1], [72, 98, 1, 1], [-2, 0, 1, 1], [-35, -30, 1, 0.95], 6);
  var R_FOLLOW = pose(12, [-132, -150, 1, 1], [84, 112, 1, 1], [-3, 0, 1, 1], [-48, -62, 0.8, 0.7], 4);

  function striker(P, t) {
    var tk = P.tk, after = t - tk, goal = P.tier >= 3, endT = P.T + 0.25;
    var outcome = goal ? (P.tier >= 5 ? S_CELEB : S_FIST) : S_HEAD;
    var list, px;
    if (!P.rabona) {
      list = [[LEAD, S_STAND], [0, S_RUN_A], [tk * 0.33, S_RUN_B], [tk * 0.66, S_RUN_A], [tk - 0.1, S_PLANT], [tk, S_STRIKE], [tk + 0.17, S_FOLLOW], [tk + 0.55, S_STAND], [tk + endT, S_STAND], [tk + endT + 0.3, outcome]];
      px = [[LEAD, -1.62, BALL_Y + 2.75], [0, -1.55, BALL_Y + 2.6], [tk - 0.1, -0.44, BALL_Y + 0.46], [tk, -0.36, BALL_Y + 0.3], [tk + 0.5, -0.18, BALL_Y - 0.3], [tk + 3, -0.12, BALL_Y - 0.4]];
    } else {
      list = [[LEAD, S_STAND], [0, R_RUN_A], [0.22, R_RUN_B], [0.4, R_SKIP], [0.56, R_RUN_A], [tk - 0.12, R_PLANT], [tk, R_STRIKE], [tk + 0.2, R_FOLLOW], [tk + 0.6, S_STAND], [tk + endT, S_STAND], [tk + endT + 0.3, outcome]];
      px = [[LEAD, 1.82, BALL_Y + 2.85], [0, 1.75, BALL_Y + 2.7], [0.4, 1.05, BALL_Y + 1.5], [tk - 0.12, 0.5, BALL_Y + 0.5], [tk, 0.42, BALL_Y + 0.36], [tk + 0.5, 0.25, BALL_Y - 0.2], [tk + 3, 0.2, BALL_Y - 0.3]];
    }
    var p = keys(t, list), i = 1;
    while (i < px.length - 1 && t > px[i][0]) i++;
    var u = clamp((t - px[i - 1][0]) / (px[i][0] - px[i - 1][0]), 0, 1);
    var mu = px[i - 1][0] === 0 ? u : sm(u);
    var x = lerp(px[i - 1][1], px[i][1], mu), y = lerp(px[i - 1][2], px[i][2], mu);
    var bob = t > 0 && t < tk ? Math.abs(Math.sin(t / tk * Math.PI * 3)) * 0.06 : 0;
    if (P.rabona && t > 0.34 && t < 0.5) bob += Math.sin((t - 0.34) / 0.16 * Math.PI) * 0.12;
    var jump = (goal && after > endT + 0.2) ? Math.max(0, Math.sin(clamp((after - endT - 0.2) / 0.4, 0, 1) * Math.PI)) * 0.18 : 0;
    return { x: x, y: y, z: footDrop(p) + bob + jump, rot: 0, pose: p };
  }

  // ---------- Tegning ----------
  var NS = 'http://www.w3.org/2000/svg';
  function f(n) { return (Math.round(n * 10) / 10).toString(); }
  function f3(n) { return (Math.round(n * 1000) / 1000).toString(); }
  function lcg(seed) { var s = seed; return function () { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

  var KITS = {
    keeper: { kit: '#ffd43b', shorts: '#17161a', skin: '#d9a07e', hair: '#2a1d14', glove: '#f4f2f0', boot: '#0e0d10' },
    wall: { kit: '#cfcad4', shorts: '#2a2830', skin: '#c99373', hair: '#2a1d14', boot: '#0e0d10' },
    striker: { kit: '#f26a2e', shorts: '#17161a', skin: '#c99373', hair: '#2a1d14', boot: '#0e0d10', back: true }
  };
  function rigSVG(id, k) {
    var sk = 'stroke-linecap="round" stroke-linejoin="round" fill="none"';
    return '<g id="' + id + '">' +
      '<path data-p="legL" stroke="' + k.skin + '" stroke-width=".13" ' + sk + '/>' +
      '<path data-p="legR" stroke="' + k.skin + '" stroke-width=".13" ' + sk + '/>' +
      '<path data-p="bootL" stroke="' + k.boot + '" stroke-width=".13" ' + sk + '/>' +
      '<path data-p="bootR" stroke="' + k.boot + '" stroke-width=".13" ' + sk + '/>' +
      '<path data-p="shoL" stroke="' + k.shorts + '" stroke-width=".2" ' + sk + '/>' +
      '<path data-p="shoR" stroke="' + k.shorts + '" stroke-width=".2" ' + sk + '/>' +
      '<path data-p="tor" stroke="' + k.kit + '" stroke-width=".34" ' + sk + '/>' +
      '<path data-p="uaL" stroke="' + k.kit + '" stroke-width=".115" ' + sk + '/>' +
      '<path data-p="faL" stroke="' + k.skin + '" stroke-width=".085" ' + sk + '/>' +
      '<path data-p="uaR" stroke="' + k.kit + '" stroke-width=".115" ' + sk + '/>' +
      '<path data-p="faR" stroke="' + k.skin + '" stroke-width=".085" ' + sk + '/>' +
      '<circle data-p="hL" r="' + (k.glove ? '.075' : '.05') + '" fill="' + (k.glove || k.skin) + '"/>' +
      '<circle data-p="hR" r="' + (k.glove ? '.075' : '.05') + '" fill="' + (k.glove || k.skin) + '"/>' +
      (k.back ? '<circle data-p="head" r=".12" fill="' + k.skin + '"/><circle data-p="hair" r=".118" fill="' + k.hair + '"/>'
        : '<circle data-p="hair" r=".125" fill="' + k.hair + '"/><circle data-p="head" r=".112" fill="' + k.skin + '"/>') +
      '</g>';
  }
  function bindRig(svg, id, back) {
    var g = svg.querySelector('#' + id), m = { g: g, back: back };
    [].forEach.call(g.querySelectorAll('[data-p]'), function (el) { m[el.getAttribute('data-p')] = el; });
    return m;
  }
  function L(a, b, c) { return 'M' + f3(a[0]) + ' ' + f3(a[1]) + 'L' + f3(b[0]) + ' ' + f3(b[1]) + (c ? 'L' + f3(c[0]) + ' ' + f3(c[1]) : ''); }
  function drawRig(c, m, st, y) {
    var pr = project(c, st.x, y, st.z), J = joints(st.pose);
    m.g.setAttribute('transform', 'translate(' + f(pr.x) + ' ' + f(pr.y) + ') scale(' + f3(pr.s) + ') rotate(' + f(st.rot) + ')');
    m.legL.setAttribute('d', L(J.hipL, J.knL, J.ftL)); m.legR.setAttribute('d', L(J.hipR, J.knR, J.ftR));
    m.bootL.setAttribute('d', L(J.ftL, J.bootL)); m.bootR.setAttribute('d', L(J.ftR, J.bootR));
    m.shoL.setAttribute('d', L([J.hipL[0] * 0.6, -0.04], J.shoL)); m.shoR.setAttribute('d', L([J.hipR[0] * 0.6, -0.04], J.shoR));
    var low = [J.neck[0] * 0.12, J.neck[1] * 0.12];
    m.tor.setAttribute('d', L(low, [J.neck[0] * 0.92, J.neck[1] * 0.92]));
    m.uaL.setAttribute('d', L(J.shL, J.elL)); m.faL.setAttribute('d', L(J.elL, J.hdL));
    m.uaR.setAttribute('d', L(J.shR, J.elR)); m.faR.setAttribute('d', L(J.elR, J.hdR));
    m.hL.setAttribute('cx', f3(J.hdL[0])); m.hL.setAttribute('cy', f3(J.hdL[1]));
    m.hR.setAttribute('cx', f3(J.hdR[0])); m.hR.setAttribute('cy', f3(J.hdR[1]));
    var hx = J.head[0], hy = J.head[1], dx = hx - J.neck[0], dy = hy - J.neck[1], dl = Math.sqrt(dx * dx + dy * dy) || 1;
    m.head.setAttribute('cx', f3(hx)); m.head.setAttribute('cy', f3(hy));
    var o = m.back ? 0.012 : 0.03;
    m.hair.setAttribute('cx', f3(hx + dx / dl * o)); m.hair.setAttribute('cy', f3(hy + dy / dl * o));
    if (!m.back) { m.head.setAttribute('cx', f3(hx - dx / dl * 0.012)); m.head.setAttribute('cy', f3(hy - dy / dl * 0.012)); }
  }

  // Nettet: rader og søyler som punktlister i verden; deformeres rundt treffpunktet.
  function netLines() {
    var rows = [], cols = [], i, j, z, y, x;
    var zs = [0.15, 0.45, 0.75, 1.05, 1.35, 1.65, 1.95, 2.25];
    for (j = 0; j < zs.length; j++) {
      z = zs[j]; var yb = netBackY(z), r = [];
      for (i = 0; i <= 3; i++) r.push([-POST, yb * i / 3, z]);
      for (x = -POST + 0.33; x < POST; x += 0.33) r.push([x, yb, z]);
      for (i = 3; i >= 0; i--) r.push([POST, yb * i / 3, z]);
      rows.push(r);
    }
    for (x = -POST + 0.33; x < POST - 0.1; x += 0.33) {
      var col = [];
      for (z = 0; z <= NET_TOP + 0.001; z += 0.2875) col.push([x, netBackY(z), z]);
      for (i = 1; i <= 3; i++) col.push([x, NET_BT * (1 - i / 3), NET_TOP + (BAR - NET_TOP) * i / 3]);
      cols.push(col);
    }
    [-0.3, -0.6, -0.9].forEach(function (yy) {
      [-POST, POST].forEach(function (xx) { var c2 = []; for (z = 0; z <= NET_TOP + 0.001; z += 0.46) c2.push([xx, Math.max(yy, netBackY(z)), z]); cols.push(c2); });
    });
    for (var k = 1; k <= 3; k++) { var roof = []; for (x = -POST; x <= POST + 0.001; x += 0.33) roof.push([x, NET_BT * k / 3, NET_TOP + (BAR - NET_TOP) * (1 - k / 3)]); rows.push(roof); }
    return rows.concat(cols);
  }
  var NET = netLines();
  function netPath(c, n) {
    var d = '', sig2 = 2 * 0.8 * 0.8;
    for (var l = 0; l < NET.length; l++) {
      var line = NET[l];
      for (var i = 0; i < line.length; i++) {
        var p = line[i], x = p[0], y = p[1], z = p[2];
        if (n && Math.abs(n.u) > 0.002) {
          var ddx = x - n.x, ddy = y - n.y, ddz = z - n.z, w = Math.exp(-(ddx * ddx + ddy * ddy + ddz * ddz) / sig2);
          var pull = clamp(n.u / 0.15, -1, 1) * w * 0.75;
          if (n.side) { x += n.side * n.u * w * 1.6; y -= ddy * pull; z -= ddz * pull; }
          else { y -= n.u * w * 1.6; x -= ddx * pull; z -= ddz * pull; }
        }
        var q = project(c, x, y, z);
        d += (i ? 'L' : 'M') + f(q.x) + ' ' + f(q.y);
      }
    }
    return d;
  }

  function sceneSVG(c) {
    var W = c.W, H = c.H, r = lcg(11), s = '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" aria-hidden="true">';
    s += '<defs><linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a0a0f"/><stop offset="1" stop-color="#1c1b24"/></linearGradient>' +
      '<radialGradient id="fs-lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="fs-vig" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>' +
      '<radialGradient id="fs-shade" cx=".36" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".0"/><stop offset=".6" stop-color="#000" stop-opacity=".05"/><stop offset="1" stop-color="#000" stop-opacity=".38"/></radialGradient>' +
      '<radialGradient id="fs-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f26a2e" stop-opacity=".75"/><stop offset="1" stop-color="#f26a2e" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="fs-spark" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>' +
      '<clipPath id="fs-bclip"><circle r=".97"/></clipPath></defs>';
    var board = project(c, 0, -5, 0), boardTop = project(c, 0, -5, 1.0);
    s += '<rect width="' + W + '" height="' + f(boardTop.y + 2) + '" fill="url(#fs-sky)"/>';
    for (var i = 0; i < 420; i++) s += '<circle cx="' + (r() * W).toFixed(0) + '" cy="' + (4 + r() * (boardTop.y - 6)).toFixed(0) + '" r="' + (0.7 + r() * 1.1).toFixed(1) + '" fill="' + (r() > .85 ? '#f26a2e' : '#f4f2f0') + '" opacity="' + (0.06 + r() * 0.2).toFixed(2) + '"/>';
    s += '<ellipse cx="' + W * .12 + '" cy="' + H * .02 + '" rx="' + W * .22 + '" ry="' + H * .12 + '" fill="url(#fs-lamp)" opacity=".5"/><ellipse cx="' + W * .88 + '" cy="' + H * .02 + '" rx="' + W * .22 + '" ry="' + H * .12 + '" fill="url(#fs-lamp)" opacity=".5"/>';
    // reklametavle bak målet
    s += '<rect y="' + f(boardTop.y) + '" width="' + W + '" height="' + f(board.y - boardTop.y) + '" fill="#17161a"/><rect y="' + f(boardTop.y) + '" width="' + W + '" height="2" fill="#f26a2e"/>';
    var fs = Math.max(8, Math.min((board.y - boardTop.y) * 0.55, W * 0.03));
    for (var a = 0; a < 3; a++) s += '<text x="' + f(W * (a * .34 + .06)) + '" y="' + f((board.y + boardTop.y) / 2 + fs * 0.36) + '" fill="#f4f2f0" opacity=".7" font-family="Inter Tight,Inter,sans-serif" font-weight="800" font-size="' + f(fs) + '" letter-spacing="1.5">FRISPARK</text>';
    // gress i striper (perspektiv fra verdens-Y)
    var yv = -5, band = 0;
    while (true) {
      var y1 = project(c, 0, yv, 0).y, y2 = project(c, 0, yv + 2.75, 0).y;
      s += '<rect y="' + f(y1) + '" width="' + W + '" height="' + f(Math.min(H, y2) - y1 + 1) + '" fill="' + (band % 2 ? '#1c4a35' : '#184230') + '"/>';
      if (y2 >= H) break; yv += 2.75; band++;
    }
    s += '<rect y="' + f(board.y) + '" width="' + W + '" height="' + f(H - board.y) + '" fill="url(#fs-vig)"/>';
    // oppmerking
    var Ln = '<g stroke="#f4f2f0" stroke-width="1.6" fill="none" opacity=".6">';
    [0, 5.5, 16.5].forEach(function (yy) { var q = project(c, 0, yy, 0); Ln += '<path d="M0 ' + f(q.y) + 'H' + W + '"/>'; });
    var arc = '';
    for (var ang = -53; ang <= 53; ang += 4) { var q2 = project(c, 9.15 * Math.sin(rad(ang)), 11 + 9.15 * Math.cos(rad(ang)), 0); arc += (arc ? 'L' : 'M') + f(q2.x) + ' ' + f(q2.y); }
    Ln += '<path d="' + arc + '"/></g>';
    var spot = project(c, 0, 11, 0);
    s += Ln + '<ellipse cx="' + f(spot.x) + '" cy="' + f(spot.y) + '" rx="' + f(Math.max(2, spot.s * 0.11)) + '" ry="' + f(Math.max(1.4, spot.s * 0.06)) + '" fill="#f4f2f0" opacity=".7"/>';
    // skygge på gresset (alltid under alt annet)
    s += '<ellipse id="fs-shadow" fill="#000" opacity=".42"/>';
    // nett, ball bak rammen, ramme, keeper, ball foran keeper, mur, ball foran muren, skytter
    s += '<path id="fs-net" fill="none" stroke="#fff" stroke-width=".8" opacity=".28"/>';
    s += '<circle id="fs-glow" r="0" fill="url(#fs-glow)" opacity="0"/>';
    s += '<g id="fs-l0"></g>';
    var pl = project(c, -POST, 0, 0), pr = project(c, POST, 0, 0), tl = project(c, -POST, 0, BAR), tr = project(c, POST, 0, BAR);
    var bl = project(c, -POST, NET_BT, NET_TOP), br = project(c, POST, NET_BT, NET_TOP), gbl = project(c, -POST, NET_BB, 0), gbr = project(c, POST, NET_BB, 0);
    s += '<g id="fs-frame"><path d="M' + f(tl.x) + ' ' + f(tl.y) + 'L' + f(bl.x) + ' ' + f(bl.y) + 'L' + f(gbl.x) + ' ' + f(gbl.y) + 'M' + f(tr.x) + ' ' + f(tr.y) + 'L' + f(br.x) + ' ' + f(br.y) + 'L' + f(gbr.x) + ' ' + f(gbr.y) + 'M' + f(bl.x) + ' ' + f(bl.y) + 'L' + f(br.x) + ' ' + f(br.y) + '" stroke="#f4f2f0" stroke-width="1.2" opacity=".45" fill="none"/>' +
      '<path d="M' + f(pl.x) + ' ' + f(pl.y) + 'V' + f(tl.y) + 'H' + f(tr.x) + 'V' + f(pr.y) + '" stroke="#f4f2f0" stroke-width="' + f(Math.max(3, POST_R * 2 * tl.s)) + '" fill="none" stroke-linejoin="round"/></g>';
    s += '<g id="fs-l1"></g>' + rigSVG('fs-keeper', KITS.keeper) + '<g id="fs-l2"></g>';
    for (var w = 0; w < WALL_N; w++) s += rigSVG('fs-w' + w, KITS.wall);
    s += '<g id="fs-l3"><g id="fs-bgrp"><path id="fs-trail" fill="#fff" opacity="0"/>' +
      '<g id="fs-ball"><circle r="1" fill="#f4f2f0"/><g clip-path="url(#fs-bclip)"><g id="fs-bpat">' + ballPattern() + '</g></g><circle r="1" fill="url(#fs-shade)"/></g></g></g>';
    s += rigSVG('fs-striker', KITS.striker);
    s += '<g id="fs-fx"></g>';
    return s + '</svg>';
  }
  function ballPattern() {
    var p = '', pent = function (cx, cy, rr) {
      var d = '';
      for (var k = 0; k < 5; k++) { var a = -Math.PI / 2 + k * 2 * Math.PI / 5; d += (k ? 'L' : 'M') + f3(cx + rr * Math.cos(a)) + ' ' + f3(cy + rr * Math.sin(a)); }
      return '<path d="' + d + 'z" fill="#17161a"/>';
    };
    for (var gx = -3; gx <= 3; gx++) for (var gy = -3; gy <= 3; gy++) p += pent(gx * 1.1 + (gy % 2 ? 0.55 : 0), gy * 0.95, 0.34);
    return p;
  }

  // ---------- Scene og avspilling ----------
  var cur = null;
  function mount(el) {
    stop();
    var W = Math.max(el.clientWidth, 200), H = Math.max(el.clientHeight, 160), c = camera(W, H);
    el.innerHTML = sceneSVG(c);
    var svg = el.querySelector('svg'), q = function (id) { return svg.querySelector('#' + id); };
    var S = { el: el, c: c, svg: svg, ball: q('fs-ball'), bpat: q('fs-bpat'), bgrp: q('fs-bgrp'), trail: q('fs-trail'), shadow: q('fs-shadow'),
      net: q('fs-net'), glow: q('fs-glow'), frame: q('fs-frame'), fx: q('fs-fx'), layers: [q('fs-l0'), q('fs-l1'), q('fs-l2'), q('fs-l3')],
      keeper: bindRig(svg, 'fs-keeper', false), striker: bindRig(svg, 'fs-striker', true), wall: [] };
    for (var i = 0; i < WALL_N; i++) S.wall.push(bindRig(svg, 'fs-w' + i, false));
    S.world = document.createElementNS(NS, 'g'); S.world.setAttribute('id', 'fs-world');
    var kids = [].slice.call(svg.childNodes).filter(function (n) { return n.nodeName !== 'defs'; });
    kids.forEach(function (n) { S.world.appendChild(n); });
    svg.appendChild(S.world);
    cur = S;
    render(S, plan(3, { side: 1 }), LEAD);
    return S;
  }

  var raf = 0;
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; }

  function render(S, P, t) {
    var c = S.c, b = ball(P, t), tf = t - P.tk;
    // ball og skygge
    var zc = b.z + R, pr = project(c, b.x, b.y, zc), rpx = R * pr.s;
    S.ball.setAttribute('transform', 'translate(' + f(pr.x) + ' ' + f(pr.y) + ') scale(' + f3(rpx) + ')');
    var tilt = P.side * (P.rabona ? -24 : 18);
    S.bpat.setAttribute('transform', 'rotate(' + tilt + ') translate(' + f3(((b.phx * 2.2) % 1.1 + 1.1) % 1.1) + ' ' + f3(((b.phy * 1.9) % 1.9 + 1.9) % 1.9 / 2) + ')');
    S.bgrp.setAttribute('opacity', f3(b.o));
    var sh = project(c, b.x, b.y, 0), soft = 1 / (1 + b.z * 0.55);
    S.shadow.setAttribute('cx', f(sh.x)); S.shadow.setAttribute('cy', f(sh.y));
    S.shadow.setAttribute('rx', f(R * sh.s * (1.05 + b.z * 0.25))); S.shadow.setAttribute('ry', f(R * sh.s * 0.34 * (1 + b.z * 0.2)));
    S.shadow.setAttribute('opacity', f3(0.42 * soft * soft * b.o));
    // lag: bak rammen, mellom ramme og keeper, mellom keeper og mur, foran muren
    var layer = b.y < -0.02 ? 0 : b.y < KEEP_Y - 0.05 ? 1 : b.y < WALL_Y ? 2 : 3;
    if (S.bgrp.parentNode !== S.layers[layer]) S.layers[layer].appendChild(S.bgrp);
    // fartsspor: bånd langs banen de siste ~0.2 sekundene
    var col = P.spec.trail || P.spec.streak;
    if (col && tf > 0.02) {
      var pts = [], n = 16, span = P.spec.trail ? 0.24 : 0.12;
      for (var k = 0; k < n; k++) {
        var tt = Math.max(P.tk, t - span * k / (n - 1)), bk = ball(P, tt), q = project(c, bk.x, bk.y, bk.z + R);
        pts.push([q.x, q.y, R * q.s * (1 - k / n) * (P.spec.trail ? 0.85 : 0.55)]);
      }
      var left = [], right = [];
      for (k = 0; k < n; k++) {
        var a = pts[Math.max(0, k - 1)], z2 = pts[Math.min(n - 1, k + 1)], dx = z2[0] - a[0], dy = z2[1] - a[1], dl = Math.sqrt(dx * dx + dy * dy) || 1;
        left.push(f(pts[k][0] - dy / dl * pts[k][2]) + ' ' + f(pts[k][1] + dx / dl * pts[k][2]));
        right.unshift(f(pts[k][0] + dy / dl * pts[k][2]) + ' ' + f(pts[k][1] - dx / dl * pts[k][2]));
      }
      var fade = tf > P.T ? clamp(1 - (tf - P.T) / 0.35, 0, 1) : 1;
      S.trail.setAttribute('d', 'M' + left.join('L') + 'L' + right.join('L') + 'Z');
      S.trail.setAttribute('fill', col);
      S.trail.setAttribute('opacity', f3((P.spec.trail ? 0.75 : 0.28) * fade));
    } else S.trail.setAttribute('opacity', '0');
    // nett
    S.net.setAttribute('d', netPath(c, b.net));
    // treff i nettet: glød
    var hitT = tf - P.T;
    if (P.spec.after === 'net' && hitT > 0) {
      var gp = project(c, b.net.x, b.net.y, b.net.z), gl = clamp(b.net.u / 0.12, 0, 1) * (P.tier >= 5 ? 0.95 : 0.7);
      S.glow.setAttribute('cx', f(gp.x)); S.glow.setAttribute('cy', f(gp.y)); S.glow.setAttribute('r', f(gp.s * (P.tier >= 5 ? 1.5 : 1.1)));
      S.glow.setAttribute('opacity', f3(gl));
    } else S.glow.setAttribute('opacity', '0');
    // stang/tverrligger: risting + gnist
    var fx = '';
    if ((P.spec.after === 'post' || P.spec.after === 'bar') && hitT >= 0) {
      var amp = Math.exp(-hitT * 7) * Math.max(2, c.W * 0.006), dir = P.spec.after === 'post' ? [1, 0.25] : [0.2, 1];
      var o = amp * Math.sin(hitT * 70);
      S.frame.setAttribute('transform', 'translate(' + f(o * dir[0]) + ' ' + f(o * dir[1]) + ')');
      if (hitT < 0.32) {
        var hp = P.spec.after === 'post' ? project(c, P.side * POST, 0, P.spec.end.z) : project(c, P.spec.end.x, 0, BAR);
        var sr = hp.s * (0.35 + hitT * 2.4), so = 1 - hitT / 0.32;
        fx += '<circle cx="' + f(hp.x) + '" cy="' + f(hp.y) + '" r="' + f(sr) + '" fill="url(#fs-spark)" opacity="' + f3(so) + '"/>';
        for (var sp2 = 0; sp2 < 6; sp2++) {
          var an = sp2 * Math.PI / 3 + 0.4, r1 = sr * 0.6, r2 = sr * 1.25;
          fx += '<path d="M' + f(hp.x + Math.cos(an) * r1) + ' ' + f(hp.y + Math.sin(an) * r1) + 'L' + f(hp.x + Math.cos(an) * r2) + ' ' + f(hp.y + Math.sin(an) * r2) + '" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="' + f3(so) + '"/>';
        }
      }
    } else S.frame.removeAttribute('transform');
    // redning: hvit puls ved hansken
    if (P.spec.after === 'parry' && hitT >= 0 && hitT < 0.3) {
      var kp = project(c, P.spec.end.x, P.spec.end.y, P.spec.end.z);
      fx += '<circle cx="' + f(kp.x) + '" cy="' + f(kp.y) + '" r="' + f(kp.s * (0.3 + hitT * 2)) + '" fill="url(#fs-spark)" opacity="' + f3(1 - hitT / 0.3) + '"/>';
    }
    // rabona: stråler fra treffpunktet i nettet
    if (P.spec.burst && hitT > 0.02 && hitT < 0.6) {
      var bp = project(c, P.spec.end.x, -0.6, P.spec.end.z), bo = 1 - hitT / 0.6;
      for (var rr = 0; rr < 10; rr++) {
        var an2 = rr * Math.PI / 5, a1 = bp.s * (0.3 + hitT * 2.2), a2 = a1 + bp.s * 0.5 * bo;
        fx += '<path d="M' + f(bp.x + Math.cos(an2) * a1) + ' ' + f(bp.y + Math.sin(an2) * a1) + 'L' + f(bp.x + Math.cos(an2) * a2) + ' ' + f(bp.y + Math.sin(an2) * a2) + '" stroke="#f26a2e" stroke-width="2" stroke-linecap="round" opacity="' + f3(bo) + '"/>';
      }
    }
    S.fx.innerHTML = fx;
    // kropper
    drawRig(c, S.keeper, keeper(P, t), KEEP_Y);
    for (var i = 0; i < WALL_N; i++) drawRig(c, S.wall[i], wall(P, t, i), WALL_Y);
    var st = striker(P, t);
    drawRig(c, S.striker, st, st.y);
    // kamera: lett dytt mot målet mens ballen er i lufta, liten rist ved treff
    var zoom = 1, ox = 0, oy = 0;
    if (tf > 0) zoom = 1 + 0.045 * sm(tf / P.T) * (P.tier >= 3 ? 1 : 0.6) - (tf > P.T ? 0.02 * sm((tf - P.T) / 0.8) : 0);
    if (hitT > 0 && hitT < 0.3 && P.tier >= 2) { var kk = Math.exp(-hitT * 14) * (P.tier >= 5 ? 3 : 1.6); ox = Math.sin(hitT * 90) * kk; oy = Math.cos(hitT * 77) * kk * 0.6; }
    var cx = c.W / 2, cy = c.H * 0.36;
    S.world.setAttribute('transform', 'translate(' + f(cx + ox) + ' ' + f(cy + oy) + ') scale(' + f3(zoom) + ') translate(' + f(-cx) + ' ' + f(-cy) + ')');
  }

  // Spiller et skudd i scenen. opt: { side: 1|-1, variant: 'bar', speed: 1 }. cb kalles når utfallet er klart.
  function play(tier, opt, cb) {
    opt = opt || {};
    var S = cur; if (!S) return;
    stop();
    var P = plan(tier, opt), speed = opt.speed || 1, reduce = opt.reduce;
    var called = false, done = function () { if (!called) { called = true; if (cb) cb(P); } };
    if (reduce) { render(S, P, P.dur); done(); if (opt.onEnd) opt.onEnd(); return P; }
    var t = LEAD, last = 0;
    render(S, P, t);
    raf = requestAnimationFrame(function step(now) {
      if (!last) last = now;
      var dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); // dt-normalisering: tåler hopp i bildefrekvens
      last = now; t += dt * speed;
      if (t >= P.outcome) done();
      if (t >= P.dur) { render(S, P, P.dur); raf = 0; done(); if (opt.onEnd) opt.onEnd(); return; }
      render(S, P, t);
      raf = requestAnimationFrame(step);
    });
    return P;
  }
  function seek(tier, opt, t) { if (!cur) return; stop(); var P = plan(tier, opt); render(cur, P, t); return P; }

  return {
    mount: mount, play: play, seek: seek, stop: stop, plan: plan, ball: ball, flight: flight, keeper: keeper, wall: wall, striker: striker,
    joints: joints, camera: camera, project: project,
    GEO: { BALL_Y: BALL_Y, WALL_Y: WALL_Y, POST: POST, BAR: BAR, R: R, KEEP_Y: KEEP_Y, WALL_N: WALL_N, BODY_W: BODY_W, wallX: wallX, REACH: REACH, POST_R: POST_R }
  };
});
