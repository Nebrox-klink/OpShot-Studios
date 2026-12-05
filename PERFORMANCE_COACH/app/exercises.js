// Øvelsesbibliotek: bevegelsesmønstre (nøkkelposer for 3D-visningen), øvelser, intervaller og teknikker.
// Lastes først når man legger inn øvelser i en økt eller åpner en øvelse.
// Vinkler i grader. p = bekkenets helning (90 = mageliggende, -90 = ryggliggende), tf = fremoverbøy i ryggen,
// tr = rotasjon, tl = sidebøy, nf = nakke. sf/sa/sr = skulder fleksjon/abduksjon/utadrotasjon, el = albue,
// hf/ha/hr = hofte, k = kne, a = ankel (tillegg til plan fot). L/R-suffiks for én side. e = innsats (0–1),
// air = høyde i luften, x/y/z = forflytning i meter. Hvert mønster er én syklus fra t = 0 til 1.
(function () {
  'use strict';
  var pose = function (base, over) { var o = {}; var k; for (k in base) o[k] = base[k]; for (k in over || {}) o[k] = over[k]; return o; };
  var STAND = { sa: 6, e: 0.15 };
  var GUARD = { hfL: 18, kL: 18, hfR: -14, kR: 16, hrR: 30, yw: -20, sf: 40, el: 135, sa: 12, tr: 10, nf: 8, e: 0.2 };

  var P = {};

  // ---------- Underkropp ----------
  P.squat = { dur: 3.2, view: 40, muscles: ['quads', 'glutes', 'adductors', 'core'], track: 'hip', angle: ['kL', 'Kne'],
    keys: [[0, STAND, 'Start'], [0.12, { sf: 40, sa: 6, e: 0.3 }, 'Spenn opp'],
      [0.5, { p: 20, hf: 110, k: 122, tf: 22, sf: 132, nf: -28, ha: 8, hr: 12, e: 0.9 }, 'Bunn'],
      [0.58, { p: 20, hf: 110, k: 122, tf: 22, sf: 132, nf: -28, ha: 8, hr: 12, e: 1 }, 'Snu'],
      [0.9, { sf: 40, sa: 6, e: 0.6 }, 'Opp'], [1, STAND, '']] };
  P.squatBar = { dur: 3.4, view: 40, eq: 'bar', muscles: ['quads', 'glutes', 'adductors', 'back', 'core'], track: 'hip', angle: ['kL', 'Kne'],
    keys: [[0, { sa: 70, el: 110, sr: 160, sf: -10, e: 0.3 }, 'Start'],
      [0.5, { p: 24, hf: 112, k: 120, tf: 24, sa: 70, el: 110, sr: 160, sf: -10, nf: -30, ha: 8, hr: 12, e: 1 }, 'Bunn'],
      [0.58, { p: 24, hf: 112, k: 120, tf: 24, sa: 70, el: 110, sr: 160, sf: -10, nf: -30, ha: 8, hr: 12, e: 1 }, 'Snu'],
      [1, { sa: 70, el: 110, sr: 160, sf: -10, e: 0.3 }, 'Opp']] };
  P.frontSquat = { dur: 3.4, view: 40, eq: 'bar', eqAt: 'front', muscles: ['quads', 'glutes', 'core', 'back'], track: 'hip', angle: ['kL', 'Kne'],
    keys: [[0, { sf: 95, el: 150, sa: 25, e: 0.3 }, 'Start'],
      [0.5, { p: 14, hf: 112, k: 128, tf: 6, sf: 100, el: 150, sa: 25, nf: -10, ha: 8, hr: 12, e: 1 }, 'Bunn'],
      [0.58, { p: 14, hf: 112, k: 128, tf: 6, sf: 100, el: 150, sa: 25, nf: -10, ha: 8, hr: 12, e: 1 }, 'Snu'],
      [1, { sf: 95, el: 150, sa: 25, e: 0.3 }, 'Opp']] };
  P.goblet = { dur: 3.2, view: 40, eq: 'kb', muscles: ['quads', 'glutes', 'core'], track: 'hip', angle: ['kL', 'Kne'],
    keys: [[0, { sf: 30, el: 135, sa: 10, e: 0.3 }, 'Start'],
      [0.5, { p: 16, hf: 112, k: 126, tf: 12, sf: 40, el: 135, sa: 16, nf: -14, ha: 10, hr: 14, e: 1 }, 'Bunn'],
      [0.58, { p: 16, hf: 112, k: 126, tf: 12, sf: 40, el: 135, sa: 16, nf: -14, ha: 10, hr: 14, e: 1 }, 'Snu'],
      [1, { sf: 30, el: 135, sa: 10, e: 0.3 }, 'Opp']] };
  P.hinge = { dur: 3.4, view: 80, eq: 'bar', muscles: ['hams', 'glutes', 'back', 'fore'], track: 'hands', angle: ['hfL', 'Hofte'],
    keys: [[0, { p: 32, hf: 80, k: 62, tf: 18, sf: 50, sa: 8, nf: -30, e: 0.5 }, 'Startposisjon'],
      [0.12, { p: 32, hf: 80, k: 62, tf: 18, sf: 50, sa: 8, nf: -30, e: 0.9 }, 'Stram opp'],
      [0.32, { p: 26, hf: 52, k: 22, tf: 18, sf: 44, sa: 8, nf: -26, e: 1 }, 'Forbi knærne'],
      [0.5, { sa: 8, e: 0.8 }, 'Lås ut'], [0.6, { sa: 8, e: 0.6 }, ''],
      [0.85, { p: 26, hf: 52, k: 22, tf: 18, sf: 44, sa: 8, nf: -26, e: 0.6 }, 'Ned med kontroll'],
      [1, { p: 32, hf: 80, k: 62, tf: 18, sf: 50, sa: 8, nf: -30, e: 0.5 }, '']] };
  P.rdl = { dur: 3.6, view: 80, eq: 'bar', muscles: ['hams', 'glutes', 'back'], track: 'hands', angle: ['hfL', 'Hofte'],
    keys: [[0, { sa: 8, k: 8, e: 0.4 }, 'Start'], [0.5, { p: 55, hf: 70, k: 20, tf: 14, sf: 69, sa: 8, nf: -40, e: 1 }, 'Strekk i baksiden'],
      [0.58, { p: 55, hf: 70, k: 20, tf: 14, sf: 69, sa: 8, nf: -40, e: 1 }, 'Snu'], [1, { sa: 8, k: 8, e: 0.4 }, 'Hoftene frem']] };
  P.goodMorning = { dur: 3.6, view: 80, eq: 'bar', muscles: ['hams', 'glutes', 'back'], track: 'hip', angle: ['hfL', 'Hofte'],
    keys: [[0, { sa: 70, el: 110, sr: 160, sf: -10, k: 8, e: 0.3 }, 'Start'], [0.5, { p: 62, hf: 72, k: 18, tf: 10, sa: 70, el: 110, sr: 160, sf: -10, nf: -40, e: 1 }, 'Bøy i hoften'],
      [1, { sa: 70, el: 110, sr: 160, sf: -10, k: 8, e: 0.3 }, 'Opp']] };
  P.lunge = { dur: 3.4, view: 75, lock: { h: 'L', flat: 'L' }, muscles: ['quads', 'glutes', 'adductors'], angle: ['kL', 'Kne'],
    keys: [[0, pose(STAND, { el: 10 }), 'Start'], [0.18, { hfL: 10, kL: 12, hfR: -30, kR: 40, aR: -30, p: 4, e: 0.4 }, 'Steg bakover'],
      [0.45, { hfL: 92, kL: 96, hfR: -12, kR: 72, aR: -28, p: 4, tf: -4, e: 1 }, 'Bunn'],
      [0.55, { hfL: 92, kL: 96, hfR: -12, kR: 72, aR: -28, p: 4, tf: -4, e: 1 }, 'Skyv fra'],
      [0.82, { hfL: 10, kL: 12, hfR: -30, kR: 40, aR: -30, p: 4, e: 0.4 }, 'Tilbake'], [1, pose(STAND, { el: 10 }), '']] };
  P.splitSquat = { dur: 3, view: 75, lock: { h: 'L', flat: 'L' }, eq: 'db', neutral: true, muscles: ['quads', 'glutes'], angle: ['kL', 'Kne'],
    keys: [[0, { hfL: 32, kL: 6, hfR: -28, kR: 14, aR: -32, sa: 8, e: 0.3 }, 'Splittstilling'],
      [0.5, { hfL: 92, kL: 96, hfR: -12, kR: 72, aR: -28, sa: 8, e: 1 }, 'Bunn'],
      [1, { hfL: 32, kL: 6, hfR: -28, kR: 14, aR: -32, sa: 8, e: 0.3 }, 'Opp']] };
  // Bakfoten ligger med vristen på benken hele veien; tallene er regnet ut så foten står stille (bakre tå ca. 1 m bak fremre hæl).
  P.bulgarian = { dur: 3.2, view: 80, lock: { h: 'L', flat: 'L' }, fixed: [{ t: 'bench', z: -0.82, l: 0.5, w: 0.45, h: 0.45 }], muscles: ['quads', 'glutes', 'adductors'], angle: ['kL', 'Kne'],
    keys: [[0, { hfL: 32, kL: 3, hfR: 5, kR: 88, aR: 70, p: 8, sa: 8, e: 0.4 }, 'Bakre fot på benk'],
      [0.5, { p: 8, hfL: 99, kL: 115, hfR: -28, kR: 105, aR: 22, tf: 6, sa: 8, e: 1 }, 'Bunn'],
      [0.58, { p: 8, hfL: 99, kL: 115, hfR: -28, kR: 105, aR: 22, tf: 6, sa: 8, e: 1 }, 'Snu'],
      [1, { hfL: 32, kL: 3, hfR: 5, kR: 88, aR: 70, p: 8, sa: 8, e: 0.4 }, 'Opp']] };
  P.sideLunge = { dur: 3.4, view: 15, lock: { h: 'R', flat: 'LR' }, muscles: ['adductors', 'quads', 'glutes'], angle: ['kL', 'Kne'],
    keys: [[0, { ha: 26, sa: 6, e: 0.3 }, 'Bred stilling'], [0.5, { p: 22, hfL: 85, kL: 95, haL: 18, haR: 36, hrL: 15, tf: 14, sf: 95, nf: -20, e: 1 }, 'Sitt ned på én side'],
      [1, { ha: 26, sa: 6, e: 0.3 }, 'Tilbake']] };
  P.stepUp = { dur: 3.4, view: 75, lock: { h: 'L', flat: 'LR' }, fixed: [{ t: 'box', h: 0.45, z: 0.32 }], muscles: ['quads', 'glutes'], angle: ['kL', 'Kne'],
    keys: [[0, { hfL: 82, kL: 92, sa: 6, p: 8, e: 0.4 }, 'Fot på kassen'], [0.45, { y: 0.45, sa: 6, e: 1 }, 'Driv opp'],
      [0.55, { y: 0.45, hfR: 70, kR: 90, sa: 6, e: 0.8 }, 'Kne opp'],
      [1, { hfL: 82, kL: 92, sa: 6, p: 8, e: 0.4 }, 'Ned med kontroll']] };
  P.hipThrust = { dur: 3, view: 85, lock: { y: 'all', flat: 'LR' }, muscles: ['glutes', 'hams', 'core'], track: 'hip', angle: ['hfL', 'Hofte'],
    keys: [[0, { p: -90, hf: 52, k: 104, sf: -10, sa: 30, e: 0.3 }, 'Ligg på ryggen'],
      [0.45, { p: -116, hf: 0, k: 116, sf: -10, sa: 30, e: 1 }, 'Løft hoften'],
      [0.6, { p: -116, hf: 0, k: 116, sf: -10, sa: 30, e: 1 }, 'Klem setet'],
      [1, { p: -90, hf: 52, k: 104, sf: -10, sa: 30, e: 0.3 }, 'Ned']] };
  P.calfRaise = { dur: 2.2, view: 80, muscles: ['calves'], angle: ['aL', 'Ankel'],
    keys: [[0, pose(STAND, {}), 'Start'], [0.4, { sa: 6, a: 38, e: 1 }, 'Opp på tå'], [0.55, { sa: 6, a: 38, e: 1 }, 'Hold'], [1, pose(STAND, {}), 'Ned']] };
  P.nordic = { dur: 4, view: 85, lock: { y: 'all', h: 'feet', flat: '' }, muscles: ['hams'], track: 'head', angle: ['kL', 'Kne'],
    keys: [[0, { k: 90, a: 60, sf: 40, el: 100, e: 0.3 }, 'Knestående, føttene holdes'],
      [0.6, { p: 45, k: 45, a: 60, sf: 110, el: 40, e: 1 }, 'Senk så sakte du kan'],
      [0.72, { p: 72, k: 18, a: 60, sf: 160, el: 30, e: 0.6 }, 'Ta imot'],
      [1, { k: 90, a: 60, sf: 40, el: 100, e: 0.3 }, 'Tilbake']] };

  // ---------- Overkropp ----------
  P.bench = { dur: 3, view: 70, lock: { y: 'back', at: 0.42, flat: 'LR' }, eq: 'bar', fixed: [{ t: 'bench', z: -0.4, h: 0.42 }],
    camY: 0.6, muscles: ['chest', 'shoulders', 'arms'], track: 'hands', angle: ['eL', 'Albue'],
    keys: [[0, { p: -90, hf: 0, k: 106, ha: 14, sf: 90, sa: 12, el: 4, e: 0.4 }, 'Armene strake'],
      [0.45, { p: -90, hf: 0, k: 106, ha: 14, sf: -2, sa: 70, el: 108, e: 1 }, 'Stangen til brystet'],
      [0.52, { p: -90, hf: 0, k: 106, ha: 14, sf: -2, sa: 70, el: 108, e: 1 }, 'Press'],
      [1, { p: -90, hf: 0, k: 106, ha: 14, sf: 90, sa: 12, el: 4, e: 0.4 }, '']] };
  P.benchDb = pose(P.bench, { eq: 'db', neutral: false });
  P.inclineDb = { dur: 3, view: 70, lock: { y: 'none', flat: 'LR' }, eq: 'db', fixed: [{ t: 'bench', z: -0.25, h: 0.5, l: 0.9, tilt: -40 }],
    camY: 0.8, muscles: ['chest', 'shoulders', 'arms'], track: 'handL', angle: ['eL', 'Albue'],
    keys: [[0, { y: -0.4, p: -50, hf: 40, k: 90, sf: 140, sa: 15, el: 4, e: 0.4 }, 'Strake armer'],
      [0.48, { y: -0.4, p: -50, hf: 40, k: 90, sf: 60, sa: 65, el: 95, e: 1 }, 'Ned til brystet'],
      [1, { y: -0.4, p: -50, hf: 40, k: 90, sf: 140, sa: 15, el: 4, e: 0.4 }, 'Press opp']] };
  P.pushup = { dur: 2.6, view: 75, lock: { y: 'all', h: 'hands', flat: '' }, muscles: ['chest', 'shoulders', 'arms', 'core'], track: 'chest', angle: ['eL', 'Albue'],
    keys: [[0, { p: 68, sf: 68, sa: 14, el: 0, a: 4, e: 0.4 }, 'Planke på strake armer'],
      [0.45, { p: 86, sf: 0, sa: 32, el: 88, a: 4, nf: -4, e: 1 }, 'Brystet ned'],
      [0.52, { p: 86, sf: 0, sa: 32, el: 88, a: 4, nf: -4, e: 1 }, 'Press opp'],
      [1, { p: 68, sf: 68, sa: 14, el: 0, a: 4, e: 0.4 }, '']] };
  P.ohp = { dur: 2.8, view: 60, eq: 'bar', muscles: ['shoulders', 'arms', 'core'], track: 'hands', angle: ['sfL', 'Skulder'],
    keys: [[0, { sf: 40, el: 142, sa: 18, e: 0.4 }, 'Stang ved skuldrene'], [0.45, { sf: 172, el: 4, sa: 14, nf: 4, e: 1 }, 'Press over hodet'],
      [0.55, { sf: 172, el: 4, sa: 14, nf: 4, e: 0.8 }, 'Lås ut'], [1, { sf: 40, el: 142, sa: 18, e: 0.4 }, 'Ned']] };
  P.dbPress = pose(P.ohp, { eq: 'db', neutral: false });
  P.row = { dur: 2.8, view: 80, eq: 'bar', muscles: ['back', 'arms', 'shoulders'], track: 'hands', angle: ['eL', 'Albue'],
    keys: [[0, { p: 36, hf: 64, k: 24, tf: 12, sf: 48, sa: 10, nf: -34, e: 0.4 }, 'Foroverbøyd, strake armer'],
      [0.42, { p: 36, hf: 64, k: 24, tf: 12, sf: -18, sa: 16, el: 96, nf: -34, e: 1 }, 'Trekk til magen'],
      [0.52, { p: 36, hf: 64, k: 24, tf: 12, sf: -18, sa: 16, el: 96, nf: -34, e: 1 }, 'Klem skulderbladene'],
      [1, { p: 36, hf: 64, k: 24, tf: 12, sf: 48, sa: 10, nf: -34, e: 0.4 }, 'Ned']] };
  P.dbRow = pose(P.row, { eq: 'db', neutral: true });
  P.pullup = { dur: 3, view: 25, lock: { y: 'hang', at: 2.25, flat: '' }, fixed: [{ t: 'pullbar', h: 2.25 }], camY: 1.4, dist: 5.2,
    muscles: ['back', 'arms', 'fore'], track: 'chest', angle: ['eL', 'Albue'],
    keys: [[0, { sa: 160, sr: 90, el: 6, k: 20, hf: 8, a: 20, e: 0.4 }, 'Heng'],
      [0.45, { sa: 62, sr: 90, el: 122, k: 30, hf: 14, a: 20, nf: 10, e: 1 }, 'Brystet mot stangen'],
      [0.52, { sa: 62, sr: 90, el: 122, k: 30, hf: 14, a: 20, nf: 10, e: 1 }, 'Hold'],
      [1, { sa: 160, sr: 90, el: 6, k: 20, hf: 8, a: 20, e: 0.4 }, 'Ned med kontroll']] };
  P.dip = { dur: 2.6, view: 60, lock: { y: 'hang', at: 1.25, flat: '' }, fixed: [{ t: 'dipbars', h: 1.25 }], muscles: ['chest', 'arms', 'shoulders'], angle: ['eL', 'Albue'],
    keys: [[0, { sf: 0, sa: 10, el: 0, k: 70, hf: 10, a: 20, e: 0.4 }, 'Strake armer'],
      [0.48, { p: 14, sf: -55, sa: 14, el: 92, k: 70, hf: 22, a: 20, e: 1 }, 'Ned til 90° i albuen'],
      [1, { sf: 0, sa: 10, el: 0, k: 70, hf: 10, a: 20, e: 0.4 }, 'Press opp']] };
  P.curl = { dur: 2.4, view: 70, eq: 'db', neutral: false, muscles: ['arms', 'fore'], track: 'handL', angle: ['eL', 'Albue'],
    keys: [[0, { sa: 8, el: 6, e: 0.3 }, 'Strake armer'], [0.45, { sa: 8, sf: 10, el: 140, e: 1 }, 'Bøy'], [0.55, { sa: 8, sf: 10, el: 140, e: 1 }, ''], [1, { sa: 8, el: 6, e: 0.3 }, 'Senk sakte']] };
  P.triceps = { dur: 2.6, view: 70, eq: 'kb', muscles: ['arms'], track: 'hands', angle: ['eL', 'Albue'],
    keys: [[0, { sf: 165, sa: 10, el: 140, e: 0.4 }, 'Vekten bak hodet'], [0.45, { sf: 170, sa: 8, el: 4, e: 1 }, 'Strekk armene'], [1, { sf: 165, sa: 10, el: 140, e: 0.4 }, 'Ned bak hodet']] };
  P.lateralRaise = { dur: 2.4, view: 20, eq: 'db', neutral: true, muscles: ['shoulders'], track: 'handL', angle: ['saL', 'Skulder'],
    keys: [[0, { sa: 10, el: 14, e: 0.3 }, 'Start'], [0.45, { sa: 86, el: 14, sf: 10, e: 1 }, 'Løft ut til siden'], [0.55, { sa: 86, el: 14, sf: 10, e: 1 }, ''], [1, { sa: 10, el: 14, e: 0.3 }, 'Ned']] };
  P.facePull = { dur: 2.6, view: 50, muscles: ['shoulders', 'back'], track: 'handL', angle: ['eL', 'Albue'],
    keys: [[0, { sf: 92, sa: 10, el: 4, e: 0.3 }, 'Armene frem'], [0.45, { sa: 88, sr: 80, el: 95, sf: 10, e: 1 }, 'Trekk mot ansiktet, tommel bak'], [1, { sf: 92, sa: 10, el: 4, e: 0.3 }, 'Tilbake']] };

  // ---------- Kjerne ----------
  P.plank = { dur: 4, view: 80, lock: { y: 'all', h: 'hands', flat: '' }, muscles: ['core', 'shoulders', 'glutes'], track: 'hip',
    keys: [[0, { p: 82, sf: 82, el: 92, sa: 10, a: 8, nf: -4, e: 0.8 }, 'Rett linje'], [0.5, { p: 83, sf: 83, el: 92, sa: 10, a: 8, nf: -4, e: 1 }, 'Pust rolig'],
      [1, { p: 82, sf: 82, el: 92, sa: 10, a: 8, nf: -4, e: 0.8 }, '']] };
  P.sidePlank = { dur: 4, view: 0, lock: { y: 'all', flat: '' }, muscles: ['core', 'glutes', 'shoulders'], track: 'hip',
    keys: [[0, { r: 84, saR: 86, eR: 90, saL: 6, e: 0.5 }, 'På siden, albue under skulder'], [0.45, { r: 72, saR: 74, eR: 90, saL: 88, e: 1 }, 'Løft hoften, arm opp'],
      [0.65, { r: 72, saR: 74, eR: 90, saL: 88, e: 1 }, 'Hold rett linje'], [1, { r: 84, saR: 86, eR: 90, saL: 6, e: 0.5 }, '']] };
  P.crunch = { dur: 2.4, view: 80, lock: { y: 'all', flat: 'LR' }, muscles: ['core'], track: 'head',
    keys: [[0, { p: -90, hf: 52, k: 104, sf: 140, el: 130, sa: 70, sr: 80, e: 0.3 }, 'Ligg, hender ved hodet'],
      [0.45, { p: -90, hf: 52, k: 104, tf: 40, nf: 10, sf: 140, el: 130, sa: 70, sr: 80, e: 1 }, 'Rull opp'],
      [1, { p: -90, hf: 52, k: 104, sf: 140, el: 130, sa: 70, sr: 80, e: 0.3 }, 'Ned']] };
  P.legRaise = { dur: 3, view: 85, lock: { y: 'all', flat: '' }, muscles: ['core'], track: 'footL', angle: ['hfL', 'Hofte'],
    keys: [[0, { p: -90, hf: 8, sa: 20, e: 0.6 }, 'Ligg, korsrygg i gulvet'], [0.45, { p: -90, hf: 88, sa: 20, e: 1 }, 'Løft beina'], [1, { p: -90, hf: 8, sa: 20, e: 0.6 }, 'Senk sakte']] };
  P.deadBug = { dur: 3.6, view: 60, lock: { y: 'all', flat: '' }, muscles: ['core'],
    keys: [[0, { p: -90, hf: 90, k: 90, sf: 90, e: 0.5 }, 'Rygg i gulvet'], [0.25, { p: -90, hfL: 12, kL: 6, hfR: 90, kR: 90, sfR: 175, sfL: 90, e: 1 }, 'Motsatt arm og bein'],
      [0.5, { p: -90, hf: 90, k: 90, sf: 90, e: 0.5 }, ''], [0.75, { p: -90, hfR: 12, kR: 6, hfL: 90, kL: 90, sfL: 175, sfR: 90, e: 1 }, 'Bytt side'], [1, { p: -90, hf: 90, k: 90, sf: 90, e: 0.5 }, '']] };
  P.russianTwist = { dur: 2.4, view: 30, lock: { y: 'all', flat: '' }, eq: 'ball', muscles: ['core'],
    keys: [[0, { p: -42, hf: 78, k: 92, sf: 68, el: 85, sa: 12, tr: 0, e: 0.5 }, 'Len deg bakover'], [0.25, { p: -42, hf: 78, k: 92, sf: 68, el: 85, sa: 12, tr: 45, e: 1 }, 'Vri'],
      [0.5, { p: -42, hf: 78, k: 92, sf: 68, el: 85, sa: 12, tr: 0, e: 0.5 }, ''], [0.75, { p: -42, hf: 78, k: 92, sf: 68, el: 85, sa: 12, tr: -45, e: 1 }, 'Andre siden'], [1, { p: -42, hf: 78, k: 92, sf: 68, el: 85, sa: 12, tr: 0, e: 0.5 }, '']] };
  P.woodchop = { dur: 2.6, view: 20, eq: 'ball', muscles: ['core', 'shoulders'], track: 'hands',
    keys: [[0, { sf: 150, sa: 30, el: 10, tr: 40, tl: 10, ha: 16, e: 0.4 }, 'Høyt over skulderen'], [0.5, { p: 16, hf: 50, k: 50, tf: 20, sf: 60, sa: 10, el: 10, tr: -40, tl: -8, ha: 16, e: 1 }, 'Diagonalt ned'],
      [1, { sf: 150, sa: 30, el: 10, tr: 40, tl: 10, ha: 16, e: 0.4 }, 'Tilbake']] };
  // Firefotstående: knær under hofter og hender under skuldre, regnet ut så knær, tær og hender står i gulvet.
  var QUAD = { p: 78, hf: 88, k: 110, sf: 100, a: 20 };
  P.catCow = { dur: 4, view: 80, lock: { y: 'all', flat: '' }, muscles: ['back', 'core'],
    keys: [[0, pose(QUAD, { nf: -5, e: 0.2 }), 'Firefotstående'], [0.3, { p: 65, hf: 72, k: 106, sf: 108, a: 23, tf: 24, nf: 25, e: 0.4 }, 'Rund ryggen'],
      [0.7, { p: 86, hf: 93, k: 102, sf: 87, a: 37, tf: -20, nf: -30, e: 0.4 }, 'Svai, blikket frem'], [1, pose(QUAD, { nf: -5, e: 0.2 }), '']] };
  P.birdDog = { dur: 3.6, view: 80, lock: { y: 'all', flat: '' }, muscles: ['core', 'glutes', 'back'],
    keys: [[0, pose(QUAD, { e: 0.3 }), 'Firefotstående'], [0.3, pose(QUAD, { hfL: -10, kL: 0, aL: 0, sfR: 170, e: 1 }), 'Motsatt arm og bein strakt'],
      [0.5, pose(QUAD, { e: 0.3 }), ''], [0.8, pose(QUAD, { hfR: -10, kR: 0, aR: 0, sfL: 170, e: 1 }), 'Bytt'], [1, pose(QUAD, { e: 0.3 }), '']] };

  // ---------- Kraft og hopp ----------
  P.squatJump = { dur: 2.2, view: 60, muscles: ['quads', 'glutes', 'calves'], track: 'hip', angle: ['kL', 'Kne'],
    keys: [[0, pose(STAND, {}), 'Start'], [0.3, { p: 18, hf: 92, k: 100, tf: 26, sf: -40, el: 10, nf: -20, e: 0.8 }, 'Rask nedsenk'],
      [0.45, { a: 35, sf: 170, sa: 10, e: 1, air: 0.04 }, 'Eksploder'], [0.55, { a: 28, sf: 160, sa: 10, e: 0.6, air: 0.38 }, 'Luft'],
      [0.7, { p: 12, hf: 60, k: 70, tf: 16, sf: 40, e: 0.8 }, 'Myk landing'], [1, pose(STAND, {}), '']] };
  P.boxJump = { dur: 2.8, view: 80, fixed: [{ t: 'box', h: 0.6, z: 0.75 }], muscles: ['quads', 'glutes', 'calves'], track: 'hip',
    keys: [[0, pose(STAND, {}), 'Foran kassen'], [0.25, { p: 18, hf: 92, k: 100, tf: 26, sf: -40, el: 10, nf: -20, e: 0.8 }, 'Sving armene bak'],
      [0.4, { a: 30, sf: 160, z: 0.15, e: 1, air: 0.05 }, 'Hopp'], [0.55, { p: 10, hf: 100, k: 120, sf: 90, z: 0.55, air: 0.85, e: 0.6 }, 'Trekk knærne opp'],
      [0.7, { p: 18, hf: 90, k: 95, tf: 20, sf: 80, z: 0.75, y: 0.6, e: 0.8 }, 'Land mykt'], [0.88, { z: 0.75, y: 0.6, sa: 6, e: 0.3 }, 'Stå opp'], [1, { z: 0.75, y: 0.6, sa: 6, e: 0.2 }, '']] };
  P.broadJump = { dur: 2.8, view: 85, muscles: ['quads', 'glutes', 'hams', 'calves'], track: 'hip',
    keys: [[0, pose(STAND, {}), 'Start'], [0.25, { p: 30, hf: 95, k: 95, tf: 28, sf: -50, nf: -25, e: 0.8 }, 'Arm og hofte bak'],
      [0.42, { p: 30, a: 30, sf: 150, z: 0.3, e: 1, air: 0.1 }, 'Fremover og opp'], [0.55, { p: 0, hf: 60, k: 60, sf: 100, z: 0.9, air: 0.4, e: 0.6 }, ''],
      [0.72, { p: 22, hf: 100, k: 105, tf: 20, sf: 80, z: 1.5, e: 0.9 }, 'Land på to bein'], [1, { z: 1.5, sa: 6, e: 0.2 }, '']] };
  P.jumpingJack = { dur: 1.2, view: 15, muscles: ['shoulders', 'calves', 'adductors'],
    keys: [[0, { sa: 8, a: 10, e: 0.4 }, 'Samlet'], [0.25, { sa: 90, ha: 10, a: 25, air: 0.08, e: 0.6 }, ''], [0.5, { sa: 168, ha: 20, a: 10, e: 0.8 }, 'Ut'],
      [0.75, { sa: 90, ha: 10, a: 25, air: 0.08, e: 0.6 }, ''], [1, { sa: 8, a: 10, e: 0.4 }, '']] };
  P.burpee = { dur: 3.6, view: 75, lock: { y: 'all', h: 'hands', flat: '' }, muscles: ['quads', 'chest', 'shoulders', 'core'],
    keys: [[0, { sa: 6, e: 0.3 }, 'Stå'], [0.16, { p: 32, hf: 120, k: 130, tf: 30, sf: 70, a: -30, e: 0.6 }, 'Hendene i gulvet'],
      [0.3, { p: 70, sf: 70, sa: 14, a: 4, e: 0.8 }, 'Hopp bak til planke'], [0.42, { p: 86, sf: 0, sa: 32, el: 88, a: 4, e: 1 }, 'Brystet ned'],
      [0.55, { p: 70, sf: 70, sa: 14, a: 4, e: 0.8 }, 'Press opp'], [0.68, { p: 32, hf: 120, k: 130, tf: 30, sf: 70, a: -30, e: 0.6 }, 'Bein inn'],
      [0.84, { a: 30, sf: 170, sa: 12, air: 0.3, e: 1 }, 'Hopp, klapp over hodet'], [1, { sa: 6, e: 0.3 }, '']] };
  P.mountainClimber = { dur: 1.2, view: 75, lock: { y: 'all', h: 'hands', flat: '' }, muscles: ['core', 'shoulders', 'quads'],
    keys: [[0, { p: 68, sf: 68, sa: 12, hfL: 95, kL: 110, a: 4, e: 0.8 }, 'Kne frem'], [0.5, { p: 68, sf: 68, sa: 12, hfR: 95, kR: 110, a: 4, e: 0.8 }, 'Bytt'],
      [1, { p: 68, sf: 68, sa: 12, hfL: 95, kL: 110, a: 4, e: 0.8 }, '']] };
  P.kbSwing = { dur: 2, view: 85, eq: 'kb', muscles: ['glutes', 'hams', 'back', 'core'], track: 'hands', angle: ['hfL', 'Hofte'],
    keys: [[0, { p: 44, hf: 70, k: 30, tf: 12, sf: 30, sa: 4, ha: 12, nf: -30, e: 0.8 }, 'Klokken mellom beina'],
      [0.45, { sf: 92, sa: 4, ha: 12, el: 0, e: 1 }, 'Hofteskyv, armene til skulderhøyde'], [0.55, { sf: 88, sa: 4, ha: 12, e: 0.6 }, 'Topp'],
      [1, { p: 44, hf: 70, k: 30, tf: 12, sf: 30, sa: 4, ha: 12, nf: -30, e: 0.8 }, 'La den falle, bøy i hoften']] };
  P.clean = { dur: 3, view: 70, eq: 'bar', muscles: ['glutes', 'hams', 'quads', 'back', 'shoulders'], track: 'hands',
    keys: [[0, { p: 32, hf: 80, k: 62, tf: 18, sf: 50, sa: 8, nf: -30, e: 0.6 }, 'Start'], [0.25, { p: 22, hf: 40, k: 25, tf: 10, sf: 32, sa: 8, nf: -20, e: 0.9 }, 'Første drag'],
      [0.38, { a: 30, sa: 12, nf: 5, e: 1, air: 0.03 }, 'Trippel ekstensjon'], [0.48, { sf: 20, sa: 60, el: 90, a: 20, e: 1, air: 0.05 }, 'Trekk deg under'],
      [0.6, { p: 14, hf: 60, k: 70, tf: 6, sf: 100, el: 150, sa: 25, e: 0.9 }, 'Ta imot i frontposisjon'],
      [0.82, { sf: 95, el: 150, sa: 25, e: 0.5 }, 'Stå opp'], [1, { p: 32, hf: 80, k: 62, tf: 18, sf: 50, sa: 8, nf: -30, e: 0.6 }, '']] };
  P.ballSlam = { dur: 2, view: 70, eq: 'ball', muscles: ['core', 'shoulders', 'back'], track: 'hands',
    keys: [[0, { sf: 172, sa: 8, el: 6, a: 20, e: 0.7 }, 'Ballen over hodet'], [0.4, { p: 30, hf: 80, k: 70, tf: 30, sf: 60, el: 10, nf: -30, e: 1 }, 'Slå ned'],
      [0.6, { p: 30, hf: 90, k: 85, tf: 30, sf: 55, el: 10, nf: -30, e: 0.6 }, 'Plukk opp'], [1, { sf: 172, sa: 8, el: 6, a: 20, e: 0.7 }, '']] };
  P.skater = { dur: 2, view: 10, lock: { flat: 'LR' }, muscles: ['glutes', 'quads', 'adductors'],
    keys: [[0, { x: 0.45, p: 26, hfL: 70, kL: 70, hfR: -10, kR: 60, haR: -10, tf: 20, sfR: 70, sfL: -20, tr: 20, e: 0.9 }, 'Land på venstre'],
      [0.25, { x: 0, air: 0.3, a: 20, sa: 30, e: 0.6 }, 'Hopp sidelengs'],
      [0.5, { x: -0.45, p: 26, hfR: 70, kR: 70, hfL: -10, kL: 60, haL: -10, tf: 20, sfL: 70, sfR: -20, tr: -20, e: 0.9 }, 'Land på høyre'],
      [0.75, { x: 0, air: 0.3, a: 20, sa: 30, e: 0.6 }, ''],
      [1, { x: 0.45, p: 26, hfL: 70, kL: 70, hfR: -10, kR: 60, haR: -10, tf: 20, sfR: 70, sfL: -20, tr: 20, e: 0.9 }, '']] };
  P.jumpRope = { dur: 0.8, view: 50, muscles: ['calves', 'shoulders'],
    keys: [[0, { sa: 28, el: 80, sf: 10, a: 0, k: 10, e: 0.4 }, ''], [0.5, { sa: 28, el: 80, sf: 10, a: 30, air: 0.07, e: 0.7 }, 'Små hopp på tærne'], [1, { sa: 28, el: 80, sf: 10, a: 0, k: 10, e: 0.4 }, '']] };

  // ---------- Kondisjon ----------
  function runCycle(hi, arm, air, dur) {
    var a = { hfL: hi, kL: 30, hfR: -20, kR: 70, aR: 20, sfL: -arm, sfR: arm, el: 90, p: 8, tf: 4, e: 0.7 };
    var b = { hfL: 0, kL: 25, hfR: hi * 0.8, kR: 110, sfL: 0, sfR: 0, el: 90, p: 8, tf: 4, air: air, e: 0.6 };
    var c = { hfR: hi, kR: 30, hfL: -20, kL: 70, aL: 20, sfR: -arm, sfL: arm, el: 90, p: 8, tf: 4, e: 0.7 };
    var d = { hfR: 0, kR: 25, hfL: hi * 0.8, kL: 110, sfL: 0, sfR: 0, el: 90, p: 8, tf: 4, air: air, e: 0.6 };
    return { dur: dur, view: 90, lock: { flat: '' }, muscles: ['quads', 'hams', 'calves', 'glutes'], track: 'footL',
      keys: [[0, a, 'Venstre fot frem'], [0.25, b, 'Svev'], [0.5, c, 'Høyre fot frem'], [0.75, d, 'Svev'], [1, a, '']] };
  }
  P.run = runCycle(45, 40, 0.06, 0.75);
  P.sprint = runCycle(70, 60, 0.12, 0.55);
  P.sprint.keys.forEach(function (k) { k[1].p = 16; k[1].e = 1; });
  P.highKnees = runCycle(95, 50, 0.08, 0.5);
  P.walk = { dur: 1.2, view: 90, lock: { flat: '' }, eq: 'db', neutral: true, muscles: ['fore', 'core', 'shoulders'],
    keys: [[0, { hfL: 22, kL: 4, aL: -12, hfR: -14, kR: 18, aR: 14, sa: 10, e: 0.7 }, 'Bær tungt, stå rett'],
      [0.25, { hfL: 0, kL: 8, hfR: 20, kR: 50, sa: 10, e: 0.7 }, ''],
      [0.5, { hfR: 22, kR: 4, aR: -12, hfL: -14, kL: 18, aL: 14, sa: 10, e: 0.7 }, ''],
      [0.75, { hfR: 0, kR: 8, hfL: 20, kL: 50, sa: 10, e: 0.7 }, ''], [1, { hfL: 22, kL: 4, aL: -12, hfR: -14, kR: 18, aR: 14, sa: 10, e: 0.7 }, '']] };
  P.bike = { dur: 0.9, view: 90, lock: { y: 'none', flat: '' }, fixed: [{ t: 'bike' }], muscles: ['quads', 'glutes', 'calves'],
    keys: [[0, { y: 0.05, p: 4, tf: 38, sf: 78, el: 20, hfL: 95, kL: 110, hfR: 50, kR: 40, aL: 10, aR: 30, e: 0.8 }, 'Tråkk rundt'],
      [0.25, { y: 0.05, p: 4, tf: 38, sf: 78, el: 20, hfL: 70, kL: 60, hfR: 80, kR: 110, aL: 25, aR: 10, e: 0.8 }, ''],
      [0.5, { y: 0.05, p: 4, tf: 38, sf: 78, el: 20, hfR: 95, kR: 110, hfL: 50, kL: 40, aR: 10, aL: 30, e: 0.8 }, ''],
      [0.75, { y: 0.05, p: 4, tf: 38, sf: 78, el: 20, hfR: 70, kR: 60, hfL: 80, kL: 110, aR: 25, aL: 10, e: 0.8 }, ''],
      [1, { y: 0.05, p: 4, tf: 38, sf: 78, el: 20, hfL: 95, kL: 110, hfR: 50, kR: 40, aL: 10, aR: 30, e: 0.8 }, '']] };
  P.rower = { dur: 2.2, view: 90, lock: { y: 'none', h: 'feet', flat: '' }, fixed: [{ t: 'rail', h: 0.12, z: 0.1 }],
    muscles: ['quads', 'back', 'arms', 'glutes'], track: 'hands',
    keys: [[0, { y: -0.6, p: -20, hf: 125, k: 130, tf: 45, sf: 115, el: 0, a: -20, e: 0.6 }, 'Fangst'],
      [0.25, { y: -0.6, p: -20, hf: 70, k: 40, tf: 40, sf: 105, el: 0, a: 10, e: 1 }, 'Bein'],
      [0.38, { y: -0.6, p: -30, hf: 40, k: 4, tf: 10, sf: 50, el: 40, a: 30, e: 1 }, 'Kropp'],
      [0.48, { y: -0.6, p: -30, hf: 30, k: 2, tf: 4, sf: -10, sa: 18, el: 120, a: 30, e: 0.9 }, 'Armer til brystet'],
      [0.7, { y: -0.6, p: -24, hf: 50, k: 4, tf: 30, sf: 105, el: 0, a: 30, e: 0.4 }, 'Armer, kropp'],
      [1, { y: -0.6, p: -20, hf: 125, k: 130, tf: 45, sf: 115, el: 0, a: -20, e: 0.6 }, 'Bein inn']] };

  // ---------- Styrketrening: flere varianter ----------
  var widen = function (a, ha, hr) { return pose(a, { keys: a.keys.map(function (k) { return [k[0], pose(k[1], { ha: ha, hr: hr }), k[2]]; }) }); };
  P.sumoDl = widen(pose(P.hinge, { muscles: ['glutes', 'adductors', 'quads', 'hams', 'back'] }), 28, 28);
  P.sumoDl.keys = P.sumoDl.keys.map(function (k) { var o = pose(k[1], {}); if (o.p) { o.p = Math.round(o.p * 0.7); o.tf = Math.round((o.tf || 0) * 0.6); } return [k[0], o, k[2]]; });
  P.pushPress = { dur: 2.6, view: 60, eq: 'bar', muscles: ['shoulders', 'arms', 'quads', 'core'], track: 'hands', angle: ['sfL', 'Skulder'],
    keys: [[0, { sf: 40, el: 142, sa: 18, e: 0.4 }, 'Stang ved skuldrene'], [0.2, { sf: 40, el: 142, sa: 18, p: 4, hf: 22, k: 32, e: 0.7 }, 'Dypp i knærne'],
      [0.36, { sf: 120, el: 70, sa: 16, a: 14, e: 1 }, 'Driv med beina'], [0.5, { sf: 172, el: 4, sa: 14, e: 0.8 }, 'Lås ut'], [1, { sf: 40, el: 142, sa: 18, e: 0.4 }, 'Ned']] };
  P.thruster = { dur: 3, view: 50, eq: 'bar', muscles: ['quads', 'glutes', 'shoulders', 'arms', 'core'], track: 'hands', angle: ['kL', 'Kne'],
    keys: [[0, { sf: 95, el: 150, sa: 25, e: 0.4 }, 'Stang foran på skuldrene'],
      [0.35, { p: 14, hf: 112, k: 128, tf: 6, sf: 100, el: 150, sa: 25, nf: -10, ha: 8, hr: 12, e: 1 }, 'Bunn'],
      [0.58, { sf: 135, el: 70, sa: 20, a: 10, e: 1 }, 'Driv opp'], [0.72, { sf: 172, el: 4, sa: 14, e: 0.8 }, 'Press over hodet'], [1, { sf: 95, el: 150, sa: 25, e: 0.4 }, '']] };
  P.wallBall = { dur: 2.6, view: 50, eq: 'ball', muscles: ['quads', 'glutes', 'shoulders', 'core'], track: 'hands', angle: ['kL', 'Kne'],
    keys: [[0, { sf: 55, el: 120, sa: 18, e: 0.4 }, 'Ballen ved brystet'],
      [0.35, { p: 18, hf: 108, k: 118, tf: 14, sf: 70, el: 115, sa: 18, nf: -14, ha: 10, hr: 14, e: 1 }, 'Bunn'],
      [0.6, { sf: 150, el: 20, sa: 14, a: 22, e: 1 }, 'Kast mot målet'], [0.7, { sf: 165, el: 6, sa: 12, a: 10, e: 0.6 }, 'Ta imot'], [1, { sf: 55, el: 120, sa: 18, e: 0.4 }, '']] };
  P.skiErg = { dur: 1.8, view: 80, fixed: [{ t: 'skierg', z: 0.55 }], muscles: ['back', 'arms', 'core', 'hams'], track: 'hands',
    keys: [[0, { sf: 165, el: 18, sa: 16, e: 0.4 }, 'Armene høyt'], [0.32, { p: 38, hf: 55, k: 34, tf: 18, sf: 30, el: 30, sa: 14, nf: -25, e: 1 }, 'Trekk ned med hofte og armer'],
      [0.45, { p: 42, hf: 60, k: 36, tf: 20, sf: -12, el: 18, sa: 14, nf: -25, e: 0.8 }, 'Forbi knærne'], [1, { sf: 165, el: 18, sa: 16, e: 0.4 }, 'Opp igjen']] };
  P.latPulldown = { dur: 3, view: 40, lock: { y: 'none', flat: 'LR' }, fixed: [{ t: 'box', h: 0.48, z: -0.05 }], eq: 'bar', muscles: ['back', 'arms', 'fore'], track: 'hands', angle: ['eL', 'Albue'],
    keys: [[0, { y: -0.37, hf: 90, k: 90, sa: 160, sr: 90, el: 6, e: 0.4 }, 'Armene strake'], [0.45, { y: -0.37, hf: 98, k: 90, p: -8, sa: 62, sr: 90, el: 122, nf: 8, e: 1 }, 'Stangen til brystet'],
      [0.52, { y: -0.37, hf: 98, k: 90, p: -8, sa: 62, sr: 90, el: 122, nf: 8, e: 1 }, 'Klem skulderbladene'], [1, { y: -0.37, hf: 90, k: 90, sa: 160, sr: 90, el: 6, e: 0.4 }, 'Opp med kontroll']] };
  P.seatedRow = { dur: 2.8, view: 80, lock: { y: 'none', flat: 'LR' }, fixed: [{ t: 'box', h: 0.44, z: -0.05 }], muscles: ['back', 'arms', 'shoulders'], track: 'hands', angle: ['eL', 'Albue'],
    keys: [[0, { y: -0.41, hf: 105, k: 70, p: 14, sf: 88, sa: 8, el: 4, e: 0.4 }, 'Armene frem'], [0.45, { y: -0.41, hf: 92, k: 70, p: -2, sf: -18, sa: 16, el: 102, e: 1 }, 'Trekk til magen'],
      [0.52, { y: -0.41, hf: 92, k: 70, p: -2, sf: -18, sa: 16, el: 102, e: 1 }, 'Klem skulderbladene'], [1, { y: -0.41, hf: 105, k: 70, p: 14, sf: 88, sa: 8, el: 4, e: 0.4 }, 'Tilbake']] };
  P.legExtension = { dur: 2.6, view: 85, lock: { y: 'none', flat: '' }, fixed: [{ t: 'box', h: 0.52, z: -0.08 }], muscles: ['quads'], track: 'footL', angle: ['kL', 'Kne'],
    keys: [[0, { y: -0.36, hf: 90, k: 92, sa: 22, sf: 8, a: 10, e: 0.4 }, 'Sitt, knærne bøyd'], [0.45, { y: -0.36, hf: 90, k: 4, sa: 22, sf: 8, a: 10, e: 1 }, 'Strekk knærne'],
      [0.55, { y: -0.36, hf: 90, k: 4, sa: 22, sf: 8, a: 10, e: 1 }, 'Hold'], [1, { y: -0.36, hf: 90, k: 92, sa: 22, sf: 8, a: 10, e: 0.4 }, 'Ned med kontroll']] };
  P.legCurl = { dur: 2.6, view: 85, lock: { y: 'back', at: 0.5, flat: '' }, fixed: [{ t: 'bench', z: 0.25, h: 0.5, l: 1.2 }], muscles: ['hams', 'calves'], track: 'footL', angle: ['kL', 'Kne'],
    keys: [[0, { p: 90, sf: 150, el: 30, k: 2, a: 10, e: 0.4 }, 'Ligg på magen'], [0.45, { p: 90, sf: 150, el: 30, k: 115, a: 10, e: 1 }, 'Bøy knærne'], [1, { p: 90, sf: 150, el: 30, k: 2, a: 10, e: 0.4 }, 'Ned med kontroll']] };
  P.hangingLegRaise = { dur: 3, view: 80, lock: { y: 'hang', at: 2.25, flat: '' }, fixed: [{ t: 'pullbar', h: 2.25 }], camY: 1.4, dist: 5.2, muscles: ['core', 'fore'], track: 'footL', angle: ['hfL', 'Hofte'],
    keys: [[0, { sa: 165, sr: 90, el: 4, a: 20, e: 0.4 }, 'Heng'], [0.45, { sa: 165, sr: 90, el: 4, hf: 96, a: 20, p: -8, e: 1 }, 'Beina opp'], [1, { sa: 165, sr: 90, el: 4, a: 20, e: 0.4 }, 'Ned uten å svinge']] };
  P.toesToBar = { dur: 2.6, view: 80, lock: { y: 'hang', at: 2.25, flat: '' }, fixed: [{ t: 'pullbar', h: 2.25 }], camY: 1.4, dist: 5.2, muscles: ['core', 'fore', 'back'], track: 'footL', angle: ['hfL', 'Hofte'],
    keys: [[0, { sa: 165, sr: 90, el: 4, a: 20, e: 0.4 }, 'Heng'], [0.45, { sa: 165, sr: 90, el: 4, hf: 135, p: -12, tf: 14, a: 10, e: 1 }, 'Tærne til stanga'], [1, { sa: 165, sr: 90, el: 4, a: 20, e: 0.4 }, 'Ned']] };
  P.abRollout = { dur: 3.4, view: 85, lock: { y: 'all', flat: '' }, eq: 'ball', muscles: ['core', 'shoulders', 'back'], track: 'hands', angle: ['sfL', 'Skulder'],
    keys: [[0, { p: 50, hf: 50, k: 90, a: 30, sf: 68, e: 0.4 }, 'På knærne, hjulet under skuldrene'], [0.45, { p: 80, hf: 8, k: 22, a: 40, sf: 158, tf: 4, e: 1 }, 'Rull ut, rett rygg'],
      [0.55, { p: 80, hf: 8, k: 22, a: 40, sf: 158, tf: 4, e: 1 }, 'Snu'], [1, { p: 50, hf: 50, k: 90, a: 30, sf: 68, e: 0.4 }, 'Trekk inn med magen']] };
  P.superman = { dur: 3, view: 85, lock: { y: 'all', flat: '' }, muscles: ['back', 'glutes', 'shoulders'], track: 'head',
    keys: [[0, { p: 90, sf: 172, a: 40, e: 0.3 }, 'Ligg på magen'], [0.45, { p: 90, tf: -16, nf: -14, hf: -14, sf: 178, a: 40, e: 1 }, 'Løft armer og bein'],
      [0.6, { p: 90, tf: -16, nf: -14, hf: -14, sf: 178, a: 40, e: 1 }, 'Hold'], [1, { p: 90, sf: 172, a: 40, e: 0.3 }, 'Ned']] };
  P.reverseFly = { dur: 2.6, view: 30, eq: 'db', neutral: true, muscles: ['shoulders', 'back'], track: 'handL', angle: ['saL', 'Skulder'],
    keys: [[0, { p: 48, hf: 60, k: 22, tf: 12, sf: 62, sa: 6, el: 14, nf: -30, e: 0.3 }, 'Foroverbøyd'], [0.45, { p: 48, hf: 60, k: 22, tf: 12, sf: 50, sa: 84, el: 14, nf: -30, e: 1 }, 'Løft ut til siden'],
      [0.55, { p: 48, hf: 60, k: 22, tf: 12, sf: 50, sa: 84, el: 14, nf: -30, e: 1 }, 'Klem skulderbladene'], [1, { p: 48, hf: 60, k: 22, tf: 12, sf: 62, sa: 6, el: 14, nf: -30, e: 0.3 }, 'Ned']] };
  P.singleLegRdl = { dur: 3.4, view: 85, lock: { h: 'L', flat: 'L' }, eq: 'kb', muscles: ['hams', 'glutes', 'core'], track: 'hip', angle: ['hfL', 'Hofte'],
    keys: [[0, { kL: 6, sa: 6, e: 0.3 }, 'Stå på ett bein'], [0.5, { p: 72, hfL: 72, kL: 16, hfR: -2, kR: 4, aR: 10, sf: 72, nf: -38, e: 1 }, 'Vipp fremover, hofta rett'],
      [0.58, { p: 72, hfL: 72, kL: 16, hfR: -2, kR: 4, aR: 10, sf: 72, nf: -38, e: 1 }, 'Snu'], [1, { kL: 6, sa: 6, e: 0.3 }, 'Opp med setet']] };
  P.pallof = { dur: 3, view: 25, lock: { flat: 'LR' }, muscles: ['core'], track: 'hands',
    keys: [[0, { sf: 16, el: 122, sa: 10, ha: 12, hf: 14, k: 16, e: 0.4 }, 'Håndtaket ved brystet'], [0.4, { sf: 88, el: 2, sa: 4, ha: 12, hf: 14, k: 16, e: 1 }, 'Press frem, ikke vri'],
      [0.65, { sf: 88, el: 2, sa: 4, ha: 12, hf: 14, k: 16, e: 1 }, 'Hold'], [1, { sf: 16, el: 122, sa: 10, ha: 12, hf: 14, k: 16, e: 0.4 }, 'Inn igjen']] };
  P.fly = { dur: 3, view: 20, lock: { y: 'back', at: 0.42, flat: 'LR' }, eq: 'db', neutral: true, fixed: [{ t: 'bench', z: -0.4, h: 0.42 }],
    camY: 0.6, muscles: ['chest', 'shoulders'], track: 'handL', angle: ['saL', 'Skulder'],
    keys: [[0, { p: -90, hf: 0, k: 106, ha: 14, sf: 90, sa: 6, el: 16, e: 0.4 }, 'Armene over brystet'], [0.45, { p: -90, hf: 0, k: 106, ha: 14, sf: 8, sa: 84, el: 24, e: 1 }, 'Åpne armene'],
      [1, { p: -90, hf: 0, k: 106, ha: 14, sf: 90, sa: 6, el: 16, e: 0.4 }, 'Klem sammen']] };
  P.skullcrusher = { dur: 2.8, view: 80, lock: { y: 'back', at: 0.42, flat: 'LR' }, eq: 'bar', fixed: [{ t: 'bench', z: -0.4, h: 0.42 }],
    camY: 0.6, muscles: ['arms'], track: 'hands', angle: ['eL', 'Albue'],
    keys: [[0, { p: -90, hf: 0, k: 106, ha: 14, sf: 100, sa: 10, el: 4, e: 0.4 }, 'Armene strake'], [0.45, { p: -90, hf: 0, k: 106, ha: 14, sf: 112, sa: 10, el: 128, e: 1 }, 'Stanga mot panna'],
      [1, { p: -90, hf: 0, k: 106, ha: 14, sf: 100, sa: 10, el: 4, e: 0.4 }, 'Strekk armene']] };
  P.pushdown = { dur: 2.4, view: 70, muscles: ['arms'], track: 'hands', angle: ['eL', 'Albue'],
    keys: [[0, { p: 8, hf: 10, k: 10, sf: 12, el: 100, sa: 8, e: 0.4 }, 'Albuene inntil'], [0.45, { p: 8, hf: 10, k: 10, sf: 4, el: 2, sa: 8, e: 1 }, 'Strekk ned'], [1, { p: 8, hf: 10, k: 10, sf: 12, el: 100, sa: 8, e: 0.4 }, 'Opp med kontroll']] };
  P.sledPush = (function () {
    var a = runCycle(55, 60, 0.04, 0.9);
    a.fixed = [{ t: 'sled', z: 0.95 }]; a.muscles = ['quads', 'glutes', 'calves', 'core', 'shoulders']; a.view = 85; a.track = 'hip';
    a.keys = a.keys.map(function (k) { return [k[0], pose(k[1], { p: 42, tf: 6, sf: 78, sfL: 78, sfR: 78, el: 70, eL: 70, eR: 70, nf: -30, e: 1 }), k[2]]; });
    return a;
  })();

  // ---------- Racket, golf og svømming ----------
  P.golfSwing = { dur: 2.6, view: 0, lock: { flat: 'LR' }, muscles: ['core', 'glutes', 'shoulders', 'back'], track: 'hands',
    keys: [[0, { p: 28, hf: 34, k: 18, tf: 8, sf: 26, sa: -14, el: 6, nf: -34, ha: 10, e: 0.3 }, 'Adresse'],
      [0.4, { p: 26, hf: 32, k: 18, kL: 26, tf: 6, tr: -80, sfL: 110, saL: -30, eL: 6, sfR: 100, saR: 20, eR: 92, srR: 60, nf: -34, ha: 10, e: 0.6 }, 'Baksving'],
      [0.58, { p: 26, hf: 32, k: 18, kR: 26, tf: 8, tr: 14, sf: 26, sa: -14, el: 6, nf: -34, ha: 10, e: 1 }, 'Treff'],
      [0.82, { p: 2, hf: 4, k: 6, kR: 28, aR: 30, tr: 88, sfR: 130, saR: -20, eR: 10, sfL: 110, saL: 30, eL: 80, ha: 10, e: 0.6 }, 'Gjennomsving'],
      [1, { p: 28, hf: 34, k: 18, tf: 8, sf: 26, sa: -14, el: 6, nf: -34, ha: 10, e: 0.3 }, '']] };
  P.tennisForehand = { dur: 2, view: 10, lock: { flat: 'LR' }, muscles: ['shoulders', 'core', 'quads', 'arms'], track: 'handR',
    keys: [[0, { p: 12, hf: 26, k: 30, ha: 14, sf: 30, el: 90, e: 0.3 }, 'Klar'],
      [0.35, { p: 12, hf: 26, k: 34, ha: 14, tr: -70, sfR: 10, saR: 50, eR: 30, sfL: 70, saL: -10, eL: 30, e: 0.6 }, 'Snu skuldrene'],
      [0.55, { p: 10, hf: 22, k: 24, ha: 14, tr: 0, sfR: 60, saR: 24, eR: 20, sfL: 40, eL: 80, e: 1 }, 'Treff foran kroppen'],
      [0.8, { p: 8, hf: 18, k: 18, ha: 14, tr: 60, sfR: 125, saR: -30, eR: 110, sfL: 30, eL: 90, e: 0.6 }, 'Gjennomsving over skulderen'],
      [1, { p: 12, hf: 26, k: 30, ha: 14, sf: 30, el: 90, e: 0.3 }, '']] };
  P.tennisServe = { dur: 2.4, view: 20, lock: { flat: 'LR' }, muscles: ['shoulders', 'core', 'quads', 'calves'], track: 'handR',
    keys: [[0, { sf: 40, el: 30, ha: 8, e: 0.2 }, 'Utgangsstilling'],
      [0.35, { p: -8, tf: -12, hf: 30, k: 46, ha: 8, tr: -30, sfL: 172, eL: 4, sfR: 80, saR: 90, eR: 100, srR: 80, e: 0.7 }, 'Trofé: kast ballen, bøy knærne'],
      [0.55, { p: 4, tf: 10, hf: 6, k: 2, a: 26, ha: 8, tr: 10, sfL: 60, eL: 60, sfR: 176, saR: 10, eR: 4, e: 1 }, 'Treff høyt'],
      [0.8, { p: 30, tf: 16, hf: 34, k: 20, ha: 8, tr: 40, sfR: 20, saR: -30, eR: 20, sfL: 20, eL: 70, e: 0.6 }, 'Gjennomsving'], [1, { sf: 40, el: 30, ha: 8, e: 0.2 }, '']] };
  // Crawl: kroppen flyter i vannet, armene trekker vekselvis under kroppen og føres frem over vannet.
  P.swim = { dur: 1.8, view: 75, lock: { y: 'none', flat: '' }, fixed: [{ t: 'water' }], muscles: ['back', 'shoulders', 'arms', 'core'], track: 'handL', camY: 0.6,
    keys: [[0, { y: -0.6, p: 90, sfL: 178, sfR: 0, r: 30, a: 50, hfL: 8, hfR: -8, nf: -10, e: 0.7 }, 'Venstre arm strekker frem'],
      [0.25, { y: -0.6, p: 90, sfL: 90, eL: 40, sfR: 92, saR: 82, eR: 96, r: 0, a: 50, hfL: -8, hfR: 8, nf: -10, e: 0.9 }, 'Trekk under kroppen'],
      [0.5, { y: -0.6, p: 90, sfL: 0, sfR: 178, r: -30, a: 50, hfL: 8, hfR: -8, nf: -10, e: 0.7 }, 'Høyre arm strekker frem'],
      [0.75, { y: -0.6, p: 90, sfR: 90, eR: 40, sfL: 92, saL: 82, eL: 96, r: 0, a: 50, hfL: -8, hfR: 8, nf: -10, e: 0.9 }, 'Albuen høyt over vannet'],
      [1, { y: -0.6, p: 90, sfL: 178, sfR: 0, r: 30, a: 50, hfL: 8, hfR: -8, nf: -10, e: 0.7 }, '']] };
  P.aSkip = runCycle(85, 30, 0.1, 0.7);
  P.aSkip.keys.forEach(function (k) { k[1].a = (k[1].a || 0) + 15; });
  P.aSkip.muscles = ['quads', 'calves', 'core'];

  // ---------- Kampsport ----------
  P.guard = { dur: 2.4, view: 30, lock: { flat: 'LR' }, muscles: ['core', 'shoulders', 'calves'],
    keys: [[0, GUARD, 'Garde'], [0.5, pose(GUARD, { a: 8, air: 0.02, x: 0.03 }), 'Lett på føttene'], [1, GUARD, '']] };
  P.jab = { dur: 1.4, view: 35, lock: { flat: 'LR', h: 'R' }, muscles: ['shoulders', 'arms', 'core'], track: 'handL',
    keys: [[0, GUARD, 'Garde'], [0.25, pose(GUARD, { sfL: 92, eL: 2, saL: 6, srL: -20, tr: -6, e: 1 }), 'Rett venstre'], [0.5, GUARD, 'Hånden rett tilbake'], [1, GUARD, '']] };
  P.cross = { dur: 1.4, view: 35, lock: { flat: 'LR', h: 'L' }, muscles: ['shoulders', 'arms', 'core', 'glutes'], track: 'handR',
    keys: [[0, GUARD, 'Garde'], [0.28, pose(GUARD, { sfR: 92, eR: 2, saR: 4, tr: -40, yw: -2, hrR: 10, aR: 30, e: 1 }), 'Rett høyre, vri hofte og fot'], [0.55, GUARD, 'Tilbake i garde'], [1, GUARD, '']] };
  P.hook = { dur: 1.4, view: 20, lock: { flat: 'LR', h: 'R' }, muscles: ['shoulders', 'core', 'arms'], track: 'handL',
    keys: [[0, GUARD, 'Garde'], [0.28, pose(GUARD, { sfL: 10, saL: 85, eL: 90, srL: 0, tr: -38, hrL: -20, e: 1 }), 'Krok: albuen i skulderhøyde'], [0.55, GUARD, ''], [1, GUARD, '']] };
  P.uppercut = { dur: 1.4, view: 35, lock: { flat: 'LR', h: 'L' }, muscles: ['shoulders', 'arms', 'quads', 'core'], track: 'handR',
    keys: [[0, GUARD, 'Garde'], [0.18, pose(GUARD, { kL: 35, kR: 35, hfL: 35, hfR: 0, tr: 20, e: 0.6 }), 'Senk deg litt'],
      [0.36, pose(GUARD, { sfR: 70, eR: 95, saR: 10, tr: -30, aR: 25, e: 1 }), 'Opp gjennom midten'], [0.6, GUARD, ''], [1, GUARD, '']] };
  P.frontKick = { dur: 1.8, view: 75, lock: { flat: 'L', h: 'L' }, muscles: ['quads', 'core', 'glutes'], track: 'footR',
    keys: [[0, GUARD, 'Garde'], [0.25, pose(GUARD, { hfR: 95, kR: 110, aR: 20, hrR: 0, tf: -6, e: 0.7 }), 'Kne opp'],
      [0.4, pose(GUARD, { hfR: 90, kR: 4, aR: -10, hrR: 0, tf: -16, e: 1 }), 'Spark ut med hælen'], [0.55, pose(GUARD, { hfR: 95, kR: 110, aR: 20, hrR: 0, tf: -6, e: 0.6 }), 'Trekk tilbake'],
      [0.75, GUARD, ''], [1, GUARD, '']] };
  P.roundhouse = { dur: 2, view: 10, lock: { flat: 'L', h: 'L' }, muscles: ['core', 'glutes', 'adductors', 'quads'], track: 'footR',
    keys: [[0, GUARD, 'Garde'], [0.22, pose(GUARD, { yw: -60, hfR: 60, haR: 50, kR: 120, hrR: 0, hrL: 70, tl: 10, aL: 20, e: 0.7 }), 'Vri på standfoten'],
      [0.4, pose(GUARD, { yw: -85, hfR: 45, haR: 70, kR: 6, hrR: 0, hrL: 85, tl: 30, aL: 20, sfR: -20, e: 1 }), 'Treff med leggen'],
      [0.58, pose(GUARD, { yw: -60, hfR: 60, haR: 50, kR: 120, hrR: 0, hrL: 70, tl: 10, aL: 20, e: 0.6 }), 'Trekk tilbake'], [0.8, GUARD, ''], [1, GUARD, '']] };
  P.kneeStrike = { dur: 1.6, view: 70, lock: { flat: 'L', h: 'L' }, muscles: ['core', 'quads', 'glutes'], track: 'kneeR',
    keys: [[0, GUARD, 'Garde'], [0.35, pose(GUARD, { hfR: 115, kR: 130, aR: 30, hrR: 0, sf: 95, el: 60, tf: -8, aL: 25, e: 1 }), 'Trekk ned, kne opp'], [0.65, GUARD, ''], [1, GUARD, '']] };
  P.sprawl = { dur: 2.4, view: 70, lock: { y: 'all', flat: '' }, muscles: ['core', 'quads', 'shoulders'], track: 'hip',
    keys: [[0, GUARD, 'Garde'], [0.25, { p: 40, hf: 80, k: 90, tf: 20, sf: 90, el: 30, e: 0.8 }, 'Hendene ned'],
      [0.42, { p: 71, hf: -15, ha: 25, tf: -53, nf: -25, sf: 70, el: 0, sa: 15, a: 50, e: 1 }, 'Bein bak, hofta i bakken'],
      [0.6, { p: 71, hf: -15, ha: 25, tf: -53, nf: -25, sf: 70, el: 0, sa: 15, a: 50, e: 0.8 }, ''], [0.8, { p: 40, hf: 80, k: 90, tf: 20, sf: 90, el: 30, e: 0.7 }, 'Opp igjen'], [1, GUARD, '']] };
  P.shot = { dur: 2.2, view: 80, lock: { flat: 'L' }, muscles: ['quads', 'glutes', 'core'], track: 'head',
    keys: [[0, GUARD, 'Garde'], [0.2, pose(GUARD, { hfL: 40, kL: 55, hfR: -5, kR: 40, p: 15, tf: 10 }), 'Senk nivå'],
      [0.45, { z: 0.6, p: 30, hfL: 90, kL: 100, hfR: -10, kR: 100, aR: -60, tf: 25, sf: 110, el: 50, sa: 40, nf: -20, e: 1 }, 'Steg inn, kne mot matta'],
      [0.62, { z: 0.6, p: 30, hfL: 90, kL: 100, hfR: -10, kR: 100, aR: -60, tf: 25, sf: 90, el: 110, sa: 40, nf: -20, e: 1 }, 'Grip bak knærne'], [1, GUARD, '']] };

  // ---------- Mobilitet og tøying ----------
  P.hamstringStretch = { dur: 5, view: 85, muscles: ['hams', 'back'],
    keys: [[0, pose(STAND, {}), 'Stå'], [0.4, { p: 52, hf: 52, tf: 40, sf: 92, nf: -20, e: 0.5 }, 'Bøy fra hoften'], [0.7, { p: 56, hf: 56, tf: 44, sf: 100, nf: -20, e: 0.6 }, 'Pust ut og slipp'], [1, pose(STAND, {}), '']] };
  P.hipFlexorStretch = { dur: 5, view: 85, lock: { y: 'all', h: 'L', flat: 'L' }, muscles: ['quads', 'glutes'],
    keys: [[0, { hfL: 90, kL: 90, hfR: -2, kR: 90, aR: 50, sf: 0, sa: 6, e: 0.3 }, 'Halvt knestående'],
      [0.45, { hfL: 105, kL: 75, hfR: -20, kR: 92, aR: 50, sfR: 170, sfL: 0, tl: 10, e: 0.6 }, 'Skyv hofta frem, arm opp'],
      [0.7, { hfL: 105, kL: 75, hfR: -20, kR: 92, aR: 50, sfR: 170, sfL: 0, tl: 12, e: 0.6 }, 'Hold'], [1, { hfL: 90, kL: 90, hfR: -2, kR: 90, aR: 50, sa: 6, e: 0.3 }, '']] };
  P.legSwing = { dur: 1.6, view: 85, lock: { flat: 'L', h: 'L' }, muscles: ['hams', 'quads'],
    keys: [[0, { hfR: -30, kR: 10, saL: 80, e: 0.3 }, 'Hold i noe'], [0.5, { hfR: 80, kR: 4, saL: 80, e: 0.5 }, 'Sving frem'], [1, { hfR: -30, kR: 10, saL: 80, e: 0.3 }, 'Og bak']] };
  P.worldsGreatest = { dur: 5, view: 50, lock: { y: 'all', h: 'L', flat: 'L' }, muscles: ['hams', 'glutes', 'back', 'quads'],
    keys: [[0, { p: 43, tf: 40, hfL: 130, kL: 128, hfR: -25, kR: 17, aR: 0, sf: 72, e: 0.4 }, 'Langt utfall, hender i gulvet'],
      [0.35, { p: 43, tf: 52, hfL: 130, kL: 128, hfR: -25, kR: 17, aR: 0, sfR: 72, sfL: 40, saL: 10, eL: 100, e: 0.5 }, 'Albuen mot ankelen'],
      [0.7, { p: 43, tf: 40, hfL: 130, kL: 128, hfR: -25, kR: 17, aR: 0, sfR: 50, saR: 37, tr: 64, saL: 95, sfL: -18, eL: 14, nf: 10, e: 0.6 }, 'Vri og strekk armen opp'],
      [1, { p: 43, tf: 40, hfL: 130, kL: 128, hfR: -25, kR: 17, aR: 0, sf: 72, e: 0.4 }, '']] };
  P.thoracicRotation = { dur: 4, view: 60, lock: { y: 'all', flat: '' }, muscles: ['back', 'core'],
    keys: [[0, pose(QUAD, { saR: 70, eR: 150, srR: 60, sfR: 60, e: 0.2 }), 'Firefot, hånd bak hodet'],
      [0.45, pose(QUAD, { saR: 70, eR: 150, srR: 60, sfR: 60, tr: -55, e: 0.5 }), 'Vri albuen mot taket'],
      [1, pose(QUAD, { saR: 70, eR: 150, srR: 60, sfR: 60, e: 0.2 }), '']] };


  // ---------- Kategorier ----------
  var CATS = [
    ['ben', 'Bein og sete', 'Legs and glutes', 'Piernas y glúteos', 'Noge i gluteusi', 'Beine und Gesäß'],
    ['overkropp', 'Overkropp', 'Upper body', 'Tren superior', 'Gornji dio tijela', 'Oberkörper'],
    ['kjerne', 'Kjerne', 'Core', 'Core', 'Trup', 'Rumpf'],
    ['kraft', 'Kraft og hopp', 'Power and jumps', 'Potencia y saltos', 'Snaga i skokovi', 'Kraft und Sprünge'],
    ['intervall', 'Intervaller', 'Intervals', 'Intervalos', 'Intervali', 'Intervalle'],
    ['kondisjon', 'Kondisjon', 'Conditioning', 'Resistencia', 'Kondicija', 'Ausdauer'],
    ['kamp', 'Kampsport og teknikk', 'Combat and technique', 'Combate y técnica', 'Borilačke vještine i tehnika', 'Kampfsport und Technik'],
    ['styrke', 'Styrketrening', 'Strength training', 'Fuerza', 'Trening snage', 'Krafttraining'],
    ['funksjonell', 'Hyrox og CrossFit', 'Hyrox and CrossFit', 'Hyrox y CrossFit', 'Hyrox i CrossFit', 'Hyrox und CrossFit'],
    ['idrett', 'Løping, racket, golf og svømming', 'Running, racket, golf and swimming', 'Carrera, raqueta, golf y natación', 'Trčanje, reket, golf i plivanje', 'Laufen, Schläger, Golf und Schwimmen'],
    ['mobilitet', 'Mobilitet og oppvarming', 'Mobility and warm-up', 'Movilidad y calentamiento', 'Mobilnost i zagrijavanje', 'Mobilität und Aufwärmen'],
  ];

  // ---------- Øvelser ----------
  // id | kategori | mønster | utstyr (- = mønsterets) | norsk | engelsk | spansk | serbokroatisk | tysk | dosering
  // Dosering: 3x8 (sett × reps), 3x30s (sett × sekunder), 4x240/180 (runder × arbeid/pause i sekunder), 20min.
  var RAW = `
knebøy|ben|squat|-|Knebøy|Bodyweight squat|Sentadilla|Čučanj|Kniebeuge|3x12
knebøy-stang|ben|squatBar|-|Knebøy med stang|Back squat|Sentadilla con barra|Stražnji čučanj|Kniebeuge mit Langhantel|4x6
frontbøy|ben|frontSquat|-|Frontbøy|Front squat|Sentadilla frontal|Prednji čučanj|Frontkniebeuge|4x5
goblet|ben|goblet|-|Goblet-knebøy|Goblet squat|Sentadilla goblet|Goblet čučanj|Goblet-Kniebeuge|3x10
sumo|ben|goblet|-|Sumoknebøy|Sumo squat|Sentadilla sumo|Sumo čučanj|Sumo-Kniebeuge|3x10
markløft|ben|hinge|-|Markløft|Deadlift|Peso muerto|Mrtvo dizanje|Kreuzheben|4x5
rdl|ben|rdl|-|Rumensk markløft|Romanian deadlift|Peso muerto rumano|Rumunjsko mrtvo dizanje|Rumänisches Kreuzheben|3x8
rdl-manualer|ben|rdl|db|Rumensk markløft med manualer|Dumbbell Romanian deadlift|Peso muerto rumano con mancuernas|Rumunjsko mrtvo dizanje s bučicama|Rumänisches Kreuzheben mit Kurzhanteln|3x10
goodmorning|ben|goodMorning|-|Good morning|Good morning|Buenos días|Good morning|Good Morning|3x8
utfall-bak|ben|lunge|-|Utfall bakover|Reverse lunge|Zancada atrás|Iskorak unatrag|Ausfallschritt rückwärts|3x10
utfall-gående|ben|lunge|db|Gående utfall|Walking lunge|Zancadas caminando|Hodajući iskorak|Gehende Ausfallschritte|3x12
splitt|ben|splitSquat|-|Splittknebøy|Split squat|Sentadilla dividida|Split čučanj|Split Squat|3x10
bulgarsk|ben|bulgarian|-|Bulgarsk utfall|Bulgarian split squat|Sentadilla búlgara|Bugarski čučanj|Bulgarische Kniebeuge|3x8
sideutfall|ben|sideLunge|-|Sideutfall|Lateral lunge|Zancada lateral|Bočni iskorak|Seitlicher Ausfallschritt|3x8
stepup|ben|stepUp|-|Step-up på kasse|Box step-up|Subida al cajón|Step-up na kutiju|Step-up auf Box|3x10
hoftehev|ben|hipThrust|-|Hoftehev|Glute bridge|Puente de glúteos|Glute most|Glute Bridge|3x15
hipthrust|ben|hipThrust|bar|Hip thrust med stang|Barbell hip thrust|Hip thrust con barra|Hip thrust s šipkom|Hip Thrust mit Langhantel|4x8
tåhev|ben|calfRaise|-|Tåhev|Calf raise|Elevación de talones|Podizanje na prste|Wadenheben|3x15
tåhev-manualer|ben|calfRaise|db|Tåhev med manualer|Dumbbell calf raise|Elevación de talones con mancuernas|Podizanje na prste s bučicama|Wadenheben mit Kurzhanteln|3x12
nordic|ben|nordic|-|Nordic hamstring|Nordic hamstring curl|Curl nórdico|Nordijski pregib|Nordic Hamstring Curl|3x5
benkpress|overkropp|bench|-|Benkpress|Bench press|Press de banca|Bench press|Bankdrücken|4x6
benkpress-manualer|overkropp|benchDb|-|Benkpress med manualer|Dumbbell bench press|Press de banca con mancuernas|Bench press s bučicama|Kurzhantel-Bankdrücken|3x10
skråbenk|overkropp|inclineDb|-|Skråbenk med manualer|Incline dumbbell press|Press inclinado con mancuernas|Kosi potisak s bučicama|Schrägbankdrücken mit Kurzhanteln|3x10
pushup|overkropp|pushup|-|Push-up|Push-up|Flexiones|Sklekovi|Liegestütz|3x12
skulderpress|overkropp|ohp|-|Skulderpress med stang|Overhead press|Press militar|Potisak iznad glave|Schulterdrücken mit Langhantel|4x6
skulderpress-manualer|overkropp|dbPress|-|Skulderpress med manualer|Dumbbell shoulder press|Press de hombros con mancuernas|Potisak bučica iznad glave|Kurzhantel-Schulterdrücken|3x10
roing|overkropp|row|-|Foroverbøyd roing|Bent-over row|Remo inclinado|Veslanje u pretklonu|Vorgebeugtes Rudern|4x8
roing-manualer|overkropp|dbRow|-|Roing med manualer|Dumbbell row|Remo con mancuernas|Veslanje s bučicama|Kurzhantelrudern|3x10
pullup|overkropp|pullup|-|Pull-up|Pull-up|Dominadas|Zgibovi|Klimmzug|4x6
chinup|overkropp|pullup|-|Chin-up|Chin-up|Dominadas supinas|Zgibovi pothvatom|Klimmzug im Untergriff|3x8
dips|overkropp|dip|-|Dips|Dips|Fondos|Propadanja|Dips|3x10
curl|overkropp|curl|-|Bicepscurl|Biceps curl|Curl de bíceps|Pregib za biceps|Bizepscurl|3x12
hammercurl|overkropp|curl|-|Hammercurl|Hammer curl|Curl martillo|Hammer pregib|Hammercurl|3x12
triceps|overkropp|triceps|-|Tricepsstrekk over hodet|Overhead triceps extension|Extensión de tríceps sobre la cabeza|Ekstenzija tricepsa iznad glave|Trizepsdrücken über Kopf|3x12
sidehev|overkropp|lateralRaise|-|Sidehev|Lateral raise|Elevaciones laterales|Odručenje|Seitheben|3x15
facepull|overkropp|facePull|-|Face pull|Face pull|Face pull|Face pull|Face Pull|3x15
planke|kjerne|plank|-|Planke|Plank|Plancha|Plank|Unterarmstütz|3x40s
sideplanke|kjerne|sidePlank|-|Sideplanke|Side plank|Plancha lateral|Bočni plank|Seitstütz|3x30s
situp|kjerne|crunch|-|Crunch|Crunch|Abdominales crunch|Trbušnjaci|Crunch|3x20
beinhev|kjerne|legRaise|-|Beinhev liggende|Lying leg raise|Elevación de piernas tumbado|Podizanje nogu u ležanju|Beinheben im Liegen|3x12
deadbug|kjerne|deadBug|-|Dead bug|Dead bug|Dead bug|Dead bug|Dead Bug|3x10
russisk|kjerne|russianTwist|-|Russisk vri|Russian twist|Giro ruso|Ruski twist|Russian Twist|3x20
vedhugger|kjerne|woodchop|-|Vedhugger|Wood chop|Leñador|Drvosječa|Holzhacker|3x10
birddog|kjerne|birdDog|-|Bird dog|Bird dog|Bird dog|Bird dog|Bird Dog|3x10
fjellklatrer|kjerne|mountainClimber|-|Fjellklatrer|Mountain climber|Escaladores|Penjači|Bergsteiger|3x30s
knebøyhopp|kraft|squatJump|-|Knebøyhopp|Squat jump|Salto con sentadilla|Skok iz čučnja|Kniebeugensprung|4x6
kassehopp|kraft|boxJump|-|Kassehopp|Box jump|Salto al cajón|Skok na kutiju|Box Jump|4x5
lengdehopp|kraft|broadJump|-|Stille lengde|Broad jump|Salto horizontal|Skok u dalj s mjesta|Standweitsprung|4x4
burpee|kraft|burpee|-|Burpee|Burpee|Burpee|Burpee|Burpee|3x10
kettlebellsving|kraft|kbSwing|-|Kettlebellsving|Kettlebell swing|Swing con kettlebell|Zamah kettlebellom|Kettlebell Swing|4x15
frivending|kraft|clean|-|Frivending|Power clean|Cargada de potencia|Nabačaj|Umsetzen|5x3
ballslam|kraft|ballSlam|-|Ballslam|Medicine ball slam|Lanzamiento de balón al suelo|Udarac medicinkom o pod|Medizinball-Slam|3x10
skøyteløper|kraft|skater|-|Skøyteløperhopp|Skater jump|Salto de patinador|Klizački skok|Eisschnellläufer-Sprung|3x10
hoppetau|kraft|jumpRope|-|Hoppetau|Jump rope|Comba|Preskakanje užeta|Seilspringen|5x60s
spretthopp|kraft|jumpingJack|-|Sprellemann|Jumping jack|Saltos de tijera|Skokovi raznožno|Hampelmann|3x30s
4x4|intervall|run|-|4x4 intervaller|4x4 intervals|Intervalos 4x4|4x4 intervali|4x4-Intervalle|4x240/180
4x4-sykkel|intervall|bike|-|4x4 på sykkel|4x4 on the bike|4x4 en bici|4x4 na biciklu|4x4 auf dem Rad|4x240/180
4x4-ro|intervall|rower|-|4x4 på romaskin|4x4 on the rower|4x4 en remo|4x4 na veslaču|4x4 auf dem Ruderergometer|4x240/180
30-15|intervall|run|-|30/15-intervaller|30/15 intervals|Intervalos 30/15|30/15 intervali|30/15-Intervalle|3x13x30/15
15-15|intervall|run|-|15/15-intervaller|15/15 intervals|Intervalos 15/15|15/15 intervali|15/15-Intervalle|20x15/15
45-15|intervall|run|-|45/15-intervaller|45/15 intervals|Intervalos 45/15|45/15 intervali|45/15-Intervalle|3x10x45/15
tabata|intervall|burpee|-|Tabata|Tabata|Tabata|Tabata|Tabata|8x20/10
tabata-sykkel|intervall|bike|-|Tabata på sykkel|Tabata on the bike|Tabata en bici|Tabata na biciklu|Tabata auf dem Rad|8x20/10
6x1000|intervall|run|-|6 × 1000 m|6 × 1000 m|6 × 1000 m|6 × 1000 m|6 × 1000 m|6x240/120
10x400|intervall|run|-|10 × 400 m|10 × 400 m|10 × 400 m|10 × 400 m|10 × 400 m|10x80/60
5x5min|intervall|run|-|5 × 5 min terskel|5 × 5 min threshold|5 × 5 min umbral|5 × 5 min prag|5 × 5 min Schwelle|5x300/60
3x10min|intervall|run|-|3 × 10 min terskel|3 × 10 min threshold|3 × 10 min umbral|3 × 10 min prag|3 × 10 min Schwelle|3x600/120
pyramide|intervall|run|-|Pyramide 1-2-3-4-3-2-1|Pyramid 1-2-3-4-3-2-1|Pirámide 1-2-3-4-3-2-1|Piramida 1-2-3-4-3-2-1|Pyramide 1-2-3-4-3-2-1|7x150/60
sprint|intervall|sprint|-|Sprint 10 × 30 m|Sprints 10 × 30 m|Sprints 10 × 30 m|Sprintovi 10 × 30 m|Sprints 10 × 30 m|10x5/90
bakkeløp|intervall|sprint|-|Bakkeløp 8 × 30 s|Hill sprints 8 × 30 s|Cuestas 8 × 30 s|Uzbrdo 8 × 30 s|Bergsprints 8 × 30 s|8x30/90
wingate|intervall|bike|-|Wingate 30 s|Wingate 30 s|Wingate 30 s|Wingate 30 s|Wingate 30 s|4x30/240
emom-burpee|intervall|burpee|-|EMOM burpees|EMOM burpees|EMOM burpees|EMOM burpeesi|EMOM Burpees|10x40/20
rundeboksing|intervall|jab|-|Skyggeboksing 3 min runder|Shadow boxing 3-min rounds|Sombra en asaltos de 3 min|Boks u sjeni, runde od 3 min|Schattenboxen 3-Min-Runden|5x180/60
mma-runder|intervall|sprawl|-|MMA-runder 5 min|MMA rounds 5 min|Asaltos MMA 5 min|MMA runde 5 min|MMA-Runden 5 Min|3x300/60
fartlek|intervall|run|-|Fartlek|Fartlek|Fartlek|Fartlek|Fahrtspiel|1x1800/0
rolig-løp|kondisjon|run|-|Rolig løp|Easy run|Carrera suave|Lagano trčanje|Lockerer Lauf|30min
langtur|kondisjon|run|-|Langtur|Long run|Tirada larga|Dugo trčanje|Langer Lauf|60min
sykkel|kondisjon|bike|-|Sykkel, rolig|Easy cycling|Bici suave|Lagana vožnja biciklom|Lockeres Radfahren|40min
romaskin|kondisjon|rower|-|Romaskin|Rowing machine|Remo ergómetro|Veslački ergometar|Rudergerät|20min
gange|kondisjon|walk|-|Bæregange|Farmer's walk|Paseo del granjero|Farmerski hod|Farmer's Walk|4x40s
høye-knær|kondisjon|highKnees|-|Høye kneløft|High knees|Rodillas altas|Visoki skip|Kniehebelauf|4x20s
guard|kamp|guard|gloves|Garde og fotarbeid|Guard and footwork|Guardia y juego de pies|Gard i rad nogu|Deckung und Beinarbeit|3x60s
jab|kamp|jab|gloves|Jab|Jab|Jab|Direkt|Jab|3x20
cross|kamp|cross|gloves|Kryss / rett bakre|Cross|Cross / directo|Kros|Cross|3x20
jab-cross|kamp|cross|gloves|Jab-cross (1-2)|Jab-cross (1-2)|Jab-cross (1-2)|Jab-kros (1-2)|Jab-Cross (1-2)|3x20
hook|kamp|hook|gloves|Krok|Hook|Gancho|Kroše|Haken|3x15
uppercut|kamp|uppercut|gloves|Uppercut|Uppercut|Uppercut|Aperkat|Aufwärtshaken|3x15
frontspark|kamp|frontKick|-|Frontspark (teep)|Front kick (teep)|Patada frontal (teep)|Prednji udarac nogom (teep)|Frontkick (Teep)|3x10
sirkelspark|kamp|roundhouse|-|Sirkelspark|Roundhouse kick|Patada circular|Kružni udarac nogom|Roundhouse-Kick|3x10
kne|kamp|kneeStrike|-|Kneslag|Knee strike|Rodillazo|Udarac koljenom|Kniestoß|3x12
sprawl|kamp|sprawl|-|Sprawl|Sprawl|Sprawl|Sprawl|Sprawl|4x8
benfanger|kamp|shot|-|Dobbelt beinfanger|Double-leg takedown|Derribo a dos piernas|Obaranje za obje noge|Double-Leg Takedown|4x6
hamstringstøy|mobilitet|hamstringStretch|-|Tøy bakside lår|Hamstring stretch|Estiramiento de isquios|Istezanje stražnje lože|Dehnung Beinbeuger|2x30s
hoftebøyer|mobilitet|hipFlexorStretch|-|Tøy hoftebøyer|Hip flexor stretch|Estiramiento de flexores de cadera|Istezanje pregibača kuka|Hüftbeuger-Dehnung|2x30s
beinsving|mobilitet|legSwing|-|Beinsving|Leg swings|Balanceos de pierna|Zamasi nogom|Beinpendel|2x12
katt-ku|mobilitet|catCow|-|Katt og ku|Cat-cow|Gato-vaca|Mačka-krava|Katze-Kuh|2x8
verdens-beste|mobilitet|worldsGreatest|-|Verdens beste tøyning|World's greatest stretch|El mejor estiramiento del mundo|Najbolje istezanje na svijetu|World's Greatest Stretch|2x5
thorax|mobilitet|thoracicRotation|-|Rotasjon brystrygg|Thoracic rotation|Rotación torácica|Rotacija prsne kralježnice|Brustwirbelsäulen-Rotation|2x8
markløft-sumo|styrke|sumoDl|-|Sumo markløft|Sumo deadlift|Peso muerto sumo|Sumo mrtvo dizanje|Sumo-Kreuzheben|4x5
trapbar|styrke|hinge|-|Markløft med trap bar|Trap bar deadlift|Peso muerto con barra hexagonal|Mrtvo dizanje s trap šipkom|Trap-Bar-Kreuzheben|4x5
pauseknebøy|styrke|squatBar|-|Pauseknebøy|Pause squat|Sentadilla con pausa|Čučanj s pauzom|Pausenkniebeuge|4x4
kasseknebøy|styrke|squatBar|-|Knebøy til kasse|Box squat|Sentadilla a cajón|Čučanj na kutiju|Box-Kniebeuge|4x5
smal-benk|styrke|bench|-|Benkpress med smalt grep|Close-grip bench press|Press de banca con agarre cerrado|Bench press uskim hvatom|Enges Bankdrücken|3x8
skråbenk-stang|styrke|inclineDb|bar|Skråbenk med stang|Incline barbell press|Press inclinado con barra|Kosi potisak sa šipkom|Schrägbankdrücken mit Langhantel|4x6
push-press|styrke|pushPress|-|Push press|Push press|Push press|Push press|Push Press|4x5
arnold|styrke|dbPress|-|Arnoldpress|Arnold press|Press Arnold|Arnold potisak|Arnold Press|3x10
nedtrekk|styrke|latPulldown|-|Nedtrekk|Lat pulldown|Jalón al pecho|Povlačenje na lat mašini|Latziehen|3x10
sittende-roing|styrke|seatedRow|-|Sittende roing|Seated cable row|Remo sentado en polea|Veslanje sjedeći na sajli|Rudern am Kabelzug|3x10
beinspark|styrke|legExtension|-|Beinspark|Leg extension|Extensión de cuádriceps|Ekstenzija nogu|Beinstrecker|3x12
lårcurl|styrke|legCurl|-|Liggende lårcurl|Lying leg curl|Curl femoral tumbado|Pregib nogu ležeći|Liegender Beinbeuger|3x12
flies|styrke|fly|-|Flies med manualer|Dumbbell fly|Aperturas con mancuernas|Razvlačenje s bučicama|Fliegende mit Kurzhanteln|3x12
fransk-press|styrke|skullcrusher|-|Fransk press|Skull crusher|Press francés|Francuski potisak|French Press|3x10
pushdown|styrke|pushdown|-|Tricepspress i kabel|Triceps pushdown|Extensión de tríceps en polea|Triceps potisak na sajli|Trizepsdrücken am Kabel|3x12
omvendt-flies|styrke|reverseFly|-|Omvendt flies|Reverse fly|Pájaros con mancuernas|Obrnuto razvlačenje|Reverse Flys|3x12
ettbein-rdl|styrke|singleLegRdl|-|Ettbeins rumensk markløft|Single-leg RDL|Peso muerto rumano a una pierna|Rumunjsko mrtvo na jednoj nozi|Einbeiniges rumänisches Kreuzheben|3x8
farmers|styrke|walk|-|Farmers walk|Farmer's carry|Paseo del granjero|Farmerov hod|Farmer's Walk|4x40s
hengende-beinhev|kjerne|hangingLegRaise|-|Hengende beinhev|Hanging leg raise|Elevación de piernas colgado|Podizanje nogu u visu|Hängendes Beinheben|3x10
rollout|kjerne|abRollout|-|Rollout med hjul|Ab wheel rollout|Rueda abdominal|Kotač za trbušnjake|Ab-Roller|3x8
pallof|kjerne|pallof|-|Pallof press|Pallof press|Press Pallof|Pallof potisak|Pallof Press|3x10
superman|kjerne|superman|-|Superman|Superman|Superman|Superman|Superman|3x10
thruster|funksjonell|thruster|-|Thrusters|Thrusters|Thrusters|Thrusteri|Thrusters|5x10
wallball|funksjonell|wallBall|-|Wall balls|Wall balls|Wall balls|Wall ball|Wall Balls|5x20
skierg|funksjonell|skiErg|-|SkiErg|SkiErg|SkiErg|SkiErg|SkiErg|5x60/60
slede|funksjonell|sledPush|-|Sledeskyv|Sled push|Empuje de trineo|Guranje sanjki|Schlittenschieben|6x20/90
tærne-stang|funksjonell|toesToBar|-|Tærne til stanga|Toes to bar|Toes to bar|Prsti do šipke|Toes to Bar|5x10
sandsekk-utfall|funksjonell|lunge|-|Utfall med sandsekk|Sandbag lunges|Zancadas con saco|Iskoraci s vrećom|Sandsack-Ausfallschritte|4x20
burpee-lengde|funksjonell|broadJump|-|Burpee med lengdehopp|Burpee broad jumps|Burpee con salto largo|Burpee sa skokom u dalj|Burpee Broad Jumps|4x10
hyrox-sim|funksjonell|run|-|Hyrox-simulering 8 × 1 km + stasjon|Hyrox simulation 8 × 1 km + station|Simulación Hyrox 8 × 1 km + estación|Hyrox simulacija 8 × 1 km + stanica|Hyrox-Simulation 8 × 1 km + Station|8x300/240
fran|funksjonell|thruster|-|Fran: 21-15-9 thrusters og pull-ups|Fran: 21-15-9 thrusters and pull-ups|Fran: 21-15-9 thrusters y dominadas|Fran: 21-15-9 thrusteri i zgibovi|Fran: 21-15-9 Thrusters und Klimmzüge|10min
cindy|funksjonell|pushup|-|Cindy: 5 pull-ups, 10 push-ups, 15 knebøy|Cindy: 5 pull-ups, 10 push-ups, 15 squats|Cindy: 5 dominadas, 10 flexiones, 15 sentadillas|Cindy: 5 zgibova, 10 sklekova, 15 čučnjeva|Cindy: 5 Klimmzüge, 10 Liegestütze, 15 Kniebeugen|20min
amrap|funksjonell|burpee|-|AMRAP 12 min|AMRAP 12 min|AMRAP 12 min|AMRAP 12 min|AMRAP 12 Min|12min
emom-sving|funksjonell|kbSwing|-|EMOM kettlebellsving|EMOM kettlebell swings|EMOM swings con pesa rusa|EMOM zamasi girjom|EMOM Kettlebell-Swings|10x40/20
double-unders|funksjonell|jumpRope|-|Double unders|Double unders|Dobles saltos|Dupli preskoci|Double Unders|5x30s
maratonfart|idrett|run|-|Langtur i maratonfart|Long run at marathon pace|Tirada larga a ritmo de maratón|Dugo trčanje maratonskim tempom|Langer Lauf im Marathontempo|60min
progressiv|idrett|run|-|Progressiv langtur|Progressive long run|Tirada larga progresiva|Progresivno dugo trčanje|Progressiver langer Lauf|75min
tempoløp|idrett|run|-|Tempoløp 20 min|Tempo run 20 min|Carrera a ritmo 20 min|Tempo trčanje 20 min|Tempolauf 20 Min|1x1200/0
stigningsløp|idrett|sprint|-|Stigningsløp 6 × 80 m|Strides 6 × 80 m|Progresivos 6 × 80 m|Ubrzanja 6 × 80 m|Steigerungsläufe 6 × 80 m|6x15/60
a-skip|idrett|aSkip|-|A-skip (løpsdrill)|A-skip (running drill)|Skipping A|A-skip (vježba trčanja)|A-Skip (Lauf-ABC)|3x20s
brick|idrett|bike|-|Brick: sykkel og løp|Brick: bike then run|Brick: bici y carrera|Brick: bicikl pa trčanje|Koppeltraining Rad und Lauf|60min
sykkel-terskel|idrett|bike|-|Sykkel terskel 3 × 10 min|Bike threshold 3 × 10 min|Umbral en bici 3 × 10 min|Bicikl prag 3 × 10 min|Rad-Schwelle 3 × 10 Min|3x600/180
crawl|idrett|swim|-|Crawl|Front crawl|Crol|Kraul|Kraulschwimmen|30min
svømmeintervall|idrett|swim|-|Svømmeintervaller 10 × 100 m|Swim intervals 10 × 100 m|Series de natación 10 × 100 m|Plivački intervali 10 × 100 m|Schwimmintervalle 10 × 100 m|10x100/20
forehand|idrett|tennisForehand|-|Forehand|Forehand|Derecha|Forhend|Vorhand|5x10
serve|idrett|tennisServe|-|Serve|Serve|Saque|Servis|Aufschlag|5x10
golfsving|idrett|golfSwing|-|Golfsving|Golf swing|Swing de golf|Golf zamah|Golfschwung|5x10
rotasjonskast|idrett|woodchop|ball|Rotasjonskast med medisinball|Rotational medicine ball throw|Lanzamiento rotacional con balón medicinal|Rotacijsko bacanje medicinke|Rotationswurf mit Medizinball|3x8
`;

  // Instruksjon per mønster: 3 punkter på hvert språk.
  var CUES = {
    squat: [['Føttene i skulderbredde, tærne litt ut', 'Feet shoulder-width, toes slightly out', 'Pies a la anchura de hombros, puntas algo hacia fuera', 'Stopala u širini ramena, prsti malo van', 'Füße schulterbreit, Zehen leicht nach außen'],
      ['Knærne følger tærne, hælene i gulvet', 'Knees track over toes, heels down', 'Rodillas en línea con los pies, talones en el suelo', 'Koljena prate prste, pete na podu', 'Knie folgen den Zehen, Fersen am Boden'],
      ['Rett rygg og stram mage hele veien', 'Neutral spine and braced core throughout', 'Espalda neutra y abdomen firme todo el recorrido', 'Neutralna leđa i čvrst trup cijelo vrijeme', 'Neutraler Rücken, Rumpf durchgehend fest']],
    hinge: [['Stanga nær kroppen hele veien', 'Keep the bar close the whole way', 'La barra pegada al cuerpo todo el recorrido', 'Šipka blizu tijela cijelo vrijeme', 'Stange die ganze Zeit nah am Körper'],
      ['Skyv hoften bakover, nøytral rygg', 'Push the hips back, neutral spine', 'Lleva la cadera atrás, espalda neutra', 'Gurni kukove unatrag, neutralna leđa', 'Hüfte nach hinten, Rücken neutral'],
      ['Press gulvet bort og lås ut med setet', 'Push the floor away and lock out with the glutes', 'Empuja el suelo y bloquea con los glúteos', 'Odgurni pod i zaključaj gluteusima', 'Boden wegdrücken, mit dem Gesäß strecken']],
    lunge: [['Langt nok steg til at fremre legg står loddrett', 'Step long enough for a vertical front shin', 'Paso lo bastante largo para que la tibia quede vertical', 'Dovoljno dug korak da prednja potkoljenica bude okomita', 'Schritt so lang, dass das vordere Schienbein senkrecht steht'],
      ['Bakre kne nesten ned i gulvet', 'Back knee almost to the floor', 'Rodilla trasera casi al suelo', 'Stražnje koljeno skoro do poda', 'Hinteres Knie fast bis zum Boden'],
      ['Overkroppen rett og hoftene i vater', 'Upright torso, level hips', 'Tronco erguido, cadera nivelada', 'Uspravan trup, kukovi u ravnini', 'Oberkörper aufrecht, Hüfte gerade']],
    hipThrust: [['Føttene flatt, legger loddrett på toppen', 'Feet flat, shins vertical at the top', 'Pies planos, tibias verticales arriba', 'Stopala ravno, potkoljenice okomite na vrhu', 'Füße flach, Schienbeine oben senkrecht'],
      ['Klem setet og hold et sekund', 'Squeeze the glutes and pause', 'Aprieta los glúteos y pausa', 'Stisni gluteuse i zadrži', 'Gesäß anspannen und kurz halten'],
      ['Ikke svai i korsryggen', 'Do not arch the lower back', 'No arquees la zona lumbar', 'Ne izvijaj donja leđa', 'Kein Hohlkreuz']],
    press: [['Skulderbladene samlet og ned', 'Shoulder blades back and down', 'Escápulas juntas y abajo', 'Lopatice skupljene i dolje', 'Schulterblätter zurück und unten'],
      ['Albuene ca. 45° fra kroppen', 'Elbows about 45° from the body', 'Codos a unos 45° del cuerpo', 'Laktovi oko 45° od tijela', 'Ellbogen etwa 45° vom Körper'],
      ['Kontrollert ned, eksplosivt opp', 'Controlled down, explosive up', 'Bajada controlada, subida explosiva', 'Kontrolirano dolje, eksplozivno gore', 'Kontrolliert ab, explosiv hoch']],
    pull: [['Start med skulderbladene', 'Initiate with the shoulder blades', 'Empieza con las escápulas', 'Pokreni lopaticama', 'Mit den Schulterblättern beginnen'],
      ['Albuene mot hoftene', 'Drive the elbows towards the hips', 'Lleva los codos hacia la cadera', 'Laktove vuci prema kukovima', 'Ellbogen Richtung Hüfte ziehen'],
      ['Ingen sving i kroppen', 'No swinging', 'Sin balanceo', 'Bez ljuljanja', 'Kein Schwung']],
    arm: [['Overarmen i ro', 'Keep the upper arm still', 'Brazo superior quieto', 'Nadlaktica miruje', 'Oberarm ruhig halten'],
      ['Full bevegelsesbane', 'Full range of motion', 'Recorrido completo', 'Puni opseg pokreta', 'Voller Bewegungsumfang'],
      ['Senk sakte, 2–3 sekunder', 'Lower slowly, 2–3 seconds', 'Baja despacio, 2–3 segundos', 'Spuštaj polako, 2–3 sekunde', 'Langsam absenken, 2–3 Sekunden']],
    core: [['Stram magen som før et slag', 'Brace as if about to be punched', 'Tensa el abdomen como antes de un golpe', 'Stegni trbuh kao pred udarac', 'Bauch anspannen wie vor einem Schlag'],
      ['Korsryggen i ro', 'Keep the lower back still', 'Zona lumbar quieta', 'Donja leđa mirna', 'Lendenwirbelsäule ruhig'],
      ['Pust rolig gjennom hele settet', 'Breathe steadily throughout', 'Respira de forma regular', 'Diši mirno cijelo vrijeme', 'Ruhig weiteratmen']],
    jump: [['Rask nedsenk, eksplosiv strekk', 'Quick dip, explosive extension', 'Bajada rápida, extensión explosiva', 'Brzi spust, eksplozivno opružanje', 'Schnelles Absenken, explosive Streckung'],
      ['Bruk armene aktivt', 'Use the arms actively', 'Usa los brazos de forma activa', 'Aktivno koristi ruke', 'Arme aktiv einsetzen'],
      ['Land mykt med knærne over tærne', 'Land softly, knees over toes', 'Aterriza suave, rodillas sobre los pies', 'Doskoči mekano, koljena iznad prstiju', 'Weich landen, Knie über den Zehen']],
    swing: [['Bevegelsen kommer fra hoften, ikke armene', 'Power comes from the hips, not the arms', 'La fuerza viene de la cadera, no de los brazos', 'Snaga dolazi iz kukova, ne iz ruku', 'Kraft kommt aus der Hüfte, nicht aus den Armen'],
      ['Nøytral rygg i bunnen', 'Neutral spine at the bottom', 'Espalda neutra abajo', 'Neutralna leđa u donjem položaju', 'Neutraler Rücken unten'],
      ['Stram sete og mage på toppen', 'Glutes and abs tight at the top', 'Glúteos y abdomen firmes arriba', 'Gluteusi i trbuh čvrsti na vrhu', 'Gesäß und Bauch oben fest']],
    run: [['Løp lett med kort bakkekontakt', 'Run light with short ground contact', 'Corre ligero con contacto corto', 'Trči lagano s kratkim kontaktom s tlom', 'Leicht laufen, kurzer Bodenkontakt'],
      ['Avslappede skuldre, armene i 90°', 'Relaxed shoulders, arms at 90°', 'Hombros relajados, brazos a 90°', 'Opuštena ramena, ruke pod 90°', 'Schultern locker, Arme im 90°-Winkel'],
      ['Styr intensiteten etter puls eller RPE', 'Pace by heart rate or RPE', 'Regula la intensidad por pulso o RPE', 'Intenzitet prema pulsu ili RPE', 'Intensität nach Puls oder RPE steuern']],
    isolation: [['Kontrollert tempo, ingen sving', 'Controlled tempo, no swinging', 'Ritmo controlado, sin balanceo', 'Kontroliran tempo, bez zamaha', 'Kontrolliertes Tempo, kein Schwung'],
      ['Full bevegelsesbane', 'Full range of motion', 'Recorrido completo', 'Puni opseg pokreta', 'Voller Bewegungsumfang'],
      ['Hold en liten pause i ytterstilling', 'Pause briefly at the end position', 'Pausa breve al final del movimiento', 'Kratka pauza u krajnjem položaju', 'Kurz in der Endposition halten']],
    carry: [['Stå høy, skuldrene ned og bak', 'Stand tall, shoulders down and back', 'Erguido, hombros abajo y atrás', 'Stoj uspravno, ramena dolje i natrag', 'Aufrecht, Schultern runter und zurück'],
      ['Korte, raske steg', 'Short, quick steps', 'Pasos cortos y rápidos', 'Kratki, brzi koraci', 'Kurze, schnelle Schritte'],
      ['Stram grep og mage', 'Tight grip and braced core', 'Agarre firme y abdomen activo', 'Čvrst hvat i trup', 'Fester Griff, Rumpf angespannt']],
    sled: [['Len deg fremover, rett linje fra hode til hæl', 'Lean in, straight line from head to heel', 'Inclínate, línea recta de cabeza a talón', 'Nagni se, ravna linija od glave do pete', 'Nach vorne lehnen, gerade Linie vom Kopf zur Ferse'],
      ['Kraftige steg på fremre del av foten', 'Powerful steps on the balls of the feet', 'Pasos potentes con la parte delantera del pie', 'Snažni koraci na prednjem dijelu stopala', 'Kräftige Schritte auf dem Vorfuß'],
      ['Armene låst, kraften fra beina', 'Arms locked, drive from the legs', 'Brazos fijos, fuerza desde las piernas', 'Ruke zaključane, snaga iz nogu', 'Arme fest, Kraft aus den Beinen']],
    golf: [['Bøy fra hoften, rett rygg i adressen', 'Hinge at the hips, straight back at address', 'Flexiona la cadera, espalda recta en la preparación', 'Savij u kukovima, ravna leđa u početnom položaju', 'In der Hüfte beugen, gerader Rücken beim Ansprechen'],
      ['Drei skuldrene, hold hodet stille', 'Turn the shoulders, keep the head still', 'Gira los hombros, cabeza quieta', 'Rotiraj ramena, glava mirna', 'Schultern drehen, Kopf ruhig'],
      ['Start nedsvingen med hofta, avslutt på fremre fot', 'Start the downswing with the hips, finish on the lead foot', 'Inicia la bajada con la cadera, termina sobre el pie delantero', 'Započni silazni zamah kukovima, završi na prednjoj nozi', 'Abschwung mit der Hüfte beginnen, auf dem vorderen Fuß enden']],
    racket: [['Splitt-steg og lette føtter', 'Split step and light feet', 'Split step y pies ligeros', 'Split korak i lagane noge', 'Split-Step, leichte Füße'],
      ['Snu skuldrene tidlig', 'Turn the shoulders early', 'Gira los hombros pronto', 'Rano okreni ramena', 'Schultern früh drehen'],
      ['Treff foran kroppen og sving helt gjennom', 'Contact in front and swing all the way through', 'Golpea delante del cuerpo y termina el swing', 'Udarac ispred tijela i zamah do kraja', 'Treffpunkt vor dem Körper, ganz durchschwingen']],
    swim: [['Lang kropp, hoftene høyt i vannet', 'Long body, hips high in the water', 'Cuerpo largo, caderas altas en el agua', 'Dugo tijelo, kukovi visoko u vodi', 'Langer Körper, Hüfte hoch im Wasser'],
      ['Høy albue i taket under vann', 'High elbow in the catch', 'Codo alto en el agarre', 'Visok lakat u zahvatu', 'Hoher Ellbogen beim Zug'],
      ['Pust ut i vannet, roter for å puste inn', 'Exhale in the water, rotate to breathe in', 'Exhala en el agua, rota para inhalar', 'Izdahni u vodu, rotiraj za udah', 'Ins Wasser ausatmen, zum Einatmen drehen']],
    machine: [['Jevnt tråkk/tak med god teknikk', 'Smooth, even strokes with good technique', 'Ritmo constante con buena técnica', 'Ravnomjeran ritam i dobra tehnika', 'Gleichmäßiger Rhythmus, saubere Technik'],
      ['Bein først, så kropp, så armer', 'Legs first, then body, then arms', 'Piernas primero, luego tronco, luego brazos', 'Prvo noge, pa trup, pa ruke', 'Erst Beine, dann Körper, dann Arme'],
      ['Styr intensiteten etter puls eller watt', 'Pace by heart rate or watts', 'Regula por pulso o vatios', 'Intenzitet prema pulsu ili vatima', 'Intensität nach Puls oder Watt']],
    strike: [['Haken inn, hendene tilbake til garde', 'Chin down, hands back to guard', 'Barbilla abajo, manos de vuelta a la guardia', 'Brada dolje, ruke natrag u gard', 'Kinn runter, Hände zurück in die Deckung'],
      ['Kraften kommer fra bakken via hofta', 'Power comes from the floor through the hips', 'La fuerza sale del suelo a través de la cadera', 'Snaga ide iz poda kroz kukove', 'Kraft vom Boden über die Hüfte'],
      ['Pust ut på hvert slag', 'Exhale on every strike', 'Exhala en cada golpe', 'Izdahni na svaki udarac', 'Bei jedem Schlag ausatmen']],
    kick: [['Vri på standfoten', 'Pivot on the standing foot', 'Gira sobre el pie de apoyo', 'Okreni se na stajnoj nozi', 'Auf dem Standbein drehen'],
      ['Hendene oppe hele tiden', 'Keep the hands up', 'Manos arriba siempre', 'Ruke stalno gore', 'Hände immer oben'],
      ['Trekk beinet raskt tilbake', 'Retract the leg quickly', 'Recoge la pierna rápido', 'Brzo vrati nogu', 'Bein schnell zurückziehen']],
    grapple: [['Senk nivået med beina, ikke ryggen', 'Change level with the legs, not the back', 'Baja el nivel con las piernas, no con la espalda', 'Spusti razinu nogama, ne leđima', 'Ebene mit den Beinen wechseln, nicht mit dem Rücken'],
      ['Hodet opp og ryggen rett', 'Head up, back straight', 'Cabeza arriba, espalda recta', 'Glava gore, leđa ravna', 'Kopf hoch, Rücken gerade'],
      ['Eksplosivt inn og ut', 'Explosive in and out', 'Entrada y salida explosivas', 'Eksplozivno ulaz i izlaz', 'Explosiv rein und raus']],
    mobility: [['Rolig og kontrollert, ingen smerte', 'Slow and controlled, no pain', 'Lento y controlado, sin dolor', 'Polako i kontrolirano, bez boli', 'Langsam und kontrolliert, ohne Schmerz'],
      ['Pust ut og gå litt lenger', 'Exhale and go a little further', 'Exhala y avanza un poco más', 'Izdahni i idi malo dalje', 'Ausatmen und etwas weiter gehen'],
      ['Like mye på begge sider', 'Equal on both sides', 'Igual en ambos lados', 'Jednako s obje strane', 'Beide Seiten gleich']],
  };
  var CUE_OF = {
    squat: 'squat', squatBar: 'squat', frontSquat: 'squat', goblet: 'squat', stepUp: 'lunge', sideLunge: 'lunge', calfRaise: 'arm',
    hinge: 'hinge', rdl: 'hinge', goodMorning: 'hinge', nordic: 'core', lunge: 'lunge', splitSquat: 'lunge', bulgarian: 'lunge', hipThrust: 'hipThrust',
    bench: 'press', benchDb: 'press', inclineDb: 'press', pushup: 'press', ohp: 'press', dbPress: 'press', dip: 'press',
    row: 'pull', dbRow: 'pull', pullup: 'pull', facePull: 'pull', curl: 'arm', triceps: 'arm', lateralRaise: 'arm',
    plank: 'core', sidePlank: 'core', crunch: 'core', legRaise: 'core', deadBug: 'core', russianTwist: 'core', woodchop: 'core', catCow: 'mobility', birdDog: 'core', mountainClimber: 'core',
    squatJump: 'jump', boxJump: 'jump', broadJump: 'jump', jumpingJack: 'jump', burpee: 'jump', skater: 'jump', jumpRope: 'jump',
    kbSwing: 'swing', clean: 'swing', ballSlam: 'swing',
    run: 'run', sprint: 'run', highKnees: 'run', walk: 'carry', bike: 'machine', rower: 'machine',
    guard: 'strike', jab: 'strike', cross: 'strike', hook: 'strike', uppercut: 'strike', frontKick: 'kick', roundhouse: 'kick', kneeStrike: 'kick', sprawl: 'grapple', shot: 'grapple',
    sumoDl: 'hinge', singleLegRdl: 'hinge', pushPress: 'press', thruster: 'squat', wallBall: 'squat', skiErg: 'machine', latPulldown: 'pull', seatedRow: 'pull', reverseFly: 'pull',
    legExtension: 'isolation', legCurl: 'isolation', fly: 'isolation', skullcrusher: 'arm', pushdown: 'arm', hangingLegRaise: 'core', toesToBar: 'core', abRollout: 'core', superman: 'core', pallof: 'core',
    sledPush: 'sled', golfSwing: 'golf', tennisForehand: 'racket', tennisServe: 'racket', swim: 'swim', aSkip: 'run',
    hamstringStretch: 'mobility', hipFlexorStretch: 'mobility', legSwing: 'mobility', worldsGreatest: 'mobility', thoracicRotation: 'mobility',
  };

  var LANGS = ['nb', 'en', 'es', 'sh', 'de'];
  function dose(str) {
    var m;
    if ((m = /^(\d+)min$/.exec(str))) return { minutes: Number(m[1]) };
    if ((m = /^(\d+)x(\d+)x(\d+)\/(\d+)$/.exec(str))) return { sets: Number(m[1]), rounds: Number(m[2]), work: Number(m[3]), rest: Number(m[4]), setRest: 180 };
    if ((m = /^(\d+)x(\d+)\/(\d+)$/.exec(str))) return { rounds: Number(m[1]), work: Number(m[2]), rest: Number(m[3]) };
    if ((m = /^(\d+)x(\d+)s$/.exec(str))) return { sets: Number(m[1]), secs: Number(m[2]) };
    if ((m = /^(\d+)x(\d+)$/.exec(str))) return { sets: Number(m[1]), reps: Number(m[2]) };
    return {};
  }
  var LIST = RAW.trim().split('\n').map(function (line) {
    var f = line.split('|');
    return { id: f[0], cat: f[1], p: f[2], eq: f[3] === '-' ? null : f[3], names: f.slice(4, 9), dose: dose(f[9]) };
  });
  var BY = {}; LIST.forEach(function (x) { BY[x.id] = x; });
  function li(lang) { var i = LANGS.indexOf(lang); return i < 0 ? 0 : i; }
  function name(ex, lang) { return ex.names ? ex.names[li(lang)] || ex.names[0] : ex.name || ''; }
  function cues(pattern, lang) { return (CUES[CUE_OF[pattern]] || []).map(function (c) { return c[li(lang)] || c[0]; }); }
  // Bevegelsen for en øvelse: mønsteret, med øvelsens eget utstyr.
  function anim(pattern, eq) {
    var a = P[pattern] || P.squat; var o = {}; for (var k in a) o[k] = a[k];
    if (eq) { o.eq = eq; if (eq === 'db') o.neutral = true; }
    return o;
  }
  function search(q, cat, lang) {
    var n = String(q || '').toLowerCase().trim();
    return LIST.filter(function (x) {
      if (cat && x.cat !== cat) return false;
      if (!n) return true;
      return x.names.some(function (s) { return s.toLowerCase().indexOf(n) >= 0; }) || x.id.indexOf(n) >= 0;
    }).sort(function (a, b) { return name(a, lang).localeCompare(name(b, lang)); });
  }
  function patternList() { return Object.keys(P); }

  // Muskelnavn
  var MUSCLE_NAMES = {
    quads: ['Lår forside', 'Quadriceps', 'Cuádriceps', 'Kvadriceps', 'Quadrizeps'],
    hams: ['Lår bakside', 'Hamstrings', 'Isquiotibiales', 'Stražnja loža', 'Beinbeuger'],
    glutes: ['Sete', 'Glutes', 'Glúteos', 'Gluteusi', 'Gesäß'],
    calves: ['Legger', 'Calves', 'Gemelos', 'Listovi', 'Waden'],
    adductors: ['Innside lår', 'Adductors', 'Aductores', 'Aduktori', 'Adduktoren'],
    core: ['Kjerne', 'Core', 'Core', 'Trup', 'Rumpf'],
    chest: ['Bryst', 'Chest', 'Pecho', 'Prsa', 'Brust'],
    back: ['Rygg', 'Back', 'Espalda', 'Leđa', 'Rücken'],
    shoulders: ['Skuldre', 'Shoulders', 'Hombros', 'Ramena', 'Schultern'],
    arms: ['Armer', 'Arms', 'Brazos', 'Ruke', 'Arme'],
    fore: ['Underarmer og grep', 'Forearms and grip', 'Antebrazos y agarre', 'Podlaktice i stisak', 'Unterarme und Griff'],
  };

  var api = { patterns: P, muscles: MUSCLE_NAMES, cats: CATS, list: LIST, byId: BY, cues: cues, cueGroups: CUES, cueOf: CUE_OF,
    name: name, anim: anim, search: search, patternList: patternList, langs: LANGS, dose: dose };
  if (typeof window !== 'undefined') window.PCExercises = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
