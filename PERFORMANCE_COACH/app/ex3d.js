// 3D-visning av øvelser. Lastes først når en øvelse åpnes (sammen med three.js i vendor/three).
// En figur med ledd (hofte, kne, ankel, skulder, albue, rygg, nakke) styres av nøkkelposer fra exercises.js.
// Vinkler er i grader og anatomiske: positiv bøy = fleksjon, abd = ut fra kroppen, rot = utadrotasjon.
(function () {
  'use strict';
  var T = window.PCTHREE;
  var D = Math.PI / 180;

  // ---------- Mål på figuren (meter) ----------
  var M = { thigh: 0.45, shin: 0.44, ankle: 0.08, hipW: 0.1, lumbar: 0.2, chest: 0.3, shW: 0.19, upper: 0.29, fore: 0.26 };
  var STAND_Y = M.thigh + M.shin + M.ankle;

  var KEYS = ['x', 'y', 'z', 'p', 'yw', 'r', 'tf', 'tl', 'tr', 'nf',
    'sfL', 'saL', 'srL', 'eL', 'sfR', 'saR', 'srR', 'eR',
    'hfL', 'haL', 'hrL', 'kL', 'aL', 'hfR', 'haR', 'hrR', 'kR', 'aR', 'e', 'air'];

  // Nøkkelposer kan gi én verdi for begge sider: sf, sa, sr, e (albue heter el), hf, ha, hr, k, a.
  function expand(p) {
    var o = {};
    for (var k in p) {
      var v = p[k];
      if (k === 'sf' || k === 'sa' || k === 'sr' || k === 'hf' || k === 'ha' || k === 'hr' || k === 'k' || k === 'a') { o[k + 'L'] = v; o[k + 'R'] = v; }
      else if (k === 'el') { o.eL = v; o.eR = v; }
      else if (k === 'ef') o.e = v;
      else o[k] = v;
    }
    return o;
  }
  var ZERO = {}; for (var zi = 0; zi < KEYS.length; zi++) ZERO[KEYS[zi]] = 0;
  var ease = function (t) { return t * t * (3 - 2 * t); };
  // Pose ved tid t (0–1) i syklusen.
  function poseAt(keys, t) {
    var a = keys[0], b = keys[keys.length - 1];
    for (var i = 0; i < keys.length - 1; i++) if (t >= keys[i].t && t <= keys[i + 1].t) { a = keys[i]; b = keys[i + 1]; break; }
    var u = b.t > a.t ? ease((t - a.t) / (b.t - a.t)) : 0;
    var o = {};
    for (var j = 0; j < KEYS.length; j++) {
      var k = KEYS[j];
      var va = a.p[k] || 0, vb = b.p[k] || 0;
      o[k] = va + (vb - va) * u;
    }
    return o;
  }
  function phaseAt(keys, t) {
    var lab = keys[0].label;
    for (var i = 0; i < keys.length; i++) if (keys[i].t <= t + 1e-6 && keys[i].label) lab = keys[i].label;
    return lab;
  }

  // ---------- Figuren ----------
  function Figure(scene) {
    var skin = new T.MeshStandardMaterial({ color: 0xd9dde3, roughness: 0.55, metalness: 0.05 });
    var joint = new T.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 0.5 });
    var dark = new T.MeshStandardMaterial({ color: 0x2b2f36, roughness: 0.6 });
    var mats = {};
    function mat(name) { // egen farge per kroppsdel, så muskler kan markeres
      if (!mats[name]) mats[name] = skin.clone();
      return mats[name];
    }
    function cap(r, len, m) {
      var g = new T.CapsuleGeometry(r, Math.max(0.001, len - 2 * r), 6, 14);
      var mesh = new T.Mesh(g, m); mesh.castShadow = true; mesh.position.y = -len / 2; return mesh;
    }
    function sph(r, m) { var s = new T.Mesh(new T.SphereGeometry(r, 18, 14), m); s.castShadow = true; return s; }
    var G = function () { return new T.Group(); };

    var root = G(); scene.add(root);
    var pelvis = G(); root.add(pelvis);
    var pm = new T.Mesh(new T.SphereGeometry(0.15, 20, 14), mat('glutes')); pm.scale.set(1.05, 0.72, 0.78); pm.castShadow = true; pelvis.add(pm);
    var spine = G(); spine.position.y = 0.05; pelvis.add(spine);
    var lum = cap(0.115, M.lumbar + 0.06, mat('core')); lum.position.y = M.lumbar / 2; spine.add(lum);
    var chest = G(); chest.position.y = M.lumbar; spine.add(chest);
    var torso = new T.Mesh(new T.CapsuleGeometry(0.15, 0.16, 6, 18), mat('chest')); torso.scale.set(1.18, 1, 0.78);
    torso.position.y = 0.17; torso.castShadow = true; chest.add(torso);
    var back = new T.Mesh(new T.CapsuleGeometry(0.13, 0.14, 6, 14), mat('back')); back.scale.set(1.2, 1, 0.5);
    back.position.set(0, 0.18, -0.06); back.castShadow = true; chest.add(back);
    var neck = G(); neck.position.y = M.chest + 0.02; chest.add(neck);
    var nm = cap(0.05, 0.1, joint); nm.position.y = 0.05; neck.add(nm);
    var head = sph(0.105, skin); head.scale.set(0.92, 1.05, 1); head.position.y = 0.16; neck.add(head);
    var visor = new T.Mesh(new T.SphereGeometry(0.07, 14, 10), dark); visor.scale.set(1.2, 0.5, 0.6); visor.position.set(0, 0.17, 0.07); neck.add(visor);

    function arm(side) {
      var s = side === 'L' ? 1 : -1;
      var sh = G(); sh.position.set(s * M.shW, M.chest - 0.03, 0); sh.rotation.order = 'ZXY'; chest.add(sh);
      var delt = sph(0.068, mat('shoulders')); sh.add(delt);
      sh.add(cap(0.052, M.upper, mat('arms' + side)));
      var el = G(); el.position.y = -M.upper; el.rotation.order = 'ZXY'; sh.add(el);
      el.add(sph(0.045, joint));
      el.add(cap(0.042, M.fore, mat('fore')));
      var hand = G(); hand.position.y = -M.fore - 0.04; el.add(hand);
      var hm = sph(0.045, skin); hm.scale.set(0.8, 1.1, 0.6); hand.add(hm);
      return { sh: sh, el: el, hand: hand };
    }
    function leg(side) {
      var s = side === 'L' ? 1 : -1;
      var hip = G(); hip.position.set(s * M.hipW, -0.02, 0); hip.rotation.order = 'ZXY'; pelvis.add(hip);
      hip.add(cap(0.075, M.thigh, mat('thigh' + side)));
      var kn = G(); kn.position.y = -M.thigh; hip.add(kn);
      kn.add(sph(0.06, joint));
      kn.add(cap(0.055, M.shin, mat('calf' + side)));
      var an = G(); an.position.y = -M.shin; kn.add(an);
      var foot = new T.Mesh(new T.BoxGeometry(0.09, 0.06, 0.24), dark); foot.position.set(0, -M.ankle + 0.03, 0.06); foot.castShadow = true; an.add(foot);
      return { hip: hip, kn: kn, an: an };
    }
    this.root = root; this.pelvis = pelvis; this.spine = spine; this.chest = chest; this.neck = neck;
    this.L = { arm: arm('L'), leg: leg('L') }; this.R = { arm: arm('R'), leg: leg('R') };
    this.mats = mats; this.skin = skin;
    this.headMesh = head;
  }
  var tmp = new T.Vector3();
  function world(obj, x, y, z) { tmp.set(x, y, z); return obj.localToWorld(tmp).clone(); }

  Figure.prototype.apply = function (P) {
    var r = this.root;
    r.rotation.order = 'YXZ';
    r.rotation.set(P.p * D, P.yw * D, P.r * D);
    r.position.set(0, STAND_Y, 0);
    this.spine.rotation.set(P.tf * 0.45 * D, P.tr * 0.4 * D, P.tl * 0.5 * D);
    this.chest.rotation.set(P.tf * 0.55 * D, P.tr * 0.6 * D, P.tl * 0.5 * D);
    this.neck.rotation.set(P.nf * D, 0, 0);
    var sides = ['L', 'R'];
    for (var i = 0; i < 2; i++) {
      var s = sides[i], m = s === 'L' ? 1 : -1, A = this[s].arm, Lg = this[s].leg;
      A.sh.rotation.set(-P['sf' + s] * D, m * P['sr' + s] * D, m * P['sa' + s] * D);
      A.el.rotation.set(-P['e' + s] * D, 0, 0);
      Lg.hip.rotation.set(-P['hf' + s] * D, m * P['hr' + s] * D, m * P['ha' + s] * D);
      Lg.kn.rotation.set(P['k' + s] * D, 0, 0);
      Lg.an.rotation.set(P['a' + s] * D, 0, 0);
    }
    r.updateMatrixWorld(true);
  };
  // Punkter i verden: brukes til å sette figuren på gulvet, til utstyr og til sporlinjer.
  Figure.prototype.points = function () {
    var o = {};
    var self = this;
    ['L', 'R'].forEach(function (s) {
      var an = self[s].leg.an;
      o['heel' + s] = world(an, 0, -M.ankle, -0.05);
      o['toe' + s] = world(an, 0, -M.ankle, 0.18);
      o['foot' + s] = world(an, 0, -M.ankle, 0.06);
      o['knee' + s] = world(self[s].leg.kn, 0, 0, 0);
      o['hand' + s] = world(self[s].arm.hand, 0, 0, 0);
      o['elbow' + s] = world(self[s].arm.el, 0, 0, 0);
      o['shoulder' + s] = world(self[s].arm.sh, 0, 0, 0);
    });
    o.hip = world(this.pelvis, 0, 0, 0);
    o.chest = world(this.chest, 0, 0.17, 0);
    o.head = world(this.neck, 0, 0.16, 0);
    o.hands = o.handL.clone().add(o.handR).multiplyScalar(0.5);
    o.feet = o.footL.clone().add(o.footR).multiplyScalar(0.5);
    return o;
  };
  var RAD = { heelL: 0, heelR: 0, toeL: 0, toeR: 0, kneeL: 0.06, kneeR: 0.06, handL: 0.04, handR: 0.04, hip: 0.12, chest: 0.13, head: 0.11, elbowL: 0.045, elbowR: 0.045 };
  var GROUPS = {
    feet: ['heelL', 'heelR', 'toeL', 'toeR'],
    all: ['heelL', 'heelR', 'toeL', 'toeR', 'kneeL', 'kneeR', 'handL', 'handR', 'hip', 'chest', 'head', 'elbowL', 'elbowR'],
    back: ['hip', 'chest'],
    hands: ['handL', 'handR'],
  };
  function minY(P, names) {
    var m = Infinity;
    for (var i = 0; i < names.length; i++) { var p = P[names[i]]; if (p) m = Math.min(m, p.y - (RAD[names[i]] || 0)); }
    return m;
  }

  // Plasserer figuren: vertikalt på gulv/benk/stang, horisontalt så valgt fot eller hender står stille.
  // Flate føtter: ankelen settes så foten står plant (a i posen er da et tillegg, f.eks. tåhev).
  function flatFeet(P, lock) {
    var fl = lock.flat == null ? ((lock.y || 'feet') === 'feet' ? 'LR' : '') : lock.flat || '';
    if (!fl) return P;
    P = Object.assign({}, P);
    if (fl.indexOf('L') >= 0) P.aL += P.hfL - P.kL - P.p;
    if (fl.indexOf('R') >= 0) P.aR += P.hfR - P.kR - P.p;
    return P;
  }
  // Hvor mye kroppen må flyttes: vertikalt på gulv/benk/stang, horisontalt så valgt fot eller hender står stille.
  function lockDelta(pts, P, lock, ref) {
    var dy = 0, ly = lock.y || 'feet';
    if (ly === 'hang') dy = (lock.at || 2.2) - (pts.handL.y + pts.handR.y) / 2;
    else if (ly !== 'none') dy = (lock.at || 0) - minY(pts, GROUPS[ly] || GROUPS.feet);
    dy += P.y + P.air;
    var dx = P.x, dz = P.z;
    if (lock.h && ref) { var a = anchor(pts, lock.h); dx += ref.x - a.x; dz += ref.z - a.z; }
    return new T.Vector3(dx, dy, dz);
  }
  Figure.prototype.place = function (P, lock, ref) {
    this.apply(flatFeet(P, lock));
    var d = lockDelta(this.points(), P, lock, ref);
    this.root.position.add(d);
    this.root.updateMatrixWorld(true);
  };
  function anchor(pts, h) {
    if (h === 'L') return pts.footL; if (h === 'R') return pts.footR;
    if (h === 'hands') return pts.hands; if (h === 'hip') return pts.hip;
    return pts.feet;
  }

  // ---------- Utstyr ----------
  function equipment(scene, kind, opts) {
    var steel = new T.MeshStandardMaterial({ color: 0x8b939c, metalness: 0.8, roughness: 0.3 });
    var plate = new T.MeshStandardMaterial({ color: 0x1f2329, roughness: 0.7 });
    var red = new T.MeshStandardMaterial({ color: 0xd62d2d, roughness: 0.5 });
    var wood = new T.MeshStandardMaterial({ color: 0x3a3f47, roughness: 0.8 });
    var g = new T.Group(); scene.add(g);
    var fg = new T.Group(); scene.add(fg); // faste ting står stille i rommet
    var out = { group: g, fixedGroup: fg, kind: kind, fixed: [] };
    function add(mesh, parent) { mesh.castShadow = true; mesh.receiveShadow = true; (parent || g).add(mesh); return mesh; }
    if (kind === 'bar') {
      var b = add(new T.Mesh(new T.CylinderGeometry(0.014, 0.014, 2.0, 12), steel)); b.rotation.z = Math.PI / 2;
      // Skivene er halvgjennomsiktige så kroppen og musklene synes fra siden.
      var glass = new T.MeshStandardMaterial({ color: 0x3a4250, roughness: 0.5, transparent: true, opacity: 0.42, depthWrite: false });
      [-0.78, 0.78].forEach(function (x) { var pl = add(new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.06, 28), glass)); pl.castShadow = false; pl.rotation.z = Math.PI / 2; pl.position.x = x; });
    } else if (kind === 'db') {
      out.pair = [0, 1].map(function () {
        var d = new T.Group(); g.add(d);
        var h = add(new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 0.22, 10), steel), d); h.rotation.z = Math.PI / 2;
        [-0.1, 0.1].forEach(function (x) { var w = add(new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 0.05, 6), plate), d); w.rotation.z = Math.PI / 2; w.position.x = x; });
        return d;
      });
    } else if (kind === 'kb') {
      var bell = add(new T.Mesh(new T.SphereGeometry(0.11, 20, 16), plate)); bell.position.y = -0.14;
      var hd = add(new T.Mesh(new T.TorusGeometry(0.07, 0.014, 8, 20, Math.PI), plate)); hd.position.y = -0.04;
    } else if (kind === 'ball') {
      add(new T.Mesh(new T.SphereGeometry(0.13, 22, 16), red));
    } else if (kind === 'gloves') {
      out.pair = [0, 1].map(function () { var s = add(new T.Mesh(new T.SphereGeometry(0.075, 18, 14), red)); s.scale.set(1, 1.15, 1.1); return s; });
    }
    // Faste ting i rommet
    var g0 = g; g = fg;
    (opts.fixed || []).forEach(function (f) {
      var m;
      if (f.t === 'bench') { m = add(new T.Mesh(new T.BoxGeometry(f.w || 0.3, f.h || 0.42, f.l || 1.2), wood)); m.position.set(f.x || 0, (f.h || 0.42) / 2, f.z || 0); m.rotation.x = (f.tilt || 0) * D; }
      else if (f.t === 'box') { m = add(new T.Mesh(new T.BoxGeometry(0.6, f.h || 0.5, 0.5), wood)); m.position.set(f.x || 0, (f.h || 0.5) / 2, f.z || 0); }
      else if (f.t === 'pullbar') {
        m = add(new T.Mesh(new T.CylinderGeometry(0.016, 0.016, 1.4, 12), steel)); m.rotation.z = Math.PI / 2; m.position.set(0, f.h || 2.25, f.z || 0);
        [-0.7, 0.7].forEach(function (x) { var post = add(new T.Mesh(new T.CylinderGeometry(0.025, 0.025, f.h || 2.25, 10), wood)); post.position.set(x, (f.h || 2.25) / 2, f.z || 0); });
      } else if (f.t === 'mat') { m = new T.Mesh(new T.BoxGeometry(0.7, 0.012, 1.9), new T.MeshStandardMaterial({ color: 0x2d6d73, roughness: 0.9 })); m.position.set(0, 0.006, f.z || 0); m.receiveShadow = true; g.add(m); }
      else if (f.t === 'seat') { m = add(new T.Mesh(new T.BoxGeometry(0.3, 0.06, 0.3), wood)); m.position.set(0, f.h, f.z || 0); out.seat = m; }
      else if (f.t === 'rail') {
        m = add(new T.Mesh(new T.BoxGeometry(0.12, 0.06, 2.2), steel)); m.position.set(0, f.h || 0.12, f.z || 0);
        var fan = add(new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.22, 28), plate)); fan.rotation.z = Math.PI / 2; fan.position.set(0, 0.42, (f.z || 0) + 1.15);
        out.slide = add(new T.Mesh(new T.BoxGeometry(0.28, 0.06, 0.3), plate));
      }
      else if (f.t === 'bike') {
        // Spinningsykkel bygd rundt setet (0,0,0); flyttes under hoften når øvelsen lastes.
        m = new T.Group(); g.add(m); out.seatGroup = m;
        var sd = add(new T.Mesh(new T.BoxGeometry(0.16, 0.05, 0.26), plate), m); sd.position.set(0, -0.03, 0);
        var sp = add(new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 0.5, 10), steel), m); sp.position.set(0, -0.3, -0.02);
        var base = add(new T.Mesh(new T.BoxGeometry(0.5, 0.05, 1.1), wood), m); base.position.set(0, -0.92, 0.2);
        var tube = add(new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 0.9, 10), steel), m); tube.position.set(0, -0.48, 0.28); tube.rotation.x = 0.9;
        var fw = add(new T.Mesh(new T.CylinderGeometry(0.24, 0.24, 0.06, 32), plate), m); fw.rotation.z = Math.PI / 2; fw.position.set(0, -0.62, 0.55);
        var stem = add(new T.Mesh(new T.CylinderGeometry(0.025, 0.025, 0.75, 10), steel), m); stem.position.set(0, -0.2, 0.6); stem.rotation.x = -0.25;
        var hb = add(new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 0.46, 10), steel), m); hb.rotation.z = Math.PI / 2; hb.position.set(0, 0.16, 0.7);
        var crank = add(new T.Mesh(new T.CylinderGeometry(0.09, 0.09, 0.03, 20), steel), m); crank.rotation.z = Math.PI / 2; crank.position.set(0, -0.62, 0.22);
      } else if (f.t === 'cone') {
        m = add(new T.Mesh(new T.CylinderGeometry(0.02, 0.1, 0.25, 16), new T.MeshStandardMaterial({ color: 0xff7a1a }))); m.position.set(f.x || 0, 0.125, f.z || 0);
      } else if (f.t === 'sled') {
        // Slede: lav plate med to staker å skyve på.
        m = add(new T.Mesh(new T.BoxGeometry(0.6, 0.12, 0.8), steel)); m.position.set(0, 0.06, f.z || 0.9);
        [-0.22, 0.22].forEach(function (x) { var pole = add(new T.Mesh(new T.CylinderGeometry(0.022, 0.022, 1.0, 10), steel)); pole.position.set(x, 0.55, (f.z || 0.9) - 0.32); pole.rotation.x = -0.25; });
        var wt = add(new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.16, 24), plate)); wt.position.set(0, 0.2, (f.z || 0.9) + 0.1);
      } else if (f.t === 'skierg') {
        m = add(new T.Mesh(new T.BoxGeometry(0.4, 2.1, 0.16), steel)); m.position.set(0, 1.05, f.z || 0.55);
        var fan2 = add(new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.12, 24), plate)); fan2.rotation.x = Math.PI / 2; fan2.position.set(0, 1.75, (f.z || 0.55) + 0.1);
      } else if (f.t === 'water') {
        m = new T.Mesh(new T.BoxGeometry(3.2, 0.5, 4), new T.MeshStandardMaterial({ color: 0x3aa7d8, transparent: true, opacity: 0.32, roughness: 0.1, depthWrite: false }));
        m.position.set(0, 0.25, 0); g.add(m);
      } else if (f.t === 'dipbars') {
        [-0.27, 0.27].forEach(function (x) {
          var bar = add(new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.9, 12), steel)); bar.rotation.x = Math.PI / 2; bar.position.set(x, f.h || 1.2, f.z || 0.05);
          [-0.4, 0.4].forEach(function (z) { var post = add(new T.Mesh(new T.CylinderGeometry(0.025, 0.025, f.h || 1.2, 10), wood)); post.position.set(x, (f.h || 1.2) / 2, (f.z || 0.05) + z); });
        });
      } else if (f.t === 'hurdle') {
        m = add(new T.Mesh(new T.BoxGeometry(0.7, 0.03, 0.03), red)); m.position.set(f.x || 0, f.h || 0.3, f.z || 0);
      }
    });
    g = g0;
    return out;
  }
  function placeEquipment(eq, pts, fig) {
    if (!eq) return;
    if (eq.slide) eq.slide.position.set(pts.hip.x, 0.18, pts.hip.z);
    var g = eq.group;
    if (eq.kind === 'bar') {
      var a = eq.anchor === 'back' ? world(fig.chest, 0, 0.27, -0.1) : eq.anchor === 'front' ? world(fig.chest, 0, 0.29, 0.13) : pts.hands;
      g.position.copy(a);
      var dir = pts.handL.clone().sub(pts.handR);
      if (eq.anchor === 'back' || eq.anchor === 'front') dir = pts.shoulderL.clone().sub(pts.shoulderR);
      g.rotation.set(0, Math.atan2(-dir.z, dir.x), Math.atan2(dir.y, Math.hypot(dir.x, dir.z)));
    } else if (eq.kind === 'db' || eq.kind === 'gloves') {
      eq.pair[0].position.copy(pts.handL); eq.pair[1].position.copy(pts.handR);
      if (eq.kind === 'db') {
        var dl = pts.handL.clone().sub(pts.elbowL), dr = pts.handR.clone().sub(pts.elbowR);
        eq.pair[0].rotation.set(0, Math.atan2(dl.x, dl.z) + (eq.neutral ? 0 : Math.PI / 2), 0);
        eq.pair[1].rotation.set(0, Math.atan2(dr.x, dr.z) + (eq.neutral ? 0 : Math.PI / 2), 0);
      }
    } else if (eq.kind === 'kb' || eq.kind === 'ball') {
      g.position.copy(pts.hands);
    }
  }


  // ---------- Kroppen: ferdig rigget modell (vendor/body/body.glb) ----------
  // Leddfiguren over er et usynlig skjelett. Hvert bein i modellen følger sitt segment:
  // verdensrotasjon = segmentets rotasjon × (segmentets nøytrale rotasjon)⁻¹ × beinets nøytrale rotasjon,
  // der nøytral er stående med armene ned. Bakken låses mot modellens egne føtter og hender.
  var MAP = {
    Hips: 'pelvis', Spine: 'spine', Spine1: 'spine1', Spine2: 'chest', Neck: 'neck', Head: 'neck',
    LeftShoulder: 'chest', RightShoulder: 'chest',
    LeftArm: 'L.arm.sh', LeftForeArm: 'L.arm.el', LeftHand: 'L.arm.el',
    RightArm: 'R.arm.sh', RightForeArm: 'R.arm.el', RightHand: 'R.arm.el',
    LeftUpLeg: 'L.leg.hip', LeftLeg: 'L.leg.kn', LeftFoot: 'L.leg.an',
    RightUpLeg: 'R.leg.hip', RightLeg: 'R.leg.kn', RightFoot: 'R.leg.an',
  };
  var qa = new T.Quaternion(), qb = new T.Quaternion();
  function segQuat(fig, key, out) {
    if (key === 'spine1') { fig.spine.getWorldQuaternion(qa); fig.chest.getWorldQuaternion(qb); return out.copy(qa).slerp(qb, 0.5); }
    var o = key === 'pelvis' ? fig.pelvis : key === 'spine' ? fig.spine : key === 'chest' ? fig.chest : key === 'neck' ? fig.neck : null;
    if (!o) { var p = key.split('.'); o = fig[p[0]][p[1]][p[2]]; }
    return o.getWorldQuaternion(out);
  }
  var bodyWait = {};
  function loadBody(url) {
    if (!bodyWait[url]) bodyWait[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error('body ' + r.status); return r.arrayBuffer(); })
      .catch(function (e) { delete bodyWait[url]; throw e; });
    return bodyWait[url];
  }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  // Hver hjørne har egen markeringsfarge (aCol), styrke (aHi) og puls (aPu), så hver muskelgruppe kan få sin farge.
  function hiPatch(uni) {
    return function (sh) {
        sh.uniforms.uE = uni.uE; sh.uniforms.uHC = uni.uHC; sh.uniforms.uT = uni.uT;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aHi;\nattribute vec3 aCol;\nattribute float aPu;\nvarying float vHi;\nvarying vec3 vCol;\nvarying float vPu;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvHi = aHi; vCol = aCol; vPu = aPu;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uE;\nuniform float uT;\nuniform vec3 uHC;\nvarying float vHi;\nvarying vec3 vCol;\nvarying float vPu;')
          .replace('#include <color_fragment>', '#include <color_fragment>\nfloat pz = 1.0 - vPu * 0.45 * (0.5 + 0.5 * sin(uT * 4.0));\nfloat hk = clamp(vHi, 0.0, 1.0) * (0.55 + 0.45 * uE) * pz;\ndiffuseColor.rgb = mix(diffuseColor.rgb, vCol, hk);')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vCol * clamp(vHi, 0.0, 1.0) * (0.22 * uE + vPu * 0.25 * (0.5 + 0.5 * sin(uT * 4.0)));');
    };
  }
  function hiAttrs(m) {
    var nv = m.geometry.attributes.position.count;
    m.geometry.setAttribute('aHi', new T.BufferAttribute(new Float32Array(nv), 1));
    m.geometry.setAttribute('aCol', new T.BufferAttribute(new Float32Array(nv * 3), 3));
    m.geometry.setAttribute('aPu', new T.BufferAttribute(new Float32Array(nv), 1));
  }

  function Body(scene, gltf, fig) {
    var self = this;
    var model = gltf.scene; this.model = model; scene.add(model);
    var bones = {}; var meshes = [];
    model.traverse(function (o) {
      if (o.isBone) bones[o.name.replace(/^mixamorig:?/, '')] = o;
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false; meshes.push(o); }
    });
    this.bones = bones;
    model.updateMatrixWorld(true);
    var wp = function (b) { return bones[b].getWorldPosition(new T.Vector3()); };
    // Høyde og retning: modellen skal stå mot +Z, ca. 1,80 m.
    var h = wp('HeadTop_End').y - Math.min(wp('LeftToe_End').y, wp('LeftFoot').y);
    model.scale.multiplyScalar(1.8 / h);
    if (wp('LeftUpLeg').x * (1.8 / h) < 0) model.rotation.y = Math.PI;
    model.updateMatrixWorld(true);
    // Muskelkart fra hvilestillingen (T-stilling): hver hjørne får en vekt per muskelgruppe.
    this.surface = null;
    meshes.forEach(function (m) { if (/Surface|HighLimbs/i.test(m.name + ' ' + (m.material && m.material.name))) self.surface = m; });
    if (!this.surface) this.surface = meshes[meshes.length - 1];
    meshes.forEach(function (m) {
      var isS = m === self.surface;
      m.material = new T.MeshStandardMaterial({ color: isS ? 0xdfe2e6 : 0xaeb5be, roughness: isS ? 0.48 : 0.4, metalness: isS ? 0.02 : 0.15 });
    });
    this.uni = { uE: { value: 0.5 }, uHC: { value: new T.Color(0xe8432f) }, uT: { value: 0 } };
    var patch = hiPatch(this.uni);
    // Muskelkart fra hvilestillingen: hver hjørne får en vekt per muskelgruppe. Leddkulene (magen, bekkenet) bare for kroppen.
    this.hiMeshes = meshes.map(function (m) {
      var allowed = m === self.surface ? null : ['core', 'glutes', 'back', 'chest'];
      hiAttrs(m);
      m.material.onBeforeCompile = patch;
      return { mesh: m, groups: self.muscleMap(m, wp), allowed: allowed };
    });
    // Nøytral stilling: armer og bein rett ned.
    var down = new T.Vector3(0, -1, 0);
    var aim = function (b, child) {
      var bw = bones[b].getWorldQuaternion(new T.Quaternion());
      var dir = wp(child).sub(wp(b)).normalize();
      var q = new T.Quaternion().setFromUnitVectors(dir, down).multiply(bw);
      var pw = bones[b].parent.getWorldQuaternion(new T.Quaternion());
      bones[b].quaternion.copy(pw.invert().multiply(q)); model.updateMatrixWorld(true);
    };
    aim('LeftArm', 'LeftForeArm'); aim('RightArm', 'RightForeArm'); aim('LeftForeArm', 'LeftHand'); aim('RightForeArm', 'RightHand');
    aim('LeftUpLeg', 'LeftLeg'); aim('RightUpLeg', 'RightLeg'); aim('LeftLeg', 'LeftFoot'); aim('RightLeg', 'RightFoot');
    // Lett krummede fingre, som et avslappet grep.
    for (var fb in bones) {
      var mm = /^(Left|Right)Hand(Index|Middle|Ring|Pinky)([123])$/.exec(fb);
      if (mm) bones[fb].rotateX((mm[3] === '1' ? 0.5 : 0.7));
      var th = /^(Left|Right)HandThumb([23])$/.exec(fb);
      if (th) bones[fb].rotateX(0.3);
    }
    model.updateMatrixWorld(true);
    this.rest = {}; for (var b in bones) this.rest[b] = bones[b].quaternion.clone();
    // Punkter på kroppen, lagret i beinets eget rom.
    var toeY = Math.min(wp('LeftToe_End').y, wp('LeftToeBase').y);
    var loc = function (b, v) { return bones[b].worldToLocal(v.clone()); };
    var fL = wp('LeftFoot'), fR = wp('RightFoot'), eL = wp('LeftToe_End'), eR = wp('RightToe_End');
    this.pts = {
      heelL: ['LeftFoot', loc('LeftFoot', new T.Vector3(fL.x, toeY, fL.z - 0.05))], heelR: ['RightFoot', loc('RightFoot', new T.Vector3(fR.x, toeY, fR.z - 0.05))],
      toeL: ['LeftToeBase', loc('LeftToeBase', new T.Vector3(eL.x, toeY, eL.z))], toeR: ['RightToeBase', loc('RightToeBase', new T.Vector3(eR.x, toeY, eR.z))],
      footL: ['LeftToeBase', new T.Vector3()], footR: ['RightToeBase', new T.Vector3()],
      kneeL: ['LeftLeg', new T.Vector3()], kneeR: ['RightLeg', new T.Vector3()],
      handL: ['LeftHandMiddle1', new T.Vector3()], handR: ['RightHandMiddle1', new T.Vector3()],
      elbowL: ['LeftForeArm', new T.Vector3()], elbowR: ['RightForeArm', new T.Vector3()],
      shoulderL: ['LeftArm', new T.Vector3()], shoulderR: ['RightArm', new T.Vector3()],
      hip: ['Hips', new T.Vector3()], chest: ['Spine2', new T.Vector3()],
      head: ['Head', loc('Head', wp('Head').add(new T.Vector3(0, 0.09, 0)))],
    };
    // Segmentenes nøytrale rotasjon fra leddfiguren.
    fig.apply(ZERO); fig.root.position.set(0, 0, 0); fig.root.updateMatrixWorld(true);
    this.C = {}; this.order = [];
    var gq = new T.Quaternion();
    for (var name in MAP) {
      if (!bones[name]) continue;
      segQuat(fig, MAP[name], gq);
      this.C[name] = gq.clone().invert().multiply(bones[name].getWorldQuaternion(new T.Quaternion()));
    }
    // Rekkefølge fra roten og ut, så foreldrenes rotasjon alltid er satt først.
    bones.Hips.traverse(function (o) { var n = o.name.replace(/^mixamorig:?/, ''); if (self.C[n]) self.order.push(n); });
    this.hipOff = new T.Vector3();
  }
  Body.prototype.muscleMap = function (mesh, wp) {
    var g = mesh.geometry, pos = g.attributes.position, nor = g.attributes.normal, si = g.attributes.skinIndex, sw = g.attributes.skinWeight;
    var names = mesh.skeleton.bones.map(function (b) { return b.name.replace(/^mixamorig:?/, ''); });
    var n = pos.count, M = mesh.matrixWorld;
    mesh.skeleton.update();
    var hipY = wp('Hips').y, shL = wp('LeftArm'), shR = wp('RightArm'), knY = wp('LeftLeg').y;
    var out = {}; ['quads', 'hams', 'glutes', 'calves', 'adductors', 'core', 'chest', 'back', 'shoulders', 'arms', 'fore'].forEach(function (k) { out[k] = new Float32Array(n); });
    var v = new T.Vector3(), nn = new T.Vector3();
    for (var i = 0; i < n; i++) {
      v.fromBufferAttribute(pos, i); nn.fromBufferAttribute(nor, i).multiplyScalar(0.02).add(v);
      mesh.applyBoneTransform(i, v); mesh.applyBoneTransform(i, nn);
      v.applyMatrix4(M); nn.applyMatrix4(M).sub(v).normalize();
      var w = {};
      for (var j = 0; j < 4; j++) { var bn = names[si.getComponent(i, j)]; var ww = sw.getComponent(i, j); if (ww > 0) w[bn] = (w[bn] || 0) + ww; }
      var W = function (a, b) { return (w[a] || 0) + (b ? w[b] || 0 : 0); };
      var front = smooth(-0.05, 0.45, nn.z), backS = smooth(-0.05, 0.45, -nn.z);
      var side = v.x >= 0 ? 1 : -1; var inner = smooth(0.1, 0.6, -nn.x * side);
      var up = W('LeftUpLeg', 'RightUpLeg'), low = W('LeftLeg', 'RightLeg');
      var thighPos = smooth(knY + 0.06, knY + 0.14, v.y);
      out.quads[i] = up * front * (1 - inner * 0.7) * thighPos;
      out.hams[i] = up * backS * smooth(hipY - 0.06, hipY - 0.16, v.y) * thighPos;
      out.adductors[i] = up * inner * smooth(knY + 0.1, knY + 0.25, v.y);
      out.glutes[i] = Math.min(1, W('Hips') + up) * backS * smooth(hipY - 0.32, hipY - 0.18, v.y) * smooth(hipY + 0.12, hipY + 0.02, v.y);
      out.calves[i] = low * backS * smooth(0.12, 0.2, v.y);
      var trunk = Math.min(1, W('Hips') * smooth(hipY - 0.02, hipY + 0.06, v.y) + W('Spine', 'Spine1') + W('Spine2') + W('LeftShoulder', 'RightShoulder') * 0.5);
      var notSide = smooth(0.05, 0.35, 1 - Math.abs(nn.y));
      out.core[i] = trunk * smooth(-0.6, -0.1, nn.z) * smooth(hipY - 0.04, hipY + 0.04, v.y) * smooth(shL.y - 0.24, shL.y - 0.32, v.y) * notSide;
      out.chest[i] = trunk * smooth(0.2, 0.6, nn.z) * smooth(shL.y - 0.3, shL.y - 0.22, v.y) * smooth(shL.y + 0.02, shL.y - 0.05, v.y) * smooth(0.01, 0.05, Math.abs(v.x));
      out.back[i] = trunk * backS * smooth(hipY + 0.02, hipY + 0.1, v.y) * smooth(shL.y + 0.1, shL.y + 0.02, v.y);
      var dS = Math.min(v.distanceTo(shL), v.distanceTo(shR));
      var arm = W('LeftArm', 'RightArm');
      out.shoulders[i] = Math.min(1, arm + W('LeftShoulder', 'RightShoulder')) * smooth(0.16, 0.07, dS);
      out.arms[i] = arm * smooth(0.08, 0.14, dS);
      out.fore[i] = W('LeftForeArm', 'RightForeArm') + W('LeftHand', 'RightHand') * 0.4;
    }
    return out;
  };
  Body.prototype.highlight = function (list) {
    var c = this.uni.uHC.value;
    this.hiMeshes.forEach(function (h) {
      var hi = h.mesh.geometry.attributes.aHi; var a = hi.array; a.fill(0);
      var col = h.mesh.geometry.attributes.aCol.array;
      for (var i = 0; i < a.length; i++) { col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
      h.mesh.geometry.attributes.aPu.array.fill(0);
      (list || []).forEach(function (k) {
        var g = h.groups[k]; if (!g || (h.allowed && h.allowed.indexOf(k) < 0)) return;
        for (var i = 0; i < a.length; i++) a[i] = Math.max(a[i], g[i]);
      });
      hi.needsUpdate = true; h.mesh.geometry.attributes.aCol.needsUpdate = true; h.mesh.geometry.attributes.aPu.needsUpdate = true;
    });
  };
  // Farger hver muskelgruppe for seg: spec[gruppe] = { c: '#rrggbb', s: 0–1, pulse: 0–1 }.
  // Hver hjørne tar fargen til gruppen den hører mest til, så overgangene blir myke.
  Body.prototype.paint = function (spec) {
    var cols = {}; for (var k in spec) cols[k] = new T.Color(spec[k].c);
    this.hiMeshes.forEach(function (h) {
      var A = h.mesh.geometry.attributes, a = A.aHi.array, col = A.aCol.array, pu = A.aPu.array;
      for (var i = 0; i < a.length; i++) {
        var best = 0, bk = null;
        for (var gk in h.groups) {
          if (h.allowed && h.allowed.indexOf(gk) < 0) continue;
          var w = h.groups[gk][i]; if (w > best) { best = w; bk = gk; }
        }
        var sp = bk && spec[bk];
        if (!sp) { a[i] = 0; pu[i] = 0; continue; }
        var c = cols[bk];
        a[i] = best * (sp.s == null ? 1 : sp.s); pu[i] = sp.pulse || 0;
        col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
      }
      A.aHi.needsUpdate = true; A.aCol.needsUpdate = true; A.aPu.needsUpdate = true;
    });
  };
  // Posisjon og normal for hver hjørne i stillingen kroppen står i nå (brukes til å finne hva som ble trykket på).
  Body.prototype.snapshot = function () {
    var out = []; var v = new T.Vector3(), nn = new T.Vector3();
    this.hiMeshes.forEach(function (h) {
      var m = h.mesh, g = m.geometry, pos = g.attributes.position, nor = g.attributes.normal, n = pos.count, M = m.matrixWorld;
      var sk = !!m.isSkinnedMesh;
      if (sk) m.skeleton.update();
      var P = new Float32Array(n * 3), N = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) {
        v.fromBufferAttribute(pos, i); nn.fromBufferAttribute(nor, i).normalize().multiplyScalar(0.02).add(v);
        if (sk) { m.applyBoneTransform(i, v); m.applyBoneTransform(i, nn); }
        v.applyMatrix4(M); nn.applyMatrix4(M).sub(v).normalize();
        P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; N[i * 3] = nn.x; N[i * 3 + 1] = nn.y; N[i * 3 + 2] = nn.z;
      }
      out.push({ h: h, P: P, N: N });
    });
    this.snap = out;
    // Midtpunkt for hver gruppe, så kameraet kan zoome inn dit.
    var acc = {};
    out.forEach(function (o) {
      for (var gk in o.h.groups) {
        if (o.h.allowed && o.h.allowed.indexOf(gk) < 0) continue;
        var g = o.h.groups[gk], s = acc[gk] || (acc[gk] = [0, 0, 0, 0, 1e9, -1e9]);
        for (var i = 0; i < g.length; i++) if (g[i] > 0.5) {
          s[0] += o.P[i * 3]; s[1] += o.P[i * 3 + 1]; s[2] += o.P[i * 3 + 2]; s[3]++;
          s[4] = Math.min(s[4], o.P[i * 3 + 1]); s[5] = Math.max(s[5], o.P[i * 3 + 1]);
        }
      }
    });
    this.centers = {};
    for (var k in acc) if (acc[k][3]) this.centers[k] = { p: new T.Vector3(acc[k][0] / acc[k][3], acc[k][1] / acc[k][3], acc[k][2] / acc[k][3]), h: acc[k][5] - acc[k][4] };
  };
  Body.prototype.pose = function (fig) {
    var bones = this.bones, gq = new T.Quaternion(), pw = new T.Quaternion(), tw = new T.Quaternion();
    for (var b in this.rest) bones[b].quaternion.copy(this.rest[b]);
    this.model.updateMatrixWorld(true);
    for (var i = 0; i < this.order.length; i++) {
      var n = this.order[i], bone = bones[n];
      segQuat(fig, MAP[n], gq);
      tw.copy(gq).multiply(this.C[n]);
      bone.parent.getWorldQuaternion(pw);
      bone.quaternion.copy(pw.invert().multiply(tw));
      bone.updateMatrixWorld(true);
    }
    // Hoftene der leddfigurens bekken er.
    this.model.position.add(fig.pelvis.getWorldPosition(new T.Vector3()).sub(bones.Hips.getWorldPosition(new T.Vector3())));
    this.model.updateMatrixWorld(true);
  };
  Body.prototype.points = function () {
    var o = {};
    for (var k in this.pts) { var p = this.pts[k]; o[k] = this.bones[p[0]].localToWorld(p[1].clone()); }
    o.hands = o.handL.clone().add(o.handR).multiplyScalar(0.5);
    o.feet = o.footL.clone().add(o.footR).multiplyScalar(0.5);
    return o;
  };
  Body.prototype.shift = function (d) { this.model.position.add(d); this.model.updateMatrixWorld(true); };

  // ---------- Anatomimodell (vendor/anatomy/anatomy2.glb) ----------
  // Musklene fra BodyParts3D, én mesh per muskelgruppe (navnet på meshen er gruppen), pluss hud for hode, hender og føtter.
  // Står stille: brukes bare i anatomivisningen, ikke til øvelsene.
  function AnatBody(scene, gltf, fig, sex) {
    var self = this;
    var model = gltf.scene; this.model = model; this.fig = fig; scene.add(model);
    this.uni = { uE: { value: 0.5 }, uHC: { value: new T.Color(0xe8432f) }, uT: { value: 0 } };
    var patch = hiPatch(this.uni);
    var muscle = new T.MeshStandardMaterial({ color: 0xdca596, roughness: 0.52, metalness: 0, side: T.DoubleSide });
    var bone = new T.MeshStandardMaterial({ color: 0xe8dfcc, roughness: 0.75, metalness: 0, side: T.DoubleSide });
    var female = sex === 'kvinne';
    // Bak alle meshene inn i verdenskoordinater, så formen kan endres (kvinneversjon) og plukking stemmer.
    model.updateMatrixWorld(true);
    var meshes = [], v = new T.Vector3();
    model.traverse(function (o) { if (o.isMesh) meshes.push(o); });
    var headBox = null;
    meshes.forEach(function (o) {
      var g = o.geometry, pos = g.attributes.position, n = pos.count, P = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
        if (female) femaleShape(v);
        P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z;
      }
      var ng = new T.BufferGeometry(); ng.setAttribute('position', new T.BufferAttribute(P, 3)); if (g.index) ng.setIndex(g.index.clone());
      ng.computeVertexNormals(); o.geometry = ng; g.dispose();
      model.attach(o); o.position.set(0, 0, 0); o.quaternion.identity(); o.scale.set(1, 1, 1);
      if (o.name === 'skin_head') { ng.computeBoundingBox(); headBox = ng.boundingBox.clone(); }
    });
    model.position.set(0, 0, 0); model.quaternion.identity(); model.scale.set(1, 1, 1);
    this.hiMeshes = [];
    meshes.forEach(function (o) {
      o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
      if (o.name === 'skin_head') { o.visible = false; return; }
      if (o.name === 'skeleton') { o.material = bone; return; }
      if (o.name === 'hands_feet' || /^skin/.test(o.name)) { o.material = muscle; return; }
      o.material = muscle.clone(); o.material.onBeforeCompile = patch;
      hiAttrs(o);
      var groups = {}; groups[o.name] = new Float32Array(o.geometry.attributes.position.count).fill(1);
      self.hiMeshes.push({ mesh: o, groups: groups, allowed: null });
    });
    if (!this.hiMeshes.length) throw new Error('anatomy: ingen muskler');
    if (headBox) model.add(toonHead(headBox, female));
    if (female) { var ch = meshes.filter(function (o) { return o.name === 'chest'; })[0]; if (ch) model.add(bust(ch)); }
    model.updateMatrixWorld(true);
  }
  // Kvinneversjon: litt lavere, smalere skuldre og midje, bredere hofter. Modellen er 1,78 m med y opp.
  function femaleShape(v) {
    var g = function (y, c, w) { var d = (y - c) / w; return Math.exp(-d * d); };
    var y = v.y, sx = 1 - 0.09 * g(y, 1.40, 0.13) - 0.07 * g(y, 1.08, 0.07) + 0.08 * g(y, 0.90, 0.10) + 0.03 * g(y, 0.70, 0.12);
    v.x *= sx; v.z *= 1 - 0.04 * g(y, 1.35, 0.2);
    v.multiplyScalar(0.94);
  }
  // Vennlig tegnefilmhode i stedet for et realistisk ansikt: rundt hode, store øyne og et smil.
  function toonHead(box, female) {
    var g = new T.Group(); g.name = 'toonHead';
    var c = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3());
    var rx = sz.x * 0.52, ry = sz.y * 0.5, rz = sz.z * 0.5, r = Math.max(rx, rz);
    var skin = new T.MeshStandardMaterial({ color: 0xf1c7ad, roughness: 0.55, metalness: 0 });
    var dark = new T.MeshStandardMaterial({ color: 0x2a2230, roughness: 0.25, metalness: 0 });
    var white = new T.MeshBasicMaterial({ color: 0xffffff });
    var hair = new T.MeshStandardMaterial({ color: female ? 0x5a3a2a : 0x3b2c24, roughness: 0.6, metalness: 0 });
    var blush = new T.MeshBasicMaterial({ color: 0xf08a8a, transparent: true, opacity: 0.45, depthWrite: false });
    var lip = new T.MeshStandardMaterial({ color: 0xa44a55, roughness: 0.4, metalness: 0 });
    function add(geo, m, x, y, z, sx, sy, sz2) { var o = new T.Mesh(geo, m); o.position.set(x, y, z); if (sx) o.scale.set(sx, sy, sz2); o.castShadow = true; g.add(o); return o; }
    var sph = new T.SphereGeometry(1, 40, 28);
    var hy = c.y + ry * 0.1, hr = r * 1.02;
    add(sph, skin, c.x, hy, c.z, hr, ry * 0.95, hr); // hodet
    var fz = c.z + hr * 0.93; // forsiden av ansiktet
    [-1, 1].forEach(function (s) {
      add(sph, dark, c.x + s * hr * 0.36, hy + ry * 0.08, fz - hr * 0.08, hr * 0.15, hr * 0.19, hr * 0.08); // øye
      add(sph, white, c.x + s * hr * 0.36 + hr * 0.04, hy + ry * 0.14, fz - hr * 0.01, hr * 0.04, hr * 0.04, hr * 0.02); // glimt
      var br = add(new T.CapsuleGeometry(1, 2.2, 4, 8), dark, c.x + s * hr * 0.37, hy + ry * 0.36, fz - hr * 0.12, hr * 0.03, hr * 0.06, hr * 0.03); // øyenbryn
      br.rotation.z = Math.PI / 2 + s * 0.18;
      add(new T.CircleGeometry(1, 24), blush, c.x + s * hr * 0.55, hy - ry * 0.12, fz - hr * 0.2, hr * 0.12, hr * 0.08, 1).rotation.y = s * 0.55; // kinn
      add(sph, skin, c.x + s * hr * 0.98, hy - ry * 0.02, c.z, hr * 0.13, hr * 0.2, hr * 0.1); // øre
    });
    var sm = add(new T.TorusGeometry(hr * 0.25, hr * 0.038, 8, 24, Math.PI * 0.8), lip, c.x, hy - ry * 0.2, fz - hr * 0.06);
    sm.rotation.z = Math.PI + Math.PI * 0.1; // smil
    add(sph, skin, c.x, hy - ry * 0.02, fz + hr * 0.02, hr * 0.08, hr * 0.07, hr * 0.07); // nese
    // Hår: en kappe over issen og bakhodet, og hestehale for kvinneversjonen.
    var cap = add(new T.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), hair, c.x, hy + ry * 0.12, c.z - hr * 0.04, hr * 1.06, ry * 0.92, hr * 1.08);
    cap.rotation.x = -0.35;
    if (female) {
      add(sph, hair, c.x, hy + ry * 0.2, c.z - hr * 1.02, hr * 0.32, hr * 0.32, hr * 0.32);
      add(new T.CapsuleGeometry(1, 2.4, 6, 12), hair, c.x, hy - ry * 0.45, c.z - hr * 1.12, hr * 0.2, hr * 0.28, hr * 0.2).rotation.x = 0.25;
    }
    return g;
  }
  // Bryst for kvinneversjonen: diskret, i en tone mellom hud og muskel.
  function bust(chest) {
    chest.geometry.computeBoundingBox();
    var b = chest.geometry.boundingBox, w = b.max.x - b.min.x, cx = (b.max.x + b.min.x) / 2;
    var y = b.min.y + (b.max.y - b.min.y) * 0.32, z = b.max.z - 0.035;
    var m = new T.MeshStandardMaterial({ color: 0xe0ac98, roughness: 0.6, metalness: 0 });
    var g = new T.Group(); g.name = 'bust';
    [-1, 1].forEach(function (s) {
      var o = new T.Mesh(new T.SphereGeometry(1, 32, 24), m); o.scale.set(w * 0.175, w * 0.16, w * 0.13); o.position.set(cx + s * w * 0.215, y, z); o.castShadow = true; g.add(o);
    });
    return g;
  }
  AnatBody.prototype.highlight = function (list) { Body.prototype.highlight.call(this, list); };
  AnatBody.prototype.paint = function (spec) { Body.prototype.paint.call(this, spec); };
  AnatBody.prototype.snapshot = function () { Body.prototype.snapshot.call(this); };
  AnatBody.prototype.pose = function () {};
  AnatBody.prototype.points = function () { return this.fig.points(); };
  AnatBody.prototype.shift = function () {};


  // ---------- Omgivelse: et treningsrom eller en løpebane, i dempede gråtoner ----------
  // Tåke i samme farge som bakgrunnen gjør at rommet nesten forsvinner. Det kommer fram når man snur figuren
  // og lyset fra taket eller lyskasterne treffer utstyret.
  function environment(scene, kind, bgCss) {
    // Alltid mørkt rom, uansett tema: figuren står i lyset, rommet rundt er dempet.
    var dark = true;
    var bg = new T.Color(0x101215);
    scene.fog = new T.Fog(bg, 3.2, kind === 'track' ? 22 : 12.5);
    var g = new T.Group(); g.name = 'env'; scene.add(g);
    var tone = function (l, d) { return new T.MeshStandardMaterial({ color: dark ? d : l, roughness: 0.85, metalness: 0.05 }); };
    var metal = new T.MeshStandardMaterial({ color: dark ? 0x474d55 : 0xc3c9cf, roughness: 0.35, metalness: 0.7 });
    var rubber = tone(0xbcc2c8, 0x1a1d21), pale = tone(0xe2e6ea, 0x2e3237), mid = tone(0xcfd4d9, 0x23272c);
    var glow = new T.MeshBasicMaterial({ color: dark ? 0xb8bec6 : 0xffffff, fog: true });
    function box(w, h, d, x, y, z, m, ry) { var o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; g.add(o); return o; }
    function cyl(r, h, x, y, z, m, axis) { var o = new T.Mesh(new T.CylinderGeometry(r, r, h, 20), m); o.position.set(x, y, z); if (axis === 'x') o.rotation.z = Math.PI / 2; if (axis === 'z') o.rotation.x = Math.PI / 2; g.add(o); return o; }
    function group(x, z, ry) { var k = new T.Group(); k.position.set(x, 0, z); k.rotation.y = ry || 0; g.add(k); return k; }
    function to(k, o) { g.remove(o); k.add(o); return o; }
    function plane(w, d, x, y, z, m) { var o = new T.Mesh(new T.PlaneGeometry(w, d), m); o.rotation.x = -Math.PI / 2; o.position.set(x, y, z); g.add(o); return o; }
    if (kind === 'track') {
      // Banen går langs z (figuren løper mot kameraet forfra). Seks baner à 1,22 m, figuren i bane 3.
      var lane = 1.22, x0 = -2.5 * lane - lane / 2;
      plane(6 * lane, 80, x0 + 3 * lane, -0.004, 0, tone(0xb6bcc2, 0x262a2f));
      var line = new T.MeshBasicMaterial({ color: dark ? 0x6b7178 : 0xf4f6f8, fog: true });
      for (var i = 0; i <= 6; i++) plane(0.05, 80, x0 + i * lane, -0.002, 0, line);
      plane(30, 80, x0 - 15 - 0.15, -0.006, 0, tone(0xc3c9ce, 0x1d2125)); // innebane
      box(0.15, 0.06, 80, x0 - 0.08, 0.03, 0, pale); // kantstein
      plane(30, 80, x0 + 6 * lane + 15, -0.006, 0, tone(0xb9c0c6, 0x1f2327));
      // Hekker i nabobanene og startblokker
      [[-1, 5], [1, 5], [-1, -6], [2, -6], [-2, 11]].forEach(function (h) {
        var k = group(h[0] * lane, h[1]);
        to(k, box(1.0, 0.06, 0.03, 0, 0.84, 0, pale)); to(k, box(0.03, 0.84, 0.03, -0.48, 0.42, 0, metal)); to(k, box(0.03, 0.84, 0.03, 0.48, 0.42, 0, metal));
        to(k, box(0.03, 0.03, 0.6, -0.48, 0.015, -0.15, metal)); to(k, box(0.03, 0.03, 0.6, 0.48, 0.015, -0.15, metal));
      });
      var sb = group(lane * 2, -3); to(sb, box(0.08, 0.04, 0.8, 0, 0.02, 0, metal)); to(sb, box(0.16, 0.14, 0.06, 0, 0.08, 0.1, mid)).rotation.x = -0.6; to(sb, box(0.16, 0.12, 0.06, 0, 0.07, -0.2, mid)).rotation.x = -0.6;
      // Tribune på langsiden og lyskastermaster
      for (var r = 0; r < 7; r++) box(2, 0.45, 60, 9 + r * 0.8, 0.22 + r * 0.45, 0, r % 2 ? mid : pale);
      [-14, 0, 14].forEach(function (z) {
        cyl(0.12, 14, -12, 7, z, metal); var hd = box(2.2, 0.9, 0.3, -12, 14, z, mid); hd.rotation.y = Math.PI / 2;
        box(0.05, 0.7, 2, -11.82, 14, z, glow);
      });
    } else {
      // Treningsrom 14 × 14 m med gummigulv, stativ, benk, manualer, vektskiver og kettlebells.
      var W = 7;
      plane(2 * W, 2 * W, 0, -0.004, 0, rubber);
      var seam = new T.MeshBasicMaterial({ color: dark ? 0x1b1e22 : 0xaab1b8, fog: true });
      for (var sx = -W + 1; sx < W; sx++) { plane(0.012, 2 * W, sx, -0.003, 0, seam); plane(2 * W, 0.012, 0, -0.003, sx, seam); }
      box(2 * W, 4, 0.2, 0, 2, -W, pale); box(2 * W, 4, 0.2, 0, 2, W, pale); box(0.2, 4, 2 * W, -W, 2, 0, pale); box(0.2, 4, 2 * W, W, 2, 0, pale);
      box(6, 2, 0.02, 0, 1.3, -W + 0.12, new T.MeshStandardMaterial({ color: dark ? 0x3a4047 : 0xdfe5ea, roughness: 0.08, metalness: 0.9 })); // speil
      for (var lx = -4; lx <= 4; lx += 4) for (var lz = -4; lz <= 4; lz += 4) box(1.6, 0.03, 0.18, lx, 3.93, lz, glow); // lysrør i taket
      // Knebøystativ med stang
      var rk = group(-3.9, -3.4, 0.5);
      [[-0.6, -0.5], [0.6, -0.5], [-0.6, 0.5], [0.6, 0.5]].forEach(function (q) { to(rk, box(0.07, 2.3, 0.07, q[0], 1.15, q[1], metal)); });
      to(rk, box(1.3, 0.06, 0.06, 0, 2.28, -0.5, metal)); to(rk, box(1.3, 0.06, 0.06, 0, 2.28, 0.5, metal));
      to(rk, cyl(0.014, 2.2, 0, 1.4, 0.5, metal, 'x'));
      [-0.95, 0.95].forEach(function (px) { to(rk, cyl(0.22, 0.05, px, 1.4, 0.5, mid, 'x')); });
      // Benk
      var bn = group(3.5, -3.3, -0.4);
      to(bn, box(0.3, 0.06, 1.2, 0, 0.44, 0, mid)); to(bn, box(0.06, 0.42, 0.06, 0, 0.21, -0.48, metal)); to(bn, box(0.06, 0.42, 0.06, 0, 0.21, 0.48, metal));
      to(bn, box(0.5, 0.04, 0.06, 0, 0.02, -0.48, metal)); to(bn, box(0.5, 0.04, 0.06, 0, 0.02, 0.48, metal));
      // Manualstativ langs veggen
      var dr = group(0, -W + 0.6);
      to(dr, box(4.2, 0.05, 0.5, 0, 0.55, 0, metal)); to(dr, box(4.2, 0.05, 0.5, 0, 0.95, -0.05, metal));
      for (var d = 0; d < 8; d++) { var dxp = -1.9 + d * 0.54, rr = 0.06 + d * 0.006;
        [0.62, 1.02].forEach(function (y) { to(dr, cyl(0.016, 0.3, dxp, y, 0, metal, 'x')); to(dr, cyl(rr, 0.08, dxp - 0.15, y, 0, mid, 'x')); to(dr, cyl(rr, 0.08, dxp + 0.15, y, 0, mid, 'x')); });
      }
      // Vektskivetre og kettlebells
      var pt = group(4.3, 3.6); to(pt, cyl(0.03, 1.2, 0, 0.6, 0, metal)); to(pt, box(0.6, 0.04, 0.6, 0, 0.02, 0, metal));
      [0.3, 0.6, 0.9].forEach(function (y, n) { to(pt, cyl(0.22 - n * 0.04, 0.05, 0.12, y, 0, mid, 'x')); to(pt, cyl(0.22 - n * 0.04, 0.05, -0.12, y, 0, mid, 'x')); });
      for (var kb = 0; kb < 5; kb++) {
        var kg = group(-4.6 + kb * 0.45, 4.2), rad = 0.1 + kb * 0.012;
        var ball = new T.Mesh(new T.SphereGeometry(rad, 18, 12), rubber); ball.position.y = rad; kg.add(ball);
        var hdl = new T.Mesh(new T.TorusGeometry(rad * 0.7, 0.014, 8, 20, Math.PI), metal); hdl.position.y = rad * 1.7; kg.add(hdl);
      }
      // Kabelmaskin i hjørnet
      var cb = group(-5.6, 1.5, Math.PI / 2);
      to(cb, box(0.08, 2.4, 0.08, -0.5, 1.2, 0, metal)); to(cb, box(0.08, 2.4, 0.08, 0.5, 1.2, 0, metal)); to(cb, box(1.1, 0.08, 0.3, 0, 2.4, 0, metal));
      to(cb, box(0.25, 0.7, 0.12, 0, 0.4, 0, mid));
    }
    return g;
  }
  // ---------- Visning ----------
  var MUSCLE_PARTS = {
    quads: ['thighL', 'thighR'], hams: ['thighL', 'thighR'], glutes: ['glutes'], calves: ['calfL', 'calfR'], core: ['core'],
    chest: ['chest'], back: ['back'], shoulders: ['shoulders'], arms: ['armsL', 'armsR'], fore: ['fore'], adductors: ['thighL', 'thighR'],
  };

  function Viewer(canvas, opts) {
    var self = this;
    this.canvas = canvas; this.opts = opts || {};
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!this.opts.keep });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
    this.renderer = renderer;
    var scene = new T.Scene(); this.scene = scene;
    var cam = new T.PerspectiveCamera(32, 1, 0.1, 80); this.cam = cam;
    scene.add(new T.HemisphereLight(0xffffff, 0x445566, 1.4));
    var key = new T.DirectionalLight(0xffffff, 2.2); key.position.set(2.5, 5, 3.5); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024); key.shadow.camera.left = -2.5; key.shadow.camera.right = 2.5; key.shadow.camera.top = 3; key.shadow.camera.bottom = -1; key.shadow.radius = 4;
    scene.add(key);
    var rim = new T.DirectionalLight(0xffb27a, 0.8); rim.position.set(-3, 2.5, -3); scene.add(rim);
    var floor = new T.Mesh(new T.CircleGeometry(2.6, 64), new T.MeshStandardMaterial({ color: 0x9aa3ad, roughness: 1, transparent: true, opacity: 0.22 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    var shadowCatch = new T.Mesh(new T.CircleGeometry(2.6, 64), new T.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.0 }));
    shadowCatch.rotation.x = -Math.PI / 2; shadowCatch.position.y = 0.001; scene.add(shadowCatch);
    [0.8, 1.6, 2.4].forEach(function (rr) {
      var ring = new T.Mesh(new T.RingGeometry(rr - 0.004, rr + 0.004, 96), new T.MeshBasicMaterial({ color: 0x8e8e93, transparent: true, opacity: 0.35 }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = 0.002; scene.add(ring);
    });
    if (this.opts.env !== 'none') this.env = environment(scene, this.opts.env || 'gym', this.opts.bg);
    this.fig = new Figure(scene);
    if (this.opts.gltf) {
      try { this.body = this.opts.anat ? new AnatBody(scene, this.opts.gltf, this.fig, this.opts.sex) : new Body(scene, this.opts.gltf, this.fig); this.fig.root.visible = false; }
      catch (err) { this.body = null; scene.remove(this.opts.gltf.scene); if (window.console) console.warn('3D-modell', err); }
    }
    this.az = 35; this.el = 12; this.dist = 4.6; this.t = 0; this.playing = true; this.speed = 1; this.last = 0;
    // Dra for å rotere. Et kort trykk uten bevegelse er et trykk (opts.onTap).
    var drag = null;
    canvas.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, az: self.az, el: self.el, moved: false }; self.touched = true; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) > 6) drag.moved = true;
      if (!drag.moved || self.opts.lockView) return;
      self.az = drag.az - (e.clientX - drag.x) * 0.5;
      self.el = Math.max(-5, Math.min(70, drag.el + (e.clientY - drag.y) * 0.3));
      if (self.opts.onRotate) self.opts.onRotate(self.az);
      self.draw();
    });
    var end = function (e) {
      var d = drag; drag = null;
      if (d && !d.moved && e.type === 'pointerup' && self.opts.onTap) {
        var r = canvas.getBoundingClientRect();
        self.opts.onTap(self.pick(e.clientX - r.left, e.clientY - r.top), e.clientX - r.left, e.clientY - r.top);
      }
    };
    canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    this.resize();
  }
  Viewer.prototype.resize = function () {
    var w = this.canvas.clientWidth || 300, h = this.canvas.clientHeight || 300;
    this.renderer.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
  };
  Viewer.prototype.load = function (anim) {
    var self = this;
    if (this.eq) { this.scene.remove(this.eq.group); this.scene.remove(this.eq.fixedGroup); this.eq = null; }
    if (this.trail) { this.scene.remove(this.trail); this.trail = null; }
    if (this.dot) { this.scene.remove(this.dot); this.dot = null; }
    this.anim = anim;
    this.keys = anim.keys.map(function (k) { return { t: k[0], p: expand(k[1]), label: k[2] || '' }; });
    var lock = anim.lock || {};
    this.lock = lock;
    // Referansepunkt for horisontal låsing: første pose.
    this.ref = null;
    if (lock.h) { var P0 = flatFeet(poseAt(this.keys, 0), lock); this.fig.apply(P0); if (this.body) this.body.pose(this.fig); this.ref = anchor(this.posePoints(), lock.h).clone(); }
    if (this.body) this.body.highlight(anim.muscles);
    if (anim.eq || anim.fixed) {
      this.eq = equipment(this.scene, anim.eq, { fixed: anim.fixed || [] });
      this.eq.anchor = anim.eqAt; this.eq.neutral = anim.neutral;
    }
    // Muskler
    for (var k in this.fig.mats) this.fig.mats[k].color.setHex(0xd9dde3);
    this.hi = [];
    (anim.muscles || []).forEach(function (m) { (MUSCLE_PARTS[m] || []).forEach(function (p) { if (self.fig.mats[p] && self.hi.indexOf(p) < 0) self.hi.push(p); }); });
    // Sporlinje for et punkt gjennom hele syklusen (f.eks. stangbanen)
    if (anim.track) {
      var pts = [];
      for (var i = 0; i <= 60; i++) { this.setT(i / 60, true); pts.push(this.posePoints()[anim.track].clone()); }
      var geo = new T.BufferGeometry().setFromPoints(pts);
      this.trail = new T.Line(geo, new T.LineDashedMaterial({ color: 0xff7a2e, dashSize: 0.03, gapSize: 0.02 }));
      this.trail.computeLineDistances(); this.scene.add(this.trail);
      this.dot = new T.Mesh(new T.SphereGeometry(0.03, 14, 10), new T.MeshBasicMaterial({ color: 0xff7a2e })); this.scene.add(this.dot);
    }
    if (this.eq && this.eq.seatGroup) { this.setT(0, true); var hp = this.posePoints().hip; this.eq.seatGroup.position.set(hp.x, hp.y - 0.11, hp.z); }
    // Utsnitt: hele bevegelsen og utstyret skal få plass.
    var box = new T.Box3();
    for (var j = 0; j <= 16; j++) {
      this.setT(j / 16, true); var pp = this.posePoints();
      for (var key in pp) box.expandByPoint(pp[key]);
      box.expandByPoint(pp.head.clone().add(new T.Vector3(0, 0.14, 0)));
      if (this.eq && this.eq.kind) { var gb = new T.Box3().setFromObject(this.eq.group); if (!gb.isEmpty()) box.union(gb); }
    }
    if (this.eq) { var eb = new T.Box3().setFromObject(this.eq.fixedGroup); if (!eb.isEmpty()) box.union(eb); }
    box.min.y = Math.min(box.min.y, 0);
    var c = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3());
    var halfH = sz.y / 2 + 0.12, halfW = Math.max(sz.x, sz.z) / 2 + 0.15;
    var tan = Math.tan(this.cam.fov * D / 2), asp = this.cam.aspect || 1;
    this.target = new T.Vector3(c.x, anim.camY != null ? anim.camY : c.y, c.z + (anim.camZ || 0));
    this.dist = anim.dist || Math.max(2.2, Math.max(halfH / tan, halfW / (tan * asp)) + halfW * 0.6);
    if (anim.view != null) this.az = anim.view;
    this.setT(0);
  };
  Viewer.prototype.setT = function (t, silent) {
    this.t = ((t % 1) + 1) % 1;
    var P = poseAt(this.keys, this.t);
    var pts;
    if (this.body) {
      this.fig.apply(flatFeet(P, this.lock)); this.body.pose(this.fig);
      var d = lockDelta(this.body.points(), P, this.lock, this.ref);
      this.body.shift(d); this.fig.root.position.add(d); this.fig.root.updateMatrixWorld(true);
      pts = this.body.points();
    } else { this.fig.place(P, this.lock, this.ref); pts = this.fig.points(); }
    this._pts = pts;
    placeEquipment(this.eq, pts, this.fig);
    if (silent) return;
    if (this.dot && this.anim.track) this.dot.position.copy(pts[this.anim.track]);
    // Markér arbeidende muskler sterkere når innsatsen er høy.
    var e = Math.max(0.25, Math.min(1, P.e || 0.5));
    if (this.body) this.body.uni.uE.value = e;
    for (var i = 0; i < this.hi.length; i++) {
      var c = this.fig.mats[this.hi[i]].color;
      c.setRGB(0.85 + 0.15 * e, 0.87 - 0.5 * e, 0.89 - 0.7 * e);
    }
    this.pose = P;
    this.draw();
  };
  Viewer.prototype.posePoints = function () { return this.body ? this.body.points() : this.fig.points(); };
  Viewer.prototype.draw = function () {
    var a = this.az * D, e = this.el * D;
    var tg = this.target || new T.Vector3(0, 0.95, 0);
    this.cam.position.set(tg.x + Math.sin(a) * Math.cos(e) * this.dist, tg.y + Math.sin(e) * this.dist, tg.z + Math.cos(a) * Math.cos(e) * this.dist);
    this.cam.lookAt(tg);
    // Tåken starter like bak figuren, så den selv alltid er skarp.
    if (this.scene.fog) { this.scene.fog.near = this.dist + 0.9; this.scene.fog.far = this.dist + (this.opts.env === 'track' ? 18 : 7.5); }
    this.renderer.render(this.scene, this.cam);
  };
  Viewer.prototype.phase = function () { return phaseAt(this.keys, this.t); };
  Viewer.prototype.angle = function () {
    var a = this.anim.angle; if (!a || !this.pose) return null;
    var v = this.pose[a[0]];
    // Leddvinkel vist som vinkelen mellom segmentene (180° = rett).
    if (/^[ke]/.test(a[0])) v = 180 - v;
    return { label: a[1], deg: Math.round(v) };
  };
  Viewer.prototype.tick = function (now) {
    if (!this.last) this.last = now;
    var dt = Math.min(0.1, (now - this.last) / 1000); this.last = now;
    if (this.playing) this.setT(this.t + dt * this.speed / ((this.anim.dur || 3) * 2));
  };
  // ---------- Anatomi: kroppen står stille, kameraet kan roteres og zoome inn på en muskelgruppe ----------
  Viewer.prototype.anatomy = function () {
    this.load({ keys: [[0, {}], [1, {}]], dur: 3 });
    this.playing = false; this.anat = true;
    if (this.body) this.body.snapshot();
    this.home = this.body instanceof AnatBody ? { target: new T.Vector3(0, 0.8, 0), dist: 3.55, el: 4 } : { target: new T.Vector3(0, 0.93, 0), dist: 3.35, el: 6 };
    this.target = this.home.target.clone(); this.dist = this.home.dist; this.el = this.home.el; this.az = 18;
    this.goal = null; this.draw();
  };
  // Hvilken muskelgruppe ligger under punktet (x, y i piksler på lerretet)? Nærmeste synlige hjørne avgjør.
  Viewer.prototype.pick = function (x, y) {
    if (!this.body || !this.body.snap) return null;
    var w = this.canvas.clientWidth || 1, h = this.canvas.clientHeight || 1;
    var cam = this.cam; cam.updateMatrixWorld(true);
    var v = new T.Vector3(), cp = cam.position, R = 26;
    var best = null;
    this.body.snap.forEach(function (o) {
      var P = o.P, N = o.N, n = P.length / 3;
      for (var i = 0; i < n; i += 2) {
        var px = P[i * 3], py = P[i * 3 + 1], pz = P[i * 3 + 2];
        if ((cp.x - px) * N[i * 3] + (cp.y - py) * N[i * 3 + 1] + (cp.z - pz) * N[i * 3 + 2] <= 0) continue;
        v.set(px, py, pz).project(cam);
        var sx = (v.x + 1) / 2 * w, sy = (1 - v.y) / 2 * h;
        var d = Math.hypot(sx - x, sy - y); if (d > R) continue;
        var depth = v.z + d * 0.00004;
        if (!best || depth < best.depth) best = { depth: depth, o: o, i: i };
      }
    });
    if (!best) return null;
    var gs = best.o.h.groups, al = best.o.h.allowed, bk = null, bw = 0.2;
    for (var k in gs) { if (al && al.indexOf(k) < 0) continue; if (gs[k][best.i] > bw) { bw = gs[k][best.i]; bk = k; } }
    return bk;
  };
  // Zoom inn på en gruppe (eller tilbake til hele kroppen med null). Kameraet glir dit i tickAnat.
  Viewer.prototype.focus = function (group) {
    var c = group && this.body && this.body.centers && this.body.centers[group];
    if (!c) { if (!this.opts.lockView) this.goal = { target: this.home.target.clone(), dist: this.home.dist }; return; }
    var back = /hams|glutes|calves|back/.test(group), fr = /quads|chest|core|adductors/.test(group);
    var az = ((this.az % 360) + 360) % 360;
    var wantAz = back ? 180 : fr ? 0 : null;
    if (wantAz != null) { var diff = ((wantAz - az + 540) % 360) - 180; if (Math.abs(diff) > 70) this.goalAz = this.az + diff * 0.85; }
    if (this.opts.lockView) return; // Bare snu mot muskelen, ingen zoom
    var dd = Math.max(1.9, Math.min(2.6, 1.5 + c.h * 1.6));
    // Litt over midtpunktet, så muskelen havner under forklaringsboblen øverst.
    this.goal = { target: new T.Vector3(c.p.x * 0.5, c.p.y + dd * 0.13, 0), dist: dd };
  };
  Viewer.prototype.tickAnat = function (now) {
    var dt = this.lastA ? Math.min(0.1, (now - this.lastA) / 1000) : 0; this.lastA = now;
    if (this.body) this.body.uni.uT.value = now / 1000;
    var k = 1 - Math.pow(0.002, dt);
    if (this.goal) {
      this.target.lerp(this.goal.target, k); this.dist += (this.goal.dist - this.dist) * k;
      if (this.target.distanceTo(this.goal.target) < 0.002 && Math.abs(this.goal.dist - this.dist) < 0.002) this.goal = null;
    }
    if (this.goalAz != null) { this.az += (this.goalAz - this.az) * k; if (Math.abs(this.goalAz - this.az) < 0.3) this.goalAz = null; }
    else if (!this.touched && !this.opts.lockView) this.az += dt * 9; // Roterer sakte til brukeren tar på den
    this.draw();
  };
  Viewer.prototype.dispose = function () {
    this.renderer.dispose();
    this.scene.traverse(function (o) { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
  };

  // Lager en visning med den riggede kroppen. Går det ikke å laste den, brukes leddfiguren.
  function create(canvas, opts) {
    opts = opts || {};
    var url = opts.bodyUrl || (opts.anat ? 'vendor/anatomy/anatomy2.glb' : 'vendor/body/body.glb');
    return loadBody(url).then(function (buf) {
      return new Promise(function (res) {
        new T.GLTFLoader().parse(buf.slice(0), '', function (g) { res(new Viewer(canvas, Object.assign({ gltf: g }, opts))); },
          function () { res(new Viewer(canvas, opts)); });
      });
    }).catch(function () { return new Viewer(canvas, opts); });
  }
  window.PCEx3D = { Viewer: Viewer, create: create, poseAt: poseAt, expand: expand };
})();
