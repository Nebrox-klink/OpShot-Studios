/*
 * Tenata – beregningsmodell.
 * Ren JavaScript uten avhengigheter. Fungerer i nettleser (window.PC) og i Node (module.exports).
 * Alle terskler er veiledende og er dokumentert i README.md.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PC = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Oversetter en tekstbit når appen kjører på et annet språk enn norsk (i18n.js). I Node: uendret.
  const I18N = () => (typeof window !== 'undefined' && window.PCI18N) || null;
  const T = (s) => (I18N() ? I18N().t(s) : s);
  const LANG = () => (I18N() ? I18N().lang : 'nb');

  // ---------- Konfigurasjon ----------

  const TYPES = {
    styrke: 'Styrke',
    kraft: 'Eksplosiv / kraft',
    kondisjon: 'Kondisjon',
    teknikk: 'Teknikk / taktikk',
    sparring: 'Sparring / spillform',
    kamp: 'Kamp / konkurranse',
    restitusjon: 'Restitusjon / mobilitet',
  };

  const COMBAT_TESTS = ['cmj', 'sprint10', 'trapbar1rm', 'nordic', 'plank', 'grip', 'hvilepuls'];

  // Idretter. kind styrer tester, tellere i loggen og ernæringsrådene:
  // lag, kamp, styrke, funksjonell (Hyrox/CrossFit), utholdenhet, racket, teknikk og mosjon.
  // aka = andre navn som søket finner. Kampsport har vektklasser (combat).
  const KIND_TESTS = {
    lag: ['cmj', 'sprint10', 'sprint30', 'yoyo', 'trapbar1rm', 'nordic'],
    kamp: COMBAT_TESTS,
    styrke: ['squat1rm', 'bench1rm', 'deadlift1rm', 'pullups', 'grip', 'cmj'],
    funksjonell: ['row2k', 'run5k', 'deadlift1rm', 'squat1rm', 'pullups', 'cmj'],
    utholdenhet: ['run5k', 'cooper', 'ftp', 'swim400', 'plank'],
    racket: ['sprint10', 'cmj', 'yoyo', 'grip', 'plank'],
    teknikk: ['grip', 'plank', 'cmj', 'pullups'],
    mosjon: ['cooper', 'pushups', 'plank', 'grip', 'run5k'],
  };
  const KINDS = {
    lag: 'Lagidrett', kamp: 'Kampsport', styrke: 'Styrke', funksjonell: 'Funksjonell trening',
    utholdenhet: 'Utholdenhet', racket: 'Racketsport', teknikk: 'Teknikk og presisjon', mosjon: 'Mosjon og helse',
  };
  const SPORT_LIST = [
    ['fotball', 'Fotball', 'lag', 'soccer football'], ['handball', 'Håndball', 'lag', 'handball'], ['basketball', 'Basketball', 'lag', 'basket'],
    ['ishockey', 'Ishockey', 'lag', 'hockey'], ['volleyball', 'Volleyball', 'lag', 'sandvolleyball'], ['innebandy', 'Innebandy', 'lag', 'floorball'],
    ['bandy', 'Bandy', 'lag', ''], ['rugby', 'Rugby', 'lag', ''], ['amfotball', 'Amerikansk fotball', 'lag', 'american football'],
    ['mma', 'MMA', 'kamp', 'mixed martial arts'], ['bjj', 'Brasiliansk jiu-jitsu', 'kamp', 'bjj grappling'], ['boksing', 'Boksing', 'kamp', 'boxing'],
    ['kickboksing', 'Kickboksing', 'kamp', 'kickboxing'], ['muaythai', 'Muay thai', 'kamp', 'thaiboksing'], ['judo', 'Judo', 'kamp', ''],
    ['bryting', 'Bryting', 'kamp', 'wrestling'], ['karate', 'Karate', 'kamp', ''], ['taekwondo', 'Taekwondo', 'kamp', ''],
    ['styrketrening', 'Styrketrening', 'styrke', 'gym treningssenter muskler strength'], ['styrkelaft', 'Styrkeløft', 'styrke', 'powerlifting'],
    ['vektloft', 'Vektløfting', 'styrke', 'olympisk weightlifting'], ['kroppsbygging', 'Kroppsbygging', 'styrke', 'bodybuilding'],
    ['crossfit', 'CrossFit', 'funksjonell', 'funksjonell trening wod'], ['hyrox', 'Hyrox', 'funksjonell', ''],
    ['lop', 'Løping', 'utholdenhet', 'jogging running'], ['maraton', 'Maraton og ultraløp', 'utholdenhet', 'marathon ultra halvmaraton terrengløp'],
    ['triatlon', 'Triatlon', 'utholdenhet', 'triathlon ironman'], ['sykling', 'Sykling', 'utholdenhet', 'landevei terreng cycling'],
    ['langrenn', 'Langrenn', 'utholdenhet', 'ski skiing'], ['svomming', 'Svømming', 'utholdenhet', 'swimming'], ['roing', 'Roing', 'utholdenhet', 'rowing kajakk padling'],
    ['orientering', 'Orientering', 'utholdenhet', ''], ['skoyter', 'Skøyter', 'utholdenhet', 'speed skating'],
    ['tennis', 'Tennis', 'racket', ''], ['padel', 'Padel', 'racket', ''], ['badminton', 'Badminton', 'racket', ''], ['squash', 'Squash', 'racket', ''],
    ['bordtennis', 'Bordtennis', 'racket', 'table tennis'],
    ['golf', 'Golf', 'teknikk', ''], ['klatring', 'Klatring', 'teknikk', 'buldring climbing'], ['turn', 'Turn', 'teknikk', 'gymnastics'],
    ['dans', 'Dans', 'teknikk', 'dance'], ['alpint', 'Alpint og snowboard', 'teknikk', 'slalåm'], ['yoga', 'Yoga og pilates', 'teknikk', 'pilates'],
    ['mosjon', 'Mosjon og helse', 'mosjon', 'trening generelt fitness'], ['turgaing', 'Turgåing', 'mosjon', 'gå tur fjelltur hiking'],
  ];
  // Utøvertypen som vises på profilen og i feeden: «Fotballspiller», «Kickbokser», «Mosjonist».
  const ATHLETE_NOUN = {
    fotball: 'Fotballspiller', handball: 'Håndballspiller', basketball: 'Basketballspiller', ishockey: 'Ishockeyspiller', volleyball: 'Volleyballspiller',
    innebandy: 'Innebandyspiller', bandy: 'Bandyspiller', rugby: 'Rugbyspiller', amfotball: 'Amerikansk fotball-spiller',
    mma: 'MMA-utøver', bjj: 'Jiu-jitsu-utøver', boksing: 'Bokser', kickboksing: 'Kickbokser', muaythai: 'Thaibokser', judo: 'Judoka',
    bryting: 'Bryter', karate: 'Karateka', taekwondo: 'Taekwondo-utøver', styrketrening: 'Styrkeutøver', styrkelaft: 'Styrkeløfter',
    vektloft: 'Vektløfter', kroppsbygging: 'Kroppsbygger', crossfit: 'CrossFit-utøver', hyrox: 'Hyrox-utøver', lop: 'Løper',
    maraton: 'Maratonløper', triatlon: 'Triatlet', sykling: 'Syklist', langrenn: 'Langrennsløper', svomming: 'Svømmer', roing: 'Roer',
    orientering: 'Orienteringsløper', skoyter: 'Skøyteløper', tennis: 'Tennisspiller', padel: 'Padelspiller', badminton: 'Badmintonspiller',
    squash: 'Squashspiller', bordtennis: 'Bordtennisspiller', golf: 'Golfspiller', klatring: 'Klatrer', turn: 'Turner', dans: 'Danser',
    alpint: 'Alpinist', yoga: 'Yogautøver', mosjon: 'Mosjonist', turgaing: 'Turgåer',
  };
  const KIND_NOUN = { lag: 'Lagspiller', kamp: 'Kampsportutøver', styrke: 'Styrkeutøver', funksjonell: 'Funksjonell utøver', utholdenhet: 'Utholdenhetsutøver', racket: 'Racketspiller', teknikk: 'Utøver', mosjon: 'Mosjonist' };
  function athleteType(id) {
    if (!id) return null;
    if (ATHLETE_NOUN[id]) return ATHLETE_NOUN[id];
    const sp = SPORTS[id]; return sp ? KIND_NOUN[sp.kind] || 'Utøver' : null;
  }
  const SPORTS = {};
  for (const [id, label, kind, aka] of SPORT_LIST) SPORTS[id] = { label, kind, aka, combat: kind === 'kamp', tests: KIND_TESTS[kind] };
  // Annen idrett: eget navn, men typen bestemmer rådene.
  for (const k of Object.keys(KINDS)) SPORTS['annen-' + k] = { label: 'Annen: ' + KINDS[k].toLowerCase(), kind: k, aka: '', combat: k === 'kamp', tests: KIND_TESTS[k], other: true };
  // Vanligste først i velgeren.
  const POPULAR_SPORTS = ['styrketrening', 'lop', 'fotball', 'crossfit', 'hyrox', 'mma', 'sykling', 'tennis', 'golf', 'mosjon'];
  const sportOf = (id) => SPORTS[id] || SPORTS.mosjon;
  function searchSports(q) {
    const n = String(q || '').toLowerCase().trim();
    if (!n) return POPULAR_SPORTS.slice();
    const out = [];
    for (const [id, s] of Object.entries(SPORTS)) {
      const label = s.label.toLowerCase();
      const hay = label + ' ' + s.aka + ' ' + KINDS[s.kind].toLowerCase();
      const score = label.startsWith(n) ? 3 : hay.split(/\s+/).some((w) => w.startsWith(n)) ? 2 : hay.includes(n) ? 1 : 0;
      if (score) out.push([score - (s.other ? 0.5 : 0), id]);
    }
    return out.sort((a, b) => b[0] - a[0]).map((x) => x[1]).slice(0, 12);
  }

  // Mål med treningen. Standard følger idretten.
  const GOALS = {
    prestasjon: 'Prestere i idretten',
    styrke: 'Bli sterkere og bygge muskler',
    utholdenhet: 'Bedre utholdenhet',
    helse: 'Helse og trivsel',
    vektned: 'Bedre kroppssammensetning',
    vektklasse: 'Vektkutt til konkurranse',
  };
  // Kort forklaring per mål: prestasjon og helse, ikke kroppsideal. Nøkkelen vektned beholdes for eldre data.
  const GOAL_INFO = {
    prestasjon: 'Nok energi til å trene hardt og restituere. Karbohydratene følger treningen.',
    styrke: 'Litt overskudd og mer protein for å bygge muskler og styrke.',
    utholdenhet: 'Ekstra karbohydrater til lange og harde økter.',
    helse: 'Balansert kosthold som holder deg i form og gir overskudd i hverdagen.',
    vektned: 'Mer muskler og mindre fett over tid: lite underskudd, høyt protein og nok energi til å trene godt.',
    vektklasse: 'Nå vektklassen gradvis uten å miste kraft. Ingen raske kutt eller dehydrering.',
  };
  const CUT_GOALS = ['vektned', 'vektklasse'];
  function goalOf(p) {
    if (p && GOALS[p.goal]) return p.goal;
    const k = sportOf(p && p.sport).kind;
    return k === 'styrke' ? 'styrke' : k === 'utholdenhet' ? 'utholdenhet' : k === 'mosjon' ? 'helse' : 'prestasjon';
  }

  // Tester. cat = kategori i testbiblioteket. how = slik gjør du testen (kort, steg for steg). eq = utstyr.
  const TEST_CATS = {
    eksplosiv: 'Eksplosivitet', fart: 'Hurtighet', vo2: 'Kondisjon (VO2)', styrke: 'Maks styrke',
    muskel: 'Muskulær utholdenhet', hjerte: 'Puls og HRV',
  };
  const TESTS = {
    cmj: { label: 'Countermovement jump (CMJ)', unit: 'cm', higher: true, cat: 'eksplosiv', video: true, eq: 'Mobilkamera eller hoppmatte',
      what: 'Måler hvor høyt du hopper. Viser spenst og eksplosiv kraft i beina.',
      how: ['Stå oppreist med hendene på hoftene.', 'Bøy raskt ned til omtrent 90 grader i knærne og hopp rett opp så høyt du kan.', 'Hold beina strake i lufta og land på samme sted.', 'Gjør 3 hopp med 30 sekunder pause. Det beste teller.'] },
    sj: { label: 'Squat jump', unit: 'cm', higher: true, cat: 'eksplosiv', video: true, eq: 'Mobilkamera eller hoppmatte',
      what: 'Hopp fra stillestående knebøy uten svikt. Måler ren konsentrisk kraft.',
      how: ['Sett deg ned i 90 grader med hendene på hoftene.', 'Hold stillingen i 2 sekunder.', 'Hopp rett opp uten å svikte ned først.', '3 forsøk, beste teller.'] },
    broad: { label: 'Stille lengde', unit: 'cm', higher: true, cat: 'eksplosiv', eq: 'Målebånd',
      what: 'Lengdehopp med samlede bein. Viser horisontal spenst.',
      how: ['Stå med tærne bak en strek.', 'Sving armene og hopp så langt fram du kan med samlede bein.', 'Mål fra streken til hælen nærmest streken.', '3 forsøk, beste teller.'] },
    sprint10: { label: 'Sprint 10 m', unit: 's', higher: false, cat: 'fart', eq: 'Målebånd, tidtaker eller fotoceller',
      what: 'Akselerasjon de første meterne. Viktig i lagidrett og kampsport.',
      how: ['Mål opp 10 m på flatt underlag.', 'Start stående med en fot foran streken.', 'Løp alt du har gjennom målet.', '3 forsøk med full pause. Beste tid teller.'] },
    sprint30: { label: 'Sprint 30 m', unit: 's', higher: false, cat: 'fart', eq: 'Målebånd, tidtaker eller fotoceller',
      what: 'Akselerasjon og toppfart.',
      how: ['Mål opp 30 m.', 'Start stående, løp maks gjennom målet.', '2–3 forsøk med 3 minutters pause.'] },
    yoyo: { label: 'Yo-Yo IR1', unit: 'm', higher: true, cat: 'vo2', eq: 'Kjegler, lydfil for Yo-Yo IR1',
      what: 'Intervalltest med økende fart. Måler evnen til å løpe hardt gang på gang.',
      how: ['Sett kjegler på 20 m, og 5 m bak start for pausen.', 'Løp fram og tilbake i takt med pipene.', 'Gå rolig de 5 m i pausen.', 'Testen slutter når du ikke rekker fram to ganger. Skriv inn total distanse.'] },
    beep: { label: 'Beep-test', unit: 'nivå', higher: true, cat: 'vo2', eq: 'Kjegler, lydfil for beep-test',
      what: 'Løp 20 m fram og tilbake i økende fart. Gir et estimat av VO2maks.',
      how: ['Sett kjegler 20 m fra hverandre.', 'Løp i takt med pipene. Farten øker hvert nivå.', 'Stopp når du ikke rekker streken to ganger.', 'Skriv inn nivået, for eksempel 9,5.'] },
    cooper: { label: 'Cooper-test (12 min)', unit: 'm', higher: true, cat: 'vo2', eq: 'Bane eller GPS-klokke',
      what: 'Lengst mulig på 12 minutter. Gir et estimat av VO2maks.',
      how: ['Varm opp 10 minutter.', 'Løp så langt du kan på 12 minutter, jevnt fordelt.', 'Skriv inn antall meter.'] },
    run5k: { label: '5 km løp', unit: 'min', higher: false, cat: 'vo2', eq: 'GPS-klokke eller bane',
      what: 'Aerob utholdenhet over en vanlig distanse.', how: ['Varm opp godt.', 'Løp 5 km så fort du klarer på flat trasé.', 'Skriv inn tiden i minutter, for eksempel 24,5.'] },
    row2k: { label: '2000 m romaskin', unit: 'min', higher: false, cat: 'vo2', eq: 'Romaskin (Concept2)',
      what: 'Hel-kropp utholdenhet og arbeidskapasitet.', how: ['Damper på 4–6.', 'Ro 2000 m så fort du kan med jevn fart.', 'Skriv inn tiden i minutter.'] },
    swim400: { label: '400 m svømming', unit: 'min', higher: false, cat: 'vo2', eq: 'Basseng',
      what: 'Aerob utholdenhet i vann.', how: ['Varm opp 200 m rolig.', 'Svøm 400 m valgfri stil så fort du kan.', 'Skriv inn tiden i minutter.'] },
    ftp: { label: 'FTP sykkel', unit: 'W', higher: true, cat: 'vo2', eq: 'Wattmåler eller smarttrainer',
      what: 'Effekten du kan holde i omtrent en time.', how: ['Varm opp 15 minutter.', 'Sykle 20 minutter så hardt du klarer jevnt.', 'FTP er 95 % av snittwatt. Skriv inn FTP.'] },
    hvilepuls: { label: 'Hvilepuls', unit: 'slag/min', higher: false, cat: 'hjerte', eq: 'Pulsklokke eller fingre på halsen',
      what: 'Puls når du er helt i ro. Lavere over tid tyder på bedre form.',
      how: ['Mål om morgenen før du står opp.', 'Ligg stille i 2 minutter.', 'Tell slag i 60 sekunder eller les av klokka.'] },
    hrv: { label: 'HRV (RMSSD)', unit: 'ms', higher: true, cat: 'hjerte', eq: 'Pulsbelte eller klokke med HRV',
      what: 'Variasjon mellom hjerteslag. Høyere enn normalen din betyr som regel god restitusjon.',
      how: ['Mål om morgenen, liggende, samme tid hver dag.', 'Pust rolig i 1–3 minutter.', 'Skriv inn RMSSD-verdien.'] },
    trapbar1rm: { label: 'Trap bar 1RM', unit: 'kg', higher: true, cat: 'styrke', eq: 'Trap bar og vektskiver',
      what: 'Tyngste løft én gang. Hel-kropp styrke med mindre belastning på ryggen.', how: ['Varm opp med lette sett.', 'Øk vekten gradvis med 3 minutters pause.', 'Skriv inn tyngste godkjente løft.'] },
    squat1rm: { label: 'Knebøy 1RM', unit: 'kg', higher: true, cat: 'styrke', eq: 'Stang og stativ', what: 'Maks styrke i bein og sete.', how: ['Varm opp med lette sett.', 'Gå ned til lårene er vannrette.', 'Øk gradvis til tyngste godkjente løft.'] },
    bench1rm: { label: 'Benkpress 1RM', unit: 'kg', higher: true, cat: 'styrke', eq: 'Benk og stang, gjerne med sikring', what: 'Maks styrke i bryst, skuldre og triceps.', how: ['Varm opp.', 'Stanga ned til brystet, kort stopp, press opp.', 'Bruk sikring. Tyngste godkjente løft teller.'] },
    deadlift1rm: { label: 'Markløft 1RM', unit: 'kg', higher: true, cat: 'styrke', eq: 'Stang og vektskiver', what: 'Maks styrke i bakside, rygg og grep.', how: ['Varm opp.', 'Rett rygg, løft til du står helt oppreist.', 'Tyngste godkjente løft teller.'] },
    grip: { label: 'Gripstyrke (dynamometer)', unit: 'kg', higher: true, cat: 'styrke', eq: 'Håndgrepsdynamometer', what: 'Klemkraft i hånda. Henger sammen med generell styrke og helse.', how: ['Stå med armen langs siden.', 'Klem så hardt du kan i 3 sekunder.', '2 forsøk per hånd, beste teller.'] },
    nordic: { label: 'Nordic hamstring', unit: 'repetisjoner', higher: true, cat: 'muskel', eq: 'Partner eller fotlås', what: 'Styrke i baksiden av låret. Viktig for å unngå strekk.', how: ['Stå på knærne med føttene holdt fast.', 'Senk deg sakte framover med rett hofte.', 'Tell repetisjoner du kontrollerer helt ned.'] },
    plank: { label: 'Plankeholdetid', unit: 's', higher: true, cat: 'muskel', eq: 'Stoppeklokke', what: 'Utholdenhet i mage og core.', how: ['Støtt på underarmer og tær.', 'Rett linje fra hode til hæl.', 'Stopp når hoften synker. Skriv inn sekunder.'] },
    pullups: { label: 'Pull-ups, maks', unit: 'repetisjoner', higher: true, cat: 'muskel', eq: 'Stang', what: 'Styrke og utholdenhet i rygg og armer.', how: ['Heng med strake armer.', 'Trekk haka over stanga.', 'Tell repetisjoner med full bevegelse.'] },
    pushups: { label: 'Push-ups, maks', unit: 'repetisjoner', higher: true, cat: 'muskel', eq: 'Ingenting', what: 'Utholdenhet i bryst, skuldre og armer.', how: ['Hender litt bredere enn skuldrene.', 'Brystet ned til en knyttneve fra gulvet.', 'Tell til teknikken svikter.'] },
  };


  // Periodiseringsfaser (blokkmodell, jf. Issurin 2010 og Bompa & Haff 2009).
  // acwr = veiledende område for akutt:kronisk belastningsforhold i fasen (egen tolkning, ikke standard).
  // Treningsfaser gjennom en sesong (periodisering). acwr er målområdet for belastningsforholdet i fasen.
  // int og vol er 1–5 for visning. what, when, week og next er forklaringer i klartekst.
  const PHASES = [
    { id: 'grunnlag', label: 'Grunnlag (GPP)', short: 'Grunnlag', focus: 'Generell styrke, aerob base, mobilitet og teknisk volum.', acwr: [0.9, 1.2], intensity: 'Lav–moderat', volume: 'Høy', int: 2, vol: 4,
      what: 'Bygger motoren og kroppen før det blir hardt: generell styrke, utholdenhet, bevegelighet og teknikk.',
      when: 'Starten av sesongen eller etter en lengre pause. Ofte 4–8 uker.',
      week: '3–5 økter: 2 styrke, 2 rolige utholdenhetsøkter og 1 teknikk. Mest rolig tempo.',
      next: 'Når du tåler treningsmengden godt og formen er stabil, går du videre til styrke.' },
    { id: 'akkumulering', label: 'Akkumulering (styrke)', short: 'Styrke', focus: 'Høyt styrkevolum, ca. 70–85 % av 1RM, 2–4 styrkeøkter per uke.', acwr: [0.9, 1.3], intensity: 'Moderat–høy', volume: 'Høy', int: 3, vol: 4,
      what: 'Mye styrketrening med tunge, men kontrollerte løft for å bygge muskler og styrke.',
      when: 'Etter grunnlaget. Ofte 3–6 uker.',
      week: '2–4 styrkeøkter på 70–85 % av maks, pluss 1–2 økter utholdenhet eller teknikk.',
      next: 'Når styrken har økt og du skal gjøre den om til fart og kraft.' },
    { id: 'transmutering', label: 'Transmutering (kraft)', short: 'Kraft', focus: 'Eksplosiv kraft, sprint, plyometri og retningsendring med lavere volum.', acwr: [0.9, 1.3], intensity: 'Høy hastighet', volume: 'Middels', int: 4, vol: 3,
      what: 'Gjør styrken om til fart: hopp, sprint, eksplosive løft og retningsendringer. Mindre mengde, høyere kvalitet.',
      when: 'Ofte 2–4 uker før konkurranseperioden.',
      week: '2 kraftøkter, 1–2 økter sprint eller hopp og 1–2 idrettsøkter. God pause mellom hvert drag.',
      next: 'Når konkurransene nærmer seg, går du over til konkurranse.' },
    { id: 'realisering', label: 'Realisering (konkurranse)', short: 'Konkurranse', focus: 'Konkurransespesifikk trening og høy intensitet med lavt volum.', acwr: [0.8, 1.2], intensity: 'Høy', volume: 'Lav–middels', int: 4, vol: 2,
      what: 'Trening som ligner konkurransen. Høy intensitet, lite mengde og nok hvile, så du er frisk når det gjelder.',
      when: 'Konkurranse- og kampsesongen.',
      week: '2–4 korte, harde idrettsøkter, 1 økt for å holde på styrken, og kamp eller konkurranse.',
      next: 'Før en viktig konkurranse bytter du til nedtrapping (taper).' },
    { id: 'taper', label: 'Taper (før konkurranse)', short: 'Taper', focus: 'Reduser volum med ca. 40–60 %, hold intensitet og frekvens (Bosquet et al., 2007).', acwr: [0.7, 1.0], intensity: 'Høy, kort', volume: 'Lav', int: 4, vol: 1,
      what: 'Nedtrapping før en viktig konkurranse. Du kutter mengden med 40–60 %, men beholder intensiteten og hvor ofte du trener, så kroppen er uthvilt og skarp.',
      when: 'De siste 7–14 dagene før konkurransen (Bosquet et al., 2007).',
      week: 'Like mange økter som før, men kortere. Noen korte, raske drag, ellers rolig.',
      next: 'Etter konkurransen: aktiv hvile, eller tilbake til konkurranse hvis sesongen fortsetter.' },
    { id: 'overgang', label: 'Overgang / aktiv hvile', short: 'Hvile', focus: 'Restitusjon, varierte aktiviteter og lav belastning.', acwr: [0.5, 0.9], intensity: 'Lav', volume: 'Lav', int: 1, vol: 1,
      what: 'Aktiv hvile etter sesongen eller en tøff periode. Lek, varierte aktiviteter og lav belastning, så kropp og hode henter seg inn.',
      when: 'Etter sesongslutt eller en stor konkurranse. Ofte 1–4 uker.',
      week: '2–4 rolige økter med andre aktiviteter, som svømming, sykling eller tur.',
      next: 'Når du er uthvilt og motivert, starter du et nytt grunnlag.' },
  ];

  const MIN_ACWR_HISTORY_DAYS = 21;

  // ---------- Datohjelpere ----------

  const pad = (n) => String(n).padStart(2, '0');
  const KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

  function dayKey(d) {
    if (d === undefined) d = new Date();
    if (typeof d === 'string' && KEY_RE.test(d)) return d;
    const x = d instanceof Date ? d : new Date(d);
    return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
  }

  function addDays(key, n) {
    const [y, m, d] = key.split('-').map(Number);
    return dayKey(new Date(y, m - 1, d + n));
  }

  // n dager som slutter på endKey (inkludert), eldst først.
  function dayRange(endKey, n) {
    const out = [];
    for (let i = n - 1; i >= 0; i--) out.push(addDays(endKey, -i));
    return out;
  }

  // Antall dager fra a til b (b - a).
  function daysBetween(a, b) {
    const [ya, ma, da] = a.split('-').map(Number);
    const [yb, mb, db] = b.split('-').map(Number);
    return Math.round((Date.UTC(yb, mb - 1, db) - Date.UTC(ya, ma - 1, da)) / 864e5);
  }

  // ---------- Hjelpere ----------

  const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null);
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const round1 = (v) => (v == null ? null : Math.round(v * 10) / 10);
  const round2 = (v) => (v == null ? null : Math.round(v * 100) / 100);

  // ---------- Belastning ----------

  // Session-RPE-belastning (Foster et al., 2001): RPE (CR-10) × varighet i minutter.
  // Beregnet lengde på en økt ut fra øvelsene: sett, repetisjoner, arbeidstid og pauser.
  // Grupper (supersett, sirkel, power) går i runder med pause etter runden. AMRAP/EMOM har fast tid.
  // Regner ca. 3 s per repetisjon og 45 s for å bytte øvelse. Gir minutter, eller null uten øvelser.
  function estimateMinutes(list) {
    if (!Array.isArray(list) || !list.length) return null;
    const REP = 3, SWITCH = 45;
    const repsOf = (r) => { const t = String(r == null ? '' : r).toLowerCase(); const m = t.match(/(\d+(?:[.,]\d+)?)/); if (!m) return null; const v = Number(m[1].replace(',', '.'));
      return /min/.test(t) ? { secs: v * 60 } : /s\b|sek/.test(t) ? { secs: v } : { reps: v }; };
    // Tid for ett sett av en øvelse (uten pause).
    const setSecs = (e) => {
      if (e.work) return (e.rounds || 1) * e.work + Math.max(0, (e.rounds || 1) - 1) * (e.workRest || 0);
      if (e.minutes) return e.minutes * 60;
      const r = repsOf(e.reps);
      if (!r) return e.sets ? 30 : 0;
      return r.secs != null ? r.secs : r.reps * REP;
    };
    let total = 0; let any = false; let i = 0;
    while (i < list.length) {
      const e = list[i] || {};
      if (e.sec) {
        let j = i + 1; const grp = [];
        while (j < list.length && !(list[j] || {}).sec) grp.push(list[j++] || {});
        const group = ['supersett', 'sirkel', 'power'].includes(e.sec);
        if (['amrap', 'emom'].includes(e.sec) && e.minutes) { total += e.minutes * 60 + SWITCH; any = true; }
        else if (group && grp.length) {
          const R = e.rounds || 3;
          const round = grp.reduce((a, x) => a + setSecs(x) + 15, 0);
          total += R * round + Math.max(0, R - 1) * (e.rest || 60) + SWITCH; any = true;
        } else {
          for (const x of grp) { const t = setSecs(x); if (!t && !x.sets) continue; const n = x.work ? (x.sets || 1) : (x.sets || 1);
            total += n * t + Math.max(0, n - 1) * (x.work ? (x.workRest || 60) : (x.rest != null ? x.rest : 90)) + SWITCH; any = true; }
        }
        i = j; continue;
      }
      const t = setSecs(e);
      if (t || e.sets) { const n = e.sets || 1; total += n * t + Math.max(0, n - 1) * (e.work ? (e.workRest || 60) : (e.rest != null ? e.rest : 90)) + SWITCH; any = true; }
      i++;
    }
    return any ? Math.max(1, Math.round(total / 60)) : null;
  }

  function sessionLoad(s) {
    const rpe = num(Number(s.rpe));
    const min = num(Number(s.minutes));
    if (rpe == null || min == null) return 0;
    return clamp(rpe, 0, 10) * Math.max(0, min);
  }

  function dailyLoads(sessions, keys) {
    const idx = new Map(keys.map((k, i) => [k, i]));
    const out = new Array(keys.length).fill(0);
    for (const s of sessions || []) {
      const i = idx.get(s.date);
      if (i !== undefined) out[i] += sessionLoad(s);
    }
    return out;
  }

  // Eksponentielt vektet glidende gjennomsnitt, α = 2 / (span + 1).
  function ewma(values, span) {
    if (!values.length) return 0;
    const a = 2 / (span + 1);
    let s = values[0];
    for (let i = 1; i < values.length; i++) s = a * values[i] + (1 - a) * s;
    return s;
  }

  function zoneOf(ratio) {
    if (ratio == null) return 'ukjent';
    if (ratio < 0.8) return 'lav';
    if (ratio <= 1.3) return 'optimal';
    if (ratio <= 1.5) return 'forhøy';
    return 'høy';
  }

  // Akutt:kronisk-forhold (ACWR) med EWMA 7 og 28 dager.
  // Merk: ACWR-tolkning er omdiskutert (Impellizzeri et al., 2020). Brukes som ett signal blant flere.
  function acwr(loads) {
    const acute = ewma(loads, 7);
    const chronic = ewma(loads, 28);
    const ratio = chronic > 0 ? acute / chronic : null;
    return { acute: round1(acute), chronic: round1(chronic), ratio: round2(ratio), zone: zoneOf(ratio) };
  }

  // Monotoni og strain (Foster et al., 2001) på 7 dagers belastning.
  function monotony(loads) {
    const n = loads.length;
    if (!n) return { monotony: null, strain: null, weekLoad: 0 };
    const sum = loads.reduce((a, b) => a + b, 0);
    const mean = sum / n;
    const sd = Math.sqrt(loads.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
    if (sd === 0) return { monotony: null, strain: null, weekLoad: Math.round(sum) };
    const m = mean / sd;
    return { monotony: round2(m), strain: Math.round(sum * m), weekLoad: Math.round(sum) };
  }

  // ---------- Dagsform (readiness) ----------

  // Innsjekk: alle subjektive felt skåres 1–5 der 5 er best.
  // Søvntimer gir egen skåre. HRV-fall og forhøyet hvilepuls mot 7-dagers baseline gir trekk i poeng.
  function readiness(c, hrvBaseline, rhrBaseline) {
    const hrs = num(c.sleepHours);
    const hoursScore = hrs == null ? null : hrs >= 8 ? 5 : hrs >= 7 ? 4 : hrs >= 6 ? 3 : hrs >= 5 ? 2 : 1;
    const items = [c.sleepQuality, c.fatigue, c.soreness, c.mood, c.stress, hoursScore]
      .map(num)
      .filter((v) => v != null && v > 0);
    if (!items.length) return null;
    let score = (items.reduce((a, b) => a + b, 0) / items.length / 5) * 100;
    let adj = 0;
    const hrv = num(c.hrv);
    if (hrv != null && hrvBaseline > 0) {
      const pct = (hrv - hrvBaseline) / hrvBaseline;
      if (pct <= -0.2) adj = -15;
      else if (pct <= -0.1) adj = -8;
    }
    // Hvilepuls 5–10 slag over egen normal er et vanlig tegn på dårlig restitusjon eller sykdom.
    const rhr = num(c.restingHr);
    if (rhr != null && rhrBaseline > 0) {
      const diff = rhr - rhrBaseline;
      if (diff >= 10) adj -= 10;
      else if (diff >= 5) adj -= 5;
    }
    return { score: Math.round(clamp(score + adj, 0, 100)), adj };
  }

  // Trafikklys: rød/gul/grønn. Smerte og dagsform har prioritet over ACWR.
  function traffic({ readiness: r, maxPain, ratio }) {
    if (r == null && maxPain == null && ratio == null) return 'ukjent';
    const pain = maxPain ?? 0;
    if (pain >= 7 || (r != null && r < 40)) return 'rød';
    if (pain >= 4 || (r != null && r < 60) || (ratio != null && ratio > 1.5)) return 'gul';
    return 'grønn';
  }

  // ---------- Vektkontroll (kampsport) ----------

  // entries: [{date, kg}]. targetKg: måltall. daysLeft: dager til veiing.
  // Terskler er veiledende: >0,5 %/dag eller >3 % totalt = middels, >1 %/dag eller >5 % totalt = høy.
  function weightStatus(entries, targetKg, daysLeft) {
    const pts = (entries || [])
      .map((e) => ({ date: e.date, kg: num(e.kg) }))
      .filter((p) => p.kg != null)
      .sort((a, b) => a.date.localeCompare(b.date));
    if (!pts.length || num(targetKg) == null) return null;
    const start = pts[0].kg;
    const now = pts[pts.length - 1].kg;
    const toLoseKg = now - targetKg;
    const toLosePct = (toLoseKg / now) * 100;
    const totalCutPct = ((start - targetKg) / start) * 100;
    const perDayPct = daysLeft > 0 ? toLosePct / daysLeft : null;
    let risk = 'ok';
    if (toLoseKg > 0) {
      risk = 'lav';
      if ((perDayPct != null && perDayPct > 0.5) || totalCutPct > 3) risk = 'middels';
      if ((perDayPct != null && perDayPct > 1) || totalCutPct > 5 || daysLeft <= 0) risk = 'høy';
    }
    return {
      startKg: round1(start),
      nowKg: round1(now),
      targetKg,
      toLoseKg: round1(toLoseKg),
      toLosePct: round2(toLosePct),
      totalCutPct: round2(totalCutPct),
      perDayPct: round2(perDayPct),
      daysLeft,
      risk,
    };
  }

  // ---------- Veiledning ----------

  function recommendations(s) {
    const out = [];
    const r = s.readiness ? s.readiness.score : null;
    if (s.maxPain >= 7) {
      out.push(`Smerte ${s.maxPain}/10 registrert: ingen belastning i området. Ved vedvarende eller økende smerte, oppsøk fysioterapeut eller lege.`);
    } else if (s.maxPain >= 4) {
      out.push(`Smerte ${s.maxPain}/10: velg smertefrie eller lav-smerte varianter og følg opp i morgen.`);
    }
    if (r != null && r < 40) {
      out.push(`Lav dagsform (${r}/100): bytt til restitusjon, mobilitet eller teknikk med lav intensitet.`);
    } else if (r != null && r < 60) {
      out.push(`Moderat dagsform (${r}/100): reduser volum med ca. 20–30 % og unngå maksimale løft og sprinter.`);
    }
    const ratio = s.load.ratio;
    if (ratio != null && ratio > 1.5) {
      out.push(`ACWR ${String(ratio).replace('.', ',')} (over 1,5): belastningen har økt raskt. Reduser neste uke og bygg opp igjen gradvis.`);
    } else if (ratio != null && ratio > 1.3) {
      out.push(`ACWR ${String(ratio).replace('.', ',')} (1,3–1,5): hold økningen under kontroll. Tommelfingerregel: maks ca. 10 % økning per uke.`);
    } else if (ratio != null && ratio < 0.8) {
      out.push(`ACWR ${String(ratio).replace('.', ',')} (under 0,8): lav belastning sammenlignet med kronisk nivå. Øk forsiktig hvis utøveren er frisk.`);
    }
    if (s.monotony.monotony != null && s.monotony.monotony > 2) {
      out.push(`Monotoni ${String(s.monotony.monotony).replace('.', ',')} (over 2,0): variér intensitet og øktinnhold gjennom uken.`);
    }
    if (s.weight && (s.weight.risk === 'høy' || s.weight.risk === 'middels')) {
      const detail = s.weight.daysLeft <= 0
        ? 'veiingen er passert eller i dag og vekten er over målet'
        : `krever ca. ${String(s.weight.perDayPct).replace('.', ',')} % vekttap per dag`;
      out.push(`Vektkutt, risiko ${s.weight.risk}: ${detail}. Diskuter plan med lege eller ernæringsfysiolog før videre kutt.`);
    }
    if (s.signals) out.push(...signalTips(s.signals));
    if (s.advice && s.advice.headline) out.push(s.advice.headline);
    if (s.patterns && s.patterns.length) { const w = s.patterns.find((x) => !x.good) || s.patterns[0]; out.push(`Mønster i dataene dine: ${w.text} ${w.tip}`); }
    if (!out.length) out.push('Ingen varsler i dag.');
    return out;
  }

  // ---------- Dagens beslutning (G1 i docs/DESIGN.md) ----------
  // Ett svar på «hva gjør jeg i dag?» som alle kort på Hjem leser. Tar hensyn til, i denne rekkefølgen:
  // syk eller mye vondt (hvil), aktiv skade og noe vondt (tilpass, maks moderat), lav dagsform, rask økning i
  // belastning eller slitent nervesystem (lettere, maks moderat), så dagsformen. Til slutt holdes svaret opp mot
  // dagens plan: planlagt økt (følg eller gjør lettere) eller ingen økt (fri dag). planned = null betyr at planen
  // ikke er kjent (ikke lastet); da sier svaret ingenting om plan.
  // Intensitet 0–4: lett, rolig, moderat, hard, maks (samme trinn som formskalaen).
  const DD_ZONE = ['lett', 'rolig', 'moderat', 'hard', 'maks'];
  function rpeZone(rpe) { const r = num(rpe); return r == null ? null : r <= 2 ? 0 : r <= 4 ? 1 : r <= 6 ? 2 : r <= 8 ? 3 : 4; }
  function dayDecision(S, planned, extra) {
    S = S || {}; extra = extra || {};
    const form = S.form && S.form.total != null ? S.form.total : null;
    const formZone = form == null ? null : form <= 0 ? 0 : Math.min(4, Math.ceil(form / 20) - 1);
    const pain = S.maxPain || 0;
    const r = S.readiness ? S.readiness.score : null;
    const ratio = S.load ? S.load.ratio : null;
    const flags = (S.signals && S.signals.flags) || {};
    const inj = (S.activeInjuries || []).map((i) => i.area).filter(Boolean);
    const reasons = [];
    let cap = 4, key = null;
    if (flags.sick) { cap = flags.sickBody ? 0 : 1; key = 'hvil'; const cold = flags.ill && !flags.sickBody; reasons.push({ k: 'syk', cold, text: cold ? 'Du er forkjølet' : flags.ill ? 'Du er registrert som syk' : 'Du har krysset av for syk' }); }
    if (pain >= 7 || S.traffic === 'rød') { cap = 0; key = 'hvil'; reasons.push(pain >= 7 ? { k: 'smerte', text: `Mye vondt i dag (${pain}/10)`, t: 'Mye vondt i dag', v: `${pain}/10` } : { k: 'form', text: 'Kroppen trenger hvile i dag' }); }
    if (inj.length) { cap = Math.min(cap, 2); reasons.push({ k: 'skade', text: `Aktiv skade: ${inj.slice(0, 2).join(', ')}`, t: 'Aktiv skade', v: inj.slice(0, 2).join(', ') }); }
    if (pain >= 4 && pain < 7) { cap = Math.min(cap, 2); reasons.push({ k: 'smerte', text: `Noe vondt i dag (${pain}/10)`, t: 'Noe vondt i dag', v: `${pain}/10` }); }
    if (r != null && r < 60 && S.traffic !== 'rød') { cap = Math.min(cap, 2); reasons.push({ k: 'form', text: 'Dagsformen er under det vanlige' }); }
    if (ratio != null && ratio > 1.5) { cap = Math.min(cap, 2); reasons.push({ k: 'belastning', text: 'Belastningen har økt raskt' }); }
    if (extra.cnsHigh) { cap = Math.min(cap, 2); reasons.push({ k: 'nerve', text: 'Mange tunge økter tett på hverandre' }); }
    const zone = formZone == null ? (cap < 4 ? cap : null) : Math.min(formZone, cap);
    const plan = Array.isArray(planned) ? planned.filter((x) => x && (x.kind || 'trening') === 'trening' && !x.done) : null;
    const planZone = plan && plan.length ? Math.max(...plan.map((x) => { const z = rpeZone(x.rpe); return z == null ? 2 : z; })) : null;
    const limited = cap < 4;
    if (!key) {
      if (form == null && !limited) key = 'innsjekk';
      else if (plan && plan.length) key = zone != null && planZone > zone ? 'lettere' : 'plan';
      else if (plan && !plan.length) key = 'fri';
      else key = limited ? 'tilpass' : 'tren';
    }
    return {
      key, zone, zoneName: zone == null ? null : DD_ZONE[zone], cap, limited,
      formZone, planZone, planned: plan, injuries: inj, reasons,
    };
  }

  // ---------- Signaler: alt utøveren har svart, samlet ----------
  // Øktfølelse (1–5) og RPE, innsjekk (søvn, stress, humør, ømhet; 5 = best), ukeoppfølging (vurderinger og hurtigvalg),
  // kosthold (logget energi), skader og kartlegging. Brukes av form, råd, ernæring og kroppsfiguren.
  const NEG_TAGS = ['lite-sovn', 'sliten', 'vondt', 'syk', 'stress', 'lite-tid'];
  // Sykdom registrert én gang (S5, R5): gjelder fra startdato til «Frisk igjen», høyst 14 dager.
  // kind 'hals' = forkjølet, bare over halsen (rolig aktivitet går an); 'kropp' = feber eller syk i kroppen (hvile).
  function illnessOn(p, date) {
    const x = p && p.illness;
    if (!x || !/^\d{4}-\d{2}-\d{2}$/.test(String(x.from)) || x.from > date) return null;
    if (x.until && x.until < date) return null;
    if (daysBetween(x.from, date) > 14) return null;
    return { from: x.from, kind: x.kind === 'kropp' ? 'kropp' : 'hals' };
  }
  // Planlagte økter som ikke passer med det som har skjedd (S5): syk, aktiv skade eller reise.
  // Gir hver økt et forslag (rpe og minutter) som klienten kan legge inn med ett trykk. Bare økter som ikke er gjort,
  // fra i dag og en uke frem. Sykdom regnes for i dag og to dager til; skade for hele uka; reise for reisedagene.
  function planConflicts(items, p, today, opts) {
    opts = opts || {};
    const t = today, end = addDays(t, 7);
    const ill = illnessOn(p, t);
    const inj = (p && p.injuries || []).filter((i) => i.status !== 'gjenopptatt').map((i) => i.area).filter(Boolean);
    const trips = (opts.events || (p && p.events) || []).filter((e) => e && e.kind === 'reise' && /^\d{4}-\d{2}-\d{2}$/.test(e.date));
    const onTrip = (d) => trips.find((e) => e.date <= d && (e.end && e.end >= e.date ? e.end : e.date) >= d);
    const out = [];
    for (const x of items || []) {
      if (!x || x.kind !== 'trening' || x.done || !x.date || x.date < t || x.date > end) continue;
      const rpe = num(x.rpe), min = num(x.minutes);
      let f = null;
      if (ill && x.date <= addDays(t, 2)) {
        f = ill.kind === 'kropp' ? { why: 'syk', text: 'Syk: hvil, eller en rolig gåtur', rpe: 1, minutes: 20 }
          : { why: 'syk', text: 'Forkjølet: bare rolig aktivitet', rpe: 3, minutes: Math.min(min || 30, 30) };
      } else if (inj.length && (rpe == null || rpe >= 7)) {
        f = { why: 'skade', text: `Aktiv skade: ${inj.slice(0, 2).join(', ')}. Moderat, og tren rundt det som er vondt`, t: 'Aktiv skade', v: inj.slice(0, 2).join(', '), rpe: 5, minutes: min };
      } else if (onTrip(x.date) && (rpe == null || rpe >= 7)) {
        f = { why: 'reise', text: 'Reisedag: kortere og roligere', rpe: 4, minutes: Math.min(min || 45, 45) };
      }
      if (!f) continue;
      // Allerede like lett eller lettere: ingenting å endre.
      if (rpe != null && rpe <= f.rpe && (f.minutes == null || (min != null && min <= f.minutes))) continue;
      out.push(Object.assign({ id: x.id, date: x.date, title: x.title || 'Økt', fromRpe: rpe, fromMinutes: min }, f));
    }
    return out.sort((a, b) => a.date.localeCompare(b.date));
  }
  function signals(p, today) {
    p = p || {};
    const t = today || dayKey(new Date());
    const d14 = addDays(t, -13), d7 = addDays(t, -6);
    const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);
    const ss = (p.sessions || []).filter((x) => x.date >= d14 && x.date <= t);
    const feels = ss.filter((x) => num(x.feel) > 0).sort((a, b) => a.date.localeCompare(b.date));
    const feel = avg(feels.map((x) => num(x.feel)));
    const last = feels[feels.length - 1] || null;
    const hard7 = ss.filter((x) => x.date >= d7 && num(x.rpe) >= 9).length;
    const cs = (p.checkins || []).filter((c) => c.date >= d14 && c.date <= t);
    const col = (k) => { const v = cs.map((c) => num(c[k])).filter((x) => x != null && x > 0); return v.length >= 3 ? avg(v) : null; };
    const rvs = (p.reviews || []).filter((r) => r.weekStart >= addDays(t, -13)).sort((a, b) => b.weekStart.localeCompare(a.weekStart));
    const rv = rvs[0] || null;
    const rvAvg = rv ? avg(Object.values(rv.ratings || {}).map(Number).filter((x) => x > 0)) : null;
    const tags = rv && Array.isArray(rv.tags) ? rv.tags : [];
    const byDay = {};
    for (const f of p.foods || []) {
      if (f.date < d7 || f.date > t) continue;
      const k = f.n && num(f.n.kcal) != null ? num(f.n.kcal) * (num(f.grams) || 0) / 100 : 0;
      byDay[f.date] = (byDay[f.date] || 0) + k;
    }
    const fd = Object.keys(byDay).filter((d) => d !== t);
    const intake = fd.length ? Math.round(avg(fd.map((d) => byDay[d]))) : null;
    const injuries = (p.injuries || []).filter((i) => i.status !== 'gjenopptatt');
    const ill = illnessOn(p, t);
    const sleep = col('sleepHours'), sleepQ = col('sleepQuality'), stress = col('stress'), mood = col('mood'), sore = col('soreness');
    const flags = {
      lowSleep: (sleep != null && sleep < 7) || (sleepQ != null && sleepQ <= 2.5) || tags.includes('lite-sovn'),
      stressed: (stress != null && stress <= 2.5) || tags.includes('stress'),
      lowMood: (mood != null && mood <= 2.5),
      lowFeel: (feels.length >= 2 && feel <= 2.5) || (last != null && num(last.feel) <= 2 && daysBetween(last.date, t) <= 2),
      tired: tags.includes('sliten') || (sore != null && sore <= 2.2) || hard7 >= 3,
      sick: tags.includes('syk') || !!ill,
      ill: !!ill, sickBody: !!(ill && ill.kind === 'kropp'),
      pain: tags.includes('vondt') || injuries.length > 0,
      motivated: tags.includes('motivasjon') || tags.includes('disiplin') || (rv && num((rv.ratings || {}).motivasjon) >= 8),
    };
    return {
      feel: r1(feel), feelN: feels.length, lastFeel: last ? num(last.feel) : null, lastFeelDate: last ? last.date : null, hard7,
      sleep: r1(sleep), sleepQ: r1(sleepQ), stress: r1(stress), mood: r1(mood), soreness: r1(sore),
      review: rv ? { weekStart: rv.weekStart, avg: r1(rvAvg), tags } : null,
      intakeKcal: intake, intakeDays: fd.length, injuries: injuries.length, flags,
    };
  }
  // Råd ut fra signalene, korte og konkrete.
  function signalTips(sg) {
    const f = sg.flags, out = [];
    if (f.sick) out.push(f.ill && !f.sickBody ? 'Du er forkjølet. Bare rolig aktivitet til du er frisk, og ingen harde økter.' : f.sickBody ? 'Du er syk. Ingen trening før du har vært feberfri et døgn. Rolig gange er nok.' : 'Du har krysset av for syk denne uka. Ingen harde økter før du er frisk. Rolig gange er nok.');
    if (f.lowSleep) out.push(`Søvnen er lav${sg.sleep != null ? ` (snitt ${String(sg.sleep).replace('.', ',')} t)` : ''}. Legg deg 30 minutter tidligere i en uke, og unngå skjerm siste halvtimen.`);
    if (f.stressed) out.push('Mye stress siste uker. Velg rolige økter når stresset er høyt, og legg inn en kort pusteøvelse etter trening.');
    if (f.lowFeel) out.push(`Kroppen har føltes tung på øktene${sg.feel != null ? ` (snitt ${String(sg.feel).replace('.', ',')}/5)` : ''}. Ta en lettere økt eller en hviledag før neste harde.`);
    if (f.tired && !f.lowFeel) out.push(sg.hard7 >= 3 ? `${sg.hard7} veldig harde økter siste 7 dager. Legg inn en rolig dag mellom de harde.` : 'Du er sliten. Kutt litt i volumet og prioriter søvn og mat.');
    if (f.lowMood) out.push('Humøret har vært lavt. Tren gjerne sammen med andre, og snakk med noen du stoler på hvis det varer.');
    if (f.motivated && !out.length) out.push('Du er motivert og disiplinert. Bra! Hold planen og øk bare litt om gangen.');
    return out;
  }

  // ---------- Smart minne: mønstre i egne data ----------
  // Ser etter sammenhenger over de siste 120 dagene. Et mønster vises bare når det finnes nok punkter
  // på begge sider (minst 3 i hver gruppe, 6 totalt) og forskjellen er tydelig. Alt regnes lokalt.
  const WD_NO = ['søndag', 'mandag', 'tirsdag', 'onsdag', 'torsdag', 'fredag', 'lørdag'];
  const SLEEP_B = [['u6', 0, 6], ['6-7', 6, 7], ['7-8', 7, 8], ['8+', 8, 99]];
  function patternData(p, today) {
    p = p || {};
    const t = today || dayKey(new Date());
    const from = addDays(t, -119);
    const ck = new Map();
    for (const c of p.checkins || []) if (c && c.date >= from && c.date <= t) ck.set(c.date, c);
    const ss = (p.sessions || []).filter((s) => s && s.date >= from && s.date <= t);
    const val = (c, k) => { const v = c ? num(c[k]) : null; return v != null && v > 0 ? v : null; };
    return { t, ck, ss, val };
  }
  const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const r1 = (v) => (v == null ? null : Math.round(v * 10) / 10);
  const nf = (v) => String(r1(v)).replace('.', ',');
  function splitDiff(a, b, minEach, minDiff) {
    if (a.length < minEach || b.length < minEach || a.length + b.length < 6) return null;
    const d = mean(a) - mean(b);
    return Math.abs(d) >= minDiff ? { d, a: mean(a), b: mean(b), n: a.length + b.length } : null;
  }

  function patterns(p, today) {
    const { ck, ss, val } = patternData(p, today);
    const out = [];
    const felt = ss.filter((s) => num(s.feel) > 0);
    // 1. Søvn natten før og hvordan økta kjentes.
    {
      const hi = [], lo = [];
      for (const s of felt) { const h = val(ck.get(s.date), 'sleepHours'); if (h == null) continue; (h >= 7.5 ? hi : h < 7 ? lo : []).push(num(s.feel)); }
      const r = splitDiff(hi, lo, 3, 0.4);
      if (r && r.d > 0) out.push({ key: 'sleep-feel', area: 'sovn', good: true, n: r.n, strength: r.d,
        text: `Øktene dine føles ${nf(r.d)} poeng bedre (av 5) når du har sovet minst 7,5 timer enn under 7 timer.`,
        tip: 'Kvelden før en viktig økt: legg deg tidlig.' });
    }
    // 2. Stress og øktfølelse (stress 5 = rolig).
    {
      const calm = [], hard = [];
      for (const s of felt) { const v = val(ck.get(s.date), 'stress'); if (v == null) continue; (v >= 4 ? calm : v <= 2 ? hard : []).push(num(s.feel)); }
      const r = splitDiff(calm, hard, 3, 0.4);
      if (r && r.d > 0) out.push({ key: 'stress-feel', area: 'hode', good: true, n: r.n, strength: r.d,
        text: `Stressede dager trekker øktene ned med ${nf(r.d)} poeng.`,
        tip: 'På stressede dager: velg en rolig økt, så sparer du de harde til du er mer i balanse.' });
    }
    // 3. Beste ukedag.
    if (felt.length >= 10) {
      const all = mean(felt.map((s) => num(s.feel)));
      const by = {};
      for (const s of felt) { const w = new Date(s.date + 'T12:00:00').getDay(); (by[w] = by[w] || []).push(num(s.feel)); }
      let best = null;
      for (const w of Object.keys(by)) if (by[w].length >= 3) { const a = mean(by[w]); if (!best || a > best.a) best = { w: Number(w), a, n: by[w].length }; }
      if (best && best.a - all >= 0.4) out.push({ key: 'weekday', area: 'plan', good: true, n: best.n, strength: best.a - all,
        text: `Du er sterkest på ${WD_NO[best.w]}er: øktene da får ${nf(best.a)} av 5 mot ${nf(all)} ellers.`,
        tip: `Legg den viktigste økta i uka på ${WD_NO[best.w]}.` });
    }
    // 4. Økttype du trives best med.
    if (felt.length >= 8) {
      const all = mean(felt.map((s) => num(s.feel)));
      const by = {};
      for (const s of felt) { const k = String(s.type || '').trim(); if (k) (by[k] = by[k] || []).push(num(s.feel)); }
      const rows = Object.keys(by).filter((k) => by[k].length >= 3).map((k) => ({ k, a: mean(by[k]), n: by[k].length })).sort((x, y) => y.a - x.a);
      if (rows.length >= 2 && rows[0].a - all >= 0.4) out.push({ key: 'type-feel', area: 'plan', good: true, n: rows[0].n, strength: rows[0].a - all,
        text: `${rows[0].k} er økta du trives best med (${nf(rows[0].a)} av 5).`, tip: 'Bruk den som belønning i tunge uker.' });
    }
    // 5. Harde økter og kroppen dagen etter (ømhet 5 = ikke øm).
    {
      const hard = new Set(ss.filter((s) => num(s.rpe) >= 8).map((s) => s.date));
      const any = new Set(ss.map((s) => s.date));
      const afterHard = [], afterRest = [];
      for (const [d, c] of ck) {
        const prev = addDays(d, -1); const v = val(c, 'soreness'); if (v == null) continue;
        if (hard.has(prev)) afterHard.push(v); else if (!any.has(prev)) afterRest.push(v);
      }
      const r = splitDiff(afterRest, afterHard, 3, 0.6);
      if (r && r.d > 0) out.push({ key: 'hard-sore', area: 'kropp', good: false, n: r.n, strength: r.d,
        text: `Dagen etter en hard økt er kroppen tydelig stivere (${nf(r.b)} mot ${nf(r.a)} av 5).`,
        tip: 'Legg en rolig dag eller mobilitet etter de harde øktene.' });
    }
    // 6. Humør dagen etter trening.
    {
      const any = new Set(ss.map((s) => s.date));
      const aft = [], rest = [];
      for (const [d, c] of ck) { const v = val(c, 'mood'); if (v == null) continue; (any.has(addDays(d, -1)) ? aft : rest).push(v); }
      const r = splitDiff(aft, rest, 4, 0.4);
      if (r && r.d > 0) out.push({ key: 'train-mood', area: 'hode', good: true, n: r.n, strength: r.d,
        text: `Humøret ditt er ${nf(r.d)} poeng bedre dagen etter at du har trent.`, tip: 'Selv en kort økt teller på tunge dager.' });
    }
    // 7. Søvn og ømhet: sover du lite, kjennes kroppen mer øm.
    {
      const hi = [], lo = [];
      for (const [, c] of ck) { const h = val(c, 'sleepHours'), v = val(c, 'soreness'); if (h == null || v == null) continue; (h >= 7.5 ? hi : h < 6.5 ? lo : []).push(v); }
      const r = splitDiff(hi, lo, 3, 0.5);
      if (r && r.d > 0) out.push({ key: 'sleep-sore', area: 'sovn', good: false, n: r.n, strength: r.d,
        text: 'Netter under 6,5 timer gir en stivere kropp dagen etter.', tip: 'Søvn er den billigste restitusjonen du har.' });
    }
    // 9. Uker med mange harde økter og hvordan øktene kjennes uka etter.
    {
      const wk = {};
      const mon = (d) => addDays(d, -((new Date(d + 'T12:00:00').getDay() + 6) % 7));
      for (const s of ss) { const w = mon(s.date); const o = wk[w] = wk[w] || { hard: 0, feel: [] }; if (num(Number(s.rpe)) >= 7) o.hard++; if (num(s.feel) > 0) o.feel.push(num(s.feel)); }
      const heavy = [], light = [];
      for (const w of Object.keys(wk)) {
        const nx = wk[addDays(w, 7)];
        if (!nx || !nx.feel.length) continue;
        const f = mean(nx.feel);
        if (wk[w].hard >= 4) heavy.push(f); else if (wk[w].hard <= 2) light.push(f);
      }
      const r = splitDiff(light, heavy, 3, 0.3);
      if (r && r.d > 0) out.push({ key: 'hard-weeks', area: 'plan', good: false, n: r.n, strength: r.d,
        text: `Uka etter en uke med fire eller flere harde økter kjennes øktene ${nf(r.d)} poeng tyngre (av 5).`,
        tip: 'To eller tre harde økter i uka og resten rolige passer deg bedre.' });
    }
    // 8. Det samme som går igjen i ukeoppfølgingen.
    {
      const rv = (p.reviews || []).slice().sort((a, b) => b.weekStart.localeCompare(a.weekStart)).slice(0, 6);
      if (rv.length >= 4) {
        const cnt = {};
        for (const r of rv) for (const tg of r.tags || []) cnt[tg] = (cnt[tg] || 0) + 1;
        const neg = { 'lite-sovn': 'Lite søvn', stress: 'Stress', sliten: 'Slitenhet', vondt: 'Vondt et sted', syk: 'Sykdom' };
        const top = Object.keys(neg).filter((k) => cnt[k] >= 3).sort((a, b) => cnt[b] - cnt[a])[0];
        if (top) out.push({ key: 'review-' + top, area: top === 'lite-sovn' ? 'sovn' : top === 'stress' ? 'hode' : 'kropp', good: false, n: rv.length, strength: cnt[top] / rv.length,
          text: `${neg[top]} går igjen: ${cnt[top]} av de ${rv.length} siste ukene.`, tip: 'Det som går igjen er det som lønner seg å gjøre noe med først.' });
      }
    }
    return out.sort((a, b) => b.strength - a.strength);
  }

  // ---------- Ukestruktur: evidensbaserte forslag ----------
  // Ser på de siste fire ukene: hvor mange økter og harde økter, hvordan styrketreningen er delt opp,
  // energibalansen og formen. Foreslår en uke med færre harde og flere rolige dager når det trengs,
  // og et oppsett (fullkropp, overkropp/underkropp eller push/pull/bein) som passer antall styrkedager.
  const UPPER_R = ['bryst', 'rygg', 'skuldre', 'armer'], LOWER_R = ['lar', 'sete', 'baklar', 'legger'];
  function strengthFocus(s) {
    const w = sessionRegions(s);
    if (!w) return 'ukjent';
    const u = UPPER_R.reduce((a, k) => a + (w[k] || 0), 0), l = LOWER_R.reduce((a, k) => a + (w[k] || 0), 0);
    if (u >= 1 && l >= 1) return 'full';
    return u > l ? 'over' : l > u ? 'under' : 'ukjent';
  }
  const EVIDENCE = {
    deficit: { text: 'I et kaloriunderskudd bygger du mindre muskler, mens styrken kan holdes godt. Behold de tunge løftene, men kutt antall sett og antall harde dager.', src: 'Murphy og Koehler 2022, Helms mfl. 2014' },
    reds: { text: 'For lite energi over tid gir dårligere restitusjon og flere sykdommer og skader.', src: 'IOC-konsensus om RED-S 2023' },
    freq: { text: 'Hver muskelgruppe trent to ganger i uka gir mer muskelvekst enn én gang.', src: 'Schoenfeld, Ogborn og Krieger 2016' },
    split: { text: 'Fullkropp og delt program gir like god fremgang når den ukentlige mengden er lik. Velg oppsettet som passer uka og restitusjonen din.', src: 'Schoenfeld, Grgic og Krieger 2019, Ramos-Campo mfl. 2024' },
    rest48: { text: 'Samme muskelgruppe trenger omtrent 48 timer mellom harde økter.', src: 'ACSM 2009' },
    polar: { text: 'Utholdenhetsutøvere i verdenstoppen gjør rundt 80 prosent av treningen rolig og 20 prosent hardt.', src: 'Seiler 2010, Stöggl og Sperlich 2014' },
    concurrent: { text: 'Harde intervaller rett før tung beintrening svekker styrkeøkta. Legg dem samme dag med noen timers mellomrom, eller med en rolig dag mellom.', src: 'Wilson mfl. 2012' },
    strength2: { text: 'Voksne anbefales styrketrening minst to dager i uka. Det tar vare på muskler og skjelett og gjør også utholdenhetsutøvere bedre.', src: 'WHO 2020, Rønnestad og Mujika 2014' },
    rest: { text: 'Minst én hel hviledag i uka gir kroppen tid til å hente seg inn.', src: 'ACSM 2009' },
  };
  const SPLITS = {
    2: { name: 'Fullkropp', list: ['Fullkropp A', 'Fullkropp B'] },
    3: { name: 'Fullkropp', list: ['Fullkropp A', 'Fullkropp B', 'Fullkropp A'] },
    4: { name: 'Overkropp og underkropp', list: ['Overkropp', 'Underkropp', 'Overkropp', 'Underkropp'] },
    5: { name: 'Push, pull, bein', list: ['Push', 'Pull', 'Bein', 'Overkropp', 'Underkropp'] },
    6: { name: 'Push, pull, bein', list: ['Push', 'Pull', 'Bein', 'Push', 'Pull', 'Bein'] },
  };
  const SPLIT_EX = {
    'Fullkropp A': 'Knebøy, benkpress, roing, planke', 'Fullkropp B': 'Markløft, skulderpress, pull-ups, utfall',
    Overkropp: 'Benkpress, roing, skulderpress, nedtrekk', Underkropp: 'Knebøy, rumensk markløft, utfall, tåhev',
    Push: 'Benkpress, skulderpress, dips, triceps', Pull: 'Roing, pull-ups, nedtrekk, biceps', Bein: 'Knebøy, rumensk markløft, utfall, tåhev',
  };
  const mondayOf = (d) => addDays(d, -((new Date(d + 'T12:00:00').getDay() + 6) % 7));
  // Belastning på nervesystemet (CNS). Tunge løft, sprint, hopp, harde intervaller og kamp krever mer av nervesystemet
  // enn musklene alene, og trenger rundt 48 timer før neste like tunge økt. Nivå per økt: 0 lite, 1 lett, 2 middels, 3 tung.
  const CNS_WORDS = /sprint|hopp|plyo|spenst|maks|1rm|tung|eksplosiv|kast|test|konkurranse|kamp|løp på tid/i;
  function cnsLevel(s) {
    const r = num(Number(s.rpe)) || 0; const t = s.type || s.sessionType || '';
    const word = CNS_WORDS.test(`${s.title || ''} ${s.note || ''}`);
    if (t === 'restitusjon') return 0;
    let lv;
    if (t === 'kraft') lv = r >= 6 ? 3 : 2;
    else if (t === 'styrke') lv = r >= 8 ? 3 : r >= 6 ? 2 : 1;
    else if (t === 'kamp') lv = r >= 7 ? 3 : 2;
    else if (t === 'sparring') lv = r >= 8 ? 3 : r >= 6 ? 2 : 1;
    else if (t === 'kondisjon') lv = r >= 8 || num(s.sprints) > 0 ? 3 : r >= 6 ? 2 : 0;
    else if (t === 'teknikk') lv = r >= 8 ? 2 : 1;
    else lv = r >= 8 ? 3 : r >= 6 ? 2 : 1;
    if (word && r >= 7) lv = 3;
    return lv;
  }
  function cnsLoad(p, today) {
    p = p || {};
    const t = today || dayKey(new Date());
    const ss = (p.sessions || []).filter((s) => s && s.date && s.date >= addDays(t, -13) && s.date <= t && Number(s.minutes) > 0);
    if (ss.length < 2) return null;
    const lv = ss.map((s) => ({ date: s.date, lv: cnsLevel(s), type: s.type }));
    const hard = lv.filter((x) => x.lv === 3);
    const hard7 = hard.filter((x) => x.date >= addDays(t, -6)).length;
    // Tunge økter med under 48 timer imellom (samme dag eller dagen etter), siste 14 dager.
    const hd = [...new Set(hard.map((x) => x.date))].sort();
    let close = 0;
    for (let i = 1; i < hd.length; i++) if (daysBetween(hd[i - 1], hd[i]) <= 1) close++;
    const byDay = {};
    for (const x of lv) if (x.lv >= 2) (byDay[x.date] = byDay[x.date] || []).push(x);
    const sameDay = Object.values(byDay).filter((a) => a.length >= 2 && a.some((x) => x.lv === 3)).length;
    const lastHard = hd.length ? hd[hd.length - 1] : null;
    const sinceHard = lastHard ? daysBetween(lastHard, t) : null;
    // Tegn på at nervesystemet ikke har hentet seg inn.
    const ck = (p.checkins || []).filter((c) => c.date >= addDays(t, -13) && c.date <= t).sort((a, b) => a.date.localeCompare(b.date));
    const avgOf = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const series = (k) => ck.map((c) => num(c[k])).filter((v) => v != null && v > 0);
    const trend = (k) => { const v = series(k); if (v.length < 5) return null; const last = avgOf(v.slice(-3)); const base = avgOf(v.slice(0, -3)); return base ? (last - base) / base : null; };
    const hrvT = trend('hrv'), rhrT = trend('restingHr');
    const sg = signals(p, t);
    const sig = [];
    if (hrvT != null && hrvT <= -0.1) sig.push(['hrv', 'HRV lavere enn vanlig']);
    if (rhrT != null && rhrT >= 0.06) sig.push(['rhr', 'Hvilepulsen høyere enn vanlig']);
    if (sg.flags.lowFeel) sig.push(['feel', 'Øktene har kjentes tunge']);
    if (sg.flags.lowSleep) sig.push(['sleep', 'Lite søvn']);
    if (sg.flags.stressed) sig.push(['stress', 'Mye stress']);
    if (sg.flags.lowMood) sig.push(['mood', 'Lite overskudd og humør']);
    if (sg.flags.sick) sig.push(['sick', 'Syk']);
    const maxHard = sig.length >= 2 || sg.flags.sick ? 2 : 3;
    const pts = hard7 * 0.9 + close * 0.8 + sameDay * 0.5 + Math.min(3, sig.length) * 0.8;
    const n = pts <= 1.2 ? 1 : pts <= 2.6 ? 2 : pts <= 4 ? 3 : pts <= 5.5 ? 4 : 5;
    const status = n <= 2 ? 'ok' : n === 3 ? 'folg' : 'hoy';
    const tips = [];
    if (sg.flags.sick) tips.push(sg.flags.ill && !sg.flags.sickBody ? { key: 'sick', text: 'Forkjølet: ingen tunge økter.', tip: 'Bare rolig aktivitet til du er frisk.' } : { key: 'sick', text: 'Syk: ingen tunge økter.', tip: 'Vent til du har vært feberfri et døgn. Rolig gange holder.' });
    if (sig.length && sinceHard != null && sinceHard <= 1 && !sg.flags.sick)
      tips.push({ key: 'today', text: 'I dag: rolig økt eller hvile.', tip: `Neste tunge økt tidligst ${addDays(lastHard, 2) <= t ? 'i morgen' : 'om to dager'}. Rolig kondisjon, mobilitet eller teknikk holder nervesystemet i gang uten å tappe det.` });
    if (hard7 > maxHard) tips.push({ key: 'many', text: `${hard7} CNS-tunge økter de siste 7 dagene.`, tip: `Hold det til ${maxHard} i uka: gjør én av dem om til rolig kondisjon eller teknikk, og legg de tunge der du er mest uthvilt.` });
    if (close >= 1) tips.push({ key: 'close', text: `${close === 1 ? 'To tunge økter' : `${close + 1} tunge økter`} med under 48 timer imellom.`, tip: 'La det gå minst 48 timer mellom de tyngste øktene: tunge løft, sprint, hopp, harde intervaller og kamp.' });
    if (sameDay >= 1) tips.push({ key: 'same', text: 'Tunge løft og harde intervaller samme dag.', tip: 'Ta de tunge løftene og det eksplosive først, eller skill øktene med minst 6 timer.' });
    if (sig.length && hard7 >= 2 && !sg.flags.sick) tips.push({ key: 'signs', text: 'Tegn på at nervesystemet henger etter.', tip: 'Behold intensiteten, men kutt volumet: 30–50 % færre tunge sett, stopp 2–3 repetisjoner før det stopper, og korte drag med full pause.' });
    if (status !== 'ok' && hard.some((x) => x.type === 'kraft' || x.type === 'kondisjon')) tips.push({ key: 'quality', text: 'Sprint og hopp: kvalitet foran mengde.', tip: 'Full pause mellom dragene (rundt 1 minutt per 10 sekunder innsats), og stopp når farten eller høyden faller.' });
    if (status === 'hoy') tips.push({ key: 'sleep', text: 'Søvn henter inn nervesystemet best.', tip: '8–9 timer etter tunge dager, og karbohydrat og protein innen en time etter økta.' });
    return { level: n, status, hard7, maxHard, close, sameDay, lastHard, sinceHard, signs: sig.map((x) => x[1]), tips };
  }
  function trainingAdvice(p, today) {
    p = p || {};
    // Tar både hele tilstanden (med athlete) og et ferdig sammenslått utøverobjekt.
    if (p.athlete) {
      const lw = (p.checkins || []).filter((c) => Number(c.bodyMassKg) > 0).sort((a, b) => b.date.localeCompare(a.date))[0];
      p = Object.assign({}, p.athlete, { weightKg: lw ? Number(lw.bodyMassKg) : p.athlete.weightKg, sessions: p.sessions, checkins: p.checkins,
        profileAnswers: p.profile && p.profile.answers, profileRaw: p.profile && p.profile.raw, profileOwn: p.profile && p.profile.own, reviews: p.reviews, foods: p.foods, injuries: p.injuries });
    }
    const t = today || dayKey(new Date());
    const ss = (p.sessions || []).filter((s) => s && s.date >= addDays(t, -27) && s.date <= t);
    if (ss.length < 4) return null;
    const first = ss.reduce((a, s) => (s.date < a ? s.date : a), t);
    const weeks = Math.max(2, (daysBetween(first, t) + 1) / 7);
    const per = (n) => Math.round(n / weeks * 10) / 10;
    const rpe = (s) => num(Number(s.rpe)) || 0;
    const hard = (s) => rpe(s) >= 7;
    const isStr = (s) => s.type === 'styrke' || s.type === 'kraft';
    const isSport = (s) => s.type === 'teknikk' || s.type === 'sparring' || s.type === 'kamp';
    const days = new Set(ss.map((s) => s.date));
    const cur = { sessions: per(ss.length), days: per(days.size), hard: per(ss.filter(hard).length),
      strength: per(ss.filter(isStr).length), endurance: per(ss.filter((s) => s.type === 'kondisjon').length), sport: per(ss.filter(isSport).length) };
    // Harde styrkeøkter på samme muskler to dager på rad.
    const strByDate = {};
    for (const s of ss) if (isStr(s) && hard(s)) (strByDate[s.date] = strByDate[s.date] || []).push(strengthFocus(s));
    let backToBack = 0;
    for (const d of Object.keys(strByDate)) {
      const nx = strByDate[addDays(d, 1)];
      if (nx && strByDate[d].some((a) => nx.some((b) => a === b || a === 'full' || b === 'full'))) backToBack++;
    }
    const foci = ss.filter(isStr).map(strengthFocus);
    const fullShare = foci.length ? foci.filter((x) => x === 'full').length / foci.length : 0;
    const goal = goalOf(p);
    const need = energyNeeds(p, t);
    const sg = signals(p, t);
    const deficitPlan = !!(need && need.cutOk);
    const deficitEaten = !!(need && sg.intakeKcal != null && sg.intakeDays >= 4 && sg.intakeKcal < (need.base + need.training) * 0.9);
    const deficit = deficitPlan || deficitEaten;
    const strained = !!(sg.flags.sick || sg.flags.lowFeel || sg.flags.lowSleep || sg.flags.tired);
    let H = goal === 'utholdenhet' ? 3 : goal === 'helse' ? 3 : 4;
    if (deficit) H = Math.min(H, 3);
    if (strained) H -= 1;
    H = Math.max(2, H);
    // Hvor mange økter av hvert slag uka skal ha. Antall økter holdes omtrent som nå, men høyst seks.
    let S = Math.max(2, Math.min(deficit ? 4 : 6, Math.round(cur.strength)));
    let K = Math.min(4, Math.round(cur.sport));
    let E = Math.round(cur.endurance);
    if (goal === 'utholdenhet') E = Math.max(3, E);
    if (deficit && goal === 'vektned') E = Math.max(2, E);
    // Kuttes i denne rekkefølgen til uka har høyst seks økter: rolig kondisjon først, så det som ikke er hovedtreningen.
    const minE = goal === 'utholdenhet' ? 3 : 1, endu = goal === 'utholdenhet';
    const strFirst = cur.strength >= cur.sport;
    const steps = [() => E > minE && E--].concat(strFirst
      ? [() => K > 2 && K--, () => !endu && E > 0 && E--, () => S > 2 && S--]
      : [() => S > 2 && S--, () => K > 2 && K--, () => !endu && E > 0 && E--], [() => E > 0 && E--, () => K > 0 && K--]);
    while (S + K + E > 6) { for (const f of steps) if (f()) break; }
    const split = SPLITS[S];
    // Prioritet for de harde dagene følger målet.
    const slots = [];
    for (let i = 0; i < K; i++) slots.push({ type: 'sport' });
    for (let i = 0; i < S; i++) slots.push({ type: 'styrke' });
    for (let i = 0; i < E; i++) slots.push({ type: 'kondisjon' });
    const order = goal === 'utholdenhet' ? ['kondisjon', 'styrke', 'sport'] : goal === 'prestasjon' && K ? ['sport', 'styrke', 'kondisjon'] : ['styrke', 'sport', 'kondisjon'];
    const maxHard = { kondisjon: goal === 'utholdenhet' ? 2 : 1, styrke: S >= 4 ? (goal === 'utholdenhet' ? 1 : 3) : (goal === 'utholdenhet' ? 1 : 2), sport: 2 };
    let left = Math.min(H, slots.length);
    for (const ty of order) {
      let n = 0;
      for (const sl of slots) if (sl.type === ty && left > 0 && n < maxHard[ty] && !sl.hard) { sl.hard = true; n++; left--; }
    }
    for (const ty of order) for (const sl of slots) if (sl.type === ty && left > 0 && !sl.hard) { sl.hard = true; left--; }
    const hardSlots = slots.filter((x) => x.hard), easySlots = slots.filter((x) => !x.hard);
    const HD = { 1: [2], 2: [0, 3], 3: [0, 2, 4], 4: [0, 2, 4, 6], 5: [0, 1, 3, 4, 6], 6: [0, 1, 2, 3, 4, 5] }[hardSlots.length] || [];
    const week = Array.from({ length: 7 }, (_, i) => ({ day: i, slot: null }));
    hardSlots.forEach((sl, i) => { week[HD[i]].slot = sl; });
    const free = week.filter((d) => !d.slot);
    // Rolige økter rett etter en hard dag, hviledagen sist i uka eller før en hard dag.
    free.sort((a, b) => (week[(b.day + 6) % 7].slot && week[(b.day + 6) % 7].slot.hard ? 1 : 0) - (week[(a.day + 6) % 7].slot && week[(a.day + 6) % 7].slot.hard ? 1 : 0) || a.day - b.day);
    easySlots.forEach((sl, i) => { if (free[i]) free[i].slot = sl; });
    let si = 0;
    const sportName = (p.sport && sportOf(p.sport).label) || 'Idrettsøkt';
    const SHORT = { 'Fullkropp A': 'Full A', 'Fullkropp B': 'Full B', Overkropp: 'Over', Underkropp: 'Under', Intervaller: 'Intervall', 'Rolig kondisjon': 'Rolig' };
    const out = week.map((d) => {
      const sl = d.slot;
      if (!sl) return { day: d.day, kind: 'hvile', title: 'Hvile', intensity: 'hvile', details: 'Gåtur eller lett mobilitet hvis du vil.' };
      if (sl.type === 'styrke') {
        const name = split.list[si++ % split.list.length];
        return { day: d.day, kind: 'trening', sessionType: 'styrke', title: name, intensity: sl.hard ? 'hard' : 'moderat',
          minutes: sl.hard ? 60 : 45, rpe: sl.hard ? 8 : 6,
          details: `${SPLIT_EX[name]}. ${sl.hard ? 'Tunge sett, 1–2 repetisjoner i reserve.' : 'Samme vekter, færre sett (2–3). Stopp 3 repetisjoner før det stopper.'}` };
      }
      if (sl.type === 'kondisjon') return { day: d.day, kind: 'trening', sessionType: 'kondisjon', title: sl.hard ? 'Intervaller' : 'Rolig kondisjon',
        intensity: sl.hard ? 'hard' : 'lett', minutes: sl.hard ? 45 : 40, rpe: sl.hard ? 8 : 3,
        details: sl.hard ? 'For eksempel 4 x 4 minutter hardt med 3 minutter rolig pause.' : 'Så rolig at du kan snakke hele veien (sone 1–2).' };
      return { day: d.day, kind: 'trening', sessionType: sl.hard ? 'sparring' : 'teknikk', title: sl.hard ? `${sportName}: hard økt` : `${sportName}: teknikk`,
        intensity: sl.hard ? 'hard' : 'moderat', minutes: sl.hard ? 75 : 60, rpe: sl.hard ? 8 : 5,
        details: sl.hard ? 'Kamp, sparring eller spillform i høyt tempo.' : 'Teknikk og taktikk i rolig tempo.' };
    });
    for (const d of out) d.short = d.kind === 'hvile' ? 'Hvile' : SHORT[d.title] || (d.sessionType === 'teknikk' ? 'Idrett' : d.sessionType === 'sparring' ? 'Kamp' : d.title);
    // Funn, viktigst først.
    const items = [], ev = new Set();
    if (deficit && cur.hard >= 4) {
      items.push({ key: 'deficit-hard', warn: true, text: `Du har hatt ${nf(cur.hard)} harde økter i uka samtidig som du ${deficitPlan ? 'har et mål med kaloriunderskudd' : 'har spist mindre enn du forbruker'}.`,
        tip: `Gå ned til ${H} harde dager og gjør resten rolige. Behold de tunge løftene, men kutt antall sett.` });
      ev.add('deficit'); ev.add('reds');
    } else if (strained && cur.hard >= 3) {
      items.push({ key: 'strained', warn: true, text: 'Søvnen, formen eller øktfølelsen tyder på at du ikke henter deg helt inn.', tip: `Hold deg til ${H} harde dager denne uka, og gjør resten rolige.` });
    } else if (!deficit && cur.hard > H + 0.5) {
      items.push({ key: 'many-hard', warn: true, text: `Du har hatt ${nf(cur.hard)} harde økter i uka.`, tip: `${H} harde dager og resten rolige gir bedre restitusjon og mer igjen for de harde.` });
    }
    if (deficit && !items.length) ev.add('deficit');
    if (backToBack >= 2) {
      items.push({ key: 'back-to-back', warn: true, text: `Du har trent hardt på de samme musklene to dager på rad ${backToBack} ganger de siste fire ukene.`, tip: 'La det gå to døgn før de samme musklene tas hardt igjen.' });
      ev.add('rest48');
    }
    if (cur.strength >= 3.5 && fullShare >= 0.6) {
      items.push({ key: 'split', text: `Du trener fullkropp rundt ${Math.round(cur.strength)} ganger i uka.`, tip: S >= 4 ? `Bytt til ${split.name.toLowerCase()} med ${S} styrkedager, så får hver muskelgruppe tid til å hente seg inn mellom de harde øktene.`
          : `Gå ned til ${S} fullkroppsøkter med minst én dag mellom, så får musklene hentet seg inn.` });
      ev.add('split'); ev.add('rest48');
    }
    if (cur.strength < 1.5) {
      items.push({ key: 'strength', text: `Du styrketrener ${cur.strength ? nf(cur.strength) + ' gang' + (cur.strength === 1 ? '' : 'er') : 'ikke'} i uka.`,
        tip: deficit ? 'To styrkeøkter i uka tar vare på musklene mens vekten går ned.' : 'To styrkeøkter i uka holder for å ta vare på og bygge muskler.' });
      ev.add('strength2'); ev.add('freq');
    } else ev.add('freq');
    if ((goal === 'utholdenhet' || cur.endurance >= 3) && cur.sessions && cur.hard / cur.sessions > 0.35) {
      items.push({ key: 'polar', text: `${Math.round(cur.hard / cur.sessions * 100)} prosent av øktene dine er harde.`, tip: 'Gjør de fleste øktene rolige, så får du mer ut av de harde.' });
      ev.add('polar');
    }
    if (cur.days >= 6.5) { items.push({ key: 'rest', text: 'Du trener nesten hver dag.', tip: 'Legg inn minst én hel hviledag i uka.' }); ev.add('rest'); }
    if (E && S && out.some((d) => d.sessionType === 'kondisjon' && d.intensity === 'hard')) ev.add('concurrent');
    ev.add('split');
    return {
      cur, weeks: Math.round(weeks * 10) / 10, goal, deficit, deficitSrc: deficitPlan ? 'mål' : deficitEaten ? 'logget' : null, strained,
      hardMax: H, split: { name: split.name, days: S }, week: out, items,
      evidence: [...ev].map((k) => Object.assign({ key: k }, EVIDENCE[k])),
      headline: items.length ? items[0].text + ' ' + items[0].tip : null,
    };
  }

  // Bidraget én bruker gir til fellesmønstrene: bare gjennomsnitt per gruppe, aldri datoer eller enkeltverdier.
  function patternContrib(p, today) {
    const { ck, ss, val } = patternData(p, today);
    const felt = ss.filter((s) => num(s.feel) > 0);
    const out = { feelBySleep: {}, feelByStress: {} };
    const sl = {}, st = {};
    for (const s of felt) {
      const c = ck.get(s.date);
      const h = val(c, 'sleepHours');
      if (h != null) { const b = SLEEP_B.find((x) => h >= x[1] && h < x[2]); (sl[b[0]] = sl[b[0]] || []).push(num(s.feel)); }
      const v = val(c, 'stress');
      if (v != null) { const b = v <= 2 ? 'hoy' : v >= 4 ? 'lav' : 'middels'; (st[b] = st[b] || []).push(num(s.feel)); }
    }
    for (const k of Object.keys(sl)) out.feelBySleep[k] = mean(sl[k]);
    for (const k of Object.keys(st)) out.feelByStress[k] = mean(st[k]);
    const first = ss.reduce((m, s) => (s.date < m ? s.date : m), today || dayKey(new Date()));
    out.sessionsPerWeek = ss.length >= 4 ? r1(ss.length / Math.max(1, (daysBetween(first, today || dayKey(new Date())) + 1) / 7)) : null;
    return out;
  }
  // Slår sammen bidrag fra mange brukere. En gruppe vises bare når minst k brukere har bidratt.
  function patternPopulation(contribs, k) {
    k = k || 20;
    const acc = { feelBySleep: {}, feelByStress: {} };
    for (const c of contribs) for (const f of ['feelBySleep', 'feelByStress']) for (const [b, v] of Object.entries(c[f] || {})) if (v != null) (acc[f][b] = acc[f][b] || []).push(v);
    const res = { k, users: contribs.length, feelBySleep: {}, feelByStress: {} };
    for (const f of ['feelBySleep', 'feelByStress']) for (const [b, xs] of Object.entries(acc[f])) if (xs.length >= k) res[f][b] = { avg: r1(mean(xs)), n: xs.length };
    return res;
  }
  // Sammenligner deg med fellesmønsteret, i én setning.
  function populationText(pop) {
    if (!pop) return null;
    const s = pop.feelBySleep || {};
    const good = s['8+'] || s['7-8'], bad = s.u6 || s['6-7'];
    if (good && bad && good.avg - bad.avg >= 0.2) return `Blant alle som bruker appen føles øktene ${nf(good.avg - bad.avg)} poeng bedre etter 7 timer søvn eller mer enn etter kortere netter.`;
    const t = pop.feelByStress || {};
    if (t.lav && t.hoy && t.lav.avg - t.hoy.avg >= 0.2) return `Blant alle som bruker appen trekker høyt stress øktene ned med ${nf(t.lav.avg - t.hoy.avg)} poeng.`;
    return null;
  }

  // ---------- Fysikk og form: fremgang per muskelgruppe ----------
  // Leser øktene siste 28 dager (type og notat) og fordeler dem på muskelgrupper. Harde økter teller mer.
  // 0 = ikke trent, 1 = den mest trente gruppen (eller minst ca. 2,5 treffende økter i uka). Hjerne og nerver regnes ut fra søvn, stress og humør.
  const REGION_RX = [
    [/knebøy|squat|utfall|lunge|beinpress|leg ?press|step.?up|bulgarsk/, { lar: 1, sete: 0.8, core: 0.3 }],
    [/markløft|deadlift|hip ?thrust|seteløft|rdl|good ?morning|kettlebell ?swing/, { sete: 1, baklar: 1, korsrygg: 0.8, rygg: 0.4, underarmer: 0.3 }],
    [/benk|bench|push.?up|armhev|dips|brystpress|flies/, { bryst: 1, armer: 0.6, skuldre: 0.5 }],
    [/skulderpress|militær|ohp|sidehev|overhead|press over hodet/, { skuldre: 1, armer: 0.4 }],
    [/roing|row|pull.?up|chins|nedtrekk|lat|ryggøvels/, { rygg: 1, armer: 0.6, underarmer: 0.4 }],
    [/curl|biceps|triceps|armøvels/, { armer: 1, underarmer: 0.4 }],
    [/planke|plank|core|mage|sit.?up|crunch|rulle|hollow|pallof/, { mage: 1, core: 1 }],
    [/tåhev|calf|legg/, { legger: 1 }],
    [/shrug|trapes|nakke/, { nakke: 1 }],
    [/overkropp/, { bryst: 0.8, rygg: 0.8, skuldre: 0.8, armer: 0.7 }],
    [/underkropp|bein\b|beinøkt/, { lar: 1, sete: 0.9, baklar: 0.7, legger: 0.5 }],
    [/helkropp|fullkropp|full body|crossfit|sirkel/, { lar: 0.6, sete: 0.5, rygg: 0.6, bryst: 0.5, skuldre: 0.5, core: 0.5, hjerte: 0.4 }],
    [/løp|jogg|run|intervall|kondis|terskel|langtur|spurt|sprint/, { hjerte: 1, legger: 0.6, lar: 0.4, baklar: 0.3 }],
    [/sykkel|spinning|bike/, { hjerte: 1, lar: 0.8, legger: 0.3 }],
    [/svøm|swim/, { hjerte: 1, skuldre: 0.6, rygg: 0.6 }],
    [/ski|staking|rulleski/, { hjerte: 1, armer: 0.5, rygg: 0.5, core: 0.5 }],
    [/boks|kamp|sparr|mma|kick|bryt|judo|karate|jiu|muay/, { hjerte: 0.8, skuldre: 0.6, core: 0.6, armer: 0.4, legger: 0.3 }],
    [/fotball|håndball|basket|ball|lagtrening|hockey|innebandy/, { hjerte: 0.8, lar: 0.6, legger: 0.6, baklar: 0.4 }],
    [/hopp|plyo|spenst/, { lar: 0.7, legger: 0.8, sete: 0.5 }],
    [/yoga|mobilitet|tøy|restitusjon|stretch|pilates/, { korsrygg: 0.4, nakke: 0.4, core: 0.3, hjerne: 0.3 }],
  ];
  // Brukes bare når ingen mer presis regel traff («Styrke underkropp» skal ikke telle på brystet).
  const REGION_GENERIC = [/styrke|vekt|kraft|gym/, { lar: 0.4, sete: 0.4, rygg: 0.4, bryst: 0.4, skuldre: 0.4, armer: 0.3, core: 0.3 }];
  const FIG_KEYS = ['nakke', 'skuldre', 'bryst', 'armer', 'underarmer', 'mage', 'core', 'rygg', 'korsrygg', 'sete', 'lar', 'baklar', 'legger', 'hjerte'];
  function sessionRegions(s) {
    const t = `${s.type || ''} ${s.title || ''} ${s.note || ''}`.toLowerCase();
    const out = {};
    let any = false;
    for (const [re, w] of REGION_RX) {
      if (!re.test(t)) continue;
      any = true;
      for (const [k, v] of Object.entries(w)) out[k] = Math.max(out[k] || 0, v);
    }
    if (!any && REGION_GENERIC[0].test(t)) { any = true; Object.assign(out, REGION_GENERIC[1]); }
    return any ? out : null;
  }
  // ---------- Hvor mye en økt lyser opp hver muskelgruppe ----------
  // Enheten er «effektive sett»: et hardt sett (RPE 7–10, 5–30 reps) teller ett sett for hovedmuskelen.
  // Forskningen på muskelvekst teller harde sett nær utmattelse (Schoenfeld mfl. 2017, Baz-Valle mfl. 2022);
  // 10–20 slike sett i uka per muskel er et godt nivå, så 40 sett på fire uker gir full farge.
  // Lette sett teller mindre, og protein og energi samme dag forsterker eller demper litt (Morton mfl. 2018: ~1,6 g/kg).
  const MUSCLE_FIG = { quads: { lar: 1 }, adductors: { lar: 0.5 }, glutes: { sete: 1 }, hams: { baklar: 1 }, calves: { legger: 1 },
    chest: { bryst: 1 }, back: { rygg: 1, korsrygg: 0.4 }, shoulders: { skuldre: 1, nakke: 0.3 }, arms: { armer: 1 }, fore: { underarmer: 1 }, core: { core: 1, mage: 0.8 } };
  const FULL_SETS = 40;
  function repsOf(r) {
    const xs = String(r == null ? '' : r).match(/\d+(?:[.,]\d+)?/g);
    if (!xs) return null;
    const v = xs.slice(0, 2).map((x) => Number(x.replace(',', '.')));
    return v.reduce((a, b) => a + b, 0) / v.length;
  }
  function effortFactor(rpe) { const r = num(rpe); return r == null ? 0.85 : clamp((r - 4) / 4, 0.3, 1.15); }
  function repsFactor(reps) { if (reps == null) return 1; if (reps < 5) return 0.85; if (reps <= 30) return 1; return 0.7; }
  // Bidrag fra én øvelse. muscles: muskelgruppene i øvelsesbanken, viktigst først.
  function exerciseStimulus(e, muscles, rpeDefault) {
    if (!e || e.sec || !Array.isArray(muscles) || !muscles.length) return null;
    const timed = num(e.work) > 0;
    const sets = Math.max(1, num(e.sets) || num(e.rounds) || (num(e.minutes) > 0 ? Math.max(1, Math.round(num(e.minutes) / 4)) : 1));
    const reps = timed ? num(e.work) / 3 : repsOf(e.reps);
    const base = Math.min(sets, 12) * effortFactor(e.rpe != null ? e.rpe : rpeDefault) * repsFactor(reps);
    const out = {};
    muscles.forEach((m, i) => {
      const w = i === 0 ? 1 : i === 1 ? 0.7 : 0.5;
      for (const [k, v] of Object.entries(MUSCLE_FIG[m] || {})) out[k] = Math.max(out[k] || 0, base * w * v);
    });
    return out;
  }
  // Kosthold samme dag: protein per kilo og energi mot behovet. Uten logget mat er faktoren 1 (ukjent).
  function dayFuel(p, date, opt) {
    const foods = (p.foods || []).filter((f) => f && f.date === date);
    if (!foods.length) return { f: 1, known: false };
    const sum = foodTotals(foods).sum;
    const kg = num(opt && opt.weightKg) || num(p.athlete && p.athlete.weightKg);
    const need = num(opt && opt.kcalNeed);
    let f = 1, ppk = null, kp = null;
    if (kg > 30 && sum.prot != null) { ppk = sum.prot / kg; f += ppk >= 1.6 ? 0.08 : ppk >= 1.2 ? 0.03 : ppk >= 0.8 ? 0 : -0.1; }
    if (need > 800 && sum.kcal != null) { kp = sum.kcal / need; f += kp < 0.7 ? -0.08 : kp >= 0.9 ? 0.02 : 0; }
    return { f: clamp(f, 0.85, 1.1), known: true, protPerKg: ppk == null ? null : r1(ppk), kcalPct: kp == null ? null : Math.round(kp * 100) };
  }
  // Hele økta: øvelsene hvis de finnes, ellers typen/tittelen (som før), regnet om til omtrent fem harde sett.
  function sessionStimulus(s, opt) {
    const exs = (opt && opt.exercisesOf ? opt.exercisesOf(s) : s.exercises) || [];
    const out = {}, items = [];
    let any = false;
    for (const e of exs) {
      const ms = opt && opt.musclesOf ? opt.musclesOf(e) : null;
      const st = exerciseStimulus(e, ms, s.rpe);
      if (!st) continue;
      any = true;
      for (const [k, v] of Object.entries(st)) out[k] = (out[k] || 0) + v;
      items.push({ name: e.name || '', st });
    }
    const w = sessionRegions(s);
    if (w) {
      const rpe = num(s.rpe);
      const f = (rpe != null ? clamp(rpe / 7, 0.6, 1.4) : 1) * 5 * (num(s.minutes) > 0 ? clamp(num(s.minutes) / 45, 0.5, 1.5) : 1);
      // Med øvelser brukes typen bare for hjerte (kondisjon); ellers for alle områdene den treffer.
      for (const [k, v] of Object.entries(w)) if (!any || k === 'hjerte') out[k] = (out[k] || 0) + v * f;
      if (w && !any) any = true;
    }
    return any ? { st: out, items } : null;
  }
  function regionProgress(p, today, focus, opt) {
    p = p || {};
    const t = today || dayKey(new Date());
    const fuelDays = {};
    const contrib = {};
    const sum = (from, to, keep) => {
      const acc = {};
      for (const s of p.sessions || []) {
        if (!s || s.date < from || s.date > to) continue;
        const ss = sessionStimulus(s, opt);
        if (!ss) continue;
        const fu = fuelDays[s.date] || (fuelDays[s.date] = dayFuel(p, s.date, opt));
        for (const [k, v] of Object.entries(ss.st)) {
          const pts = v * fu.f;
          acc[k] = (acc[k] || 0) + pts;
          if (keep && pts > 0.05) (contrib[k] = contrib[k] || []).push({ date: s.date, title: s.title || s.type || '', pts: r1(pts), fuel: fu.known ? Math.round((fu.f - 1) * 100) : null,
            ex: ss.items.filter((x) => x.st[k] > 0).sort((a, b) => b.st[k] - a.st[k]).slice(0, 2).map((x) => x.name).filter(Boolean) });
        }
      }
      return acc;
    };
    const now = sum(addDays(t, -27), t, true), before = sum(addDays(t, -55), addDays(t, -28));
    // Full farge ved ca. 10 harde sett i uka; trener man mer, skaleres mot den mest trente gruppen.
    const top = Math.max(FULL_SETS, ...FIG_KEYS.map((k) => now[k] || 0));
    const lv = {}, trend = {}, sets = {};
    for (const k of FIG_KEYS) {
      lv[k] = Math.round(Math.min(1, (now[k] || 0) / top) * 100) / 100;
      sets[k] = Math.round((now[k] || 0) * 10) / 10;
      const d = (now[k] || 0) - (before[k] || 0);
      trend[k] = Math.abs(d) < 3 ? 0 : d > 0 ? 1 : -1;
    }
    for (const k of Object.keys(contrib)) contrib[k].sort((a, b) => b.pts - a.pts || b.date.localeCompare(a.date));
    // Hjerne og nerver: søvn, stress og humør siste 14 dager.
    const cs = (p.checkins || []).filter((c) => c && c.date >= addDays(t, -13) && c.date <= t);
    const parts = [];
    for (const c of cs) {
      const h = num(c.sleepHours), st = num(c.stress), m = num(c.mood);
      const xs = [];
      if (h != null && h > 0) xs.push(clamp((h - 5) / 3, 0, 1));
      if (st != null && st > 0) xs.push((st - 1) / 4);
      if (m != null && m > 0) xs.push((m - 1) / 4);
      if (xs.length) parts.push(xs.reduce((a, b) => a + b, 0) / xs.length);
    }
    lv.hjerne = parts.length >= 3 ? Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100) / 100 : null;
    const fc = Array.isArray(focus) && focus.length ? focus : [];
    const low = {};
    for (const k of fc) if (lv[k] != null && lv[k] < 0.25) low[k] = 1;
    if (lv.hjerne != null && lv.hjerne < 0.45) low.hjerne = 1;
    const counted = (p.sessions || []).filter((s) => s && s.date >= addDays(t, -27) && s.date <= t);
    const ranked = FIG_KEYS.filter((k) => lv[k] > 0).sort((a, b) => lv[b] - lv[a]);
    const mapped = counted.filter((s) => sessionStimulus(s, opt)).length;
    return { lv, trend, low, sets, contrib, fuel: fuelDays[t] || dayFuel(p, t, opt), top: ranked.slice(0, 3), sessions: counted.length, mapped };
  }

  // ---------- Kroppsbalanse: hva idretten og målet krever, mot det som faktisk er trent ----------
  // Vekt 3 = avgjørende for idretten, 2 = viktig, 1 = nyttig. Begrunnelsen er kort og konkret.
  const DEM = (o) => Object.entries(o).map(([k, v]) => ({ k, w: v[0], why: v[1] }));
  const SPORT_DEMANDS = {
    lag: DEM({ baklar: [3, 'Sprint og retningsendringer. Sterke baklår er det beste vernet mot strekk.'], sete: [3, 'Fart, hopp og takling kommer fra hoften.'], lar: [3, 'Akselerasjon, nedbremsing og hopp.'],
      legger: [2, 'Fraspark og landing, beskytter akillesen.'], core: [2, 'Holder kroppen stødig i dueller og vendinger.'], hjerte: [3, 'Gjentatte sprinter gjennom hele kampen.'], rygg: [1, 'Holdning og balanse i dueller.'] }),
    kamp: DEM({ core: [3, 'Overfører kraft fra beina til slaget og tåler treff.'], skuldre: [3, 'Slag og grep krever sterke og stabile skuldre.'], nakke: [2, 'En sterk nakke tåler treff og press bedre.'],
      rygg: [2, 'Trekk, clinch og holdning.'], sete: [2, 'Kraft fra hoften i slag, spark og takedowns.'], lar: [2, 'Stabil stilling og fotarbeid.'], hjerte: [3, 'Holde tempoet runde etter runde.'], legger: [1, 'Lett fotarbeid.'] }),
    styrke: DEM({ lar: [3, 'Knebøy og alle tunge løft fra bakken.'], sete: [3, 'Hofteekstensjon i knebøy og markløft.'], rygg: [3, 'Trekk og en stiv overkropp under tunge løft.'], korsrygg: [2, 'Holder ryggen nøytral i markløft.'],
      bryst: [2, 'Benkpress og alle press.'], skuldre: [2, 'Press og stabilitet over hodet.'], core: [2, 'Stiv overkropp gir tyngre løft.'], baklar: [2, 'Balanse mot forside lår.'] }),
    funksjonell: DEM({ lar: [3, 'Knebøy, utfall og løp.'], sete: [3, 'Hopp, løft og bæring.'], rygg: [2, 'Roing, trekk og bæring.'], skuldre: [2, 'Press over hodet og kast.'], core: [3, 'Kobler sammen hele kroppen.'], hjerte: [3, 'Høy puls over tid.'], underarmer: [1, 'Grep i bæring og stang.'] }),
    utholdenhet: DEM({ hjerte: [3, 'Grunnmuren i all utholdenhet.'], legger: [2, 'Tåler mange steg og fraspark.'], lar: [2, 'Holder farten i bakker og på slutten.'], sete: [2, 'Stabil hofte gir bedre teknikk og færre skader.'],
      core: [2, 'Holder teknikken når du blir sliten.'], baklar: [1, 'Balanse mot forside lår.'] }),
    racket: DEM({ skuldre: [3, 'Slag og serve. Sterke rotatorer beskytter skulderen.'], core: [3, 'Rotasjon gir kraft i slaget.'], underarmer: [2, 'Grep og håndledd, vern mot tennisalbue.'], legger: [2, 'Raske steg og hopp.'],
      lar: [2, 'Lave stillinger og retningsendringer.'], sete: [2, 'Rask fotarbeid og stabile knær.'], hjerte: [2, 'Lange kamper med mange korte rykk.'] }),
    teknikk: DEM({ core: [3, 'Kontroll og balanse i alle bevegelser.'], sete: [2, 'Stabil hofte.'], rygg: [2, 'Holdning og kontroll.'], skuldre: [1, 'Stabilitet i armene.'] }),
    mosjon: DEM({ lar: [2, 'Gå i trapper og reise seg lett.'], sete: [2, 'Stabil hofte og god gange.'], rygg: [2, 'God holdning.'], core: [2, 'Beskytter ryggen.'], hjerte: [2, 'Helse og overskudd.'] }),
  };
  // Idretter som krever noe annet enn gruppen de hører til.
  const SPORT_EXTRA = {
    handball: { skuldre: [3, 'Kast. Sterk skulder beskytter mot skader.'], legger: [3, 'Hopp og landing.'] },
    volleyball: { skuldre: [3, 'Smash og serve.'], legger: [3, 'Mange hopp og landinger.'], baklar: [2, 'Landing og retningsendring.'] },
    basketball: { legger: [3, 'Mange hopp og landinger.'], skuldre: [2, 'Kast og kamp under kurven.'] },
    ishockey: { core: [3, 'Taklinger og skudd.'], skuldre: [2, 'Skudd og taklinger.'] },
    rugby: { nakke: [3, 'Taklinger og scrum.'], skuldre: [3, 'Taklinger.'], rygg: [2, 'Scrum og bæring.'] },
    amfotball: { nakke: [3, 'Taklinger.'], skuldre: [3, 'Blokker og taklinger.'] },
    bryting: { nakke: [3, 'Bro og press mot nakken.'], underarmer: [3, 'Grep i hele kampen.'], rygg: [3, 'Løft og kast.'] },
    judo: { underarmer: [3, 'Grep i jakka.'], rygg: [3, 'Trekk i kast.'] },
    bjj: { underarmer: [3, 'Grep i hele runden.'], rygg: [2, 'Trekk og kontroll.'], nakke: [2, 'Tåler press i guard og kontroll.'] },
    mma: { nakke: [3, 'Tåler treff og clinch.'], underarmer: [2, 'Grep i bryting.'] },
    boksing: { nakke: [3, 'Tåler treff bedre.'], legger: [2, 'Lett og rask fotarbeid.'] },
    kickboksing: { baklar: [2, 'Spark og hoftefleksibilitet.'] }, muaythai: { baklar: [2, 'Spark og clinch.'], nakke: [3, 'Clinch.'] },
    taekwondo: { baklar: [3, 'Høye spark.'], legger: [2, 'Spretten fotarbeid.'] }, karate: { baklar: [2, 'Spark.'] },
    styrkelaft: { korsrygg: [3, 'Markløft.'], bryst: [3, 'Benkpress.'] }, vektloft: { skuldre: [3, 'Stang over hodet i rykk og støt.'], baklar: [3, 'Trekket fra gulvet.'] },
    kroppsbygging: { armer: [2, 'Synlig muskelmasse.'], skuldre: [3, 'Bredde i overkroppen.'], legger: [2, 'Proporsjoner.'] },
    svomming: { skuldre: [3, 'Hvert tak. Sterke rotatorer beskytter skulderen.'], rygg: [3, 'Trekket i vannet.'], legger: [1, 'Beinspark.'] },
    roing: { rygg: [3, 'Trekket.'], lar: [3, 'Frasparket.'], sete: [3, 'Kraft fra hoften.'], korsrygg: [2, 'Holder ryggen trygg.'] },
    sykling: { lar: [3, 'Hvert pedaltråkk.'], sete: [3, 'Kraft i tråkket.'], korsrygg: [2, 'Lang tid i bøyd stilling.'] },
    langrenn: { rygg: [3, 'Staking.'], skuldre: [2, 'Staking.'], armer: [2, 'Staking.'], core: [3, 'Overfører kraft i staking.'] },
    triatlon: { skuldre: [2, 'Svømmingen.'], rygg: [2, 'Svømmingen.'] }, skoyter: { sete: [3, 'Frasparket sidelengs.'], lar: [3, 'Lav stilling.'] },
    klatring: { underarmer: [3, 'Grep og heng.'], rygg: [3, 'Trekk.'], skuldre: [2, 'Stabilitet i heng.'], armer: [2, 'Trekk.'] },
    golf: { sete: [3, 'Rotasjon og kraft i svingen.'], korsrygg: [2, 'Vern mot ryggsmerter.'] }, alpint: { lar: [3, 'Lav stilling gjennom svingene.'], sete: [3, 'Stabile knær.'] },
    turn: { skuldre: [3, 'Støtte og sving.'], armer: [2, 'Støtte.'] }, dans: { legger: [3, 'Tå og hopp.'], sete: [2, 'Balanse.'] },
    lop: { legger: [3, 'Hvert steg. Vern mot akilles- og leggplager.'], baklar: [2, 'Fart og vern mot strekk.'] }, maraton: { legger: [3, 'Tåler mange steg.'] },
    orientering: { legger: [3, 'Ujevnt terreng og ankler.'] }, tennis: { underarmer: [3, 'Vern mot tennisalbue.'] }, padel: { underarmer: [2, 'Grep og håndledd.'] },
  };
  // Hva hvert mål krever (samme områder som kroppsmålene i appen).
  const GOAL_FOCUS = {
    styrke: ['lar', 'sete', 'rygg', 'korsrygg', 'bryst', 'skuldre'], utholdenhet: ['hjerte', 'lar', 'legger', 'core'], vektned: ['lar', 'sete', 'rygg', 'core', 'hjerte'],
    vektklasse: ['core', 'mage', 'lar', 'rygg', 'hjerte'], helse: ['lar', 'sete', 'rygg', 'core', 'hjerte'],
    konkurranse: ['core', 'mage', 'lar', 'rygg', 'hjerte'], kropp: ['skuldre', 'bryst', 'rygg', 'lar', 'sete', 'core'], kondisjon: ['hjerte', 'lar', 'legger', 'core'],
    fysikk: ['skuldre', 'bryst', 'armer', 'rygg', 'mage', 'lar'],
  };
  const GOAL_WHY = { styrke: 'Målet ditt er styrke', utholdenhet: 'Målet ditt er utholdenhet', vektned: 'Målet ditt er bedre kroppssammensetning', vektklasse: 'Målet ditt er vektklasse',
    helse: 'Målet ditt er helse og trivsel', konkurranse: 'Målet ditt er vektklasse', kropp: 'Målet ditt er kroppssammensetning', kondisjon: 'Målet ditt er kondisjon', fysikk: 'Målet ditt er fysikk' };
  const BODY_TIP = {
    skuldre: 'Skulderpress, sidehev og utadrotasjon med strikk 2 ganger i uka.', nakke: 'Nakkebøy med strikk og shrugs et par ganger i uka.',
    bryst: 'Benkpress eller armhevinger 2 ganger i uka.', armer: 'Curl og triceps etter overkroppsøkta.', underarmer: 'Markløft, bondegange eller heng i stanga.',
    mage: '10 minutter mage etter to økter i uka.', core: 'Planke, sideplanke og pallof press etter økta.', rygg: 'Roing og nedtrekk eller pull-ups 2 ganger i uka.',
    korsrygg: 'Rygghev og rumensk markløft med lett vekt.', sete: 'Hoftehev og utfall 2 ganger i uka.', lar: 'Knebøy eller utfall 2 ganger i uka.',
    baklar: 'Nordic curls og rumensk markløft. 2 korte økter i uka holder.', legger: 'Tåhev på trapp, gjerne på ett bein, etter løping eller styrke.', hjerte: 'Legg inn 2 rolige turer i uka, og én med intervaller.',
  };
  const BODY_NAME = { nakke: 'Nakke', skuldre: 'Skuldre', bryst: 'Bryst', armer: 'Armer', underarmer: 'Underarmer og grep', mage: 'Mage', core: 'Core', rygg: 'Rygg',
    korsrygg: 'Korsrygg', sete: 'Sete', lar: 'Forside lår', baklar: 'Bakside lår', legger: 'Legger', hjerte: 'Hjerte og kondisjon' };
  // Kartlegging av fokusområder: hva utøveren selv vil styrke, hva som blir fort slitent, og tidligere skader.
  // Brukes i kroppsbalansen (3D) og i ukeplanen, så planen tar med forebygging der det trengs.
  const FOCUS_WEAK = ['skuldre', 'nakke', 'bryst', 'armer', 'underarmer', 'rygg', 'korsrygg', 'core', 'sete', 'lar', 'baklar', 'legger'];
  const FOCUS_END = ['hjerte', 'skuldre', 'underarmer', 'rygg', 'core', 'lar', 'legger'];
  const FOCUS_END_NAME = { hjerte: 'Kondisjon', underarmer: 'Grep og underarmer' };
  // Tidligere skader: hvor, hvilke områder som bør styrkes, og hva som forebygger at skaden kommer tilbake.
  const FOCUS_INJ = {
    skulder: { name: 'Skulder', to: ['skuldre', 'rygg'], tip: 'Utadrotasjon med strikk og Y-T-W-løft, 2–3 ganger i uka.' },
    nakke: { name: 'Nakke', to: ['nakke'], tip: 'Rolig nakkestyrke med strikk eller hånd som motstand, 2 ganger i uka.' },
    albue: { name: 'Albue', to: ['underarmer', 'armer'], tip: 'Sakte håndleddscurl og strikk for underarmen, 2–3 ganger i uka.' },
    handledd: { name: 'Håndledd', to: ['underarmer'], tip: 'Håndleddscurl begge veier og grepstrening med lett motstand.' },
    rygg: { name: 'Korsrygg', to: ['korsrygg', 'core'], tip: 'Fuglehund, sideplanke og rumensk markløft med lett vekt.' },
    hofte: { name: 'Hofte og lyske', to: ['sete', 'core'], tip: 'Copenhagen-planke og hoftehev, 2 ganger i uka.' },
    baklar: { name: 'Strekk bak på låret', to: ['baklar'], tip: 'Nordic curls og rumensk markløft. 2 korte økter i uka holder.' },
    kne: { name: 'Kne', to: ['lar', 'sete'], tip: 'Spansk knebøy, ett-beins knebøy til benk og hoftehev. Kontrollert ned.' },
    legg: { name: 'Legg og akilles', to: ['legger'], tip: 'Tåhev med strakt og bøyd kne. Sakte ned, 3 sett.' },
    ankel: { name: 'Ankel', to: ['legger'], tip: 'Balanse på ett bein og tåhev. 5 minutter etter økta.' },
  };
  const END_TIP = {
    hjerte: 'To rolige turer i uka der du kan prate, og én med intervaller.', skuldre: 'Lette sidehev og strikktrekk, 15–25 repetisjoner, 2–3 sett.',
    underarmer: 'Heng i stanga og bondegange til du er sliten, 3 runder.', rygg: 'Lett roing med mange repetisjoner, 15–25, 3 sett.',
    core: 'Planke og sideplanke med lange holdetider, 3 runder.', lar: 'Utfall og knebøy med egen vekt, mange repetisjoner, 3 sett.',
    legger: 'Tåhev på ett bein til du er sliten, 3 sett.',
  };
  // Rydder og sjekker svarene. Ukjente nøkler blir borte.
  function profileFocus(f) {
    f = f && typeof f === 'object' ? f : {};
    const pick = (a, ok) => (Array.isArray(a) ? [...new Set(a)].filter((k) => ok(k)) : []);
    const str = pick(f.str, (k) => FOCUS_WEAK.includes(k));
    const end = pick(f.end, (k) => FOCUS_END.includes(k));
    const inj = pick(f.inj, (k) => !!FOCUS_INJ[k]);
    const note = typeof f.note === 'string' ? f.note.trim().slice(0, 300) : '';
    return { str, end, inj, note, any: !!(str.length || end.length || inj.length || note) };
  }
  // Fokusområdene som liste, med navn og råd. Én rad per område, skade først.
  function focusList(f) {
    const F = profileFocus(f);
    const out = [];
    for (const k of F.inj) out.push({ kind: 'skade', k, keys: FOCUS_INJ[k].to, name: FOCUS_INJ[k].name, tip: FOCUS_INJ[k].tip });
    for (const k of F.str) out.push({ kind: 'styrke', k, keys: [k], name: BODY_NAME[k], tip: BODY_TIP[k] });
    for (const k of F.end) out.push({ kind: 'utholdenhet', k, keys: [k], name: FOCUS_END_NAME[k] || BODY_NAME[k], tip: END_TIP[k] });
    return out;
  }
  const FOCUS_KIND = { skade: 'Tidligere skade', styrke: 'Vil bli sterkere', utholdenhet: 'Blir fort sliten' };
  // Hvilke områder idretten og målet krever, med vekt og begrunnelse.
  function bodyDemands(sportId, goal, bodyGoal) {
    const sp = sportOf(sportId);
    const out = {};
    for (const d of SPORT_DEMANDS[sp.kind] || SPORT_DEMANDS.mosjon) out[d.k] = { k: d.k, w: d.w, why: d.why, from: 'sport' };
    for (const [k, v] of Object.entries(SPORT_EXTRA[sp.id] || {})) if (!out[k] || out[k].w <= v[0]) out[k] = { k, w: v[0], why: v[1], from: 'sport' };
    const g = (bodyGoal && GOAL_FOCUS[bodyGoal]) ? bodyGoal : goal && goal !== 'prestasjon' ? goal : null;
    for (const k of (g && GOAL_FOCUS[g]) || []) {
      if (k === 'mage') continue;
      if (out[k]) { if (out[k].w < 2) out[k].w = 2; out[k].goal = true; } else out[k] = { k, w: 2, why: GOAL_WHY[g] || 'Viktig for målet ditt', from: 'goal', goal: true };
    }
    return { sport: sp, goal: g, list: Object.values(out).sort((a, b) => b.w - a.w) };
  }
  // Sammenligner det som er trent siste 4 uker (regionProgress) med det idretten og målet krever.
  // Forventet nivå: avgjørende 0,35, viktig 0,25, nyttig 0,12 (andel av full farge, ca. 40 effektive sett på 4 uker).
  // I tillegg: ubalanse mellom forside og bakside lår og mellom press og trekk.
  function bodyBalance(rp, sportId, goal, bodyGoal, injuries, focus) {
    const dem = bodyDemands(sportId, goal, bodyGoal);
    // Fra kartleggingen: områdene utøveren har pekt ut, teller som viktige (minst vekt 2).
    const byK = Object.fromEntries(dem.list.map((d) => [d.k, d]));
    for (const f of focusList(focus)) {
      for (const k of f.keys) {
        let d = byK[k];
        if (!d) { d = byK[k] = { k, w: 2, why: f.kind === 'skade' ? `Tidligere skade (${f.name.toLowerCase()}). Styrke her gjør at den sjeldnere kommer tilbake.` : f.kind === 'styrke' ? 'Du har sagt at du vil bli sterkere her.' : 'Du har sagt at dette området blir fort slitent.', from: 'kart' }; dem.list.push(d); }
        else if (d.w < 2) d.w = 2;
        d.kart = d.kart || f.kind;
        if (f.kind === 'skade') d.injTip = f.tip;
      }
    }
    dem.list.sort((a, b) => b.w - a.w);
    const lv = (rp && rp.lv) || {};
    const exp = { 3: 0.35, 2: 0.25, 1: 0.12 };
    const injK = new Set((injuries || []).map((x) => x.k).filter(Boolean));
    const enough = rp && rp.sessions >= 3;
    let got = 0, max = 0;
    const items = [];
    for (const d of dem.list) {
      const v = lv[d.k] == null ? 0 : lv[d.k];
      const e = exp[d.w];
      max += d.w; got += d.w * Math.min(1, v / e);
      if (!enough || v >= e) continue;
      items.push({ k: d.k, name: BODY_NAME[d.k], w: d.w, lv: v, need: e, why: d.why, from: d.from, inj: injK.has(d.k) || d.kart === 'skade',
        kart: d.kart || null, kartText: d.kart ? FOCUS_KIND[d.kart] : null,
        level: v <= 0.02 ? 'ikke' : v < e / 2 ? 'lite' : 'litt', tip: d.injTip || (d.kart === 'utholdenhet' && END_TIP[d.k]) || BODY_TIP[d.k], gap: (e - v) / e * d.w * (d.kart ? 1.3 : 1) });
    }
    items.sort((a, b) => b.gap - a.gap);
    const pairs = [];
    if (enough) {
      if (lv.lar >= 0.3 && (lv.baklar || 0) < lv.lar * 0.5) pairs.push({ a: 'lar', b: 'baklar', text: 'Forside lår er trent mye mer enn baksiden. Det øker risikoen for strekk bak på låret.', tip: BODY_TIP.baklar });
      const push = Math.max(lv.bryst || 0, lv.skuldre || 0), pull = lv.rygg || 0;
      if (push >= 0.3 && pull < push * 0.5) pairs.push({ a: 'bryst', b: 'rygg', text: 'Mye mer press enn trekk. Det kan gi framoverbøyde skuldre og skulderplager.', tip: BODY_TIP.rygg });
    }
    const strong = dem.list.filter((d) => (lv[d.k] || 0) >= exp[d.w]).map((d) => ({ k: d.k, name: BODY_NAME[d.k], lv: lv[d.k] }));
    return { sport: dem.sport, goal: dem.goal, demands: dem.list, items, pairs, strong, enough: !!enough, score: max ? Math.round(got / max * 100) : null };
  }

  // ---------- Foreldre ----------
  // Det en forelder ser: belastning, aktivitet, anbefalt restitusjon og kostholdsråd.
  // Bygger på tall som allerede er regnet ut (computeState, kosthold mot målet). Ingen vekt, notater eller enkeltmåltider.
  // in: { traffic, acwr, zone, hard7, sleep, age, nutrition: { goal, avg, today, loggedDays }, hour }
  function parentGuide(inp) {
    inp = inp || {};
    const need = sleepNeed(inp.age);
    const rec = [];
    if (inp.traffic === 'rød') rec.push({ lvl: 'rod', text: 'Kroppen er sliten i dag. En rolig dag eller hviledag er best, og tidlig i seng i kveld.' });
    else if (inp.traffic === 'gul') rec.push({ lvl: 'gul', text: 'Litt sliten i dag. Lett trening går fint, men ikke press ekstra.' });
    if (inp.acwr != null && inp.acwr > 1.5) rec.push({ lvl: 'rod', text: 'Treningen har økt mye den siste uka sammenlignet med før. Neste dag bør være lett eller fri, så kroppen rekker å henge med.' });
    else if (inp.acwr != null && inp.acwr > 1.3) rec.push({ lvl: 'gul', text: 'Treningen har økt litt raskt. Sørg for en rolig dag etter de harde øktene.' });
    else if (inp.acwr != null && inp.acwr < 0.8 && inp.acwr > 0) rec.push({ lvl: 'ok', text: 'Mindre trening enn vanlig nå. Det er greit i perioder med hvile, sykdom eller mye skole.' });
    if (inp.hard7 >= 3) rec.push({ lvl: 'gul', text: `${inp.hard7} harde økter siste uke. Minst én hel hviledag i uka hjelper kroppen å bli sterkere.` });
    if (inp.sleep != null && inp.sleep < need.min) rec.push({ lvl: 'gul', text: `Sov ${String(Math.round(inp.sleep * 10) / 10).replace('.', ',')} timer i natt. Anbefalt i denne alderen er ${need.min}–${need.max} timer. Fast leggetid og ingen skjerm siste halvtime hjelper.` });
    if (!rec.length) rec.push({ lvl: 'ok', text: 'Belastning og restitusjon ser bra ut. Vanlig hverdag med mat, søvn og noe fritid utenom treningen.' });
    const n = inp.nutrition || {};
    const goal = n.goal && n.goal.kcal > 0 ? n.goal.kcal : null;
    const food = { status: 'ukjent', pct: null, avgPct: null, low40: false, advice: [] };
    const habit = (n.loggedDays || 0) >= 3;
    if (goal) {
      const todayK = n.today ? n.today.kcal : 0;
      food.pct = Math.round(todayK / goal * 100);
      // Under 40 % av planlagt mat etter klokka 15 er for lite til å trene og vokse på resten av dagen.
      food.low40 = habit && (inp.hour == null || inp.hour >= 15) && food.pct < 40;
      if (n.avg && habit) {
        food.avgPct = Math.round(n.avg.kcal / goal * 100);
        food.status = food.avgPct < 80 ? 'lite' : food.avgPct > 125 ? 'mye' : 'ok';
      }
    }
    if (food.status === 'lite') food.advice.push(
      'Spiser mindre enn kroppen trenger til treningen. Over tid gir det mindre energi, dårligere fremgang og høyere risiko for skader og sykdom.',
      'Hjelp med faste måltider: frokost, lunsj, middag og 2–3 mellommåltider. Et mellommåltid før og etter trening, for eksempel brødskive, yoghurt, banan eller sjokolademelk.',
      'Snakk om mat som drivstoff, ikke om vekt eller utseende. Er dere bekymret, ta det opp med helsesykepleier eller lege.');
    else if (food.status === 'mye') food.advice.push(
      'Spiser en del mer enn beregnet behov. Det kan stemme på dager med mye trening eller i vekst, så se på flere uker, ikke én dag.',
      'Hjelp med faste måltider og mer grønnsaker, frukt og grovt brød. Vann som tørstedrikk, og søtt og snacks til spesielle anledninger.',
      'Ikke snakk om slanking eller vekt. Fokuser på gode vaner som hele familien kan følge.');
    else if (food.status === 'ok') food.advice.push('Spiser omtrent det kroppen trenger. Fortsett med faste måltider og noe å spise rundt treningen.');
    else food.advice.push('For lite kosthold er logget til å gi råd. Det trengs minst tre dager med logget mat den siste uka.');
    if (food.low40) food.advice.unshift(`Har bare spist rundt ${food.pct} % av det som er planlagt i dag. Minn gjerne om et måltid eller et godt mellommåltid.`);
    return { recovery: rec, food, sleepNeed: need };
  }

  // ---------- Rundetimer (som en bokseklokke) ----------
  // cfg: { rounds, work, rest, warn, prep } i sekunder. Gir fasen ved et gitt antall sekunder siden start:
  // prep (nedtelling før første runde), work, rest, done. left = sekunder igjen av fasen, warn = varseltiden før rundeslutt.
  const ROUND_PRESETS = {
    boksing: { label: 'Boksing', rounds: 3, work: 180, rest: 60, warn: 10, prep: 10 },
    mma: { label: 'MMA', rounds: 5, work: 300, rest: 60, warn: 10, prep: 10 },
    sparring: { label: 'Sparring', rounds: 6, work: 120, rest: 30, warn: 10, prep: 10 },
    tabata: { label: 'Tabata', rounds: 8, work: 20, rest: 10, warn: 3, prep: 10 },
    intervall: { label: '4x4', rounds: 4, work: 240, rest: 180, warn: 10, prep: 10 },
  };
  function roundCfg(c) {
    c = c || {};
    const n = (v, lo, hi, d) => { const x = Math.round(Number(v)); return Number.isFinite(x) ? clamp(x, lo, hi) : d; };
    return { rounds: n(c.rounds, 1, 50, 3), work: n(c.work, 5, 3600, 180), rest: n(c.rest, 0, 1800, 60), warn: n(c.warn, 0, 60, 10), prep: n(c.prep, 0, 60, 10) };
  }
  function roundPhase(cfg, sec) {
    const c = roundCfg(cfg);
    const t = Math.max(0, Number(sec) || 0);
    const total = c.prep + c.rounds * c.work + (c.rounds - 1) * c.rest;
    if (t < c.prep) return { phase: 'prep', round: 1, rounds: c.rounds, left: c.prep - t, warn: false, total };
    let x = t - c.prep;
    for (let r = 1; r <= c.rounds; r++) {
      if (x < c.work) { const left = c.work - x; return { phase: 'work', round: r, rounds: c.rounds, left, warn: c.warn > 0 && left <= c.warn, total }; }
      x -= c.work;
      if (r === c.rounds) break;
      if (x < c.rest) { const left = c.rest - x; return { phase: 'rest', round: r, rounds: c.rounds, left, warn: c.warn > 0 && left <= Math.min(c.warn, c.rest), total }; }
      x -= c.rest;
    }
    return { phase: 'done', round: c.rounds, rounds: c.rounds, left: 0, warn: false, total };
  }

  // ---------- Form: kort og lang sikt ----------

  // Kort sikt (dagsform): dagens innsjekk, glattet litt med de to forrige dagene, og trukket ned når
  // belastningen siste 7 dager er mye høyere enn snittet siste 4 uker (rask opptrapping gir tretthet).
  // Lang sikt (grunnform, 4–12 uker): treningsmengde mot ditt eget beste nivå, jevnhet (uker med minst to økter),
  // snitt dagsform og snitt søvn siste 28 dager. Samlet form = 60 % kort sikt + 40 % lang sikt.
  const FORM_WEIGHTS = { capacity: 0.3, consistency: 0.25, readiness: 0.3, sleep: 0.15, wellbeing: 0.15 };
  function formScore(state, todayK, byDate, hrvBase, rhrBase, enoughHistory, sg) {
    const sessions = state.sessions || [];
    const rAt = (k) => { const c = byDate.get(k); const r = c ? readiness(c, hrvBase, rhrBase) : null; return r ? r.score : null; };
    const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

    const keys = dayRange(todayK, 84);
    const loads = dailyLoads(sessions, keys);
    const weeks = [];
    for (let w = 0; w < 12; w++) weeks.push(Math.round(loads.slice(w * 7, w * 7 + 7).reduce((a, b) => a + b, 0)));
    const acute7 = weeks[11];
    const chronicWeek = Math.round(avg(weeks.slice(8)));
    const ratio = enoughHistory && chronicWeek > 0 ? acute7 / chronicWeek : null;

    // Kort sikt
    const today = rAt(todayK);
    let short = null, penalty = 0;
    if (today != null) {
      const prev = [rAt(addDays(todayK, -1)), rAt(addDays(todayK, -2))].filter((x) => x != null);
      const base = prev.length ? today * 0.7 + avg(prev) * 0.3 : today;
      if (ratio != null && ratio > 1.3) penalty = -Math.min(15, Math.round((ratio - 1.3) * 50));
      // Svarene: syk, tung kropp på siste økt eller mye vondt trekker ned.
      if (sg) {
        if (sg.flags.sick) penalty -= 10;
        if (sg.lastFeel != null && sg.lastFeel <= 2 && daysBetween(sg.lastFeelDate, todayK) <= 2) penalty -= 5;
        if (sg.flags.tired) penalty -= 3;
      }
      short = Math.round(clamp(base + penalty, 0, 100));
    }

    // Lang sikt
    const parts = {};
    const sessDates = sessions.map((s) => s.date);
    if (sessions.length) {
      let best = 0;
      for (let i = 0; i + 4 <= 12; i++) best = Math.max(best, avg(weeks.slice(i, i + 4)));
      parts.capacity = best > 0 ? Math.round(clamp(chronicWeek / best, 0, 1) * 100) : 0;
      let good = 0;
      for (let w = 6; w < 12; w++) {
        const ks = keys.slice(w * 7, w * 7 + 7);
        if (sessDates.filter((d) => ks.includes(d)).length >= 2) good++;
      }
      parts.consistency = Math.round(good / 6 * 100);
    }
    const last28 = dayRange(todayK, 28);
    const rs = last28.map(rAt).filter((x) => x != null);
    if (rs.length >= 5) parts.readiness = Math.round(avg(rs));
    const sl = last28.map((k) => num(byDate.get(k) ? byDate.get(k).sleepHours : null)).filter((x) => x != null);
    if (sl.length >= 5) parts.sleep = Math.round(clamp(35 + (avg(sl) - 5) * 25, 0, 100));
    // Trivsel: hvordan øktene kjentes (1–5) og ukeoppfølgingen (1–10).
    if (sg) {
      const w = [];
      if (sg.feelN >= 2) w.push((sg.feel - 1) / 4 * 100);
      if (sg.review && sg.review.avg != null) w.push((sg.review.avg - 1) / 9 * 100);
      if (w.length) parts.wellbeing = Math.round(clamp(avg(w), 0, 100));
    }
    const have = Object.keys(parts);
    let long = null;
    if (have.length >= 2) {
      const wsum = have.reduce((a, k) => a + FORM_WEIGHTS[k], 0);
      long = Math.round(have.reduce((a, k) => a + parts[k] * FORM_WEIGHTS[k], 0) / wsum);
    }
    const total = short != null && long != null ? Math.round(short * 0.6 + long * 0.4) : short != null ? short : long;

    // Snitt dagsform per uke, 12 uker (lang trend)
    const weekReadiness = [];
    for (let w = 0; w < 12; w++) weekReadiness.push(avg(keys.slice(w * 7, w * 7 + 7).map(rAt).filter((x) => x != null)));
    return {
      short, long, total, penalty, parts,
      acute7, chronicWeek, ratio: ratio == null ? null : round2(ratio),
      weeks, weekStarts: weeks.map((_, w) => keys[w * 7]),
      weekReadiness: weekReadiness.map((x) => (x == null ? null : Math.round(x))),
    };
  }

  // ---------- Samlet tilstand ----------

  function computeState(state, today) {
    const todayK = dayKey(today);
    const sessions = state.sessions || [];
    const checkins = state.checkins || [];
    const injuries = state.injuries || [];
    const athlete = state.athlete || {};

    const keys = dayRange(todayK, 56);
    const loads = dailyLoads(sessions, keys);
    // ACWR gir misvisende tall før det finnes nok historikk (kronisk verdi nær null).
    // Vises først når første økt er minst 21 dager gammel.
    const firstSession = sessions.reduce((min, s) => (!min || s.date < min ? s.date : min), null);
    const enoughHistory = firstSession != null && daysBetween(firstSession, todayK) >= MIN_ACWR_HISTORY_DAYS;
    const load = enoughHistory ? acwr(loads) : { acute: null, chronic: null, ratio: null, zone: 'ukjent' };
    const mono = monotony(loads.slice(-7));

    const byDate = new Map(checkins.map((c) => [c.date, c]));
    const checkin = byDate.get(todayK) || null;

    const hrvs = dayRange(addDays(todayK, -1), 7)
      .map((k) => num(byDate.get(k) ? byDate.get(k).hrv : null))
      .filter((v) => v != null);
    const hrvBase = hrvs.length ? hrvs.reduce((a, b) => a + b, 0) / hrvs.length : null;
    const rhrs = dayRange(addDays(todayK, -1), 7)
      .map((k) => num(byDate.get(k) ? byDate.get(k).restingHr : null))
      .filter((v) => v != null);
    const rhrBase = rhrs.length >= 3 ? rhrs.reduce((a, b) => a + b, 0) / rhrs.length : null;

    const r = checkin ? readiness(checkin, hrvBase, rhrBase) : null;
    const painAreas = (checkin && Array.isArray(checkin.pain) ? checkin.pain : []).filter((p) => p && (num(p.score) || 0) > 0);
    const maxPain = checkin ? (painAreas.length ? Math.max(...painAreas.map((p) => p.score)) : 0) : null;
    const activeInjuries = injuries.filter((i) => i.status !== 'gjenopptatt');

    const readinessTrend = dayRange(todayK, 14).map((k) => {
      const c = byDate.get(k);
      const rr = c ? readiness(c, hrvBase, rhrBase) : null;
      return { date: k, y: rr ? rr.score : null };
    });

    const weighIn = athlete.weighInDate ? daysBetween(todayK, athlete.weighInDate) : null;
    const weightEntries = checkins
      .filter((c) => num(c.bodyMassKg) != null)
      .map((c) => ({ date: c.date, kg: c.bodyMassKg }));
    const weight = weightStatus(weightEntries, num(athlete.targetWeightKg), weighIn);

    const phase = PHASES.find((p) => p.id === athlete.phase) || null;
    const trafficLight = traffic({ readiness: r ? r.score : null, maxPain, ratio: load.ratio });
    const sg = signals(state, todayK);
    const pats = patterns(state, todayK);
    const advice = trainingAdvice(state, todayK);
    const recs = recommendations({ readiness: r, maxPain, load, monotony: mono, weight, signals: sg, patterns: pats, advice });
    const form = formScore(state, todayK, byDate, hrvBase, rhrBase, enoughHistory, sg);

    return {
      today: todayK,
      signals: sg, patterns: pats, advice,
      keys,
      loads,
      load,
      monotony: mono,
      checkin,
      readiness: r,
      maxPain,
      painAreas,
      activeInjuries,
      readinessTrend,
      weight,
      phase,
      traffic: trafficLight,
      recs,
      form,
    };
  }

  // ---------- Tester ----------

  function testSeries(tests, testId) {
    return (tests || []).filter((t) => t.test === testId).sort((a, b) => a.date.localeCompare(b.date));
  }

  // Endring siste mot nest siste måling, med retning tatt hensyn til testens "høyere er bedre".
  function testDelta(series, higher) {
    if (series.length < 2) return null;
    const d = series[series.length - 1].value - series[series.length - 2].value;
    return { delta: round2(d), better: d === 0 ? null : higher ? d > 0 : d < 0 };
  }

  // ---------- Demodata ----------

  function rng(seed) {
    let s = seed >>> 0 || 1;
    return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  }

  function uid(i) {
    return 'demo' + i.toString(36);
  }

  // 42 dager med fiktiv fotballutøver. Ukeplan: man styrke, tir kondisjon, ons kraft,
  // tor restitusjon, fre teknikk, lør kamp, søn fri.
  function makeDemo(todayKey) {
    const r = rng(42);
    const between = (a, b) => Math.round(a + (b - a) * r());
    const plan = ['styrke', 'kondisjon', 'kraft', 'restitusjon', 'teknikk', 'kamp', null];
    const minutes = { styrke: 65, kondisjon: 60, kraft: 50, restitusjon: 35, teknikk: 70, kamp: 90 };
    const rpeRange = { styrke: [6, 8], kondisjon: [5, 7], kraft: [6, 8], restitusjon: [2, 3], teknikk: [4, 5], kamp: [7, 9] };
    const keys = dayRange(dayKey(todayKey), 42);
    const sessions = [];
    const checkins = [];
    let n = 0;

    keys.forEach((k) => {
      const [y, m, d] = k.split('-').map(Number);
      const wd = (new Date(y, m - 1, d).getDay() + 6) % 7;
      const type = plan[wd];
      if (type) {
        const [lo, hi] = rpeRange[type];
        const s = { id: uid(n++), date: k, type, minutes: minutes[type] + between(-5, 5), rpe: between(lo, hi), note: '' };
        if (type === 'kraft' || type === 'kamp') s.sprints = between(6, 22);
        sessions.push(s);
      }
      checkins.push({
        id: uid(n++),
        date: k,
        sleepHours: Math.round((6 + r() * 2.5) * 2) / 2,
        sleepQuality: between(2, 5),
        fatigue: between(2, 5),
        soreness: between(2, 5),
        mood: between(3, 5),
        stress: between(2, 5),
        hrv: between(55, 70),
        restingHr: between(46, 52),
        bodyMassKg: null,
        pain: [],
        note: '',
      });
    });

    const last = checkins[checkins.length - 1];
    last.pain = [{ area: 'Kne (ømhet)', score: 3 }];

    return {
      version: 1,
      athlete: { name: 'Demo-utøver', sport: 'fotball', phase: 'akkumulering', targetWeightKg: null, weighInDate: null },
      sessions,
      checkins,
      tests: [
        { id: uid(n++), date: keys[0], test: 'cmj', value: 36, note: '' },
        { id: uid(n++), date: keys[20], test: 'cmj', value: 38, note: '' },
        { id: uid(n++), date: keys[40], test: 'cmj', value: 40, note: '' },
        { id: uid(n++), date: keys[0], test: 'sprint10', value: 1.82, note: '' },
        { id: uid(n++), date: keys[40], test: 'sprint10', value: 1.76, note: '' },
        { id: uid(n++), date: keys[0], test: 'yoyo', value: 1800, note: '' },
        { id: uid(n++), date: keys[40], test: 'yoyo', value: 2160, note: '' },
      ],
      goals: [
        { id: uid(n++), text: 'Løpe 10 m-sprint under 1,75 s', kind: 'prestasjon', due: addDays(dayKey(todayKey), 60), done: false },
        { id: uid(n++), text: '3 styrkeøkter per uke i 6 uker uten hopp', kind: 'prosess', due: null, done: false },
      ],
      injuries: [
        { id: uid(n++), area: 'Kne (ømhet)', severity: 3, startDate: keys[30], status: 'under behandling', note: 'Fiktiv demo' },
      ],
      reviews: [],
    };
  }


  // ---------- Apple Helse / Health Connect ----------
  // Rene hjelpere som gjør om rådata fra helsepluginen til innsjekk og økter. Testes i Node.

  const ASLEEP = new Set(['asleep', 'rem', 'deep', 'light']);

  // Lokal tid som Date fra dagnøkkel og klokketime.
  function atHour(key, hour) {
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d, hour, 0, 0, 0);
  }

  // Søvnvinduet for en dag: fra kl. 18 dagen før til kl. 14 samme dag.
  function sleepWindow(key) {
    return { start: atHour(addDays(key, -1), 18), end: atHour(key, 14) };
  }

  // Timer søvn natten før `key`. Slår sammen overlappende perioder (iPhone og klokke kan
  // registrere samme natt), og teller bare sovende faser, ikke «i seng» eller våken.
  function sleepHoursFrom(samples, key) {
    const w = sleepWindow(key);
    const parts = [];
    for (const s of samples || []) {
      if (!s) continue;
      const segs = Array.isArray(s.stages) && s.stages.length
        ? s.stages.map((x) => ({ startDate: x.startDate, endDate: x.endDate, state: x.stage }))
        : [{ startDate: s.startDate, endDate: s.endDate, state: s.sleepState }];
      for (const g of segs) {
        if (!ASLEEP.has(g.state)) continue;
        const a = Math.max(new Date(g.startDate).getTime(), w.start.getTime());
        const b = Math.min(new Date(g.endDate).getTime(), w.end.getTime());
        if (isFinite(a) && isFinite(b) && b > a) parts.push([a, b]);
      }
    }
    if (!parts.length) return null;
    parts.sort((x, y) => x[0] - y[0]);
    let total = 0;
    let [cs, ce] = parts[0];
    for (let i = 1; i < parts.length; i++) {
      const [a, b] = parts[i];
      if (a <= ce) ce = Math.max(ce, b);
      else { total += ce - cs; cs = a; ce = b; }
    }
    total += ce - cs;
    const hours = total / 36e5;
    return hours >= 0.5 ? round1(hours) : null;
  }

  // Snitt av målinger (f.eks. HRV) i vinduet fra kl. 18 dagen før til nå.
  function averageFrom(samples, key, now) {
    const w = sleepWindow(key);
    const end = now ? new Date(now).getTime() : Date.now();
    const v = (samples || [])
      .filter((s) => s && num(s.value) != null)
      .filter((s) => { const t = new Date(s.startDate).getTime(); return t >= w.start.getTime() && t <= end; })
      .map((s) => s.value);
    return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
  }

  // Nyeste måling innen `days` dager før `key` (hvilepuls og vekt).
  function latestFrom(samples, key, days) {
    const from = atHour(addDays(key, -(days || 1)), 0).getTime();
    const best = (samples || [])
      .filter((s) => s && num(s.value) != null && new Date(s.startDate).getTime() >= from)
      .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))[0];
    return best ? best.value : null;
  }

  const WORKOUT_TYPE = {
    styrke: ['traditionalStrengthTraining', 'functionalStrengthTraining', 'strengthTraining', 'weightlifting', 'coreTraining',
      'crossTraining', 'calisthenics', 'deadlift', 'benchPress', 'barbellShoulderPress', 'latPullDown', 'lunge', 'plank'],
    kraft: ['jumpRope', 'jumpingJack', 'burpee', 'trackAndField', 'gymnastics'],
    kondisjon: ['running', 'runningTreadmill', 'cycling', 'bikingStationary', 'rowing', 'rowingMachine', 'swimming', 'swimmingPool',
      'swimmingOpenWater', 'elliptical', 'mixedCardio', 'highIntensityIntervalTraining', 'stairClimbing', 'stairClimbingMachine',
      'stairs', 'stepTraining', 'crossCountrySkiing', 'walking', 'hiking', 'bootCamp'],
    sparring: ['soccer', 'americanFootball', 'australianFootball', 'rugby', 'handball', 'basketball', 'volleyball', 'hockey',
      'iceHockey', 'lacrosse', 'boxing', 'kickboxing', 'martialArts', 'wrestling', 'fencing'],
    restitusjon: ['yoga', 'flexibility', 'stretching', 'cooldown', 'preparationAndRecovery', 'mindAndBody', 'pilates', 'taiChi',
      'mindfulness', 'meditation', 'guidedBreathing'],
  };
  const WORKOUT_TO_TYPE = {};
  for (const [t, list] of Object.entries(WORKOUT_TYPE)) for (const w of list) WORKOUT_TO_TYPE[w] = t;

  const WORKOUT_LABEL = {
    running: 'Løping', runningTreadmill: 'Løping på mølle', cycling: 'Sykling', bikingStationary: 'Spinning', rowing: 'Roing',
    rowingMachine: 'Romaskin', swimming: 'Svømming', swimmingPool: 'Svømming', swimmingOpenWater: 'Svømming ute', walking: 'Gåtur',
    hiking: 'Fottur', elliptical: 'Ellipse', highIntensityIntervalTraining: 'Intervaller (HIIT)', mixedCardio: 'Kondisjon',
    traditionalStrengthTraining: 'Styrke', functionalStrengthTraining: 'Funksjonell styrke', strengthTraining: 'Styrke',
    weightlifting: 'Vektløfting', coreTraining: 'Kjerne', crossTraining: 'Crosstrening', soccer: 'Fotball', boxing: 'Boksing',
    kickboxing: 'Kickboksing', martialArts: 'Kampsport', wrestling: 'Bryting', yoga: 'Yoga', flexibility: 'Bevegelighet',
    stretching: 'Tøying', cooldown: 'Nedtrapping', pilates: 'Pilates', crossCountrySkiing: 'Langrenn', jumpRope: 'Hoppetau',
  };

  // Gjør en treningsøkt fra helseappen om til et forslag til økt. RPE settes av utøveren.
  function workoutToSession(w) {
    if (!w || !w.startDate) return null;
    const minutes = Math.max(1, Math.round((num(w.duration) || 0) / 60));
    return {
      healthId: String(w.platformId || `${w.workoutType}-${w.startDate}`),
      date: dayKey(new Date(w.startDate)),
      type: WORKOUT_TO_TYPE[w.workoutType] || 'kondisjon',
      minutes,
      label: WORKOUT_LABEL[w.workoutType] || 'Treningsøkt',
      source: w.sourceName || '',
      kcal: num(w.totalEnergyBurned) != null ? Math.round(w.totalEnergyBurned) : null,
      km: num(w.totalDistance) != null && w.totalDistance > 0 ? round1(w.totalDistance / 1000) : null,
    };
  }

  // Økter fra helseappen som ikke er lagt inn eller skjult, nyeste først. Korte økter (<5 min) hoppes over.
  function pendingWorkouts(workouts, sessions, skipped) {
    const used = new Set((sessions || []).map((s) => s.healthId).filter(Boolean));
    const skip = new Set(skipped || []);
    return (workouts || [])
      .map(workoutToSession)
      .filter((w) => w && w.minutes >= 5 && !used.has(w.healthId) && !skip.has(w.healthId))
      .sort((a, b) => b.date.localeCompare(a.date));
  }


  // ---------- Kosthold ----------

  // Næringsstoffer per 100 g fra Matvaretabellen og Open Food Facts (se server/food.js).
  // ref: omtrentlig dagsbehov for voksne, gjennomsnitt av kvinner og menn (NNR 2023).
  // max: øvre anbefaling (salt, mettet fett, sukker) i stedet for behov.
  const NUTRIENTS = [
    { k: 'kcal', label: 'Energi', unit: 'kcal', group: 'makro' },
    { k: 'prot', label: 'Protein', unit: 'g', group: 'makro' },
    { k: 'carb', label: 'Karbohydrater', unit: 'g', group: 'makro' },
    { k: 'fat', label: 'Fett', unit: 'g', group: 'makro' },
    { k: 'fiber', label: 'Kostfiber', unit: 'g', group: 'makro', ref: 30 },
    { k: 'sugar', label: 'Sukkerarter', unit: 'g', group: 'detalj' },
    { k: 'sat', label: 'Mettet fett', unit: 'g', group: 'detalj' },
    { k: 'mufa', label: 'Enumettet fett', unit: 'g', group: 'detalj' },
    { k: 'pufa', label: 'Flerumettet fett', unit: 'g', group: 'detalj' },
    { k: 'omega3', label: 'Omega-3', unit: 'g', group: 'detalj' },
    { k: 'salt', label: 'Salt', unit: 'g', group: 'detalj', max: 5 },
    { k: 'vitA', label: 'Vitamin A', unit: 'µg', group: 'vitamin', ref: 800 },
    { k: 'vitD', label: 'Vitamin D', unit: 'µg', group: 'vitamin', ref: 10 },
    { k: 'vitE', label: 'Vitamin E', unit: 'mg', group: 'vitamin', ref: 10 },
    { k: 'b1', label: 'Tiamin (B1)', unit: 'mg', group: 'vitamin', ref: 1.1 },
    { k: 'b2', label: 'Riboflavin (B2)', unit: 'mg', group: 'vitamin', ref: 1.6 },
    { k: 'b3', label: 'Niacin (B3)', unit: 'mg', group: 'vitamin', ref: 15 },
    { k: 'b6', label: 'Vitamin B6', unit: 'mg', group: 'vitamin', ref: 1.6 },
    { k: 'folate', label: 'Folat', unit: 'µg', group: 'vitamin', ref: 330 },
    { k: 'b12', label: 'Vitamin B12', unit: 'µg', group: 'vitamin', ref: 4 },
    { k: 'vitC', label: 'Vitamin C', unit: 'mg', group: 'vitamin', ref: 100 },
    { k: 'ca', label: 'Kalsium', unit: 'mg', group: 'mineral', ref: 950 },
    { k: 'fe', label: 'Jern', unit: 'mg', group: 'mineral', ref: 12 },
    { k: 'mg', label: 'Magnesium', unit: 'mg', group: 'mineral', ref: 330 },
    { k: 'k', label: 'Kalium', unit: 'mg', group: 'mineral', ref: 3500 },
    { k: 'zn', label: 'Sink', unit: 'mg', group: 'mineral', ref: 9 },
    { k: 'se', label: 'Selen', unit: 'µg', group: 'mineral', ref: 80 },
    { k: 'i', label: 'Jod', unit: 'µg', group: 'mineral', ref: 150 },
    { k: 'p', label: 'Fosfor', unit: 'mg', group: 'mineral', ref: 550 },
    { k: 'cu', label: 'Kobber', unit: 'mg', group: 'mineral', ref: 0.9 },
  ];

  const MEALS = { frokost: 'Frokost', lunsj: 'Lunsj', middag: 'Middag', kveldsmat: 'Kveldsmat', snacks: 'Mellommåltid' };

  // Måltid som passer klokkeslettet.
  function mealFor(date) {
    const h = (date || new Date()).getHours();
    return h < 10 ? 'frokost' : h < 14 ? 'lunsj' : h < 16 ? 'snacks' : h < 19 ? 'middag' : 'kveldsmat';
  }

  // Næringsinnhold i én loggført porsjon: verdiene per 100 g ganget med mengden.
  function foodAmount(entry) {
    const out = {};
    const g = Number(entry && entry.grams) || 0;
    const n = (entry && entry.n) || {};
    for (const k of Object.keys(n)) if (n[k] != null && isFinite(n[k])) out[k] = n[k] * g / 100;
    return out;
  }

  // Sum for en liste med loggførte matvarer. has[k] = antall matvarer som har tall for k
  // (Open Food Facts mangler ofte vitaminer, så summen kan være for lav).
  function foodTotals(entries) {
    const sum = {};
    const has = {};
    for (const e of entries || []) {
      const a = foodAmount(e);
      for (const k of Object.keys(a)) { sum[k] = (sum[k] || 0) + a[k]; has[k] = (has[k] || 0) + 1; }
    }
    return { sum, has, count: (entries || []).length };
  }

  // Kort vurdering av en matvare per 100 g, én setning per makronæringsstoff, med fire farger:
  // 'green' (svært bra), 'lightgreen' (bra), 'yellow' (moderat), 'red' (lite gunstig).
  // Energi vurderes for mengden som spises, som andel av personens dagsbehov (energyNeeds):
  // ≤ 5 % grønn, ≤ 12 % lysegrønn, ≤ 25 % gul, ellers rød. Fett vurderes på andelen mettet fett
  // (≤ 20 % av fettet er bra, > 33 % lite gunstig) og mettet fett i mengden mot maks 10 % av energien.
  // Øvrige grenser følger britisk trafikklysmerking (FSA) og EUs ernæringspåstander (forordning 1924/2006):
  // salt lavt ≤ 0,3 g / høyt > 1,5 g, sukker lavt ≤ 5 g / høyt > 22,5 g,
  // lite fett ≤ 3 g, fiberrik ≥ 6 g, kilde til fiber ≥ 3 g, høyt protein ≥ 20 % av energien, kilde ≥ 12 %,
  // rik på et vitamin/mineral ≥ 30 % av dagsbehovet, kilde ≥ 15 %.
  const TONES = ['red', 'yellow', 'lightgreen', 'green'];
  const toneOf = (score) => TONES[Math.max(0, Math.min(3, score))];

  // Personlig kontekst for vurderingen: hvor mye som spises (gram) og dagsbehovet til personen.
  // Uten profil brukes EUs referanseinntak (2000 kcal). Energi og mettet fett vurderes i forhold til
  // dagsbehovet, så en aktiv utøver med høyt behov får andre farger enn en som sitter mye i ro.
  function foodInsights(n, ctx) {
    n = n || {};
    ctx = ctx || {};
    const out = [];
    const v = (k) => (n[k] != null && isFinite(n[k]) ? Number(n[k]) : null);
    const g1 = (x) => (x >= 10 ? Math.round(x) : Math.round(x * 10) / 10).toString().replace('.', ',');
    const grams = Number(ctx.grams) > 0 ? Number(ctx.grams) : 100;
    // Teksten settes sammen av biter; hver bit oversettes for seg når et annet språk er valgt (i18n.js).
    const need = Number(ctx.kcal) > 0 ? Number(ctx.kcal) : 2000;
    const needText = Number(ctx.kcal) > 0 ? 'dagsbehovet ditt' : 'et vanlig dagsbehov';
    const satMax = need * 0.1 / 9; // anbefalt maks mettet fett: 10 % av energien (NNR 2023)
    const kcal = v('kcal');
    const prot = v('prot'), carb = v('carb'), fat = v('fat'), sat = v('sat'), sugar = v('sugar'), fiber = v('fiber'), salt = v('salt');
    const mufa = v('mufa'), pufa = v('pufa'), o3 = v('omega3');
    if (kcal != null) {
      const kp = kcal * grams / 100;
      const share = kp / need;
      const pct = share < 0.01 ? '<1' : String(Math.round(share * 100));
      const dense = kcal > 400 ? T(`Energitett (${Math.round(kcal)} kcal per 100 g).`) + ' ' : '';
      const amount = T(`${Math.round(kp)} kcal i ${g1(grams)} g er ${pct} % av ${needText} (${Math.round(need)} kcal)`);
      const tone = share <= 0.05 ? 'green' : share <= 0.12 ? 'lightgreen' : share <= 0.25 ? 'yellow' : 'red';
      const tail = tone === 'red' ? '. ' + T('Mye av dagen i én porsjon.') : '.';
      out.push({ k: 'kcal', label: 'Energi', tone, text: dense + amount + tail });
    }
    if (prot != null) {
      const share = kcal > 0 ? prot * 4 / kcal : 0;
      const pct = Math.round(share * 100);
      if (prot >= 1 && share >= 0.2) out.push({ k: 'prot', label: 'Protein', tone: 'green', text: `Høyt proteininnhold: ${g1(prot)} g, ${pct} % av energien.` });
      else if (prot >= 1 && share >= 0.12) out.push({ k: 'prot', label: 'Protein', tone: 'lightgreen', text: `Kilde til protein: ${g1(prot)} g.` });
      else if (share >= 0.05) out.push({ k: 'prot', label: 'Protein', tone: 'yellow', text: `Lite protein: ${g1(prot)} g.` });
      else out.push({ k: 'prot', label: 'Protein', tone: 'yellow', text: `Nesten ikke protein: ${g1(prot)} g.` });
    }
    if (carb != null) {
      const parts = [T(carb >= 40 ? `Mye karbohydrater: ${g1(carb)} g` : carb <= 5 ? `Lite karbohydrater: ${g1(carb)} g` : `${g1(carb)} g karbohydrater`)];
      // Utgangspunkt i sukker, fiber trekker opp. Mye sukker blir aldri bedre enn moderat.
      let score = sugar == null ? 2 : sugar <= 5 ? 2 : sugar <= 22.5 ? 1 : 0;
      if (sugar != null && sugar > 22.5) parts.push(T(`mye sukker (${g1(sugar)} g)`));
      else if (sugar != null && sugar > 5) parts.push(T(`noe sukker (${g1(sugar)} g)`));
      else if (sugar != null && carb > 5) parts.push(T('lite sukker'));
      if (fiber != null && fiber >= 6) { parts.push(T(`fiberrik (${g1(fiber)} g)`)); score += 1; }
      else if (fiber != null && fiber >= 3) { parts.push(T(`kilde til fiber (${g1(fiber)} g)`)); if (score < 2) score += 1; }
      if (carb <= 5 && (sugar == null || sugar <= 5)) score = Math.max(score, 2);
      if (sugar != null && sugar > 22.5) score = fiber != null && fiber >= 6 ? 1 : 0;
      out.push({ k: 'carb', label: 'Karbohydrater', tone: toneOf(score), text: joinNo(parts) + '.' });
    }
    if (fat != null) {
      const parts = [T(fat > 17.5 ? `Mye fett: ${g1(fat)} g` : fat <= 3 ? `Lite fett: ${g1(fat)} g` : `${g1(fat)} g fett`)];
      const unsat = mufa != null || pufa != null ? (mufa || 0) + (pufa || 0) : null;
      // Fettkvaliteten (andel mettet fett) er utgangspunktet. Mettet fett i mengden du spiser,
      // sett mot maks 10 % av dagsbehovet, trekker opp når det er lite. Umettet fett og omega-3 trekker opp.
      let score;
      if (fat <= 3) score = 3;
      else if (sat == null) score = fat <= 17.5 ? 1 : 0;
      else {
        const q = sat / fat;
        score = q <= 0.2 ? 2 : q <= 0.33 ? 1 : 0;
        if (sat * grams / 100 <= satMax * 0.1) score += 1;
      }
      if (unsat != null && fat > 3 && unsat >= fat * 0.6) {
        parts.push(T(unsat >= 10 ? `mye umettet fett (${g1(unsat)} g)` : `mest umettet fett (${g1(unsat)} g)`));
        if (sat != null && sat > 5 && sat / fat > 0.2) parts.push(T(`men også ${g1(sat)} g mettet fett`));
        score += 1;
      } else if (sat != null && sat > 5) parts.push(T(`mye mettet fett (${g1(sat)} g)`));
      else if (sat != null && fat > 3 && sat <= 1.5) parts.push(T('lite mettet fett'));
      if (o3 != null && o3 >= 0.6) { parts.push(T(`mye omega-3 (${g1(o3)} g)`)); score += 1; }
      let extra = '';
      if (sat != null && fat > 3) {
        const sp = Math.round(sat * grams / 100 / satMax * 100);
        if (sp >= 100) score -= 2; else if (sp >= 50) score -= 1;
        if (sp >= 20) extra = ' ' + T(`${g1(grams)} g gir ${sp} % av anbefalt maks mettet fett ${Number(ctx.kcal) > 0 ? 'for deg' : 'per dag'}.`);
      }
      out.push({ k: 'fat', label: 'Fett', tone: toneOf(score), text: joinNo(parts) + '.' + extra });
    }
    if (salt != null) {
      if (salt <= 0.3) out.push({ k: 'salt', label: 'Salt', tone: 'green', text: 'Lite salt.' });
      else if (salt <= 0.75) out.push({ k: 'salt', label: 'Salt', tone: 'lightgreen', text: `Litt salt: ${g1(salt)} g.` });
      else if (salt <= 1.5) out.push({ k: 'salt', label: 'Salt', tone: 'yellow', text: `Noe salt: ${g1(salt)} g per 100 g.` });
      else out.push({ k: 'salt', label: 'Salt', tone: 'red', text: `Mye salt: ${g1(salt)} g per 100 g.` });
    }
    const rich = [], source = [];
    for (const x of NUTRIENTS) {
      if (!x.ref || x.group === 'makro' || v(x.k) == null) continue;
      const pct = v(x.k) / x.ref;
      const label = T(x.label).replace(/ \(.*\)$/, '');
      // Tysk skriver substantiv med stor forbokstav; ellers små bokstaver, men vitaminbokstaven stor.
      const name = LANG() === 'de' ? label : label.toLowerCase().replace(/^(\S+) (\w+)$/, (m, w, a) => (a.length <= 3 ? w + ' ' + a.toUpperCase() : m));
      if (pct >= 0.3) rich.push(name); else if (pct >= 0.15) source.push(name);
    }
    if (rich.length || source.length) {
      const t = [];
      if (rich.length) t.push(T('Rik på') + ' ' + joinNo(rich.slice(0, 5)));
      if (source.length) t.push(T(rich.length ? 'kilde til' : 'Kilde til') + ' ' + joinNo(source.slice(0, 4)));
      out.push({ k: 'micro', label: 'Vitaminer og mineraler', tone: rich.length >= 2 ? 'green' : 'lightgreen', text: t.join(', ' + T('og') + ' ') + '.' });
    }
    const pr = processingInsight(ctx.proc);
    if (pr) out.unshift(pr);
    return out;
  }

  // ---------- Bearbeiding og tilsetningsstoffer ----------
  // Ultraprosessert er ikke automatisk usunt. Kommentaren nevner bare det som faktisk er verdt å vite:
  // ugunstige tilsetningsstoffer, herdet fett og mye raffinerte frøoljer.
  const ADDITIVES = {
    e249: 'kaliumnitritt', e250: 'natriumnitritt', e251: 'natriumnitrat', e252: 'kaliumnitrat',
    e210: 'benzosyre', e211: 'natriumbenzoat', e212: 'kaliumbenzoat', e213: 'kalsiumbenzoat',
    e220: 'svoveldioksid', e221: 'sulfitt', e222: 'sulfitt', e223: 'disulfitt', e224: 'disulfitt', e225: 'sulfitt', e226: 'sulfitt', e227: 'sulfitt', e228: 'sulfitt',
    e310: 'propylgallat', e319: 'TBHQ', e320: 'BHA', e321: 'BHT',
    e102: 'tartrazin', e104: 'kinolingult', e110: 'paraoransje', e122: 'azorubin', e124: 'ponceau 4R', e129: 'allurarødt', e171: 'titandioksid', e150c: 'karamellfarge', e150d: 'karamellfarge',
    e950: 'acesulfam K', e951: 'aspartam', e952: 'syklamat', e954: 'sakkarin', e955: 'sukralose',
    e407: 'karragenan', e432: 'polysorbat', e433: 'polysorbat 80', e435: 'polysorbat', e436: 'polysorbat', e466: 'CMC', e471: 'mono- og diglyserider',
    e338: 'fosforsyre', e339: 'natriumfosfat', e340: 'kaliumfosfat', e341: 'kalsiumfosfat', e450: 'difosfat', e451: 'trifosfat', e452: 'polyfosfat',
  };
  const ADD_GROUPS = [
    // [gruppe, tekst, alvorlig, E-numre]
    ['kons', 'Inneholder ugunstige konserveringsmidler', true, /^e(249|25[0-2]|21[0-3]|22[0-8])$/],
    ['antiox', 'Syntetiske antioksidanter', true, /^e(310|319|320|321)$/],
    ['farge', 'Omstridte fargestoffer', true, /^e(102|104|110|122|124|129|171|150c|150d)$/],
    ['sot', 'Kunstige søtstoffer', false, /^e(950|951|952|954|955)$/],
    ['emul', 'Emulgatorer som kan påvirke tarmfloraen', false, /^e(407|432|433|435|436|466|471)$/],
    ['fosfat', 'Tilsatte fosfater', false, /^e(33[89]|34[01]|45[0-2])$/],
  ];
  function processingInsight(proc) {
    if (!proc) return null;
    const bad = [], warn = [];
    if (proc.hydro) bad.push(T('Inneholder herdet fett (transfett)'));
    for (const [, text, severe, re] of ADD_GROUPS) {
      const hits = (proc.add || []).filter((e) => re.test(e));
      if (!hits.length) continue;
      const names = [...new Set(hits.map((e) => e.toUpperCase() + ' ' + T(ADDITIVES[e] || '')))].slice(0, 3);
      (severe ? bad : warn).push(T(text) + ' (' + names.join(', ') + ')');
    }
    if (proc.oils && proc.oils.length) warn.push(T('Høyt innhold av ultraprosesserte frøoljer') + ' (' + proc.oils.map((o) => T(o)).join(', ') + ')');
    if (proc.palm) warn.push(T('Inneholder palmeolje'));
    if (bad.length || warn.length) {
      return { k: 'proc', label: 'Bearbeiding', tone: bad.length ? 'red' : 'yellow', text: bad.concat(warn).join('. ') + '.' };
    }
    if (proc.nova === 4) return { k: 'proc', label: 'Bearbeiding', tone: 'lightgreen', text: T('Ultraprosessert, men uten ugunstige tilsetningsstoffer eller mye frøoljer.') };
    if (proc.nova === 3) return { k: 'proc', label: 'Bearbeiding', tone: 'lightgreen', text: T('Bearbeidet, uten ugunstige tilsetningsstoffer.') };
    if (proc.nova === 1 || proc.nova === 2) return { k: 'proc', label: 'Bearbeiding', tone: 'green', text: T('Lite bearbeidet.') };
    return null;
  }

  function joinNo(list) {
    if (list.length <= 1) return list.join('');
    const last = list[list.length - 1];
    return list.slice(0, -1).join(', ') + (/^(men|but|pero|ali|aber) /.test(last) ? ', ' : ' ' + T('og') + ' ') + last;
  }

  // Forslag til dagsmål for en utøver: ca. 33 kcal per kg, protein 1,6 g/kg, fett 30 % av energien, resten karbohydrater.
  function foodTargets(weightKg) {
    const w = Number(weightKg);
    if (!(w > 30 && w < 250)) return null;
    const kcal = Math.round(w * 33 / 50) * 50;
    const prot = Math.round(w * 1.6);
    const fat = Math.round(kcal * 0.3 / 9);
    const carb = Math.max(0, Math.round((kcal - prot * 4 - fat * 9) / 4));
    return { kcal, prot, carb, fat };
  }

  // ---------- Energibehov ----------
  // Hverdagsaktivitet utenom trening (PAL uten trening, NNR 2023).
  const ACTIVITY = {
    lav: { label: 'Sitter mye (kontor, skole)', pal: 1.4 },
    middels: { label: 'Går og står en del', pal: 1.55 },
    hoy: { label: 'Fysisk jobb', pal: 1.75 },
  };

  // MET for en treningsøkt ut fra RPE (CR-10), etter Compendium of Physical Activities.
  const metFor = (rpe, type) => (type === 'restitusjon' ? 3 : rpe <= 3 ? 4 : rpe <= 5 ? 6 : rpe <= 7 ? 8 : 10);

  // Personlig dagsbehov: hvilestoffskifte (Mifflin-St Jeor) × hverdagsaktivitet + energi brukt på logget trening
  // (snitt siste 28 dager). Karbohydrater etter treningsmengde (IOC/ACSM 2016: 3–12 g/kg), protein 1,6–2,0 g/kg,
  // fett minst 20 % av energien. Søvn og alder endrer rådene. Alle tall er veiledende.
  // Fordeler energien: protein først, fett 20–35 %, karbohydrater resten (opp til ønsket mengde). Energien heves aldri for å få plass
  // til mer karbohydrater, så dagsmålet står fast.
  function splitMacros(kcal, prot, carbWant) {
    const fatMin = kcal * 0.2 / 9, fatMax = kcal * 0.35 / 9;
    let carb = Math.max(0, Math.min(carbWant, (kcal - prot * 4 - fatMin * 9) / 4));
    let fat = (kcal - prot * 4 - carb * 4) / 9;
    if (fat > fatMax) { fat = fatMax; carb = (kcal - prot * 4 - fat * 9) / 4; }
    return { carb: Math.round(Math.max(0, carb)), fat: Math.round(Math.max(fatMin, fat)) };
  }
  // Målet låses for en uke om gangen: alt regnes ut fra uka før (søndag = ref), så tallet står stille fra mandag til søndag
  // og bare flytter seg litt fra uke til uke (fire ukers glidende snitt av treningen).
  // Grunnform: hvor godt trent kroppen er nå. Fra kartleggingen (Grunnform) og treningsloggen de siste åtte ukene.
  // Lav grunnform og mål om vektnedgang: spis omtrent det du forbruker mens formen bygges, for utrente går fettet ofte ned
  // og muskelmassen opp samtidig (Barakat mfl. 2020). Underskuddet kommer når formen er bedre.
  // ---------- Ukestruktur ----------
  // Et forslag til hvordan uka kan se ut: søvn, måltider og økter lagt rundt skole, jobb, reiser og hendelser.
  // Bygger på kartlegging og mål med en gang, og på treningsloggen når den har nok data (minst fire økter).
  const WS_SET = ['hvile', 'lett', 'moderat', 'hard'];
  // En økt som passer det utøveren har valgt for dagen.
  function wsSetSession(x, set, goal) {
    x = Object.assign({}, x || {});
    if (set === 'lett' && (x.rpe || 5) > 4) {
      return goal === 'utholdenhet' || x.sessionType === 'kondisjon' ? { title: 'Rolig kondisjon', minutes: 40, rpe: 3, sessionType: 'kondisjon', details: 'Så rolig at du kan snakke hele veien.' }
        : { title: 'Lett styrke og bevegelighet', minutes: 40, rpe: 4, sessionType: 'styrke', details: 'Lette sett, mage, rygg og tøying.' };
    }
    if (set === 'moderat' && ((x.rpe || 5) <= 4 || (x.rpe || 5) >= 8 || /^(Lett|Rolig)/.test(x.title || ''))) {
      return goal === 'utholdenhet' ? { title: 'Jevn kondisjon', minutes: 50, rpe: 6, sessionType: 'kondisjon', details: 'Jevnt tempo der du så vidt kan snakke i korte setninger.' }
        : { title: 'Styrke, middels tung', minutes: 50, rpe: 6, sessionType: 'styrke', details: 'Hele kroppen, 2–3 sett, stopp med 2–3 repetisjoner igjen i hvert sett.' };
    }
    return x;
  }
  const WS_KINDS = {
    skole: { label: 'Skole', from: '08:15', to: '15:00' },
    jobb: { label: 'Jobb', from: '08:00', to: '16:00' },
    reise: { label: 'Reise', from: '07:30', to: '08:00' },
    jobbreise: { label: 'Jobbreise', from: '07:00', to: '18:00' },
    hendelse: { label: 'Hendelse', from: '14:00', to: '22:00' },
    trening: { label: 'Fast trening', from: '18:00', to: '19:30' },
    fritid: { label: 'Fritid', from: '18:00', to: '20:00' },
  };
  const EV_KINDS = {
    konkurranse: { label: 'Konkurranse', sport: true }, kamp: { label: 'Kamp', sport: true }, stevne: { label: 'Stevne', sport: true },
    turnering: { label: 'Turnering', sport: true }, test: { label: 'Testdag', sport: true },
    hendelse: { label: 'Hendelse' }, reise: { label: 'Reise' },
  };
  const EV_PRIO = { A: { label: 'Hovedmål', sub: 'Trapp ned to uker før' }, B: { label: 'Viktig', sub: 'Lett et par dager før' }, C: { label: 'Del av treningen', sub: 'Tren som vanlig' } };
  const EV_PHASE = {
    bygg: 'Byggefase: tren godt nå, det er her formen bygges.', taper: 'Nedtrapping: mindre mengde, samme fart.', mini: 'Ta det litt lettere de siste dagene.',
    dagenfor: 'I morgen gjelder det: kort aktivering, god mat og tidlig kveld.', konk: 'Konkurransedag: spis kjent mat, varm opp godt og ha det gøy.', vanlig: 'Tren som vanlig.',
  };
  const WS_EVENTS = ['Bryllup', 'Begravelse', 'Bursdag', 'Konfirmasjon', 'Fest', 'Middag', 'Eksamen', 'Ferie', 'Lege'];
  const wsMin = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? (Number(m[1]) % 24) * 60 + Math.min(59, Number(m[2])) : null; };
  const wsHm = (n) => { n = ((Math.round(n / 5) * 5) % 1440 + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); };
  function sleepNeed(age) {
    if (age != null && age < 14) return { min: 9, max: 11, target: 10, src: '6–13 år: 9–11 timer' };
    if (age != null && age <= 17) return { min: 8, max: 10, target: 9, src: '14–17 år: 8–10 timer' };
    if (age != null && age >= 65) return { min: 7, max: 8, target: 7.5, src: '65 år og eldre: 7–8 timer' };
    return { min: 7, max: 9, target: 8, src: '18–64 år: 7–9 timer' };
  }
  function wsDefaultDay(i) {
    const we = i >= 5;
    return { wake: we ? '08:30' : '07:00', bed: we ? '23:30' : '23:00', blocks: [] };
  }
  // ---------- Idrettsøkter i fasene ----------
  // Hver idrett har en hard økt (kamplik), en rolig økt (teknikk) og en fartsøkt (korte, raske drag).
  // Brukes i ukestrukturen og i teksten «Typisk uke» for fasene.
  const S_ = (title, minutes, rpe, sessionType, details) => ({ title, minutes, rpe, sessionType, details });
  const SPORT_SESS = {
    boksing: { hard: S_('Sparring', 60, 8, 'sparring', 'Sparring i runder på 3 minutter med 1 minutt pause. Kontrollert, men i kamptempo.'),
      lett: S_('Teknikk: skyggeboksing og pads', 60, 5, 'teknikk', 'Kombinasjoner, fotarbeid og forsvar i rolig tempo.'),
      fart: S_('Pads i høyt tempo', 40, 7, 'sparring', 'Korte runder på 20–30 sekunder fullt, god pause mellom.') },
    kickboksing: { hard: S_('Sparring', 60, 8, 'sparring', 'Sparring i runder med slag og spark. Kontrollert, men i kamptempo.'),
      lett: S_('Teknikk: pads og spark', 60, 5, 'teknikk', 'Kombinasjoner, spark og forsvar i rolig tempo.'),
      fart: S_('Pads i høyt tempo', 40, 7, 'sparring', 'Korte runder på 20–30 sekunder fullt, god pause mellom.') },
    mma: { hard: S_('Sparring', 70, 8, 'sparring', 'Runder med stående, clinch og bakke. Kontrollert, men i kamptempo.'),
      lett: S_('Teknikk: stående og bakke', 60, 5, 'teknikk', 'Overganger, nedtakninger og posisjoner i rolig tempo.'),
      fart: S_('Korte kamprunder', 40, 7, 'sparring', 'Korte runder i høyt tempo med god pause.') },
    bjj: { hard: S_('Rulling', 60, 8, 'sparring', 'Fri rulling i runder på 5–6 minutter.'),
      lett: S_('Teknikk og drill', 60, 5, 'teknikk', 'Posisjoner, overganger og drill med partner i rolig tempo.'),
      fart: S_('Korte runder fra posisjon', 40, 7, 'sparring', 'Start fra en posisjon, 1–2 minutter fullt, god pause.') },
    judo: { hard: S_('Randori', 60, 8, 'sparring', 'Fri trening med kast i runder.'),
      lett: S_('Teknikk: kast og bakke', 60, 5, 'teknikk', 'Uchikomi, kast og bakkearbeid i rolig tempo.'),
      fart: S_('Korte randori-runder', 40, 7, 'sparring', 'Korte runder i høyt tempo med god pause.') },
    bryting: { hard: S_('Kampbryting', 60, 8, 'sparring', 'Bryting i runder i kamptempo.'),
      lett: S_('Teknikk og drill', 60, 5, 'teknikk', 'Angrep, forsvar og posisjoner i rolig tempo.'),
      fart: S_('Korte runder', 40, 7, 'sparring', 'Korte runder i høyt tempo med god pause.') },
  };
  ['karate', 'taekwondo'].forEach((k) => { SPORT_SESS[k] = { hard: S_('Kumite', 60, 8, 'sparring', 'Kamptrening i runder.'),
    lett: S_('Teknikk og former', 60, 5, 'teknikk', 'Teknikk, fotarbeid og former i rolig tempo.'),
    fart: S_('Korte kamprunder', 40, 7, 'sparring', 'Korte runder i høyt tempo med god pause.') }; });
  ['muaythai'].forEach((k) => { SPORT_SESS[k] = SPORT_SESS.kickboksing; });
  function sportSessions(id) {
    if (!id || !SPORTS[id]) return null;
    if (SPORT_SESS[id]) return SPORT_SESS[id];
    const s = SPORTS[id], n = s.other ? 'Idrett' : s.label;
    if (s.kind === 'lag') return { hard: S_(`${n}: spill i høyt tempo`, 75, 8, 'sparring', 'Smålagsspill eller kamplik trening i høyt tempo.'),
      lett: S_(`${n}: teknikk`, 60, 5, 'teknikk', 'Teknikk, pasninger og taktikk i rolig tempo.'),
      fart: S_(`${n}: fart og retningsendring`, 45, 7, 'sparring', 'Korte, raske drag med ball og retningsendringer, god pause.') };
    if (s.kind === 'racket') return { hard: S_(`${n}: kampspill`, 60, 8, 'sparring', 'Poengspill og kamper i høyt tempo.'),
      lett: S_(`${n}: teknikk og slag`, 60, 5, 'teknikk', 'Slagteknikk og plassering i rolig tempo.'),
      fart: S_(`${n}: fotarbeid`, 40, 7, 'sparring', 'Korte, raske drag med fotarbeid, god pause.') };
    if (s.kind === 'utholdenhet') return { hard: S_(`${n}: intervaller`, 55, 8, 'kondisjon', 'For eksempel 4 x 4 minutter hardt med 3 minutter rolig pause.'),
      lett: S_(`${n}: rolig langtur`, 70, 3, 'kondisjon', 'Så rolig at du kan snakke hele veien.'),
      fart: S_(`${n}: korte drag`, 40, 7, 'kondisjon', 'Rolig, så 6–8 korte drag i konkurransefart med god pause.') };
    if (s.kind === 'teknikk' || s.kind === 'kamp') return { hard: S_(`${n}: prestasjonstrening`, 60, 7, 'teknikk', 'Øv på det du skal gjøre i konkurransen, i full fart.'),
      lett: S_(`${n}: teknikk`, 60, 4, 'teknikk', 'Teknikk i rolig tempo.'),
      fart: S_(`${n}: korte, raske drag`, 40, 6, 'teknikk', 'Korte drag i konkurransefart med god pause.') };
    return null;
  }
  // Økter som ikke er idrett. h = hard dag.
  const PH_SESS = {
    stH: S_('Styrke: tung', 60, 8, 'styrke', 'Knebøy, markløft, press og roing. 3–5 sett på 70–85 % av maks.'),
    stG: S_('Generell styrke', 50, 6, 'styrke', 'Hele kroppen, 2–3 sett på 60–70 % av maks. Stø teknikk.'),
    stV: S_('Styrke: vedlikehold', 40, 6, 'styrke', 'Få, tunge sett for å holde på styrken. Ikke til utmattelse.'),
    krH: S_('Kraft: eksplosive løft og hopp', 50, 7, 'styrke', 'Hopp, kast og raske løft på 30–60 % av maks. Full pause mellom hvert sett.'),
    spH: S_('Sprint og retningsendring', 40, 7, 'kondisjon', '6–10 korte drag på 10–30 meter, gå tilbake mellom hvert.'),
    kE: S_('Rolig kondisjon', 45, 3, 'kondisjon', 'Så rolig at du kan snakke hele veien.'),
    mob: S_('Bevegelighet og skadeforebygging', 30, 2, 'styrke', 'Mobilitet, mage, rygg og balanse.'),
    akt: S_('Annen aktivitet', 45, 3, 'kondisjon', 'Svømming, sykling, tur eller lek. Gjør noe du har lyst til.'),
  };
  // Øktmiks per fase, i prioritert rekkefølge. id* er idrettsøkter. Harde: idH, idF, stH, krH, spH.
  const PHASE_MIX = {
    grunnlag: ['idE', 'stG', 'kE', 'idE', 'stG', 'kE', 'mob'],
    akkumulering: ['stH', 'idE', 'stH', 'idH', 'kE', 'stG', 'idE'],
    transmutering: ['krH', 'idH', 'idE', 'spH', 'kE', 'idE'],
    realisering: ['idH', 'idE', 'stV', 'idH', 'idE', 'kE'],
    taper: ['idF', 'idE', 'stV', 'idE', 'kE'],
    overgang: ['akt', 'akt', 'mob', 'akt'],
  };
  const MIX_HARD = new Set(['idH', 'idF', 'stH', 'krH', 'spH']);
  // Hva idretten gjør i hver fase, og resten av uka. Utholdenhetsidretter har egne tekster.
  const PHASE_SPORT = {
    grunnlag: { id: '1–2 rolige økter med teknikk', end: '3–4 rolige, lange økter', rest: ['2 økter generell styrke på 60–70 % av maks', '1–2 rolige kondisjonsøkter', 'Bevegelighet og skadeforebygging hver uke'] },
    akkumulering: { id: '1 hard økt og 1–2 teknikkøkter', end: '1 intervalløkt og 2–3 rolige økter', rest: ['2–3 styrkeøkter på 70–85 % av maks', '1 rolig kondisjonsøkt'] },
    transmutering: { id: '1 hard økt og 1–2 teknikkøkter i høyt tempo', end: '1–2 korte, raske intervalløkter og 2 rolige', rest: ['2 kraftøkter med eksplosive løft og hopp', '1 økt med sprint eller retningsendring', 'God pause mellom hvert drag'] },
    realisering: { id: '2 korte, harde økter og 1–2 teknikkøkter, pluss kamp eller konkurranse', end: '2 harde økter i konkurransefart, rolig mellom', rest: ['1 økt for å holde på styrken', 'Nok hvile mellom de harde dagene'] },
    taper: { id: 'like mange økter som før, men kortere, med noen korte drag i kamptempo', end: 'like mange økter som før, men kortere, med noen korte drag i konkurransefart', rest: ['1 kort styrkeøkt med få sett', 'Mengden ned 40–60 %, farten den samme'] },
    overgang: { id: 'lek og variasjon, ingen harde økter', end: 'rolig og variert, ingen harde økter', rest: ['2–4 rolige økter med andre aktiviteter, som svømming, sykling eller tur'] },
  };
  // «Typisk uke» for en fase med idretten til utøveren. null når idretten ikke har egne økter (styrke, mosjon).
  function phaseWeek(phaseId, sportId) {
    const ps = PHASE_SPORT[phaseId], ss = sportSessions(sportId);
    if (!ps || !ss) return null;
    const endu = SPORTS[sportId].kind === 'utholdenhet';
    const ex = phaseId === 'overgang' ? [] : phaseId === 'grunnlag' ? [ss.lett.title] : phaseId === 'taper' ? [ss.fart.title, ss.lett.title] : [ss.hard.title, ss.lett.title];
    return { sport: SPORTS[sportId].label, id: endu ? ps.end : ps.id, examples: ex, rest: ps.rest };
  }

  // Avlastningsuke: har belastningen økt tre uker på rad uten en lettere uke, blir neste uke lettere (ca. 35 % mindre).
  function needsDeload(sessions, mon) {
    const w = [];
    for (let k = 4; k >= 1; k--) {
      const m0 = addDays(mon, -7 * k), m1 = addDays(m0, 6);
      w.push((sessions || []).filter((s) => s && s.date >= m0 && s.date <= m1).reduce((s, x) => s + sessionLoad(x), 0));
    }
    return w[0] > 0 && w[1] > w[0] && w[2] > w[1] && w[3] > w[2];
  }

  function weekStructure(p, opts) {
    opts = opts || {};
    const st = p && p.athlete ? p : null;
    const a = st ? st.athlete : p || {};
    const t = opts.today || dayKey(new Date());
    const mon = opts.monday || mondayOf(t);
    const year = Number(mon.slice(0, 4));
    const age = Number(a.birthYear) > 1900 ? year - Number(a.birthYear) : null;
    const need = sleepNeed(age);
    const src = Array.isArray(opts.days) && opts.days.length === 7 ? opts.days : Array.from({ length: 7 }, (_, i) => wsDefaultDay(i));
    const pref = { morgen: 7 * 60, ettermiddag: 16 * 60 + 30, kveld: 19 * 60 }[opts.trainTime] || 17 * 60;
    const sessions = st ? st.sessions || [] : p.sessions || [];
    const answers = st ? st.profile && st.profile.answers : p.profileAnswers;
    const fit = baseFitness({ profileAnswers: answers, profileRaw: st ? st.profile && st.profile.raw : p.profileRaw, profileOwn: st ? st.profile && st.profile.own : p.profileOwn, sessions }, addDays(mon, -1));
    const fitHi = fit.level === 'god' || fit.level === 'topp';
    const goal = goalOf(a);
    // Hvor mye loggen kan brukes: uker med minst én økt av de fire siste før denne uka.
    let weeksLogged = 0;
    for (let w = 1; w <= 4; w++) {
      const m0 = addDays(mon, -7 * w), m1 = addDays(m0, 6);
      if (sessions.some((s) => s && s.date >= m0 && s.date <= m1)) weeksLogged++;
    }
    const adv = st ? trainingAdvice(st, addDays(mon, -1)) : null;
    const days = src.map((d, i) => {
      d = d || {};
      const blocks = (Array.isArray(d.blocks) ? d.blocks : []).filter((b) => b && WS_KINDS[b.kind] && wsMin(b.from) != null && wsMin(b.to) != null)
        .map((b) => Object.assign({ kind: b.kind, from: b.from, to: b.to, title: String(b.title || '').slice(0, 40) },
          b.kind === 'trening' && ['lett', 'moderat', 'hard'].includes(b.int) ? { int: b.int, details: String(b.details || '').slice(0, 300), sessionType: b.sessionType || null } : {}))
        .sort((x, y) => wsMin(x.from) - wsMin(y.from));
      const wake = wsMin(d.wake) != null ? d.wake : wsDefaultDay(i).wake;
      const bed = wsMin(d.bed) != null ? d.bed : wsDefaultDay(i).bed;
      // Utøverens eget valg for dagen (hvile, rolig, middels eller hard). Uten valg lager appen forslaget.
      const set = WS_SET.includes(d.set) ? d.set : null;
      return { i, date: addDays(mon, i), wake, bed, blocks, set };
    });
    // Én uke, én sannhet (G2): har uka treningsøkter i planen, viser ukestrukturen planen og lager ingen egne forslag.
    // Normal uke gir fortsatt søvn, skole, jobb og måltider rundt øktene.
    const planIn = Array.isArray(opts.plan) ? opts.plan.filter((x) => x && x.kind === 'trening' && x.date >= mon && x.date <= addDays(mon, 6)) : [];
    const planMode = planIn.length > 0;
    const planInt = (x) => { const r = num(x.rpe); return r == null ? 'moderat' : r >= 7 ? 'hard' : r <= 4 ? 'lett' : 'moderat'; };
    if (planMode) for (const d of days) { d.blocks = d.blocks.filter((b) => b.kind !== 'trening'); d.set = null; }
    // Kalenderen: konkurranser og kamper styrer belastningen, hendelser og reiser gjør dagen travel.
    const evs = (Array.isArray(opts.events) ? opts.events : []).filter((e) => e && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && EV_KINDS[e.kind]);
    const sportEv = evs.filter((e) => EV_KINDS[e.kind].sport).sort((x, y) => x.date.localeCompare(y.date));
    const evEnd = (e) => (e.end && e.end >= e.date ? e.end : e.date);
    const prioOf = (e) => (EV_PRIO[e.prio] ? e.prio : 'B');
    const len = (b) => { const x = wsMin(b.from), y = wsMin(b.to); return y > x ? y - x : y + 1440 - x; };
    for (const d of days) {
      d.events = evs.filter((e) => e.date <= d.date && evEnd(e) >= d.date);
      for (const e of d.events) {
        if (EV_KINDS[e.kind].sport) continue;
        const kind = e.kind === 'reise' ? 'jobbreise' : 'hendelse';
        d.blocks.push({ kind, from: wsMin(e.time) != null ? e.time : kind === 'jobbreise' ? '08:00' : '12:00', to: kind === 'jobbreise' ? '20:00' : '22:00', title: String(e.title || '').slice(0, 40), cal: true });
      }
      d.blocks.sort((x, y) => wsMin(x.from) - wsMin(y.from));
      const evMin = d.blocks.filter((b) => b.kind === 'hendelse').reduce((s, b) => s + len(b), 0);
      const tripMin = d.blocks.filter((b) => b.kind === 'reise' || b.kind === 'jobbreise').reduce((s, b) => s + len(b), 0);
      d.busy = evMin >= 180 || tripMin >= 240 || d.blocks.some((b) => b.kind === 'jobbreise' && len(b) >= 360);
      d.why = d.busy ? (evMin >= 180 ? 'hendelse' : 'reise') : null;
      d.fixed = d.set === 'hvile' ? [] : d.blocks.filter((b) => b.kind === 'trening');
      d.comp = d.events.find((e) => EV_KINDS[e.kind].sport) || null;
      if (d.comp) d.set = null;
      // Fase mot neste konkurranse (Bosquet mfl. 2007: 8–14 dagers nedtrapping, 40–60 % mindre mengde, samme intensitet).
      const next = sportEv.find((e) => e.date > d.date);
      const prev = sportEv.filter((e) => evEnd(e) < d.date).pop();
      const to = next ? daysBetween(d.date, next.date) : null;
      d.phase = d.comp ? 'konk' : prev && daysBetween(evEnd(prev), d.date) === 1 && prioOf(prev) !== 'C' ? 'etter'
        : next && to === 1 ? 'dagenfor' : next && prioOf(next) === 'A' && to <= 14 ? 'taper'
          : next && prioOf(next) === 'B' && to <= 3 ? 'mini' : next && prioOf(next) === 'A' && to <= 56 ? 'bygg' : null;
      d.toNext = to;
      d.noHard = d.phase === 'etter' || d.phase === 'dagenfor' || d.phase === 'mini' || (d.phase === 'taper' && to <= 3);
      d.vol = d.phase === 'taper' ? (to <= 7 ? 0.55 : 0.75) : d.phase === 'mini' ? 0.8 : 1;
    }
    // Ledige vinduer mellom opp og legge seg (en time etter du står opp, to timer før du legger deg).
    const windows = (d) => {
      const s = wsMin(d.wake) + 60;
      let e = wsMin(d.bed); if (e < s) e += 1440; e -= 120;
      const busyIv = d.blocks.map((b) => { let x = wsMin(b.from), y = wsMin(b.to); if (y <= x) y += 1440; return [x - 15, y + 15]; }).sort((x, y) => x[0] - y[0]);
      const out = []; let c = s;
      for (const [x, y] of busyIv) { if (x > c) out.push([c, Math.min(x, e)]); c = Math.max(c, y); if (c >= e) break; }
      if (c < e) out.push([c, e]);
      return out.filter(([x, y]) => y - x >= 30);
    };
    for (const d of days) { d.win = windows(d); d.maxWin = d.win.reduce((m, [x, y]) => Math.max(m, y - x), 0); }
    // Antall økter og harde dager: fra loggen når den finnes, ellers fra mål og grunnform.
    let N, H;
    if (adv) { N = adv.week.filter((x) => x.kind === 'trening').length; H = adv.week.filter((x) => x.intensity === 'hard').length; }
    else {
      N = Number(a.weekSessions) > 0 ? Number(a.weekSessions) : goal === 'helse' ? 3 : 4;
      if (fit.level === 'lav') N = Math.min(N, 3); else if (fitHi && !(Number(a.weekSessions) > 0)) N += fit.level === 'topp' ? 2 : 1;
      N = Math.max(2, Math.min(6, Math.round(N)));
      // Topp: rundt 80 % rolig og 20 % hardt, men med flere økter blir det også flere harde.
      H = fit.level === 'lav' ? 1 : fit.level === 'topp' && N >= 6 ? 3 : N >= 5 ? 3 : 2;
    }
    // Fasen: valgt av utøveren, ellers utledet fra kalenderen (A-konkurranse innen 14 dager er nedtrapping,
    // en kamp eller konkurranse innen 21 dager er konkurranseperiode).
    let phase = PHASE_MIX[a.phase] ? a.phase : null, phaseAuto = false;
    if (!phase) {
      const nx0 = sportEv.find((e) => e.date >= mon);
      const dd0 = nx0 ? daysBetween(mon, nx0.date) : null;
      if (nx0 && prioOf(nx0) === 'A' && dd0 <= 14) phase = 'taper';
      else if (nx0 && dd0 <= 21) phase = 'realisering';
      phaseAuto = !!phase;
    }
    const ss = sportSessions(a.sport);
    const mix = phase ? PHASE_MIX[phase] : null;
    if (mix) {
      // Antall harde økter følger fasen, men aldri flere enn grunnformen tåler.
      const hm = mix.slice(0, N).filter((k) => MIX_HARD.has(k)).length;
      H = phase === 'overgang' ? 0 : Math.max(1, Math.min(H + (adv || fit.level === 'lav' ? 0 : 1), hm));
      if (phase === 'overgang') N = Math.min(N, 4);
    }
    // Avlastningsuke i byggefasene: tre uker med økende belastning gir en lettere uke.
    const deload = !!(st && (!phase || ['grunnlag', 'akkumulering', 'transmutering'].includes(phase)) && !sportEv.some((e) => e.date >= mon && daysBetween(mon, e.date) <= 21) && needsDeload(sessions, mon));
    if (deload) { H = Math.max(1, H - 1); for (const d of days) if (!d.comp && d.vol > 0.65) d.vol = 0.65; }
    // Nedtrapping: litt færre økter og færre harde, men behold noen korte, raske drag.
    if (days.some((d) => d.phase === 'taper' && d.toNext <= 7)) { N = Math.max(2, Math.round(N * 0.8)); H = Math.min(H, 1); }
    else if (days.some((d) => d.phase === 'taper')) H = Math.min(H, 2);
    const recN = N, recH = H;
    const nComp = days.filter((d) => d.comp).length;
    const nFixed = days.reduce((s, d) => s + (d.comp ? 0 : d.fixed.length), 0);
    // Dager utøveren har valgt selv: de med trening teller med, de andre dagene fyller opp resten.
    const forced = days.filter((d) => d.set && d.set !== 'hvile' && !d.comp && !d.fixed.length);
    let toPlace = Math.max(0, N - nFixed - nComp - forced.length);
    const PAT = { 1: [2], 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 3, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
    const ok = (d) => !d.set && !d.busy && !d.fixed.length && !d.comp && d.maxWin >= 45;
    const chosen = new Set();
    for (const want of PAT[toPlace] || []) {
      if (chosen.size >= toPlace) break;
      const cand = days.filter((d) => ok(d) && !chosen.has(d.i)).sort((x, y) => Math.abs(x.i - want) - Math.abs(y.i - want) || y.maxWin - x.maxWin)[0];
      if (cand) chosen.add(cand.i);
    }
    // Harde økter: minst ett døgn mellom, aldri dagen før en travel dag eller en hendelse.
    // Dagen før en viktig konkurranse: kort aktivering, også om dagen ellers var hvile.
    for (const d of forced) chosen.add(d.i);
    for (const d of days) if (!d.set && d.phase === 'dagenfor' && !d.comp && !d.busy && !d.fixed.length && d.maxWin >= 30 && sportEv.some((e) => e.date === addDays(d.date, 1) && prioOf(e) !== 'C')) chosen.add(d.i);
    const trainDays = days.filter((d) => (chosen.has(d.i) || d.fixed.length) && !d.comp).map((d) => d.i);
    const hard = new Set(days.filter((d) => d.comp || d.set === 'hard' || (!d.set && d.fixed.some((b) => b.int === 'hard'))).map((d) => d.i));
    H += days.filter((d) => d.comp).length;
    const advHard = adv ? adv.week.filter((x) => x.intensity === 'hard').map((x) => x.day) : [];
    const order = trainDays.slice().sort((x, y) => (advHard.includes(y) ? 1 : 0) - (advHard.includes(x) ? 1 : 0) || days[y].maxWin - days[x].maxWin || x - y);
    for (const i of order) {
      if (hard.size >= H) break;
      if (days[i].set || (days[i].fixed.length && days[i].fixed.every((b) => b.int))) continue;
      if (hard.has(i - 1) || hard.has(i + 1)) continue;
      if (days[i].noHard || (i < 6 && days[i + 1].busy)) continue;
      hard.add(i);
    }
    const sportName = sportOf(a.sport).label || 'Idrettsøkt';
    const advDays = adv ? adv.week.filter((x) => x.kind === 'trening') : [];
    let ai = 0;
    const mixUsed = new Set();
    const fromMix = (isHard) => {
      // Første ubrukte økt i fasemiksen med riktig hardhet. Idrettsøkter uten egen idrett blir vanlige økter.
      let k = mix.findIndex((x, j) => !mixUsed.has(j) && MIX_HARD.has(x) === isHard);
      if (k < 0) { mixUsed.clear(); k = mix.findIndex((x) => MIX_HARD.has(x) === isHard); }
      if (k < 0) return isHard && ss ? Object.assign({}, ss.fart) : null;
      mixUsed.add(k);
      const t = mix[k];
      if (t === 'idH' || t === 'idE' || t === 'idF') {
        if (ss) return Object.assign({}, t === 'idH' ? ss.hard : t === 'idF' ? ss.fart : ss.lett);
        return Object.assign({}, t === 'idE' ? PH_SESS.kE : goal === 'utholdenhet' ? S_('Intervaller', 50, 8, 'kondisjon', 'For eksempel 4 x 4 minutter hardt med 3 minutter rolig pause.') : t === 'idF' ? PH_SESS.spH : PH_SESS.stH);
      }
      return Object.assign({}, PH_SESS[t]);
    };
    const pick = (isHard) => {
      if (mix) { const x = fromMix(isHard); if (x) return x; }
      // Hent økter fra forslaget i loggen, harde til harde dager og rolige til rolige.
      if (advDays.length) {
        const k = advDays.findIndex((x) => (x.intensity === 'hard') === isHard);
        if (k >= 0) { const x = advDays.splice(k, 1)[0]; return { title: x.title, minutes: x.minutes, rpe: x.rpe, sessionType: x.sessionType, details: x.details }; }
      }
      ai++;
      if (goal === 'utholdenhet') return isHard ? { title: 'Intervaller', minutes: 50, rpe: 8, sessionType: 'kondisjon', details: 'For eksempel 4 x 4 minutter hardt med 3 minutter rolig pause.' }
        : { title: 'Rolig kondisjon', minutes: 45, rpe: 3, sessionType: 'kondisjon', details: 'Så rolig at du kan snakke hele veien.' };
      if (goal === 'prestasjon' && ai % 2 && ss) return Object.assign({}, isHard ? ss.hard : ss.lett);
      if (goal === 'prestasjon' && ai % 2) return isHard ? { title: `${sportName}: hard økt`, minutes: 75, rpe: 8, sessionType: 'sparring', details: 'Kamp, sparring eller spillform i høyt tempo.' }
        : { title: `${sportName}: teknikk`, minutes: 60, rpe: 5, sessionType: 'teknikk', details: 'Teknikk og taktikk i rolig tempo.' };
      if (isHard && fit.level === 'topp') return { title: 'Maks- og eksplosiv styrke', minutes: 70, rpe: 8, sessionType: 'styrke', details: 'Tunge løft på 85–95 % med 1–5 repetisjoner og full pause, så hopp eller kast. Kvalitet foran mengde.' };
      if (isHard) return { title: 'Styrke', minutes: fit.level === 'lav' ? 45 : 60, rpe: fit.level === 'lav' ? 7 : 8, sessionType: 'styrke', details: 'Hele kroppen: knebøy, press, roing og markløft. 2–4 sett.' };
      return ai % 2 ? { title: 'Rolig tur eller jogg', minutes: 40, rpe: 3, sessionType: 'kondisjon', details: 'Så rolig at du kan snakke hele veien.' }
        : { title: 'Lett styrke og bevegelighet', minutes: 40, rpe: 5, sessionType: 'styrke', details: 'Lette sett, mage, rygg og tøying.' };
    };
    for (const d of days) {
      d.items = [];
      if (d.comp) {
        const e = d.comp;
        const s0 = wsMin(e.time) != null ? wsMin(e.time) : 12 * 60;
        d.items.push({ kind: 'trening', from: wsHm(s0), to: wsHm(s0 + 120), title: e.title || EV_KINDS[e.kind].label, fixed: true, event: true, prio: prioOf(e), intensity: 'hard',
          details: 'Spis et kjent måltid 3–4 timer før, og ha noe lett å spise tett før start.' });
      }
      if (planMode) {
        for (const x of planIn.filter((y) => y.date === d.date).sort((u, v) => String(u.time || '99').localeCompare(String(v.time || '99')))) {
          if (d.comp && x.title && d.comp.title && x.title.toLowerCase() === String(d.comp.title).toLowerCase()) continue;
          const dur = num(x.minutes) || estimateMinutes(x.exercises) || 60;
          let st0 = wsMin(x.time);
          if (st0 == null) {
            let best = null;
            for (const [s, e] of d.win) { if (e - s < dur) continue; const c0 = Math.min(Math.max(pref, s), e - dur); if (!best || Math.abs(c0 - pref) < best.c) best = { st: c0, c: Math.abs(c0 - pref) }; }
            st0 = best ? best.st : pref;
          }
          d.items.push({ kind: 'trening', from: wsHm(st0), to: wsHm(st0 + dur), title: x.title || 'Økt', plan: true, planId: x.id || null, done: !!x.done,
            timed: wsMin(x.time) != null, intensity: planInt(x), minutes: dur, rpe: num(x.rpe), sessionType: x.sessionType || null, details: x.details || '' });
        }
      }
      // Faste økter: lagtrening og økter utøveren har lagt inn selv (med egen hardhet). Flere per dag går fint.
      if (!planMode) for (const b of d.fixed) if (!d.comp) {
        const it = d.set || b.int || (hard.has(d.i) && !d.noHard ? 'hard' : d.noHard ? 'lett' : 'moderat');
        const x = { kind: 'trening', from: b.from, to: b.to, title: b.title || 'Fast trening', fixed: true, intensity: it };
        if (b.int) Object.assign(x, { own: true, minutes: len(b), rpe: { hard: 8, moderat: 6, lett: 3 }[it], sessionType: b.sessionType || null, details: b.details || '' });
        d.items.push(x);
      }
      if (!planMode && chosen.has(d.i)) {
        const x = d.set ? wsSetSession(pick(d.set === 'hard'), d.set, goal) : d.phase === 'dagenfor' ? { title: 'Aktivering', minutes: 25, rpe: 4, sessionType: 'kondisjon', details: 'Rolig oppvarming og 3–4 korte, raske drag. Skal kjennes lett, så du er skarp i morgen.' }
          : d.phase === 'etter' ? { title: 'Restitusjon', minutes: 30, rpe: 2, sessionType: 'kondisjon', details: 'Rolig sykling, gåtur eller svømming og litt tøying.' }
            : pick(hard.has(d.i));
        if (d.vol < 1) { x.minutes = Math.max(20, Math.round((x.minutes || 45) * d.vol / 5) * 5); x.details = `${x.details} ${d.vol <= 0.6 ? 'Nedtrapping: omtrent halve mengden, samme fart.' : 'Litt mindre mengde enn vanlig, samme fart.'}`; }
        const dur = x.minutes || 45;
        // Finn det vinduet som ligger nærmest ønsket tid og har plass.
        let best = null;
        for (const [s, e] of d.win) {
          if (e - s < dur) continue;
          const st0 = Math.min(Math.max(pref, s), e - dur);
          const cost = Math.abs(st0 - pref);
          if (!best || cost < best.cost) best = { st: st0, cost };
        }
        if (!best && !d.win.length) best = { st: pref, cost: 0 };
        if (!best) { const [s, e] = d.win.sort((u, v) => (v[1] - v[0]) - (u[1] - u[0]))[0]; best = { st: s, cost: 0 }; x.minutes = Math.max(30, Math.min(dur, e - s)); }
        d.items.push(Object.assign({ kind: 'trening', from: wsHm(best.st), to: wsHm(best.st + (x.minutes || dur)), auto: true, intensity: d.set || (hard.has(d.i) ? 'hard' : x.rpe <= 4 ? 'lett' : 'moderat') }, x));
      }
      if (d.items.some((x) => x.intensity === 'hard')) hard.add(d.i); else hard.delete(d.i);
      d.load = d.items.length ? (hard.has(d.i) ? 'hard' : d.items.every((x) => x.intensity === 'lett') ? 'lett' : 'moderat') : 'hvile';
    }
    // Fokusområder fra kartleggingen: 10 minutter forebygging lagt på øktene, skader først, to områder per økt.
    // Ikke på konkurransedagen eller dagen før, og ikke i nedtrappingens siste uke.
    const kf = focusList(st ? st.profile && st.profile.focus : p.profileFocus);
    // Med plan (S3) legges forebyggingen på planens økter som ikke er gjort (#36). Planens egen tekst endres ikke;
    // forslaget står i x.prehab og i prehabByPlan (planId → områder), så Plan og ukestrukturen kan vise det.
    const prehab = [];
    const prehabByPlan = {};
    if (kf.length) {
      const slots = days.filter((d) => !d.comp && d.phase !== 'dagenfor' && !(d.phase === 'taper' && d.toNext <= 7))
        .flatMap((d) => d.items.filter((x) => x.kind === 'trening' && !x.event && (!planMode || (x.plan && !x.done))).map((x) => ({ d, x })))
        .sort((u, v) => (u.x.intensity === 'hard') - (v.x.intensity === 'hard') || u.d.i - v.d.i);
      const fx = kf.filter((f) => f.k !== 'hjerte');
      // Hvert område får minst to økter i uka når det er plass (styrke 2 ganger i uka er det som virker).
      const per = slots.length ? Math.min(2, Math.max(1, Math.floor(slots.length * 2 / Math.max(1, fx.length)))) : 0;
      const used = new Map();
      let j = 0;
      for (const f of fx) {
        for (let n = 0; n < per && slots.length; n++) {
          let tries = 0;
          while (tries < slots.length && ((used.get(slots[j % slots.length].x) || []).length >= 2 || (used.get(slots[j % slots.length].x) || []).includes(f))) { j++; tries++; }
          if (tries >= slots.length) break;
          const sl = slots[j % slots.length]; j++;
          if (!used.has(sl.x)) used.set(sl.x, []);
          used.get(sl.x).push(f);
        }
      }
      // Rådene sier ofte «2 ganger i uka». Det står allerede i planen, så det tas bort her.
      const short = (t) => t.replace(/,? ?(\d(–\d)? ganger|et par ganger) i uka/g, '').replace(/ ?\d+ minutter etter økta\./, '').replace(/ ?2 korte økter i uka holder\./, '').replace(/\.?$/, '.');
      for (const [x, fs] of used) {
        x.prehab = fs.map((f) => ({ k: f.k, kind: f.kind, name: f.name, tip: f.tip, short: short(f.tip) }));
        if (x.plan) { if (x.planId) prehabByPlan[x.planId] = x.prehab; continue; }
        // Delene skilles med « · », så hver del kan oversettes for seg.
        x.details = [x.details, 'Forebygging etterpå, 10 min.', ...fs.map((f) => `${f.name}: ${short(f.tip)}`)].filter(Boolean).join(' · ');
      }
      for (const f of kf) prehab.push({ k: f.k, kind: f.kind, name: f.name, tip: f.tip, n: [...used.values()].filter((fs) => fs.includes(f)).length });
    }
    // Søvn: natten før dagen er kvelden før til du står opp. Leggetid som passer neste morgen.
    const nightH = (bed, wake) => { const x = wsMin(bed), y = wsMin(wake); return Math.round((((y - x) + 1440) % 1440) / 60 * 10) / 10; };
    for (const d of days) {
      const prev = days[(d.i + 6) % 7];
      d.sleepH = nightH(prev.bed, d.wake);
      const nxt = days[(d.i + 1) % 7];
      d.bedGoal = wsHm(wsMin(nxt.wake) - need.target * 60);
      const shortBy = Math.round((need.target - nightH(d.bed, nxt.wake)) * 10) / 10;
      d.lateBy = shortBy >= 0.5 ? shortBy : 0;
    }
    // Måltider: frokost, lunsj og middag, og mat før og etter økta når den ellers blir for langt unna.
    for (const d of days) {
      const w = wsMin(d.wake);
      let b = wsMin(d.bed); if (b < w) b += 1440;
      const meals = [{ at: w + 30, label: 'Frokost', kind: 'main' }, { at: Math.max(w + 210, 11 * 60 + 30), label: 'Lunsj', kind: 'main' }, { at: Math.max(w + 540, 17 * 60 + 30), label: 'Middag', kind: 'main' }];
      for (const x of d.items) {
        const s = wsMin(x.from); let e = wsMin(x.to); if (e < s) e += 1440;
        // Et måltid som kolliderer med økta flyttes til etter.
        for (const m of meals) if (m.at > s - 45 && m.at < e + 20) m.at = e + 30;
        if (!meals.some((m) => m.at >= s - 180 && m.at <= s - 45) && s - 75 > w + 60) meals.push({ at: s - 75, label: 'Mellommåltid før økta', kind: 'pre' });
        if (!meals.some((m) => m.at >= e && m.at <= e + 120)) meals.push({ at: e + 30, label: 'Måltid etter økta', kind: 'post' });
      }
      meals.sort((x, y) => x.at - y.at);
      // Slå sammen måltider som ligger nærmere enn 90 minutter (behold det viktigste).
      const out = [];
      for (const m of meals) {
        const last = out[out.length - 1];
        if (last && m.at - last.at < 90) { if (last.kind !== 'post' && m.kind === 'post') { last.at = m.at; last.label = m.label; last.kind = 'post'; } continue; }
        out.push(m);
      }
      const lastAt = out.length ? out[out.length - 1].at : w;
      if (b - lastAt > 210) out.push({ at: b - 90, label: 'Kveldsmat', kind: 'main' });
      // Under en hendelse (bryllup, fest) spiser man der, så de måltidene vises ikke.
      const evIv = d.blocks.filter((x) => x.kind === 'hendelse').map((x) => { const s0 = wsMin(x.from); let e0 = wsMin(x.to); if (e0 <= s0) e0 += 1440; return [s0, e0]; });
      d.meals = out.filter((m) => m.at < b - 30 && !evIv.some(([s0, e0]) => m.at > s0 && m.at < e0)).map((m) => ({ at: wsHm(m.at), label: m.label, kind: m.kind }));
      // Forberedelse og evaluering rundt konkurranser (kjent mat, utstyr, søvn, læring etterpå).
      d.prep = d.phase === 'dagenfor' ? ['Pakk utstyret i kveld.', 'Spis en kjent middag med godt med karbohydrater.', 'Legg deg i god tid.']
        : d.phase === 'konk' ? ['Spis et kjent måltid 3–4 timer før.', 'Fast oppvarming 20–30 minutter før start.', 'Drikk jevnt gjennom dagen.']
          : d.phase === 'etter' ? ['Skriv ned hva som gikk bra og hva du vil gjøre annerledes.', 'Spis et godt måltid med protein og karbohydrater.', 'Legg deg tidlig.'] : null;
      delete d.win; delete d.fixed;
    }
    const avgSleep = Math.round(days.reduce((s, d) => s + d.sleepH, 0) / 7 * 10) / 10;
    const tips = [];
    const short = days.filter((d) => d.sleepH < need.min);
    if (short.length) tips.push({ key: 'sleep', warn: true, text: `${short.length} ${short.length === 1 ? 'natt' : 'netter'} med under ${need.min} timer søvn.`, tip: `Prøv å legge deg rundt ${days[short[0].i === 0 ? 6 : short[0].i - 1].bedGoal} kvelden før.` });
    const lost = days.filter((d) => d.busy).length;
    if (lost && !planMode) tips.push({ key: 'busy', text: `${lost} ${lost === 1 ? 'dag er travel' : 'dager er travle'}, så de blir hviledager.`, tip: 'Øktene er flyttet til dager med bedre plass.' });
    const placed = days.reduce((s, d) => s + d.items.length, 0);
    if (!planMode && placed < N && !days.some((d) => d.set)) tips.push({ key: 'room', warn: true, text: `Uka har bare plass til ${placed} av ${N} økter.`, tip: 'Korte økter på 30 minutter hjemme kan fylle hullene.' });
    // Balanse: uka sammenlignet med det mål, grunnform og logg tilsier. Viktigst når utøveren har endret dagene selv.
    const own = planMode || days.some((d) => d.set || d.blocks.some((b) => b.int));
    const nTr = days.filter((d) => d.items.length && !d.comp).length;
    const nHard = days.filter((d) => hard.has(d.i) && !d.comp).length;
    const nS = days.reduce((n, d) => n + (d.comp ? 0 : d.items.length), 0);
    const rest = days.filter((d) => !d.items.length).length;
    let b2b = false;
    for (let i = 0; i < 6; i++) if (hard.has(i) && hard.has(i + 1) && !(days[i].comp && days[i + 1].comp)) b2b = true;
    const quiet = phase === 'taper' || phase === 'overgang' || deload || days.some((d) => d.phase === 'taper');
    if (b2b) tips.push({ key: 'b2b', warn: true, text: 'To harde dager på rad.', tip: 'La det gå minst 48 timer mellom de harde øktene, eller gjør den ene rolig. Da får du mer ut av begge.' });
    if (!rest && nTr >= 6) tips.push({ key: 'norest', warn: true, text: 'Ingen hviledag denne uka.', tip: 'Minst én hviledag i uka gir kroppen tid til å bygge seg opp. Formen kommer mens du hviler.' });
    if (nHard > recH && nHard >= 2) tips.push({ key: 'muchhard', warn: true, text: `${nHard} harde økter, flere enn de ${recH} du er klar for nå.`, tip: 'Gjør én om til rolig, eller øk med høyst én hard økt om gangen. Med mye hard trening trenger du ekstra søvn, karbohydrat før og etter øktene og protein i hvert måltid.' });
    else if (nHard >= 3 && avgSleep < need.target) tips.push({ key: 'recov', warn: true, text: 'Mye hard trening og lite søvn.', tip: `Med ${nHard} harde økter trenger du rundt ${need.target} timer søvn, og karbohydrat og protein innen en time etter de harde øktene.` });
    if (own && !quiet && nS < recN - 1) tips.push({ key: 'less', text: `${nS} ${nS === 1 ? 'økt' : 'økter'}, målet ditt tilsier rundt ${recN}.`, tip: 'Øk gradvis: én økt til i uka hver eller annenhver uke. En rolig økt holder som start.' });
    else if (own && nS > recN + 1) tips.push({ key: 'more', text: `${nS} økter, flere enn de rundt ${recN} som passer for deg nå.`, tip: 'Øk mengden med høyst 10 % i uka, og spis mer på treningsdagene, særlig karbohydrat, så kroppen tåler den økte mengden.' });
    if (own && !quiet && recH >= 1 && nHard < recH && nTr >= 2) tips.push({ key: 'fewhard', text: `${nHard ? nHard : 'Ingen'} ${nHard === 1 ? 'hard økt' : 'harde økter'}, målet ditt tilsier ${recH}.`, tip: 'Gjør en av de rolige øktene om til hard, med minst ett døgn til neste harde. Det er de harde øktene som gir mest framgang.' });
    const nx = sportEv.find((e) => e.date >= t && e.date >= mon) || null;
    let focus = null;
    if (nx) {
      const dd = daysBetween(t, nx.date);
      const pr = prioOf(nx);
      const ph = dd <= 0 ? 'konk' : dd === 1 ? 'dagenfor' : pr === 'A' && dd <= 14 ? 'taper' : pr === 'B' && dd <= 3 ? 'mini' : pr === 'A' && dd <= 56 ? 'bygg' : 'vanlig';
      focus = { ev: nx, days: dd, prio: pr, phase: ph, text: EV_PHASE[ph] };
      if (days.some((d) => d.phase === 'taper')) tips.unshift({ key: 'taper', text: `Nedtrapping mot ${nx.title || EV_KINDS[nx.kind].label}.`, tip: 'Mindre mengde, samme fart. Da er du uthvilt og skarp når det gjelder.' });
    }
    if (deload) tips.unshift({ key: 'deload', text: 'Avlastningsuke: belastningen har økt tre uker på rad.', tip: 'Omtrent en tredjedel mindre mengde denne uka, så kroppen tar igjen treningen.' });
    if (fit.level === 'topp' && fit.tier === 'nedre' && fit.top.next.length) tips.push({ key: 'base-tier', text: 'Topp grunnform, nedre sjikt.', tip: `For øvre sjikt: ${fit.top.next.slice(0, 2).map((x) => x.tip).join(' · ')}` });
    if (fit.level === 'topp') tips.push({ key: 'base', text: 'Topp grunnform. Nå er det små marginer som avgjør.', tip: 'Hold de rolige øktene rolige (rundt 80 % av tiden), full kvalitet på de harde, 8–10 timer søvn og karbohydrat rundt øktene. Avlastningsuke hver 3.–4. uke.' });
    else if (fit.level === 'god' && fit.top && fit.top.hits.length >= 3) tips.push({ key: 'base', text: 'Veldig god grunnform, nær toppnivå.', tip: `For å nå toppnivå: øk mengden gradvis, høyst 10 % i uka, og legg inn mer spesifikk kvalitet. Mangler mest: ${fit.top.missing.slice(0, 2).join(' · ')}.` });
    if (fit.level === 'lav' && !adv) tips.push({ key: 'base', text: 'Grunnformen din tilsier en rolig start.', tip: 'Én hard økt i uka de første ukene, så bygger du opp.' });
    return { monday: mon, days, need, avgSleep, sessions: placed, hard: hard.size, recN, recH, own, goal, fitness: fit.level, fitnessTop: fit.top || null, weeksLogged, source: adv ? 'logg' : 'profil', tips, focus, prehab, prehabByPlan, phase, phaseAuto, deload, mode: planMode ? 'plan' : 'forslag', planned: planIn.length };
  }

  // ---------- Helhetlig vurdering ----------
  // Fem områder som avgjør prestasjon over tid: hverdagsliv, trening, forberedelser, konkurranse og restitusjon.
  // Hvert område får status (ok, warn eller info), korte linjer ut fra loggen og ukeplanen, hva du bør fokusere på
  // og den vanligste fallgruven. opts: { ws (weekStructure), need (energyNeeds), events }.
  const HOLI = {
    hverdag: { label: 'Hverdagsliv', focus: 'Søvn, mat, ro og lav belastning utenom treningen.', pitfall: 'For lite mat eller for mye stress over tid.' },
    trening: { label: 'Trening', focus: 'Riktig belastning, jevn progresjon og god teknikk.', pitfall: 'Mange økter i mellomsonen, og for brå økning i mengde.' },
    forb: { label: 'Forberedelser', focus: 'Overskudd, rutiner, taktikk og logistikk.', pitfall: 'Ny mat, nytt utstyr eller for hard trening tett på start.' },
    konk: { label: 'Konkurranse', focus: 'Utførelse, riktig tempo og ro i hodet.', pitfall: 'Å la seg rive med av press, eller starte for fort.' },
    rest: { label: 'Restitusjon', focus: 'Søvn, påfyll og nedroing.', pitfall: 'Å undervurdere søvn og hvile etter harde perioder.' },
  };
  // Energitilgjengelighet (EA): energien som er igjen til resten av kroppen når treningen er trukket fra,
  // per kg fettfri masse (kroppen utenom fett). EA = (inntak − energi brukt på trening) / fettfri masse.
  // Grenser (Loucks mfl. 2011; IOC-konsensus om RED-S, Mountjoy mfl. 2018 og 2023):
  //   ≥ 45 kcal/kg FFM: nok til vedlikehold, restitusjon og vekst.
  //   30–45: redusert. Greit kortvarig i en planlagt nedgang i vekt, ellers bør inntaket opp.
  //   < 30: lav energitilgjengelighet. Hormoner, immunforsvar, skjelett og prestasjon påvirkes.
  // Under 18 år brukes 40 som nedre grense fordi kroppen også skal vokse (egen, forsiktig tolkning).
  // Praktisk tilpasning: fysisk jobb (PAL over 1,4) regnes som aktivitet på linje med trening.
  // Fettfri masse: fra fettprosent målt siste 90 dager, ellers Boer (1984) fra høyde, vekt og kjønn,
  // ellers 85 % (menn) eller 75 % (kvinner) av vekten.
  function energyGap(need, sg) {
    const w = Number(need.weightKg) || 0;
    const h = Number(need.heightCm) || 0;
    let ffm = Number(need.ffm) > 0 ? Number(need.ffm) : null, ffmSrc = ffm ? 'målt' : null;
    if (!ffm && w > 0 && h > 0 && (need.sex === 'mann' || need.sex === 'kvinne')) {
      ffm = need.sex === 'mann' ? 0.407 * w + 0.267 * h - 19.2 : 0.252 * w + 0.473 * h - 48.3; ffmSrc = 'beregnet';
    }
    if (!ffm && w > 0) { ffm = w * (need.sex === 'mann' ? 0.85 : need.sex === 'kvinne' ? 0.75 : 0.8); ffmSrc = 'anslått'; }
    ffm = ffm ? Math.max(w * 0.55, Math.min(w * 0.95, ffm)) : null;
    const f = (sg && sg.flags) || {};
    const intake = sg ? sg.intakeKcal : null;
    const job = need.pal > 1.4 && need.bmr ? (need.pal - 1.4) * need.bmr : 0;
    const act = Math.round((need.training || 0) + job);
    const ea = intake != null && ffm ? Math.round((intake - act) / ffm) : null;
    const young = need.age != null && need.age < 18;
    const low = young ? 40 : 30;
    const cut = need.goal === 'vektned' || need.goal === 'vektklasse';
    const ref = Math.round(need.maintain || need.kcal);
    const pct = intake != null && ref > 0 ? Math.max(0, Math.round((1 - intake / ref) * 100)) : 0;
    // Det som mangler opp til 45 og opp til grensen, i kcal per dag.
    const to45 = ea != null && ffm ? Math.max(0, Math.round((45 - ea) * ffm / 50) * 50) : 0;
    const toLow = ea != null && ffm ? Math.max(0, Math.round((low - ea) * ffm / 50) * 50) : 0;
    // Stress og lite søvn tærer på det samme. Sammen med redusert EA er det grunn til å spise mer, også i en nedgang.
    const strain = f.stressed || f.lowSleep || need.lowEA;
    let level = 'ok';
    if (ea == null) level = 'ukjent';
    else if (ea < low) level = 'lav';
    else if (ea < 45) level = cut && !strain ? 'ned' : 'redusert';
    return { ea, ffm: ffm ? Math.round(ffm * 10) / 10 : null, ffmSrc, act, low, level, warn: level === 'lav' || (level === 'redusert' && !!strain), to45, toLow, pct, ref, young, strain: !!strain };
  }
  function holistic(st, today, opts) {
    st = st || {}; opts = opts || {};
    const t = today || dayKey(new Date());
    const sg = signals(st, t), f = sg.flags;
    const ws = opts.ws || null, need = opts.need || null;
    const sn = ws ? ws.need : sleepNeed(null);
    const ss = (st.sessions || []).filter((s) => s && s.date >= addDays(t, -27) && s.date <= t);
    const evs = (Array.isArray(opts.events) ? opts.events : st.events || []).filter((e) => e && EV_KINDS[e.kind] && EV_KINDS[e.kind].sport && /^\d{4}-\d{2}-\d{2}$/.test(e.date));
    const next = evs.filter((e) => e.date >= t).sort((x, y) => x.date.localeCompare(y.date))[0] || null;
    const toNext = next ? daysBetween(t, next.date) : null;
    const last = evs.filter((e) => (e.end && e.end >= e.date ? e.end : e.date) < t).sort((x, y) => y.date.localeCompare(x.date))[0] || null;
    const sinceLast = last ? daysBetween(last.end && last.end >= last.date ? last.end : last.date, t) : null;
    const nm = next ? next.title || EV_KINDS[next.kind].label : '';
    const out = [];
    const area = (key, lines) => {
      const status = lines.some((l) => l.warn) ? 'warn' : lines.some((l) => l.ok) ? 'ok' : 'info';
      out.push(Object.assign({ key, status, lines }, HOLI[key]));
    };
    // Hverdagsliv
    let L = [];
    if (sg.sleep != null) L.push(sg.sleep < sn.min ? { warn: true, text: `Du sover ${String(sg.sleep).replace('.', ',')} timer i snitt. Du trenger ${sn.min}–${sn.max}.` } : { ok: true, text: `Du sover ${String(sg.sleep).replace('.', ',')} timer i snitt. Bra.` });
    else if (ws) L.push(ws.avgSleep < sn.min ? { warn: true, text: `Ukeplanen gir ${String(ws.avgSleep).replace('.', ',')} timer søvn i snitt. Du trenger ${sn.min}–${sn.max}.` } : { ok: true, text: `Ukeplanen gir nok søvn, ${String(ws.avgSleep).replace('.', ',')} timer i snitt.` });
    if (f.stressed) L.push({ warn: true, text: 'Mye stress de siste to ukene. Stress tærer på restitusjonen like mye som trening.' });
    if (f.sick) L.push({ warn: true, text: 'Du har meldt at du er syk. Hvil til du er frisk, og vask hendene ofte.' });
    if (need && need.kcal && sg.intakeKcal != null && sg.intakeDays >= 3) {
      const e = energyGap(need, sg);
      if (e.ea != null) {
        const head = `Etter treningen har kroppen igjen ${e.ea} kcal per kg (kroppen utenom fett). Den trenger rundt 45 for å fungere godt.`;
        if (e.level === 'lav') L.push({ warn: true, text: `${head} Under ${e.low} er for lite: det går ut over hormoner, immunforsvar, skjelett og prestasjon. Spis rundt ${e.toLow} kcal mer per dag for å komme over grensen, og ${e.to45} kcal mer for å nå 45.` });
        else if (e.level === 'redusert') L.push(e.warn ? { warn: true, text: `${head} Du ligger litt under, og med stress eller lite søvn i tillegg bør du spise rundt ${e.to45} kcal mer per dag.` }
          : { text: `${head} Du ligger litt under. Det går kortvarig, men spis rundt ${e.to45} kcal mer per dag hvis det varer mer enn et par uker.` });
        else if (e.level === 'ned') L.push({ ok: true, text: `${head} Du ligger litt under, som passer i en planlagt nedgang i vekt. Hold deg over ${e.low}.` });
        else L.push({ ok: true, text: `${head} Du ligger på eller over. Bra.` });
      }
    }
    const ck = (st.checkins || []).filter((c) => c && c.date >= addDays(t, -13) && c.date <= t).length;
    if (ck < 5) L.push({ text: 'Logg søvn, stress og form et par ganger i uka, så blir vurderingen mer presis.' });
    area('hverdag', L);
    // Trening
    L = [];
    const rated = ss.filter((s) => num(s.rpe) > 0);
    const grey = rated.filter((s) => num(s.rpe) >= 5 && num(s.rpe) <= 6).length;
    if (rated.length >= 6 && grey / rated.length > 0.5) L.push({ warn: true, text: `${Math.round(grey / rated.length * 100)} % av øktene dine er i mellomsonen. Gjør de rolige øktene roligere og de harde hardere.` });
    let ratio = null;
    try { const S = computeState(st, t); ratio = S && S.load ? S.load.ratio : null; } catch (e) { ratio = null; }
    if (ratio != null && ratio > 1.5) L.push({ warn: true, text: 'Belastningen har økt brått den siste uka. Øk heller litt hver uke.' });
    else if (ratio != null && ratio >= 0.8) L.push({ ok: true, text: 'Belastningen øker jevnt, ikke for brått.' });
    if (ws && Array.isArray(ws.tips) && ws.tips.some((x) => x.key === 'muchhard' || x.key === 'b2b')) L.push({ warn: true, text: 'Ukeplanen er hardere enn kroppen er klar for nå. Se tipsene under uka.' });
    else if (ws && Array.isArray(ws.tips) && ws.tips.some((x) => x.key === 'less' || x.key === 'fewhard')) L.push({ text: 'Ukeplanen er lettere enn målet ditt tilsier. Øk gradvis.' });
    if (ws && ws.deload) L.push({ text: 'Denne uka er en avlastningsuke etter tre uker med økende belastning.' });
    if (ss.length >= 6 && !ss.some((s) => s.type === 'styrke')) L.push({ warn: true, text: 'Ingen styrkeøkter de siste fire ukene. Styrke og bevegelighet forebygger skader.' });
    if (sg.injuries) L.push({ warn: true, text: 'Du har en aktiv skade. Tilpass øktene, og ikke tren gjennom smerte.' });
    if (!ss.length) L.push({ text: 'Logg øktene dine, så kan appen vurdere treningen.' });
    area('trening', L);
    // Forberedelser
    L = [];
    if (next && toNext <= 14) {
      L.push({ text: `${nm} om ${toNext} ${toNext === 1 ? 'dag' : 'dager'}.` });
      L.push({ check: true, text: 'Utstyr testet på trening, ikke nytt på konkurransedagen.' });
      L.push({ check: true, text: 'Reise, overnatting og tidsplan klar.' });
      L.push({ check: true, text: 'Kjent mat og drikke, prøvd før harde økter.' });
      L.push({ check: true, text: 'Fast oppvarming og en plan for taktikken.' });
      if (ws && ws.days.some((d) => d.phase === 'taper')) L.push({ ok: true, text: 'Ukeplanen trapper ned: mindre mengde, samme fart.' });
    } else L.push({ text: next ? `Neste konkurranse er om ${toNext} dager. Sjekklisten kommer to uker før.` : 'Legg inn konkurranser i kalenderen, så får du en sjekkliste to uker før.' });
    area('forb', L);
    // Konkurranse
    L = [];
    if (next && toNext <= 7) {
      L.push({ check: true, text: 'Start i tempoet du har trent på. Det er lett å åpne for fort.' });
      L.push({ check: true, text: 'Drikk jevnt, og ha med noe lett å spise mellom runder, heat eller omganger.' });
      L.push({ check: true, text: 'Ha en rutine for å roe deg ned: pust rolig og tenk på neste oppgave.' });
    } else L.push({ text: 'Tips til tempo, væske og mental ro vises når en konkurranse er under en uke unna.' });
    area('konk', L);
    // Restitusjon
    L = [];
    if (ws) {
      const rest = ws.days.filter((d) => d.load === 'hvile').length;
      L.push(rest < 1 ? { warn: true, text: 'Ukeplanen har ingen hviledag. Én hel hviledag i uka hjelper kroppen å ta igjen treningen.' } : { ok: true, text: `Ukeplanen har ${rest} ${rest === 1 ? 'hviledag' : 'hviledager'}.` });
    }
    if (f.tired) L.push({ warn: true, text: 'Tegn på at du er sliten: støl, tung eller mange harde økter. Prioriter søvn og en rolig dag.' });
    if (last && sinceLast <= 3) L.push({ text: `Etter ${last.title || EV_KINDS[last.kind].label}: skriv ned hva som gikk bra og hva du vil gjøre annerledes, og spis et godt måltid med protein og karbohydrater.` });
    area('rest', L);
    return out;
  }

  // ---------- Langsiktig råd ----------
  // Det store bildet for de neste ukene og månedene, ved siden av dagens råd: neste viktige konkurranse,
  // fasen, utviklingen i belastningen de siste fire ukene og det viktigste fra den helhetlige vurderingen.
  function longAdvice(st, today, need) {
    st = st || {};
    const t = today || dayKey(new Date());
    const a = st.athlete || {};
    const out = [];
    const evs = (st.events || []).filter((e) => e && EV_KINDS[e.kind] && EV_KINDS[e.kind].sport && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && e.date >= t).sort((x, y) => x.date.localeCompare(y.date));
    const prio = (e) => (EV_PRIO[e.prio] ? e.prio : 'B');
    const nx = evs.find((e) => prio(e) === 'A' && daysBetween(t, e.date) <= 120) || evs.find((e) => prio(e) !== 'C') || evs[0] || null;
    if (nx) {
      const dd = daysBetween(t, nx.date), pr = prio(nx);
      const name = nx.title || EV_KINDS[nx.kind].label;
      const when = dd === 0 ? 'i dag' : dd === 1 ? 'i morgen' : `om ${dd} dager`;
      let text;
      if (pr === 'A' && dd > 14) { const w = Math.floor((dd - 14) / 7); text = w >= 1 ? `Du har ${w} ${w === 1 ? 'uke' : 'uker'} til å bygge form. To uker før starter nedtrappingen.` : 'Nedtrappingen starter snart: mindre mengde, samme fart.'; }
      else if (pr === 'A') text = 'Nå gjelder nedtrapping: kutt mengden med 40–60 %, men behold farten.';
      else text = pr === 'B' ? 'Lett et par dager før, ellers tren som vanlig.' : 'Tren som vanlig. Den er en del av treningen.';
      out.push({ key: 'event', title: `${name} ${when}`, text });
    }
    const ph = PHASES.find((p) => p.id === a.phase) || null;
    if (ph) out.push({ key: 'phase', title: `Fase: ${ph.short}`, text: `Neste steg: ${ph.next}` });
    else out.push({ key: 'phase', title: 'Velg en treningsfase', text: 'Da vet appen hva de neste ukene skal bygge mot, og foreslår økter som passer.' });
    // Belastningen uke for uke, de fire siste hele ukene.
    const mon = mondayOf(t);
    const w = [];
    for (let k = 4; k >= 1; k--) {
      const m0 = addDays(mon, -7 * k), m1 = addDays(m0, 6);
      w.push((st.sessions || []).filter((s) => s && s.date >= m0 && s.date <= m1).reduce((s, x) => s + sessionLoad(x), 0));
    }
    const weeks = w.filter((x) => x > 0).length;
    const avg = w.reduce((s, x) => s + x, 0) / 4;
    if (weeks < 3) out.push({ key: 'load', title: 'Bygg opp jevnt', text: 'Logg treningen i fire uker, så ser appen hvordan formen utvikler seg over tid.' });
    else if (needsDeload(st.sessions, addDays(mon, 7)) || needsDeload(st.sessions, mon)) out.push({ key: 'load', title: 'Planlegg en lettere uke', text: 'Du har økt treningen flere uker på rad. Hver tredje eller fjerde uke bør være lettere, så kroppen tar igjen treningen.' });
    else if (w[3] < avg * 0.7) out.push({ key: 'load', title: 'Bygg opp igjen gradvis', text: 'Forrige uke trente du mindre enn vanlig. Øk litt hver uke, ikke alt på en gang.' });
    else out.push({ key: 'load', title: 'Jevn fremgang', text: 'Treningen er jevn. Øk mengden litt om gangen, gjerne ikke mer enn 10 % i uka.' });
    // Det viktigste fra den helhetlige vurderingen.
    try {
      const h = holistic(st, t, { events: st.events || [], need: need || null }).filter((x) => x.key !== 'forb' && x.key !== 'konk');
      const warn = h.find((x) => x.status === 'warn');
      if (warn) { const l = warn.lines.find((x) => x.warn); out.push({ key: warn.key, title: warn.label, text: l.text }); }
    } catch (e) { /* uten vurdering */ }
    return out.slice(0, 4);
  }

  // Belastningsmålet i en fase i klartekst: hvor mye trening sammenlignet med det du pleier (snittet de siste fire ukene).
  function loadTargetText(range) {
    const lo = Math.round((range[0] - 1) * 100), hi = Math.round((range[1] - 1) * 100);
    if (hi <= 0) return hi === 0 ? `Tren litt mindre enn vanlig, opptil ${-lo} % mindre.` : `Tren ${-hi}–${-lo} % mindre enn vanlig.`;
    if (lo >= 0) return `Tren ${lo}–${hi} % mer enn vanlig.`;
    return `Fra ${-lo} % mindre til ${hi} % mer enn vanlig.`;
  }
  function loadTargetShort(range) {
    const mid = (range[0] + range[1]) / 2;
    return mid < 0.8 ? 'Mye mindre enn vanlig' : mid < 0.95 ? 'Litt mindre enn vanlig' : mid > 1.05 ? 'Litt mer enn vanlig' : 'Som vanlig';
  }
  // Belastningsforholdet i klartekst: «Siste uke trente du 12 % mer enn vanlig.»
  function loadNowText(ratio) {
    const p = Math.round((ratio - 1) * 100);
    return Math.abs(p) < 3 ? 'Siste uke trente du omtrent like mye som vanlig.' : p > 0 ? `Siste uke trente du ${p} % mer enn vanlig.` : `Siste uke trente du ${-p} % mindre enn vanlig.`;
  }

  // Hva du gjør for å få et tegn på toppform du mangler.
  const TOP_FOCUS = {
    logg: 'Logg alle økter i minst seks av åtte uker, så appen ser at mengden faktisk er der.',
    klar: 'Restitusjon: 8–10 timer søvn, karbohydrat og protein rett etter harde økter, og rolige dager som faktisk er rolige.',
    timer: 'Øk timene gradvis, høyst 10 % i uka, mest med rolig utholdenhet.',
    okter: 'Del opp treningen i flere, kortere økter, for eksempel to økter enkelte dager.',
    jogg: 'Bygg én lang rolig økt i uka, opp mot 60–90 minutter.',
    bein: 'Muskulær utholdenhet i beina: knebøy og utfall med mange repetisjoner to ganger i uka.',
    jevnt: 'Tren hver uke uten opphold. Kontinuitet slår enkeltøkter.',
    niva: 'Konkurrer på høyere nivå når formen tillater det. Det er der marginene måles.',
    aar: 'Kommer med tid. Hold det jevnt år etter år, uten lange pauser.',
  };
  function baseFitness(p, ref) {
    const a = Object.assign({}, p.profileAnswers || {});
    const raw = Object.assign({}, p.profileRaw || {});
    // Tallsvar skrevet med egne ord (over det tellerne går til) teller som tall.
    for (const [k, t] of Object.entries(p.profileOwn || {})) {
      const x = ownNum(t); const q = profileQuestion(k);
      if (x != null && q && q.num && raw[k] == null) { raw[k] = x; if (a[k] == null) a[k] = profileNumIndex(q, x); }
    }
    const vals = ['form.jogg', 'form.trapp', 'form.jevnt', 'form.bein'].map((k) => (a[k] == null ? null : Number(a[k]))).filter((v) => v === 0 || v === 1 || v === 2);
    const ss = (p.sessions || []).filter((s) => s && s.date && Number(s.minutes) > 0);
    const old = ss.some((s) => s.date < addDays(ref, -55));
    const weeks = {};
    for (const s of ss) if (s.date >= addDays(ref, -55) && s.date <= ref) { const k = mondayOf(s.date); weeks[k] = (weeks[k] || 0) + 1; }
    const active = Object.values(weeks).filter((n) => n >= 2).length;
    let score = vals.length ? vals.reduce((x, y) => x + y, 0) / vals.length : null;
    // Treningsloggen teller når den finnes: jevn trening løfter grunnformen over tid, også om svarene er gamle.
    if (active >= 6) score = score == null ? 0.5 : Math.min(score, 0.5);
    else if (active >= 3) score = score == null ? 1 : Math.min(score, 1.2);
    else if (old && score == null) score = 1.6;
    if (score == null) return { level: null, score: null, activeWeeks: active };
    // Topp eller veldig god: marginale forskjeller, så det kreves flere tydelige tegn, ikke bare beste svar.
    // Tegn: lang rolig utholdenhet, mange knebøy, trent alle de siste 12 ukene, mange økter og timer i uka,
    // mange år med jevn trening, konkurrerer nasjonalt eller høyere, rask restitusjon, og en logg med mye trening.
    const n = (k) => (raw[k] != null && Number.isFinite(Number(raw[k])) ? Number(raw[k]) : null);
    const heavy = {};
    for (const s of ss) if (s.date >= addDays(ref, -55) && s.date <= ref) { const k = mondayOf(s.date); heavy[k] = (heavy[k] || 0) + Number(s.minutes); }
    const heavyWeeks = Object.keys(weeks).filter((k) => weeks[k] >= 5 && heavy[k] >= 480).length;
    const signs = [
      ['jogg', n('form.jogg') != null && n('form.jogg') >= 60, 'Jogger rolig i en time eller mer'],
      ['bein', n('form.bein') != null && n('form.bein') >= 50, '50 knebøy eller flere'],
      ['jevnt', n('form.jevnt') != null && n('form.jevnt') >= 12, 'Trent jevnt alle de siste 12 ukene'],
      ['okter', a['form.okter'] === 0, '8 økter eller flere i uka'],
      ['timer', a['form.timer'] === 0, '12 timer eller mer i uka'],
      ['aar', a['form.aar'] === 0, '5 år eller mer med jevn trening'],
      ['niva', a['form.niva'] === 0, 'Konkurrerer nasjonalt eller internasjonalt'],
      ['klar', a['form.klar'] === 0, 'Klar for en ny hard økt neste dag'],
      ['logg', heavyWeeks >= 6, 'Loggen viser 5 økter og 8 timer eller mer i de fleste ukene'],
    ];
    const hit = signs.filter((x) => x[1]);
    let level = score <= 0.6 ? 'god' : score <= 1.3 ? 'middels' : 'lav';
    if (level === 'god' && score <= 0.25 && hit.length >= 6) level = 'topp';
    // Innen topp: øvre sjikt krever minst 8 av 9 tegn, og at loggen bekrefter mengden. Ellers nedre sjikt.
    const logOk = heavyWeeks >= 6;
    const tier = level !== 'topp' ? null : hit.length >= 8 && logOk ? 'ovre' : 'nedre';
    const miss = signs.filter((x) => !x[1]);
    // Det som gir mest å jobbe med først: loggen og det som kan trenes, før år og nivå som kommer med tiden.
    const order = ['logg', 'klar', 'timer', 'okter', 'jogg', 'bein', 'jevnt', 'niva', 'aar'];
    const next = miss.slice().sort((x, y) => order.indexOf(x[0]) - order.indexOf(y[0])).map((x) => ({ k: x[0], label: x[2], tip: TOP_FOCUS[x[0]] }));
    return { level, tier, score: Math.round(score * 100) / 100, activeWeeks: active, answered: vals.length,
      top: { hits: hit.map((x) => x[2]), missing: miss.map((x) => x[2]), need: 6, upper: 8, logOk, heavyWeeks, next } };
  }

  function energyNeeds(p, today) {
    p = p || {};
    const w = Number(p.weightKg);
    if (!(w > 30 && w < 250)) return null;
    const notes = [];
    const missing = [];
    const now = today || dayKey(new Date());
    const ref = addDays(mondayOf(now), -1);
    const year = Number(now.slice(0, 4));
    const age = Number(p.birthYear) > 1900 ? year - Number(p.birthYear) : null;
    const h = Number(p.heightCm) > 120 && Number(p.heightCm) < 230 ? Number(p.heightCm) : null;
    if (age == null) missing.push('fødselsår');
    if (!h) missing.push('høyde');
    if (!p.sex) missing.push('kjønn');
    const sexAdj = p.sex === 'mann' ? 5 : p.sex === 'kvinne' ? -161 : -78;
    const mifflin = h ? 10 * w + 6.25 * h - 5 * (age == null ? 25 : age) + sexAdj : (p.sex === 'kvinne' ? 21.5 : p.sex === 'mann' ? 24 : 22.7) * w;
    // Fettprosent fra en veiing siste 90 dager: fettfri masse gir et bedre hvilestoffskifte for trente (Cunningham 1980, Jagim mfl. 2018).
    const fatIn = (p.weighIns || []).filter((x) => x && x.fatPct > 3 && x.fatPct < 60 && x.date <= now && x.date >= addDays(now, -89)).sort((a, b) => b.date.localeCompare(a.date))[0];
    const ffm = fatIn ? w * (1 - fatIn.fatPct / 100) : null;
    const bmr = ffm ? (mifflin + 500 + 22 * ffm) / 2 : mifflin;
    const act = ACTIVITY[p.activity] || ACTIVITY.lav;
    if (!ACTIVITY[p.activity]) missing.push('hverdagsaktivitet');
    const base = bmr * act.pal;
    // Trening: de fire hele ukene før denne uka, delt på antall dager siden første økt i perioden (minst 14).
    // Uten logg: denne ukas planlagte og loggede økter (p.weekSessions), så nye brukere også får treningen med.
    const from = addDays(ref, -27);
    let recent = (p.sessions || []).filter((s) => s.date >= from && s.date <= ref && Number(s.minutes) > 0);
    let days;
    if (recent.length) {
      const first = recent.reduce((a, s) => (!a || s.date < a ? s.date : a), null);
      days = Math.max(14, daysBetween(first, ref) + 1);
    } else {
      recent = (p.weekSessions || []).filter((s) => Number(s.minutes) > 0);
      days = 7;
    }
    let trainKcal = 0, minutes = 0;
    for (const s of recent) {
      const m = Number(s.minutes);
      minutes += m;
      trainKcal += (metFor(Number(s.rpe) || 5, s.type) - 1) * w * m / 60;
    }
    const trainDay = trainKcal / days;
    const minDay = minutes / days;
    if (!recent.length) notes.push('Ingen økter logget de siste ukene, så treningen er ikke regnet med. Logg eller planlegg øktene for et riktigere tall.');
    const maintain = base + trainDay;
    let kcal = Math.round(maintain / 50) * 50;
    const form = baseFitness(p, ref);
    // Karbohydrater etter treningsmengde per dag.
    const hrs = minDay / 60;
    let carbPerKg = hrs < 0.5 ? 4 : hrs < 1 ? 5 : hrs < 2 ? 6.5 : hrs < 3 ? 8 : 10;
    const sport = sportOf(p.sport);
    const kind = sport.kind;
    const goal = goalOf(p);
    // Idrett og mål: glykogenkrevende idretter (utholdenhet, Hyrox/CrossFit, kampsport med mål om utholdenhet) trenger mer
    // karbohydrater; styrketrening bruker mindre glykogen og trenger mer protein (IOC 2018, ISSN 2017, Morton et al. 2018).
    const glycogen = kind === 'utholdenhet' || kind === 'funksjonell' || goal === 'utholdenhet';
    if (glycogen && hrs >= 0.5) {
      carbPerKg = Math.min(12, carbPerKg + 1);
      notes.push(`${sport.label} med mål om ${goal === 'utholdenhet' ? 'bedre utholdenhet' : 'å prestere'} bruker mye glykogen. Spis mer karbohydrater, særlig før og etter harde økter.`);
    } else if (kind === 'styrke' || goal === 'styrke') {
      carbPerKg = Math.max(3, Math.min(6, carbPerKg - 1));
    } else if (goal === 'vektned') {
      carbPerKg = Math.max(3, Math.min(5, carbPerKg));
    } else if (goal === 'vektklasse') {
      carbPerKg = Math.max(3, Math.min(6, carbPerKg));
    }
    let protPerKg = goal === 'vektklasse' ? 2.2 : goal === 'styrke' || goal === 'vektned' ? 2.0 : goal === 'helse' ? 1.4 : 1.6;
    if (age != null && age >= 50) protPerKg = Math.max(protPerKg, 1.8);
    if (sport.combat && p.targetWeightKg && w > Number(p.targetWeightKg)) protPerKg = 2.0;
    if (goal === 'styrke') notes.push('For å bygge muskler: ca. 2 g protein per kg, fordelt på 4–5 måltider med 20–40 g, og et lite kalorioverskudd.');
    // Mål om vekt: lite overskudd for muskelvekst, lite og gradvis underskudd for kroppssammensetning eller vektklasse
    // (aldri for unge i vekst eller ved tegn på for lite energi).
    // Muskelvekst: lite overskudd. Utrente bygger raskere og tåler litt mer, godt trente legger lettere på seg fett (Iraki mfl. 2019).
    if (goal === 'styrke' && !(p.targetWeightKg && w > Number(p.targetWeightKg))) kcal = Math.round(kcal * (form.level === 'god' || form.level === 'topp' ? 1.06 : 1.1) / 50) * 50;
    const lowEA = lowEnergySigns(p.profileAnswers);
    if (lowEA) notes.push('Svarene i kartleggingen kan tyde på at kroppen får for lite energi. Målet viser derfor ikke underskudd. Spis nok, særlig på treningsdager, og snakk gjerne med lege eller ernæringsfysiolog.');
    // Signalene som styrer målet er fra uka før (låst gjennom uka). Rådene under bruker dagens signaler.
    const sgRef = signals(p, ref);
    const sg = signals(p, now);
    const strained = sgRef.flags.sick || sgRef.flags.lowFeel || (sgRef.flags.lowSleep && sgRef.flags.tired);
    let cutOk = false;
    if (CUT_GOALS.includes(goal)) {
      const target = Number(p.targetWeightKg) || null;
      if (lowEA) { /* vedlikehold, se over */ }
      else if (age != null && age < 18) notes.push('Under 18 år er kroppen i vekst. Målet viser derfor det du trenger for å trene og vokse, uten underskudd. Snakk med lege eller ernæringsfysiolog før du endrer noe.');
      else if (goal === 'vektklasse' && target && w <= target) notes.push('Du er allerede innenfor vektklassen. Målet holder vekten og gir nok energi til å prestere.');
      else {
        cutOk = true;
        // Vektnedgang: størrelsen på underskuddet følger grunnformen. Mål ca. 0,5–1 % av kroppsvekten per uke (Helms mfl. 2014, ISSN 2017).
        const buildFirst = goal === 'vektned' && form.level === 'lav';
        let f = goal === 'vektklasse' ? 0.88 : buildFirst ? 1 : form.level === 'god' || form.level === 'topp' ? 0.85 : 0.9;
        if (strained && f < 0.95) { f = 0.95; notes.push('Svarene dine tyder på at kroppen er sliten nå (søvn, øktfølelse eller sykdom). Underskuddet er derfor gjort mindre til du er i form igjen.'); }
        // Nok energi igjen etter treningen: minst 30 kcal per kg fettfri masse (Loucks 2011), ellers minst 1,3 × hvilestoffskiftet.
        const floor = ffm ? 30 * ffm + trainDay : bmr * 1.3;
        kcal = Math.round(Math.max(floor, kcal * f) / 50) * 50;
        if (buildFirst) notes.push('Grunnformen din er lav nå. Da er det lurest å spise omtrent det du forbruker de første ukene, mens du bygger form, styrke og gode vaner. Kroppen bruker energien til å bli sterkere, og fettet går ofte ned likevel. Når formen er bedre, legger appen inn et lite underskudd av seg selv.');
        else if (goal === 'vektned') notes.push(`Målet har et lite underskudd (ca. ${Math.round((1 - f) * 100)} %) som gir en rolig endring. Høyt protein og styrketrening tar vare på musklene, og karbohydrater rundt øktene holder treningskvaliteten oppe.`);
        else {
          notes.push('Vektkutt til konkurranse: gradvis underskudd (ca. 12 %), høyt protein og nok karbohydrater rundt harde økter, så du holder prestasjonen. Unngå raske kutt og dehydrering. Planlegg gjerne med trener eller ernæringsfysiolog.');
          if (target && w > target) {
            const over = Math.round((w - target) * 10) / 10;
            const weeks = p.weighInDate ? Math.max(0, daysBetween(now, p.weighInDate)) / 7 : null;
            const perWeek = weeks ? over / weeks : null;
            notes.push(perWeek != null && perWeek > w * 0.01
              ? `Du er ${String(over).replace('.', ',')} kg over vektklassen. Det er mer enn ca. 1 % av kroppsvekten per uke fram til innveiing. Vurder en annen vektklasse eller snakk med trener.`
              : `Du er ${String(over).replace('.', ',')} kg over vektklassen. Ta det gradvis: høyst ca. 0,5–1 % av kroppsvekten per uke.`);
          }
        }
      }
    }
    const prot = Math.round(w * protPerKg);
    const mac = splitMacros(kcal, prot, w * carbPerKg);
    let carb = mac.carb, fat = mac.fat;
    if (sg.intakeKcal != null && sg.intakeDays >= 4 && sg.intakeKcal < kcal * 0.75) notes.push(`Du har spist ca. ${sg.intakeKcal} kcal i snitt de siste dagene, godt under behovet (${kcal}). For lite mat over tid gir dårligere restitusjon og form.`);
    if (sg.flags.tired && !strained) notes.push('Du er sliten etter mye hard trening. Spis nok karbohydrater etter øktene og litt ekstra protein før søvn.');
    // Søvn: snitt siste 14 innsjekker.
    const sleeps = (p.checkins || []).filter((c) => c.date >= addDays(now, -13) && c.date <= now && Number(c.sleepHours) > 0).map((c) => Number(c.sleepHours));
    const sleep = sleeps.length >= 3 ? sleeps.reduce((a, b) => a + b, 0) / sleeps.length : null;
    if (sleep != null && sleep < 7) notes.push(`Du sover i snitt ${String(Math.round(sleep * 10) / 10).replace('.', ',')} t. Kort søvn øker sulten og svekker restitusjonen. Unngå kaloriunderskudd og spis nok karbohydrater rundt trening.`);
    if (age != null && age < 18) notes.push('Unge utøvere i vekst trenger nok energi. Ikke gå i kaloriunderskudd uten avtale med lege eller ernæringsfysiolog.');
    if (age != null && age >= 50) notes.push('Fra 50 år trengs litt mer protein for å holde på muskelmassen.');
    if (sport.combat && p.targetWeightKg && w > Number(p.targetWeightKg)) notes.push('Du er over vektmålet: høyere protein hjelper å beholde muskler ved vektnedgang.');
    return {
      kcal, prot, carb, fat,
      bmr: Math.round(bmr), base: Math.round(base), training: Math.round(trainDay), trainingMin: Math.round(minDay), maintain: Math.round(maintain), ffm: ffm ? Math.round(ffm * 10) / 10 : null,
      heightCm: h, sex: p.sex || null, form, weekOf: mondayOf(now), carbPerKg, protPerKg, goal, kind, glycogen, lowEA, cutOk, signals: sg, weightKg: w, ratio: maintain > 0 ? kcal / maintain : 1, sport: sport.label, pal: act.pal, age, sleep: sleep == null ? null : Math.round(sleep * 10) / 10, notes, missing,
    };
  }


  // ---------- Import av treningsprogram (tekst fra PDF eller limt inn) ----------
  // Finner uker («Uke 1», «Week 2»), økter (ukedag, «Dag 1», «Økt A», «Workout 1») og øvelser («Knebøy 4x6 @ 75%»).
  const WD = [
    ['mandag', 'monday', 'man', 'mon'], ['tirsdag', 'tuesday', 'tir', 'tue'], ['onsdag', 'wednesday', 'ons', 'wed'],
    ['torsdag', 'thursday', 'tor', 'thu'], ['fredag', 'friday', 'fre', 'fri'], ['lørdag', 'saturday', 'lør', 'sat'], ['søndag', 'sunday', 'søn', 'sun'],
  ];
  function progDay(line) {
    const t = line.toLowerCase().replace(/[:.\-–—]+\s*$/, '').trim();
    for (let i = 0; i < 7; i++) {
      for (const w of WD[i]) {
        const re = new RegExp('^' + w + (w.length <= 3 ? '\\b\\.?' : '\\b'));
        if (re.test(t)) return { day: i, rest: line.slice(w.length).replace(/^[\s.:\-–—]+/, '').trim() };
      }
    }
    const m = t.match(/^(dag|day|økt|okt|session|workout|trening|pass)\s*([0-9]+|[a-f])\b/);
    if (m) return { day: null, key: m[2], rest: line.slice(m[0].length).replace(/^[\s.:\-–—]+/, '').trim(), label: line.slice(0, m[0].length).trim() };
    return null;
  }
  function progExercise(line) {
    let l = line.replace(/^\s*([-•*▪●◦·]|\d+[.)]|[a-z]\d?[.)])\s*/i, '').trim();
    if (!l || l.length > 120) return null;
    const out = { name: '', sets: null, reps: '', load: '', rest: null, minutes: null, note: '' };
    const sr = l.match(/(\d{1,2})\s*(?:x|×|\*|sett?\s*(?:à|a|av|of|x)?|sets?\s*(?:of|x)?)\s*(\d{1,3}(?:\s*[-–]\s*\d{1,3})?\s*(?:s|sek|sec|min)?\b|max|maks|amrap)/i);
    const mins = l.match(/(\d{1,3})\s*(?:min|minutter|minutes)\b/i);
    if (sr) {
      out.sets = Number(sr[1]);
      out.reps = sr[2].replace(/\s+/g, '').replace('–', '-').replace(/(sek|sec|s)$/i, ' s').replace(/min$/i, ' min').replace(/^maks$/i, 'max');
      out.name = l.slice(0, sr.index).replace(/[\s:,\-–—]+$/, '').trim();
      const after = l.slice(sr.index + sr[0].length);
      const ld = after.match(/@\s*(\d+\s*%|\d+(?:[.,]\d+)?\s*kg|rpe\s*\d+)|(\d+(?:[.,]\d+)?\s*kg)|(\d{2,3}\s*%)|\b(rpe\s*\d+(?:\s*[–-]\s*\d+)?)/i);
      if (ld) out.load = (ld[1] || ld[2] || ld[3] || ld[4]).replace(/\s+/g, ' ').trim();
      const rs = after.match(/(?:pause|hvile|rest)\s*:?\s*(\d+)(?:\s*[–-]\s*\d+)?\s*(s|sek|sec|min)?/i);
      if (rs) out.rest = Number(rs[1]) * (/min/i.test(rs[2] || '') ? 60 : 1);
      const extra = after.replace(ld ? ld[0] : '', '').replace(rs ? rs[0] : '', '').replace(/^[\s,;.\-–—]+|[\s,;.]+$/g, '');
      if (!out.name && extra && /[a-zæøå]{3}/i.test(extra)) { out.name = extra.charAt(0).toUpperCase() + extra.slice(1, 60); }
      else if (extra) out.note = extra.slice(0, 80);
      return out; // uten navn: parseProgram henter navnet fra linja over
    }
    if (mins && l.length <= 60) {
      out.minutes = Number(mins[1]);
      out.name = l.replace(mins[0], '').replace(/\s{2,}/g, ' ').replace(/^[\s,:\-–—]+|[\s,:\-–—]+$/g, '').trim() || 'Økt';
      return out;
    }
    const iv = l.match(/^(\d{1,2})\s*x\s*(\d{1,4})\s*(m|min|s)?\b\s*(.*)$/i);
    if (iv) { out.name = (iv[0]).trim(); return out; }
    return null;
  }
  // Tabeller i PDF-er gir ofte navnet på én linje og doseringen på neste («Broad jump» / «4 x 3-5»),
  // eller rester av kolonneoverskrifter («Reps per side 3x6»). Slike navn er ikke øvelser.
  const PROG_JUNK = /^(?:(?:reps?|repetisjoner|per|side|sider|bein|arm|sett|sets?|runder|dosering|kode|kategori|øvelse|exercise|og|&|x|[a-z]?\d+[a-z]?)\s*)*$/i;
  const progClean = (n) => String(n || '').replace(/^[a-z]\d{1,2}[.)]?\s+/i, '').replace(/\s+(?:reps?\s+)?per\s+(?:side|bein|arm)$/i, '').trim();
  // Tabellrader med kode først («A1 Horisontal kraft Heavy sled push … 3–4 × 3–5 reps … Pause: 90 sek … begrunnelse»).
  // Kolonnene havner på hver sin linje i PDF-teksten, så hele raden leses samlet: kategori, øvelse, dosering, begrunnelse.
  const ROW_CODE = /^([A-H]\d{1,2})[.)]?\s+(\S.*)$/;
  const ROW_END = /\b(?:page|side)\s+\d+\s+(?:of|av)\s+\d+\b/i;
  const ROW_CAT = /^(?:(?:horisontal|vertikal|lateral|rotasjonell|unilateral|bilateral|distal|proksimal|knedominant|hoftedominant|eksplosiv|\/|&|og)\s*)*(?:kraft|press|drag|trekk|heng(?:\s*\([^)]*\))?|utfall\s*\/\s*splittbøy|splittbøy|hamstring|kjerne|core|stabilitet)(?=\s|$)\s*/i;
  const ROW_DOSE = /^(?:(?:reps?|sett)\s+(?:per\s+\w+\s+)?)?\d{1,2}(?:\s*[–-]\s*\d{1,2})?\s*(?:x|×)\s*\d/i;
  function progRow(block) {
    const di = block.findIndex((l, i) => i > 0 && ROW_DOSE.test(l)) ;
    const first = block[0].replace(ROW_CODE, '$2');
    const sameLine = di < 0 ? first.match(/(\d{1,2}(?:\s*[–-]\s*\d{1,2})?\s*(?:x|×)\s*\d.*)$/i) : null;
    if (di < 0 && !sameLine) return null;
    let name = (di < 0 ? first.slice(0, sameLine.index) : [first].concat(block.slice(1, di)).join(' ')).replace(/\s+/g, ' ').trim();
    const rest = di < 0 ? [sameLine[1]].concat(block.slice(1)) : block.slice(di);
    // Doseringen: første linje og fortsettelser som starter med liten bokstav eller er pause/RPE. Resten er begrunnelse.
    const dose = [rest[0]];
    let k = 1;
    while (k < rest.length && (/^[a-zæøå(]/.test(rest[k]) || /^(?:pause|hvile|rpe|tempo)\b/i.test(rest[k]))) dose.push(rest[k++]);
    name = name.replace(ROW_CAT, '').trim() || name;
    let alt = '';
    const el = name.match(/^(\S+\s+\S+.*?)\s+eller\s+(.+)$/i);
    if (el && el[1].split(' ').length >= 2 && !/\(/.test(el[1]) === !/\)/.test(el[1])) { alt = el[2]; name = el[1]; }
    const ex = progExercise('X ' + dose.join(' '));
    if (!ex || !/[a-zæøå]{3}/i.test(name)) return null;
    ex.name = name.slice(0, 80);
    const per = dose.join(' ').match(/per\s+(side|bein|arm)/i);
    ex.note = [per ? 'per ' + per[1].toLowerCase() : '', alt ? 'eller ' + alt : ''].filter(Boolean).join(' · ').slice(0, 120);
    return ex;
  }
  function parseProgram(text) {
    let lines = String(text || '').split(/\r?\n/).map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const rowMode = lines.filter((l) => ROW_CODE.test(l)).length >= 2;
    const weeks = [];
    let wk = null, ses = null;
    const intro = [];
    const newWeek = (n) => { wk = { n, sessions: [] }; weeks.push(wk); ses = null; };
    for (let li = 0; li < lines.length; li++) {
      const line = lines[li];
      if (rowMode && ROW_CODE.test(line)) {
        const block = [line];
        while (li + 1 < lines.length && !ROW_CODE.test(lines[li + 1]) && !ROW_END.test(lines[li + 1]) && !/^(?:uke|week)\s*\d/i.test(lines[li + 1]) && !progDay(lines[li + 1])) block.push(lines[++li]);
        const ex = progRow(block);
        if (ex) {
          if (!wk) newWeek(1);
          if (!ses) { ses = { day: null, key: String(wk.sessions.length + 1), title: '', exercises: [], notes: [] }; wk.sessions.push(ses); }
          ses.exercises.push(ex);
          continue;
        }
      }
      if (rowMode && (ROW_END.test(line) || /^(?:(?:kode|kategori|øvelser?|dosering|pause|begrunnelse|kommentar|notater|&|og|[a-zæøå]*spesi\S*)\s*)+$/i.test(line))) continue;
      // Tittelen brutt over to linjer («… og bakside» / «lår»): korte ord med liten bokstav hører til tittelen.
      if (ses && ses.title && !ses.exercises.length && !ses.notes.length && /^[a-zæøå][a-zæøå\s]{0,20}$/.test(line)) { ses.title += ' ' + line; continue; }
      const w = line.match(/^(?:uke|week|veke)\s*(\d{1,2})\b(.*)$/i);
      if (w && line.length < 60) {
        const d = progDay(w[2].replace(/^[\s:\-–—]+/, ''));
        newWeek(Number(w[1]));
        if (d) { ses = { day: d.day, key: d.key || null, title: d.rest || '', exercises: [], notes: [] }; wk.sessions.push(ses); }
        continue;
      }
      const d = line.length < 70 ? progDay(line) : null;
      if (d) {
        if (!wk) newWeek(weeks.length + 1);
        ses = { day: d.day, key: d.key || null, title: d.rest || (d.label || ''), exercises: [], notes: [] };
        wk.sessions.push(ses);
        continue;
      }
      const ex = progExercise(line);
      if (ex) {
        if (PROG_JUNK.test(ex.name)) {
          // Navnet sto på linja over: hent den tilbake fra notatene.
          const prev = ses && ses.notes.length ? ses.notes[ses.notes.length - 1] : (!ses && intro.length ? intro[intro.length - 1] : '');
          const name = progClean(prev);
          if (!name || name.length > 60 || !/[a-zæøå]{3}/i.test(name)) { if (ses && ses.notes.length < 6) ses.notes.push(line.slice(0, 200)); continue; }
          if (ses) ses.notes.pop(); else intro.pop();
          ex.name = name;
        } else ex.name = progClean(ex.name) || ex.name;
        if (!wk) newWeek(1);
        if (!ses) { ses = { day: null, key: String(wk.sessions.length + 1), title: '', exercises: [], notes: [] }; wk.sessions.push(ses); }
        ses.exercises.push(ex);
        continue;
      }
      if (ses) { if (ses.notes.length < 6) ses.notes.push(line.slice(0, 200)); } else if (intro.length < 8) intro.push(line.slice(0, 200));
    }
    // Økter uten øvelser (begrunnelse, forklaring, hviledager) blir ikke egne økter: teksten følger økta før.
    for (const w of weeks) {
      const keep = [];
      for (const x of w.sessions) {
        if (x.exercises.length) keep.push(x);
        else if (keep.length) { const prev = keep[keep.length - 1]; for (const n of [x.title, ...x.notes].filter(Boolean)) if (prev.notes.length < 6) prev.notes.push(n); }
      }
      w.sessions = keep;
    }
    const all = weeks.filter((w) => w.sessions.length);
    return { title: intro[0] || '', intro: intro.slice(1).join(' '), weeks: all, sessions: all.reduce((a, w) => a + w.sessions.length, 0) };
  }
  // Legger programmet i kalenderen: ukedager der de står, ellers fordelt på valgte treningsdager (0 = mandag).
  function scheduleProgram(prog, startMonday, days) {
    const pick = (days && days.length ? days : [0, 2, 4]).slice().sort((a, b) => a - b);
    const items = [];
    (prog.weeks || []).forEach((w, wi) => {
      const base = addDays(startMonday, wi * 7);
      let slot = 0;
      w.sessions.forEach((x) => {
        let d = x.day;
        if (d == null) { d = pick[slot % pick.length]; slot++; }
        items.push({ date: addDays(base, d), title: x.title, exercises: x.exercises, notes: x.notes, week: w.n });
      });
    });
    return items;
  }

  // ---------- Vektplan mot et mål innen en dato ----------
  // Tempo i prosent av kroppsvekten per uke. Ned: 0,25 / 0,5 / 0,75 % (ACSM/ISSN: høyst ca. 1 %/uke for å beholde muskler).
  // Opp: 0,1 / 0,2 / 0,35 % (rolig muskelvekst med lite fettøkning). 1 kg kroppsvekt ≈ 7700 kcal.
  const PLAN_PACE = {
    ned: { rolig: 0.25, moderat: 0.5, rask: 0.75 },
    opp: { rolig: 0.1, moderat: 0.2, rask: 0.35 },
  };
  const KCAL_PER_KG = 7700;
  // p: { weightKg, targetKg, days?, maintenance, bmr, age?, lowEA?, pace? }
  function weightPlan(p) {
    p = p || {};
    const w = Number(p.weightKg), t = Number(p.targetKg), keep = Number(p.maintenance);
    if (!(w > 30 && w < 250) || !(t > 30 && t < 250) || !(keep > 800)) return null;
    const diff = Math.round((t - w) * 10) / 10;
    const dir = Math.abs(diff) < 0.3 ? 'hold' : diff < 0 ? 'ned' : 'opp';
    const days = Number(p.days) > 0 ? Math.round(Number(p.days)) : null;
    const bmr = Number(p.bmr) > 0 ? Number(p.bmr) : keep / 1.5;
    const floor = Math.round(Math.max(bmr * 1.1, 1400) / 10) * 10;
    const blocked = dir === 'ned' && p.lowEA ? 'lowEA' : dir === 'ned' && p.age != null && p.age < 18 ? 'ung' : null;
    const r50 = (v) => Math.round(v / 50) * 50;
    const r10 = (v) => Math.round(v / 10) * 10;
    const paces = {};
    if (dir !== 'hold') {
      for (const k of Object.keys(PLAN_PACE[dir])) {
        let kgWeek = w * PLAN_PACE[dir][k] / 100;
        let delta = kgWeek * KCAL_PER_KG / 7;
        if (dir === 'opp') delta = Math.min(delta, 500);
        let kcal = r10(dir === 'ned' ? keep - delta : keep + delta);
        let floorHit = false;
        if (dir === 'ned' && kcal < floor) { kcal = floor; floorHit = true; }
        delta = Math.abs(keep - kcal);
        kgWeek = delta * 7 / KCAL_PER_KG;
        const weeks = kgWeek > 0 ? Math.abs(diff) / kgWeek : null;
        paces[k] = { pct: Math.round(kgWeek / w * 1000) / 10, kgWeek: Math.round(kgWeek * 100) / 100, kcal, delta: Math.round(delta), weeks: weeks == null ? null : Math.round(weeks * 10) / 10, days: weeks == null ? null : Math.ceil(weeks * 7), floorHit };
      }
    }
    const order = ['rolig', 'moderat', 'rask'];
    // Tempoet som akkurat rekker datoen (det roligste som holder).
    const fits = dir === 'hold' || !days ? null : order.find((k) => paces[k].days != null && paces[k].days <= days) || null;
    const tooSoon = dir !== 'hold' && days != null && !fits;
    const pace = blocked ? null : dir === 'hold' ? null : (paces[p.pace] ? p.pace : fits || (tooSoon ? 'rask' : 'moderat'));
    const chosen = pace ? paces[pace] : null;
    const kcal = chosen ? chosen.kcal : r50(keep);
    const needKgWeek = days && dir !== 'hold' ? Math.abs(diff) / (days / 7) : null;
    const protPerKg = dir === 'ned' && !blocked ? ({ rolig: 1.8, moderat: 2.0, rask: 2.2 })[pace] : dir === 'opp' ? 1.8 : 1.6;
    const prot = Math.round(w * protPerKg);
    let fat = Math.round(Math.max(w * 0.8, kcal * 0.25 / 9));
    let carb = Math.round((kcal - prot * 4 - fat * 9) / 4);
    if (carb < w * 2) { fat = Math.max(Math.round(w * 0.6), Math.round((kcal - prot * 4 - w * 2 * 4) / 9)); carb = Math.round((kcal - prot * 4 - fat * 9) / 4); }
    // Kurve uke for uke fram til målet (eller datoen).
    const wk = chosen && chosen.kgWeek > 0 ? chosen.kgWeek * (dir === 'ned' ? -1 : 1) : 0;
    const spanWeeks = Math.max(1, Math.min(52, Math.ceil(chosen && chosen.weeks ? Math.max(chosen.weeks, days ? days / 7 : 0) : (days ? days / 7 : 4))));
    const curve = [];
    for (let i = 0; i <= spanWeeks; i++) {
      const kg = wk ? (dir === 'ned' ? Math.max(t, w + wk * i) : Math.min(t, w + wk * i)) : w;
      curve.push(Math.round(kg * 10) / 10);
    }
    return {
      dir, diffKg: diff, weightKg: w, targetKg: t, days, maintenance: r50(keep), floor, blocked, paces, fits, tooSoon, pace,
      kcal, delta: Math.round(kcal - keep), prot, carb, fat, protPerKg, carbPerKg: Math.round(carb / w * 10) / 10,
      needKgWeek: needKgWeek == null ? null : Math.round(needKgWeek * 100) / 100,
      needPct: needKgWeek == null ? null : Math.round(needKgWeek / w * 1000) / 10,
      weeks: chosen ? chosen.weeks : null, earliestDays: dir !== 'hold' && paces.rask ? paces.rask.days : null, curve,
    };
  }

  // Tegn på lav energitilgjengelighet fra kartleggingen («Bli kjent med deg»). Svar 0 = best, 2 = verst.
  function lowEnergySigns(a) {
    a = a || {};
    const n = (k) => Number(a[k]) || 0;
    return n('energi.spisemindre') >= 2 || n('hormon.mens') >= 2 || n('hormon.vekttap') >= 2
      || (n('energi.formen') >= 1 && n('energi.sliten') >= 2) || (n('energi.spisemindre') >= 1 && n('energi.formen') >= 1);
  }

  // Energibehov dag for dag i en uke. Hver dag får hvilestoffskifte × hverdagsaktivitet pluss energien i dagens økter
  // (loggede, ellers planlagte). Karbohydrater følger dagens trening (IOC/ACSM 2016, Burke 2011): hviledag 3–3,5 g/kg,
  // under en time 5 g/kg, 1–1,5 t 6 g/kg, 1,5–2,5 t 7 g/kg, deretter 8–10 g/kg. Protein er likt hver dag. Mål (styrke, vektned) gir samme
  // prosentvise justering som energyNeeds. days: [{ date, sessions: [{ minutes, rpe, type }] }].
  function weekEnergy(p, days) {
    days = days || [];
    const wk = days.map((d) => (d.sessions || []).filter((x) => Number(x.minutes) > 0)).flat();
    const need = energyNeeds(Object.assign({}, p, { weekSessions: wk }), days.length ? days[0].date : undefined);
    if (!need) return null;
    const w = need.weightKg;
    const avgK = need.kcal;
    // Dagens økter flytter litt energi til treningsdagen, men ukesummen er den samme. Halvparten av øktenergien legges på dagen,
    // resten fordeles jevnt (restitusjon og påfyll av glykogen fortsetter dagen etter). Hver dag holdes innenfor -10 % / +12 % av snittet.
    const tr = days.map((d) => (d.sessions || []).filter((x) => Number(x.minutes) > 0).reduce((a, x) => a + (metFor(Number(x.rpe) || 5, x.type) - 1) * w * Number(x.minutes) / 60, 0));
    const meanT = tr.length ? tr.reduce((a, b) => a + b, 0) / tr.length : 0;
    let ks = tr.map((t) => avgK + 0.5 * (t - meanT));
    for (let it = 0; it < 4 && ks.length; it++) {
      ks = ks.map((k) => Math.min(avgK * 1.12, Math.max(avgK * 0.9, k)));
      const diff = avgK - ks.reduce((a, b) => a + b, 0) / ks.length;
      ks = ks.map((k) => k + diff);
    }
    const out = days.map((d, i) => {
      const ss = (d.sessions || []).filter((x) => Number(x.minutes) > 0);
      const min = ss.reduce((a, x) => a + Number(x.minutes), 0);
      const kcal = Math.round(ks[i] / 10) * 10;
      const hrs = min / 60;
      let cpk = !ss.length ? (need.glycogen ? 3.5 : 3) : hrs < 1 ? (ss.length > 1 ? 6 : 5) : hrs < 1.5 ? 6 : hrs < 2.5 ? 7 : hrs < 3.5 ? 8 : 10;
      if (ss.length && need.glycogen && hrs >= 1) cpk = Math.min(12, cpk + 0.5);
      else if (ss.length && need.kind === 'styrke') cpk = Math.min(6, cpk);
      if (need.cutOk) cpk = Math.min(cpk, ss.length ? (need.goal === 'vektklasse' ? 6 : 5) : 3);
      const prot = need.prot;
      const m = splitMacros(kcal, prot, w * cpk);
      return { date: d.date, sessions: ss.length, minutes: Math.round(min), training: Math.round(tr[i]), kcal, prot, carb: m.carb, fat: m.fat, carbPerKg: Math.round(m.carb / w * 10) / 10, planned: !!d.planned };
    });
    const avg = out.length ? Math.round(out.reduce((a, x) => a + x.kcal, 0) / out.length / 10) * 10 : 0;
    return { days: out, avg, need };
  }

  // Påminnelse om det som mangler i dag. eaten: { kcal, prot, carb, fat }, target: én dag fra weekEnergy.
  // hour: klokkeslett 0–23. Forventet andel av dagen øker fra 07 til 21. Returnerer null når alt ser greit ut.
  // Mat rundt dagens økt (S4, R3): et måltid med karbohydrater 2–3 timer før, noe lett når det er kort tid igjen,
  // og protein og karbohydrater innen en time etter (Thomas mfl. 2016, ACSM/AND/DC; Kerksick mfl. 2017, ISSN).
  // planned: dagens treningsøkter i planen; nowMin: minutter siden midnatt. Gir null når ingen økt gjenstår.
  function fuelAround(planned, nowMin) {
    const hm = (m) => { m = ((Math.round(m / 15) * 15) % 1440 + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
    const tm = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
    const left = (planned || []).filter((x) => x && x.kind === 'trening' && !x.done)
      .map((x) => ({ x, at: tm(x.time), dur: num(x.minutes) || estimateMinutes(x.exercises) || 60 }))
      .filter((o) => o.at == null || o.at + o.dur > nowMin)
      .sort((a, b) => (a.at == null ? 9999 : a.at) - (b.at == null ? 9999 : b.at));
    if (!left.length) return null;
    const o = left[0];
    const title = o.x.title || 'Økta';
    if (o.at == null) return { title, time: null, step: 'utid', pre: 'Spis et måltid med karbohydrater 2–3 timer før økta.', post: 'Protein og karbohydrater innen en time.' };
    const end = o.at + o.dur;
    const step = nowMin >= o.at ? 'under' : o.at - nowMin < 120 ? 'snart' : 'for';
    return { title, time: hm(o.at), step, preAt: hm(o.at - 150), postAt: hm(end + 30),
      pre: step === 'for' ? `Spis et måltid med karbohydrater rundt ${hm(o.at - 150)}.` : step === 'snart' ? 'Kort tid igjen: noe lett med karbohydrater, for eksempel en banan eller en brødskive.' : null,
      post: `Protein og karbohydrater innen en time, rundt ${hm(end + 30)}.` };
  }

  function intakeReminder(eaten, target, hour, opts) {
    if (!target) return null;
    const o = opts || {};
    const e = eaten || {};
    if (!o.logged) return { tone: 'info', key: 'log', text: 'Logg det du spiser i dag, så ser du hva som mangler.' };
    const share = Math.max(0.25, Math.min(1, (hour - 7) / 14));
    const gap = (k) => Math.round(target[k] * share - (Number(e[k]) || 0));
    const missP = gap('prot'), missC = gap('carb');
    const lowP = missP > Math.max(15, target.prot * 0.2), lowC = missC > Math.max(30, target.carb * 0.2);
    const restP = Math.max(0, Math.round(target.prot - (Number(e.prot) || 0)));
    const restC = Math.max(0, Math.round(target.carb - (Number(e.carb) || 0)));
    if (lowC && lowP) return { tone: 'warn', key: 'both', carb: restC, prot: restP,
      text: target.sessions ? `Du ligger etter på karbohydrater og protein. Spis ca. ${restC} g karbohydrater og ${restP} g protein til i dag, gjerne et måltid rundt økta.` : `Du ligger etter på karbohydrater og protein. Spis ca. ${restC} g karbohydrater og ${restP} g protein til i dag.` };
    if (lowC) return { tone: 'warn', key: 'carb', carb: restC,
      text: target.sessions ? `Treningsdag: spis ca. ${restC} g karbohydrater til i dag, for eksempel havregryn, ris, pasta, brød eller frukt før og etter økta.` : `Spis ca. ${restC} g karbohydrater til i dag, for eksempel brød, ris, poteter eller frukt.` };
    if (lowP) return { tone: 'warn', key: 'prot', prot: restP, text: `Spis ca. ${restP} g protein til i dag, for eksempel egg, kylling, fisk, skyr, cottage cheese eller bønner.` };
    const over = (Number(e.kcal) || 0) - target.kcal;
    if (over > target.kcal * 0.15) return { tone: 'info', key: 'over', text: 'Du har spist mer enn dagsbehovet i dag. Det jevner seg ut over uken.' };
    return { tone: 'ok', key: 'ok', text: target.sessions ? 'Du ligger fint an med energi og makro til treningen i dag.' : 'Du ligger fint an med energi og makro i dag.' };
  }

  // ---------- Retter fra ingredienslister ----------
  // Gram for en linje og en matvare. estimated = true når vi har gjettet (ingen porsjon å gå etter).
  function ingredientGrams(line, food) {
    const portions = (food && food.portions) || [];
    const find = (re) => portions.find((p) => re.test(String(p.name).toLowerCase()));
    const qty = line.qty == null ? null : line.qty;
    if (line.grams) return { grams: line.grams, estimated: false };
    const u = line.unit;
    if (u && u.g) return { grams: (qty || 1) * u.g, estimated: false };
    if (u && u.ml) {
      const ml = (qty || 1) * u.ml;
      const dl = find(/^desiliter$/), ss = find(/^spiseskje$/), ts = find(/^teskje$/);
      if (u.ml <= 5 && ts) return { grams: ml / 5 * ts.g, estimated: false };
      if (u.ml <= 15 && ss) return { grams: ml / 15 * ss.g, estimated: false };
      if (dl) return { grams: ml / 100 * dl.g, estimated: false };
      if (ss) return { grams: ml / 15 * ss.g, estimated: false };
      if (ts) return { grams: ml / 5 * ts.g, estimated: false };
      const fatty = food && food.n && food.n.fat > 80;
      return { grams: ml * (fatty ? 0.92 : 1), estimated: true };
    }
    if (qty == null) return { grams: 0, estimated: true }; // «salt og pepper», «koriander til pynt»
    const kind = (u && u.count) || 'stk';
    const DEF = { stk: 100, fedd: 5, boks: 400, pakke: 400, neve: 30, skive: 20, bukett: 25, beger: 150, cm: 3 };
    const byKind = {
      stk: /^stk( \(middels\))?$/, cm: /^cm/, fedd: /^fedd$/, boks: /^boks/, pakke: /^(pakke|pose)/, neve: /^neve$/, skive: /^(skive|pr brødskive)/, bukett: /^(bukett|bunt)/, beger: /^beger/,
    };
    let p = find(byKind[kind] || /^stk$/);
    if (!p && kind === 'stk') p = find(/^stk/) || find(/^porsjon$/);
    if (p) return { grams: qty * p.g, estimated: false };
    return { grams: qty * DEF[kind], estimated: true };
  }

  // Næringsinnhold per 100 g for en rett: summen av ingrediensene delt på totalvekten.
  // Ingredienser uten gram (salt etter smak) teller ikke med.
  function dishNutrition(ingredients) {
    const list = (ingredients || []).filter((x) => x && x.item && x.item.n && Number(x.grams) > 0);
    const totalG = list.reduce((a, x) => a + Number(x.grams), 0);
    const T = foodTotals(list.map((x) => ({ grams: x.grams, n: x.item.n })));
    const n = {};
    if (totalG > 0) for (const k of Object.keys(T.sum)) n[k] = Math.round(T.sum[k] / totalG * 100 * 100) / 100;
    return { n, totalG: Math.round(totalG), count: list.length };
  }


  // ---------- Mengder: gram og husholdningsmål begge veier ----------
  // «1 fedd», «2 ss», «en halv boks», «1,5 dl» eller «150 g» blir gram, og gram vises som «≈ 2 ss».
  // Mål fra Matvaretabellen (desiliter, spiseskje, stk, fedd …) brukes når de finnes; ellers anslås det.
  const AMOUNT_UNITS = {
    g: { g: 1, one: 'g', many: 'g' },
    kg: { g: 1000, one: 'kg', many: 'kg' },
    ml: { ml: 1, one: 'ml', many: 'ml' },
    dl: { ml: 100, one: 'dl', many: 'dl' },
    l: { ml: 1000, one: 'l', many: 'l' },
    ts: { ml: 5, one: 'ts', many: 'ts' },
    ss: { ml: 15, one: 'ss', many: 'ss' },
    klype: { ml: 0.5, one: 'klype', many: 'klyper' },
    kopp: { ml: 240, one: 'kopp', many: 'kopper' },
    glass: { ml: 200, one: 'glass', many: 'glass' },
    stk: { def: 100, one: 'stk', many: 'stk' },
    fedd: { def: 5, one: 'fedd', many: 'fedd' },
    skive: { def: 35, one: 'skive', many: 'skiver' },
    boks: { def: 400, one: 'boks', many: 'bokser' },
    pakke: { def: 400, one: 'pakke', many: 'pakker' },
    pose: { def: 250, one: 'pose', many: 'poser' },
    beger: { def: 150, one: 'beger', many: 'beger' },
    neve: { def: 30, one: 'neve', many: 'never' },
    porsjon: { def: 250, one: 'porsjon', many: 'porsjoner' },
    bunt: { def: 25, one: 'bunt', many: 'bunter' },
  };
  // Det folk skriver → enhet. Norsk først, så engelsk, tysk og spansk.
  const UNIT_WORDS = [
    [/^(g|gr|gram|grams?|gramm|gramos?)$/, 'g'], [/^(kg|kilo|kilos?|kilogram)$/, 'kg'],
    [/^(ml|milliliter|millilitre)$/, 'ml'], [/^(dl|desiliter|deciliter|decilitre)$/, 'dl'], [/^(l|liter|litre|liters|litro|litros)$/, 'l'],
    [/^(ts|teskje|teskjeer|tsk|tsp|teaspoons?|tl|teelöffel|cucharaditas?|cdtas?|kašičica|kasicica|žličica|žličice|zlicica)$/, 'ts'],
    [/^(ss|spiseskje|spiseskjeer|ssk|tbsp|tablespoons?|el|esslöffel|cucharadas?|cdas?|žlica|žlice|zlica)$/, 'ss'],
    [/^(krm|klype|klyper|pinch|prise|pizca)$/, 'klype'], [/^(kopp|kopper|cups?|tasse|taza|šalica)$/, 'kopp'],
    [/^(glass|glasses|glas|vaso|čaša)$/, 'glass'],
    [/^(stk|stykk|stykker|st|pcs|pieces?|stück|stuck|piezas?|unidad(es)?|kom|komad)$/, 'stk'],
    [/^(fedd|hvitløksfedd|cloves?|zehen?|dientes?|češanj|češnja|cesanj|režanj)$/, 'fedd'],
    [/^(skive|skiver|slices?|scheiben?|rebanadas?|kriška|kriške|kriska|kriske)$/, 'skive'],
    [/^(boks|bokser|hermetikk|cans?|tins?|dosen?|latas?|konzerva|konzerve)$/, 'boks'],
    [/^(pakke|pakker|pk|pakning|packs?|packages?|packung|paquetes?|paket)$/, 'pakke'],
    [/^(pose|poser|bags?|beutel|bolsas?|vrećica)$/, 'pose'], [/^(beger|tubs?|becher|tarrinas?|čašica)$/, 'beger'],
    [/^(neve|never|handfuls?|handvoll|puñados?|šaka)$/, 'neve'], [/^(porsjon|porsjoner|portions?|servings?|portion|porción|porciones|porcija)$/, 'porsjon'],
    [/^(bunt|bunter|bukett|bunch|bund|manojo)$/, 'bunt'],
  ];
  const NUM_WORDS = {
    en: 1, ei: 1, ett: 1, 'én': 1, et: 1, one: 1, a: 1, an: 1, ein: 1, eine: 1, einen: 1, un: 1, una: 1, uno: 1, jedan: 1, jedna: 1,
    to: 2, two: 2, zwei: 2, dos: 2, dva: 2, dvije: 2, tre: 3, three: 3, drei: 3, tres: 3, tri: 3, fire: 4, four: 4, vier: 4, cuatro: 4, četiri: 4,
    fem: 5, five: 5, 'fünf': 5, cinco: 5, pet: 5, seks: 6, six: 6, sechs: 6, seis: 6, sju: 7, syv: 7, seven: 7, 'åtte': 8, eight: 8, ni: 9, nine: 9, ti: 10, ten: 10,
    halv: 0.5, halvt: 0.5, halve: 0.5, half: 0.5, halb: 0.5, halbe: 0.5, medio: 0.5, media: 0.5, pola: 0.5, kvart: 0.25, quarter: 0.25, viertel: 0.25,
    halvannen: 1.5, halvanna: 1.5,
  };
  const FRAC = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };

  function unitKey(word) {
    const w = String(word || '').toLowerCase().replace(/\.$/, '');
    if (AMOUNT_UNITS[w]) return w;
    for (const [re, k] of UNIT_WORDS) if (re.test(w)) return k;
    return null;
  }

  // Navnet på et mål i Matvaretabellen → enhet («desiliter» → dl). Ukjente mål får beholde navnet.
  function portionKey(name) {
    const n = String(name || '').toLowerCase().trim();
    const map = { desiliter: 'dl', spiseskje: 'ss', teskje: 'ts', 'stk (middels)': 'stk', 'ferdig skivet': 'skive', bukett: 'bunt' };
    if (map[n]) return map[n];
    if (AMOUNT_UNITS[n]) return n;
    return n;
  }

  // Gram per milliliter for matvarer uten volummål. guess = true når det er et anslag.
  function densityOf(food) {
    const P = (food && food.portions) || [];
    const by = (k) => P.find((p) => portionKey(p.name) === k && p.g > 0);
    const dl = by('dl'), ss = by('ss'), ts = by('ts');
    if (dl) return { gml: dl.g / 100, guess: false };
    if (ss) return { gml: ss.g / 15, guess: false };
    if (ts) return { gml: ts.g / 5, guess: false };
    const nm = String((food && food.name) || '').toLowerCase();
    const n = (food && food.n) || {};
    const table = [
      [/olje|oil/, 0.92], [/honning|sirup|honey|syrup/, 1.4], [/salt\b|bordsalt/, 1.2], [/sukker|sugar/, 0.85],
      [/mel\b|hvetemel|flour|maisenna|kakao/, 0.55], [/havregryn|gryn|müsli|musli|granola|cornflakes|oats/, 0.4],
      [/\bris\b|rice|quinoa|couscous|linser|bønner tørr/, 0.85], [/krydder|pepper|kanel|karri|paprikapulver|spice/, 0.5],
      [/smør|margarin|butter/, 0.95], [/ost, revet|revet ost/, 0.4],
    ];
    for (const [re, g] of table) if (re.test(nm)) return { gml: g, guess: true };
    if (n.fat > 80) return { gml: 0.92, guess: true };
    return { gml: 1, guess: true };
  }

  // Er det naturlig å måle matvaren med skje eller desiliter?
  function measurable(food) {
    const P = (food && food.portions) || [];
    if (P.some((p) => ['dl', 'ss', 'ts', 'glass', 'kopp'].includes(portionKey(p.name)))) return true;
    const nm = String((food && food.name) || '').toLowerCase();
    if (/melk|juice|saft|vann|brus|fløte|rømme|yoghurt|kefir|drikk|smoothie|suppe|saus|dressing|olje|eddik|soyasaus|ketchup|majones|sennep|honning|sirup|syltetøy|mel\b|sukker|salt|krydder|pepper|gryn|müsli|ris\b|pasta|nøtter|frø|kakao|kaffe|te\b|øl\b|vin\b|smør|margarin|revet|hakket|knust|pulver|milk|oil|sauce|flour|sugar|juice|soup|yogurt|cream/.test(nm)) return true;
    return !P.length;
  }

  // ---------- Normal porsjon ----------
  // «1 porsjon» er alltid én vanlig servering av matvaren: et stykke kake, en tallerken middag, et glass melk,
  // en normal mengde av en ingrediens. Aldri hele pakken, hele oppskriften eller hele langpanna.
  // Mål som betyr helheten («hele pakken», «hel pizza», «hele retten») brukes aldri som standard.
  // Navn gjøres om til « ord ord » med mellomrom rundt, så ordgrenser virker også for æ, ø og å
  // (\b i JavaScript regner ikke dem som bokstaver). wb() gjør \b og ^ i mønstrene om til mellomrom.
  const npName = (s) => ' ' + String(s || '').toLowerCase().replace(/[^0-9a-zæøåäöüéèêëàáâíîïóôúûñçšžčć%]+/g, ' ').trim() + ' ';
  const wb = (re) => new RegExp(re.source.replace(/\^/g, ' ').replace(/\\b(?=[(a-zæøå])/g, ' ').replace(/\\b/g, '(?= )'));
  const WHOLE_RE = wb(/^(hel|hele|whole|full)\b/);
  const isWhole = (name) => WHOLE_RE.test(npName(name));
  // Kokt eller tørr: navnet avgjør, ellers energitettheten (kokt ris ~130 kcal, tørr ~350 kcal per 100 g).
  const COOKED_RE = wb(/\b(kokt|kokte|cooked|boiled|ferdig|hermetisk|hermetiske|canned)\b/), DRY_RE = wb(/\b(rå|ukokt|tørr|tørre|tørket|dry|uncooked|raw)\b/);
  const isDry = (nm, kcal) => (COOKED_RE.test(nm) ? false : DRY_RE.test(nm) ? true : kcal > 250);
  // [mønster, gram, enhet] eller [mønster, (navn, kcal) => gram, enhet]. Mest spesifikke først.
  const NP_RULES = [
    // Drikke (ml ≈ g)
    [/\b(øl|pils|beer|lager|cider)\b/, 330, 'glass'],
    [/\b(vin|wine|prosecco|champagne)\b/, 150, 'glass'],
    [/espresso/, 30, 'kopp'],
    [/kaffe|coffee|latte|cappuccino|\bte\b|\btea\b|kakao.*drikk|varm sjokolade/, 200, 'kopp'],
    [/melk|milk|kefir|biola|juice|saft|nektar|smoothie|brus|cola|\bsoda\b|lemonade|iste|sportsdrikk|energidrikk|proteinshake|milkshake|\bshake\b|drikk|drink|\bvann\b|water/, 200, 'glass'],
    // Grøt og frokost
    [/grøt|porridge|risgrøt|havregrøt/, 300],
    [/müsli|musli|granola/, 50],
    [/cornflakes|frokostblanding|cereal|puffet|cheerios|havrefras/, 30],
    [/havregryn|havre|oats|lettkokte/, 40],
    // Bakst og søtt
    [/brownie/, 100, 'stk'],
    [/muffin|cupcake/, 80, 'stk'],
    [/kanelbolle|kanelsnurr|skolebolle|\bbolle|croissant|wienerbrød|\bbun\b|donut|smultring/, 70, 'stk'],
    [/vaffel|waffle/, 60, 'stk'],
    [/pannekake|pancake|lapper|sveler/, 70, 'stk'],
    [/kjeks|cookie|småkake|biscuit|cracker/, 25, 'stk'],
    [/kake|bløtkake|ostekake|kladdkake|\bpai\b|terte|\bcake\b|cheesecake|\bpie\b|tart\b|strudel/, 100, 'stykke'],
    [/iskrem|\bis\b|ice cream|gelato|sorbet/, 100],
    [/sjokolade|chocolate|smågodt|godteri|candy|lakris|seigmenn|drops|karamell/, 30],
    [/chips|potetgull|nachos|popcorn|cheez|snacks/, 40],
    [/proteinbar|müslibar|energibar|\bbar\b/, 50, 'stk'],
    [/proteinpulver|\bwhey\b|protein powder|kaseinpulver/, 30],
    // Brød
    [/knekkebrød|crispbread|riskaker|rice cake/, 13, 'skive'],
    [/rundstykke|baguett|ciabatta|bagel|\bpita|tortilla|\bwrap|lompe|polarbrød|hamburgerbrød|pølsebrød/, 60, 'stk'],
    [/brød|loff|kneipp|bread|toast|rugbrød/, 35, 'skive'],
    // Egg
    [/eggerøre|omelett|scrambled|egg og bacon/, 130],
    [/^egg\b|\begg\b|\beggs?\b|hønseegg/, 60, 'stk'],
    // Middager og retter
    [/pizza/, 250],
    [/suppe|soup|buljong/, 300],
    [/hamburger|burger/, 220, 'stk'],
    [/pølse|wiener|grillpølse|sausage|hot ?dog|frankfurter/, 80, 'stk'],
    [/lasagne|gryte|stew|curry|\bwok|taco|middag|risotto|paella|chili|biryani|tikka|grateng|casserole|enchilada|burrito|sushi|\bpoke|\bbowl|kebab|pytt i panne|fårikål|lapskaus|kjøttkaker i saus|spagetti bolognese|carbonara|pad thai|stekt ris|fried rice/, 350],
    // Stivelse: kokt og tørr vekt er ulikt
    [/pommes frites|\bfries\b|potetbåter/, 150],
    [/potetmos|mashed/, 150],
    [/potet|potato|søtpotet/, 150],
    [/\bris\b|\brice\b|basmati|jasmin|fullkornsris|naturris/, (nm, k) => (isDry(nm, k) ? 60 : 150)],
    [/pasta|spagett|spaghetti|makaroni|nudler|noodles|penne|fusilli|tagliatelle|lasagneplater|tortellini|ravioli|gnocchi/, (nm, k) => (isDry(nm, k) ? 75 : 180)],
    [/couscous|bulgur|quinoa|perlebygg|matkorn/, (nm, k) => (isDry(nm, k) ? 60 : 150)],
    [/linser|lentil|kikert|chickpea|bønner|beans|erter tørr/, (nm, k) => (isDry(nm, k) ? 50 : 120)],
    // Meieri og pålegg
    [/yoghurt|yogurt|skyr|kesam|cottage|kvarg|quark|\bypsi/, 150],
    [/rømme|crème fraîche|creme fraiche|kremfløte|matfløte|fløte|\bcream\b|sour cream/, 30],
    [/smør|margarin|butter|bremykt|soft flora/, 10],
    [/olje|\boil\b/, 10],
    [/majones|aioli|remulade|dressing|pesto|tzatziki|guacamole|hummus|dipp/, 25],
    [/ketchup|sennep|mustard|soyasaus|soy sauce|sriracha|tabasco|eddik|vinegar/, 15],
    [/saus|sauce|gravy|bearnaise|hollandaise/, 60],
    [/syltetøy|jam\b|marmelade|honning|honey|sirup|syrup|nugatti|nutella|peanøttsmør|peanut butter|sjokoladepålegg|kaviar/, 15],
    [/sukker|sugar|søtstoff/, 10],
    [/\bmel\b|hvetemel|flour|sammalt|grovmel|maismel|potetmel|maisenna/, 30],
    [/salt\b|pepper|krydder|spice|kanel|karri|paprikapulver|oregano|basilikum|timian/, 2],
    [/nøtt|nøtter|mandel|mandler|cashew|peanøtt|pistasj|valnøtt|hasselnøtt|\bnuts?\b|almond|frø|seeds|solsikke|gresskarkjerne|chia|linfrø|sesam/, 30],
    [/mozzarella|burrata|halloumi/, 60],
    [/feta|parmesan|revet ost|ost, revet/, 30],
    [/\bost\b|^ost|hvitost|gulost|norvegia|jarlsberg|brunost|geitost|prim|cheddar|gouda|brie|camembert|cheese|smøreost/, 20, 'skive'],
    [/bacon/, 30],
    [/skinke|salami|servelat|pålegg|kalkunpålegg|leverpostei|postei|spekeskinke|rull|kjøttpålegg|makrell i tomat|sardiner/, 20, 'skive'],
    // Kjøtt, fisk og vegetarprotein
    [/kylling|chicken|kalkun|turkey|biff|steak|entrecote|indrefilet|ytrefilet|svin|pork|\blam\b|lamb|storfe|beef|kjøttdeig|karbonade|mince|kjøttboller|kjøttkaker|laks|salmon|torsk|\bcod\b|\bsei\b|ørret|trout|makrell|tunfisk|tuna|reker|shrimp|scampi|fisk|fish|filet|kotelett|ribbe|hjort|elg|rein|vilt|tofu|tempeh|quorn|vegetarburger|kjøtt/, 150],
    // Frukt, bær og grønnsaker
    [/bær|berries|jordbær|blåbær|bringebær|druer|grapes|kirsebær|tyttebær|tranebær/, 100],
    [/eple|apple|pære|pear|appelsin|orange|banan|banana|kiwi|fersken|nektarin|plomme|mango|ananas|melon|klementin|mandarin|grapefrukt|frukt|fruit|avokado|avocado/, 130, 'stk'],
    [/tørket frukt|rosin|raisin|dadler|dates|svisker|aprikos tørket/, 30],
    [/salat|lettuce|spinat|ruccola|isberg/, 50],
    [/grønnsak|vegetables|brokkoli|blomkål|gulrot|carrot|paprika|tomat|agurk|løk|onion|mais|\berter\b|sopp|squash|zucchini|aubergine|kål|asparges|bønnespirer|rødbete|selleri|purre/, 100],
  ].map((r) => [wb(r[0]), r[1], r[2]]);

  // Én normal porsjon: { g, k, q, label, src }. k og q er målet som vises («1 stk», «1 skive», «3 stykke (1/8)»).
  // src: 'egen' (brukerens), 'mat' (matvarens eget porsjonsmål), 'type' (matvaretypen) eller 'energi' (anslag fra kcal).
  function normalPortion(food) {
    const f = food || {};
    const P = (f.portions || []).filter((p) => p && p.g > 0);
    const nm = npName(f.name);
    const kcal = Number(f.n && f.n.kcal) || 0;
    if (Number(f.myPortion) > 0) return { g: Number(f.myPortion), k: 'porsjon', q: 1, src: 'egen' };
    // Egne retter: porsjonen er totalvekten delt på antall porsjoner (dishItem gir den som første mål).
    if (f.source === 'dish' && P[0] && !isWhole(P[0].name)) return { g: P[0].g, k: portionKey(P[0].name), q: 1, src: 'mat' };
    let rule = null;
    for (const r of NP_RULES) if (r[0].test(nm)) { rule = r; break; }
    let g = rule ? (typeof rule[1] === 'function' ? rule[1](nm, kcal) : rule[1]) : null;
    const unit = rule ? rule[2] : null;
    // Pizza: halv pizza når den finnes, tre stykker av åtte, eller en tredjedel til halvparten av en hel pizza.
    if (rule && /pizza/.test(nm) && P.length) {
      const half = P.find((p) => /halv/.test(String(p.name).toLowerCase()));
      if (half) return { g: half.g, k: portionKey(half.name), q: 1, src: 'mat' };
      const sl = P.find((p) => /stykke|slice|bit/.test(String(p.name).toLowerCase()) && !isWhole(p.name));
      if (sl) { const q = sl.g <= 60 ? 4 : sl.g <= 130 ? 3 : 1; return { g: Math.round(sl.g * q), k: portionKey(sl.name), q, src: 'mat' }; }
      const whole = P.find((p) => isWhole(p.name));
      if (whole) return { g: Math.round(whole.g / (whole.g <= 600 ? 2 : 3)), k: 'porsjon', q: 1, src: 'mat' };
    }
    const own = P.filter((p) => !isWhole(p.name));
    // Matvarens eget mål for enheten typen bruker (egg: «stk», brød: «skive»).
    if (unit) {
      const hit = own.find((p) => { const k = portionKey(p.name); return k === unit || String(p.name).toLowerCase().startsWith(unit); });
      if (hit && (!g || (hit.g >= g * 0.3 && hit.g <= g * 3))) return { g: hit.g, k: portionKey(hit.name), q: 1, src: 'mat' };
    }
    // Produsentens porsjon (Open Food Facts, USDA) eller anslagets første mål, når det er rimelig.
    const serving = own.find((p) => /^(porsjon|serving|medium porsjon|1 porsjon)/.test(String(p.name).toLowerCase()))
      || (f.source === 'est' ? own.find((p) => !/^(liten|stor)/.test(String(p.name).toLowerCase())) : null);
    if (serving && (!g || (serving.g >= g * 0.3 && serving.g <= g * 3)) && serving.g <= 1000) return { g: serving.g, k: portionKey(serving.name), q: 1, src: 'mat' };
    // Enkeltpakninger (sjokoladeplate, yoghurtbeger, brusboks) er én porsjon når pakken er nær en normal porsjon.
    const g0 = g || (kcal >= 600 ? 15 : kcal >= 450 ? 30 : kcal >= 300 ? 50 : kcal >= 150 ? 100 : 150);
    const pack = P.find((p) => isWhole(p.name) && !/pizza|retten|kake/.test(String(p.name).toLowerCase()));
    if (pack && pack.g <= g0 * 2 && pack.g >= g0 * 0.5) return { g: pack.g, k: portionKey(pack.name), q: 1, src: 'mat' };
    if (g) return { g, k: 'porsjon', q: 1, src: 'type' };
    // Ukjent type: anslag fra energitettheten. Retter og anslag uten mål: en tallerken.
    if (f.source === 'dish' || f.source === 'est') return { g: 350, k: 'porsjon', q: 1, src: 'energi' };
    g = kcal >= 600 ? 15 : kcal >= 450 ? 30 : kcal >= 300 ? 50 : kcal >= 150 ? 100 : 150;
    return { g, k: 'porsjon', q: 1, src: 'energi' };
  }

  // Hvor mange vanlige porsjoner en rett eller oppskrift rekker. Brukes når antallet mangler eller er
  // urimelig (én porsjon på 1200 g brownies). Gir null når det som er oppgitt er rimelig.
  function suggestServings(dish) {
    const d = dish || {};
    const total = Number(d.totalG) || 0;
    const serv = Math.max(1, Math.round(Number(d.servings) || 1));
    if (!(total > 0)) return null;
    const np = normalPortion({ name: d.name, n: d.n, source: 'oppskrift' });
    const per = total / serv;
    const kcalPer = (Number(d.n && d.n.kcal) || 0) * per / 100;
    // Rimelig: inntil tre normale porsjoner, eller under 1000 kcal per porsjon.
    if (per <= np.g * 3 || kcalPer < 1000) return null;
    return Math.max(2, Math.min(50, Math.round(total / np.g)));
  }

  // Retter gamle data der «1 porsjon» var hele retten: egne retter med urimelig store porsjoner får et
  // normalt antall porsjoner, og føringer som var «N porsjoner» av en slik rett får samme antall nye porsjoner.
  // Det gamle tas vare på i portionFix, så ingenting går tapt. Andre føringer røres ikke (de kan være riktige).
  function migratePortions(st) {
    if (!st || !Array.isArray(st.dishes)) return 0;
    let n = 0;
    const at = Date.now();
    for (const d of st.dishes) {
      if (!d || d.portionFix) continue;
      const sv = suggestServings(d);
      if (!sv) continue;
      const oldServ = Math.max(1, Math.round(Number(d.servings) || 1));
      const oldG = Number(d.totalG) / oldServ, newG = Number(d.totalG) / sv;
      d.portionFix = { servings: oldServ, at };
      d.servings = sv;
      n++;
      const ref = 'dish:' + d.id;
      const pName = `porsjon (1/${sv})`;
      const newPortions = [{ name: pName, g: Math.round(newG) }, { name: 'hele retten', g: Number(d.totalG) }];
      for (const e of st.foods || []) {
        if (!e || e.ref !== ref || e.portionFix) continue;
        const q = Number(e.grams) / oldG;
        const byAmt = e.amt && /^porsjon/.test(String(e.amt.k || '')) && Number(e.amt.q) > 0;
        const byName = /^porsjon/.test(String(e.portion || ''));
        // Bare føringer som tydelig var hele porsjoner av den gamle størrelsen (½, 1, 1½, 2 …).
        if (!(byAmt || byName) || Math.abs(q * 2 - Math.round(q * 2)) > 0.04 || q <= 0) continue;
        const qq = Math.round(q * 2) / 2;
        e.portionFix = { grams: e.grams, portion: e.portion || null, amt: e.amt || null, at };
        e.grams = Math.round(qq * newG * 10) / 10;
        e.portion = pName;
        e.amt = { k: portionKey(pName), q: qq };
        e.portions = newPortions;
      }
      for (const r of st.foodRecent || []) {
        if (!r || r.id !== ref) continue;
        r.portions = newPortions;
        if (Number(r.lastGrams) >= oldG * 0.98) { r.lastGrams = Math.round(newG * 10) / 10; r.lastAmt = { k: portionKey(pName), q: 1 }; }
      }
    }
    return n;
  }

  // Mål som passer for matvaren: [{ k, one, many, g, guess }]. Gram står alltid først.
  function unitsFor(food) {
    const P = ((food && food.portions) || []).filter((p) => p && p.g > 0);
    const out = [{ k: 'g', one: 'g', many: 'g', g: 1, guess: false }];
    const seen = new Set(['g']);
    const add = (k, g, guess, one, many) => {
      if (seen.has(k) || !(g > 0)) return;
      seen.add(k);
      const U = AMOUNT_UNITS[k];
      out.push({ k, one: one || (U ? U.one : k), many: many || (U ? U.many : k), g: Math.round(g * 10) / 10, guess: !!guess });
    };
    // «porsjon» er alltid én normal porsjon av akkurat denne matvaren, ikke en fast mengde.
    const np = normalPortion(food);
    const counts = P.map((p) => portionKey(p.name)).filter((k) => AMOUNT_UNITS[k] && !AMOUNT_UNITS[k].ml && k !== 'porsjon');
    // Små mengder (smør, olje, saus) måles bedre i ss/ts, og tellbare matvarer (egg, brød) i stk og skiver.
    // Ellers står «porsjon» rett etter gram.
    if (np.k === 'porsjon' && (np.src === 'egen' || (np.g >= 25 && !counts.length))) add('porsjon', np.g, np.src === 'type' || np.src === 'energi');
    // Tellbare mål fra matvaren (fedd, stk, skive …), så skjeer og desiliter.
    for (const p of P) {
      const k = portionKey(p.name);
      if (AMOUNT_UNITS[k] && AMOUNT_UNITS[k].ml && k !== 'glass' && k !== 'kopp') continue;
      add(k, p.g, false, AMOUNT_UNITS[k] ? null : p.name, AMOUNT_UNITS[k] ? null : p.name);
    }
    const nm = String((food && food.name) || '').toLowerCase();
    if (/hvitløk|garlic/.test(nm)) add('fedd', 5, true);
    if (/^(brød|loff|grovbrød|kneipp|rugbrød|bread)/.test(nm)) add('skive', 35, true);
    if (/hermetisk|på boks|canned|i boks/.test(nm)) add('boks', 400, true);
    if (measurable(food)) {
      const d = densityOf(food);
      for (const k of ['ts', 'ss', 'dl']) {
        const p = P.find((x) => portionKey(x.name) === k);
        add(k, p ? p.g : AMOUNT_UNITS[k].ml * d.gml, p ? false : d.guess);
      }
    }
    return out;
  }

  // Gram for ett av et mål, også mål som ikke står i listen for matvaren («2 ss» brød).
  function unitGrams(k, food) {
    const hit = unitsFor(food).find((u) => u.k === k);
    if (hit) return { g: hit.g, guess: hit.guess };
    const U = AMOUNT_UNITS[k];
    if (!U) return null;
    if (U.g) return { g: U.g, guess: false };
    if (U.ml) { const d = densityOf(food); return { g: U.ml * d.gml, guess: d.guess }; }
    if (k === 'porsjon') return { g: normalPortion(food).g, guess: true };
    return { g: U.def, guess: true };
  }

  function parseQty(s) {
    s = s.trim();
    if (!s) return null;
    let m = /^(\d+)\s*([½¼¾⅓⅔])$/.exec(s);
    if (m) return Number(m[1]) + FRAC[m[2]];
    if (FRAC[s] != null) return FRAC[s];
    m = /^(\d+)\s+(\d+)\/(\d+)$/.exec(s);
    if (m) return Number(m[1]) + Number(m[2]) / Number(m[3]);
    m = /^(\d+)\/(\d+)$/.exec(s);
    if (m) return Number(m[2]) ? Number(m[1]) / Number(m[2]) : null;
    const n = Number(s.replace(',', '.'));
    return isFinite(n) ? n : null;
  }

  // Tekst → { qty, k, grams, guess, text }. Tåler «2ss», «2 ss olje», «en halv boks», «1 og en halv dl», «150».
  // Tom eller uforståelig tekst gir null.
  function parseAmount(text, food) {
    let s = String(text || '').toLowerCase().replace(/\s+/g, ' ').trim().replace(/^(ca\.?|cirka|omtrent|about|etwa|unos?)\s+/, '');
    if (!s) return null;
    let qty = null, rest = s;
    const NUM = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+\s*[½¼¾⅓⅔]|[½¼¾⅓⅔]|\d+(?:[.,]\d+)?)\s*/;
    // «1 og en halv», «en og en halv», «tre kvart»
    let m = /^(\d+|[a-zæøåéüöäšžčć]+) og (en |ei |et )?halv[t]?\s*/.exec(s);
    if (m && (/^\d+$/.test(m[1]) || NUM_WORDS[m[1]] >= 1)) { qty = (/^\d+$/.test(m[1]) ? Number(m[1]) : NUM_WORDS[m[1]]) + 0.5; rest = s.slice(m[0].length); }
    if (qty == null && (m = /^(tre kvart|three quarters?)\s*/.exec(s))) { qty = 0.75; rest = s.slice(m[0].length); }
    if (qty == null && (m = /^(en|ei|et|ett|a|an|one) (halv|halvt|half|kvart|quarter)\s*/.exec(s))) { qty = NUM_WORDS[m[2]]; rest = s.slice(m[0].length); }
    if (qty == null && (m = NUM.exec(s))) { qty = parseQty(m[1]); rest = s.slice(m[0].length); }
    if (qty == null && (m = /^([a-zæøåéüöäšžčć]+)\s*/.exec(s)) && NUM_WORDS[m[1]] != null) {
      // «en» og «a» er bare tall når et mål følger («en fedd»), ikke i «ananas».
      const after = s.slice(m[0].length);
      const next = after.split(' ')[0];
      if (unitKey(next) || NUM_WORDS[m[1]] !== 1) { qty = NUM_WORDS[m[1]]; rest = after; }
    }
    if (qty == null && /^(en|ei|et|ett|a|an|one)$/.test(s)) { qty = 1; rest = ''; }
    const word = rest.split(/[\s,(]+/)[0] || '';
    // Mål med eget navn fra matvaren vinner: «1 stk (stor)», «1 pr brødskive», «1 glass (lite)».
    const named = unitsFor(food).filter((x) => !AMOUNT_UNITS[x.k] && rest.startsWith(x.one.toLowerCase())).sort((a, b) => b.one.length - a.one.length)[0];
    let k = named ? named.k : word ? unitKey(word) : null;
    if (!k && word && qty == null) return null;
    if (!k && word && !/^[a-zæøå]/.test(word)) return null;
    if (qty == null) qty = 1;
    if (!(qty > 0 && qty <= 10000)) return null;
    if (!k) {
      // Bare et tall: få stykker når matvaren telles i stk (egg, epler), ellers gram.
      const stk = unitsFor(food).find((u) => u.k === 'stk' && !u.guess);
      k = stk && qty <= 12 ? 'stk' : 'g';
    }
    const ug = unitGrams(k, food);
    if (!ug) return null;
    const grams = Math.round(qty * ug.g * 10) / 10;
    return { qty, k, grams, guess: ug.guess, text: amountText(qty, k, food) };
  }

  // Pene tall for mål: ¼, ½, ¾ under 3, halve opp til 10, ellers hele.
  function niceQty(q) {
    if (!(q > 0)) return 0;
    if (q < 3) return Math.max(0.25, Math.round(q * 4) / 4);
    if (q < 10) return Math.round(q * 2) / 2;
    return Math.round(q);
  }
  function qtyText(q) {
    const whole = Math.floor(q + 1e-9), part = Math.round((q - whole) * 100) / 100;
    const glyph = { 0.25: '¼', 0.5: '½', 0.75: '¾' }[part];
    if (glyph) return (whole ? String(whole) : '') + glyph;
    return String(Math.round(q * 10) / 10).replace('.', ',');
  }
  function amountText(qty, k, food) {
    const u = unitsFor(food).find((x) => x.k === k) || AMOUNT_UNITS[k] || { one: k, many: k };
    return `${qtyText(qty)} ${qty > 1 ? u.many : u.one}`;
  }

  // Gram → det mest naturlige husholdningsmålet: { qty, k, text, guess } eller null.
  // Tellbare mål (fedd, stk, skive) foretrekkes, så dl, ss og ts. Store mengder i gram får ikke noe mål.
  function gramsAs(grams, food) {
    grams = Number(grams);
    if (!(grams > 0)) return null;
    // «porsjon» er et valg i mengdefeltet, ikke et visningsmål (2 ss olje, ikke 2 porsjoner).
    const units = unitsFor(food).filter((u) => u.k !== 'g' && u.k !== 'porsjon');
    const fit = (u) => {
      const q = grams / u.g;
      if (q < 0.25 || q > 20) return null;
      const nq = niceQty(q);
      return Math.abs(nq * u.g - grams) / grams <= 0.15 ? nq : null;
    };
    // Vanlige mål (stk, glass) før variantene (stk (stor), glass (lite)) når de passer like godt.
    const count = units.filter((u) => !['ml', 'dl', 'l', 'ts', 'ss', 'klype'].includes(u.k)).sort((a, b) => !AMOUNT_UNITS[a.k] - !AMOUNT_UNITS[b.k]);
    // Helst minst 1 (4 fedd heller enn ¼ stk), så minst avvik.
    const hits = count.map((u) => ({ u, q: fit(u) })).filter((x) => x.q)
      .map((x) => Object.assign(x, { err: Math.abs(x.q * x.u.g - grams) / grams }))
      .sort((a, b) => (a.q < 1) - (b.q < 1) || a.err - b.err);
    if (hits.length) { const { u, q } = hits[0]; return { qty: q, k: u.k, text: amountText(q, u.k, food), guess: u.guess }; }
    const vol = (k) => units.find((u) => u.k === k);
    const order = [['dl', 1], ['ss', 1], ['ts', 0.25]];
    for (const [k, min] of order) {
      const u = vol(k);
      if (!u) continue;
      const q = grams / u.g;
      if (q >= min && q <= 20) { const nq = niceQty(q); return { qty: nq, k, text: amountText(nq, k, food), guess: u.guess }; }
    }
    return null;
  }


  // ---------- Puls og pulssoner (opptak fra pulsbelte eller klokke over Bluetooth) ----------

  // Fem soner i prosent av makspuls, fra grønn (rolig) til rød (maks).
  const HR_ZONES = [
    { k: 1, name: 'Rolig', lo: 0.5, hi: 0.6, color: '#34c759' },
    { k: 2, name: 'Lett', lo: 0.6, hi: 0.7, color: '#a8d86e' },
    { k: 3, name: 'Moderat', lo: 0.7, hi: 0.8, color: '#ffcc00' },
    { k: 4, name: 'Hard', lo: 0.8, hi: 0.9, color: '#ff9500' },
    { k: 5, name: 'Maks', lo: 0.9, hi: 1, color: '#ff3b30' },
  ];
  // Egen makspuls hvis satt, ellers anslag fra alder (Tanaka: 208 − 0,7 × alder), ellers 190.
  function maxHrOf(athlete, year) {
    const own = num(athlete && athlete.maxHr);
    if (own != null && own >= 120 && own <= 230) return Math.round(own);
    const by = num(athlete && athlete.birthYear);
    if (by != null && by > 1900 && year) return Math.round(208 - 0.7 * (year - by));
    return 190;
  }
  // 0 = under sone 1, ellers 1–5. Over makspuls teller som sone 5.
  function hrZone(bpm, maxHr) {
    if (!(bpm > 0) || !(maxHr > 0)) return 0;
    const p = bpm / maxHr;
    for (let i = HR_ZONES.length - 1; i >= 0; i--) if (p >= HR_ZONES[i].lo) return HR_ZONES[i].k;
    return 0;
  }
  // Heart Rate Measurement (Bluetooth 0x2A37): bit 0 i første byte sier om pulsen er 8 eller 16 bit.
  function parseHrMeasurement(bytes) {
    if (!bytes || bytes.length < 2) return null;
    const bpm = bytes[0] & 1 ? bytes[1] | (bytes[2] << 8) : bytes[1];
    return bpm > 20 && bpm < 250 ? bpm : null;
  }
  function hexToBytes(hex) {
    const clean = String(hex || '').replace(/[^0-9a-f]/gi, '');
    const out = [];
    for (let i = 0; i + 1 < clean.length; i += 2) out.push(parseInt(clean.slice(i, i + 2), 16));
    return out;
  }
  // samples: [{ t: sekunder fra start, bpm }] (bpm kan være null når sensoren mister kontakten).
  // Tid i hver sone teller hullet til neste måling, høyst 5 sekunder, så et brudd ikke blåses opp.
  function hrSummary(samples, maxHr) {
    const list = (samples || []).filter((x) => x && x.t >= 0);
    const zones = [0, 0, 0, 0, 0, 0];
    let sum = 0, secs = 0, max = null, min = null;
    for (let i = 0; i < list.length; i++) {
      const x = list[i];
      if (!(x.bpm > 0)) continue;
      const next = list[i + 1];
      const dt = next ? Math.min(5, Math.max(0, next.t - x.t)) : 1;
      zones[hrZone(x.bpm, maxHr)] += dt;
      sum += x.bpm * dt; secs += dt;
      max = max == null ? x.bpm : Math.max(max, x.bpm);
      min = min == null ? x.bpm : Math.min(min, x.bpm);
    }
    return {
      duration: list.length ? list[list.length - 1].t : 0,
      avg: secs ? Math.round(sum / secs) : null, max, min,
      zones: zones.map((z) => Math.round(z)), maxHr,
    };
  }
  // Komprimerer til høyst n punkter (snitt per bøtte) før økta lagres.
  function hrDownsample(samples, n) {
    const list = (samples || []).filter((x) => x && x.bpm > 0);
    n = n || 600;
    if (list.length <= n) return list.map((x) => ({ t: Math.round(x.t), bpm: Math.round(x.bpm) }));
    const span = list[list.length - 1].t - list[0].t || 1;
    const out = [];
    let b = 0, acc = 0, cnt = 0, tAcc = 0;
    for (const x of list) {
      const k = Math.min(n - 1, Math.floor(((x.t - list[0].t) / span) * n));
      if (k !== b && cnt) { out.push({ t: Math.round(tAcc / cnt), bpm: Math.round(acc / cnt) }); acc = 0; cnt = 0; tAcc = 0; }
      b = k; acc += x.bpm; tAcc += x.t; cnt++;
    }
    if (cnt) out.push({ t: Math.round(tAcc / cnt), bpm: Math.round(acc / cnt) });
    return out;
  }

  // ---------- Menstruasjonssyklus ----------
  // Ut fra loggede mensstarter: syklusdag, fase og neste forventede mens. Syklus- og menslengde er median
  // av de siste (normalt 21–45 og 2–8 dager), ellers 28 og 5. Eggløsning ca. 14 dager før neste mens.
  const CYCLE_PHASES = {
    mens: { label: 'Menstruasjon', note: 'Tren som vanlig hvis det kjennes greit. Nok jern og væske er ekstra viktig nå.' },
    follikular: { label: 'Follikulær fase', note: 'Mange føler seg sterke og restituerer godt i denne fasen.' },
    eggloesning: { label: 'Rundt eggløsning', note: 'Energien er ofte høy. Noen kjenner litt ømhet eller oppblåsthet.' },
    luteal: { label: 'Luteal fase', note: 'Litt høyere kroppstemperatur og hvilepuls er normalt nå. Mange er sultnere enn vanlig.' },
    sen: { label: 'Mensen er forsinket', note: 'Syklusen er lengre enn vanlig. Det kan skyldes stress, mye trening eller for lite energi. Snakk med lege hvis det skjer ofte.' },
  };
  const median = (a) => { const b = a.slice().sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
  // opts: { cycleLen, periodLen } fra oppsettet. Brukes til det finnes nok loggede sykluser.
  function cycleInfo(periods, today, opts) {
    const list = (periods || []).filter((x) => x && /^\d{4}-\d\d-\d\d$/.test(x.start) && x.start <= today).sort((a, b) => a.start.localeCompare(b.start));
    if (!list.length) return null;
    const o = opts || {};
    const lens = [];
    for (let i = 1; i < list.length; i++) { const d = daysBetween(list[i - 1].start, list[i].start); if (d >= 15 && d <= 99) lens.push(d); }
    const setLen = Number(o.cycleLen) >= 15 && Number(o.cycleLen) <= 99 ? Math.round(o.cycleLen) : 28;
    const setPl = Number(o.periodLen) >= 1 && Number(o.periodLen) <= 99 ? Math.round(o.periodLen) : 5;
    const length = lens.length ? Math.round(median(lens.slice(-6))) : setLen;
    const pl = list.filter((x) => x.end && x.end >= x.start).map((x) => daysBetween(x.start, x.end) + 1).filter((d) => d >= 1 && d <= 99);
    const periodLen = Math.min(length - 1, pl.length ? Math.round(median(pl.slice(-6))) : setPl);
    const last = list[list.length - 1];
    const day = daysBetween(last.start, today) + 1;
    const ov = Math.max(periodLen + 3, length - 14);
    const phase = day <= periodLen ? 'mens' : day < ov - 1 ? 'follikular' : day <= ov + 1 ? 'eggloesning' : day <= length + 3 ? 'luteal' : 'sen';
    const next = addDays(last.start, length);
    return {
      day, length, periodLen, phase, label: CYCLE_PHASES[phase].label, note: CYCLE_PHASES[phase].note,
      lastStart: last.start, nextStart: next, daysToNext: daysBetween(today, next), ovulationDay: ov, known: lens.length,
      lengths: lens.slice(-6),
      // Lengre enn vanlig (syklus over 35 dager eller mens over 7 dager): verdt å ta opp med lege.
      unusual: length > 35 || periodLen > 7,
    };
  }

  // Råd for hver fase, til syklussiden: trening, kropp, mat og humør.
  const CYCLE_GUIDE = {
    mens: { train: 'Tren etter dagsformen. Lett kondisjon og teknikk passer fint de tyngste dagene.', body: 'Kramper og lav energi er vanlig de første dagene. Varme og bevegelse kan lindre.', food: 'Spis jernrikt (rødt kjøtt, belgfrukter, grønne blader) og drikk godt.', mood: 'Mange er mer innadvendte nå. Gi deg selv litt rom.' },
    follikular: { train: 'Gode dager for intensitet, styrke og personlige rekorder. Kroppen restituerer godt.', body: 'Østrogenet stiger. Mange har mer energi og sover bedre.', food: 'Vanlig kosthold. Nok karbohydrater til de harde øktene.', mood: 'Ofte godt humør og høy motivasjon.' },
    eggloesning: { train: 'Energien er ofte på topp. Varm godt opp: noen studier peker på litt slakkere leddbånd nå.', body: 'Litt ømhet i magen eller brystene kan forekomme.', food: 'Vanlig kosthold med nok protein.', mood: 'Mange føler seg sosiale og sterke.' },
    luteal: { train: 'Tren som planlagt, men vær obs på at harde økter kan kjennes tyngre mot slutten. Prioriter søvn.', body: 'Høyere hvilepuls og kroppstemperatur er normalt. Noen blir oppblåste.', food: 'Mange er sultnere: litt mer energi, gjerne med protein og fiber. Magnesium kan hjelpe noen.', mood: 'Humøret kan svinge mer de siste dagene før mensen.' },
    sen: { train: 'Tren etter dagsformen. Lite energi over tid kan gi uteblitt mens.', body: 'Syklusen er lengre enn vanlig. Det kan skyldes stress, mye trening eller for lite energi.', food: 'Sørg for at du spiser nok i forhold til treningen.', mood: 'Snakk med lege hvis mensen uteblir ofte.' },
  };
  // ---------- Overgangsalder ----------
  // For kvinner som ikke har mens lenger. I stedet for faser gis råd for trening, kropp, mat, søvn, humør
  // og hormoner, pluss råd etter alder, hormonbehandling og symptomene hun logger. Ikke medisinske råd.
  const MENO_STAGES = {
    nylig: { label: 'I overgangen', note: 'Under ett år siden siste mens. Kroppen er fortsatt i endring, og plagene er ofte sterkest nå.' },
    etter: { label: 'Etter overgangsalderen', note: 'Mer enn ett år siden siste mens. Hormonene har roet seg på et lavere nivå.' },
    ukjent: { label: 'Overgangsalder', note: 'Mensen har stoppet. Rådene under passer uansett hvor lenge siden det er.' },
  };
  const MENO_GUIDE = {
    train: 'Styrketrening 2–3 ganger i uka er det viktigste du kan gjøre. Tunge løft og hopp bygger muskler og skjelett. Ha gjerne en kort, hard intervalløkt i uka også.',
    body: 'Mindre østrogen gjør at muskler og skjelett svekkes raskere enn før. Det kan også ta litt lengre tid å restituere etter harde økter.',
    food: 'Spis protein til hvert måltid, omtrent en håndflate. Kalk (meieri, grønne blader) og D-vitamin er viktig for skjelettet.',
    sleep: 'Søvnen blir ofte lettere. Kjølig soverom, faste tider og lite alkohol hjelper. Harde økter tidlig på dagen er lettere å sove på.',
    mood: 'Humøret kan svinge mer, og noen kjenner seg mer slitne eller glemsomme. Det er vanlig og går ofte over. Trening hjelper på humøret.',
    hormones: 'Østrogen og progesteron synker. Det påvirker temperatur, søvn, skjelett, hjerte og hvordan kroppen bruker sukker. Kroppen blir mindre følsom for insulin, og styrke og fiber hjelper.',
  };
  const MENO_SYMPTOMS = [['hetetokt', 'Hetetokter'], ['nattesvette', 'Nattesvette'], ['sovn', 'Dårlig søvn'], ['ledd', 'Stive eller vonde ledd'],
    ['humor', 'Humørsvingninger'], ['taake', 'Hjernetåke'], ['lavenergi', 'Lite energi'], ['hodepine', 'Hodepine']];
  const MENO_SYMPTOM_TIPS = {
    hetetokt: 'Tren gjerne kjølig: tidlig på dagen, lette klær og godt med drikke. Kaffe, alkohol og sterk mat kan utløse hetetokter hos noen.',
    nattesvette: 'Kjølig soverom, lag-på-lag med dyner og drikke ved senga. Varig nattesvette som ødelegger søvnen er verdt å ta opp med lege.',
    sovn: 'Legg harde økter tidlig på dagen, og ta en rolig dag når søvnen har vært dårlig. Faste tider hjelper mer enn lang tid i senga.',
    ledd: 'Stive ledd er vanlig når østrogenet synker. Varm godt opp, bruk styrke og bevegelighet, og velg skånsomme økter de verste dagene.',
    humor: 'Trening, dagslys og søvn hjelper på humøret. Blir du langvarig nedstemt, snakk med lege.',
    taake: 'Hjernetåke er vanlig og går som regel over. Søvn, trening og pauser hjelper. Skriv ned treningsplanen så du slipper å huske den.',
    lavenergi: 'Sjekk at du spiser nok, særlig protein og karbohydrater rundt trening. Er du sliten over tid, kan lege sjekke stoffskiftet og jern.',
    hodepine: 'Drikk godt og spis jevnt. Hyppig hodepine bør sjekkes av lege.',
  };
  // input: { age, stage, hrt } → råd etter alder og hormoner: [{ title, text, warn }]
  function menoTips(input) {
    const o = input || {};
    const age = Number(o.age) > 0 ? Number(o.age) : null;
    const out = [];
    if (age == null) out.push({ title: 'Legg inn fødselsår', text: 'Da får du råd som passer for alderen din. Fødselsåret legger du inn under Profil.' });
    else if (age < 40) out.push({ warn: true, title: 'Under 40 år', text: 'Når mensen stopper før 40 år, bør det alltid sjekkes av lege. Hos unge utøvere er den vanligste grunnen for lite energi i forhold til treningen (RED-S), ikke overgangsalder.' });
    else if (age < 45) out.push({ warn: true, title: '40–44 år', text: 'Dette er tidligere enn vanlig. Snakk med lege, både for å finne årsaken og fordi lavt østrogen tidlig påvirker skjelett og hjerte. For mye trening og for lite mat kan også stoppe mensen.' });
    else if (age <= 55) out.push({ title: '45–55 år', text: 'Den vanlige alderen for overgangsalder. Nå lønner det seg mest å bygge muskler og skjelett: tunge løft, hopp og nok protein.' });
    else if (age < 65) out.push({ title: '56–64 år', text: 'Skjelett og hjerte trenger ekstra oppmerksomhet. Fortsett med styrke og legg inn balanse. Spør lege om beintetthetsmåling hvis du har hatt brudd eller er i risikogruppe.' });
    else out.push({ title: '65 år og eldre', text: 'Styrke og balanse hver uke forebygger fall og brudd. Kroppen trenger mer protein enn før, og restitusjonen tar lengre tid. Det er aldri for sent å bli sterkere.' });
    if (o.stage === 'nylig') out.push({ title: 'I overgangen', text: 'Hormonene kan svinge mye det første året. Plagene varierer fra uke til uke, så tren etter dagsformen og logg symptomer for å se mønsteret.' });
    if (o.hrt === 'ja') out.push({ title: 'Hormonbehandling', text: 'Hormonbehandling kan dempe plager og beskytte skjelettet. Tren og spis som anbefalt likevel, og følg opp med lege jevnlig.' });
    else if (o.hrt === 'nei') out.push({ title: 'Behandling', text: 'Har du mye plager med hetetokter, søvn eller humør, finnes det hjelp. Spør lege om både hormonell og ikke-hormonell behandling.' });
    out.push({ title: 'Stoffskiftet', text: 'Sliten, frossen eller endringer i vekt kan også komme fra stoffskiftet. Det er vanligere hos kvinner etter 50, og en enkel blodprøve hos lege sjekker det.' });
    out.push({ warn: true, title: 'Blødning igjen?', text: 'Blødning etter at mensen har vært borte i over et år skal alltid sjekkes av lege.' });
    return out;
  }
  // Symptomene som går igjen de siste dagene, med råd. log: { 'YYYY-MM-DD': { sym: [] } }
  function menoSummary(log, today, days) {
    const n = days || 30;
    const from = addDays(today, -(n - 1));
    const cnt = {}; let logged = 0;
    for (const [d, L] of Object.entries(log || {})) {
      if (d < from || d > today || !L || !Array.isArray(L.sym) || !L.sym.length) continue;
      logged++;
      for (const k of L.sym) if (MENO_SYMPTOM_TIPS[k]) cnt[k] = (cnt[k] || 0) + 1;
    }
    const name = Object.fromEntries(MENO_SYMPTOMS);
    const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, c]) => ({ id: k, label: name[k], days: c, tip: MENO_SYMPTOM_TIPS[k] }));
    return { logged, top };
  }
  // ---------- Kartlegging ----------
  // Enkle spørsmål første gang utøveren logger inn, delt i seks områder. Språket skal kunne forstås av
  // både en 12-åring og en 50-åring. Hvert svar gir 0 (bra), 1 (følg med) eller 2 (bør tas tak i);
  // null betyr at svaret ikke teller (f.eks. «har ikke fått mens ennå»). Dette er ikke en diagnose.
  const OFTEN = ['Sjelden', 'Noen ganger', 'Ofte'];
  const PROFILE = [
    { id: 'hode', label: 'Hode og hverdag', area: 'Psykososialt', intro: 'Hvordan du har det, og hvem som støtter deg.',
      qs: [
        { id: 'glede', q: 'Hvor ofte gleder du deg til å trene?', opts: ['Nesten alltid', 'Noen ganger', 'Sjelden'] },
        { id: 'stress', q: 'Hvor ofte føler du deg stresset eller presset? (skole, jobb, hjemme eller idrett)', opts: OFTEN },
        { id: 'nerver', q: 'Hvor ofte blir du lei deg eller veldig nervøs før konkurranser eller viktige økter?', opts: OFTEN },
        { id: 'snakke', q: 'Har du noen å snakke med når noe er vanskelig?', opts: ['Ja', 'Litt', 'Nei'] },
      ],
      tips: {
        ok: 'Du har det bra i hodet og hverdagen. Fortsett med det som funker.',
        gul: 'Litt stress er vanlig. Ta pauser, gjør noe gøy utenom trening, og si fra til noen du stoler på.',
        rod: 'Det høres ut som du har mye å bære på. Snakk med noen du stoler på, for eksempel en forelder, venn, coach, lærer eller helsesykepleier.',
      },
      coach: 'Spør hvordan hverdagen er, ikke bare treningen. Juster mengde i perioder med mye stress.' },
    { id: 'kropp', label: 'Kropp og bevegelse', area: 'Biomekanisk', intro: 'Smerte, skader og hvordan kroppen beveger seg.',
      qs: [
        { id: 'vondt', q: 'Har du vondt et sted i kroppen når du trener nå?', opts: ['Nei', 'Litt', 'Ja, mye'] },
        { id: 'skade', q: 'Hvor mange ganger har en skade holdt deg borte fra trening det siste året?', opts: ['Ingen', 'Én gang', 'Flere ganger'],
          num: { min: 0, max: 20, step: 1, def: 0, unit: 'ganger', cut: [0, 1] } },
        { id: 'skjev', q: 'Kjennes den ene siden av kroppen stivere eller svakere enn den andre?', opts: ['Nei', 'Litt', 'Ja, tydelig'] },
        { id: 'styrke', q: 'Hvor mange ganger i uka gjør du styrke- eller bevegelighetstrening?', opts: ['2 ganger i uka eller mer', 'Av og til', 'Nesten aldri'],
          num: { min: 0, max: 14, step: 1, def: 2, unit: 'i uka', cut: [2, 1], high: true } },
      ],
      tips: {
        ok: 'Kroppen virker sterk og hel. Fortsett med styrke og bevegelighet.',
        gul: 'Legg inn litt styrke og bevegelighet to ganger i uka. Det beskytter mot skader.',
        rod: 'Smerte som ikke går over, bør sjekkes av fysioterapeut eller lege. Tren rundt det som gjør vondt.',
      },
      coach: 'Se på skadehistorikk og ubalanse før du øker mengden. Planlegg forebyggende styrke.' },
    { id: 'form', label: 'Grunnform', area: 'Fysisk form', intro: 'Hvor godt trent kroppen er akkurat nå. Svar det som stemmer en helt vanlig uke, ikke din beste. Svarene brukes bare til å regne ut hvor mye du bør spise, og ingen andre ser tallene.',
      qs: [
        { id: 'jogg', q: 'Tenk deg at du skal jogge rolig i dag, så sakte at du fortsatt kan prate. Hvor lenge klarer du før du må gå?', opts: ['Mer enn 30 minutter', '10–30 minutter', 'Under 10 minutter'],
          num: { min: 0, max: 180, step: 5, def: 15, unit: 'min', cut: [30, 10], high: true } },
        { id: 'trapp', q: 'Hvordan kjennes det å gå opp tre etasjer i trappa i vanlig tempo?', opts: ['Lett, jeg kan prate vanlig etterpå', 'Jeg blir litt andpusten', 'Jeg må stoppe, eller blir veldig andpusten'] },
        { id: 'jevnt', q: 'Hvor mange av de siste 12 ukene trente du to ganger eller mer?', opts: ['9 uker eller flere', '4–8 uker', '3 uker eller færre'],
          num: { min: 0, max: 12, step: 1, def: 6, unit: 'uker', cut: [9, 4], high: true } },
        { id: 'bein', q: 'Hvor mange knebøy uten vekt klarer du på rad, med rolig tempo og god teknikk? Prøv gjerne nå.', opts: ['30 eller flere', '15–29', 'Under 15'],
          num: { min: 0, max: 200, step: 1, def: 15, unit: 'stk', cut: [30, 15], high: true } },
        // Skiller topp fra veldig god. Vises bare når svarene over er på høyeste nivå, og teller ikke i fargen på området.
        { id: 'okter', elite: true, q: 'Hvor mange treningsøkter har du i en vanlig uke, alt medregnet?', opts: ['8 eller flere', '5–7', '4 eller færre'],
          num: { min: 0, max: 21, step: 1, def: 6, unit: 'økter', cut: [8, 5], high: true } },
        { id: 'timer', elite: true, q: 'Hvor mange timer trener du i en vanlig uke?', opts: ['12 timer eller mer', '7–11 timer', 'Under 7 timer'],
          num: { min: 0, max: 40, step: 1, def: 8, unit: 'timer', cut: [12, 7], high: true } },
        { id: 'aar', elite: true, q: 'Hvor mange år har du trent strukturert og jevnt, uten lange pauser?', opts: ['5 år eller mer', '2–4 år', 'Under 2 år'],
          num: { min: 0, max: 40, step: 1, def: 3, unit: 'år', cut: [5, 2], high: true } },
        { id: 'niva', elite: true, q: 'Hvilket nivå konkurrerer du på nå?', opts: ['Nasjonalt eller internasjonalt', 'Regionalt', 'Klubb eller lokalt', 'Konkurrerer ikke'] },
        { id: 'klar', elite: true, q: 'Hvor fort er du klar for en ny hard økt etter en hard økt?', opts: ['Neste dag', 'Etter to dager', 'Etter tre dager eller mer'] },
      ],
      tips: {
        ok: 'Du har en god grunnform. Da tåler kroppen både hard trening og et lite kaloriunderskudd hvis målet er å gå ned.',
        gul: 'Grunnformen er på vei. To til tre økter i uka gir tydelig fremgang på noen få uker.',
        rod: 'Du har mye å gå på, og det er gode nyheter: formen blir raskt bedre de første ukene. Start rolig med to til tre økter i uka, og spis nok mens du bygger deg opp.',
      },
      coach: 'Lav grunnform: bygg aerob base og styrke gradvis. Ved mål om vektnedgang spiser utøveren omtrent vedlikehold til formen er bedre.' },
    { id: 'mage', label: 'Mat og mage', area: 'Metabolsk og fordøyelse', intro: 'Hvor ofte du spiser, og hvordan magen har det.',
      qs: [
        { id: 'maltid', q: 'Hvor mange måltider spiser du på en vanlig dag?', opts: ['4 eller flere', '3', '2 eller færre'],
          num: { min: 1, max: 10, step: 1, def: 4, unit: 'måltider', cut: [4, 3], high: true } },
        { id: 'rundt', q: 'Spiser du noe før og etter trening?', opts: ['Som regel', 'Noen ganger', 'Sjelden'] },
        { id: 'magevondt', q: 'Hvor ofte har du vondt i magen, blir oppblåst eller må brått på do?', opts: OFTEN },
        { id: 'tom', q: 'Hvor ofte går du tom for krefter midt i en økt?', opts: OFTEN },
      ],
      tips: {
        ok: 'Du spiser jevnt og magen har det bra. Bra drivstoff gir bra trening.',
        gul: 'Prøv å spise noe 1–3 timer før og innen en time etter trening. Små, jevne måltider hjelper.',
        rod: 'Kroppen trenger mer og jevnere mat. Har du ofte vondt i magen, snakk med lege eller ernæringsfysiolog.',
      },
      coach: 'Sjekk måltider rundt økter. Mageplager under trening kan ofte bedres med timing og type mat.' },
    { id: 'hormon', label: 'Hormoner og kropp', area: 'Endokrint', intro: 'Tegn på at kroppen er i balanse.',
      qs: [
        { id: 'fryser', q: 'Fryser du lettere enn de rundt deg?', opts: ['Nei', 'Litt', 'Ja'] },
        { id: 'vekttap', q: 'Har du gått ned i vekt uten at du ville det de siste månedene?', opts: ['Nei', 'Litt', 'Ja, en del'] },
        { id: 'mens', q: 'Kommer mensen omtrent hver måned?', who: 'kvinne',
          opts: ['Ja', 'Litt ujevnt', 'Den har stoppet i 3 måneder eller mer', 'Har ikke fått mens ennå', 'Bruker prevensjon som stopper den', 'Har ikke mens lenger (overgangsalder)'], score: [0, 1, 2, null, null, null] },
        { id: 'driv', q: 'Har du mindre lyst og driv enn før, uten at du vet hvorfor?', opts: ['Nei', 'Litt', 'Ja'] },
      ],
      tips: {
        ok: 'Ingen tegn på at hormonene er i ubalanse. Bra!',
        gul: 'Følg med på hvordan du har det de neste ukene. Nok mat og søvn holder hormonene i balanse.',
        rod: 'Noen av svarene kan bety at kroppen får for lite energi. Snakk med lege eller helsesykepleier.',
      },
      coach: 'Uteblitt mens, frysing og ufrivillig vekttap kan være tegn på for lite energi (RED-S). Ta det på alvor.' },
    { id: 'sovn', label: 'Søvn', area: 'Søvn', intro: 'Hvor mye og hvor godt du sover.',
      qs: [
        { id: 'timer', q: 'Hvor mange timer sover du vanligvis?', opts: ['8 timer eller mer', '7–8 timer', 'Under 7 timer'],
          num: { min: 3, max: 14, step: 0.5, def: 8, unit: 'timer', cut: [8, 7], high: true } },
        { id: 'uthvilt', q: 'Hvor ofte våkner du uthvilt?', opts: ['Ofte', 'Noen ganger', 'Sjelden'] },
        { id: 'sovne', q: 'Hvor lang tid tar det før du sovner?', opts: ['Under 20 minutter', '20–40 minutter', 'Mer enn 40 minutter'],
          num: { min: 0, max: 180, step: 5, def: 15, unit: 'min', cut: [19, 40] } },
        { id: 'skjerm', q: 'Bruker du mobil eller skjerm i senga før du sovner?', opts: ['Sjelden', 'Noen ganger', 'Nesten hver kveld'] },
      ],
      tips: {
        ok: 'Du sover godt. Søvn er den beste restitusjonen som finnes.',
        gul: 'Prøv å legge deg til samme tid, og legg bort mobilen en halvtime før du skal sove.',
        rod: 'Du får for lite eller dårlig søvn. Gjør søvn til en del av treningen: fast leggetid, mørkt og kjølig rom, ingen skjerm i senga.',
      },
      coach: 'Lite søvn gir dårligere restitusjon og høyere skaderisiko. Unngå sene harde økter.' },
    { id: 'energi', label: 'Energi', area: 'Energiomsetning', intro: 'Om kroppen får nok energi til treningen.',
      qs: [
        { id: 'sliten', q: 'Hvor ofte er du sliten hele dagen, også på dager uten trening?', opts: OFTEN },
        { id: 'spisemindre', q: 'Prøver du å spise mindre for å gå ned i vekt eller se annerledes ut?', opts: ['Nei', 'Av og til', 'Ja, ofte'] },
        { id: 'syk', q: 'Har du vært syk (forkjølet o.l.) oftere enn vanlig i det siste?', opts: ['Nei', 'Litt oftere', 'Ja, mye oftere'] },
        { id: 'formen', q: 'Hvordan er formen de siste ukene, selv om du trener som før?', opts: ['Lik eller bedre', 'Litt dårligere', 'Mye dårligere'] },
      ],
      tips: {
        ok: 'Kroppen ser ut til å få nok energi til treningen.',
        gul: 'Spis litt mer på dager med mye trening, og legg inn flere rolige dager.',
        rod: 'Kroppen kan få for lite energi til all treningen. Snakk med coach, lege eller ernæringsfysiolog. Det er vanlig og kan fikses.',
      },
      coach: 'Tegn på lav energitilgjengelighet. Snakk om mat uten fokus på vekt, og vurder å redusere belastningen.' },
  ];
  // Enkeltsvar som alltid skal løftes fram, uansett resten av området.
  const PROFILE_FLAGS = [
    ['energi.spisemindre', 1, 'Prøver å spise mindre for å endre vekt eller utseende'],
    ['hormon.mens', 2, 'Mensen har stoppet i 3 måneder eller mer'],
    ['hormon.vekttap', 2, 'Har gått ned i vekt uten å ville det'],
    ['kropp.vondt', 2, 'Har mye vondt når hen trener'],
    ['hode.snakke', 2, 'Har ingen å snakke med når noe er vanskelig'],
    ['energi.formen', 2, 'Formen er mye dårligere selv om treningen er som før'],
  ];
  // Toppspørsmålene vises bare for den som svarer best på minst to av de vanlige formspørsmålene og ikke dårligst på noen.
  function eliteOpen(answers) {
    const v = ['form.jogg', 'form.trapp', 'form.jevnt', 'form.bein'].map((k) => (answers || {})[k]).filter((x) => x != null);
    return v.filter((x) => x === 0).length >= 2 && !v.includes(2);
  }
  // Rask kartlegging: ett kjernespørsmål per område (to for grunnform), ett per skjerm. Resten kan utdypes senere.
  function profileQuick(sex) {
    return ['energi.sliten', 'hode.stress', 'kropp.vondt', sex === 'kvinne' ? 'hormon.mens' : 'hormon.vekttap', 'form.jogg', 'form.jevnt', 'sovn.timer', 'mage.maltid'];
  }
  function profileQuestions(domain, sex, answers) {
    return domain.qs.filter((q) => (!q.who || q.who === sex) && (!q.elite || (answers !== undefined && eliteOpen(answers))));
  }
  // Tallsvar (num) gjøres om til samme skala som valgene: 0 = best, 2 = verst.
  // high: jo mer, jo bedre (v >= cut[0] gir 0, v >= cut[1] gir 1). Ellers: v <= cut[0] gir 0, v <= cut[1] gir 1.
  function profileQuestion(k) {
    const [d, id] = String(k).split('.');
    const dom = PROFILE.find((x) => x.id === d);
    return dom ? dom.qs.find((x) => x.id === id) || null : null;
  }
  // Tall skrevet med egne ord («200», «ca. 75 min»): første tall i teksten, ellers null.
  function ownNum(text) {
    const m = /(\d+(?:[.,]\d+)?)/.exec(String(text || ''));
    if (!m) return null;
    const x = Number(m[1].replace(',', '.'));
    return Number.isFinite(x) && x >= 0 ? x : null;
  }
  function profileNumIndex(q, v) {
    const n = q && q.num; const x = Number(v);
    if (!n || !Number.isFinite(x)) return null;
    if (n.high) return x >= n.cut[0] ? 0 : x >= n.cut[1] ? 1 : 2;
    return x <= n.cut[0] ? 0 : x <= n.cut[1] ? 1 : 2;
  }
  // Svarene som tekst, til coachen og AI: tall med enhet og egne svar skrevet med egne ord.
  function profileDetails(answers, raw, own, opts) {
    const a = answers || {}; const r = raw || {}; const o = own || {};
    const sex = (opts && opts.sex) || null;
    const out = [];
    for (const dom of PROFILE) {
      for (const q of profileQuestions(dom, sex, a)) {
        const k = dom.id + '.' + q.id;
        let text = null; let mine = false;
        if (typeof o[k] === 'string' && o[k].trim()) { text = o[k].trim().slice(0, 300); mine = true; }
        else if (q.num && Number.isFinite(Number(r[k]))) text = String(r[k]).replace('.', ',') + ' ' + q.num.unit;
        else if (a[k] != null && q.opts[a[k]] != null) text = q.opts[a[k]];
        if (text) out.push({ key: k, domain: dom.id, area: dom.label, q: q.q, a: text, own: mine });
      }
    }
    return out;
  }
  function profileSummary(answers, opts) {
    const a = answers || {};
    const sex = (opts && opts.sex) || null;
    const flags = [];
    for (const [key, min, text] of PROFILE_FLAGS) {
      const [d, q] = key.split('.');
      const dom = PROFILE.find((x) => x.id === d);
      const qq = dom && dom.qs.find((x) => x.id === q);
      const v = a[key];
      if (!qq || v == null) continue;
      const s = (qq.score || [0, 1, 2])[v];
      if (s != null && s >= min) flags.push({ domain: d, text });
    }
    // Med opts.sessions regnes grunnformnivået ut her (svar, tallsvar og logg). opts.fitness kan sendes ferdig utregnet.
    let fit = (opts && opts.fitness) || null;
    if (!fit && opts && opts.sessions) { try { fit = baseFitness({ profileAnswers: a, profileRaw: opts.raw, profileOwn: opts.own, sessions: opts.sessions }, opts.ref || dayKey(new Date())); } catch (e) { fit = null; } }
    const domains = PROFILE.map((dom) => {
      let sum = 0; let max = 0; let n = 0;
      for (const q of profileQuestions(dom, sex)) {
        const v = a[dom.id + '.' + q.id];
        if (v == null) continue;
        const s = (q.score || [0, 1, 2])[v];
        if (s == null) continue;
        sum += s; max += 2; n++;
      }
      const pct = max ? sum / max : null;
      let level = pct == null ? null : pct < 0.3 ? 'ok' : pct < 0.55 ? 'gul' : 'rod';
      let tip = level ? dom.tips[level] : null;
      // Grunnform: samme vurdering som grunnformnivået (svar og treningslogg sammen), så fargen og nivået aldri sier imot hverandre.
      // Lav grunnform er ikke et helsevarsel, så den blir gul med rådet for å bygge seg opp.
      if (dom.id === 'form' && fit && fit.level) {
        level = { topp: 'ok', god: 'ok', middels: 'gul', lav: 'gul' }[fit.level];
        tip = dom.tips[fit.level === 'lav' ? 'rod' : level];
      }
      if (flags.some((f) => f.domain === dom.id)) { level = 'rod'; tip = dom.tips.rod; }
      return { id: dom.id, label: dom.label, area: dom.area, level, score: pct == null ? null : Math.round(100 - pct * 100), answered: n,
        tip, coach: dom.coach, fitness: dom.id === 'form' ? fit : undefined };
    });
    const answered = domains.reduce((s, d) => s + d.answered, 0);
    return { domains, flags, answered, attention: domains.filter((d) => d.level === 'rod').length };
  }

  const CYCLE_SYMPTOMS = [['kramper', 'Kramper'], ['hodepine', 'Hodepine'], ['oppblast', 'Oppblåst'], ['brystomhet', 'Ømme bryster'], ['lavenergi', 'Lite energi'], ['hoyenergi', 'Mye energi'], ['humor', 'Humørsvingninger'], ['sovn', 'Dårlig søvn'], ['sug', 'Søtsug'], ['hud', 'Uren hud']];

  // Status for hver dag mellom from og to: logget mens, forventet mens, eggløsningsvindu. Til syklus-kalenderen.
  function cycleDays(periods, from, to, today, opts) {
    const c = cycleInfo(periods, today, opts);
    const out = {};
    const list = (periods || []).filter((x) => x && x.start);
    for (let d = from; d <= to; d = addDays(d, 1)) {
      let st = null;
      for (const p of list) {
        const end = p.end || (p.start <= today ? addDays(p.start, (c ? c.periodLen : 5) - 1) : p.start);
        if (d >= p.start && d <= (end > today && !p.end ? today : end)) { st = 'mens'; break; }
      }
      if (!st && c && d > today) {
        // Forventede sykluser fremover, fra siste kjente start.
        const k = daysBetween(c.lastStart, d);
        const dayIn = (k % c.length) + 1;
        if (k >= 0 && dayIn <= c.periodLen && k >= c.length) st = 'mens-ventet';
        else if (k >= 0 && dayIn >= c.ovulationDay - 1 && dayIn <= c.ovulationDay + 1) st = 'egg-ventet';
      } else if (!st && c && d >= c.lastStart && d <= today) {
        const dayIn = daysBetween(c.lastStart, d) + 1;
        if (dayIn >= c.ovulationDay - 1 && dayIn <= c.ovulationDay + 1) st = 'egg';
      }
      out[d] = st;
    }
    return out;
  }

  // ---------- Koble til: nøkkeltall fra andre apper ----------
  // src: { health, whoop, strava, cycle, checkins } med data slik serveren og helseappen leverer dem.
  // Bare rådata som er nyttige for treningen. Appenes egne poeng (Whoop strain/recovery) brukes ikke.
  const METRICS = {
    hrv: { label: 'HRV', unit: 'ms' },
    rhr: { label: 'Hvilepuls', unit: 'bpm' },
    sleep: { label: 'Søvn', unit: 't' },
    deep: { label: 'Dyp søvn', unit: 't' },
    spo2: { label: 'Oksygenmetning', unit: '%' },
    skinTemp: { label: 'Hudtemperatur', unit: '°C' },
    resp: { label: 'Pustefrekvens', unit: '/min' },
    train7: { label: 'Trening siste 7 dager', unit: 'min' },
    km7: { label: 'Distanse siste 7 dager', unit: 'km' },
    last: { label: 'Siste økt', unit: '' },
    steps: { label: 'Skritt i dag', unit: '' },
    cycle: { label: 'Syklus', unit: '' },
    nextPeriod: { label: 'Neste mens', unit: '' },
  };
  const DEFAULT_METRICS = ['hrv', 'rhr', 'sleep', 'train7', 'last'];
  function defaultMetrics(cycleOn) { return cycleOn ? ['hrv', 'rhr', 'sleep', 'train7', 'cycle'] : DEFAULT_METRICS.slice(); }

  // Øktnavn fra Strava (sport_type) og Whoop (sport_name) → norsk navn og økttype i loggen.
  const APP_WORKOUTS = [
    [/^(run|running|virtualrun)$/, 'Løping', 'kondisjon'], [/^trailrun|trail running/, 'Terrengløp', 'kondisjon'],
    [/^(ride|cycling|virtualride|ebikeride|gravelride|mountainbikeride|mountain biking|spin)/, 'Sykling', 'kondisjon'],
    [/swim/, 'Svømming', 'kondisjon'], [/^(walk|walking)$/, 'Gåtur', 'restitusjon'], [/^(hike|hiking)/, 'Fottur', 'kondisjon'],
    [/row/, 'Roing', 'kondisjon'], [/nordicski|cross.?country/, 'Langrenn', 'kondisjon'], [/alpineski|skiing|snowboard/, 'Alpint', 'teknikk'],
    [/weight|strength|powerlift/, 'Styrketrening', 'styrke'], [/crossfit|functional|hiit|hyrox/, 'Funksjonell trening', 'kondisjon'],
    [/yoga|pilates|stretch/, 'Yoga og bevegelighet', 'restitusjon'], [/box|kickbox|martial|mma|jiu|wrestl|muay/, 'Kampsport', 'teknikk'],
    [/soccer|football|fotball/, 'Fotball', 'kamp'], [/tennis|padel|squash|badminton|pickleball/, 'Racketsport', 'teknikk'],
    [/golf/, 'Golf', 'teknikk'], [/^workout$/, 'Treningsøkt', 'kondisjon'], [/climb|boulder/, 'Klatring', 'styrke'], [/elliptical|stair/, 'Kondisjonsmaskin', 'kondisjon'],
  ];
  function appWorkout(type) {
    const t = String(type || '').toLowerCase().replace(/[-_]/g, ' ').trim();
    const tt = t.replace(/\s+/g, '');
    for (const [re, label, kind] of APP_WORKOUTS) if (re.test(tt) || re.test(t)) return { label, type: TYPES[kind] ? kind : 'kondisjon' };
    return { label: t ? t[0].toUpperCase() + t.slice(1) : 'Treningsøkt', type: 'kondisjon' };
  }

  function connectWorkouts(src) {
    // Én kilde per økt: Strava først (mest detaljer), så Whoop, så helseappen.
    const out = [];
    const seen = [];
    const add = (w, source) => {
      if (!w || !w.date || !(w.minutes > 0)) return;
      const t0 = w.start ? new Date(w.start).getTime() : null;
      if (seen.some((x) => x.date === w.date && Math.abs(x.minutes - w.minutes) <= Math.max(5, w.minutes * 0.15) && (t0 == null || x.t0 == null || Math.abs(x.t0 - t0) < 30 * 60e3))) return;
      seen.push({ date: w.date, minutes: w.minutes, t0 });
      out.push(Object.assign({ source }, w));
    };
    const named = (w) => { const a = appWorkout(w.type); return Object.assign({}, w, { type: a.label, kind: a.type }); };
    for (const w of (src.strava && src.strava.workouts) || []) add(named(w), 'Strava');
    for (const w of (src.whoop && src.whoop.workouts) || []) add(named(w), 'Whoop');
    for (const w of (src.health && src.health.workouts) || []) {
      const x = workoutToSession(w);
      if (x) add({ id: x.healthId, date: x.date, type: x.label, kind: x.type, minutes: x.minutes, km: x.km, kcal: x.kcal, start: w.startDate }, src.healthName || 'Helse');
    }
    return out.sort((a, b) => b.date.localeCompare(a.date));
  }

  function connectMetrics(src, today) {
    src = src || {};
    const out = {};
    const week = addDays(today, -6);
    const byDate = (list, k) => (list || []).filter((x) => x[k] != null && x.date).sort((a, b) => a.date.localeCompare(b.date));
    const fromList = (list, k, source, unit) => {
      const l = byDate(list, k).filter((x) => x.date >= addDays(today, -13));
      if (!l.length) return null;
      const last = l[l.length - 1];
      return { value: last[k], source, date: last.date, series: l.slice(-7).map((x) => x[k]) };
    };
    const ck = (k) => { const c = (src.checkins || []).filter((x) => x[k] != null && x.date >= addDays(today, -2)).sort((a, b) => b.date.localeCompare(a.date))[0]; return c ? { value: c[k], source: 'Innsjekk', date: c.date, series: [] } : null; };
    const H = src.health && src.health.date === today ? src.health : null;
    const hv = (k, source) => (H && H[k] != null ? { value: H[k], source, date: today, series: [] } : null);
    const hn = src.healthName || 'Helse';
    const W = src.whoop && !src.whoop.error ? src.whoop : null;
    out.hrv = (W && fromList(W.recovery, 'hrv', 'Whoop')) || hv('hrv', hn) || ck('hrv');
    out.rhr = (W && fromList(W.recovery, 'rhr', 'Whoop')) || hv('restingHr', hn) || ck('restingHr');
    out.sleep = (W && fromList(W.sleep, 'hours', 'Whoop')) || hv('sleepHours', hn) || ck('sleepHours');
    out.deep = W && fromList(W.sleep, 'deep', 'Whoop');
    if (out.deep) {
      const s = byDate(W.sleep, 'rem').pop();
      if (s && s.date === out.deep.date) out.deep.sub = `REM ${String(s.rem).replace('.', ',')} t`;
    }
    out.spo2 = (W && fromList(W.recovery, 'spo2', 'Whoop')) || hv('spo2', hn);
    out.skinTemp = W && fromList(W.recovery, 'skinTemp', 'Whoop');
    out.resp = (W && fromList(W.sleep, 'resp', 'Whoop')) || hv('respRate', hn);
    out.steps = hv('steps', hn);
    const wk = connectWorkouts(src).filter((w) => w.date >= week && w.date <= today);
    if (wk.length) {
      const srcs = [...new Set(wk.map((w) => w.source))].join(' · ');
      const days = Array.from({ length: 7 }, (_, i) => addDays(week, i));
      out.train7 = { value: wk.reduce((a, w) => a + w.minutes, 0), source: srcs, series: days.map((d) => wk.filter((w) => w.date === d).reduce((a, w) => a + w.minutes, 0)), sub: `${wk.length} ${wk.length === 1 ? 'økt' : 'økter'}` };
      const km = wk.filter((w) => w.km > 0);
      if (km.length) out.km7 = { value: Math.round(km.reduce((a, w) => a + w.km, 0) * 10) / 10, source: [...new Set(km.map((w) => w.source))].join(' · '), series: days.map((d) => km.filter((w) => w.date === d).reduce((a, w) => a + w.km, 0)) };
    }
    const lw = connectWorkouts(src)[0];
    if (lw) out.last = { value: lw.type, source: lw.source, date: lw.date, sub: [lw.minutes + ' min', lw.km ? String(lw.km).replace('.', ',') + ' km' : '', lw.avgHr ? lw.avgHr + ' bpm' : ''].filter(Boolean).join(' · ') };
    if (src.cycle) {
      out.cycle = { value: 'Dag ' + src.cycle.day, source: src.cycleSource || 'Syklus', sub: src.cycle.label };
      out.nextPeriod = { value: src.cycle.daysToNext > 0 ? `om ${src.cycle.daysToNext} d` : src.cycle.daysToNext === 0 ? 'i dag' : `${-src.cycle.daysToNext} d sen`, source: src.cycleSource || 'Syklus', sub: src.cycle.nextStart };
    }
    for (const k of Object.keys(out)) if (!out[k]) delete out[k];
    return out;
  }

  function pickMetrics(chosen, cycleOn) {
    const ok = (k) => METRICS[k] && (cycleOn || (k !== 'cycle' && k !== 'nextPeriod'));
    const list = (Array.isArray(chosen) ? chosen : defaultMetrics(cycleOn)).filter(ok);
    return [...new Set(list)].slice(0, 5);
  }


  // ---------- Helhetsvurdering ----------
  // Ser på alt som er logget de siste 7 dagene og gir én vurdering og ett råd per markør:
  // energi (energiomsetning), makro, mikro, fordøyelse, søvn og treningsbelastning mot restitusjon.
  // input: { state, today, needs (energyNeeds), cycle (cycleInfo eller null) }.
  // Terskler: energi ±10 % av behovet er balanse, under 80 % er lavt (risiko for lav energitilgjengelighet, RED-S, IOC 2023).
  // Mikronæring: under 70 % av dagsbehovet i snitt regnes som lavt (NNR 2023). Fiber 25–35 g. Søvn 7–9 t.
  // Belastning: ACWR og dagsform sammen. Dårlig restitusjon (dagsform under 55, HRV 10 % under snittet eller søvn under 6,5 t)
  // og stigende belastning gir «senk». God restitusjon og lav belastning gir «øk».
  const MARKERS = {
    energi: 'Energi og forbrenning', makro: 'Makronæring', mikro: 'Vitaminer og mineraler',
    fordoyelse: 'Fordøyelse', sovn: 'Søvn og restitusjon', belastning: 'Treningsbelastning',
  };
  const fmt1 = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  const IRON_FOODS = 'rødt kjøtt, leverpostei, bønner, linser, grønne bladgrønnsaker og jernberiket gryn';
  const CA_FOODS = 'melk, yoghurt, ost, tofu, mandler og grønnkål';
  const MICRO_FOODS = {
    fe: IRON_FOODS, ca: CA_FOODS, vitD: 'fet fisk, tran, egg og D-vitaminberiket melk', folate: 'grønne grønnsaker, bønner og fullkorn',
    b12: 'fisk, kjøtt, egg og meieriprodukter', vitC: 'paprika, kiwi, appelsin, bær og brokkoli', mg: 'nøtter, frø, fullkorn og bønner',
    k: 'poteter, banan, bønner og grønnsaker', zn: 'kjøtt, skalldyr, frø og fullkorn', se: 'fisk, egg og paranøtter', i: 'melk, yoghurt, hvit fisk og egg',
    vitA: 'gulrot, søtpotet, lever og grønne grønnsaker', vitE: 'nøtter, frø og planteoljer', b1: 'fullkorn, svinekjøtt og bønner',
    b2: 'melk, egg og kjøtt', b6: 'fisk, kylling, poteter og banan', b3: 'kjøtt, fisk og fullkorn', p: 'meieri, fisk og fullkorn', cu: 'nøtter, frø og fullkorn',
  };

  function assessAthlete(input) {
    input = input || {};
    const st = input.state || {};
    const today = input.today || dayKey(new Date());
    const needs = input.needs || null;
    const cycle = input.cycle || null;
    const athlete = st.athlete || {};
    const female = athlete.sex === 'kvinne';
    const from = addDays(today, -6);
    const out = [];
    const add = (k, status, verdict, tip, data) => out.push({ k, label: MARKERS[k], status, verdict, tip: [].concat(tip).map((x) => T(x)).join(' '), data: data || {} });

    // Kost: bare dager med noe logget, siste 7 dager (i dag tas med hvis det er logget minst 2 måltider).
    const foods = (st.foods || []).filter((f) => f.date >= from && f.date <= today);
    const byDay = {};
    for (const f of foods) (byDay[f.date] = byDay[f.date] || []).push(f);
    const days = Object.keys(byDay).filter((d) => d !== today || new Set(byDay[d].map((f) => f.meal)).size >= 2 || byDay[d].length >= 4);
    const nDays = days.length;
    const avg = {}, cover = {};
    for (const d of days) {
      const t = foodTotals(byDay[d]);
      for (const k of Object.keys(t.sum)) avg[k] = (avg[k] || 0) + t.sum[k] / nDays;
      for (const k of Object.keys(t.has)) cover[k] = (cover[k] || 0) + t.has[k] / t.count / nDays;
    }
    const enoughFood = nDays >= 3;
    const w = Number(needs && needs.kcal) > 0 ? needs : null;
    const weight = (() => { const c = (st.checkins || []).filter((x) => Number(x.bodyMassKg) > 0).sort((a, b) => b.date.localeCompare(a.date))[0]; return c ? Number(c.bodyMassKg) : Number(athlete.weightKg) || null; })();

    // 1. Energi
    if (!enoughFood || !w) {
      add('energi', 'unknown', 'For lite data', !w ? 'Legg inn vekt, høyde og fødselsår under Profil og plan, så regner appen ut energibehovet ditt.' : `Logg maten i minst 3 dager for en vurdering (${nDays} av 3 nå).`, { days: nDays });
    } else {
      const ratio = avg.kcal / w.kcal;
      const pct = Math.round(ratio * 100);
      const d = { intake: Math.round(avg.kcal), need: w.kcal, pct, days: nDays };
      if (ratio < 0.8) add('energi', 'bad', 'For lite energi', [`Du spiser i snitt ${d.intake} kcal, ${100 - pct} % under behovet (${w.kcal} kcal). Over tid gir det lav energitilgjengelighet: dårligere restitusjon, svekket immunforsvar og svakere skjelett.`, female ? 'Syklusen kan også bli uregelmessig.' : '', 'Legg til et ekstra måltid eller større porsjoner, særlig rundt trening.'].filter(Boolean), d);
      else if (ratio < 0.9) add('energi', 'warn', 'Litt lavt', `Du spiser i snitt ${d.intake} kcal, ca. ${100 - pct} % under behovet (${w.kcal} kcal). Greit i en kort, planlagt periode med mål om kroppssammensetning eller vektklasse, ellers bør du spise litt mer på treningsdager.`, d);
      else if (ratio <= 1.1) add('energi', 'good', 'I balanse', `Inntaket (${d.intake} kcal) passer behovet ditt (${w.kcal} kcal). Fortsett slik, og spis litt mer de dagene du trener mest.`, d);
      else add('energi', 'warn', 'Over behovet', `Du spiser i snitt ${d.intake} kcal, ${pct - 100} % over behovet (${w.kcal} kcal). Bra hvis målet er å bygge muskler, ellers kan du redusere energitette mellommåltider.`, d);
    }

    // 2. Makro: protein og karbohydrater per kg
    if (!enoughFood || !w || !weight) {
      add('makro', 'unknown', 'For lite data', 'Logg maten i minst 3 dager og legg inn vekten for å se protein og karbohydrater per kilo.', { days: nDays });
    } else {
      const pk = (avg.prot || 0) / weight, ck = (avg.carb || 0) / weight;
      const d = { protPerKg: Math.round(pk * 10) / 10, protNeed: w.protPerKg, carbPerKg: Math.round(ck * 10) / 10, carbNeed: w.carbPerKg, fatPct: avg.kcal ? Math.round((avg.fat || 0) * 9 / avg.kcal * 100) : null };
      const tips = [];
      let status = 'good';
      if (pk < w.protPerKg * 0.85) { status = 'warn'; tips.push(`Protein ${fmt1(pk)} g/kg, målet er ${fmt1(w.protPerKg)} g/kg. Ha en proteinkilde i hvert måltid (egg, fisk, kylling, kesam, bønner), ca. 20–40 g om gangen.`); }
      if (ck < w.carbPerKg * 0.75) { status = 'warn'; tips.push(`Karbohydrater ${fmt1(ck)} g/kg, behovet er ca. ${fmt1(w.carbPerKg)} g/kg for treningen din. Spis mer gryn, brød, ris, pasta, poteter eller frukt, særlig før og etter harde økter.`); }
      if (d.fatPct != null && d.fatPct < 20) { status = 'warn'; tips.push(`Fett gir bare ${d.fatPct} % av energien. Minst 20 % trengs for hormoner og fettløselige vitaminer.`); }
      if (tips.length >= 2) status = 'bad';
      add('makro', status, status === 'good' ? 'Optimal' : 'Mangler', tips.length ? tips : `Protein ${fmt1(pk)} g/kg og karbohydrater ${fmt1(ck)} g/kg passer treningen og målet ditt.`, d);
    }

    // 3. Mikro: det som er lavest mot dagsbehovet. Kvinner med mens: jern 15 mg (NNR 2023).
    if (!enoughFood) {
      add('mikro', 'unknown', 'For lite data', `Logg maten i minst 3 dager for å se vitaminer og mineraler (${nDays} av 3 nå).`, { days: nDays });
    } else {
      const refOf = (n) => (n.k === 'fe' && female ? 15 : n.ref);
      const isMicro = (n) => n.ref && (n.group === 'vitamin' || n.group === 'mineral');
      const low = NUTRIENTS.filter((n) => isMicro(n) && (cover[n.k] || 0) >= 0.5)
        .map((n) => ({ k: n.k, label: n.label, unit: n.unit, v: avg[n.k] || 0, ref: refOf(n), pct: Math.round((avg[n.k] || 0) / refOf(n) * 100) }))
        .filter((x) => x.pct < 70).sort((a, b) => a.pct - b.pct);
      const d = { low: low.slice(0, 5).map((x) => ({ k: x.k, label: x.label, pct: x.pct })), missingData: NUTRIENTS.filter((n) => isMicro(n) && (cover[n.k] || 0) < 0.5).map((n) => n.k) };
      const tips = [];
      const fe = low.find((x) => x.k === 'fe'), ca = low.find((x) => x.k === 'ca');
      const cyclePhase = cycle && (cycle.phase === 'mens' || cycle.phase === 'luteal' || cycle.phase === 'sen');
      if (cycle && (fe || ca) && cyclePhase) {
        const now = cycle.phase === 'mens' ? 'Du har mens' : 'Mensen nærmer seg';
        if (fe && ca) tips.push(`${now}, og du får i deg lite jern (${fmt1(fe.v)} av ${fe.ref} mg) og lite kalsium (${Math.round(ca.v)} av ${ca.ref} mg).`);
        else if (fe) tips.push(`${now}, og du får i deg lite jern (${fmt1(fe.v)} av ${fe.ref} mg).`);
        else tips.push(`${now}, og du får i deg lite kalsium (${Math.round(ca.v)} av ${ca.ref} mg).`);
        tips.push('Blodtapet øker jernbehovet, og nok kalsium kan dempe PMS-plager.');
        if (fe) tips.push(`Jern: ${IRON_FOODS}.`);
        if (ca) tips.push(`Kalsium: ${CA_FOODS}.`);
        if (fe) tips.push('Ta vitamin C (f.eks. appelsin eller paprika) til jernrike måltider, og drikk ikke kaffe eller te til maten.');
      } else if (fe && female) {
        tips.push(`Jern ${fmt1(fe.v)} av ${fe.ref} mg. Kvinner som trener mye har økt risiko for jernmangel. Spis mer ${IRON_FOODS}, gjerne med vitamin C til.`);
      }
      for (const x of low) {
        if (tips.length >= 3) break;
        if ((x.k === 'fe' && (female || cyclePhase)) || (x.k === 'ca' && cycle && cyclePhase)) continue;
        tips.push(`${x.label}: ${x.pct} % av behovet. Kilder: ${MICRO_FOODS[x.k] || 'variert kost'}.`);
      }
      const status = !low.length ? 'good' : low.length >= 4 || low[0].pct < 40 ? 'bad' : 'warn';
      add('mikro', status, !low.length ? 'Dekket' : `${low.length} lave`, tips.length ? tips : 'Vitaminer og mineraler med data er dekket. Variert kost med grønnsaker, frukt, fullkorn og fisk holder det slik.', d);
    }

    // 4. Fordøyelse: fiber, andel ultraprosessert mat og magefølelse fra innsjekken.
    const digests = (st.checkins || []).filter((c) => c.date >= from && c.date <= today && Number(c.digestion) > 0).map((c) => Number(c.digestion));
    const dig = digests.length ? digests.reduce((a, b) => a + b, 0) / digests.length : null;
    if (!enoughFood && dig == null) {
      add('fordoyelse', 'unknown', 'For lite data', 'Logg maten i noen dager, og svar på spørsmålet om magen i innsjekken.', { days: nDays });
    } else {
      const fiber = enoughFood && (cover.fiber || 0) >= 0.5 ? avg.fiber || 0 : null;
      const upf = foods.length ? foods.filter((f) => f.proc && (f.proc.nova === 4 || (f.proc.add && f.proc.add.length) || f.proc.oils || f.proc.hydro)).length / foods.length : null;
      const d = { fiber: fiber == null ? null : Math.round(fiber), upfPct: upf == null ? null : Math.round(upf * 100), stomach: dig == null ? null : Math.round(dig * 10) / 10 };
      const tips = [];
      let score = 0;
      if (dig != null && dig < 3) { score += 2; tips.push(`Magen har kjentes dårlig de siste dagene (${fmt1(dig)} av 5). Spis roligere, unngå store, fete måltider rett før trening, og se om noen matvarer går igjen på de dårlige dagene.`); }
      if (fiber != null && fiber < 25) { score += 1; tips.push(`Fiber ${Math.round(fiber)} g om dagen, målet er 25–35 g. Øk gradvis med havregryn, grovt brød, bønner, grønnsaker og bær, og drikk nok vann.`); }
      if (upf != null && upf > 0.3 && foods.length >= 8) { score += 1; tips.push(`${d.upfPct} % av det du logger er ultraprosessert eller har ugunstige tilsetningsstoffer. Bytt noe av det ut med mindre bearbeidet mat.`); }
      if (fiber != null && fiber > 45) tips.push('Svært mye fiber kan gi luft og uro i magen før trening. Spis mindre fiber de siste timene før harde økter.');
      add('fordoyelse', score >= 2 ? 'bad' : score === 1 ? 'warn' : 'good', score ? 'Kan bli bedre' : 'Bra', tips.length ? tips : 'Nok fiber og lite ultraprosessert mat. Det gir en god tarmflora og jevn energi.', d);
    }

    // 5. Søvn og restitusjon
    const cks = (st.checkins || []).filter((c) => c.date >= from && c.date <= today);
    const sl = cks.filter((c) => Number(c.sleepHours) > 0).map((c) => Number(c.sleepHours));
    const sleep = sl.length ? sl.reduce((a, b) => a + b, 0) / sl.length : null;
    const hrvAll = (st.checkins || []).filter((c) => c.date >= addDays(today, -27) && Number(c.hrv) > 0).sort((a, b) => a.date.localeCompare(b.date));
    const hrvBase = hrvAll.length >= 7 ? hrvAll.slice(0, -3).reduce((a, c) => a + Number(c.hrv), 0) / (hrvAll.length - 3) : null;
    const hrvNow = hrvAll.length >= 7 ? hrvAll.slice(-3).reduce((a, c) => a + Number(c.hrv), 0) / 3 : null;
    const hrvDrop = hrvBase && hrvNow ? (hrvNow - hrvBase) / hrvBase : null;
    const S = computeState(st, today);
    const ready = S.readiness ? S.readiness.score : null;
    if (sleep == null && hrvDrop == null && ready == null) {
      add('sovn', 'unknown', 'For lite data', 'Gjør innsjekken noen morgener, eller koble til Apple Helse eller Whoop, så vurderes søvnen og restitusjonen.', {});
    } else {
      const d = { sleep: sleep == null ? null : Math.round(sleep * 10) / 10, nights: sl.length, hrvChangePct: hrvDrop == null ? null : Math.round(hrvDrop * 100), readiness: ready };
      const tips = [];
      let score = 0;
      if (sleep != null && sleep < 6.5) { score += 2; tips.push(`Du sover i snitt ${fmt1(sleep)} t. Under 7 t svekker restitusjon, styrke og reaksjonstid, og øker skaderisikoen. Prøv å legge deg 30–45 min tidligere.`); }
      else if (sleep != null && sleep < 7) { score += 1; tips.push(`Du sover i snitt ${fmt1(sleep)} t. Utøvere trenger ofte 8 t eller mer. Faste tider og mørkt, kjølig soverom hjelper.`); }
      if (hrvDrop != null && hrvDrop <= -0.1) { score += 1; tips.push(`HRV er ${Math.round(-hrvDrop * 100)} % under snittet ditt de siste dagene. Det tyder på at kroppen ikke har hentet seg helt inn.`); }
      if (ready != null && ready < 55) { score += 1; tips.push(`Dagsformen er ${ready}/100 i dag.`); }
      if (female && cycle && cycle.phase === 'luteal' && hrvDrop != null && hrvDrop < 0) tips.push('I lutealfasen er litt lavere HRV og høyere hvilepuls normalt.');
      add('sovn', score >= 2 ? 'bad' : score === 1 ? 'warn' : 'good', score >= 2 ? 'Svak' : score ? 'Ok' : 'God', tips.length ? tips : sleep != null ? `Søvnen (${fmt1(sleep)} t i snitt) og restitusjonen ser bra ut.` : 'Restitusjonen ser bra ut.', d);
    }

    // 6. Treningsbelastning mot restitusjon
    const ratio = S.load.ratio;
    const poorRec = (ready != null && ready < 55) || (hrvDrop != null && hrvDrop <= -0.1) || (sleep != null && sleep < 6.5) || (S.maxPain != null && S.maxPain >= 4);
    const goodRec = !poorRec && ((ready != null && ready >= 70) || (sleep != null && sleep >= 7.5) || (hrvDrop != null && hrvDrop >= 0));
    const wk = (st.sessions || []).filter((x) => x.date >= from && x.date <= today);
    const weekMin = wk.reduce((a, x) => a + (Number(x.minutes) || 0), 0);
    const d6 = { acwr: ratio, zone: S.load.zone, weekLoad: S.monotony.weekLoad, weekMin, sessions: wk.length, recovery: poorRec ? 'svak' : goodRec ? 'god' : 'middels' };
    if (!(st.sessions || []).length) {
      add('belastning', 'unknown', 'For lite data', 'Logg øktene med tid og RPE, så vurderer appen om du bør øke eller senke belastningen.', d6);
    } else if ((ratio != null && ratio > 1.5) || (poorRec && ratio != null && ratio > 1.2) || (poorRec && ratio == null && weekMin > 0 && S.maxPain >= 4)) {
      add('belastning', 'bad', 'Senk', [ratio != null ? `Belastningen har økt raskt (ACWR ${fmt1(ratio)}).` : '', poorRec ? 'Restitusjonen er svak.' : '', 'Senk volumet med 20–30 % de neste dagene, og bytt en hard økt med rolig trening eller hvile.'].filter(Boolean), d6);
    } else if (poorRec) {
      add('belastning', 'warn', 'Senk litt', ['Restitusjonen er svak.', 'Hold belastningen nede i dag og i morgen: kortere økter eller lavere intensitet, til søvn og dagsform er tilbake.'], d6);
    } else if (ratio != null && ratio < 0.8 && goodRec) {
      add('belastning', 'warn', 'Øk', `Belastningen er lav (ACWR ${fmt1(ratio)}) og du er godt restituert. Du tåler å øke, men maks ca. 10 % mer per uke.`, d6);
    } else if (ratio != null && ratio > 1.3) {
      add('belastning', 'warn', 'Hold igjen', `ACWR ${fmt1(ratio)}: belastningen øker raskt. Hold neste uke på samme nivå før du øker videre.`, d6);
    } else {
      add('belastning', 'good', 'Optimal', ratio != null ? [`ACWR ${fmt1(ratio)} og restitusjonen henger med.`, 'Fortsett som nå, med en lettere uke hver 3.–4. uke.'] : [`${wk.length} økter og ${weekMin} min siste 7 dager.`, 'Belastningen ser fornuftig ut. ACWR vises når du har 3 uker med økter.'], d6);
    }

    // Kompakt sammendrag for AI-coachen (ingen navn eller brukernavn).
    const age = Number(athlete.birthYear) > 1900 ? Number(today.slice(0, 4)) - Number(athlete.birthYear) : null;
    const summary = {
      date: today, sex: athlete.sex || null, age, weightKg: weight, sport: needs ? needs.sport : null, goal: needs ? needs.goal : null,
      needs: w ? { kcal: w.kcal, prot: w.prot, carb: w.carb, fat: w.fat } : null,
      // Behov dag for dag denne uken, ut fra loggede og planlagte økter (weekEnergy).
      energyWeek: input.week ? { avg: input.week.avg, lowEnergySigns: !!(input.week.need && input.week.need.lowEA), activityPal: input.week.need ? input.week.need.pal : null,
        days: input.week.days.map((d) => ({ date: d.date, sessions: d.sessions, minutes: d.minutes, planned: d.planned, kcal: d.kcal, carb: d.carb, prot: d.prot, fat: d.fat })) } : null,
      foodDays: nDays,
      intake: enoughFood ? Object.fromEntries(['kcal', 'prot', 'carb', 'fat', 'fiber', 'sugar', 'sat', 'salt'].filter((k) => avg[k] != null).map((k) => [k, Math.round(avg[k])])) : null,
      microPct: enoughFood ? Object.fromEntries(NUTRIENTS.filter((n) => n.ref && n.group !== 'makro' && (cover[n.k] || 0) >= 0.5).map((n) => [n.k, Math.round((avg[n.k] || 0) / (n.k === 'fe' && female ? 15 : n.ref) * 100)])) : null,
      cycle: cycle ? { day: cycle.day, phase: cycle.phase, daysToNext: cycle.daysToNext } : null,
      injuries: (S.activeInjuries || []).map((i) => i.area).slice(0, 5),
      // Fra kartleggingen: hva planen skal ta hensyn til (tidligere skader, svake områder, utholdenhet).
      planFocus: (() => { const L = focusList(st.profile && st.profile.focus); return L.length ? L.map((f) => ({ kind: f.kind, area: f.name })) : null; })(),
      markers: out.map((m) => ({ k: m.k, status: m.status, verdict: m.verdict, data: m.data })),
    };
    return { markers: out, summary, days: nDays };
  }

  return {
    TYPES, SPORTS, KINDS, POPULAR_SPORTS, GOALS, GOAL_INFO, sportOf, goalOf, searchSports, athleteType, TESTS, TEST_CATS, PHASES,
    dayKey, addDays, dayRange, daysBetween,
    sessionLoad, estimateMinutes, weightPlan, signals, signalTips, patterns, trainingAdvice, weekStructure, dayDecision, rpeZone, fuelAround, illnessOn, planConflicts, normalPortion, suggestServings, migratePortions, sleepNeed, holistic, energyGap, longAdvice, loadTargetText, loadTargetShort, loadNowText, phaseWeek, sportSessions, PHASE_MIX, WS_KINDS, WS_EVENTS, EV_KINDS, EV_PRIO, EV_PHASE, roundPhase, roundCfg, ROUND_PRESETS, regionProgress, bodyDemands, bodyBalance, BODY_TIP, BODY_NAME, SPORT_DEMANDS, FOCUS_WEAK, FOCUS_END, FOCUS_END_NAME, FOCUS_INJ, FOCUS_KIND, profileFocus, focusList, parentGuide,  sessionRegions, sessionStimulus, exerciseStimulus, dayFuel, patternContrib, patternPopulation, populationText, parseProgram, scheduleProgram, dailyLoads, ewma, zoneOf, acwr, monotony,
    readiness, traffic, weightStatus, recommendations,
    computeState, formScore, FORM_WEIGHTS, testSeries, testDelta, makeDemo,
    sleepHoursFrom, averageFrom, latestFrom, workoutToSession, pendingWorkouts,
    MARKERS, assessAthlete,
    CYCLE_PHASES, CYCLE_GUIDE, CYCLE_SYMPTOMS, MENO_STAGES, MENO_GUIDE, MENO_SYMPTOMS, MENO_SYMPTOM_TIPS, menoTips, menoSummary, cycleInfo, cycleDays, PROFILE, profileQuestions, profileQuick, eliteOpen, cnsLoad, cnsLevel, ownNum, profileQuestion, profileNumIndex, profileDetails, profileSummary, appWorkout, METRICS, defaultMetrics, pickMetrics, connectMetrics, connectWorkouts,
    NUTRIENTS, MEALS, mealFor, foodAmount, foodTotals, foodTargets, foodInsights, processingInsight, ACTIVITY, energyNeeds, weekEnergy, baseFitness, intakeReminder, lowEnergySigns, ingredientGrams, dishNutrition,
    HR_ZONES, maxHrOf, hrZone, parseHrMeasurement, hexToBytes, hrSummary, hrDownsample,
    AMOUNT_UNITS, unitKey, unitsFor, unitGrams, parseAmount, gramsAs, amountText, qtyText,
  };
});
