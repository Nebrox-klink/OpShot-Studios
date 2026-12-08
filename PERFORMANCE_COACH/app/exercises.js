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
    ['styrke', 'Styrketrening', 'Strength training', 'Fuerza', 'Trening snage', 'Krafttraining'],
    ['maskin', 'Maskiner og kabel', 'Machines and cables', 'Máquinas y poleas', 'Strojevi i sajle', 'Maschinen und Kabelzug'],
    ['ben', 'Bein og sete', 'Legs and glutes', 'Piernas y glúteos', 'Noge i gluteusi', 'Beine und Gesäß'],
    ['overkropp', 'Overkropp', 'Upper body', 'Tren superior', 'Gornji dio tijela', 'Oberkörper'],
    ['kjerne', 'Kjerne', 'Core', 'Core', 'Trup', 'Rumpf'],
    ['kraft', 'Kraft og hopp', 'Power and jumps', 'Potencia y saltos', 'Snaga i skokovi', 'Kraft und Sprünge'],
    ['sc', 'Toppidrett S&C', 'Elite athletic S&C', 'Fuerza y acondicionamiento de élite', 'Snaga i kondicija za vrhunski sport', 'Leistungssport-Athletik'],
    ['turn', 'Kroppsvekt og turn', 'Bodyweight and gymnastics', 'Peso corporal y gimnasia', 'Vlastita težina i gimnastika', 'Eigengewicht und Turnen'],
    ['funksjonell', 'Hyrox, CrossFit og strongman', 'Hyrox, CrossFit and strongman', 'Hyrox, CrossFit y strongman', 'Hyrox, CrossFit i strongman', 'Hyrox, CrossFit und Strongman'],
    ['intervall', 'Intervaller og tester', 'Intervals and tests', 'Intervalos y tests', 'Intervali i testovi', 'Intervalle und Tests'],
    ['kondisjon', 'Kondisjon og friluft', 'Cardio and outdoors', 'Resistencia y aire libre', 'Kondicija i priroda', 'Ausdauer und Outdoor'],
    ['idrett', 'Løping, sykkel, svømming, racket og golf', 'Running, cycling, swimming, racket and golf', 'Carrera, ciclismo, natación, raqueta y golf', 'Trčanje, bicikl, plivanje, reket i golf', 'Laufen, Radfahren, Schwimmen, Schläger und Golf'],
    ['lag', 'Lagidrett og ballspill', 'Team sports and ball games', 'Deportes de equipo y balón', 'Timski sportovi i igre s loptom', 'Mannschafts- und Ballsport'],
    ['kamp', 'Kampsport og teknikk', 'Combat and technique', 'Combate y técnica', 'Borilačke vještine i tehnika', 'Kampfsport und Technik'],
    ['mobilitet', 'Mobilitet og oppvarming', 'Mobility and warm-up', 'Movilidad y calentamiento', 'Mobilnost i zagrijavanje', 'Mobilität und Aufwärmen'],
    ['yoga', 'Yoga, pilates og tøying', 'Yoga, Pilates and stretching', 'Yoga, pilates y estiramientos', 'Joga, pilates i istezanje', 'Yoga, Pilates und Dehnen'],
    ['rehab', 'Rehab og skadeforebygging', 'Rehab and injury prevention', 'Rehabilitación y prevención', 'Rehabilitacija i prevencija ozljeda', 'Reha und Verletzungsprävention'],
    ['eldre', 'Eldre og hverdagsfunksjon', 'Seniors and everyday function', 'Mayores y función diaria', 'Starije osobe i svakodnevna funkcija', 'Senioren und Alltagsfunktion'],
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
triceps|overkropp|triceps|-|Tricepsekstensjon over hodet|Overhead triceps extension|Extensión de tríceps sobre la cabeza|Ekstenzija tricepsa iznad glave|Trizepsdrücken über Kopf|3x12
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
pistol|ben|squat|-|Pistolknebøy|Pistol squat|Sentadilla pistol|Pistol čučanj|Pistol Squat|3x5
veggsitt|ben|squat|-|Veggsitt|Wall sit|Sentadilla isométrica en pared|Sjedenje uz zid|Wandsitzen|3x45s
sissy|ben|squat|-|Sissy squat|Sissy squat|Sentadilla sissy|Sissy čučanj|Sissy Squat|3x10
cossack|ben|sideLunge|-|Kosakk-knebøy|Cossack squat|Sentadilla cosaca|Kozački čučanj|Kosakenkniebeuge|3x8
kryssutfall|ben|lunge|-|Kryssutfall|Curtsy lunge|Zancada cruzada|Ukriženi iskorak|Curtsy Lunge|3x10
utfall-frem|ben|lunge|-|Utfall forover|Forward lunge|Zancada adelante|Iskorak naprijed|Ausfallschritt vorwärts|3x10
utfall-stang|ben|lunge|bar|Utfall med stang|Barbell lunge|Zancada con barra|Iskorak sa šipkom|Ausfallschritt mit Langhantel|3x8
utfall-manualer|ben|lunge|db|Utfall med manualer|Dumbbell lunge|Zancada con mancuernas|Iskorak s bučicama|Ausfallschritt mit Kurzhanteln|3x10
bulgarsk-manualer|ben|bulgarian|db|Bulgarsk utfall med manualer|Dumbbell Bulgarian split squat|Sentadilla búlgara con mancuernas|Bugarski čučanj s bučicama|Bulgarische Kniebeuge mit Kurzhanteln|3x8
splitt-manualer|ben|splitSquat|db|Splittknebøy med manualer|Dumbbell split squat|Sentadilla dividida con mancuernas|Split čučanj s bučicama|Split Squat mit Kurzhanteln|3x10
stepup-manualer|ben|stepUp|db|Step-up med manualer|Dumbbell step-up|Subida al cajón con mancuernas|Step-up s bučicama|Step-up mit Kurzhanteln|3x8
stepup-side|ben|stepUp|-|Step-up sidelengs|Lateral step-up|Subida lateral al cajón|Bočni step-up|Seitlicher Step-up|3x10
step-down|ben|stepUp|-|Step-down fra kasse|Step-down|Bajada controlada del cajón|Silazak s kutije|Step-down|3x8
ettbein-hoftehev|ben|hipThrust|-|Ettbeins hoftehev|Single-leg glute bridge|Puente de glúteos a una pierna|Jednonožni glute most|Einbeinige Glute Bridge|3x10
froskehev|ben|hipThrust|-|Froskehoftehev|Frog pump|Frog pump|Žablji most|Frog Pump|3x20
hipthrust-manual|ben|hipThrust|db|Hip thrust med manual|Dumbbell hip thrust|Hip thrust con mancuerna|Hip thrust s bučicom|Hip Thrust mit Kurzhantel|3x12
donkey-kick|ben|birdDog|-|Sparkebakover på alle fire|Donkey kick|Patada de burro|Magareći udarac|Donkey Kick|3x15
brannhydrant|ben|birdDog|-|Brannhydrant|Fire hydrant|Fire hydrant|Hidrant|Fire Hydrant|3x15
muslingen|ben|sidePlank|-|Muslingen med strikk|Banded clamshell|Almeja con banda|Školjka s gumom|Clamshell mit Band|3x15
sidebeinløft|ben|sidePlank|-|Sideliggende beinløft|Side-lying leg raise|Elevación lateral de pierna tumbado|Bočno podizanje noge|Seitliches Beinheben im Liegen|3x15
monstergang|ben|sideLunge|-|Monstergang med strikk|Banded monster walk|Paso de monstruo con banda|Hod čudovišta s gumom|Monster Walk mit Band|3x12
sidegang-strikk|ben|sideLunge|-|Sidegang med strikk|Banded lateral walk|Paso lateral con banda|Bočni hod s gumom|Seitwärtsgehen mit Band|3x12
tåhev-sittende|ben|calfRaise|-|Sittende tåhev|Seated calf raise|Elevación de talones sentado|Podizanje na prste u sjedu|Wadenheben sitzend|3x15
tåhev-ettbein|ben|calfRaise|-|Ettbeins tåhev|Single-leg calf raise|Elevación de talón a una pierna|Jednonožno podizanje na prste|Einbeiniges Wadenheben|3x12
tibialis|ben|calfRaise|-|Tibialis-hev|Tibialis raise|Elevación de tibial anterior|Podizanje prstiju (tibialis)|Tibialis-Heben|3x15
kb-markløft|ben|hinge|kb|Markløft med kettlebell|Kettlebell deadlift|Peso muerto con kettlebell|Mrtvo dizanje s kettlebellom|Kettlebell-Kreuzheben|3x10
strakbeint|ben|rdl|bar|Strakbeint markløft|Stiff-leg deadlift|Peso muerto con piernas rígidas|Mrtvo dizanje opruženih nogu|Kreuzheben mit gestreckten Beinen|3x8
glute-ham|ben|nordic|-|Glute-ham raise|Glute-ham raise|Elevación glúteo-isquio|Glute-ham podizanje|Glute-Ham-Raise|3x6
hamstring-ball|ben|hipThrust|ball|Hamstringcurl på ball|Swiss ball hamstring curl|Curl femoral con fitball|Pregib stražnje lože na lopti|Beinbeuger-Curl auf dem Gymnastikball|3x10
omvendt-nordic|ben|nordic|-|Omvendt nordic|Reverse nordic|Nórdico inverso|Obrnuti nordijski|Reverse Nordic|3x6
skøyteknebøy|ben|splitSquat|-|Skøyteknebøy|Skater squat|Sentadilla de patinador|Klizački čučanj|Skater Squat|3x6
landmine-knebøy|ben|goblet|bar|Landmine-knebøy|Landmine squat|Sentadilla landmine|Landmine čučanj|Landmine-Kniebeuge|3x10
knebøy-hæl|ben|goblet|db|Knebøy med hælene hevet|Heel-elevated squat|Sentadilla con talones elevados|Čučanj s povišenim petama|Kniebeuge mit erhöhten Fersen|3x10
kb-goblet|ben|goblet|kb|Goblet-knebøy med kettlebell|Kettlebell goblet squat|Sentadilla goblet con kettlebell|Goblet čučanj s kettlebellom|Kettlebell-Goblet-Kniebeuge|3x10
knebøy-hopp-pause|ben|squat|-|Knebøy med pause i bunn|Pause squat (bodyweight)|Sentadilla con pausa|Čučanj s pauzom|Kniebeuge mit Pause|3x10
pushup-knær|overkropp|pushup|-|Push-up på knærne|Knee push-up|Flexiones de rodillas|Sklekovi na koljenima|Knieliegestütz|3x12
pushup-skrå|overkropp|pushup|-|Push-up med hendene høyt|Incline push-up|Flexiones inclinadas|Sklekovi na povišenju|Erhöhte Liegestütze|3x12
pushup-føtter|overkropp|pushup|-|Push-up med føttene høyt|Decline push-up|Flexiones declinadas|Sklekovi s povišenim nogama|Liegestütze mit erhöhten Füßen|3x10
diamant|overkropp|pushup|-|Diamant-push-up|Diamond push-up|Flexiones diamante|Dijamantni sklekovi|Diamant-Liegestütze|3x10
bred-pushup|overkropp|pushup|-|Bred push-up|Wide push-up|Flexiones abiertas|Široki sklekovi|Breite Liegestütze|3x12
pike-pushup|overkropp|pushup|-|Pike push-up|Pike push-up|Flexiones en pica|Pike sklekovi|Pike-Liegestütze|3x8
benkdips|overkropp|dip|-|Benkdips|Bench dips|Fondos en banco|Propadanja na klupi|Bankdips|3x12
benk-nedover|overkropp|benchDb|-|Nedoverskrå benkpress|Decline bench press|Press declinado|Potisak na negativnoj klupi|Negativbankdrücken|3x10
gulvpress|overkropp|benchDb|-|Gulvpress med manualer|Dumbbell floor press|Press en el suelo con mancuernas|Potisak s poda bučicama|Bodendrücken mit Kurzhanteln|3x10
pullover|overkropp|fly|db|Pullover med manual|Dumbbell pullover|Pullover con mancuerna|Pullover s bučicom|Kurzhantel-Pullover|3x12
omvendt-roing|overkropp|seatedRow|-|Kroppshev under stang|Inverted row|Remo invertido|Obrnuto veslanje|Umgekehrtes Rudern|3x10
negativ-pullup|overkropp|pullup|-|Negative pull-ups|Negative pull-up|Dominadas negativas|Negativni zgibovi|Negative Klimmzüge|3x5
pullup-strikk|overkropp|pullup|-|Pull-up med strikk|Band-assisted pull-up|Dominadas asistidas con banda|Zgibovi uz pomoć gume|Klimmzug mit Band|3x8
pullup-nøytral|overkropp|pullup|-|Pull-up med nøytralt grep|Neutral-grip pull-up|Dominadas agarre neutro|Zgibovi neutralnim hvatom|Klimmzug im Neutralgriff|3x6
brystliggende-roing|overkropp|dbRow|db|Brystliggende roing på skråbenk|Chest-supported row|Remo apoyado en banco|Veslanje s osloncem prsa|Brustgestütztes Rudern|3x10
kb-roing|overkropp|dbRow|kb|Roing med kettlebell|Kettlebell row|Remo con kettlebell|Veslanje s kettlebellom|Kettlebell-Rudern|3x10
renegade|overkropp|dbRow|db|Renegade row|Renegade row|Remo renegado|Renegade veslanje|Renegade Row|3x8
skuldertrekk|overkropp|lateralRaise|db|Skuldertrekk|Shrug|Encogimiento de hombros|Slijeganje ramenima|Schulterheben|3x12
frontløft|overkropp|lateralRaise|db|Frontløft|Front raise|Elevación frontal|Prednje podizanje|Frontheben|3x12
oppreist-roing|overkropp|lateralRaise|bar|Oppreist roing|Upright row|Remo al mentón|Uspravno veslanje|Aufrechtes Rudern|3x10
y-hev|overkropp|reverseFly|db|Y-hev på skråbenk|Incline Y raise|Elevación en Y inclinado|Y podizanje na kosoj klupi|Y-Heben auf der Schrägbank|3x12
landmine-press|overkropp|dbPress|bar|Landmine-press|Landmine press|Press landmine|Landmine potisak|Landmine-Drücken|3x8
kb-press|overkropp|dbPress|kb|Skulderpress med kettlebell|Kettlebell press|Press con kettlebell|Potisak kettlebellom|Kettlebell-Drücken|3x8
konsentrasjonscurl|overkropp|curl|db|Konsentrasjonscurl|Concentration curl|Curl concentrado|Koncentrirani pregib|Konzentrationscurl|3x10
stangcurl|overkropp|curl|bar|Curl med stang|Barbell curl|Curl con barra|Pregib sa šipkom|Langhantelcurl|3x10
scottcurl|overkropp|curl|-|Scottcurl|Preacher curl|Curl predicador|Scott pregib|Scottcurl|3x10
skråcurl|overkropp|curl|db|Skråbenkcurl|Incline dumbbell curl|Curl inclinado|Pregib na kosoj klupi|Schrägbankcurl|3x10
reverscurl|overkropp|curl|bar|Reverscurl|Reverse curl|Curl inverso|Obrnuti pregib|Reverse Curl|3x12
håndleddscurl|overkropp|curl|db|Håndleddscurl|Wrist curl|Curl de muñeca|Pregib zapešća|Handgelenkcurl|3x15
triceps-kickback|overkropp|triceps|db|Triceps kickback|Triceps kickback|Patada de tríceps|Triceps kickback|Trizeps-Kickback|3x12
ettarms-skulderpress|overkropp|dbPress|db|Ettarms skulderpress|Single-arm shoulder press|Press de hombro a una mano|Jednoručni potisak|Einarmiges Schulterdrücken|3x8
planke-skulderklapp|kjerne|plank|-|Planke med skulderklapp|Plank shoulder tap|Plancha con toque de hombro|Plank s dodirom ramena|Stütz mit Schultertippen|3x20
høy-planke|kjerne|plank|-|Planke på strake armer|High plank|Plancha alta|Visoki plank|Hoher Stütz|3x40s
planke-opp-ned|kjerne|plank|-|Planke opp og ned|Plank up-down|Plancha arriba y abajo|Plank gore-dolje|Plank Up-Down|3x10
hollow|kjerne|legRaise|-|Hollow hold|Hollow hold|Hollow hold|Hollow držanje|Hollow Hold|3x30s
v-up|kjerne|legRaise|-|V-up|V-up|V-up|V-up|V-Up|3x12
sykkelcrunch|kjerne|crunch|-|Sykkelcrunch|Bicycle crunch|Crunch bicicleta|Bicikl trbušnjaci|Fahrrad-Crunch|3x20
situp-full|kjerne|crunch|-|Sit-up|Sit-up|Abdominales completos|Puni trbušnjaci|Sit-up|3x15
omvendt-crunch|kjerne|legRaise|-|Omvendt crunch|Reverse crunch|Crunch inverso|Obrnuti trbušnjaci|Reverse Crunch|3x15
saksespark|kjerne|legRaise|-|Saksespark|Flutter kicks|Patadas de tijera|Škarice|Flutter Kicks|3x30s
sideplanke-hev|kjerne|sidePlank|-|Sideplanke med hoftehev|Side plank hip dip|Plancha lateral con elevación de cadera|Bočni plank s podizanjem kuka|Seitstütz mit Hüftheben|3x12
koffertbæring|kjerne|walk|kb|Koffertbæring (ensidig)|Suitcase carry|Paseo de maleta|Nošenje kofera|Koffertragen|4x30s
landmine-rotasjon|kjerne|russianTwist|bar|Landmine-rotasjon|Landmine rotation|Rotación landmine|Landmine rotacija|Landmine-Rotation|3x10
dragon-flag|kjerne|legRaise|-|Dragon flag|Dragon flag|Dragon flag|Zmajeva zastava|Dragon Flag|3x5
l-sitt|kjerne|hangingLegRaise|-|L-sitt|L-sit|L-sit|L-sjed|L-Sitz|3x15s
hengende-knehev|kjerne|hangingLegRaise|-|Hengende knehev|Hanging knee raise|Elevación de rodillas colgado|Podizanje koljena u visu|Hängendes Knieheben|3x12
bjørnegang|kjerne|mountainClimber|-|Bjørnegang|Bear crawl|Paso de oso|Medvjeđi hod|Bärengang|3x20s
bjørnehold|kjerne|birdDog|-|Bjørnehold|Bear plank hold|Plancha de oso|Medvjeđi plank|Bärenhaltung|3x30s
røre-gryta|kjerne|plank|ball|Røre i gryta på ball|Stir the pot|Remover la olla|Miješanje lonca|Stir the Pot|3x10
vindusvisker|kjerne|hangingLegRaise|-|Vindusviskere|Windshield wipers|Limpiaparabrisas|Brisači|Scheibenwischer|3x8
rygghev|kjerne|superman|-|Rygghev på gulvet|Floor back extension|Extensión lumbar en el suelo|Ekstenzija leđa na podu|Rückenstrecken am Boden|3x12
hælberøring|kjerne|crunch|-|Hælberøring|Heel touch|Toques de talón|Dodir peta|Fersentippen|3x20
planke-knær-albue|kjerne|plank|-|Planke med kne mot albue|Plank knee to elbow|Plancha rodilla al codo|Plank koljeno-lakat|Stütz Knie zum Ellbogen|3x12
sideplanke-rot|kjerne|sidePlank|-|Sideplanke med rotasjon|Side plank thread the needle|Plancha lateral con rotación|Bočni plank s rotacijom|Seitstütz mit Rotation|3x10
kb-halo|kjerne|russianTwist|kb|Kettlebell halo|Kettlebell halo|Halo con kettlebell|Kettlebell halo|Kettlebell-Halo|3x10
splitthopp|kraft|squatJump|-|Splitthopp|Split jump|Salto en zancada|Skok iz iskoraka|Ausfallschrittsprung|3x8
knehopp|kraft|squatJump|-|Knehopp (tuck jump)|Tuck jump|Salto con rodillas al pecho|Skok s koljenima na prsa|Hocksprung|3x8
dybdehopp|kraft|boxJump|-|Dybdehopp|Depth jump|Salto en profundidad|Dubinski skok|Niedersprung|4x4
ettbeinshopp|kraft|broadJump|-|Ettbeinshopp|Single-leg hop|Salto a una pierna|Jednonožni skok|Einbeiniger Sprung|3x6
tresteg|kraft|broadJump|-|Tresteg|Triple jump bounds|Triple salto|Troskok|Dreisprung|4x3
spenst|kraft|broadJump|-|Spensthopp (bounding)|Bounding|Multisaltos|Skokovi u daljinu|Sprunglauf|4x6
hekkehopp|kraft|squatJump|-|Hekkehopp|Hurdle hops|Saltos de vallas|Preskakanje prepona|Hürdensprünge|4x6
sidehopp|kraft|skater|-|Sidehopp over hinder|Lateral hurdle hops|Saltos laterales|Bočni skokovi|Seitliche Sprünge|3x10
pogo|kraft|jumpRope|-|Pogohopp|Pogo jumps|Saltos pogo|Pogo skokovi|Pogo-Sprünge|3x20
klapp-pushup|kraft|pushup|-|Push-up med klapp|Clap push-up|Flexiones con palmada|Sklekovi s pljeskom|Klatsch-Liegestütze|4x5
brystkast|kraft|ballSlam|ball|Brystkast med medisinball|Medicine ball chest pass|Pase de pecho con balón medicinal|Dodavanje medicinke s prsa|Medizinball-Brustpass|3x8
kast-bakover|kraft|ballSlam|ball|Kast bakover over hodet|Overhead backward throw|Lanzamiento hacia atrás por encima de la cabeza|Bacanje unatrag iznad glave|Überkopfwurf rückwärts|3x6
rotasjonskast-vegg|kraft|woodchop|ball|Rotasjonskast mot vegg|Rotational wall throw|Lanzamiento rotacional a la pared|Rotacijsko bacanje u zid|Rotationswurf gegen die Wand|3x8
power-clean|kraft|clean|bar|Power clean|Power clean|Cargada de potencia|Power clean|Power Clean|5x3
hang-clean|kraft|clean|bar|Hang clean|Hang clean|Cargada colgante|Hang clean|Hang Clean|5x3
rykk|kraft|clean|bar|Rykk|Snatch|Arrancada|Trzaj|Reißen|5x2
power-snatch|kraft|clean|bar|Power snatch|Power snatch|Arrancada de potencia|Power trzaj|Power Snatch|5x3
støt|kraft|pushPress|bar|Støt (jerk)|Split jerk|Envión|Izbačaj|Ausstoßen|5x2
frivending-støt|kraft|clean|bar|Frivending og støt|Clean and jerk|Dos tiempos|Nabačaj i izbačaj|Stoßen|5x2
kb-rykk|kraft|kbSwing|kb|Kettlebell-rykk|Kettlebell snatch|Arrancada con kettlebell|Kettlebell trzaj|Kettlebell-Reißen|4x8
kb-clean|kraft|clean|kb|Kettlebell clean|Kettlebell clean|Cargada con kettlebell|Kettlebell nabačaj|Kettlebell Clean|4x8
manual-rykk|kraft|clean|db|Rykk med manual|Dumbbell snatch|Arrancada con mancuerna|Trzaj bučicom|Kurzhantel-Reißen|4x8
amerikansk-sving|kraft|kbSwing|kb|Amerikansk kettlebellsving|American kettlebell swing|Swing americano|Američki zamah|Amerikanischer Swing|4x12
ettarms-sving|kraft|kbSwing|kb|Ettarms kettlebellsving|Single-arm kettlebell swing|Swing a una mano|Jednoručni zamah|Einarmiger Swing|4x10
medisinball-slam-rot|kraft|ballSlam|ball|Rotasjonsslam med ball|Rotational ball slam|Slam rotacional|Rotacijski udarac loptom|Rotations-Ballslam|3x8
8x3min|intervall|run|-|8x3 min intervaller|8x3 min intervals|Intervalos 8x3 min|Intervali 8x3 min|8x3-min-Intervalle|8x180/60
4x8min|intervall|run|-|4x8 min terskel|4x8 min threshold|Umbral 4x8 min|Prag 4x8 min|4x8-min-Schwelle|4x480/120
20x200|intervall|run|-|20x200 m|20x200 m|20x200 m|20x200 m|20x200 m|20x40/40
8x800|intervall|run|-|8x800 m|8x800 m|8x800 m|8x800 m|8x800 m|8x180/90
3x3km|intervall|run|-|3x3 km terskel|3x3 km threshold|Umbral 3x3 km|Prag 3x3 km|3x3-km-Schwelle|3x720/120
40-20|intervall|run|-|40/20-intervaller|40/20 intervals|Intervalos 40/20|Intervali 40/20|40/20-Intervalle|3x8x40/20
10-20-30|intervall|run|-|10-20-30-intervaller|10-20-30 intervals|Intervalos 10-20-30|Intervali 10-20-30|10-20-30-Intervalle|3x5x60/0
4x4-skierg|intervall|skiErg|-|4x4 på SkiErg|4x4 on SkiErg|4x4 en SkiErg|4x4 na SkiErgu|4x4 am SkiErg|4x240/180
4x4-bakke|intervall|run|-|4x4 i motbakke|4x4 uphill|4x4 en cuesta|4x4 uzbrdo|4x4 bergauf|4x240/180
30-15-sykkel|intervall|bike|-|30/15 på sykkel|30/15 on the bike|30/15 en bici|30/15 na biciklu|30/15 auf dem Rad|3x13x30/15
5x500-ro|intervall|rower|-|5x500 m roing|5x500 m row|5x500 m remo|5x500 m veslanje|5x500 m Rudern|5x110/120
8x250-ro|intervall|rower|-|8x250 m roing|8x250 m row|8x250 m remo|8x250 m veslanje|8x250 m Rudern|8x50/60
tabata-skierg|intervall|skiErg|-|Tabata på SkiErg|SkiErg Tabata|Tabata en SkiErg|Tabata na SkiErgu|Tabata am SkiErg|8x20/10
hoppetau-intervall|intervall|jumpRope|-|Hoppetauintervaller|Jump rope intervals|Intervalos de comba|Intervali s vijačom|Seilspring-Intervalle|10x30/30
airbike|intervall|bike|-|Air bike-spurter|Air bike sprints|Sprints en air bike|Sprintovi na air bikeu|Air-Bike-Sprints|10x15/45
trappeløp|intervall|highKnees|-|Trappeløp|Stair runs|Subidas de escaleras|Trčanje po stepenicama|Treppenläufe|8x45/75
pendelløp|intervall|sprint|-|Pendelløp|Shuttle runs|Carreras lanzadera|Šatl trčanje|Pendelläufe|8x20/40
beep-test|intervall|sprint|-|Beep-test|Beep test|Test de Course Navette|Beep test|Piep-Test|1x900/0
yoyo|intervall|sprint|-|Yo-yo-test|Yo-yo intermittent test|Test Yo-yo|Yo-yo test|Yo-Yo-Test|1x900/0
hiit-sirkel|intervall|burpee|-|HIIT-sirkel|HIIT circuit|Circuito HIIT|HIIT krug|HIIT-Zirkel|4x6x40/20
6x60|intervall|sprint|-|6x60 m sprint|6x60 m sprint|Sprint 6x60 m|Sprint 6x60 m|6x60-m-Sprint|6x8/180
flygende-30|intervall|sprint|-|Flygende 30 m|Flying 30 m|30 m lanzados|Leteći 30 m|Fliegende 30 m|5x4/180
svømmesprint|intervall|swim|-|Svømmesprinter 8x50 m|Swim sprints 8x50 m|Sprints de natación 8x50 m|Plivački sprintovi 8x50 m|Schwimmsprints 8x50 m|8x45/30
emom-thruster|intervall|thruster|-|EMOM thrustere|Thruster EMOM|EMOM de thrusters|EMOM thrusteri|Thruster-EMOM|10x40/20
2000-ro-test|intervall|rower|-|2000 m rotest|2000 m row test|Test de remo 2000 m|Test veslanja 2000 m|2000-m-Rudertest|1x480/0
cooper|intervall|run|-|Coopertest (12 min)|Cooper test (12 min)|Test de Cooper (12 min)|Cooperov test (12 min)|Cooper-Test (12 min)|12min
sone2-løp|kondisjon|run|-|Sone 2-løp|Zone 2 run|Carrera en zona 2|Trčanje u zoni 2|Zone-2-Lauf|45min
sone2-sykkel|kondisjon|bike|-|Sone 2 på sykkel|Zone 2 ride|Bici en zona 2|Vožnja u zoni 2|Zone-2-Radfahrt|60min
restitusjonsjogg|kondisjon|run|-|Restitusjonsjogg|Recovery jog|Trote regenerativo|Oporavljajuće trčanje|Regenerationslauf|20min
rask-gange|kondisjon|walk|-|Rask gange|Brisk walk|Caminata rápida|Brzo hodanje|Zügiges Gehen|30min
fjelltur|kondisjon|walk|-|Fjelltur|Hike|Senderismo|Planinarenje|Wanderung|90min
stavgang|kondisjon|walk|-|Stavgang|Nordic walking|Marcha nórdica|Nordijsko hodanje|Nordic Walking|45min
rucking|kondisjon|walk|-|Gå med tung sekk (rucking)|Rucking|Caminata con mochila|Hodanje s ruksakom|Rucking|45min
mølle-gange|kondisjon|walk|-|Gange i motbakke på mølle|Incline treadmill walk|Caminata inclinada en cinta|Hodanje uzbrdo na traci|Steigungsgehen auf dem Laufband|30min
trappemaskin|kondisjon|stepUp|-|Trappemaskin|Stair climber|Escaladora|Stepenice na stroju|Treppensteiger|20min
crosstrainer|kondisjon|bike|-|Crosstrainer|Elliptical|Elíptica|Eliptični trenažer|Crosstrainer|30min
spinning|kondisjon|bike|-|Spinning|Indoor cycling class|Spinning|Spinning|Spinning|45min
rolig-svømming|kondisjon|swim|-|Rolig svømming|Easy swim|Natación suave|Lagano plivanje|Lockeres Schwimmen|30min
langrenn-klassisk|kondisjon|skiErg|-|Langrenn klassisk|Cross-country skiing, classic|Esquí de fondo clásico|Skijaško trčanje klasično|Langlauf klassisch|60min
langrenn-skøyting|kondisjon|skiErg|-|Langrenn skøyting|Cross-country skiing, skate|Esquí de fondo patinador|Skijaško trčanje slobodno|Langlauf Skating|60min
rulleski|kondisjon|skiErg|-|Rulleski|Roller skiing|Esquí con ruedas|Skije na kotačima|Rollski|60min
randonee|kondisjon|walk|-|Topptur på ski|Ski touring|Esquí de travesía|Turno skijanje|Skitour|120min
truger|kondisjon|walk|-|Trugetur|Snowshoeing|Raquetas de nieve|Hodanje na krpljama|Schneeschuhwandern|60min
kajakk|kondisjon|rower|-|Kajakkpadling|Kayaking|Kayak|Kajak|Kajakfahren|45min
roing-vann|kondisjon|rower|-|Roing på vann|Rowing on water|Remo en agua|Veslanje na vodi|Rudern auf dem Wasser|45min
sup|kondisjon|rower|-|SUP-padling|Stand-up paddle|Paddle surf|SUP veslanje|Stand-up-Paddling|45min
skøyter|kondisjon|skater|-|Skøyter|Ice skating|Patinaje sobre hielo|Klizanje|Eislaufen|45min
rulleskøyter|kondisjon|skater|-|Rulleskøyter|Inline skating|Patinaje en línea|Rolanje|Inlineskaten|45min
alpint|kondisjon|squat|-|Alpint|Alpine skiing|Esquí alpino|Alpsko skijanje|Ski alpin|120min
snowboard|kondisjon|squat|-|Snowboard|Snowboarding|Snowboard|Snowboard|Snowboarden|120min
dans|kondisjon|jumpingJack|-|Dans|Dance|Baile|Ples|Tanzen|45min
aerobic|kondisjon|jumpingJack|-|Aerobic|Aerobics|Aeróbic|Aerobik|Aerobic|45min
zumba|kondisjon|jumpingJack|-|Zumba|Zumba|Zumba|Zumba|Zumba|45min
sirkeltrening|kondisjon|burpee|-|Sirkeltrening|Circuit training|Circuito|Kružni trening|Zirkeltraining|40min
terrengsykkel|kondisjon|bike|-|Terrengsykkel|Mountain biking|Ciclismo de montaña|Brdski biciklizam|Mountainbiken|90min
landevei|kondisjon|bike|-|Landeveissykling|Road cycling|Ciclismo de carretera|Cestovni biciklizam|Rennradfahren|90min
sykkel-hverdag|kondisjon|bike|-|Sykkel til jobb/skole|Bike commute|Ir en bici al trabajo|Biciklom na posao|Radfahren zur Arbeit|20min
orientering|kondisjon|run|-|Orientering|Orienteering|Orientación|Orijentacijsko trčanje|Orientierungslauf|60min
terrengløp|kondisjon|run|-|Terrengløp|Trail running|Trail running|Trail trčanje|Traillauf|60min
vannløping|kondisjon|run|-|Vannløping|Aqua jogging|Aquajogging|Trčanje u vodi|Aquajogging|30min
jab-jab-cross|kamp|cross|gloves|Jab-jab-cross|Jab-jab-cross|Jab-jab-cross|Jab-jab-direkt|Jab-Jab-Cross|3x15
jab-cross-hook|kamp|hook|gloves|Jab-cross-hook|Jab-cross-hook|Jab-cross-gancho|Jab-direkt-kroše|Jab-Cross-Haken|3x15
kroppshook|kamp|hook|gloves|Hook mot kroppen|Body hook|Gancho al cuerpo|Kroše u tijelo|Körperhaken|3x15
kroppsjab|kamp|jab|gloves|Jab mot kroppen|Body jab|Jab al cuerpo|Jab u tijelo|Körper-Jab|3x15
slip|kamp|guard|gloves|Slip (unnavikelse)|Slip|Esquiva lateral|Izmicanje|Abtauchen zur Seite|3x60s
bob-weave|kamp|guard|gloves|Bob and weave|Bob and weave|Esquiva en U|Rolanje ispod udarca|Abrollen|3x60s
parering|kamp|guard|gloves|Parering|Parry|Parada|Pariranje|Parade|3x60s
blokkering|kamp|guard|gloves|Blokkering|Blocking|Bloqueo|Blokada|Blocken|3x60s
skyggeboksing|kamp|jab|-|Skyggeboksing|Shadow boxing|Boxeo de sombra|Boks sa sjenom|Schattenboxen|3x180s
sekkarbeid|kamp|cross|gloves|Sekkarbeid|Heavy bag rounds|Trabajo de saco|Rad na vreći|Sandsackarbeit|5x180/60
mitts|kamp|jab|gloves|Arbeid på mitts|Pad work|Trabajo con manoplas|Rad na fokuserima|Pratzentraining|5x180/60
sparring|kamp|guard|gloves|Sparring|Sparring|Sparring|Sparing|Sparring|5x180/60
fotarbeid|kamp|guard|-|Fotarbeid|Footwork drill|Juego de pies|Rad nogu|Beinarbeit|3x60s
speedball|kamp|jab|gloves|Speedball|Speed bag|Pera rápida|Brza kruška|Punchingball|3x120s
lavspark|kamp|roundhouse|-|Lavspark|Low kick|Patada baja|Niski udarac nogom|Low Kick|3x10
hodespark|kamp|roundhouse|-|Hodespark|High kick|Patada alta|Visoki udarac nogom|High Kick|3x8
sidespark|kamp|frontKick|-|Sidespark|Side kick|Patada lateral|Bočni udarac nogom|Seitwärtstritt|3x10
bakspark|kamp|frontKick|-|Bakspark|Back kick|Patada hacia atrás|Udarac nogom unatrag|Rückwärtstritt|3x8
teep|kamp|frontKick|-|Teep (push kick)|Teep|Teep|Teep|Teep|3x10
albue|kamp|hook|-|Albuestøt|Elbow strike|Codazo|Udarac laktom|Ellbogenstoß|3x12
clinch|kamp|kneeStrike|-|Clinch med knestøt|Clinch knees|Clinch con rodillas|Klinč s koljenima|Clinch mit Knien|3x60s
dobbelbein|kamp|shot|-|Dobbelbeinstakedown|Double-leg takedown|Derribo a dos piernas|Obaranje za obje noge|Doppelbein-Takedown|4x6
enkeltbein|kamp|shot|-|Enkeltbeinstakedown|Single-leg takedown|Derribo a una pierna|Obaranje za jednu nogu|Einbein-Takedown|4x6
nivåskifte|kamp|shot|-|Nivåskifte|Level change|Cambio de nivel|Promjena razine|Ebenenwechsel|3x10
penetrasjonssteg|kamp|shot|-|Penetrasjonssteg|Penetration step|Paso de penetración|Prodorni korak|Penetrationsschritt|3x10
brytesparring|kamp|sprawl|-|Brytesparring|Wrestling live rounds|Lucha en vivo|Hrvački sparing|Ringen live|5x180/60
uchikomi|kamp|shot|-|Judokast (uchikomi)|Judo throws (uchikomi)|Uchikomi de judo|Judo bacanja (uchikomi)|Judo-Würfe (Uchikomi)|5x10
seoi-nage|kamp|shot|-|Ippon seoi nage|Ippon seoi nage|Ippon seoi nage|Ippon seoi nage|Ippon Seoi Nage|4x8
o-soto-gari|kamp|shot|-|O soto gari|O soto gari|O soto gari|O soto gari|O Soto Gari|4x8
fallteknikk|kamp|sprawl|-|Fallteknikk (ukemi)|Breakfalls (ukemi)|Caídas (ukemi)|Padovi (ukemi)|Fallschule (Ukemi)|3x10
hofteflukt|kamp|sprawl|-|Hofteflukt (shrimping)|Hip escape (shrimp)|Escape de cadera (gamba)|Bijeg kukom (škampi)|Hüftflucht (Shrimp)|3x10
upa|kamp|hipThrust|-|Bro og rull (upa)|Bridge and roll (upa)|Puente y giro (upa)|Most i okret (upa)|Brücke und Rolle (Upa)|3x10
guardpass|kamp|sprawl|-|Guard-passering|Guard pass drill|Pase de guardia|Prolazak garda|Guard-Pass-Drill|3x10
sweep|kamp|sprawl|-|Sweep fra guard|Guard sweep|Barrida desde la guardia|Prebacivanje iz garda|Sweep aus der Guard|3x10
armlås|kamp|sprawl|-|Armlås (armbar)|Armbar|Llave de brazo|Poluga na ruku|Armhebel|3x10
trekant|kamp|sprawl|-|Trekantkvelning|Triangle choke|Triángulo|Trokut gušenje|Dreieckswürger|3x10
rnc|kamp|sprawl|-|Kvelning bakfra (RNC)|Rear-naked choke|Mataleón|Gušenje straga|Rear Naked Choke|3x10
bjj-rulling|kamp|sprawl|-|BJJ-rulling|BJJ rolling|Rodada de BJJ|BJJ sparing|BJJ-Rollen|5x300/60
ground-pound|kamp|hook|-|Slag fra topposisjon|Ground and pound|Golpes en el suelo|Udarci s vrha|Ground and Pound|5x30s
kata|kamp|guard|-|Kata|Kata|Kata|Kata|Kata|3x3
kihon|kamp|jab|-|Kihon (grunnteknikk)|Kihon (basics)|Kihon (técnica básica)|Kihon (osnove)|Kihon (Grundtechnik)|3x20
taekwondo-spark|kamp|roundhouse|-|Taekwondo-sparkekombinasjoner|Taekwondo kick combos|Combinaciones de patadas de taekwondo|Taekwondo kombinacije udaraca|Taekwondo-Trittkombinationen|5x60s
kickboksing-runder|kamp|roundhouse|gloves|Kickboksingrunder|Kickboxing rounds|Asaltos de kickboxing|Kickboks runde|Kickbox-Runden|5x180/60
boksetrening|kamp|jab|gloves|Boksetrening|Boxing class|Clase de boxeo|Trening boksa|Boxtraining|60min
mma-trening|kamp|sprawl|gloves|MMA-trening|MMA class|Clase de MMA|MMA trening|MMA-Training|90min
judo-trening|kamp|shot|-|Judotrening|Judo class|Clase de judo|Judo trening|Judotraining|90min
bjj-trening|kamp|sprawl|-|BJJ-trening|BJJ class|Clase de BJJ|BJJ trening|BJJ-Training|90min
bryting-trening|kamp|shot|-|Brytetrening|Wrestling practice|Entrenamiento de lucha|Hrvački trening|Ringertraining|90min
karate-trening|kamp|frontKick|-|Karatetrening|Karate class|Clase de karate|Karate trening|Karatetraining|60min
benkpress-pause|styrke|bench|-|Benkpress med pause|Paused bench press|Press de banca con pausa|Bench press s pauzom|Bankdrücken mit Pause|4x4
spoto|styrke|bench|-|Spoto-press|Spoto press|Press Spoto|Spoto potisak|Spoto Press|3x6
markløft-forhøyning|styrke|hinge|-|Markløft fra forhøyning|Deficit deadlift|Peso muerto en déficit|Mrtvo dizanje s povišenja|Defizitkreuzheben|4x4
rack-pull|styrke|hinge|-|Rack pull|Rack pull|Rack pull|Rack pull|Rack Pull|4x5
markløft-pause|styrke|hinge|-|Markløft med pause|Paused deadlift|Peso muerto con pausa|Mrtvo dizanje s pauzom|Kreuzheben mit Pause|4x3
markløft-rykkgrep|styrke|hinge|-|Markløft med rykkgrep|Snatch-grip deadlift|Peso muerto agarre de arrancada|Mrtvo dizanje širokim hvatom|Reißgriff-Kreuzheben|4x5
safety-bar|styrke|squatBar|-|Knebøy med safety bar|Safety bar squat|Sentadilla con safety bar|Čučanj sa safety šipkom|Safety-Bar-Kniebeuge|4x6
tempoknebøy|styrke|squatBar|-|Tempoknebøy|Tempo squat|Sentadilla con tempo|Tempo čučanj|Tempo-Kniebeuge|4x5
zercher|styrke|frontSquat|bar|Zercher-knebøy|Zercher squat|Sentadilla Zercher|Zercher čučanj|Zercher-Kniebeuge|4x6
sittende-skulderpress|styrke|dbPress|-|Sittende skulderpress|Seated shoulder press|Press de hombros sentado|Potisak iz sjeda|Schulterdrücken sitzend|3x8
z-press|styrke|ohp|bar|Z-press|Z press|Press Z|Z potisak|Z-Press|3x8
vektet-dips|styrke|dip|-|Dips med vekt|Weighted dips|Fondos lastrados|Propadanja s utegom|Dips mit Zusatzgewicht|4x6
vektet-pullup|styrke|pullup|-|Pull-up med vekt|Weighted pull-up|Dominadas lastradas|Zgibovi s utegom|Klimmzug mit Zusatzgewicht|4x5
pendlay|styrke|row|bar|Pendlay-roing|Pendlay row|Remo Pendlay|Pendlay veslanje|Pendlay-Rudern|4x6
t-bar|styrke|row|bar|T-bar-roing|T-bar row|Remo en T|T-bar veslanje|T-Bar-Rudern|3x8
seal-row|styrke|seatedRow|bar|Seal row|Seal row|Remo seal|Seal veslanje|Seal Row|3x8
skråbenk-manual-tung|styrke|inclineDb|db|Tung skråbenk med manualer|Heavy incline dumbbell press|Press inclinado pesado|Teški kosi potisak|Schweres Schrägbankdrücken|4x6
knebøy-1rm|styrke|squatBar|-|Knebøy maks (1RM-test)|Squat max test (1RM)|Test de máximo en sentadilla|Test maksimuma u čučnju|Kniebeuge-Maximaltest|1x1
benk-1rm|styrke|bench|-|Benkpress maks (1RM-test)|Bench press max test (1RM)|Test de máximo en banca|Test maksimuma u bench pressu|Bankdrück-Maximaltest|1x1
mark-1rm|styrke|hinge|-|Markløft maks (1RM-test)|Deadlift max test (1RM)|Test de máximo en peso muerto|Test maksimuma u mrtvom dizanju|Kreuzheben-Maximaltest|1x1
styrkeøkt-helkropp|styrke|squatBar|-|Helkroppsøkt styrke|Full-body strength session|Sesión de fuerza de cuerpo completo|Trening snage cijelog tijela|Ganzkörper-Krafteinheit|60min
atlasstein|funksjonell|hinge|ball|Atlasstein|Atlas stone|Piedra de Atlas|Atlas kamen|Atlasstein|5x3
dekkvelt|funksjonell|clean|-|Dekkvelt|Tire flip|Volteo de neumático|Prevrtanje gume|Reifenflip|5x5
yoke|funksjonell|walk|-|Yoke-bæring|Yoke carry|Transporte de yugo|Nošenje jarma|Yoke-Lauf|5x20s
log-press|funksjonell|ohp|bar|Log press|Log press|Press con tronco|Potisak trupca|Log Press|5x3
sandsekk-bæring|funksjonell|walk|-|Sandsekkbæring|Sandbag carry|Transporte de saco de arena|Nošenje vreće s pijeskom|Sandsacktragen|4x40s
sandsekk-skulder|funksjonell|clean|-|Sandsekk til skulder|Sandbag to shoulder|Saco de arena al hombro|Vreća na rame|Sandsack auf die Schulter|5x6
sledetrekk|funksjonell|sledPush|-|Sledetrekk|Sled pull|Arrastre de trineo|Vuča saonica|Schlittenziehen|6x20/90
slede-baklengs|funksjonell|sledPush|-|Sledetrekk baklengs|Backward sled drag|Arrastre de trineo hacia atrás|Vuča saonica unatrag|Schlitten rückwärts ziehen|6x30/60
tauklatring|funksjonell|pullup|-|Tauklatring|Rope climb|Subida a la cuerda|Penjanje po užetu|Seilklettern|5x2
battle-ropes|funksjonell|ballSlam|-|Kampliner (battle ropes)|Battle ropes|Cuerdas de batalla|Borbena užad|Battle Ropes|6x30/30
muscle-up|funksjonell|pullup|-|Muscle-up|Muscle-up|Muscle-up|Muscle-up|Muscle-up|5x3
ringdips|funksjonell|dip|-|Ringdips|Ring dips|Fondos en anillas|Propadanja na karikama|Ringdips|4x6
ringroing|funksjonell|seatedRow|-|Ringroing|Ring row|Remo en anillas|Veslanje na karikama|Ringrudern|3x10
kipping|funksjonell|pullup|-|Kipping pull-up|Kipping pull-up|Dominadas kipping|Kipping zgibovi|Kipping-Klimmzug|5x10
hspu|funksjonell|pushup|-|Håndstående push-up|Handstand push-up|Flexiones en pino|Sklekovi u stoju na rukama|Handstand-Liegestütze|5x5
overhead-squat|funksjonell|squatBar|bar|Knebøy med stang over hodet|Overhead squat|Sentadilla por encima de la cabeza|Čučanj sa šipkom iznad glave|Überkopfkniebeuge|5x3
cluster|funksjonell|thruster|bar|Cluster (clean og thruster)|Squat clean thruster|Cluster|Cluster|Cluster|5x5
devil-press|funksjonell|burpee|db|Devil press|Devil press|Devil press|Devil press|Devil Press|4x8
man-maker|funksjonell|burpee|db|Man maker|Man maker|Man maker|Man maker|Man Maker|4x6
thruster-manualer|funksjonell|thruster|db|Thruster med manualer|Dumbbell thruster|Thruster con mancuernas|Thruster s bučicama|Kurzhantel-Thruster|4x10
kassehopp-over|funksjonell|boxJump|-|Hopp over kasse|Box jump-over|Salto sobre el cajón|Preskakanje kutije|Box Jump-over|5x10
burpee-over-stang|funksjonell|burpee|-|Burpee over stang|Bar-facing burpee|Burpee sobre la barra|Burpee preko šipke|Burpee über die Stange|5x10
wall-walk|funksjonell|plank|-|Veggklatring (wall walk)|Wall walk|Wall walk|Hodanje uz zid|Wall Walk|5x3
hyrox-ro|funksjonell|rower|-|1000 m roing (Hyrox)|1000 m row (Hyrox)|1000 m de remo (Hyrox)|1000 m veslanja (Hyrox)|1000 m Rudern (Hyrox)|1x240/0
hyrox-ski|funksjonell|skiErg|-|1000 m SkiErg (Hyrox)|1000 m SkiErg (Hyrox)|1000 m de SkiErg (Hyrox)|1000 m SkiErg (Hyrox)|1000 m SkiErg (Hyrox)|1x240/0
hyrox-løp|funksjonell|run|-|1 km løp mellom stasjoner (Hyrox)|1 km compromised run (Hyrox)|Carrera de 1 km entre estaciones (Hyrox)|Trčanje 1 km između stanica (Hyrox)|1-km-Lauf zwischen Stationen (Hyrox)|8x300/60
murph|funksjonell|pullup|-|Murph|Murph|Murph|Murph|Murph|45min
grace|funksjonell|clean|bar|Grace (30 clean and jerk)|Grace|Grace|Grace|Grace|5min
helen|funksjonell|run|-|Helen|Helen|Helen|Helen|Helen|12min
dt|funksjonell|hinge|bar|DT|DT|DT|DT|DT|10min
karen|funksjonell|wallBall|-|Karen (150 wallballs)|Karen|Karen|Karen|Karen|10min
chipper|funksjonell|burpee|-|Chipper-WOD|Chipper WOD|WOD chipper|Chipper WOD|Chipper-WOD|25min
crossfit-klasse|funksjonell|thruster|-|CrossFit-time|CrossFit class|Clase de CrossFit|CrossFit trening|CrossFit-Stunde|60min
hyrox-økt|funksjonell|sledPush|-|Hyrox-økt|Hyrox session|Sesión de Hyrox|Hyrox trening|Hyrox-Einheit|60min
backhand|idrett|tennisForehand|-|Backhand|Backhand|Revés|Bekend|Rückhand|5x10
volley|idrett|tennisForehand|-|Volley|Volley|Volea|Volej|Volley|5x10
smash|idrett|tennisServe|-|Smash|Smash|Remate|Smeč|Schmetterball|5x8
bandeja|idrett|tennisServe|-|Bandeja (padel)|Bandeja (padel)|Bandeja (pádel)|Bandeja (padel)|Bandeja (Padel)|5x10
padel-vegg|idrett|tennisForehand|-|Slag ut av veggen (padel)|Off-the-wall shots (padel)|Salida de pared (pádel)|Udarci nakon zida (padel)|Wandschläge (Padel)|5x10
badminton-clear|idrett|tennisServe|-|Clear (badminton)|Clear (badminton)|Clear (bádminton)|Clear (badminton)|Clear (Badminton)|5x10
badminton-fot|idrett|sideLunge|-|Fotarbeid badminton|Badminton footwork|Juego de pies de bádminton|Rad nogu u badmintonu|Badminton-Beinarbeit|5x30s
bordtennis|idrett|tennisForehand|-|Bordtennis, forehand-topspin|Table tennis forehand topspin|Topspin de derecha (tenis de mesa)|Stolni tenis, forhend topspin|Tischtennis Vorhand-Topspin|5x20
squash|idrett|tennisForehand|-|Squash-drill|Squash drills|Ejercicios de squash|Squash vježbe|Squash-Drills|5x60s
splitt-steg|idrett|sideLunge|-|Splitt-steg og retningsendring|Split step and change of direction|Split step y cambio de dirección|Split korak i promjena smjera|Split-Step und Richtungswechsel|5x20s
tenniskamp|idrett|tennisForehand|-|Tenniskamp|Tennis match|Partido de tenis|Teniski meč|Tennismatch|60min
padelkamp|idrett|tennisForehand|-|Padelkamp|Padel match|Partido de pádel|Padel meč|Padel-Match|60min
badmintonkamp|idrett|tennisServe|-|Badmintonkamp|Badminton match|Partido de bádminton|Badminton meč|Badmintonspiel|60min
putting|idrett|golfSwing|-|Putting|Putting|Putt|Putanje|Putten|5x10
chipping|idrett|golfSwing|-|Chipping|Chipping|Chip|Čipanje|Chippen|5x10
driver|idrett|golfSwing|-|Utslag med driver|Driver swings|Golpes con driver|Udarci driverom|Driver-Schläge|5x10
jernslag|idrett|golfSwing|-|Jernslag|Iron shots|Golpes con hierro|Udarci željezom|Eisenschläge|5x10
bunker|idrett|golfSwing|-|Bunkerslag|Bunker shots|Golpes de búnker|Udarci iz bunkera|Bunkerschläge|5x10
golfrunde|idrett|walk|-|Golfrunde (18 hull)|Round of golf (18 holes)|Ronda de golf (18 hoyos)|Runda golfa (18 rupa)|Golfrunde (18 Löcher)|240min
golf-9|idrett|walk|-|Golfrunde (9 hull)|Round of golf (9 holes)|Ronda de golf (9 hoyos)|Runda golfa (9 rupa)|Golfrunde (9 Löcher)|120min
driving-range|idrett|golfSwing|-|Driving range|Driving range|Campo de prácticas|Vježbalište|Driving Range|60min
ryggsvømming|idrett|swim|-|Ryggsvømming|Backstroke|Espalda|Leđno plivanje|Rückenschwimmen|20min
brystsvømming|idrett|swim|-|Brystsvømming|Breaststroke|Braza|Prsno plivanje|Brustschwimmen|20min
butterfly|idrett|swim|-|Butterfly|Butterfly|Mariposa|Leptir|Schmetterling|10x30/30
flytebrett|idrett|swim|-|Beinspark med flytebrett|Kickboard drills|Patada con tabla|Udarci nogama s daskom|Beinschlag mit Brett|8x60/20
pullbuoy|idrett|swim|-|Armtak med pullbuoy|Pull buoy sets|Series con pullbuoy|Vježbe s pullbuoyem|Pullbuoy-Serien|8x60/20
svømmeteknikk|idrett|swim|-|Svømmeteknikk-drill|Swim technique drills|Ejercicios de técnica de natación|Vježbe tehnike plivanja|Schwimmtechnik-Drills|20min
åpent-vann|idrett|swim|-|Svømming i åpent vann|Open water swim|Natación en aguas abiertas|Plivanje na otvorenom|Freiwasserschwimmen|45min
css|idrett|swim|-|CSS-intervaller i basseng|CSS swim intervals|Intervalos CSS|CSS intervali|CSS-Intervalle|6x200/20
b-skip|idrett|aSkip|-|B-skip|B-skip|B-skip|B-skip|B-Skip|3x20s
hælspark|idrett|highKnees|-|Hælspark|Butt kicks|Talones al glúteo|Udarci petama|Anfersen|3x20s
karioka|idrett|sideLunge|-|Karioka (kryssløp)|Carioca|Carioca|Karioka|Überkreuzlauf|3x20s
løpsskolering|idrett|aSkip|-|Løpsskolering|Running drills|Técnica de carrera|Škola trčanja|Lauf-ABC|15min
lange-bakker|idrett|run|-|Lange motbakkedrag|Long hill repeats|Cuestas largas|Duga uzbrdica|Lange Bergläufe|6x120/120
dobbel-terskel|idrett|run|-|Dobbel terskel|Double threshold|Doble umbral|Dvostruki prag|Doppelschwelle|5x360/60
konkurranse|idrett|run|-|Konkurranse / løp|Race|Competición|Natjecanje|Wettkampf|60min
5km|idrett|run|-|5 km løp|5K run|Carrera de 5 km|Trčanje 5 km|5-km-Lauf|25min
10km|idrett|run|-|10 km løp|10K run|Carrera de 10 km|Trčanje 10 km|10-km-Lauf|50min
halvmaraton|idrett|run|-|Halvmaraton|Half marathon|Media maratón|Polumaraton|Halbmarathon|120min
maraton|idrett|run|-|Maraton|Marathon|Maratón|Maraton|Marathon|240min
sykkel-vo2|idrett|bike|-|VO2maks-drag på sykkel|VO2max bike intervals|Intervalos VO2máx en bici|VO2max intervali na biciklu|VO2max-Intervalle auf dem Rad|5x180/180
sweetspot|idrett|bike|-|Sweet spot-økt|Sweet spot ride|Sweet spot en bici|Sweet spot vožnja|Sweet-Spot-Einheit|3x900/300
kadens|idrett|bike|-|Kadensdrill|Cadence drills|Ejercicios de cadencia|Vježbe kadence|Trittfrequenz-Drills|6x60/60
sykkel-ftp|idrett|bike|-|FTP-test (20 min)|FTP test (20 min)|Test FTP (20 min)|FTP test (20 min)|FTP-Test (20 min)|1x1200/0
staking|idrett|skiErg|-|Staking-intervaller|Double-poling intervals|Intervalos de doble bastón|Intervali dvostrukog odguravanja|Doppelstock-Intervalle|6x180/90
skiskyting|idrett|skiErg|-|Skiskytingtrening|Biathlon training|Entrenamiento de biatlón|Trening biatlona|Biathlontraining|90min
klatring|idrett|pullup|-|Klatring|Climbing|Escalada|Penjanje|Klettern|90min
buldring|idrett|pullup|-|Buldring|Bouldering|Búlder|Boulderiranje|Bouldern|60min
hengebrett|idrett|pullup|-|Hengebrett|Hangboard|Tabla de dedos|Hangboard|Hangboard|6x10/180
triatlon|idrett|swim|-|Triatlon|Triathlon|Triatlón|Triatlon|Triathlon|150min
fotballtrening|lag|run|ball|Fotballtrening|Football practice|Entrenamiento de fútbol|Nogometni trening|Fußballtraining|90min
fotballkamp|lag|run|ball|Fotballkamp|Football match|Partido de fútbol|Nogometna utakmica|Fußballspiel|90min
pasningsøvelser|lag|run|ball|Pasningsøvelser|Passing drills|Ejercicios de pase|Vježbe dodavanja|Passübungen|15min
avslutninger|lag|frontKick|ball|Avslutninger på mål|Shooting practice|Tiros a puerta|Udarci na gol|Torschusstraining|5x10
dribling|lag|run|ball|Driblingsløype|Dribbling course|Circuito de regate|Poligon driblinga|Dribbelparcours|5x60s
rondo|lag|run|ball|Rondo|Rondo|Rondo|Rondo|Rondo|6x120/60
smålagsspill|lag|run|ball|Smålagsspill|Small-sided games|Juegos reducidos|Igre u malim grupama|Kleinfeldspiele|6x240/120
heading|lag|squatJump|ball|Heading|Heading|Remate de cabeza|Udarac glavom|Kopfball|3x10
keepertrening|lag|sideLunge|ball|Keepertrening|Goalkeeper training|Entrenamiento de portero|Trening golmana|Torwarttraining|60min
veggspill|lag|run|ball|Veggspill med ball|Wall passes|Paredes|Dodavanja u zid|Wandpässe|5x60s
førsteberøring|lag|run|ball|Førsteberøring og mottak|First touch and receiving|Control y recepción|Prvi dodir i prijem|Ballannahme und erster Kontakt|5x60s
juggling|lag|run|ball|Triksing med ball|Keep-ups|Toques de balón|Žongliranje loptom|Jonglieren|5x60s
fifa11|lag|lunge|-|FIFA 11+ oppvarming|FIFA 11+ warm-up|Calentamiento FIFA 11+|FIFA 11+ zagrijavanje|FIFA 11+ Aufwärmen|20min
håndballtrening|lag|run|ball|Håndballtrening|Handball practice|Entrenamiento de balonmano|Rukometni trening|Handballtraining|90min
håndballkamp|lag|run|ball|Håndballkamp|Handball match|Partido de balonmano|Rukometna utakmica|Handballspiel|60min
håndball-skudd|lag|tennisServe|ball|Skuddtrening håndball|Handball shooting|Lanzamientos de balonmano|Rukometni šut|Handball-Wurftraining|5x10
finter|lag|sideLunge|ball|Finter og retningsendring|Feints and cuts|Fintas y cambios de dirección|Finte i promjene smjera|Finten und Richtungswechsel|5x30s
baskettrening|lag|run|ball|Basketballtrening|Basketball practice|Entrenamiento de baloncesto|Košarkaški trening|Basketballtraining|90min
basketkamp|lag|run|ball|Basketballkamp|Basketball game|Partido de baloncesto|Košarkaška utakmica|Basketballspiel|60min
basket-skudd|lag|squatJump|ball|Skuddtrening basketball|Basketball shooting|Tiro a canasta|Šut na koš|Wurftraining Basketball|5x20
straffekast|lag|squat|ball|Straffekast|Free throws|Tiros libres|Slobodna bacanja|Freiwürfe|5x10
layup|lag|squatJump|ball|Opplay (layup)|Layup drill|Bandeja|Polaganje|Korbleger|5x10
ballkontroll|lag|run|ball|Ballkontroll basketball|Ball handling drills|Manejo de balón|Vježbe vođenja lopte|Dribbelübungen|5x60s
defensivt-glid|lag|sideLunge|-|Defensivt sideglid|Defensive slides|Desplazamientos defensivos|Obrambeni bočni koraci|Defensive Slides|5x30s
volleyballtrening|lag|run|ball|Volleyballtrening|Volleyball practice|Entrenamiento de voleibol|Odbojkaški trening|Volleyballtraining|90min
volleyballkamp|lag|run|ball|Volleyballkamp|Volleyball match|Partido de voleibol|Odbojkaška utakmica|Volleyballspiel|60min
volleyball-smash|lag|squatJump|ball|Smashtilløp (volleyball)|Spike approach|Remate (voleibol)|Smeč (odbojka)|Angriffsschlag|5x8
mottak|lag|squat|ball|Mottak og pasning (volleyball)|Passing and digging|Recepción y defensa|Prijem i dodavanje|Annahme und Pass|5x60s
serve-volleyball|lag|tennisServe|ball|Serve (volleyball)|Volleyball serve|Saque (voleibol)|Servis (odbojka)|Aufschlag (Volleyball)|5x10
blokkhopp|lag|squatJump|-|Blokkhopp|Block jumps|Saltos de bloqueo|Skokovi za blok|Blocksprünge|4x8
ishockeytrening|lag|skater|-|Ishockeytrening|Ice hockey practice|Entrenamiento de hockey sobre hielo|Hokejaški trening|Eishockeytraining|90min
ishockeykamp|lag|skater|-|Ishockeykamp|Ice hockey game|Partido de hockey sobre hielo|Hokejaška utakmica|Eishockeyspiel|60min
hockeyskudd|lag|golfSwing|-|Skuddtrening (hockey)|Hockey shooting|Tiro (hockey)|Šut (hokej)|Schusstraining (Hockey)|5x10
bandy|lag|skater|ball|Bandytrening|Bandy practice|Entrenamiento de bandy|Trening bandyja|Bandytraining|90min
innebandy|lag|run|ball|Innebandytrening|Floorball practice|Entrenamiento de floorball|Trening floorballa|Unihockeytraining|90min
rugby|lag|run|ball|Rugbytrening|Rugby practice|Entrenamiento de rugby|Ragbi trening|Rugbytraining|90min
amerikansk-fotball|lag|sprint|ball|Amerikansk fotball-trening|American football practice|Entrenamiento de fútbol americano|Trening američkog nogometa|Football-Training|90min
lagkamp|lag|run|ball|Kamp (lagidrett)|Match (team sport)|Partido (deporte de equipo)|Utakmica (timski sport)|Spiel (Mannschaftssport)|60min
5-10-5|lag|sideLunge|-|Retningsendringer (5-10-5)|Pro agility (5-10-5)|Agilidad 5-10-5|Agilnost 5-10-5|Pro Agility (5-10-5)|6x6/60
t-test|lag|sideLunge|-|T-test|T-drill|Test T|T test|T-Test|5x12/60
stige|lag|highKnees|-|Koordinasjonsstige|Agility ladder|Escalera de agilidad|Ljestve agilnosti|Koordinationsleiter|5x20s
reaksjonsstart|lag|sprint|-|Reaksjonsstarter|Reaction starts|Salidas de reacción|Startovi na reakciju|Reaktionsstarts|8x5/60
kjegleslalåm|lag|sprint|-|Kjegleslalåm|Cone slalom|Slalom de conos|Slalom oko čunjeva|Hütchen-Slalom|6x10/60
gjentatte-sprinter|lag|sprint|-|Gjentatte sprinter (RSA)|Repeated sprint ability|Sprints repetidos|Ponavljani sprintovi|Wiederholte Sprints|3x6x6/24
lag-kondisjon|lag|run|-|Lagkondisjon med ball|Team conditioning with ball|Acondicionamiento con balón|Kondicija s loptom|Mannschaftskondition mit Ball|4x240/120
solhilsen|yoga|worldsGreatest|-|Solhilsen|Sun salutation|Saludo al sol|Pozdrav suncu|Sonnengruß|1x5
nedovervendt-hund|yoga|catCow|-|Nedovervendt hund|Downward dog|Perro boca abajo|Pas licem prema dolje|Herabschauender Hund|3x30s
oppovervendt-hund|yoga|catCow|-|Oppovervendt hund|Upward dog|Perro boca arriba|Pas licem prema gore|Heraufschauender Hund|3x20s
kobra|yoga|superman|-|Kobra|Cobra|Cobra|Kobra|Kobra|3x20s
barnestilling|yoga|catCow|-|Barnestilling|Child's pose|Postura del niño|Položaj djeteta|Kindhaltung|2x60s
kriger1|yoga|lunge|-|Kriger 1|Warrior I|Guerrero I|Ratnik I|Krieger I|2x30s
kriger2|yoga|sideLunge|-|Kriger 2|Warrior II|Guerrero II|Ratnik II|Krieger II|2x30s
kriger3|yoga|singleLegRdl|-|Kriger 3|Warrior III|Guerrero III|Ratnik III|Krieger III|2x20s
treet|yoga|calfRaise|-|Treet|Tree pose|Árbol|Drvo|Baum|2x30s
trekant-yoga|yoga|sideLunge|-|Trekant|Triangle pose|Triángulo|Trokut|Dreieck|2x30s
duen|yoga|hipFlexorStretch|-|Duen|Pigeon pose|Paloma|Golub|Taube|2x60s
stolen|yoga|squat|-|Stolen|Chair pose|Silla|Stolica|Stuhl|3x30s
broen|yoga|hipThrust|-|Broen|Bridge pose|Puente|Most|Brücke|3x30s
båten|yoga|legRaise|-|Båten|Boat pose|Barco|Čamac|Boot|3x30s
fremoverbøy|yoga|hamstringStretch|-|Stående fremoverbøy|Standing forward fold|Flexión hacia delante de pie|Pretklon u stoju|Vorbeuge im Stehen|2x45s
sittende-fremoverbøy|yoga|hamstringStretch|-|Sittende fremoverbøy|Seated forward fold|Pinza sentada|Pretklon u sjedu|Sitzende Vorbeuge|2x45s
liggende-vri|yoga|thoracicRotation|-|Liggende vri|Supine twist|Torsión tumbada|Ležeći uvrtaj|Liegende Drehung|2x45s
lykkelig-baby|yoga|hipFlexorStretch|-|Lykkelig baby|Happy baby|Bebé feliz|Sretna beba|Glückliches Baby|2x45s
sommerfugl|yoga|hipFlexorStretch|-|Sommerfugl|Butterfly stretch|Mariposa|Leptir istezanje|Schmetterlingsdehnung|2x45s
froskestrekk|yoga|hipFlexorStretch|-|Froskestrekk|Frog stretch|Estiramiento de rana|Žablje istezanje|Froschdehnung|2x45s
vinyasa|yoga|worldsGreatest|-|Yogaflyt (vinyasa)|Vinyasa flow|Flujo vinyasa|Vinyasa tok|Vinyasa-Flow|30min
yin-yoga|yoga|hamstringStretch|-|Yin yoga|Yin yoga|Yin yoga|Yin joga|Yin Yoga|45min
yogatime|yoga|catCow|-|Yogatime|Yoga class|Clase de yoga|Joga sat|Yogastunde|60min
hot-yoga|yoga|catCow|-|Hot yoga|Hot yoga|Hot yoga|Hot joga|Hot Yoga|60min
pilatestime|yoga|deadBug|-|Pilatestime|Pilates class|Clase de pilates|Pilates sat|Pilatesstunde|45min
reformer|yoga|deadBug|-|Reformer-pilates|Reformer Pilates|Pilates reformer|Reformer pilates|Reformer-Pilates|45min
the-hundred|yoga|legRaise|-|The hundred (pilates)|The hundred (Pilates)|El cien (pilates)|Stotka (pilates)|The Hundred (Pilates)|1x100
rull-opp|yoga|crunch|-|Rull opp (pilates)|Roll-up (Pilates)|Roll-up (pilates)|Roll-up (pilates)|Roll-up (Pilates)|3x8
sagen|yoga|thoracicRotation|-|Sagen (pilates)|Saw (Pilates)|Sierra (pilates)|Pila (pilates)|Säge (Pilates)|2x8
pilates-svømming|yoga|superman|-|Svømming på magen (pilates)|Swimming (Pilates)|Natación (pilates)|Plivanje (pilates)|Schwimmen (Pilates)|3x30s
sidebeinserie|yoga|sidePlank|-|Sidebeinserie (pilates)|Side-lying leg series|Serie lateral de piernas|Bočna serija nogu|Seitliche Beinserie|2x10
pust-meditasjon|yoga|catCow|-|Pusteøvelser og meditasjon|Breathing and meditation|Respiración y meditación|Disanje i meditacija|Atemübungen und Meditation|10min
quadstrekk|yoga|hipFlexorStretch|-|Strekk for lårets forside|Quad stretch|Estiramiento de cuádriceps|Istezanje kvadricepsa|Quadrizepsdehnung|2x30s
leggstrekk|yoga|calfRaise|-|Leggstrekk mot vegg|Calf stretch|Estiramiento de gemelos|Istezanje lista|Wadendehnung|2x30s
setestrekk|yoga|hipFlexorStretch|-|Setestrekk (figur 4)|Figure-4 glute stretch|Estiramiento de glúteo en 4|Istezanje gluteusa (figura 4)|Gesäßdehnung (Figur 4)|2x30s
brystrekk|yoga|thoracicRotation|-|Brysttøy i døråpning|Doorway chest stretch|Estiramiento de pecho en el marco|Istezanje prsa u dovratku|Brustdehnung im Türrahmen|2x30s
latstrekk|yoga|catCow|-|Strekk for den brede ryggmuskelen|Lat stretch|Estiramiento de dorsal|Istezanje latissimusa|Latissimusdehnung|2x30s
nakkestrekk|yoga|thoracicRotation|-|Nakkestrekk|Neck stretch|Estiramiento de cuello|Istezanje vrata|Nackendehnung|2x30s
tricepsstrekk|yoga|thoracicRotation|-|Tricepsstrekk|Triceps stretch|Estiramiento de tríceps|Istezanje tricepsa|Trizepsdehnung|2x30s
adduktorstrekk|yoga|sideLunge|-|Strekk innside lår|Adductor stretch|Estiramiento de aductores|Istezanje aduktora|Adduktorendehnung|2x30s
splitt-strekk|yoga|hipFlexorStretch|-|Splitt-tøying|Splits stretch|Estiramiento de split|Istezanje za špagu|Spagat-Dehnung|2x60s
90-90|mobilitet|hipFlexorStretch|-|90/90 hoftemobilitet|90/90 hip switch|Cambios 90/90|90/90 mobilnost kuka|90/90-Hüftwechsel|2x8
ankelmobilitet|mobilitet|lunge|-|Ankelmobilitet mot vegg|Ankle mobility (knee to wall)|Movilidad de tobillo|Mobilnost gležnja|Sprunggelenkmobilität|2x10
armsirkler|mobilitet|thoracicRotation|-|Armsirkler|Arm circles|Círculos de brazos|Kruženje rukama|Armkreisen|2x15
strikk-skulderdrei|mobilitet|thoracicRotation|-|Skulderdreiing med strikk|Band dislocates|Dislocaciones con banda|Prebacivanje gume|Schulterkreisen mit Band|2x10
hoftesirkler|mobilitet|legSwing|-|Hoftesirkler|Hip circles|Círculos de cadera|Kruženje kukovima|Hüftkreisen|2x10
inchworm|mobilitet|worldsGreatest|-|Larven (inchworm)|Inchworm|Gusano|Gusjenica|Inchworm|2x6
spiderman|mobilitet|worldsGreatest|-|Spiderman-utfall|Spiderman lunge|Zancada spiderman|Spiderman iskorak|Spiderman-Ausfallschritt|2x6
dyp-knebøy|mobilitet|goblet|-|Dyp knebøy-hvile|Deep squat hold|Sentadilla profunda mantenida|Zadržavanje dubokog čučnja|Tiefe Hocke halten|3x30s
skumrulle|mobilitet|plank|-|Skumrulling|Foam rolling|Rodillo de espuma|Valjak za opuštanje|Faszienrolle|10min
armsving|mobilitet|thoracicRotation|-|Armsving|Arm swings|Balanceo de brazos|Zamasi rukama|Armschwünge|2x10
kneløft-gange|mobilitet|highKnees|-|Kne til bryst i gange|Walking knee hugs|Rodilla al pecho caminando|Privlačenje koljena u hodu|Knie zur Brust im Gehen|2x10
frankenstein|mobilitet|legSwing|-|Frankenstein-gange|Frankenstein walk|Paso Frankenstein|Frankenstein hod|Frankenstein-Gang|2x10
utfall-rotasjon|mobilitet|lunge|-|Utfall med rotasjon|Lunge with rotation|Zancada con rotación|Iskorak s rotacijom|Ausfallschritt mit Rotation|2x8
oppvarming|mobilitet|jumpingJack|-|Generell oppvarming|General warm-up|Calentamiento general|Opće zagrijavanje|Allgemeines Aufwärmen|10min
nedjogg|mobilitet|run|-|Nedjogg|Cool-down jog|Trote de vuelta a la calma|Lagano istrčavanje|Auslaufen|10min
helkroppstøy|mobilitet|hamstringStretch|-|Tøying for hele kroppen|Full-body stretch|Estiramiento de cuerpo completo|Istezanje cijelog tijela|Ganzkörperdehnung|15min
cars|mobilitet|thoracicRotation|-|Kontrollerte leddsirkler (CARs)|Controlled articular rotations (CARs)|Rotaciones articulares controladas|Kontrolirane rotacije zglobova|Kontrollierte Gelenkrotationen|2x5
jefferson|mobilitet|rdl|-|Jefferson curl|Jefferson curl|Jefferson curl|Jefferson pregib|Jefferson Curl|2x8
couch-stretch|mobilitet|hipFlexorStretch|-|Couch stretch|Couch stretch|Estiramiento de sofá|Istezanje uz kauč|Couch Stretch|2x45s
bekkenvipp|mobilitet|catCow|-|Bekkenvipp|Pelvic tilts|Basculación pélvica|Nagib zdjelice|Beckenkippen|2x12
thorax-skumrulle|mobilitet|thoracicRotation|-|Skumrulle øvre rygg|Thoracic foam roll|Rodillo de espuma en espalda alta|Valjak za gornja leđa|Faszienrolle oberer Rücken|2x60s
copenhagen|rehab|sidePlank|-|Copenhagen-planke|Copenhagen plank|Plancha Copenhagen|Kopenhaški plank|Copenhagen-Plank|3x20s
utadrotasjon|rehab|facePull|-|Utadrotasjon med strikk|Band external rotation|Rotación externa con banda|Vanjska rotacija s gumom|Außenrotation mit Band|3x15
innadrotasjon|rehab|facePull|-|Innadrotasjon med strikk|Band internal rotation|Rotación interna con banda|Unutarnja rotacija s gumom|Innenrotation mit Band|3x15
pull-apart|rehab|reverseFly|-|Strikktrekk (pull-apart)|Band pull-apart|Separación de banda|Razvlačenje gume|Band Pull-Apart|3x15
ytw|rehab|reverseFly|-|Y-T-W-løft|Y-T-W raises|Elevaciones Y-T-W|Y-T-W podizanja|Y-T-W-Heben|2x8
skulderblad-pushup|rehab|pushup|-|Skulderbladspush-up|Scapular push-up|Flexiones escapulares|Skapularni sklekovi|Schulterblatt-Liegestütz|3x12
skulderblad-pullup|rehab|pullup|-|Skulderbladstrekk i stang|Scapular pull-up|Dominadas escapulares|Skapularni zgibovi|Schulterblatt-Klimmzug|3x10
dødheng|rehab|pullup|-|Dødheng|Dead hang|Colgado pasivo|Mrtvi vis|Totes Hängen|3x30s
eksentrisk-tåsenk|rehab|calfRaise|-|Eksentrisk tåsenk (akilles)|Eccentric heel drop|Descenso excéntrico de talón|Ekscentrično spuštanje pete|Exzentrisches Fersenabsenken|3x15
spansk-knebøy|rehab|squat|-|Spansk knebøy med strikk|Spanish squat|Sentadilla española|Španjolski čučanj|Spanischer Squat|3x45s
tke|rehab|squat|-|Terminal kneekstensjon med strikk|Terminal knee extension|Extensión terminal de rodilla|Terminalna ekstenzija koljena|Terminale Knieextension|3x15
iso-beinspark|rehab|legExtension|-|Isometrisk beinspark|Isometric knee extension|Extensión isométrica de rodilla|Izometrijska ekstenzija koljena|Isometrische Kniestreckung|5x45s
balanse|rehab|singleLegRdl|-|Balanse på ett bein|Single-leg balance|Equilibrio a una pierna|Ravnoteža na jednoj nozi|Einbeinstand|3x30s
balansepute|rehab|singleLegRdl|-|Balanse på balansepute|Balance pad|Equilibrio en cojín|Ravnoteža na jastuku|Balancekissen|3x30s
y-balanse|rehab|singleLegRdl|-|Stjernerekk (Y-balanse)|Star excursion (Y-balance)|Excursión en estrella (Y-balance)|Zvjezdasti doseg (Y-balans)|Star Excursion (Y-Balance)|3x6
mcgill|rehab|crunch|-|McGill curl-up|McGill curl-up|Curl-up de McGill|McGill curl-up|McGill Curl-up|3x8
ankelalfabet|rehab|calfRaise|-|Ankelalfabet|Ankle alphabet|Alfabeto con el tobillo|Abeceda gležnjem|Fußgelenk-Alphabet|2x60s
ankel-strikk|rehab|calfRaise|-|Ankelstyrke med strikk|Banded ankle strengthening|Fortalecimiento de tobillo con banda|Jačanje gležnja s gumom|Sprunggelenkkräftigung mit Band|3x15
hoftebøyer-løft|rehab|legRaise|-|Hoftebøyerløft stående|Standing hip flexor raise|Elevación de flexor de cadera de pie|Podizanje fleksora kuka u stoju|Hüftbeuger-Heben im Stand|3x12
adduktorklem|rehab|hipThrust|ball|Adduktorklem med ball|Adductor ball squeeze|Apretar balón con aductores|Stiskanje lopte aduktorima|Adduktoren-Ballpressen|3x30s
grepstyrke|rehab|curl|-|Grepstyrke (håndgrep)|Grip trainer|Ejercitador de agarre|Jačanje stiska|Griffkraft-Trainer|3x20
håndleddsrotasjon|rehab|curl|db|Håndleddsrotasjon|Wrist pronation and supination|Pronación y supinación de muñeca|Pronacija i supinacija zapešća|Pro- und Supination|3x15
nakke-isometri|rehab|plank|-|Isometrisk nakkestyrke|Isometric neck strength|Fuerza isométrica de cuello|Izometrijska snaga vrata|Isometrische Nackenkraft|3x15s
hakeinntrekk|rehab|plank|-|Hakeinntrekk|Chin tuck|Retracción de mentón|Uvlačenje brade|Kinn einziehen|3x10
sideplanke-beinløft|rehab|sidePlank|-|Sideplanke med beinløft|Side plank with leg lift|Plancha lateral con elevación de pierna|Bočni plank s podizanjem noge|Seitstütz mit Beinheben|3x8
bekkenbunn|rehab|hipThrust|-|Bekkenbunnstrening|Pelvic floor training|Entrenamiento de suelo pélvico|Trening zdjeličnog dna|Beckenbodentraining|3x10
mageånding|rehab|deadBug|-|Mageånding (diafragma)|Diaphragmatic breathing|Respiración diafragmática|Dijafragmalno disanje|Zwerchfellatmung|3x60s
rehab-sykkel|rehab|bike|-|Rolig sykkel (rehab)|Easy rehab ride|Bici suave de rehabilitación|Lagana vožnja (rehab)|Lockeres Reharadfahren|15min
gå-jogg|rehab|run|-|Gå–jogg-intervaller|Walk–jog intervals|Intervalos caminar–trotar|Intervali hodanje–trčanje|Geh-Lauf-Intervalle|10x60/60
knebøy-boks|rehab|squat|-|Knebøy til benk|Box squat to bench|Sentadilla a banco|Čučanj do klupe|Kniebeuge auf die Bank|3x10
sit-to-stand|rehab|squat|-|Reis deg fra stol|Sit to stand|Levantarse de la silla|Ustajanje sa stolice|Aufstehen vom Stuhl|3x10
hælgang|rehab|walk|-|Gå på hæler og tær|Heel and toe walks|Caminar de talones y puntas|Hodanje na petama i prstima|Fersen- und Zehengang|3x20s
håndstående-vegg|turn|plank|-|Håndstående mot vegg|Wall handstand|Pino en la pared|Stoj na rukama uz zid|Handstand an der Wand|5x30s
håndstående-fri|turn|plank|-|Fritt håndstående|Freestanding handstand|Pino libre|Slobodni stoj na rukama|Freier Handstand|10x15s
håndstående-gang|turn|plank|-|Gå på hendene|Handstand walk|Caminar en pino|Hodanje na rukama|Handstandlaufen|5x20s
hjulet|turn|sideLunge|-|Hjulet (radslag)|Cartwheel|Rueda lateral|Zvijezda|Rad|3x5
kollbøtte|turn|crunch|-|Kollbøtte|Forward roll|Voltereta|Kolut naprijed|Rolle vorwärts|3x5
bro-gulv|turn|hipThrust|-|Bro fra gulvet|Full bridge|Puente completo|Puni most|Brücke|3x15s
planche-lean|turn|plank|-|Planche-lean|Planche lean|Planche lean|Planche nagib|Planche Lean|3x20s
tuck-planche|turn|plank|-|Tuck planche|Tuck planche|Tuck planche|Tuck planche|Tuck Planche|5x10s
front-lever|turn|hangingLegRaise|-|Front lever|Front lever|Front lever|Front lever|Front Lever|5x10s
back-lever|turn|hangingLegRaise|-|Back lever|Back lever|Back lever|Back lever|Back Lever|5x10s
bueskytter-pushup|turn|pushup|-|Bueskytter-push-up|Archer push-up|Flexiones de arquero|Strijelac sklekovi|Bogenschützen-Liegestütze|3x6
bueskytter-pullup|turn|pullup|-|Bueskytter-pull-up|Archer pull-up|Dominadas de arquero|Strijelac zgibovi|Bogenschützen-Klimmzug|3x4
ettarms-pushup|turn|pushup|-|Ettarms push-up|One-arm push-up|Flexión a una mano|Sklekovi jednom rukom|Einarmige Liegestütze|3x3
pseudo-planche|turn|pushup|-|Pseudo planche push-up|Pseudo planche push-up|Flexiones pseudo planche|Pseudo planche sklekovi|Pseudo-Planche-Liegestütze|3x8
skin-the-cat|turn|hangingLegRaise|-|Skin the cat|Skin the cat|Skin the cat|Skin the cat|Skin the Cat|3x5
ringstøtte|turn|dip|-|Støttehold i ringer|Ring support hold|Soporte en anillas|Upor na karikama|Stütz an den Ringen|5x20s
krabbegang|turn|hipThrust|-|Krabbegang|Crab walk|Paso de cangrejo|Hod raka|Krebsgang|3x20s
pullup-hold|turn|pullup|-|Hold på toppen av pull-up|Top pull-up hold|Mantener arriba en dominada|Zadržavanje na vrhu zgiba|Klimmzug oben halten|3x15s
kroppsvektsirkel|turn|burpee|-|Kroppsvektsirkel|Bodyweight circuit|Circuito con peso corporal|Kružni trening s vlastitom težinom|Eigengewicht-Zirkel|20min
turntrening|turn|plank|-|Turntrening|Gymnastics practice|Entrenamiento de gimnasia|Gimnastički trening|Turntraining|90min
calisthenics|turn|pullup|-|Calisthenics-økt|Calisthenics session|Sesión de calistenia|Kalistenika trening|Calisthenics-Einheit|60min
beinpress|maskin|squat|-|Beinpress|Leg press|Prensa de piernas|Potisak nogama|Beinpresse|3x12
hack-maskin|maskin|squat|-|Hack squat-maskin|Hack squat machine|Máquina hack|Hack čučanj na stroju|Hackenschmidt-Maschine|3x10
smith-knebøy|maskin|squatBar|-|Knebøy i smithmaskin|Smith machine squat|Sentadilla en máquina Smith|Čučanj u Smith stroju|Kniebeuge an der Multipresse|3x10
smith-benk|maskin|bench|-|Benkpress i smithmaskin|Smith machine bench press|Press de banca en Smith|Bench press u Smith stroju|Bankdrücken an der Multipresse|3x10
brystpress-maskin|maskin|benchDb|-|Brystpress i maskin|Chest press machine|Press de pecho en máquina|Potisak prsa na stroju|Brustpresse|3x12
pec-deck|maskin|fly|-|Pec deck (butterfly)|Pec deck|Contractor de pecho|Pec deck|Butterfly-Maschine|3x12
kabelflies|maskin|fly|-|Kabelflies|Cable fly|Cruce de poleas|Razvlačenje na sajli|Kabelzug-Fliegende|3x12
kabelflies-lav|maskin|fly|-|Kabelflies nedenfra|Low-to-high cable fly|Cruce de poleas de abajo arriba|Razvlačenje sajle odozdo|Kabelzug von unten|3x12
skulderpress-maskin|maskin|dbPress|-|Skulderpress i maskin|Shoulder press machine|Press de hombros en máquina|Potisak ramena na stroju|Schulterpresse|3x12
kabel-sidehev|maskin|lateralRaise|-|Sidehev i kabel|Cable lateral raise|Elevación lateral en polea|Odručenje na sajli|Seitheben am Kabel|3x15
omvendt-pec-deck|maskin|reverseFly|-|Omvendt pec deck|Reverse pec deck|Contractor inverso|Obrnuti pec deck|Reverse Butterfly|3x15
nedtrekk-smal|maskin|latPulldown|-|Nedtrekk med smalt grep|Close-grip lat pulldown|Jalón agarre estrecho|Povlačenje uskim hvatom|Latzug eng|3x10
nedtrekk-strak|maskin|latPulldown|-|Nedtrekk med strake armer|Straight-arm pulldown|Pullover en polea|Povlačenje opruženim rukama|Überzug am Kabel|3x12
assistert-pullup|maskin|pullup|-|Assistert pull-up i maskin|Assisted pull-up machine|Dominadas asistidas en máquina|Potpomognuti zgibovi na stroju|Klimmzug-Maschine|3x10
roing-maskin|maskin|seatedRow|-|Roing i maskin|Machine row|Remo en máquina|Veslanje na stroju|Rudermaschine|3x12
kabelroing-ettarm|maskin|seatedRow|-|Ettarms kabelroing|Single-arm cable row|Remo a una mano en polea|Jednoručno veslanje na sajli|Einarmiges Kabelrudern|3x10
kabelcurl|maskin|curl|-|Bicepscurl i kabel|Cable curl|Curl en polea|Pregib na sajli|Kabelcurl|3x12
tau-pushdown|maskin|pushdown|-|Pushdown med tau|Rope pushdown|Extensión de tríceps con cuerda|Potisak užetom|Trizepsdrücken mit Seil|3x12
kabel-triceps|maskin|triceps|-|Tricepsekstensjon over hodet i kabel|Cable overhead triceps extension|Extensión de tríceps en polea por encima de la cabeza|Ekstenzija tricepsa iznad glave na sajli|Überkopf-Trizeps am Kabel|3x12
kabel-vedhugger|maskin|woodchop|-|Vedhugger i kabel|Cable wood chop|Leñador en polea|Drvosječa na sajli|Holzhacker am Kabel|3x10
kabelcrunch|maskin|crunch|-|Kabelcrunch|Cable crunch|Crunch en polea|Trbušnjaci na sajli|Kabel-Crunch|3x15
pull-through|maskin|hinge|-|Pull-through i kabel|Cable pull-through|Pull-through en polea|Provlačenje sajle|Cable Pull-through|3x12
kabel-kickback|maskin|hipThrust|-|Setekickback i kabel|Cable glute kickback|Patada de glúteo en polea|Odbacivanje noge na sajli|Kabel-Kickback|3x12
abduktor|maskin|sideLunge|-|Abduktormaskin|Hip abduction machine|Máquina de abductores|Stroj za abduktore|Abduktorenmaschine|3x15
adduktor|maskin|sideLunge|-|Adduktormaskin|Hip adduction machine|Máquina de aductores|Stroj za aduktore|Adduktorenmaschine|3x15
sittende-lårcurl|maskin|legCurl|-|Sittende lårcurl|Seated leg curl|Curl femoral sentado|Pregib nogu u sjedu|Beinbeuger sitzend|3x12
tåhev-maskin|maskin|calfRaise|-|Tåhev i maskin|Calf raise machine|Máquina de gemelos|Podizanje na prste na stroju|Wadenmaschine|3x15
rygghev-45|maskin|superman|-|Rygghev i benk (45°)|45° back extension|Hiperextensión a 45°|Hiperekstenzija na 45°|Hyperextension 45°|3x12
dipsmaskin|maskin|dip|-|Dipsmaskin|Dip machine|Máquina de fondos|Stroj za propadanja|Dip-Maschine|3x12
magemaskin|maskin|crunch|-|Magemaskin|Ab crunch machine|Máquina de abdominales|Stroj za trbušnjake|Bauchmaschine|3x15
belt-squat|maskin|squat|-|Belt squat|Belt squat|Sentadilla con cinturón|Belt čučanj|Belt Squat|3x10
tredemølle|maskin|run|-|Løp på tredemølle|Treadmill run|Cinta de correr|Trčanje na traci|Laufband|30min
kabel-facepull|maskin|facePull|-|Face pull med tau|Rope face pull|Face pull con cuerda|Face pull s užetom|Face Pull mit Seil|3x15
kabel-pallof|maskin|pallof|-|Pallof-press i kabel|Cable Pallof press|Press Pallof en polea|Pallof potisak na sajli|Pallof-Press am Kabel|3x10
beinpress-ettbein|maskin|squat|-|Ettbeins beinpress|Single-leg leg press|Prensa a una pierna|Jednonožni potisak nogama|Einbeinige Beinpresse|3x10
brystpress-skrå-maskin|maskin|bench|-|Skrå brystpress i maskin|Incline machine chest press|Press inclinado en máquina|Kosi potisak na spravi|Schrägbankdrücken an der Maschine|3x10
brystpress-plater|maskin|bench|-|Brystpress med vektskiver (Hammer)|Plate-loaded chest press|Press de pecho con discos|Potisak za prsa s pločama|Plate-Loaded-Brustpresse|3x10
kabelcrossover|maskin|fly|-|Kabelcrossover|Cable crossover|Cruce de poleas|Križanje sajli|Kabelzug-Crossover|3x12
dips-assistert|maskin|dip|-|Assistert dips i maskin|Assisted dip machine|Fondos asistidos en máquina|Potpomognuta propadanja na spravi|Assistierte Dips an der Maschine|3x10
smith-skulderpress|maskin|ohp|-|Skulderpress i smith|Smith machine shoulder press|Press militar en multipower|Potisak iznad glave na Smith spravi|Schulterdrücken an der Multipresse|3x8
kabel-frontløft|maskin|lateralRaise|-|Frontløft i kabel|Cable front raise|Elevación frontal en polea|Prednje podizanje na sajli|Frontheben am Kabel|3x12
kabel-y-hev|maskin|lateralRaise|-|Y-hev i kabel|Cable Y-raise|Elevación en Y en polea|Y podizanje na sajli|Y-Heben am Kabel|3x12
kabel-oppreist-roing|maskin|lateralRaise|-|Oppreist roing i kabel|Cable upright row|Remo al mentón en polea|Uspravno veslanje na sajli|Aufrechtes Rudern am Kabel|3x12
kabel-skuldertrekk|maskin|lateralRaise|-|Skuldertrekk i kabel|Cable shrug|Encogimiento en polea|Slijeganje ramenima na sajli|Shrugs am Kabel|3x15
nedtrekk-bred|maskin|latPulldown|-|Nedtrekk bredt grep|Wide-grip lat pulldown|Jalón agarre ancho|Povlačenje širokim hvatom|Latziehen breiter Griff|3x10
nedtrekk-underhånd|maskin|latPulldown|-|Nedtrekk underhåndsgrep|Underhand lat pulldown|Jalón supino|Povlačenje pothvatom|Latziehen im Untergriff|3x10
nedtrekk-ettarm|maskin|latPulldown|-|Ettarms nedtrekk i kabel|Single-arm cable pulldown|Jalón a una mano en polea|Jednoručno povlačenje sajle|Einarmiges Latziehen am Kabel|3x10
nedtrekk-plater|maskin|latPulldown|-|Nedtrekk i platemaskin|Plate-loaded pulldown|Jalón con discos|Povlačenje na spravi s pločama|Plate-Loaded-Latziehen|3x10
roing-plater|maskin|seatedRow|-|Roing i platemaskin (Hammer)|Plate-loaded row|Remo con discos|Veslanje na spravi s pločama|Plate-Loaded-Rudern|3x10
roing-brystsupport|maskin|seatedRow|-|Roing med brystsupport|Chest-supported machine row|Remo con apoyo en pecho|Veslanje s osloncem za prsa|Brustgestütztes Rudern|3x10
t-bar-maskin|maskin|row|-|T-bar-roing med brystsupport|Chest-supported T-bar row|Remo en T con apoyo|T-veslanje s osloncem|T-Bar-Rudern mit Brustauflage|3x10
kabelroing-bred|maskin|seatedRow|-|Kabelroing bredt grep|Wide-grip cable row|Remo en polea agarre ancho|Veslanje na sajli širokim hvatom|Kabelrudern breiter Griff|3x12
høy-kabelroing|maskin|facePull|-|Høy kabelroing|High cable row|Remo alto en polea|Visoko veslanje na sajli|Hohes Kabelrudern|3x12
pullover-maskin|maskin|latPulldown|-|Pullovermaskin|Pullover machine|Máquina de pullover|Pullover sprava|Pullover-Maschine|3x12
biceps-maskin|maskin|curl|-|Bicepsmaskin|Machine biceps curl|Curl de bíceps en máquina|Pregib za biceps na spravi|Bizepsmaschine|3x12
kabel-hammercurl|maskin|curl|-|Hammercurl med tau|Cable rope hammer curl|Curl martillo con cuerda|Čekić pregib sa užetom|Hammercurl am Seil|3x12
kabel-scottcurl|maskin|curl|-|Scottcurl i kabel|Cable preacher curl|Curl predicador en polea|Scott pregib na sajli|Scottcurl am Kabel|3x12
bayesian-curl|maskin|curl|-|Bayesian-curl i kabel|Bayesian cable curl|Curl bayesiano en polea|Bayesian pregib na sajli|Bayesian-Curl am Kabel|3x12
triceps-maskin|maskin|pushdown|-|Tricepsmaskin|Machine triceps extension|Extensión de tríceps en máquina|Ekstenzija tricepsa na spravi|Trizepsmaschine|3x12
ettarms-pushdown|maskin|pushdown|-|Ettarms pushdown|Single-arm cable pushdown|Extensión de tríceps a una mano|Jednoručno potiskivanje sajle|Einarmiges Trizepsdrücken|3x12
kabel-kryss-triceps|maskin|pushdown|-|Kryssende tricepsekstensjon i kabel|Cable cross-body triceps extension|Extensión cruzada de tríceps|Ukrižena ekstenzija tricepsa na sajli|Überkreuz-Trizepsstrecken am Kabel|3x12
hipthrust-maskin|maskin|hipThrust|-|Hip thrust-maskin|Hip thrust machine|Máquina de hip thrust|Sprava za potisak kukovima|Hip-Thrust-Maschine|3x10
glute-kickback-maskin|maskin|hipThrust|-|Glute kickback-maskin|Glute kickback machine|Máquina de patada de glúteo|Sprava za odnoženje|Gesäß-Kickback-Maschine|3x12
pendulum-knebøy|maskin|squat|-|Pendulum-knebøy|Pendulum squat|Sentadilla péndulo|Pendulum čučanj|Pendelkniebeuge|3x10
v-squat|maskin|squat|-|V-squat-maskin|V-squat machine|Sentadilla en máquina V|V-čučanj na spravi|V-Squat-Maschine|3x10
beinpress-bred|maskin|squat|-|Beinpress bred fotstilling|Wide-stance leg press|Prensa con pies abiertos|Nožna presa širokim stavom|Beinpresse breiter Stand|3x12
beinpress-tåhev|maskin|calfRaise|-|Tåhev i beinpress|Leg press calf raise|Gemelos en prensa|Podizanje na prste na nožnoj presi|Wadenheben an der Beinpresse|3x15
stående-lårcurl|maskin|legCurl|-|Stående lårcurl|Standing leg curl|Curl femoral de pie|Stojeći pregib nogu|Stehender Beinbeuger|3x12
beinspark-ettbein|maskin|legExtension|-|Ettbeins beinspark|Single-leg extension|Extensión de pierna unilateral|Jednonožna ekstenzija|Einbeiniger Beinstrecker|3x12
smith-splitt|maskin|splitSquat|-|Splittknebøy i smith|Smith machine split squat|Zancada en multipower|Iskorak na Smith spravi|Split Squat an der Multipresse|3x10
smith-hipthrust|maskin|hipThrust|-|Hip thrust i smith|Smith machine hip thrust|Hip thrust en multipower|Potisak kukovima na Smith spravi|Hip Thrust an der Multipresse|3x10
smith-roing|maskin|row|-|Roing i smith|Smith machine row|Remo en multipower|Veslanje na Smith spravi|Rudern an der Multipresse|3x10
smith-skråbenk|maskin|bench|-|Skråbenk i smith|Smith machine incline press|Press inclinado en multipower|Kosi potisak na Smith spravi|Schrägbankdrücken an der Multipresse|3x10
smith-tåhev|maskin|calfRaise|-|Tåhev i smith|Smith machine calf raise|Gemelos en multipower|Podizanje na prste na Smith spravi|Wadenheben an der Multipresse|3x15
rotasjonsmaskin|maskin|russianTwist|-|Rotasjonsmaskin|Rotary torso machine|Máquina de rotación de tronco|Sprava za rotaciju trupa|Rumpfrotationsmaschine|3x12
beinhev-stativ|maskin|hangingLegRaise|-|Beinhev i dipsstativ|Captain's chair leg raise|Elevación de piernas en silla romana|Podizanje nogu na stalku|Beinheben am Dipständer|3x12
kabel-abduksjon|maskin|sideLunge|-|Stående hofteabduksjon i kabel|Standing cable hip abduction|Abducción de cadera en polea|Stojeća abdukcija kuka na sajli|Stehende Hüftabduktion am Kabel|3x12
kabel-adduksjon|maskin|sideLunge|-|Stående hofteadduksjon i kabel|Standing cable hip adduction|Aducción de cadera en polea|Stojeća addukcija kuka na sajli|Stehende Hüftadduktion am Kabel|3x12
kabel-utadrotasjon|maskin|facePull|-|Utadrotasjon i kabel|Cable external rotation|Rotación externa en polea|Vanjska rotacija na sajli|Außenrotation am Kabel|3x15
kabel-knebøy|maskin|goblet|-|Knebøy i kabel|Cable squat|Sentadilla en polea|Čučanj na sajli|Kniebeuge am Kabel|3x12
kabel-rdl|maskin|rdl|-|Rumensk markløft i kabel|Cable Romanian deadlift|Peso muerto rumano en polea|Rumunjsko mrtvo dizanje na sajli|Rumänisches Kreuzheben am Kabel|3x12
liggende-sykkel|kondisjon|bike|-|Liggende ergometersykkel|Recumbent bike|Bicicleta reclinada|Ležeći bicikl|Liegeergometer|20min
kurvet-mølle|kondisjon|run|-|Kurvet tredemølle|Curved treadmill run|Carrera en cinta curva|Trčanje na zakrivljenoj traci|Lauf auf dem Curved-Laufband|10min
knebøy-manualer|ben|squat|db|Knebøy med manualer|Dumbbell squat|Sentadilla con mancuernas|Čučanj s bučicama|Kniebeuge mit Kurzhanteln|3x10
markløft-manualer|ben|hinge|db|Markløft med manualer|Dumbbell deadlift|Peso muerto con mancuernas|Mrtvo dizanje s bučicama|Kreuzheben mit Kurzhanteln|3x10
atg-splitt|ben|splitSquat|-|ATG-splittknebøy|ATG split squat|Zancada ATG|ATG iskorak|ATG-Split-Squat|3x8
splitt-hevet-forfot|ben|splitSquat|db|Splittknebøy med hevet forfot|Front-foot elevated split squat|Zancada con pie delantero elevado|Iskorak s povišenom prednjom nogom|Split Squat mit erhöhtem Vorderfuß|3x8
b-stance-rdl|ben|singleLegRdl|db|B-stance RDL|B-stance RDL|Peso muerto B-stance|B-stance rumunjsko dizanje|B-Stance-RDL|3x10
kb-utfall|ben|lunge|kb|Utfall bakover med kettlebell|Kettlebell reverse lunge|Zancada atrás con kettlebell|Iskorak unatrag s girjom|Ausfallschritt rückwärts mit Kettlebell|3x8
reverse-hyper|ben|superman|-|Reverse hyper|Reverse hyperextension|Hiperextensión inversa|Obrnuta hiperekstenzija|Reverse Hyperextension|3x12
sumo-knebøy-stang|ben|squatBar|bar|Sumoknebøy med stang|Barbell sumo squat|Sentadilla sumo con barra|Sumo čučanj sa šipkom|Sumo-Kniebeuge mit Langhantel|3x8
skråbenk-flies|overkropp|fly|db|Skråbenk flies|Incline dumbbell fly|Aperturas inclinadas|Razvlačenje bučicama na kosoj klupi|Schrägbank-Fliegende|3x12
benk-nøytral|overkropp|benchDb|db|Manualpress nøytralt grep|Neutral-grip dumbbell press|Press con mancuernas agarre neutro|Potisak bučicama neutralnim hvatom|Kurzhanteldrücken neutraler Griff|3x10
sittende-sidehev|overkropp|lateralRaise|db|Sittende sidehev|Seated lateral raise|Elevación lateral sentado|Odručenje u sjedenju|Seitheben sitzend|3x12
lenende-sidehev|overkropp|lateralRaise|db|Lenende sidehev|Leaning lateral raise|Elevación lateral inclinado|Odručenje u nagibu|Seitheben angelehnt|3x12
spidercurl|overkropp|curl|db|Spidercurl|Spider curl|Curl araña|Spider pregib|Spider-Curl|3x12
zottman|overkropp|curl|db|Zottman-curl|Zottman curl|Curl Zottman|Zottman pregib|Zottman-Curl|3x10
ez-curl|overkropp|curl|bar|Curl med EZ-stang|EZ-bar curl|Curl con barra Z|Pregib sa EZ šipkom|SZ-Curl|3x10
jm-press|overkropp|skullcrusher|bar|JM-press|JM press|Press JM|JM potisak|JM-Press|3x8
tate-press|overkropp|skullcrusher|db|Tate-press|Tate press|Press Tate|Tate potisak|Tate-Press|3x10
kb-bottoms-up|overkropp|ohp|kb|Bottoms-up press med kettlebell|Kettlebell bottoms-up press|Press bottoms-up con kettlebell|Bottoms-up potisak girjom|Bottoms-up-Press mit Kettlebell|3x6
meadows|overkropp|dbRow|bar|Meadows-roing|Meadows row|Remo Meadows|Meadows veslanje|Meadows-Rudern|3x10
kroc-roing|overkropp|dbRow|db|Kroc-roing|Kroc row|Remo Kroc|Kroc veslanje|Kroc-Rudern|2x15
yates-roing|overkropp|row|bar|Yates-roing (underhåndsgrep)|Yates row|Remo Yates|Yates veslanje|Yates-Rudern|3x8
landmine-roing|overkropp|dbRow|bar|Ettarms landmine-roing|Single-arm landmine row|Remo landmine a una mano|Jednoručno landmine veslanje|Einarmiges Landmine-Rudern|3x10
tgu|kjerne|sidePlank|kb|Tyrkisk oppreising|Turkish get-up|Levantamiento turco|Turski ustanak|Türkisches Aufstehen|3x3
kb-vindmølle|kjerne|woodchop|kb|Vindmølle med kettlebell|Kettlebell windmill|Molino con kettlebell|Vjetrenjača s girjom|Kettlebell-Windmühle|3x5
hollow-rock|kjerne|legRaise|-|Hollow rock|Hollow rock|Balanceo hueco|Hollow ljuljanje|Hollow Rock|3x20
pallof-overhead|kjerne|pallof|-|Pallof-press opp over hodet|Pallof press overhead|Press Pallof por encima de la cabeza|Pallof potisak iznad glave|Pallof-Press über Kopf|3x10
trapbar-hopp|sc|squatJump|bar|Hopp med trapbar|Trap bar jump|Salto con barra hexagonal|Skok s trap šipkom|Trap-Bar-Sprung|4x4
hang-power-clean|sc|clean|bar|Hang power clean|Hang power clean|Cargada colgante de potencia|Visni nabačaj snage|Hang Power Clean|5x3
clean-blokk|sc|clean|bar|Frivending fra blokker|Block clean|Cargada desde bloques|Nabačaj s blokova|Umsetzen aus dem Block|5x2
clean-pull|sc|clean|bar|Clean pull|Clean pull|Tirón de cargada|Povlačenje nabačaja|Umsetzzug|4x3
rykk-pull|sc|clean|bar|Snatch pull|Snatch pull|Tirón de arrancada|Povlačenje trzaja|Reißzug|4x3
hang-snatch|sc|clean|bar|Hang snatch|Hang snatch|Arrancada colgante|Visni trzaj|Hang-Reißen|5x2
push-jerk|sc|pushPress|bar|Push jerk|Push jerk|Envión de empuje|Push izbačaj|Push Jerk|5x3
mid-thigh-pull|sc|clean|bar|Mid-thigh pull|Mid-thigh pull|Tirón desde medio muslo|Povlačenje s pola bedra|Zug von der Oberschenkelmitte|4x3
imtp|sc|hinge|bar|Isometrisk midtlårstrekk (IMTP)|Isometric mid-thigh pull (IMTP)|Tirón isométrico a medio muslo|Izometrijsko povlačenje (IMTP)|Isometrischer Mid-Thigh-Pull|3x5s
jump-shrug|sc|clean|bar|Hopp-skuldertrekk|Jump shrug|Encogimiento con salto|Skok sa slijeganjem ramena|Sprung-Shrug|4x5
cmj|sc|squatJump|-|Svikthopp (CMJ)|Countermovement jump|Salto con contramovimiento|Skok s pripremom (CMJ)|Countermovement-Jump|4x5
knebøyhopp-manualer|sc|squatJump|db|Knebøyhopp med manualer|Weighted squat jump|Salto con mancuernas|Skok iz čučnja s bučicama|Sprungkniebeuge mit Kurzhanteln|4x5
nedhopp-landing|sc|squatJump|-|Nedhopp med stabil landing|Drop landing|Caída y aterrizaje|Doskok s kutije|Drop Landing|3x5
rsi-test|sc|jumpRope|-|10/5 reaktiv hopptest (RSI)|10/5 repeated jump test (RSI)|Test de saltos reactivos 10/5|10/5 test reaktivnih skokova|10/5-Reaktivsprungtest|2x10
ettbein-kassehopp|sc|boxJump|-|Ettbeins kassehopp|Single-leg box jump|Salto al cajón a una pierna|Jednonožni skok na kutiju|Einbeiniger Box Jump|3x4
sideveis-kassehopp|sc|boxJump|-|Sideveis kassehopp|Lateral box jump|Salto lateral al cajón|Bočni skok na kutiju|Seitlicher Box Jump|3x5
skøytehopp-stopp|sc|skater|-|Skøytehopp med stopp|Skater bound and stick|Salto de patinador con pausa|Klizački skok sa zadržavanjem|Skater-Sprung mit Stand|3x6
ettbein-lengdehopp|sc|broadJump|-|Ettbeins lengdehopp|Single-leg broad jump|Salto horizontal a una pierna|Jednonožni skok u dalj|Einbeiniger Weitsprung|3x4
scoop-kast|sc|ballSlam|ball|Scoop-kast med medisinball|Medicine ball scoop toss|Lanzamiento scoop con balón medicinal|Scoop bacanje medicinke|Medizinball-Scoop-Wurf|4x4
kast-fremover|sc|wallBall|ball|Kast fremover over hodet|Overhead forward throw|Lanzamiento por encima de la cabeza|Bacanje iznad glave naprijed|Überkopfwurf nach vorn|4x5
støtkast-ettarm|sc|cross|ball|Ettarms støtkast med medisinball|Single-arm medicine ball shot put|Lanzamiento de peso con balón medicinal|Jednoručno bacanje medicinke|Einarmiger Medizinball-Stoß|3x5
landmine-rotasjonspress|sc|woodchop|bar|Landmine rotasjonspress|Landmine rotational press|Press rotacional landmine|Landmine rotacijski potisak|Landmine-Rotationsdrücken|3x6
kabel-rotasjonskraft|sc|woodchop|-|Rotasjonskraft i kabel|Cable rotational power|Potencia rotacional en polea|Rotacijska snaga na sajli|Rotationskraft am Kabel|4x5
kastbevegelse-strikk|sc|tennisServe|-|Kastbevegelse med strikk|Band throwing motion|Gesto de lanzamiento con banda|Pokret bacanja s gumom|Wurfbewegung mit Band|3x12
sledesprint|sc|sledPush|-|Resistert sledesprint|Resisted sled sprint|Sprint con trineo|Sprint sa saonicama|Schlittensprint|6x10s
strikksprint|sc|sprint|-|Sprint med strikkmotstand|Band-resisted sprint|Sprint con banda|Sprint s otporom gume|Sprint mit Widerstandsband|6x10s
akselerasjon-10m|sc|sprint|-|Akselerasjon 10 m|10 m acceleration|Aceleración 10 m|Ubrzanje 10 m|10-m-Beschleunigung|6x3s
liggende-start|sc|sprint|-|Sprint fra liggende start|Prone start sprint|Sprint desde tumbado|Sprint iz ležećeg položaja|Sprint aus Bauchlage|6x5s
fallstart|sc|sprint|-|Fallstart|Falling start|Salida en caída|Start iz pada|Fallstart|6x4s
wicket-løp|sc|aSkip|-|Wicket-løp|Wicket runs|Carrera con vallas bajas|Trčanje preko letvica|Wicket-Läufe|4x10s
kurvesprint|sc|sprint|-|Kurvesprint|Curved sprint|Sprint en curva|Sprint u zavoju|Kurvensprint|6x5s
test-505|sc|sprint|-|505-retningsendring|505 change of direction|Cambio de dirección 505|505 promjena smjera|505-Richtungswechsel|6x4s
nedbremsing|sc|sprint|-|Nedbremsing (deselerasjon)|Deceleration drill|Ejercicio de desaceleración|Vježba usporavanja|Abbremsübung|5x4s
speil-drill|sc|skater|-|Speildrill i par|Mirror drill|Ejercicio del espejo|Vježba zrcala|Spiegelübung|6x10s
crossover-steg|sc|skater|-|Crossover-steg|Crossover step|Paso cruzado|Prijelazni korak|Crossover-Schritt|4x6
veggdrill|sc|highKnees|-|Veggdrill for akselerasjon|Wall acceleration drill|Aceleración en la pared|Vježba ubrzanja uz zid|Wand-Beschleunigungsdrill|4x10s
iso-splitt|sc|splitSquat|-|Isometrisk splittknebøy|Isometric split squat|Zancada isométrica|Izometrijski iskorak|Isometrische Split-Kniebeuge|3x30s
eksentrisk-knebøy|sc|squatBar|bar|Eksentrisk knebøy (5 s ned)|Eccentric back squat|Sentadilla excéntrica|Ekscentrični čučanj|Exzentrische Kniebeuge|4x4
kontrast-knebøy-hopp|sc|squatJump|-|Kontrast: tung knebøy + hopp|Contrast squat + jump|Contraste sentadilla + salto|Kontrast čučanj + skok|Kontrast Kniebeuge + Sprung|4x3
kontrast-benk-kast|sc|bench|bar|Kontrast: benkpress + brystkast|Contrast bench + chest pass|Contraste press + pase de pecho|Kontrast potisak + dodavanje|Kontrast Bankdrücken + Brustpass|4x3
vbt-knebøy|sc|squatBar|bar|Hastighetsbasert knebøy (VBT)|Velocity-based squat|Sentadilla basada en velocidad|Čučanj prema brzini (VBT)|Geschwindigkeitsbasierte Kniebeuge|5x3
razor-curl|sc|nordic|-|Razor curl|Razor curl|Curl razor|Razor pregib|Razor Curl|3x6
stepup-kne|sc|stepUp|db|Step-up med kneløft|Step-up with knee drive|Subida al cajón con rodilla|Step-up s podizanjem koljena|Step-up mit Kniehub|3x8
ettbein-boksknebøy|sc|squat|-|Ettbeins knebøy til boks|Single-leg box squat|Sentadilla a una pierna al cajón|Jednonožni čučanj na kutiju|Einbeinige Kniebeuge zur Box|3x6
hoftefly|sc|singleLegRdl|-|Hoftefly (hip airplane)|Hip airplane|Avión de cadera|Avion kuka|Hip Airplane|3x5
slede-sideveis|sc|sledPush|-|Sideveis sledetrekk|Lateral sled drag|Arrastre lateral de trineo|Bočno vučenje saonica|Seitlicher Schlittenzug|4x20s
nakkestyrke|sc|plank|-|Nakkestyrke i fire retninger|4-way neck strength|Fuerza de cuello en 4 direcciones|Snaga vrata u 4 smjera|Nackenkraft in 4 Richtungen|3x15s
kontaktbrytning|sc|shot|-|Kontaktstyrke (skulder mot pute)|Contact strength (shoulder to pad)|Fuerza de contacto con escudo|Snaga kontakta (rame u jastuk)|Kontaktkraft gegen Pratze|4x5
grep-hang-vekt|sc|pullup|-|Vektet dødheng for grep|Weighted dead hang|Colgado con lastre|Vis s dodatnim teretom|Hängen mit Zusatzgewicht|3x20s
tempo-utholdenhet|sc|run|-|Tempoløp 100 m (lagidrett)|Tempo runs 100 m|Carreras de tempo 100 m|Tempo trčanje 100 m|Tempoläufe 100 m|10x20/40
gjentatt-sprint-retning|sc|sprint|-|Gjentatte sprinter med vending|Repeated shuttle sprints|Sprints repetidos con cambio|Ponovljeni sprintovi s okretom|Wiederholte Pendelsprints|6x15/30
stol-reis|eldre|squat|-|Reise seg fra stol|Chair stand|Levantarse de la silla|Ustajanje sa stolice|Aufstehen vom Stuhl|3x8
stoltest-30s|eldre|squat|-|30-sekunders stoltest|30-second chair stand test|Test de silla de 30 segundos|Test ustajanja od 30 sekundi|30-Sekunden-Stuhltest|1x30s
tug|eldre|walk|-|Reis deg og gå-test (TUG)|Timed Up and Go (TUG)|Test Levántate y anda (TUG)|Test ustani i hodaj (TUG)|Timed-Up-and-Go-Test|2x20s
gangtest-6min|eldre|walk|-|6-minutters gangtest|6-minute walk test|Test de marcha de 6 minutos|Test hodanja od 6 minuta|6-Minuten-Gehtest|6min
sittende-marsj|eldre|highKnees|-|Sittende marsj|Seated marching|Marcha sentado|Marširanje u sjedenju|Sitzendes Marschieren|3x30s
sittende-beinstrekk|eldre|legExtension|-|Sittende beinstrekk|Seated knee extension|Extensión de rodilla sentado|Ispružanje koljena u sjedenju|Sitzende Kniestreckung|3x10
sittende-tåhev|eldre|calfRaise|-|Sittende tå- og hælhev|Seated toe and heel raises|Puntas y talones sentado|Podizanje prstiju i peta u sjedenju|Zehen- und Fersenheben sitzend|3x15
ankelpumpe|eldre|calfRaise|-|Ankelpumpe|Ankle pumps|Bombeo de tobillo|Pumpanje gležnjem|Sprunggelenkpumpe|2x20
vegg-pushup|eldre|pushup|-|Pushup mot vegg|Wall push-up|Flexión en la pared|Sklek uza zid|Wandliegestütz|3x10
sittende-roing-strikk|eldre|seatedRow|-|Sittende roing med strikk|Seated band row|Remo sentado con banda|Veslanje s gumom u sjedenju|Rudern mit Band sitzend|3x12
stol-skulderpress|eldre|dbPress|db|Skulderpress sittende på stol|Seated chair shoulder press|Press de hombros en silla|Potisak za ramena na stolici|Schulterdrücken auf dem Stuhl|3x10
sittende-bicepscurl|eldre|curl|db|Bicepscurl sittende|Seated biceps curl|Curl de bíceps sentado|Pregib za biceps u sjedenju|Bizepscurl sitzend|3x12
sittende-armhev|eldre|lateralRaise|-|Armhev sittende|Seated arm raises|Elevación de brazos sentado|Podizanje ruku u sjedenju|Armheben sitzend|2x10
sittende-rotasjon|eldre|thoracicRotation|-|Sittende rotasjon|Seated trunk rotation|Rotación de tronco sentado|Rotacija trupa u sjedenju|Rumpfrotation sitzend|2x10
stol-hamstringstøy|eldre|hamstringStretch|-|Hamstringstøy på stol|Seated chair hamstring stretch|Estiramiento de isquios en silla|Istezanje stražnje lože na stolici|Beinrückseite dehnen auf dem Stuhl|2x30s
stående-hofteabduksjon|eldre|sideLunge|-|Sidebeinløft stående med støtte|Standing hip abduction with support|Abducción de cadera de pie con apoyo|Odnoženje u stoju uz oslonac|Hüftabduktion im Stand mit Halt|3x10
stående-hofteekstensjon|eldre|birdDog|-|Bakoverløft av bein med støtte|Standing hip extension with support|Extensión de cadera de pie con apoyo|Zanoženje u stoju uz oslonac|Hüftstreckung im Stand mit Halt|3x10
stående-knebøy-kne|eldre|legCurl|-|Stående lårcurl (hæl mot sete)|Standing knee curl|Flexión de rodilla de pie|Pregib koljena u stoju|Stehender Beincurl (Ferse zum Gesäß)|3x10
stående-kneløft|eldre|highKnees|-|Kneløft stående med støtte|Standing knee raise with support|Elevación de rodilla con apoyo|Podizanje koljena uz oslonac|Knieheben im Stand mit Halt|3x10
tåhev-stol|eldre|calfRaise|-|Tåhev med stolstøtte|Calf raise with chair support|Elevación de talones con silla|Podizanje na prste uz stolicu|Wadenheben mit Stuhl|3x12
tåløft-stående|eldre|calfRaise|-|Tåløft stående|Standing toe raise|Elevación de puntas de pie|Podizanje prstiju u stoju|Zehenheben im Stand|3x12
tandemstand|eldre|singleLegRdl|-|Tandemstand (fot foran fot)|Tandem stance|Postura en tándem|Tandem stav|Tandemstand|3x30s
ettbein-støtte|eldre|singleLegRdl|-|Stå på ett bein med støtte|Single-leg stance with support|Equilibrio a una pierna con apoyo|Stajanje na jednoj nozi uz oslonac|Einbeinstand mit Halt|3x20s
tandemgang|eldre|walk|-|Tandemgang (hæl mot tå)|Tandem walk (heel to toe)|Marcha en tándem|Tandem hodanje|Tandemgang (Ferse an Zehe)|3x30s
sidegang|eldre|sideLunge|-|Sidelengs gange|Side stepping|Pasos laterales|Hodanje u stranu|Seitwärtsgehen|3x30s
baklengs-gange|eldre|walk|-|Baklengs gange|Backward walking|Caminar hacia atrás|Hodanje unatrag|Rückwärtsgehen|3x30s
klokkesteg|eldre|lunge|-|Klokkesteg (steg i alle retninger)|Clock steps|Pasos de reloj|Koraci po satu|Uhr-Schritte|3x8
lav-stepup|eldre|stepUp|-|Lav step-up med støtte|Low step-up with support|Subida a escalón bajo con apoyo|Niski step-up uz oslonac|Niedriger Step-up mit Halt|3x8
trappegang|eldre|stepUp|-|Trappegang|Stair climbing|Subir escaleras|Penjanje stepenicama|Treppensteigen|3x60s
reise-fra-gulv|eldre|lunge|-|Reise seg fra gulvet|Floor to stand transfer|Levantarse del suelo|Ustajanje s poda|Aufstehen vom Boden|3x3
løft-fra-gulv|eldre|hinge|kb|Løfte riktig fra gulvet|Safe floor lift with kettlebell|Levantar del suelo con kettlebell|Sigurno podizanje s poda|Sicheres Heben vom Boden|3x8
handlepose-bæring|eldre|walk|db|Bære handleposer|Carrying shopping bags|Llevar bolsas de compra|Nošenje vrećica|Einkaufstaschen tragen|3x30s
ballklem|eldre|curl|ball|Klem en ball (grep)|Ball squeeze|Apretar pelota|Stiskanje loptice|Ball drücken|3x15
hælskli|eldre|deadBug|-|Liggende hælskli|Supine heel slides|Deslizamiento de talón tumbado|Klizanje pete u ležanju|Fersengleiten in Rückenlage|2x10
rekkevidde|eldre|lateralRaise|-|Strekk deg frem (rekkevidde)|Functional reach|Alcance funcional|Funkcionalni doseg|Funktionelles Greifen|2x8
dobbeltoppgave-gange|eldre|walk|-|Gange med dobbeltoppgave|Dual-task walking|Caminar con doble tarea|Hodanje s dvostrukim zadatkom|Gehen mit Doppelaufgabe|3x60s
hindergange|eldre|walk|-|Gå over hindre|Obstacle walking|Caminar sobre obstáculos|Hodanje preko prepreka|Hindernisgehen|3x60s
gangintervaller|eldre|walk|-|Gangintervaller|Walking intervals|Intervalos caminando|Intervali hodanja|Gehintervalle|5x180/60
otago|eldre|walk|-|Otago-programmet (fallforebygging)|Otago exercise programme|Programa Otago|Otago program|Otago-Programm|30min
stolgym|eldre|squat|-|Stolgym|Chair exercise class|Gimnasia en silla|Vježbanje na stolici|Stuhlgymnastik|30min
stolyoga|eldre|thoracicRotation|-|Stolyoga|Chair yoga|Yoga en silla|Joga na stolici|Stuhlyoga|20min
vanngym|eldre|swim|-|Vanngymnastikk|Aqua aerobics|Aquagym|Vodena gimnastika|Wassergymnastik|45min
tai-chi|eldre|sideLunge|-|Tai chi|Tai chi|Tai chi|Tai chi|Tai-Chi|30min
seniordans|eldre|sideLunge|-|Seniordans|Seniors' dance class|Baile para mayores|Ples za starije|Seniorentanz|45min
`;

  // Instruksjon per mønster: 3 punkter på hvert språk.
  var CUES = {
    squat: [['Føttene i skulderbredde, tærne litt ut', 'Feet shoulder-width, toes slightly out', 'Pies a la anchura de hombros, puntas algo hacia fuera', 'Stopala u širini ramena, prsti malo van', 'Füße schulterbreit, Zehen leicht nach außen'],
      ['Knærne følger tærne, hælene i gulvet', 'Knees track over toes, heels down', 'Rodillas en línea con los pies, talones en el suelo', 'Koljena prate prste, pete na podu', 'Knie folgen den Zehen, Fersen am Boden'],
      ['Rett rygg og stram mage hele veien', 'Neutral spine and braced core throughout', 'Espalda neutra y abdomen firme todo el recorrido', 'Neutralna leđa i čvrst trup cijelo vrijeme', 'Neutraler Rücken, Rumpf durchgehend fest']],
    hinge: [['Vekten nær kroppen hele veien', 'Keep the weight close the whole way', 'El peso pegado al cuerpo todo el recorrido', 'Teret blizu tijela cijelo vrijeme', 'Gewicht die ganze Zeit nah am Körper'],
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
    calf: [['Hele foten i gulvet før du løfter', 'Whole foot down before you rise', 'Todo el pie en el suelo antes de subir', 'Cijelo stopalo na podu prije podizanja', 'Ganzer Fuß am Boden, bevor du hochgehst'],
      ['Løft høyt opp på stortåa og hold et sekund', 'Rise high onto the big toe and pause', 'Sube alto sobre el dedo gordo y pausa', 'Podigni se visoko na palac i zadrži', 'Hoch auf den großen Zeh und kurz halten'],
      ['Senk sakte, 2–3 sekunder', 'Lower slowly, 2–3 seconds', 'Baja despacio, 2–3 segundos', 'Spuštaj polako, 2–3 sekunde', 'Langsam absenken, 2–3 Sekunden']],
    raise: [['Lett bøy i albuen, løft til skulderhøyde', 'Slight bend in the elbow, lift to shoulder height', 'Codo algo flexionado, sube hasta la altura del hombro', 'Lagano savijen lakat, podigni do visine ramena', 'Ellbogen leicht gebeugt, bis Schulterhöhe heben'],
      ['Led med albuene, skuldrene ned fra ørene', 'Lead with the elbows, shoulders away from the ears', 'Guía con los codos, hombros lejos de las orejas', 'Vodi laktovima, ramena dalje od ušiju', 'Mit den Ellbogen führen, Schultern weg von den Ohren'],
      ['Ingen sving, senk sakte', 'No swinging, lower slowly', 'Sin balanceo, baja despacio', 'Bez zamaha, spuštaj polako', 'Kein Schwung, langsam absenken']],
    olympic: [['Stanga nær kroppen hele veien', 'Keep the bar close the whole way', 'La barra pegada al cuerpo todo el recorrido', 'Šipka blizu tijela cijelo vrijeme', 'Stange die ganze Zeit nah am Körper'],
      ['Eksplosiv strekk i hofte, knær og ankler', 'Explosive extension of hips, knees and ankles', 'Extensión explosiva de cadera, rodillas y tobillos', 'Eksplozivno opružanje kukova, koljena i gležnjeva', 'Explosive Streckung von Hüfte, Knie und Sprunggelenk'],
      ['Kom raskt under stanga og ta imot stabilt', 'Get under the bar fast and catch it stable', 'Métete rápido bajo la barra y recíbela estable', 'Brzo se spusti pod šipku i stabilno je primi', 'Schnell unter die Stange und stabil annehmen']],
    nordic: [['Rett linje fra knærne til hodet', 'Straight line from knees to head', 'Línea recta de rodillas a cabeza', 'Ravna linija od koljena do glave', 'Gerade Linie von den Knien bis zum Kopf'],
      ['Senk deg så sakte du klarer', 'Lower yourself as slowly as you can', 'Baja tan despacio como puedas', 'Spuštaj se što sporije možeš', 'So langsam wie möglich absenken'],
      ['Ta imot med hendene og skyv deg opp igjen', 'Catch yourself with the hands and push back up', 'Recíbete con las manos y empuja para subir', 'Dočekaj se rukama i odgurni natrag', 'Mit den Händen abfangen und wieder hochdrücken']],
    walk: [['Rett og avslappet holdning, blikket frem', 'Tall, relaxed posture, eyes forward', 'Postura erguida y relajada, mirada al frente', 'Uspravno i opušteno, pogled naprijed', 'Aufrecht und locker, Blick nach vorn'],
      ['Sett ned hælen og rull over foten', 'Land on the heel and roll through the foot', 'Apoya el talón y rueda sobre el pie', 'Spusti petu i prevali preko stopala', 'Auf der Ferse aufsetzen und über den Fuß abrollen'],
      ['La armene svinge naturlig', 'Let the arms swing naturally', 'Deja que los brazos se balanceen', 'Neka ruke prirodno njišu', 'Arme natürlich mitschwingen lassen']],
    yoga: [['Pust rolig og jevnt gjennom nesen', 'Breathe slowly and evenly through the nose', 'Respira lento y regular por la nariz', 'Diši polako i ravnomjerno kroz nos', 'Ruhig und gleichmäßig durch die Nase atmen'],
      ['Finn stabilitet før du går dypere', 'Find stability before going deeper', 'Busca estabilidad antes de profundizar', 'Pronađi stabilnost prije nego odeš dublje', 'Erst Stabilität finden, dann tiefer gehen'],
      ['Hold stillingen i 3–5 rolige pust', 'Hold the pose for 3–5 calm breaths', 'Mantén la postura 3–5 respiraciones', 'Zadrži položaj 3–5 mirnih udaha', 'Die Haltung 3–5 ruhige Atemzüge halten']],
    mobility: [['Rolig og kontrollert, ingen smerte', 'Slow and controlled, no pain', 'Lento y controlado, sin dolor', 'Polako i kontrolirano, bez boli', 'Langsam und kontrolliert, ohne Schmerz'],
      ['Pust ut og gå litt lenger', 'Exhale and go a little further', 'Exhala y avanza un poco más', 'Izdahni i idi malo dalje', 'Ausatmen und etwas weiter gehen'],
      ['Like mye på begge sider', 'Equal on both sides', 'Igual en ambos lados', 'Jednako s obje strane', 'Beide Seiten gleich']],
  };
  var CUE_OF = {
    squat: 'squat', squatBar: 'squat', frontSquat: 'squat', goblet: 'squat', stepUp: 'lunge', sideLunge: 'lunge', calfRaise: 'calf',
    hinge: 'hinge', rdl: 'hinge', goodMorning: 'hinge', nordic: 'nordic', lunge: 'lunge', splitSquat: 'lunge', bulgarian: 'lunge', hipThrust: 'hipThrust',
    bench: 'press', benchDb: 'press', inclineDb: 'press', pushup: 'press', ohp: 'press', dbPress: 'press', dip: 'press',
    row: 'pull', dbRow: 'pull', pullup: 'pull', facePull: 'pull', curl: 'arm', triceps: 'arm', lateralRaise: 'raise',
    plank: 'core', sidePlank: 'core', crunch: 'core', legRaise: 'core', deadBug: 'core', russianTwist: 'core', woodchop: 'core', catCow: 'mobility', birdDog: 'core', mountainClimber: 'core',
    squatJump: 'jump', boxJump: 'jump', broadJump: 'jump', jumpingJack: 'jump', burpee: 'jump', skater: 'jump', jumpRope: 'jump',
    kbSwing: 'swing', clean: 'olympic', ballSlam: 'swing',
    run: 'run', sprint: 'run', highKnees: 'run', walk: 'walk', bike: 'machine', rower: 'machine',
    guard: 'strike', jab: 'strike', cross: 'strike', hook: 'strike', uppercut: 'strike', frontKick: 'kick', roundhouse: 'kick', kneeStrike: 'kick', sprawl: 'grapple', shot: 'grapple',
    sumoDl: 'hinge', singleLegRdl: 'hinge', pushPress: 'press', thruster: 'squat', wallBall: 'squat', skiErg: 'machine', latPulldown: 'pull', seatedRow: 'pull', reverseFly: 'raise',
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
  // Noen øvelser låner bevegelsen fra et annet mønster. Da passer ikke mønsterets råd, og øvelsen får sin egen gruppe.
  var CUE_ID = { gange: 'carry', farmers: 'carry', koffertbæring: 'carry', yoke: 'carry', 'sandsekk-bæring': 'carry', 'handlepose-bæring': 'carry',
    'kabel-oppreist-roing': 'pull', 'kabel-skuldertrekk': 'isolation', 'kabel-utadrotasjon': 'isolation', 'stående-hofteabduksjon': 'isolation', 'kabel-abduksjon': 'isolation', 'kabel-adduksjon': 'isolation',
    'sittende-armhev': 'raise', rekkevidde: 'mobility', ankelpumpe: 'mobility', 'tåløft-stående': 'calf', 'sittende-tåhev': 'calf', 'eksentrisk-tåsenk': 'calf',
    'kb-markløft': 'swing', 'løft-fra-gulv': 'swing', 'markløft-manualer': 'swing', 'b-stance-rdl': 'swing', 'kabel-rdl': 'swing', 'stående-knebøy-kne': 'isolation',
    tandemstand: 'mobility', 'ettbein-støtte': 'mobility', balanse: 'mobility', balansepute: 'mobility', 'y-balanse': 'mobility', hoftefly: 'mobility', 'tai-chi': 'yoga' };
  function cues(pattern, lang, id) {
    var x = id && BY[id], g = (id && CUE_ID[id]) || (x && x.cat === 'yoga' ? 'yoga' : CUE_OF[pattern]);
    return (CUES[g] || []).map(function (c) { return c[li(lang)] || c[0]; });
  }
  // Bevegelsen for en øvelse: mønsteret, med øvelsens eget utstyr.
  function anim(pattern, eq) {
    var a = P[pattern] || P.squat; var o = {}; for (var k in a) o[k] = a[k];
    if (eq) { o.eq = eq; if (eq === 'db') o.neutral = true; }
    return o;
  }
  // Søk: uavhengig av store/små bokstaver og aksenter, alle ord må treffe (navn på alle språk, id eller kategori).
  function fold(str) { return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/đ/g, 'd'); }
  var CAT_TEXT = {}; CATS.forEach(function (c) { CAT_TEXT[c[0]] = fold(c.join(' ')); });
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
  // Smart søk: synonymer på flere språk, muskelgrupper og små skrivefeil.
  // Hver gruppe er ord som betyr det samme. Treffer et søkeord starten av et av dem, søkes det på alle.
  var SYN = [
    ['rumensk', 'romanian', 'rdl', 'stiff', 'strakbeint', 'stivbeint'],
    ['markloft', 'mark', 'deadlift', 'peso muerto', 'kreuzheben'],
    ['knebøy', 'knebay', 'kneboy', 'squat', 'sentadilla', 'kniebeuge', 'cucanj'],
    ['utfall', 'lunge', 'zancada', 'ausfallschritt', 'iskorak', 'splitt'],
    ['benkpress', 'benk', 'bench', 'press de banca', 'bankdrucken'],
    ['push-up', 'pushup', 'armhevning', 'flexion', 'liegestutz', 'sklek'],
    ['pull-up', 'pullup', 'chin-up', 'chinup', 'chins', 'dominada', 'klimmzug', 'zgib'],
    ['roing', 'row', 'remo', 'rudern', 'veslanje'],
    ['nedtrekk', 'pulldown', 'lat pull', 'jalon'],
    ['skulderpress', 'overhead press', 'military', 'ohp', 'press militar', 'schulterdrucken'],
    ['hip thrust', 'hipthrust', 'hoftehev', 'glute bridge', 'seteloft', 'broen'],
    ['tahev', 'calf raise', 'leggloft', 'elevacion de talones', 'wadenheben'],
    ['planke', 'plank', 'plancha', 'unterarmstutz'],
    ['situp', 'sit-up', 'crunch', 'mageboy', 'abdominal'],
    ['curl', 'bicepscurl', 'armboy', 'flexion de biceps'],
    ['triceps', 'trizeps', 'pushdown', 'fransk press', 'skullcrusher', 'kickback'],
    ['sving', 'swing', 'kettlebellsving'],
    ['hopp', 'jump', 'salto', 'sprung', 'skok', 'plyo', 'spenst'],
    ['loping', 'lop', 'run', 'jogg', 'correr', 'laufen', 'trcanje', 'sprint'],
    ['sykkel', 'bike', 'cycling', 'spinning', 'bicicleta', 'fahrrad', 'bicikl'],
    ['svomming', 'svom', 'swim', 'crawl', 'natacion', 'schwimmen', 'plivanje'],
    ['toy', 'toye', 'toyning', 'strekk', 'stretch', 'estiramiento', 'dehnen', 'dehnung', 'istezanje', 'mobilitet', 'mobility'],
    ['adduktor', 'adductor', 'innside lar', 'innsida lar', 'lyske', 'lysk', 'groin', 'aductor', 'adduktoren', 'copenhagen', 'sommerfugl', 'froskestrekk', 'cossack'],
    ['abduktor', 'abductor', 'utside hofte', 'utsida hofte', 'gluteus medius', 'clamshell', 'muslingen', 'monstergang'],
    ['hamstring', 'lar bakside', 'baksida lar', 'bakside lar', 'isquio', 'beinbeuger', 'nordic', 'larcurl', 'leg curl'],
    ['quadriceps', 'quad', 'lar forside', 'forsida lar', 'forside lar', 'kvadriceps', 'cuadriceps', 'beinspark', 'leg extension'],
    ['sete', 'rumpe', 'rompe', 'glute', 'gluteus', 'gesass', 'gluteo'],
    ['mage', 'kjerne', 'core', 'abs', 'buk', 'rumpf'],
    ['rygg', 'back', 'espalda', 'rucken', 'leda', 'korsrygg', 'lats', 'latissimus'],
    ['bryst', 'chest', 'pec', 'pecho', 'brust', 'prsa'],
    ['skulder', 'skuldre', 'shoulder', 'delt', 'deltoid', 'hombro', 'schulter', 'rame', 'rotator'],
    ['legg', 'legger', 'calf', 'calves', 'gemelo', 'wade', 'akilles', 'achilles'],
    ['underarm', 'grep', 'grip', 'forearm', 'antebrazo', 'unterarm'],
    ['hofteboyer', 'hip flexor', 'psoas', 'iliopsoas', 'couch stretch'],
    ['nakke', 'neck', 'cuello', 'nacken', 'vrat'],
    ['kne', 'knee', 'rodilla', 'knie', 'koljeno'],
    ['ankel', 'ankle', 'tobillo', 'sprunggelenk', 'gležanj', 'glezanj'],
    ['manual', 'manualer', 'dumbbell', 'mancuerna', 'kurzhantel', 'bucica'],
    ['stang', 'vektstang', 'barbell', 'barra', 'langhantel', 'sipka'],
    ['kabel', 'cable', 'polea', 'kabelzug', 'sajla', 'trekkapparat'],
    ['strikk', 'band', 'goma', 'elastikk', 'theraband', 'miniband'],
    ['ettbeins', 'ettbein', 'single-leg', 'single leg', 'one leg', 'unilateral', 'en pierna', 'einbeinig', 'jednonozn'],
    ['ettarms', 'ettarm', 'single-arm', 'single arm', 'one arm', 'einarmig'],
    ['kondisjon', 'cardio', 'utholdenhet', 'endurance', 'intervall', 'interval', 'hiit'],
    ['rehab', 'rehabilitering', 'skade', 'fysio', 'opptrening'],
  ].map(function (g) { return g.map(fold); });
  var SYN_OF = {}; SYN.forEach(function (g, gi) { g.forEach(function (w) { (SYN_OF[w] = SYN_OF[w] || []).push(gi); }); });
  var SYN_KEYS = Object.keys(SYN_OF);
  // Alternativer for ett søkeord: ordet selv og hele gruppen til synonymer som starter med det (minst 3 bokstaver).
  function alts(w) {
    var gs = {};
    if (w.length >= 3) SYN_KEYS.forEach(function (k) { if (k.indexOf(w) === 0 || (w.length >= 5 && w.indexOf(k) === 0 && k.length >= 4)) SYN_OF[k].forEach(function (g) { gs[g] = 1; }); });
    var out = [w];
    Object.keys(gs).forEach(function (g) { SYN[g].forEach(function (x) { if (out.indexOf(x) < 0) out.push(x); }); });
    return out;
  }
  // Én skrivefeil (bytte, mangle, ekstra eller to bokstaver i feil rekkefølge) tolereres for ord på minst 5 bokstaver.
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    var i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a[i + 1] === b[j] && a[i] === b[j + 1]) { i += 2; j += 2; continue; }
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  }
  LIST.forEach(function (x) {
    x.hayN = fold(x.names.join(' ') + ' ' + x.id);
    var pt = P[x.p] || {};
    x.hayM = fold((pt.muscles || []).slice(0, 2).map(function (m) { return (MUSCLE_NAMES[m] || [m]).join(' ') + ' ' + m; }).join(' '));
    x.hay = x.hayN + ' ' + (CAT_TEXT[x.cat] || '') + ' ' + x.hayM;
    x.toks = x.hayN.split(/[^a-z0-9]+/).filter(function (t) { return t.length >= 4; });
  });
  // Poeng for ett søkeord mot en øvelse: navnet teller mest, så synonym i navnet, så muskler og kategori, så skrivefeil.
  // Korte ord (rdl, ohp, abs) må stå først i et ord, så «rdl» ikke treffer «hurdle».
  // Synonymer må alltid stå først i et ord, så «groin» ikke treffer «ringroing».
  function atStart(h, w) { var i = h.indexOf(w); while (i >= 0) { if (i === 0 || !/[a-z0-9]/.test(h[i - 1])) return true; i = h.indexOf(w, i + 1); } return false; }
  function has(h, w) { return w.length > 3 ? h.indexOf(w) >= 0 : atStart(h, w); }
  function wordScore(x, w, al) {
    if (has(x.hayN, w)) return 4;
    for (var i = 1; i < al.length; i++) if (atStart(x.hayN, al[i])) return 3;
    if (has(x.hay, w)) return 1.5;
    for (var j = 1; j < al.length; j++) if (atStart(x.hay, al[j])) return 1.5;
    if (w.length >= 5) for (var k = 0; k < x.toks.length; k++) { var t = x.toks[k]; if (near(w, t) || (t.length > w.length && near(w, t.slice(0, w.length)))) return 1; }
    return 0;
  }
  function search(q, cat, lang) {
    var words = fold(q).split(/[\s,]+/).filter(Boolean);
    var al = words.map(alts);
    var res = [];
    LIST.forEach(function (x) {
      if (cat && x.cat !== cat) return;
      var sc = 0;
      for (var i = 0; i < words.length; i++) { var s1 = wordScore(x, words[i], al[i]); if (!s1) return; sc += s1; }
      res.push([x, sc]);
    });
    // Navnet som starter med søket først, så høyest poeng, så alfabetisk.
    var first = function (x) { var n = fold(name(x, lang)); return words.length && n.indexOf(words[0]) === 0 ? 0 : 1; };
    return res.sort(function (a, b) { return first(a[0]) - first(b[0]) || b[1] - a[1] || name(a[0], lang).localeCompare(name(b[0], lang)); }).map(function (r) { return r[0]; });
  }
  function patternList() { return Object.keys(P); }

  // Illustrasjoner fra Open Exercises Dataset (Laurent Wu, CC BY 4.0), nedskalert til 384 px.
  // Nøkkel: vår id. Verdi: filnavn i media/ex/ uten .webp.
  var MEDIA = {"knebøy":"bodyweight-squat","knebøy-stang":"barbell-back-squat","frontbøy":"barbell-front-squat","goblet":"dumbbell-goblet-squat","sumo":"dumbbell-sumo-squat","markløft":"barbell-deadlift","rdl":"barbell-romanian-deadlift","rdl-manualer":"dumbbell-romanian-deadlift","goodmorning":"barbell-good-morning","utfall-bak":"reverse-lunge","utfall-gående":"walking-lunge","splitt":"split-squat","bulgarsk":"bulgarian-split-squat","sideutfall":"lateral-lunge","stepup":"step-up","hoftehev":"glute-bridge","hipthrust":"barbell-hip-thrust","tåhev":"bodyweight-standing-calf-raise","tåhev-manualer":"dumbbell-standing-calf-raise","nordic":"nordic-hamstring-curl","benkpress":"barbell-bench-press","benkpress-manualer":"dumbbell-bench-press","skråbenk":"dumbbell-incline-bench-press","pushup":"push-up","skulderpress":"barbell-overhead-press","skulderpress-manualer":"dumbbell-shoulder-press","roing":"barbell-bent-over-row","roing-manualer":"dumbbell-single-arm-row","pullup":"pull-up","chinup":"chin-up","dips":"chest-dip","curl":"dumbbell-curl","hammercurl":"dumbbell-hammer-curl","triceps":"dumbbell-overhead-triceps-extension","sidehev":"dumbbell-lateral-raise","facepull":"cable-face-pull","planke":"plank","sideplanke":"side-plank","situp":"crunch","beinhev":"lying-leg-raise","deadbug":"dead-bug","russisk":"russian-twist","vedhugger":"dumbbell-woodchop","birddog":"bird-dog","fjellklatrer":"mountain-climber","knebøyhopp":"jump-squat","kassehopp":"box-jump","lengdehopp":"broad-jump","burpee":"burpee","kettlebellsving":"kettlebell-swing","frivending":"barbell-power-clean","ballslam":"medicine-ball-slam","skøyteløper":"skater-hop","hoppetau":"jump-rope","spretthopp":"jumping-jack","4x4":"running","4x4-sykkel":"stationary-bike","4x4-ro":"rowing-machine","30-15":"running","15-15":"running","45-15":"running","tabata-sykkel":"stationary-bike","6x1000":"running","10x400":"running","5x5min":"running","3x10min":"running","pyramide":"running","sprint":"sprint","bakkeløp":"sprint","wingate":"stationary-bike","emom-burpee":"burpee","fartlek":"running","rolig-løp":"running","langtur":"running","sykkel":"stationary-bike","romaskin":"rowing-machine","gange":"dumbbell-farmers-walk","høye-knær":"high-knee","jab":"shadowboxing","cross":"shadowboxing","jab-cross":"shadowboxing","hook":"shadowboxing-hook","hamstringstøy":"standing-hamstring-stretch","hoftebøyer":"kneeling-hip-flexor-stretch","beinsving":"front-to-back-leg-swing","katt-ku":"cat-cow","verdens-beste":"worlds-greatest-stretch","thorax":"quadruped-thoracic-rotation","markløft-sumo":"barbell-sumo-deadlift","trapbar":"trap-bar-deadlift","pauseknebøy":"barbell-pause-squat","kasseknebøy":"barbell-box-squat","smal-benk":"barbell-close-grip-bench-press","skråbenk-stang":"barbell-incline-bench-press","push-press":"barbell-push-press","arnold":"dumbbell-arnold-press","nedtrekk":"lat-pulldown","sittende-roing":"cable-seated-row","beinspark":"leg-extension","lårcurl":"lying-leg-curl","flies":"dumbbell-fly","fransk-press":"barbell-lying-triceps-extension","pushdown":"cable-triceps-pushdown","omvendt-flies":"dumbbell-reverse-fly","ettbein-rdl":"bodyweight-single-leg-deadlift","farmers":"dumbbell-farmers-walk","hengende-beinhev":"hanging-leg-raise","rollout":"ab-wheel-rollout","pallof":"cable-pallof-press","superman":"superman","thruster":"barbell-thruster","wallball":"medicine-ball-squat-throw-to-wall","skierg":"ski-erg","slede":"sled-push","tærne-stang":"toes-to-bar","sandsekk-utfall":"sandbag-walking-lunge","burpee-lengde":"burpee-broad-jump","hyrox-sim":"running","fran":"barbell-thruster","cindy":"pull-up","emom-sving":"kettlebell-swing","double-unders":"jump-rope-double-under","maratonfart":"running","progressiv":"running","tempoløp":"running","stigningsløp":"sprint","a-skip":"a-skip","brick":"stationary-bike","sykkel-terskel":"stationary-bike","crawl":"swimming","svømmeintervall":"swimming","rotasjonskast":"medicine-ball-rotational-throw","pistol":"pistol-squat","veggsitt":"wall-sit","sissy":"sissy-squat","cossack":"cossack-squat","kryssutfall":"curtsy-lunge","utfall-frem":"forward-lunge","utfall-stang":"barbell-forward-lunge","utfall-manualer":"dumbbell-forward-lunge","bulgarsk-manualer":"dumbbell-bulgarian-split-squat","splitt-manualer":"dumbbell-split-squat","stepup-manualer":"dumbbell-step-up","stepup-side":"lateral-step-up","step-down":"single-leg-step-down","ettbein-hoftehev":"single-leg-glute-bridge","froskehev":"frog-pump","hipthrust-manual":"dumbbell-hip-thrust","donkey-kick":"donkey-kick","brannhydrant":"fire-hydrant","muslingen":"band-clamshell","sidebeinløft":"side-lying-hip-abduction","monstergang":"band-monster-walk","sidegang-strikk":"band-lateral-walk","tåhev-sittende":"seated-calf-raise","tåhev-ettbein":"single-leg-calf-raise","tibialis":"tibialis-raise","kb-markløft":"kettlebell-deadlift","strakbeint":"barbell-stiff-leg-deadlift","glute-ham":"glute-ham-raise","hamstring-ball":"stability-ball-hamstring-curl","omvendt-nordic":"reverse-nordic-curl","landmine-knebøy":"barbell-landmine-squat","kb-goblet":"kettlebell-goblet-squat","pushup-knær":"kneeling-push-up","pushup-skrå":"incline-push-up","pushup-føtter":"decline-push-up","diamant":"diamond-push-up","bred-pushup":"wide-grip-push-up","pike-pushup":"pike-push-up","benkdips":"bench-dip","benk-nedover":"barbell-decline-bench-press","gulvpress":"dumbbell-floor-press","pullover":"dumbbell-pullover","omvendt-roing":"inverted-row","negativ-pullup":"negative-pull-up","pullup-strikk":"band-assisted-pull-up","pullup-nøytral":"neutral-grip-pull-up","brystliggende-roing":"dumbbell-incline-row","kb-roing":"kettlebell-single-arm-row","renegade":"dumbbell-renegade-row","skuldertrekk":"dumbbell-shrug","frontløft":"dumbbell-front-raise","oppreist-roing":"barbell-upright-row","y-hev":"dumbbell-incline-y-raise","landmine-press":"barbell-landmine-press","kb-press":"kettlebell-double-overhead-press","konsentrasjonscurl":"dumbbell-concentration-curl","stangcurl":"barbell-curl","scottcurl":"barbell-preacher-curl","skråcurl":"dumbbell-incline-curl","reverscurl":"barbell-reverse-curl","håndleddscurl":"dumbbell-wrist-curl","triceps-kickback":"dumbbell-triceps-kickback","ettarms-skulderpress":"dumbbell-single-arm-shoulder-press","planke-skulderklapp":"plank-shoulder-tap","høy-planke":"high-plank","planke-opp-ned":"plank-up-down","hollow":"hollow-body-hold","v-up":"v-up","sykkelcrunch":"bicycle-crunch","situp-full":"sit-up","omvendt-crunch":"reverse-crunch","saksespark":"flutter-kick","sideplanke-hev":"side-plank-dip","koffertbæring":"kettlebell-suitcase-carry","landmine-rotasjon":"barbell-landmine-rotation","dragon-flag":"dragon-flag","l-sitt":"l-sit","hengende-knehev":"hanging-knee-raise","bjørnegang":"bear-crawl","bjørnehold":"bear-plank","røre-gryta":"stability-ball-stir-the-pot","vindusvisker":"hanging-windshield-wiper","rygghev":"floor-back-extension","hælberøring":"alternating-heel-touch","sideplanke-rot":"side-plank-rotation","kb-halo":"kettlebell-halo","splitthopp":"jumping-lunge","knehopp":"tuck-jump","dybdehopp":"depth-jump","ettbeinshopp":"single-leg-hop","tresteg":"bounding","spenst":"bounding","sidehopp":"lateral-line-hop","pogo":"pogo-jump","klapp-pushup":"clap-push-up","brystkast":"medicine-ball-chest-pass","kast-bakover":"medicine-ball-overhead-backward-throw","rotasjonskast-vegg":"medicine-ball-rotational-throw","power-clean":"barbell-power-clean","hang-clean":"barbell-hang-clean","rykk":"barbell-snatch","power-snatch":"barbell-power-snatch","støt":"barbell-split-jerk","frivending-støt":"barbell-clean-and-jerk","kb-rykk":"kettlebell-single-arm-snatch","kb-clean":"kettlebell-double-clean","manual-rykk":"dumbbell-single-arm-snatch","amerikansk-sving":"kettlebell-american-swing","ettarms-sving":"kettlebell-single-arm-swing","medisinball-slam-rot":"medicine-ball-rotational-slam","8x3min":"running","4x8min":"running","20x200":"running","8x800":"running","3x3km":"running","40-20":"running","10-20-30":"running","4x4-skierg":"ski-erg","4x4-bakke":"running","30-15-sykkel":"stationary-bike","5x500-ro":"rowing-machine","8x250-ro":"rowing-machine","tabata-skierg":"ski-erg","hoppetau-intervall":"jump-rope","airbike":"stationary-bike","trappeløp":"stair-running","pendelløp":"shuttle-run","beep-test":"sprint","yoyo":"sprint","6x60":"sprint","flygende-30":"sprint","svømmesprint":"swimming","emom-thruster":"barbell-thruster","2000-ro-test":"rowing-machine","cooper":"running","sone2-løp":"running","sone2-sykkel":"stationary-bike","restitusjonsjogg":"running","rask-gange":"walking","fjelltur":"walking","stavgang":"walking","rucking":"walking","mølle-gange":"treadmill-incline-walk","trappemaskin":"stair-climber","crosstrainer":"elliptical","spinning":"stationary-bike","rolig-svømming":"swimming","langrenn-klassisk":"ski-erg","langrenn-skøyting":"ski-erg","rulleski":"ski-erg","randonee":"walking","truger":"walking","kajakk":"rowing-machine","roing-vann":"rowing-machine","sup":"rowing-machine","terrengsykkel":"stationary-bike","landevei":"stationary-bike","sykkel-hverdag":"stationary-bike","orientering":"running","terrengløp":"running","jab-jab-cross":"shadowboxing","jab-cross-hook":"shadowboxing-hook","kroppshook":"shadowboxing-hook","kroppsjab":"shadowboxing","skyggeboksing":"shadowboxing","boksetrening":"shadowboxing","benkpress-pause":"barbell-pause-bench-press","spoto":"barbell-spoto-press","markløft-forhøyning":"barbell-deficit-deadlift","rack-pull":"barbell-rack-pull","markløft-pause":"barbell-pause-deadlift","markløft-rykkgrep":"barbell-snatch-grip-deadlift","tempoknebøy":"barbell-back-squat","zercher":"barbell-zercher-squat","sittende-skulderpress":"dumbbell-seated-shoulder-press","z-press":"barbell-z-press","vektet-dips":"weighted-chest-dip","vektet-pullup":"weighted-pull-up","pendlay":"barbell-pendlay-row","t-bar":"barbell-t-bar-row","seal-row":"barbell-seal-row","skråbenk-manual-tung":"dumbbell-incline-bench-press","benk-1rm":"barbell-bench-press","dekkvelt":"tire-flip","yoke":"walking","sandsekk-bæring":"sandbag-bear-hug-carry","sandsekk-skulder":"sandbag-shouldering","sledetrekk":"sled-pull","slede-baklengs":"backward-sled-drag","tauklatring":"rope-climb","battle-ropes":"battle-rope-alternating-wave","muscle-up":"muscle-up","ringdips":"ring-dip","ringroing":"ring-row","kipping":"kipping-pull-up","hspu":"handstand-push-up","overhead-squat":"barbell-overhead-squat","cluster":"barbell-thruster","devil-press":"dumbbell-devil-press","thruster-manualer":"dumbbell-thruster","kassehopp-over":"box-jump","burpee-over-stang":"burpee","hyrox-ro":"rowing-machine","hyrox-ski":"ski-erg","hyrox-løp":"running","helen":"running","golfrunde":"walking","golf-9":"walking","ryggsvømming":"swimming","brystsvømming":"swimming","flytebrett":"swimming","pullbuoy":"swimming","svømmeteknikk":"swimming","åpent-vann":"swimming","css":"swimming","hælspark":"butt-kick","karioka":"carioca","løpsskolering":"a-skip","lange-bakker":"running","dobbel-terskel":"running","konkurranse":"running","5km":"running","10km":"running","halvmaraton":"running","maraton":"running","sykkel-vo2":"stationary-bike","sweetspot":"stationary-bike","kadens":"stationary-bike","sykkel-ftp":"stationary-bike","staking":"ski-erg","skiskyting":"ski-erg","triatlon":"swimming","defensivt-glid":"lateral-shuffle","nedovervendt-hund":"downward-facing-dog","oppovervendt-hund":"upward-facing-dog","barnestilling":"childs-pose","duen":"pigeon-pose","broen":"glute-bridge","båten":"v-sit","fremoverbøy":"standing-toe-touch-stretch","sittende-fremoverbøy":"seated-hamstring-stretch","liggende-vri":"lying-spinal-twist","sommerfugl":"butterfly-stretch","froskestrekk":"rocking-frog-stretch","sidebeinserie":"side-lying-hip-abduction","quadstrekk":"standing-quad-stretch","leggstrekk":"standing-calf-stretch","setestrekk":"lying-figure-four-stretch","brystrekk":"doorway-chest-stretch","latstrekk":"kneeling-lat-stretch","nakkestrekk":"lateral-neck-stretch","tricepsstrekk":"overhead-triceps-stretch","adduktorstrekk":"side-lying-adductor-stretch","90-90":"90-90-hip-switch","ankelmobilitet":"knee-to-wall-ankle-mobilization","armsirkler":"arm-circle","strikk-skulderdrei":"band-shoulder-pass-through","hoftesirkler":"hip-circle","inchworm":"inchworm","dyp-knebøy":"deep-squat-hold","kneløft-gange":"walking-knee-hug","frankenstein":"frankenstein-walk","utfall-rotasjon":"lunge-with-twist","nedjogg":"running","cars":"shoulder-car","jefferson":"barbell-jefferson-curl","couch-stretch":"couch-stretch","bekkenvipp":"supine-pelvic-tilt","thorax-skumrulle":"foam-roller-upper-back-roll","copenhagen":"copenhagen-plank","utadrotasjon":"band-external-rotation","innadrotasjon":"band-internal-rotation","pull-apart":"band-pull-apart","ytw":"prone-y-t-w-raise","skulderblad-pushup":"scapular-push-up","skulderblad-pullup":"scapular-pull-up","dødheng":"dead-hang","spansk-knebøy":"band-spanish-squat","tke":"band-terminal-knee-extension","balanse":"single-leg-balance","balansepute":"balance-board-stand","mcgill":"mcgill-curl-up","ankelalfabet":"ankle-circle","håndleddsrotasjon":"dumbbell-single-arm-forearm-rotation","nakke-isometri":"isometric-neck-press","hakeinntrekk":"chin-tuck","sideplanke-beinløft":"side-plank-hip-abduction","rehab-sykkel":"stationary-bike","gå-jogg":"running","sit-to-stand":"sit-to-stand","hælgang":"walking","håndstående-vegg":"handstand","håndstående-fri":"handstand","håndstående-gang":"handstand","planche-lean":"planche-lean","front-lever":"front-lever","back-lever":"back-lever","bueskytter-pushup":"archer-push-up","bueskytter-pullup":"archer-pull-up","ettarms-pushup":"single-arm-push-up","pseudo-planche":"pseudo-planche-push-up","skin-the-cat":"skin-the-cat","ringstøtte":"ring-support-hold","krabbegang":"crab-walk","pullup-hold":"flexed-arm-hang","beinpress":"leg-press","hack-maskin":"hack-squat","smith-knebøy":"smith-machine-squat","smith-benk":"smith-machine-bench-press","brystpress-maskin":"machine-chest-press","pec-deck":"pec-deck-fly","kabelflies":"cable-high-to-low-fly","kabelflies-lav":"cable-low-to-high-fly","skulderpress-maskin":"machine-shoulder-press","kabel-sidehev":"cable-lateral-raise","omvendt-pec-deck":"reverse-pec-deck-fly","nedtrekk-smal":"neutral-grip-lat-pulldown","nedtrekk-strak":"cable-straight-arm-pulldown","assistert-pullup":"assisted-pull-up","roing-maskin":"machine-seated-row","kabelroing-ettarm":"cable-seated-single-arm-row","kabelcurl":"cable-curl","tau-pushdown":"cable-rope-triceps-pushdown","kabel-triceps":"cable-overhead-triceps-extension","kabelcrunch":"cable-kneeling-crunch","pull-through":"cable-pull-through","kabel-kickback":"cable-glute-kickback","abduktor":"machine-hip-abduction","adduktor":"machine-hip-adduction","sittende-lårcurl":"seated-leg-curl","tåhev-maskin":"machine-standing-calf-raise","rygghev-45":"back-extension","dipsmaskin":"machine-triceps-dip","magemaskin":"machine-crunch","belt-squat":"belt-squat","tredemølle":"treadmill-running","kabel-facepull":"cable-face-pull","kabel-pallof":"cable-pallof-press","beinpress-ettbein":"single-leg-press","tabata":"burpee","amrap":"burpee","hiit-sirkel":"burpee","sirkeltrening":"burpee","kroppsvektsirkel":"burpee","chipper":"burpee","rundeboksing":"shadowboxing","guard":"shadowboxing","mitts":"shadowboxing","skøyteknebøy":"shrimp-squat","knebøy-hopp-pause":"bodyweight-squat","hekkehopp":"tuck-jump","safety-bar":"barbell-back-squat","knebøy-1rm":"barbell-back-squat","mark-1rm":"barbell-deadlift","styrkeøkt-helkropp":"barbell-back-squat","atlasstein":"sandbag-shouldering","log-press":"barbell-overhead-press","man-maker":"dumbbell-devil-press","murph":"pull-up","grace":"barbell-clean-and-jerk","dt":"barbell-deadlift","karen":"medicine-ball-squat-throw-to-wall","crossfit-klasse":"barbell-thruster","hyrox-økt":"sled-push","badminton-fot":"lateral-shuffle","splitt-steg":"lateral-shuffle","5-10-5":"shuttle-run","t-test":"lateral-shuffle","stige":"quick-feet","reaksjonsstart":"sprint","kjegleslalåm":"sprint","gjentatte-sprinter":"sprint","spiderman":"runners-lunge-stretch","skumrulle":"foam-roller-quad-roll","oppvarming":"jumping-jack","eksentrisk-tåsenk":"single-leg-calf-raise","iso-beinspark":"leg-extension","knebøy-boks":"sit-to-stand","calisthenics":"pull-up","kabel-vedhugger":"cable-high-to-low-woodchop","brystpress-skrå-maskin":"machine-incline-chest-press","brystpress-plater":"machine-chest-press","kabelcrossover":"cable-standing-chest-fly","dips-assistert":"assisted-chest-dip","smith-skulderpress":"smith-machine-seated-shoulder-press","kabel-frontløft":"cable-front-raise","kabel-y-hev":"cable-y-raise","kabel-oppreist-roing":"cable-upright-row","kabel-skuldertrekk":"cable-shrug","nedtrekk-bred":"lat-pulldown","nedtrekk-underhånd":"reverse-grip-lat-pulldown","nedtrekk-ettarm":"cable-single-arm-lat-pulldown","nedtrekk-plater":"machine-lat-pulldown","roing-plater":"machine-seated-row","roing-brystsupport":"machine-seated-row","t-bar-maskin":"machine-t-bar-row","kabelroing-bred":"cable-seated-wide-grip-row","høy-kabelroing":"cable-seated-high-row","pullover-maskin":"machine-pullover","biceps-maskin":"machine-biceps-curl","kabel-hammercurl":"cable-hammer-curl","kabel-scottcurl":"cable-preacher-curl","bayesian-curl":"cable-bayesian-curl","triceps-maskin":"machine-triceps-extension","ettarms-pushdown":"cable-single-arm-triceps-pushdown","kabel-kryss-triceps":"cable-cross-body-triceps-extension","hipthrust-maskin":"machine-hip-thrust","glute-kickback-maskin":"machine-glute-kickback","pendulum-knebøy":"pendulum-squat","v-squat":"hack-squat","beinpress-bred":"wide-stance-leg-press","beinpress-tåhev":"leg-press-calf-raise","beinspark-ettbein":"single-leg-extension","smith-hipthrust":"smith-machine-hip-thrust","smith-roing":"smith-machine-bent-over-row","smith-skråbenk":"smith-machine-incline-bench-press","smith-tåhev":"smith-machine-standing-calf-raise","rotasjonsmaskin":"machine-seated-torso-rotation","beinhev-stativ":"captains-chair-leg-raise","kabel-abduksjon":"cable-hip-abduction","kabel-adduksjon":"cable-hip-adduction","kabel-utadrotasjon":"cable-standing-shoulder-external-rotation","kurvet-mølle":"treadmill-running","knebøy-manualer":"dumbbell-squat","markløft-manualer":"dumbbell-deadlift","b-stance-rdl":"dumbbell-kickstand-deadlift","kb-utfall":"kettlebell-reverse-lunge","reverse-hyper":"reverse-hyperextension","sumo-knebøy-stang":"barbell-sumo-squat","skråbenk-flies":"dumbbell-incline-fly","benk-nøytral":"dumbbell-neutral-grip-bench-press","sittende-sidehev":"dumbbell-seated-lateral-raise","spidercurl":"dumbbell-spider-curl","zottman":"dumbbell-zottman-curl","ez-curl":"ez-bar-curl","jm-press":"barbell-jm-press","tate-press":"dumbbell-tate-press","kb-bottoms-up":"kettlebell-bottoms-up-press","meadows":"barbell-single-arm-landmine-row","kroc-roing":"dumbbell-single-arm-row","yates-roing":"barbell-reverse-grip-bent-over-row","landmine-roing":"barbell-single-arm-landmine-row","tgu":"kettlebell-turkish-get-up","kb-vindmølle":"kettlebell-windmill","hollow-rock":"hollow-body-rock","pallof-overhead":"band-overhead-pallof-press","trapbar-hopp":"trap-bar-jump","hang-power-clean":"barbell-hang-power-clean","clean-blokk":"barbell-clean","clean-pull":"barbell-clean-pull","rykk-pull":"barbell-snatch-pull","hang-snatch":"barbell-hang-snatch","push-jerk":"barbell-push-jerk","cmj":"jump-squat","knebøyhopp-manualer":"dumbbell-jump-squat","rsi-test":"pogo-jump","ettbein-kassehopp":"single-leg-box-jump","sideveis-kassehopp":"lateral-box-jump","skøytehopp-stopp":"skater-hop","ettbein-lengdehopp":"single-leg-hop","kast-fremover":"medicine-ball-overhead-throw","kabel-rotasjonskraft":"cable-torso-rotation","akselerasjon-10m":"sprint","fallstart":"sprint","kurvesprint":"sprint","test-505":"shuttle-run","speil-drill":"lateral-shuffle","veggdrill":"wall-high-knee","iso-splitt":"split-squat","eksentrisk-knebøy":"barbell-back-squat","vbt-knebøy":"barbell-back-squat","grep-hang-vekt":"dead-hang","tempo-utholdenhet":"running","gjentatt-sprint-retning":"shuttle-run","stol-reis":"sit-to-stand","stoltest-30s":"sit-to-stand","gangtest-6min":"walking","ankelpumpe":"ankle-pump","vegg-pushup":"wall-push-up","sittende-roing-strikk":"band-seated-row","stol-skulderpress":"dumbbell-seated-shoulder-press","sittende-bicepscurl":"dumbbell-seated-curl","sittende-armhev":"dumbbell-seated-lateral-raise","sittende-rotasjon":"seated-spine-twist","stående-hofteabduksjon":"standing-hip-abduction","stående-knebøy-kne":"bodyweight-standing-leg-curl","tåhev-stol":"bodyweight-standing-calf-raise","tåløft-stående":"tibialis-raise","ettbein-støtte":"single-leg-balance","lav-stepup":"step-up","trappegang":"stair-climbing","løft-fra-gulv":"kettlebell-deadlift","handlepose-bæring":"dumbbell-farmers-walk","hælskli":"heel-slide","dobbeltoppgave-gange":"walking","gangintervaller":"walking"};
  var MEDIA_CREDIT = { name: 'Open Exercises Dataset', author: 'Laurent Wu', url: 'https://github.com/laurentwu/open-exercises-dataset', license: 'CC BY 4.0', licenseUrl: 'https://creativecommons.org/licenses/by/4.0/' };
  var MEDIA_META = {"90-90-hip-switch":[16,288,0],"a-skip":[16,288,1],"ab-wheel-rollout":[16,288,0],"alternating-heel-touch":[16,288,0],"ankle-circle":[16,288,1],"ankle-pump":[16,288,0],"archer-pull-up":[16,288,0],"archer-push-up":[16,288,0],"arm-circle":[16,288,1],"assisted-chest-dip":[16,288,0],"assisted-pull-up":[16,288,0],"back-extension":[16,288,0],"back-lever":[16,288,0],"backward-sled-drag":[16,289,0],"balance-board-stand":[16,288,0],"band-assisted-pull-up":[16,288,0],"band-clamshell":[16,288,0],"band-external-rotation":[16,285,0],"band-internal-rotation":[16,288,0],"band-lateral-walk":[16,288,1],"band-monster-walk":[24,288,1],"band-overhead-pallof-press":[16,288,0],"band-pull-apart":[16,288,0],"band-seated-row":[16,288,0],"band-shoulder-pass-through":[16,288,0],"band-spanish-squat":[16,288,0],"band-terminal-knee-extension":[16,285,0],"barbell-back-squat":[16,288,0],"barbell-bench-press":[16,288,0],"barbell-bent-over-row":[16,288,0],"barbell-box-squat":[16,288,0],"barbell-clean":[16,288,0],"barbell-clean-and-jerk":[16,288,0],"barbell-clean-pull":[16,288,0],"barbell-close-grip-bench-press":[16,288,0],"barbell-curl":[16,288,0],"barbell-deadlift":[16,288,0],"barbell-decline-bench-press":[16,288,0],"barbell-deficit-deadlift":[16,288,0],"barbell-forward-lunge":[16,288,0],"barbell-front-squat":[16,288,0],"barbell-good-morning":[16,288,0],"barbell-hang-clean":[16,288,0],"barbell-hang-power-clean":[16,288,0],"barbell-hang-snatch":[16,288,0],"barbell-hip-thrust":[16,288,0],"barbell-incline-bench-press":[16,288,0],"barbell-jefferson-curl":[16,288,0],"barbell-jm-press":[16,288,0],"barbell-landmine-press":[16,288,0],"barbell-landmine-rotation":[16,288,0],"barbell-landmine-squat":[16,288,0],"barbell-lying-triceps-extension":[16,288,0],"barbell-overhead-press":[16,288,0],"barbell-overhead-squat":[16,288,0],"barbell-pause-bench-press":[16,288,0],"barbell-pause-deadlift":[16,422,0],"barbell-pause-squat":[16,288,0],"barbell-pendlay-row":[16,288,0],"barbell-power-clean":[16,288,0],"barbell-power-snatch":[16,288,0],"barbell-preacher-curl":[16,288,0],"barbell-push-jerk":[16,288,0],"barbell-push-press":[16,286,0],"barbell-rack-pull":[16,288,0],"barbell-reverse-curl":[24,288,0],"barbell-reverse-grip-bent-over-row":[16,288,0],"barbell-romanian-deadlift":[16,288,0],"barbell-seal-row":[12,384,0],"barbell-single-arm-landmine-row":[16,288,0],"barbell-snatch":[16,288,0],"barbell-snatch-grip-deadlift":[16,288,0],"barbell-snatch-pull":[16,288,0],"barbell-split-jerk":[16,288,0],"barbell-spoto-press":[16,288,0],"barbell-stiff-leg-deadlift":[16,288,0],"barbell-sumo-deadlift":[16,288,0],"barbell-sumo-squat":[16,288,0],"barbell-t-bar-row":[16,288,0],"barbell-thruster":[16,288,0],"barbell-upright-row":[16,288,0],"barbell-z-press":[16,288,0],"barbell-zercher-squat":[16,288,0],"battle-rope-alternating-wave":[16,288,1],"bear-crawl":[16,288,1],"bear-plank":[16,288,0],"belt-squat":[16,288,0],"bench-dip":[16,288,0],"bicycle-crunch":[16,288,1],"bird-dog":[16,288,0],"bodyweight-single-leg-deadlift":[16,288,0],"bodyweight-squat":[16,288,0],"bodyweight-standing-calf-raise":[16,288,0],"bodyweight-standing-leg-curl":[16,288,0],"bounding":[24,288,1],"box-jump":[16,288,0],"broad-jump":[16,288,0],"bulgarian-split-squat":[16,288,0],"burpee":[16,288,0],"burpee-broad-jump":[16,288,0],"butt-kick":[16,288,1],"butterfly-stretch":[16,288,0],"cable-bayesian-curl":[16,288,0],"cable-cross-body-triceps-extension":[16,284,0],"cable-curl":[16,288,0],"cable-face-pull":[16,288,0],"cable-front-raise":[16,288,0],"cable-glute-kickback":[16,288,0],"cable-hammer-curl":[16,288,0],"cable-high-to-low-fly":[16,288,0],"cable-high-to-low-woodchop":[16,288,0],"cable-hip-abduction":[16,288,0],"cable-hip-adduction":[16,288,0],"cable-kneeling-crunch":[16,288,0],"cable-lateral-raise":[16,288,0],"cable-low-to-high-fly":[16,288,0],"cable-overhead-triceps-extension":[16,288,0],"cable-pallof-press":[16,288,0],"cable-preacher-curl":[16,288,0],"cable-pull-through":[16,288,0],"cable-rope-triceps-pushdown":[16,288,0],"cable-seated-high-row":[16,288,0],"cable-seated-row":[16,288,0],"cable-seated-single-arm-row":[16,288,0],"cable-seated-wide-grip-row":[16,288,0],"cable-shrug":[16,288,0],"cable-single-arm-lat-pulldown":[16,288,0],"cable-single-arm-triceps-pushdown":[16,288,0],"cable-standing-chest-fly":[16,288,0],"cable-standing-shoulder-external-rotation":[16,414,0],"cable-straight-arm-pulldown":[16,288,0],"cable-torso-rotation":[16,288,0],"cable-triceps-pushdown":[16,288,0],"cable-upright-row":[16,288,0],"cable-y-raise":[16,288,0],"captains-chair-leg-raise":[16,288,0],"carioca":[16,288,1],"cat-cow":[16,288,0],"chest-dip":[16,288,0],"childs-pose":[16,288,0],"chin-tuck":[16,288,0],"chin-up":[16,288,0],"clap-push-up":[16,288,0],"copenhagen-plank":[16,288,0],"cossack-squat":[16,288,0],"couch-stretch":[16,288,0],"crab-walk":[19,288,1],"crunch":[16,288,0],"curtsy-lunge":[16,288,0],"dead-bug":[16,286,0],"dead-hang":[16,288,0],"decline-push-up":[16,288,0],"deep-squat-hold":[16,288,0],"depth-jump":[16,288,0],"diamond-push-up":[16,288,0],"donkey-kick":[16,288,0],"doorway-chest-stretch":[16,288,0],"downward-facing-dog":[16,288,0],"dragon-flag":[16,426,0],"dumbbell-arnold-press":[16,288,0],"dumbbell-bench-press":[16,288,0],"dumbbell-bulgarian-split-squat":[16,288,0],"dumbbell-concentration-curl":[16,288,0],"dumbbell-curl":[16,288,0],"dumbbell-deadlift":[16,288,0],"dumbbell-devil-press":[16,288,0],"dumbbell-farmers-walk":[16,288,1],"dumbbell-floor-press":[16,288,0],"dumbbell-fly":[16,288,0],"dumbbell-forward-lunge":[16,288,0],"dumbbell-front-raise":[16,288,0],"dumbbell-goblet-squat":[16,288,0],"dumbbell-hammer-curl":[16,288,0],"dumbbell-hip-thrust":[16,288,0],"dumbbell-incline-bench-press":[16,288,0],"dumbbell-incline-curl":[16,288,0],"dumbbell-incline-fly":[16,288,0],"dumbbell-incline-row":[16,288,0],"dumbbell-incline-y-raise":[16,288,0],"dumbbell-jump-squat":[16,288,0],"dumbbell-kickstand-deadlift":[16,288,0],"dumbbell-lateral-raise":[16,288,0],"dumbbell-neutral-grip-bench-press":[16,288,0],"dumbbell-overhead-triceps-extension":[16,288,0],"dumbbell-pullover":[16,288,0],"dumbbell-renegade-row":[16,288,0],"dumbbell-reverse-fly":[16,288,0],"dumbbell-romanian-deadlift":[16,288,0],"dumbbell-seated-curl":[16,288,0],"dumbbell-seated-lateral-raise":[16,288,0],"dumbbell-seated-shoulder-press":[16,288,0],"dumbbell-shoulder-press":[16,288,0],"dumbbell-shrug":[16,288,0],"dumbbell-single-arm-forearm-rotation":[12,384,0],"dumbbell-single-arm-row":[16,288,0],"dumbbell-single-arm-shoulder-press":[16,288,0],"dumbbell-single-arm-snatch":[16,288,0],"dumbbell-spider-curl":[16,288,0],"dumbbell-split-squat":[16,288,0],"dumbbell-squat":[16,288,0],"dumbbell-standing-calf-raise":[16,288,0],"dumbbell-step-up":[16,288,0],"dumbbell-sumo-squat":[16,288,0],"dumbbell-tate-press":[16,288,0],"dumbbell-thruster":[16,288,0],"dumbbell-triceps-kickback":[16,288,0],"dumbbell-woodchop":[16,286,0],"dumbbell-wrist-curl":[24,288,0],"dumbbell-zottman-curl":[16,288,0],"elliptical":[18,288,1],"ez-bar-curl":[16,288,0],"fire-hydrant":[16,288,0],"flexed-arm-hang":[16,254,0],"floor-back-extension":[16,288,0],"flutter-kick":[16,288,1],"foam-roller-quad-roll":[16,288,0],"foam-roller-upper-back-roll":[16,288,0],"forward-lunge":[16,288,0],"frankenstein-walk":[16,288,1],"frog-pump":[16,288,0],"front-lever":[16,288,0],"front-to-back-leg-swing":[16,289,0],"glute-bridge":[16,288,0],"glute-ham-raise":[16,288,0],"hack-squat":[16,288,0],"handstand":[16,288,0],"handstand-push-up":[16,288,0],"hanging-knee-raise":[16,288,0],"hanging-leg-raise":[16,288,0],"hanging-windshield-wiper":[16,288,0],"heel-slide":[16,288,0],"high-knee":[16,288,1],"high-plank":[16,288,0],"hip-circle":[16,398,1],"hollow-body-hold":[16,288,0],"hollow-body-rock":[16,288,0],"inchworm":[16,288,0],"incline-push-up":[16,288,0],"inverted-row":[16,288,0],"isometric-neck-press":[16,288,0],"jump-rope":[16,288,1],"jump-rope-double-under":[16,288,1],"jump-squat":[16,288,0],"jumping-jack":[16,288,1],"jumping-lunge":[24,288,0],"kettlebell-american-swing":[16,288,0],"kettlebell-bottoms-up-press":[12,386,0],"kettlebell-deadlift":[16,288,0],"kettlebell-double-clean":[16,288,0],"kettlebell-double-overhead-press":[16,288,0],"kettlebell-goblet-squat":[16,288,0],"kettlebell-halo":[12,385,1],"kettlebell-reverse-lunge":[16,288,0],"kettlebell-single-arm-row":[16,288,0],"kettlebell-single-arm-snatch":[16,288,0],"kettlebell-single-arm-swing":[16,288,0],"kettlebell-suitcase-carry":[16,288,0],"kettlebell-swing":[16,288,0],"kettlebell-turkish-get-up":[16,288,0],"kettlebell-windmill":[16,288,0],"kipping-pull-up":[16,288,0],"knee-to-wall-ankle-mobilization":[16,288,0],"kneeling-hip-flexor-stretch":[16,288,0],"kneeling-lat-stretch":[16,288,0],"kneeling-push-up":[16,288,0],"l-sit":[16,288,0],"lat-pulldown":[16,288,0],"lateral-box-jump":[12,385,0],"lateral-line-hop":[16,288,0],"lateral-lunge":[16,288,0],"lateral-neck-stretch":[16,288,0],"lateral-shuffle":[16,288,1],"lateral-step-up":[16,288,0],"leg-extension":[16,288,0],"leg-press":[16,288,0],"leg-press-calf-raise":[16,288,0],"lunge-with-twist":[16,362,0],"lying-figure-four-stretch":[16,288,0],"lying-leg-curl":[16,288,0],"lying-leg-raise":[16,288,0],"lying-spinal-twist":[16,288,0],"machine-biceps-curl":[16,288,0],"machine-chest-press":[16,288,0],"machine-crunch":[16,288,0],"machine-glute-kickback":[16,288,0],"machine-hip-abduction":[16,288,0],"machine-hip-adduction":[16,288,0],"machine-hip-thrust":[16,288,0],"machine-incline-chest-press":[16,288,0],"machine-lat-pulldown":[16,288,0],"machine-pullover":[12,384,0],"machine-seated-row":[16,288,0],"machine-seated-torso-rotation":[16,288,0],"machine-shoulder-press":[16,288,0],"machine-standing-calf-raise":[16,288,0],"machine-t-bar-row":[16,288,0],"machine-triceps-dip":[16,288,0],"machine-triceps-extension":[16,288,0],"mcgill-curl-up":[16,288,0],"medicine-ball-chest-pass":[16,288,0],"medicine-ball-overhead-backward-throw":[16,288,0],"medicine-ball-overhead-throw":[16,288,0],"medicine-ball-rotational-slam":[16,288,0],"medicine-ball-rotational-throw":[16,288,0],"medicine-ball-slam":[16,288,0],"medicine-ball-squat-throw-to-wall":[16,288,0],"mountain-climber":[16,288,1],"muscle-up":[16,288,0],"negative-pull-up":[16,285,0],"neutral-grip-lat-pulldown":[16,288,0],"neutral-grip-pull-up":[16,288,0],"nordic-hamstring-curl":[16,288,0],"overhead-triceps-stretch":[16,288,0],"pec-deck-fly":[16,288,0],"pendulum-squat":[16,288,0],"pigeon-pose":[16,288,0],"pike-push-up":[16,288,0],"pistol-squat":[16,288,0],"planche-lean":[16,288,0],"plank":[16,288,0],"plank-shoulder-tap":[16,288,0],"plank-up-down":[16,288,0],"pogo-jump":[16,288,1],"prone-y-t-w-raise":[16,285,0],"pseudo-planche-push-up":[16,288,0],"pull-up":[16,288,0],"push-up":[16,288,0],"quadruped-thoracic-rotation":[16,288,0],"quick-feet":[16,288,1],"reverse-crunch":[16,288,0],"reverse-grip-lat-pulldown":[16,288,0],"reverse-hyperextension":[16,288,0],"reverse-lunge":[16,288,0],"reverse-nordic-curl":[16,288,0],"reverse-pec-deck-fly":[16,288,0],"ring-dip":[16,288,0],"ring-row":[16,288,0],"ring-support-hold":[16,288,0],"rocking-frog-stretch":[16,288,0],"rope-climb":[16,288,0],"rowing-machine":[16,288,1],"runners-lunge-stretch":[16,288,0],"running":[16,288,1],"russian-twist":[16,288,0],"sandbag-bear-hug-carry":[16,405,0],"sandbag-shouldering":[16,288,0],"sandbag-walking-lunge":[16,288,1],"scapular-pull-up":[16,288,0],"scapular-push-up":[16,288,0],"seated-calf-raise":[12,384,0],"seated-hamstring-stretch":[16,288,0],"seated-leg-curl":[16,384,0],"seated-spine-twist":[16,288,0],"shadowboxing":[16,288,1],"shadowboxing-hook":[16,288,1],"shoulder-car":[16,288,0],"shrimp-squat":[16,288,0],"shuttle-run":[16,288,1],"side-lying-adductor-stretch":[16,288,0],"side-lying-hip-abduction":[16,288,0],"side-plank":[16,288,0],"side-plank-dip":[16,288,0],"side-plank-hip-abduction":[16,288,0],"side-plank-rotation":[16,288,0],"single-arm-push-up":[16,288,0],"single-leg-balance":[16,288,0],"single-leg-box-jump":[16,288,0],"single-leg-calf-raise":[16,288,0],"single-leg-extension":[16,289,0],"single-leg-glute-bridge":[16,288,0],"single-leg-hop":[16,288,0],"single-leg-press":[16,288,0],"single-leg-step-down":[16,288,0],"sissy-squat":[16,288,0],"sit-to-stand":[16,288,0],"sit-up":[16,288,0],"skater-hop":[16,288,0],"ski-erg":[16,288,1],"skin-the-cat":[16,418,0],"sled-pull":[16,286,0],"sled-push":[12,382,0],"smith-machine-bench-press":[16,288,0],"smith-machine-bent-over-row":[16,288,0],"smith-machine-hip-thrust":[16,283,0],"smith-machine-incline-bench-press":[16,288,0],"smith-machine-seated-shoulder-press":[16,288,0],"smith-machine-squat":[16,288,0],"smith-machine-standing-calf-raise":[16,288,0],"split-squat":[16,288,0],"sprint":[18,288,1],"stability-ball-hamstring-curl":[16,288,0],"stability-ball-stir-the-pot":[16,288,0],"stair-climber":[16,288,1],"stair-climbing":[12,384,1],"stair-running":[12,382,1],"standing-calf-stretch":[16,288,0],"standing-hamstring-stretch":[16,288,0],"standing-hip-abduction":[16,288,0],"standing-quad-stretch":[16,288,0],"standing-toe-touch-stretch":[16,288,0],"stationary-bike":[16,288,1],"step-up":[16,288,0],"superman":[16,288,0],"supine-pelvic-tilt":[16,288,0],"swimming":[19,288,1],"tibialis-raise":[16,288,0],"tire-flip":[16,288,0],"toes-to-bar":[16,288,0],"trap-bar-deadlift":[16,288,0],"trap-bar-jump":[16,288,0],"treadmill-incline-walk":[16,288,1],"treadmill-running":[18,288,1],"tuck-jump":[16,288,0],"upward-facing-dog":[16,288,0],"v-sit":[16,288,0],"v-up":[16,288,0],"walking":[18,288,1],"walking-knee-hug":[16,288,1],"walking-lunge":[16,288,1],"wall-high-knee":[16,288,1],"wall-push-up":[16,288,0],"wall-sit":[16,288,0],"weighted-chest-dip":[16,288,0],"weighted-pull-up":[16,288,0],"wide-grip-push-up":[16,288,0],"wide-stance-leg-press":[16,288,0],"worlds-greatest-stretch":[16,288,0]};
  function mediaInfo(id) { var f = id && MEDIA[id], m = f && MEDIA_META[f]; return m ? { src: 'media/ex/' + f + '.webp', n: m[0], h: m[1], loop: !!m[2] } : null; }
  function media(id) { return id && MEDIA[id] ? 'media/ex/' + MEDIA[id] + '.webp' : null; }


  var api = { patterns: P, muscles: MUSCLE_NAMES, cats: CATS, list: LIST, byId: BY, cues: cues, cueGroups: CUES, cueOf: CUE_OF,
    name: name, anim: anim, search: search, media: media, mediaInfo: mediaInfo, mediaCredit: MEDIA_CREDIT, patternList: patternList, langs: LANGS, dose: dose };
  if (typeof window !== 'undefined') window.PCExercises = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
