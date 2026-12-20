// GENERERT FIL. Rediger delene i app/src/ og kjør «npm run build».
(function () {
  'use strict';

  const PC = window.PC;
  const LOCAL_KEY = 'performance-coach.v2';
  const OLD_KEY = 'performance-coach.v1';
  const TOKEN_KEY = 'pc.token';
  const ME_KEY = 'pc.me';
  const KEEP_KEY = 'pc.keepPref';      // valget «Hold meg innlogget»
  const REMEMBER_KEY = 'pc.rememberUser'; // brukernavnet ved «Husk meg»
  const OWNER_KEY = 'pc.owner';
  const DEMO_KEY = 'pc.demo';
  const HEALTH_KEY = 'pc.health';
  const HEALTH_SKIP_KEY = 'pc.health.skip';
  const RPE_TEXT = ['Hvile', 'Svært lett', 'Lett', 'Moderat', 'Litt hard', 'Hard', 'Hard', 'Svært hard', 'Svært hard', 'Ekstremt hard', 'Maksimal'];
  const SCALES = {
    sleepQuality: { q: 'Hvordan sov du?', labels: ['Veldig dårlig', 'Dårlig', 'Ok', 'God', 'Veldig god'] },
    fatigue: { q: 'Hvordan er energien?', labels: ['Helt tom', 'Lav', 'Ok', 'Bra', 'Full gass'] },
    soreness: { q: 'Hvor støl er du?', labels: ['Veldig støl', 'Støl', 'Litt støl', 'Lite støl', 'Ingen støl'] },
    mood: { q: 'Hvordan er humøret?', labels: ['Veldig lavt', 'Lavt', 'Ok', 'Bra', 'Kjempebra'] },
    stress: { q: 'Hvor mye stress har du utenfor trening?', labels: ['Veldig mye', 'Mye', 'Litt', 'Lite', 'Ingen'] },
    digestion: { q: 'Hvordan er magen og fordøyelsen?', labels: ['Veldig dårlig', 'Dårlig', 'Ok', 'God', 'Veldig god'] },
  };
  const SESSION_TYPES = PC.TYPES;
  const TRAFFIC_TEXT = { grønn: 'Grønn', gul: 'Gul', rød: 'Rød', ukjent: 'Ingen data' };
  // Utøver: Hjem, Plan, Logg (midten), Oppfølging, Mer. Trener: Oppfølging, Plan, Mer. Moderator (admin) bytter mellom dem.
  // Fanen «innsjekk» heter Oppfølging: dagens innsjekk, chat med coach, mål, tester, vekt, syklus og tilkoblinger.
  // Mer er bare innstillinger: abonnement, profil, konto, språk og utseende.
  const ATHLETE_TABS = ['hjem', 'plan', 'okter', 'innsjekk', 'mer'];
  const FOLLOWER_TABS = ['start', 'hjem', 'plan', 'mer'];
  // Ikoner i SF Symbols-stil: kontur når fanen ikke er valgt, fylt når den er valgt.
  const ICONS = {
    hjem: ['<path d="M3.5 10.6 12 3.8l8.5 6.8V20a1 1 0 0 1-1 1H15v-6.2H9V21H4.5a1 1 0 0 1-1-1z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>',
      '<path d="M3.5 10.6 12 3.8l8.5 6.8V20a1 1 0 0 1-1 1H15v-6.2H9V21H4.5a1 1 0 0 1-1-1z" fill="currentColor"/>'],
    innsjekk: ['<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-4.6 3.6a.6.6 0 0 1-1-.5V17A2.5 2.5 0 0 1 4 14.5z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M12 13.2s-3.4-2-3.9-4.1c-.4-1.5.6-2.7 1.9-2.7.8 0 1.5.4 2 1.2.5-.8 1.2-1.2 2-1.2 1.3 0 2.3 1.2 1.9 2.7-.5 2.1-3.9 4.1-3.9 4.1z" fill="currentColor"/>',
      '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v9a2.5 2.5 0 0 1-2.5 2.5H10l-4.6 3.6a.6.6 0 0 1-1-.5V17A2.5 2.5 0 0 1 4 14.5z" fill="currentColor"/><path d="M12 13.2s-3.4-2-3.9-4.1c-.4-1.5.6-2.7 1.9-2.7.8 0 1.5.4 2 1.2.5-.8 1.2-1.2 2-1.2 1.3 0 2.3 1.2 1.9 2.7-.5 2.1-3.9 4.1-3.9 4.1z" fill="#fff"/>'],
    okter: ['<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>',
      '<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M12 7v10M7 12h10" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'],
    progresjon: ['<rect x="3.5" y="12" width="4" height="8" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="10" y="7.5" width="4" height="12.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="16.5" y="3.5" width="4" height="16.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.7"/>',
      '<rect x="3" y="11.5" width="5" height="9" rx="1.4" fill="currentColor"/><rect x="9.5" y="7" width="5" height="13.5" rx="1.4" fill="currentColor"/><rect x="16" y="3" width="5" height="17.5" rx="1.4" fill="currentColor"/>'],
    plan: ['<rect x="3.5" y="5" width="17" height="15.5" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 9.6h17M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><circle cx="8.2" cy="13.4" r="1.1" fill="currentColor"/><circle cx="12" cy="13.4" r="1.1" fill="currentColor"/><circle cx="15.8" cy="13.4" r="1.1" fill="currentColor"/><circle cx="8.2" cy="16.9" r="1.1" fill="currentColor"/><circle cx="12" cy="16.9" r="1.1" fill="currentColor"/>',
      '<path d="M3 8.2A3.2 3.2 0 0 1 6.2 5h11.6A3.2 3.2 0 0 1 21 8.2v1.4H3z" fill="currentColor"/><path d="M3 10.9h18v6.9a3.2 3.2 0 0 1-3.2 3.2H6.2A3.2 3.2 0 0 1 3 17.8z" fill="currentColor"/><path d="M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="8.2" cy="14.3" r="1.15" fill="#fff"/><circle cx="12" cy="14.3" r="1.15" fill="#fff"/><circle cx="15.8" cy="14.3" r="1.15" fill="#fff"/><circle cx="8.2" cy="17.7" r="1.15" fill="#fff"/>'],
    mer: ['<circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="7.8" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="16.2" cy="12" r="1.3" fill="currentColor"/>',
      '<circle cx="12" cy="12" r="10" fill="currentColor"/><circle cx="7.8" cy="12" r="1.4" fill="#fff"/><circle cx="12" cy="12" r="1.4" fill="#fff"/><circle cx="16.2" cy="12" r="1.4" fill="#fff"/>'],
  };
  const FLAME = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8.3 1c.4 2.2 3.9 4 3.9 8a4.2 4.2 0 0 1-8.4 0c0-1.6.8-2.8 1.7-3.6.1 1.2.6 2 1.4 2.4C6.6 5.6 7.4 3 8.3 1z"/></svg>';
  const BELL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-6 6v3.6L4.3 15.4A1 1 0 0 0 5.2 17h13.6a1 1 0 0 0 .9-1.6L18 12.6V9a6 6 0 0 0-6-6z"/><path d="M9.5 19a2.5 2.5 0 0 0 5 0"/></svg>';
  const HEART = '<svg class="hk" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.3s-7.8-4.6-9.3-9.6C1.6 7 4 4 7.2 4c2 0 3.6 1.1 4.8 2.9C13.2 5.1 14.8 4 16.8 4 20 4 22.4 7 21.3 10.7c-1.5 5-9.3 9.6-9.3 9.6z"/></svg>';
  // Egne symboler i stedet for emoji: tynne konturer i samme stil som fanelinjen. Farge fra currentColor.
  const GLYPH = {
    down: '<path d="m7 10 5 5 5-5"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15.5H5.5A1.5 1.5 0 0 0 4 21z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H13v15.5h5.5A1.5 1.5 0 0 1 20 21z"/>',
    bag: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.2"/><path d="M9 7.5V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17"/>',
    car: '<path d="M5 16.5V12l1.8-4.6A1.5 1.5 0 0 1 8.2 6.5h7.6a1.5 1.5 0 0 1 1.4.9L19 12v4.5z"/><path d="M5 12h14"/><circle cx="8" cy="16.5" r="1.8"/><circle cx="16" cy="16.5" r="1.8"/>',
    plane: '<path d="M10.5 13.5 3.5 11l1.5-1.5 7 1 4-4.5a1.8 1.8 0 0 1 2.5 2.5L14 12.5l1 7-1.5 1.5-2.5-7-3 3v2.5L6.5 21 5 18 2 16.5l1.5-1.5H6z"/>',
    party: '<path d="M5 20.5 9.5 7l7.5 7.5z"/><path d="M14 4.5l.6 1.4M19.5 10l-1.4.6M17 6.8l1.8-1.8M12.5 9.5c1.5-1.5 2.5-1.3 3 .3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    left: '<path d="M15 5l-7 7 7 7"/>', right: '<path d="M9 5l7 7-7 7"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    doc: '<path d="M6.5 3h7.5l4.5 4.5V20a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/><path d="M14 3v4.5h4.5M8.5 12h7M8.5 15.5h7M8.5 9h3"/>',
    chat: '<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4.5 19.5l1.3-4.2A7.5 7.5 0 1 1 20 11.5z"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M3.5 9.6h17M8 3v4M16 3v4"/>',
    week: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M3.5 9.6h17M8 3v4M16 3v4M8.5 15l2.3 2.2 4.7-4.7"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    trend: '<path d="M3.5 17.5l5.5-5.5 4 4 7.5-7.5"/><path d="M15 8.5h5.5V14"/>',
    scale: '<path d="M12 4v16M7 20h10M5 7h14"/><path d="M5 7l-2.5 6a2.5 2.5 0 0 0 5 0zM19 7l-2.5 6a2.5 2.5 0 0 0 5 0z"/>',
    camera: '<path d="M4 8.5a2 2 0 0 1 2-2h2.2l1.5-2h4.6l1.5 2H18a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.6" r="3.4"/>',
    plate: '<circle cx="13" cy="12.5" r="7"/><circle cx="13" cy="12.5" r="3.8"/><path d="M3 4v5.2a1.5 1.5 0 0 0 1.5 1.5v9.3M3 4v4.2M6 4v5.2a1.5 1.5 0 0 1-1.5 1.5M4.5 4v4.2"/>',
    paste: '<rect x="5.5" y="4.5" width="13" height="16" rx="2"/><path d="M9 4.5V3.6h6v.9M9 10h6M9 13.5h6M9 17h3.5"/>',
    swap: '<path d="M5 8.5h12.5M14.5 5.5l3 3-3 3M19 15.5H6.5M9.5 12.5l-3 3 3 3"/>',
    close: '<path d="M7 7l10 10M17 7L7 17"/>',
    image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M20.5 15.5l-4.5-4.5-8.5 8"/>',
    pattern: '<circle cx="6" cy="7" r="2.3"/><circle cx="18" cy="6" r="2.3"/><circle cx="12" cy="17.5" r="2.3"/><path d="M8.2 7.6l7.5-1.2M7.2 9l3.7 6.4M16.9 8.1l-3.8 7.3"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    users: '<circle cx="9" cy="8.5" r="3.3"/><path d="M3 19.5c.7-3.4 3.1-5.2 6-5.2s5.3 1.8 6 5.2"/><path d="M15.5 5.4a3.3 3.3 0 0 1 0 6.3M17.5 14.6c1.8.7 3 2.3 3.4 4.9"/>',
    adduser: '<circle cx="10" cy="8.5" r="3.6"/><path d="M3.5 20c.8-3.7 3.4-5.6 6.5-5.6 1.7 0 3.2.5 4.4 1.6"/><path d="M18.5 13.5v6M15.5 16.5h6"/>',
    ok: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.7 2.7 5.3-5.6"/>',
    battery: '<rect x="3" y="7.5" width="16" height="9" rx="2.3"/><path d="M21 10.5v3"/><path d="M6.5 10.5v3M9.5 10.5v3M12.5 10.5v3"/>',
    repeat: '<path d="M4.5 11V9.5A3.5 3.5 0 0 1 8 6h11.5M16.5 3l3 3-3 3"/><path d="M19.5 13v1.5A3.5 3.5 0 0 1 16 18H4.5M7.5 21l-3-3 3-3"/>',
    move: '<path d="M12 3v18M3 12h18"/><path d="m9 6 3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3"/>',
    pain: '<rect x="3.2" y="8.2" width="17.6" height="7.6" rx="3.8" transform="rotate(-45 12 12)"/><path d="M10.6 10.6h.01M13.4 13.4h.01M13.4 10.6h.01M10.6 13.4h.01"/>',
    bulb: '<path d="M9 17.5h6M10 20.5h4"/><path d="M8.2 14.2A6 6 0 1 1 15.8 14.2c-.6.5-.8 1.1-.8 1.8v1.5H9V16c0-.7-.2-1.3-.8-1.8z"/>',
    alert: '<path d="M12 4l9 15.5H3z"/><path d="M12 10v4.2M12 17h.01"/>',
    strength: '<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
    body: '<circle cx="12" cy="4.8" r="2"/><path d="M5 9l7 1.5L19 9M12 10.5V15M12 15l-3 5.5M12 15l3 5.5"/>',
    food: '<path d="M12 7c-1.6-1.4-4.6-1.6-6.2.6-1.8 2.5-.9 7 1.2 9.9 1.3 1.8 2.8 2.6 5 1.6 2.2 1 3.7.2 5-1.6 2.1-2.9 3-7.4 1.2-9.9-1.6-2.2-4.6-2-6.2-.6z"/><path d="M12 7c0-2 .9-3.4 2.5-4"/>',
    sleep: '<path d="M18 15.5A7 7 0 0 1 9.5 6a7 7 0 1 0 8.5 9.5z"/><path d="M15 3.5h4l-4 4.5h4"/>',
    mood: '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14c.9 1.3 2.1 2 3.5 2s2.6-.7 3.5-2M9 9.5h.01M15 9.5h.01"/>',
    hormone: '<circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="9" r="2.6"/><circle cx="10" cy="17.5" r="2.6"/><path d="M9.5 8l5 .5M16 11.4l-4.6 4.2M7.6 9.6l1.6 5.4"/>',
    run: '<circle cx="15" cy="4.5" r="1.9"/><path d="M8 8.5l4-1.5 3 3 3 1.5M12 7l-2 5 4 3-1 5.5M10 12l-3.5 1-2 3.5"/>',
    temp: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z"/><path d="M12 9v7.5"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>',
    note: '<path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/>',
    bell: '<path d="M12 3.5a5.8 5.8 0 0 0-5.8 5.8v3.4L4.5 15.6h15l-1.7-2.9V9.3A5.8 5.8 0 0 0 12 3.5zM10 18.5a2 2 0 0 0 4 0"/>',
    dot: '<circle cx="12" cy="12" r="5" fill="currentColor" stroke="none"/>',
    jump: '<path d="M12 15V4.5M7.5 9 12 4.5 16.5 9"/><path d="M4 20h16"/><path d="M8.5 17.5h7" opacity=".5"/>',
    lungs: '<path d="M12 4v7.5M12 11.5c-1.2 0-2-.8-2.6-1.8M12 11.5c1.2 0 2-.8 2.6-1.8"/><path d="M8.6 7.2C6.3 8 4.5 11.5 4.5 15.6c0 2.3 1 3.4 2.6 3.4 2.2 0 3-1.6 3-4.5V9.3"/><path d="M15.4 7.2c2.3.8 4.1 4.3 4.1 8.4 0 2.3-1 3.4-2.6 3.4-2.2 0-3-1.6-3-4.5V9.3"/>',
    nerve: '<path d="M12 4.5c-1.4-1.3-4-1.2-5 .6-1.6.1-2.7 1.6-2.3 3.2-1.3.9-1.4 2.9-.2 3.9-.6 1.6.4 3.3 2 3.4.6 1.4 2.3 2 3.6 1.3.7.5 1.3.6 1.9.4V4.5z"/><path d="M12 4.5c1.4-1.3 4-1.2 5 .6 1.6.1 2.7 1.6 2.3 3.2 1.3.9 1.4 2.9.2 3.9.6 1.6-.4 3.3-2 3.4-.6 1.4-2.3 2-3.6 1.3-.7.5-1.3.6-1.9.4"/><path d="M12 17.3V20.5M12 20.5l-2.2 1M12 20.5l2.2 1"/><path d="M8 9.2l1.8 1.3M16 9.2l-1.8 1.3M8.6 13.4h1.9M15.4 13.4h-1.9"/>',
    video: '<rect x="3" y="6.5" width="12.5" height="11" rx="2.5"/><path d="m15.5 10.5 5-3v9l-5-3z"/>',
    spark: '<path d="M12 3.5c.6 4.4 2.1 5.9 6.5 6.5-4.4.6-5.9 2.1-6.5 6.5-.6-4.4-2.1-5.9-6.5-6.5 4.4-.6 5.9-2.1 6.5-6.5z" fill="currentColor" stroke="none"/><path d="M18.5 15.5c.2 1.6.8 2.2 2.4 2.4-1.6.2-2.2.8-2.4 2.4-.2-1.6-.8-2.2-2.4-2.4 1.6-.2 2.2-.8 2.4-2.4z" fill="currentColor" stroke="none"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5l5 5"/>',
    watch: '<rect x="6.5" y="6.5" width="11" height="11" rx="3"/><path d="M9 6.5l.6-3h4.8l.6 3M9 17.5l.6 3h4.8l.6-3M12 9.5V12l1.6 1"/>',
    play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
    pause: '<rect x="6.5" y="5.5" width="3.6" height="13" rx="1" fill="currentColor" stroke="none"/><rect x="13.9" y="5.5" width="3.6" height="13" rx="1" fill="currentColor" stroke="none"/>',
    female: '<circle cx="12" cy="9" r="5.5"/><path d="M12 14.5V22M8.5 18.5h7"/>',
    male: '<circle cx="10" cy="14" r="5.5"/><path d="M14 10l6-6M15 4h5v5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 14.5v2.5"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.5M16 7l2.5 2.5M14 9l2 2"/>',
    eyeoff: '<path d="M3 3l18 18M10.6 6.2A9.8 9.8 0 0 1 12 6c5 0 8.5 4.2 9.5 6-.5.9-1.6 2.5-3.2 3.8M6.3 7.8C4.5 9 3.2 10.8 2.5 12c1 1.8 4.5 6 9.5 6 1.6 0 3-.4 4.3-1.1M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
    heart: '<path d="M12 20s-7.5-4.5-8.8-9.4C2.4 7.2 4.6 4.5 7.6 4.5c1.9 0 3.4 1 4.4 2.6 1-1.6 2.5-2.6 4.4-2.6 3 0 5.2 2.7 4.4 6.1C19.5 15.5 12 20 12 20z" fill="currentColor" stroke="none"/>',
    shield: '<path d="M12 3.2l7 2.8v5.2c0 4.4-2.9 8.2-7 9.6-4.1-1.4-7-5.2-7-9.6V6z"/><path d="M8.8 12.2l2.2 2.2 4.2-4.4"/>',
  };
  // Lange lister (nylig brukt, retter, logg): viser de første tre, resten ligger bak «Vis flere».
  const moreRows = (rows, cls, n = 3) => rows.length <= n + 1 ? rows.join('')
    : `${rows.slice(0, n).join('')}<details class="more-list"><summary><span class="ml-o">${tr('Vis flere')} (${rows.length - n})</span><span class="ml-c">${tr('Vis færre')}</span><i aria-hidden="true">›</i></summary><div class="${cls || ''}">${rows.slice(n).join('')}</div></details>`;
  const glyph = (k, cls) => `<svg class="glyph${cls ? ' ' + cls : ''}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${GLYPH[k] || GLYPH.dot}</svg>`;
  const TAB_LABEL = { hjem: 'Hjem', plan: 'Plan', innsjekk: 'Oppfølging', okter: 'Logg', mer: 'Mer' };
  // Sider som hører til Oppfølging (ikke Mer). Gamle lenker med data-go="mer" sendes hit.
  const FOLG_SUBS = ['folgere', 'mal', 'uke', 'vekt', 'progresjon', 'syklus', 'kartlegging'];

  // ---------- Tilstand ----------

  function emptyState() {
    return {
      version: 1,
      athlete: { name: '', sport: 'mosjon', phase: 'akkumulering', targetWeightKg: null, weighInDate: null },
      sessions: [], checkins: [], tests: [], goals: [], injuries: [], reviews: [],
    };
  }

  function normalize(s) {
    const base = emptyState();
    return Object.assign(base, s, { athlete: Object.assign(base.athlete, (s && s.athlete) || {}) });
  }

  function readLocal() {
    try {
      const v2 = JSON.parse(localStorage.getItem(LOCAL_KEY));
      if (v2 && v2.version === 1) return normalize(v2);
      const v1 = JSON.parse(localStorage.getItem(OLD_KEY));
      if (v1 && v1.version === 1) return normalize(v1);
    } catch (e) { /* ødelagt lagring: start på nytt */ }
    return emptyState();
  }

  let state = readLocal();
  // Gamle egne retter der «1 porsjon» var hele retten rettes én gang (det gamle tas vare på i portionFix).
  function fixPortions() { try { if (PC.migratePortions(state)) { state._updatedAt = Date.now(); state._pending = true; saveLocal(); return true; } } catch (e) { /* aldri stopp oppstarten */ } return false; }
  // Innloggingen ligger i localStorage når brukeren vil holdes innlogget,
  // ellers i sessionStorage: den varer bare så lenge appen eller fanen er åpen.
  const authStore = () => (localStorage.getItem(TOKEN_KEY) ? localStorage : sessionStorage);
  const saveMe = () => { if (me) authStore().setItem(ME_KEY, JSON.stringify(me)); };
  let token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
  let me = JSON.parse(authStore().getItem(ME_KEY) || 'null');
  let online = true;
  let syncText = token ? 'Synker…' : 'Lokal modus';
  let tab = 'hjem';
  let sub = null;
  let wiz = null;
  let sessDraft = null;
  let sessFromPlan = false;
  let logMode = 'okt';
  let progTest = null;
  let followed = null;
  let links = null;
  let invite = null;
  let authMode = 'login';
  let authRole = 'utover';
  let signupRequired = false;
  let adminUsers = null;
  let adminFood = null; // null: ikke hentet, 'loading', eller { min, rows }
  let adminReset = null;
  let adminQuery = '';
  let syncTimer = null;
  let pendingTimer = null;
  let afterSubmit = null;
  const APP_VERSION = '189'; // samme tall som VERSION i sw.js

  // ---------- Hjelpere ----------

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const today = () => PC.dayKey(new Date());
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const numOrNull = (v) => {
    if (v == null || String(v).trim() === '') return null;
    const n = Number(String(v).replace(',', '.'));
    return isFinite(n) ? n : null;
  };
  const fmt = (n, d = 1) => (n == null ? '–' : Number(n).toLocaleString(LOC, { maximumFractionDigits: d, minimumFractionDigits: 0 }));
  const sportOf = () => PC.sportOf(state.athlete.sport);
  // Roller: utøver og coach. Trener trenger Coaching for personlig oppfølging.
  // Moderator (admin) kan alt begge kan, og velger selv hvilken visning som vises.
  const MOD_VIEW_KEY = 'pc.modView';
  // Utseende: system (følger telefonen), lys eller mørk. Selve byttet gjøres i theme.js.
  // Språk: tall og datoer følger språket som er valgt (i18n.js). Teksten oversettes der.
  const LOC = (window.PCI18N && window.PCI18N.locale) || 'nb-NO';
  const LANG = (window.PCI18N && window.PCI18N.lang) || 'nb';
  const tr = (s) => (window.PCI18N ? window.PCI18N.t(s) : s);
  const langSelect = (extra) => `<select data-lang-set translate="no" aria-label="Språk / Language"${extra || ''}>${Object.entries((window.PCI18N && window.PCI18N.names) || { nb: 'Norsk' }).map(([k, l]) => `<option value="${k}"${(window.PCI18N ? window.PCI18N.lang : 'nb') === k ? ' selected' : ''}>${l}</option>`).join('')}</select>`;
  const themePref = () => (window.PCTheme ? window.PCTheme.get() : 'system');
  const isMod = () => !!me && !!(me.moderator || me.admin);
  const modView = () => (localStorage.getItem(MOD_VIEW_KEY) === 'coach' ? 'coach' : 'utover');
  // Moderatoren styrer visningen selv, uansett hvilken rolle kontoen ble registrert med.
  const isCoach = () => !!me && (isMod() ? modView() === 'coach' : me.role === 'coach');
  const isFollower = isCoach;
  const ROLE_TEXT = { utover: 'Utøver', folger: 'Utøver', coach: 'Trener' };
  const roleText = (u) => (u && (u.moderator || u.admin) ? 'Moderator' : ROLE_TEXT[u && u.role] || 'Utøver');
  const CFG = window.PC_CONFIG || {};
  CFG.plans = Object.assign({
    pro: { entitlement: 'pro', offering: 'pro', price: '20,99 kr/mnd' },
    topp: { entitlement: 'topp', offering: 'topp', price: '23,99 kr/mnd' },
    coaching: { entitlement: 'coaching', offering: 'coaching', price: '37,99 kr/mnd' },
  }, CFG.plans || {});
  // Abonnement: 'free' = Gratis (all logging lagres, men ingen score, progresjon, trender eller AI),
  // 'pro' = Utøver (alt analyseres), 'topp' = Toppidrettsutøver (Utøver + avansert analyse),
  // 'coaching' = Trener (alt + personlig oppfølging av utøvere). Uten konto er man på Gratis.
  const tier = () => (me ? me.tier || (me.pro ? 'pro' : 'free') : 'free');
  const isPaid = () => tier() !== 'free';
  // Gratis: all logging (økter, mat, innsjekk, plan). Analysene (dagsform, trender, progresjon, AI) krever Utøver.
  const unlocked = () => isPaid() || isMod();
  // Avansert analyse: videohopp, 3D-anatomi og mønstre krever Toppidrettsutøver (Trener har alt).
  const isTopp = () => tier() === 'topp' || tier() === 'coaching' || isMod();
  const TIER_TEXT = { free: 'Gratis', pro: 'Utøver', topp: 'Toppidrettsutøver', coaching: 'Trener' };
  const TIER_SHORT = { free: 'Gratis', pro: 'Utøver', topp: 'Topp', coaching: 'Trener' };
  const isNative = () => !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const hasData = (s) => (s.sessions.length + s.checkins.length + s.tests.length + s.goals.length + s.injuries.length) > 0;
  const sortDesc = (arr, key) => [...arr].sort((a, b) => String(b[key]).localeCompare(String(a[key])));

  function toast(msg, isErr) {
    const t = $('#toast');
    t.textContent = msg;
    t.className = 'toast' + (isErr ? ' err' : '');
    t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.hidden = true; }, 2600);
  }

  // ---------- Lagring og synk ----------

  function saveLocal() {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(state));
  }

  // Når en gratisbruker oppgraderer: slå sammen det som ligger på serveren fra før med det som er på enheten.
  function mergeStates(remote, local) {
    const out = normalize(remote);
    for (const k of ['sessions', 'checkins', 'tests', 'goals', 'injuries', 'reviews', 'foods', 'dishes', 'weighIns']) {
      const byId = new Map((out[k] || []).map((x) => [x.id, x]));
      for (const x of local[k] || []) byId.set(x.id, x);
      let list = [...byId.values()];
      if (k === 'checkins') {
        const byDate = new Map();
        for (const x of list) byDate.set(x.date, x);
        for (const x of local.checkins || []) byDate.set(x.date, x);
        list = [...byDate.values()];
      }
      out[k] = list;
    }
    if ((!out.foodRecent || !out.foodRecent.length) && local.foodRecent) out.foodRecent = local.foodRecent;
    if ((!out.periods || !out.periods.length) && local.periods) out.periods = local.periods;
    if (!out.cycleLog && local.cycleLog) out.cycleLog = local.cycleLog;
    for (const k of ['normalWeek', 'weekPlans', 'weekTemplates', 'events']) if (!out[k] && local[k]) out[k] = local[k];
    if (!out.menoLog && local.menoLog) out.menoLog = local.menoLog;
    if (local.profile && (!out.profile || String(local.profile.at || '') >= String(out.profile.at || ''))) out.profile = local.profile;
    if (local.athlete && local.athlete.name) out.athlete = Object.assign({}, out.athlete, local.athlete);
    return out;
  }

  function touch() {
    state._updatedAt = Date.now();
    state._pending = true;
    saveLocal();
    scheduleSync();
  }

  async function api(method, path, body) {
    let res;
    // Uten tidsgrense kan et kall henge for alltid på dårlig nett (og knapper står i «laster» for evig).
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl && setTimeout(() => ctl.abort(), path === '/api/ai/food-photo' ? 210e3 : path.startsWith('/api/ai/') ? 90e3 : 30e3);
    try {
      res = await fetch((CFG.apiBase || '') + path, {
        method,
        headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
        body: body ? JSON.stringify(body) : undefined,
        signal: ctl ? ctl.signal : undefined,
      });
    } catch (e) {
      const err = new Error(ctl && ctl.signal.aborted ? 'Tidsavbrudd. Prøv igjen.' : 'Ingen nettforbindelse');
      err.status = 0;
      throw err;
    } finally { if (timer) clearTimeout(timer); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'Noe gikk galt');
      err.status = res.status;
      err.code = data.code;
      throw err;
    }
    return data;
  }

  function scheduleSync() {
    if (!token) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(pushData, 1500);
    setSync('Venter på synk…');
  }

  function setSync(text, ok) {
    syncText = text;
    const el = $('#sync-text');
    if (el) el.textContent = text;
    void ok;
  }

  async function pushData() {
    if (!token) return;
    const payload = Object.assign({}, state);
    delete payload._pending;
    try {
      const r = await api('PUT', '/api/data', payload);
      state._updatedAt = r.updatedAt;
      state._pending = false;
      saveLocal();
      online = true;
      if (typeof Social !== 'undefined') Social.stale();
      setSync('Synket ' + new Date().toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      if (e.status === 0) { online = false; setSync('Offline – synker når du er tilbake'); }
      else if (e.status === 401) { setSync('Logget ut – logg inn igjen'); }
      else { setSync('Synk feilet: ' + e.message); }
    }
  }

  async function pullData() {
    if (!token) return;
    try {
      const r = await api('GET', '/api/data');
      const remote = r.state;
      if (state._free) {
        // Første synk etter at Gratis begynte å lagre: ta vare på både serverens og enhetens data.
        state = remote ? mergeStates(remote, state) : state;
        delete state._free;
        state._pending = true;
        saveLocal();
        await pushData();
        return;
      }
      if (remote && (remote._updatedAt || 0) > (state._updatedAt || 0)) {
        state = normalize(remote);
        state._pending = false;
        saveLocal();
        if (fixPortions()) { await pushData(); return; }
      } else if (state._pending || (!remote && hasData(state))) {
        await pushData();
        return;
      }
      setSync('Synket ' + new Date().toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' }));
    } catch (e) {
      if (e.status === 401) { clearSession(); render(); return; }
      setSync(e.status === 0 ? 'Offline – bruker lokale data' : 'Synk feilet: ' + e.message);
    }
  }

  function clearSession() {
    Plan.reset();
    Chat.reset();
    Templates.list = null;
    Notif.reset();
    Social.reset();
    token = null;
    me = null;
    for (const s of [localStorage, sessionStorage]) { s.removeItem(TOKEN_KEY); s.removeItem(ME_KEY); }
  }

  // ---------- Innlogging ----------

  async function afterAuth(data, keep) {
    Plan.reset();
    Templates.list = null;
    const prevOwner = localStorage.getItem(OWNER_KEY);
    token = data.token;
    me = data.user;
    for (const s of [localStorage, sessionStorage]) { s.removeItem(TOKEN_KEY); s.removeItem(ME_KEY); }
    (keep === false ? sessionStorage : localStorage).setItem(TOKEN_KEY, token);
    saveMe();
    localStorage.removeItem(DEMO_KEY);
    if (prevOwner && prevOwner !== me.id) {
      state = emptyState();
    } else if (!prevOwner && hasData(state) && !confirm('Vil du ta med dataene som ligger på denne enheten inn på kontoen?')) {
      state = emptyState();
    }
    localStorage.setItem(OWNER_KEY, me.id);
    if (!state.athlete.name && !isCoach()) state.athlete.name = me.name;
    if (hasData(state) || state._pending) state._pending = true;
    saveLocal();
    await pullData();
    if (!isFollower() && state._pending) scheduleSync();
    render();
    Notif.start();
    if (Intro.due()) Intro.open();
  }

  // ---------- Beregninger ----------

  function streakDays() {
    const byDate = new Set(state.checkins.map((c) => c.date));
    let d = today();
    if (!byDate.has(d)) d = PC.addDays(d, -1);
    let n = 0;
    while (byDate.has(d)) { n++; d = PC.addDays(d, -1); }
    return n;
  }

  function ringSvg(score, traffic) {
    const r = 52, C = 2 * Math.PI * r;
    const pct = score == null ? 0 : Math.max(0, Math.min(100, score));
    const off = C * (1 - pct / 100);
    const gid = 'rg-' + String(traffic).replace(/[^a-z]/gi, '');
    return `<div class="ring t-${esc(traffic)}">
      <svg viewBox="0 0 128 128" aria-hidden="true">
        <defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style="stop-color:var(--tc,#8e8e93);stop-opacity:.7"></stop>
          <stop offset="1" style="stop-color:var(--tc,#8e8e93)"></stop></linearGradient></defs>
        <circle class="track" cx="64" cy="64" r="${r}" fill="none" stroke-width="16"></circle>
        <circle class="bar" cx="64" cy="64" r="${r}" fill="none" stroke-width="16" stroke-linecap="round"
          stroke="url(#${gid})" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${pct ? off.toFixed(1) : C.toFixed(1)}"></circle>
      </svg>
      <div class="val"><div><b>${score == null ? '–' : score}</b><span>dagsform</span></div></div>
    </div>`;
  }

  function chart(points, unit) {
    const pts = points.filter((p) => p.y != null);
    if (pts.length < 2) return '<p class="muted small">Trenger minst to målinger for å vise graf.</p>';
    const W = 320, H = 150, P = 14;
    const ys = pts.map((p) => p.y);
    let lo = Math.min(...ys), hi = Math.max(...ys);
    if (hi === lo) { hi += 1; lo -= 1; }
    const coords = pts.map((p, i) => [
      P + (i * (W - 2 * P)) / (pts.length - 1),
      H - P - ((p.y - lo) / (hi - lo)) * (H - 2 * P),
    ]);
    const line = coords.map((c) => c[0].toFixed(1) + ',' + c[1].toFixed(1)).join(' ');
    const dots = coords.map((c) => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3.5"></circle>`).join('');
    const u = esc(!unit ? '' : unit[0] === '/' ? unit : ' ' + unit);
    const area = `${coords[0][0].toFixed(1)},${H - P} ${line} ${coords[coords.length - 1][0].toFixed(1)},${H - P}`;
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graf over tid">
      <defs><linearGradient id="chart-fill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" style="stop-color:var(--accent);stop-opacity:.28"></stop>
        <stop offset="1" style="stop-color:var(--accent);stop-opacity:0"></stop></linearGradient></defs>
      <polygon class="area" points="${area}"></polygon>
      <polyline points="${line}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"></polyline>${dots}
      <text x="${P}" y="12">${fmt(hi, 2)}${u}</text>
      <text x="${P}" y="${H - 2}">${fmt(lo, 2)}${u}</text>
    </svg>
    <p class="muted small">${esc(/^\d{4}-\d\d-\d\d$/.test(pts[0].date) ? shortDate(pts[0].date) : pts[0].date)} – ${esc(/^\d{4}-\d\d-\d\d$/.test(pts[pts.length - 1].date) ? shortDate(pts[pts.length - 1].date) : pts[pts.length - 1].date)}</p>`;
  }

  // ---------- Visninger ----------

  function viewAuth() {
    const isReg = authMode === 'register';
    const F = (ic, inner) => `<label class="af">${glyph(ic, 'af-ic')}${inner}</label>`;
    // Dagsform-ringen i toppen: merkevaren i ett bilde. Tallet teller opp, ringen fylles og pulsen går.
    const R = 64; const C = 2 * Math.PI * R;
    return `<div class="auth2${isReg ? ' reg' : ''}">
      <div class="a2-glow" aria-hidden="true"><i></i><i></i></div>
      <div class="a2-top"><span class="a2-brand"><img src="tenata-192.png" alt="">Tenata</span><div class="auth-lang">${langSelect()}</div></div>
      <div class="a2-hero" aria-hidden="true">
        <div class="a2-ring"><svg viewBox="0 0 160 160">
          <defs><linearGradient id="a2g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb37a"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>
          <circle cx="80" cy="80" r="${R}" class="a2-track"/>
          <circle cx="80" cy="80" r="${R}" class="a2-arc" stroke-dasharray="${C.toFixed(1)}" style="--c:${C.toFixed(1)};--to:${(C * 0.18).toFixed(1)}" transform="rotate(-90 80 80)"/>
          <polyline class="a2-pulse" points="38,84 56,84 63,70 70,98 78,62 86,92 92,84 122,84"/>
        </svg><div class="a2-num"><b>82</b><span>${esc(tr('Dagsform'))}</span></div></div>
        <div class="a2-chips"><span style="--i:0"><em class="g"></em>${esc(tr('Klar for hard trening'))}</span><span style="--i:1">${glyph('sleep')}8 t 10 min</span><span style="--i:2">${glyph('food')}2 640 kcal</span></div>
      </div>
      <div class="a2-copy"><h1>${esc(tr(isReg ? 'Bli din beste versjon' : 'Velkommen tilbake'))}</h1>
        <p>${esc(tr('Dagsform, belastning og ukeplan. For utøvere og trenere.'))}</p></div>
      <div class="a2-card">
        <div class="a2-seg" role="group" aria-label="${esc(tr('Velg innlogging'))}">
          <button type="button" data-auth-mode="login" aria-pressed="${!isReg}">${esc(tr('Logg inn'))}</button>
          <button type="button" data-auth-mode="register" aria-pressed="${isReg}">${esc(tr('Ny konto'))}</button><i></i>
        </div>
        <form data-form="auth" novalidate>
          ${F('user', `<input type="text" name="username" autocomplete="username" autocapitalize="none" required placeholder=" " value="${esc(localStorage.getItem(REMEMBER_KEY) || '')}" aria-label="${esc(tr('Brukernavn'))}"><span>${esc(tr('Brukernavn'))}</span>`)}
          ${isReg ? F('users', `<input type="text" name="name" autocomplete="name" required maxlength="40" placeholder=" " aria-label="${esc(tr('Navn'))}"><span>${esc(tr('Navn'))}</span>`) : ''}
          ${F('lock', `<input type="password" name="password" autocomplete="${isReg ? 'new-password' : 'current-password'}" required minlength="8" placeholder=" " aria-label="${esc(tr('Passord'))}"><span>${esc(tr('Passord'))}</span>
            <button type="button" class="af-eye" data-pw-toggle aria-label="${esc(tr('Vis passord'))}" aria-pressed="false">${glyph('eye')}</button>`)}
          ${isReg && signupRequired ? F('key', `<input type="text" name="signupCode" autocomplete="off" autocapitalize="none" required placeholder=" " aria-label="${esc(tr('Registreringskode'))}"><span>${esc(tr('Registreringskode'))}</span>`) : ''}
          ${isReg ? `<div class="a2-roles" role="group" aria-label="${esc(tr('Jeg er'))}">
              ${[['utover', 'Utøver', 'Logg trening, form og mat', 'run'], ['coach', 'Trener', 'Følg og planlegg for utøvere', 'users']].map(([v, l, d, g]) => `<button type="button" data-auth-role="${v}" aria-pressed="${authRole === v}">${glyph(g)}<b>${esc(tr(l))}</b><small>${esc(tr(d))}</small></button>`).join('')}
            </div>
            <p class="a2-note">${esc({ utover: tr('Du logger trening og helse, og velger selv hvem som får se.'), coach: `${tr('Personlig oppfølging av utøvere med Trener')} (${CFG.plans.coaching.price}). ${tr('Utøverne dine får Utøver inkludert.')}` }[authRole])}</p>
            <label class="a2-consent"><input type="checkbox" name="consent" value="1"><span class="a2-box">${glyph('ok')}</span>
              <span>${esc(tr('Jeg er minst 13 år. Er jeg under 18, vet en foresatt om kontoen. Jeg godtar'))} <a href="personvern.html" target="_blank" rel="noopener">${esc(tr('personvern og vilkår'))}</a>.</span></label>` : ''}
          <div class="a2-opts">
            ${[['keep', 'Hold meg innlogget', localStorage.getItem(KEEP_KEY) === '1'], ['remember', 'Husk meg', localStorage.getItem(KEEP_KEY) === null || !!localStorage.getItem(REMEMBER_KEY)]].map(([n, l, on]) => `<label class="a2-consent a2-opt"><input type="checkbox" name="${n}" value="1"${on ? ' checked' : ''}><span class="a2-box">${glyph('ok')}</span><span>${esc(tr(l))}</span></label>`).join('')}
          </div>
          <p class="err-text" id="auth-err" role="alert"></p>
          <button class="btn block a2-go" type="submit">${esc(tr(isReg ? 'Lag konto' : 'Logg inn'))}${glyph('right', 'a2-arrow')}</button>
        </form>
        <div class="a2-or"><span>${esc(tr('eller'))}</span></div>
        <button class="btn ghost block a2-demo" data-action="demo-start">${esc(tr('Prøv uten konto'))}</button>
      </div>
      <p class="a2-foot">${esc(tr('Passord: minst 8 tegn. Dataene synkes trygt mellom enhetene dine.'))} <a href="personvern.html" target="_blank" rel="noopener">${esc(tr('Personvern og vilkår'))}</a></p>
    </div>`;
  }

  // ---------- Ukeplan ----------
  // Planlagte økter, måltider, restitusjon og kommentarer, vist som en ukekalender.
  // Innlogget: lagres på serveren (treneren kan legge inn). Lokal modus: i state.plan på enheten.
  const PLAN_KINDS = {
    trening: { label: 'Trening', color: 'var(--accent)', icon: '<path d="M6.5 7v10M17.5 7v10M3.8 9.5v5M20.2 9.5v5M6.5 12h11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>' },
    maltid: { label: 'Måltid', color: 'var(--green)', icon: '<path d="M7.5 3.5v17M5 3.5v4.5a2.5 2.5 0 0 0 5 0V3.5M16.5 20.5v-17c-2.3 1.3-3.3 4-3.3 7.5h3.3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' },
    restitusjon: { label: 'Restitusjon', color: 'var(--indigo)', icon: '<path d="M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5a6.2 6.2 0 0 0 10.1 10.1z" fill="currentColor"/>' },
    notat: { label: 'Kommentar', color: 'var(--grey)', icon: '<path d="M4.5 5.5h15v10.5h-9l-4.5 3.8V16H4.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' },
  };
  const PLAN_PRESETS = {
    trening: [],
    maltid: ['Frokost', 'Lunsj', 'Mellommåltid', 'Middag', 'Kveldsmat', 'Før trening', 'Etter trening'],
    restitusjon: ['Tøying', 'Mobilitet', 'Foam roller', 'Massasje', 'Isbad', 'Badstue', 'Rolig jogg', 'Hviledag', 'Søvn 9 t'],
    notat: ['Fokus denne uken', 'Husk', 'Beskjed fra treneren'],
  };
  const PLAN_DETAILS_HINT = {
    trening: 'Øvelser, sett × reps, pauser…',
    maltid: 'Hva skal spises, mengde, makro…',
    restitusjon: 'Hva og hvor lenge…',
    notat: 'Kommentar eller beskjed…',
  };
  const DAY_NAMES = ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag', 'Søndag'];
  // Treningsikoner: manual for styrke, og en figur i bevegelse for resten (løp, hopp, boksing …).
  const ST = 'fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"';
  const TRAIN_ICONS = {
    vekt: `<g transform="rotate(-35 12 12)"><path d="M8 12h8" ${ST} stroke-width="2.4"/><rect x="4.6" y="6.6" width="3.6" height="10.8" rx="1.3" fill="currentColor"/><rect x="15.8" y="6.6" width="3.6" height="10.8" rx="1.3" fill="currentColor"/><rect x="2" y="9.2" width="2.8" height="5.6" rx="1" fill="currentColor"/><rect x="19.2" y="9.2" width="2.8" height="5.6" rx="1" fill="currentColor"/></g>`,
    lop: `<circle cx="15.2" cy="4.4" r="2.1" fill="currentColor"/><path d="M13.6 8.2 11 13.8M7.6 10.2l3.4-1.9 3 .9 2.4 2.6M11 13.8l3.2 2.6-1 4.4M11 13.8l-2.8 2.4-3.6-.3" ${ST}/>`,
    hopp: `<circle cx="12" cy="4.6" r="2.1" fill="currentColor"/><path d="M12 8.2v5.4M6.8 4.6 12 9.4l5.2-4.8M12 13.6l-4 4.6M12 13.6l4 4.6M8.5 21.8h7" ${ST}/>`,
    boks: `<circle cx="6.2" cy="4.6" r="2.1" fill="currentColor"/><path d="M7 8.4l2 5.4M7.6 9.6l3.2.6.4-2.6M7.4 10.2 4.8 12l-.6-2.6M9 13.8l-.4 7.4M9 13.8l12-4.6" ${ST}/>`,
    sykkel: `<circle cx="6" cy="16" r="3.6" ${ST}/><circle cx="18" cy="16" r="3.6" ${ST}/><path d="M6 16l3.6-6.4h5.6L18 16M9.6 9.6 12 16h-6M15.2 9.6l-1-2.6h-2" ${ST}/><circle cx="15.6" cy="4.2" r="1.8" fill="currentColor"/>`,
    svom: `<circle cx="17.5" cy="8.2" r="2.1" fill="currentColor"/><path d="M3.5 12.5 8 8.6l4.2 2.6 3.2-.4M2.5 17.5c1.9 0 1.9-1.4 3.8-1.4s1.9 1.4 3.8 1.4 1.9-1.4 3.8-1.4 1.9 1.4 3.8 1.4 1.9-1.4 3.8-1.4" ${ST}/>`,
    ball: `<circle cx="12" cy="12" r="8.6" ${ST}/><path d="m12 8.2 3.4 2.5-1.3 4h-4.2l-1.3-4zM12 8.2V3.4M15.4 10.7l4.4-1.4M14.1 14.7l2.7 3.9M9.9 14.7l-2.7 3.9M8.6 10.7l-4.4-1.4" ${ST} stroke-width="1.7"/>`,
    racket: `<ellipse cx="14.5" cy="9" rx="5.2" ry="6" transform="rotate(40 14.5 9)" ${ST}/><path d="M10.6 13.4 4 20M12 6.4l5.4 5.4M10.6 9.4l3.8 3.8" ${ST} stroke-width="1.5"/><circle cx="5.4" cy="5.6" r="1.8" fill="currentColor"/>`,
    toy: `<circle cx="9.4" cy="6.6" r="2.1" fill="currentColor"/><path d="M4.6 17.6 8.8 10.2M8.8 10.4l5 2.6 4.6 1.6M4.6 17.6h14.2l.8-3.4M2.8 21h18.4" ${ST}/>`,
  };
  const RX = [
    ['boks', /boks|sparr|mitts|pads|sekk|kick|mma|bryt|judo|karate|taekwon|jiu|muay|kampsport/],
    ['sykkel', /sykk|spinning|ftp|watt|landevei|terreng/],
    ['svom', /svøm|swim|crawl|bryst ?svøm/],
    ['racket', /tennis|padel|badminton|squash|bordtennis|racket/],
    ['hopp', /hopp|plyo|spenst|cmj|spretth/],
    ['toy', /tøy|mobilit|yoga|stretch|foam/],
    ['lop', /løp|jogg|sprint|intervall|4x4|terskel|langtur|\d+ ?km|cooper|yo-?yo/],
    ['vekt', /styrke|knebøy|markløft|benk|press|vekt|1rm|gym|manual|kettlebell/],
    ['ball', /fotball|håndball|basket|volley|innebandy|hockey|bandy|ballspill|spill ?form|rugby/],
  ];
  function planSportKind() {
    if (Plan.athleteId && me && Plan.athleteId !== me.id) {
      const f = (followed || []).find((x) => x.athleteId === Plan.athleteId);
      return (f && f.summary && f.summary.sportKind) || null;
    }
    return sportOf().kind;
  }
  function trainIconKey(x, sk) {
    const t = String((x && x.title) || '').toLowerCase();
    for (const [k, re] of RX) if (re.test(t)) return k;
    const own = sk === 'kamp' ? 'boks' : sk === 'lag' ? 'ball' : sk === 'racket' ? 'racket' : sk === 'styrke' ? 'vekt' : null;
    if (/kamp|match|konkurranse|turnering|cup|stevne|trening med laget|lagtrening/.test(t)) return own || 'lop';
    if (x && Array.isArray(x.exercises) && x.exercises.some((e) => e && e.p === 'run')) return 'lop';
    switch (x && x.sessionType) {
      case 'kraft': return 'hopp';
      case 'kondisjon': return sk === 'kamp' ? 'boks' : 'lop';
      case 'teknikk': case 'sparring': case 'kamp': return own || 'lop';
      case 'restitusjon': return 'toy';
      default: return 'vekt';
    }
  }
  const kindIcon = (k, cls, x) => {
    const icon = k === 'trening' && x ? TRAIN_ICONS[trainIconKey(x, planSportKind())] : (PLAN_KINDS[k] || PLAN_KINDS.notat).icon;
    return `<span class="pk ${cls || ''}" style="background:${PLAN_KINDS[k] ? PLAN_KINDS[k].color : 'var(--grey)'}"><svg viewBox="0 0 24 24" aria-hidden="true">${icon}</svg></span>`;
  };

  function isoWeek(key) {
    const d = new Date(key + 'T12:00:00');
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return Math.ceil(((t - y) / 864e5 + 1) / 7);
  }
  const shortDate = (key, opts) => new Date(key + 'T12:00:00').toLocaleDateString(LOC, opts || { day: 'numeric', month: 'short' });

  const Plan = {
    week: null,          // mandag i uken som vises
    athleteId: null,     // null = egen plan; ellers utøveren en trener/følger ser på
    items: [],
    canWrite: true,
    loadedKey: null,
    loading: null,
    error: null,
    reset() { this.items = []; this.loadedKey = null; this.athleteId = null; this.error = null; },
    local() { return !token; },
    base() { return this.athleteId ? `/api/athletes/${this.athleteId}/plan` : '/api/plan'; },
    key() { return `${token ? 'srv' : 'local'}:${this.athleteId || 'me'}:${this.week}`; },
    range() { return [this.week, PC.addDays(this.week, 6)]; },
    mine(x) { return this.local() || (me && x.createdBy === me.id); },
    // Utøveren kan slette alt i egen plan; trenere bare det de selv har lagt inn.
    canDelete(x) { return this.canWrite && (this.local() || !this.athleteId || this.mine(x)); },
    ensure() {
      if (!this.week) this.week = weekStartOf(today());
      if (isFollower() && !this.athleteId) {
        const first = (followed || []).find((f) => !f.locked);
        if (!first) return;
        this.athleteId = first.athleteId;
      }
      if (this.loadedKey !== this.key() && !this.loading) this.load();
    },
    async load() {
      const key = this.key();
      const [from, to] = this.range();
      if (this.local()) {
        this.items = (state.plan || []).filter((x) => x.date >= from && x.date <= to);
        this.canWrite = true;
        this.loadedKey = key;
        return;
      }
      this.loading = (async () => {
        try {
          if (!this.athleteId) await this.migrate();
          const r = await api('GET', `${this.base()}?from=${from}&to=${to}`);
          if (key !== this.key()) return;
          this.items = r.items;
          this.canWrite = r.canWrite;
          this.error = null;
        } catch (e) {
          this.error = e.status === 0 ? 'Ingen nettforbindelse' : e.message;
          this.items = [];
        }
        this.loadedKey = key;
      })();
      await this.loading;
      this.loading = null;
      render();
    },
    // Planpunkter laget i lokal modus flyttes til kontoen ved første innlogging.
    async migrate() {
      const local = (state.plan || []).slice();
      if (!local.length || isFollower()) return;
      for (let i = 0; i < local.length; i += 60) {
        await api('POST', '/api/plan', { items: local.slice(i, i + 60).map((x) => this.clean(x)) });
      }
      state.plan = [];
      touch();
    },
    clean(x) {
      const o = {};
      for (const k of ['date', 'kind', 'time', 'title', 'details', 'minutes', 'rpe', 'sessionType', 'exercises']) if (x[k] != null) o[k] = x[k];
      return o;
    },
    all() { return this.items; },
    day(key) {
      return this.items.filter((x) => x.date === key)
        .sort((a, b) => (a.time || '99').localeCompare(b.time || '99') || (a.createdAt || 0) - (b.createdAt || 0));
    },
    find(id) {
      return this.items.find((x) => x.id === id) || (this.backlog || []).find((x) => x.id === id)
        || Object.values(WeekPlans.cache).flatMap((l) => l || []).find((x) => x.id === id);
    },
    // Avkryssede treningsøkter de siste 60 dagene som mangler tid eller intensitet (feeden og belastningen trenger begge).
    backlog: null,
    backlogLoading: false,
    async loadBacklog() {
      if (this.backlog || this.backlogLoading || this.local() || isFollower() || this.athleteId || !token) return;
      this.backlogLoading = true;
      try {
        const t = today();
        const r = await api('GET', `/api/plan?from=${PC.addDays(t, -60)}&to=${t}`);
        this.backlog = (r.items || []).filter((x) => x.kind === 'trening' && x.done && !x.missed && !x.sessionId
          && (!(x.doneMinutes || x.minutes) || (x.doneRpe == null && x.rpe == null))).sort((a, b) => b.date.localeCompare(a.date));
        if (this.backlog.length && tab === 'plan') render();
      } catch (e) { this.backlog = []; } finally { this.backlogLoading = false; }
    },
    async add(list) {
      if (this.local()) {
        const now = Date.now();
        const made = list.map((x) => Object.assign({ id: uid(), time: '', details: '', minutes: null, rpe: null, sessionType: null,
          done: false, doneAt: null, athleteNote: '', sessionId: null, createdBy: 'local', createdByName: '', createdAt: now, updatedAt: now }, this.clean(x)));
        state.plan = (state.plan || []).concat(made);
        touch();
        this.loadedKey = null;
        return made;
      }
      const r = await api('POST', this.base(), { items: list });
      this.loadedKey = null;
      return r.items;
    },
    async update(id, patch) {
      if (this.local()) {
        const x = (state.plan || []).find((y) => y.id === id);
        if (!x) return null;
        Object.assign(x, patch, { updatedAt: Date.now() });
        if ('done' in patch) x.doneAt = patch.done ? Date.now() : null;
        touch();
        this.loadedKey = null;
        return x;
      }
      const r = await api('PATCH', `${this.base()}/${id}`, patch);
      const i = this.items.findIndex((y) => y.id === id);
      if (i >= 0) this.items[i] = r.item;
      if (this.backlog) { const j = this.backlog.findIndex((y) => y.id === id); if (j >= 0) this.backlog[j] = r.item; }
      if ('done' in patch && !this.athleteId) Social.stale();
      return r.item;
    },
    async remove(id) {
      if (this.local()) {
        state.plan = (state.plan || []).filter((y) => y.id !== id);
        touch();
      } else {
        await api('DELETE', `${this.base()}/${id}`);
      }
      this.items = this.items.filter((y) => y.id !== id);
      this.loadedKey = null;
    },
    // Kopierer ukens punkter `weeks` uker frem (uten avkrysning og kommentarer).
    async copyWeek(weeks) {
      const list = this.items.map((x) => Object.assign(this.clean(x), { date: PC.addDays(x.date, 7 * weeks) }));
      if (!list.length) return 0;
      for (let i = 0; i < list.length; i += 60) await this.add(list.slice(i, i + 60));
      return list.length;
    },
    stats() {
      const t = this.items.filter((x) => x.kind === 'trening');
      return {
        total: this.items.length,
        done: this.items.filter((x) => x.done && !x.missed).length,
        sessions: t.length,
        minutes: t.reduce((a, x) => a + (x.minutes || 0), 0),
        load: t.reduce((a, x) => a + (x.minutes || 0) * (x.rpe || 0), 0),
      };
    },
  };

  // Én uke, én sannhet (G2): utøverens egen plan for en hvilken som helst uke. Ukestrukturen, «Denne uka» på
  // Oppfølging og dagens råd leser herfra, så de viser de samme øktene som Plan. null betyr ukjent (henter eller feil).
  const WeekPlans = {
    cache: {}, busy: {},
    get(mon) {
      if (isFollower()) return null;
      const to = PC.addDays(mon, 6);
      if (Plan.local()) return (state.plan || []).filter((x) => x.date >= mon && x.date <= to);
      if (!Plan.athleteId && Plan.week === mon && Plan.loadedKey === Plan.key() && !Plan.error) return Plan.items;
      if (Object.prototype.hasOwnProperty.call(this.cache, mon)) return this.cache[mon];
      if (!this.busy[mon]) {
        this.busy[mon] = api('GET', `/api/plan?from=${mon}&to=${to}`)
          .then((r) => { this.cache[mon] = r.items || []; render(); })
          .catch(() => { this.cache[mon] = null; })
          .finally(() => { delete this.busy[mon]; });
      }
      return null;
    },
    clear() { this.cache = {}; },
  };
  // Endres planen, hentes ukene på nytt neste gang de vises.
  for (const m of ['load', 'add', 'update', 'remove', 'copyWeek']) {
    const f = Plan[m];
    Plan[m] = function () { WeekPlans.clear(); return f.apply(this, arguments); };
  }

  function planMeta(x) {
    const parts = [];
    if (x.time) parts.push(x.time);
    if (x.kind === 'trening' && x.sessionType) parts.push(SESSION_TYPES[x.sessionType] || x.sessionType);
    if (x.minutes) parts.push(`${x.minutes} min`);
    else if (x.kind === 'trening' && PC.estimateMinutes(x.exercises)) parts.push(`ca. ${PC.estimateMinutes(x.exercises)} min`);
    if (x.kind === 'trening' && x.rpe != null) parts.push(`RPE ${x.rpe}`);
    if (exCount(x.exercises)) parts.push(`${exCount(x.exercises)} øvelser`);
    if (!Plan.local() && x.createdByRole === 'coach' && !(me && x.createdBy === me.id)) parts.push(`fra ${x.createdByName}`);
    return parts.join(' · ');
  }

  // Forebygging fra kartleggingen (#36): ukestrukturen fordeler områdene (svake områder og tidligere skader) på
  // planens økter, to økter per område. Bare for egen plan; treneren ser det i utøverens ukestruktur.
  const PrehabMemo = { key: null, map: null };
  function planPrehab(x) {
    if (!x || x.kind !== 'trening' || x.done || Plan.athleteId || isFollower()) return null;
    const focus = state.profile && state.profile.focus;
    if (!focus) return null;
    const mon = weekStartOf(x.date);
    const wk = WeekPlans.get(mon);
    if (!wk) return null;
    const key = `${mon}|${wk.map((y) => y.id + (y.done ? 1 : 0) + y.date + (y.rpe || '')).join(',')}|${JSON.stringify(focus)}`;
    if (PrehabMemo.key !== key) {
      let map = {};
      try { map = wsCompute(mon).prehabByPlan || {}; } catch (e) { map = {}; }
      PrehabMemo.key = key; PrehabMemo.map = map;
    }
    return PrehabMemo.map[x.id] || null;
  }
  const prehabLine = (ph) => `${tr('Forebygging etterpå, 10 min')}: ${ph.map((f) => tr(f.name)).join(', ')}`;
  function planItemHtml(x) {
    const ph = planPrehab(x);
    const canTick = Plan.canWrite && !isFollower();
    const k = PLAN_KINDS[x.kind] || PLAN_KINDS.notat;
    const drag = Plan.canWrite && Plan.mine(x) && !(isFollower() && !Plan.athleteId);
    return `<div class="pitem ${x.done ? 'done' : ''}${x.missed ? ' missed' : ''}"${drag ? ` data-drag="${esc(x.id)}"` : ''}>
      ${canTick ? `<button class="pcheck" data-action="plan-toggle" data-id="${esc(x.id)}" aria-pressed="${x.done}" aria-label="${x.done ? 'Marker som ikke gjort' : 'Marker som gjort'}" style="--kc:${k.color}"></button>`
        : `<span class="pcheck ro" aria-hidden="true" style="--kc:${k.color}" ${x.done ? 'data-on' : ''}></span>`}
      <button class="pbody" data-open-sheet="plan-item" data-id="${esc(x.id)}">
        ${kindIcon(x.kind, '', x)}
        <span class="ptext"><span class="t">${esc(x.title)}</span>
          ${x.missed ? `<span class="s pmiss">${esc(tr('Ikke fullført'))}</span>` : planMeta(x) ? `<span class="s">${esc(planMeta(x))}</span>` : ''}
          ${x.details ? `<span class="d">${esc(x.details)}</span>` : ''}
          ${ph ? `<span class="s pph">${glyph('shield', 'inl')} ${esc(prehabLine(ph))}</span>` : ''}
          ${x.athleteNote ? `<span class="n">${glyph('chat', 'inl')} ${esc(x.athleteNote)}</span>` : ''}</span>
      </button></div>`;
  }

  // En trening krysset av uten logget økt: spør kort om tid og intensitet, så innlegget i feeden og belastningen blir riktige.
  function askPlanDone(x) {
    if (!x || x.kind !== 'trening' || x.sessionId || x.missed || isFollower() || Plan.athleteId) return false;
    if (x.doneRpe && (x.doneMinutes || x.minutes)) return false;
    openSheet('plan-done', x.id);
    return true;
  }

  function planBacklogHtml() {
    Plan.loadBacklog();
    const n = (Plan.backlog || []).length;
    if (!n) return '';
    return `<button type="button" class="card tap pback" data-action="plan-backlog">
      <span class="pback-ic">${glyph('watch')}</span>
      <span class="pback-t"><b>${n} ${esc(tr(n === 1 ? 'avkrysset økt mangler tid' : 'avkryssede økter mangler tid'))}</b><small>${esc(tr('Fyll inn hvor lenge og hvor hardt, så blir belastningen og innleggene riktige.'))}</small></span>
      <span class="pback-go">${esc(tr('Fyll inn'))}</span></button>`;
  }

  // Visning i Plan: hele uken, eller én dag om gangen. Huskes på enheten.
  let planToolsOpen = false;
  let planView = localStorage.getItem('pc.planView') === 'dag' ? 'dag' : 'uke';
  let planDaySel = null;
  // «Ikke gjort»-widgeten: avhuket rad står med Angre i 2 sekunder før den lagres og forsvinner.
  const PlanTick = {
    pending: new Map(),
    tick(id) {
      if (this.pending.has(id)) return;
      const row = document.querySelector(`.ptodo-row[data-id="${CSS.escape(id)}"]`);
      if (row) { row.classList.add('ticked'); const c = row.querySelector('.pcheck'); if (c) c.setAttribute('aria-pressed', 'true'); }
      const t = setTimeout(async () => {
        this.pending.delete(id);
        const r = document.querySelector(`.ptodo-row[data-id="${CSS.escape(id)}"]`);
        if (r) r.classList.add('gone');
        try { await Plan.update(id, { done: true }); const x = Plan.find(id); if (x) askPlanDone(x); } catch (e) { toast(e.message, true); }
        setTimeout(() => { if (tab === 'plan') render(); }, r ? 220 : 0);
      }, 2000);
      this.pending.set(id, t);
    },
    undo(id) {
      clearTimeout(this.pending.get(id)); this.pending.delete(id);
      const row = document.querySelector(`.ptodo-row[data-id="${CSS.escape(id)}"]`);
      if (row) { row.classList.remove('ticked'); const c = row.querySelector('.pcheck'); if (c) c.setAttribute('aria-pressed', 'false'); }
    },
  };
  function planTodoHtml(days, todayK) {
    if (!Plan.canWrite || isFollower()) return '';
    const open = [];
    for (const d of days) for (const x of Plan.day(d)) if (!x.done || PlanTick.pending.has(x.id)) open.push([d, x]);
    if (!open.length) return '';
    const dayLabel = (d) => (d === todayK ? 'I dag' : d === PC.addDays(todayK, 1) ? 'I morgen' : d < todayK ? `${tr(DAY_NAMES[(new Date(d + 'T12:00').getDay() + 6) % 7])} · ikke gjort` : tr(DAY_NAMES[(new Date(d + 'T12:00').getDay() + 6) % 7]));
    const show = open.slice(0, 6);
    return `<section class="card ptodo"><div class="ptodo-h"><b>Ikke gjort</b><span class="muted small">${open.length} igjen denne uken</span></div>
      ${show.map(([d, x]) => {
        const k = PLAN_KINDS[x.kind] || PLAN_KINDS.notat; const pend = PlanTick.pending.has(x.id);
        return `<div class="ptodo-row${pend ? ' ticked' : ''}${d < todayK ? ' late' : ''}" data-id="${esc(x.id)}">
          <button class="pcheck" data-action="ptodo-tick" data-id="${esc(x.id)}" aria-pressed="${pend}" aria-label="Marker som gjort" style="--kc:${k.color}"></button>
          <button class="ptodo-t" data-open-sheet="plan-item" data-id="${esc(x.id)}"><span class="t">${esc(x.title)}</span><span class="s">${esc(dayLabel(d))}${planMeta(x) ? ' · ' + esc(planMeta(x)) : ''}</span></button>
          <button class="ptodo-undo" data-action="ptodo-undo" data-id="${esc(x.id)}">Angre</button></div>`;
      }).join('')}
      ${open.length > show.length ? `<p class="muted small" style="margin:6px 0 0">+ ${open.length - show.length} til lenger ned</p>` : ''}</section>`;
  }

  function viewPlan() {
    Plan.ensure();
    const follower = isFollower();
    const [from, to] = Plan.range();
    const todayK = today();
    const st = Plan.stats();
    const picker = follower && followed && followed.filter((f) => !f.locked).length > 1
      ? `<div class="chips" style="margin-bottom:12px">${followed.filter((f) => !f.locked).map((f) => `<button class="chip" data-action="plan-athlete" data-id="${esc(f.athleteId)}" aria-pressed="${f.athleteId === Plan.athleteId}">${esc(f.summary.name)}</button>`).join('')}</div>`
      : '';
    const who = follower ? (followed || []).find((f) => f.athleteId === Plan.athleteId) : null;
    if (follower && !Plan.athleteId) {
      return `<div class="screen-head"><h1>Plan</h1></div>
        <div class="empty">${followed == null ? 'Laster…' : 'Du følger ingen utøvere ennå. Når en utøver godkjenner deg, kan du se og lage ukeplanen deres her.'}</div>`;
    }
    const days = Array.from({ length: 7 }, (_, i) => PC.addDays(from, i));
    const strip = days.map((d, i) => {
      const its = Plan.day(d);
      const kinds = [...new Set(its.map((x) => x.kind))].slice(0, 4);
      return `<button class="dcell ${d === todayK ? 'today' : ''}${planView === 'dag' && d === planDaySel ? ' sel' : ''}" data-action="plan-jump" data-id="${d}" ${planView === 'dag' ? `aria-pressed="${d === planDaySel}"` : ''}>
        <span class="dn">${esc(tr(DAY_NAMES[i]).slice(0, 2))}</span><span class="dd">${Number(d.slice(8))}</span>
        <span class="dots">${kinds.map((k) => `<i style="background:${PLAN_KINDS[k].color}"></i>`).join('')}</span></button>`;
    }).join('');
    if (!planDaySel || planDaySel < from || planDaySel > to) planDaySel = todayK >= from && todayK <= to ? todayK : from;
    const dayMode = planView === 'dag';
    const ready = Plan.loadedKey === Plan.key() && !Plan.error;
    const body = Plan.loadedKey !== Plan.key() ? '<p class="muted">Laster…</p>'
      : Plan.error ? `<div class="empty">${esc(Plan.error)}<br><button class="btn small ghost" style="margin-top:10px" data-action="plan-reload">Prøv igjen</button></div>`
      : dayMode ? planDayFull(planDaySel, days.indexOf(planDaySel), todayK)
      : days.map((d, i) => {
        const its = Plan.day(d);
        return `<section class="pday" id="day-${d}">
          <div class="pday-h"><h2>${DAY_NAMES[i]} <span class="muted">${esc(shortDate(d))}</span>${d === todayK ? ' <span class="pill">I dag</span>' : ''}</h2>
            ${Plan.canWrite ? `<button class="addbtn" data-open-sheet="plan-new" data-id="${d}" aria-label="Legg til ${LANG === 'nb' ? DAY_NAMES[i].toLowerCase() : DAY_NAMES[i]}">+</button>` : ''}</div>
          ${its.length ? `<div class="list plist">${its.map(planItemHtml).join('')}</div>`
            : `<div class="pempty">${Plan.canWrite ? `<button class="back" data-open-sheet="plan-new" data-id="${d}">Ingenting planlagt · Legg til</button><button class="pe-idea" data-open-sheet="idea" data-id="${d}">${glyph('bulb', 'inl')} ${esc(tr('Foreslå økt'))}</button>` : 'Ingenting planlagt'}</div>`}
        </section>`;
      }).join('');
    return `<div class="screen-head"><div><div class="greet">${who ? esc(who.summary.name) : 'Ukeplan'}</div><h1>Plan</h1></div>
        ${Plan.canWrite ? `<div class="ph-btns"><button class="btn small idea-btn" data-open-sheet="idea" data-id="${dayMode ? planDaySel : todayK >= from && todayK <= to ? todayK : from}">${glyph('bulb', 'inl')} ${esc(tr('Foreslå økt'))}</button><button class="btn small" data-open-sheet="plan-new" data-id="${todayK >= from && todayK <= to ? todayK : from}">+ Legg til</button></div>` : ''}</div>
      ${picker}
      <div class="weeknav">
        <button class="iconbtn" data-action="plan-week" data-id="-1" aria-label="Forrige uke">‹</button>
        <button class="wk" data-action="cal-open" aria-label="Velg dato i kalenderen"><b>Uke ${isoWeek(from)} <span class="calico" aria-hidden="true">▾</span></b><span class="muted small">${esc(shortDate(from))} – ${esc(shortDate(to))}</span></button>
        <button class="iconbtn" data-action="plan-week" data-id="1" aria-label="Neste uke">›</button>
      </div>
      ${weekStartOf(todayK) !== from ? `<div style="text-align:center;margin:-4px 0 8px"><button class="back small" data-action="plan-week" data-id="0">Gå til denne uken</button></div>` : ''}
      <div class="seg seg2 pview" role="group" aria-label="Visning">
        <button type="button" data-action="plan-view" data-id="uke" aria-pressed="${!dayMode}">Uke</button>
        <button type="button" data-action="plan-view" data-id="dag" aria-pressed="${dayMode}">Dag</button></div>
      <div class="dstrip">${strip}</div>
      ${!follower ? planBacklogHtml() : ''}
      ${!dayMode && ready ? planTodoHtml(days, todayK) : ''}
      ${!dayMode && st.total ? `<div class="psum">
        <div><b>${st.done}/${st.total}</b><span>gjort</span></div>
        <div><b>${st.sessions}</b><span>økter</span></div>
        <div><b>${st.minutes}</b><span>min trening</span></div>
        <div><b>${fmt(st.load, 0)}</b><span>planlagt belastning</span></div>
      </div><div class="pbar"><i style="width:${Math.round((st.done / st.total) * 100)}%"></i></div>` : ''}
      ${!follower && !dayMode ? planWsHtml(from) : ''}
      ${body}
      ${Plan.canWrite && ready && st.total && !follower ? `<p class="muted small pdrag-hint">${glyph('move', 'inl')} ${esc(tr('Hold på et punkt og dra det til en annen dag.'))}</p>` : ''}
      ${Plan.canWrite && Plan.loadedKey === Plan.key() && !Plan.error ? `<details class="ptools"${planToolsOpen ? ' open' : ''}><summary><span>${glyph('repeat', 'inl')} Maler og kopiering</span><span class="chev" aria-hidden="true">›</span></summary><div class="list">
        ${dayMode && Plan.day(planDaySel).length ? `<button class="setting" data-open-sheet="tpl-save" data-id="dag:${planDaySel}"><span>Lagre dagen som mal</span><span>›</span></button>` : ''}
        ${st.total ? `<button class="setting" data-open-sheet="tpl-save" data-id="uke"><span>Lagre uken som mal</span><span>›</span></button>` : ''}
        <button class="setting" data-open-sheet="tpl-save" data-id="maned"><span>Lagre fire uker som mal</span><span>›</span></button>
        <button class="setting" data-open-sheet="tpl-list"><span>Bruk en mal</span><span>›</span></button>
        <button class="setting" data-open-sheet="prog-import"><span>Importer program fra PDF</span><span>›</span></button>
        ${st.total ? `<button class="setting" data-action="plan-copy" data-id="1"><span>Kopier uken til neste uke</span><span>›</span></button>
        <button class="setting" data-action="plan-copy" data-id="4"><span>Gjenta uken de neste 4 ukene</span><span>›</span></button>`
          : `<button class="setting" data-action="plan-copy-prev"><span>Hent fra forrige uke</span><span>›</span></button>`}
      </div></details>` : ''}
      ${follower && !Plan.canWrite ? '<p class="muted small" style="margin-top:14px">Du kan se planen. Bare utøveren og trenere kan endre den.</p>' : ''}
`;
  }

  // Inngang til Ukestruktur fra ukeplanen: samme uke sett som hele hverdagen, ikke bare øktene.
  // Kortet sier hva funksjonen er, viser belastningen dag for dag og det viktigste den ser.
  function planWsHtml(from) {
    let r;
    try { r = wsCompute(from); } catch (e) { return ''; }
    const L = ['M', 'T', 'O', 'T', 'F', 'L', 'S'];
    const bars = r.days.map((d, i) => `<span class="pws-d${d.date === today() ? ' now' : ''}"><i class="l-${d.load}" style="--i:${i}"></i><small>${L[i]}</small></span>`).join('');
    const rest = r.days.filter((d) => d.load === 'hvile').length;
    const warn = (r.tips || []).find((x) => x.warn);
    const facts = state.normalWeek
      ? `${r.hard} ${esc(tr(r.hard === 1 ? 'hard dag' : 'harde dager'))} · ${rest} ${esc(tr(rest === 1 ? 'hviledag' : 'hviledager'))} · ${esc(tr('søvn'))} ${fmt(r.avgSleep, 1)} ${esc(tr('t'))}`
      : esc(tr('Start med din normale uke. Tar ett minutt.'));
    return `<button type="button" class="card tap pws" data-action="plan-ws" data-id="${from}">
      <span class="pws-top"><span class="pws-ic" aria-hidden="true">${glyph('week')}</span>
        <span class="pws-t"><b>${esc(tr('Ukestruktur'))}</b><small>${esc(tr('Planen sett som hele hverdagen: søvn, skole eller jobb og trening. Viser om harde økter og hvile ligger riktig.'))}</small></span>
        <span class="chev" aria-hidden="true">›</span></span>
      <span class="pws-row"><span class="pws-bars" aria-hidden="true">${bars}</span>
        <span class="pws-f"><b>${facts}</b>${warn ? `<em>${glyph('alert', 'inl')} ${esc(tr(warn.text))}</em>` : `<small>${esc(tr('Trykk for å se dagene og flytte ting rundt'))}</small>`}</span></span>
    </button>`;
  }

  // Dagvisning: én dag med alt, oppsummering og bla til forrige/neste dag.
  function planDayFull(d, i, todayK) {
    const its = Plan.day(d);
    const tr0 = its.filter((x) => x.kind === 'trening');
    const min = tr0.reduce((a, x) => a + (Number(x.minutes) || 0), 0);
    const done = its.filter((x) => x.done && !x.missed).length;
    const name = DAY_NAMES[i >= 0 ? i : (new Date(d + 'T12:00').getDay() + 6) % 7];
    return `<section class="pday pday-full" id="day-${d}">
      <div class="pdf-nav"><button class="iconbtn" data-action="plan-dstep" data-id="-1" aria-label="Forrige dag">‹</button>
        <div class="pdf-title"><h2>${esc(tr(name))}${d === todayK ? ' <span class="pill">I dag</span>' : ''}</h2><span class="muted">${esc(shortDate(d, { day: 'numeric', month: 'long' }))}</span></div>
        <button class="iconbtn" data-action="plan-dstep" data-id="1" aria-label="Neste dag">›</button></div>
      ${its.length ? `<div class="pdf-sum"><div><b>${done}/${its.length}</b><span>gjort</span></div><div><b>${tr0.length}</b><span>${tr0.length === 1 ? 'økt' : 'økter'}</span></div><div><b>${min}</b><span>min trening</span></div></div>
        <div class="pbar"><i style="width:${Math.round(done / its.length * 100)}%"></i></div>` : ''}
      ${its.length ? `<div class="list plist">${its.map(planItemHtml).join('')}</div>`
        : `<div class="empty">Ingenting planlagt denne dagen.</div>`}
      ${Plan.canWrite ? `<button class="btn block ghost" style="margin-top:12px" data-open-sheet="plan-new" data-id="${d}">+ Legg til ${esc(tr(name).toLowerCase())}</button>
        <button class="btn block idea-btn" style="margin-top:8px" data-open-sheet="idea" data-id="${d}">${glyph('bulb', 'inl')} ${esc(tr('Foreslå en økt for meg'))}</button>
        <div class="pdf-more"><button class="back small" data-open-sheet="plan-hist" data-id="${d}">${esc(tr('Hent fra loggen'))}</button>${its.length ? `<button class="back small" data-open-sheet="tpl-save" data-id="dag:${d}">${esc(tr('Lagre dagen som mal'))}</button>` : ''}</div>` : ''}
    </section>`;
  }

  // ---------- Kalender i planen ----------
  // Måned for måned som på iPhone: piler eller sveip for å bla, måned og år velges fra hjul (native select),
  // og et trykk på en dato åpner den uken og blar til dagen.
  const Cal = { m: null };
  function calHtml() {
    const [y, mo] = Cal.m.split('-').map(Number);
    const dim = new Date(y, mo, 0).getDate();
    const last = `${Cal.m}-${String(dim).padStart(2, '0')}`;
    const weeks = [];
    for (let w = weekStartOf(Cal.m + '-01'); w <= last; w = PC.addDays(w, 7)) weeks.push(w);
    const todayK = today();
    const yNow = Number(todayK.slice(0, 4));
    const years = [];
    for (let i = Math.min(y, yNow - 5); i <= Math.max(y, yNow + 5); i++) years.push(i);
    const months = Array.from({ length: 12 }, (_, i) => new Date(2026, i, 15).toLocaleDateString(LOC, { month: 'long' }));
    const sel = Plan.week;
    return `<div class="calhead">
        <button type="button" class="iconbtn" data-action="cal-step" data-id="-1" aria-label="Forrige måned">‹</button>
        <div class="calsel">
          <select data-cal="m" aria-label="Måned">${months.map((n, i) => `<option value="${i + 1}" ${i + 1 === mo ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
          <select data-cal="y" aria-label="År">${years.map((n) => `<option value="${n}" ${n === y ? 'selected' : ''}>${n}</option>`).join('')}</select>
        </div>
        <button type="button" class="iconbtn" data-action="cal-step" data-id="1" aria-label="Neste måned">›</button>
      </div>
      <div class="calgrid" id="cal-grid">
        <span class="calwk">${esc(tr('Uke'))}</span>${DAY_NAMES.map((d) => `<span class="caldn">${esc(tr(d).slice(0, 2))}</span>`).join('')}
        ${weeks.map((w) => `<span class="calwk">${isoWeek(w)}</span>` + Array.from({ length: 7 }, (_, i) => {
          const d = PC.addDays(w, i);
          const cls = [d.slice(0, 7) !== Cal.m ? 'out' : '', d === todayK ? 'today' : '', w === sel ? 'sel' : ''].filter(Boolean).join(' ');
          return `<button type="button" class="calday ${cls}" data-action="cal-pick" data-id="${d}" aria-label="${esc(shortDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}">${Number(d.slice(8))}</button>`;
        }).join('')).join('')}
      </div>
      <button type="button" class="btn block ghost" style="margin-top:14px" data-action="cal-pick" data-id="${todayK}">I dag</button>`;
  }
  function calPaint() { const r = $('#cal-root'); if (r) r.innerHTML = calHtml(); }
  function calStep(n) {
    const [y, mo] = Cal.m.split('-').map(Number);
    const d = new Date(y, mo - 1 + n, 1);
    Cal.m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    calPaint();
  }
  function calPick(d) {
    Plan.week = weekStartOf(d);
    planDaySel = d;
    closeSheet();
    render();
    // Planen for uken lastes kanskje fra serveren først: prøv å bla til dagen en liten stund.
    let n = 0;
    const go = () => {
      const el = document.getElementById('day-' + d);
      if (el && Plan.loadedKey === Plan.key()) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        el.classList.add('flash');
        setTimeout(() => el.classList.remove('flash'), 1400);
      } else if (n++ < 25) setTimeout(go, 120);
    };
    setTimeout(go, 60);
  }
  // Energikortet: sveip til siden (eller trykk på en dag) for å se målet for hver dag i uken.
  let enDay = null, enTouch = null;
  function enStep(dir) {
    const mon = weekStartOf(today()); const cur = enDay || today();
    const n = PC.addDays(cur, dir);
    if (n < mon || n > PC.addDays(mon, 6)) return;
    enDay = n === today() ? null : n;
    render();
    const c = document.querySelector('.energy-card'); if (c) { c.classList.remove('en-swipe-l', 'en-swipe-r'); void c.offsetWidth; c.classList.add(dir > 0 ? 'en-swipe-l' : 'en-swipe-r'); }
  }
  document.addEventListener('touchstart', (e) => {
    enTouch = e.target.closest && e.target.closest('.energy-card') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!enTouch) return;
    const dx = e.changedTouches[0].clientX - enTouch.x, dy = e.changedTouches[0].clientY - enTouch.y;
    enTouch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) enStep(dx < 0 ? 1 : -1);
  }, { passive: true });
  let calTouch = null;
  document.addEventListener('touchstart', (e) => {
    calTouch = e.target.closest && e.target.closest('#cal-grid') ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
  }, { passive: true });
  document.addEventListener('touchend', (e) => {
    if (!calTouch) return;
    const dx = e.changedTouches[0].clientX - calTouch.x, dy = e.changedTouches[0].clientY - calTouch.y;
    calTouch = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) calStep(dx < 0 ? 1 : -1);
  }, { passive: true });

  // ---------- Ukesmaler ----------
  // En uke med planpunkter lagret under et navn. Kan legges inn i én eller flere uker fremover,
  // i egen plan eller (for trenere) i en utøvers plan. Gratis og lokal modus lagrer malene på enheten.
  const Templates = {
    list: null,
    local() { return !token || !isPaid(); },
    async load() {
      if (this.local()) { this.list = (state.templates || []).slice(); return this.list; }
      try {
        // Maler laget i gratisversjonen flyttes til kontoen ved første lasting som Pro.
        for (const t of (state.templates || []).splice(0)) await api('POST', '/api/templates', { name: t.name, items: t.items, span: tplSpan(t) });
        if (state.templates && !state.templates.length) { delete state.templates; touch(); }
        this.list = (await api('GET', '/api/templates')).templates;
      } catch (e) { this.list = this.list || []; throw e; }
      return this.list;
    },
    find(id) { return (this.list || []).find((x) => x.id === id); },
    // Punktene som dager etter start (0 = startdagen). days = hvor mange dager malen dekker.
    fromRange(items, start, days) {
      return items.map((x) => Object.assign(Plan.clean(x), { day: Math.round((new Date(x.date + 'T12:00:00') - new Date(start + 'T12:00:00')) / 864e5) }))
        .map(({ date, ...x }) => x)
        .filter((x) => x.day >= 0 && x.day < days);
    },
    fromWeek(items, monday) { return this.fromRange(items, monday, 7); },
    async save(name, items, span) {
      span = TPL_SPANS[span] ? span : 'uke';
      if (this.local()) {
        const t = { id: uid(), name, items, span, createdAt: Date.now() };
        state.templates = (state.templates || []).concat(t);
        touch();
        this.list = state.templates.slice();
        return t;
      }
      const r = await api('POST', '/api/templates', { name, items, span });
      this.list = (this.list || []).concat(r.template);
      return r.template;
    },
    async remove(id) {
      if (this.local()) { state.templates = (state.templates || []).filter((x) => x.id !== id); touch(); }
      else await api('DELETE', `/api/templates/${id}`);
      this.list = (this.list || []).filter((x) => x.id !== id);
    },
    // Legger malen inn fra hver startdato (mandager for uke og måned, vanlige datoer for økt og dag). Returnerer antall punkter.
    async apply(tpl, starts) {
      const all = [];
      for (const mon of starts) for (const x of tpl.items) {
        const { day, ...rest } = x;
        all.push(Object.assign({}, rest, { date: PC.addDays(mon, day) }));
      }
      for (let i = 0; i < all.length; i += 60) await Plan.add(all.slice(i, i + 60));
      return all.length;
    },
    summary(items) {
      const n = (k) => items.filter((x) => x.kind === k).length;
      const parts = [[n('trening'), 'økt', 'økter'], [n('maltid'), 'måltid', 'måltider'], [n('restitusjon'), 'restitusjon', 'restitusjon'], [n('notat'), 'notat', 'notater']]
        .filter(([c]) => c).map(([c, one, many]) => `${c} ${c === 1 ? one : many}`);
      const days = new Set(items.map((x) => x.day)).size;
      return days > 1 ? `${parts.join(' · ') || 'Tom'} · ${days} dager` : parts.join(' · ') || 'Tom';
    },
  };

  // ---------- Maler: én økt, én dag, én uke eller fire uker ----------
  const TPL_SPANS = {
    okt: { label: 'Økt', days: 1 },
    dag: { label: 'Dag', days: 1 },
    uke: { label: 'Uke', days: 7 },
    maned: { label: 'Måned', days: 28 },
  };
  const tplSpan = (t) => (TPL_SPANS[t && t.span] ? t.span : 'uke');
  // Henter planpunktene i et datointervall (for å lagre fire uker som mal).
  async function planRange(from, to) {
    if (Plan.local()) return (state.plan || []).filter((x) => x.date >= from && x.date <= to);
    return (await api('GET', `${Plan.base()}?from=${from}&to=${to}`)).items || [];
  }
  // Hva som lagres som mal, ut fra hvor man trykket: «okt:ID», «dag:DATO», «uke» eller «maned».
  async function tplSource(ref) {
    const [span, arg] = String(ref || 'uke').split(':');
    if (span === 'okt') { const x = Plan.find(arg); return { span, start: x ? x.date : today(), items: x ? [x] : [] }; }
    if (span === 'dag') return { span, start: arg, items: Plan.day(arg) };
    if (span === 'maned') { const to = PC.addDays(Plan.week, 27); return { span, start: Plan.week, items: await planRange(Plan.week, to) }; }
    return { span: 'uke', start: Plan.week, items: Plan.items };
  }
  function tplSaveTitle(ref) {
    const span = String(ref || 'uke').split(':')[0];
    return { okt: 'Lagre økten som mal', dag: 'Lagre dagen som mal', maned: 'Lagre fire uker som mal' }[span] || 'Lagre uken som mal';
  }

  // ---------- Fra loggen: økter og måltider du har logget, inn i planen ----------
  function planHistHtml(date) {
    const since = PC.addDays(today(), -42);
    const seen = new Set();
    const sess = sortDesc((state.sessions || []).filter((s) => s.date >= since), 'date').filter((s) => {
      const k = [s.title || '', s.type, s.minutes || '', s.rpe || ''].join('|');
      if (seen.has(k)) return false; seen.add(k); return true;
    }).slice(0, 12);
    const meals = new Map();
    for (const f of (state.foods || []).filter((x) => x.date >= PC.addDays(today(), -21))) {
      const k = f.date + '|' + f.meal;
      if (!meals.has(k)) meals.set(k, []);
      meals.get(k).push(f);
    }
    const mealRows = [...meals.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12);
    const dishes = (state.dishes || []).slice(-8).reverse();
    const sessRow = (s) => {
      const name = s.title || tr(SESSION_TYPES[s.type] || s.type || 'Økt');
      const meta = [shortDate(s.date), s.minutes ? `${s.minutes} min` : '', s.rpe != null ? `RPE ${s.rpe}` : ''].filter(Boolean).join(' · ');
      return `<button type="button" class="ph-row" data-action="plan-hist-add" data-id="s:${esc(s.id)}" data-date="${date}">
        ${kindIcon('trening', '', { kind: 'trening', sessionType: s.type })}<span class="ph-t"><b>${esc(name)}</b><small>${esc(meta)}</small></span><span class="ph-add" aria-hidden="true">+</span></button>`;
    };
    const mealRow = ([k, list]) => {
      const [d, meal] = k.split('|');
      const kcal = Math.round(PC.foodTotals(list).sum.kcal || 0);
      const names = list.map((x) => x.name).slice(0, 3).join(', ') + (list.length > 3 ? ` +${list.length - 3}` : '');
      return `<button type="button" class="ph-row" data-action="plan-hist-add" data-id="m:${esc(k)}" data-date="${date}">
        ${kindIcon('maltid', '', { kind: 'maltid' })}<span class="ph-t"><b>${esc(tr(PC.MEALS[meal] || 'Måltid'))} · ${esc(shortDate(d))}</b><small>${esc(names)}${kcal ? ` · ${kcal} kcal` : ''}</small></span><span class="ph-add" aria-hidden="true">+</span></button>`;
    };
    const dishRow = (x) => `<button type="button" class="ph-row" data-action="plan-hist-add" data-id="r:${esc(x.id)}" data-date="${date}">
        ${kindIcon('maltid', '', { kind: 'maltid' })}<span class="ph-t"><b>${esc(x.name)}</b><small>${esc(tr('Egen rett'))}</small></span><span class="ph-add" aria-hidden="true">+</span></button>`;
    const dayIdx = (new Date(date + 'T12:00:00').getDay() + 6) % 7;
    return `<p class="muted small" style="margin-top:-4px">${esc(tr('Trykk for å legge inn i planen'))} <b>${esc(tr(DAY_NAMES[dayIdx]).toLowerCase())} ${esc(shortDate(date))}</b></p>
      <h4 class="sec">${esc(tr('Økter du har logget'))}</h4>
      ${sess.length ? `<div class="ph-list">${moreRows(sess.map(sessRow), 'ph-list')}</div>` : `<p class="muted small">${esc(tr('Ingen økter de siste seks ukene.'))}</p>`}
      <h4 class="sec">${esc(tr('Måltider du har logget'))}</h4>
      ${mealRows.length ? `<div class="ph-list">${moreRows(mealRows.map(mealRow), 'ph-list')}</div>` : `<p class="muted small">${esc(tr('Ingen måltider de siste tre ukene.'))}</p>`}
      ${dishes.length ? `<h4 class="sec">${esc(tr('Mine retter'))}</h4><div class="ph-list">${moreRows(dishes.map(dishRow), 'ph-list')}</div>` : ''}`;
  }
  // Gjør en logget økt, et måltid eller en rett om til et planpunkt.
  function planHistItem(ref, date) {
    const [k, ...rest] = String(ref).split(':');
    const id = rest.join(':');
    if (k === 's') {
      const s = (state.sessions || []).find((x) => x.id === id);
      if (!s) return null;
      return { date, kind: 'trening', title: (s.title || tr(SESSION_TYPES[s.type] || s.type || 'Økt')).slice(0, 80), sessionType: s.type || null,
        minutes: s.minutes || null, rpe: s.rpe != null ? s.rpe : null, details: s.note || '', exercises: Array.isArray(s.exercises) && s.exercises.length ? s.exercises : undefined };
    }
    if (k === 'm') {
      const [d, meal] = id.split('|');
      const list = (state.foods || []).filter((x) => x.date === d && x.meal === meal);
      if (!list.length) return null;
      const kcal = Math.round(PC.foodTotals(list).sum.kcal || 0);
      return { date, kind: 'maltid', title: tr(PC.MEALS[meal] || 'Måltid'), time: '',
        details: list.map((x) => `${x.name}${x.grams ? ` (${fmt(x.grams, 0)} g)` : ''}`).join('\n') + (kcal ? `\n${kcal} kcal` : '') };
    }
    if (k === 'r') {
      const x = (state.dishes || []).find((y) => y.id === id);
      if (!x) return null;
      return { date, kind: 'maltid', title: String(x.name).slice(0, 80), details: tr('Egen rett') };
    }
    return null;
  }

  // ---------- Dra et planpunkt til en annen dag ----------
  // Hold fingeren på punktet litt, så kan det dras til en annen dag (i ukevisningen eller i dagstripen øverst).
  const PlanDrag = {
    t: null, x0: 0, y0: 0, id: null, el: null, ghost: null, on: false, target: null, swallow: false,
    down(e) {
      const it = e.target.closest('.pitem[data-drag]');
      if (!it || e.button > 0 || tab !== 'plan') return;
      this.cancel();
      this.id = it.dataset.drag; this.el = it; this.x0 = e.clientX; this.y0 = e.clientY;
      this.t = setTimeout(() => this.start(e), 380);
    },
    start() {
      const x = Plan.find(this.id);
      if (!x || !this.el) return;
      if (!(Plan.canWrite && Plan.mine(x))) { toast(tr('Bare den som la inn punktet kan flytte det'), true); return this.cancel(); }
      this.on = true;
      const r = this.el.getBoundingClientRect();
      const g = this.el.cloneNode(true);
      g.className = 'pitem pdrag-ghost';
      g.style.width = r.width + 'px';
      document.body.appendChild(g);
      this.ghost = g; this.dx = this.x0 - r.left; this.dy = this.y0 - r.top;
      this.el.classList.add('pdrag-src');
      document.body.classList.add('pdragging');
      if (navigator.vibrate) navigator.vibrate(12);
      this.place(this.x0, this.y0);
    },
    move(e) {
      if (!this.id) return;
      if (!this.on) {
        if (Math.hypot(e.clientX - this.x0, e.clientY - this.y0) > 8) this.cancel();
        return;
      }
      e.preventDefault();
      this.place(e.clientX, e.clientY);
      if (e.clientY < 90) window.scrollBy(0, -14); else if (e.clientY > window.innerHeight - 120) window.scrollBy(0, 14);
    },
    place(cx, cy) {
      if (!this.ghost) return;
      this.ghost.style.transform = `translate(${cx - this.dx}px, ${cy - this.dy}px)`;
      this.ghost.style.visibility = 'hidden';
      const under = document.elementFromPoint(cx, cy);
      this.ghost.style.visibility = '';
      const cell = under && under.closest('.dcell[data-id], .pday[id^="day-"]');
      const date = cell ? (cell.dataset.id || cell.id.slice(4)) : null;
      if (this.target && this.target !== cell) this.target.classList.remove('pdrop');
      this.target = cell; this.date = date;
      if (cell) cell.classList.add('pdrop');
    },
    async up() {
      const was = this.on, id = this.id, date = this.date;
      this.cancel();
      if (!was) return;
      this.swallow = true; setTimeout(() => { this.swallow = false; }, 400);
      const x = Plan.find(id);
      if (!x || !date || date === x.date) return;
      try {
        await Plan.update(id, { date });
        Plan.loadedKey = null;
        const dayIdx = (new Date(date + 'T12:00:00').getDay() + 6) % 7;
        toast(`${tr('Flyttet til')} ${tr(DAY_NAMES[dayIdx]).toLowerCase()} ${shortDate(date)}`);
        render();
      } catch (err) { toast(err.message, true); }
    },
    cancel() {
      clearTimeout(this.t); this.t = null;
      if (this.ghost) this.ghost.remove();
      if (this.el) this.el.classList.remove('pdrag-src');
      if (this.target) this.target.classList.remove('pdrop');
      document.body.classList.remove('pdragging');
      Object.assign(this, { id: null, el: null, ghost: null, on: false, target: null, date: null });
    },
  };
  document.addEventListener('pointerdown', (e) => PlanDrag.down(e));
  document.addEventListener('pointermove', (e) => PlanDrag.move(e), { passive: false });
  document.addEventListener('touchmove', (e) => {
    if (!PlanDrag.on) return;
    e.preventDefault();
    const t = e.touches[0]; if (t) PlanDrag.place(t.clientX, t.clientY);
  }, { passive: false });
  document.addEventListener('touchend', () => { if (PlanDrag.on) PlanDrag.up(); });
  document.addEventListener('pointerup', () => PlanDrag.up());
  document.addEventListener('pointercancel', () => { if (!PlanDrag.on) PlanDrag.cancel(); });
  document.addEventListener('contextmenu', (e) => { if (PlanDrag.id) e.preventDefault(); });
  document.addEventListener('click', (e) => { if (PlanDrag.swallow) { e.preventDefault(); e.stopPropagation(); PlanDrag.swallow = false; } }, true);

  function tplListHtml() {
    if (Templates.list == null) return '<p class="muted">Laster…</p>';
    const target = Plan.athleteId ? ((followed || []).find((f) => f.athleteId === Plan.athleteId) || { summary: { name: 'utøveren' } }).summary.name : null;
    return `${target ? `<p class="muted small" style="margin-top:-4px">Legges inn i planen til <b>${esc(target)}</b>.</p>` : ''}
      ${Templates.list.length ? `<div class="list">${Templates.list.slice().sort((a, b) => Object.keys(TPL_SPANS).indexOf(tplSpan(a)) - Object.keys(TPL_SPANS).indexOf(tplSpan(b))).map((t) => `<div class="item"><div style="flex:1;min-width:0">
          <div class="t"><span class="tpl-span s-${tplSpan(t)}">${esc(tr(TPL_SPANS[tplSpan(t)].label))}</span>${esc(t.name)}</div><div class="s">${esc(Templates.summary(t.items))}</div></div>
          <div style="display:flex;gap:6px">
            <button class="btn small" data-open-sheet="tpl-apply" data-id="${esc(t.id)}">Bruk</button>
            <button class="btn small ghost danger" data-action="plan-tpl-del" data-id="${esc(t.id)}" data-name="${esc(t.name)}" aria-label="Slett ${esc(t.name)}">Slett</button>
          </div></div>`).join('')}</div>`
        : '<div class="empty">Ingen maler ennå.<br>Lagre en økt (trykk på den i planen), en dag, en uke eller fire uker under <b>Maler og kopiering</b>.</div>'}`;
  }

  function tplApplyHtml(t) {
    const span = tplSpan(t);
    const start = Plan.week || weekStartOf(today());
    const chip = (x) => `<span class="tpl-chip" style="border-color:${(PLAN_KINDS[x.kind] || PLAN_KINDS.notat).color}">${esc(x.time ? x.time + ' ' : '')}${esc(x.title)}</span>`;
    let preview, pick;
    if (span === 'okt' || span === 'dag') {
      // Én økt eller én dag: velg en eller flere datoer de neste to ukene.
      const t0 = today();
      const first = start > t0 ? start : t0;
      const dates = Array.from({ length: 21 }, (_, i) => PC.addDays(first, i));
      preview = `<div class="tpl-days"><div>${t.items.map(chip).join('')}</div></div>`;
      pick = `<h3 style="margin:16px 0 6px">${esc(tr('Legg inn på'))}</h3>
        <div class="tpl-dates">${dates.map((d, i) => { const di = (new Date(d + 'T12:00:00').getDay() + 6) % 7;
          return `<label class="tpl-date${di === 0 ? ' mon' : ''}"><input type="checkbox" name="week" value="${d}"${i === 0 ? ' checked' : ''}><span><small>${esc(tr(DAY_NAMES[di]).slice(0, 2))}</small><b>${Number(d.slice(8))}</b></span></label>`; }).join('')}</div>`;
    } else {
      const span4 = span === 'maned';
      const weeks = Array.from({ length: span4 ? 16 : 12 }, (_, i) => PC.addDays(start, 7 * i));
      const byDay = Array.from({ length: span4 ? 28 : 7 }, (_, i) => [i, t.items.filter((x) => x.day === i)]).filter(([, its]) => its.length);
      preview = `<div class="tpl-days">${byDay.map(([i, its]) => `<div><b>${span4 ? `${esc(tr('Uke'))} ${Math.floor(i / 7) + 1} · ` : ''}${esc(tr(DAY_NAMES[i % 7]).slice(0, 3))}</b> ${its.map(chip).join('')}</div>`).join('')}</div>`;
      pick = `<h3 style="margin:16px 0 6px">${esc(tr(span4 ? 'Start i uke' : 'Legg inn i uke'))}</h3>
      <div class="list tpl-weeks">${weeks.map((w, i) => `<label class="setting" style="cursor:pointer"><span>Uke ${isoWeek(w)}${span4 ? `–${isoWeek(PC.addDays(w, 21))}` : ''} <span class="muted small">${esc(shortDate(w))} – ${esc(shortDate(PC.addDays(w, span4 ? 27 : 6)))}</span></span>
          <input type="checkbox" name="week" value="${w}"${i === 0 ? ' checked' : ''}></label>`).join('')}</div>`;
    }
    return `<form data-form="tpl-apply" novalidate>
      <input type="hidden" name="id" value="${esc(t.id)}">
      <p class="muted small" style="margin-top:-4px">${esc(Templates.summary(t.items))}</p>
      ${preview}${pick}
      <p class="muted small" style="margin:10px 0">Punktene legges til ved siden av det som allerede står i planen. Ingenting slettes.</p>
      <button class="btn block" type="submit">Legg inn</button></form>`;
  }


  // Energi i dag på Hjem: dagsmål tilpasset dagens trening, hva som mangler, og uken dag for dag.
  // Loggede økter teller; dager uten loggede økter fra i dag og fremover bruker planlagte økter.
  function energyWeek() {
    const t = today();
    const mon = weekStartOf(t);
    // Samme plan som Ukestruktur og Hjem (G2). I dag og fremover teller loggede økter pluss planlagte som gjenstår.
    const wk = WeekPlans.get(mon) || [];
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = PC.addDays(mon, i);
      const own = state.sessions.filter((x) => x.date === d);
      const used = new Set(own.map((x) => x.planId).filter(Boolean));
      const logged = own.map((x) => ({ minutes: x.minutes, rpe: x.rpe, type: x.type }));
      const rest = d >= t ? wk.filter((x) => x.date === d && x.kind === 'trening' && !x.done && !used.has(x.id) && Number(x.minutes) > 0)
        .map((x) => ({ minutes: x.minutes, rpe: x.rpe, type: x.sessionType })) : [];
      days.push({ date: d, sessions: logged.concat(rest), planned: rest.length > 0 && !logged.length });
    }
    const W = PC.weekEnergy(Object.assign({}, state.athlete, Food.needInput()), days);
    if (!W) return null;
    // Eget mål under Kosthold (eller satt av treneren): brukes som snitt, og fordeles likevel etter treningen.
    const g = foodGoalNow();
    if (g && g.kcal && W.avg) {
      const avgCarb = W.days.reduce((a, x) => a + x.carb, 0) / 7;
      for (const x of W.days) {
        const f = x.kcal / W.avg;
        x.kcal = Math.round(g.kcal * f / 10) * 10;
        x.carb = Math.round((g.carb || avgCarb) * (avgCarb ? x.carb / avgCarb : 1));
        x.prot = g.prot || x.prot; x.fat = g.fat || x.fat;
      }
      W.avg = Math.round(W.days.reduce((a, x) => a + x.kcal, 0) / 7 / 10) * 10;
      W.custom = true;
    }
    return W;
  }

  // Dagsmålet for én dato: samme tall som energikortet på Hjem (mer på treningsdager, mindre på hviledager).
  function dayTarget(date) {
    const W = energyWeek();
    const D = W && W.days.find((x) => x.date === date);
    if (D) return D;
    if (foodGoalNow() && foodGoalNow().kcal) return Food.goal();
    const sessions = state.sessions.filter((x) => x.date === date).map((x) => ({ minutes: x.minutes, rpe: x.rpe, type: x.type }));
    const one = PC.weekEnergy(Object.assign({}, state.athlete, Food.needInput()), [{ date, sessions }]);
    return one ? one.days[0] : null;
  }

  // noScan: Hjem for Utøver har skanning i kapselen øverst, så knappen vises ikke to ganger.
  function energyCardHtml(noScan) {
    Plan.ensure();
    const W = energyWeek();
    // Knappene bærer datoen: på en tidligere dag havner maten på den dagen, ikke i dag.
    const quickFor = (d, scan) => `<div class="en-quick${scan ? '' : ' two'}">
        ${scan ? `<button type="button" class="en-qb" data-action="food-scan" data-date="${d}">${SCAN_ICON}<span>Skann</span></button>` : ''}
        <button type="button" class="en-qb" data-action="food-add" data-date="${d}">${glyph('search')}<span>Søk mat</span></button>
        <button type="button" class="en-qb" data-action="food-open" data-date="${d}">${glyph('food')}<span>${esc(tr('Mat'))}</span></button></div>`;
    const quick = quickFor(today(), !noScan);
    if (!W) {
      return `<section class="card energy-card">${quick}
        <button type="button" class="en-empty" data-open-sheet="onboard-profile">
        <span class="en-head"><span class="en-ic">${glyph('food')}</span><b>Energi og makro</b></span>
        <span class="muted small">Legg inn vekten i innsjekken, og høyde, fødselsår og aktivitet under Profil. Da regner appen ut hva du trenger hver dag, tilpasset treningen.</span></button></section>`;
    }
    const t0 = today();
    const t = enDay && W.days.some((x) => x.date === enDay) ? enDay : t0;
    const D = W.days.find((x) => x.date === t);
    const isToday = t === t0, future = t > t0;
    const list = Food.entries(t);
    const e = PC.foodTotals(list).sum;
    const eaten = { kcal: e.kcal || 0, prot: e.prot || 0, carb: e.carb || 0, fat: e.fat || 0 };
    const tip = !isToday ? null : isPaid() ? PC.intakeReminder(eaten, D, new Date().getHours(), { logged: list.length > 0 })
      : { tone: 'info', text: 'Med Utøver får du beskjed om hva du mangler gjennom dagen.' };
    const pct = Math.min(100, Math.round(eaten.kcal / D.kcal * 100));
    const dayLabel = D.sessions ? `${D.planned || future ? 'Planlagt treningsdag' : 'Treningsdag'} · ${D.sessions} ${D.sessions === 1 ? 'økt' : 'økter'}` : 'Hviledag';
    const wname = (d) => new Date(d + 'T12:00').toLocaleDateString(LOC, { weekday: 'long' });
    const title = isToday ? 'Energi i dag' : t === PC.addDays(t0, -1) ? 'Energi i går' : t === PC.addDays(t0, 1) ? 'Energi i morgen' : `Energi ${wname(t)}`;
    const mon = W.days[0].date, sun = W.days[6].date;
    const trainings = Plan.loadedKey === Plan.key() && !Plan.athleteId ? Plan.day(t).filter((x) => x.kind === 'trening') : [];
    const max = Math.max(...W.days.map((x) => x.kcal));
    const min = Math.min(...W.days.map((x) => x.kcal));
    const letters = ['M', 'T', 'O', 'T', 'F', 'L', 'S'];
    // Hver dag er en boks: høyden er målet, oransje fyll er det som er spist (helt full når målet er nådd).
    // Tallet inne i boksen er målet i kcal. Dager fremover er bare omrisset (stripet når trening er planlagt).
    const bars = W.days.map((x, i) => {
      const h = max === min ? 78 : 56 + Math.round((x.kcal - min) / (max - min) * 44);
      const ate = x.date <= t0 ? PC.foodTotals(Food.entries(x.date)).sum.kcal || 0 : 0;
      const p = x.kcal ? Math.min(100, Math.round(ate / x.kcal * 100)) : 0;
      const st = x.date > t0 ? 'fut' : p >= 100 ? 'full' : p > 0 ? 'part' : 'none';
      const lbl = `${wname(x.date)}: mål ${fmt(x.kcal, 0)} kcal${x.date <= t0 ? `, spist ${fmt(ate, 0)} kcal` : ''}${x.sessions ? `, ${x.sessions} ${x.sessions === 1 ? 'økt' : 'økter'}` : ', hviledag'}`;
      return `<button type="button" data-action="en-day" data-id="${x.date}" class="en-day ${st}${x.date === t ? ' on' : ''}${x.date === t0 ? ' today' : ''}${x.sessions ? ' train' : ''}${x.planned ? ' planned' : ''}" aria-label="${esc(lbl)}" aria-pressed="${x.date === t}">
        <span class="en-bar" style="height:${h}%"><i class="en-fill" style="height:${p}%"></i><span class="en-n">${Math.round(x.kcal)}</span>${st === 'full' ? `<span class="en-ok">${glyph('ok')}</span>` : ''}</span>
        <span class="en-dots">${'<b></b>'.repeat(Math.min(3, x.sessions))}</span>
        <span class="en-l">${letters[i]}</span></button>`;
    }).join('');
    const legend = `<div class="en-leg"><span><i class="lg-f"></i>Spist</span><span><i class="lg-t"></i>Mål</span><span><i class="lg-p"></i>Planlagt trening</span></div>`;
    const tipIc = !tip ? '' : tip.tone === 'warn' ? 'alert' : tip.tone === 'ok' ? 'ok' : 'bulb';
    const miss = W.need.missing && W.need.missing.length ? `<p class="muted small en-miss">Legg inn ${esc(PC.joinList ? PC.joinList(W.need.missing) : W.need.missing.join(', '))} under <button type="button" class="back small" data-open-sheet="onboard-profile">Profil</button> for et riktigere tall.</p>` : '';
    return `<section class="card energy-card">
        <div class="en-top"><span class="en-nav"><button type="button" class="en-arr" data-action="en-step" data-id="-1" aria-label="Dagen før" ${t <= mon ? 'disabled' : ''}>‹</button>
            <b class="en-title">${esc(title.charAt(0).toUpperCase() + title.slice(1))}</b>
            <button type="button" class="en-arr" data-action="en-step" data-id="1" aria-label="Dagen etter" ${t >= sun ? 'disabled' : ''}>›</button></span>
          <span class="en-chip${D.sessions ? ' train' : ''}">${glyph(D.sessions ? 'run' : 'sleep', 'inl')} ${esc(dayLabel)}</span></div>
        ${future ? `<div class="en-kcal"><span class="big">${fmt(D.kcal, 0)}</span><span class="muted"> kcal planlagt</span></div>
          <div class="en-plan">${[['Protein', D.prot, 'var(--blue)'], ['Karbo', D.carb, 'var(--green)'], ['Fett', D.fat, 'var(--yellow, #ffcc00)']].map(([l, v, c]) => `<div style="--c:${c}"><small>${l}</small><b>${fmt(v, 0)} g</b></div>`).join('')}</div>
          ${trainings.length ? `<div class="en-sess">${trainings.map((x) => `<span>${kindIcon('trening', 'sm', x)}${esc(x.title)}${x.minutes ? ` · ${x.minutes} min` : ''}</span>`).join('')}</div>` : ''}
          <p class="muted small" style="margin:8px 0 0">${D.sessions ? 'Mer energi og karbohydrater fordi det er trening denne dagen.' : 'Hviledag: litt mindre energi og karbohydrater, samme protein.'}</p>`
        : `<div class="en-kcal"><span class="big">${fmt(eaten.kcal, 0)}</span><span class="muted"> av ${fmt(D.kcal, 0)} kcal${isToday ? '' : ' spist'}</span></div>
        <div class="mbar-track lg"><i style="width:${pct}%;background:var(--accent)"></i></div>
        <div class="mbars">${macroBar('Protein', eaten.prot, D.prot, 'var(--blue)')}${macroBar('Karbo', eaten.carb, D.carb, 'var(--green)')}${macroBar('Fett', eaten.fat, D.fat, 'var(--yellow, #ffcc00)')}</div>`}
        ${isToday ? quick : future ? `<button type="button" class="back small en-back" data-action="en-day" data-id="${t0}">Tilbake til i dag</button>`
          : `<p class="en-past">${esc(tr('Legg til mat i etterkant for {}').replace('{}', title.replace(/^Energi /, '')))}</p>${quickFor(t, true)}<button type="button" class="back small en-back" data-action="en-day" data-id="${t0}">Tilbake til i dag</button>`}
        ${tip ? `<div class="en-tip t-${tip.tone}">${glyph(tipIc)}<p>${esc(tip.text)}</p></div>` : ''}
        <div class="en-week" role="group" aria-label="Energibehov denne uken, velg dag">${bars}</div>
        ${legend}
        <p class="muted small en-foot">Sveip eller trykk på en dag for å se målet. Snitt ${fmt(W.avg, 0)} kcal per dag denne uken. Målet regnes ut én gang i uka fra treningen de siste fire ukene, hverdagsaktiviteten, restitusjonen og grunnformen din, så det står stille gjennom uka. Treningsdager får litt mer, mest karbohydrater, og hviledager litt mindre. Protein er likt hver dag.${W.custom ? ' Bygger på målet du har satt under Kosthold.' : ''}</p>
        ${W.need.lowEA ? `<p class="small en-warn">${glyph('alert', 'inl')} Svarene i kartleggingen kan tyde på at kroppen får for lite energi. Målet viser derfor ikke underskudd.</p>` : ''}
        ${miss}
      </section>`;
  }

  // Dagens plan på Hjem-skjermen.
  function todayPlanHtml() {
    Plan.ensure();
    if (Plan.athleteId || Plan.week !== weekStartOf(today()) || Plan.loadedKey !== Plan.key()) return '';
    const its = Plan.day(today());
    return `<div class="row" style="margin:22px 0 8px"><h2 style="margin:0">I dag</h2><button class="back small" data-tab="plan">Ukeplan ›</button></div>
      ${its.length ? `<div class="list plist">${its.map(planItemHtml).join('')}</div>`
        : `<button class="card tap" data-open-sheet="plan-new" data-id="${today()}"><b>Ingenting planlagt i dag</b><div class="muted small">Legg inn økter, måltider og restitusjon for uken under Plan.</div></button>`}`;
  }

  function planFormHtml(x, date) {
    const kind = x ? x.kind : 'trening';
    const seg = Object.entries(PLAN_KINDS).map(([k, v]) => `<label><input type="radio" name="kind" value="${k}" ${k === kind ? 'checked' : ''}><span>${esc(v.label)}</span></label>`).join('');
    const presets = Object.entries(PLAN_PRESETS).map(([k, list]) => `<div class="chips only-${k}">${(k === 'trening'
      ? Object.entries(SESSION_TYPES).map(([t, l]) => `<button type="button" class="chip" data-plan-preset="${esc(l)}" data-type="${t}">${esc(l)}</button>`)
      : list.map((l) => `<button type="button" class="chip" data-plan-preset="${esc(l)}">${esc(l)}</button>`)).join('')}</div>`).join('');
    return `${x || isFollower() ? '' : `<button type="button" class="pf-hist" data-open-sheet="plan-hist" data-id="${esc(date)}">${glyph('repeat', 'inl')}<span><b>${esc(tr('Hent fra loggen'))}</b><small>${esc(tr('Økter og måltider du har logget før'))}</small></span><span class="chev" aria-hidden="true">›</span></button>`}
    <form data-form="plan" class="plan-form" data-kind="${kind}" novalidate>
      <input type="hidden" name="id" value="${esc(x ? x.id : '')}">
      <div class="seg seg4">${seg}</div>
      <div class="field"><span>Tittel</span><input type="text" name="title" required maxlength="80" value="${esc(x ? x.title : '')}" placeholder="f.eks. Styrke underkropp"></div>
      ${presets}
      <div class="grid2" style="margin:0">
        <div class="field"><span>Dato</span><input type="date" name="date" value="${esc(x ? x.date : date)}"></div>
        <div class="field"><span>Klokkeslett</span><input type="time" name="time" value="${esc(x ? x.time : '')}"></div>
      </div>
      <div class="pf-3 not-maltid not-notat">
        <div class="field only-trening"><span>Økttype</span>${ownSelect('sessionType', SESSION_TYPES, x && x.sessionType ? x.sessionType : 'styrke')}</div>
        <div class="field"><span>Minutter</span><input type="number" inputmode="numeric" min="0" max="600" name="minutes" value="${esc(x && x.minutes != null ? x.minutes : '')}" placeholder="${esc(PC.estimateMinutes(Ex.draft) ? '≈ ' + PC.estimateMinutes(Ex.draft) : tr('auto'))}"></div>
        <div class="field only-trening"><span>RPE</span><input type="number" inputmode="numeric" min="0" max="10" name="rpe" placeholder="1–10" value="${esc(x && x.rpe != null ? x.rpe : '')}"></div>
      </div>
      <div class="rpe-key only-trening" aria-label="${esc(tr('Hva betyr RPE'))}">${RPE_LEVELS.map(([v, l, d]) => `<button type="button" class="r${v}" data-rpe-set="${v}"><b>${v === 10 ? 10 : `${v - 1}–${v}`}</b><span>${esc(tr(l))}</span><small>${esc(tr(d))}</small></button>`).join('')}</div>
      ${exSection()}
      <details class="pf-more"${x && x.details ? ' open' : ''}><summary>${esc(tr('Detaljer og notater'))}<small>${esc(x && x.details ? '' : tr('valgfritt'))}</small></summary>
        <div class="field"><textarea name="details" rows="3" maxlength="2000" placeholder="${esc(PLAN_DETAILS_HINT[kind])}">${esc(x ? x.details : '')}</textarea></div></details>
      ${x ? '' : `<div class="field pf-rep"><span>Gjenta</span><select name="repeat">${optionHtml({ 0: 'Bare denne dagen', 1: 'Hver uke, 2 uker', 3: 'Hver uke, 4 uker', 7: 'Hver uke, 8 uker', 11: 'Hver uke, 12 uker' }, 0)}</select></div>`}
      <div class="pf-save"><button class="btn block" type="submit">${x ? 'Lagre' : 'Legg til i planen'}</button></div>
    </form>`;
  }

  function planItemSheet(x) {
    const k = PLAN_KINDS[x.kind] || PLAN_KINDS.notat;
    const isAthlete = !isFollower();
    const canEdit = Plan.canWrite && Plan.mine(x);
    const dayIdx = (new Date(x.date + 'T12:00:00').getDay() + 6) % 7;
    return `<div class="pdetail">
        <div class="row" style="justify-content:flex-start;gap:12px">${kindIcon(x.kind, 'lg', x)}
          <div><div class="muted small">${esc(k.label)} · ${esc(DAY_NAMES[dayIdx])} ${esc(shortDate(x.date))}${x.time ? ' kl. ' + esc(x.time) : ''}</div>
          <div style="font-size:20px;font-weight:700">${esc(x.title)}</div></div></div>
        ${planMeta(x) ? `<p class="muted small" style="margin:10px 0 0">${esc(planMeta(x))}</p>` : ''}
        ${x.details ? `<div class="pdesc">${esc(x.details)}</div>` : ''}
        ${(() => { const ph = planPrehab(x); return ph ? `<div class="pph-box"><b>${glyph('shield', 'inl')} ${esc(tr('Forebygging etterpå, 10 min'))}</b>
          <ul>${ph.map((f) => `<li><b>${esc(tr(f.name))}</b> <small>${esc(tr(PC.FOCUS_KIND[f.kind]))}</small><span>${esc(tr(f.short || f.tip))}</span></li>`).join('')}</ul>
          <small class="muted">${esc(tr('Fra kartleggingen din. Hvert område får to økter i uka.'))}</small></div>` : ''; })()}
        ${Array.isArray(x.exercises) && x.exercises.length ? `<h3 style="margin:16px 0 8px">Øvelser</h3>${exRows(x.exercises, false).replace(/data-ex-view="/g, `data-plan-id="${esc(x.id)}" data-ex-view="`)}` : ''}
        ${x.missed ? `<p class="small pmiss" style="font-weight:600;margin-top:12px">✕ ${esc(tr('Ikke fullført'))}</p>` : x.done ? `<p class="small" style="color:var(--green);font-weight:600;margin-top:12px">✓ Gjort${x.doneAt ? ' ' + esc(new Date(x.doneAt).toLocaleDateString(LOC, { weekday: 'long', hour: '2-digit', minute: '2-digit' })) : ''}</p>` : ''}
      </div>
      ${isAthlete && Plan.canWrite ? `
        ${x.kind === 'trening' && !x.sessionId ? `<button class="btn block start-btn" data-action="plan-start" data-id="${esc(x.id)}">▶ Start økta</button>
          <p class="muted small" style="margin:6px 2px 10px">Tiden tas automatisk. Når du avslutter, svarer du på hvordan kroppen føltes og hvor tungt det var.</p>
          <button class="btn block ghost" data-action="plan-log" data-id="${esc(x.id)}">Logg i etterkant</button>` : ''}
        <button class="btn block ${x.kind === 'trening' && !x.sessionId ? 'ghost' : ''}" style="margin-top:10px" data-action="plan-toggle" data-id="${esc(x.id)}">${x.done ? 'Åpne igjen' : 'Marker som gjort'}</button>
        <form data-form="plan-note" novalidate style="margin-top:14px">
          <input type="hidden" name="id" value="${esc(x.id)}">
          <div class="field"><span>Kommentar${x.createdByRole === 'coach' && !Plan.local() ? ' til treneren' : ''}</span><textarea name="athleteNote" rows="2" maxlength="1000" placeholder="Hvordan gikk det?">${esc(x.athleteNote || '')}</textarea></div>
          <button class="btn small ghost" type="submit">Lagre kommentar</button>
        </form>`
      : x.athleteNote ? `<div class="pdesc"><b>Kommentar fra utøveren</b><br>${esc(x.athleteNote)}</div>` : ''}
      ${canEdit ? `<h4 class="sec" style="margin-top:16px">${esc(tr('Flytt til'))}</h4><div class="pmove">${Array.from({ length: 7 }, (_, i) => PC.addDays(weekStartOf(x.date), i)).map((d, i) => `<button type="button" class="pmove-d" data-action="plan-move" data-id="${esc(x.id)}" data-date="${d}" aria-pressed="${d === x.date}"><small>${esc(tr(DAY_NAMES[i]).slice(0, 2))}</small><b>${Number(d.slice(8))}</b></button>`).join('')}
        <button type="button" class="pmove-d nx" data-action="plan-move" data-id="${esc(x.id)}" data-date="${PC.addDays(x.date, 7)}"><small>+1</small><b>${esc(tr('uke'))}</b></button></div>` : ''}
      ${canEdit || Plan.canDelete(x) ? `<div class="list" style="margin-top:16px">
        ${canEdit ? `<button class="setting" data-open-sheet="plan-edit" data-id="${esc(x.id)}"><span>Rediger</span><span>›</span></button>` : ''}
        ${Plan.canWrite ? `<button class="setting" data-open-sheet="tpl-save" data-id="okt:${esc(x.id)}"><span>Lagre som mal</span><span>›</span></button>` : ''}
        ${Plan.canDelete(x) ? `<button class="setting" data-action="plan-delete" data-id="${esc(x.id)}" style="color:var(--red)"><span>Slett fra planen</span><span></span></button>` : ''}
      </div>` : ''}`;
  }

  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.4" fill="currentColor"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
  // Kort som viser at noe krever Pro, med vei videre til abonnementssiden.
  function proLock(title, text, plan) {
    const pl = plan || 'pro';
    return `<button type="button" class="card tap lockcard${pl === 'topp' ? ' lk-topp' : ''}" data-go="mer" data-sub="pro" data-plan-pick="${pl}">
      <span class="lk">${LOCK}</span>
      <div><div class="row" style="justify-content:flex-start;gap:8px"><b>${esc(title)}</b><span class="pill pro">${esc(TIER_SHORT[pl])}</span></div>
      <div class="muted small">${esc(text)}</div></div><span class="chev">›</span></button>`;
  }

  // Pris delt i beløp og periode («19,90 kr» + «per måned»), så den kan settes pent.
  function priceParts(plan) {
    const raw = String((CFG.plans[plan] || {}).price || '');
    const m = raw.match(/^(.*?)\s*\/\s*mnd\.?$/i);
    return m ? { amt: m[1], per: 'per måned' } : { amt: raw, per: '' };
  }
  function priceTag(plan, cls) {
    const p = priceParts(plan);
    return `<span class="price-tag${cls ? ' ' + cls : ''}"><span class="amt">${esc(p.amt)}</span>${p.per ? `<span class="per">${esc(p.per)}</span>` : ''}</span>`;
  }

  function freeBanner() {
    if (isPaid() || isFollower()) return '';
    // Smakebit på Utøver: viser dagsformen som venter, låst, og hva du får.
    const R = 34; const C = 2 * Math.PI * R;
    const c = state.checkins.find((x) => x.date === today());
    return `<button type="button" class="card tap pt" data-go="mer" data-sub="pro">
      <span class="pt-glow" aria-hidden="true"></span>
      <span class="pt-top"><span class="pt-badge">${glyph('star')}${esc(tr('Utøver'))}</span><span class="pt-free">${esc(tr('Du bruker Gratis'))}</span></span>
      <span class="pt-hero">
        <span class="pt-ring" aria-hidden="true"><svg viewBox="0 0 84 84">
          <defs><linearGradient id="ptg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb37a"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>
          <circle cx="42" cy="42" r="${R}" class="pt-track"/>
          <circle cx="42" cy="42" r="${R}" class="pt-arc" stroke-dasharray="${C.toFixed(1)}" style="--c:${C.toFixed(1)};--to:${(C * 0.26).toFixed(1)}" transform="rotate(-90 42 42)"/>
        </svg><b>74</b>${glyph('lock', 'pt-lock')}</span>
        <span class="pt-copy"><b>${esc(tr('Dagsformen din venter'))}</b><span>${esc(tr(c ? 'Innsjekken din er gjort. Se hva den betyr for treningen i dag.' : 'Sjekk inn hver morgen og få svar på om du bør trene hardt eller rolig.'))}</span></span>
      </span>
      <span class="pt-list">
        ${[['heart', 'Dagsform og trafikklys hver morgen'], ['trend', 'Trender, belastning og progresjon'], ['spark', 'AI-trener som kjenner treningen din']].map(([g, t], i) => `<span style="--i:${i}">${glyph(g)}${esc(tr(t))}</span>`).join('')}
      </span>
      <span class="pt-foot">${priceTag('pro')}<span class="pt-cta">${esc(tr('Se Utøver'))}${glyph('right')}</span></span>
    </button>`;
  }

  // Hjem i Gratis: dagens innsjekk, plan og økter, uten score og trender.
  function viewHjemFree() {
    const t = today();
    const todays = state.sessions.filter((x) => x.date === t);
    const S = PC.computeState(state, t);
    const anim = homeAnim();
    return `<div class="home${anim}">
      <div class="screen-head">
        <div><div class="greet">${esc(new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }))}</div>
          <h1>Hei, ${esc(state.athlete.name || (me && me.name) || 'der')}</h1></div>
        ${Notif.bell()}
      </div>
      ${parentHomeHtml()}
      ${profileDone() ? profileFocusHtml() : profileCardHtml()}
      ${freeBanner()}
      ${topicTiles(S, false)}
      ${energyCardHtml()}
      ${todayPlanHtml()}
      <h2>Økter i dag</h2>
      ${recentStrip(todays)}
      <div style="margin-top:14px">${proLock('Trender og belastning', 'Belastningsforhold, 14-dagers graf, ukesummer og progresjon over tid.')}</div></div>`;
  }

  // ---------- Hjem: visualiseringer ----------
  // Innganger animeres når man kommer til Hjem (ikke ved hver omtegning). Bevegelse i bakgrunnen går hele tiden,
  // men stoppes når telefonen ber om mindre bevegelse (prefers-reduced-motion, i CSS).
  let homeAnimAt = 0;
  let lastPaintedTab = null;
  let homeTrend = '14';
  function homeAnim() {
    const now = Date.now();
    if (lastPaintedTab !== 'hjem' || now - homeAnimAt > 120000) { homeAnimAt = now; return ' anim'; }
    return '';
  }
  // Teller opp tall med data-count når skjermen vises.
  function countUp(root) {
    if (!root.querySelector('.anim') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    root.querySelectorAll('.anim [data-count]').forEach((el) => {
      const to = Number(el.dataset.count); const dec = Number(el.dataset.dec || 0);
      if (!Number.isFinite(to)) return;
      const t0 = performance.now(); const dur = 1100;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur); const e = 1 - Math.pow(1 - p, 3);
        el.textContent = fmt(to * e, dec);
        if (p < 1) requestAnimationFrame(step);
      };
      el.textContent = fmt(0, dec);
      requestAnimationFrame(step);
    });
  }

  // Formmåler: halvsirkel 0–100 delt i soner (lav, middels, god, topp). Fargen fylles inn opp til verdien og en markør
  // viser hvor du ligger. Fem nivåer à 20 poeng, hvert med en kort forklaring av hva kroppen er klar for.
  const ZONES = [
    { k: 'lav', from: 0, to: 20, label: 'Lav', act: 'Lett', long: 'Lav form', say: 'Kroppen trenger en lett dag' },
    { k: 'littlav', from: 20, to: 40, label: 'Litt lav', act: 'Rolig', long: 'Litt lav form', say: 'Kroppen trenger en roligere dag' },
    { k: 'god', from: 40, to: 60, label: 'God', act: 'Moderat', long: 'God form', say: 'Kroppen er klar for vanlig trening' },
    { k: 'vgod', from: 60, to: 80, label: 'Veldig god', act: 'Hard', long: 'Veldig god form', say: 'Kroppen er klar for intensiv trening' },
    { k: 'topp', from: 80, to: 100, label: 'Topp', act: 'Maks', long: 'Toppform', say: 'Kroppen er klar for å yte maks' },
  ];
  const zoneOf = (v) => (v == null ? null : ZONES[levelOf(v)]);
  // Formskala: én stripe 0–100 med sonene. Samlet form er hovedmarkøren; kort (K) og lang sikt (L) er små markører
  // på samme skala, så man ser hvor de ligger i forhold til hverandre og til sonene.
  // Når dagsformen tilsier hardere trening enn linjen viser, forklar hvorfor (svakere grunnform, eller omvendt).
  function formWhy(F) {
    const k = F.short, l = F.long, v = F.total;
    if (k == null || l == null || v == null) return null;
    const lk = levelOf(k), ll = levelOf(l), lv = levelOf(v);
    if (lk > lv && ll < lk) return 'Dagsformen er høy, men grunnformen er lavere. Kroppen tåler hardere trening når grunnformen bygges opp gradvis.';
    if (ll > lv && lk < ll) return 'Grunnformen er god, men dagsformen er lavere i dag. Ta det litt roligere, så er du fort tilbake.';
    return null;
  }
  function formScale(F, opts) {
    const cl = (x) => (x == null ? null : Math.max(0, Math.min(100, x)));
    const v = cl(F.total);
    const z = zoneOf(v);
    const hint = v == null ? (opts && opts.hint) || 'Gjør innsjekk for å se formen'
      : z.say;
    return `<div class="fscale${v == null ? ' empty' : ''}">
      <div class="fs-head">${formBars(v)}
        <div><span class="fs-z">${z ? esc(z.long) : 'Samlet form'}</span><span class="fs-hint">${esc(hint)}</span></div></div>
      <div class="fs-cap">Treningsintensitet i dag</div>
      <div class="fs-zl">${ZONES.map((x) => `<span style="flex:${x.to - x.from}"${z === x ? ' class="on"' : ''}>${esc(x.act)}</span>`).join('')}</div>
      <div class="fs-bar">
        ${ZONES.map((x) => `<i style="flex:${x.to - x.from}"></i>`).join('')}
        ${v == null ? '' : `<b class="fs-fill" style="width:${v}%"></b><em class="fs-mk" style="left:${v}%"></em>`}
      </div>
      ${opts && opts.why && formWhy(F) ? `<p class="fs-why"><b>Hvorfor ikke hardere?</b> ${esc(formWhy(F))}</p>` : ''}
    </div>`;
  }
  // Formnivå i fem trinn (hvert trinn er 20 poeng): fem små, loddrette streker side om side (som romertall),
  // som fylles nedenfra som et batteri. Erstatter det store tallet.
  const LEVELS = ['Lav', 'Litt lav', 'God', 'Veldig god', 'Topp'];
  function levelOf(v) { return v == null ? null : v <= 0 ? 0 : Math.min(4, Math.ceil(v / 20) - 1); }
  function formBars(v) {
    const fill = (i) => (v == null ? 0 : Math.max(0, Math.min(100, (v - i * 20) * 5)));
    const lv = levelOf(v);
    return `<span class="fvb${v == null ? ' empty' : ''}" role="img" aria-label="${v == null ? 'Ukjent' : esc(LEVELS[lv])}">${LEVELS.map((x, i) =>
      `<i class="${i === lv ? 'cur' : ''}"><b style="height:${fill(i)}%;--d:${(i * 0.14).toFixed(2)}s"></b></i>`).join('')}</span>`;
  }
  // Dagens hovedbeskjed: et kort, veiledende tips ut fra formen, målet og idretten.
  // Lav form betyr ikke automatisk hviledag: mosjonister får rolig, oppbyggende aktivitet, idrettsutøvere
  // får en lett økt som passer idretten (for eksempel sone 2). Hvile anbefales ved mye smerte.
  const LOW_TIPS = {
    utholdenhet: [['Rolig sone 2-økt', '30–45 minutter i et tempo der du kan prate. Bygger formen uten å slite deg ut.'],
      ['Hold det i sone 2', 'Dropp intervallene i dag. Rolig distanse holder formen ved like.']],
    styrke: [['Lett teknikkøkt', 'Lette vekter, få sett og god teknikk. Avslutt med litt bevegelighet.'],
      ['Senk vektene litt', 'Gjør økta som planlagt, men med litt lavere vekter eller færre sett.']],
    lag: [['Lett teknikk og ballføling', 'Kort økt i rolig tempo. Ingen sprint eller kamp i dag.'],
      ['Hold intensiteten nede', 'Bli med på trening, men skru ned på sprint og dueller.']],
    racket: [['Lett teknikkøkt', 'Slag og fotarbeid i rolig tempo. Ingen kamp i dag.'],
      ['Hold intensiteten nede', 'Fokuser på teknikk og spar de harde ballvekslingene.']],
    kamp: [['Lett drilling', 'Teknikk i rolig tempo, uten sparring. Litt bevegelighet etterpå.'],
      ['Teknikk fremfor sparring', 'Drill og lett sparring. Spar de harde rundene til en annen dag.']],
    funksjonell: [['Rolig kondisjon', 'Lett sone 2 og bevegelighet. Spar den harde økta.'],
      ['Skaler ned økta', 'Lavere vekter og roligere tempo enn planlagt.']],
    teknikk: [['Rolig teknikkøkt', 'Kort økt med fokus på presisjon, ikke mengde.'],
      ['Kortere økt', 'Fokuser på kvalitet og ta flere pauser enn vanlig.']],
    mosjon: [['Litt bevegelse gjør godt', 'En rolig gåtur eller sykkeltur på 20–30 minutter. Det bygger formen gradvis.'],
      ['Moderat trening', 'Velg en økt der du kan prate underveis. Litt og jevnt er det som bygger form.']],
  };
  // Dagens plan for utøveren selv, eller null når den ikke er lastet (da sier rådet ingenting om plan).
  function planTodayOrNull() {
    Plan.ensure();
    const t = today();
    const wk = WeekPlans.get(weekStartOf(t));
    return wk ? wk.filter((x) => x.date === t).sort((a, b) => (a.time || '99').localeCompare(b.time || '99')) : null;
  }
  // Én beslutning for dagen (PC.dayDecision), som dagsformkortet og hovedrådet leser. Se G1 i docs/DESIGN.md.
  function dayDecisionOf(S) {
    const cns = isPaid() ? PC.cnsLoad(state, today()) : null;
    return PC.dayDecision(S, planTodayOrNull(), { cnsHigh: !!(cns && cns.status === 'hoy'), cns });
  }
  const ZONE_WORD = ['lett', 'rolig', 'moderat', 'hard', 'maks'];

  // ---------- S5 Noe skjer: skade, sykdom eller reise (R5) ----------
  // Registreres én gang. Dagens svar (S1) leser det med en gang, og planlagte økter som ikke passer får et forslag
  // som legges inn med ett trykk. Se docs/DESIGN.md 7.5.
  function nsConflicts() {
    if (isFollower()) return [];
    const t = today();
    const mon = weekStartOf(t);
    const a = WeekPlans.get(mon), b = WeekPlans.get(PC.addDays(mon, 7));
    const items = (a || []).concat(b || []);
    return PC.planConflicts(items, state, t, { events: state.events || [] });
  }
  const NS_WHY = { syk: 'temp', skade: 'pain', reise: 'car' };
  const nsText = (x) => x.v ? `${tr(x.t)}: ${x.v}` : tr(x.text.split('. ')[0]);
  function noeSkjerHtml() {
    if (isFollower()) return '';
    const t = today();
    const ill = PC.illnessOn(state, t);
    const c = nsConflicts();
    const day = (d) => d === t ? tr('i dag') : d === PC.addDays(t, 1) ? tr('i morgen') : new Date(d + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'long' });
    const illRow = ill ? `<div class="ns-ill"><span class="ns-ic" aria-hidden="true">${glyph('temp')}</span><span><b>${esc(tr(ill.kind === 'kropp' ? 'Syk' : 'Forkjølet'))}</b>
      <small>${esc(tr('Registrert'))} ${esc(day(ill.from))}. ${esc(tr(ill.kind === 'kropp' ? 'Hvil til du har vært feberfri et døgn.' : 'Bare rolig aktivitet til du er frisk.'))}</small></span>
      <button type="button" class="pill" data-action="ns-well">${esc(tr('Frisk igjen'))}</button></div>` : '';
    const rows = c.slice(0, 4).map((x) => `<div class="ns-row"><span class="ns-ic" aria-hidden="true">${glyph(NS_WHY[x.why] || 'alert')}</span>
      <span><b>${esc(x.title)} · ${esc(day(x.date))}</b><small>${esc(nsText(x))}${x.fromRpe != null ? ` · RPE ${x.fromRpe} → ${x.rpe}` : ''}${x.minutes && x.fromMinutes && x.minutes < x.fromMinutes ? ` · ${x.fromMinutes} → ${x.minutes} min` : ''}</small></span></div>`).join('');
    const plan = c.length ? `<div class="ns-plan"><div class="ns-h"><b>${c.length} ${esc(tr(c.length === 1 ? 'planlagt økt passer ikke nå' : 'planlagte økter passer ikke nå'))}</b></div>${rows}
      ${c.length > 4 ? `<p class="tiny muted">+${c.length - 4} ${esc(tr('til'))}</p>` : ''}
      <button type="button" class="btn block" data-action="ns-fix">${esc(tr(c.length === 1 ? 'Juster økta' : 'Juster øktene'))}</button></div>` : '';
    if (ill || c.length) return `<section class="card ns-card">${illRow}${plan}</section>`;
    return `<button type="button" class="ns-entry" data-open-sheet="ns-menu"><span class="ns-ic" aria-hidden="true">${glyph('alert')}</span>
      <span><b>${esc(tr('Noe skjer?'))}</b><small>${esc(tr('Skade, syk eller reise. Planen og rådene tilpasses.'))}</small></span><span class="chev" aria-hidden="true">›</span></button>`;
  }
  function nsSheet(kind) {
    if (kind !== 'ns-menu') return null;
    const opt = (action, id, ic, t, s) => `<button type="button" class="ns-opt" data-action="${action}"${id ? ` data-id="${id}"` : ''}><span class="ns-ic" aria-hidden="true">${glyph(ic)}</span><span><b>${esc(tr(t))}</b><small>${esc(tr(s))}</small></span></button>`;
    return [tr('Noe skjer?'), `<div class="ns-opts">
      ${opt('ns-injury', '', 'pain', 'Skade eller vondt', 'Vis hvor på kroppen. Harde økter blir moderate til det er bedre.')}
      <div class="ns-grp"><div class="lg-lbl">${esc(tr('Syk'))}</div>
      ${opt('ns-sick', 'hals', 'temp', 'Forkjølet, bare over halsen', 'Tett nese eller sår hals uten feber. Rolig aktivitet går an.')}
      ${opt('ns-sick', 'kropp', 'temp', 'Feber eller syk i kroppen', 'Hvile. Ingen trening før du har vært feberfri et døgn.')}</div>
      ${opt('ns-trip', '', 'car', 'Reise', 'Legg reisen i kalenderen. Harde økter på reisedager blir kortere og roligere.')}
      <p class="tiny muted">${esc(tr('Du registrerer det én gang. Dagens råd og planen tar hensyn til det med en gang.'))}</p></div>`];
  }
  async function nsAct(action, id) {
    const t = today();
    const home = () => { tab = 'hjem'; sub = null; render(); const c = document.querySelector('.ns-card'); if (c) c.scrollIntoView({ block: 'center' }); };
    if (action === 'ns-injury') { closeSheet(); openSheet('injury'); afterSubmit = home; return; }
    if (action === 'ns-trip') { closeSheet(); openSheet('ev-new', { date: t, kind: 'reise' }); return; }
    if (action === 'ns-sick') {
      state.illness = { from: t, kind: id === 'kropp' ? 'kropp' : 'hals' };
      touch(); closeSheet(); toast(tr('Registrert. Dagens råd er oppdatert.')); home(); return;
    }
    if (action === 'ns-well') {
      const x = state.illness;
      state.illness = x && x.from < t ? Object.assign({}, x, { until: PC.addDays(t, -1) }) : null;
      touch(); toast(tr('Fint at du er frisk. Start rolig de første dagene.')); render(); return;
    }
    if (action === 'ns-fix') {
      const c = nsConflicts();
      let n = 0, coach = 0;
      // Hent alle punktene først: hver lagring tømmer ukecachen som Plan.find søker i.
      const found = new Map(c.map((x) => [x.id, Plan.find(x.id)]));
      for (const x of c) {
        const p = found.get(x.id);
        if (!p) continue;
        if (!(Plan.local() || Plan.mine(p))) { coach++; continue; }
        const patch = { rpe: x.rpe };
        if (x.minutes) patch.minutes = x.minutes;
        const note = `${tr('Justert')}: ${nsText(x)}`;
        patch.athleteNote = p.athleteNote && !p.athleteNote.includes(note) ? `${p.athleteNote} · ${note}` : note;
        try { await Plan.update(x.id, patch); n++; } catch (e) { toast(e.message || tr('Noe gikk galt'), true); return; }
      }
      Plan.loadedKey = null;
      toast(coach ? `${n} ${tr('justert')}. ${coach} ${tr('er fra treneren og ble ikke endret. Si fra til treneren.')}` : `${n} ${tr(n === 1 ? 'økt justert' : 'økter justert')}`);
      render();
    }
  }
  // Begrunnelse på brukerens språk: fast tekst oversettes, verdien (smerte, skadeområde) settes inn etterpå.
  const reasonText = (x) => (x.t ? (x.k === 'skade' ? `${tr(x.t)}: ${x.v}` : `${tr(x.t)} (${x.v})`) : tr(x.text));
  function formTip(S, D) {
    D = D || dayDecisionOf(S);
    const v = S.form.total; const lv = levelOf(v); const goal = PC.goalOf(state.athlete);
    const why = D.reasons.map(reasonText).join('. ');
    const zw = D.zone == null ? '' : tr(ZONE_WORD[D.zone]);
    const titles = (D.planned || []).map((x) => x.title || tr('Økt')).join(' og ');
    const low = () => {
      const kind = goal === 'helse' || goal === 'vektned' ? 'mosjon' : sportOf().kind;
      return (LOW_TIPS[kind] || LOW_TIPS.mosjon)[lv === 0 || S.traffic === 'rød' ? 0 : 1];
    };
    if (D.key === 'innsjekk') return { t: 'Sjekk inn for dagens råd', p: 'Ett minutt, så tilpasser appen dagen til deg.' };
    if (D.key === 'hvil') {
      if ((S.maxPain || 0) >= 7) return { t: 'Prioriter hvile', p: 'Du har mye vondt i dag. Hvil den vonde kroppsdelen, og snakk med trener eller fysio hvis det ikke går over.' };
      if (D.reasons.some((x) => x.k === 'syk')) return { t: 'Hvil i dag', p: 'Du har krysset av for syk. Ingen harde økter før du har vært feberfri et døgn. Rolig gange er nok.' };
      const x = low(); return { t: x[0], p: x[1] };
    }
    if (D.key === 'lettere') {
      return { t: 'Gjør dagens økt lettere', p: `${titles} ${tr('er planlagt som')} ${tr(ZONE_WORD[D.planZone])}. ${why}, ${tr('så hold den')} ${zw} ${tr('i dag, og ikke tren gjennom smerte.')}` };
    }
    if (D.key === 'tilpass') {
      return { t: D.injuries.length ? 'Tren rundt skaden' : 'Ta det roligere i dag', p: `${why}. ${tr('Hold intensiteten')} ${zw}${D.injuries.length ? `, ${tr('og ikke tren gjennom smerte')}` : ''}.` };
    }
    if (D.key === 'fri') {
      if (D.limited) return { t: 'Ingen økt planlagt i dag', p: `${why}. ${tr('Hvil, eller gjør noe')} ${zw} ${tr('hvis du vil bevege deg.')}` };
      return { t: 'Ingen økt planlagt i dag', p: `${tr('Hviledag er en del av treningen. Vil du trene likevel, passer en')} ${zw} ${tr('økt.')}` };
    }
    if (lv <= 1) { const x = low(); return { t: x[0], p: x[1] }; }
    if (D.cap < 4 && D.reasons.some((x) => x.k === 'nerve')) {
      const td = D.cns && D.cns.tips ? D.cns.tips.find((x) => x.key === 'today') : null;
      return { t: 'Skån nervesystemet i dag', p: td ? td.tip : 'Mange tunge økter tett på hverandre. Velg en rolig økt eller teknikk, og spar de tunge løftene og sprintene til du er uthvilt.' };
    }
    const hi = {
      prestasjon: 'Bra dag for kvalitet og fart. Gå for det i hovedøkta.',
      styrke: 'Gå for de tunge løftene i dag, med god teknikk på de tyngste settene.',
      utholdenhet: 'Godt tidspunkt for intervaller eller en lengre økt.',
      helse: 'Du har overskudd i dag. Bruk det på en aktiv og god økt.',
      vektned: 'Tren godt og spis nok rundt økta, så holder du kvaliteten oppe.',
      vektklasse: 'Hold kvaliteten på økta. Spis karbohydrater rundt treningen.',
    };
    const mid = {
      prestasjon: 'Følg planen og hold kvaliteten. Lytt til kroppen underveis.',
      styrke: 'Følg planen. Velg vekter du kontrollerer godt i dag.',
      utholdenhet: 'Følg planen, og hold de rolige øktene rolige.',
      helse: 'Fin dag for en moderat økt. Litt mer enn sist bygger formen gradvis.',
      vektned: 'Følg planen, og spis nok protein gjennom dagen.',
      vektklasse: 'Følg planen, og drikk og spis jevnt gjennom dagen.',
    };
    // Planlagt økt: følg planen. Ellers er planen ukjent (ikke lastet), og rådet nevner den ikke.
    const pre = D.key === 'plan' && titles ? `${tr('I dag')}: ${titles}. ` : '';
    const head = D.key === 'plan' ? 'Gjennomfør planen' : lv === 4 ? 'Bruk overskuddet' : 'God dag for trening';
    if (lv >= 3) return { t: head, p: pre + (hi[goal] || hi.prestasjon) };
    return { t: head, p: pre + (mid[goal] || mid.prestasjon) };
  }
  // Under skalaen: hva dagsform og grunnform betyr, med vanlige ord, og én setning om hva de to sammen sier i dag.
  function formMix(F) {
    const k = F.short, l = F.long;
    let note = '';
    if (k != null && l != null) {
      const d = k - l;
      note = d >= 10 ? 'Du er i god form i dag. Bygg videre gradvis, så holder det seg.'
        : d <= -10 ? 'Dagen er tyngre enn vanlig, men du har et godt fundament å stå på.'
        : 'Dagen din og treningen over tid henger godt sammen.';
    } else if (k == null) note = 'Gjør dagens innsjekk, så ser du hvordan du er i dag.';
    else note = 'Grunnformen kommer etter noen uker med trening og innsjekk.';
    // Liten ring som fylles 0–100 i stedet for tallet, med nivået i ord ved siden av.
    const ring = (v) => {
      const C = 2 * Math.PI * 12; const p = v == null ? 0 : Math.max(0, Math.min(100, v)) / 100;
      return `<svg class="fm-ring" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12"></circle>
        <circle class="on" cx="16" cy="16" r="12" style="stroke-dasharray:${C.toFixed(1)};--off:${(C * (1 - p)).toFixed(1)}"></circle></svg>`;
    };
    const row = (cls, name, v, text) => `<div class="fm-row fm-${cls}">
        <div class="fm-n"><b>${esc(name)}</b><small>${esc(text)}</small></div>
        <div class="fm-c" aria-label="${v == null ? 'Ukjent' : esc(LEVELS[levelOf(v)])}"><span>${v == null ? '–' : esc(LEVELS[levelOf(v)])}</span>${ring(v)}</div></div>`;
    return `<div class="fmix">
      ${row('k', 'Dagsform', k, 'Hvordan du er i dag')}
      ${row('l', 'Grunnform', l, 'Det du har bygget de siste ukene')}
      ${formWhy(F) ? '' : `<p class="fm-note">${esc(note)}</p>`}</div>`;
  }

  function formHero(S, anim) {
    const F = S.form; const tip = formTip(S);
    return `<button type="button" class="formhero t-${esc(S.traffic)}${anim}" data-open-sheet="form" aria-label="Form: ${F.total == null ? 'ukjent' : esc(LEVELS[levelOf(F.total)])}">
      <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="fh-top"><span class="fh-chip"><i></i>${esc(TRAFFIC_TEXT[S.traffic])}</span>
        <span class="fh-src">${S.checkin ? 'Basert på dagens innsjekk' : 'Du har ikke gjort innsjekk i dag'}${S.readiness && S.readiness.adj ? ' · HRV-justert' : ''}</span></div>
      <div class="fh-tip"><b>${esc(tip.t)}</b><span>${esc(tip.p)}</span></div>
      ${formScale(F)}
      <div class="fh-more"><span>Dagsform, grunnform og detaljer</span><i aria-hidden="true">›</i></div>
    </button>
    ${S.checkin ? '' : '<button class="btn block cta-pulse" data-action="wiz-start" style="margin:-4px 0 16px">Start innsjekk</button>'}`;
  }

  // ---------- Hjem: toppen ----------
  // Dagsformen fylles opp blokk for blokk. Under: mål og progresjon, melding og «endre» (økt og måltid).
  // Samme kapselstil som Oppfølging. Egne SVG-symboler, ingen emojier.
  const HH_LV = ['l0', 'l1', 'l2', 'l3', 'l4'];
  // Dagsformkortet: brukes både på utøverens Hjem og i trenerens utøverprofil, så de ser like ut.
  function hhFormHtml(v, traffic, tipText, attr, anim, tag, zi) {
    const li = levelOf(v);
    const n = v == null ? 0 : Math.max(1, Math.min(10, Math.round(v / 10)));
    const segs = Array.from({ length: 10 }, (_, i) => `<i class="${i < n ? 'on' : ''}" style="--i:${i}"></i>`).join('');
    // zi: anbefalt intensitet fra dagens beslutning (kan være lavere enn formen tilsier, f.eks. ved skade).
    const z = zi != null ? ZONES[zi] : zoneOf(v);
    const el = tag || 'div';
    return `<${el}${el === 'button' ? ' type="button"' : ''} class="hh-form ${v == null ? 'none' : HH_LV[li]}${anim || ''}" ${attr || ''} aria-label="${esc(tr('Dagsform'))}: ${v == null ? esc(tr('ukjent')) : v}">
      <span class="hh-top"><span class="hh-lab">${esc(tr('Dagsform'))}</span>
        <span class="hh-ready">${z ? (zi != null && v != null && zi < levelOf(v) ? `${esc(tr('Anbefalt i dag'))}: <b>${esc(tr(z.act))}</b>` : `${esc(tr('Klar for'))} <b>${esc(tr(z.act))}</b> ${esc(tr('trening'))}`) : esc(tr(el === 'button' ? 'Sjekk inn' : 'Venter på innsjekk'))}${el === 'button' ? '<i aria-hidden="true">›</i>' : ''}</span></span>
      <span class="hh-mid"><b class="hh-num">${v == null ? '–' : `<span data-count="${v}">${v}</span>`}</b>
        <span class="hh-lvl"><b>${esc(v == null ? tr('Ikke sjekket inn') : tr(LEVELS[li]))}<span class="hh-tr t-${esc(traffic || 'ukjent')}"><i></i>${esc(tr(TRAFFIC_TEXT[traffic] || TRAFFIC_TEXT.ukjent))}</span></b>
          <small>${esc(tipText || '')}</small></span></span>
      <span class="hh-seg" aria-hidden="true">${segs}</span>
      <span class="hh-zones" aria-hidden="true">${ZONES.map((x) => `<span${z === x ? ' class="on"' : ''}>${esc(tr(x.act))}</span>`).join('')}</span>
      ${v == null ? '' : `<span class="hh-zcap">${esc(tr('Anbefalt innsats og belastning på trening i dag'))}</span>`}</${el}>`;
  }
  // Kapselknapp i samme stil som Mål/Melding/Logg/Mat på Hjem, med eget symbol.
  function capHtml(attr, chip, ic, b, small, cls, badge) {
    return `<button type="button" class="fh-cap hh-cap cap-g${cls ? ' ' + cls : ''}" ${attr}><span class="fh-chip">${esc(tr(chip))}</span>
      <span class="hh-ic cap-ic">${glyph(ic)}${badge ? `<b class="hh-badge">${esc(badge)}</b>` : ''}</span>
      <span class="fh-foot"><b>${esc(tr(b))}</b><small>${esc(tr(small))}</small></span></button>`;
  }
  function homeHero(S, anim) {
    const F = S.form; const v = F.total; const D = dayDecisionOf(S); const tip = formTip(S, D);
    const tipLine = D.limited && D.reasons[0] && D.key !== 'innsjekk' ? `${tr(tip.t)}. ${reasonText(D.reasons[0])}.` : tip.t;
    const form = hhFormHtml(v, S.traffic, tipLine, `data-open-sheet="form"`, anim, 'button', D.zone) + `
      ${S.checkin ? '' : `<button class="btn block cta-pulse" data-action="wiz-start" style="margin:-2px 0 4px">${esc(tr('Start innsjekk'))}</button>`}`;
    // Mål og progresjon
    const goals = state.goals.filter((g) => !g.done);
    const allG = state.goals.length, doneG = allG - goals.length;
    const tests = (state.tests || []).filter((x) => PC.TESTS[x.test] && Number(x.value) > 0);
    const trs = [...new Set(tests.map((x) => x.test))].map(testTrend).filter((x) => x && x.d != null);
    const nUp = trs.filter((x) => x.good).length;
    const R = 19, C = 2 * Math.PI * R, gp = allG ? doneG / allG : 0;
    const target = `<span class="hh-ic hh-target"><svg viewBox="0 0 48 48" aria-hidden="true">
      <circle class="t-bg" cx="24" cy="24" r="${R}"/><circle class="t-v" cx="24" cy="24" r="${R}" stroke-dasharray="${C.toFixed(1)}" style="--off:${(C * (1 - gp)).toFixed(1)};--c:${C.toFixed(1)}" transform="rotate(-90 24 24)"/>
      <g class="t-rot"><circle cx="24" cy="24" r="11" class="t-o"/><circle cx="24" cy="24" r="4.5" class="t-c"/><path class="t-x" d="M24 8.5v6M24 33.5v6M8.5 24h6M33.5 24h6"/></g></svg></span>`;
    const goalCap = `<button type="button" class="fh-cap hh-cap c-goal" data-go="innsjekk" data-sub="mal"><span class="fh-chip">${esc(tr('Mål'))}</span>${target}
      <span class="fh-foot"><b>${goals.length ? `${goals.length} ${esc(tr('mål'))}` : esc(tr('Sett mål'))}</b>
      <small>${trs.length ? `${nUp}/${trs.length} ${esc(tr('bedre'))}` : allG ? `${doneG} ${esc(tr('nådd'))}` : esc(tr('Fremgang'))}</small></span></button>`;
    // Melding
    if (Chat.threads == null && token) Chat.loadThreads().then(() => { if (tab === 'hjem') render(); });
    const coaches = (Chat.threads || []).filter((x) => x.role === 'coach');
    const unread = coaches.reduce((a, x) => a + x.unread, 0);
    const c0 = coaches.find((x) => x.unread) || coaches[0];
    const mAttr = !c0 ? 'data-go="innsjekk" data-sub="folgere"' : coaches.filter((x) => x.unread).length > 1 ? 'data-open-sheet="chats"' : `data-action="chat-open" data-id="${esc(c0.linkId)}"`;
    const msgCap = `<button type="button" class="fh-cap hh-cap c-msg${unread ? ' has' : ''}" ${mAttr}><span class="fh-chip">${esc(tr('Melding'))}</span>
      <span class="hh-ic hh-bubble"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="b-b" d="M6 14a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v13a8 8 0 0 1-8 8H20l-8 7v-7.4A8 8 0 0 1 6 27z"/>
        <circle class="b-d" cx="16.5" cy="20.5" r="2.6"/><circle class="b-d d2" cx="24" cy="20.5" r="2.6"/><circle class="b-d d3" cx="31.5" cy="20.5" r="2.6"/></svg>
        ${unread ? `<b class="hh-badge">${unread > 9 ? '9+' : unread}</b>` : ''}</span>
      <span class="fh-foot"><b>${c0 ? esc(String(c0.person).split(/\s+/)[0]) : esc(tr('Trener'))}</b><small>${esc(!c0 ? tr('Koble til') : unread ? tr(unread === 1 ? 'Ny melding' : 'Nye meldinger') : tr('Skriv'))}</small></span></button>`;
    // Endre: økt og måltid
    const editCap = `<button type="button" class="fh-cap hh-cap c-edit" data-open-sheet="today-edit"><span class="fh-chip">${esc(tr('Logg'))}</span>
      <span class="hh-ic hh-quill"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="q-line" d="M6 40c4-3 6 2 10-1s5-4 8-1 5 1 8-1"/>
        <g class="q-pen"><path class="q-f" d="M40 4c-9 2-17 9-21 19l-3 9 9-4c9-5 15-13 15-24z"/><path class="q-s" d="M38 7 17 31"/><path class="q-v" d="M33 10l-4 1M30 15l-5 1M26 20l-5 1"/></g></svg></span>
      <span class="fh-foot"><b>${esc(tr('Endre'))}</b><small>${esc(tr('Økt og mat'))}</small></span></button>`;
    const scanCap = `<button type="button" class="fh-cap hh-cap c-scan" data-action="food-scan" data-date="${today()}"><span class="fh-chip">${esc(tr('Mat'))}</span>
      <span class="hh-ic hh-scan"><svg viewBox="0 0 48 48" aria-hidden="true"><path class="s-fr" d="M7 16v-5a4 4 0 0 1 4-4h5M32 7h5a4 4 0 0 1 4 4v5M41 32v5a4 4 0 0 1-4 4h-5M16 41h-5a4 4 0 0 1-4-4v-5"/>
        <path class="s-bc" d="M15 15v18M19 15v18M22.5 15v18M27 15v18M30 15v18M33.5 15v18"/><path class="s-las" d="M10 24h28"/></svg></span>
      <span class="fh-foot"><b>${esc(tr('Skann'))}</b><small>${esc(tr('Strekkode'))}</small></span></button>`;
    return `<section class="fh hh">${form}<div class="hh-caps">${goalCap}${msgCap}${editCap}${scanCap}</div></section>`;
  }

  // ---------- Endre: økter og måltider for en dag ----------
  let teDay = 0;
  const TYPE_GLYPH = { styrke: 'strength', kraft: 'jump', kondisjon: 'run', teknikk: 'target', sparring: 'users', kamp: 'star' };
  function todayEditHtml() {
    const d = PC.addDays(today(), -teDay);
    const wd2 = new Date(PC.addDays(today(), -2) + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'long' });
    const dayBtn = (i, l) => `<button type="button" class="te-day${teDay === i ? ' on' : ''}" data-action="te-day" data-id="${i}">${esc(tr(l))}</button>`;
    const row = (attr, ic, title, meta, tag) => `<button type="button" class="te-row" ${attr}><span class="te-ic" aria-hidden="true">${glyph(ic)}</span>
      <span class="te-tx"><b>${esc(title)}</b><small>${esc(meta)}</small></span>${tag ? `<span class="te-tag">${esc(tr(tag))}</span>` : ''}<span class="chev" aria-hidden="true">›</span></button>`;
    const sess = state.sessions.filter((x) => x.date === d);
    const used = new Set(sess.map((x) => x.planId).filter(Boolean));
    const thisWeek = !Plan.athleteId && Plan.loadedKey === Plan.key();
    const planned = thisWeek ? Plan.items.filter((x) => x.date === d && x.kind === 'trening' && !x.done && !used.has(x.id)) : [];
    const sRows = sess.map((s) => row(`data-open-sheet="sess-edit" data-id="${esc(s.id)}"`, TYPE_GLYPH[s.type] || 'spark', s.title || tr(SESSION_TYPES[s.type] || s.type || 'Økt'),
      `${s.minutes} min · RPE ${s.rpe}${s.rpe != null ? ' · ' + tr(rpeWord(s.rpe)) : ''}`, ''))
      .concat(planned.map((x) => row(`data-open-sheet="plan-item" data-id="${esc(x.id)}"`, 'calendar', x.title || tr('Økt'), planMeta(x) || tr('Ikke gjennomført ennå'), 'Planlagt')));
    const foods = (state.foods || []).filter((x) => x.date === d);
    const meals = Object.keys(PC.MEALS).filter((m) => foods.some((x) => x.meal === m));
    const mHtml = meals.map((m) => {
      const list = foods.filter((x) => x.meal === m);
      const kcal = Math.round(PC.foodTotals(list).sum.kcal || 0);
      return `<div class="te-meal"><div class="te-mh"><span>${esc(tr(PC.MEALS[m]))}</span><small>${kcal} kcal</small></div>
        ${list.map((x) => { const a = PC.foodAmount(x); return row(`data-open-sheet="food-entry" data-id="${esc(x.id)}"`, 'food', x.name, `${x.portion || fmt(x.grams, 0) + ' g'} · ${Math.round(a.kcal || 0)} kcal`, ''); }).join('')}</div>`;
    }).join('');
    return `<div class="te">
      <div class="te-days">${dayBtn(0, 'I dag')}${dayBtn(1, 'I går')}${dayBtn(2, wd2.charAt(0).toUpperCase() + wd2.slice(1))}</div>
      <div class="te-sec"><div class="te-h"><span class="te-hic" aria-hidden="true">${glyph('strength')}</span><b>${esc(tr('Økter'))}</b><button type="button" class="te-add" data-action="te-log" data-id="okt">+ ${esc(tr('Logg økt'))}</button></div>
        ${sRows.length ? sRows.join('') : `<p class="te-empty">${esc(tr('Ingen økter denne dagen.'))}</p>`}</div>
      <div class="te-sec"><div class="te-h"><span class="te-hic" aria-hidden="true">${glyph('food')}</span><b>${esc(tr('Måltider'))}</b><button type="button" class="te-add" data-action="te-log" data-id="mat">+ ${esc(tr('Legg til mat'))}</button></div>
        ${mHtml || `<p class="te-empty">${esc(tr('Ingen mat logget denne dagen.'))}</p>`}</div>
      <p class="te-hint">${esc(tr('Trykk på en økt eller matvare for å endre den.'))}</p></div>`;
  }

  // Endre en logget økt: type, dato, varighet, innsats (RPE) og notat.
  function sessEditSheet(s) {
    const types = Object.assign({}, SESSION_TYPES);
    if (s.type && !types[s.type]) types[s.type] = s.type;
    const rpe = Array.from({ length: 10 }, (_, i) => `<label><input type="radio" name="rpe" value="${i + 1}"${Number(s.rpe) === i + 1 ? ' checked' : ''}><span>${i + 1}</span></label>`).join('');
    return `<form data-form="sess-edit" class="se" novalidate><input type="hidden" name="id" value="${esc(s.id)}">
      <div class="se-grid"><div class="field"><span>${esc(tr('Type'))}</span><select name="type">${optionHtml(types, s.type)}</select></div>
        <div class="field"><span>${esc(tr('Dato'))}</span><input type="date" name="date" value="${esc(s.date)}" max="${today()}"></div></div>
      <div class="field"><span>${esc(tr('Varighet'))}</span><div class="se-min"><button type="button" class="se-step" data-action="se-min" data-id="-5" aria-label="${esc(tr('5 minutter mindre'))}">−</button>
        <input type="number" inputmode="numeric" name="minutes" min="1" max="600" value="${esc(s.minutes)}"><em>min</em>
        <button type="button" class="se-step" data-action="se-min" data-id="5" aria-label="${esc(tr('5 minutter mer'))}">+</button></div></div>
      <div class="field"><span>${esc(tr('Hvor hardt (RPE)'))}</span><div class="se-rpe">${rpe}</div><div class="se-rpe-l"><span>${esc(tr('Lett'))}</span><span>${esc(tr('Hardt'))}</span><span>${esc(tr('Maks'))}</span></div></div>
      <div class="field"><span>${esc(tr('Notat'))}</span><textarea name="note" rows="2" maxlength="500" placeholder="${esc(tr('Hvordan gikk det?'))}">${esc(s.note || '')}</textarea></div>
      <button class="btn block" type="submit">${esc(tr('Lagre endringene'))}</button>
      <button type="button" class="btn block danger" style="margin-top:10px" data-action="sess-del" data-id="${esc(s.id)}">${esc(tr('Slett økta'))}</button></form>`;
  }

  // Ukebelastning, 12 uker: siste uke (kort sikt) mot snittet av de fire siste (lang sikt).
  function loadCard(S, anim) {
    const F = S.form; const W = 320, H = 120, P = 6;
    const max = Math.max(1, ...F.weeks, F.chronicWeek || 0);
    const bw = (W - P * 2) / 12;
    const bars = F.weeks.map((v, i) => {
      const h = Math.max(v ? 3 : 0, (v / max) * (H - 22));
      return `<rect class="lb${i === 11 ? ' now' : ''}" style="--i:${i}" x="${(P + i * bw + 3).toFixed(1)}" y="${(H - 14 - h).toFixed(1)}" width="${(bw - 6).toFixed(1)}" height="${h.toFixed(1)}" rx="4"></rect>`;
    }).join('');
    const cy = H - 14 - ((F.chronicWeek || 0) / max) * (H - 22);
    const ratio = F.ratio;
    const pos = ratio == null ? null : Math.max(0, Math.min(1, (ratio - 0.5) / 1.5)) * 100;
    const ph = phaseNow();
    const st = phaseStatus(ph, ratio);
    return `<section class="card loadcard${anim}">
      <div class="row" style="align-items:flex-start"><div><h3 style="margin:0">Belastning</h3><div class="muted small">12 uker · RPE × minutter</div></div>
        <span class="pill">${esc(S.load.zone)}</span></div>
      <svg class="loadbars" viewBox="0 0 ${W} ${H}" aria-hidden="true">
        <defs><linearGradient id="lbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2cc5c0"></stop><stop offset="1" stop-color="#2cc5c0" stop-opacity=".45"></stop></linearGradient></defs>
        ${bars}
        ${F.chronicWeek ? `<line class="chron" x1="${P}" x2="${W - P}" y1="${cy.toFixed(1)}" y2="${cy.toFixed(1)}"></line>` : ''}
        <line class="base" x1="${P}" x2="${W - P}" y1="${H - 14}" y2="${H - 14}"></line>
      </svg>
      <div class="lc-nums">
        <div><div class="l">Kort sikt · 7 dager</div><div class="v"><b data-count="${F.acute7}">${fmt(F.acute7, 0)}</b></div></div>
        <div><div class="l">Lang sikt · snitt per uke</div><div class="v"><b data-count="${F.chronicWeek}">${fmt(F.chronicWeek, 0)}</b></div></div>
      </div>
      ${pos == null ? '<p class="muted small" style="margin:8px 0 0">Forholdet mellom kort og lang sikt vises etter tre uker med økter.</p>' : `<div class="acwr">
        <div class="acwr-band"><i class="z1"></i><i class="z2"></i><i class="z3"></i><i class="z4"></i></div>
        ${ph ? `<div class="acwr-target" style="left:${((ph.acwr[0] - 0.5) / 1.5 * 100).toFixed(1)}%;width:${((ph.acwr[1] - ph.acwr[0]) / 1.5 * 100).toFixed(1)}%"></div>` : ''}
        <div class="acwr-mark" style="--p:${pos.toFixed(1)}%"><span>${Number(ratio).toLocaleString(LOC, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></div>
        <div class="acwr-l"><span>0,5</span><span>Forhold kort/lang sikt</span><span>2,0</span></div></div>`}
      ${ph ? `<button type="button" class="lc-phase ${st ? st.cls : ''}" data-go="mer" data-sub="plan"><span><b>${esc(tr('Fase'))}: ${esc(tr(ph.short))}</b> · ${esc(tr('mål'))} ${fmt(ph.acwr[0])}–${fmt(ph.acwr[1])}${st ? `<small>${esc(tr(st.cls === 'ok' ? 'Innenfor målet for fasen' : st.cls === 'hi' ? 'Over målet for fasen. Vurder en lettere uke.' : 'Under målet for fasen'))}</small>` : ''}</span><span class="chev">›</span></button>`
        : `<button type="button" class="lc-phase" data-go="mer" data-sub="plan"><span><b>${esc(tr('Velg treningsfase'))}</b><small>${esc(tr('Da får du et belastningsmål som passer perioden du er i.'))}</small></span><span class="chev">›</span></button>`}
    </section>`;
  }

  // Rullende EKG-stripe. Ett slag er 65 enheter bredt, og stripen flyttes ett slag
  // per hjerteslag, så farten følger hvilepulsen (40 til 100 slag i minuttet).
  function heartArt(rhr) {
    const bpm = Math.min(100, Math.max(40, Number(rhr) || 60));
    const beat = 'h14 l3 -5 l3 5 h6 l3 6 l4 -34 l4 44 l3 -16 h8 q5 -9 10 0 h7';
    const d = 'M0 40 ' + Array(4).fill(beat).join(' ');
    return `<svg viewBox="0 0 130 70" class="hb" style="--beat:${(60 / bpm).toFixed(2)}s">
      <g class="hb-run"><path class="hb-glow" d="${d}"></path><path class="hb-line" d="${d}"></path></g>
      <path class="hb-heart" d="M112 14c-3-5-11-4-11 3 0 5 6 9 11 13 5-4 11-8 11-13 0-7-8-8-11-3z"></path></svg>`;
  }

  // Fargerike fliser med små animasjoner for hvert tema.
  function topicTiles(S, paid) {
    const t = today();
    const recent = sortDesc(state.checkins, 'date').filter((c) => PC.daysBetween(c.date, t) <= 7);
    const pick = (k) => { const c = recent.find((x) => x[k] != null && x[k] !== ''); return c ? c[k] : null; };
    const sleep = pick('sleepHours'), hrv = pick('hrv'), rhr = pick('restingHr');
    const tiles = [];
    const tile = (cls, attrs, title, val, unit, sub, art) => `<button type="button" class="tile ${cls}" ${attrs}>
      <div class="tile-art" aria-hidden="true">${art}</div>
      <div class="tile-t">${esc(title)}</div>
      <div class="tile-v">${val}${unit ? `<small> ${esc(unit)}</small>` : ''}</div>
      <div class="tile-s">${esc(sub)}</div></button>`;
    const stars = [[18, 22], [46, 12], [70, 30], [96, 14], [112, 40], [30, 48]].map(([x, y], i) => `<circle class="star" style="--i:${i}" cx="${x}" cy="${y}" r="1.6"></circle>`).join('');
    tiles.push(tile('tl-sleep', 'data-tab="innsjekk"', 'Søvn', sleep == null ? '–' : fmt(sleep), sleep == null ? '' : 't',
      sleep == null ? 'Logg i innsjekken' : 'siste natt',
      `<svg viewBox="0 0 130 70">${stars}<path class="moon" d="M100 18a22 22 0 1 0 22 30 18 18 0 1 1-22-30z"></path>
        <path class="zz" d="M20 58h8l-8 8h8"></path></svg>`));
    tiles.push(tile('tl-heart', Health.supported() ? 'data-go="mer" data-sub="helse"' : 'data-tab="innsjekk"', 'Puls og HRV',
      hrv != null ? esc(hrv) : rhr != null ? esc(rhr) : '–', hrv != null ? 'ms' : rhr != null ? 'bpm' : '',
      hrv != null ? (rhr != null ? 'HRV · hvilepuls ' + rhr : 'HRV') : rhr != null ? 'hvilepuls' : 'Fra klokken eller innsjekk',
      heartArt(rhr)));
    if (paid) {
      const tot = PC.foodTotals(Food.entries(t)).sum; const g = Food.goal() || {};
      const kcal = Math.round(tot.kcal || 0); const goal = g.kcal ? Math.round(g.kcal) : null;
      const pct = goal ? Math.min(1, kcal / goal) : 0; const C = 2 * Math.PI * 22;
      const m = (v, gv) => (gv ? Math.min(1, (v || 0) / gv) : 0);
      const arc = (r, p, cls) => { const c = 2 * Math.PI * r; return `<circle class="${cls}" cx="100" cy="35" r="${r}" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - p)).toFixed(1)}" style="--c:${c.toFixed(1)}"></circle>`; };
      tiles.push(tile('tl-food', 'data-action="food-open"', 'Kosthold', kcal ? `<span data-count="${kcal}">${fmt(kcal, 0)}</span>` : '0', 'kcal',
        goal ? `av ${fmt(goal, 0)} kcal` : 'Logg dagens mat',
        `<svg viewBox="0 0 130 70"><g class="donut">${arc(28, pct, 'd0')}${arc(21, m(tot.prot, g.prot), 'd1')}${arc(14, m(tot.carb, g.carb), 'd2')}</g>
          <circle class="seed" cx="22" cy="48" r="5"></circle><circle class="seed s2" cx="38" cy="56" r="3.5"></circle></svg>`));
    } else {
      tiles.push(tile('tl-food', 'data-action="food-open"', 'Kosthold', '?', '', 'Hva er i maten?',
        `<svg viewBox="0 0 130 70"><g class="donut"><circle class="d0" cx="100" cy="35" r="28" stroke-dasharray="176" stroke-dashoffset="60" style="--c:176"></circle></g><circle class="seed" cx="22" cy="48" r="5"></circle></svg>`));
    }
    const streak = streakDays();
    tiles.push(tile('tl-streak', 'data-tab="innsjekk"', 'På rad', String(streak), streak === 1 ? 'dag' : 'dager', streak ? 'med innsjekk' : 'Start i dag',
      `<svg viewBox="0 0 130 70"><path class="flame f1" d="M98 8c3 12 18 18 18 34a18 18 0 0 1-36 0c0-7 4-12 8-15 0 5 3 9 6 10-2-12 2-21 4-29z"></path>
        <path class="flame f2" d="M98 30c2 6 9 9 9 17a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 2 5 3 5-1-6 1-10 2-14z"></path></svg>`));
    if (paid && !isFollower()) {
      const inj = S.activeInjuries.length;
      tiles.push(tile('tl-inj', 'data-go="innsjekk" data-sub="mal"', 'Skader', String(inj), '', inj ? S.activeInjuries.map((x) => x.area).slice(0, 2).join(', ') : 'ingen aktive',
        `<svg viewBox="0 0 130 70"><g class="body"><circle cx="100" cy="12" r="7"></circle><path d="M100 20v24M100 26l-14 10M100 26l14 10M100 44l-9 22M100 44l9 22"></path></g>
          ${inj ? '<circle class="ping" cx="109" cy="56" r="4"></circle><circle class="ping p2" cx="109" cy="56" r="4"></circle>' : ''}</svg>`));
      if (S.weight) tiles.push(tile('tl-weight', 'data-go="innsjekk" data-sub="vekt"', 'Vekt', fmt(S.weight.nowKg), 'kg', `mål ${fmt(S.weight.targetKg)} kg`,
        `<svg viewBox="0 0 130 70"><path class="scale" d="M76 60a26 26 0 0 1 52 0"></path><line class="needle" x1="102" y1="60" x2="102" y2="38"></line></svg>`));
      const tests = (state.tests || []).length;
      tiles.push(tile('tl-tests', 'data-go="innsjekk" data-sub="progresjon"', 'Tester', String(tests), tests === 1 ? 'måling' : 'målinger', 'progresjon over tid',
        `<svg viewBox="0 0 130 70"><polyline class="tspark" points="70,58 84,50 96,54 108,34 122,22"></polyline><circle class="sparkdot" cx="122" cy="22" r="4"></circle></svg>`));
    }
    return `<div class="tiles" role="list">${tiles.join('')}</div>`;
  }

  function trendCard(S) {
    const F = S.form;
    const pts = homeTrend === '12' ? F.weekReadiness.map((y, i) => ({ y, x: F.weekStarts[i] })) : S.readinessTrend;
    return `<section class="card trendcard">
      <div class="row"><h3 style="margin:0">Dagsform over tid</h3>
        <div class="seg mini" role="group" aria-label="Periode">
          <button type="button" data-home-trend="14" aria-pressed="${homeTrend !== '12'}">14 dager</button>
          <button type="button" data-home-trend="12" aria-pressed="${homeTrend === '12'}">12 uker</button></div></div>
      ${chart(pts, '/100')}
      <p class="muted small" style="margin:6px 0 0">${homeTrend === '12' ? 'Snitt per uke: utviklingen i grunnformen.' : 'Hver dag: svingningene i dagsformen.'}</p></section>`;
  }

  // Dagens råd: begrunnelsen for dagens beslutning først (samme svar som dagsformkortet), så de andre rådene.
  function dayRecs(S) {
    const D = dayDecisionOf(S); const tip = formTip(S, D);
    const rest = S.recs.filter((x) => x !== 'Ingen varsler i dag.');
    return D.key === 'innsjekk' ? (rest.length ? rest : S.recs) : [`${tr(tip.t)}. ${tip.p}`, ...rest];
  }
  function adviceHtml(recs) {
    const icon = (x) => glyph(/smerte|pain/i.test(x) ? 'pain' : /ACWR|belastning/i.test(x) ? 'trend' : /dagsform/i.test(x) ? 'battery' : /vekt/i.test(x) ? 'scale' : /Monotoni/i.test(x) ? 'repeat' : 'ok');
    return `<div class="advice">${recs.map((x, i) => `<div class="adv" style="--i:${i}"><span class="adv-i" aria-hidden="true">${icon(x)}</span><p>${esc(x)}</p></div>`).join('')}</div>`;
  }

  // Langsiktig råd: de neste ukene og månedene, eget kort under dagens råd.
  const LONG_IC = { event: 'target', phase: 'trend', load: 'repeat', hverdag: 'moon', trening: 'strength', rest: 'sleep' };
  function longAdviceHtml() {
    let list = [];
    try { let need = null; try { need = Food.need(); } catch (e) { need = null; } list = PC.longAdvice(state, today(), need); } catch (e) { return ''; }
    if (!list.length) return '';
    return `<h2>${esc(tr('Langsiktig råd'))}</h2>
      <p class="muted small" style="margin-top:-6px">${esc(tr('Det store bildet for de neste ukene og månedene.'))}</p>
      <div class="advice long">${list.map((x, i) => `<div class="adv" style="--i:${i}"${x.key === 'phase' ? ' data-action="phase-go" role="button" tabindex="0"' : x.key === 'event' ? ' data-go="innsjekk" data-sub="kalender" role="button" tabindex="0"' : ''}>
        <span class="adv-i" aria-hidden="true">${glyph(LONG_IC[x.key] || 'bulb')}</span><p><b>${esc(tr(x.title))}</b><span>${esc(tr(x.text))}</span></p></div>`).join('')}</div>`;
  }

  function recentStrip(list) {
    if (!list.length) return `<div class="empty">Ingen økter ennå. Trykk <b>+</b> i menyen for å logge en.</div>`;
    const max = Math.max(...list.map((s) => PC.sessionLoad(s)), 1);
    return `<div class="sessstrip">${list.map((s) => {
      const l = PC.sessionLoad(s);
      const tag = s.hr ? 'button' : 'div';
      return `<${tag} class="sess ty-${esc(s.type)}${s.hr ? ' tap' : ''}"${s.hr ? ` type="button" data-open-sheet="hr" data-id="${esc(s.id)}"` : ''}><div class="sess-b" style="--h:${Math.round(20 + 80 * l / max)}%"></div>
        <div class="sess-t">${esc(SESSION_TYPES[s.type] || s.type)}</div>
        <div class="sess-s">${esc(shortDate(s.date))} · ${esc(s.minutes)} min · RPE ${esc(s.rpe)}${s.feel ? ` · ${FEEL_FACE[s.feel]} ${s.feel}/5` : ''}${s.hr ? ` · ${glyph('heart', 'inl hr')} ${esc(s.hr.avg)}` : ''}</div>
        <div class="sess-l">${fmt(l, 0)}</div></${tag}>`;
    }).join('')}</div>`;
  }

  // Forklaring av formscoren: hva kort og lang sikt består av.
  // Utvidbar rad: kort sammendrag, og ved trykk korte fakta og tips i punkter (ikke lange tekster).
  function fsMore(head, facts, tips) {
    return `<details class="fs-x"><summary>${head}<i class="fs-chev" aria-hidden="true">›</i></summary><div class="fs-xb">
      ${facts && facts.length ? `<dl>${facts.map((f) => `<dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd>`).join('')}</dl>` : ''}
      ${tips && tips.length ? `<div class="fs-tips"><b>Slik påvirker du den</b><ul>${tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : ''}
    </div></details>`;
  }
  function formSheet() {
    const S = PC.computeState(state, today()); const F = S.form; const P = F.parts; const C = S.checkin || {};
    const lvl = (v) => (v == null ? '–' : LEVELS[levelOf(v)]);
    const ring = (v, cls) => {
      const L = 2 * Math.PI * 12; const p = v == null ? 0 : Math.max(0, Math.min(100, v)) / 100;
      return `<svg class="fm-ring ${cls}" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="12"></circle>
        <circle class="on" cx="16" cy="16" r="12" style="stroke-dasharray:${L.toFixed(1)};--off:${(L * (1 - p)).toFixed(1)}"></circle></svg>`;
    };
    const tile = (cls, name, when, v) => `<div class="fs-tile ${cls}">${ring(v, cls)}
        <div><small>${esc(name)}</small><b>${esc(lvl(v))}</b><span>${esc(when)}</span></div></div>`;
    const dots = (n) => `<span class="fs-dots" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i${n != null && i <= n ? ' class="on"' : ''}></i>`).join('')}</span>`;
    const why = formWhy(F);
    const k = F.short, l = F.long;
    const note = why || (k == null ? 'Gjør dagens innsjekk, så ser du hvordan du er i dag.'
      : l == null ? 'Grunnformen kommer etter noen uker med trening og innsjekk.'
      : k - l >= 10 ? 'Du er i god form i dag. Bygg videre gradvis, så holder det seg.'
      : k - l <= -10 ? 'Dagen er tyngre enn vanlig, men du har et godt fundament å stå på.'
      : 'Dagen din og treningen over tid henger godt sammen.');
    // Dagsform: hver del av innsjekken med verdi, og tips ved trykk.
    const n = (x) => (x == null || x === '' ? null : Number(x));
    const hrs = n(C.sleepHours);
    const sleepN = hrs == null ? null : hrs >= 8 ? 5 : hrs >= 7 ? 4 : hrs >= 6 ? 3 : hrs >= 5 ? 2 : 1;
    const scaleTxt = (key) => { const v = n(C[key]); return !v ? '–' : SCALES[key].labels[v - 1] || '–'; };
    const dRow = (name, val, dn, facts, tips) => fsMore(`<span class="fs-xn">${esc(name)}</span><span class="fs-xv">${esc(val)}</span>${dots(dn)}`, facts, tips);
    const daily = [
      dRow('Søvn', hrs == null ? '–' : `${fmt(hrs, 1)} t`, sleepN,
        [['Din søvn', hrs == null ? 'Ikke registrert i dag' : `${fmt(hrs, 1)} timer` + (n(C.sleepQuality) ? ` · ${scaleTxt('sleepQuality').toLowerCase()}` : '')], ['Best for formen', '8 timer eller mer']],
        ['Legg deg til samme tid hver kveld', 'Mørkt, kjølig soverom', 'Unngå skjerm og koffein sent på dagen']),
      dRow('Energi', scaleTxt('fatigue'), n(C.fatigue), [['Hva det er', 'Hvor mye overskudd du kjenner nå']],
        ['Spis et skikkelig måltid 2–3 timer før trening', 'Drikk jevnt gjennom dagen', 'Lav energi flere dager på rad: legg inn en rolig dag']),
      dRow('Stølhet', scaleTxt('soreness'), n(C.soreness), [['Hva det er', 'Hvor støle musklene er etter trening']],
        ['Rolig bevegelse og lett aktivitet', 'Nok protein gjennom dagen', 'Søvn gir mest restitusjon']),
      dRow('Humør', scaleTxt('mood'), n(C.mood), [['Hva det er', 'Hvordan du har det mentalt i dag']],
        ['Trening med andre gir ofte bedre humør', 'Dagslys og en kort tur hjelper']),
      dRow('Stress', scaleTxt('stress'), n(C.stress), [['Hva det er', 'Stress utenfor trening, som jobb, skole og hverdag']],
        ['Mye stress tåler mindre hard trening', 'Rolig pust i noen minutter før sengetid']),
    ];
    if (C.hrv != null && C.hrv !== '') daily.push(dRow('HRV', `${C.hrv} ms`, null, [['Hva det er', 'Variasjonen mellom hjerteslagene. Høyere enn din normal er bra']], ['Påvirkes av søvn, stress, alkohol og sykdom']));
    if (C.restingHr != null && C.restingHr !== '') daily.push(dRow('Hvilepuls', `${C.restingHr} slag/min`, null, [['Hva det er', 'Pulsen når du våkner. 5 eller flere slag over din normal kan bety at kroppen trenger hvile']], ['Mål på samme måte hver morgen']));
    // Grunnform: delene med nivå og strek, og ved trykk hva det er og hvordan du bygger det.
    const gRow = (name, v, what, now, tips) => fsMore(`<span class="fs-xn">${esc(name)}</span><span class="fs-xv">${esc(v == null ? 'Ikke nok data' : lvl(v))}</span><span class="fbar"><i style="width:${v == null ? 0 : v}%"></i></span>`,
      [['Hva det er', what], ['Din status', v == null ? 'Ikke nok data ennå' : now]], tips);
    const base = [
      gRow('Treningsmengde', P.capacity, 'Hvor mye du har trent de siste 4 ukene, sammenlignet med ditt beste nivå', P.capacity >= 80 ? 'Nær ditt beste nivå' : P.capacity >= 50 ? 'Litt under ditt beste nivå' : 'Godt under ditt beste nivå',
        ['Øk treningen litt hver uke, ikke mye på en gang', 'Hver 3.–4. uke kan være litt lettere']),
      gRow('Jevnhet', P.consistency, 'Hvor mange av de siste 6 ukene du har trent minst to ganger', `${Math.round((P.consistency || 0) / 100 * 6)} av 6 uker med minst to økter`,
        ['To økter i uka er nok til å holde formen', 'Logg alle øktene, også de korte']),
      gRow('Dagsform over tid', P.readiness, 'Snittet av dagsformen din de siste 4 ukene', 'Basert på innsjekkene dine',
        ['Sjekk inn hver dag, så blir bildet riktigere', 'Lav over tid: se på søvn, mat og stress']),
      gRow('Søvn over tid', P.sleep, 'Snittet av søvnen din de siste 4 ukene', 'Basert på innsjekkene dine',
        ['8 timer eller mer gir best effekt', 'Jevne tider er viktigere enn å sove lenge i helgene']),
    ];
    const how = fsMore('<span class="fs-xn">Slik regnes det ut</span><span></span><span></span>',
      [['Samlet form', '60 % dagsform + 40 % grunnform'], ['Skala', '0 til 100, delt i fem nivåer'], ['Nivåene', ZONES.map((x) => `${x.label} ${x.from}–${x.to}`).join(' · ')],
        ['Dine tall', `Dagsform ${k == null ? '–' : k} · Grunnform ${l == null ? '–' : l} · Samlet ${F.total == null ? '–' : F.total}`]], null);
    return `<div class="fsheet">
      <section class="fs-card">${formScale(F)}</section>
      <h4 class="fs-h">Hva formen består av</h4>
      <section class="fs-card">
        <div class="fs-tiles">${tile('fm-k', 'Dagsform', 'I dag', k)}${tile('fm-l', 'Grunnform', 'Siste ukene', l)}</div>
        <p class="fs-note">${why ? '<b>Hvorfor ikke hardere?</b> ' : ''}${esc(note)}</p>
      </section>
      <h4 class="fs-h">Dagsform i dag</h4>
      <section class="fs-card fs-list">${S.checkin ? daily.join('') : '<p class="fs-sub" style="margin:0">Gjør dagens innsjekk, så ser du hva som påvirker dagsformen.</p>'}
        ${F.penalty ? '<p class="fs-sub">Trukket litt ned fordi du har trent mye mer enn vanlig siste uka.</p>' : ''}</section>
      <h4 class="fs-h">Grunnform</h4>
      <section class="fs-card fs-list">${base.join('')}</section>
      <section class="fs-card fs-list" style="margin-top:16px">${how}</section>
      <p class="fs-sub" style="text-align:center">Trykk på en rad for å se mer</p>
    </div>`;
  }



  function viewHjem() {
    if (isFollower()) return viewFolgerHjem();
    if (!isPaid()) return viewHjemFree();
    const S = PC.computeState(state, today());
    const streak = streakDays();
    const newUser = !hasData(state);
    const anim = homeAnim();
    return `<div class="home${anim}">
      <div class="screen-head">
        <div><div class="greet">${esc(new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }))}</div>
          <h1>Hei, ${esc(state.athlete.name || me?.name || 'der')}</h1></div>
        <div class="head-right">${streak > 0 ? `<span class="streak" aria-label="${streak} dager på rad">${FLAME}${streak}</span>` : ''}${socBtnHtml()}${Notif.bell()}</div>
      </div>
      ${socStoriesHtml()}
      ${newUser ? `<div class="ok-note"><b>Velkommen!</b> Start med innsjekk, logg en økt, og legg inn en test når du er klar.</div>` : ''}
      ${coachSetCardHtml(true)}
      ${parentHomeHtml()}
      ${homeHero(S, anim)}
      ${noeSkjerHtml()}
      ${profileFocusHtml()}
      ${energyCardHtml(true)}
      ${topicTiles(S, true)}
      ${connectCard()}
      ${assessHtml()}
      ${todayPlanHtml()}
      <h2>Dagens råd</h2>
      ${adviceHtml(dayRecs(S))}
      ${longAdviceHtml()}
      ${loadCard(S, anim)}
      ${trendCard(S)}
      <h2>Siste økter</h2>
      ${recentStrip(sortDesc(state.sessions, 'date').slice(0, 6))}
      ${socHomeHtml()}
      ${syncBar()}</div>`;
  }

  function syncBar() {
    return token ? `<p class="muted small" style="margin-top:18px;text-align:center">Synk: <span id="sync-text">${esc(syncText)}</span></p>`
      : `<p class="muted small" style="margin-top:18px;text-align:center">Lokal modus. <button class="back small" data-go="mer" data-sub="data">Logg inn for å synke</button></p>`;
  }

  // ---------- Fra treneren (utøversiden) ----------
  // Det treneren har satt: kostholdsmål (brukes i stedet for utøverens eget), belastning, fokus,
  // faste ukeoppfølginger og trenerens vurderinger. Hentes fra serveren når utøveren har en godkjent coach.
  let coachSet = null;
  async function loadCoachSet() {
    if (!token || isFollower() || !links || !links.asAthlete.some((l) => l.status === 'approved')) { coachSet = null; return; }
    try { coachSet = await api('GET', '/api/coach-settings'); } catch (e) { /* beholder det vi har */ }
  }
  function coachFoodGoal() {
    const g = coachSet && coachSet.settings && coachSet.settings.foodGoal;
    return g && g.kcal ? g : null;
  }
  // Kostholdsmålet som gjelder: trenerens først, så utøverens eget.
  function foodGoalNow() { return coachFoodGoal() || state.athlete.foodGoal; }
  function loadLimitParts(l) {
    if (!l) return [];
    const out = [];
    if (l.change) out.push(`${l.change > 0 ? '+' : '−'}${Math.abs(l.change)} % belastning`);
    if (l.maxRpe) out.push(`maks RPE ${l.maxRpe}`);
    if (l.maxSessions != null) out.push(`maks ${l.maxSessions} ${l.maxSessions === 1 ? 'økt' : 'økter'} i uken`);
    if (l.restDays) out.push(`${l.restDays} ${l.restDays === 1 ? 'hviledag' : 'hviledager'}`);
    return out;
  }
  const ASSESS_KEYS = [['progresjon', 'Progresjon'], ['belastning', 'Belastning'], ['restitusjon', 'Restitusjon'], ['kosthold', 'Kosthold'], ['motivasjon', 'Motivasjon']];
  const monthName = (p) => { const d = new Date(p + '-15T12:00:00'); return d.toLocaleDateString(LOC, { month: 'long', year: 'numeric' }); };
  const assessTitle = (a) => (a.kind === 'mnd' ? `Månedsvurdering ${monthName(a.period)}` : `Ukevurdering uke ${isoWeek(a.period)}`);
  function assessmentHtml(a, canDelete, athleteId) {
    const r = Object.entries(a.ratings || {});
    return `<section class="card assess">
      <div class="row"><b>${esc(assessTitle(a))}</b><span class="muted small">${esc(a.byName || '')}</span></div>
      ${r.length ? `<div class="chips" style="margin:8px 0">${r.map(([k, v]) => `<span class="pill">${esc((ASSESS_KEYS.find((x) => x[0] === k) || [k, k])[1])} ${esc(v)}/10</span>`).join('')}</div>` : ''}
      ${a.text ? `<p class="small" style="white-space:pre-wrap">${esc(a.text)}</p>` : ''}
      ${a.nextFocus ? `<p class="small"><b>Fokus videre:</b> ${esc(a.nextFocus)}</p>` : ''}
      ${canDelete ? `<div class="row" style="justify-content:flex-end;gap:8px"><button class="btn small ghost" data-action="coach-assess" data-id="${esc(athleteId)}" data-kind="${esc(a.kind)}" data-period="${esc(a.period)}">Endre</button>
        <button class="btn small danger" data-action="coach-assess-del" data-id="${esc(athleteId)}" data-kind="${esc(a.id)}">Slett</button></div>` : ''}</section>`;
  }

  // Kortet på Oppfølging (utøver). compact = kort versjon på Hjem, bare når det er noe å gjøre eller vite.
  function coachSetCardHtml(compact) {
    if (!coachSet) return '';
    const s = coachSet.settings || {};
    const due = coachSet.due || {};
    const last = (coachSet.assessments || [])[0];
    const load = loadLimitParts(s.load);
    const fg = s.foodGoal;
    if (compact) {
      if (!due.athleteReview && !s.focus && !load.length) return '';
      return `<button class="card tap coachset-mini" data-go="innsjekk" data-sub="${due.athleteReview ? 'uke' : ''}">${glyph('users', 'inl')}
        <span style="flex:1;min-width:0"><b>${esc(due.athleteReview ? 'Treneren ber om ukeoppfølging' : 'Fra treneren')}</b>
          <span class="muted small">${esc(due.athleteReview ? 'Tar et par minutter. Trykk for å starte.' : [s.focus, load.join(' · ')].filter(Boolean).join(' · '))}</span></span><span class="chev">›</span></button>`;
    }
    const rows = [];
    if (due.athleteReview) rows.push(`<button class="setting frow cs-due" data-sub="uke"><span class="fic">${glyph('week')}</span><span class="frl"><b>Ukeoppfølging</b><small>Treneren ber om en oppsummering av uken</small></span><span class="pill warn">Ta nå</span></button>`);
    if (s.focus) rows.push(`<div class="cs-row"><span class="fic">${glyph('target')}</span><span><small>Fokus</small><b>${esc(s.focus)}</b></span></div>`);
    if (load.length) rows.push(`<div class="cs-row"><span class="fic">${glyph('trend')}</span><span><small>Belastning</small><b>${esc(load.join(' · '))}</b>${s.load.note ? `<em>${esc(s.load.note)}</em>` : ''}</span></div>`);
    if (fg) rows.push(`<button class="cs-row tap" data-open-sheet="food-goal"><span class="fic">${glyph('food')}</span><span><small>Kostholdsmål</small><b>${fmt(fg.kcal, 0)} kcal${fg.prot ? ` · ${fg.prot} g protein` : ''}</b>${fg.note ? `<em>${esc(fg.note)}</em>` : ''}</span><span class="chev">›</span></button>`);
    if (last) rows.push(`<button class="cs-row tap" data-open-sheet="coach-assess-list"><span class="fic">${glyph('bulb')}</span><span><small>${esc(assessTitle(last))}</small><b>${esc((last.text || 'Se vurderingen').slice(0, 90))}${(last.text || '').length > 90 ? '…' : ''}</b></span><span class="chev">›</span></button>`);
    if (!rows.length) return '';
    return `<h2>Fra treneren${s.byName ? ` <span class="muted">${esc(s.byName)}</span>` : ''}</h2><section class="card coachset">${rows.join('')}</section>`;
  }

  // ---------- Trenerens verktøy ----------
  let athTab = 'oversikt';
  const Trener = {
    find(id) { return (followed || []).find((x) => x.athleteId === id); },
    async refresh(id) {
      try {
        const r = await api('GET', `/api/athletes/${id}/summary`);
        const f = Trener.find(id);
        if (f) f.summary = r.summary;
      } catch (e) { /* viser det vi har */ }
    },
    async saveSettings(id, patch) {
      const r = await api('PUT', `/api/athletes/${id}/settings`, patch);
      const f = Trener.find(id);
      if (f && f.summary) f.summary.settings = r.settings;
      await Trener.refresh(id);
    },
  };
  const dowNow = () => (new Date(today() + 'T12:00:00').getDay() + 6) % 7;

  // Oppgaver for treneren denne uken, samlet fra alle utøvere.
  function coachTodo() {
    const out = [];
    for (const f of followed || []) {
      const s = f.summary;
      if (f.locked || !s || s.empty) continue;
      const id = f.athleteId;
      const due = s.due || {};
      const top = (s.insights || []).find((x) => x.level === 'høy');
      if (top) out.push({ p: 0, name: s.name, text: top.title, btn: 'Se', attr: `data-action="athlete-open" data-id="${esc(id)}"` });
      if (due.coachWeek) out.push({ p: 1, name: s.name, text: 'Ukevurdering', btn: 'Vurder', attr: `data-action="coach-assess" data-id="${esc(id)}" data-kind="uke"` });
      if (due.coachMonth) out.push({ p: 1, name: s.name, text: 'Månedsvurdering', btn: 'Vurder', attr: `data-action="coach-assess" data-id="${esc(id)}" data-kind="mnd"` });
      if (s.nextWeekPlanned === 0 && dowNow() >= 2) out.push({ p: 2, name: s.name, text: 'Ingen plan for neste uke', btn: 'Planlegg', attr: `data-action="coach-do" data-id="${esc(id)}" data-kind="plan-next"` });
    }
    return out.sort((a, b) => a.p - b.p).slice(0, 8);
  }

  function coachShortcutsHtml() {
    const b = (kind, ic, chip, label, sub) => capHtml(`data-action="coach-pick" data-kind="${kind}"`, chip, ic, label, sub);
    return `<div class="hh-caps coach-caps">
      ${b('plan-next', 'calendar', 'Plan', 'Planlegg', 'neste uke')}
      ${b('uke', 'week', 'Uke', 'Vurder', 'progresjon')}
      ${b('mnd', 'trend', 'Måned', 'Vurder', 'utvikling')}
      ${b('juster', 'target', 'Juster', 'Mål', 'mat og last')}</div>`;
  }

  function coachTodoHtml() {
    const list = coachTodo();
    if (!list.length) return '';
    return `<h2 class="grp">Å gjøre <span class="muted">${list.length}</span></h2><section class="card todo">
      ${list.map((x) => `<div class="todo-row"><span style="flex:1;min-width:0"><b>${esc(x.name)}</b><span class="muted small">${esc(x.text)}</span></span>
        <button class="btn small" ${x.attr}>${esc(x.btn)}</button></div>`).join('')}</section>`;
  }

  // ---------- Trenerens Hjem ----------
  // Fire store widgets for det man gjør oftest, og en oversikt der utøverne rister (som når man redigerer
  // hjemskjermen på iPhone). Velger man en utøver, kommer ukeplanen hennes eller hans rett under.
  let coachStartShown = false;
  const CoachHome = { ov: false, sel: null, view: 'plan' };
  function coachActive() { return (followed || []).filter((f) => !f.locked && f.summary); }
  // Aktivitet fra utøverne: det de logger eller endrer. Vises stille under hver utøver, uten å riste.
  const Activity = {
    data: null, at: 0, loading: null, prev: {},
    load(force) {
      if (this.loading || (!force && this.data && Date.now() - this.at < 60e3)) return this.loading;
      this.loading = api('GET', '/api/coach/activity').then((r) => { this.data = r.activity || {}; this.at = Date.now(); })
        .catch(() => { this.data = this.data || {}; this.at = Date.now(); }).finally(() => { this.loading = null; });
      return this.loading;
    },
    key() { return 'pc.act.seen.' + (me ? me.id : ''); },
    seenMap() { try { return JSON.parse(localStorage.getItem(this.key()) || '{}'); } catch (e) { return {}; } },
    seenAt(id) { return Number(this.seenMap()[id]) || 0; },
    list(id) { return (this.data && this.data[id]) || []; },
    unseen(id) { const t = this.seenAt(id); return this.list(id).filter((x) => x.at > t).length; },
    markSeen(id) {
      this.prev[id] = this.seenAt(id);
      const m = this.seenMap(); m[id] = Date.now();
      try { localStorage.setItem(this.key(), JSON.stringify(m)); } catch (e) { /* fullt lager: ikke så farlig */ }
    },
  };
  function actRowHtml(x, fresh) {
    return `<li class="act-i${fresh ? ' new' : ''}"><span class="act-ic k-${esc(x.kind)}">${glyph(x.ic || 'dot')}</span><span class="act-t">${esc(x.text)}</span><time>${esc(agoShort(x.at))}</time></li>`;
  }
  // Lista under valgt utøver: det nyeste først, nye markert, resten bak «Vis alle».
  function coachActHtml(f) {
    const list = Activity.list(f.athleteId);
    if (!list.length) return Activity.data ? `<p class="act-none muted small">${esc(tr('Ingen ny aktivitet ennå. Det utøveren logger eller endrer dukker opp her.'))}</p>` : '';
    const prev = Activity.prev[f.athleteId] != null ? Activity.prev[f.athleteId] : Activity.seenAt(f.athleteId);
    const nNew = list.filter((x) => x.at > prev).length;
    const first = list.slice(0, Math.max(4, Math.min(nNew, 8)));
    const rest = list.slice(first.length, 30);
    return `<div class="act"><div class="act-h"><b>${esc(tr('Siste fra'))} ${esc(String(f.summary.name || '').split(' ')[0])}</b>${nNew ? `<span class="act-n">${nNew} ${esc(tr(nNew === 1 ? 'ny' : 'nye'))}</span>` : ''}</div>
      <ul class="act-l">${first.map((x) => actRowHtml(x, x.at > prev)).join('')}</ul>
      ${rest.length ? `<details class="act-more"><summary>${esc(tr('Vis alle'))} (${list.length})</summary><ul class="act-l">${rest.map((x) => actRowHtml(x, false)).join('')}</ul></details>` : ''}</div>`;
  }
  // Når oversikten er lukket: én linje per utøver med det siste de gjorde. Trykk for å åpne utøveren.
  function coachFeedHtml(list) {
    if (!Activity.data) return '';
    const rows = list.map((f) => ({ f, last: Activity.list(f.athleteId)[0], n: Activity.unseen(f.athleteId) }))
      .filter((r) => r.last && Date.now() - r.last.at < 7 * 864e5).sort((a, b) => (b.n > 0) - (a.n > 0) || b.last.at - a.last.at).slice(0, 6);
    if (!rows.length) return '';
    return `<section class="feed"><div class="act-h"><b>${esc(tr('Siste nytt'))}</b></div>
      ${rows.map(({ f, last, n }) => `<button type="button" class="feed-r${n ? ' new' : ''}" data-action="cs-pick" data-id="${esc(f.athleteId)}" data-open="1">
        <span class="ov-av xs t-${esc(traffOf(f.summary))}">${esc(initialsOf(f.summary.name))}</span>
        <span class="feed-m"><b>${esc(String(f.summary.name || '').split(' ')[0])}</b><small>${esc(last.text)}</small></span>
        <span class="feed-s">${n ? `<i class="act-dot">${n > 9 ? '9+' : n}</i>` : ''}<time>${esc(agoShort(last.at))}</time></span></button>`).join('')}</section>`;
  }
  // Legg til utøver: samme knapp øverst på Hjem og Oppfølging, så den alltid er lett å finne.
  function addAthBtn() {
    return `<button type="button" class="hbtn" data-open-sheet="add-athlete" aria-label="${esc(tr('Legg til utøver'))}">${glyph('adduser')}</button>`;
  }
  function addAthleteSheet() {
    const pend = (links ? links.asFollower : []).filter((l) => l.status !== 'approved');
    return `<div class="add-sheet">
      <ol class="add-steps">
        <li><span>1</span><p>${esc(tr('Utøveren åpner Oppfølging → Trener og tilgang og trykker Lag kode.'))}</p></li>
        <li><span>2</span><p>${esc(tr('Du skriver inn koden her.'))}</p></li>
        <li><span>3</span><p>${esc(tr('Utøveren godkjenner. Da ser du dagsform, plan og økter, og dere kan chatte.'))}</p></li></ol>
      <form data-form="accept-code" novalidate class="add-form">
        <input type="text" name="code" autocapitalize="characters" autocomplete="off" placeholder="${esc(tr('Kode, f.eks. 1A2B3C4D'))}" maxlength="8" required>
        <button class="btn block" type="submit">${esc(tr('Send forespørsel'))}</button></form>
      ${pend.length ? `<p class="nf-q">${esc(tr('Venter på godkjenning'))}</p><div class="list">${pend.map((l) => `<div class="item"><div><div class="t">${esc(l.person)}</div><div class="s">${esc(tr('Sendt, venter på utøveren'))}</div></div>
        <button class="btn small ghost" data-action="unlink" data-id="${esc(l.id)}">${esc(tr('Trekk tilbake'))}</button></div>`).join('')}</div>` : ''}
    </div>`;
  }
  function viewCoachStart() {
    if (followed == null) { loadFollowed().then(render).catch(() => {}); }
    if (Chat.threads == null) Chat.loadThreads().then(() => { if (tab === 'start') render(); });
    { const ld = Activity.load(); if (ld) ld.then(() => { if (tab === 'start') render(); }); }
    const h = new Date().getHours();
    const hi = h < 10 ? 'God morgen' : h < 17 ? 'Hei' : 'God kveld';
    const head = `<div class="screen-head"><div><div class="greet">${esc(tr(hi))}${me && me.name ? ', ' + esc(me.name.split(' ')[0]) : ''}</div><h1>${esc(tr('Hjem'))}</h1></div><div class="head-right">${addAthBtn()}${Notif.bell()}</div></div>`;
    if (followed == null) return `${head}<p class="muted">${esc(tr('Laster…'))}</p>`;
    const parBox = parentHomeHtml();
    const list = coachActive();
    if (!list.length) {
      return `${head}<button type="button" class="card tap empty-cta" data-open-sheet="add-athlete"><span class="ec-ic">${glyph('adduser')}</span><b>${esc(tr('Legg til din første utøver'))}</b>
        <span class="muted small">${esc(tr('Utøveren lager en kode under Oppfølging → Trener og tilgang. Trykk her og skriv den inn.'))}</span></button>${parBox}`;
    }
    const unread = Chat.unread();
    const need = list.filter((f) => attLevel(f.summary) <= 1).length;
    const noPlan = list.filter((f) => f.summary.nextWeekPlanned === 0).length;
    const noCi = list.filter((f) => traffOf(f.summary) === 'ukjent').length;
    const nAct = list.reduce((n, f) => n + Activity.unseen(f.athleteId), 0);
    const w = [
      { ic: 'chat', t: 'Send melding', v: esc(unread ? `${unread} ${tr(unread === 1 ? 'ulest' : 'uleste')}` : tr('Skriv til en utøver')), s: unread ? tr('Trykk for å lese og svare') : tr('Velg hvem du vil skrive til'), alert: unread > 0, badge: unread ? (unread > 9 ? '9+' : unread) : '', attr: unread ? 'data-action="chat-list"' : 'data-action="coach-pick" data-kind="msg"' },
      { ic: 'calendar', t: 'Plan', v: esc(tr('Lag eller endre')), s: noPlan ? `${noPlan} ${tr(noPlan === 1 ? 'mangler plan neste uke' : 'mangler plan neste uke')}` : tr('Alle har plan neste uke'), alert: noPlan > 0, badge: noPlan || '', attr: 'data-action="coach-pick" data-kind="plan"' },
      { ic: 'bell', t: 'Påminnelse', v: esc(tr('Send varsel')), s: noCi ? `${noCi} ${tr('har ikke sjekket inn i dag')}` : tr('Innsjekk, møte eller frist'), attr: 'data-open-sheet="coach-remind"' },
      { ic: 'users', t: 'Oversikt', v: esc(`${list.length} ${tr(list.length === 1 ? 'utøver' : 'utøvere')}`), s: need ? `${need} ${tr('trenger deg nå')}` : nAct ? `${nAct} ${tr(nAct === 1 ? 'ny hendelse' : 'nye hendelser')}` : tr('Se uka til hver utøver'), tone: CoachHome.ov ? 'sel' : '', attr: 'data-action="cs-overview"' },
    ];
    return `${head}${fwGrid(w)}${CoachHome.ov ? coachOverviewHtml(list) : coachFeedHtml(list) || `<p class="muted small cs-hint">${esc(tr('Trykk på Oversikt for å velge en utøver og se uka.'))}</p>`}`;
  }
  // S6 (R6): hvem trenger oppmerksomhet nå. Nivå og grunner kommer fra serveren (attentionOf), med samme regler
  // som utøverens eget dagssvar. Eldre server uten attention: trafikklyset.
  function attLevel(s) {
    if (!s || s.empty) return 5;
    if (s.attention) return s.attention.level;
    const t = traffOf(s);
    return t === 'rød' ? 0 : t === 'gul' ? 1 : t === 'ukjent' ? 2 : 3;
  }
  const attText = (x) => (x.v ? (x.k === 'skade' ? `${tr(x.t)}: ${x.v}` : `${tr(x.t)} (${x.v})`) : tr(x.t));
  // Kortet øverst hos valgt utøver: hvorfor hun eller han trenger deg, dagens svar, og økter som bør justeres.
  function coachAttentionHtml(f) {
    const s = f.summary, a = s.attention;
    if (!a) return '';
    const dz = !s.decision ? '' : s.decision.key === 'hvil' ? `${tr('Dagens svar')}: ${tr('hvile')}` : s.decision.zoneName ? `${tr('Dagens svar')}: ${tr(s.decision.zoneName)}` : '';
    const cf = s.conflicts || [];
    const mine = cf.filter((c) => me && c.by === me.id);
    const head = a.level === 0 ? 'Trenger deg nå' : a.level === 1 ? 'Følg med' : a.level === 2 ? 'Ikke sjekket inn i dag' : 'Ser bra ut';
    return `<div class="att t${a.level}">
      <div class="att-h"><span class="att-ic">${glyph(a.level <= 1 ? 'bell' : 'ok')}</span><b>${esc(tr(head))}</b>${dz ? `<small>${esc(dz)}</small>` : ''}</div>
      ${a.items.length && !(a.level === 2 && a.items.length === 1) ? `<ul class="att-l">${a.items.map((x) => `<li>${esc(attText(x))}</li>`).join('')}</ul>` : ''}
      ${cf.length ? `<div class="att-cf">${cf.map((c, i) => `<div class="att-c"><span><b>${esc(c.title)}</b><small>${esc(shortDate(c.date))} · ${esc(c.fromRpe != null ? `RPE ${c.fromRpe}` : '')} → RPE ${c.rpe}${c.minutes ? ` · ${c.minutes} min` : ''}</small></span>${i && nsText(cf[i - 1]) === nsText(c) ? '' : `<small class="muted">${esc(nsText(c))}</small>`}</div>`).join('')}</div>
        ${mine.length ? `<button type="button" class="btn small block" data-action="coach-fix" data-id="${esc(f.athleteId)}">${esc(tr(mine.length === 1 ? 'Juster økta' : 'Juster øktene'))} (${mine.length})</button>` : ''}
        ${mine.length < cf.length ? `<p class="muted small att-note">${esc(tr('Øktene utøveren har lagt inn selv kan bare utøveren endre. Send en melding.'))}</p>` : ''}` : ''}
    </div>`;
  }
  // Utøverens ukestruktur sett fra treneren (S6): samme utregning som utøveren ser, hentet fra serveren. Bare lesing.
  const CoachWeek = { key: null, data: null, loading: null, err: false };
  function coachStructHtml(f) {
    const key = `${f.athleteId}:${Plan.week}`;
    if (CoachWeek.key !== key && !CoachWeek.loading) {
      CoachWeek.key = key; CoachWeek.data = null; CoachWeek.err = false;
      CoachWeek.loading = api('GET', `/api/athletes/${encodeURIComponent(f.athleteId)}/week?mon=${Plan.week}`)
        .then((r) => { if (CoachWeek.key === key) CoachWeek.data = r.week; })
        .catch(() => { if (CoachWeek.key === key) CoachWeek.err = true; })
        .finally(() => { CoachWeek.loading = null; if (tab === 'start') render(); });
    }
    if (CoachWeek.err) return `<p class="muted small">${esc(tr('Fikk ikke hentet ukestrukturen. Prøv igjen senere.'))}</p>`;
    const r = CoachWeek.key === key && CoachWeek.data;
    if (!r) return `<p class="muted small">${esc(tr('Henter ukestrukturen…'))}</p>`;
    const first = String(f.summary.name || '').split(' ')[0];
    const pm = r.mode === 'plan';
    const srcTxt = pm ? tr('Viser planen') : { normal: tr('Normal uke'), mal: `${tr('Mal')}: ${r.src.name}`, egen: tr('Tilpasset denne uka'), standard: tr('Standardforslag') }[r.src.kind];
    const stat = (v, l, warn) => `<div class="ws-stat${warn ? ' warn' : ''}"><b>${v}</b><span>${esc(tr(l))}</span></div>`;
    const t = today();
    const axis = `<div class="ws-axis" aria-hidden="true"><span></span><span class="ws-ticks">${[6, 9, 12, 15, 18, 21].map((h) => `<i style="left:${wsPct(String(h).padStart(2, '0') + ':00')}%">${String(h).padStart(2, '0')}</i>`).join('')}</span><span></span></div>`;
    const rows = r.days.map((d, i) => `<details class="ws-row cws-row${d.date === t ? ' today' : ''}"><summary class="ws-rb"><span class="ws-dn">${esc(tr(WS_DS[i]))}<small>${Number(d.date.slice(8))}.</small></span>
      <span class="ws-mid">${wsTrack(d, d.date === t)}<span class="ws-line">${wsDayLine(d)}</span></span>
      <span class="ws-load l-${d.load}">${esc(tr(d.comp ? 'Kamp' : WS_LOAD[d.load]))}</span></summary>${wsDayAgenda(d)}</details>`).join('');
    const legend = [['sleep', 'Søvn'], ['k-skole', 'Skole/jobb'], ['k-reise', 'Reise'], ['k-hendelse', 'Hendelse'], ['k-trening', 'Trening'], ['meal', 'Måltid']]
      .map(([c, l]) => `<span class="ws-lg"><i class="${c}"></i>${esc(tr(l))}</span>`).join('');
    const tips = (r.tips || []).filter((x) => x.warn).slice(0, 3).map((x) => `<li class="pat-row warn"><span class="pat-ic" aria-hidden="true">${glyph(x.key === 'sleep' ? 'moon' : 'alert')}</span>
      <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    return `<div class="cws">
      <div class="ws-src"><span class="pill${r.src.kind === 'standard' && !pm ? '' : ' ok'}">${esc(srcTxt)}</span>${r.hasNormal ? '' : `<span class="pill">${esc(first)} ${esc(tr('har ikke laget normal uke'))}</span>`}</div>
      <div class="ws-stats">${stat(`${fmt(r.avgSleep, 1)} ${esc(tr('t'))}`, `${tr('søvn, mål')} ${fmt(r.need.target, 1)}`, r.avgSleep < r.need.min)}
        ${stat(r.sessions, 'økter')}${stat(r.hard, 'harde')}${stat(r.days.filter((d) => d.load === 'hvile').length, 'hviledager')}</div>
      ${prehabCardHtml(r, false)}
      <section class="card ws-board">${axis}${rows}<div class="ws-legend">${legend}</div>
        <p class="tiny muted ws-hint">${esc(tr('Trykk på en dag for å se hele dagen.'))} ${esc(tr(pm ? 'Øktene kommer fra planen.' : 'Uten plan viser uka appens forslag til utøveren.'))}</p></section>
      ${tips ? `<ul class="pat-list ws-tips">${tips}</ul>` : ''}</div>`;
  }
  function coachOverviewHtml(list) {
    const sel = CoachHome.sel && list.find((f) => f.athleteId === CoachHome.sel);
    const tiles = sortTeam(list).map((f, i) => {
      const s = f.summary, t = s.attention ? ['rød', 'gul', 'ukjent', 'grønn'][s.attention.level] : traffOf(s);
      const n = sel && sel.athleteId === f.athleteId ? 0 : Activity.unseen(f.athleteId);
      return `<button type="button" class="ov-a t-${esc(t)}${sel && sel.athleteId === f.athleteId ? ' on' : ''}" data-action="cs-pick" data-id="${esc(f.athleteId)}" style="--i:${i}">
        <span class="ov-av">${esc(initialsOf(s.name))}${n ? `<i class="act-dot" aria-label="${n} ${esc(tr('nye hendelser'))}">${n > 9 ? '9+' : n}</i>` : ''}</span><b>${esc(String(s.name || '').split(' ')[0])}</b><small>${esc(s.attention ? (s.attention.items[0] ? attText(s.attention.items[0]) : tr('Klar')) : t === 'rød' ? tr('Trenger hvile') : t === 'gul' ? tr('Følg med') : t === 'grønn' ? tr('Klar') : tr('Ikke sjekket inn'))}</small></button>`;
    }).join('');
    return `<section class="ov${sel ? '' : ' wiggle'}">
      <div class="ov-h"><b>${esc(tr(sel ? 'Utøvere' : 'Velg en utøver'))}</b><button type="button" class="sec-add" data-action="cs-overview">${esc(tr('Ferdig'))}</button></div>
      <div class="ov-grid">${tiles}<button type="button" class="ov-a ov-add" data-open-sheet="add-athlete"><span class="ov-av">${glyph('adduser')}</span><b>${esc(tr('Legg til'))}</b><small>${esc(tr('Ny utøver'))}</small></button></div></section>
      ${sel ? coachWeekHtml(sel) : ''}`;
  }
  function coachWeekHtml(f) {
    const s = f.summary;
    if (Plan.athleteId !== f.athleteId) { Plan.athleteId = f.athleteId; Plan.week = weekStartOf(today()); Plan.loadedKey = null; }
    if (Plan.loadedKey !== Plan.key()) { Plan.ensure(); if (Plan.loading) Plan.loading.then(() => { if (tab === 'start') render(); }); }
    const days = [];
    for (let i = 0; i < 7; i++) days.push(PC.addDays(Plan.week, i));
    const ready = Plan.loadedKey === Plan.key();
    const total = ready ? Plan.items.length : 0;
    const done = ready ? Plan.items.filter((x) => x.done && !x.missed).length : 0;
    const t = today();
    return `<section class="cw">
      <div class="cw-h"><span class="ov-av sm t-${esc(traffOf(s))}">${esc(initialsOf(s.name))}</span>
        <span class="cw-n"><b>${esc(s.name)}</b><small>${ready ? `${total} ${tr(total === 1 ? 'punkt' : 'punkter')} · ${done} ${tr('gjort')}` : esc(tr('Henter planen…'))}</small></span></div>
      <div class="cw-wk"><button type="button" class="iconbtn" data-action="cs-week" data-d="-7" aria-label="${esc(tr('Forrige uke'))}">‹</button>
        <b>${esc(tr('Uke'))} ${isoWeek(Plan.week)}</b><span class="muted small">${esc(shortDate(Plan.week))}–${esc(shortDate(days[6]))}</span>
        <button type="button" class="iconbtn" data-action="cs-week" data-d="7" aria-label="${esc(tr('Neste uke'))}">›</button></div>
      <div class="cw-acts">
        <button type="button" class="cw-b" data-action="chat-athlete" data-id="${esc(f.athleteId)}">${glyph('chat')}<span>${esc(tr('Melding'))}</span></button>
        <button type="button" class="cw-b" data-action="coach-do" data-id="${esc(f.athleteId)}" data-kind="plan">${glyph('calendar')}<span>${esc(tr('Åpne i Plan'))}</span></button>
        <button type="button" class="cw-b" data-action="coach-adjust-menu" data-id="${esc(f.athleteId)}">${glyph('target')}<span>${esc(tr('Juster'))}</span></button>
        <button type="button" class="cw-b" data-action="athlete-open" data-id="${esc(f.athleteId)}">${glyph('trend')}<span>${esc(tr('Profil'))}</span></button></div>
      <div class="seg seg2 cw-view" role="group" aria-label="${esc(tr('Visning'))}">
        <button type="button" data-action="cs-view" data-id="plan" aria-pressed="${CoachHome.view !== 'uke'}">${esc(tr('Plan'))}</button>
        <button type="button" data-action="cs-view" data-id="uke" aria-pressed="${CoachHome.view === 'uke'}">${esc(tr('Ukestruktur'))}</button></div>
      ${coachAttentionHtml(f)}
      ${CoachHome.view === 'uke' ? coachStructHtml(f) : coachActHtml(f)}
      ${!ready || CoachHome.view === 'uke' ? '' : days.map((d, i) => {
        const its = Plan.items.filter((x) => x.date === d).sort((a, b) => String(a.time || '').localeCompare(String(b.time || '')));
        return `<div class="cw-day${d === t ? ' today' : ''}${d < t ? ' past' : ''}"><div class="cw-dl"><b>${esc(tr(DAY_NAMES[i]).slice(0, 3))}</b><small>${esc(shortDate(d, { day: 'numeric' }))}</small></div>
          <div class="cw-items">${its.length ? its.map(planItemHtml).join('') : `<span class="cw-free">${esc(tr('Fri'))}</span>`}
          ${Plan.canWrite ? `<button type="button" class="cw-add" data-open-sheet="plan-new" data-id="${esc(d)}">+ ${esc(tr('Legg til'))}</button>` : ''}</div></div>`;
      }).join('')}
    </section>`;
  }
  // Påminnelse til én eller flere utøvere. Sendes som melding i chatten, så de får varsel.
  function coachRemindSheet() {
    const list = coachActive().filter((f) => Chat.byPerson(f.athleteId));
    if (!list.length) return `<div class="empty">${esc(tr('Ingen utøvere du kan sende til ennå.'))}</div>`;
    const pre = CoachHome.sel && list.some((f) => f.athleteId === CoachHome.sel) ? CoachHome.sel : null;
    return `<form data-form="remind" novalidate class="nf">
      <p class="nf-q">${esc(tr('Hva gjelder det?'))}</p>
      ${pickChips('rtype', [['innsjekk', tr('Innsjekk')], ['mote', tr('Møte')], ['frist', tr('Frist')], ['annet', tr('Annet')]], 'innsjekk')}
      <p class="nf-q">${esc(tr('Til hvem?'))}</p>
      <div class="pq pk-wrap">${list.length > 1 ? `<label class="pk-c"><input type="checkbox" data-all-to><span>${esc(tr('Alle'))}</span></label>` : ''}
        ${list.map((f) => `<label class="pk-c"><input type="checkbox" name="to" value="${esc(f.athleteId)}" ${pre === f.athleteId || list.length === 1 ? 'checked' : ''}><span>${esc(f.summary.name)}</span></label>`).join('')}</div>
      <p class="nf-q">${esc(tr('Når?'))}</p>
      ${dateQuick('when', today(), { items: [['today', tr('I dag')], ['1', tr('I morgen')], ['7', tr('Om en uke')]] })}
      <label class="rm-time"><span>${esc(tr('Klokkeslett (valgfritt)'))}</span><input type="time" name="time"></label>
      <input class="nf-in" type="text" name="note" maxlength="200" placeholder="${esc(tr('Melding (valgfritt), f.eks. ta med pulsbelte'))}">
      <button class="btn block nf-go" type="submit">${esc(tr('Send påminnelse'))}</button></form>`;
  }

  // Velg utøver for en snarvei. Med én utøver går man rett videre.
  function coachPickSheet(kind) {
    const list = (followed || []).filter((f) => !f.locked && f.summary && !f.summary.empty);
    if (!list.length) return '<div class="empty">Ingen utøvere med data ennå.</div>';
    return `<div class="list">${list.map((f) => {
      const s = f.summary, due = s.due || {};
      const hint = kind === 'uke' ? (due.coachWeek ? 'Forfaller nå' : '') : kind === 'mnd' ? (due.coachMonth ? 'Forfaller nå' : '') : kind === 'plan-next' ? (s.nextWeekPlanned === 0 ? 'Ingen plan neste uke' : `${s.nextWeekPlanned} punkter neste uke`) : (s.insights && s.insights[0] ? s.insights[0].title : '');
      return `<button class="item tap" data-action="coach-do" data-id="${esc(f.athleteId)}" data-kind="${esc(kind)}"><span class="avatar t-${esc(traffOf(s))}">${esc(initialsOf(s.name))}</span>
        <div style="flex:1;min-width:0"><div class="t">${esc(s.name)}</div>${hint ? `<div class="s">${esc(hint)}</div>` : ''}</div><span class="chev">›</span></button>`;
    }).join('')}</div>`;
  }

  // Hva treneren kan justere, med det som er satt nå.
  function coachAdjustMenu(id) {
    const f = Trener.find(id);
    const s = (f && f.summary) || {};
    const st = s.settings || {};
    const n = s.nutrition || {};
    const row = (sec, ic, label, val) => `<button class="setting frow" data-action="coach-adjust" data-id="${esc(id)}" data-kind="${sec}"><span class="fic">${glyph(ic)}</span><span class="frl"><b>${esc(label)}</b><small>${esc(val)}</small></span><span class="chev">›</span></button>`;
    const c = st.checkins || {};
    return `<section class="card" style="padding:6px 16px">
      ${row('food', 'food', 'Kostholdsmål', st.foodGoal ? `${st.foodGoal.kcal} kcal${st.foodGoal.prot ? ` · ${st.foodGoal.prot} g protein` : ''}` : n.goal ? `Bruker ${n.goalSource === 'utøver' ? 'utøverens eget' : 'utregnet'} mål: ${n.goal.kcal} kcal` : 'Ikke satt')}
      ${row('load', 'trend', 'Belastning', loadLimitParts(st.load).join(' · ') || 'Ingen grense')}
      ${row('focus', 'target', 'Fokus for perioden', st.focus || 'Ikke satt')}
      ${row('checkins', 'week', 'Faste vurderinger', [c.weekly && 'ukentlig', c.monthly && 'månedlig'].filter(Boolean).join(' og ') || 'Av')}</section>
      <p class="muted small">Utøveren får varsel og ser endringene under Oppfølging. Kostholdsmålet brukes i matdagboken i stedet for utøverens eget.</p>`;
  }

  function coachAdjustSheet(id, sec) {
    const f = Trener.find(id);
    const s = (f && f.summary) || {};
    const st = s.settings || {};
    const n = s.nutrition || {};
    const hid = `<input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="sec" value="${esc(sec)}">`;
    const clear = (label) => `<button type="button" class="btn block ghost" style="margin-top:8px" data-action="coach-set-clear" data-id="${esc(id)}" data-kind="${esc(sec)}">${esc(label)}</button>`;
    if (sec === 'food') {
      const g = st.foodGoal || n.goal || {};
      const avg = n.avg;
      return `<form data-form="coach-set" novalidate>${hid}
        <div class="cs-ref">${avg ? `<div><small>Spiser i snitt (${n.loggedDays} d)</small><b>${fmt(avg.kcal, 0)} kcal · ${fmt(avg.prot, 0)} g protein</b></div>` : '<div><small>Spiser</small><b>Ingen dager logget siste uke</b></div>'}
          ${n.goal ? `<div><small>${n.goalSource === 'coach' ? 'Ditt mål nå' : n.goalSource === 'utøver' ? 'Utøverens eget mål' : 'Utregnet behov'}</small><b>${fmt(n.goal.kcal, 0)} kcal${n.goal.prot ? ` · ${n.goal.prot} g protein` : ''}</b></div>` : ''}
          ${n.weightKg ? `<div><small>Vekt</small><b>${fmt(n.weightKg, 1)} kg${n.goal && n.goal.prot ? ` · ${fmt(n.goal.prot / n.weightKg, 1)} g protein/kg` : ''}</b></div>` : ''}</div>
        <div class="field"><span>Kalorier per dag (snitt)</span><input type="text" inputmode="numeric" name="kcal" value="${esc(g.kcal || '')}" required></div>
        <div class="chips" style="margin:-4px 0 12px">${[-300, -150, 150, 300, 500].map((d) => `<button type="button" class="chip" data-action="coach-kcal" data-kind="${d}">${d > 0 ? '+' : '−'}${Math.abs(d)}</button>`).join('')}</div>
        <div class="grid2" style="margin:0">
          <div class="field"><span>Protein (g)</span><input type="text" inputmode="numeric" name="prot" value="${esc(g.prot ?? '')}"></div>
          <div class="field"><span>Karbo (g)</span><input type="text" inputmode="numeric" name="carb" value="${esc(g.carb ?? '')}"></div>
          <div class="field"><span>Fett (g)</span><input type="text" inputmode="numeric" name="fat" value="${esc(g.fat ?? '')}"></div></div>
        <div class="field"><span>Beskjed til utøveren (valgfritt)</span><input type="text" name="note" maxlength="200" value="${esc((st.foodGoal && st.foodGoal.note) || '')}" placeholder="f.eks. Mer karbo før og etter økter"></div>
        <p class="muted small">Tallene er et snitt. Appen fordeler dem fortsatt etter treningen: mer på treningsdager, mindre på hviledager.</p>
        <button class="btn block" type="submit">Lagre kostholdsmål</button>
        ${st.foodGoal ? clear('Fjern målet (utøveren bruker sitt eget)') : ''}</form>`;
    }
    if (sec === 'load') {
      const l = st.load || {};
      const opt = (vals, cur, label) => vals.map((v) => `<option value="${v}"${String(cur ?? '') === String(v) ? ' selected' : ''}>${label(v)}</option>`).join('');
      return `<form data-form="coach-set" novalidate>${hid}
        <div class="cs-ref"><div><small>Belastningsforhold</small><b>${fmt(s.acwr, 2)} · ${esc(acwrText(s.acwr))}</b></div>
          <div><small>Siste 7 dager</small><b>${s.weekSessions ?? 0} økter · belastning ${fmt(s.weekLoad, 0)}</b></div></div>
        <div class="field"><span>Endring i belastning</span><select name="change">${opt([-50, -40, -30, -20, -10, '', 10, 20, 30], l.change, (v) => (v === '' ? 'Ingen endring' : `${v > 0 ? '+' : '−'}${Math.abs(v)} %`))}</select></div>
        <div class="grid2" style="margin:0">
          <div class="field"><span>Maks intensitet (RPE)</span><select name="maxRpe">${opt(['', 4, 5, 6, 7, 8, 9], l.maxRpe, (v) => (v === '' ? 'Ingen grense' : `RPE ${v}`))}</select></div>
          <div class="field"><span>Maks økter i uken</span><select name="maxSessions">${opt(['', 2, 3, 4, 5, 6, 7, 8, 10, 12], l.maxSessions, (v) => (v === '' ? 'Ingen grense' : v))}</select></div>
          <div class="field"><span>Hviledager i uken</span><select name="restDays">${opt(['', 1, 2, 3, 4], l.restDays, (v) => (v === '' ? 'Ikke satt' : v))}</select></div></div>
        <div class="field"><span>Beskjed til utøveren (valgfritt)</span><input type="text" name="note" maxlength="200" value="${esc(l.note || '')}" placeholder="f.eks. Rolig uke etter sykdom"></div>
        <button class="btn block" type="submit">Lagre belastning</button>
        <button type="button" class="btn block ghost" style="margin-top:8px" data-action="coach-do" data-id="${esc(id)}" data-kind="plan">Endre øktene i planen</button>
        ${st.load ? clear('Fjern grensene') : ''}</form>`;
    }
    if (sec === 'focus') {
      return `<form data-form="coach-set" novalidate>${hid}
        <div class="field"><span>Fokus for perioden</span><input type="text" name="focus" maxlength="200" value="${esc(st.focus || '')}" placeholder="f.eks. Søvn før kl. 23 og spis etter økt"></div>
        <div class="chips" style="margin:-4px 0 12px">${['Søvn og restitusjon', 'Spis nok rundt øktene', 'Teknikk før fart', 'Rolig oppbygging etter skade', 'Konkurranseforberedelse'].map((t) => `<button type="button" class="chip" data-action="coach-focus-pick" data-kind="${esc(t)}">${esc(t)}</button>`).join('')}</div>
        <button class="btn block" type="submit">Lagre fokus</button>
        ${st.focus ? clear('Fjern fokus') : ''}</form>`;
    }
    const c = st.checkins || {};
    return `<form data-form="coach-set" novalidate>${hid}
      <label class="switchrow"><input type="checkbox" name="weekly" ${c.weekly ? 'checked' : ''}><span><b>Ukentlig</b><small>Utøveren blir bedt om ukeoppfølging fra fredag, og du får påminnelse om å vurdere uken.</small></span></label>
      <label class="switchrow"><input type="checkbox" name="monthly" ${c.monthly ? 'checked' : ''}><span><b>Månedlig</b><small>Du får påminnelse om månedsvurdering mot slutten av måneden.</small></span></label>
      <button class="btn block" type="submit">Lagre</button></form>`;
  }

  // Trenerens uke- eller månedsvurdering, med tallene fra perioden øverst.
  function coachAssessSheet(id, kind, period) {
    const f = Trener.find(id);
    const s = (f && f.summary) || {};
    const per = period || (kind === 'mnd' ? today().slice(0, 7) : weekStartOf(today()));
    const old = (s.assessments || []).find((a) => a.kind === kind && a.period === per && a.by === me.id) || {};
    const a = s.avg || {}, n = s.nutrition || {}, pl = s.plan;
    const r = s.review;
    const ctx = [
      a.days ? `Innsjekk ${a.days}/7 d · søvn ${a.sleepHours ?? '–'} t · overskudd ${a.fatigue ?? '–'}/5 · stress ${a.stress ?? '–'}/5` : 'Ingen innsjekk siste uke',
      `${s.weekSessions ?? 0} økter · belastningsforhold ${fmt(s.acwr, 2)}${pl && pl.total ? ` · plan ${pl.done}/${pl.total}` : ''}`,
      n.avg ? `Kosthold ${n.avg.kcal}${n.goal ? `/${n.goal.kcal}` : ''} kcal · ${n.avg.prot} g protein (${n.loggedDays} d)` : 'Kosthold ikke logget',
    ];
    const rate = (k, label) => `<div class="rate-row"><span>${esc(label)}</span><div class="rate">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((v) => `<label><input type="radio" name="r_${k}" value="${v}" ${(old.ratings || {})[k] === v ? 'checked' : ''}><span>${v}</span></label>`).join('')}</div></div>`;
    return `<form data-form="coach-assess" novalidate>
      <input type="hidden" name="id" value="${esc(id)}"><input type="hidden" name="kind" value="${esc(kind)}">
      <div class="field"><span>${kind === 'mnd' ? 'Måned' : 'Uke (velg en dag i uken)'}</span><input type="${kind === 'mnd' ? 'month' : 'date'}" name="period" value="${esc(per)}"></div>
      <div class="cs-ref">${ctx.map((x) => `<div><b>${esc(x)}</b></div>`).join('')}
        ${r && kind === 'uke' && r.weekStart === per ? `<div><small>Utøverens ukeoppfølging</small><b>${esc([r.highlights, r.problems].filter(Boolean).join(' · ').slice(0, 160) || 'Levert')}</b></div>` : ''}</div>
      <p class="muted small" style="margin:4px 0 6px">Karakter 1–10 (valgfritt)</p>
      ${ASSESS_KEYS.map(([k, l]) => rate(k, l)).join('')}
      <div class="field"><span>Vurdering</span><textarea name="text" rows="4" maxlength="1500" placeholder="Hva gikk bra, hva bør justeres?">${esc(old.text || '')}</textarea></div>
      <div class="field"><span>Fokus videre</span><input type="text" name="nextFocus" maxlength="300" value="${esc(old.nextFocus || '')}"></div>
      <label class="switchrow"><input type="checkbox" name="setFocus"><span><b>Bruk som fokus for perioden</b><small>Vises for utøveren under Fra treneren.</small></span></label>
      <button class="btn block" type="submit">${old.id ? 'Lagre endringer' : 'Send vurdering'}</button></form>`;
  }

  // Forslag fra dataene, med knapper som åpner riktig verktøy.
  function insightsHtml(s, id) {
    const list = s.insights || [];
    if (!list.length) return `<section class="card cins-ok"><b>${glyph('ok', 'inl')} Ingenting å justere nå</b><p class="muted small" style="margin:4px 0 0">Søvn, overskudd, belastning og kosthold ser greit ut ut fra det som er logget.</p></section>`;
    const btn = (a, x) => a === 'food' ? `<button class="btn small" data-action="coach-adjust" data-id="${esc(id)}" data-kind="food">Juster kosthold</button>`
      : a === 'load' ? `<button class="btn small" data-action="coach-adjust" data-id="${esc(id)}" data-kind="load">Juster belastning</button>`
      : a === 'plan' ? `<button class="btn small ghost" data-action="coach-do" data-id="${esc(id)}" data-kind="plan">Åpne plan</button>`
      : `<button class="btn small ghost" data-action="chat-ref" data-id="${esc(id)}" data-kind="insight" data-label="${esc(x.title)}">Send melding</button>`;
    return `<h2>Forslag til justering</h2>${list.slice(0, 4).map((x) => `<section class="card cins cins-${esc(x.level === 'høy' ? 'hi' : x.level === 'middels' ? 'mid' : 'lo')}">
      <b>${esc(x.title)}</b><p class="small" style="margin:4px 0 10px">${esc(x.text)}</p>
      <div class="ins-acts">${x.actions.map((a) => btn(a, x)).join('')}</div></section>`).join('')}`;
  }

  function nutritionCardHtml(s, id) {
    const n = s.nutrition || {};
    const g = n.goal || {};
    const bar = (label, v, goal, unit) => {
      const pct = goal ? Math.min(130, Math.round((v / goal) * 100)) : null;
      const cls = pct == null ? '' : pct < 80 ? 'low' : pct > 115 ? 'hi' : 'ok';
      return `<div class="cnbar"><div class="row"><span>${esc(label)}</span><b>${v == null ? '–' : fmt(v, 0)}${goal ? ` / ${fmt(goal, 0)}` : ''} ${unit}</b></div>
        ${pct != null && v != null ? `<div class="pbar ${cls}"><i style="width:${Math.min(100, pct)}%"></i></div>` : ''}</div>`;
    };
    const src = { coach: 'Målet ditt', 'utøver': 'Utøverens eget mål', beregnet: 'Utregnet behov' }[n.goalSource] || 'Ingen mål (mangler vekt)';
    return `<section class="card">
      <div class="row"><b>Snitt per dag</b><span class="muted small">${n.loggedDays || 0} av 7 dager logget</span></div>
      ${n.avg ? `<div style="margin-top:10px">${bar('Energi', n.avg.kcal, g.kcal, 'kcal')}${bar('Protein', n.avg.prot, g.prot, 'g')}${bar('Karbo', n.avg.carb, g.carb, 'g')}${bar('Fett', n.avg.fat, g.fat, 'g')}</div>`
        : '<p class="muted small">Ingen mat logget de siste 7 dagene. Be utøveren føre kosthold noen dager, så ser du snittet her.</p>'}
      ${n.today ? `<p class="muted small" style="margin:8px 0 0">I dag så langt: ${fmt(n.today.kcal, 0)} kcal · ${fmt(n.today.prot, 0)} g protein</p>` : ''}
      <p class="muted small" style="margin:8px 0 0">${esc(src)}${g.kcal ? `: ${fmt(g.kcal, 0)} kcal` : ''}${n.weightKg ? ` · vekt ${fmt(n.weightKg, 1)} kg` : ''}</p>
      <div class="ins-acts" style="margin-top:12px"><button class="btn small" data-action="coach-adjust" data-id="${esc(id)}" data-kind="food">${s.settings && s.settings.foodGoal ? 'Endre kostholdsmål' : 'Sett kostholdsmål'}</button>
        <button class="btn small ghost" data-action="chat-ref" data-id="${esc(id)}" data-kind="food" data-label="Kosthold siste uke">Kommenter</button></div></section>`;
  }

  function settingsSummaryHtml(s, id) {
    const st = s.settings || {};
    const load = loadLimitParts(st.load);
    const c = st.checkins || {};
    const row = (sec, label, val) => `<button class="cs-row tap" data-action="coach-adjust" data-id="${esc(id)}" data-kind="${sec}"><span><small>${esc(label)}</small><b>${esc(val)}</b></span><span class="chev">›</span></button>`;
    return `<h2>Dine justeringer</h2><section class="card coachset">
      ${row('focus', 'Fokus', st.focus || 'Ikke satt')}
      ${row('food', 'Kostholdsmål', st.foodGoal ? `${st.foodGoal.kcal} kcal${st.foodGoal.prot ? ` · ${st.foodGoal.prot} g protein` : ''}` : 'Utøveren bruker sitt eget')}
      ${row('load', 'Belastning', load.join(' · ') || 'Ingen grense')}
      ${row('checkins', 'Faste vurderinger', [c.weekly && 'Ukentlig', c.monthly && 'månedlig'].filter(Boolean).join(' og ') || 'Av')}</section>`;
  }


  // ---------- Treningsfaser (periodisering) ----------
  // Fasen styrer målområdet for belastningsforholdet på Hjem. Forklart i klartekst, med typisk uke og når man bytter.
  const phaseNow = () => PC.PHASES.find((p) => p.id === state.athlete.phase) || null;
  const meter = (v, label) => `<span class="ph-meter" aria-label="${esc(tr(label))} ${v} av 5"><small>${esc(tr(label))}</small><span>${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= v ? 'on' : ''}"></i>`).join('')}</span></span>`;
  function phaseRatio() {
    try { const S = PC.computeState(state, today()); return S.form && S.form.ratio != null ? S.form.ratio : S.load.ratio; } catch (e) { return null; }
  }
  function phaseStatus(p, ratio) {
    if (ratio == null || !p) return null;
    const now = PC.loadNowText(ratio);
    if (ratio > p.acwr[1]) return { cls: 'hi', now, text: 'Det er mer enn målet for fasen. Kroppen trenger tid til å venne seg til mer trening, så ta en lettere uke.' };
    if (ratio < p.acwr[0]) return { cls: 'lo', now, text: 'Det er mindre enn målet for fasen. Greit i en rolig periode, men gir lite fremgang over tid.' };
    return { cls: 'ok', now, text: 'Det er innenfor målet for fasen.' };
  }
  // Typisk uke med idretten til utøveren: idrettsøktene først, så resten av uka.
  function phaseWeekHtml(p) {
    const w = PC.phaseWeek(p.id, state.athlete.sport);
    if (!w) return `<div class="kv"><span>${esc(tr('Typisk uke'))}</span><b>${esc(tr(p.week))}</b></div>`;
    return `<div class="ph-week"><span>${esc(tr('Typisk uke'))}</span>
        <ul><li class="ph-sport"><b>${esc(tr(w.sport))}</b>: ${esc(tr(w.id))}${w.examples.length ? `<small>${esc(tr('For eksempel'))}: ${w.examples.map((x) => esc(tr(x))).join(' · ')}</small>` : ''}</li>
        ${w.rest.map((x) => `<li>${esc(tr(x))}</li>`).join('')}</ul></div>`;
  }
  // Belastningsmålet forklart uten tall først: hvor mye du bør trene sammenlignet med det du pleier.
  // Skalaen går fra halvparten (0,5) til 60 % mer enn vanlig (1,6). Streken er der du er nå.
  function phaseLoadHtml(p, current) {
    const pos = (v) => Math.max(0, Math.min(100, (v - 0.5) / 1.1 * 100));
    const r = current ? phaseRatio() : null;
    return `<div class="ph-load"><span>${esc(tr('Hvor mye du bør trene'))}</span>
        <b>${esc(tr(PC.loadTargetText(p.acwr)))}</b>
        <div class="ph-scale" aria-hidden="true"><i class="band" style="left:${pos(p.acwr[0])}%;width:${pos(p.acwr[1]) - pos(p.acwr[0])}%"></i><i class="mid" style="left:${pos(1)}%"></i>${r != null ? `<i class="now" style="left:${pos(r)}%"></i>` : ''}</div>
        <div class="ph-scale-l"><small>${esc(tr('Mindre'))}</small><small class="c" style="left:${pos(1)}%">${esc(tr('Som vanlig'))}</small><small>${esc(tr('Mer'))}</small></div>
        <small class="ph-load-why">${esc(tr('«Vanlig» er snittet ditt de siste fire ukene. Både hvor lenge og hvor hardt du trener teller: en time som kjennes tung teller mer enn en rolig time.'))} <span class="ph-num">(${esc(tr('belastningsforhold'))} ${fmt(p.acwr[0])}–${fmt(p.acwr[1])})</span></small></div>`;
  }
  function phaseDetailHtml(p, current) {
    return `<div class="ph-body">
        <p>${esc(tr(p.what))}</p>
        <div class="ph-meters">${meter(p.int, 'Intensitet')}${meter(p.vol, 'Mengde')}</div>
        <div class="kv"><span>${esc(tr('Når og hvor lenge'))}</span><b>${esc(tr(p.when))}</b></div>
        ${phaseWeekHtml(p)}
        ${phaseLoadHtml(p, current)}
        <div class="kv"><span>${esc(tr('Neste steg'))}</span><b>${esc(tr(p.next))}</b></div>
        ${current ? '' : `<button type="button" class="btn block ghost" data-action="phase-set" data-id="${esc(p.id)}" style="margin-top:10px">${esc(tr('Bytt til'))} ${esc(tr(p.short).toLowerCase())}</button>`}
      </div>`;
  }
  function phaseSectionHtml() {
    const cur = phaseNow();
    const ratio = phaseRatio();
    const st = phaseStatus(cur, ratio);
    const steps = PC.PHASES.map((p, i) => `<button type="button" class="ph-step${cur && cur.id === p.id ? ' on' : ''}" data-action="phase-show" data-id="${esc(p.id)}"><i>${i + 1}</i><span>${esc(tr(p.short))}</span></button>`).join('');
    return `<h2 id="phase-sec">${esc(tr('Treningsfase'))}</h2>
      <p class="muted small" style="margin-top:-4px">${esc(tr('En sesong deles ofte i faser med ulikt mål: først bygge, så bli sterk, så rask, og til slutt prestere og hvile. Velg fasen du er i nå.'))}</p>
      <div class="ph-steps" role="list">${steps}</div>
      ${cur ? `<section class="card ph-cur">
          <div class="row"><div><small class="muted">${esc(tr('Du er i'))}</small><h3 style="margin:0">${esc(tr(cur.label))}</h3></div><span class="pill pro">${esc(tr('Nå'))}</span></div>
          ${phaseDetailHtml(cur, true)}
          ${st ? `<div class="ph-status ${st.cls}"><b>${esc(tr(st.now))}</b> ${esc(tr(st.text))}</div>` : `<p class="muted small" style="margin:8px 0 0">${esc(tr('Hvor mye du trener sammenlignet med vanlig vises etter tre uker med økter.'))}</p>`}
        </section>` : `<section class="card"><p class="muted small" style="margin:0">${esc(tr('Ingen fase er valgt. Trykk på en fase over for å lese om den og velge den.'))}</p></section>`}
      <details class="card ph-what"><summary><b>${esc(tr('Hva betyr fasen i appen?'))}</b><span class="chev" aria-hidden="true">›</span></summary>
        <ul class="small">
          <li>${esc(tr('Appen sammenligner treningen den siste uka med det du pleier å trene, altså snittet de siste fire ukene.'))}</li>
          <li>${esc(tr('Hver fase har et mål for hvor mye du bør trene. I styrkefasen kan du trene litt mer enn vanlig, før en konkurranse litt mindre.'))}</li>
          <li>${esc(tr('Øker du mye på kort tid, rekker ikke kroppen å henge med, og risikoen for skader øker. Trener du mye mindre enn vanlig over tid, går formen ned.'))}</li>
          <li>${esc(tr('Målene er veiledende. Hvordan du føler deg, teller like mye. Trenere kaller tallet belastningsforhold (ACWR), der 1,0 betyr like mye som vanlig.'))}</li></ul></details>
      <h4 class="sec">${esc(tr('Alle faser'))}</h4>
      ${PC.PHASES.map((p) => `<details class="card ph-item${cur && cur.id === p.id ? ' on' : ''}" id="ph-${esc(p.id)}"${phaseOpen === p.id ? ' open' : ''}>
          <summary><span><b>${esc(tr(p.label))}</b><small>${esc(tr(p.focus))}</small></span><span class="pill">${esc(tr(PC.loadTargetShort(p.acwr)))}</span></summary>
          ${phaseDetailHtml(p, cur && cur.id === p.id)}</details>`).join('')}`;
  }
  let phaseOpen = null;

  // ---------- Venner: sosial profil, følge og feed ----------
  // Som Strava og Whoop: en profil andre kan følge, og en feed med økter, tester og aktivitetsnivå.
  // Bare treningsdata deles. Innsjekk (søvn, stress, humør, smerte), kosthold, vekt, syklus, skader og notater deles aldri.
  const Social = {
    view: 'feed', me: null, feed: null, more: false, profile: null, profileId: null, q: '', users: null, suggested: true, busy: false, loadingMe: false, timer: null,
    isOpen: false,
    reset() { Object.assign(this, { view: 'feed', me: null, feed: null, more: false, profile: null, profileId: null, q: '', users: null, isOpen: false, homeTried: false }); paintSocial(); },
    // Venner åpnes som en egen skjerm over appen, som i Instagram, og lukkes tilbake dit man var.
    async open(view, userId) {
      closeSheet();
      this.isOpen = true;
      this.view = view || 'feed';
      this.profile = null; this.showN = 10;
      if (this.view === 'feed') this.feed = null;
      if (this.view === 'finn') this.users = null;
      document.documentElement.classList.add('soc-open');
      render(); socTop();
      if (userId) { await this.loadMe(); if (me && userId === me.id) { this.view = 'meg'; render(); } else await this.openProfile(userId); }
    },
    close() {
      this.isOpen = false;
      document.documentElement.classList.remove('soc-open');
      paintSocial();
      render();
    },
    on() { return !!(this.me && this.me.profile && this.me.profile.on); },
    // Første gang: be om å se over den sosiale profilen, så venneforslag. Venter til oppstarten er ferdig.
    setupKey() { return 'pc.socSetup.' + (me ? me.id : ''); },
    setupDue() {
      return !!(token && me && !me.introPending && !isFollower() && this.me && this.me.profile && this.me.profile.fresh && this.me.profile.on
        && localStorage.getItem(this.setupKey()) !== 'done');
    },
    maybeSetup() {
      const idle = () => this.setupDue() && !this.isOpen && !Intro.on && !Kart.on && !$('#sheet-root').innerHTML.trim() && !$('#intro-root') && !$('#kart-root');
      if (!idle() || this.setupT) return;
      this.setupT = setTimeout(() => {
        this.setupT = 0;
        if (!idle()) return;
        localStorage.setItem(this.setupKey(), 'done');
        this.open('oppsett');
      }, 1200);
    },
    async loadMe() {
      if (!token || this.loadingMe) return;
      this.loadingMe = true;
      try { this.me = await api('GET', '/api/social/me'); } catch (e) { toast(e.message, true); } finally { this.loadingMe = false; }
    },
    async loadFeed(more) {
      const skip = more && this.feed ? this.feed.length : 0;
      const r = await api('GET', '/api/social/feed?skip=' + skip);
      this.feed = more && this.feed ? this.feed.concat(r.posts) : r.posts;
      this.more = r.more;
    },
    // Noe i egne data er endret (økt logget, planpunkt krysset av): hent feeden på nytt i stillhet, så den er oppdatert.
    stale() {
      if (!token || !this.feed) return;
      clearTimeout(this.staleT);
      this.staleT = setTimeout(() => {
        if (this.busy) return;
        this.loadFeed().then(() => { if (this.isOpen || tab === 'hjem') render(); }).catch(() => {});
      }, 400);
    },
    async loadUsers() {
      const r = await api('GET', '/api/social/users?q=' + encodeURIComponent(this.q));
      this.users = r.users; this.suggested = r.suggested;
    },
    async openProfile(id) {
      this.showN = 10;
      this.profileId = id; this.profile = null; this.view = 'profil';
      render(); socTop();
      try { this.profile = (await api('GET', '/api/social/users/' + encodeURIComponent(id))).profile; } catch (e) { toast(e.message, true); this.view = 'feed'; }
      render();
    },
    // Henter det som mangler for visningen som vises nå.
    ensure() {
      if (!token) return;
      if (!this.me) { this.loadMe().then(render); return; }
      if (!this.on()) return;
      if (this.view === 'feed' && !this.feed && !this.busy) { this.busy = true; this.loadFeed().catch((e) => toast(e.message, true)).finally(() => { this.busy = false; render(); }); }
      if (this.view === 'finn' && !this.users && !this.busy) { this.busy = true; this.loadUsers().catch((e) => toast(e.message, true)).finally(() => { this.busy = false; render(); }); }
      if (this.view === 'meg' && !this.profile && !this.busy && me) { this.busy = true; api('GET', '/api/social/users/' + me.id).then((r) => { this.profile = r.profile; this.profileId = me.id; }).catch((e) => toast(e.message, true)).finally(() => { this.busy = false; render(); }); }
    },
    async refresh() {
      await this.loadMe();
      if (this.view === 'feed') await this.loadFeed();
      if (this.view === 'finn') await this.loadUsers();
      if ((this.view === 'profil' || this.view === 'meg') && this.profileId) this.profile = (await api('GET', '/api/social/users/' + this.profileId)).profile;
    },
    async save(patch) {
      const r = await api('PUT', '/api/social/me', patch);
      if (this.me) this.me.profile = r.profile; else await this.loadMe();
      this.feed = null; this.profile = null; this.users = null;
      return r.profile;
    },
    async follow(id) {
      const r = await api('POST', '/api/social/follow/' + id);
      toast('Forespørsel sendt. Du ser treningen når den er godtatt.');
      this.feed = null;
      await this.refresh();
    },
    async unfollow(id) { await api('DELETE', '/api/social/follow/' + id); this.feed = null; await this.refresh(); },
    async kudos(owner, post, title) {
      const r = await api('POST', '/api/social/kudos', { owner, post, title });
      for (const list of [this.feed, this.profile && this.profile.posts]) {
        const x = (list || []).find((p) => p.id === post && p.owner && p.owner.id === owner);
        if (x) { x.kudos = r.kudos; x.mine = r.mine; if (r.mine && me && !x.kudosBy.includes(me.name)) x.kudosBy = x.kudosBy.concat(me.name).slice(-3); if (!r.mine && me) x.kudosBy = x.kudosBy.filter((n) => n !== me.name); }
      }
    },
  };

  function socTop() { const r = $('#soc-root .soc-screen'); if (r) r.scrollTop = 0; }
  function paintSocial() {
    let root = document.getElementById('soc-root');
    if (!Social.isOpen) { if (root) root.remove(); return; }
    if (!root) {
      root = document.createElement('div');
      root.id = 'soc-root';
      root.innerHTML = '<div class="soc-screen" role="dialog" aria-modal="true" aria-label="Venner"></div>';
      document.body.appendChild(root);
      // Sveip fra venstre kant for å lukke, som i Instagram.
      let x0 = null, y0 = null;
      root.addEventListener('touchstart', (e) => { const t = e.touches[0]; x0 = t.clientX < 40 ? t.clientX : null; y0 = t.clientY; }, { passive: true });
      root.addEventListener('touchend', (e) => {
        if (x0 == null) return;
        const t = e.changedTouches[0];
        if (t.clientX - x0 > 80 && Math.abs(t.clientY - y0) < 60) { if (Social.view === 'profil') { Social.view = 'feed'; Social.profile = null; render(); } else Social.close(); }
        x0 = null;
      }, { passive: true });
    }
    const scr = root.firstElementChild;
    const y = scr.scrollTop;
    const keep = document.activeElement && document.activeElement.id === 'soc-q';
    scr.innerHTML = viewSosial();
    scr.scrollTop = y;
    if (keep) { const i = $('#soc-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  }
  // Knapp øverst på Hjem: åpner Venner, med tall for forespørsler.
  function socBtnHtml() {
    if (!token) return '';
    const n = Social.me ? Social.me.requests.length : 0;
    return `<button type="button" class="hbtn soc-btn" data-action="soc-open" aria-label="${esc(tr('Venner'))}${n ? `, ${n} ${esc(tr('forespørsler'))}` : ''}">${glyph('users')}<span class="bell-badge"${n ? '' : ' hidden'}>${n}</span></button>`;
  }
  // Rad med venner øverst på Hjem, som stories: ring rundt dem som har trent de siste to dagene.
  function socStoriesHtml() {
    if (!token || !Social.on() || !Social.me) return '';
    const recent = {};
    for (const x of Social.feed || []) if (x.owner && (!recent[x.owner.id] || x.date > recent[x.owner.id])) recent[x.owner.id] = x.date;
    const list = Social.me.following.filter((f) => f.status === 'ok')
      .sort((a, b) => (recent[b.id] || '').localeCompare(recent[a.id] || ''));
    const fresh = (id) => recent[id] && PC.daysBetween(recent[id], today()) <= 1;
    const item = (attrs, inner, label, ring) => `<button type="button" class="st-item" ${attrs}><span class="st-ring${ring ? ' on' : ''}">${inner}</span><small>${esc(label)}</small></button>`;
    return `<div class="stories" role="list" aria-label="${esc(tr('Venner'))}">
      ${item('data-action="soc-open"', `<span class="avatar">${esc(initialsOf((me && me.name) || '?'))}</span>`, tr('Feed'), false)}
      ${list.slice(0, 12).map((f) => item(`data-action="soc-open" data-id="${esc(f.id)}"`, `<span class="avatar">${esc(initialsOf(f.name))}</span>`, (f.name || '').split(' ')[0], fresh(f.id))).join('')}
      ${item('data-action="soc-open" data-kind="finn"', `<span class="avatar st-add">${glyph('adduser')}</span>`, tr('Finn venner'), false)}</div>`;
  }
  const socWhen = (d) => {
    const n = Math.round((new Date(today() + 'T12:00:00') - new Date(d + 'T12:00:00')) / 86400000);
    return n === 0 ? tr('I dag') : n === 1 ? tr('I går') : n < 7 ? `${n} ${tr('dager siden')}` : shortDate(d, { day: 'numeric', month: 'short' });
  };
  const socType = (t) => tr(SESSION_TYPES[t] || t);
  const socFmtVal = (v, unit) => `${fmt(v, unit === 's' ? 2 : v % 1 ? 1 : 0)} ${unit}`;

  // Visualiseringen øverst i et innlegg: bilde, kroppen med musklene økta traff, intensitetsmåler eller store tall.
  function spVisual(x) {
    if (x.photo) return `<div class="spv spv-photo"><img src="${x.photo}" alt="${esc(tr('Bilde fra økta'))}" loading="lazy"></div>`;
    const kind = x.cover || (x.regions && x.regions.length ? 'kropp' : 'tall');
    const feel = x.feel ? `<span class="spv-feel" title="${esc(tr(FEEL_TEXT[x.feel]))}">${FEEL_FACE[x.feel]}<small>${esc(tr(FEEL_TEXT[x.feel]))}</small></span>` : '';
    if (kind === 'kropp' && x.regions && x.regions.length) {
      const lv = Object.fromEntries(x.regions.map((r, i) => [r, 1 - i * 0.22]));
      // Forfra og bakfra side om side når økta traff begge sider, så rygg og sete også synes. Prikken ved navnet har samme farge som muskelen.
      const BACK = ['rygg', 'korsrygg', 'sete', 'baklar', 'nakke'];
      const views = [x.regions.some((r) => !BACK.includes(r)) ? 'front' : null, x.regions.some((r) => BACK.includes(r)) ? 'back' : null].filter(Boolean);
      return `<div class="spv spv-body"><div class="spv-figs n${views.length}">${views.map((v) => `<figure><div class="spv-fig">${bodyFig({ view: v, lv })}</div><figcaption>${esc(tr(v === 'back' ? 'Bak' : 'Foran'))}</figcaption></figure>`).join('')}</div>
        <div class="spv-txt"><small>${esc(tr('Trente'))}</small>${x.regions.slice(0, 4).map((r) => `<b><i style="background:${figMix(lv[r])}"></i>${esc(tr(FIG_REGIONS[r] || r))}</b>`).join('')}${feel}</div></div>`;
    }
    if (kind === 'intensitet' && x.rpe != null) {
      const a = Math.max(0, Math.min(10, x.rpe)) / 10;
      const deg = -90 + a * 180;
      return `<div class="spv spv-int"><svg viewBox="0 0 120 70" aria-hidden="true"><defs><linearGradient id="spvg-${esc(x.id.replace(/\W/g, ''))}" x1="0" x2="1"><stop offset="0" stop-color="#ffd6b0"/><stop offset=".55" stop-color="#f26a2e"/><stop offset="1" stop-color="#c92a2a"/></linearGradient></defs>
        <path d="M12 62a48 48 0 0 1 96 0" fill="none" stroke="rgba(127,127,127,.18)" stroke-width="10" stroke-linecap="round"/>
        <path d="M12 62a48 48 0 0 1 96 0" fill="none" stroke="url(#spvg-${esc(x.id.replace(/\W/g, ''))})" stroke-width="10" stroke-linecap="round" pathLength="100" stroke-dasharray="${Math.round(a * 100)} 100"/>
        <g style="transform:rotate(${deg}deg);transform-origin:60px 62px"><path d="M60 62 L60 22" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></g><circle cx="60" cy="62" r="5" fill="currentColor"/></svg>
        <div class="spv-txt"><small>${esc(tr('Intensitet'))}</small><b>${x.rpe}/10</b><span>${esc(tr(RPE_TEXT[x.rpe] || ''))}</span>${feel}</div></div>`;
    }
    // Varighet og intensitet står allerede øverst; her vises belastningen stort, ellers bare kroppsfølelsen.
    if (x.load == null && !feel) return '';
    return `<div class="spv spv-num">${x.load != null ? `<b>${fmt(x.load, 0)}<small> ${esc(tr('belastning'))}</small></b>` : ''}${feel}</div>`;
  }

  // Belastning (minutter × anstrengelse) vises som fem streker som fylles opp, med ordet ved siden av. Ikke tall.
  // Nivået følger total belastning, men kan aldri gå over intensiteten: 8/10 gir høyst fire streker, bare 9–10/10 kan gi fem.
  const LOAD_LV = ['Lett', 'Moderat', 'Middels', 'Hard', 'Svært hard'];
  function socLoadHtml(x) {
    const L = Number(x.load); if (!(L > 0)) return '';
    let n = L < 120 ? 1 : L < 250 ? 2 : L < 450 ? 3 : L < 800 ? 4 : 5;
    if (x.rpe != null) n = Math.min(n, Math.max(1, Math.ceil(Number(x.rpe) / 2)));
    return `<div class="sp-load l${n}" role="img" aria-label="${esc(tr('Belastning'))}: ${esc(tr(LOAD_LV[n - 1]))}, ${n} ${esc(tr('av'))} 5">
      <span class="sp-lbar" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>
      <span class="sp-ltx"><b>${esc(tr('Belastning'))}</b><small>${esc(tr(LOAD_LV[n - 1]))}</small></span></div>`;
  }
  const socDur = (m) => { m = Math.round(Number(m) || 0); return m >= 60 ? `${Math.floor(m / 60)} t${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`; };
  function socPostHtml(x, showOwner) {
    const o = x.owner || {};
    const head = showOwner !== false ? `<button type="button" class="sp-head" data-action="soc-user" data-id="${esc(o.id)}">
        <span class="avatar sm">${esc(initialsOf(o.name || '?'))}</span>
        <span><b>${esc(o.name || '')}</b><small>${esc(socWhen(x.date))}${o.sport ? ' · ' + esc(tr(o.sport)) : ''}</small></span></button>` : `<div class="sp-date muted small">${esc(socWhen(x.date))}</div>`;
    let body;
    if (x.kind === 'test') {
      const better = x.delta != null && x.delta !== 0 && (x.higher ? x.delta > 0 : x.delta < 0);
      body = `<div class="sp-title">${x.pr ? `<span class="pill ok">${glyph('star')} ${esc(tr('Personlig rekord'))}</span> ` : ''}${esc(tr(x.label))}</div>
        <div class="sp-big">${esc(socFmtVal(x.value, x.unit))}${x.delta != null && x.delta !== 0 ? ` <small class="${better ? 'up' : 'down'}">${x.delta > 0 ? '+' : ''}${esc(fmt(x.delta, x.unit === 's' ? 2 : 1))} ${esc(x.unit)}</small>` : ''}</div>`;
    } else {
      // Øverst: tittel, varighet og intensitet, så det er lett å se hva økta var. Visualiseringen og resten av tallene under.
      const st = [x.km ? [fmt(x.km, 1) + ' km', 'Distanse'] : null, x.load != null && (x.cover === 'kropp' || x.cover === 'intensitet' || (!x.cover && x.regions && x.regions.length) || x.photo) ? ['load'] : null,
        x.hrAvg ? [x.hrAvg + ' bpm', 'Snittpuls'] : null, x.rounds ? [String(x.rounds), 'Runder'] : null, x.sprints ? [String(x.sprints), 'Sprinter'] : null].filter(Boolean).slice(0, 3);
      const iz = x.rpe == null ? null : x.rpe <= 3 ? 'lett' : x.rpe <= 6 ? 'mod' : x.rpe <= 8 ? 'hard' : 'maks';
      const izTxt = { lett: 'Lett', mod: 'Moderat', hard: 'Hard', maks: 'Maks' };
      body = `<div class="sp-top"><b class="sp-tt">${esc(x.title || socType(x.type))}</b>
          <div class="sp-meta">${x.minutes ? `<span class="sp-dur">${glyph('watch', 'inl')} ${esc(socDur(x.minutes))}</span>` : ''}
            ${iz ? `<span class="sp-int i-${iz}"><span class="sp-ib">${[1, 2, 3, 4, 5].map((n) => `<i class="${n <= Math.ceil(x.rpe / 2) ? 'on' : ''}"></i>`).join('')}</span>${esc(tr(izTxt[iz]))} · ${x.rpe}/10</span>` : ''}
            ${x.title ? `<span class="sp-type">${esc(socType(x.type))}</span>` : ''}${x.fromPlan ? `<span class="pill plan">${glyph('target')} ${esc(tr('Fra planen'))}</span>` : ''}</div></div>
        ${spVisual(x)}
        ${st.length ? `<div class="sp-stats">${st.map(([v, l]) => (v === 'load' ? socLoadHtml(x) : `<div><b>${esc(v)}</b><small>${esc(tr(l))}</small></div>`)).join('')}</div>` : ''}`;
    }
    const by = x.kudosBy && x.kudosBy.length ? `<span class="muted small">${esc(x.kudosBy.join(', '))}${x.kudos > x.kudosBy.length ? ` ${esc(tr('og'))} ${x.kudos - x.kudosBy.length} ${esc(tr('til'))}` : ''}</span>` : '';
    const own = me && o.id === me.id;
    return `<article class="card sp">${head}${body}
      <div class="sp-foot"><button type="button" class="sp-kudos${x.mine ? ' on' : ''}${x.id === Social.popId ? ' pop' : ''}" data-action="soc-kudos" data-owner="${esc(o.id)}" data-id="${esc(x.id)}" ${own && !x.kudos ? 'disabled' : ''} aria-pressed="${!!x.mine}">
        ${glyph('heart')}<span>${x.kudos ? x.kudos : ''} ${esc(tr(own ? 'Heia' : x.mine ? 'Heiet' : 'Heia'))}</span></button>${by}</div></article>`;
  }

  function socUserRow(x, extra) {
    const st = x.status;
    const btn = extra != null ? extra
      : st === 'ok' ? `<button type="button" class="btn small ghost" data-action="soc-unfollow" data-id="${esc(x.id)}">${esc(tr('Følger'))}</button>`
      : st === 'pending' ? `<button type="button" class="btn small ghost" data-action="soc-unfollow" data-id="${esc(x.id)}">${esc(tr('Venter'))}</button>`
      : `<button type="button" class="btn small" data-action="soc-follow" data-id="${esc(x.id)}">${esc(tr('Følg'))}</button>`;
    return `<div class="soc-user"><button type="button" class="sp-head" data-action="soc-user" data-id="${esc(x.id)}">
        <span class="avatar sm">${esc(initialsOf(x.name || '?'))}</span>
        <span><b>${esc(x.name)}</b><small>@${esc(x.username)}${x.sport ? ' · ' + esc(tr(x.sport)) : ''}</small></span></button>${btn}</div>`;
  }

  function socActivityHtml(a) {
    if (!a) return '';
    const max = Math.max(60, ...a.weeks.map((w) => w.minutes));
    return `<section class="card soc-act">
      <div class="row"><h3 style="margin:0">${esc(tr('Aktivitetsnivå'))}</h3>${a.level ? `<span class="pill lvl-${esc(a.level.key)}">${esc(tr(a.level.label))}</span>` : ''}</div>
      <div class="soc-kpis">
        <div><b>${fmt(a.minPerWeek, 0)}</b><small>${esc(tr('min per uke'))}</small></div>
        <div><b>${fmt(a.sessionsPerWeek, 1)}</b><small>${esc(tr('økter per uke'))}</small></div>
        <div><b>${a.activeWeeks}</b><small>${esc(tr('aktive uker på rad'))}</small></div></div>
      <div class="soc-bars" aria-label="${esc(tr('Minutter per uke, siste 12 uker'))}">${a.weeks.map((w, i) => `<i style="height:${Math.max(4, Math.round(w.minutes / max * 100))}%" class="${i === a.weeks.length - 1 ? 'now' : ''}" title="${esc(tr('Uke'))} ${isoWeek(w.week)}: ${w.minutes} min"></i>`).join('')}</div>
      <p class="muted small" style="margin:6px 0 0">${esc(tr('Minutter per uke, siste 12 uker. Anbefalt for voksne er 150–300 minutter.'))}</p></section>`;
  }

  function socProfileHtml(p) {
    if (!p) return '<p class="muted">Laster …</p>';
    const followBtn = p.me ? `<button type="button" class="btn small ghost" data-open-sheet="soc-settings">${esc(tr('Rediger'))}</button>`
      : p.status === 'ok' ? `<button type="button" class="btn small ghost" data-action="soc-unfollow" data-id="${esc(p.id)}">${esc(tr('Følger'))}</button>`
      : p.status === 'pending' ? `<button type="button" class="btn small ghost" data-action="soc-unfollow" data-id="${esc(p.id)}">${esc(tr('Forespørsel sendt'))}</button>`
      : `<button type="button" class="btn small" data-action="soc-follow" data-id="${esc(p.id)}">${esc(tr(p.followsYou ? 'Be om å følge tilbake' : 'Be om å følge'))}</button>`;
    const s = p.stats || {};
    return `<section class="card soc-prof">
        <span class="avatar lg">${esc(initialsOf(p.name || '?'))}</span>
        <div class="sp-who"><b>${esc(p.name)}</b>${p.sport ? `<span class="soc-type">${glyph('run', 'inl')} ${esc(tr(p.sport))}</span>` : ''}<small>@${esc(p.username)}</small>
          ${p.bio ? `<p class="small" style="margin:6px 0 0">${esc(p.bio)}</p>` : ''}</div>
        <div class="soc-counts"><div><b>${p.followers}</b><small>${esc(tr('følgere'))}</small></div><div><b>${p.following}</b><small>${esc(tr('følger'))}</small></div>
          ${s.total ? `<div><b>${s.total.sessions}</b><small>${esc(tr('økter'))}</small></div>` : ''}</div>
        <div class="soc-act-btn">${followBtn}${p.followsYou && !p.me ? `<span class="muted small">${esc(tr('Følger deg'))}</span>` : ''}</div></section>
      ${!p.visible ? `<section class="card empty-hero"><span class="eh-ic">${glyph('users')}</span><b>${esc(tr(p.status === 'pending' ? 'Venter på svar' : 'Send en forespørsel'))}</b>
          <p class="muted small">${esc(tr(p.status === 'pending' ? 'Du ser øktene og fremgangen når forespørselen er godtatt.' : 'Når forespørselen er godtatt, ser du øktene, aktivitetsnivået og testene.'))}</p></section>` : `
      ${socActivityHtml(s.activity)}
      ${s.topTypes && s.topTypes.length ? `<section class="card"><h3 style="margin:0 0 8px">${esc(tr('Mest trent siste 4 uker'))}</h3>
        <div class="chips">${s.topTypes.map((t) => `<span class="pill">${esc(socType(t.type))} · ${t.n}</span>`).join('')}</div></section>` : ''}
      ${s.bests && s.bests.length ? `<section class="card"><h3 style="margin:0 0 6px">${esc(tr('Beste resultater'))}</h3>
        ${s.bests.map((b) => `<div class="kv"><span>${esc(tr(b.label))}</span><b>${esc(socFmtVal(b.value, b.unit))}${b.change ? ` <small class="${(b.higher ? b.change > 0 : b.change < 0) ? 'up' : 'down'}">${b.change > 0 ? '+' : ''}${esc(fmt(b.change, b.unit === 's' ? 2 : 1))}</small>` : ''}</b></div>`).join('')}
        <p class="muted small" style="margin:6px 0 0">${esc(tr('Endring fra første test til beste resultat.'))}</p></section>` : ''}
      <h2>${esc(tr('Aktivitet'))}</h2>
      ${(p.posts || []).length ? p.posts.slice(0, Social.showN || 10).map((x) => socPostHtml(x, false)).join('') + (p.posts.length > (Social.showN || 10) ? `<button type="button" class="btn block ghost" data-action="soc-showmore">${esc(tr('Vis flere'))}</button>` : '') : `<p class="muted">${esc(tr(p.me ? 'Øktene og testene du logger, vises her.' : 'Ingen økter eller tester de siste 90 dagene.'))}</p>`}`}`;
  }

  function socIntroHtml() {
    const pr = (Social.me && Social.me.profile) || { share: { sessions: true, tests: true, activity: true }, private: true };
    return `<section class="card soc-intro"><span class="eh-ic">${glyph('users')}</span>
      <h3>${esc(tr('Følg venner og treningspartnere'))}</h3>
      <p class="muted small">${esc(tr('Lag en profil som andre kan følge. Da ser dere hverandres økter, aktivitetsnivå og fremgang i en felles feed, og kan heie på hverandre.'))}</p>
      ${socSettingsForm(pr, true)}</section>`;
  }

  function socSettingsForm(pr, first, label) {
    const sh = pr.share || {};
    const chk = (k, label, help) => `<label class="soc-chk"><input type="checkbox" name="share_${k}" ${sh[k] !== false ? 'checked' : ''}><span><b>${esc(tr(label))}</b><small>${esc(tr(help))}</small></span></label>`;
    return `<form data-form="soc-set" novalidate>
      <input type="hidden" name="first" value="${first ? '1' : ''}">
      <h4 class="sec">${esc(tr('Dette deles'))}</h4>
      ${chk('sessions', 'Økter', 'Type, tid, belastning, intensitet, puls og distanse')}
      ${chk('activity', 'Aktivitetsnivå', 'Minutter og økter per uke, siste 12 uker')}
      ${chk('tests', 'Tester og progresjon', 'Resultater, personlige rekorder og fremgang')}
      <p class="muted small soc-never">${glyph('ok')} ${esc(tr('Deles aldri: innsjekk (søvn, stress, humør, smerte), kosthold, vekt, syklus, skader, notater og mål.'))}</p>
      <h4 class="sec">${esc(tr('Hvem kan se'))}</h4>
      <p class="muted small" style="margin:0 2px 6px">${esc(tr('Bare følgere du har godtatt. Alle som vil følge deg, sender en forespørsel som du godtar eller avslår, på samme måte som en trener. Navnet og brukernavnet ditt kan søkes opp.'))}</p>
      <div class="soc-cmp">
        <div><b>${glyph('users')} ${esc(tr('Venner'))}</b><span>${esc(tr('Sender forespørsel som du godtar. Ser bare treningen du deler her.'))}</span></div>
        <div><b>${glyph('target')} ${esc(tr('Trener'))}</b><span>${esc(tr('Kobles med kode du lager. Ser også innsjekk, kosthold, vekt, skader og plan.'))}</span></div></div>
      <label class="field"><span>${esc(tr('Om deg (valgfritt)'))}</span><input name="bio" maxlength="160" value="${esc(pr.bio || '')}" placeholder="${esc(tr('F.eks. Løper og bryter fra Bergen'))}"></label>
      <button class="btn block" type="submit">${esc(tr(label || (first ? 'Slå på profilen' : 'Lagre')))}</button>
      ${!first && pr.on ? `<button type="button" class="btn block danger" style="margin-top:10px" data-action="soc-off">${esc(tr('Slå av profilen'))}</button>
        <p class="muted small" style="margin:6px 2px 0">${esc(tr('Når profilen er av, ser ingen treningen din, og du vises ikke i søk. Følgerne beholdes til du slår den på igjen.'))}</p>` : ''}</form>`;
  }

  function viewSosial() {
    Social.ensure();
    const n0 = Social.me ? Social.me.requests.length : 0;
    const head = `<div class="soc-top"><button type="button" class="soc-x" data-action="soc-close" aria-label="${esc(tr('Lukk'))}">‹</button><h1>${esc(tr('Venner'))}</h1>
      ${Social.on() ? `<button type="button" class="soc-x" data-action="soc-view" data-id="finn" aria-label="${esc(tr('Finn venner'))}">${glyph('adduser')}${n0 ? `<span class="bell-badge">${n0}</span>` : ''}</button>` : '<span></span>'}</div>`;
    if (!token) return `${head}<p class="muted">${esc(tr('Venner og feed krever at du er logget inn.'))}</p>`;
    if (!Social.me) return `${head}<p class="muted">Laster …</p>`;
    if (!Social.on()) return head + socIntroHtml();
    if (Social.view === 'oppsett') {
      const pr = Social.me.profile;
      return `${head}<section class="card soc-intro"><span class="eh-ic">${glyph('users')}</span>
        <h3>${esc(tr('Din sosiale profil'))}</h3>
        <p class="muted small">${esc(tr('Venner kan følge deg og se økter og fremgang, og dere kan heie på hverandre. Se over hva som deles og skriv litt om deg selv.'))}</p>
        ${socSettingsForm(pr, true, 'Lagre og finn venner')}
        <button type="button" class="btn block ghost" style="margin-top:8px" data-action="soc-view" data-id="finn">${esc(tr('Hopp over'))}</button></section>`;
    }
    const reqs = Social.me.requests.length;
    const tabs = [['feed', 'Feed'], ['finn', 'Finn venner'], ['meg', 'Min profil']];
    const seg = `<div class="seg soc-seg" role="tablist">${tabs.map(([k, l]) => `<button type="button" data-action="soc-view" data-id="${k}" aria-pressed="${Social.view === k || (k === 'feed' && Social.view === 'profil')}">${esc(tr(l))}${k === 'finn' && reqs ? ` <span class="soc-badge">${reqs}</span>` : ''}</button>`).join('')}</div>`;
    let body = '';
    if (Social.view === 'profil') {
      body = `<button type="button" class="back small" data-action="soc-view" data-id="feed" style="margin-bottom:8px">‹ ${esc(tr('Feed'))}</button>${socProfileHtml(Social.profile)}`;
    } else if (Social.view === 'meg') {
      const hasData = Social.me.hasData;
      body = `${!hasData ? `<div class="ok-note">${esc(tr('Øktene dine vises når de er synket.'))}</div>` : ''}
        ${socProfileHtml(Social.profile)}`;
    } else if (Social.view === 'finn') {
      const m = Social.me;
      body = `<div class="field"><input id="soc-q" type="search" placeholder="${esc(tr('Søk på navn eller brukernavn'))}" value="${esc(Social.q)}" autocomplete="off" enterkeyhint="search"></div>
        ${m.requests.length ? `<h4 class="sec">${esc(tr('Forespørsler'))}</h4><section class="card soc-list">${m.requests.map((r) => socUserRow(r.user, `<span class="soc-btns"><button type="button" class="btn small" data-action="soc-approve" data-id="${esc(r.id)}">${esc(tr('Godta'))}</button><button type="button" class="btn small ghost" data-action="soc-deny" data-id="${esc(r.id)}">${esc(tr('Avslå'))}</button></span>`)).join('')}</section>` : ''}
        <h4 class="sec">${esc(tr(Social.suggested ? 'Forslag' : 'Resultater'))}</h4>
        ${Social.users == null ? '<p class="muted">Laster …</p>' : Social.users.length ? `<section class="card soc-list">${Social.users.map((x) => socUserRow(x)).join('')}</section>`
          : `<p class="muted small">${esc(tr(Social.suggested ? 'Søk etter venner med navn eller brukernavn. Bare de som har slått på profilen sin, vises.' : 'Fant ingen. Bare de som har slått på profilen sin, kan søkes opp.'))}</p>`}
        <p class="muted small">${esc(tr('Brukernavnet ditt er'))} <b>@${esc(me ? me.username : '')}</b>. ${esc(tr('Del det med venner så de finner deg.'))}</p>
        ${m.following.length ? `<h4 class="sec">${esc(tr('Du følger'))} (${m.following.length})</h4><section class="card soc-list">${m.following.map((x) => socUserRow(x)).join('')}</section>` : ''}
        ${m.followers.length ? `<h4 class="sec">${esc(tr('Følgere'))} (${m.followers.length})</h4><section class="card soc-list">${m.followers.map((x) => socUserRow(x, `<button type="button" class="btn small ghost" data-action="soc-remove" data-id="${esc(x.id)}">${esc(tr('Fjern'))}</button>`)).join('')}</section>` : ''}`;
    } else {
      const f = Social.feed;
      body = f == null ? '<p class="muted">Laster …</p>'
        : !f.length ? `<section class="card empty-hero"><span class="eh-ic">${glyph('users')}</span><b>${esc(tr('Feeden er tom'))}</b>
            <p class="muted small">${esc(tr('Følg venner, så kommer øktene og fremgangen deres her. Dine egne økter vises også.'))}</p>
            <button type="button" class="btn" data-action="soc-view" data-id="finn">${esc(tr('Finn venner'))}</button></section>`
        : f.map((x) => socPostHtml(x)).join('') + (Social.more ? `<button type="button" class="btn block ghost" data-action="soc-more">${esc(tr('Vis flere'))}</button>` : '');
    }
    return `${head}${seg}${body}`;
  }

  // Liten oppsummering på Hjem: siste fra dem du følger.
  function socHomeHtml() {
    if (!token || !Social.on() || !Social.feed) return '';
    const list = Social.feed.filter((x) => me && x.owner && x.owner.id !== me.id).slice(0, 2);
    if (!list.length) return '';
    return `<h2>${esc(tr('Venner'))}</h2>${list.map((x) => socPostHtml(x)).join('')}
      <button type="button" class="btn block ghost" data-action="soc-open" style="margin-bottom:8px">${esc(tr('Se hele feeden'))}</button>`;
  }

  // ---------- Trener: Oppfølging og utøverprofil ----------
  // Oversikten sorterer etter hvem som trenger treneren nå. Et trykk åpner profilen: dagsform forklart i klartekst,
  // dagens innsjekk, 14 dager med dagsform og belastning, plan, økter, skader, mål og ukeoppfølging.
  // Alt kan kommenteres rett inn i chatten.
  let coachAthlete = null;
  const STATUS = {
    rød: ['Trenger hvile eller en lett dag', 'Dagsformen er lav eller smerten høy. Bytt ut harde økter i dag.'],
    gul: ['Følg med og juster ved behov', 'Noen signaler er svakere enn vanlig. Hold planen, men vær klar til å dempe.'],
    grønn: ['Klar for planlagt trening', 'Dagsformen er god og belastningen er under kontroll.'],
    ukjent: ['Ikke sjekket inn i dag', 'Uten dagens innsjekk vet du ikke hvordan utøveren har det.'],
  };
  const acwrText = (r) => (r == null ? 'For lite data ennå (trenger noen uker med økter)'
    : r < 0.8 ? 'Lavere enn vanlig: rom for mer' : r <= 1.3 ? 'Innenfor trygg sone (0,8–1,3)'
    : r <= 1.5 ? 'Litt høyt: følg med' : 'Høyt: økt skaderisiko, vurder å trappe ned');
  const readyWord = (v) => (v == null ? '–' : v >= 75 ? 'God' : v >= 60 ? 'Ok' : v >= 40 ? 'Redusert' : 'Lav');
  const relDay = (d) => (!d ? 'aldri' : d === today() ? 'i dag' : d === PC.addDays(today(), -1) ? 'i går' : `${PC.daysBetween(d, today())} dager siden`);
  const traffOf = (s) => (!s || s.empty ? 'ukjent' : s.lastCheckin !== today() ? 'ukjent' : s.traffic || 'ukjent');

  function miniSpark(trend) {
    const pts = (trend || []).map((x, i) => [i, x.readiness]).filter((x) => x[1] != null);
    if (pts.length < 2) return '';
    const w = 64, h = 22;
    const d = pts.map(([i, v], k) => `${k ? 'L' : 'M'}${((i / 13) * w).toFixed(1)},${(h - 2 - (v / 100) * (h - 4)).toFixed(1)}`).join('');
    return `<svg class="mspark" viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${d}"/></svg>`;
  }

  // Formen til utøveren for treneren: fem streker, et ord og retningen siden i går, i stedet for et tall.
  function athForm(s, t) {
    const v = s.readiness == null || t === 'ukjent' ? null : s.readiness;
    const z = zoneOf(v);
    const tr0 = (s.trend || []).map((x) => x.readiness).filter((x) => x != null);
    const prev = tr0.length > 1 ? tr0[tr0.length - 2] : null;
    const d = v != null && prev != null ? v - prev : null;
    const dir = d == null ? '' : d >= 5 ? `<em class="up" title="Bedre enn i går">↑</em>` : d <= -5 ? `<em class="down" title="Dårligere enn i går">↓</em>` : `<em class="flat" title="Som i går">→</em>`;
    return `<span class="ath-form${v == null ? ' none' : ''} z-${z ? z.k : 'na'}">${formBars(v)}
      <span class="af-w">${v == null ? 'Ukjent' : esc(z.label)}${dir}</span>
      <small>${v == null ? 'ingen innsjekk' : esc({ lav: 'lett dag', littlav: 'rolig dag', god: 'vanlig trening', vgod: 'hard trening', topp: 'kan gi maks' }[z.k])}</small></span>`;
  }
  function athleteCard(f) {
    const s = f.summary || {};
    const th = Chat.byPerson(f.athleteId);
    const unread = th && th.unread ? `<span class="cr-badge">${th.unread > 9 ? '9+' : th.unread}</span>` : '';
    if (f.locked) {
      return `<button class="card tap ath" data-go="mer" data-sub="pro"><span class="avatar">${esc(initialsOf(s.name))}</span>
        <span class="ath-main"><b>${esc(s.name)}</b><span class="ath-status muted">Låst: krever Trener</span></span><span class="chev">›</span></button>`;
    }
    const t = traffOf(s);
    const meta = s.empty ? ['Har ikke synket data ennå']
      : [`Innsjekk ${relDay(s.lastCheckin)}`, `${s.weekSessions ?? 0} ${(s.weekSessions ?? 0) === 1 ? 'økt' : 'økter'} siste 7 d`].concat(s.activeInjuries && s.activeInjuries.length ? [`${glyph('alert', 'inl')} ${s.activeInjuries.map((i) => i.area).join(', ')}`] : []);
    return `<button class="card tap ath" data-action="athlete-open" data-id="${esc(f.athleteId)}">
      <span class="avatar t-${esc(t)}">${esc(initialsOf(s.name))}</span>
      <span class="ath-main"><span class="ath-top"><b>${esc(s.name)}</b>${unread}</span>
        <span class="ath-status s-${esc(t)}">${esc(STATUS[t][0])}</span>
        <span class="ath-meta">${meta.map(esc).join(' · ')}</span></span>
      ${athForm(s, t)}</button>`;
  }

  function viewFolgerHjem() {
    if (sub) return SUB[sub] ? SUB[sub]() : (sub = null, viewFolgerHjem());
    if (Chat.threads == null) Chat.loadThreads().then(() => { if (tab === 'hjem' && !sub) render(); });
    const head = `<div class="screen-head"><div><div class="greet">${isMod() ? 'Moderator' : me.coaching ? 'Trener' : 'Trener'}</div><h1>Oppfølging</h1></div>
      <div class="head-right"><button class="iconbtn" data-action="refresh-follow" aria-label="Oppdater">↻</button>${isFollower() ? addAthBtn() : ''}${Notif.bell()}</div></div>`;
    const addCard = `<section class="card add-ath"><h3>Legg til utøver</h3>
        <p class="muted small">Utøveren lager en kode under <b>Oppfølging → Trener og tilgang</b> og godkjenner deg etterpå.</p>
        <form data-form="accept-code" novalidate class="row" style="gap:8px;margin-top:8px">
          <input type="text" name="code" autocapitalize="characters" placeholder="Kode, f.eks. 1A2B3C4D" maxlength="8" required style="flex:1">
          <button class="btn" type="submit">Legg til</button></form></section>`;
    const upsell = isCoach() && !me.coaching && !isMod()
      ? `<button class="card tap upsell" data-go="mer" data-sub="pro"><b>Start personlig oppfølging</b><span class="muted small">Trener (${esc(CFG.plans.coaching.price)}): følg så mange utøvere du vil, chat 1:1, lag ukeplaner og se dagsformen deres. Utøverne får Utøver inkludert.</span></button>` : '';
    if (followed == null) return `${head}<p class="muted">Laster…</p>`;
    if (!followed.length) {
      return `${head}${upsell}
        <div class="empty-hero"><span class="eh-ic" aria-hidden="true">${glyph('adduser')}</span><b>Ingen utøvere ennå</b>
          <ol class="steps-list"><li>Be utøveren åpne <b>Oppfølging → Trener og tilgang</b> og lage en kode.</li><li>Skriv inn koden under.</li><li>Når utøveren godkjenner, ser du dagsform, innsjekk og plan, og dere kan chatte.</li></ol></div>
        ${addCard}
        <p class="muted small" style="text-align:center"><button class="back small" data-sub="folgere">Forespørsler og tilgang ›</button></p>`;
    }
    const groups = { need: [], todo: [], ready: [], locked: [] };
    for (const f of sortTeam(followed)) {
      const t = traffOf(f.summary);
      if (f.locked) groups.locked.push(f);
      else if (t === 'rød' || t === 'gul') groups.need.push(f);
      else if (t === 'ukjent') groups.todo.push(f);
      else groups.ready.push(f);
    }
    const unread = Chat.unread();
    const sec = (title, list, cls) => (list.length ? `<h2 class="grp ${cls || ''}">${esc(title)} <span class="muted">${list.length}</span></h2>${list.map(athleteCard).join('')}` : '');
    return `${head}${upsell}
      <div class="team-sum">
        <div><b>${followed.filter((f) => !f.locked).length}</b><span>utøvere</span></div>
        <div class="${groups.need.length ? 'warn' : ''}"><b>${groups.need.length}</b><span>trenger deg</span></div>
        <div><b>${groups.todo.length}</b><span>uten innsjekk</span></div>
        <button type="button" data-action="chat-list" class="${unread ? 'warn' : ''}"><b>${unread}</b><span>uleste</span></button>
      </div>
      ${coachShortcutsHtml()}
      ${coachTodoHtml()}
      ${sec('Trenger deg nå', groups.need, 'need')}
      ${sec('Ikke sjekket inn i dag', groups.todo)}
      ${sec('Klar for trening', groups.ready, 'ready')}
      ${sec('Låst', groups.locked)}
      ${addCard}
      <p class="muted small" style="text-align:center"><button class="back small" data-sub="folgere">Forespørsler og tilgang ›</button></p>`;
  }

  // 14 dager: søyler for belastning, linje for dagsform (0–100).
  function trendChart(trend) {
    if (!trend || !trend.length) return '';
    const W = 320, H = 120, P = 18, bw = (W - 2 * P) / trend.length;
    const maxLoad = Math.max(1, ...trend.map((x) => x.load));
    const bars = trend.map((x, i) => {
      const h = (x.load / maxLoad) * (H - 2 * P);
      return x.load ? `<rect x="${(P + i * bw + bw * 0.18).toFixed(1)}" y="${(H - P - h).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" height="${h.toFixed(1)}" rx="2.5" class="tl-bar"/>` : '';
    }).join('');
    const pts = trend.map((x, i) => [P + i * bw + bw / 2, x.readiness]).filter((p) => p[1] != null);
    const y = (v) => H - P - (v / 100) * (H - 2 * P);
    const line = pts.length > 1 ? `<path class="tl-line" d="${pts.map(([px, v], k) => `${k ? 'L' : 'M'}${px.toFixed(1)},${y(v).toFixed(1)}`).join('')}"/>` : '';
    const dots = pts.map(([px, v]) => `<circle class="tl-dot" cx="${px.toFixed(1)}" cy="${y(v).toFixed(1)}" r="3"/>`).join('');
    const lbl = (i) => `<text x="${(P + i * bw + bw / 2).toFixed(1)}" y="${H - 3}" text-anchor="middle" class="tl-x">${esc(shortDate(trend[i].date))}</text>`;
    return `<svg class="tl" viewBox="0 0 ${W} ${H}" role="img" aria-label="Dagsform og belastning siste 14 dager">
      <line x1="${P}" x2="${W - P}" y1="${y(60)}" y2="${y(60)}" class="tl-ref"/>
      ${bars}${line}${dots}${lbl(0)}${lbl(6)}${lbl(13)}</svg>
      <div class="tl-leg"><span><i class="lg-line"></i>Dagsform</span><span><i class="lg-bar"></i>Belastning</span><span><i class="lg-ref"></i>60 = ok</span></div>`;
  }

  function viewAthlete() {
    const f = (followed || []).find((x) => x.athleteId === coachAthlete);
    if (!f) { sub = null; return viewFolgerHjem(); }
    const s = f.summary || {};
    const t = traffOf(s);
    const th = Chat.byPerson(f.athleteId);
    const id = esc(f.athleteId);
    const head = `<div class="screen-head"><button class="back" data-sub="">‹ Oppfølging</button></div>
      <div class="ath-head"><span class="avatar lg t-${esc(t)}">${esc(initialsOf(s.name))}</span>
        <div style="flex:1;min-width:0"><h1 style="margin:0">${esc(s.name)}</h1><div class="muted small">Sist innsjekk ${esc(relDay(s.lastCheckin))}</div></div></div>
      <div class="hh-caps ath-caps">
        ${capHtml(`data-action="chat-athlete" data-id="${id}"`, 'Melding', 'chat', th && th.unread ? (th.unread === 1 ? 'Ny melding' : 'Nye meldinger') : 'Skriv', 'Chat', th && th.unread ? 'has' : '', th && th.unread ? (th.unread > 9 ? '9+' : th.unread) : '')}
        ${capHtml(`data-action="coach-do" data-id="${id}" data-kind="plan"`, 'Plan', 'calendar', 'Ukeplan', 'Endre')}
        ${capHtml(`data-action="coach-assess" data-id="${id}" data-kind="uke"`, 'Vurder', 'week', 'Vurdering', s.due && (s.due.coachWeek || s.due.coachMonth) ? 'Venter' : 'Uke og mnd', s.due && (s.due.coachWeek || s.due.coachMonth) ? 'has' : '')}
        ${capHtml(`data-action="coach-adjust-menu" data-id="${id}"`, 'Juster', 'target', 'Juster', 'Mat og last')}</div>
      ${s.empty ? '' : `<div class="seg ath-tabs" role="tablist">${[['oversikt', 'Oversikt'], ['kropp', 'Kropp'], ['kost', 'Kosthold'], ['trening', 'Trening'], ['vurdering', 'Vurdering']].map(([k, l]) => `<button type="button" role="tab" aria-pressed="${athTab === k}" data-action="ath-tab" data-id="${k}">${l}</button>`).join('')}</div>`}`;
    if (s.empty) return `${head}<div class="empty">${esc(s.name)} har ikke synket data ennå. Data vises når utøveren har Utøver (eller får det gjennom deg) og har sjekket inn eller logget en økt.</div>`;
    const ref = (kind, label) => `data-action="chat-ref" data-id="${id}" data-kind="${esc(kind)}" data-label="${esc(label)}"`;
    const c = s.checkin && s.checkin.date === s.lastCheckin ? s.checkin : null;
    const v0 = t === 'ukjent' ? null : s.readiness;
    const status = `<section class="fh hh ath-hh">${hhFormHtml(v0, t === 'ukjent' ? 'ukjent' : s.traffic, t === 'ukjent' ? STATUS.ukjent[1] : STATUS[t][0], '', '', 'div')}
        ${t === 'ukjent' ? `<button class="btn block ghost" data-action="chat-remind" data-id="${id}">Minn om innsjekken</button>`
          : s.recs && s.recs.length ? `<p class="small asc-rec">${glyph('bulb', 'inl')} ${esc(s.recs[0])}</p>` : ''}</section>`;
    const ci = c ? `<h2>Innsjekk ${esc(relDay(c.date))}</h2>
        <section class="card">${checkinGrid(c)}
          ${c.note ? `<div class="ci-quote"><span>«${esc(c.note)}»</span><button class="linkbtn" ${ref('checkin', `Innsjekk ${shortDate(c.date)}: «${c.note.slice(0, 80)}»`)}>Svar</button></div>`
            : `<button class="linkbtn" ${ref('checkin', `Innsjekk ${shortDate(c.date)}`)}>Kommenter innsjekken</button>`}
          ${s.vitals && (s.vitals.hrv != null || s.vitals.restingHr != null) ? `<div style="margin-top:10px">${healthStatsHtml(s.vitals)}</div>` : ''}</section>` : '';
    const stats = `<h2>Belastning</h2>
      <section class="card">
        <div class="kv"><span>Dagsform</span><b>${s.readiness == null ? '–' : `${s.readiness}/100 · ${readyWord(s.readiness)}`}</b></div>
        <div class="kv"><span>Belastningsforhold</span><b>${fmt(s.acwr, 2)}</b></div>
        <p class="muted small kv-note">${esc(acwrText(s.acwr))}</p>
        <div class="kv"><span>Belastning siste 7 dager</span><b>${fmt(s.weekLoad, 0)}</b></div>
        <div class="kv"><span>Økter siste 7 dager</span><b>${s.weekSessions ?? 0}</b></div>
        <h4 class="sec" style="margin-top:14px">Siste 14 dager</h4>
        ${trendChart(s.trend)}</section>`;
    const pl = s.plan;
    const plan = pl ? `<h2>Ukeplan</h2><section class="card">
        ${pl.total ? `<div class="row"><b>${pl.done}/${pl.total} gjort</b><span class="muted small">uke ${isoWeek(pl.from)}</span></div>
          <div class="pbar" style="margin:8px 0 10px"><i style="width:${Math.round((pl.done / pl.total) * 100)}%"></i></div>
          ${pl.next.length ? `<div class="list">${pl.next.map((x) => `<div class="item"><div>${kindIcon(x.kind, '', x)}</div><div style="flex:1;min-width:0"><div class="t">${esc(x.title)}</div><div class="s">${esc(shortDate(x.date))}${x.time ? ' · ' + esc(x.time) : ''}</div></div></div>`).join('')}</div>` : '<p class="muted small">Alt i uken er gjort.</p>'}`
          : '<p class="muted small" style="margin-top:0">Ingenting planlagt denne uken.</p>'}
        <button class="btn block ghost" style="margin-top:10px" data-action="plan-athlete" data-id="${id}">${pl.total ? 'Åpne ukeplanen' : 'Lag ukeplan'}</button></section>` : '';
    const sess = `<h2>Siste økter</h2>${s.recentSessions && s.recentSessions.length ? `<div class="list">${s.recentSessions.map((x) => {
        const label = `${SESSION_TYPES[x.type] || x.type} · ${shortDate(x.date)} · ${x.minutes} min · RPE ${x.rpe}`;
        return `<div class="item"><div style="flex:1;min-width:0"><div class="t">${esc(SESSION_TYPES[x.type] || x.type)}</div>
          <div class="s">${esc(shortDate(x.date))} · ${esc(x.minutes)} min · RPE ${esc(x.rpe)}${x.hrAvg ? ` · ${glyph('heart', 'inl hr')} ${esc(x.hrAvg)}` : ''}</div></div>
          <button class="btn small ghost" ${ref('session', label)}>Kommenter</button></div>`;
      }).join('')}</div>` : '<p class="muted">Ingen økter registrert.</p>'}`;
    const inj = s.activeInjuries && s.activeInjuries.length ? `<h2>Skader</h2><div class="list">${s.activeInjuries.map((i) => `<div class="item"><div style="flex:1"><div class="t">${esc(i.area)}</div><div class="s">${esc(i.status)} · smerte ${esc(i.severity)}/10</div></div>
        <button class="btn small ghost" ${ref('injury', `Skade: ${i.area}`)}>Spør</button></div>`).join('')}</div>` : '';
    const goals = s.goals && s.goals.length ? `<h2>Mål</h2><div class="list">${s.goals.map((g) => `<div class="item"><div class="t">${glyph('target', 'inl')} ${esc(g)}</div></div>`).join('')}</div>` : '';
    const r = s.review;
    const RL = { progresjon: 'Progresjon', soevn: 'Søvn', helse: 'Helse', motivasjon: 'Motivasjon' };
    const review = r ? `<h2>Ukeoppfølging</h2><section class="card">
        <div class="muted small">Uke ${isoWeek(r.weekStart)}</div>
        ${Object.keys(r.ratings || {}).length ? `<div class="chips" style="margin:8px 0">${Object.entries(r.ratings).filter(([, v]) => v != null && v !== '').map(([k, v]) => `<span class="pill">${esc(RL[k] || k)} ${esc(v)}/10</span>`).join('')}</div>` : ''}
        ${(r.tags || []).length ? `<div class="uk-chips uk-done">${r.tags.filter((k) => WEEK_TAG_TXT[k]).map((k) => `<span class="uk-chip${WEEK_TAG_TXT[k][1] ? ' neg' : ''}"><span>${esc(tr(WEEK_TAG_TXT[k][0]))}</span></span>`).join('')}</div>` : ''}
        ${r.highlights ? `<p class="small"><b>Høydepunkter:</b> ${esc(r.highlights)}</p>` : ''}
        ${r.problems ? `<p class="small"><b>Utfordringer:</b> ${esc(r.problems)}</p>` : ''}
        ${r.nextFocus ? `<p class="small"><b>Fokus neste uke:</b> ${esc(r.nextFocus)}</p>` : ''}
        <button class="btn block ghost" ${ref('review', `Ukeoppfølging uke ${isoWeek(r.weekStart)}`)}>Gi tilbakemelding på uken</button></section>` : '';
    const recs = s.recs && s.recs.length > 1 ? `<h2>Råd fra modellen</h2><ul class="tips">${s.recs.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
    const st = s.settings || {};
    const loadLim = loadLimitParts(st.load);
    const loadCard = `<section class="card coachset"><button class="cs-row tap" data-action="coach-adjust" data-id="${id}" data-kind="load"><span><small>Belastningsgrense</small><b>${esc(loadLim.join(' · ') || 'Ingen grense satt')}</b>${st.load && st.load.note ? `<em>${esc(st.load.note)}</em>` : ''}</span><span class="chev">›</span></button></section>`;
    const cin = st.checkins || {};
    const due = s.due || {};
    const mine = (s.assessments || []);
    const vurd = `<section class="card coachset">
        <button class="cs-row tap" data-action="coach-adjust" data-id="${id}" data-kind="checkins"><span><small>Faste vurderinger</small><b>${esc([cin.weekly && 'Ukentlig', cin.monthly && 'månedlig'].filter(Boolean).join(' og ') || 'Av: trykk for å slå på')}</b></span><span class="chev">›</span></button></section>
      <div class="ins-acts" style="margin:4px 0 14px">
        <button class="btn" data-action="coach-assess" data-id="${id}" data-kind="uke">${due.coachWeek ? '● ' : ''}Ny ukevurdering</button>
        <button class="btn ghost" data-action="coach-assess" data-id="${id}" data-kind="mnd">${due.coachMonth ? '● ' : ''}Ny månedsvurdering</button></div>
      ${review || `<h2>Ukeoppfølging</h2><p class="muted small">${cin.weekly ? 'Utøveren blir bedt om ukeoppfølging fra fredag.' : 'Utøveren har ikke levert ukeoppfølging. Slå på ukentlig vurdering, så blir utøveren bedt om det.'}</p>`}
      <h2>Dine vurderinger</h2>${mine.length ? mine.map((a) => assessmentHtml(a, a.by === me.id, f.athleteId)).join('') : '<p class="muted small">Ingen vurderinger ennå.</p>'}`;
    const body = athTab === 'kropp' ? coachBodyHtml(f)
      : athTab === 'kost' ? `<h2>Kosthold siste 7 dager</h2>${nutritionCardHtml(s, id)}`
      : athTab === 'trening' ? `${stats}${loadCard}${plan}${sess}${inj}`
      : athTab === 'vurdering' ? `${vurd}${coachProfileHtml(s, ref)}`
      : `${status}${bodyTeaserHtml(f)}${insightsHtml(s, id)}${ci}${settingsSummaryHtml(s, id)}${coachCycleHtml(s)}${inj}${goals}${recs}`;
    return `${head}${body}
      <p class="muted small" style="margin-top:16px">Private notater på økter deles ikke med trenere. Syklus vises bare når utøveren har valgt å dele den.</p>`;
  }

  // ---------- Trener: Kropp ----------
  // 3D-figuren til utøveren, og hva som henger etter mot det idretten og målet krever.
  const CoachBody = { data: {}, loading: {},
    get(id) {
      const d = this.data[id];
      if ((!d || Date.now() - d.at > 120e3) && !this.loading[id]) {
        this.loading[id] = api('GET', `/api/athletes/${id}/body`).then((r) => { this.data[id] = { at: Date.now(), body: r.body }; })
          .catch(() => { this.data[id] = { at: Date.now(), body: { empty: true, error: true } }; })
          .finally(() => { delete this.loading[id]; if (tab === 'hjem' && sub === 'utover') render(); });
      }
      return d ? d.body : null;
    },
  };
  const LVL_TXT = { ikke: 'Ikke trent siste 4 uker', lite: 'Lite trent', litt: 'Litt for lite' };
  function bodyTeaserHtml(f) {
    const b = CoachBody.get(f.athleteId);
    if (!b || b.empty || !b.balance) return '';
    const bl = b.balance;
    const n = bl.items.length + bl.pairs.length;
    const top = bl.items.slice(0, 2).map((x) => tr(x.name)).join(', ');
    return `<button type="button" class="card tap body-teaser" data-action="ath-tab" data-id="kropp">
      <span class="bt-ic">${glyph('strength')}</span>
      <span class="bt-tx"><b>${esc(tr('Kropp og balanse'))}</b><small>${esc(!bl.enough ? tr('For lite logget trening ennå') : n ? `${tr('Bør få mer fokus')}: ${top}` : tr('Godt dekket for idretten og målet'))}</small></span>
      ${bl.enough && bl.score != null ? `<span class="bt-sc ${bl.score >= 75 ? 'ok' : bl.score >= 50 ? 'mid' : 'low'}">${bl.score} %</span>` : ''}<span class="chev">›</span></button>`;
  }
  function coachBodyHtml(f) {
    const id = esc(f.athleteId);
    const b = CoachBody.get(f.athleteId);
    if (!b) return `<p class="muted">${esc(tr('Henter kroppsdata…'))}</p>`;
    if (b.empty) return `<div class="empty">${esc(tr(b.error ? 'Klarte ikke å hente kroppsdata akkurat nå.' : 'Utøveren har ikke logget trening ennå.'))}</div>`;
    const bl = b.balance, rp = b.rp;
    Anat.inj = b.injuries || []; Anat.sexFor = b.sex || ''; Anat.data = rp;
    if (Anat.sel && !AN_UNITS[Anat.sel]) Anat.sel = null;
    const first = String(f.summary.name || '').split(' ')[0];
    const goalTxt = bl.goal ? ` ${tr('og målet')}` : '';
    const lvOn = Object.fromEntries(Object.entries(rp.lv).filter(([k, v]) => v != null && v > 0 && k !== 'hjerne'));
    const mark = Object.fromEntries((b.injuries || []).filter((i) => i.k).map((i) => [i.k, 1]));
    const sc = bl.score;
    const ref = (label) => `data-action="chat-ref" data-id="${id}" data-kind="kropp" data-label="${esc(label)}"`;
    const item = (x) => `<div class="bf-i${x.w === 3 ? ' hi' : ''}">
        <button type="button" class="bf-h" ${bfUnit(x.k) ? `data-action="an-pick" data-an-g="${esc(bfUnit(x.k))}"` : ''}><span class="bf-dot" style="background:${orangeMix(x.lv)}"></span>
          <span class="bf-t"><b>${esc(tr(x.name))}</b><small>${esc(tr(LVL_TXT[x.level]))} · ${esc(tr(x.w === 3 ? 'avgjørende' : x.w === 2 ? 'viktig' : 'nyttig'))}${x.from === 'goal' || x.from === 'kart' ? '' : ` ${esc(tr('i'))} ${esc(tr(bl.sport.label || ''))}`}${x.kartText ? ` · ${esc(tr('Kartlegging'))}: ${esc(tr(x.kartText).toLowerCase())}` : ''}</small></span>
          <span class="bf-bar"><i style="width:${Math.max(4, Math.round(x.lv / x.need * 100))}%"></i></span></button>
        <p class="bf-why">${esc(tr(x.why))}</p>
        ${x.inj ? `<p class="bf-inj">${glyph('alert', 'inl')} ${esc(tr(x.kart === 'skade' ? 'Tidligere skade. Styrk området jevnlig så den ikke kommer tilbake.' : 'Skadet område. Bygg opp forsiktig, i samråd med behandler.'))}</p>` : ''}
        <p class="bf-tip">${glyph('target', 'inl')} <span>${esc(tr(x.tip))}</span></p>
        <div class="bf-acts"><button type="button" class="btn small ghost" data-action="coach-body-focus" data-id="${id}" data-label="${esc(tr(x.name))}">${esc(tr('Sett som fokus'))}</button>
          <button type="button" class="btn small ghost" ${ref(`${tr('Mer fokus')}: ${tr(x.name)}. ${tr(x.tip)}`)}>${esc(tr('Send forslag'))}</button></div></div>`;
    return `<section class="card bf-head">
        <div class="bf-sc"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" class="bf-r0"/>
          <circle cx="32" cy="32" r="27" class="bf-r1 ${sc >= 75 ? 'ok' : sc >= 50 ? 'mid' : 'low'}" stroke-dasharray="${(2 * Math.PI * 27).toFixed(1)}" stroke-dashoffset="${(2 * Math.PI * 27 * (1 - (bl.enough ? sc : 0) / 100)).toFixed(1)}" transform="rotate(-90 32 32)"/></svg>
          <b>${bl.enough ? `${sc}<small>%</small>` : '–'}</b></div>
        <div><h3>${esc(tr('Kropp og balanse'))}</h3>
          <p class="muted small">${esc(bl.enough ? `${tr('Hvor godt treningen siste 4 uker dekker det')} ${tr(bl.sport.label || 'idretten')}${goalTxt} ${tr('krever')}.` : `${first} ${tr('har logget for lite trening til at vi kan si noe sikkert ennå.')}`)}</p></div></section>
      <div class="an3d">
        <div class="an-svg">${bodyFig({ sex: b.sex, view: figView, lv: lvOn, low: rp.low, mark })}
          <div class="bp-view"><button type="button" data-action="fig-view" data-id="front" aria-pressed="${figView === 'front'}">${esc(tr('Forfra'))}</button><button type="button" data-action="fig-view" data-id="back" aria-pressed="${figView === 'back'}">${esc(tr('Bakfra'))}</button></div></div>
        <div id="an-slot" class="an-slot"></div>
        <div id="an-bub" class="an-bub" role="status" hidden></div>
        <div class="an-ctl"><span class="an-rot-ic">${glyph('swap')}</span><input id="an-rot" type="range" min="-180" max="180" step="1" value="18" aria-label="${esc(tr('Roter figuren'))}"><button type="button" class="an-home" data-action="an-close">${esc(tr('Hele kroppen'))}</button></div>
      </div>
      <div class="an-key"><span class="an-k-sc"><small>${esc(tr('Lite'))}</small><i></i><small>${esc(tr('Mye trent'))}</small></span><span class="an-k-f"><i></i>${esc(tr('Mer fokus'))}</span>${Object.keys(mark).length ? `<span class="an-k-i"><i></i>${esc(tr('Skade'))}</span>` : ''}</div>
      ${bl.enough && bl.items.length ? `<h2>${esc(tr('Bør få mer fokus'))} <span class="muted">${bl.items.length}</span></h2><section class="card bf-list">${bl.items.map(item).join('')}</section>` : ''}
      ${bl.pairs.length ? `<h2>${esc(tr('Ubalanse'))}</h2><section class="card bf-list">${bl.pairs.map((x) => `<div class="bf-i"><p class="bf-why" style="margin-top:0"><b>${esc(tr(PC.BODY_NAME[x.a]))} / ${esc(tr(PC.BODY_NAME[x.b]))}.</b> ${esc(tr(x.text))}</p>
        <p class="bf-tip">${glyph('target', 'inl')} <span>${esc(tr(x.tip))}</span></p></div>`).join('')}</section>` : ''}
      ${bl.enough && !bl.items.length && !bl.pairs.length ? `<p class="bf-ok">${glyph('ok', 'inl')} ${esc(tr('Treningen dekker det idretten og målet krever. Fortsett slik.'))}</p>` : ''}
      ${bl.strong.length ? `<h2>${esc(tr('Godt dekket'))}</h2><div class="chips bf-strong">${bl.strong.map((x) => `<button type="button" class="pill" ${bfUnit(x.k) ? `data-action="an-pick" data-an-g="${esc(bfUnit(x.k))}"` : ''}>${esc(tr(x.name))}</button>`).join('')}</div>` : ''}
      <p class="muted small" style="margin-top:14px">${esc(tr('Regnes ut fra øvelser, sett, innsats og kosthold siste 28 dager, mot det som er viktig i idretten og for målet. Private notater brukes ikke.'))}</p>`;
  }
  // Område i modellen → muskelgruppe i 3D-figuren.
  function bfUnit(k) { return Object.keys(AN_UNITS).find((g) => AN_UNITS[g].r.includes(k)) || ''; }

  async function openAthlete(id) {
    Chat.close(true);
    closeSheet();
    if (isMod() && !isFollower()) await switchModView('coach');
    if (followed == null) await loadFollowed();
    if (coachAthlete !== id) athTab = 'oversikt';
    tab = 'hjem'; sub = 'utover'; coachAthlete = id; AI.reset();
    render(); window.scrollTo(0, 0);
    // Hent ferskt sammendrag for akkurat denne utøveren.
    try {
      const r = await api('GET', `/api/athletes/${id}/summary`);
      const f = (followed || []).find((x) => x.athleteId === id);
      if (f) { f.summary = r.summary; if (tab === 'hjem' && sub === 'utover' && coachAthlete === id) render(); }
    } catch (e) { /* viser det vi har */ }
  }

  // Alle samtaler (coach): fra «uleste» på oversikten.
  function chatListSheet() {
    const list = Chat.threads || [];
    return list.length ? list.map((t) => Chat.rowHtml(t, '')).join('') : '<div class="empty">Ingen samtaler ennå.</div>';
  }

  const TRAFFIC_ORDER = { rød: 0, gul: 1, ukjent: 2, grønn: 3 };
  // Den som trenger oppfølging først, øverst: rød, gul, ingen data, grønn. Låste nederst.
  function sortTeam(list) {
    // S6: hvem trenger treneren nå (serverens attention), ellers trafikklyset.
    const rank = (f) => (f.locked ? 9 : !f.summary || f.summary.empty ? 5 : f.summary.attention ? f.summary.attention.level : TRAFFIC_ORDER[f.summary.traffic] ?? 2);
    return list.slice().sort((a, b) => rank(a) - rank(b) || String(a.summary && a.summary.name).localeCompare(String(b.summary && b.summary.name)));
  }

  function teamCounts() {
    if (!followed || followed.length < 2) return '';
    const c = { rød: 0, gul: 0, grønn: 0 };
    followed.forEach((f) => { const t = f.summary && !f.summary.empty && f.summary.traffic; if (t in c) c[t]++; });
    return `<div class="chips" style="margin-bottom:10px">
      <span class="badge rød">${c.rød} rød</span><span class="badge gul">${c.gul} gul</span><span class="badge grønn">${c.grønn} grønn</span></div>`;
  }

  // Innsjekk: ett spørsmål om gangen.
  function wizSteps() {
    const steps = [{ id: 'sleepHours', kind: 'hours', q: 'Hvor mange timer sov du?' }];
    for (const k of Object.keys(SCALES)) steps.push({ id: k, kind: 'scale', q: SCALES[k].q });
    for (const inj of state.injuries.filter((i) => i.status !== 'gjenopptatt')) {
      steps.push({ id: 'pain__' + inj.id, kind: 'pain', q: `Smerte i ${inj.area}?`, area: inj.area });
    }
    steps.push({ id: 'extras', kind: 'extras', q: 'Valgfritt' });
    return steps;
  }

  // Kort med nattens tall fra Apple Helse, eller tilbud om å koble til.
  function healthCard() {
    if (!Health.supported()) return '';
    if (!Health.enabled()) {
      return `<button class="card tap health-cta" data-go="mer" data-sub="helse">${HEART}
        <div><b>Koble til ${esc(Health.name())}</b><div class="muted small">Fyll ut søvn, HRV og hvilepuls automatisk${Health.ios() ? ' fra Apple Watch' : ''}.</div></div><span class="chev">›</span></button>`;
    }
    const d = Health.today();
    if (!d) return `<section class="card"><div class="hk-head">${HEART}<span>${esc(Health.name())}</span></div><p class="muted small">Henter…</p></section>`;
    return `<section class="card"><div class="hk-head">${HEART}<span>I natt · ${esc(Health.name())}</span></div>
      ${Health.hasVitals(d) ? healthStatsHtml(d) : `<p class="muted small">Ingen søvn- eller pulsdata for i natt. ${Health.ios() ? 'Sov med Apple Watch på, eller sjekk tilgangen under Mer → Apple Helse.' : 'Sjekk tilgangen under Mer → Health Connect.'}</p>`}
    </section>`;
  }

  function healthNote(fields) {
    const used = wiz && wiz.fromHealth ? fields.filter((f) => wiz.fromHealth.includes(f)) : [];
    return used.length ? `<p class="hk-note">${HEART}Fylt ut fra ${esc(Health.name())}. Juster om det ikke stemmer.</p>` : '';
  }

  // Dagens svar som små ruter, 1–5 der 5 er best (grønn), så man ser innsjekken uten å åpne den.
  function checkinGrid(c, editable) {
    const cells = [['sleepHours', 'Søvn'], ['sleepQuality', 'Søvnkvalitet'], ['fatigue', 'Overskudd'], ['soreness', 'Stølhet'], ['mood', 'Humør'], ['stress', 'Stress']]
      .filter(([k]) => Number(c[k]) > 0)
      .map(([k, l]) => {
        const v = Number(c[k]);
        const lvl = k === 'sleepHours' ? (v >= 7 ? 'ok' : v >= 6 ? 'mid' : 'low') : v >= 4 ? 'ok' : v >= 3 ? 'mid' : 'low';
        const inner = `<b>${k === 'sleepHours' ? fmt(v, 1) + ' ' + tr('t') : v + '/5'}</b><small>${esc(tr(l))}</small>`;
        return editable ? `<button type="button" class="ci-cell ci-${lvl}" data-action="wiz-edit" data-id="${k}" aria-label="${esc(tr('Endre'))} ${esc(tr(l))}">${inner}</button>`
          : `<div class="ci-cell ci-${lvl}">${inner}</div>`;
      });
    return cells.length ? `<div class="ci-grid">${cells.join('')}</div>` : '';
  }

  function viewInnsjekk() {
    if (sub) return SUB[sub] && (unlocked() || sub === 'folgere' || sub === 'kartlegging' || sub === 'sosial' || sub === 'ukestruktur' || sub === 'kalender') ? SUB[sub]() : viewFolg();
    if (wiz) return viewWizard();
    wiz = null;
    return viewFolg();
  }

  // Oppfølging (utøver): dagens innsjekk, samtalen med treneren og alt som følges over tid, samlet ett sted.
  function viewFolg() {
    const head = `<div class="screen-head"><div><div class="greet">${esc(new Date().toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }))}</div><h1>Oppfølging</h1></div>${Notif.bell()}</div>`;
    const row = (sb, ic, label, extra) => `<button class="setting frow" data-sub="${sb}"><span class="fic" aria-hidden="true">${ic}</span><span class="frl">${esc(label)}</span><span>${extra || '›'}</span></button>`;
    const pending = links ? links.asAthlete.filter((l) => l.status === 'pending').length : 0;
    const coachRow = row('folgere', glyph('users'), 'Trener og tilgang', pending ? `<span class="pill warn">${pending} venter</span>` : '›');
    if (!unlocked()) {
      return `${head}
        <button type="button" class="card tap lockhero" data-go="mer" data-sub="pro">
          <span class="lk">${LOCK}</span>
          <b>Dagsform og oppfølging er med i Utøver</b>
          <span class="muted small">Innsjekken lagres også på Gratis. Med Utøver blir svarene til dagsform, trafikklys, trender, mål, tester og AI-trener.</span>
          <span class="btn block" style="margin-top:12px">Se hva som er med ›</span>
        </button>
        ${state.checkins.some((c) => c.date === today()) ? `<div class="ok-note">${esc(tr('Innsjekken for i dag er lagret.'))}</div>`
          : `<button class="btn block" style="margin:2px 0 14px" data-action="wiz-start">${esc(tr('Gjør dagens innsjekk'))}</button>`}
        <section class="card" style="padding:6px 16px">${row('ukestruktur', glyph('week'), 'Ukestruktur')}</section>
        ${profileCardHtml()}
        <h2>Trener</h2>
        <section class="card" style="padding:6px 16px">${coachRow}</section>
        <p class="muted small">Følger en trener deg med Trener-abonnementet, får du Utøver inkludert.</p>
        ${socRowHtml(row)}`;
    }
    const done = state.checkins.find((c) => c.date === today());
    // Svarene fra i dag ligger sammenfoldet under widgetene, så de ikke tar hele skjermen.
    const checkin = done ? `<details class="card ci-det"><summary><span class="fic" aria-hidden="true">${glyph('note')}</span><span class="frl">${esc(tr('Dagens svar'))}</span><span class="muted small">${esc(tr('Vis og endre'))}</span><span class="chev">›</span></summary>
          ${checkinGrid(done, true)}
          ${done.note ? `<p class="small ci-note">«${esc(done.note)}»</p>` : ''}
          <button class="btn block ghost" data-action="wiz-start">Gå gjennom hele på nytt</button></details>` : '';
    return `${head}
      ${folgHeroHtml(done)}
      ${folgWaitHtml(done)}
      ${checkin}
      ${coachSetCardHtml()}
      ${folgTrackHtml()}
      ${patternsCardHtml()}
      ${healthCard()}
      ${profileCardHtml()}`;
  }

  // ---------- Oppfølging: illustrasjoner ----------
  // Små animerte scener for kortene. Tegnet med appens farger (var(--accent) og currentColor), uten emojier.
  function folgIll(k) {
    const A = 'var(--accent)';
    const S = {
      checkin: `<rect x="22" y="14" width="44" height="56" rx="8" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/><rect x="34" y="9" width="20" height="10" rx="4" fill="${A}"/>
        <path d="M31 34h22M31 44h16M31 54h19" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".35"/>
        <circle class="il-pop" cx="66" cy="60" r="13" fill="${A}"/><path class="il-draw" d="m60 60 4.5 4.5 8-9" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      msg: `<path d="M14 22a10 10 0 0 1 10-10h30a10 10 0 0 1 10 10v16a10 10 0 0 1-10 10H32l-10 9v-9a10 10 0 0 1-8-10z" fill="var(--surface)" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
        <circle class="il-dot" cx="29" cy="30" r="3.2" fill="currentColor"/><circle class="il-dot d2" cx="39" cy="30" r="3.2" fill="currentColor"/><circle class="il-dot d3" cx="49" cy="30" r="3.2" fill="currentColor"/>
        <path class="il-float" d="M44 52a8 8 0 0 1 8-8h20a8 8 0 0 1 8 8v8a8 8 0 0 1-6 7.7V74l-7-6H52a8 8 0 0 1-8-8z" fill="${A}"/>`,
      plan: `<rect x="12" y="16" width="62" height="54" rx="9" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/><path d="M12 31h62" stroke="currentColor" stroke-width="2.5"/>
        <path d="M27 10v12M59 10v12" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        ${[0, 1, 2, 3].map((c) => [0, 1].map((r) => `<rect x="${20 + c * 13}" y="${38 + r * 13}" width="8" height="8" rx="2" fill="currentColor" opacity=".18"/>`).join('')).join('')}
        <rect class="il-pop" x="${20 + 2 * 13 - 2}" y="${38 + 13 - 2}" width="12" height="12" rx="3" fill="${A}"/>`,
      week: `<path d="M12 70h64" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" opacity=".4"/>
        ${[22, 34, 28, 44, 38, 52].map((h, i) => `<rect class="il-bar" style="--i:${i}" x="${15 + i * 10}" y="${68 - h}" width="7" height="${h}" rx="3" fill="${i === 5 ? A : 'currentColor'}" opacity="${i === 5 ? 1 : 0.25}"/>`).join('')}`,
      friends: `<circle cx="32" cy="30" r="10" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/><path d="M14 66c0-11 8-18 18-18s18 7 18 18" fill="var(--surface)" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        <g class="il-float"><circle cx="58" cy="34" r="9" fill="${A}"/><path d="M42 68c0-10 7-16 16-16s16 6 16 16z" fill="${A}"/></g>`,
      coach: `<circle cx="34" cy="26" r="10" fill="var(--surface)" stroke="currentColor" stroke-width="2.5"/><path d="M16 68c0-12 8-20 18-20s18 8 18 20" fill="var(--surface)" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
        <g class="il-float"><rect x="50" y="34" width="24" height="32" rx="5" fill="${A}"/><path d="M56 44h12M56 51h12M56 58h7" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`,
      goal: `<circle cx="42" cy="42" r="28" fill="var(--surface)" stroke="currentColor" stroke-width="2.5" opacity=".9"/><circle cx="42" cy="42" r="18" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".4"/>
        <circle class="il-pop" cx="42" cy="42" r="8" fill="${A}"/><path class="il-arrow" d="M76 8 47 37M76 8h-9M76 8v9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`,
      session: `<path d="M20 42h46" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><rect class="il-lift" x="12" y="28" width="10" height="28" rx="3" fill="${A}"/><rect class="il-lift" x="64" y="28" width="10" height="28" rx="3" fill="${A}"/>
        <rect x="4" y="34" width="8" height="16" rx="3" fill="currentColor" opacity=".35"/><rect x="74" y="34" width="8" height="16" rx="3" fill="currentColor" opacity=".35"/>`,
      done: `<circle class="il-pop" cx="42" cy="42" r="26" fill="${A}" opacity=".14"/><circle cx="42" cy="42" r="18" fill="${A}"/><path class="il-draw" d="m33 42 6 6 12-13" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`,
    };
    return `<svg class="fil" viewBox="0 0 86 80" aria-hidden="true">${S[k] || S.done}</svg>`;
  }
  // Det som venter på brukeren, i rekkefølge etter hvor viktig det er.
  function folgWaiting(done) {
    if (Chat.threads == null && token) Chat.loadThreads().then(() => { if (tab === 'innsjekk' && !sub) render(); });
    if (token && !Social.me && !Social.loadingMe) Social.loadMe().then(() => { if (tab === 'innsjekk' && !sub && Social.me) render(); });
    if (token && !isFollower()) Plan.ensure();
    const w = [];
    const coaches = (Chat.threads || []).filter((t) => t.role === 'coach');
    const unread = coaches.reduce((a, t) => a + t.unread, 0);
    if (unread) {
      const t0 = coaches.find((t) => t.unread);
      const last = t0.last && !t0.last.deleted ? t0.last.text : '';
      w.push({ k: 'msg', tag: 'Melding', t: `${unread} ${tr(unread === 1 ? 'ny melding' : 'nye meldinger')}`, s: last ? `${t0.person}: ${last}` : `${tr('Fra')} ${t0.person}`, btn: 'Les og svar',
        attr: coaches.filter((t) => t.unread).length > 1 ? 'data-open-sheet="chats"' : `data-action="chat-open" data-id="${esc(t0.linkId)}"` });
    }
    if (!done) w.push({ k: 'checkin', tag: 'Innsjekk', t: tr('Dagens innsjekk'), s: tr('Under ett minutt. Gir dagsformen din') + (Chat.hasCoach() ? tr(' og sendes til treneren.') : '.'), btn: 'Start', attr: 'data-action="wiz-start"' });
    const newPlan = Notif.items.filter((x) => !x.read && x.type === 'plan').length;
    if (newPlan) w.push({ k: 'plan', tag: 'Plan', t: tr('Ny plan fra treneren'), s: tr('Se hva som er lagt inn denne uka.'), btn: 'Se uka', attr: 'data-action="fw-plan"' });
    const due = coachSet && coachSet.due && coachSet.due.athleteReview;
    const dow = new Date().getDay();
    if (due) w.push({ k: 'week', tag: 'Frist', t: tr('Ukeoppfølging'), s: tr('Treneren venter på vurderingen din. Tar et par minutter.'), btn: 'Fyll ut', attr: 'data-sub="uke"' });
    else if (dow === 0 || dow === 1) w.push({ k: 'week', tag: 'Uka', t: tr('Oppsummer uka'), s: tr('Hvordan gikk uka? Det gjør neste uke bedre.'), btn: 'Start', attr: 'data-sub="uke"', soft: true });
    const pend = links ? links.asAthlete.filter((l) => l.status === 'pending').length : 0;
    if (pend) w.push({ k: 'coach', tag: 'Trener', t: `${pend} ${tr(pend === 1 ? 'trener venter' : 'trenere venter')}`, s: tr('Godkjenn eller avslå tilgang.'), btn: 'Svar', attr: 'data-sub="folgere"' });
    const nReq = Social.me ? Social.me.requests.length : 0;
    if (nReq) w.push({ k: 'friends', tag: 'Venner', t: `${nReq} ${tr(nReq === 1 ? 'venneforespørsel' : 'venneforespørsler')}`, s: tr('Godta eller avslå.'), btn: 'Se', attr: 'data-action="soc-open"' });
    const soon = state.goals.filter((g) => !g.done && g.due && g.due >= today() && g.due <= PC.addDays(today(), 7)).sort((a, b) => a.due.localeCompare(b.due))[0];
    if (soon) {
      const days = Math.round((new Date(soon.due) - new Date(today())) / 864e5);
      w.push({ k: 'goal', tag: 'Frist', t: days === 0 ? tr('Målet har frist i dag') : `${tr('Frist om')} ${days} ${tr(days === 1 ? 'dag' : 'dager')}`, s: soon.text || '', btn: 'Se målet', attr: 'data-sub="mal"', soft: true });
    }
    return w;
  }

  function folgWaitHtml(done) {
    const w = folgWaiting(done);
    const urgent = w.filter((x) => !x.soft).length;
    if (!w.length) return '';
    return `<div class="fq-h"><h2>${esc(tr('Venter på deg'))}</h2>${urgent ? `<span class="fq-n">${urgent}</span>` : ''}</div>
      <div class="fq${w.length === 1 ? ' one' : ''}">${w.map((x, i) => `<button type="button" class="fq-card k-${x.k}${x.soft ? ' soft' : ''}" ${x.attr} style="--i:${i}">
        <span class="fq-tx"><span class="fq-tag">${x.soft ? '' : '<i></i>'}${esc(tr(x.tag))}</span><b>${esc(x.t)}</b><small>${esc(x.s)}</small><span class="fq-btn">${esc(tr(x.btn))}</span></span>
        ${folgIll(x.k)}</button>`).join('')}</div>`;
  }

  // Toppen av Oppfølging: statuspiller, fire høye kapsler og ukeprogresjon.
  // Mørke, avrundede flater med glød og små bevegelser. Egne SVG-symboler, ingen emojier.
  function folgHeroHtml(done) {
    const t = today();
    const coaches = (Chat.threads || []).filter((x) => x.role === 'coach');
    const unread = coaches.reduce((a, x) => a + x.unread, 0);
    const c0 = coaches.find((x) => x.unread) || coaches[0];
    // Statuspiller: innsjekk og de siste sju dagene. Dagsform i dag vises på Hjem.
    const ckPill = done
      ? `<button type="button" class="fh-pill fh-ok" data-action="ci-open" aria-label="${esc(tr('Innsjekk gjort'))}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle class="fh-ok-c" cx="20" cy="20" r="15"/><path class="fh-ok-p" d="m13 20.5 5 5 9-10"/></svg></button>`
      : `<button type="button" class="fh-pill fh-todo" data-action="wiz-start" aria-label="${esc(tr('Gjør dagens innsjekk'))}"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="14"/><path d="M20 13v14M13 20h14"/></svg></button>`;
    const days = Array.from({ length: 7 }, (_, i) => PC.addDays(t, i - 6));
    const byDate = new Map(state.checkins.map((c) => [c.date, c]));
    const sc = days.map((d) => { const c = byDate.get(d); const r = c ? PC.readiness(c) : null; return r ? r.score : null; });
    const got = sc.filter((v) => v != null);
    const avg = got.length ? Math.round(got.reduce((a, b) => a + b, 0) / got.length) : null;
    const streak = streakDays();
    const bars = sc.map((v, i) => `<i class="${v == null ? 'off' : v >= 70 ? 'g' : v >= 50 ? 'm' : 'l'}" style="--h:${v == null ? 18 : Math.max(26, v)}%;--i:${i}"></i>`).join('');
    const wave = `<button type="button" class="fh-pill fh-wave" ${done ? 'data-action="ci-open"' : 'data-action="wiz-start"'}><span class="fh-bars" aria-hidden="true">${bars}</span>
      <span class="fh-wt"><b>${esc(tr('INNSJEKK'))}</b><span>${!done ? esc(tr('Ikke gjort i dag')) : avg != null ? `${esc(tr('Snitt'))} ${avg}` : esc(tr('Gjort i dag'))}</span></span>
      ${streak >= 2 ? `<span class="fh-gold">${streak} ${esc(tr('DAGER'))}</span>` : ''}</button>`;
    // Kapsler: det som bare følges opp her (coach, mål, tester, ukestruktur).
    const cap = (cls, attr, label, body, foot, badge) => `<button type="button" class="fh-cap ${cls}" ${attr}><span class="fh-chip">${esc(tr(label)).replace('Ukestruktur', 'Uke\u00adstruktur')}</span>${body}<span class="fh-foot">${foot}</span>${badge || ''}</button>`;
    const coachAttr = unread ? (coaches.filter((x) => x.unread).length > 1 ? 'data-open-sheet="chats"' : `data-action="chat-open" data-id="${esc(c0.linkId)}"`) : 'data-sub="folgere"';
    const coachCap = c0
      ? cap('c-coach', coachAttr, 'Din trener', `<span class="fh-ava"><span>${esc(initialsOf(c0.person))}</span><i class="${unread ? 'on' : ''}"></i></span>`,
        `<b>${esc(String(c0.person).split(/\s+/)[0])}</b><small>${esc(tr(unread ? (unread === 1 ? 'Ny melding' : 'Nye meldinger') : coaches.length > 1 ? `${coaches.length} trenere` : 'Tilkoblet'))}</small>`,
        unread ? `<b class="fh-badge">${unread > 9 ? '9+' : unread}</b>` : '')
      : cap('c-coach', 'data-sub="folgere"', 'Din trener', `<span class="fh-ava none">${glyph('adduser')}</span>`, `<b>${esc(tr('Ingen'))}</b><small>${esc(tr('Koble til treneren'))}</small>`);
    const goals = state.goals.filter((g) => !g.done);
    const allG = state.goals.length, doneG = allG - goals.length;
    const inj = state.injuries.filter((i) => i.status !== 'gjenopptatt');
    const gp = allG ? doneG / allG : 0;
    // Mål og progresjon: et bilde av 3D-figuren, med en tynn ring som viser hvor mange mål som er fullført.
    const goalCap = cap('c-goal', 'data-sub="mal"', 'Mål og skader',
      `<span class="fh-fig"><span class="fh-spin ${state.athlete.sex === 'kvinne' ? 'k' : 'm'}" aria-hidden="true"></span>${allG ? `<i class="fh-fig-p" style="--p:${Math.round(gp * 100)}%"></i>` : ''}</span>`,
      allG || inj.length ? `<b>${goals.length}</b><small>${esc(tr(goals.length === 1 ? 'aktivt mål' : 'aktive mål'))}</small>` : `<b>${esc(tr('Sett mål'))}</b><small>${esc(tr('Hva vil du nå?'))}</small>`,
      inj.length ? `<span class="fh-inj" title="${esc(tr('Skader'))}"><i></i>${inj.length}</span>` : '');
    const tests = (state.tests || []).filter((x) => PC.TESTS[x.test] && Number(x.value) > 0).sort((x, y) => x.date.localeCompare(y.date));
    const trs = [...new Set(tests.map((x) => x.test))].map(testTrend).filter((x) => x && x.d != null);
    const nUp = trs.filter((x) => x.good).length;
    const lt = tests[tests.length - 1];
    const tSeries = lt ? tests.filter((x) => x.test === lt.test).slice(-8).map((x) => Number(x.value)) : [];
    const testCap = cap('c-test', 'data-sub="progresjon"', 'Tester og fremgang',
      `<span class="fh-spark">${tSeries.length > 1 ? sparkline(tSeries) : glyph('trend')}</span>`,
      trs.length ? `<b>${nUp}/${trs.length}</b><small>${esc(tr('tester bedre'))}</small>` : lt ? `<b>${fmt(Number(lt.value), 2)}</b><small>${esc(PC.TESTS[lt.test].unit)}</small>` : `<b>${esc(tr('Ny'))}</b><small>${esc(tr('Ta første test'))}</small>`);
    // Ukestruktur: en liten ukestripe med dagens belastning. Vekt ligger som eget kort lenger ned.
    const wsc = wsCapHtml();
    const weekCap = cap('c-wk', 'data-sub="ukestruktur"', 'Ukestruktur', wsc.body, wsc.foot);
    // Samme kilde som Plan og Ukestruktur (G2): utøverens plan for denne uka.
    const wk = (WeekPlans.get(weekStartOf(t)) || []).filter((x) => x.kind !== 'notat');
    // Ukeprogresjon
    const wdone = wk.filter((x) => x.done && !x.missed);
    const wmin = wdone.reduce((a, x) => a + (Number(x.minutes) || 0), 0);
    const pct = wk.length ? Math.round((wdone.length / wk.length) * 100) : null;
    const nxt = wk.filter((x) => !x.done && x.date >= t).sort((a, b) => a.date.localeCompare(b.date))[0];
    const weekCard = `<button type="button" class="fh-week" data-action="fw-plan">
      <span class="fh-wic" aria-hidden="true">${glyph('calendar')}</span>
      <span class="fh-wtx"><b>${esc(nxt ? nxt.title || tr((PLAN_KINDS[nxt.kind] || PLAN_KINDS.notat).label) : tr('Denne uka'))}</b>
        <small>${wk.length ? `${wdone.length} ${esc(tr('av'))} ${wk.length} ${esc(tr('økter fullført'))}${wmin ? ` · ${wmin} min` : ''}` : esc(tr('Ingen økter planlagt ennå'))}</small>
        ${wk.length ? `<span class="fh-prog"><i style="--p:${pct}%"></i></span>` : ''}</span>
      <span class="fh-pct${pct === 100 ? ' full' : ''}">${pct == null ? esc(tr('Planlegg')) : pct + '%'}</span></button>`;
    return `<section class="fh">
      <div class="fh-pills">${ckPill}${wave}</div>
      <div class="fh-caps named">${coachCap}${goalCap}${testCap}${weekCap}</div>
      ${weekCard}</section>`;
  }

  // Følg opp: færre og større kort. Mål og tester side om side, vekt bredt, syklus, og folk (venner og coach) samlet.
  function folgTrackHtml() {
    const card = (cls, attr, ic, label, body, add) => `<div class="fk ${cls}"><button type="button" class="fa-main" ${attr} aria-label="${esc(tr(label))}"></button>
        <span class="fk-h"><span class="fw-ic" aria-hidden="true">${glyph(ic)}</span><span>${esc(tr(label))}</span></span>${body}
        ${add ? `<button type="button" class="fa-add" ${add[0]} aria-label="${esc(tr(add[1]))}">+</button>` : ''}</div>`;
    const out = [];
    if (state.athlete.sex === 'kvinne') {
      const c = cycleNow();
      if (menoOn()) out.push(card('wide', 'data-sub="syklus"', 'moon', 'Overgangsalder', `<b class="fk-v"><small>${esc(tr((PC.MENO_STAGES[state.athlete.menoStage] || PC.MENO_STAGES.ukjent).label))}</small></b><span class="fk-s">${esc(tr('Logg hvordan du har det'))}</span>`));
      else if (c) {
        const len = Number(state.athlete.cycleLen) || 28;
        out.push(card('wide', 'data-sub="syklus"', 'moon', 'Syklus', `<div class="fk-wrow"><div><b class="fk-v">${esc(tr('Dag'))} ${c.day}</b><span class="fk-s">${esc(tr(c.label))}</span></div>
          <div class="fk-cyc" aria-hidden="true">${Array.from({ length: len }, (_, i) => `<i class="${i + 1 === c.day ? 'on' : i < 5 ? 'm' : ''}"></i>`).join('')}</div></div>`, [`data-open-sheet="cycle-day" data-id="${today()}"`, 'Logg i dag']));
      } else out.push(card('wide', 'data-open-sheet="cycle-setup"', 'moon', 'Syklus', `<b class="fk-v"><small>${esc(tr('Sett opp'))}</small></b><span class="fk-s">${esc(tr('Tilpass treningen til syklusen'))}</span>`));
    }
    // Vekt: siste veiing og kurven for de siste veiingene.
    const ws = allWeighIns().slice(-14).map((x) => x.kg);
    const kg = latestWeight();
    const diff = ws.length > 1 ? ws[ws.length - 1] - ws[0] : null;
    out.push(card('wide fk-weight', 'data-sub="vekt"', 'scale', 'Vekt', `<div class="fk-wrow"><div><b class="fk-v">${kg ? `${fmt(kg, 1)} <small>kg</small>` : '–'}</b>
      <span class="fk-s">${esc(diff != null && Math.abs(diff) >= 0.1 ? `${diff > 0 ? '+' : '−'}${fmt(Math.abs(diff), 1)} kg ${tr('siste veiinger')}` : kg ? tr('Siste veiing') : tr('Logg vekten'))}</span></div>
      ${ws.length > 1 ? `<span class="fk-spark">${sparkline(ws)}</span>` : ''}</div>`, ['data-sub="vekt"', 'Logg vekt']));
    // Venner. Trener, mål, tester og ukestruktur ligger i kapslene øverst.
    const nFr = Social.me && Array.isArray(Social.me.following) ? Social.me.following.length : 0;
    out.push(`<button type="button" class="fk wide fk-friends" data-action="soc-open"><span class="fk-h"><span class="fw-ic" aria-hidden="true">${glyph('users')}</span><span>${esc(tr('Venner'))}</span></span>
      <span class="fk-s">${esc(nFr ? `${nFr} ${tr('følger')}` : Social.on() ? tr('Se feeden') : tr('Følg økter og fremgang'))}</span><span class="chev" aria-hidden="true">›</span></button>`);
    return `<div class="fk-grid">${out.join('')}</div>`;
  }

  const fwTile = (o, i) => `<button type="button" class="fw${o.alert ? ' alert' : ''}${o.wide ? ' wide' : ''}${o.tone ? ' ' + o.tone : ''}" ${o.attr} style="--d:${i * 0.9}s">
      <span class="fw-h"><span class="fw-ic" aria-hidden="true">${glyph(o.ic)}</span><span class="fw-t">${esc(tr(o.t))}</span></span>${o.badge ? `<span class="fw-badge">${o.badge}</span>` : ''}
      <b class="fw-v">${o.v}</b>${o.s ? `<span class="fw-s">${esc(o.s)}</span>` : ''}</button>`;
  // Går ikke rutenettet opp, blir den siste ruten bred.
  const fwGrid = (list, cls) => {
    const small = list.filter((o) => !o.wide).length;
    if (small % 2 && list.length) list[list.length - 1].wide = list[list.length - 1].wide || 'end';
    return `<div class="fw-grid ${cls || ''}">${list.map((o, i) => o.area ? fwArea(o, i) : fwTile(o, i)).join('')}</div>`;
  };

  // En større rute for hvert område: status, en liten graf der det finnes tall, og + for å legge til rett herfra.
  const fwArea = (o, i) => `<div class="fw fa${o.alert ? ' alert' : ''}${o.wide ? ' wide' : ''}" style="--d:${i * 0.9}s">
      <button type="button" class="fa-main" ${o.attr} aria-label="${esc(tr(o.t))}"></button>
      <span class="fw-h"><span class="fw-ic" aria-hidden="true">${glyph(o.ic)}</span><span class="fw-t">${esc(tr(o.t))}</span></span>${o.badge ? `<span class="fw-badge">${o.badge}</span>` : ''}
      <b class="fw-v">${o.v}</b>${o.s ? `<span class="fw-s">${esc(o.s)}</span>` : ''}${o.spark || ''}
      ${o.add ? `<button type="button" class="fa-add" ${o.add} aria-label="${esc(tr(o.addLabel || 'Legg til'))}">+</button>` : ''}</div>`;

  // Smart minne: mønstre appen har funnet i dine egne data, og hva som gjelder for alle brukerne samlet.
  const Pop = { data: null, loading: false, at: 0 };
  const PAT_IC = { sovn: 'moon', hode: 'bulb', kropp: 'heart', plan: 'target' };
  function patternsCardHtml() {
    if (isFollower()) return '';
    if (!isTopp()) return proLock('Mønstre i dine data', 'Appen finner sammenhenger mellom søvn, form, kosthold og hvordan øktene kjennes.', 'topp');
    if (token && !Pop.loading && Date.now() - Pop.at > 3600e3) {
      Pop.loading = true;
      api('GET', '/api/insights/population').then((d) => { Pop.data = d; }).catch(() => {}).finally(() => { Pop.loading = false; Pop.at = Date.now(); if (tab === 'innsjekk' && !sub) render(); });
    }
    const list = PC.patterns(state, today()).slice(0, 4);
    const pop = PC.populationText(Pop.data);
    const n = (state.sessions || []).filter((s) => Number(s.feel) > 0).length + (state.checkins || []).length;
    const rows = list.map((x) => `<li class="pat-row${x.good ? '' : ' warn'}"><span class="pat-ic" aria-hidden="true">${glyph(PAT_IC[x.area] || 'pattern')}</span>
        <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    const empty = list.length ? '' : n >= 30 ? `<p class="small muted pat-empty">${esc(tr('Ingen tydelige mønstre ennå. Appen leter videre hver gang du logger, og sier fra når noe går igjen.'))}</p>`
      : `<p class="small muted pat-empty">${esc(tr('Appen lærer av svarene dine. Logg hvordan øktene kjentes og svar på innsjekken i noen uker, så dukker mønstrene opp her.'))}</p>
        <div class="pat-prog" aria-hidden="true"><i style="width:${Math.round(n / 30 * 100)}%"></i></div><p class="tiny muted">${n} ${esc(tr('av 30 svar'))}</p>`;
    return `<section class="card pat-card"><div class="pat-head"><span class="pat-logo" aria-hidden="true">${glyph('pattern')}</span><div><h3>${esc(tr('Mønstre appen har funnet'))}</h3><p class="tiny muted">${esc(tr('Lærer av dine egne data, siste 120 dager'))}</p></div></div>
      ${rows ? `<ul class="pat-list">${rows}</ul>` : ''}${empty}
      ${pop ? `<p class="pat-pop"><span aria-hidden="true">${glyph('users')}</span>${esc(tr(pop))}</p>` : ''}</section>`;
  }

  // Nervesystemet (CNS): tunge løft, sprint, hopp, harde intervaller og kamp. Fem streker som fylles, ingen tall å tolke.
  const CNS_LV = ['Lav', 'Lav', 'Middels', 'Høy', 'Svært høy'];
  function cnsCardHtml() {
    if (isFollower()) return '';
    if (!isPaid()) return '';
    const c = PC.cnsLoad(state, today());
    if (!c) return '';
    const since = c.sinceHard == null ? tr('Ingen siste 14 dager') : c.sinceHard === 0 ? tr('I dag') : c.sinceHard === 1 ? tr('I går') : `${c.sinceHard} ${tr('dager siden')}`;
    const tips = c.tips.slice(0, 4).map((x) => `<li class="pat-row${c.status === 'hoy' ? ' warn' : ''}"><span class="pat-ic" aria-hidden="true">${glyph(c.status === 'hoy' ? 'alert' : 'bulb')}</span>
      <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    return `<section class="card cns-card s-${c.status}"><div class="pat-head"><span class="pat-logo" aria-hidden="true">${glyph('nerve')}</span><div><h3>${esc(tr('Nervesystemet (CNS)'))}</h3>
      <p class="tiny muted">${esc(tr('Tunge løft, sprint, hopp, harde intervaller og kamp belaster nervesystemet. Det trenger rundt 48 timer før neste like tunge økt.'))}</p></div></div>
      <div class="cns-meter l${c.level}" role="img" aria-label="${esc(tr('CNS-belastning'))}: ${esc(tr(CNS_LV[c.level - 1]))}, ${c.level} ${esc(tr('av'))} 5">
        <span class="sp-lbar" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= c.level ? 'on' : ''}"></i>`).join('')}</span>
        <span class="sp-ltx"><b>${esc(tr('CNS-belastning'))}</b><small>${esc(tr(CNS_LV[c.level - 1]))}</small></span></div>
      <div class="adv-stats"><div class="adv-stat${c.hard7 > c.maxHard ? ' warn' : ''}"><b>${c.hard7} / ${c.maxHard}</b><span>${esc(tr('tunge økter, 7 dager'))}</span></div>
        <div class="adv-stat"><b>${esc(since)}</b><span>${esc(tr('siste tunge økt'))}</span></div></div>
      ${c.signs.length ? `<div class="cns-signs">${c.signs.map((x) => `<span class="pill">${esc(tr(x))}</span>`).join('')}</div>` : ''}
      ${tips ? `<ul class="pat-list">${tips}</ul>` : `<p class="small muted">${esc(tr('Nervesystemet ser ut til å henge med. Fortsett med høyst tre tunge økter i uka og 48 timer imellom.'))}</p>`}</section>`;
  }
  // Ukestruktur: hva de siste fire ukene viser, og en foreslått uke som kan legges rett inn i planen.
  const ADV_LBL = { hard: 'Hard', moderat: 'Moderat', lett: 'Rolig', hvile: 'Hvile' };
  const ADV_DAYS = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];
  function adviceCardHtml() {
    if (isFollower()) return '';
    if (!isPaid()) return proLock('Hva treningsloggen viser', 'Appen ser på treningen, energien og formen din og foreslår hvor mange harde og rolige dager du bør ha.', 'pro');
    const a = PC.trainingAdvice(state, today());
    if (!a) return `<section class="card adv-card"><div class="pat-head"><span class="pat-logo" aria-hidden="true">${glyph('target')}</span><div><h3>${esc(tr('Hva treningsloggen viser'))}</h3>
      <p class="tiny muted">${esc(tr('Logg minst fire økter, så foreslår appen hvordan uka di bør se ut.'))}</p></div></div></section>`;
    const c = a.cur;
    const stat = (v, l) => `<div class="adv-stat"><b>${fmt(v)}</b><span>${esc(tr(l))}</span></div>`;
    const days = a.week.map((d, i) => `<button type="button" class="adv-day i-${d.intensity}" data-adv-day="${i}" aria-pressed="${advDay === i}" style="--i:${i}">
      <span class="adv-dn">${esc(tr(ADV_DAYS[d.day]))}</span><span class="adv-bar" aria-hidden="true"></span><span class="adv-dt">${esc(tr(d.short))}</span></button>`).join('');
    const sel = advDay != null ? a.week[advDay] : null;
    const rows = a.items.map((x) => `<li class="pat-row${x.warn ? ' warn' : ''}"><span class="pat-ic" aria-hidden="true">${glyph(x.warn ? 'pain' : 'bulb')}</span>
      <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    return `<section class="card adv-card"><div class="pat-head"><span class="pat-logo" aria-hidden="true">${glyph('target')}</span><div><h3>${esc(tr('Hva treningsloggen viser'))}</h3>
      <p class="tiny muted">${esc(tr('Siste fire uker, snitt per uke'))}</p></div></div>
      <div class="adv-stats">${stat(c.sessions, 'økter')}${stat(c.hard, 'harde')}${stat(c.strength, 'styrke')}
        <div class="adv-stat${a.deficit ? ' warn' : ''}"><b>${esc(tr(a.deficit ? 'Under' : 'Balanse'))}</b><span>${esc(tr('energi'))}</span></div></div>
      ${rows ? `<ul class="pat-list">${rows}</ul>` : `<p class="small muted">${esc(tr('Treningsuka di ser balansert ut. Fortsett slik.'))}</p>`}
      <h4 class="adv-h">${esc(tr('Foreslått uke'))}<small>${esc(tr(a.split.name))} · ${a.hardMax} ${esc(tr('harde dager'))}</small></h4>
      <div class="adv-week" role="group" aria-label="${esc(tr('Foreslått uke'))}">${days}</div>
      ${sel ? `<div class="adv-sel"><b>${esc(tr(ADV_DAYS[sel.day]))}: ${esc(tr(sel.title))}</b>${sel.minutes ? ` <span class="muted">· ${sel.minutes} min · RPE ${sel.rpe}</span>` : ''}<p>${esc(tr(sel.details))}</p></div>`
        : `<p class="tiny muted adv-tap">${esc(tr('Trykk på en dag for å se hva økta inneholder.'))}</p>`}
      <button type="button" class="btn block" data-action="adv-plan">${esc(tr('Legg inn neste uke i planen'))}</button>
      <details class="adv-ev"><summary>${esc(tr('Hva forskningen sier'))}</summary>
        <ul>${a.evidence.map((e) => `<li>${esc(tr(e.text))}<small>${esc(e.src)}</small></li>`).join('')}</ul></details></section>`;
  }
  let advDay = null;
  async function advToPlan() {
    const a = PC.trainingAdvice(state, today());
    if (!a) return;
    const mon = PC.addDays(weekStartOf(today()), 7);
    const items = a.week.filter((d) => d.kind === 'trening').map((d) => ({ date: PC.addDays(mon, d.day), kind: 'trening', title: tr(d.title), details: tr(d.details), minutes: d.minutes, rpe: d.rpe, sessionType: d.sessionType }));
    try {
      await Plan.add(items);
      Plan.week = mon; Plan.loadedKey = null;
      toast(tr('Uka er lagt inn i planen'));
      tab = 'plan'; sub = null; render(); window.scrollTo(0, 0);
    } catch (e) { toast(e.message || tr('Fikk ikke lagt inn uka')); }
  }

  function socRowHtml(row) {
    const n = Social.me ? Social.me.requests.length : 0;
    return `<h2>${esc(tr('Venner'))}</h2>
      <section class="card" style="padding:6px 16px"><button type="button" class="setting frow" data-action="soc-open"><span class="fic" aria-hidden="true">${glyph('users')}</span><span class="frl">${esc(tr('Venner og feed'))}</span><span>${n ? `<span class="pill warn">${n} ${esc(tr('venter'))}</span>` : Social.on() ? '›' : `<span class="pill">${esc(tr('Nytt'))}</span>`}</span></button></section>`;
  }

  function viewWizard() {
    const steps = wizSteps();
    const step = steps[wiz.step];
    const pct = Math.round((wiz.step / steps.length) * 100);
    let body = '';
    if (step.kind === 'hours') {
      const v = wiz.draft.sleepHours ?? 7;
      body = `<div class="stepper"><button type="button" data-wiz-step="sleepHours" data-d="-0.5" aria-label="Mindre">−</button>
        <output id="hours-out">${fmt(v)} t</output><button type="button" data-wiz-step="sleepHours" data-d="0.5" aria-label="Mer">+</button></div>
        ${healthNote(['sleepHours'])}
        <button class="btn block" data-wiz-next>Neste</button>`;
    } else if (step.kind === 'scale') {
      const labels = SCALES[step.id].labels;
      body = `<div class="choices">${labels.map((l, i) => `<button type="button" class="choice" data-wiz-set="${step.id}" data-v="${i + 1}" aria-pressed="${wiz.draft[step.id] === i + 1}"><b>${i + 1}</b><span>${esc(l)}</span></button>`).join('')}</div>`;
    } else if (step.kind === 'pain') {
      const v = wiz.draft[step.id] ?? 0;
      body = `<div class="stepper" style="flex-direction:column;gap:6px"><output id="pain-out">${v} / 10</output>
        <input type="range" min="0" max="10" step="1" value="${v}" data-wiz-range="${esc(step.id)}" aria-label="Smerte 0 til 10"></div>
        <button class="btn block" data-wiz-next>Neste</button>`;
    } else {
      body = `${healthNote(['hrv', 'restingHr', 'bodyMassKg'])}
        <div class="grid2" style="margin:0">
        <div class="field"><span>HRV (ms, valgfritt)</span><input type="text" inputmode="decimal" autocomplete="off" id="wiz-hrv" value="${esc(wiz.draft.hrv ?? '')}"></div>
        <div class="field"><span>Hvilepuls (valgfritt)</span><input type="number" inputmode="numeric" id="wiz-rhr" value="${esc(wiz.draft.restingHr ?? '')}"></div>
        </div>
        <div class="field"><span>Kroppsvekt i kg (valgfritt)</span><input type="text" inputmode="decimal" autocomplete="off" step="0.1" id="wiz-weight" value="${esc(wiz.draft.bodyMassKg ?? '')}"></div>
        <div class="field"><span>Notat til trener</span><textarea id="wiz-note">${esc(wiz.draft.note || '')}</textarea></div>
        <button class="btn block" data-action="wiz-save">Lagre innsjekk</button>`;
    }
    if (wiz.single) body = body.replace('data-wiz-next>Neste<', 'data-wiz-next>Lagre<');
    return `<div class="screen-head"><button class="back" data-action="wiz-cancel">Avbryt</button><span class="muted small">${wiz.single ? 'Endre svar' : `${wiz.step + 1} / ${steps.length}`}</span></div>
      ${wiz.single ? '' : `<div class="steps"><i style="width:${pct}%"></i></div>`}
      <div class="question">${esc(step.q)}</div>
      ${step.area ? `<p class="muted">${esc(step.area)}</p>` : ''}
      ${body}
      ${wiz.step > 0 && !wiz.single ? `<button class="back" style="margin-top:14px" data-wiz-back>‹ Tilbake</button>` : ''}`;
  }

  function workoutsCard() {
    const list = Health.pending().concat(Connect.pending()).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
    if (!list.length) return '';
    const when = (d) => (d === today() ? 'i dag' : d === PC.addDays(today(), -1) ? 'i går' : new Date(d + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'long' }));
    return `<h2 style="margin-top:4px">${Health.enabled() ? 'Fra ' + esc(Health.name()) + ' og apper' : 'Fra appene dine'}</h2>
      <div class="list" style="margin-bottom:18px">${list.map((w) => `<div class="item">
        <div style="flex:1;min-width:0"><div class="t">${esc(w.label)}</div>
          <div class="s">${esc(when(w.date))} · ${esc(w.minutes)} min${w.km ? ' · ' + fmt(w.km) + ' km' : ''}${w.source ? ' · ' + esc(w.source) : ''}</div></div>
        <button class="btn small ghost" data-action="health-skip" data-id="${esc(w.healthId)}">Skjul</button>
        <button class="btn small" data-action="health-use" data-id="${esc(w.healthId)}">Legg til</button></div>`).join('')}</div>`;
  }

  // S2 Logg fra plan: dagens planlagte økter øverst i Logg. Ett trykk registrerer økta som planlagt
  // og krysser av planpunktet; «Juster» åpner skjemaet med planens verdier. Se G3 i docs/DESIGN.md.
  function planLogHtml() {
    if (isFollower()) return '';
    const items = planTodayOrNull();
    if (!items) return '';
    const d = today();
    const sess = state.sessions.filter((x) => x.date === d && x.planId);
    const used = new Set(sess.map((x) => x.planId));
    const todo = items.filter((x) => x.kind === 'trening' && !x.done && !used.has(x.id));
    const logged = sess.filter((x) => items.some((p) => p.id === x.planId && p.kind === 'trening'));
    if (!todo.length && !logged.length) return '';
    const head = (x) => `<span class="pl-ic" aria-hidden="true">${glyph(TYPE_GLYPH[x.sessionType || x.type] || 'calendar')}</span>`;
    const rows = todo.map((x) => `<div class="pl-row">
        <div class="pl-top">${head(x)}<span class="pl-tx"><b>${esc(x.title || tr('Økt'))}</b><small>${esc(planMeta(x) || tr('Ikke gjennomført ennå'))}</small></span></div>
        <div class="pl-btns">${x.rpe != null
          ? `<button type="button" class="btn small" data-action="plan-quick" data-id="${esc(x.id)}">${glyph('ok', 'inl')}${esc(tr('Gjennomført som planlagt'))}</button>
             <button type="button" class="btn small ghost" data-action="plan-log" data-id="${esc(x.id)}">${esc(tr('Juster'))}</button>`
          : `<button type="button" class="btn small" data-action="plan-log" data-id="${esc(x.id)}">${esc(tr('Logg økta'))}</button>`}</div></div>`)
      .concat(logged.map((s) => `<button type="button" class="pl-row pl-done" data-open-sheet="sess-edit" data-id="${esc(s.id)}">
        <span class="pl-top">${head(s)}<span class="pl-tx"><b>${esc(s.title || tr(SESSION_TYPES[s.type] || s.type || 'Økt'))}</b><small>${esc(tr('Logget'))} · ${s.minutes} min · RPE ${s.rpe}</small></span><span class="te-tag">${esc(tr('Endre'))}</span></span></button>`));
    return `<section class="card pl-card"><div class="pl-h"><b>${esc(tr('Planlagt i dag'))}</b><small>${esc(tr(todo.length ? 'Trykk når økta er gjort' : 'Alt planlagt er logget'))}</small></div>${rows.join('')}</section>`;
  }

  function viewOkter() {
    if (logMode === 'mat') return viewMat();
    const s = sportOf();
    if (!sessDraft) { sessDraft = { type: 'styrke', minutes: 60, rpe: 5, sprints: 0, rounds: 0, note: '' }; sessFresh = true; }
    const sd = sessFresh && !sessDraft.planId && !sessDraft.healthId ? Drafts.get('session') : null;
    const load = Math.round(sessDraft.rpe * sessDraft.minutes);
    const fromPlan = sessDraft.planId ? `<p class="hk-note">${kindIcon('trening', 'sm')}Fra planen: ${esc(sessDraft.label || 'økt')}. Juster det som ble annerledes.</p>` : '';
    const fromHealth = sessDraft.healthId ? `<p class="hk-note">${HEART}${esc(sessDraft.label || 'Økt')} fra ${esc(/^(strava|whoop):/.test(sessDraft.healthId) ? sessDraft.source : Health.name())}. Velg hvor hard den føltes.</p>` : '';
    return `<div class="screen-head"><h1>Logg</h1></div>
      ${sessDraft.healthId || sessDraft.planId ? '' : logSeg()}
      ${sessDraft.healthId || sessDraft.planId ? '' : planLogHtml()}
      ${sessDraft.healthId || sessDraft.planId ? '' : workoutsCard()}
      ${sd ? Drafts.bar('session', sd) : ''}
      ${fromHealth}${fromPlan}
      ${sessDraft.healthId || sessDraft.hr ? '' : logStartHtml()}
      ${sessDraft.healthId ? '' : sessDraft.hr ? `<div class="card hr-card"><div class="row"><b><span style="color:var(--red)">${glyph('heart', 'inl')}</span> ${esc(tr('Live puls og soner'))}</b><button type="button" class="linkbtn" data-action="hrrec-drop">${esc(tr('Fjern'))}</button></div>
        <p class="muted small" style="margin:2px 0 6px">${fmtDur(sessDraft.hr.duration)} · ${esc(tr('snitt'))} ${sessDraft.hr.avg} · ${esc(tr('maks'))} ${sessDraft.hr.max} bpm</p>${hrGraph(sessDraft.hr.series, sessDraft.hr.maxHr, { id: 'draft', h: 120 })}</div>`
        : ''}
      ${sessDraft.step === 2 ? sessAskHtml(load) : sessBasicsHtml(s)}`;
  }

  // Loggskjemaet i to steg. Steg 1 er kompakt: type, tid og dato, resten bak «Flere detaljer».
  // Steg 2 kommer etterpå, som når du tar opp en økt: hvordan kroppen føltes og hvor tungt det var.
  function sessBasicsHtml(s) {
    const k = s.combat ? 'rounds' : 'sprints';
    const counter = ['kamp', 'lag', 'racket', 'utholdenhet'].includes(s.kind);
    const dt = sessDraft.date || today();
    const extra = (counter && sessDraft[k] > 0) || sessDraft.note;
    return `<form data-form="session" novalidate class="lg lg2">
        <section class="card lg-card">
          <div class="lg-lbl">${esc(tr('Hva trente du?'))}</div>
          <div class="lg-types lg-scroll">${Object.entries(SESSION_TYPES).map(([key, v]) => `<button type="button" class="lg-type" data-pick="type" data-value="${key}" aria-pressed="${!sessDraft.typeOwn && sessDraft.type === key}">${esc(tr(v))}</button>`).join('')}
            <button type="button" class="lg-type ghost" data-pick="type-own" aria-pressed="${!!sessDraft.typeOwn}">+ ${esc(tr('Annet'))}</button></div>
          ${sessDraft.typeOwn ? `<input class="lg-own" type="text" id="sess-type-own" maxlength="40" placeholder="${esc(tr('Hva slags økt? F.eks. yoga, padel'))}" aria-label="${esc(tr('Egen økttype'))}" value="${esc(SESSION_TYPES[sessDraft.type] ? '' : sessDraft.type || '')}">` : ''}
          <div class="lg-div"></div>
          <div class="lg-row lg-tight">
            <div class="lg-lbl">${esc(tr('Varighet'))}</div>
            <div class="lg-mini lg-dur"><button type="button" data-step="minutes" data-d="-5" aria-label="${esc(tr('Kortere'))}">−</button><output>${sessDraft.minutes}<small> min</small></output><button type="button" data-step="minutes" data-d="5" aria-label="${esc(tr('Lengre'))}">+</button></div></div>
          <div class="lg-quick">${[30, 45, 60, 75, 90, 120].map((m) => `<button type="button" data-qmin="${m}" aria-pressed="${sessDraft.minutes === m}">${m}</button>`).join('')}</div>
          <div class="lg-div"></div>
          <label class="lg-row lg-tight"><span class="lg-lbl">${esc(tr('Dato'))}</span><input class="lg-date" type="date" name="date" value="${esc(dt)}"></label>
          <details class="lg-more"${extra ? ' open' : ''}><summary><span>${esc(tr('Flere detaljer'))}</span><small>${esc(tr(counter ? (s.combat ? 'Runder og notat' : 'Sprinter og notat') : 'Notat'))}</small><i aria-hidden="true"></i></summary>
            ${counter ? `<div class="lg-li"><span>${esc(tr(s.combat ? 'Runder' : 'Sprinter'))}</span>
              <div class="lg-mini"><button type="button" data-step="${k}" data-d="-1" aria-label="${esc(tr('Færre'))}">−</button><output>${sessDraft[k]}</output><button type="button" data-step="${k}" data-d="1" aria-label="${esc(tr('Flere'))}">+</button></div></div>` : ''}
            <textarea name="note" rows="2" placeholder="${esc(tr('Notat: øvelser eller hvordan det gikk. F.eks. knebøy, benk'))}">${esc(sessDraft.note || '')}</textarea>
          </details>
        </section>
        <button type="button" class="btn block lg-save" data-action="sess-next">${esc(tr('Neste'))}<small>${esc(tr('Hvordan gikk økta?'))}</small></button>
      </form>`;
  }
  // Del i feeden: velg hvordan økta vises for vennene dine, eller legg til et bilde.
  const COVER_OPT = [['', 'Auto'], ['kropp', 'Kropp'], ['intensitet', 'Intensitet'], ['tall', 'Tall']];
  function sessShareHtml() {
    if (!Social.on()) return '';
    const c = sessDraft.cover || '';
    return `<section class="card lg-share">
      <div class="lg-row lg-tight"><span class="lg-lbl">${esc(tr('Vises i feeden'))}</span><small class="muted">${esc(tr('Bare vennene du har godtatt'))}</small></div>
      ${sessDraft.photo ? `<div class="lg-photo"><img src="${sessDraft.photo}" alt="${esc(tr('Bilde fra økta'))}"><button type="button" class="linkbtn" data-action="sess-photo-del">${esc(tr('Fjern bildet'))}</button></div>`
        : `<div class="lg-covers" role="radiogroup" aria-label="${esc(tr('Visualisering'))}">${COVER_OPT.map(([k, l]) => `<button type="button" role="radio" data-action="sess-cover" data-id="${k}" aria-checked="${c === k}">${coverIcon(k || 'auto')}<span>${esc(tr(l))}</span></button>`).join('')}</div>
      <label class="btn block ghost lg-addphoto">${glyph('image')}<span>${esc(tr('Legg til bilde'))}</span><input type="file" accept="image/*" data-change="sess-photo" hidden></label>`}
    </section>`;
  }
  // Små egne symboler for visualiseringene.
  const coverIcon = (k) => `<svg viewBox="0 0 24 24" class="cov-ic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${{
    auto: '<path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6L5.5 10l4.6-1.9z"/><path d="M18 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z"/>',
    kropp: '<circle cx="12" cy="4.5" r="2"/><path d="M8 8.5h8l-1 6h-6zM10 14.5l-.6 6M14 14.5l.6 6M8 8.5l-2.5 5M16 8.5l2.5 5"/>',
    intensitet: '<path d="M4 17a8 8 0 0 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.2" fill="currentColor"/>',
    tall: '<path d="M5 19V11M10 19V5M15 19v-6M20 19V8"/>',
  }[k]}</svg>`;
  // Bilde fra fil → nedskalert JPEG som data-URL (sikkerhetsreglene, CSP, tillater ikke blob:-bilder).
  async function imgToData(file, maxSide, maxLen) {
    const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
    const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const cv = document.createElement('canvas');
    cv.width = Math.round(img.naturalWidth * k); cv.height = Math.round(img.naturalHeight * k);
    cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
    let q = 0.8, data = cv.toDataURL('image/jpeg', q);
    while (data.length > maxLen && q > 0.35) { q -= 0.1; data = cv.toDataURL('image/jpeg', q); }
    return data;
  }
  async function sessPhoto(file) {
    if (!file || !sessDraft) return;
    try {
      const data = await imgToData(file, 640, 200000);
      if (data.length > 235000) { toast(tr('Bildet er for stort'), true); return; }
      sessDraft.photo = data;
      const y = window.scrollY; render(); window.scrollTo(0, y);
    } catch (e) { toast(tr('Klarte ikke å lese bildet'), true); }
  }

  function sessAskHtml(load) {
    const name = SESSION_TYPES[sessDraft.type] ? tr(SESSION_TYPES[sessDraft.type]) : sessDraft.type;
    const dt = sessDraft.date || today();
    return `<form data-form="session" novalidate class="lg lg2">
        <input type="hidden" name="date" value="${esc(dt)}"><input type="hidden" name="note" value="${esc(sessDraft.note || '')}">
        <button type="button" class="lg-sum" data-action="sess-back"><span class="lg-sum-t"><b>${esc(name)}</b><small>${sessDraft.minutes} min · ${esc(dt === today() ? tr('i dag') : shortDate(dt))}</small></span><span class="lg-sum-e">${esc(tr('Endre'))}</span></button>
        <section class="rec-ask lg-ask">
          <h3>${esc(tr('Hvordan føltes kroppen?'))}</h3>
          <div class="feel5">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-pick="feel" data-value="${n}" aria-pressed="${sessDraft.feel === n}"><span>${FEEL_FACE[n]}</span><b>${n}</b><small>${esc(tr(FEEL_TEXT[n]))}</small></button>`).join('')}</div>
          <h3>${esc(tr('Hvor tungt var det?'))} ${sessDraft.rpe ? `<span class="muted" id="rpe-txt">${sessDraft.rpe} · ${esc(tr(RPE_TEXT[sessDraft.rpe]))}</span>` : ''}</h3>
          <div class="rpe10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button type="button" data-action="sess-rpe" data-id="${n}" aria-pressed="${sessDraft.rpe === n}" style="--h:${120 - n * 12}">${n}</button>`).join('')}</div>
          <div class="rpe-ends"><span>${esc(tr('Veldig lett'))}</span><span>${esc(tr('Maks'))}</span></div>
          <div class="lg-load"><span>${esc(tr('Belastning'))}</span><b id="load-prev">${load}</b><small>RPE × min</small></div>
        </section>
        ${sessShareHtml()}
        <button class="btn block lg-save" type="submit">${esc(tr('Lagre økt'))}</button>
      </form>`;
  }

  // Fysikk og form: figuren farges etter hvor mye hver muskelgruppe er trent siste 28 dager.
  // Lys turkis = litt, neonblå = mye. Gult stiplet = forsømt i forhold til målet. Rødt = skade.
  const trendIc = (d) => d > 0 ? '<svg class="pf-tr up" viewBox="0 0 12 12" aria-label="Opp"><path d="M6 2.5 10 7H2z" fill="currentColor"/></svg>'
    : d < 0 ? '<svg class="pf-tr down" viewBox="0 0 12 12" aria-label="Ned"><path d="M6 9.5 2 5h8z" fill="currentColor"/></svg>' : '';
  const LOW_WHY = {
    hjerne: 'Søvn og stress trekker ned. Hvile gjør at kroppen faktisk blir sterkere.',
    hjerte: 'Lite kondisjon siste uker. Legg inn 2 rolige turer i uka.', mage: 'Lite magetrening. 10 minutter core etter to økter i uka holder.',
    core: 'Lite coretrening. Planke og sidehev etter økta holder.', legger: 'Leggene blir sjelden trent. Tåhev etter løping eller styrke.',
  };
  const FIG_KEYS_UI = ['nakke', 'skuldre', 'bryst', 'armer', 'underarmer', 'mage', 'core', 'rygg', 'korsrygg', 'sete', 'lar', 'baklar', 'legger', 'hjerte'];
  // 3D-anatomi: muskelgruppene i 3D-modellen og hvilke områder i appen de svarer til.
  const AN_UNITS = {
    shoulders: { r: ['skuldre', 'nakke'], n: 'Skuldre og nakke' }, chest: { r: ['bryst'], n: 'Bryst' }, arms: { r: ['armer'], n: 'Armer' },
    fore: { r: ['underarmer'], n: 'Underarmer og grep' }, core: { r: ['mage', 'core'], n: 'Mage og core' }, back: { r: ['rygg', 'korsrygg'], n: 'Rygg og korsrygg' },
    glutes: { r: ['sete'], n: 'Sete' }, quads: { r: ['lar'], n: 'Forside lår' }, adductors: { r: ['lar'], n: 'Innside lår' },
    hams: { r: ['baklar'], n: 'Bakside lår' }, calves: { r: ['legger'], n: 'Legger' },
  };
  // Kort og enkelt: hva området gjør for deg.
  const AN_INFO = {
    shoulders: 'Løfter og fører armene. Viktig for kast, press over hodet og en stabil skulder.',
    chest: 'Skyver armene fram. Brukes i armhevinger, benkpress og når du dytter fra deg.',
    arms: 'Biceps bøyer albuen, triceps strekker den. Hjelper i alle trekk og press.',
    fore: 'Styrer håndleddet og grepet. Sterkt grep gjør markløft, heng og bæring lettere.',
    core: 'Holder overkroppen stødig. Overfører kraft mellom bein og armer og beskytter ryggen.',
    back: 'Trekker armene bakover og holder ryggen rett. Gir god holdning og sterke løft.',
    glutes: 'Strekker hoften. Den største motoren i sprint, hopp, knebøy og markløft.',
    quads: 'Strekker kneet. Viktig for knebøy, hopp, løp i bakker og når du går i trapper.',
    adductors: 'Fører beinet inn mot midten. Gir stabile knær og hjelper i retningsendringer.',
    hams: 'Bøyer kneet og strekker hoften. Avgjørende for sprint og beskytter mot strekk.',
    calves: 'Strekker ankelen. Gir fraspark i løp og hopp og demper hvert steg.',
  };
  // Hva som gir mer trening på hvert område, når det bør få mer fokus.
  const FOCUS_TIP = {
    skuldre: 'Legg inn skulderpress eller sidehev 2 ganger i uka.', nakke: 'Shrugs og ansiktstrekk et par ganger i uka.',
    bryst: 'Benkpress eller armhevinger 2 ganger i uka.', armer: 'Curl og triceps etter overkroppsøkta.', underarmer: 'Markløft, bondegange eller heng i stanga.',
    mage: '10 minutter mage etter to økter i uka holder.', core: 'Planke og sideplanke etter økta.', rygg: 'Roing og nedtrekk 2 ganger i uka.',
    korsrygg: 'Rygghev og markløft med lett vekt.', sete: 'Hoftehev og utfall 2 ganger i uka.', lar: 'Knebøy eller utfall 2 ganger i uka.',
    baklar: 'Rumensk markløft eller nordic curls.', legger: 'Tåhev etter løping eller styrke.', hjerte: 'Legg inn 2 rolige turer i uka.',
    hjerne: 'Søvn og ro gjør at kroppen faktisk blir sterkere.',
  };
  // Oransje skala: lys fersken = lite trent, dyp oransje = mye trent.
  const orangeMix = (t) => {
    const a = [255, 214, 176], b = [226, 84, 10];
    const c = a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
    return `rgb(${c.join(',')})`;
  };
  const orangeHex = (t) => '#' + orangeMix(t).slice(4, -1).split(',').map((x) => Number(x).toString(16).padStart(2, '0')).join('');
  const AN_FOCUS = '#3d8bfd', AN_INJ = '#e5323b';
  const lvWord = (v) => v == null || v <= 0 ? 'Ikke trent siste 4 uker' : v < 0.25 ? 'Lite trent' : v < 0.5 ? 'Noe trent' : v < 0.8 ? 'Godt trent' : 'Mest trent';
  function injOfRegion(regs) {
    if (Anat.inj) return Anat.inj.filter((i) => i.k && regs.includes(i.k));
    return (state.injuries || []).filter((i) => i.status !== 'gjenopptatt').filter((i) => { const hit = INJ_REGION.find(([re]) => re.test(i.area || '')); return hit && regs.includes(hit[1]); });
  }
  function anatUnit(g) {
    const u = AN_UNITS[g]; const d = Anat.data; if (!u || !d) return null;
    const lvs = u.r.map((k) => d.lv[k]).filter((v) => v != null);
    const lv = lvs.length ? Math.max(...lvs) : null;
    const low = u.r.filter((k) => d.low[k]);
    const trend = u.r.map((k) => d.trend[k] || 0).find((x) => x) || 0;
    return { g, n: u.n, r: u.r, lv, low, trend, inj: injOfRegion(u.r) };
  }
  function anatSpec() {
    const spec = {};
    for (const g of Object.keys(AN_UNITS)) {
      const u = anatUnit(g); if (!u) continue;
      if (u.inj.length) spec[g] = { c: AN_INJ, s: 1, pulse: 1 };
      else if (u.low.length) spec[g] = { c: AN_FOCUS, s: 0.42, pulse: 0.35 };
      else if (u.lv > 0) spec[g] = { c: orangeHex(u.lv), s: 0.5 + 0.5 * u.lv };
    }
    return spec;
  }
  // Hva som har lyst opp området: effektive sett siste 28 dager og de siste øktene som bidro, med kostholdet samme dag.
  function anatWhyHtml(u) {
    const d = Anat.data; if (!d || !d.sets) return '';
    const total = Math.max(...u.r.map((k) => d.sets[k] || 0));
    if (!(total > 0)) return '';
    const k = u.r.reduce((a, b) => ((d.sets[b] || 0) > (d.sets[a] || 0) ? b : a));
    const list = ((d.contrib || {})[k] || []).slice(0, 3);
    const nf = (v) => String(v).replace('.', ',');
    return `<div class="anb-why"><p class="anb-wt"><b>${nf(Math.round(total * 10) / 10)}</b> ${esc(tr('effektive sett siste 4 uker'))} <span>${esc(tr('mål 40'))}</span></p>
      ${list.map((c) => `<div class="anb-wr"><span><b>${esc(c.ex.length ? c.ex.join(', ') : tr(SESSION_TYPES[c.title] || c.title))}</b><small>${esc(shortDate(c.date))}${c.fuel ? ` · ${esc(tr('kosthold'))} ${c.fuel > 0 ? '+' : ''}${c.fuel} %` : ''}</small></span><i>+${nf(c.pts)}</i></div>`).join('')}</div>`;
  }
  function anatBubbleHtml(g) {
    const u = anatUnit(g); if (!u) return '';
    const pct = u.lv == null ? 0 : Math.round(u.lv * 100);
    const tr3 = u.trend > 0 ? 'Mer enn de 4 ukene før' : u.trend < 0 ? 'Mindre enn de 4 ukene før' : '';
    const tips = (u.low.length ? u.low : u.lv != null && u.lv < 0.35 ? u.r : []).map((k) => FOCUS_TIP[k]).filter(Boolean);
    const inj = u.inj.map((i) => `<div class="anb-inj">${glyph('alert', 'inl')}<div><b>${esc(i.area)}</b><span>${esc(tr((INJ_STATUS.find(([v]) => v === i.status) || [0, i.status])[1]))}${i.severity ? ` · ${esc(tr('smerte'))} ${i.severity}/10` : ''}${i.startDate ? ` · ${esc(tr('siden'))} ${esc(shortDate(i.startDate))}` : ''}</span>${i.note ? `<em>${esc(i.note)}</em>` : ''}</div></div>`).join('');
    return `<button type="button" class="anb-x" data-action="an-close" aria-label="${esc(tr('Lukk'))}">${glyph('close')}</button>
      <b class="anb-t">${esc(tr(u.n))}</b>
      ${AN_INFO[g] ? `<p class="anb-d">${esc(tr(AN_INFO[g]))}</p>` : ''}
      <div class="anb-lv"><span class="anb-bar"><i style="width:${Math.max(3, pct)}%;background:${orangeMix(u.lv || 0)}"></i></span><small>${esc(tr(lvWord(u.lv)))}${trendIc(u.trend)}</small></div>
      ${anatWhyHtml(u)}
      ${tr3 ? `<p class="anb-s">${esc(tr(tr3))}</p>` : ''}
      ${inj}
      ${tips.length ? `<p class="anb-tip">${glyph('target', 'inl')} <span><b>${esc(tr(u.low.length ? 'Bør få mer fokus' : 'Tips'))}:</b> ${esc(tr(tips[0]))}</span></p>` : ''}`;
  }
  // Holder på 3D-visningen mellom hver tegning av skjermen: lerretet flyttes inn i den nye plassen i stedet for å lages på nytt.
  // inj og sexFor settes når treneren ser en utøver; ellers brukes egne data.
  const Anat = { v: null, cv: null, loading: false, failed: false, sel: null, data: null, raf: 0, key: '', inj: null, sexFor: null,
    mount() {
      const slot = $('#an-slot');
      if (!slot) { this.stop(); return; }
      if (this.failed) return;
      const sex = this.sexFor != null ? this.sexFor : state.athlete.sex === 'kvinne' ? 'kvinne' : '';
      if (this.v && this.sex !== sex) { this.stop(); this.v.dispose(); this.v = null; if (this.cv) this.cv.remove(); this.cv = null; this.key = ''; }
      this.sex = sex;
      if (this.v) { slot.appendChild(this.cv); this.ready(slot); return; }
      if (this.loading) return;
      this.loading = true;
      const cv = document.createElement('canvas'); cv.className = 'an-cv'; cv.setAttribute('aria-label', tr('3D-figur. Bruk glidebryteren for å rotere, trykk på en muskel for detaljer.'));
      Ex.load3d().then(() => window.PCEx3D.create(cv, { anat: true, lockView: true, sex, bg: getComputedStyle(cv).getPropertyValue('--surface-2').trim(), onTap: (g, x, y) => this.tap(g, x, y), onRotate: (az) => { const r = $('#an-rot'); if (r) r.value = String(Math.round(((az % 360) + 540) % 360 - 180)); } }))
        .then((v) => {
          this.loading = false;
          if (!v.body) { v.dispose(); this.failed = true; return; }
          this.v = v; this.cv = cv;
          const s2 = $('#an-slot'); if (!s2) { this.stop(); return; }
          s2.appendChild(cv); v.resize(); v.anatomy(); this.ready(s2);
        }).catch(() => { this.loading = false; this.failed = true; });
    },
    ready(slot) {
      const box = slot.closest('.an3d'); if (box) box.classList.add('on');
      const rr = $('#an-rot'); if (rr) rr.value = String(Math.round(((this.v.az % 360) + 540) % 360 - 180));
      this.v.resize();
      const k = JSON.stringify(anatSpec());
      if (k !== this.key) { this.key = k; this.v.body.paint(JSON.parse(k)); }
      if (this.sel) this.show(this.sel, null, null, true);
      if (!this.raf) {
        const loop = (now) => {
          if (!this.cv || !document.body.contains(this.cv)) { this.raf = 0; return; }
          if (this.cv.clientWidth && this.cv.width !== Math.round(this.cv.clientWidth * Math.min(2, devicePixelRatio || 1))) this.v.resize();
          this.v.tickAnat(now);
          this.raf = requestAnimationFrame(loop);
        };
        this.raf = requestAnimationFrame(loop);
      }
    },
    tap(g, x, y) {
      if (!g || !AN_UNITS[g]) { this.close(); return; }
      this.show(g, x, y);
    },
    show(g, x, y, keep) {
      this.sel = g;
      const b = $('#an-bub'); if (!b) return;
      b.innerHTML = anatBubbleHtml(g); b.hidden = false;
      b.classList.toggle('lo', y != null && y < (this.cv ? this.cv.clientHeight : 300) * 0.45);
      if (!keep && this.v) this.v.focus(g);
      $$('[data-an-g]').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.anG === g)));
    },
    close() {
      this.sel = null;
      const b = $('#an-bub'); if (b) { b.hidden = true; b.innerHTML = ''; }
      if (this.v) this.v.focus(null);
      $$('[data-an-g]').forEach((el) => el.setAttribute('aria-pressed', 'false'));
    },
    stop() {
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    },
  };
  function progFigCard() {
    if (!isTopp()) return `<div style="margin-top:14px">${proLock('3D-anatomi', 'Se hvilke muskler du har trent, hva som henger etter og hvor skadene sitter, på en kropp du kan rotere.', 'topp')}</div>`;
    const bg = bodyGoalOf();
    const focus = bg ? BODY_GOALS[bg].focus : ['lar', 'sete', 'rygg', 'bryst', 'skuldre', 'core', 'hjerte'];
    // Øvelsene i hver økt (fra økta eller planpunktet den kom fra) og muskelgruppene fra øvelsesbanken.
    const L = Ex.lib();
    if (!L && !Anat.libTried) { Anat.libTried = true; Ex.load().then(render).catch(() => {}); }
    const pats = L ? new Set(L.patternList()) : null;
    const need = needFor();
    const rp = PC.regionProgress(state, today(), focus, {
      exercisesOf: (s) => s.exercises || ((s.planId && Plan.find(s.planId)) || {}).exercises,
      musclesOf: (e) => (pats && e.p && pats.has(e.p) ? L.anim(e.p).muscles : null),
      weightKg: latestWeight(), kcalNeed: need && need.kcal,
    });
    const weak = bodyWeak();
    if (weak.hjerne) rp.low.hjerne = 1;
    // Det idretten og målet krever, som treneren også ser.
    try { for (const it of PC.bodyBalance(rp, state.athlete.sport, state.athlete.goal, bodyGoalOf(), [], state.profile && state.profile.focus).items) rp.low[it.k] = 1; } catch (e) { /* bare kroppsmålet */ }
    if (Anat.inj) { Anat.inj = null; Anat.sel = null; }
    Anat.sexFor = null;
    Anat.data = rp;
    const lvOn = Object.fromEntries(Object.entries(rp.lv).filter(([k, v]) => v != null && v > 0 && !(k === 'hjerne' && rp.low.hjerne)));
    const mark = Object.fromEntries(Object.entries(weak).filter(([k]) => k !== '_sg' && k !== 'hjerne'));
    const name = (k) => esc(tr(FIG_REGIONS[k]));
    const units = Object.keys(AN_UNITS).filter((g) => g !== 'adductors').map(anatUnit);
    const focusU = units.filter((u) => u.low.length && !u.inj.length);
    const injU = units.filter((u) => u.inj.length);
    const topU = units.filter((u) => u.lv > 0 && !u.low.length && !u.inj.length).sort((a, b) => b.lv - a.lv).slice(0, 3);
    const extra = ['hjerte', 'hjerne'].filter((k) => rp.lv[k] != null);
    const chip = (u, cls) => `<button type="button" class="an-chip ${cls}" data-action="an-pick" data-an-g="${u.g}" aria-pressed="${Anat.sel === u.g}">
        <i style="${cls === 'top' ? `background:${orangeMix(u.lv)}` : ''}"></i><span><b>${esc(tr(u.n))}</b><small>${esc(cls === 'inj' ? u.inj.map((i) => i.area).join(', ') : cls === 'focus' ? tr(FOCUS_TIP[u.low[0]] || '') : tr(lvWord(u.lv)))}</small></span>${cls === 'top' ? trendIc(u.trend) : ''}</button>`;
    const unmapped = rp.sessions - rp.mapped;
    return `<section class="card pf pf3">
      <div class="pf-head"><div><h3>${esc(tr('Fysikk og form'))}</h3><p class="tiny muted">${esc(tr(rp.sessions ? 'Regnes ut fra øvelse, sett og reps, innsats og kostholdet samme dag, siste 28 dager. Trykk på en muskel for detaljer.' : 'Logg øktene dine, så fylles figuren med farge der du har trent.'))}</p></div></div>
      <div class="an3d">
        <div class="an-svg">${bodyFig({ sex: state.athlete.sex, view: figView, lv: lvOn, low: rp.low, mark })}
          <div class="bp-view"><button type="button" data-action="fig-view" data-id="front" aria-pressed="${figView === 'front'}">${esc(tr('Forfra'))}</button><button type="button" data-action="fig-view" data-id="back" aria-pressed="${figView === 'back'}">${esc(tr('Bakfra'))}</button></div></div>
        <div id="an-slot" class="an-slot"></div>
        <div id="an-bub" class="an-bub" role="status" hidden></div>
        <div class="an-ctl"><span class="an-rot-ic">${glyph('swap')}</span><input id="an-rot" type="range" min="-180" max="180" step="1" value="18" aria-label="${esc(tr('Roter figuren'))}"><button type="button" class="an-home" data-action="an-close">${esc(tr('Hele kroppen'))}</button></div>
      </div>
      <div class="an-key"><span class="an-k-sc"><small>${esc(tr('Lite'))}</small><i></i><small>${esc(tr('Mye trent'))}</small></span><span class="an-k-f"><i></i>${esc(tr('Mer fokus'))}</span>${Object.keys(mark).length ? `<span class="an-k-i"><i></i>${esc(tr('Skade'))}</span>` : ''}</div>
      ${injU.length ? `<small class="pf-h inj">${esc(tr('Skade'))}</small><div class="an-chips">${injU.map((u) => chip(u, 'inj')).join('')}</div>` : ''}
      ${focusU.length ? `<small class="pf-h fo">${esc(tr('Bør få mer fokus'))}</small><div class="an-chips">${focusU.map((u) => chip(u, 'focus')).join('')}</div>` : ''}
      ${topU.length ? `<small class="pf-h">${esc(tr('Mest trent'))}</small><div class="an-chips">${topU.map((u) => chip(u, 'top')).join('')}</div>` : ''}
      ${extra.length ? `<div class="an-extra">${extra.map((k) => `<div class="pf-row"><span class="pf-n">${name(k)}${trendIc(rp.trend[k])}</span><span class="pf-bar"><i style="width:${Math.max(4, Math.round(rp.lv[k] * 100))}%;background:${rp.low[k] ? AN_FOCUS : orangeMix(rp.lv[k])}"></i></span></div>${rp.low[k] ? `<p class="tiny muted an-x-tip">${esc(tr(FOCUS_TIP[k]))}</p>` : ''}`).join('')}</div>` : ''}
      ${unmapped > 0 ? `<p class="tiny muted pf-note">${unmapped} ${esc(tr(unmapped === 1 ? 'økt kunne ikke plasseres på kroppen. Skriv øvelsene i notatet, for eksempel «knebøy, benk», så blir figuren mer presis.' : 'økter kunne ikke plasseres på kroppen. Skriv øvelsene i notatet, for eksempel «knebøy, benk», så blir figuren mer presis.'))}</p>` : ''}
    </section>`;
  }

  // ---------- Ukestruktur ----------
  // Et lite dashboard for å planlegge uka: søvn, måltider og trening lagt rundt skole, jobb, reiser og hendelser.
  // Normal uke (state.normalWeek) er utgangspunktet. En enkelt uke kan tilpasses (state.weekPlans[mandag]),
  // og uker kan lagres som maler (state.weekTemplates) og brukes på andre uker fremover.
  const WS_DAYN = ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag', 'Søndag'];
  const WS_DS = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];
  const WS_IC = { skole: 'book', jobb: 'bag', reise: 'car', jobbreise: 'plane', hendelse: 'party', trening: 'strength', fritid: 'mood' };
  const WS_LOAD = { hard: 'Hard', moderat: 'Middels', lett: 'Rolig', hvile: 'Hvile' };
  const WS_T0 = 5 * 60, WS_T1 = 24 * 60;
  const WS = { week: null, edit: null, setup: null, tplPick: null, range: 'denne', scope: 'uke' };
  const WS_SETS = [['hard', 'Hard', 'Tunge løft, harde intervaller, sparring eller kamp.'], ['moderat', 'Middels', 'En vanlig økt i jevnt tempo.'],
    ['lett', 'Rolig', 'Teknikk, rolig kondisjon eller bevegelighet.'], ['hvile', 'Hvile', 'Ingen trening. En gåtur og litt tøying er fint.']];

  const wsM = (t) => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(t || '')); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
  const wsPct = (t, end) => {
    let n = wsM(t);
    if (n == null) return 0;
    if (end && n < WS_T0) n += 1440;
    return Math.max(0, Math.min(100, ((n - WS_T0) / (WS_T1 - WS_T0)) * 100));
  };
  const wsClone = (x) => JSON.parse(JSON.stringify(x));
  const wsMonday = () => WS.week || weekStartOf(today());
  const wsDefaults = () => Array.from({ length: 7 }, (_, i) => ({ wake: i >= 5 ? '08:30' : '07:00', bed: i >= 5 ? '23:30' : '23:00', blocks: [] }));

  function wsSource(mon) {
    const o = state.weekPlans && state.weekPlans[mon];
    if (o && Array.isArray(o.days)) return { days: o.days, kind: o.name ? 'mal' : 'egen', name: o.name || '' };
    if (state.normalWeek && Array.isArray(state.normalWeek.days)) return { days: state.normalWeek.days, kind: 'normal' };
    return { days: null, kind: 'standard' };
  }
  // Har uka treningsøkter i planen, viser ukestrukturen dem (G2). noPlan gir appens forslag, til «Legg inn i planen».
  function wsCompute(mon, days, o) {
    const s = wsSource(mon);
    const plan = o && o.noPlan ? null : WeekPlans.get(mon);
    const r = PC.weekStructure(state, { today: today(), monday: mon, days: days || s.days, trainTime: state.normalWeek && state.normalWeek.trainTime, events: state.events || [], plan });
    r.src = s;
    return r;
  }
  function wsWeekNo(mon) {
    const d = new Date(mon + 'T12:00:00');
    d.setDate(d.getDate() + 3);
    const y0 = new Date(d.getFullYear(), 0, 4);
    return 1 + Math.round(((d - y0) / 864e5 - 3 + ((y0.getDay() + 6) % 7)) / 7);
  }

  // Liten ukestripe til kapselen på Oppfølging.
  function wsCapHtml() {
    const t = today();
    const r = wsCompute(weekStartOf(t));
    const bars = r.days.map((d, i) => `<i class="l-${d.load}${d.date === t ? ' now' : ''}" style="--i:${i}"></i>`).join('');
    return { body: `<span class="fh-wk" aria-hidden="true">${bars}</span>`,
      foot: evCapFoot() || (state.normalWeek ? `<b>${r.sessions}</b><small>${esc(tr(r.sessions === 1 ? 'økt i uka' : 'økter i uka'))}</small>` : `<b>${esc(tr('Lag uka'))}</b><small>${esc(tr('Søvn, skole, trening'))}</small>`) };
  }

  // En dag som en tidslinje fra 05 til 24: søvn i endene, faste ting, trening og måltider.
  function wsTrack(d, isToday) {
    const seg = (from, to, cls, title) => {
      const l = wsPct(from), r = wsPct(to, true);
      return r > l ? `<i class="ws-seg ${cls}" style="left:${l}%;width:${Math.max(1.2, r - l)}%" title="${esc(title || '')}"></i>` : '';
    };
    const out = [];
    out.push(`<i class="ws-sleep" style="left:0;width:${wsPct(d.wake)}%"></i>`);
    out.push(`<i class="ws-sleep" style="left:${wsPct(d.bed, true)}%;right:0"></i>`);
    for (const b of d.blocks) out.push(seg(b.from, b.to, 'k-' + b.kind, b.title || tr(PC.WS_KINDS[b.kind].label)));
    for (const x of d.items) if (!x.fixed) out.push(seg(x.from, x.to, 'k-trening i-' + x.intensity, x.title));
    for (const m of d.meals) out.push(`<i class="ws-meal${m.kind !== 'main' ? ' x' : ''}" style="left:${wsPct(m.at)}%"></i>`);
    if (isToday) { const n = new Date(); out.push(`<i class="ws-now" style="left:${wsPct(`${n.getHours()}:${String(n.getMinutes()).padStart(2, '0')}`)}%"></i>`); }
    return `<span class="ws-track">${out.join('')}</span>`;
  }

  function wsDayLine(d) {
    const tr0 = d.items[0];
    const fixed = (d.blocks.filter((b) => b.kind !== 'trening' && b.kind !== 'reise').concat(d.blocks.filter((b) => b.kind === 'reise'))).slice(0, 1).map((b) => `${b.title || tr(PC.WS_KINDS[b.kind].label)} ${b.from}–${b.to}`);
    const parts = [];
    if (tr0 && tr0.event) parts.push(`<b class="ev-b">${esc(tr0.title)}</b> ${esc(tr0.from)}`);
    else if (tr0) parts.push(`<b>${esc(tr(tr0.title))}</b> ${esc(tr0.from)}${d.items.length > 1 ? ` <b class="ws-more">+${d.items.length - 1}</b>` : ''}`);
    else if (d.phase === 'etter') parts.push(`<b>${esc(tr('Hvile etter konkurransen'))}</b>`);
    else parts.push(`<b>${esc(tr(d.busy ? (d.why === 'hendelse' ? 'Hendelse, hvile' : 'Reisedag, hvile') : 'Hviledag'))}</b>`);
    if (fixed.length) parts.push(esc(fixed[0]));
    return parts.join(' · ');
  }

  // Fasen styrer hvilke økter uka får. Trykk for å lese om fasene og velge.
  function wsPhasePill(r) {
    const ph = r.phase ? PC.PHASES.find((x) => x.id === r.phase) : null;
    return `<button type="button" class="pill ws-ph-pill" data-action="ws-phase">${glyph('trend')} ${esc(tr('Fase'))}: ${esc(ph ? tr(ph.short) : tr('Ikke valgt'))}${r.phaseAuto ? ` <small>(${esc(tr('fra kalenderen'))})</small>` : ''}</button>`;
  }
  // Helhetlig vurdering: fem områder som avgjør prestasjon over tid.
  const HOLI_IC = { hverdag: 'moon', trening: 'strength', forb: 'bag', konk: 'target', rest: 'sleep' };
  function holiHtml(r) {
    let list;
    try { let need = null; try { need = Food.need(); } catch (e) { need = null; } list = PC.holistic(state, today(), { ws: r, need, events: state.events || [] }); } catch (e) { return ''; }
    const lab = { ok: 'Bra', warn: 'Se på', info: 'Info' };
    const items = list.map((a) => `<details class="holi-a s-${a.status}"${a.status === 'warn' ? ' open' : ''}>
        <summary><span class="holi-ic" aria-hidden="true">${glyph(HOLI_IC[a.key])}</span><span class="holi-t"><b>${esc(tr(a.label))}</b><small>${esc(tr(a.focus))}</small></span>
          <span class="holi-st">${esc(tr(lab[a.status]))}</span><span class="chev" aria-hidden="true">›</span></summary>
        <ul>${a.lines.map((l) => `<li class="${l.warn ? 'warn' : l.ok ? 'ok' : l.check ? 'chk' : ''}"><i aria-hidden="true"></i><span>${esc(tr(l.text))}</span></li>`).join('')}</ul>
        <p class="holi-pit"><b>${esc(tr('Vanlig fallgruve'))}</b>: ${esc(tr(a.pitfall))}</p></details>`).join('');
    const warn = list.filter((a) => a.status === 'warn').length;
    return `<section class="card holi">
        <div class="holi-head"><h3>${esc(tr('Helhetlig vurdering'))}</h3><span class="pill${warn ? ' warn' : ' ok'}">${warn ? `${warn} ${esc(tr(warn === 1 ? 'område å se på' : 'områder å se på'))}` : esc(tr('Alt ser bra ut'))}</span></div>
        <p class="small muted">${esc(tr('Prestasjon handler om mer enn trening. Hverdagsliv, forberedelser, konkurranse og restitusjon teller like mye.'))}</p>
        ${items}</section>`;
  }
  // Forebygging denne uka (#36): områdene fra kartleggingen (tidligere skader og svake områder) og hvor mange økter
  // som har dem. Målet er to økter per område. own = brukerens egen visning (kan endre områdene).
  function prehabCardHtml(r, own) {
    const L = (r.prehab || []).filter((f) => f.k !== 'hjerte');
    if (!L.length) {
      if (!own || isFollower()) return '';
      return `<button type="button" class="card tap ws-ph ws-ph-cta" data-action="kart-fokus"><span class="ws-ph-ic" aria-hidden="true">${glyph('shield')}</span>
        <span><b>${esc(tr('Har du hatt skader eller svake områder?'))}</b><small>${esc(tr('Velg dem, så legger uka inn 10 minutter forebygging på to økter per område.'))}</small></span><span class="chev">›</span></button>`;
    }
    const rows = L.map((f) => `<li class="${f.n >= 2 ? 'ok' : f.n ? 'half' : 'none'}"><span class="ws-ph-n" aria-label="${f.n} ${esc(tr('av'))} 2">${[0, 1].map((i) => `<i class="${i < f.n ? 'on' : ''}"></i>`).join('')}</span>
      <span class="ws-ph-t"><b>${esc(tr(f.name))}</b><small>${esc(tr(PC.FOCUS_KIND[f.kind]))}</small></span></li>`).join('');
    const miss = L.filter((f) => f.n < 2).length;
    return `<section class="card ws-ph"><div class="ws-ph-h"><span class="ws-ph-ic" aria-hidden="true">${glyph('shield')}</span><b>${esc(tr('Forebygging denne uka'))}</b>
      ${own && !isFollower() ? `<button type="button" class="linkbtn" data-action="kart-fokus">${esc(tr('Endre'))}</button>` : ''}</div>
      <ul class="ws-ph-l">${rows}</ul>
      <p class="tiny muted">${esc(tr(miss ? (r.mode === 'plan' ? 'For få økter i planen til to per område. Legg til en kort økt, eller gjør forebyggingen hjemme.' : 'For få økter til to per område denne uka.') : '10 minutter etter øktene. Trykk på en dag for å se hva du skal gjøre.'))}</p></section>`;
  }
  function viewUkestruktur() {
    const mon = wsMonday();
    const cur = weekStartOf(today());
    const r = wsCompute(mon);
    const end = PC.addDays(mon, 6);
    const range = `${shortDate(mon, { day: 'numeric', month: 'short' })} – ${shortDate(end, { day: 'numeric', month: 'short' })}`;
    const pm = r.mode === 'plan';
    const srcTxt = pm ? 'Viser planen' : { normal: 'Din normale uke', mal: `${tr('Mal')}: ${r.src.name}`, egen: 'Tilpasset denne uka', standard: 'Standardforslag' }[r.src.kind];
    const nav = `<div class="ws-nav">
      <button type="button" class="iconbtn" data-action="ws-week" data-id="-1" aria-label="${esc(tr('Forrige uke'))}">${glyph('left')}</button>
      <div class="ws-nav-t"><b>${esc(tr('Uke'))} ${wsWeekNo(mon)}</b><small>${esc(range)}</small></div>
      <button type="button" class="iconbtn" data-action="ws-week" data-id="1" aria-label="${esc(tr('Neste uke'))}">${glyph('right')}</button></div>
      <div class="ws-src"><button type="button" class="pill ev-pill" data-sub="kalender">${glyph('calendar')} ${esc(tr('Kalender'))}</button><span class="pill${r.src.kind === 'standard' && !pm ? '' : ' ok'}">${esc(tr(srcTxt))}</span>${wsPhasePill(r)}${mon !== cur ? `<button type="button" class="pill" data-action="ws-week" data-id="0">${esc(tr('Til denne uka'))}</button>` : ''}</div>`;
    const done = pm ? r.days.reduce((n, d) => n + d.items.filter((x) => x.done).length, 0) : 0;
    const prec = pm ? `<section class="ws-prec ws-planmode"><span class="ws-pm-ic" aria-hidden="true">${glyph('calendar')}</span>
      <span><b>${esc(tr('Uka følger planen din'))}</b>
      <small>${r.planned} ${esc(tr(r.planned === 1 ? 'økt i planen' : 'økter i planen'))}${done ? `, ${done} ${esc(tr('gjennomført'))}` : ''}. ${esc(tr('Søvn, skole og måltider kommer fra normal uke.'))}</small></span>
      <button type="button" class="pill" data-action="ws-open-plan">${esc(tr('Åpne Plan'))}</button></section>`
      : `<section class="ws-prec">
      <span class="ws-prec-bars" aria-hidden="true">${[0, 1, 2, 3].map((i) => `<i class="${i < r.weeksLogged ? 'on' : ''}"></i>`).join('')}</span>
      <span><b>${esc(tr(r.weeksLogged >= 4 ? 'Bygget på treningsloggen din' : 'Et forslag ut fra kartlegging og mål'))}</b>
      <small>${esc(tr(r.weeksLogged >= 4 ? 'Forslaget følger det du faktisk har trent de siste fire ukene.' : 'Logg treningen i fire uker, så blir forslaget mest presist.'))} ${r.weeksLogged} ${esc(tr('av 4 uker'))}.</small></span></section>`;
    const setupCta = state.normalWeek ? '' : `<button type="button" class="card tap ws-cta" data-open-sheet="ws-setup">
      <span class="ws-cta-ic" aria-hidden="true">${glyph('week')}</span>
      <span><b>${esc(tr('Lag din normale uke'))}</b><small>${esc(tr('Fortell når du har skole eller jobb, og når du står opp og legger deg. Tar ett minutt.'))}</small></span><span class="chev">›</span></button>`;
    const stat = (v, l, warn) => `<div class="ws-stat${warn ? ' warn' : ''}"><b>${v}</b><span>${esc(tr(l))}</span></div>`;
    const stats = `<div class="ws-stats">${stat(`${fmt(r.avgSleep, 1)} ${esc(tr('t'))}`, `${tr('søvn, mål')} ${fmt(r.need.target, 1)}`, r.avgSleep < r.need.min)}
      ${stat(r.sessions, 'økter')}${stat(r.hard, 'harde')}${stat(r.days.filter((d) => d.load === 'hvile').length, 'hviledager')}</div>`;
    const axis = `<div class="ws-axis" aria-hidden="true"><span></span><span class="ws-ticks">${[6, 9, 12, 15, 18, 21].map((h) => `<i style="left:${wsPct(String(h).padStart(2, '0') + ':00')}%">${String(h).padStart(2, '0')}</i>`).join('')}</span><span></span></div>`;
    // Raden: trykk på dagen for å se og endre tidene, trykk på merket for å velge hvor hard dagen skal være.
    const rows = r.days.map((d, i) => `<div class="ws-row${d.date === today() ? ' today' : ''}" style="--i:${i}">
      <button type="button" class="ws-rb" data-open-sheet="ws-day" data-id="${i}"><span class="ws-dn">${esc(tr(WS_DS[i]))}<small>${Number(d.date.slice(8))}.</small></span>
      <span class="ws-mid">${wsTrack(d, d.date === today())}<span class="ws-line">${wsDayLine(d)}</span></span></button>
      ${d.comp ? `<span class="ws-load l-${d.load}">${esc(tr('Kamp'))}</span>`
        : pm ? `<span class="ws-load l-${d.load}">${esc(tr(WS_LOAD[d.load]))}</span>`
        : `<button type="button" class="ws-load l-${d.load}${d.set ? ' set' : ''}" data-open-sheet="ws-load" data-id="${i}" aria-label="${esc(tr(WS_DAYN[i]))}: ${esc(tr(WS_LOAD[d.load]))}. ${esc(tr('Endre'))}">${esc(tr(d.phase === 'taper' && d.load !== 'hvile' && !d.set ? 'Ned' : WS_LOAD[d.load]))}${glyph('down')}</button>`}</div>`).join('');
    const editBar = pm ? `<div class="ws-edit"><span>${esc(tr('Øktene kommer fra planen'))}<small>${esc(tr('Endre øktene i Plan. Trykk på en dag for å se hele dagen.'))}</small></span></div>`
      : `<div class="ws-edit"><span>${esc(tr(r.own ? 'Du har valgt dagene selv' : 'Forslag fra appen'))}<small>${esc(tr('Trykk på Hard, Middels, Rolig eller Hvile for å endre en dag.'))}</small></span>
      ${r.own ? `<button type="button" class="pill" data-action="ws-auto">${esc(tr('Tilbake til forslaget'))}</button>` : ''}</div>`;
    const legend = [['sleep', 'Søvn', 'moon'], ['k-skole', 'Skole/jobb', 'book'], ['k-reise', 'Reise', 'car'], ['k-hendelse', 'Hendelse', 'party'], ['k-trening', 'Trening', 'strength'], ['meal', 'Måltid', 'food']]
      .map(([c, l]) => `<span class="ws-lg"><i class="${c}"></i>${esc(tr(l))}</span>`).join('');
    const tips = r.tips.map((x) => `<li class="pat-row${x.warn ? ' warn' : ''}"><span class="pat-ic" aria-hidden="true">${glyph(x.key === 'sleep' ? 'moon' : x.warn ? 'alert' : 'bulb')}</span>
      <span class="pat-tx"><b>${esc(tr(x.text))}</b><small>${esc(tr(x.tip))}</small></span></li>`).join('');
    const tpls = state.weekTemplates || [];
    return `${subHead('Ukestruktur')}
      ${nav}
      ${setupCta}
      ${evFocusHtml(r)}
      ${prec}
      ${stats}
      ${prehabCardHtml(r, true)}
      <section class="card ws-board">${editBar}${axis}${rows}<div class="ws-legend">${legend}</div>
        <p class="tiny muted ws-hint">${esc(tr('Trykk på en dag for å se hele dagen og endre tidene.'))}</p></section>
      ${tips ? `<ul class="pat-list ws-tips">${tips}</ul>` : ''}
      ${holiHtml(r)}
      <button type="button" class="btn block${pm ? ' ghost' : ''}" data-action="ws-plan">${glyph('calendar')} ${esc(tr(pm ? 'Legg inn appens forslag' : 'Legg øktene inn i planen'))}</button>
      <div class="ws-acts">
        <button type="button" class="btn ghost" data-open-sheet="ws-save">${esc(tr('Lagre som mal'))}</button>
        <button type="button" class="btn ghost" data-open-sheet="ws-apply">${esc(tr(tpls.length ? 'Bruk en mal' : 'Bruk på flere uker'))}</button></div>
      <div class="ws-links">
        <button type="button" class="back small" data-open-sheet="ws-setup">${esc(tr(state.normalWeek ? 'Endre normal uke' : 'Lag normal uke'))} ›</button>
        ${r.src.kind === 'egen' || r.src.kind === 'mal' ? `<button type="button" class="back small" data-action="ws-reset">${esc(tr('Tilbake til normal uke'))}</button>` : ''}</div>
      <p class="tiny muted ws-note">${esc(tr('Søvnbehov for din alder'))}: ${esc(tr(r.need.src))}. ${esc(tr(pm ? 'Uker uten plan viser et forslag fra appen.' : 'Ukestrukturen er et forslag. Du bestemmer selv.'))}</p>
      ${cnsCardHtml()}
      ${adviceCardHtml()}`;
  }

  // ---------- Ark: én dag ----------
  function wsDayAgenda(d) {
    const ev = [];
    ev.push({ at: d.wake, ic: 'sun', t: 'Stå opp', c: 'sleep' });
    for (const b of d.blocks) if (b.kind !== 'trening') ev.push({ at: b.from, to: b.to, ic: WS_IC[b.kind], t: b.title || PC.WS_KINDS[b.kind].label, c: 'k-' + b.kind });
    for (const x of d.items) ev.push({ at: x.from, to: x.to, ic: 'strength', t: x.title, c: 'k-trening', sub: x.plan ? `${tr(x.done ? 'Gjennomført' : 'Fra planen')} · ${tr(WS_LOAD[x.intensity])}${x.timed ? '' : ` · ${tr('uten fast tid')}`}`
      : x.fixed && !x.own ? 'Fast trening' : `${WS_LOAD[x.intensity]}${x.rpe ? ` · RPE ${x.rpe}` : ''}`,
      more: x.plan && x.prehab ? [x.details, `${prehabLine(x.prehab)}. ${x.prehab.map((f) => `${tr(f.name)}: ${tr(f.short || f.tip)}`).join(' ')}`].filter(Boolean).join(' · ') : x.details });
    for (const m of d.meals) ev.push({ at: m.at, ic: 'food', t: m.label, c: 'meal' + (m.kind !== 'main' ? ' x' : '') });
    ev.push({ at: d.bed, ic: 'moon', t: 'Legg deg', c: 'sleep', sub: d.lateBy ? `${tr('Tidligere er bedre')}: ${d.bedGoal}` : '' });
    const key = (x) => { const n = wsM(x.at); return x.t === 'Legg deg' && n < 300 ? n + 1440 : n; };
    ev.sort((a, b) => key(a) - key(b));
    return `<ol class="ws-ag">${ev.map((x) => `<li class="${x.c}"><time>${esc(x.at)}${x.to ? `<small>${esc(x.to)}</small>` : ''}</time><span class="ws-ag-ic" aria-hidden="true">${glyph(x.ic)}</span>
      <span class="ws-ag-t"><b>${esc(tr(x.t))}</b>${x.sub ? `<small>${esc(tr(x.sub))}</small>` : ''}${x.more ? `<small class="muted">${esc(tr(x.more))}</small>` : ''}</span></li>`).join('')}</ol>`;
  }

  function wsTime(path, val, label) {
    return `<label class="ws-time"><span>${esc(tr(label))}</span><input type="time" step="900" value="${esc(val || '')}" data-ws-time="${esc(path)}"></label>`;
  }

  function wsDayBody() {
    const e = WS.edit;
    const i = e.i;
    const r = wsCompute(wsMonday(), e.days);
    const d = r.days[i];
    const src = e.days[i];
    const ses = src.blocks.map((b, k) => [b, k]).filter(([b]) => b.kind === 'trening').sort((x, y) => wsM(x[0].from) - wsM(y[0].from)).map(([b, k]) => `<div class="ws-blk ws-ses k-trening"><span class="ws-blk-ic" aria-hidden="true">${glyph('strength')}</span>
        <span class="ws-blk-main"><input type="text" maxlength="40" placeholder="${esc(tr('Navn på økta'))}" value="${esc(tr(b.title || ''))}" data-ws-text="${k}" aria-label="${esc(tr('Navn'))}">
        <span class="ws-blk-t">${wsTime(`b.${k}.from`, b.from, 'Fra')}${wsTime(`b.${k}.to`, b.to, 'Til')}</span>
        <span class="ws-ints">${[['lett', 'Rolig'], ['moderat', 'Middels'], ['hard', 'Hard']].map(([v, l]) => `<button type="button" class="ws-int l-${v}${(b.int || 'moderat') === v ? ' on' : ''}" data-action="ws-int" data-id="${k}" data-v="${v}">${esc(tr(l))}</button>`).join('')}</span></span>
        <button type="button" class="gl-x" data-action="ws-del" data-id="${k}" aria-label="${esc(tr('Fjern økta'))}">×</button></div>`).join('');
    const blocks = src.blocks.map((b, k) => b.kind === 'trening' ? '' : `<div class="ws-blk k-${b.kind}"><span class="ws-blk-ic" aria-hidden="true">${glyph(WS_IC[b.kind])}</span>
        <span class="ws-blk-main"><input type="text" maxlength="40" placeholder="${esc(tr(PC.WS_KINDS[b.kind].label))}" value="${esc(b.title || '')}" data-ws-text="${k}" aria-label="${esc(tr('Navn'))}">
        <span class="ws-blk-t">${wsTime(`b.${k}.from`, b.from, 'Fra')}${wsTime(`b.${k}.to`, b.to, 'Til')}</span>
        ${b.kind === 'hendelse' && !b.title ? `<span class="ws-sugg">${PC.WS_EVENTS.map((x) => `<button type="button" class="idea" data-action="ws-title" data-id="${k}" data-v="${esc(x)}">${esc(tr(x))}</button>`).join('')}</span>` : ''}</span>
        <button type="button" class="gl-x" data-action="ws-del" data-id="${k}" aria-label="${esc(tr('Fjern'))}">×</button></div>`).join('');
    const add = Object.keys(PC.WS_KINDS).filter((k) => k !== 'trening').map((k) => `<button type="button" class="ws-add k-${k}" data-action="ws-add" data-id="${k}">${glyph(WS_IC[k])}<span>${esc(tr(PC.WS_KINDS[k].label))}</span></button>`).join('');
    return `<div class="ws-day-sum"><span class="ws-load l-${d.load}">${esc(tr(WS_LOAD[d.load]))}</span>
        <span>${glyph('moon')} ${fmt(d.sleepH, 1)} ${esc(tr('t søvn natta før'))}</span></div>
      ${wsDayAgenda(d)}
      ${d.prep ? `<div class="ws-prep"><b>${esc(tr(d.phase === 'etter' ? 'Etter konkurransen' : d.phase === 'konk' ? 'På konkurransedagen' : 'Dagen før'))}</b><ul>${d.prep.map((x) => `<li>${esc(tr(x))}</li>`).join('')}</ul></div>` : ''}
      <h4 class="ws-h">${esc(tr('Økter'))}</h4>
      ${d.comp ? `<p class="small muted">${esc(tr('Konkurransedag. Endre den i kalenderen.'))}</p>` : r.mode === 'plan' ? `<p class="small muted">${esc(tr('Uka følger planen, så øktene endres i Plan.'))}</p>
      <button type="button" class="btn block ghost" data-action="ws-open-plan">${glyph('calendar')} ${esc(tr('Åpne Plan'))}</button>` : `${ses ? `<div class="ws-blks">${ses}</div>` : `<p class="small muted">${esc(tr('Ingen økter denne dagen.'))}</p>`}
      <button type="button" class="btn block ghost ws-add-s" data-action="ws-add-s">${glyph('strength')} ${esc(tr(ses ? 'Legg til en økt til' : 'Legg til økt'))}</button>`}
      <h4 class="ws-h">${esc(tr('Endre dagen'))}</h4>
      <div class="ws-times">${wsTime('wake', src.wake, 'Står opp')}${wsTime('bed', src.bed, 'Legger meg')}</div>
      ${blocks.trim() ? `<div class="ws-blks">${blocks}</div>` : `<p class="small muted">${esc(tr('Ingenting fast denne dagen.'))}</p>`}
      <p class="nf-q">${esc(tr('Legg til'))}</p>
      <div class="ws-adds">${add}</div>
      <div class="ws-copy"><span class="small muted">${esc(tr('Kopier dagen til'))}</span>
        <button type="button" class="pill" data-action="ws-copy" data-id="hverdag">${esc(tr('Alle hverdager'))}</button>
        <button type="button" class="pill" data-action="ws-copy" data-id="alle">${esc(tr('Hele uka'))}</button></div>
      <button type="button" class="btn block" data-action="ws-day-save" data-id="uke">${esc(tr('Lagre for denne uka'))}</button>
      <button type="button" class="btn block ghost" data-action="ws-day-save" data-id="normal" style="margin-top:8px">${esc(tr('Lagre i normal uke (alle uker)'))}</button>`;
  }

  // ---------- Ark: normal uke ----------
  const WS_OCC = [['skole', 'Skole', '08:15', '15:00'], ['jobb', 'Jobb', '08:00', '16:00'], ['studier', 'Studier', '09:00', '15:00'], ['hjemme', 'Hjemme eller pensjonist', '', ''], ['turnus', 'Turnus', '', '']];
  function wsSetupInit() {
    const nw = state.normalWeek;
    const age = state.athlete.birthYear ? new Date().getFullYear() - Number(state.athlete.birthYear) : null;
    const need = PC.sleepNeed(age);
    const back = (wake) => { const n = (wsM(wake) - need.target * 60 + 1440) % 1440; return `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`; };
    if (nw && nw.setup) return wsClone(nw.setup);
    const occ = age != null && age < 20 ? 'skole' : age != null && age >= 67 ? 'hjemme' : 'jobb';
    const o = WS_OCC.find((x) => x[0] === occ);
    return { occ, from: o[2], to: o[3], travel: 15, wakeW: '07:00', wakeE: '08:30', bedW: back('07:00'), bedE: back('08:30'), trainTime: 'ettermiddag', fixedDays: [], fixedFrom: '18:00', fixedTo: '19:30', fixedName: '' };
  }
  function wsSetupBody() {
    const s = WS.setup;
    const chip = (act, v, l, on) => `<button type="button" class="pk-c${on ? ' on' : ''}" data-action="${act}" data-id="${esc(v)}"><span>${esc(tr(l))}</span></button>`;
    const hasHours = s.occ !== 'hjemme' && s.occ !== 'turnus';
    const first = WS.first ? `<div class="ws-first"><span class="ws-cta-ic" aria-hidden="true">${glyph('week')}</span><span><b>${esc(tr('Hvordan ser en vanlig uke ut for deg?'))}</b>
        <small>${esc(tr('Appen bruker dette til å foreslå når du bør trene, spise og sove. Det er bare et forslag. Logg treningen i fire uker, så blir det mest presist.'))}</small></span></div>` : '';
    return `${first}<p class="muted small" style="margin-top:0">${esc(tr('Svar på det som passer. Appen lager et forslag til hele uka, og du kan endre hver dag etterpå.'))}</p>
      <p class="nf-q">${esc(tr('Hva gjør du på hverdager?'))}</p>
      <div class="pq pk-wrap">${WS_OCC.map(([v, l]) => chip('ws-s-occ', v, l, s.occ === v)).join('')}</div>
      ${hasHours ? `<div class="ws-times">${wsTime('s.from', s.from, 'Fra')}${wsTime('s.to', s.to, 'Til')}</div>
        <p class="nf-q">${esc(tr('Reisetid hver vei'))}</p>
        <div class="pq pk-wrap">${[0, 15, 30, 45, 60].map((m) => chip('ws-s-travel', m, m ? `${m} min` : 'Ingen', Number(s.travel) === m)).join('')}</div>` : s.occ === 'turnus' ? `<p class="small muted">${esc(tr('Med turnus legger du inn vaktene på hver dag etterpå.'))}</p>` : ''}
      <p class="nf-q">${esc(tr('Når står du opp og legger deg?'))}</p>
      <div class="ws-sl"><span>${esc(tr('Hverdager'))}</span>${wsTime('s.wakeW', s.wakeW, 'Står opp')}${wsTime('s.bedW', s.bedW, 'Legger meg')}</div>
      <div class="ws-sl"><span>${esc(tr('Helg'))}</span>${wsTime('s.wakeE', s.wakeE, 'Står opp')}${wsTime('s.bedE', s.bedE, 'Legger meg')}</div>
      <p class="nf-q">${esc(tr('Når passer det best å trene?'))}</p>
      <div class="pq">${[['morgen', 'Morgen'], ['ettermiddag', 'Ettermiddag'], ['kveld', 'Kveld']].map(([v, l]) => chip('ws-s-tt', v, l, s.trainTime === v)).join('')}</div>
      <p class="nf-q">${esc(tr('Har du faste treninger, for eksempel lagtrening?'))} <span class="muted small">${esc(tr('Valgfritt'))}</span></p>
      <div class="ws-dpick">${WS_DS.map((l, i) => `<button type="button" class="ws-dp${s.fixedDays.includes(i) ? ' on' : ''}" data-action="ws-s-day" data-id="${i}">${esc(tr(l))}</button>`).join('')}</div>
      ${s.fixedDays.length ? `<div class="ws-times">${wsTime('s.fixedFrom', s.fixedFrom, 'Fra')}${wsTime('s.fixedTo', s.fixedTo, 'Til')}</div>
        <input class="nf-in" type="text" maxlength="40" placeholder="${esc(tr('Navn, for eksempel Lagtrening'))}" value="${esc(s.fixedName)}" data-ws-sname>` : ''}
      <button type="button" class="btn block nf-go" data-action="ws-s-save">${esc(tr('Lag uka mi'))}</button>
      ${WS.first ? `<button type="button" class="btn block ghost" data-action="ws-s-skip" style="margin-top:8px">${esc(tr('Gjør det senere'))}</button>` : ''}`;
  }
  function wsSetupDays(s) {
    const add = (m, n) => { const x = (wsM(m) + n + 1440) % 1440; return `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; };
    return Array.from({ length: 7 }, (_, i) => {
      const we = i >= 5;
      const blocks = [];
      if (!we && s.occ !== 'hjemme' && s.occ !== 'turnus' && wsM(s.from) != null && wsM(s.to) != null) {
        const kind = s.occ === 'jobb' ? 'jobb' : 'skole';
        const title = s.occ === 'studier' ? 'Studier' : '';
        const tv = Number(s.travel) || 0;
        if (tv) blocks.push({ kind: 'reise', from: add(s.from, -tv), to: s.from, title: '' });
        blocks.push({ kind, from: s.from, to: s.to, title });
        if (tv) blocks.push({ kind: 'reise', from: s.to, to: add(s.to, tv), title: '' });
      }
      if (s.fixedDays.includes(i)) blocks.push({ kind: 'trening', from: s.fixedFrom, to: s.fixedTo, title: s.fixedName || 'Fast trening' });
      // Leggetiden følger morgenen etter: fredag og lørdag har helgetid, søndag hverdagstid.
      return { wake: we ? s.wakeE : s.wakeW, bed: i === 4 || i === 5 ? s.bedE : s.bedW, blocks };
    });
  }

  // ---------- Ark: hvor hard dagen skal være ----------
  function wsLoadBody() {
    const i = WS.loadDay;
    const mon = wsMonday();
    const r = wsCompute(mon);
    const d = r.days[i];
    const cur = d.set || 'auto';
    const opt = (v, l, sub, cls) => `<button type="button" class="ws-lopt${cur === v ? ' on' : ''}" data-action="ws-load-set" data-id="${v}">
      <span class="ws-load l-${cls}">${esc(tr(l))}</span><small>${esc(tr(sub))}</small><i class="ws-lchk" aria-hidden="true">${cur === v ? glyph('ok') : ''}</i></button>`;
    const auto = r.own ? `${tr('Appen velger ut fra resten av uka.')}` : `${tr('Nå')}: ${tr(WS_LOAD[d.load])}. ${tr('Ut fra mål, grunnform og treningsloggen.')}`;
    return `<p class="muted small" style="margin-top:0">${esc(tr('Velg selv hvor hard dagen skal være. Appen finner en økt som passer, og sier fra hvis uka blir for hard eller for lett.'))}</p>
      <div class="ws-lopts">${WS_SETS.map(([v, l, sub]) => opt(v, l, sub, v)).join('')}${opt('auto', 'Forslag', auto, 'auto')}</div>
      <p class="nf-q">${esc(tr('Gjelder'))}</p>
      <div class="pq">${[['uke', 'Bare denne uka'], ['normal', 'Alle uker']].map(([v, l]) => `<button type="button" class="pk-c${WS.scope === v ? ' on' : ''}" data-action="ws-scope" data-id="${v}"><span>${esc(tr(l))}</span></button>`).join('')}</div>`;
  }

  // ---------- Ark: legg uka inn i planen ----------
  // Planen for en uke, uansett hvilken uke Plan-siden viser.
  async function wsPlanWeek(mon) {
    const to = PC.addDays(mon, 6);
    if (Plan.local()) return (state.plan || []).filter((x) => x.date >= mon && x.date <= to);
    const r = await api('GET', `/api/plan?from=${mon}&to=${to}`);
    return r.items || [];
  }
  // Hva hvert valg gjør: erstatt (fjern øktene som ligger der), legg sammen (alt nytt, uten like dubletter)
  // eller bare dager uten økter.
  function wsPlanSplit(mode) {
    const P = WS.plan;
    const same = new Set(P.ex.map((x) => `${x.date}|${x.title}`));
    const busy = new Set(P.ex.map((x) => x.date));
    if (mode === 'erstatt') return { add: P.items, del: P.ex };
    if (mode === 'tomme') return { add: P.items.filter((x) => !busy.has(x.date)), del: [] };
    return { add: P.items.filter((x) => !same.has(`${x.date}|${x.title}`)), del: [] };
  }
  function wsPlanBody() {
    const P = WS.plan;
    const n = (k, one, many) => `${k} ${tr(k === 1 ? one : many)}`;
    const days = new Set(P.ex.map((x) => x.date)).size;
    const opt = (mode, l, sub) => {
      const s = wsPlanSplit(mode);
      const what = [s.del.length ? `${tr('fjerner')} ${n(s.del.length, 'økt', 'økter')}` : '', `${tr('legger inn')} ${n(s.add.length, 'økt', 'økter')}`].filter(Boolean).join(', ');
      return `<button type="button" class="ws-lopt ws-popt" data-action="ws-plan-go" data-id="${mode}" ${s.add.length || s.del.length ? '' : 'disabled'}>
        <span><b>${esc(tr(l))}</b><small>${esc(tr(sub))}</small><em>${esc(what.charAt(0).toUpperCase() + what.slice(1))}</em></span><i class="ws-lchk" aria-hidden="true">›</i></button>`;
    };
    return `<p class="muted small" style="margin-top:0">${esc(`${tr('Planen har allerede')} ${n(P.ex.length, 'økt', 'økter')} ${tr('på')} ${n(days, 'dag', 'dager')} ${tr('denne uka. Hva vil du gjøre?')}`)}</p>
      <div class="ws-lopts">
        ${opt('erstatt', 'Erstatt planen', 'Øktene som ligger der nå, fjernes. Avkryssede økter og andre punkter blir stående.')}
        ${opt('sammen', 'Legg sammen', 'Begge blir liggende. Like økter samme dag legges ikke inn to ganger.')}
        ${opt('tomme', 'Bare dager uten plan', 'Legger bare inn økter på dager som ikke har noen økt fra før.')}
      </div>`;
  }
  async function wsPlanGo(mode) {
    const P = WS.plan;
    if (!P) return;
    const s = wsPlanSplit(mode);
    if (!s.add.length && !s.del.length) { toast(tr('Øktene ligger allerede i planen')); return; }
    try {
      let gone = 0;
      for (const x of s.del) {
        if (Plan.local()) state.plan = (state.plan || []).filter((y) => y.id !== x.id);
        else await api('DELETE', `/api/plan/${x.id}`);
        gone++;
      }
      if (gone && Plan.local()) touch();
      if (s.add.length) await Plan.add(s.add);
      WS.plan = null;
      Plan.week = P.mon; Plan.loadedKey = null;
      const msg = `${s.add.length} ${tr(s.add.length === 1 ? 'økt lagt inn i planen' : 'økter lagt inn i planen')}`;
      toast(gone ? `${msg}, ${gone} ${tr('fjernet')}` : msg);
      tab = 'plan'; sub = null; render(); window.scrollTo(0, 0);
    } catch (e) { Plan.loadedKey = null; toast(e.message || tr('Fikk ikke lagt inn øktene'), true); }
  }

  // ---------- Ark: maler ----------
  function wsSaveBody() {
    const ideas = ['Skoleuke', 'Jobbuke', 'Ferieuke', 'Eksamensuke', 'Reiseuke', 'Konkurranseuke'];
    return `<p class="muted small" style="margin-top:0">${esc(tr('Lagre uka slik den ser ut nå, så kan du bruke den igjen på andre uker.'))}</p>
      <input class="nf-big" type="text" maxlength="40" placeholder="${esc(tr('Navn på malen'))}" data-ws-tname autocomplete="off">
      <div class="nf-ideas">${ideas.map((x) => `<button type="button" class="idea" data-action="ws-tname" data-v="${esc(tr(x))}">${esc(tr(x))}</button>`).join('')}</div>
      <button type="button" class="btn block nf-go" data-action="ws-t-save">${esc(tr('Lagre mal'))}</button>`;
  }
  function wsApplyBody() {
    const tpls = state.weekTemplates || [];
    const list = [{ id: 'normal', name: tr('Normal uke'), sub: tr('Uka du har satt opp som vanlig') }, { id: 'denne', name: tr('Denne uka slik den er nå'), sub: tr('Kopier uka du ser på') }]
      .concat(tpls.map((x) => ({ id: x.id, name: x.name, sub: `${tr('Lagret')} ${shortDate(x.at || today())}`, del: true })));
    const sel = WS.tplPick || (tpls[0] ? tpls[0].id : 'denne');
    const ranges = [['denne', 'Uka du ser på'], ['neste', 'Uka etter'], ['4', 'De neste 4 ukene'], ['8', 'De neste 8 ukene']];
    return `<p class="nf-q" style="margin-top:0">${esc(tr('Hvilken uke vil du bruke?'))}</p>
      <div class="ws-tpls">${list.map((x) => `<div class="ws-tpl${sel === x.id ? ' on' : ''}"><button type="button" class="ws-tpl-b" data-action="ws-tpl" data-id="${esc(x.id)}">
        <span class="ws-tpl-ic" aria-hidden="true">${glyph(x.id === 'normal' ? 'week' : 'calendar')}</span><span><b>${esc(x.name)}</b><small>${esc(x.sub)}</small></span></button>
        ${x.del ? `<button type="button" class="gl-x" data-action="ws-t-del" data-id="${esc(x.id)}" aria-label="${esc(tr('Slett mal'))}">×</button>` : ''}</div>`).join('')}</div>
      <p class="nf-q">${esc(tr('Hvor vil du bruke den?'))}</p>
      <div class="pq pk-wrap">${ranges.map(([v, l]) => `<button type="button" class="pk-c${WS.range === v ? ' on' : ''}" data-action="ws-range" data-id="${v}"><span>${esc(tr(l))}</span></button>`).join('')}</div>
      <button type="button" class="btn block nf-go" data-action="ws-apply">${esc(tr('Bruk'))}</button>`;
  }

  // Arkene får innholdet sitt herfra. Endringer tegner bare innholdet på nytt, ikke hele arket.
  function wsSheet(kind, extra) {
    if (kind.startsWith('ev-')) return evSheet(kind, extra);
    if (kind === 'ws-day') {
      const i = Number(extra) || 0;
      const mon = wsMonday();
      const s = wsSource(mon);
      const days = wsClone(s.days || wsDefaults());
      // Øktene appen har foreslått blir vanlige økter i utkastet, så de kan endres, fjernes eller få selskap av flere.
      const before = wsCompute(mon, days);
      const d = before.days[i];
      const day = days[i];
      if (!d.comp) {
        day.blocks = day.blocks || [];
        if (day.set === 'hvile') day.blocks = day.blocks.filter((b) => b.kind !== 'trening');
        else {
          for (const b of day.blocks) if (b.kind === 'trening' && !b.int) { const x = d.items.find((y) => y.fixed && y.from === b.from); b.int = x ? x.intensity : 'moderat'; }
          for (const x of d.items) if (!x.fixed) day.blocks.push({ kind: 'trening', from: x.from, to: x.to, title: x.title, int: x.intensity, details: x.details || '', sessionType: x.sessionType || null, auto: true });
          delete day.set;
        }
      }
      WS.edit = { i, days, before };
      return [`${tr(WS_DAYN[i])} ${shortDate(PC.addDays(mon, i), { day: 'numeric', month: 'short' })}`, `<div id="ws-sheet">${wsDayBody()}</div>`];
    }
    if (kind === 'ws-setup') { WS.setup = wsSetupInit(); WS.first = extra === 'first'; return [tr(WS.first ? 'Lag din normale uke' : 'Din normale uke'), `<div id="ws-sheet">${wsSetupBody()}</div>`]; }
    if (kind === 'ws-load') {
      const i = Number(extra) || 0;
      WS.loadDay = i;
      return [`${tr(WS_DAYN[i])} ${shortDate(PC.addDays(wsMonday(), i), { day: 'numeric', month: 'short' })}`, `<div id="ws-sheet">${wsLoadBody()}</div>`];
    }
    if (kind === 'ws-plan') return [tr('Legg øktene inn i planen'), `<div id="ws-sheet">${wsPlanBody()}</div>`];
    if (kind === 'ws-save') return [tr('Lagre som mal'), `<div id="ws-sheet">${wsSaveBody()}</div>`];
    if (kind === 'ws-apply') { WS.tplPick = null; return [tr('Bruk på flere uker'), `<div id="ws-sheet">${wsApplyBody()}</div>`]; }
    return null;
  }
  function wsPaint(fn) {
    const el = $('#ws-sheet');
    if (!el) return;
    const sh = el.closest('.sheet');
    const y = sh ? sh.scrollTop : 0;
    el.innerHTML = fn();
    if (sh) sh.scrollTop = y;
  }

  function wsSaveWeek(mon, days, name) {
    state.weekPlans = Object.assign({}, state.weekPlans || {});
    state.weekPlans[mon] = { days: wsClone(days), name: name || '' };
    // Hold lista kort: uker som er mer enn åtte uker gamle forsvinner.
    const old = PC.addDays(weekStartOf(today()), -56);
    for (const k of Object.keys(state.weekPlans)) if (k < old) delete state.weekPlans[k];
  }

  async function wsAct(action, id, btn) {
    if (action.startsWith('ev-')) { evAct(action, id, btn); return; }
    const mon = wsMonday();
    if (action === 'ws-week') {
      WS.week = id === '0' ? null : PC.addDays(mon, 7 * Number(id));
      if (WS.week === weekStartOf(today())) WS.week = null;
      render(); return;
    }
    if (action === 'ws-phase') {
      if (tab === 'plan') tab = 'innsjekk'; sub = 'plan'; render();
      setTimeout(() => { const el = $('#phase-sec'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
      return;
    }
    if (action === 'ws-scope') { WS.scope = id; wsPaint(wsLoadBody); return; }
    if (action === 'ws-load-set') {
      const i = WS.loadDay;
      const src = wsSource(mon);
      const r = wsCompute(mon);
      const days = wsClone(src.days || wsDefaults());
      // Første gang en dag endres, låses resten av uka slik den er nå, så ingen økter flytter seg av seg selv.
      if (!days.some((d) => d && d.set)) r.days.forEach((d, k) => { if (!d.comp && days[k]) days[k].set = d.load; });
      if (id === 'auto') delete days[i].set; else days[i].set = id;
      if (WS.scope === 'normal') {
        state.normalWeek = Object.assign({}, state.normalWeek || {}, { days, at: Date.now() });
        if (state.weekPlans && state.weekPlans[mon]) { state.weekPlans = Object.assign({}, state.weekPlans); delete state.weekPlans[mon]; }
      } else wsSaveWeek(mon, days, src.kind === 'mal' ? src.name : '');
      touch(); closeSheet(); render();
      const lab = id === 'auto' ? tr('Forslag') : tr(WS_LOAD[id]);
      toast(`${tr(WS_DAYN[i])}: ${lab}${WS.scope === 'normal' ? ` · ${tr('alle uker')}` : ''}`);
      return;
    }
    if (action === 'ws-auto') {
      // Øktene appen foreslo går tilbake til forslaget. Økter du har lagt inn selv blir stående som faste økter.
      const strip = (o) => (o && Array.isArray(o.days) ? Object.assign({}, o, { days: o.days.map((d) => {
        const x = Object.assign({}, d); delete x.set;
        x.blocks = (x.blocks || []).filter((b) => !b.auto).map((b) => { const y = Object.assign({}, b); delete y.int; return y; });
        return x; }) }) : o);
      if (state.weekPlans && state.weekPlans[mon]) state.weekPlans = Object.assign({}, state.weekPlans, { [mon]: strip(state.weekPlans[mon]) });
      else if (state.normalWeek) state.normalWeek = strip(state.normalWeek);
      touch(); toast(tr('Uka følger forslaget igjen')); render(); return;
    }
    if (action === 'ws-reset') {
      if (state.weekPlans) { state.weekPlans = Object.assign({}, state.weekPlans); delete state.weekPlans[mon]; }
      touch(); toast(tr('Uka følger normal uke igjen')); render(); return;
    }
    if (action === 'ws-open-plan') { tab = 'plan'; sub = null; Plan.week = mon; Plan.loadedKey = null; render(); window.scrollTo(0, 0); return; }
    if (action === 'ws-plan') {
      const r = wsCompute(mon, null, { noPlan: true });
      const t = today();
      const items = [];
      r.days.forEach((d) => {
        for (const x of d.items) {
          if ((x.fixed && !x.own) || d.date < t) continue;
          items.push({ date: d.date, kind: 'trening', time: x.from, title: tr(x.title), details: tr(x.details || ''), minutes: x.minutes || null, rpe: x.rpe || null, sessionType: x.sessionType || null });
        }
      });
      if (!items.length) { toast(tr('Ingen økter å legge inn fra i dag og ut uka')); return; }
      // Det som alt ligger i planen den uka (bare treningsøkter fra i dag, ikke avkryssede).
      let have;
      try { have = await wsPlanWeek(mon); } catch (e) { toast(e.message || tr('Fikk ikke hentet planen'), true); return; }
      const ex = have.filter((x) => x.kind === 'trening' && x.date >= t && !x.done);
      WS.plan = { mon, items, ex };
      if (!ex.length) { await wsPlanGo('sammen'); return; }
      openSheet('ws-plan');
      return;
    }
    if (action === 'ws-plan-go') { closeSheet(); await wsPlanGo(id); return; }
    // Dagsarket
    const e = WS.edit;
    if (e && action === 'ws-add') {
      const k = PC.WS_KINDS[id];
      e.days[e.i].blocks.push({ kind: id, from: k.from, to: k.to, title: '' });
      wsPaint(wsDayBody); return;
    }
    if (e && action === 'ws-int') { const b = e.days[e.i].blocks[Number(id)]; if (b) b.int = btn.dataset.v; wsPaint(wsDayBody); return; }
    if (e && action === 'ws-add-s') {
      const day = e.days[e.i];
      delete day.set;
      const tb = day.blocks.filter((b) => b.kind === 'trening').sort((x, y) => wsM(x.to) - wsM(y.to));
      const last = tb[tb.length - 1];
      // Neste økt: to timer etter den siste, ellers kl. 18.
      let st = last ? wsM(last.to) + 120 : 18 * 60;
      if (st + 60 > 22 * 60) st = Math.max(wsM(day.wake) + 60, 7 * 60);
      const hm = (n) => String(Math.floor(n / 60) % 24).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
      day.blocks.push({ kind: 'trening', from: hm(st), to: hm(st + 60), title: '', int: 'moderat' });
      wsPaint(wsDayBody);
      setTimeout(() => { const ins = document.querySelectorAll('#ws-sheet .ws-ses input[type=text]'); const el = ins[ins.length - 1]; if (el) el.focus(); }, 30);
      return;
    }
    if (e && action === 'ws-del') {
      const day = e.days[e.i];
      const wasTr = day.blocks[Number(id)] && day.blocks[Number(id)].kind === 'trening';
      day.blocks.splice(Number(id), 1);
      // Fjernes den siste økta, blir dagen hviledag, så appen ikke fyller den igjen.
      if (wasTr && !day.blocks.some((b) => b.kind === 'trening')) day.set = 'hvile';
      wsPaint(wsDayBody); return;
    }
    if (e && action === 'ws-title') { const b = e.days[e.i].blocks[Number(id)]; if (b) b.title = btn.dataset.v; wsPaint(wsDayBody); return; }
    if (e && action === 'ws-copy') {
      const src = e.days[e.i];
      e.days.forEach((d, i) => { if (i !== e.i && (id === 'alle' || i < 5)) e.days[i] = wsClone(src); });
      toast(tr(id === 'alle' ? 'Kopiert til hele uka' : 'Kopiert til alle hverdager'));
      wsPaint(wsDayBody); return;
    }
    if (e && action === 'ws-day-save') {
      for (const d of e.days) for (const b of d.blocks || []) if (b.kind === 'trening' && b.int && !String(b.title || '').trim()) b.title = 'Økt';
      // Resten av uka låses slik den så ut, så ingen økter flytter seg av seg selv når én dag endres.
      if (e.before) e.days.forEach((day, k) => {
        const d0 = e.before.days[k];
        if (k === e.i || !day || !d0 || d0.comp || day.set || (day.blocks || []).some((b) => b.kind === 'trening' && b.int)) return;
        day.blocks = day.blocks || [];
        if (!d0.items.length) { day.set = 'hvile'; return; }
        for (const b of day.blocks) if (b.kind === 'trening') { const x = d0.items.find((y) => y.fixed && y.from === b.from); b.int = x ? x.intensity : 'moderat'; }
        for (const x of d0.items) if (!x.fixed) day.blocks.push({ kind: 'trening', from: x.from, to: x.to, title: x.title, int: x.intensity, details: x.details || '', sessionType: x.sessionType || null, auto: true });
      });
      if (id === 'normal') {
        state.normalWeek = Object.assign({}, state.normalWeek || {}, { days: wsClone(e.days), at: Date.now() });
        if (state.weekPlans && state.weekPlans[mon]) { state.weekPlans = Object.assign({}, state.weekPlans); delete state.weekPlans[mon]; }
        toast(tr('Lagret for alle uker'));
      } else {
        wsSaveWeek(mon, e.days);
        toast(tr('Lagret for denne uka'));
      }
      WS.edit = null; touch(); closeSheet(); render(); return;
    }
    // Normal uke
    const s = WS.setup;
    if (s && action === 'ws-s-occ') { const o = WS_OCC.find((x) => x[0] === id); s.occ = id; if (o && o[2]) { s.from = o[2]; s.to = o[3]; } wsPaint(wsSetupBody); return; }
    if (s && action === 'ws-s-travel') { s.travel = Number(id); wsPaint(wsSetupBody); return; }
    if (s && action === 'ws-s-tt') { s.trainTime = id; wsPaint(wsSetupBody); return; }
    if (s && action === 'ws-s-day') { const n = Number(id); s.fixedDays = s.fixedDays.includes(n) ? s.fixedDays.filter((x) => x !== n) : s.fixedDays.concat(n).sort(); wsPaint(wsSetupBody); return; }
    if (s && action === 'ws-s-skip') { WS.setup = null; WS.first = false; closeSheet(); if (!profileDone()) Kart.open(); else render(); return; }
    if (s && action === 'ws-s-save') {
      state.normalWeek = { days: wsSetupDays(s), trainTime: s.trainTime, setup: wsClone(s), at: Date.now() };
      WS.setup = null; touch(); closeSheet();
      if (WS.first) { WS.first = false; toast(tr('Uka er klar. Logg treningen i fire uker, så blir forslaget mest presist.')); if (!profileDone()) Kart.open(); else render(); return; }
      if ((tab !== 'innsjekk' && tab !== 'plan') || sub !== 'ukestruktur') { tab = 'innsjekk'; sub = 'ukestruktur'; }
      render(); window.scrollTo(0, 0);
      toast(tr('Uka er klar. Logg treningen i fire uker, så blir forslaget mest presist.'));
      return;
    }
    // Maler
    if (action === 'ws-tname') { const inp = $('[data-ws-tname]'); if (inp) inp.value = btn.dataset.v; return; }
    if (action === 'ws-t-save') {
      const inp = $('[data-ws-tname]');
      const name = String(inp && inp.value || '').trim().slice(0, 40);
      if (!name) { toast(tr('Gi malen et navn'), true); return; }
      const days = wsSource(mon).days || wsDefaults();
      state.weekTemplates = (state.weekTemplates || []).filter((x) => x.name !== name).concat({ id: uid(), name, days: wsClone(days), at: today() }).slice(-20);
      touch(); closeSheet(); toast(tr('Malen er lagret')); render(); return;
    }
    if (action === 'ws-tpl') { WS.tplPick = id; wsPaint(wsApplyBody); return; }
    if (action === 'ws-range') { WS.range = id; wsPaint(wsApplyBody); return; }
    if (action === 'ws-t-del') {
      state.weekTemplates = (state.weekTemplates || []).filter((x) => x.id !== id);
      if (WS.tplPick === id) WS.tplPick = null;
      touch(); wsPaint(wsApplyBody); return;
    }
    if (action === 'ws-apply') {
      const tpls = state.weekTemplates || [];
      const pick = WS.tplPick || (tpls[0] ? tpls[0].id : 'denne');
      let days = null, name = '';
      if (pick === 'normal') { if (!state.normalWeek) { toast(tr('Lag en normal uke først'), true); return; } }
      else if (pick === 'denne') days = wsSource(mon).days || wsDefaults();
      else { const tp = tpls.find((x) => x.id === pick); if (!tp) return; days = tp.days; name = tp.name; }
      const weeks = WS.range === 'neste' ? [PC.addDays(mon, 7)] : WS.range === '4' ? [1, 2, 3, 4].map((n) => PC.addDays(mon, 7 * n)) : WS.range === '8' ? [1, 2, 3, 4, 5, 6, 7, 8].map((n) => PC.addDays(mon, 7 * n)) : [mon];
      for (const w of weeks) {
        if (pick === 'normal') { if (state.weekPlans) { state.weekPlans = Object.assign({}, state.weekPlans); delete state.weekPlans[w]; } }
        else wsSaveWeek(w, days, name);
      }
      touch(); closeSheet();
      toast(weeks.length === 1 ? tr('Uka er oppdatert') : `${weeks.length} ${tr('uker er oppdatert')}`);
      render(); return;
    }
  }

  // Klokkeslett og navn skrives rett inn i utkastet, uten å tegne arket på nytt mens man skriver.
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (!el || !el.dataset) return;
    const p = el.dataset.wsTime;
    if (p == null) return;
    const v = el.value;
    if (!/^\d{2}:\d{2}$/.test(v)) return;
    if (p.startsWith('s.') && WS.setup) { WS.setup[p.slice(2)] = v; return; }
    const e = WS.edit;
    if (!e) return;
    const d = e.days[e.i];
    if (p === 'wake' || p === 'bed') d[p] = v;
    else { const [, k, f] = p.split('.'); if (d.blocks[Number(k)]) d.blocks[Number(k)][f] = v; }
    wsPaint(wsDayBody);
  });
  document.addEventListener('input', (ev) => {
    const el = ev.target;
    if (!el || !el.dataset) return;
    if (el.dataset.wsText != null && WS.edit) { const b = WS.edit.days[WS.edit.i].blocks[Number(el.dataset.wsText)]; if (b) b.title = el.value.slice(0, 40); }
    if (el.dataset.wsSname != null && WS.setup) WS.setup.fixedName = el.value.slice(0, 40);
  });

  // ---------- Kalender: konkurranser, kamper og hendelser fremover ----------
  // Uka bygges rundt det som står her: nedtrapping før hovedmål, aktivering dagen før og rolig dag etter.
  const EV_IC = { konkurranse: 'star', kamp: 'users', stevne: 'run', turnering: 'star', test: 'trend', hendelse: 'party', reise: 'plane' };
  const EV_IDEAS = { kamp: ['Seriekamp', 'Treningskamp', 'Cupkamp'], konkurranse: ['Mesterskap', 'Løp', 'Kretsmesterskap'], stevne: ['Stevne', 'Friidrettsstevne', 'Svømmestevne'],
    turnering: ['Turnering', 'Cup'], test: ['Testdag', 'Fysisk test'], hendelse: PC.WS_EVENTS, reise: ['Ferie', 'Jobbreise', 'Treningsleir'] };
  const EVC = { month: null };
  const evList = () => (state.events || []).filter((e) => e && e.date).sort((a, b) => a.date.localeCompare(b.date));
  const evSport = (e) => !!(PC.EV_KINDS[e.kind] && PC.EV_KINDS[e.kind].sport);
  const evEnd = (e) => (e.end && e.end >= e.date ? e.end : e.date);
  const evDays = (d) => PC.daysBetween(today(), d);
  const evWhen = (n) => (n === 0 ? tr('I dag') : n === 1 ? tr('I morgen') : n < 0 ? tr('Ferdig') : `${tr('om')} ${n} ${tr('dager')}`);
  function evNext() { const t = today(); return evList().find((e) => evSport(e) && evEnd(e) >= t) || null; }
  // Fase for en dato, til fargene i kalenderen.
  function evPhaseOn(date) {
    const L = evList();
    if (L.some((e) => evSport(e) && e.date <= date && evEnd(e) >= date)) return 'konk';
    if (L.some((e) => !evSport(e) && e.date <= date && evEnd(e) >= date)) return 'hend';
    const nx = L.find((e) => evSport(e) && e.date > date);
    if (nx && (nx.prio || 'B') === 'A' && PC.daysBetween(date, nx.date) <= 14) return 'taper';
    return '';
  }

  function evCapFoot() {
    const nx = evNext();
    if (!nx) return null;
    const n = evDays(nx.date);
    if (n > 21) return null;
    return n <= 0 ? `<b>${esc(tr('I dag'))}</b><small>${esc(tr(PC.EV_KINDS[nx.kind].label))}</small>` : `<b>${n}</b><small>${esc(tr(n === 1 ? 'dag igjen' : 'dager igjen'))}</small>`;
  }

  function evFocusHtml(r) {
    const f = r && r.focus;
    if (!f || f.days > 56) return '';
    const e = f.ev;
    return `<button type="button" class="card tap ev-focus ph-${f.phase}" data-sub="kalender">
      <span class="ev-count"><b>${f.days <= 0 ? '!' : f.days}</b><small>${esc(tr(f.days <= 0 ? 'i dag' : f.days === 1 ? 'dag' : 'dager'))}</small></span>
      <span class="ev-ft"><b>${esc(e.title || tr(PC.EV_KINDS[e.kind].label))}</b><small>${esc(tr(PC.EV_PHASE[f.phase]))}</small></span><span class="chev">›</span></button>`;
  }

  function viewKalender() {
    const t = today();
    const m0 = EVC.month || t.slice(0, 7) + '-01';
    const first = new Date(m0 + 'T12:00:00');
    const title = first.toLocaleDateString(LOC, { month: 'long', year: 'numeric' });
    const start = weekStartOf(m0);
    const L = evList();
    const cells = [];
    for (let k = 0; k < 42; k++) {
      const d = PC.addDays(start, k);
      if (k >= 35 && d.slice(0, 7) !== m0.slice(0, 7)) break;
      const on = L.filter((e) => e.date <= d && evEnd(e) >= d);
      const ph = evPhaseOn(d);
      const dots = on.slice(0, 3).map((e) => `<i class="ev-dot ${evSport(e) ? 'sp p-' + (e.prio || 'B') : 'k-' + (e.kind === 'reise' ? 'jobbreise' : 'hendelse')}"></i>`).join('');
      cells.push(`<button type="button" class="ev-cell${d.slice(0, 7) !== m0.slice(0, 7) ? ' out' : ''}${d === t ? ' today' : ''}${ph ? ' ph-' + ph : ''}${d < t ? ' past' : ''}" data-action="ev-day" data-id="${d}" aria-label="${esc(shortDate(d, { weekday: 'long', day: 'numeric', month: 'long' }))}${on.length ? ': ' + esc(on.map((e) => e.title || tr(PC.EV_KINDS[e.kind].label)).join(', ')) : ''}">
        <span>${Number(d.slice(8))}</span><span class="ev-dots">${dots}</span></button>`);
    }
    const nx = evNext();
    const hero = nx ? (() => {
      const n = evDays(nx.date);
      const pr = PC.EV_PRIO[nx.prio || 'B'];
      const r = wsCompute(weekStartOf(t));
      const ph = r.focus && r.focus.ev === nx ? r.focus.phase : 'vanlig';
      const pct = nx.prio === 'A' ? Math.max(0, Math.min(1, 1 - n / 56)) : Math.max(0, Math.min(1, 1 - n / 14));
      return `<section class="card ev-hero"><span class="ev-ring" style="--p:${Math.round(pct * 100)}%"><b>${n <= 0 ? '0' : n}</b><small>${esc(tr(n === 1 ? 'dag' : 'dager'))}</small></span>
        <span class="ev-ht"><small class="ev-kicker">${esc(tr('Neste'))} · ${esc(tr(pr.label))}</small><b>${esc(nx.title || tr(PC.EV_KINDS[nx.kind].label))}</b>
        <small>${esc(shortDate(nx.date, { weekday: 'long', day: 'numeric', month: 'long' }))}${nx.time ? ` ${esc(tr('kl.'))} ${esc(nx.time)}` : ''}</small>
        <span class="ev-phase ph-${ph}">${esc(tr(PC.EV_PHASE[ph]))}</span></span></section>`;
    })() : `<section class="card ev-empty"><span class="ws-cta-ic" aria-hidden="true">${glyph('calendar')}</span><span><b>${esc(tr('Har du noe viktig fremover?'))}</b>
        <small>${esc(tr('Legg inn kamper, konkurranser, stevner og hendelser. Appen trapper ned treningen før det viktigste og gjør uka rolig rundt bryllup, reiser og eksamen.'))}</small></span></section>`;
    const up = L.filter((e) => evEnd(e) >= t).slice(0, 12).map((e) => {
      const n = evDays(e.date);
      return `<button type="button" class="ev-row" data-action="ev-edit" data-id="${esc(e.id)}">
        <span class="ev-date"><b>${Number(e.date.slice(8))}</b><small>${esc(shortDate(e.date, { month: 'short' }))}</small></span>
        <span class="ev-ic ${evSport(e) ? 'sp' : 'k-' + (e.kind === 'reise' ? 'jobbreise' : 'hendelse')}" aria-hidden="true">${glyph(EV_IC[e.kind] || 'calendar')}</span>
        <span class="ev-rt"><b>${esc(e.title || tr(PC.EV_KINDS[e.kind].label))}</b><small>${esc(tr(PC.EV_KINDS[e.kind].label))}${evSport(e) ? ` · ${esc(tr(PC.EV_PRIO[e.prio || 'B'].label))}` : ''}${e.end && e.end > e.date ? ` · ${tr('til')} ${esc(shortDate(e.end, { day: 'numeric', month: 'short' }))}` : ''}</small></span>
        <span class="ev-in${n <= 7 ? ' soon' : ''}">${esc(evWhen(n))}</span></button>`;
    }).join('');
    return `${subHead('Kalender')}
      ${hero}
      <button type="button" class="btn block" data-action="ev-new">+ ${esc(tr('Legg til kamp, konkurranse eller hendelse'))}</button>
      <section class="card ev-cal">
        <div class="ws-nav ev-nav"><button type="button" class="iconbtn" data-action="ev-month" data-id="-1" aria-label="${esc(tr('Forrige måned'))}">${glyph('left')}</button>
          <div class="ws-nav-t"><b>${esc(title.charAt(0).toUpperCase() + title.slice(1))}</b>${m0.slice(0, 7) !== t.slice(0, 7) ? `<button type="button" class="back small" data-action="ev-month" data-id="0">${esc(tr('Til i dag'))}</button>` : ''}</div>
          <button type="button" class="iconbtn" data-action="ev-month" data-id="1" aria-label="${esc(tr('Neste måned'))}">${glyph('right')}</button></div>
        <div class="ev-grid">${WS_DS.map((x) => `<span class="ev-wd">${esc(tr(x))}</span>`).join('')}${cells.join('')}</div>
        <div class="ws-legend"><span class="ws-lg"><i class="ev-lg-a"></i>${esc(tr('Hovedmål'))}</span><span class="ws-lg"><i class="ev-lg-b"></i>${esc(tr('Kamp eller konkurranse'))}</span>
          <span class="ws-lg"><i class="k-hendelse"></i>${esc(tr('Hendelse'))}</span><span class="ws-lg"><i class="ev-lg-t"></i>${esc(tr('Nedtrapping'))}</span></div>
        <p class="tiny muted ws-hint">${esc(tr('Trykk på en dag for å legge til eller endre.'))}</p></section>
      ${up ? `<h2>${esc(tr('Kommende'))}</h2><section class="card ev-list">${up}</section>` : ''}
      <details class="card adv-ev ev-how"><summary>${esc(tr('Slik bygger appen uka rundt konkurranser'))}</summary>
        <ul><li>${esc(tr('Hovedmål: to uker med nedtrapping. Mengden går ned med 40–60 prosent, men farten og antall økter holdes.'))}<small>Bosquet mfl. 2007, Med Sci Sports Exerc</small></li>
        <li>${esc(tr('Viktige kamper: et par lettere dager før, ingen harde økter dagen før.'))}</li>
        <li>${esc(tr('Dagen før: kort aktivering med noen raske drag. Dagen etter: rolig restitusjon.'))}</li>
        <li>${esc(tr('Hendelser og lange reiser blir hviledager, og øktene flyttes til dager med plass.'))}</li></ul></details>`;
  }

  // Ark: ny eller endre hendelse.
  function evBody() {
    const e = WS.ev;
    const kinds = Object.keys(PC.EV_KINDS);
    const sp = PC.EV_KINDS[e.kind].sport;
    const quick = [[7, '1 uke'], [14, '2 uker'], [28, '4 uker'], [56, '8 uker']];
    return `<p class="nf-q" style="margin-top:0">${esc(tr('Hva er det?'))}</p>
      <div class="ev-kinds">${kinds.map((k) => `<button type="button" class="ws-add ${PC.EV_KINDS[k].sport ? 'k-trening' : k === 'reise' ? 'k-jobbreise' : 'k-hendelse'}${e.kind === k ? ' on' : ''}" data-action="ev-kind" data-id="${k}">${glyph(EV_IC[k])}<span>${esc(tr(PC.EV_KINDS[k].label))}</span></button>`).join('')}</div>
      <input class="nf-big" type="text" maxlength="40" placeholder="${esc(tr('Navn, for eksempel'))} ${esc(tr((EV_IDEAS[e.kind] || [''])[0]))}" value="${esc(e.title)}" data-ev-f="title" autocomplete="off">
      <div class="nf-ideas">${(EV_IDEAS[e.kind] || []).map((x) => `<button type="button" class="idea" data-action="ev-title" data-v="${esc(tr(x))}">${esc(tr(x))}</button>`).join('')}</div>
      <p class="nf-q">${esc(tr('Når?'))}</p>
      <div class="ws-times"><label class="ws-time"><span>${esc(tr('Dato'))}</span><input type="date" value="${esc(e.date)}" min="${today()}" data-ev-f="date"></label>
        <label class="ws-time"><span>${esc(tr('Klokkeslett (valgfritt)'))}</span><input type="time" step="900" value="${esc(e.time || '')}" data-ev-f="time"></label></div>
      <div class="pq pk-wrap ev-quick">${quick.map(([n, l]) => `<button type="button" class="pk-c" data-action="ev-in" data-id="${n}"><span>${esc(tr('Om'))} ${esc(tr(l))}</span></button>`).join('')}</div>
      <label class="ev-multi"><input type="checkbox" data-ev-f="multi" ${e.multi ? 'checked' : ''}><span>${esc(tr('Varer flere dager'))}</span></label>
      ${e.multi ? `<div class="ws-times"><label class="ws-time"><span>${esc(tr('Siste dag'))}</span><input type="date" value="${esc(e.end || e.date)}" min="${esc(e.date)}" data-ev-f="end"></label></div>` : ''}
      ${sp ? `<p class="nf-q">${esc(tr('Hvor viktig er den?'))}</p>
        <div class="pq pk-col">${Object.entries(PC.EV_PRIO).map(([k, v]) => `<button type="button" class="pk-c${e.prio === k ? ' on' : ''}" data-action="ev-prio" data-id="${k}"><span>${esc(tr(v.label))}<small>${esc(tr(v.sub))}</small></span></button>`).join('')}</div>` : ''}
      <button type="button" class="btn block nf-go" data-action="ev-save">${esc(tr(e.id ? 'Lagre endringer' : 'Legg til'))}</button>
      ${e.id ? `<button type="button" class="btn block ghost" data-action="ev-del" style="margin-top:8px;color:var(--red)">${esc(tr('Slett'))}</button>` : ''}`;
  }
  function evDayBody(date) {
    const on = evList().filter((e) => e.date <= date && evEnd(e) >= date);
    return `${on.map((e) => `<button type="button" class="ev-row" data-action="ev-edit" data-id="${esc(e.id)}">
        <span class="ev-ic ${evSport(e) ? 'sp' : 'k-hendelse'}" aria-hidden="true">${glyph(EV_IC[e.kind] || 'calendar')}</span>
        <span class="ev-rt"><b>${esc(e.title || tr(PC.EV_KINDS[e.kind].label))}</b><small>${esc(tr(PC.EV_KINDS[e.kind].label))}${e.time ? ` · ${esc(e.time)}` : ''}</small></span><span class="chev">›</span></button>`).join('')}
      <button type="button" class="btn block" data-action="ev-new" data-id="${esc(date)}" style="margin-top:12px">+ ${esc(tr('Legg til på denne dagen'))}</button>`;
  }
  function evSheet(kind, extra) {
    if (kind === 'ev-new') {
      const ex = extra && extra.id ? (state.events || []).find((x) => x.id === extra.id) : null;
      WS.ev = ex ? Object.assign({ multi: !!(ex.end && ex.end > ex.date) }, wsClone(ex)) : { kind: (extra && extra.kind) || 'kamp', title: '', date: (extra && extra.date) || PC.addDays(today(), 14), time: '', prio: 'B', multi: false, end: '' };
      return [tr(ex ? 'Endre' : 'Legg til i kalenderen'), `<div id="ws-sheet">${evBody()}</div>`];
    }
    if (kind === 'ev-day') return [shortDate(extra, { weekday: 'long', day: 'numeric', month: 'long' }), `<div id="ws-sheet">${evDayBody(extra)}</div>`];
    return null;
  }

  function evAct(action, id, btn) {
    if (action === 'ev-month') {
      const m = EVC.month || today().slice(0, 7) + '-01';
      if (id === '0') EVC.month = null;
      else { const d = new Date(m + 'T12:00:00'); d.setMonth(d.getMonth() + Number(id)); EVC.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`; }
      render(); return;
    }
    if (action === 'ev-day') {
      const on = evList().filter((e) => e.date <= id && evEnd(e) >= id);
      if (on.length) openSheet('ev-day', id); else if (id >= today()) openSheet('ev-new', { date: id }); else toast(tr('Velg en dag fremover'));
      return;
    }
    if (action === 'ev-new') { openSheet('ev-new', id ? { date: id } : null); return; }
    if (action === 'ev-edit') { openSheet('ev-new', { id }); return; }
    const e = WS.ev;
    if (!e) return;
    if (action === 'ev-kind') { e.kind = id; if (!PC.EV_KINDS[id].sport) e.prio = 'B'; wsPaint(evBody); return; }
    if (action === 'ev-title') { e.title = btn.dataset.v; wsPaint(evBody); return; }
    if (action === 'ev-prio') { e.prio = id; wsPaint(evBody); return; }
    if (action === 'ev-in') { e.date = PC.addDays(today(), Number(id)); if (e.end && e.end < e.date) e.end = e.date; wsPaint(evBody); return; }
    if (action === 'ev-del') {
      state.events = (state.events || []).filter((x) => x.id !== e.id);
      WS.ev = null; touch(); closeSheet(); toast(tr('Slettet')); render(); return;
    }
    if (action === 'ev-save') {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) { toast(tr('Velg en dato'), true); return; }
      const out = { id: e.id || uid(), kind: e.kind, title: String(e.title || '').trim().slice(0, 40), date: e.date, time: /^\d{2}:\d{2}$/.test(e.time || '') ? e.time : '',
        end: e.multi && e.end && e.end > e.date ? e.end : '', prio: PC.EV_KINDS[e.kind].sport ? e.prio || 'B' : '' };
      state.events = (state.events || []).filter((x) => x.id !== out.id).concat(out);
      // Gamle hendelser ryddes bort etter et halvt år.
      const old = PC.addDays(today(), -183);
      state.events = state.events.filter((x) => evEnd(x) >= old).slice(-200);
      WS.ev = null; touch(); closeSheet();
      const n = evDays(out.date);
      toast(PC.EV_KINDS[out.kind].sport && out.prio === 'A' && n > 14 ? tr('Lagt inn. Appen trapper ned treningen de to siste ukene før.') : tr('Lagt inn i kalenderen'));
      render(); return;
    }
  }
  document.addEventListener('change', (ev) => {
    const el = ev.target;
    if (!el || !el.dataset || el.dataset.evF == null || !WS.ev) return;
    const f = el.dataset.evF;
    if (f === 'multi') { WS.ev.multi = el.checked; if (el.checked && !WS.ev.end) WS.ev.end = PC.addDays(WS.ev.date, 1); wsPaint(evBody); return; }
    if (f === 'title') return;
    WS.ev[f] = el.value;
    if (f === 'date' && WS.ev.end && WS.ev.end < el.value) WS.ev.end = el.value;
    if (f === 'date' || f === 'end') wsPaint(evBody);
  });
  document.addEventListener('input', (ev) => { const el = ev.target; if (el && el.dataset && el.dataset.evF === 'title' && WS.ev) WS.ev.title = el.value.slice(0, 40); });
  // ---------- Hopptest med video ----------
  // Måler flytiden mellom avsats og landing i videoen. Hopphøyde = g · t² / 8 (flytidsmetoden).
  // Avsats og landing finnes automatisk ved å følge endringen i bildet rundt føttene; brukeren kan finjustere bilde for bilde.
  const Jump = { url: null, test: 'cmj', fps: 0, slow: 1, frames: null, t0: null, t1: null, roi: null, busy: false, cancel: false,
    open(test) {
      this.reset(); this.test = PC.TESTS[test] ? test : 'cmj';
      let root = $('#jv-root');
      if (!root) { root = document.createElement('div'); root.id = 'jv-root'; document.body.appendChild(root); }
      root.innerHTML = `<div class="sheet-backdrop ex-layer" data-jv-close-backdrop><div class="sheet jv" role="dialog" aria-modal="true" aria-label="${esc(tr('Mål hopp med video'))}">
        <div class="grab"></div><div class="sheet-head"><h3>${esc(tr('Mål hopp med video'))}</h3><button class="iconbtn" data-action="jv-close" aria-label="${esc(tr('Lukk'))}">${glyph('close')}</button></div>
        <div id="jv-body">${this.guideHtml()}</div></div></div>`;
    },
    close() { this.cancel = true; this.reset(); const r = $('#jv-root'); if (r) r.innerHTML = ''; },
    reset() { if (this.url) URL.revokeObjectURL(this.url); this.url = null; this.frames = null; this.t0 = this.t1 = null; this.roi = null; this.fps = 0; this.slow = 1; this.busy = false; },
    guideHtml() {
      const steps = [
        ['Still mobilen stødig', 'På gulvet eller et stativ, 2–3 meter unna. Kameraet i ankelhøyde, helt i ro.'],
        ['Hele føttene i bildet', 'Film fra siden. Gulvet og begge føttene må synes hele tiden, også i lufta.'],
        ['Sakte film gir best presisjon', 'Velg sakte film (120 eller 240 bilder i sekundet) hvis mobilen har det. Vanlig video (30–60) går også, men er mindre presis.'],
        ['Hopp riktig', 'Hendene på hoftene. Land på samme sted med strake bein, som du tok av. Ikke trekk knærne opp.'],
        ['Godt lys', 'Jevnt lys og en rolig bakgrunn bak føttene.'],
      ];
      return `<div class="jv-ill">${this.illustration()}</div>
        <ol class="jv-steps">${steps.map(([h, t], i) => `<li><span>${i + 1}</span><div><b>${esc(tr(h))}</b><small>${esc(tr(t))}</small></div></li>`).join('')}</ol>
        <div class="jv-pick">
          <label class="btn block">${glyph('video', 'inl')} ${esc(tr('Film hoppet'))}<input type="file" accept="video/*" capture="environment" data-jv-file hidden></label>
          <label class="btn block ghost">${esc(tr('Velg video fra galleriet'))}<input type="file" accept="video/*" data-jv-file hidden></label>
        </div>
        <p class="tiny muted">${esc(tr('Videoen behandles bare på mobilen din og lastes ikke opp.'))}</p>`;
    },
    illustration() {
      // Mobil på gulvet til venstre, utøver i lufta til høyre, målepil for avstand.
      return `<svg viewBox="0 0 320 150" role="img" aria-label="${esc(tr('Mobilen står på gulvet 2–3 meter fra utøveren'))}">
        <line x1="10" y1="128" x2="310" y2="128" stroke="currentColor" stroke-width="2" opacity=".35"/>
        <rect x="22" y="96" width="18" height="32" rx="4" fill="none" stroke="var(--accent)" stroke-width="2.5"/>
        <circle cx="31" cy="103" r="3" fill="var(--accent)"/>
        <path d="M44 106 L230 70 M44 106 L230 140" stroke="var(--accent)" stroke-width="1.5" stroke-dasharray="4 4" opacity=".7"/>
        <g fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="232" cy="26" r="9" stroke-width="4"/>
          <path d="M232 37 L232 72"/><path d="M232 46 L220 58 L230 66"/><path d="M232 46 L244 58 L234 66"/>
          <path d="M232 72 L228 104 L229 110"/><path d="M232 72 L237 104 L238 110"/>
        </g>
        <path d="M222 118 L246 118" stroke="var(--accent)" stroke-width="2"/><path d="M234 112 L234 124" stroke="var(--accent)" stroke-width="2" opacity=".5"/>
        <path d="M48 142 L222 142" stroke="currentColor" stroke-width="1.5" marker-start="url(#jva)" marker-end="url(#jva)" opacity=".6"/>
        <defs><marker id="jva" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="currentColor"/></marker></defs>
        <text x="135" y="138" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">2–3 m</text>
        <text x="31" y="90" text-anchor="middle" font-size="10" fill="var(--accent)">${esc(tr('Ankelhøyde'))}</text>
      </svg>`;
    },
    async file(f) {
      if (!f) return;
      this.reset(); this.cancel = false;
      this.url = URL.createObjectURL(f);
      const body = $('#jv-body'); if (!body) return;
      body.innerHTML = `<div class="jv-stage"><video id="jv-v" playsinline muted preload="auto" src="${this.url}"></video><canvas id="jv-ov"></canvas></div>
        <p class="small jv-hint" id="jv-hint">${esc(tr('Laster videoen …'))}</p><div id="jv-ctl"></div>`;
      const v = $('#jv-v');
      try {
        await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('video')); setTimeout(() => rej(new Error('tid')), 15000); });
      } catch (e) { $('#jv-hint').textContent = tr('Fikk ikke åpnet videoen. Prøv å filme på nytt.'); return; }
      this.fps = await this.detectFps(v);
      await this.seek(v, Math.min(0.1, v.duration / 2));
      this.drawRoi();
      $('#jv-hint').textContent = tr('Trykk på føttene i bildet, så finner appen avsatsen og landingen.');
      $('#jv-ctl').innerHTML = this.fpsHtml() + `<button class="btn block" data-action="jv-run">${esc(tr('Finn hoppet automatisk'))}</button>`;
      $('#jv-ov').onclick = (e) => {
        const r = e.target.getBoundingClientRect(); const vw = this.view; if (!vw) return;
        const cx = (e.clientX - r.left) / r.width * vw.cw, cy = (e.clientY - r.top) / r.height * vw.ch;
        this.roi = { x: (cx - vw.ox) / vw.s / v.videoWidth, y: (cy - vw.oy) / vw.s / v.videoHeight };
        this.drawRoi();
      };
    },
    fpsHtml() {
      const opts = [30, 60, 120, 240];
      return `<div class="jv-fps"><small>${esc(tr('Bilder i sekundet'))}${this.fps ? ` · ${esc(tr('funnet'))} ${this.fps}` : ''}</small>
        <div class="seg">${opts.map((n) => `<button type="button" data-action="jv-fps" data-id="${n}" aria-pressed="${this.fps === n}">${n}</button>`).join('')}</div></div>`;
    },
    // Finner bildefrekvensen ved å spille av et øyeblikk og se på tidsstemplene til hvert bilde.
    detectFps(v) {
      return new Promise((res) => {
        if (!v.requestVideoFrameCallback) { res(30); return; }
        const ts = []; let done = false;
        const fin = () => { if (done) return; done = true; v.pause();
          const d = []; for (let i = 1; i < ts.length; i++) { const x = ts[i] - ts[i - 1]; if (x > 0.0005) d.push(x); }
          d.sort((a, b) => a - b);
          const med = d.length ? d[Math.floor(d.length / 2)] : 1 / 30;
          const raw = 1 / med; const near = [30, 60, 120, 240].reduce((a, b) => Math.abs(b - raw) < Math.abs(a - raw) ? b : a);
          res(near);
        };
        const cb = (now, m) => { ts.push(m.mediaTime); if (ts.length > 14) fin(); else v.requestVideoFrameCallback(cb); };
        v.requestVideoFrameCallback(cb);
        v.playbackRate = 0.5; v.play().catch(fin);
        setTimeout(fin, 2500);
      });
    },
    seek(v, t) {
      return new Promise((res) => {
        const done = () => { v.removeEventListener('seeked', done); res(); };
        v.addEventListener('seeked', done); v.currentTime = Math.max(0, Math.min(v.duration - 0.001, t));
        setTimeout(done, 1500);
      });
    },
    roiBox(w, h) {
      const r = this.roi || { x: 0.5, y: 0.85 };
      const bw = w * 0.36, bh = h * 0.12;
      return { x: Math.max(0, Math.min(w - bw, r.x * w - bw / 2)), y: Math.max(0, Math.min(h - bh, r.y * h - bh * 0.6)), w: bw, h: bh };
    },
    drawRoi(mark) {
      const v = $('#jv-v'), c = $('#jv-ov'); if (!v || !c) return;
      c.width = c.clientWidth * 2; c.height = c.clientHeight * 2;
      const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height);
      // Videoen vises med object-fit: contain; regn ut hvor bildet ligger.
      const s = Math.min(c.width / v.videoWidth, c.height / v.videoHeight), ow = v.videoWidth * s, oh = v.videoHeight * s, ox = (c.width - ow) / 2, oy = (c.height - oh) / 2;
      this.view = { s, ox, oy, cw: c.width, ch: c.height };
      if (!this.roi) return;
      const b = this.roiBox(v.videoWidth, v.videoHeight);
      g.strokeStyle = mark || '#f26a2e'; g.lineWidth = 4; g.setLineDash([12, 8]);
      g.strokeRect(ox + b.x * s, oy + b.y * s, b.w * s, b.h * s);
    },
    // Går gjennom videoen bilde for bilde og måler hvor mye området rundt føttene endrer seg fra stående stilling.
    async run() {
      const v = $('#jv-v'); if (!v || this.busy) return;
      this.busy = true;
      const fps = this.fps || 30; const dt = 1 / fps;
      const dur = Math.min(v.duration, 12);
      const n = Math.min(900, Math.floor(dur / dt));
      const step = n < Math.floor(dur / dt) ? dur / n : dt;
      const W = 64, H = 24; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { willReadFrequently: true });
      const b = this.roiBox(v.videoWidth, v.videoHeight);
      const hint = $('#jv-hint'); const frames = [];
      for (let i = 0; i < n; i++) {
        if (this.cancel) { this.busy = false; return; }
        const t = i * step;
        await this.seek(v, t);
        g.drawImage(v, b.x, b.y, b.w, b.h, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H).data; const gray = new Float32Array(W * H);
        for (let k = 0; k < W * H; k++) gray[k] = d[k * 4] * 0.3 + d[k * 4 + 1] * 0.59 + d[k * 4 + 2] * 0.11;
        frames.push({ t, gray });
        if (hint && i % 10 === 0) hint.textContent = `${tr('Analyserer')} ${Math.round(i / n * 100)} %`;
      }
      this.frames = frames; this.step = step; this.busy = false;
      this.detect();
    },
    detect() {
      const F = this.frames; if (!F || F.length < 8) { this.fail(); return; }
      const base = F[0].gray; const diff = F.map((f) => { let s = 0; for (let k = 0; k < base.length; k++) s += Math.abs(f.gray[k] - base[k]); return s / base.length; });
      // Glatter litt og finner perioden der føttene er borte fra der de sto.
      const sorted = diff.slice().sort((a, b) => a - b);
      const noise = sorted[Math.floor(sorted.length * 0.2)], peak = sorted[Math.floor(sorted.length * 0.98)];
      if (peak - noise < 6) { this.fail(); return; }
      const thr = noise + (peak - noise) * 0.45;
      // Lengste sammenhengende periode over terskelen.
      let best = null, st = -1;
      for (let i = 0; i <= diff.length; i++) {
        const on = i < diff.length && diff[i] > thr;
        if (on && st < 0) st = i;
        if (!on && st >= 0) { if (!best || i - st > best[1] - best[0]) best = [st, i]; st = -1; }
      }
      if (!best || best[1] - best[0] < 3) { this.fail(); return; }
      this.diff = diff; this.thr = thr;
      this.i0 = best[0]; this.i1 = best[1];
      this.showResult();
    },
    fail() {
      const h = $('#jv-hint'); if (h) h.textContent = tr('Fant ikke hoppet. Trykk nøyaktig på føttene og prøv igjen, eller sjekk at hele føttene synes i hele videoen.');
    },
    result() {
      const t = (this.i1 - this.i0) * this.step / (this.slow || 1);
      const h = 9.81 * t * t / 8 * 100;
      const err = 9.81 * t * (this.step / (this.slow || 1)) / 4 * 100;
      return { t, h, err };
    },
    async showResult() {
      let r = this.result();
      // Sakte film som spilles av saktere: flytiden blir urealistisk lang. Foreslå riktig faktor.
      if (this.slow === 1 && r.t > 1.1) { this.slow = r.t / 0.55 > 6 ? 8 : 4; r = this.result(); }
      const v = $('#jv-v');
      await this.seek(v, this.frames[Math.max(0, this.i0 - 1)].t); this.drawRoi('#2b8a3e');
      const ctl = $('#jv-ctl'); const h = $('#jv-hint');
      if (h) h.textContent = tr('Sjekk at det grønne bildet er siste bilde med tærne i gulvet, og juster om nødvendig.');
      const spark = this.diff ? `<svg class="jv-curve" viewBox="0 0 ${this.diff.length} 40" preserveAspectRatio="none"><rect x="${this.i0}" y="0" width="${this.i1 - this.i0}" height="40" fill="var(--accent-soft)"/><polyline fill="none" stroke="currentColor" stroke-width="1.2" vector-effect="non-scaling-stroke" points="${this.diff.map((d, i) => `${i},${(40 - Math.min(40, d / (this.thr * 2) * 40)).toFixed(1)}`).join(' ')}"/></svg>` : '';
      ctl.innerHTML = `<div class="jv-res"><div class="jv-h"><b>${fmt(r.h, 1)}</b><span>cm</span></div>
          <p>${esc(tr('Flytid'))} ${Math.round(r.t * 1000)} ms · ${esc(tr('usikkerhet'))} ±${fmt(Math.max(0.1, r.err), 1)} cm</p></div>
        ${spark}
        <div class="jv-adj"><div><small>${esc(tr('Avsats'))}</small><div class="seg"><button data-action="jv-adj" data-id="0:-1" aria-label="${esc(tr('Ett bilde tilbake'))}">‹</button><button data-action="jv-see" data-id="0">${esc(tr('Vis'))}</button><button data-action="jv-adj" data-id="0:1" aria-label="${esc(tr('Ett bilde fram'))}">›</button></div></div>
          <div><small>${esc(tr('Landing'))}</small><div class="seg"><button data-action="jv-adj" data-id="1:-1" aria-label="${esc(tr('Ett bilde tilbake'))}">‹</button><button data-action="jv-see" data-id="1">${esc(tr('Vis'))}</button><button data-action="jv-adj" data-id="1:1" aria-label="${esc(tr('Ett bilde fram'))}">›</button></div></div></div>
        ${this.fpsHtml()}
        <label class="jv-slow"><input type="checkbox" data-jv-slow ${this.slow > 1 ? 'checked' : ''}> ${esc(tr('Videoen er sakte film som spilles av saktere'))}${this.slow > 1 ? ` (${this.slow}×)` : ''}</label>
        ${this.fps < 120 ? `<p class="tiny muted">${esc(tr('Med 30–60 bilder i sekundet blir målingen mindre presis. Bruk sakte film for testing over tid.'))}</p>` : ''}
        <button class="btn block" data-action="jv-save">${esc(tr('Bruk resultatet'))}</button>
        <button class="btn block ghost" data-action="jv-again">${esc(tr('Ny video'))}</button>`;
    },
    async adj(which, d) {
      if (!this.frames) return;
      if (which === 0) this.i0 = Math.max(0, Math.min(this.i1 - 2, this.i0 + d));
      else this.i1 = Math.max(this.i0 + 2, Math.min(this.frames.length - 1, this.i1 + d));
      await this.showResult();
      await this.see(which);
    },
    async see(which) {
      const v = $('#jv-v'); if (!v || !this.frames) return;
      await this.seek(v, this.frames[which ? this.i1 : Math.max(0, this.i0 - 1)].t);
      this.drawRoi(which ? '#1c7ed6' : '#2b8a3e');
      const h = $('#jv-hint'); if (h) h.textContent = tr(which ? 'Blått: første bilde der tærne treffer gulvet igjen.' : 'Grønt: siste bilde med tærne i gulvet før hoppet.');
    },
    save() {
      const r = this.result();
      const note = `${tr('Video')}: ${tr('flytid')} ${Math.round(r.t * 1000)} ms, ${this.fps} fps${this.slow > 1 ? `, ${tr('sakte film')} ${this.slow}×` : ''}`;
      const test = this.test;
      this.close();
      openSheet('test', `${test}|${Math.round(r.h * 10) / 10}|${note}`);
    },
  };
  const TEST_CAT_IC = { eksplosiv: 'jump', fart: 'run', vo2: 'lungs', styrke: 'strength', muskel: 'repeat', hjerte: 'heart' };
  let progCat = 'mine';
  // Utvikling for én test: siste verdi, endring siden forrige og siden første, og om det går riktig vei.
  function testTrend(id) {
    const def = PC.TESTS[id]; const ser = PC.testSeries(state.tests, id);
    if (!ser.length) return null;
    const last = ser[ser.length - 1], prev = ser[ser.length - 2], first = ser[0];
    const good = (d) => d === 0 ? null : (d > 0) === def.higher;
    const d = prev ? Number(last.value) - Number(prev.value) : null;
    const dAll = ser.length > 1 ? Number(last.value) - Number(first.value) : null;
    const pct = dAll != null && Number(first.value) ? Math.round(Math.abs(dAll) / Math.abs(Number(first.value)) * 1000) / 10 : null;
    return { ser, last, prev, d, good: d == null ? null : good(d), dAll, goodAll: dAll == null ? null : good(dAll), pct };
  }
  const signed = (x, n) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${fmt(Math.abs(x), n)}`;
  function testCardHtml(id) {
    const def = PC.TESTS[id]; const t = testTrend(id);
    const q = `${tr(def.label)} ${tr(PC.TEST_CATS[def.cat] || '')} ${def.what ? tr(def.what) : ''} ${def.video ? 'hopp video' : ''}`.toLowerCase();
    const delta = t && t.d != null ? `<span class="tc-d ${t.good === null ? '' : t.good ? 'up' : 'down'}">${signed(t.d, 2)}</span>` : '';
    return `<button type="button" class="tcard c-${def.cat || 'x'}" data-action="test-open" data-id="${id}" data-q="${esc(q)}" aria-pressed="${progTest === id}">
      <span class="tc-ic">${glyph(TEST_CAT_IC[def.cat] || 'trend')}</span>
      <span class="tc-m"><b>${esc(tr(def.label))}</b><small>${esc(tr(def.what || PC.TEST_CATS[def.cat] || ''))}</small></span>
      <span class="tc-v">${t ? `<b>${fmt(Number(t.last.value), 2)}<small> ${esc(def.unit)}</small></b>${delta}` : `<small class="tc-new">${esc(tr('Ikke testet'))}</small>`}
        ${t && t.ser.length > 1 ? sparkline(t.ser.slice(-8).map((x) => Number(x.value))) : ''}</span></button>`;
  }
  function testDetailHtml(id) {
    const def = PC.TESTS[id]; const t = testTrend(id);
    const series = t ? t.ser : [];
    const sum = !t ? tr('Ingen målinger ennå. Følg stegene under og legg inn første resultat.')
      : t.d == null ? tr('Én måling. Test igjen om 4–8 uker for å se utviklingen.')
      : `${signed(t.d, 2)} ${def.unit} ${tr('siden forrige')} · ${t.good === null ? tr('uendret') : t.good ? tr('bedre') : tr('svakere')}`;
    return `<section class="card tdet" id="tdet">
      <div class="tdet-h"><span class="tc-ic c-${def.cat}">${glyph(TEST_CAT_IC[def.cat] || 'trend')}</span><div><small>${esc(tr(PC.TEST_CATS[def.cat] || ''))}</small><h3>${esc(tr(def.label))}</h3></div>
        <button class="iconbtn sm" data-action="test-open" data-id="${id}" aria-label="${esc(tr('Lukk'))}">${glyph('close')}</button></div>
      <div class="tdet-v"><b>${t ? fmt(Number(t.last.value), 2) : '–'}</b><span>${esc(def.unit)}</span>
        ${t && t.pct != null && t.dAll ? `<em class="${t.goodAll ? 'up' : 'down'}">${t.goodAll ? '+' : '−'}${fmt(t.pct, 1)} % ${esc(tr('totalt'))}</em>` : ''}</div>
      <p class="muted small tdet-s">${esc(sum)}</p>
      ${series.length < 2 ? '' : `<div class="tdet-ch">${isPaid() ? chart(series.map((x) => ({ date: x.date, y: Number(x.value) })), def.unit) : proLock('Graf og utvikling', 'Se alle målinger over tid og endring siden forrige.')}</div>`}
      <div class="tdet-act"><button class="btn" data-open-sheet="test" data-id="${id}">${esc(tr('Legg inn resultat'))}</button>
        ${def.video ? `<button class="btn ghost" data-action="jump-video" data-id="${id}">${glyph('video', 'inl')} ${esc(tr('Mål med video'))}</button>` : ''}</div>
      ${def.how ? `<details class="tdet-how" ${t ? '' : 'open'}><summary>${esc(tr('Slik gjør du testen'))}</summary>
        <ol>${def.how.map((x) => `<li>${esc(tr(x))}</li>`).join('')}</ol>
        ${def.eq ? `<p class="small muted"><b>${esc(tr('Utstyr'))}:</b> ${esc(tr(def.eq))}</p>` : ''}</details>` : ''}
      ${series.length ? `<div class="tdet-list">${sortDesc(series, 'date').slice(0, 6).map((x) => `<div class="tdet-row"><span>${esc(shortDate(x.date))}${x.note ? ` · <i>${esc(x.note)}</i>` : ''}</span><b>${fmt(Number(x.value), 2)} ${esc(def.unit)}</b>
          <button class="iconbtn sm" data-action="del" data-coll="tests" data-id="${esc(x.id)}" aria-label="${esc(tr('Slett'))}">${glyph('close')}</button></div>`).join('')}</div>` : ''}
    </section>`;
  }
  function viewProgresjon() {
    const mine = sportOf().tests.filter((t) => PC.TESTS[t]);
    const done = Object.keys(PC.TESTS).filter((t) => state.tests.some((x) => x.test === t));
    if (progTest && !PC.TESTS[progTest]) progTest = null;
    const all = Object.keys(PC.TESTS);
    const list = progCat === 'mine' ? [...new Set([...done, ...mine])] : progCat === 'alle' ? all : all.filter((t) => PC.TESTS[t].cat === progCat);
    // Oversikt: hvor mange tester går riktig vei
    const tr2 = done.map(testTrend).filter((x) => x && x.d != null);
    const up = tr2.filter((x) => x.good).length, down = tr2.filter((x) => x.good === false).length;
    const cats = [['mine', 'Mine'], ['alle', 'Alle'], ...Object.entries(PC.TEST_CATS)];
    return `<div class="screen-head"><button class="back" data-sub="">‹ Mer</button>
        <button class="btn small" data-open-sheet="test">+ ${esc(tr('Ny måling'))}</button></div><h1 style="margin:0 0 12px">${esc(tr('Tester og progresjon'))}</h1>
      ${tr2.length ? `<div class="tsum"><div class="tsum-n up"><b>${up}</b><span>${esc(tr(up === 1 ? 'test bedre' : 'tester bedre'))}</span></div>
        <div class="tsum-n"><b>${tr2.length - up - down}</b><span>${esc(tr('uendret'))}</span></div><div class="tsum-n down"><b>${down}</b><span>${esc(tr('svakere'))}</span></div>
        <p>${esc(tr('Siste måling mot forrige, for hver test du har tatt.'))}</p></div>` : ''}
      <label class="tsearch">${glyph('search')}<input id="test-q" type="search" placeholder="${esc(tr('Søk etter test, for eksempel hopp eller VO2'))}" autocomplete="off"></label>
      <div class="tcats" role="tablist">${cats.map(([k, l]) => `<button type="button" role="tab" class="tcat" data-action="test-cat" data-id="${k}" aria-selected="${progCat === k}">${TEST_CAT_IC[k] ? glyph(TEST_CAT_IC[k]) : ''}${esc(tr(l))}</button>`).join('')}</div>
      <div class="tcards" id="tcards">${list.map(testCardHtml).join('')}<p class="empty tq-none" hidden>${esc(tr('Ingen tester passer søket.'))}</p></div>
      ${progTest ? testDetailHtml(progTest) : ''}
      <p class="muted small" style="margin-top:14px">${esc(tr('Test i samme forhold hver gang: samme underlag, oppvarming og tidspunkt på dagen.'))}</p>`;
  }

  function viewMer() {
    if (sub) return SUB[sub] ? SUB[sub]() : viewMerList();
    return viewMerList();
  }

  function profileMissing() {
    const a = state.athlete; const m = [];
    if (!a.birthYear) m.push('fødselsår'); if (!a.heightCm) m.push('høyde'); if (!latestWeight()) m.push('vekt'); if (!a.sex) m.push('kjønn');
    return m;
  }
  // Profilen øverst i Mer: det som styrer energibehovet, med tallet det gir.
  function profileCardMer() {
    const a = state.athlete; const n = needFor(); const miss = profileMissing();
    const age = a.birthYear ? new Date().getFullYear() - a.birthYear : null;
    const facts = [tr(PC.SPORTS[a.sport] ? PC.SPORTS[a.sport].label : 'Mosjon'), age ? `${age} år` : null, a.heightCm ? `${a.heightCm} cm` : null, latestWeight() ? `${fmt(latestWeight(), 1)} kg` : null].filter(Boolean);
    return `<button type="button" class="card tap prof-card" data-sub="plan">
        <span class="pc-ic">${glyph('body')}</span>
        <span style="flex:1;min-width:0"><b>Din profil</b><span class="muted small">${esc(facts.join(' · '))}</span>
          ${n ? `<span class="pc-k"><b>${fmt(n.kcal, 0)} kcal</b> per dag · ${n.prot} g protein · ${n.carb} g karbo</span>` : ''}
          ${miss.length ? `<span class="pill warn" style="margin-top:6px">Mangler ${esc(miss.join(', '))}</span>` : ''}</span>
        <span class="chev">›</span></button>`;
  }
  function viewMerList() {
    const row = (sb, label, extra) => `<button class="setting" data-sub="${sb}"><span>${esc(label)}</span><span>${extra || '›'}</span></button>`;
    const initials = ((me && me.name) || state.athlete.name || '?').trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
    return `<div class="screen-head"><h1>Mer</h1></div>
      <section class="card me-card">
        <span class="avatar">${esc(initials)}</span>
        <div style="flex:1;min-width:0"><b>${esc(me ? me.name : 'Lokal modus')}</b>
          <div class="muted small">${me ? `@${esc(me.username)} · ${esc(roleText(me))}` : 'Ikke innlogget'}</div></div>
        <button class="pill ${isPaid() ? 'pro' : 'warn'}" data-sub="pro">${esc(isPaid() ? TIER_TEXT[tier()] : 'Gratis')}</button>
      </section>
      ${isFollower() ? '' : profileCardMer()}
      <h2>Innstillinger</h2>
      <section class="card" style="padding:6px 16px">
        ${isMod() ? `<div class="setting" style="cursor:default"><span>Visning</span><span class="seg" role="group" aria-label="Velg visning" style="margin:0;min-width:170px">
          <button type="button" data-mod-view="utover" aria-pressed="${modView() === 'utover'}">Utøver</button>
          <button type="button" data-mod-view="coach" aria-pressed="${modView() === 'coach'}">Trener</button></span></div>` : ''}
        <div class="setting" style="cursor:default"><span>Språk</span>${langSelect(' class="lang-select"')}</div>
        <div class="setting" style="cursor:default"><span>Utseende</span><span class="seg seg3" role="group" aria-label="Utseende">
          ${[['system', 'System'], ['light', 'Lys'], ['dark', 'Mørk']].map(([k, l]) => `<button type="button" data-theme-set="${k}" aria-pressed="${themePref() === k}">${l}</button>`).join('')}</span></div>
        ${row('pro', 'Abonnement', isPaid() ? `<span class="pill pro">${esc(TIER_TEXT[tier()])}</span>` : '<span class="pill warn">Gratis · Oppgrader</span>')}
        ${isFollower() ? '' : row('plan', 'Profil og trening', profileMissing().length ? '<span class="pill warn">Mangler info</span>' : '›')}
        <button type="button" class="setting" data-action="soc-open"><span>${esc(tr('Venner og feed'))}</span><span>›</span></button>
        ${row('foreldre', tr('Foreldre'), (() => { const n = parents ? parents.asChild.filter((l) => l.status === 'pending').length : 0; return n ? `<span class="pill warn">${n} ${esc(tr('venter'))}</span>` : '›'; })())}
        ${row('data', 'Konto og data', me && me.mustChangePassword ? '<span class="pill warn">Bytt passord</span>' : '›')}
        ${isMod() ? row('admin', 'Moderator: brukere og tilgang', '<span class="pill pro">Mod</span>') : ''}
      </section>
      ${isFollower() ? '' : `<h2>Tilkoblinger</h2>
      <section class="card" style="padding:6px 16px">
        ${row('koble', 'Klokker og apper', connectedNames().length ? `<span class="pill">${connectedNames().length} tilkoblet</span>` : '›')}
      </section>`}
      <h2>Om appen</h2>
      <section class="card" style="padding:6px 16px">
        <button type="button" class="setting" data-action="intro-open"><span>Slik bruker du Tenata</span><span>›</span></button>
        ${row('om', 'Om modellen og kilder')}
        <a class="setting" href="personvern.html" target="_blank" rel="noopener"><span>Personvern og vilkår</span><span>›</span></a>
      </section>
      <p class="muted small" style="text-align:center;margin-top:16px">${isFollower() ? 'Utøvere, chat og tilgang finner du under Oppfølging.' : 'Innsjekk, mål, tester, syklus og trener finner du under Oppfølging.'}</p>
      <p class="muted small" style="text-align:center;margin-top:4px;opacity:.6">Versjon ${APP_VERSION}</p>`;
  }

  function subHead(title) {
    const back = tab === 'mer' ? 'Mer' : tab === 'plan' ? 'Plan' : 'Oppfølging';
    return `<div class="screen-head"><button class="back" data-sub="">‹ ${esc(back)}</button></div><h1 style="margin:0 0 14px">${esc(title)}</h1>`;
  }

  // Abonnementssiden: hva hvert abonnement gir, gruppert, og en tabell som sammenligner dem.
  let proPick = null;
  const PLAN_INFO = {
    free: {
      who: 'For deg som vil logge', tag: 'Logg alt du gjør. Alt lagres og vises i planen og i ernæringsmåleren, men appen regner ikke på det for deg.',
      groups: [['Med i Gratis', ['Logg økter med type, tid og hvor hardt det var (RPE)', 'Opptak av økt med live puls og pulssoner over Bluetooth', 'Matdagbok med matvaresøk, strekkodeskanner og ernæringsmåler', 'Daglig innsjekk, vekt og tester lagres', 'Ukeplan som lagres og synkes mellom enhetene']]],
      locked: ['Dagsform, trafikklys og dagens råd', 'Trender, belastning og progresjon over tid', 'AI-trener og klokker', 'Avansert analyse for toppidrett'],
    },
    pro: {
      who: 'For deg som trener selv', tag: 'Appen regner på alt du logger: dagsform, trender, belastning og progresjon, koblet til klokka di.',
      groups: [
        ['Alt i Gratis, pluss', ['Dagsform 0–100 med trafikklys og dagens råd', 'Belastning og belastningsforhold (ACWR)', 'Trender over 14 dager, tester og progresjon med grafer']],
        ['Oppfølging over tid', ['Mål og progresjon med smertelogg', 'Vekt og kroppssammensetning med vektplan', 'Ukeoppfølging med vurdering og historikk', 'Syklus: fase, råd, kalender, prognose og symptomer', 'Ukesmaler og kopiering av planen']],
        ['Koblet sammen', ['Apple Helse, Health Connect og alle klokker: Garmin, Polar, Samsung, Huawei, Suunto, Coros, Fitbit og flere', 'Strava og Whoop', 'AI-trener: helhetsvurdering av restitusjon, kosthold og aktivitet', 'Chat med treneren din, og treneren kan følge deg']],
      ],
    },
    topp: {
      who: 'For deg som satser', tag: 'Alt i Utøver, pluss analysene toppidrettsutøvere bruker for å styre treningen.',
      groups: [
        ['Alt i Utøver, pluss', ['Hopphøyde målt med video fra mobilen', '3D-anatomi: hvilke muskler som er trent, hva som henger etter og hvor skadene sitter', 'Mønstre appen finner i dine data: søvn, form, kosthold og hvordan øktene kjennes']],
        ['Mer AI', ['Full AI-trener med spørsmål og søk', 'Dobbelt så mange AI-vurderinger per dag']],
      ],
    },
    coaching: {
      who: 'For trenere og trenere', tag: 'Personlig 1:1-oppfølging av så mange utøvere du vil, med chat, planer og full oversikt.',
      groups: [
        ['Alt i Toppidrettsutøver, pluss', ['Følg så mange utøvere du vil', 'Utøverne dine får Utøver inkludert']],
        ['Oversikt', ['Lagoversikt sortert etter hvem som trenger deg nå', 'Utøverprofil: dagsform forklart i klartekst, dagens innsjekk, 14-dagers trend, belastning, skader, mål og ukeoppfølging', 'Varsler ved rødt lys, nye notater i innsjekken, fullførte økter og kommentarer']],
        ['1:1-oppfølging', ['Chat med hver utøver: endre og slett meldinger, ferdige svar og «sett»', 'Kommenter økter, innsjekker, skader og ukeoppfølging rett i chatten', 'Minn utøveren på innsjekken med ett trykk']],
        ['Planlegging', ['Lag ukeplaner med økter, øvelser, måltider og restitusjon for hver utøver', 'Ukesmaler du kan bruke på alle utøverne', 'Se hva som er gjort og hva utøveren har kommentert']],
      ],
    },
  };
  const COMPARE = [
    ['Logging'],
    ['Logg økter, mat og innsjekk', true, true, true, true],
    ['Puls-opptak med soner', true, true, true, true],
    ['Ukeplan og ernæringsmåler', true, true, true, true],
    ['Lagring og synk', true, true, true, true],
    ['Analyse'],
    ['Dagsform og trafikklys', false, true, true, true],
    ['Trender, belastning og progresjon', false, true, true, true],
    ['Mål, skader, vekt og syklus', false, true, true, true],
    ['Klokker, Strava og Whoop', false, true, true, true],
    ['AI-trener', false, 'Vurdering', 'Full', 'Full'],
    ['Toppidrett'],
    ['Videohopp og 3D-anatomi', false, false, true, true],
    ['Mønstre i dine data', false, false, true, true],
    ['For trenere'],
    ['Følg utøvere', false, false, false, 'Ubegrenset'],
    ['Lagoversikt og planer for utøvere', false, false, false, true],
    ['Utøverne får Utøver', false, false, false, true],
  ];

  const SUB = {
    koble() { return viewKoble(); },
    utover() { return isFollower() ? viewAthlete() : viewFolg(); },
    syklus() { return viewSyklus(); },
    kalender() { return isFollower() ? viewMerList() : viewKalender(); },
    ukestruktur() { return isFollower() ? viewMerList() : viewUkestruktur(); },
    kartlegging() { return viewKartlegging(); },
    sosial() { return viewSosial(); },
    progresjon() { return isFollower() ? viewMerList() : viewProgresjon(); },
    helse() {
      if (!Health.supported()) return viewMerList();
      const n = esc(Health.name());
      const d = Health.today();
      const on = Health.enabled();
      return `${subHead(Health.name())}
        <section class="card"><div class="hk-head">${HEART}<span>${on ? 'Tilkoblet' : 'Ikke tilkoblet'}</span></div>
          ${on && d && Health.hasVitals(d) ? healthStatsHtml(d) : ''}
          <p class="muted small" style="margin-top:8px">${on
            ? 'Innsjekken fylles ut med nattens søvn, HRV og hvilepuls. Treningsøkter fra de siste 7 dagene kan legges til under Logg.'
            : `Gi appen lov til å lese fra ${n}, så slipper du å skrive inn søvn og puls hver dag.`}</p>
          ${on
            ? '<button class="btn block ghost" data-action="health-refresh">Hent på nytt</button>'
            : `<button class="btn block" data-action="health-connect">Koble til ${n}</button>`}
        </section>
        <h2>Dette leses</h2>
        <div class="list">
          <div class="item"><div><div class="t">Søvn</div><div class="s">Timer søvn i natt</div></div></div>
          <div class="item"><div><div class="t">Pulsvariasjon (HRV)</div><div class="s">Snitt for natten. Fall under din normal trekker ned dagsformen.</div></div></div>
          <div class="item"><div><div class="t">Hvilepuls</div><div class="s">5 slag eller mer over din normal trekker ned dagsformen.</div></div></div>
          <div class="item"><div><div class="t">Vekt</div><div class="s">Siste veiing, til vektoppfølging</div></div></div>
          <div class="item"><div><div class="t">Treningsøkter</div><div class="s">Type, varighet og distanse. Du velger selv hvor hard økten var.</div></div></div>
        </div>
        <p class="muted small" style="margin-top:12px">Appen skriver ingenting til ${n}. Tallene du lagrer i innsjekken synkes til kontoen din og vises i sammendraget for dem du har godkjent som følgere. De brukes aldri til reklame.</p>
        ${Health.ios() ? `<section class="card" style="margin-top:14px"><h3>Apple Watch</h3>
          <p class="small">Bruk klokken når du sover og trener. Den lagrer søvn, HRV, hvilepuls og økter i Apple Helse, og appen henter dem derfra. Du trenger ingen egen app på klokken.</p></section>` : ''}
        ${on ? `<p class="muted small">${Health.ios()
          ? 'Endre eller fjern tilgang: Innstillinger → Helse → Datatilgang og enheter → Tenata.'
          : 'Endre eller fjern tilgang i Health Connect.'}</p>
          ${Health.ios() ? '' : '<button class="btn block ghost" data-action="health-settings">Åpne Health Connect</button>'}
          <button class="btn block ghost" style="margin-top:10px;color:var(--red)" data-action="health-disconnect">Slutt å hente data</button>` : ''}`;
    },
    mal() {
      const kindL = Object.fromEntries(GOAL_KINDS.map(([v, l]) => [v, l]));
      const open = state.goals.filter((g) => !g.done), done = state.goals.filter((g) => g.done);
      const goalRow = (g) => `<div class="gl${g.done ? ' done' : ''}">
          <label class="gl-chk"><input type="checkbox" data-action="goal" data-id="${esc(g.id)}" ${g.done ? 'checked' : ''} aria-label="${esc(tr('Fullført'))}"><i>${glyph('ok')}</i></label>
          <span class="gl-main"><b>${esc(g.text)}</b><small>${esc(tr(kindL[g.kind] || g.kind))}${g.due ? ` · ${esc(tr('frist'))} ${esc(shortDate(g.due))}` : ''}</small></span>
          <button type="button" class="gl-x" data-action="del" data-coll="goals" data-id="${esc(g.id)}" aria-label="${esc(tr('Slett'))}">×</button></div>`;
      const injCard = (i) => {
        const sev = Number(i.severity) || 0;
        return `<section class="card ij${i.status === 'gjenopptatt' ? ' healed' : ''}">
          <div class="ij-top"><span class="ij-ic" aria-hidden="true">${glyph('pain')}</span><span class="ij-main"><b>${esc(i.area)}</b>
            <small>${esc(sayPain(sev))} · ${sev}/10${i.startDate ? ` · ${esc(tr('siden'))} ${esc(shortDate(i.startDate))}` : ''}</small></span>
            <button type="button" class="gl-x" data-action="del" data-coll="injuries" data-id="${esc(i.id)}" aria-label="${esc(tr('Slett'))}">×</button></div>
          <span class="ij-bar" style="--v:${sev / 10}"><i></i></span>
          ${i.note ? `<p class="small muted ij-note">${esc(i.note)}</p>` : ''}
          <div class="pq pk-sm">${INJ_STATUS.map(([v, l]) => `<button type="button" class="pk-c${i.status === v ? ' on' : ''}" data-action="inj-status" data-id="${esc(i.id)}" data-v="${esc(v)}"><span>${esc(tr(l))}</span></button>`).join('')}</div></section>`;
      };
      const inj = sortDesc(state.injuries, 'startDate').sort((x, y) => (x.status === 'gjenopptatt') - (y.status === 'gjenopptatt'));
      return `${subHead('Mål og progresjon')}
        ${progFigCard()}
        <div class="sec-h"><h2>${esc(tr('Mål'))}</h2><button type="button" class="sec-add" data-open-sheet="goal">+ ${esc(tr('Nytt mål'))}</button></div>
        ${open.length ? `<section class="card gl-list">${open.map(goalRow).join('')}</section>`
          : `<button type="button" class="card tap empty-cta" data-open-sheet="goal"><span class="ec-ic">${glyph('target')}</span><b>${esc(tr('Sett deg et mål'))}</b><span class="muted small">${esc(tr('Et mål gjør det lettere å se fremgangen. Det tar ti sekunder.'))}</span></button>`}
        ${done.length ? `<details class="gl-done"><summary>${esc(tr('Fullført'))} (${done.length})</summary><section class="card gl-list">${done.map(goalRow).join('')}</section></details>` : ''}
        <div class="sec-h"><h2>${esc(tr('Skader og ømhet'))}</h2><button type="button" class="sec-add" data-open-sheet="injury">+ ${esc(tr('Registrer'))}</button></div>
        ${inj.length ? inj.map(injCard).join('')
          : `<button type="button" class="card tap empty-cta" data-open-sheet="injury"><span class="ec-ic ok">${glyph('ok')}</span><b>${esc(tr('Ingen skader'))}</b><span class="muted small">${esc(tr('Kjenner du noe? Trykk her og vis hvor på kroppen.'))}</span></button>`}
        <p class="muted small" style="margin-top:14px">${esc(tr('Ikke medisinsk diagnose. Gå til lege eller fysioterapeut ved vedvarende smerte.'))}</p>`;
    },
    vekt() {
      const S = PC.computeState(state, today());
      const w = S.weight;
      const kg = latestWeight();
      const hist = allWeighIns();
      const recent = hist.slice(-12);
      const tgt = state.athlete.targetWeightKg;
      const status = w ? `<div class="vk-stats">
          <div><small>${esc(tr('Igjen'))}</small><b>${fmt(w.toLoseKg)} kg</b></div>
          <div><small>${esc(tr('Dager'))}</small><b>${w.daysLeft != null ? w.daysLeft : '–'}</b></div>
          <div><small>${esc(tr('Per dag'))}</small><b>${w.perDayPct != null && w.daysLeft > 0 ? fmt(w.perDayPct, 2) + ' %' : '–'}</b></div></div>
          <p class="vk-risk r-${esc(w.risk)}">${esc(tr('Risiko'))}: <b>${esc(tr(w.risk))}</b></p>` : '';
      const bg = bodyGoalOf();
      return `${subHead('Vekt og kroppssammensetning')}
        ${bodyGoalChips(bg)}
        ${bodyPlanCard(bg)}
        ${vpOverview()}
        <form class="card nf" data-form="weigh" novalidate>
          <div class="vk-h"><b>${esc(tr('Veiing'))}</b>${recent.length > 1 ? sparkline(recent.map((x) => x.kg)) : ''}</div>
          ${numStep('kg', kg != null ? fmt(kg, 1).replace(',', '.') : '', 0.1, 'kg', { req: true, ph: '70' })}
          ${dateQuick('date', today())}
          <details class="vk-more"><summary>${esc(tr('Fettprosent og midjemål (valgfritt)'))}<span class="chev" aria-hidden="true">›</span></summary>
            <div class="grid2" style="margin:8px 0 0">
              <div class="field"><span>${esc(tr('Fettprosent'))}</span><input type="text" inputmode="decimal" autocomplete="off" name="fatPct" placeholder="${esc(tr('f.eks. 18'))}"></div>
              <div class="field"><span>${esc(tr('Midjemål (cm)'))}</span><input type="text" inputmode="decimal" autocomplete="off" name="waistCm" placeholder="${esc(tr('f.eks. 80'))}"></div></div>
            <p class="muted small" style="margin:0">${esc(tr('Fettprosent får du fra en kroppsanalysevekt eller måling. Midjemål: mål rundt navlen etter du har pustet ut.'))}</p></details>
          <button class="btn block nf-go" type="submit">${esc(tr('Lagre veiing'))}</button>
          ${recent.length ? `<div class="vk-hist">${recent.slice(-5).reverse().map((x) => `<span><b>${fmt(x.kg, 1)}</b> ${esc(shortDate(x.date))}</span>`).join('')}</div>` : ''}
        </form>
        ${compCard()}
        ${bg === 'konkurranse' || tgt ? `<form class="card nf" data-form="weight" novalidate>
          <div class="vk-h"><b>${esc(tr('Veiing til konkurranse'))}</b></div>
          <p class="muted small" style="margin:0 0 10px">${esc(tr('Legg inn måltall og dato for veiingen, så ser du hvor mye som er igjen og om tempoet er trygt.'))}</p>
          ${isPaid() ? status : (tgt ? proLock('Status for vektkutt', 'Hvor mye som gjenstår, tempo per dag og risiko, basert på veiingene dine.') : '')}
          <p class="nf-q">${esc(tr('Måltall'))}</p>
          ${numStep('targetWeightKg', tgt ?? (kg ? fmt(kg - 2, 1).replace(',', '.') : ''), 0.1, 'kg')}
          <p class="nf-q">${esc(tr('Dato for veiing'))}</p>
          ${dateQuick('weighInDate', state.athlete.weighInDate || '', { items: [['7', tr('Om 1 uke')], ['14', tr('2 uker')], ['28', tr('4 uker')], ['56', tr('8 uker')]] })}
          <button class="btn block nf-go" type="submit">${esc(tr(tgt ? 'Oppdater' : 'Lagre'))}</button>
          ${tgt ? `<button type="button" class="btn block ghost" data-action="cut-clear" style="margin-top:8px">${esc(tr('Fjern vektkutt'))}</button>` : ''}
        </form>` : ''}
        ${bg === 'konkurranse' || tgt ? `<p class="muted small">${esc(tr('Veiledende: over 0,5 % per dag eller 3 % totalt gir middels risiko, over 1 % per dag eller 5 % totalt gir høy risiko. Snakk med lege eller ernæringsfysiolog før et kutt.'))}</p>` : ''}`;
    },
    uke() {
      const d = today();
      const weekStart = weekStartOf(d);
      const weekKeys = PC.dayRange(d, 7);
      const ws = state.sessions.filter((s) => weekKeys.includes(s.date));
      const wc = state.checkins.filter((c) => weekKeys.includes(c.date));
      const load = ws.reduce((a, s) => a + PC.sessionLoad(s), 0);
      const existing = state.reviews.find((r) => r.weekStart === weekStart) || {};
      const ratings = existing.ratings || {};
      const Q = [['progresjon', 'Kom du nærmere målet ditt?'], ['soevn', 'Sov og hvilte du nok?'], ['helse', 'Hvordan var kroppen?'], ['motivasjon', 'Hvor motivert var du?']];
      const T = [['highlights', 'Det beste med uka', 'f.eks. ny pers i knebøy'], ['problems', 'Det som var vanskelig', 'f.eks. lite søvn før kampen'], ['nextFocus', 'Fokus neste uke', 'f.eks. legge meg før 23']];
      const hist = sortDesc(state.reviews, 'weekStart').filter((r) => r.weekStart !== weekStart).slice(0, 6);
      const wk = `${tr('Uke')} ${isoWeek(weekStart)} · ${shortDate(weekStart)}–${shortDate(PC.addDays(weekStart, 6))}`;
      return `${subHead('Ukeoppfølging')}
        <div class="uk-stats" ${isPaid() ? '' : 'hidden'}>
          <div><b>${ws.length}</b><small>${esc(tr(ws.length === 1 ? 'økt' : 'økter'))}</small></div>
          <div><b>${fmt(load, 0)}</b><small>${esc(tr('belastning'))}</small></div>
          <div><b>${wc.length}/7</b><small>${esc(tr('innsjekker'))}</small></div></div>
        ${isPaid() ? '' : proLock('Ukesummer og historikk', 'Økter, belastning og innsjekker for uken, og tidligere uker.')}
        <form data-form="review" novalidate class="nf">
          <p class="muted small uk-wk">${esc(wk)}${existing.id ? ` · ${esc(tr('lagret'))}` : ''}</p>
          ${Q.map(([k, q]) => `<section class="card uk-q"><b>${esc(tr(q))}</b>${scalePick('r_' + k, 1, 10, ratings[k] ?? '', sayWeek)}</section>`).join('')}
          <section class="card uk-q"><b>${esc(tr('Hva stemmer for uka?'))}</b><small class="muted">${esc(tr('Trykk på det som passer. Velg så mange du vil.'))}</small>
            ${WEEK_TAGS.map(([grp, list]) => `<div class="uk-grp"><small>${esc(tr(grp))}</small><div class="uk-chips">${list.map(([k, l, neg]) => `<label class="uk-chip${neg ? ' neg' : ''}"><input type="checkbox" name="tag" value="${k}"${(existing.tags || []).includes(k) ? ' checked' : ''}><span>${esc(tr(l))}</span></label>`).join('')}</div></div>`).join('')}</section>
          <section class="card uk-q">${T.map(([k, l, ph]) => `<label class="uk-t"><b>${esc(tr(l))}</b><textarea name="${k}" rows="2" placeholder="${esc(tr(ph))}">${esc(existing[k] || '')}</textarea></label>`).join('')}</section>
          ${existing.coachNote ? `<section class="card uk-coach"><small>${esc(tr('Fra treneren'))}</small><p>${esc(existing.coachNote)}</p></section>` : ''}
          <input type="hidden" name="coachNote" value="${esc(existing.coachNote || '')}">
          <input type="hidden" name="weekStart" value="${esc(weekStart)}">
          <button class="btn block nf-go" type="submit">${esc(tr(existing.id ? 'Oppdater uka' : 'Lagre uka'))}</button>
        </form>
        ${hist.length ? `<h2>${esc(tr('Tidligere uker'))}</h2>${hist.map((r) => {
          const rs = Object.values(r.ratings || {}); const avg = rs.length ? rs.reduce((x, y) => x + y, 0) / rs.length : null;
          return `<details class="card uk-old"><summary><span><b>${esc(tr('Uke'))} ${isoWeek(r.weekStart)}</b><small class="muted"> · ${esc(shortDate(r.weekStart))}</small></span>${avg != null ? `<span class="pill">${fmt(avg, 1)}/10</span>` : ''}<span class="chev">›</span></summary>
          ${(r.tags || []).length ? `<div class="uk-chips uk-done">${r.tags.filter((k) => WEEK_TAG_TXT[k]).map((k) => `<span class="uk-chip${WEEK_TAG_TXT[k][1] ? ' neg' : ''}"><span>${esc(tr(WEEK_TAG_TXT[k][0]))}</span></span>`).join('')}</div>` : ''}
          ${r.highlights ? `<p class="small"><b>${esc(tr('Det beste'))}:</b> ${esc(r.highlights)}</p>` : ''}
          ${r.problems ? `<p class="small"><b>${esc(tr('Vanskelig'))}:</b> ${esc(r.problems)}</p>` : ''}
          ${r.nextFocus ? `<p class="small"><b>${esc(tr('Fokus'))}:</b> ${esc(r.nextFocus)}</p>` : ''}
          ${r.coachNote ? `<p class="small"><b>${esc(tr('Trener'))}:</b> ${esc(r.coachNote)}</p>` : ''}
          <button class="btn small ghost danger" data-action="del" data-coll="reviews" data-id="${esc(r.id)}">${esc(tr('Slett uke'))}</button></details>`;
        }).join('')}` : ''}`;
    },
    folgere() {
      const pendingCount = links ? links.asAthlete.filter((l) => l.status === 'pending').length : 0;
      if (isFollower()) {
        const mine = links ? links.asFollower : [];
        return `${subHead('Utøvere og tilgang')}
          <section class="card">
            <h3>Følg en utøver</h3>
            <p class="muted small">Skriv inn koden du har fått. Utøveren må godkjenne forespørselen før du ser noe.
              ${me.limit == null ? 'Trener: ingen grense.' : 'Personlig oppfølging krever Trener.'}</p>
            <form data-form="accept-code" novalidate class="field" style="margin-top:10px">
              <input type="text" name="code" autocapitalize="characters" placeholder="F.eks. 1A2B3C4D" maxlength="8" required>
              <button class="btn block" type="submit" style="margin-top:10px">Send forespørsel</button>
            </form>
          </section>
          <h2>Utøvere du følger</h2>
          <div class="list">${mine.length ? mine.map((l) => `<div class="item"><div><div class="t">${esc(l.person)}</div><div class="s">${l.locked ? 'Låst – krever Trener' : l.status === 'approved' ? 'Godkjent' : 'Venter på godkjenning'}</div></div>
              <button class="btn small danger" data-action="unlink" data-id="${esc(l.id)}">${l.status === 'approved' ? 'Slutt å følge' : 'Trekk tilbake'}</button></div>`).join('') : '<div class="empty">Ingen ennå.</div>'}</div>`;
      }
      const asA = links ? links.asAthlete : [];
      return `${subHead('Trener og tilgang')}
        <section class="card">
          <h3>Del tilgang</h3>
          <p class="muted small">Lag en engangskode til treneren din. Koden gjelder i 7 dager. Du godkjenner før noen ser data.</p>
          ${invite ? `<div class="code">${esc(invite.code)}</div><p class="muted small" style="text-align:center">Utløper ${new Date(invite.expires).toLocaleDateString(LOC)}</p>` : ''}
          <button class="btn block" style="margin-top:8px" data-action="invite">${invite ? 'Lag ny kode' : 'Lag kode'}</button>
          <p class="muted small" style="margin-top:12px">Er du under 18 år, bør foresatt være enig før dere deler koden. Du kan fjerne tilgang når som helst.</p>
        </section>
        <button type="button" class="card tap par-link" data-go="mer" data-sub="foreldre"><span class="par-ic">${glyph('users')}</span><span style="flex:1;min-width:0"><b>${esc(tr('Foreldre'))}</b><small class="muted">${esc(tr('Gi foreldrene innsyn i belastning, restitusjon og kosthold'))}</small></span><span class="chev">›</span></button>
        <h2>Forespørsler og følgere${pendingCount ? ` (${pendingCount} venter)` : ''}</h2>
        <div class="list">${asA.length ? asA.map((l) => `<div class="item"><div><div class="t">${esc(l.person)}</div><div class="s">${l.status === 'approved' ? 'Ser sammendrag' : 'Venter på din godkjenning'}</div></div>
            <div class="row-actions" style="display:flex;gap:6px">
              ${l.status === 'pending' ? `<button class="btn small" data-action="approve" data-id="${esc(l.id)}" data-name="${esc(l.person)}">Godkjenn</button>` : ''}
              <button class="btn small danger" data-action="unlink" data-id="${esc(l.id)}">Fjern</button></div></div>`).join('') : '<div class="empty">Ingen forespørsler ennå.</div>'}</div>`;
    },
    plan() {
      const a = state.athlete;
      const sp = PC.SPORTS[a.sport];
      const ph = phaseNow();
      const n = needFor();
      return `${subHead('Profil og trening')}
        <section class="card prof-sum">
          <div><small>${esc(tr('Idrett'))}</small><b>${esc(a.sportName || tr(sp ? sp.label : 'Mosjon'))}</b></div>
          <button type="button" data-action="phase-jump"><small>${esc(tr('Fase'))}</small><b>${esc(ph ? tr(ph.short) : tr('Ikke valgt'))}</b></button>
          <div><small>${esc(tr('Behov per dag'))}</small><b>${n ? fmt(n.kcal, 0) + ' kcal' : '–'}</b></div></section>
        <p class="muted small" style="margin-top:0">Alder, kjønn, kropp, idrett og aktivitet bestemmer energibehovet ditt. Tallet under endrer seg mens du fyller ut.</p>
        <form class="card prof-form" data-form="athlete" novalidate>
          <div class="prof-live-wrap">${profLiveHtml({})}</div>
          ${profileFieldsHtml(a, false)}
          <h4 class="sec">Annet</h4>
          <div class="field"><span>Navn</span><input type="text" name="name" value="${esc(a.name)}" maxlength="40"></div>
          <button class="btn block" type="submit">Lagre profil</button>
        </form>
        ${phaseSectionHtml()}`;
    },
    data() {
      const acct = me
        ? `<section class="card"><h3>Konto</h3><p>${esc(me.name)} · @${esc(me.username)} · ${esc(roleText(me).toLowerCase())}</p>
             <p class="muted small">Synk: <span id="sync-text">${esc(syncText)}</span></p>
             <button class="btn block ghost" data-action="logout">Logg ut</button></section>
           <section class="card"><h3>Bytt passord</h3>
             ${me.mustChangePassword ? '<p class="small" style="color:var(--yellow)">Du har fått et midlertidig passord. Velg et nytt nå.</p>' : ''}
             <form data-form="password" novalidate>
               <label class="field"><span>Nåværende passord</span><input type="password" name="oldPassword" autocomplete="current-password" required></label>
               <label class="field"><span>Nytt passord (minst 8 tegn)</span><input type="password" name="newPassword" autocomplete="new-password" required minlength="8"></label>
               <button class="btn block" type="submit">Lagre nytt passord</button>
             </form></section>
           <section class="card"><h3>Slett konto</h3>
             <p class="muted small">Sletter kontoen, alle økter, innsjekker, tester og all tilgang for følgere. Kan ikke angres. Eksporter dataene først hvis du vil ta vare på dem.</p>
             <form data-form="delete-account" novalidate>
               <label class="field"><span>Bekreft med passord</span><input type="password" name="password" autocomplete="current-password" required></label>
               <button class="btn block danger" type="submit">Slett kontoen min</button>
             </form></section>`
        : `<section class="card"><h3>Lokal modus</h3><p class="muted small">Dataene ligger bare på denne enheten. Lag konto for å synke og for å la andre følge deg.</p>
             <button class="btn block" data-action="auth-open">Logg inn eller lag konto</button></section>`;
      return `${subHead('Konto og data')}
        ${acct}
        <section class="card"><h3>Data</h3>
          <p class="muted small">${state.sessions.length} økter · ${state.checkins.length} innsjekker · ${state.tests.length} tester · ${state.injuries.length} skader</p>
          <div class="list" style="margin-top:10px">
            <button class="setting" data-action="export"><span>Eksporter som fil</span><span>›</span></button>
            <label class="setting" style="cursor:pointer"><span>Importer fil</span><span>›</span><input type="file" accept="application/json" data-change="import" hidden></label>
            <button class="setting" data-action="demo"><span>Last inn demodata</span><span>›</span></button>
            <button class="setting" data-action="reset" style="color:var(--red)"><span>Slett alle data på denne enheten</span><span></span></button>
          </div></section>`;
    },
    pro() {
      const cur = tier();
      const until = (ms) => (ms ? new Date(ms).toLocaleDateString(LOC) : null);
      const pick = proPick || (cur !== 'free' ? cur : isCoach() ? 'coaching' : 'pro');
      const PLAN_KEYS = ['free', 'pro', 'topp', 'coaching'];
      const P = PLAN_INFO[pick];
      const buyBtn = (plan, label) => !me
        ? `<button class="btn block" data-action="auth-open">Lag konto for å velge ${esc(label)}</button>`
        : isNative() ? `<button class="btn block cta-pulse buy-btn" data-action="pro-buy" data-plan="${plan}"><span>Velg ${esc(label)}</span><span class="buy-price">${esc(priceParts(plan).amt)} per måned</span></button>`
        : `<p class="muted small" style="text-align:center">Kjøpes i mobilappen (App Store eller Google Play). Logg inn med samme konto der.</p>`;
      const cta = pick === cur ? `<div class="ok-note" style="margin:0"><b>Dette er abonnementet ditt.</b></div>`
        : pick === 'free' ? ''
        : isMod() ? ''
        : pick === 'pro' || pick === 'topp' ? (isCoach() ? `<p class="muted small" style="text-align:center">${esc(TIER_TEXT[pick])} ${esc(tr("er for utøvere."))} ${esc(tr("Som trener velger du abonnementet Trener."))}</p>` : buyBtn(pick, TIER_TEXT[pick]))
        : isCoach() ? buyBtn('coaching', 'Trener') : '<p class="muted small" style="text-align:center">Trener er for trenere: lag en trenerkonto for å følge utøvere. Følger en trener deg med Trener, får du Utøver inkludert.</p>';
      const via = me && me.proVia ? `<div class="ok-note"><b>Utøver er inkludert</b> fordi ${esc(me.proVia)} følger deg med Trener.</div>` : '';
      const status = isMod() ? 'Du er moderator: alle funksjoner er inkludert, uten abonnement.'
        : cur === 'coaching' ? `Trener gjelder til ${esc(until(me.coachingUntil))}. Fornyes automatisk til du avslutter.`
        : cur === 'topp' ? `Toppidrettsutøver gjelder til ${esc(until(me.toppUntil))}. Fornyes automatisk til du avslutter.`
        : cur === 'pro' && !me.proVia ? `Utøver gjelder til ${esc(until(me.proUntil))}. Fornyes automatisk til du avslutter.`
        : cur === 'free' ? 'Du bruker Gratis: alt du logger lagres. Oppgrader for å se dagsform, trender og progresjon.' : '';
      const cell = (v) => (v === true ? '<span class="yes" aria-label="Med">✓</span>' : v === false ? '<span class="no" aria-label="Ikke med">–</span>' : `<span class="txt">${esc(v)}</span>`);
      return `${subHead('Abonnement')}
        ${via}
        <section class="card plan-now"><div class="row"><span class="muted small">Ditt abonnement</span><span class="pill ${cur === 'free' ? 'warn' : 'pro'}">${esc(isMod() ? 'Moderator' : TIER_TEXT[cur])}</span></div>
          ${status ? `<p class="small" style="margin:6px 0 0">${status}</p>` : ''}</section>
        <div class="seg seg4 plan-seg" role="tablist" aria-label="Velg abonnement">
          ${PLAN_KEYS.map((k) => `<button type="button" role="tab" data-action="pro-pick" data-id="${k}" aria-pressed="${pick === k}">${esc(TIER_SHORT[k])}</button>`).join('')}</div>
        <section class="card plan-card p-${pick}">
          <div class="pc-top"><div><h3 style="margin:0">${esc(TIER_TEXT[pick])}</h3><span class="muted small">${esc(P.who)}</span></div>
            ${pick === 'free' ? '<span class="price-tag"><span class="amt">0 kr</span><span class="per">uten abonnement</span></span>' : priceTag(pick)}</div>
          <p class="small pc-tag">${esc(P.tag)}</p>
          ${P.groups.map(([h, items]) => `<h4 class="sec">${esc(h)}</h4><ul class="checks">${items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}
          ${P.locked ? `<h4 class="sec">Ikke med</h4><ul class="checks off">${P.locked.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
          ${cta}
        </section>
        <h2>Sammenlign</h2>
        <section class="card cmp-card"><table class="cmp">
          <thead><tr><th></th>${PLAN_KEYS.map((k) => `<th>${esc(TIER_SHORT[k])}</th>`).join('')}</tr></thead>
          <tbody>${COMPARE.map((r) => (r.length === 1 ? `<tr class="cmp-h"><td colspan="5">${esc(r[0])}</td></tr>`
            : `<tr><td>${esc(r[0])}</td>${r.slice(1).map((v) => `<td>${cell(v)}</td>`).join('')}</tr>`)).join('')}</tbody></table></section>
        ${isNative() && me ? `<button class="btn block ghost" style="margin-top:4px" data-action="pro-restore">Gjenopprett kjøp</button>
          <button class="btn block ghost" style="margin-top:10px" data-action="pro-manage">Administrer abonnement</button>` : ''}
        <p class="muted small" style="margin-top:14px">Abonnementene fornyes hver måned til de avsluttes, senest 24 timer før ny periode. Betales gjennom App Store eller Google Play. Se <a href="personvern.html" target="_blank" rel="noopener" style="color:var(--accent)">vilkår</a>.</p>`;
    },
    admin() {
      if (!isMod()) return viewMerList();
      const shown = adminReset
        ? `<section class="card" style="border-color:var(--accent)"><h3>Nytt midlertidig passord</h3>
            <p>Brukernavn: <b>${esc(adminReset.username)}</b><br>Passord: <b style="font-size:20px;letter-spacing:1px;user-select:all">${esc(adminReset.password)}</b></p>
            <p class="muted small">Gi dette til personen. Det vises bare nå. De blir bedt om å bytte det etter innlogging.</p>
            <button class="btn block ghost" data-action="admin-hide">Ferdig</button></section>`
        : '';
      const q = adminQuery.trim().toLowerCase();
      const list = (adminUsers || []).filter((u) => !q || u.name.toLowerCase().includes(q) || u.username.includes(q));
      const count = (f) => (adminUsers || []).filter(f).length;
      const rows = adminUsers == null ? '<p class="muted">Laster…</p>'
        : list.length ? list.map((u) => `<button class="item" data-open-sheet="admin-user" data-id="${esc(u.id)}"><div style="flex:1;text-align:left"><div class="t">${esc(u.name)}${u.id === me.id ? ' (deg)' : ''}</div>
            <div class="muted small">@${esc(u.username)} · ${esc(u.moderator ? 'Moderator' : ROLE_TEXT[u.role] || 'Utøver')}</div></div>
            <span class="pill${u.tier === 'free' ? '' : ' pro'}">${esc(TIER_TEXT[u.tier] || 'Gratis')}</span></button>`).join('')
        : '<div class="empty">Ingen treff.</div>';
      return `${subHead('Moderator')}
        ${shown}
        <section class="card"><div class="grid2" style="margin:0">
          <div><div class="muted small">Brukere</div><b style="font-size:22px">${count(() => true)}</b></div>
          <div><div class="muted small">Trenere</div><b style="font-size:22px">${count((u) => u.role === 'coach')}</b></div>
          <div><div class="muted small">Utøver</div><b style="font-size:22px">${count((u) => u.tier === 'pro')}</b></div>
          <div><div class="muted small">Topp</div><b style="font-size:22px">${count((u) => u.tier === 'topp')}</b></div>
          <div><div class="muted small">Trener</div><b style="font-size:22px">${count((u) => u.tier === 'coaching')}</b></div></div></section>
        <p class="muted small">Trykk på en bruker for å gi Utøver, Toppidrettsutøver eller Trener, endre rolle, gjøre til moderator eller nullstille passord.</p>
        <div class="field" style="margin-top:8px"><input type="search" id="admin-q" placeholder="Søk etter navn eller brukernavn" value="${esc(adminQuery)}" autocomplete="off"></div>
        <div class="list" id="admin-list">${rows}</div>
        ${adminFoodHtml()}
        <section class="card" style="margin-top:24px"><h3>Nullstill appen</h3>
          <p class="muted small">Sletter alle brukere og alle data unntatt din konto og moderatorene i serveroppsettet. De som er slettet får beskjed om å lage ny bruker når de prøver å logge inn. Kan ikke angres.</p>
          <form data-form="admin-purge" novalidate>
            <label class="field"><span>Skriv SLETT for å bekrefte</span><input name="confirm" autocomplete="off" autocapitalize="characters" required></label>
            <button class="btn block danger" type="submit">Slett alle andre brukere</button>
          </form></section>`;
    },
    om() {
      return `${subHead('Om modellen og kilder')}
        <section class="card">
          <h3>Slik regnes det</h3>
          <ul class="tips">
            <li><b>Belastning</b> = session-RPE × minutter (Foster et al., 2001).</li>
            <li><b>Belastningsforhold</b> = akutt (7 dager) / kronisk (28 dager). Brukes som ett signal blant flere (Gabbett, 2016; Impellizzeri et al., 2020).</li>
            <li><b>Dagsform</b> = søvn, energi, ømhet, humør og stress, med trekk for HRV-fall under baseline og forhøyet hvilepuls.</li>
            <li><b>Trafikklys</b>: rød ved smerte 7+ eller dagsform under 40. Gul ved smerte 4–6, dagsform under 60 eller belastningsforhold over 1,5.</li>
          </ul>
        </section>
        <section class="card">
          <h3>Kilder</h3>
          <p class="small">Issurin (2010) · Bompa &amp; Haff (2009) · Haff &amp; Triplett (2016, NSCA) · Foster et al. (2001) · Gabbett (2016) · Impellizzeri et al. (2020) · Hooper &amp; Mackinnon (1995) · Kellmann et al. (2018) · Halson (2014) · Bosquet et al. (2007) · Bangsbo et al. (2006) · Reale et al. (2017).</p>
          <p class="muted small">Referansene er bakgrunn for modell og terskler, og bør verifiseres før formell bruk. Appen er ikke et medisinsk verktøy.</p>
        </section>
        <section class="card">
          <h3>Øvelsesillustrasjoner</h3>
          <p class="small">Animasjonene av øvelsene er fra <a href="https://github.com/laurentwu/open-exercises-dataset" target="_blank" rel="noopener" style="color:var(--accent)">Open Exercises Dataset</a> av Laurent Wu, lisensiert under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener" style="color:var(--accent)">CC BY 4.0</a>. Vi har skalert dem ned og koblet dem til øvelsene i appen. Øvelser uten illustrasjon vises med appens egen 3D-figur.</p>
        </section>`;
    },
  };

  // Moderator: matoppføringer med svært høy energi (typisk feil fra bildeanalysen før v174). Slett eller sett riktig kcal.
  // Rettingen lagres på serveren og gjelder også om telefonen sender en eldre kopi.
  function adminFoodHtml() {
    const a = adminFood;
    const body = a == null ? `<button class="btn block ghost" data-action="admin-food-load" data-min="2000">Finn oppføringer over 2000 kcal</button>`
      : a === 'loading' ? '<p class="muted">Leter…</p>'
      : !a.rows.length ? `<p class="small">Ingen oppføringer over ${fmt(a.min, 0)} kcal. Alt ser riktig ut.</p>`
      : `<div class="af-list">${a.rows.map((r) => { const d = r.type === 'dish'; const k = `${r.userId}|${r.id}`; const sel = `${k}|${d ? 'dish' : 'entry'}`; return `<div class="af-row">
          <div class="af-t"><b>${d ? '<span class="af-tag">Mine retter</span>' : ''}${esc(r.name)}</b><small>${esc(r.user)} (@${esc(r.username)}) · ${d ? `${r.servings} ${r.servings === 1 ? 'porsjon' : 'porsjoner'} · ${fmt(r.grams, 0)} g per porsjon · ${fmt(r.totalKcal, 0)} kcal hele retten` : `${esc(r.date)} · ${fmt(r.grams, 0)} g`}</small></div>
          <span class="af-k">${fmt(r.kcal, 0)}<small>${d ? 'kcal/porsjon' : 'kcal'}</small></span>
          <div class="af-acts"><input type="number" inputmode="numeric" min="1" max="5000" placeholder="${d ? 'Riktig kcal per porsjon' : 'Riktig kcal'}" data-af-kcal="${esc(sel)}" aria-label="Riktig energi i kcal">
            <button class="btn small ghost" data-action="admin-food" data-t="${d ? 'dish' : 'entry'}" data-v="kcal" data-id="${esc(k)}">Rett</button>
            <button class="btn small danger" data-action="admin-food" data-t="${d ? 'dish' : 'entry'}" data-v="delete" data-id="${esc(k)}">Slett</button></div></div>`; }).join('')}</div>`;
    return `<section class="card" style="margin-top:24px"><h3>Matoppføringer som ser feil ut</h3>
      <p class="muted small">Enkeltoppføringer og retter under Mine retter med svært høy energi (per porsjon), ofte fra matbilder før rettingen i v174. Slett, eller skriv riktig kcal så justeres mengdene. Brukeren får rettingen ved neste synk.</p>
      ${body}${a && a.rows ? `<button class="back small" style="margin-top:8px" data-action="admin-food-load" data-min="1500">Vis også over 1500 kcal</button>` : ''}</section>`;
  }

  function weekStartOf(key) {
    const d = new Date(key + 'T12:00:00');
    return PC.addDays(key, -((d.getDay() + 6) % 7));
  }

  // Oppførselen til de felles skjemadelene.
  document.addEventListener('change', (e) => {
    if (e.target && e.target.matches('[data-jv-file]')) { Jump.file(e.target.files && e.target.files[0]); return; }
    if (e.target && e.target.matches('[data-jv-slow]')) { Jump.slow = e.target.checked ? (Jump.slow > 1 ? Jump.slow : 8) : 1; Jump.showResult(); return; }
    const t = e.target;
    if (!t || !t.matches) return;
    if (t.matches('input[data-change="prog-file"]')) { progFile(t.files && t.files[0]); return; }
    if (t.matches('input[data-change="sess-photo"]')) { sessPhoto(t.files && t.files[0]); return; }
    if (t.matches('input[data-all-to]')) { t.form.querySelectorAll('input[name="to"]').forEach((x) => { x.checked = t.checked; }); return; }
    if (t.matches('input[name="to"]') && t.form) { const all = t.form.querySelector('[data-all-to]'); if (all) all.checked = [...t.form.querySelectorAll('input[name="to"]')].every((x) => x.checked); return; }
    if (t.matches('input[data-dq]')) {
      const f = t.form, inp = f && f.elements[t.dataset.dq];
      if (!inp) return;
      const v = dqValue(t.value);
      if (v == null) { inp.hidden = false; try { inp.showPicker && inp.showPicker(); } catch (er) { inp.focus(); } }
      else { inp.value = v; inp.hidden = true; }
    } else if (t.matches('.sc-n input')) {
      const say = t.closest('.sc').querySelector('.sc-say');
      if (say) { say.textContent = t.dataset.say || ''; say.classList.remove('pop'); void say.offsetWidth; say.classList.add('pop'); }
    } else if (t.matches('input[data-test-pick]')) {
      const f = t.form;
      f.querySelectorAll('.ns-u').forEach((u) => { u.textContent = t.dataset.unit; });
      f.querySelectorAll('[data-num-step="value"]').forEach((b) => { b.dataset.d = (b.dataset.d.startsWith('-') ? '-' : '') + t.dataset.step; });
      const pv = f.querySelector('.tp-prev'); if (pv) pv.textContent = t.dataset.prev ? `${tr('Forrige')}: ${t.dataset.prev}` : '';
      f.elements.value.value = t.dataset.val || '';
    }
  });
  document.addEventListener('click', (e) => {
    const st = e.target.closest && e.target.closest('[data-num-step]');
    if (st) {
      const inp = st.closest('form').elements[st.dataset.numStep];
      const d = Number(st.dataset.d);
      const dec = String(Math.abs(d)).split('.')[1]?.length || 0;
      const cur = parseFloat(String(inp.value).replace(',', '.'));
      const base = isFinite(cur) ? cur : parseFloat(inp.placeholder) || 0;
      inp.value = String(Math.max(0, Math.round((base + (isFinite(cur) ? d : 0)) * 10 ** dec) / 10 ** dec));
      st.classList.remove('tick'); void st.offsetWidth; st.classList.add('tick');
      return;
    }
    const fill = e.target.closest && e.target.closest('[data-fill]');
    if (fill) { const inp = fill.closest('form').elements[fill.dataset.fill]; inp.value = fill.textContent; inp.focus(); return; }
    const bp = e.target.closest && e.target.closest('.bm-p, .bm-chip');
    if (bp) {
      const box = bp.closest('.bm'), f = bp.closest('form');
      const part = bp.dataset.part, side = bp.dataset.side;
      f.elements.part.value = part; f.elements.side.value = side;
      box.querySelectorAll('.bm-p, .bm-chip').forEach((x) => x.classList.toggle('on', x.dataset.part === part && x.dataset.side === side));
      const name = tr(BODY_PARTS[part][0]) + (side ? ` · ${tr(side)}` : '');
      box.querySelector('.bm-say').innerHTML = `<b>${esc(name)}</b>`;
      const other = f.elements.areaText; if (other) { other.hidden = part !== 'annet'; if (part === 'annet') other.focus(); }
      if (navigator.vibrate) navigator.vibrate(8);
    }
  });


  // ---------- Foreldre ----------
  // En forelder bruker sin vanlige konto og kobler seg til barnet med en foreldrekode. Barnet godkjenner.
  // Forelderen ser belastning, aktivitet, anbefalt restitusjon og kostholdsråd, og kan minne om å spise.
  // Ikke: notater, vekt, syklus, chat, plan eller hva som er spist.
  let parents = null, parentInvite = null, parentSel = null, parentsLoading = null;
  function loadParents() {
    if (!token) return Promise.resolve();
    parentsLoading = api('GET', '/api/parents').then((r) => { parents = r; }).catch(() => { parents = parents || { asChild: [], asParent: [] }; }).finally(() => { parentsLoading = null; });
    return parentsLoading;
  }
  // Første gang en side trenger listen: hent den og tegn på nytt.
  function parentsEnsure() {
    if (parents || parentsLoading || !token) return;
    loadParents().then(() => { if (parents.asParent.length || parents.asChild.length) render(); });
  }
  const ParentView = {
    cache: {}, busy: {},
    get(id) {
      const c = this.cache[id];
      if ((!c || Date.now() - c.at > 60000) && !this.busy[id]) {
        this.busy[id] = api('GET', `/api/parents/${id}/view`).then((r) => { this.cache[id] = { at: Date.now(), v: r.view }; })
          .catch((e) => { this.cache[id] = { at: Date.now(), err: e.message }; })
          .finally(() => { delete this.busy[id]; if (tab === 'mer' && sub === 'barn' && parentSel === id) render(); });
      }
      return c || null;
    },
    drop(id) { delete this.cache[id]; },
  };
  const TRAFFIC_TXT = { 'grønn': ['Klar for trening', 'ok'], gul: ['Litt sliten', 'gul'], 'rød': ['Trenger hvile', 'rod'] };
  const FOOD_TXT = { lite: ['Spiser for lite', 'rod'], mye: ['Spiser mer enn behovet', 'gul'], ok: ['Spiser passe', 'ok'], ukjent: ['Ikke nok logget', 'na'] };

  // Kort på Hjem for den som følger barn.
  function parentHomeHtml() {
    parentsEnsure();
    const kids = parents ? parents.asParent.filter((l) => l.status === 'approved') : [];
    if (!kids.length) return '';
    return `<section class="card par-home"><div class="row"><h3 style="margin:0">${esc(tr(kids.length === 1 ? 'Barnet ditt' : 'Barna dine'))}</h3>
        <button type="button" class="linkbtn" data-go="mer" data-sub="foreldre">${esc(tr('Alle'))}</button></div>
      ${kids.map((k) => `<button type="button" class="par-kid" data-action="parent-open" data-id="${esc(k.id)}">
        <span class="par-dot lv-${(TRAFFIC_TXT[k.traffic] || ['', 'na'])[1]}"></span>
        <span class="par-kt"><b>${esc(k.person)}</b><small>${esc(tr((TRAFFIC_TXT[k.traffic] || ['Ingen innsjekk i dag'])[0]))}</small></span>
        ${k.low40 ? `<span class="pill warn">${esc(tr('Har spist lite'))}</span>` : ''}<span class="chev">›</span></button>`).join('')}</section>`;
  }

  SUB.foreldre = function () {
    parentsEnsure();
    const P = parents || { asChild: [], asParent: [] };
    const kids = P.asParent;
    const mine = P.asChild;
    const pend = mine.filter((l) => l.status === 'pending').length;
    return `${subHead('Foreldre')}
      <section class="card par-sec">
        <div class="par-h"><span class="par-ic">${glyph('users')}</span><div><h3>${esc(tr('Følg barnet ditt'))}</h3>
          <p class="muted small">${esc(tr('Se treningsbelastning, aktivitet, anbefalt restitusjon og råd om mat. Barnet lager en foreldrekode under Mer → Foreldre og godkjenner deg.'))}</p></div></div>
        <form data-form="parent-code" novalidate class="add-form" style="margin-top:12px">
          <input type="text" name="code" autocapitalize="characters" autocomplete="off" placeholder="${esc(tr('Foreldrekode'))}" maxlength="8" required>
          <button class="btn block" type="submit" style="margin-top:10px">${esc(tr('Send forespørsel'))}</button></form>
        ${kids.length ? `<div class="list" style="margin-top:12px">${kids.map((l) => l.status === 'approved'
          ? `<button type="button" class="item tap" data-action="parent-open" data-id="${esc(l.id)}"><span class="par-dot lv-${(TRAFFIC_TXT[l.traffic] || ['', 'na'])[1]}"></span><div style="flex:1;min-width:0"><div class="t">${esc(l.person)}</div><div class="s">${esc(tr((TRAFFIC_TXT[l.traffic] || ['Ingen innsjekk i dag'])[0]))}</div></div>${l.low40 ? `<span class="pill warn">${esc(tr('Har spist lite'))}</span>` : ''}<span class="chev">›</span></button>`
          : `<div class="item"><div style="flex:1"><div class="t">${esc(l.person)}</div><div class="s">${esc(tr('Venter på godkjenning'))}</div></div><button class="btn small danger" data-action="parent-unlink" data-id="${esc(l.id)}">${esc(tr('Trekk tilbake'))}</button></div>`).join('')}</div>` : ''}
      </section>
      ${isFollower() ? '' : `<h2>${esc(tr('Foreldre som ser deg'))}${pend ? ` (${pend} ${esc(tr('venter'))})` : ''}</h2>
      <section class="card par-sec">
        <p class="small" style="margin-top:0">${esc(tr('Foreldre ser belastning, aktivitet, dagsform, søvn og om du spiser nok til treningen. De kan sende deg en påminnelse om å spise.'))}</p>
        <p class="muted small">${esc(tr('De ser ikke notater, vekt, syklus, meldinger eller hva du har spist.'))}</p>
        ${parentInvite ? `<div class="code">${esc(parentInvite.code)}</div><p class="muted small" style="text-align:center">${esc(tr('Utløper'))} ${new Date(parentInvite.expires).toLocaleDateString(LOC)}</p>` : ''}
        <button class="btn block" style="margin-top:8px" data-action="parent-invite">${esc(tr(parentInvite ? 'Lag ny kode' : 'Lag foreldrekode'))}</button>
        <div class="list" style="margin-top:12px">${mine.length ? mine.map((l) => `<div class="item"><div style="flex:1;min-width:0"><div class="t">${esc(l.person)}</div><div class="s">${esc(tr(l.status === 'approved' ? 'Ser treningen din' : 'Venter på din godkjenning'))}</div></div>
          <div style="display:flex;gap:6px">${l.status === 'pending' ? `<button class="btn small" data-action="parent-approve" data-id="${esc(l.id)}">${esc(tr('Godkjenn'))}</button>` : ''}
          <button class="btn small danger" data-action="parent-unlink" data-id="${esc(l.id)}">${esc(tr('Fjern'))}</button></div></div>`).join('') : `<div class="empty">${esc(tr('Ingen foreldre er koblet til.'))}</div>`}</div>
      </section>`}`;
  };

  SUB.barn = function () {
    parentsEnsure();
    const link = parents && parents.asParent.find((l) => l.id === parentSel);
    const back = `<div class="screen-head"><button class="back" data-sub="foreldre">‹ ${esc(tr('Foreldre'))}</button></div>`;
    if (!parentSel || (parents && !link)) return `${back}<p class="muted">${esc(tr('Fant ikke barnet.'))}</p>`;
    const c = ParentView.get(parentSel);
    if (!c) return `${back}<h1 style="margin:0 0 14px">${esc(link ? link.person : '')}</h1><p class="muted">${esc(tr('Laster…'))}</p>`;
    if (c.err) return `${back}<p class="muted">${esc(c.err)}</p>`;
    const v = c.v;
    if (v.empty) return `${back}<h1 style="margin:0 0 14px">${esc(v.name)}</h1><section class="card"><p class="muted small" style="margin:0">${esc(tr('Ingen trening er logget ennå.'))}</p></section>`;
    const tt = TRAFFIC_TXT[v.traffic] || ['Ingen innsjekk i dag', 'na'];
    const ft = FOOD_TXT[v.food.status] || FOOD_TXT.ukjent;
    const recent = v.remindedAt && Date.now() - v.remindedAt < 2 * 3600 * 1000;
    const remindBtn = (cls) => `<button type="button" class="btn ${cls || 'block'}" data-action="parent-remind" data-id="${esc(parentSel)}"${recent ? ' disabled' : ''}>${glyph('bell', 'inl')} ${esc(tr(recent ? 'Påminnelse sendt' : 'Send påminnelse om å spise'))}</button>`;
    const max = Math.max(60, ...v.days.map((d) => d.minutes));
    const zone = { lav: ['Lav', 'na'], optimal: ['Passe', 'ok'], 'forhøy': ['Litt høy', 'gul'], 'høy': ['Høy', 'rod'], ukjent: ['For lite data', 'na'] }[v.load.zone] || [v.load.zone || '–', 'na'];
    const pct = v.food.pct;
    const ring = (p, cls) => `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27" class="bf-r0"/><circle cx="32" cy="32" r="27" class="bf-r1 ${cls}" stroke-dasharray="${(2 * Math.PI * 27).toFixed(1)}" stroke-dashoffset="${(2 * Math.PI * 27 * (1 - Math.min(100, p || 0) / 100)).toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`;
    const wd = (d) => new Date(d + 'T12:00:00').toLocaleDateString(LOC, { weekday: 'short' }).replace('.', '');
    return `${back}
      <h1 style="margin:0 0 4px">${esc(v.name)}</h1>
      <p class="muted small" style="margin:0 0 14px">${[v.sport && tr(v.sport), v.age ? `${v.age} ${tr('år')}` : null].filter(Boolean).map(esc).join(' · ')}</p>
      <section class="card par-hero lv-${tt[1]}">
        <span class="par-big"><b>${v.readiness != null ? v.readiness : '–'}</b><small>${esc(tr('dagsform'))}</small></span>
        <span style="flex:1;min-width:0"><b>${esc(tr(tt[0]))}</b><small class="muted">${esc(tr(v.checkedIn ? 'Sjekket inn i dag' : 'Ikke sjekket inn i dag'))}</small>
          ${v.injuries.length ? `<small class="par-inj">${glyph('alert', 'inl')} ${esc(tr('Aktiv skade'))}: ${v.injuries.map(esc).join(', ')}</small>` : ''}</span></section>
      ${v.food.low40 ? `<section class="card par-alert"><div class="par-h"><span class="par-ic warn">${glyph('food')}</span><div><b>${esc(tr('Har spist lite i dag'))}</b>
        <p class="small" style="margin:4px 0 0">${esc(tr('Rundt'))} ${pct} % ${esc(tr('av planlagt mat. Et måltid eller et godt mellommåltid gir energi til treningen.'))}</p></div></div>${remindBtn()}</section>` : ''}
      <h2>${esc(tr('Treningsbelastning'))}</h2>
      <section class="card par-load">
        <div class="par-stats"><div><b>${v.load.sessions}</b><small>${esc(tr('økter'))}</small></div><div><b>${v.load.minutes}</b><small>${esc(tr('minutter'))}</small></div><div><b>${v.load.hard}</b><small>${esc(tr('harde'))}</small></div></div>
        <div class="row" style="margin-top:12px"><span class="small">${esc(tr('Belastning mot vanlig nivå'))}</span><span class="pill lv-${zone[1]}">${esc(tr(zone[0]))}${v.load.acwr != null ? ` · ${String(v.load.acwr).replace('.', ',')}` : ''}</span></div>
        <p class="muted small" style="margin:6px 0 0">${esc(tr('Siste 7 dager sammenlignet med snittet siste 4 uker. Rundt 0,8–1,3 er passe. Over 1,5 har treningen økt for raskt.'))}</p></section>
      <h2>${esc(tr('Aktivitet siste 7 dager'))}</h2>
      <section class="card par-act"><div class="par-bars">${v.days.map((d) => `<div class="par-bar"><span class="par-m">${d.minutes || ''}</span><i class="${d.hard ? 'hard' : d.minutes ? 'on' : ''}" style="height:${Math.max(3, Math.round(d.minutes / max * 100))}%"></i><small>${esc(wd(d.date))}</small></div>`).join('')}</div>
        <p class="muted small" style="margin:10px 0 0"><span class="par-key hard"></span> ${esc(tr('hard økt'))} <span class="par-key on"></span> ${esc(tr('rolig eller middels'))}</p>
        ${v.recent.length ? `<div class="list par-rec">${v.recent.map((s) => `<div class="item"><div style="flex:1"><div class="t">${esc(tr(SESSION_TYPES[s.type] || s.type || 'Økt'))}</div><div class="s">${esc(shortDate(s.date))} · ${esc(s.minutes || '–')} min${s.rpe ? ` · ${esc(tr('innsats'))} ${esc(s.rpe)}/10` : ''}</div></div></div>`).join('')}</div>` : ''}</section>
      <h2>${esc(tr('Anbefalt restitusjon'))}</h2>
      <section class="card par-recv">
        ${v.sleep != null ? `<div class="row"><span class="small">${glyph('sleep', 'inl')} ${esc(tr('Søvn i natt'))}</span><b>${String(v.sleep).replace('.', ',')} t <small class="muted">/ ${v.sleepNeed.min}–${v.sleepNeed.max} t</small></b></div>` : ''}
        ${v.recovery.map((r) => `<p class="par-tip"><span class="par-dot lv-${r.lvl}"></span><span>${esc(tr(r.text))}</span></p>`).join('')}</section>
      <h2>${esc(tr('Kosthold'))}</h2>
      <section class="card par-food">
        <div class="par-fh">${v.food.goal ? `<div class="bf-sc">${ring(pct, pct >= 40 ? 'ok' : 'low')}<b>${pct}<small>%</small></b></div>` : ''}
          <div style="flex:1;min-width:0"><span class="pill lv-${ft[1]}">${esc(tr(ft[0]))}</span>
            ${v.food.goal ? `<p class="small" style="margin:8px 0 0">${esc(tr('I dag'))}: ${v.food.today} ${esc(tr('av'))} ${v.food.goal} kcal${v.food.avgPct != null ? ` · ${esc(tr('snitt siste uke'))} ${v.food.avgPct} %` : ''}</p>` : ''}</div></div>
        ${v.food.advice.map((t) => `<p class="par-tip"><span class="par-dot lv-na"></span><span>${esc(tr(t))}</span></p>`).join('')}
        ${v.food.low40 ? '' : remindBtn('block ghost')}</section>
      <p class="muted small" style="margin-top:14px">${esc(tr('Du ser ikke notater, vekt, syklus, meldinger eller hva som er spist. Dette er veiledning, ikke en diagnose. Er dere bekymret, snakk med helsesykepleier eller lege.'))}</p>`;
  };
  // ---------- Felles skjemadeler: valg man trykker på i stedet for felt man fyller ut ----------
  // Knapper der ett valg er aktivt. Virker som vanlige radioknapper, så FormData får verdien.
  function pickChips(name, items, cur, opts) {
    const o = opts || {};
    return `<div class="pq ${o.cls || ''}" role="radiogroup">${items.map((it) => {
      const [v, l, sub, extra] = Array.isArray(it) ? it : [it, it];
      return `<label class="pk-c"><input type="radio" name="${esc(name)}" value="${esc(v)}" ${String(v) === String(cur) ? 'checked' : ''} ${extra || ''}><span>${o.html ? l : esc(l)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></label>`;
    }).join('')}</div>`;
  }
  // En skala man trykker på (f.eks. 1–10), med et ord under som endrer seg etter valget.
  function scalePick(name, lo, hi, cur, say, ends) {
    const word = (v) => (say ? say(v) : '');
    const n = [];
    for (let v = lo; v <= hi; v++) n.push(`<label class="sc-n" style="--t:${(v - lo) / (hi - lo)}"><input type="radio" name="${esc(name)}" value="${v}" ${Number(cur) === v && cur !== '' && cur != null ? 'checked' : ''} data-say="${esc(word(v))}"><span>${v}</span></label>`);
    return `<div class="sc${hi - lo > 6 ? ' many' : ''}"><div class="sc-row">${n.join('')}</div>
      <div class="sc-foot"><small>${esc(ends ? ends[0] : '')}</small><b class="sc-say">${cur != null && cur !== '' ? esc(word(Number(cur))) : ''}</b><small>${esc(ends ? ends[1] : '')}</small></div></div>`;
  }
  // Datoknapper: «I dag», «I går» eller en annen dato. Verdien ligger i et skjult datofelt.
  function dateQuick(name, cur, opts) {
    const o = opts || {};
    const t = today(), y = PC.addDays(t, -1);
    const items = o.items || [['today', tr('I dag')], ['yesterday', tr('I går')]];
    const val = (q) => q === 'today' ? t : q === 'yesterday' ? y : q === 'none' ? '' : /^[+-]?\d+$/.test(q) ? PC.addDays(t, Number(q)) : null;
    let sel = items.find(([q]) => val(q) === (cur || ''));
    const other = !sel;
    return `<div class="dq">${pickChips(name + '__q', items.concat([['other', tr('Velg dato')]]).map(([q, l]) => [q, l, '', `data-dq="${esc(name)}"`]), sel ? sel[0] : 'other')}
      <input type="date" name="${esc(name)}" value="${esc(cur || '')}" class="dq-date"${other ? '' : ' hidden'}></div>`;
  }
  function dqValue(q) {
    const t = today();
    return q === 'today' ? t : q === 'yesterday' ? PC.addDays(t, -1) : q === 'none' ? '' : /^[+-]?\d+$/.test(q) ? PC.addDays(t, Number(q)) : null;
  }
  // Stort tall med − og +.
  function numStep(name, cur, step, unit, opts) {
    const o = opts || {};
    return `<div class="ns"><button type="button" class="ns-b" data-num-step="${esc(name)}" data-d="-${step}" aria-label="${esc(tr('Mindre'))}">−</button>
      <label class="ns-v"><input type="text" inputmode="decimal" autocomplete="off" name="${esc(name)}" value="${esc(cur ?? '')}" placeholder="${esc(o.ph || '–')}" ${o.req ? 'required' : ''}><span class="ns-u">${esc(unit || '')}</span></label>
      <button type="button" class="ns-b" data-num-step="${esc(name)}" data-d="${step}" aria-label="${esc(tr('Mer'))}">+</button></div>`;
  }
  // Kroppskart for skader, sett forfra. Venstre side på skjermen er utøverens høyre.
  const BODY_PARTS = {
    hode: ['Hode og nakke'], skulder: ['Skulder', 1], bryst: ['Bryst og ribbein'], mage: ['Mage og hofteleddsbøyer'],
    arm: ['Arm og albue', 1], haand: ['Håndledd og hånd', 1], hofte: ['Hofte og lyske', 1], laar: ['Lår', 1],
    kne: ['Kne', 1], legg: ['Legg og akilles', 1], fot: ['Ankel og fot', 1],
    nakke: ['Nakke'], ovrerygg: ['Øvre rygg'], korsrygg: ['Korsrygg'], baksidelaar: ['Baksiden av låret', 1], annet: ['Annet'],
  };
  function bodyMap() {
    const P = (part, side, shape) => shape.replace('<', `<`).replace(/^<(\w+)/, `<$1 class="bm-p" data-part="${part}" data-side="${side}"`);
    const pair = (part, l, r) => P(part, 'høyre', l) + P(part, 'venstre', r);
    return `<div class="bm"><svg viewBox="0 0 160 290" role="img" aria-label="${esc(tr('Trykk der det gjør vondt'))}">
      <text x="34" y="14" class="bm-lbl">H</text><text x="120" y="14" class="bm-lbl">V</text>
      ${P('hode', '', '<circle cx="80" cy="24" r="16"/>')}
      ${pair('skulder', '<ellipse cx="54" cy="62" rx="13" ry="10"/>', '<ellipse cx="106" cy="62" rx="13" ry="10"/>')}
      ${P('bryst', '', '<rect x="66" y="54" width="28" height="40" rx="9"/>')}
      ${P('mage', '', '<rect x="66" y="96" width="28" height="34" rx="9"/>')}
      ${pair('arm', '<rect x="36" y="74" width="15" height="56" rx="7.5"/>', '<rect x="109" y="74" width="15" height="56" rx="7.5"/>')}
      ${pair('haand', '<rect x="34" y="133" width="15" height="26" rx="7"/>', '<rect x="111" y="133" width="15" height="26" rx="7"/>')}
      ${pair('hofte', '<rect x="62" y="133" width="17" height="22" rx="7"/>', '<rect x="81" y="133" width="17" height="22" rx="7"/>')}
      ${pair('laar', '<rect x="62" y="157" width="17" height="45" rx="8"/>', '<rect x="81" y="157" width="17" height="45" rx="8"/>')}
      ${pair('kne', '<rect x="63" y="204" width="15" height="17" rx="7"/>', '<rect x="82" y="204" width="15" height="17" rx="7"/>')}
      ${pair('legg', '<rect x="63" y="223" width="15" height="42" rx="7"/>', '<rect x="82" y="223" width="15" height="42" rx="7"/>')}
      ${pair('fot', '<rect x="59" y="267" width="19" height="14" rx="6"/>', '<rect x="82" y="267" width="19" height="14" rx="6"/>')}
      </svg>
      <div class="bm-side">
        <p class="bm-say"><span class="muted">${esc(tr('Trykk der det gjør vondt'))}</span></p>
        <p class="muted small">${esc(tr('Eller baksiden:'))}</p>
        <div class="pq pk-col">${['nakke', 'ovrerygg', 'korsrygg', 'baksidelaar', 'annet'].map((k) => `<button type="button" class="pk-c bm-chip" data-part="${k}" data-side=""><span>${esc(tr(BODY_PARTS[k][0]))}</span></button>`).join('')}</div>
      </div>
      <input type="hidden" name="part"><input type="hidden" name="side"></div>`;
  }
  // Ord for skalaene.
  const sayPain = (v) => tr(v === 0 ? 'Merker det knapt' : v <= 3 ? 'Litt øm' : v <= 6 ? 'Gjør vondt' : v <= 8 ? 'Begrenser treningen' : 'Kan ikke trene');
  const sayWeek = (v) => tr(v <= 3 ? 'Dårlig' : v <= 5 ? 'Middels' : v <= 7 ? 'Bra' : v <= 9 ? 'Veldig bra' : 'Perfekt');
  const INJ_STATUS = [['aktiv', 'Gjør vondt nå'], ['under behandling', 'Får behandling'], ['gjenopptatt', 'Bra igjen']];
  const GOAL_KINDS = [['prosess', 'Prosess', 'Det du gjør hver uke'], ['prestasjon', 'Prestasjon', 'Et resultat du vil nå'], ['utvikling', 'Utvikling', 'Noe du vil bli bedre på']];
  const TEST_STEP = { s: 0.01, cm: 0.5, kg: 2.5, m: 20, reps: 1, repetisjoner: 1, sek: 1, "m/s": 0.05, W: 10, min: 0.1, "nivå": 0.5, "slag/min": 1, ms: 1 };
  function allWeighIns() {
    const m = new Map();
    for (const c of state.checkins) if (c.bodyMassKg != null) m.set(c.date, Number(c.bodyMassKg));
    for (const w of state.weighIns || []) m.set(w.date, Number(w.kg));
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([date, kg]) => ({ date, kg }));
  }

  function optionHtml(items, selected) {
    return Object.entries(items).map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(selected) ? ' selected' : ''}>${esc(l)}</option>`).join('');
  }
  // Valgliste med «Annet, skriv selv» til slutt. Et eget svar som er lagret fra før, vises i tekstfeltet.
  // Før skjemaet sendes, gjøres teksten om til selve verdien (se submit-lytteren), så FORMS leser den som vanlig.
  const OWN = '__own';
  function ownSelect(name, items, cur, attrs) {
    const custom = cur != null && cur !== '' && !Object.prototype.hasOwnProperty.call(items, cur);
    return `<span class="own-sel"><select name="${esc(name)}" data-own-sel ${attrs || ''}>${optionHtml(items, custom ? OWN : cur)}<option value="${OWN}"${custom ? ' selected' : ''}>Annet, skriv selv …</option></select>
      <input type="text" class="own-in" maxlength="80" placeholder="Skriv ditt eget svar" aria-label="Eget svar" value="${custom ? esc(cur) : ''}"${custom ? '' : ' hidden'}></span>`;
  }

  // ---------- Kosthold: matdagbok, matvaresøk og strekkodeskanner ----------
  // Søk går via serveren (/api/food), som slår opp i Matvaretabellen, Livsmedelsverket, USDA FoodData Central og Open Food Facts.
  // Hver loggført matvare lagrer næringsinnhold per 100 g, så dagbok og summer virker uten nett.

  const SCAN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 8V5.5a2 2 0 0 1 2-2H8M16 3.5h2.5a2 2 0 0 1 2 2V8M20.5 16v2.5a2 2 0 0 1-2 2H16M8 20.5H5.5a2 2 0 0 1-2-2V16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M7 8v8M10 8v8M12.5 8v8M15 8v8M17.5 8v8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  const SOURCE_TEXT = { mvt: 'Matvaretabellen', slv: 'Livsmedelsverket (Sverige)', fdc: 'USDA (USA)', off: 'Open Food Facts', kassal: 'Norsk dagligvare (Kassalapp)', est: 'Estimat for en typisk rett', egen: 'Egen', dish: 'Egen rett' };
  const NUT = Object.fromEntries(PC.NUTRIENTS.map((x) => [x.k, x]));

  const Food = {
    date: null,
    results: null,
    query: '',
    pick: null,
    meal: null,
    timer: null,
    seq: 0,
    entries(date) { return (state.foods || []).filter((x) => x.date === date); },
    recent() { return state.foodRecent || []; },
    // Personlig dagsbehov ut fra profil (alder, kjønn, høyde, hverdagsaktivitet, idrett), vekt, logget trening og søvn.
    need() {
      return PC.energyNeeds(Object.assign({}, state.athlete, Food.needInput()));
    },
    needInput() {
      const mon = weekStartOf(today());
      return { weightKg: latestWeight(), weighIns: state.weighIns, weekSessions: state.sessions.filter((x) => x.date >= mon), sessions: state.sessions, checkins: state.checkins, profileAnswers: state.profile && state.profile.answers, profileRaw: state.profile && state.profile.raw, profileOwn: state.profile && state.profile.own, reviews: state.reviews, foods: state.foods, injuries: state.injuries };
    },
    goal() {
      const g = foodGoalNow();
      if (g && g.kcal) return g;
      return Food.need();
    },
    async search(q) {
      const my = ++Food.seq;
      Food.query = q;
      if (q.trim().length < 2) { Food.results = null; paintFoodResults(); return; }
      Food.results = 'loading';
      paintFoodResults();
      try {
        const r = await api('GET', '/api/food/search?q=' + encodeURIComponent(q.trim()));
        if (my !== Food.seq) return;
        Food.results = r.items || [];
        Food.brandedDown = !!r.brandedUnavailable;
      } catch (e) {
        if (my !== Food.seq) return;
        Food.results = { error: e.status === 0 ? 'Ingen nettforbindelse. Søk krever nett, men nylig brukte matvarer virker uten.' : e.message };
      }
      paintFoodResults();
    },
    async barcode(code) {
      const r = await api('GET', '/api/food/barcode/' + encodeURIComponent(code));
      return r.item;
    },
    // Brukerens egen standardporsjon for en matvare («min porsjon»), lagret per matvare.
    withMine(item) { const g = item && state.myPortions && state.myPortions[item.id]; return g > 0 ? Object.assign({}, item, { myPortion: g }) : item; },
    amtItem() { const x = Food.previewItem; return x && x.ref && !x.portions ? Food.itemFor(x) : x; },
    // Matvaren bak en loggført linje, med mål (fedd, dl …): fra linjen selv eller fra «nylig brukt».
    itemFor(x) {
      if (x.portions) return x;
      const r = Food.recent().find((y) => y.id === x.ref);
      return Object.assign({}, x, { portions: (r && r.portions) || [] });
    },
    add(item, grams, meal, date, portion, amt) {
      const entry = {
        id: uid(), date, meal, grams: Math.round(grams * 10) / 10,
        name: item.name, brand: item.brand || '', source: item.source, ref: item.id, n: item.n, proc: item.proc || undefined,
        portions: (item.portions || []).slice(0, 12), portion: portion || null, amt: amt || null, createdAt: Date.now(),
      };
      state.foods = (state.foods || []).concat(entry);
      // Nylig brukt: siste 40 ulike matvarer, med porsjoner, til raske valg og bruk uten nett.
      const rest = Food.recent().filter((x) => x.id !== item.id);
      state.foodRecent = [{ id: item.id, name: item.name, brand: item.brand || '', source: item.source, n: item.n, proc: item.proc || undefined, portions: item.portions || [], lastGrams: entry.grams, lastAmt: entry.amt }]
        .concat(rest).slice(0, 40);
      touch();
      return entry;
    },
  };

  // ---------- Egne retter fra ingredienslister ----------
  // Lim inn tekst eller ta bilde/skjermbilde av ingrediensene. Serveren finner matvarene, appen regner ut
  // næringsinnholdet per 100 g og per porsjon, og retten lagres (Pro) så den kan logges med ett trykk.
  const dishItem = (d) => ({
    id: 'dish:' + d.id, dishId: d.id, name: d.name, source: 'dish', n: d.n,
    portions: [{ name: d.servings > 1 ? `porsjon (1/${d.servings})` : 'porsjon', g: Math.round(d.totalG / (d.servings || 1)) },
      ...(d.servings > 1 ? [{ name: 'hele retten', g: d.totalG }] : [])],
  });

  const Recipe = {
    editId: null, name: '', text: '', servings: 4, lines: null, busy: false, ocr: '', searchRow: null, searchResults: null, timer: null, seq: 0, mode: 'list', shot: null,
    start(dish, mode) {
      Object.assign(Recipe, { wasFood: false, est: null, editId: null, name: '', text: '', servings: mode === 'plate' ? 1 : 4, lines: null, busy: false, ocr: '', searchRow: null, searchResults: null, mode: mode === 'plate' ? 'plate' : 'list', shot: null });
      if (dish) {
        Recipe.editId = dish.id;
        Recipe.name = dish.name;
        Recipe.servings = dish.servings || 1;
        Recipe.text = (dish.ingredients || []).map((x) => x.raw || x.name).join('\n');
        Recipe.lines = (dish.ingredients || []).map((x) => Object.assign({}, x, { options: x.item ? [x.item] : [] }));
      }
    },
    setLines(lines) {
      Recipe.lines = (lines || []).map((l) => Object.assign(l, { options: [l.item, ...(l.alts || [])].filter(Boolean), off: l.optional && !l.grams }));
    },
    aiOn() { return AI.level() !== 'none' && AI.ready(); },
    // Bilde → AI leser ingrediensene (liste) eller anslår ingredienser og gram (tallerken).
    // Uten AI leses ingredienslister med tekstgjenkjenning på telefonen.
    async photo(file, mode) {
      if (!file) return;
      if (!Recipe.aiOn()) {
        if (mode === 'plate') { toast(AI.level() === 'none' ? 'Matbilde med AI er med i Utøver.' : 'AI er ikke satt opp på serveren ennå.', true); return; }
        await Recipe.ocrImage(file);
        return;
      }
      Recipe.ocr = mode === 'plate' ? 'Ser på maten og anslår mengdene…' : mode === 'dish' ? 'Ser på hele retten og anslår mengdene…' : 'Leser ingredienslisten…';
      Recipe.busy = true;
      paintRecipe();
      try {
        const image = await imgToData(file, 1400, 1500000);
        Recipe.shot = await imgToData(file, 360, 60000);
        const r = await api('POST', '/api/ai/food-photo', { image, mode, lang: LANG });
        if (r.kind === 'none' || !(r.lines || []).length) throw new Error(mode === 'list' ? 'Fant ingen ingredienser i bildet. Prøv et skarpere bilde.' : 'Fant ingen mat i bildet. Prøv et bilde rett ovenfra med god belysning.');
        Recipe.setLines(r.lines);
        // Ferdig mat (kind plate) har anslått vekt. Valgte brukeren ingrediensliste men tok bilde av maten, sier vi det.
        Recipe.est = r.kind === 'plate' && r.margin != null ? { ai: r.aiKcal, margin: r.margin, whole: Recipe.mode !== 'plate' } : null;
        Recipe.wasFood = mode === 'list' && r.kind === 'plate';
        if (Recipe.wasFood) toast(tr('Bildet viste ferdig mat, ikke en ingrediensliste. Mengdene er anslått fra bildet.'));
        if (!Recipe.name && r.title) Recipe.name = r.title;
        if (Recipe.mode !== 'plate') { Recipe.servings = r.servings || 1; Recipe.fixServings(!r.servings); }
        Recipe.text = Recipe.lines.map((l) => l.raw || l.name).join('\n');
      } catch (e) {
        toast(e.status === 0 ? 'Ingen nettforbindelse. Bildeanalysen krever nett.' : (e && e.message) || 'Klarte ikke å lese bildet', true);
      }
      Recipe.ocr = '';
      Recipe.busy = false;
      paintRecipe();
    },
    async parse(ocr) {
      if (Recipe.text.trim().length < 3) { toast('Lim inn ingrediensene først', true); return; }
      Recipe.busy = true;
      paintRecipe();
      try {
        const r = await api('POST', '/api/food/recipe', { text: Recipe.text, ocr: !!ocr });
        Recipe.setLines(r.lines);
        if (!Recipe.name && r.title) Recipe.name = r.title;
        if (r.servings) Recipe.servings = r.servings;
        Recipe.fixServings(!r.servings);
        if (!Recipe.lines.length) toast('Fant ingen ingredienser i teksten. Én ingrediens per linje, gjerne med mengde.', true);
      } catch (e) {
        toast(e.status === 0 ? 'Ingen nettforbindelse. Å finne ingrediensene krever nett.' : e.message, true);
      }
      Recipe.busy = false;
      paintRecipe();
    },
    pick(i, item) {
      const l = Recipe.lines[i];
      if (!l || !item) return;
      if (!l.options.some((o) => o.id === item.id)) l.options.unshift(item);
      l.item = item;
      if (!l.name) { l.name = item.name; l.raw = item.name; }
      const g = PC.ingredientGrams(l, item);
      const typed = l.amtText != null ? parseAmt(l.amtText, item) : null;
      if (typed) { l.grams = typed.grams; l.estimated = typed.guess; }
      else if (!l.userGrams && g.grams > 0) { l.grams = Math.round(g.grams * 10) / 10; l.estimated = g.estimated; }
      l.off = false;
      Recipe.searchRow = null;
      Recipe.searchResults = null;
      paintRecipe();
    },
    used() { return (Recipe.lines || []).filter((l) => !l.off && l.item && l.grams > 0); },
    // Antall porsjoner: står det ikke, regnes det ut fra totalvekten og en normal porsjon av retten.
    // Står det et urimelig tall (én porsjon på 1200 g brownies), foreslås et normalt antall.
    fixServings(missing) {
      const T = Recipe.totals();
      if (!T.count) return;
      const d = { name: Recipe.name, totalG: T.totalG, n: T.n, servings: Recipe.servings };
      if (missing) { Recipe.servings = Math.max(1, Math.min(50, Math.round(T.totalG / PC.normalPortion({ name: Recipe.name, n: T.n, source: 'oppskrift' }).g))); return; }
      const sv = PC.suggestServings(d);
      if (sv) Recipe.servings = sv;
    },
    totals() { return PC.dishNutrition(Recipe.used()); },
    async search(q) {
      const my = ++Recipe.seq;
      if (q.trim().length < 2) { Recipe.searchResults = null; paintRecipeSearch(); return; }
      Recipe.searchResults = 'loading';
      paintRecipeSearch();
      try {
        const r = await api('GET', '/api/food/search?q=' + encodeURIComponent(q.trim()));
        if (my === Recipe.seq) Recipe.searchResults = r.items || [];
      } catch (e) { if (my === Recipe.seq) Recipe.searchResults = { error: e.message }; }
      if (my === Recipe.seq) paintRecipeSearch();
    },
    save() {
      const dish = Recipe.build();
      if (!dish) return null;
      state.dishes = (state.dishes || []).filter((x) => x.id !== dish.id).concat(dish);
      touch();
      return dish;
    },
    build(fallbackName) {
      const T = Recipe.totals();
      const name = Recipe.name.trim() || fallbackName || '';
      if (!name) { toast('Gi retten et navn', true); return null; }
      if (!T.count) { toast('Ingen ingredienser med mengde', true); return null; }
      const keep = (it) => ({ id: it.id, name: it.name, brand: it.brand || '', source: it.source, n: it.n, portions: it.portions || [] });
      const dish = {
        id: Recipe.editId || uid(), name, servings: Math.max(1, Math.round(Recipe.servings) || 1), totalG: T.totalG, n: T.n,
        ingredients: Recipe.used().map((l) => ({ raw: l.raw || l.name, name: l.name, qty: l.qty, unit: l.unit, grams: l.grams, item: keep(l.item) })),
        updatedAt: Date.now(),
      };
      return dish;
    },
    // Tekstgjenkjenning på telefonen (Tesseract, lastes først her). Bildet sendes ikke noe sted.
    async ocrImage(file) {
      Recipe.ocr = 'Laster tekstgjenkjenning…';
      paintRecipeOcr();
      try {
        if (!window.Tesseract) {
          await new Promise((ok, fail) => {
            const sc = document.createElement('script');
            sc.src = 'vendor/ocr/tesseract.min.js';
            sc.onload = ok; sc.onerror = () => fail(new Error('Fikk ikke lastet tekstgjenkjenningen'));
            document.head.appendChild(sc);
          });
        }
        const base = new URL('vendor/ocr/', location.href).href;
        const worker = await window.Tesseract.createWorker('nor', 1, {
          workerPath: base + 'worker.min.js', corePath: base, langPath: base, workerBlobURL: false,
          logger: (m) => {
            if (m.status === 'recognizing text') { Recipe.ocr = `Leser teksten… ${Math.round((m.progress || 0) * 100)} %`; paintRecipeOcr(); }
            else if (/loading|initializ/.test(m.status || '')) { Recipe.ocr = 'Gjør klar tekstgjenkjenning…'; paintRecipeOcr(); }
          },
        });
        const { data } = await worker.recognize(file);
        await worker.terminate();
        const txt = String(data.text || '').replace(/\n{3,}/g, '\n\n').trim();
        if (!txt) throw new Error('Fant ingen tekst i bildet. Prøv et skarpere bilde, eller lim inn teksten.');
        Recipe.text = (Recipe.text.trim() ? Recipe.text.trim() + '\n' : '') + txt;
        Recipe.ocr = '';
        Recipe.lines = null;
        await Recipe.parse(true);
      } catch (e) {
        Recipe.ocr = '';
        paintRecipe();
        toast((e && e.message) || 'Klarte ikke å lese bildet', true);
      }
    },
  };

  function latestWeight() {
    const c = sortDesc(state.checkins.filter((x) => x.bodyMassKg != null), 'date')[0];
    const a = state.athlete;
    // Vekt fra profilen brukes når den er nyere enn siste veiing i innsjekken.
    if (a.weightKg && (!c || (a.weightAt || '') >= c.date)) return a.weightKg;
    return c ? c.bodyMassKg : null;
  }

  const fmtN = (v, unit) => {
    if (v == null) return '–';
    const d = unit === 'kcal' || v >= 100 ? 0 : v >= 10 ? 1 : v >= 1 ? 1 : 2;
    return fmt(v, d);
  };

  function macroBar(label, val, goal, color) {
    const pct = goal ? Math.min(100, Math.round(val / goal * 100)) : 0;
    return `<div class="mbar"><div class="mbar-top"><span>${esc(label)}</span><span><b>${fmt(val, 0)}</b>${goal ? ` / ${fmt(goal, 0)}` : ''} g</span></div>
      <div class="mbar-track"><i style="width:${pct}%;background:${color}"></i></div></div>`;
  }

  // Under tallene i dagboka: hvorfor målet er som det er, påminnelse for i dag, eller hva som mangler for å få et mål.
  function foodTargetNote(date, g, s) {
    if (!g) {
      return `<button type="button" class="food-need" data-open-sheet="food-goal">${glyph('target')}<span><b>Få ditt eget dagsmål</b>
        <small>Skriv inn vekten, så regner appen ut resten.</small></span><span class="chev">›</span></button>`;
    }
    const parts = [];
    if (g.sessions != null) parts.push(g.sessions ? `${glyph('run', 'inl')} ${g.planned ? 'Planlagt treningsdag' : 'Treningsdag'}: ${g.sessions} ${g.sessions === 1 ? 'økt' : 'økter'}, ${fmt(g.carbPerKg, 1)} g karbo per kg`
      : `${glyph('sleep', 'inl')} Hviledag: litt mindre energi og karbohydrater`);
    let tip = '';
    if (date === today() && g.sessions != null) {
      const list = Food.entries(date);
      const r = PC.intakeReminder({ kcal: s.kcal || 0, prot: s.prot || 0, carb: s.carb || 0, fat: s.fat || 0 }, g, new Date().getHours(), { logged: list.length > 0 });
      if (r && r.text) tip = `<div class="en-tip t-${r.tone}">${glyph(r.tone === 'warn' ? 'alert' : r.tone === 'ok' ? 'ok' : 'bulb')}<p>${esc(r.text)}</p></div>`;
    }
    return `${parts.length ? `<p class="food-why">${parts.join('')}</p>` : ''}${date === today() ? fdAroundHtml() : ''}${tip}`;
  }
  // S4 Mat i dag: når neste økt i dag er, og når du bør spise før og etter. Samme plan som Hjem og Ukestruktur.
  function fdAroundHtml() {
    const items = planTodayOrNull();
    if (!items) return '';
    const n = new Date();
    const f = PC.fuelAround(items, n.getHours() * 60 + n.getMinutes());
    if (!f) return '';
    const head = f.time ? `${esc(f.title)} ${esc(tr('kl.'))} ${esc(f.time)}` : esc(f.title);
    return `<div class="fd-around"><span class="fd-ar-ic" aria-hidden="true">${glyph('clock')}</span><span><b>${esc(tr('Rundt økta'))}: ${head}</b>
      ${f.pre ? `<small>${esc(tr('Før'))}: ${esc(trTimes(f.pre))}</small>` : ''}<small>${esc(tr('Etter'))}: ${esc(trTimes(f.post))}</small></span></div>`;
  }
  // Oversetter en setning med klokkeslett: tiden tas ut, setningen slås opp, og tiden settes inn igjen.
  function trTimes(t) {
    const m = String(t).match(/\d{2}:\d{2}/);
    return m ? tr(t.replace(m[0], '{t}')).replace('{t}', m[0]) : tr(t);
  }
  // Nylig brukt: det du pleier å spise, ett trykk åpner mengden (starter på én normal porsjon).
  function fdRecentHtml(d) {
    const rec = Food.recent().slice(0, 8);
    if (!rec.length) return '';
    return `<div class="fd-rec"><div class="lg-lbl">${esc(tr('Nylig brukt'))}</div><div class="fd-rec-row">${rec.map((x, i) => `<button type="button" class="fd-rc" data-food-hit="${i}" data-list="recent" data-meal="${PC.mealFor()}" data-date="${esc(d)}">
      <b>${esc(x.name)}</b><small>${x.lastGrams ? `${esc(tr('sist'))} ${fmt(x.lastGrams, 0)} g` : esc(tr('Legg til'))}</small></button>`).join('')}</div></div>`;
  }

  function foodSummaryHtml(date, compact) {
    const T = PC.foodTotals(Food.entries(date));
    const s = T.sum;
    const g = dayTarget(date) || Food.goal();
    const kcal = s.kcal || 0;
    const left = g ? g.kcal - kcal : null;
    const pct = g ? Math.min(100, Math.round(kcal / g.kcal * 100)) : 0;
    return `<div class="food-sum">
        ${compact ? '' : `<div class="fd-top"><span class="lg-lbl">Energi</span>
          <span class="fd-links"><button type="button" data-open-sheet="food-nutr" data-id="${esc(date)}">Næring</button><button type="button" data-open-sheet="food-goal">${foodGoalNow() ? 'Endre mål' : 'Dagsmål'}</button></span></div>`}
        <div class="food-kcal"><div><span class="big">${fmt(kcal, 0)}</span> <span class="muted">${g ? `av ${fmt(g.kcal, 0)} ` : ''}kcal</span></div>
          ${g ? `<span class="pill ${left < 0 ? 'warn' : ''}">${left < 0 ? `${fmt(-left, 0)} over` : `${fmt(left, 0)} igjen`}</span>` : ''}</div>
        ${g ? `<div class="mbar-track lg"><i style="width:${pct}%;background:var(--accent)"></i></div>` : ''}
        <div class="mbars">${macroBar('Protein', s.prot || 0, g && g.prot, 'var(--blue)')}${macroBar('Karbo', s.carb || 0, g && g.carb, 'var(--green)')}${macroBar('Fett', s.fat || 0, g && g.fat, 'var(--yellow, #ffcc00)')}</div>
        ${compact ? '' : foodTargetNote(date, g, s)}
      </div>`;
  }

  function foodHomeCard() {
    const t = today();
    const list = Food.entries(t);
    return `<h2>Kosthold i dag</h2>
      <button class="card tap" data-action="food-open">${list.length ? foodSummaryHtml(t, true)
        : `<b>Ingen mat logget i dag</b><div class="muted small">Søk eller skann strekkoden, så regner appen ut kalorier, makro og vitaminer.</div>`}</button>`;
  }

  function logSeg() {
    return `<div class="seg" role="group" aria-label="Hva vil du logge?">
      <button type="button" data-action="log-mode" data-id="okt" aria-pressed="${logMode !== 'mat'}">Økt</button>
      <button type="button" data-action="log-mode" data-id="mat" aria-pressed="${logMode === 'mat'}">Mat</button></div>`;
  }

  function foodDayName(d) {
    return d === today() ? tr('i dag') : d === PC.addDays(today(), -1) ? tr('i går')
      : new Date(d + 'T12:00').toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' });
  }

  function viewMat() {
    const d = Food.date || today();
    const entries = Food.entries(d);
    const label = foodDayName(d);
    const show = fdShow();
    const meals = Object.entries(PC.MEALS).map(([k, name]) => {
      const list = entries.filter((x) => x.meal === k);
      const sum = PC.foodTotals(list).sum;
      return `<div class="fd-meal">
        <div class="fd-mh"><b>${esc(name)}</b><span>${list.length ? fdEnergy(sum.kcal || 0, show) : ''}</span>
          <button type="button" class="fd-add" data-action="food-add" data-id="${k}" aria-label="Legg til i ${esc(name.toLowerCase())}">+</button></div>
        ${list.length ? fdMacroLine(sum) : ''}
        ${list.map((x) => { const a = PC.foodAmount(x); return `<button type="button" class="fd-item" data-open-sheet="food-entry" data-id="${esc(x.id)}">
            <span><b>${esc(x.name)}</b><small>${esc(x.brand ? x.brand + ' · ' : '')}${fmt(x.grams, 0)} g${entryAmountText(x) ? ' · ' + esc(entryAmountText(x)) : ''}</small></span>
            ${show === 'makro' ? `<span class="fd-mac">${fdMacroChips(a)}</span>` : `<em class="fd-en">${fdEnergy(a.kcal || 0, show)}</em>`}</button>`; }).join('')}</div>`;
    }).join('');
    const showSeg = `<div class="fd-show" role="group" aria-label="${esc(tr('Vis for hver matvare'))}"><span>${esc(tr('Vis per matvare'))}</span>
      ${[['kcal', 'kcal'], ['kj', 'kJ'], ['makro', tr('Makro')]].map(([k, l]) => `<button type="button" data-action="fd-show" data-id="${k}" aria-pressed="${show === k}">${esc(l)}</button>`).join('')}</div>`;
    const dishes = state.dishes || [];
    return `<div class="screen-head"><h1>Logg</h1></div>
      ${logSeg()}
      <div class="daynav"><button class="iconbtn" data-action="food-day" data-id="-1" aria-label="Forrige dag">‹</button>
        <label class="daypick"><b>${esc(label.charAt(0).toUpperCase() + label.slice(1))}</b>${glyph('calendar', 'inl')}
          <input type="date" name="food-date" value="${d}" max="${today()}" aria-label="${esc(tr('Velg dag'))}"></label>
        <button class="iconbtn" data-action="food-day" data-id="1" aria-label="Neste dag" ${d >= today() ? 'disabled' : ''}>›</button></div>
      <section class="card fd-sum">${foodSummaryHtml(d)}</section>
      <div class="fd-search"><button type="button" class="fd-q" data-action="food-add">${glyph('search')}<span>Søk etter mat</span></button>
        <button type="button" class="fd-scan" data-action="food-photo" aria-label="${esc(tr('Ta bilde av maten'))}">${glyph('camera')}</button>
        <button type="button" class="fd-scan" data-action="food-scan" aria-label="Skann strekkode eller QR-kode">${SCAN_ICON}</button></div>
      ${fdRecentHtml(d)}
      ${showSeg}
      <section class="card fd-meals">${meals}</section>
      <div class="lg-lbl fd-sec">Mine retter</div>
      <section class="card fd-meals">
        ${moreRows(dishes.map((x) => `<button type="button" class="fd-item" data-open-sheet="dish" data-id="${esc(x.id)}">
          <span><b>${esc(x.name)}</b><small>${x.servings} porsjon${x.servings > 1 ? 'er' : ''} · ${(x.ingredients || []).length} ingredienser</small></span>
          <em>${fmt((x.n.kcal || 0) * x.totalG / 100 / (x.servings || 1), 0)}</em></button>`), '')}
        <button type="button" class="fd-new" data-action="rec-new"><span class="fd-add" aria-hidden="true">+</span><span><b>Ny rett</b><small>Bilde av hele retten eller ingrediensliste</small></span></button>
      </section>
      <p class="muted small fd-src">Næringsinnhold fra Matvaretabellen (Mattilsynet), Livsmedelsverket, USDA FoodData Central, norske dagligvarer via Kassalapp og Open Food Facts. Merkevarer i Open Food Facts legges inn av frivillige og kan mangle vitaminer og mineraler.</p>`;
  }

  // Hva hver matvare i dagboken viser: kcal, kJ eller makro (protein, karbo, fett). Lagres på enheten.
  function fdShow() { const v = localStorage.getItem('pc.fdShow'); return v === 'kj' || v === 'makro' ? v : 'kcal'; }
  function fdEnergy(kcal, show) { return show === 'kj' ? `${fmt(kcal * 4.184, 0)} <small>kJ</small>` : `${fmt(kcal, 0)} <small>kcal</small>`; }
  const FD_MAC = [['prot', 'P', '#0a84ff'], ['carb', 'K', '#ff9f0a'], ['fat', 'F', '#bf5af2']];
  function fdMacroChips(a) { return FD_MAC.map(([k, l, c]) => `<i style="--mc:${c}"><b>${l}</b>${fmt(a[k] || 0, a[k] && a[k] < 10 ? 1 : 0)}</i>`).join(''); }
  // Måltidets makro: gram og en stripe som viser fordelingen av energien.
  function fdMacroLine(sum) {
    const e = FD_MAC.map(([k, , c]) => [c, (sum[k] || 0) * (k === 'fat' ? 9 : 4)]); const tot = e.reduce((x, y) => x + y[1], 0);
    return `<div class="fd-mm"><span class="fd-mbar">${tot ? e.map(([c, v]) => `<i style="flex:${v} 1 0;background:${c}"></i>`).join('') : ''}</span>
      ${FD_MAC.map(([k, l, c]) => `<span style="--mc:${c}"><i></i>${esc(tr({ P: 'Protein', K: 'Karbo', F: 'Fett' }[l]))} <b>${fmt(sum[k] || 0, 0)} g</b></span>`).join('')}</div>`;
  }
  // Retter (estimater og egne retter) vises per porsjon, matvarer og ingredienser per 100 g.
  function servingOf(x) {
    if (!x || (x.source !== 'est' && x.source !== 'dish')) return null;
    const np = PC.normalPortion(x);
    const p = { name: np.q > 1 ? `${np.q} ${np.k}` : np.k, g: np.g };
    const name = tr(p.name);
    return { name, short: name.replace(/\s*\(.*\)\s*/g, '').trim() || 'porsjon', g: p.g, kcal: ((x.n && x.n.kcal) || 0) * p.g / 100 };
  }
  function kcalText(x) {
    const s = servingOf(x);
    return s ? `${fmt(s.kcal, 0)} kcal per ${s.short} (${fmt(s.g, 0)} g) · ${fmt(x.n.kcal, 0)} kcal per 100 g` : `${fmt(x.n.kcal, 0)} kcal per 100 g`;
  }
  function foodHitHtml(x, i, list) {
    const s = servingOf(x);
    return `<button class="item tap food-hit" data-food-hit="${i}" data-list="${list}">
      <div><div class="t">${esc(x.name)}</div><div class="s">${esc(x.brand ? x.brand + ' · ' : '')}${esc(SOURCE_TEXT[x.source] || '')}${s ? ` · ${esc(s.name)} ${fmt(s.g, 0)} g` : ''}${x.lastGrams ? ` · sist ${fmt(x.lastGrams, 0)} g` : ''}</div></div>
      <span class="kc"><b>${fmt(s ? s.kcal : x.n.kcal, 0)}</b><small>${s ? 'kcal/' + esc(s.short) : 'kcal/100 g'}</small></span></button>`;
  }

  function foodResultsHtml() {
    const r = Food.results;
    const dishes = (state.dishes || []).map(dishItem);
    const q = (Food.query || '').trim().toLowerCase();
    const myHits = (q ? dishes.filter((d) => d.name.toLowerCase().includes(q)) : dishes).slice(0, 10);
    const mine = myHits.length ? `<h4 class="sec">Mine retter</h4><div class="list">${moreRows(myHits.map((x) => foodHitHtml(x, dishes.indexOf(x), 'dishes')), '', q ? 10 : 3)}</div>` : '';
    if (r == null) {
      const rec = Food.recent();
      return mine + (rec.length ? `<h4 class="sec">Nylig brukt</h4><div class="list">${moreRows(rec.slice(0, 15).map((x, i) => foodHitHtml(x, i, 'recent')), '')}</div>`
        : mine ? '' : '<p class="muted small" style="text-align:center;margin:18px 0">Skriv for eksempel «havregryn», «egg» eller et merke som «Tine».<br>Eller skann strekkoden på pakken.</p>');
    }
    if (r === 'loading') return mine + '<p class="muted small" style="text-align:center;margin:18px 0">Søker…</p>';
    if (r.error) return mine + `<div class="empty">${esc(r.error)}</div>`;
    if (!r.length) return mine + `<div class="empty">Fant ingen treff på «${esc(Food.query)}». Prøv et kortere eller annet ord.</div>`;
    // Matvarer: offisielle tabeller uten strekkode. Merkevarer: varer med strekkode (USDA og Open Food Facts).
    const est = r.map((x, i) => [x, i]).filter(([x]) => x.source === 'est');
    const isGen = (x) => x.source === 'mvt' || x.source === 'slv' || (x.source === 'fdc' && !x.code);
    const gen = r.map((x, i) => [x, i]).filter(([x]) => isGen(x));
    const br = r.map((x, i) => [x, i]).filter(([x]) => !isGen(x) && x.source !== 'est');
    const estHtml = est.length ? `<h4 class="sec">Retter (estimat)</h4><div class="list">${est.map(([x, i]) => foodHitHtml(x, i, 'results')).join('')}</div>` : '';
    const genHtml = gen.length ? `<h4 class="sec">Matvarer</h4><div class="list">${gen.map(([x, i]) => foodHitHtml(x, i, 'results')).join('')}</div>` : '';
    // Retter først når søket ser ut som et rettnavn («kebabpizza»), ellers etter de rene matvarene («egg»).
    const fold = (t) => String(t || '').toLowerCase();
    const estFirst = est.length && (!gen.length || fold(est[0][0].name).startsWith(q) || !fold(gen[0][0].name).startsWith(q));
    return mine + (estFirst ? estHtml + genHtml : genHtml + estHtml)
      + (br.length ? `<h4 class="sec">Merkevarer</h4><div class="list">${br.map(([x, i]) => foodHitHtml(x, i, 'results')).join('')}</div>` : '')
      + (Food.brandedDown ? '<p class="muted small">Merkevaresøket svarer ikke akkurat nå. Prøv igjen om litt.</p>' : '');
  }

  function paintFoodResults() {
    const el = $('#food-results');
    if (el) el.innerHTML = foodResultsHtml();
  }

  function foodPreviewHtml(item, grams) {
    const a = PC.foodAmount({ n: item.n, grams });
    const cell = (l, v, u) => `<div><b>${fmtN(v, u)}</b><span>${l}</span></div>`;
    return `<div class="food-prev">${cell('kcal', a.kcal, 'kcal')}${cell('protein', a.prot, 'g')}${cell('karbo', a.carb, 'g')}${cell('fett', a.fat, 'g')}</div>`;
  }

  function nutrientTableHtml(sum, has, count) {
    const groups = { makro: 'Energi og makro', detalj: 'Fett, sukker og salt', vitamin: 'Vitaminer', mineral: 'Mineraler' };
    return Object.entries(groups).map(([g, title]) => {
      const rows = PC.NUTRIENTS.filter((x) => x.group === g).map((x) => {
        const v = sum[x.k];
        const ref = x.ref || x.max;
        const pct = v != null && ref ? Math.round(v / ref * 100) : null;
        const partial = count != null && has && has[x.k] && has[x.k] < count;
        return `<div class="nrow"><span>${esc(x.label)}</span><span>${v == null ? '<span class="muted">mangler</span>' : `${fmtN(v, x.unit)} ${esc(x.unit)}${partial ? '<sup title="Noen matvarer mangler tall">*</sup>' : ''}`}</span>
          <span class="npct ${x.max && pct > 100 ? 'over' : ''}">${pct != null ? `${pct} %` : ''}</span>
          ${pct != null ? `<i class="nbar"><i style="width:${Math.min(100, pct)}%;${x.max ? 'background:var(--red)' : ''}"></i></i>` : ''}</div>`;
      }).join('');
      return `<h4 class="sec">${title}</h4><div class="ntable">${rows}</div>`;
    }).join('');
  }

  // Kort vurdering per makronæringsstoff, og en pil som åpner alle mikronæringsstoffer. I alle versjoner.
  const TONE_TEXT = { green: 'Svært bra', lightgreen: 'Bra', yellow: 'Moderat', red: 'Lite gunstig' };
  // Vurderingen tilpasses mengden og dagsbehovet ditt (eget mål eller beregnet behov).
  function insightRows(n, grams, proc) {
    const g = Food.goal();
    const list = PC.foodInsights(n, { grams, kcal: g && g.kcal, proc });
    return list.map((x) => `<div class="ins ${x.tone}">
        <i aria-hidden="true" title="${esc(TONE_TEXT[x.tone])}"></i><div><b>${esc(x.label)}</b><span>${esc(x.text)}</span></div></div>`).join('');
  }
  function foodInsightsHtml(n, grams, proc) {
    const g = Food.goal();
    const hint = g ? '' : `<p class="muted small" style="margin:-2px 2px 10px">Vurderingen bruker et vanlig dagsbehov (2000 kcal). Legg inn vekt i innsjekken og alder, høyde og aktivitet under <button type="button" class="back small" data-go="mer" data-sub="plan">Profil</button> for å tilpasse den til deg.</p>`;
    return `<div class="insights" id="food-ins" aria-live="polite" aria-label="Vurdering">${insightRows(n, grams, proc)}</div>${hint}
      <div class="ins-legend" aria-hidden="true">${Object.entries(TONE_TEXT).map(([k, t]) => `<span><i style="background:var(--${k})"></i>${t}</span>`).join('')}</div>
      <details class="ndetails"><summary><span>Mikronæringsstoffer og detaljer</span><span class="chev" aria-hidden="true">›</span></summary>
        <p class="muted small" style="margin:6px 2px 0">Per 100 g. Prosent er av omtrentlig dagsbehov for voksne.</p>${nutrientTableHtml(n)}</details>`;
  }

  // ---------- Mengde: skriv «2 ss», «1 fedd» eller «150 g» ----------
  // Måleenhetene vises på brukerens språk, men tolkes på norsk: oversatte navn byttes tilbake før PC.parseAmount.
  // Mål der entall og flertall er likt på norsk (fedd, glass) har egen flertallsrad i ordlisten: «fedd (flere)».
  const unitLabel = (u, q) => {
    if (q > 1 && u.one === u.many) { const k = u.many + ' (flere)', t = tr(k); if (t !== k) return t; }
    return tr(q > 1 ? u.many : u.one);
  };
  const amtOf = (fd) => { const [k, q] = String(fd.get('amt') || '').split('|'); return k && Number(q) > 0 ? { k, q: Number(q) } : null; };
  function parseAmt(text, item) {
    let t = String(text || '').toLowerCase();
    if (LANG !== 'nb') {
      const units = PC.unitsFor(item).flatMap((u) => [[unitLabel(u, 2), u.many], [tr(u.many), u.many], [tr(u.one), u.one]])
        .filter(([a, b]) => a && a.toLowerCase() !== b.toLowerCase()).sort((a, b) => b[0].length - a[0].length);
      // Hele ord: «2 cloves» skal ikke treffe «clove».
      const edge = (c) => c === undefined || /[\s\d(),.]/.test(c);
      for (const [a, b] of units) {
        const w = a.toLowerCase();
        const i = t.indexOf(w);
        if (i >= 0 && edge(t[i - 1]) && edge(t[i + w.length])) { t = t.slice(0, i) + b + t.slice(i + w.length); break; }
      }
    }
    return PC.parseAmount(t, item);
  }
  const amtText = (q, k, item) => {
    const u = PC.unitsFor(item).find((x) => x.k === k) || PC.AMOUNT_UNITS[k] || { one: k, many: k };
    return `${PC.qtyText(q)} ${unitLabel(u, q)}`;
  };
  // Linjen under feltet: «= 20 g» for mål, «≈ 2 ss» for gram.
  function amtEqHtml(a, item) {
    if (!a) return `<span class="muted">${esc(tr('Skriv f.eks. 2 ss, 1 fedd eller 150 g'))}</span>`;
    const est = a.guess ? ` <span class="muted">(${esc(tr('anslått'))})</span>` : '';
    if (a.k !== 'g') return `= <b>${fmt(a.grams, a.grams < 10 ? 1 : 0)} g</b>${est}`;
    const h = PC.gramsAs(a.grams, item);
    return h ? `≈ <b>${esc(amtText(h.qty, h.k, item))}</b>${h.guess ? ` <span class="muted">(${esc(tr('anslått'))})</span>` : ''}` : '';
  }
  // Startteksten i feltet: lagret mål («2 ss») hvis det fortsatt gir samme gram, ellers gram.
  function amtStart(item, grams, amt) {
    if (amt && amt.k && amt.q > 0) {
      const ug = PC.unitGrams(amt.k, item);
      if (ug && Math.abs(ug.g * amt.q - grams) < 0.6) return amtText(amt.q, amt.k, item);
    }
    return `${fmt(grams, grams < 10 ? 1 : 0)} g`;
  }
  function amountFieldHtml(item, grams, amt) {
    const units = PC.unitsFor(item).slice(0, 9);
    const start = amtStart(item, grams, amt);
    const a = parseAmt(start, item);
    return `<div class="amt">
      <div class="field" style="margin-bottom:8px"><span>${esc(tr('Mengde'))}</span>
        <div class="amt-row">
          <button type="button" class="amt-step" data-amt-step="-1" aria-label="${esc(tr('Mindre'))}">−</button>
          <input type="text" id="food-amt" value="${esc(start)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="${esc(tr('f.eks. 2 ss, 1 fedd eller 150 g'))}" aria-describedby="amt-eq">
          <button type="button" class="amt-step" data-amt-step="1" aria-label="${esc(tr('Mer'))}">+</button>
        </div></div>
      <p class="amt-eq" id="amt-eq" aria-live="polite">${amtEqHtml(a, item)}</p>
      <div class="chips amt-units" role="group" aria-label="${esc(tr('Velg mål'))}">${units.map((u) => `<button type="button" class="chip" data-amt-unit="${esc(u.k)}" aria-pressed="${a && a.k === u.k}">${u.k === 'g' ? esc(tr('gram')) : `1 ${esc(unitLabel(u, 1))}<small> ${u.guess ? '≈' : '='} ${fmt(u.g, u.g < 10 ? 1 : 0)} g</small>`}</button>`).join('')}</div>
      <input type="hidden" name="grams" id="food-grams" value="${a ? a.grams : ''}">
      <input type="hidden" name="amt" id="food-amt-k" value="${a && a.k !== 'g' ? esc(a.k + '|' + a.qty) : ''}">
    </div>`;
  }
  // Oppdaterer feltet etter at teksten er endret (skrevet, +/− eller valgt mål).
  function amtUpdate(item) {
    const inp = $('#food-amt');
    if (!inp || !item) return;
    const a = parseAmt(inp.value, item);
    const eq = $('#amt-eq');
    if (eq) eq.innerHTML = amtEqHtml(a, item);
    const gi = $('#food-grams');
    if (gi) gi.value = a ? a.grams : '';
    const ki = $('#food-amt-k');
    if (ki) ki.value = a && a.k !== 'g' ? a.k + '|' + a.qty : '';
    document.querySelectorAll('[data-amt-unit]').forEach((b) => b.setAttribute('aria-pressed', String(!!a && b.dataset.amtUnit === a.k)));
    if (!a || !(a.grams > 0)) return;
    const pv = $('#food-prev');
    if (pv) pv.innerHTML = foodPreviewHtml(item, a.grams);
    const ins = $('#food-ins');
    if (ins) ins.innerHTML = insightRows(item.n, a.grams, item.proc);
  }
  // + og −: gram i steg på 10 (50 over 500 g), mål i kvarte, halve eller hele.
  function amtStep(item, dir) {
    const inp = $('#food-amt');
    if (!inp) return;
    const a = parseAmt(inp.value, item) || { qty: 0, k: 'g' };
    let q = a.qty;
    if (a.k === 'g') { const st = q >= 500 ? 50 : 10; q = dir > 0 ? Math.floor(q / st) * st + st : Math.ceil(q / st) * st - st; q = Math.max(st, q); inp.value = `${q} g`; }
    else {
      const st = (dir > 0 ? q : q - 0.01) < 1 ? 0.25 : (dir > 0 ? q : q - 0.01) < 3 ? 0.5 : 1;
      q = Math.max(0.25, Math.round((q + dir * st) / st) * st);
      inp.value = amtText(q, a.k, item);
    }
    amtUpdate(item);
  }
  // Velg mål fra knappene under feltet.
  function amtPickUnit(item, k) {
    const inp = $('#food-amt');
    if (!inp) return;
    const a = parseAmt(inp.value, item);
    const ug = PC.unitGrams(k, item);
    if (!ug) return;
    // Gram: samme mengde i gram. Andre mål: start på 1, så justeres det med + og −.
    if (k === 'g') { inp.value = `${a ? fmt(a.grams, a.grams < 10 ? 1 : 0) : 100} g`; amtUpdate(item); return; }
    inp.value = amtText(1, k, item);
    amtUpdate(item);
  }
  // Teksten som vises i dagboken: «150 g · 1½ dl».
  function entryAmountText(x) {
    if (x.amt && x.amt.k && x.amt.q > 0) {
      const u = (PC.unitsFor(Food.itemFor(x)).find((y) => y.k === x.amt.k)) || PC.AMOUNT_UNITS[x.amt.k] || { one: x.amt.k, many: x.amt.k };
      return `${PC.qtyText(x.amt.q)} ${unitLabel(u, x.amt.q)}`;
    }
    return x.portion ? tr(x.portion) : '';
  }

  function foodAmountSheet(item, meal, grams) {
    // Standard er én normal porsjon av matvaren (aldri hele pakken). Sist brukte mengde vinner, med mindre den
    // var «hele pakken» eller «hele retten» og langt over en vanlig porsjon (gammel feil).
    const np = PC.normalPortion(item);
    const whole = (item.portions || []).find((p) => p.g > 0 && Math.abs(p.g - (item.lastGrams || 0)) < 0.6 && /^(hel|hele)\b/i.test(String(p.name)));
    const last = item.lastGrams && !(whole && item.lastGrams > np.g * 2.5) ? item.lastGrams : null;
    const g = grams || last || np.g;
    const npU = PC.unitsFor(item).find((u) => u.k === np.k);
    const startAmt = grams ? null : last ? item.lastAmt : npU ? { k: np.k, q: Math.round(np.g / npU.g * 2) / 2 || 1 } : null;
    const paid = true;
    return `<form data-form="food-add" novalidate>
      <p class="muted small" style="margin-top:-6px">${esc(item.brand ? item.brand + ' · ' : '')}${esc(SOURCE_TEXT[item.source] || '')} · ${kcalText(item)}</p>
      ${amountFieldHtml(item, g, startAmt)}
      <p class="amt-mine">${item.myPortion ? `${esc(tr('Din porsjon'))}: ${fmt(item.myPortion, 0)} g · <button type="button" class="linkbtn" data-action="food-myportion" data-id="reset">${esc(tr('Bruk normal porsjon igjen'))}</button>`
        : `${esc(tr('Normal porsjon'))}: ${fmt(np.g, 0)} g · <button type="button" class="linkbtn" data-action="food-myportion">${esc(tr('Lagre mengden som min porsjon'))}</button>`}</p>
      ${item.source === 'est' ? '<p class="muted small food-est">Dette er et anslag for en vanlig variant av retten. Størrelse, saus og oppskrift varierer, så de faktiske tallene kan avvike en del.</p>' : ''}
      <div id="food-prev">${foodPreviewHtml(item, g)}</div>
      ${servingOf(item) ? '<p class="muted small" style="margin:0 2px 8px">Energi i vurderingen gjelder mengden du velger. Øvrige tall i vurderingen er per 100 g.</p>' : ''}
      ${foodInsightsHtml(item.n, g, item.proc)}
      ${paid ? `<div class="field"><span>Måltid</span><select name="meal">${optionHtml(PC.MEALS, meal)}</select></div>
      <button class="btn block" type="submit">Legg til i dagboken</button>`
    : `${proLock('Matdagbok og dagsinntak', 'Lagre det du spiser og se kalorier, makro og vitaminer for hele dagen mot målet ditt.')}
      <button type="button" class="btn block ghost" data-action="food-add">Sjekk en annen matvare</button>`}</form>`;
  }

  function foodNutrSheet(date) {
    const T = PC.foodTotals(Food.entries(date));
    if (!T.count) return '<p class="muted">Ingen mat logget denne dagen.</p>';
    return `<p class="muted small" style="margin-top:-6px">Sum for ${T.count} matvarer. Prosent er av omtrentlig dagsbehov for voksne (nordiske anbefalinger 2023). For salt er det maksgrensen.
      ${Object.keys(T.has).some((k) => T.has[k] < T.count) ? 'Tall med * mangler for noen matvarer, så summen kan være for lav.' : ''}</p>
      ${nutrientTableHtml(T.sum, T.has, T.count)}`;
  }

  function recipeSummaryHtml() {
    const T = Recipe.totals();
    const serv = Math.max(1, Math.round(Recipe.servings) || 1);
    const pg = T.totalG / serv;
    const kcal = (T.n.kcal || 0) * T.totalG / 100;
    if (!T.count) return '<p class="muted small" style="margin:0">Velg matvare og mengde for ingrediensene, så regnes retten ut.</p>';
    const sv = Recipe.mode === 'plate' ? null : PC.suggestServings({ name: Recipe.name, totalG: T.totalG, n: T.n, servings: serv });
    const np = sv ? PC.normalPortion({ name: Recipe.name, n: T.n, source: 'oppskrift' }) : null;
    const warn = sv ? `<div class="rp-serv"><span><b>${esc(`${tr('Én porsjon blir')} ${fmt(pg, 0)} g ${tr('og')} ${fmt(kcal / serv, 0)} kcal.`)}</b>
        <small>${esc(`${tr('En vanlig porsjon er rundt')} ${fmt(np.g, 0)} g, ${tr('så retten rekker omtrent')} ${sv} ${tr('porsjoner')}.`)}</small></span>
        <button type="button" class="btn small" data-action="rec-serv-fix" data-id="${sv}">${esc(`${tr('Bruk')} ${sv}`)}</button></div>` : '';
    return `<p class="small" style="margin:0 0 8px"><b>${fmt(T.totalG, 0)} g</b> totalt · ${fmt(kcal, 0)} kcal ${Recipe.mode === 'plate' ? 'i alt' : 'for hele retten'} · ${fmt(T.n.kcal, 0)} kcal per 100 g</p>
      ${warn}<p class="muted small" style="margin:0 0 6px">Per porsjon (${fmt(pg, 0)} g):</p>${foodPreviewHtml({ n: T.n }, pg)}`;
  }

  // Én ingrediens: matvaren som er funnet, hva som stod, mengde, og knapper for å bytte eller fjerne.
  // Matbilde: hvor sikkert anslaget er. Målet er maks ±100 kcal for hele måltidet.
  function estHtml(T) {
    const e = Recipe.est; const db = Math.round(T.n && T.totalG ? (T.n.kcal || 0) * T.totalG / 100 : 0);
    const gap = e.ai ? Math.abs(db - e.ai) : 0;
    const ok = e.margin <= 100 && gap <= 100;
    return `<div class="rp-est${ok ? ' ok' : ''}"><span class="rp-est-v"><b>${db}</b><small>${esc(tr(e.whole ? 'kcal hele retten' : 'kcal'))}</small></span>
      <span class="rp-est-t"><b>${esc(ok ? `${tr('Sikkert anslag')} · ±${Math.max(25, e.margin)} kcal` : `${tr('Usikkert anslag')} · ±${e.margin} kcal`)}</b>
      <small>${esc(ok ? tr('Innenfor ±100 kcal. Juster gjerne mengdene hvis du vet dem.') : tr('Sjekk ingrediensene som er merket Usikker. Med riktig mengde på dem kommer du innenfor ±100 kcal.'))}</small></span></div>`;
  }
  function recipeRowHtml(l, i) {
    if (l.off) {
      return `<div class="rec-row off"><span class="rr2-off">${esc(tr('Ikke med'))}: ${esc(l.raw || l.name || '')}</span>
        <button type="button" class="chip mini" data-rec-undo="${i}">${esc(tr('Ta med'))}</button></div>`;
    }
    const search = Recipe.searchRow === i
      ? `<div class="food-search" style="margin-top:8px"><input type="search" id="rec-q" placeholder="Søk etter matvare" value="${esc(l.query != null ? l.query : l.name || '')}" autocomplete="off" aria-label="Søk etter matvare"></div><div id="rec-results">${recipeSearchHtml()}</div>` : '';
    const miss = !l.item;
    const flag = miss ? `<span class="rr2-tag miss">${esc(tr('Mangler matvare'))}</span>`
      : l.unsure ? `<span class="rr2-tag chk">${esc(tr('Usikker'))}</span>`
        : l.estimated && !l.userGrams ? `<span class="rr2-tag chk">${esc(tr('Anslått mengde'))}</span>` : '';
    const raw = l.raw || l.name || '';
    const showRaw = raw && (!l.item || raw.toLowerCase() !== String(l.item.name).toLowerCase());
    const alts = (l.options || []).filter((o) => !l.item || o.id !== l.item.id).slice(0, 2);
    return `<div class="rec-row${miss ? ' miss' : flag ? ' chk' : ''}">
      <div class="rr2-h"><span class="rr2-n"><b>${esc(miss ? tr('Fant ikke matvaren') : l.item.name)}</b>${showRaw ? `<small>${esc(tr(Recipe.mode === 'plate' ? 'AI så' : 'Fra listen'))}: ${esc(raw)}</small>` : ''}</span>
        ${flag}<button type="button" class="rr2-x" data-rec-x="${i}" aria-label="${esc(tr('Fjern'))} ${esc(raw)}">${glyph('close')}</button></div>
      ${miss ? '' : `<div class="rr2-amt"><input type="text" class="rec-amt" data-rec-amt="${i}" value="${esc(recAmtValue(l))}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${esc(tr('f.eks. 2 ss'))}" aria-label="${esc(tr('Mengde'))}">
        <div class="rec-eq small" id="rec-eq-${i}">${recEqHtml(l, i)}</div></div>`}
      ${Recipe.searchRow === i ? '' : `<div class="rr2-act"><button type="button" class="rr2-btn${miss ? ' main' : ''}" data-rec-swap="${i}">${glyph(miss ? 'search' : 'swap')}<span>${esc(tr(miss ? 'Finn matvare' : 'Bytt matvare'))}</span></button>
        ${alts.map((o) => `<button type="button" class="chip mini rr2-alt" data-rec-alt="${i}" data-j="${(l.options || []).indexOf(o)}">${esc(o.name.length > 28 ? o.name.slice(0, 27) + '…' : o.name)}</button>`).join('')}</div>`}
      ${search}</div>`;
  }

  // Mengden i en ingredienslinje: skrevet tekst («3 fedd»), ellers gram.
  function recAmtValue(l) {
    if (l.amtText != null) return l.amtText;
    const g = Number(l.grams) || 0;
    return g > 0 ? `${fmt(g, g < 10 ? 1 : 0)} g` : '';
  }
  function recEqHtml(l, i) {
    if (!l.item) return '';
    const a = parseAmt(recAmtValue(l), l.item);
    const est = '';
    const chips = PC.unitsFor(l.item).filter((u) => u.k !== 'g').slice(0, 4).map((u) => `<button type="button" class="chip mini" data-rec-unit="${i}" data-k="${esc(u.k)}">${esc(unitLabel(u, 1))}</button>`).join('');
    return `<span class="rec-eqv">${amtEqHtml(a, l.item)}${est}</span>${chips ? `<span class="rec-units">${chips}</span>` : ''}`;
  }
  function recAmtSet(i, text) {
    const l = Recipe.lines && Recipe.lines[i];
    if (!l) return;
    l.amtText = text;
    const a = l.item ? parseAmt(text, l.item) : null;
    if (a) { l.grams = a.grams; l.userGrams = true; l.estimated = a.guess; }
    else if (!String(text).trim()) { l.grams = 0; l.userGrams = true; }
    const eq = $('#rec-eq-' + i);
    if (eq) eq.innerHTML = recEqHtml(l, i);
    paintRecipeSum();
  }
  // Trykk på et mål i en ingredienslinje: 1 av det målet.
  function recAmtPick(i, k) {
    const l = Recipe.lines && Recipe.lines[i];
    if (!l || !l.item) return;
    const ug = PC.unitGrams(k, l.item);
    if (!ug) return;
    const text = amtText(1, k, l.item);
    const inp = document.querySelector(`[data-rec-amt="${i}"]`);
    if (inp) inp.value = text;
    recAmtSet(i, text);
  }

  function recipeSearchHtml() {
    const r = Recipe.searchResults;
    if (r == null) return '';
    if (r === 'loading') return '<p class="muted small">Søker…</p>';
    if (r.error) return `<p class="muted small">${esc(r.error)}</p>`;
    if (!r.length) return '<p class="muted small">Ingen treff.</p>';
    return `<div class="list" style="margin-top:6px">${r.slice(0, 8).map((x, j) => `<button type="button" class="item tap" data-rec-pick="${j}">
      <div><div class="t">${esc(x.name)}</div><div class="s">${esc(x.brand ? x.brand + ' · ' : '')}${esc(SOURCE_TEXT[x.source] || '')}</div></div>
      <span class="pill">${fmt(x.n.kcal, 0)} kcal</span></button>`).join('')}</div>`;
  }

  function recipeBodyHtml() {
    const ai = Recipe.aiOn();
    const plate = Recipe.mode === 'plate';
    const nameField = `<div class="field"><span>${esc(tr(plate ? 'Navn på måltidet' : 'Navn på retten'))}</span><input type="text" id="rec-name" maxlength="60" placeholder="${esc(tr(plate ? 'For eksempel middag' : 'For eksempel butter chicken'))}" value="${esc(Recipe.name)}"></div>`;
    const busy = Recipe.busy || Recipe.ocr ? `<div class="rp-busy" id="rec-ocr"><span class="rp-spin" aria-hidden="true"></span><span>${esc(tr(Recipe.ocr || 'Finner ingrediensene…'))}</span></div>` : '<div id="rec-ocr"></div>';
    const pick = (mode, cap, ic, t, sub) => `<label class="rp-tile${cap ? ' main' : ''}">${glyph(ic)}<span><b>${esc(tr(t))}</b><small>${esc(tr(sub))}</small></span>
      <input type="file" accept="image/*" ${cap ? 'capture="environment"' : ''} data-rec-photo="${mode}" hidden ${Recipe.busy ? 'disabled' : ''}></label>`;
    if (!Recipe.lines && plate) {
      if (!ai) return AI.level() === 'none' ? proLock('Matbilde med AI', 'Ta bilde av maten, så finner AI ingrediensene og anslår vekten.') : `<p class="muted">${esc(tr('AI er ikke satt opp på serveren ennå.'))}</p>`;
      return `<div class="rp-hero">${glyph('plate')}<p>${esc(tr('Ta bilde av maten rett ovenfra. AI finner ingrediensene og anslår vekten av hver, så kan du rette før du logger.'))}</p></div>
        ${busy}
        <div class="rp-tiles">${pick('plate', true, 'camera', 'Ta bilde', 'Med kameraet')}${pick('plate', false, 'image', 'Velg bilde', 'Fra bildene dine')}</div>
        <p class="muted small" style="margin-top:12px">${esc(tr('Bildet sendes til AI-tjenesten for analyse og lagres ikke. Vekten er et anslag.'))}</p>`;
    }
    if (!Recipe.lines) {
      return `${nameField}${busy}
        ${ai ? `<div class="rp-dish">${pick('dish', true, 'plate', 'Bilde av hele retten', 'Gryte, langpanne, form eller pizza. AI anslår alt og hvor mange porsjoner det blir.')}</div>
        <p class="rp-or">${esc(tr('Eller fra en ingrediensliste'))}</p>` : ''}
        <div class="rp-tiles">${pick('list', !ai, 'camera', 'Ta bilde av listen', 'Oppskrift eller pakke')}${pick('list', false, 'image', 'Skjermbilde', 'Av oppskriften')}
          ${navigator.clipboard && navigator.clipboard.readText ? `<button type="button" class="rp-tile" data-action="rec-paste">${glyph('paste')}<span><b>${esc(tr('Lim inn'))}</b><small>${esc(tr('Kopiert tekst'))}</small></span></button>` : ''}</div>
        <div class="field" style="margin-top:12px"><span>${esc(tr('Eller skriv ingrediensene, én per linje'))}</span><textarea id="rec-text" rows="6" placeholder="600 g kyllingfilet&#10;2 dl yoghurt naturell&#10;3 fedd hvitløk&#10;1 boks hakkede tomater">${esc(Recipe.text)}</textarea></div>
        <p class="muted small" style="margin:0 0 12px">${esc(tr(ai ? 'Bilde av listen: kun for skrevne ingredienslister. AI leser bare det som står, med mengde. Har du bilde av ferdig mat, bruk Bilde av hele retten.' : 'Tekst fra bilder leses på telefonen, og bildet sendes ikke noe sted.'))}</p>
        <button type="button" class="btn block" data-action="rec-parse" ${Recipe.busy ? 'disabled' : ''}>${esc(tr(Recipe.busy ? 'Finner ingrediensene…' : 'Finn ingrediensene'))}</button>`;
    }
    const T = Recipe.totals();
    const serv = Math.max(1, Math.round(Recipe.servings) || 1);
    const live = Recipe.lines.filter((l) => !l.off);
    const need = live.filter((l) => !l.item || l.unsure || (l.estimated && !l.userGrams)).length;
    const guide = `<div class="rp-guide${need ? '' : ' ok'}"><b>${esc(need ? `${need} ${tr(need === 1 ? 'ingrediens bør sjekkes' : 'ingredienser bør sjekkes')}` : tr('Alt ser riktig ut'))}</b>
      <small>${esc(tr('Skriv mengden rett i feltet, for eksempel 150 g, 2 dl eller 1 stk. Bytt matvare hvis treffet er feil, eller fjern det som ikke skal med.'))}</small></div>`;
    return `${Recipe.shot ? `<img class="rp-shot" src="${esc(Recipe.shot)}" alt="">` : ''}${nameField}
      ${plate ? '' : `<div class="field"><span>Antall porsjoner</span><input type="number" inputmode="numeric" min="1" max="50" id="rec-serv" value="${esc(Recipe.servings)}"></div>`}
      <section class="card" id="rec-sum" style="padding:12px">${recipeSummaryHtml()}</section>
      ${Recipe.est ? `<div id="rec-est">${estHtml(T)}</div>` : ''}
      <h4 class="sec">${esc(tr('Ingredienser'))} <span class="muted small">${live.length}</span></h4>
      ${guide}
      <div class="rec-list">${Recipe.lines.map(recipeRowHtml).join('')}</div>
      <button type="button" class="addrow" data-action="rec-addline">+ ${esc(tr('Legg til ingrediens'))}</button>
      ${T.count && !plate ? `<h4 class="sec">Vurdering</h4><p class="muted small" style="margin:-4px 2px 8px">Energi og mettet fett gjelder én porsjon. Øvrige tall er per 100 g.</p><div id="rec-ins">${foodInsightsHtml(T.n, T.totalG / serv)}</div>` : ''}
      ${plate ? `<button type="button" class="btn block" style="margin-top:14px" data-action="rec-log">${esc(tr('Logg måltidet'))}</button>
         <button type="button" class="btn block ghost" style="margin-top:10px" data-action="rec-save-log">${esc(tr('Lagre som rett og logg'))}</button>`
      : `<button type="button" class="btn block" style="margin-top:14px" data-action="rec-save">${Recipe.editId ? 'Lagre endringene' : 'Lagre retten'}</button>
         <button type="button" class="btn block ghost" style="margin-top:10px" data-action="rec-save-log">Lagre og logg én porsjon</button>`}
      <button type="button" class="btn block ghost" style="margin-top:10px" data-action="rec-back">${esc(tr(plate || Recipe.est ? 'Ta nytt bilde' : 'Endre teksten'))}</button>`;
  }

  function paintRecipe() {
    const el = $('#recipe-body');
    if (!el) return;
    const keep = document.activeElement && document.activeElement.id;
    el.innerHTML = recipeBodyHtml();
    if (keep) { const k = document.getElementById(keep); if (k) k.focus(); }
  }
  function paintRecipeSum() {
    const s1 = $('#rec-sum');
    if (s1) s1.innerHTML = recipeSummaryHtml();
    const ins = $('#rec-ins');
    const T = Recipe.totals();
    if (ins && T.count) ins.innerHTML = foodInsightsHtml(T.n, T.totalG / Math.max(1, Math.round(Recipe.servings) || 1));
    const est = $('#rec-est');
    if (est && Recipe.est) est.innerHTML = estHtml(T);
  }
  function paintRecipeSearch() { const el = $('#rec-results'); if (el) el.innerHTML = recipeSearchHtml(); }
  function paintRecipeOcr() { if (Recipe.lines) return; paintRecipe(); }

  function dishSheet(d) {
    const it = dishItem(d);
    return `<p class="muted small" style="margin-top:-6px">Egen rett · ${d.servings} porsjon${d.servings > 1 ? 'er' : ''} · ${fmt(d.totalG, 0)} g · ${fmt(d.n.kcal, 0)} kcal per 100 g</p>
      <p class="muted small" style="margin:0 0 6px">Per porsjon (${fmt(it.portions[0].g, 0)} g):</p>${foodPreviewHtml(it, it.portions[0].g)}
      <h4 class="sec">Ingredienser</h4>
      <div class="list">${(d.ingredients || []).map((x) => `<div class="item"><div><div class="t">${esc(x.item.name)}</div><div class="s">${esc(x.raw || '')}</div></div><span class="pill">${fmt(x.grams, 0)} g</span></div>`).join('')}</div>
      <button type="button" class="btn block" style="margin-top:14px" data-action="dish-log" data-id="${esc(d.id)}">Logg en porsjon</button>
      <button type="button" class="btn block ghost" style="margin-top:10px" data-action="dish-edit" data-id="${esc(d.id)}">Endre retten</button>
      <button type="button" class="btn block danger" style="margin-top:10px" data-action="dish-del" data-id="${esc(d.id)}">Slett retten</button>`;
  }

  // Forklaring av det beregnede dagsbehovet.
  function needExplainHtml(x) {
    const row = (a, b) => `<div class="needrow"><span>${a}</span><b>${b}</b></div>`;
    return `<div class="card" style="margin:-6px 0 14px;padding:12px">
      <p class="small" style="margin:0 0 8px"><b>Forslag for deg: ${fmt(x.kcal, 0)} kcal</b> · ${x.prot} g protein · ${x.carb} g karbo · ${x.fat} g fett</p>
      ${row('Idrett og mål', esc(tr(x.sport)) + ' · ' + esc(tr(PC.GOALS[x.goal] || x.goal || '')))}
      ${row('Hvilestoffskifte', fmt(x.bmr, 0) + ' kcal')}
      ${row('Hverdagsaktivitet (× ' + fmt(x.pal, 2) + ')', '+' + fmt(x.base - x.bmr, 0) + ' kcal')}
      ${row(`Trening (snitt ${x.trainingMin} min/dag)`, '+' + fmt(x.training, 0) + ' kcal')}
      ${row('Karbohydrater etter treningsmengde', fmt(x.carbPerKg, 1) + ' g/kg')}
      ${row('Protein', fmt(x.protPerKg, 1) + ' g/kg')}
      ${x.sleep != null ? row('Søvn siste 14 dager', fmt(x.sleep) + ' t') : ''}
      ${x.notes.map((t) => `<p class="small" style="margin:8px 0 0">${esc(t)}</p>`).join('')}
      ${x.missing.length ? `<p class="muted small" style="margin:8px 0 0">Mangler ${esc(x.missing.join(', '))}. <button type="button" class="back small" data-go="mer" data-sub="plan">Fyll ut profilen</button></p>` : ''}
      <p class="muted small" style="margin:8px 0 0">Brukes også til å vurdere matvarene: energi og mettet fett ses mot behovet ditt.</p></div>`;
  }

  // Dagsmål: ferdig utregnede forslag per mål. Ingen tomme felter; tallene justeres dag for dag etter treningen.
  function fgCardsHtml(w) {
    const cur = state.athlete.foodGoal ? null : PC.goalOf(state.athlete);
    const extra = w ? { weightKg: w } : {};
    const cards = Object.keys(PC.GOALS).map((k) => {
      const n = needFor(Object.assign({ goal: k }, extra));
      if (!n) return '';
      const cut = k === 'vektned' || k === 'vektklasse';
      const held = cut && !n.cutOk;
      return `<button type="button" class="fg-card${k === cur ? ' on' : ''}" data-action="fg-pick" data-goal="${k}">
        <div class="fg-top"><b>${esc(tr(PC.GOALS[k]))}</b>${k === cur ? `<span class="fg-tag">${esc(tr('Valgt'))}</span>` : ''}</div>
        <p>${esc(tr(PC.GOAL_INFO[k]))}</p>
        <div class="fg-num"><b>${fmt(n.kcal, 0)}</b><span>${esc(tr('kcal per dag i snitt'))}</span></div>
        <div class="fg-mac"><span><b>${n.prot} g</b> ${esc(tr('protein'))}</span><span><b>${n.carb} g</b> ${esc(tr('karbo'))}</span><span><b>${n.fat} g</b> ${esc(tr('fett'))}</span></div>
        ${held ? `<p class="fg-held">${glyph('alert', 'inl')} ${esc(tr(n.lowEA ? 'Uten underskudd: kartleggingen tyder på at du trenger mer energi nå.' : n.age != null && n.age < 18 ? 'Uten underskudd: under 18 år trenger kroppen energi til å vokse.' : 'Du er allerede innenfor vektklassen, så målet holder vekten.'))}</p>` : ''}
      </button>`;
    }).join('');
    return cards;
  }
  function foodGoalSheet() {
    const cg = coachFoodGoal();
    if (cg) {
      const by = (coachSet.settings && coachSet.settings.byName) || 'treneren';
      return `<div class="fg"><div class="fg-own"><b>${esc(tr('Satt av'))} ${esc(by)}</b></div>
        <div class="fg-card on" style="cursor:default"><div class="fg-num"><b>${fmt(cg.kcal, 0)}</b><span>${esc(tr('kcal per dag i snitt'))}</span></div>
          <div class="fg-mac">${cg.prot ? `<span><b>${cg.prot} g</b> ${esc(tr('protein'))}</span>` : ''}${cg.carb ? `<span><b>${cg.carb} g</b> ${esc(tr('karbo'))}</span>` : ''}${cg.fat ? `<span><b>${cg.fat} g</b> ${esc(tr('fett'))}</span>` : ''}</div>
          ${cg.note ? `<p>${esc(cg.note)}</p>` : ''}</div>
        <p class="muted small">${esc(tr('Tallene er et snitt. Du får mer på treningsdager og mindre på hviledager. Snakk med treneren om du vil endre målet.'))}</p>
        <button type="button" class="btn block ghost" data-action="chat-coach">${esc(tr('Send melding til treneren'))}</button></div>`;
    }
    const w = latestWeight();
    const sug = Food.need();
    const g = Food.goal() || {};
    const own = !!state.athlete.foodGoal;
    return `<div class="fg">
      ${w ? vpCardHtml(state.athlete.weightPlan) : ''}
      ${w ? '' : `<div class="fg-weight"><p class="small" style="margin:0 0 8px">${esc(tr('Skriv inn vekten din, så regner appen ut alt for deg.'))}</p>
        <div class="field" style="margin:0"><span>${esc(tr('Vekt (kg)'))}</span><input id="fg-w" type="text" inputmode="decimal" autocomplete="off" placeholder="70"></div></div>`}
      <p class="muted small" style="margin:${w ? '-6px' : '12px'} 0 10px">${esc(tr('Velg det målet som passer deg. Tallene er regnet ut fra profilen, kartleggingen og treningen din, og blir høyere på treningsdager.'))}</p>
      ${own ? `<div class="fg-own">${esc(tr('Du bruker egne tall nå'))}: <b>${fmt(g.kcal, 0)} kcal</b>. <button type="button" class="back small" data-action="food-goal-reset">${esc(tr('Bruk forslaget'))}</button></div>` : ''}
      <div id="fg-sug" class="fg-list">${w ? fgCardsHtml() : `<p class="muted small fg-wait">${esc(tr('Forslagene kommer her når du har skrevet inn vekten.'))}</p>`}</div>
      ${sug ? `<details class="ndetails fg-more"><summary><span>${esc(tr('Slik er tallene regnet ut'))}</span><span class="chev" aria-hidden="true">›</span></summary>${needExplainHtml(sug)}</details>` : ''}
      ${sug ? `<details class="ndetails fg-more"><summary><span>${esc(tr('Juster tallene selv'))}</span><span class="chev" aria-hidden="true">›</span></summary>
        <form data-form="food-goal" novalidate style="margin-top:10px">
          <p class="muted small" style="margin:0 0 8px">${esc(tr('Fylt ut med forslaget ditt. Endre bare det du vil, for eksempel etter avtale med ernæringsfysiolog.'))}</p>
          <div class="field"><span>${esc(tr('Kalorier per dag'))}</span><input type="text" inputmode="numeric" autocomplete="off" name="kcal" value="${esc(g.kcal || '')}"></div>
          <div class="grid2" style="margin:0">
            <div class="field"><span>${esc(tr('Protein (g)'))}</span><input type="text" inputmode="numeric" autocomplete="off" name="prot" value="${esc(g.prot ?? '')}"></div>
            <div class="field"><span>${esc(tr('Karbo (g)'))}</span><input type="text" inputmode="numeric" autocomplete="off" name="carb" value="${esc(g.carb ?? '')}"></div>
            <div class="field"><span>${esc(tr('Fett (g)'))}</span><input type="text" inputmode="numeric" autocomplete="off" name="fat" value="${esc(g.fat ?? '')}"></div></div>
          <button class="btn block" type="submit">${esc(tr('Lagre egne tall'))}</button></form></details>` : ''}
    </div>`;
  }
  // Hurtigvalg i ukeoppfølgingen. Tredje felt = noe som trakk ned.
  const WEEK_TAGS = [
    ['Trening', [['gjennomfort', 'Gjennomført trening'], ['fulgt', 'Fulgt planen'], ['styrke', 'Økt styrke'], ['kondis', 'Bedre kardiovaskulær utholdenhet'], ['vunnet', 'Vunnet'], ['pers', 'Ny pers'], ['teknikk', 'Bedre teknikk']]],
    ['Hode', [['disiplin', 'Disiplin'], ['motivasjon', 'Motivasjon'], ['humor', 'Godt humør'], ['fokus', 'Fokus']]],
    ['Kropp', [['sovn', 'God søvn'], ['energi', 'Mye energi'], ['kosthold', 'Spiste bra'], ['restitusjon', 'Restituerte godt']]],
    ['Trakk ned', [['lite-sovn', 'Lite søvn', 1], ['sliten', 'Sliten', 1], ['vondt', 'Vondt eller skade', 1], ['syk', 'Syk', 1], ['stress', 'Stress', 1], ['lite-tid', 'Lite tid', 1]]],
  ];
  const WEEK_TAG_TXT = Object.fromEntries(WEEK_TAGS.flatMap(([, l]) => l.map(([k, t, n]) => [k, [t, !!n]])));

  // ---------- Idé: tre øktforslag ut fra aktivitet, tid og hvor tungt ----------
  // RPE forklart med pratetesten, så den er lett å forstå.
  const RPE_LEVELS = [
    [2, 'Lett', 'Du kan synge'], [4, 'Rolig', 'Du kan prate i hele setninger'], [6, 'Hardt', 'Bare korte setninger'],
    [8, 'Veldig hardt', 'Bare noen få ord'], [10, 'Maks', 'Du kan ikke prate'],
  ];
  const rpeWord = (n) => (n == null ? '' : n <= 3 ? 'Lett' : n <= 5 ? 'Rolig' : n <= 7 ? 'Hardt' : n <= 9 ? 'Veldig hardt' : 'Maks');
  const FAM = {
    squat: ['squat', 'squatBar', 'frontSquat', 'goblet', 'lunge', 'splitSquat', 'bulgarian', 'stepUp'],
    hinge: ['hinge', 'rdl', 'hipThrust', 'singleLegRdl', 'sumoDl', 'nordic'],
    push: ['bench', 'benchDb', 'inclineDb', 'pushup', 'ohp', 'dbPress', 'dip'],
    pull: ['row', 'dbRow', 'pullup', 'latPulldown', 'seatedRow', 'facePull'],
    arms: ['curl', 'triceps', 'lateralRaise', 'skullcrusher', 'pushdown', 'reverseFly'],
    core: ['plank', 'sidePlank', 'deadBug', 'pallof', 'woodchop', 'legRaise', 'hangingLegRaise', 'birdDog', 'abRollout'],
    power: ['squatJump', 'boxJump', 'broadJump', 'clean', 'kbSwing', 'ballSlam', 'pushPress'],
    cond: ['run', 'bike', 'rower', 'skiErg', 'jumpRope', 'burpee', 'mountainClimber', 'highKnees'],
    mob: ['hamstringStretch', 'hipFlexorStretch', 'legSwing', 'catCow', 'worldsGreatest', 'thoracicRotation'],
  };
  const IDEA_T = {
    styrke: [['Helkropp', ['squat', 'push', 'hinge', 'pull', 'core', 'arms', 'squat', 'pull']], ['Bein og kjerne', ['squat', 'hinge', 'squat', 'core', 'hinge', 'core', 'squat']], ['Overkropp', ['push', 'pull', 'push', 'pull', 'arms', 'core', 'arms']]],
    kraft: [['Spenst', ['power', 'power', 'squat', 'core', 'power']], ['Kraft og styrke', ['power', 'squat', 'power', 'hinge', 'core', 'pull']], ['Eksplosiv helkropp', ['power', 'push', 'power', 'pull', 'core', 'power']]],
    kondisjon: [['Intervaller', 'intervall'], ['Rolig langtur', 'lang'], ['Sirkel', ['cond', 'power', 'core', 'cond', 'squat', 'core']]],
    teknikk: [['Teknikk', 'sport'], ['Teknikk og fart', 'sport'], ['Teknikk og styrke', 'sport']],
    sparring: [['Spillform', 'sport'], ['Kamptrening', 'sport'], ['Situasjoner', 'sport']],
    kamp: [['Kampforberedelse', 'sport'], ['Aktivering', 'sport'], ['Kort og skarp', 'sport']],
    restitusjon: [['Mobilitet', ['mob', 'mob', 'mob', 'core', 'mob', 'mob']], ['Rolig og tøy', 'lang'], ['Kjerne og mobilitet', ['mob', 'core', 'mob', 'core', 'mob']]],
  };
  const IDEA_TAG = ['Klassisk', 'Variasjon', 'Utfordring'];
  const Idea = { type: null, min: 45, rpe: 6, date: null, seed: 1, list: [], pick: -1 };
  function ideaRand(seed) { let x = seed % 2147483647 || 1; return () => (x = x * 16807 % 2147483647) / 2147483647; }
  function ideaSportCat() {
    const k = PC.sportOf(state.athlete.sport).kind;
    return k === 'kamp' ? 'kamp' : k === 'lag' ? 'lag' : k === 'funksjonell' ? 'funksjonell' : 'idrett';
  }
  function ideaBuild(tpl, i, rnd) {
    const L = Ex.lib();
    const type = Idea.type;
    const min = Idea.min;
    const rpe = type === 'restitusjon' ? Math.min(3, Idea.rpe) : Idea.rpe;
    const used = new Set();
    const byFam = (f) => {
      const ids = L.list.filter((e) => FAM[f].includes(e.p) && !used.has(e.id) && !/^(eldre|rehab|turn|intervall|lag|kamp)$/.test(e.cat) && !(f === 'cond' && e.dose && e.dose.work));
      if (!ids.length) return null;
      const e = ids[Math.floor(rnd() * ids.length)];
      used.add(e.id);
      return Ex.fromLib(e.id);
    };
    const byCat = (c) => {
      const ids = L.list.filter((e) => e.cat === c && !used.has(e.id) && !(e.dose && e.dose.minutes > 30));
      if (!ids.length) return null;
      const e = ids[Math.floor(rnd() * ids.length)];
      used.add(e.id);
      return Ex.fromLib(e.id);
    };
    const heavy = rpe >= 8, mid = rpe >= 5;
    const dose = (x, f) => {
      if (['squat', 'hinge', 'push', 'pull', 'arms'].includes(f)) { x.sets = heavy ? 4 : mid ? 3 : 2; x.reps = f === 'arms' ? '12' : heavy ? '5' : mid ? '8' : '12'; x.rest = heavy ? 150 : mid ? 90 : 60; }
      else if (f === 'power') { x.sets = heavy ? 5 : 3; x.reps = heavy ? '3' : '5'; x.rest = 120; }
      return x;
    };
    let ex = [];
    const warm = (m) => { const w = byFam('mob'); if (w) { w.sets = 1; w.reps = ''; w.minutes = m; w.rest = null; } return w; };
    if (tpl[1] === 'intervall') {
      const all = L.list.filter((e) => e.cat === 'intervall' && e.dose && e.dose.work);
      const fit = all.filter((e) => (heavy ? e.dose.work >= 180 : mid ? e.dose.work <= 120 : e.dose.work >= 300));
      const pool = fit.length ? fit : all;
      const e = pool[Math.floor(rnd() * pool.length)];
      ex = [Object.assign(byFam('cond') || {}, { sets: null, reps: '', minutes: 10, note: 'Oppvarming, rolig' }), Ex.fromLib(e.id)];
    } else if (tpl[1] === 'lang') {
      const c = byFam(type === 'restitusjon' ? 'cond' : 'cond') || {};
      ex = [Object.assign(c, { sets: null, reps: '', rest: null, minutes: Math.max(10, min - (type === 'restitusjon' ? 10 : 0)), note: rpe <= 4 ? 'Så rolig at du kan prate' : 'Jevnt tempo' })];
      if (type === 'restitusjon') { const m = warm(10); if (m) ex.push(m); }
    } else if (tpl[1] === 'sport') {
      const cat = ideaSportCat();
      const n = Math.max(3, Math.min(7, Math.round(min / 10)));
      const w = warm(8); if (w) ex.push(w);
      for (let j = 0; j < n; j++) { const x = byCat(cat); if (x) ex.push(x); }
      if (i === 2) { const a = byFam('squat'), b = byFam('core'); if (a) ex.push(dose(a, 'squat')); if (b) ex.push(b); }
      if (i === 1) { const a = byFam('power'); if (a) ex.push(dose(a, 'power')); }
    } else {
      const fams = tpl[1];
      const n = Math.max(3, Math.min(fams.length, Math.round((min - 8) / 7)));
      if (type !== 'restitusjon') { const w = warm(6); if (w) ex.push(w); }
      for (let j = 0; j < n; j++) { const x = byFam(fams[j]); if (x) ex.push(dose(x, fams[j])); }
      if (Array.isArray(fams) && tpl[0] === 'Sirkel') ex.forEach((x) => { if (!x.minutes) { x.sets = null; x.reps = ''; x.work = rpe >= 7 ? 40 : 30; x.workRest = rpe >= 7 ? 20 : 30; x.rounds = 1; x.rest = null; } });
      if (tpl[0] === 'Sirkel') ex.forEach((x, j) => { if (j > 0) x.sets = 3; });
    }
    ex = ex.filter((x) => x && (x.ex || x.name));
    // Tilpass økta til tiden: skaler minutter, runder og sett til anslaget treffer.
    const est = () => PC.estimateMinutes(ex) || 0;
    for (let k = 0; k < 15; k++) {
      const e = est();
      if (!e || Math.abs(e - min) <= min * 0.12) break;
      const r = min / e;
      ex.forEach((x, j) => {
        if (x.work) { if (x.sets && x.sets > 1) x.sets = Math.max(1, Math.min(8, Math.round(x.sets * r))); else x.rounds = Math.max(1, Math.min(30, Math.round((x.rounds || 1) * r))); }
        else if (x.minutes) { if (j > 0 || ex.length === 1) x.minutes = Math.max(3, Math.min(120, Math.round(x.minutes * r))); }
        else if (x.sets) x.sets = Math.max(1, Math.min(6, Math.round(x.sets * r) || (r > 1 ? x.sets + 1 : x.sets - 1)));
      });
    }
    return {
      title: `${tr(tpl[0])}`, tag: IDEA_TAG[i], sessionType: type, rpe: Math.min(type === 'restitusjon' ? 3 : 10, rpe + (i === 2 ? 1 : 0)),
      minutes: est() || min, exercises: ex,
    };
  }
  async function ideaMake() {
    await Ex.load();
    const rnd = ideaRand(Idea.seed * 7919 + Idea.min * 31 + Idea.rpe);
    const tpls = IDEA_T[Idea.type] || IDEA_T.styrke;
    Idea.list = tpls.map((t, i) => ideaBuild(t, i, rnd));
    Idea.pick = -1;
  }
  function ideaDefaultType() {
    const k = PC.sportOf(state.athlete.sport).kind;
    return k === 'utholdenhet' ? 'kondisjon' : k === 'kamp' || k === 'lag' ? 'teknikk' : 'styrke';
  }
  function rpePicker(name, cur) {
    return `<div class="rpe5" role="radiogroup">${RPE_LEVELS.map(([v, l, d]) => `<button type="button" role="radio" data-action="${name}" data-id="${v}" aria-checked="${cur != null && Math.abs(cur - v) <= 1 && (cur <= v || v === 10 || cur < v + 1)}" class="r${v}">
      <b>${esc(tr(l))}</b><small>${esc(tr(d))}</small><i>RPE ${v === 10 ? 10 : `${v - 1}–${v}`}</i></button>`).join('')}</div>`;
  }
  function ideaSheet() {
    const T = Object.entries(SESSION_TYPES);
    return `<div class="idea-in">
      <p class="muted idea-lead">${esc(tr('Svar på tre spørsmål, så lager appen tre ferdige økter med øvelser. Velg den du liker, og den legges rett inn i planen.'))}</p>
      <p class="nf-q">${esc(tr('Hva vil du trene?'))}</p>
      <div class="vp-chips idea-ty">${T.map(([k, l]) => `<button type="button" data-action="idea-type" data-id="${k}" aria-pressed="${Idea.type === k}">${esc(tr(l))}</button>`).join('')}</div>
      <p class="nf-q">${esc(tr('Hvor lang tid har du?'))}</p>
      <div class="vp-chips">${[20, 30, 45, 60, 75, 90].map((m) => `<button type="button" data-action="idea-min" data-id="${m}" aria-pressed="${Idea.min === m}">${m} min</button>`).join('')}</div>
      <p class="nf-q">${esc(tr('Hvor tungt skal det være?'))}</p>
      ${rpePicker('idea-rpe', Idea.rpe)}
      <button type="button" class="btn block idea-go" data-action="idea-go">${glyph('bulb', 'inl')} ${esc(tr('Vis tre forslag'))}</button>
      <button type="button" class="back small" data-open-sheet="prog-import" style="align-self:center">${esc(tr('Har du et program som PDF? Importer det'))}</button></div>`;
  }
  function ideaCard(x, i) {
    const n = x.exercises.filter((e) => !e.sec).length;
    return `<button type="button" class="icard t-${esc(x.sessionType)}${Idea.pick === i ? ' on' : ''}${Idea.pick >= 0 && Idea.pick !== i ? ' off' : ''}" data-action="idea-pick" data-id="${i}" style="--d:${i * 90}ms">
      <span class="ic-top"><span class="ic-rpe"><b>${x.rpe}</b><small>RPE</small></span><span class="ic-tag">${esc(tr(x.tag))}</span></span>
      <span class="ic-art"><svg viewBox="0 0 24 24" aria-hidden="true">${TRAIN_ICONS[trainIconKey(x, sportOf().kind)]}</svg></span>
      <span class="ic-name">${esc(x.title)}</span>
      <span class="ic-type">${esc(tr(SESSION_TYPES[x.sessionType] || ''))}</span>
      <span class="ic-stats"><span><b>${x.minutes}</b><small>MIN</small></span><span><b>${n}</b><small>${esc(tr('ØVELSER'))}</small></span><span><b>${x.minutes * x.rpe}</b><small>${esc(tr('LAST'))}</small></span></span>
    </button>`;
  }
  function ideaOverlay() {
    let el = $('#idea-ov');
    if (!el) { el = document.createElement('div'); el.id = 'idea-ov'; el.className = 'idea-ov'; document.body.appendChild(el); }
    const x = Idea.pick >= 0 ? Idea.list[Idea.pick] : null;
    el.innerHTML = `<div class="io-in" role="dialog" aria-modal="true" aria-label="${esc(tr('Tre forslag'))}">
      <div class="io-head"><div><small>${esc(tr(SESSION_TYPES[Idea.type] || ''))} · ${Idea.min} min · ${esc(tr(rpeWord(Idea.list[0] ? Idea.list[0].rpe : Idea.rpe)))}</small><h3>${esc(tr(x ? 'Ditt valg' : 'Velg et kort'))}</h3></div>
        <button type="button" class="iconbtn" data-action="idea-close" aria-label="${esc(tr('Lukk'))}">✕</button></div>
      <div class="io-cards">${Idea.list.map(ideaCard).join('')}</div>
      ${x ? `<div class="io-detail">${exRows(x.exercises, false)}
        <p class="muted small io-rpe">${esc(tr('Hvor tungt'))}: <b>${esc(tr(rpeWord(x.rpe)))}</b> · ${esc(tr((RPE_LEVELS.find(([v]) => x.rpe <= v) || RPE_LEVELS[4])[2]))}</p>
        <div class="io-btns"><button type="button" class="btn block" data-action="idea-add">${esc(tr('Legg i planen'))} · ${esc(shortDate(Idea.date || today()))}</button>
        <button type="button" class="btn block ghost" data-action="idea-edit">${esc(tr('Rediger først'))}</button></div></div>`
        : `<p class="muted small io-hint">${esc(tr('Trykk på et kort for å se øvelsene.'))}</p>`}
      <button type="button" class="back small io-new" data-action="idea-new">${glyph('repeat', 'inl')} ${esc(tr('Nye forslag'))}</button></div>`;
    requestAnimationFrame(() => el.classList.add('show'));
  }
  function ideaClose() { const el = $('#idea-ov'); if (el) el.remove(); }
  async function ideaAction(action, id) {
    if (action === 'idea-type') { Idea.type = id; }
    else if (action === 'idea-min') Idea.min = Number(id);
    else if (action === 'idea-rpe') Idea.rpe = Number(id);
    else if (action === 'idea-go' || action === 'idea-new') {
      if (action === 'idea-new') Idea.seed++;
      try { await ideaMake(); } catch (e) { toast(tr('Klarte ikke å hente øvelsene'), true); return; }
      closeSheet();
      ideaOverlay();
      return;
    } else if (action === 'idea-pick') { const i = Number(id); Idea.pick = Idea.pick === i ? -1 : i; ideaOverlay(); return; }
    else if (action === 'idea-close') { ideaClose(); return; }
    else if (action === 'idea-add' || action === 'idea-edit') {
      const x = Idea.list[Idea.pick];
      if (!x) return;
      const date = Idea.date || today();
      if (action === 'idea-add') {
        try {
          await Plan.add([{ kind: 'trening', title: x.title, date, minutes: x.minutes, rpe: x.rpe, sessionType: x.sessionType, exercises: x.exercises.map(cleanEx) }]);
        } catch (e) { toast((e && e.message) || tr('Klarte ikke å lagre'), true); return; }
        ideaClose();
        if (weekStartOf(date) !== Plan.week) Plan.week = weekStartOf(date);
        render();
        toast(`${x.title} ${tr('er lagt i planen')}`);
        return;
      }
      ideaClose();
      Ex.draft = x.exercises.map((e) => Object.assign({}, e)); Ex.open = -1; Ex.keep = true;
      openSheet('plan-new', date);
      const f = $('form[data-form="plan"]');
      if (f) {
        f.title.value = x.title; f.rpe.value = x.rpe; f.minutes.value = x.minutes;
        if (f.sessionType) f.sessionType.value = x.sessionType;
      }
      return;
    }
    const b = $('#sheet-root .idea-in');
    if (b) b.outerHTML = ideaSheet();
  }

  // ---------- Import av treningsprogram fra PDF eller tekst ----------
  const Prog = { p: null, start: null, days: [0, 2, 4], type: 'styrke', busy: false, err: '', name: '' };
  const DAY_SHORT = ['Man', 'Tir', 'Ons', 'Tor', 'Fre', 'Lør', 'Søn'];
  function progNextMonday() { return PC.addDays(weekStartOf(today()), 7); }
  const progTitle = (x, w) => x.title || `${Prog.p && Prog.p.title ? Prog.p.title : tr('Økt')} · ${tr('uke')} ${w}`;
  function progMatch(ex) {
    const L = Ex.lib();
    if (!L || !ex.name) return ex;
    const f = (x) => String(x).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const hit = (L.search(ex.name) || [])[0];
    if (hit && hit.names.some((n) => f(n) === f(ex.name) || f(n).startsWith(f(ex.name) + ' ') || f(ex.name).startsWith(f(n)))) return Object.assign({}, ex, { ex: hit.id, p: hit.p, eq: hit.eq || '' });
    return ex;
  }
  function progSheet() {
    const P = Prog.p;
    if (!P) return `<div class="pi">
      <p class="muted small" style="margin:0">${esc(tr('Velg en PDF med treningsprogrammet. Appen finner uker, dager og øvelser og legger dem i planen. Du ser alt før noe lagres.'))}</p>
      <label class="pi-drop">${glyph('doc')}<b>${esc(tr(Prog.busy ? 'Leser programmet …' : 'Velg PDF'))}</b><small>${esc(Prog.name || tr('eller en tekstfil'))}</small>
        <input type="file" accept="application/pdf,.pdf,text/plain,.txt" data-change="prog-file" hidden></label>
      ${Prog.err ? `<p class="vp-warn">${glyph('alert', 'inl')} ${esc(Prog.err)}</p>` : ''}
      <details class="vk-more"><summary>${esc(tr('Lim inn teksten i stedet'))}<span class="chev" aria-hidden="true">›</span></summary>
        <textarea id="pi-text" rows="7" placeholder="${esc(tr('Uke 1\nMandag\nKnebøy 4x6 @ 75%\nBenkpress 3x8\n…'))}"></textarea>
        <button type="button" class="btn block ghost" data-action="prog-paste" style="margin-top:8px">${esc(tr('Les teksten'))}</button></details></div>`;
    const sched = PC.scheduleProgram(P, Prog.start, Prog.days);
    const free = P.weeks.some((w) => w.sessions.some((x) => x.day == null));
    const starts = [[weekStartOf(today()), 'Denne uka'], [progNextMonday(), 'Neste mandag'], [PC.addDays(progNextMonday(), 7), 'Om to uker']];
    let k = 0;
    return `<div class="pi">
      <div class="pi-sum"><div><b>${P.weeks.length}</b><small>${esc(tr(P.weeks.length === 1 ? 'uke' : 'uker'))}</small></div><div><b>${P.sessions}</b><small>${esc(tr('økter'))}</small></div><div><b>${P.weeks.reduce((a, w) => a + w.sessions.reduce((b, x) => b + x.exercises.length, 0), 0)}</b><small>${esc(tr('øvelser'))}</small></div></div>
      ${P.title ? `<p class="pi-title"><b>${esc(P.title)}</b>${P.intro ? `<small class="muted"> · ${esc(P.intro.slice(0, 120))}</small>` : ''}</p>` : ''}
      <p class="nf-q">${esc(tr('Start'))}</p>
      <div class="vp-chips">${starts.map(([d, l]) => `<button type="button" data-action="prog-start" data-id="${d}" aria-pressed="${Prog.start === d}">${esc(tr(l))} · ${esc(shortDate(d))}</button>`).join('')}</div>
      ${free ? `<p class="nf-q">${esc(tr('Hvilke dager trener du?'))}</p>
      <div class="pi-days">${DAY_SHORT.map((d, i) => `<button type="button" data-action="prog-day" data-id="${i}" aria-pressed="${Prog.days.includes(i)}">${esc(tr(d))}</button>`).join('')}</div>` : ''}
      <p class="nf-q">${esc(tr('Økttype'))}</p>
      <div class="vp-chips">${Object.entries(SESSION_TYPES).map(([t, l]) => `<button type="button" data-action="prog-type" data-id="${t}" aria-pressed="${Prog.type === t}">${esc(tr(l))}</button>`).join('')}</div>
      <div class="pi-list">${P.weeks.map((w) => `<div class="pi-wk"><b>${esc(tr('Uke'))} ${w.n}</b>${w.sessions.map((x) => {
        const it = sched[k++];
        return `<div class="pi-row"><span class="pi-d">${esc(tr(DAY_SHORT[(new Date(it.date + 'T12:00:00').getDay() + 6) % 7]))}<small>${esc(shortDate(it.date))}</small></span>
          <span class="pi-t"><b>${esc(progTitle(x, w.n))}</b><small>${esc(x.exercises.slice(0, 4).map((e) => e.name).join(', '))}${x.exercises.length > 4 ? ' …' : ''}</small></span><span class="pill">${x.exercises.length}</span></div>`;
      }).join('')}</div>`).join('')}</div>
      <button type="button" class="btn block" data-action="prog-add">${esc(tr('Legg'))} ${P.sessions} ${esc(tr('økter i planen'))}</button>
      <button type="button" class="back small" data-action="prog-reset" style="align-self:center">${esc(tr('Velg en annen fil'))}</button></div>`;
  }
  function progPaint() { const b = $('#sheet-root .pi'); if (b) b.outerHTML = progSheet(); }
  async function progRead(text) {
    const p = PC.parseProgram(text);
    if (!p.sessions) { Prog.err = tr('Fant ingen økter. Sjekk at programmet har dager (f.eks. «Mandag» eller «Dag 1») og øvelser (f.eks. «Knebøy 4x6»). Skannede PDF-er uten tekst kan ikke leses.'); Prog.p = null; return; }
    try { await Ex.load(); p.weeks.forEach((w) => w.sessions.forEach((x) => { x.exercises = x.exercises.map(progMatch); })); } catch (e) { /* uten bank */ }
    Prog.p = p; Prog.err = '';
    if (!Prog.start) Prog.start = progNextMonday();
  }
  async function progFile(file) {
    if (!file) return;
    Prog.busy = true; Prog.err = ''; Prog.name = file.name; progPaint();
    try {
      const buf = await file.arrayBuffer();
      let text;
      if (/pdf/i.test(file.type) || /\.pdf$/i.test(file.name)) { await loadScript('pdf.js'); text = await window.PCPdf.text(buf); }
      else text = new TextDecoder().decode(buf);
      if (!text.trim()) Prog.err = tr('Fant ingen tekst i fila. Er den skannet? Lim inn teksten i stedet.');
      else await progRead(text);
    } catch (e) { Prog.err = tr('Klarte ikke å lese fila.') + ' ' + ((e && e.message) || ''); }
    Prog.busy = false; progPaint();
  }
  async function progAction(action, id) {
    if (action === 'prog-start') Prog.start = id;
    else if (action === 'prog-day') { const i = Number(id); Prog.days = Prog.days.includes(i) ? Prog.days.filter((d) => d !== i) : Prog.days.concat(i); if (!Prog.days.length) Prog.days = [i]; }
    else if (action === 'prog-type') Prog.type = id;
    else if (action === 'prog-reset') { Prog.p = null; Prog.name = ''; }
    else if (action === 'prog-paste') { const t = $('#pi-text'); await progRead(t ? t.value : ''); }
    else if (action === 'prog-add') {
      const list = PC.scheduleProgram(Prog.p, Prog.start, Prog.days).map((x) => {
        const exercises = x.exercises.map((e) => cleanEx(Object.assign({ eq: '', tempo: '', cue: '', work: null, workRest: null, rounds: null }, e)));
        return { kind: 'trening', title: progTitle(x, x.week), date: x.date, sessionType: Prog.type,
          minutes: PC.estimateMinutes(exercises), details: x.notes.join('\n'), exercises };
      });
      try { await Plan.add(list); } catch (e) { toast((e && e.message) || tr('Klarte ikke å lagre'), true); return; }
      Plan.week = weekStartOf(Prog.start);
      const n = list.length;
      Prog.p = null; Prog.name = '';
      closeSheet(); render();
      toast(`${n} ${tr('økter er lagt i planen')}`);
      return;
    }
    progPaint();
  }

  // ---------- Anatomisk figur ----------
  // Stilisert kropp med muskelgrupper, forfra og bakfra, ulik for kvinne og mann. Skygger gir dybde.
  // lv: { region: 0..1 } farger fra lys turkis (lite) til neonblå (mye). mark: regioner som er forsømt (rød puls).
  // focus: regioner som er viktige for målet (lyser opp). Gjenbrukes for fremgang (Fysikk/form).
  const FIG_REGIONS = {
    hjerne: 'Hjerne og nerver', nakke: 'Nakke og trapes', skuldre: 'Skuldre', bryst: 'Bryst', armer: 'Armer', underarmer: 'Underarmer',
    mage: 'Mage', core: 'Sidemage og core', rygg: 'Rygg', korsrygg: 'Korsrygg', sete: 'Sete', lar: 'Forside lår', baklar: 'Bakside lår', legger: 'Legger', hjerte: 'Hjerte og kondisjon',
  };
  let figSeq = 0;
  const figMix = (t) => {
    // Lys fersken → dyp oransje, samme skala som 3D-figuren
    const a = [255, 214, 176], b = [226, 84, 10];
    const c = a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
    return `rgb(${c.join(',')})`;
  };
  function bodyFig(o) {
    o = o || {};
    const f = o.sex === 'kvinne';
    const back = o.view === 'back';
    const id = 'fg' + (++figSeq);
    const sw = f ? 40 : 48, ww = f ? 25 : 30, hw = f ? 38 : 33;
    const X = (d) => (100 - d).toFixed(1);
    const P = (pts) => pts.replace(/\{(-?[\d.]+)\}/g, (m, d) => X(Number(d)));
    const lv = o.lv || {}, mark = o.mark || {}, focus = o.focus || [];
    const fill = (r) => lv[r] != null ? figMix(lv[r]) : focus.includes(r) ? figMix(0.75) : null;
    const low = o.low || {};
    const cls = (r) => `fig-m${mark[r] ? ' weak' : low[r] ? ' low' : ''}${fill(r) ? ' on' : ''}`;
    const mus = (r, d) => `<path data-r="${r}" class="${cls(r)}" ${fill(r) ? `style="fill:${fill(r)}"` : ''} d="${P(d)}"><title>${esc(tr(FIG_REGIONS[r]))}</title></path>`;
    const half = (inner) => `<g>${inner}</g><g transform="translate(200 0) scale(-1 1)">${inner}</g>`;
    const torso = P(`M100,62 L{12},62 C{20},68 {${sw - 6}},71 {${sw}},84 C{${sw + 2}},96 {${sw - 4}},108 {${sw - 8}},116 C{${ww + 6}},138 {${ww}},152 {${ww}},170 C{${ww}},186 {${hw}},196 {${hw}},212 L{${hw - 3}},234 L100,240 Z`);
    const arm = P(`M{${sw - 4}},80 C{${sw + 12}},88 {${sw + 14}},130 {${sw + 12}},160 C{${sw + 16}},185 {${sw + 15}},205 {${sw + 12}},222 L{${sw + 2}},222 C{${sw + 1}},200 {${sw - 2}},180 {${sw - 2}},162 C{${sw - 4}},140 {${sw - 8}},122 {${sw - 10}},112 Z`);
    const leg = P(`M{${hw}},208 C{${hw + 4}},250 {${hw - 2}},290 {${hw - 9}},318 C{${hw - 4}},345 {${hw - 8}},368 {${hw - 14}},384 L{11},384 C{12},365 {8},340 {10},318 C{11},290 {4},262 {2},238 Z`);
    const body = `<path d="${torso}"/><path d="${arm}"/><path d="${leg}"/><ellipse cx="${X(sw + 8)}" cy="232" rx="6" ry="10"/><ellipse cx="${X(hw - 13)}" cy="390" rx="9" ry="5"/>`;
    const front = mus('skuldre', `M{${sw - 14}},76 C{${sw}},74 {${sw + 9}},92 {${sw + 6}},112 C{${sw - 2}},106 {${sw - 8}},96 {${sw - 14}},90 Z`)
      + mus('bryst', f ? `M{3},84 C{18},80 {${sw - 14}},82 {${sw - 12}},98 C{${sw - 12}},116 {22},124 {6},116 Z` : `M{3},82 C{20},78 {${sw - 14}},82 {${sw - 12}},96 C{${sw - 14}},112 {24},122 {3},118 Z`)
      + mus('armer', `M{${sw - 1}},114 C{${sw + 9}},116 {${sw + 11}},140 {${sw + 9}},156 C{${sw + 4}},158 {${sw}},150 {${sw - 2}},136 Z`)
      + mus('underarmer', `M{${sw + 3}},166 C{${sw + 13}},172 {${sw + 14}},196 {${sw + 12}},216 L{${sw + 4}},216 C{${sw + 3}},200 {${sw + 1}},182 {${sw + 3}},166 Z`)
      + [0, 1, 2, 3].map((i) => mus('mage', `M{${f ? 13 : 15}},${126 + i * 17} L{2},${126 + i * 17} L{2},${140 + i * 17} L{${f ? 13 : 15}},${140 + i * 17} Z`)).join('')
      + mus('core', `M{${f ? 15 : 17}},126 C{${ww + 5}},138 {${ww + 2}},160 {${ww - 2}},192 L{${f ? 15 : 17}},194 Z`)
      + mus('lar', `M{${hw - 4}},222 C{${hw - 2}},258 {${hw - 8}},294 {${hw - 12}},312 C{20},316 {12},300 {10},272 C{10},252 {14},238 {20},230 Z`)
      + mus('legger', `M{${hw - 10}},330 C{${hw - 4}},344 {${hw - 8}},366 {${hw - 13}},378 L{${hw - 18}},378 C{${hw - 18}},360 {${hw - 16}},342 {${hw - 10}},330 Z`);
    const rear = mus('nakke', `M100,60 L{12},64 C{${sw - 8}},74 {${sw - 12}},84 {24},102 L100,126 Z`)
      + mus('skuldre', `M{${sw - 12}},78 C{${sw}},76 {${sw + 9}},92 {${sw + 6}},112 C{${sw - 2}},106 {${sw - 6}},96 {${sw - 12}},88 Z`)
      + mus('rygg', `M{${sw - 10}},104 C{${sw - 10}},130 {${ww + 2}},158 {${ww - 2}},176 L{9},170 L{10},128 C{18},116 {24},108 {${sw - 10}},104 Z`)
      + mus('korsrygg', `M{8},172 L{${ww - 4}},178 L{${ww - 6}},196 L{2},198 L{2},176 Z`)
      + mus('armer', `M{${sw - 1}},112 C{${sw + 10}},116 {${sw + 12}},140 {${sw + 10}},158 C{${sw + 4}},158 {${sw}},150 {${sw - 2}},136 Z`)
      + mus('underarmer', `M{${sw + 3}},166 C{${sw + 13}},172 {${sw + 14}},196 {${sw + 12}},216 L{${sw + 4}},216 C{${sw + 3}},200 {${sw + 1}},182 {${sw + 3}},166 Z`)
      + mus('sete', `M{2},202 C{12},196 {${hw - 2}},200 {${hw - 1}},216 C{${hw - 2}},232 {16},240 {2},236 Z`)
      + mus('baklar', `M{${hw - 4}},244 C{${hw - 4}},270 {${hw - 9}},296 {${hw - 12}},312 C{20},316 {12},300 {9},276 C{8},260 {10},248 {16},242 Z`)
      + mus('legger', `M{${hw - 9}},326 C{${hw - 1}},338 {${hw - 3}},356 {${hw - 11}},372 L{${hw - 18}},374 C{${hw - 20}},356 {${hw - 18}},338 {${hw - 9}},326 Z`);
    const brainOn = fill('hjerne') || mark.hjerne || low.hjerne;
    const heart = !back ? `<path data-r="hjerte" class="${cls('hjerte')}" ${fill('hjerte') ? `style="fill:${fill('hjerte')}"` : ''} d="M112,98 c0,-4 6,-6 8,-2 c2,-4 8,-2 8,2 c0,6 -8,10 -8,12 c0,-2 -8,-6 -8,-12z"><title>${esc(tr(FIG_REGIONS.hjerte))}</title></path>` : '';
    const nerves = brainOn ? `<path class="fig-nerve${mark.hjerne ? ' weak' : low.hjerne ? ' low' : ''}" d="M100,50 L100,232 M100,90 L${X(sw - 4)},100 M100,90 L${200 - X(sw - 4)},100 M100,200 L${X(hw - 8)},300 M100,200 L${200 - X(hw - 8)},300" style="${fill('hjerne') ? `stroke:${fill('hjerne')}` : ''}"/>` : '';
    return `<svg class="fig${f ? ' f' : ' m'}" viewBox="0 0 200 400" role="img" aria-label="${esc(tr(f ? 'Kvinnekropp' : 'Mannskropp'))}, ${esc(tr(back ? 'bakfra' : 'forfra'))}">
      <defs><radialGradient id="${id}b" cx="50%" cy="35%" r="70%"><stop offset="0" class="fig-s0"/><stop offset="1" class="fig-s1"/></radialGradient>
        <linearGradient id="${id}h" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".3" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
        <filter id="${id}g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>
      <ellipse cx="100" cy="396" rx="${hw + 18}" ry="5" class="fig-shadow"/>
      <g class="fig-body" fill="url(#${id}b)">${half(body)}<rect x="91" y="54" width="18" height="16" rx="5"/><ellipse cx="100" cy="36" rx="${f ? 18 : 19}" ry="23"/></g>
      ${f && !back ? '' : ''}
      <g class="fig-mus" filter="url(#${id}g)">${half(back ? rear : front)}${heart}</g>
      <ellipse data-r="hjerne" cx="100" cy="28" rx="13" ry="11" class="${cls('hjerne')}" ${fill('hjerne') ? `style="fill:${fill('hjerne')}"` : ''}><title>${esc(tr(FIG_REGIONS.hjerne))}</title></ellipse>
      ${nerves}
      <g class="fig-sheen" fill="url(#${id}h)" pointer-events="none">${half(body)}</g>
      ${back ? '<path class="fig-spine" d="M100,66 L100,200"/>' : '<path class="fig-line" d="M100,124 L100,196"/>'}
    </svg>`;
  }

  // ---------- Vekt og kroppssammensetning: måltype og samlet plan ----------
  const BODY_GOALS = {
    konkurranse: { t: 'Vektklasse', s: 'Ned til en veiing', goal: 'vektklasse', dir: 'ned', focus: ['core', 'mage', 'lar', 'rygg', 'hjerte'],
      tren: 'Hold vanlig trening. Harde økter tidlig i uka, lettere de siste dagene før veiing.', rest: 'Sov 8–9 timer. Vei deg hver morgen på samme måte.' },
    vektned: { t: 'Ned i vekt', s: 'Mindre kroppsvekt', goal: 'vektned', dir: 'ned', focus: ['lar', 'sete', 'rygg', 'core', 'hjerte'],
      tren: '3 styrkeøkter og 2–3 rolige kondisjonsøkter i uka. Gå mye i hverdagen.', rest: 'Sov 7–9 timer. Lite søvn gjør deg mer sulten.' },
    kropp: { t: 'Kropps\u00adsammensetning', s: 'Mindre fett, mer muskler', goal: 'vektned', dir: 'ned', pace: 'rolig', focus: ['skuldre', 'bryst', 'rygg', 'lar', 'sete', 'core'],
      tren: '3–4 styrkeøkter i uka med tunge basisøvelser. Litt mer vekt eller flere reps hver uke.', rest: 'Sov 8 timer. Musklene bygges når du hviler.' },
    styrke: { t: 'Styrke', s: 'Løfte tyngre', goal: 'styrke', dir: 'opp', focus: ['lar', 'sete', 'rygg', 'korsrygg', 'bryst', 'skuldre'],
      tren: '3–4 økter med knebøy, markløft, press og trekk. Tunge sett med 3–6 reps.', rest: 'Ca. 48 timer hvile før du tar tungt for de samme musklene igjen.' },
    kondisjon: { t: 'Kondisjon', s: 'Holde lenger', goal: 'utholdenhet', dir: 'hold', focus: ['hjerte', 'lar', 'legger', 'core'],
      tren: 'Mest rolig trening der du kan prate. 1–2 intervalløkter i uka.', rest: 'En lettere uke hver 3. eller 4. uke.' },
    fysikk: { t: 'Fysikk', s: 'Bygge muskler og form', goal: 'styrke', dir: 'opp', pace: 'rolig', focus: ['skuldre', 'bryst', 'armer', 'rygg', 'mage', 'lar'],
      tren: '4–5 økter. Hver muskel to ganger i uka, 8–12 reps nær utmattelse.', rest: 'Sov 8 timer. Ta bilde og mål midjen annenhver uke.' },
  };
  let figView = 'front';
  function bodyGoalOf() {
    const a = state.athlete;
    if (a.bodyGoal && BODY_GOALS[a.bodyGoal]) return a.bodyGoal;
    return { vektklasse: 'konkurranse', vektned: 'vektned', styrke: 'styrke', utholdenhet: 'kondisjon' }[a.goal] || null;
  }
  function bodyGoalChips(bg) {
    return `<div class="bg-chips" role="radiogroup" aria-label="${esc(tr('Hva er målet ditt?'))}">${Object.entries(BODY_GOALS).map(([k, g]) =>
      `<button type="button" role="radio" data-action="bg-pick" data-id="${k}" aria-checked="${bg === k}"><b>${esc(tr(g.t))}</b><small>${esc(tr(g.s))}</small></button>`).join('')}</div>`;
  }
  // Svake områder ut fra det utøveren har svart: lite søvn gir hjerne og nervesystem.
  // Skadeområder fra skadelisten → muskelgrupper på figuren.
  const INJ_REGION = [[/skulder/i, 'skuldre'], [/nakke/i, 'nakke'], [/bryst|ribb/i, 'bryst'], [/arm|albue/i, 'armer'], [/hånd/i, 'underarmer'], [/mage|lyske|hofteledd/i, 'core'],
    [/korsrygg/i, 'korsrygg'], [/rygg/i, 'rygg'], [/hofte|sete/i, 'sete'], [/baksiden av låret|hamstring/i, 'baklar'], [/lår|kne/i, 'lar'], [/legg|akilles|ankel|fot/i, 'legger']];
  function bodyWeak() {
    const sg = PC.signals(Object.assign({}, state, { foods: state.foods }), today());
    const m = {};
    if (sg.flags.lowSleep || sg.flags.stressed || sg.flags.lowMood) m.hjerne = 1;
    for (const i of (state.injuries || []).filter((x) => x.status !== 'gjenopptatt')) {
      const hit = INJ_REGION.find(([re]) => re.test(i.area || ''));
      if (hit) m[hit[1]] = 1;
    }
    m._sg = sg;
    return m;
  }
  function bodyPlanCard(bg) {
    const g = bg ? BODY_GOALS[bg] : null;
    const wp = state.athlete.weightPlan;
    const on = wp && wp.date >= today();
    const n = needFor(g ? { goal: g.goal } : {});
    const mat = on ? `${fmt(wp.kcal, 0)} kcal ${tr('per dag')} · ${tr('mot')} ${kgTxt(wp.targetKg)} kg ${tr('innen')} ${shortDate(wp.date)}`
      : n ? `${fmt(n.kcal, 0)} kcal ${tr('per dag')} · ${n.prot} g ${tr('protein')}` : tr('Legg inn vekten din først');
    const weak = bodyWeak();
    const rows = g ? [['food', 'Mat', mat], ['strength', 'Trening', tr(g.tren)], ['sleep', 'Hvile', tr(g.rest)]] : [];
    return `<section class="card bp">
      <div class="bp-fig">${bodyFig({ sex: state.athlete.sex, view: figView, focus: g ? g.focus : [], mark: Object.fromEntries(Object.entries(weak).filter(([k]) => k !== '_sg')) })}
        <div class="bp-view"><button type="button" data-action="fig-view" data-id="front" aria-pressed="${figView === 'front'}">${esc(tr('Forfra'))}</button><button type="button" data-action="fig-view" data-id="back" aria-pressed="${figView === 'back'}">${esc(tr('Bakfra'))}</button></div></div>
      <div class="bp-plan">${g ? `<small class="muted">${esc(tr('Din samlede plan'))}</small><b class="bp-t">${esc(tr(g.t))}</b>
        ${rows.map(([ic, l, t]) => `<div class="bp-row">${glyph(ic)}<div><b>${esc(tr(l))}</b><span>${esc(t)}</span></div></div>`).join('')}
        ${weak.hjerne ? `<p class="bp-weak">${glyph('alert', 'inl')} ${esc(tr(weak._sg.flags.lowSleep ? 'Lite søvn siste uker. Hjernen og nervesystemet trenger mer hvile.' : weak._sg.flags.stressed ? 'Mye stress siste uker. Hjernen og nervesystemet trenger ro.' : 'Lavt humør siste uker. Ta vare på hodet også.'))}</p>` : ''}
        ${Object.keys(weak).some((k) => k !== 'hjerne' && k !== '_sg') ? `<p class="bp-weak">${glyph('pain', 'inl')} ${esc(tr('Rødt område: skade eller vondt. Tren rundt det og følg opp.'))}</p>` : ''}`
        : `<b class="bp-t">${esc(tr('Hva er målet ditt?'))}</b><p class="muted small">${esc(tr('Velg et mål over. Da viser figuren hvilke deler av kroppen som er viktigst, og appen lager én plan for mat, trening og hvile.'))}</p>`}</div>
    </section>`;
  }
  function vpOverview() {
    const wp = state.athlete.weightPlan;
    if (!(wp && wp.date >= today())) return vpCardHtml(wp);
    vpInit();
    const x = vpCalc();
    if (!x) return vpCardHtml(wp);
    return `<section class="card vp-ov">${vpHead(x)}${x.dir !== 'hold' ? vpCurve(x) : ''}
      <button type="button" class="btn block ghost" data-open-sheet="vektplan">${esc(tr('Åpne vektplanen'))}</button></section>`;
  }
  function compCard() {
    const list = (state.weighIns || []).filter((x) => x.fatPct != null || x.waistCm != null).sort((a, b) => a.date.localeCompare(b.date));
    const h = Number(state.athlete.heightCm) || null;
    if (!list.length) return `<p class="muted small vk-tip">${glyph('bulb', 'inl')} ${esc(tr('Vekten alene viser ikke om du mister fett eller bygger muskler. Legg inn fettprosent eller midjemål når du veier deg, så ser du forskjellen her.'))}</p>`;
    const fats = list.filter((x) => x.fatPct != null), waists = list.filter((x) => x.waistCm != null);
    const lf = fats[fats.length - 1], ff = fats[0], lw = waists[waists.length - 1], fw = waists[0];
    const fm = (x) => x.kg * x.fatPct / 100;
    const ch = (a, b, d, u, inv) => (a != null && b != null && a !== b ? `<i class="${(a < b) !== !!inv ? 'good' : 'bad'}">${a > b ? '+' : '−'}${fmt(Math.abs(a - b), d)}${u}</i>` : '');
    const cells = [];
    if (lf) {
      cells.push([tr('Fett'), `${fmt(lf.fatPct, 1)} %`, ch(lf.fatPct, ff.fatPct, 1, ' %')]);
      cells.push([tr('Fettmasse'), `${fmt(fm(lf), 1)} kg`, ch(Math.round(fm(lf) * 10) / 10, Math.round(fm(ff) * 10) / 10, 1, ' kg')]);
      cells.push([tr('Fettfri masse'), `${fmt(lf.kg - fm(lf), 1)} kg`, ch(Math.round((lf.kg - fm(lf)) * 10) / 10, Math.round((ff.kg - fm(ff)) * 10) / 10, 1, ' kg', true)]);
    }
    if (lw) cells.push([tr('Midje'), `${fmt(lw.waistCm, 0)} cm`, ch(lw.waistCm, fw.waistCm, 0, ' cm')]);
    const ratio = lw && h ? lw.waistCm / h : null;
    return `<section class="card comp"><div class="vk-h"><b>${esc(tr('Kroppssammensetning'))}</b><small class="muted">${esc(tr('siden'))} ${esc(shortDate((ff || fw).date))}</small></div>
      <div class="comp-g">${cells.map(([l, v, c]) => `<div><small>${esc(l)}</small><b>${esc(v)}</b>${c}</div>`).join('')}</div>
      ${ratio ? `<p class="small comp-r">${esc(tr('Midje delt på høyde'))}: <b>${fmt(ratio, 2)}</b> · ${esc(tr(ratio < 0.5 ? 'under 0,5 er bra for helsa' : 'målet er under 0,5'))}</p>` : ''}</section>`;
  }

  // ---------- Vektplan: vei til en målvekt innen en dato ----------
  // Fire faner uten lang scrolling: Mål (vekt og dato), Tempo (tre trygge valg), Hvorfor (energiregnskapet) og Hva og når.
  const VP = { tab: 'mal', target: null, date: null, pace: null };
  const VP_PACE = { rolig: ['Rolig', 'Lett å holde ut. Nesten ingen sult.'], moderat: ['Moderat', 'Godt tempo for de fleste.'], rask: ['Rask', 'Krever mer. Høyst noen uker.'] };
  const VP_TABS = [['mal', 'Mål'], ['tempo', 'Tempo'], ['hvorfor', 'Hvorfor'], ['hva', 'Hva og når']];
  function vpInit() {
    const a = state.athlete;
    const w = latestWeight();
    VP.tab = 'mal';
    const bgd = BODY_GOALS[bodyGoalOf()] || {};
    VP.pace = (a.weightPlan && a.weightPlan.pace) || bgd.pace || null;
    VP.target = a.targetWeightKg != null ? Number(a.targetWeightKg) : w ? Math.round(w + (bgd.dir === 'opp' ? 2 : bgd.dir === 'hold' ? 0 : -3)) : null;
    VP.date = a.weighInDate && a.weighInDate > today() ? a.weighInDate : PC.addDays(today(), 84);
  }
  function vpCalc(pace) {
    const w = latestWeight();
    if (!w || VP.target == null) return null;
    const n = needFor({ goal: 'prestasjon' });
    if (!n) return null;
    const days = VP.date ? Math.max(1, PC.daysBetween(today(), VP.date)) : null;
    return PC.weightPlan({ weightKg: w, targetKg: VP.target, days, maintenance: n.base + n.training, bmr: n.bmr, age: n.age, lowEA: n.lowEA, pace: pace || VP.pace });
  }
  const kgTxt = (v) => fmt(Math.abs(v), Math.abs(v) < 10 && v % 1 ? 1 : v % 1 ? 1 : 0);
  // Vektkurve: planlagt linje uke for uke fram til målet, dato markert.
  function vpCurve(x) {
    const c = x.curve, W = 300, H = 120, L = 34, R = 10, T = 14, B = 22;
    const lo = Math.min(...c, x.targetKg) - 0.5, hi = Math.max(...c, x.targetKg) + 0.5;
    const n = Math.max(1, c.length - 1);
    const X = (i) => L + (W - L - R) * i / n, Y = (v) => T + (H - T - B) * (hi - v) / (hi - lo);
    const pts = c.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
    const dw = x.days ? Math.min(n, x.days / 7) : null;
    const reach = x.weeks != null ? Math.min(n, x.weeks) : null;
    return `<svg class="vp-curve" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tr('Planlagt vekt uke for uke'))}">
      <line x1="${L}" x2="${W - R}" y1="${Y(x.targetKg)}" y2="${Y(x.targetKg)}" class="vp-goal"/>
      <text x="${L - 4}" y="${Y(x.targetKg) + 3}" text-anchor="end" class="vp-ax">${kgTxt(x.targetKg)}</text>
      <text x="${L - 4}" y="${Y(c[0]) + 3}" text-anchor="end" class="vp-ax">${kgTxt(c[0])}</text>
      ${dw != null ? `<line x1="${X(dw)}" x2="${X(dw)}" y1="${T - 6}" y2="${H - B}" class="vp-date"/><text x="${X(dw)}" y="${H - 6}" text-anchor="${X(dw) > W - 40 ? 'end' : 'middle'}" class="vp-ax">${esc(shortDate(VP.date))}</text>` : ''}
      <polyline points="${pts}" class="vp-line"/>
      ${c.map((v, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="${i === 0 ? 4 : 2.2}" class="vp-dot${i === 0 ? ' now' : ''}"/>`).join('')}
      ${reach != null && x.dir !== 'hold' ? `<circle cx="${X(reach).toFixed(1)}" cy="${Y(x.targetKg).toFixed(1)}" r="5" class="vp-hit"/>` : ''}
      <text x="${L}" y="${H - 6}" class="vp-ax">${esc(tr('I dag'))}</text></svg>`;
  }
  function vpHead(x) {
    const word = x.dir === 'ned' ? 'ned' : x.dir === 'opp' ? 'opp' : 'hold';
    const line = x.dir === 'hold' ? tr('Hold vekten') : `${kgTxt(x.weightKg)} → ${kgTxt(x.targetKg)} kg`;
    return `<div class="vp-head">
      <div><small>${esc(tr(word === 'ned' ? 'Ned' : word === 'opp' ? 'Opp' : 'Mål'))} ${x.dir !== 'hold' ? esc(kgTxt(x.diffKg) + ' kg') : ''}</small><b>${esc(line)}</b></div>
      <div class="vp-kcal"><b>${fmt(x.kcal, 0)}</b><small>${esc(tr('kcal per dag'))}</small></div></div>`;
  }
  function vpTabMal(x) {
    const chips = [[28, '4 uker'], [56, '8 uker'], [84, '12 uker'], [112, '16 uker'], [168, '24 uker']];
    const d = PC.daysBetween(today(), VP.date);
    return `<div class="vp-row"><span class="vp-l">${esc(tr('Målvekt'))}</span>
        <div class="vp-step"><button type="button" data-action="vp-kg" data-id="-0.5" aria-label="${esc(tr('Mindre'))}">−</button><b>${esc(kgTxt(VP.target))} kg</b><button type="button" data-action="vp-kg" data-id="0.5" aria-label="${esc(tr('Mer'))}">+</button></div></div>
      <div class="vp-row"><span class="vp-l">${esc(tr('Innen'))}</span>
        <div class="vp-step"><button type="button" data-action="vp-day" data-id="-7" aria-label="${esc(tr('En uke tidligere'))}">‹</button><b>${esc(shortDate(VP.date))}</b><button type="button" data-action="vp-day" data-id="7" aria-label="${esc(tr('En uke senere'))}">›</button></div></div>
      <div class="vp-chips">${chips.map(([n, l]) => `<button type="button" data-action="vp-date" data-id="${n}" aria-pressed="${d === n}">${esc(tr(l))}</button>`).join('')}</div>
      ${vpCurve(x)}
      ${x.tooSoon ? `<p class="vp-warn">${glyph('alert', 'inl')} ${esc(tr('For kort tid til å gjøre det trygt.'))} <button type="button" class="back small" data-action="vp-date" data-id="${x.earliestDays}">${esc(tr('Bruk'))} ${esc(shortDate(PC.addDays(today(), x.earliestDays)))}</button></p>`
        : x.dir !== 'hold' && x.weeks != null ? `<p class="vp-ok">${glyph('ok', 'inl')} ${esc(tr('Med tempoet'))} <b>${esc(tr(VP_PACE[x.pace] ? VP_PACE[x.pace][0] : ''))}</b> ${esc(tr('er du i mål rundt'))} <b>${esc(shortDate(PC.addDays(today(), Math.ceil(x.weeks * 7))).replace(/\.$/, ''))}</b>.</p>` : ''}`;
  }
  function vpTabTempo(x) {
    if (x.dir === 'hold') return `<p class="vp-plain">${esc(tr('Målet er så nær vekten din at du bare trenger å holde den. Spis omtrent like mye som kroppen bruker.'))}</p>`;
    const max = Math.max(x.paces.rask.pct, x.needPct || 0, 1);
    const need = x.needPct;
    return `<div class="vp-paces">${['rolig', 'moderat', 'rask'].map((k) => {
        const p = x.paces[k];
        const ok = x.days == null || p.days <= x.days;
        return `<button type="button" class="vp-pace${x.pace === k ? ' on' : ''}" data-action="vp-pace" data-id="${k}" aria-pressed="${x.pace === k}">
          <span class="vp-bars" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i <= ['rolig', 'moderat', 'rask'].indexOf(k) ? 'f' : ''}"></i>`).join('')}</span>
          <b>${esc(tr(VP_PACE[k][0]))}</b>
          <span class="vp-pk">${fmt(p.kgWeek, 2)} kg</span><small>${esc(tr('per uke'))}</small>
          <span class="vp-pc">${fmt(p.kcal, 0)} kcal</span>
          <small class="${ok ? 'ok' : 'no'}">${esc(ok ? tr('Rekker datoen') : tr('Klar') + ' ' + shortDate(PC.addDays(today(), p.days)))}</small></button>`;
      }).join('')}</div>
      <p class="vp-plain">${esc(tr(VP_PACE[x.pace] ? VP_PACE[x.pace][1] : ''))}</p>
      <div class="vp-meter" aria-hidden="true"><div class="vp-mz"><i style="width:${(x.paces.rolig.pct / max * 100).toFixed(0)}%"></i><i style="width:${((x.paces.rask.pct - x.paces.rolig.pct) / max * 100).toFixed(0)}%"></i></div>
        ${need != null ? `<span class="vp-need${x.tooSoon ? ' over' : ''}" style="left:${Math.min(100, need / max * 100).toFixed(0)}%"></span>` : ''}</div>
      <p class="muted small vp-legend">${need != null ? `${esc(tr('Datoen krever'))} <b>${fmt(x.needKgWeek, 2)} kg</b> ${esc(tr('per uke'))} (${fmt(x.needPct, 1)} %). ` : ''}${esc(tr(x.dir === 'ned' ? 'Trygg sone er opptil ca. 1 % av kroppsvekten per uke.' : 'Rolig vektøkning gir mer muskler og mindre fett.'))}</p>`;
  }
  function vpTabWhy(x) {
    const keep = x.maintenance, k = x.kcal;
    const max = Math.max(keep, k);
    const gap = Math.abs(k - keep);
    const lines = x.blocked ? [
      ['alert', x.blocked === 'ung' ? 'Under 18 år bruker kroppen energi på å vokse. Derfor gir planen ikke underskudd. Snakk med lege eller ernæringsfysiolog først.' : 'Svarene i kartleggingen tyder på at kroppen får for lite energi nå. Planen holder derfor energien oppe. Snakk gjerne med lege eller ernæringsfysiolog.'],
    ] : x.dir === 'ned' ? [
      ['scale', `Kroppen bruker ca. ${fmt(keep, 0)} kcal om dagen. Spiser du ${fmt(k, 0)}, henter kroppen de siste ${fmt(gap, 0)} fra lagrene sine.`],
      ['target', `1 kg kroppsfett er ca. 7700 kcal. ${fmt(gap, 0)} kcal × 7 dager ≈ ${fmt(gap * 7 / 7700, 2)} kg per uke.`],
      ['strength', `Mye protein (${fmt(x.protPerKg, 1)} g per kg) og styrketrening gjør at du mister fett, ikke muskler.`],
      ['battery', `Aldri under ca. ${fmt(x.floor, 0)} kcal. Da får hjernen, hormonene og treningen nok energi.`],
    ] : x.dir === 'opp' ? [
      ['scale', `Kroppen bruker ca. ${fmt(keep, 0)} kcal om dagen. ${fmt(gap, 0)} kcal ekstra gir byggesteiner til nye muskler.`],
      ['strength', 'Styrketrening bestemmer hvor vekten havner. Uten trening blir mer av den til fett.'],
      ['trend', 'Litt overskudd hver dag er bedre enn mye. Kroppen klarer bare å bygge noen hundre gram muskler i måneden.'],
    ] : [['scale', `Kroppen bruker ca. ${fmt(keep, 0)} kcal om dagen. Spis omtrent så mye, så holder du vekten.`]];
    return `<div class="vp-energy">
        <div class="vp-eb"><span>${esc(tr('Kroppen bruker'))}</span><div class="vp-tr"><i style="width:${(keep / max * 100).toFixed(0)}%"><b>${fmt(keep, 0)}</b></i></div></div>
        <div class="vp-eb plan ${x.dir}"><span>${esc(tr('Du spiser'))}</span><div class="vp-tr"><i style="width:${(k / max * 100).toFixed(0)}%"><b>${fmt(k, 0)}</b></i>${gap && x.dir === 'ned' ? `<em style="width:${(gap / max * 100).toFixed(0)}%">−${fmt(gap, 0)}</em>` : ''}</div></div></div>
      <ul class="vp-why">${lines.map(([g, t]) => `<li>${glyph(g)}<span>${esc(tr(t))}</span></li>`).join('')}</ul>`;
  }
  function vpTabWhat(x) {
    const tot = x.prot * 4 + x.carb * 4 + x.fat * 9 || 1;
    const M = [['prot', 'Protein', x.prot, 4, 'Kylling, fisk, egg, kvarg, bønner'], ['carb', 'Karbohydrater', x.carb, 4, 'Havre, ris, poteter, brød, frukt'], ['fat', 'Fett', x.fat, 9, 'Olivenolje, nøtter, avokado, laks']];
    const meals = [['07', 'Frokost', 0.25, 0.25], ['12', 'Lunsj', 0.25, 0.25], ['15', 'Før trening', 0.1, 0.1], ['18', 'Etter trening', 0.25, 0.25], ['21', 'Kvelds', 0.15, 0.15]];
    return `<div class="vp-mac">${M.map(([k, , g, f]) => `<i class="m-${k}" style="width:${(g * f / tot * 100).toFixed(1)}%"></i>`).join('')}</div>
      <div class="vp-macl">${M.map(([k, l, g, , ex]) => `<div class="m-${k}"><b>${fmt(g, 0)} g</b><span>${esc(tr(l))}</span><small>${esc(tr(ex))}</small></div>`).join('')}</div>
      <p class="vp-sub">${esc(tr('En treningsdag'))}</p>
      <ol class="vp-day">${meals.map(([h, l, f, pf]) => `<li><span class="vp-t">${h}</span><b>${esc(tr(l))}</b><span>${fmt(Math.round(x.kcal * f / 10) * 10, 0)} kcal · ${fmt(Math.round(x.prot * pf), 0)} g ${esc(tr('protein'))}</span></li>`).join('')}</ol>
      <p class="muted small" style="margin:6px 0 0">${esc(tr('Hviledag: litt mindre karbohydrater, samme protein. Før trening: lett mat med karbohydrater. Etter: protein og karbohydrater innen et par timer.'))}</p>`;
  }
  function vpInner() {
    const w = latestWeight();
    if (!w) return `<div class="vp-empty">${glyph('scale')}<p>${esc(tr('Skriv inn vekten din først, så lager appen planen.'))}</p>
      <div class="field" style="margin:0"><span>${esc(tr('Vekt (kg)'))}</span><input id="vp-w" type="text" inputmode="decimal" autocomplete="off" placeholder="70"></div>
      <button type="button" class="btn block" data-action="vp-w" style="margin-top:10px">${esc(tr('Fortsett'))}</button></div>`;
    const x = vpCalc();
    if (!x) return `<p class="muted">${esc(tr('Fyll ut profilen, så regner appen ut planen.'))}</p>`;
    const body = VP.tab === 'tempo' ? vpTabTempo(x) : VP.tab === 'hvorfor' ? vpTabWhy(x) : VP.tab === 'hva' ? vpTabWhat(x) : vpTabMal(x);
    const coach = !!coachFoodGoal();
    return `${vpHead(x)}
      <div class="vp-tabs" role="tablist">${VP_TABS.map(([k, l]) => `<button type="button" role="tab" data-action="vp-tab" data-id="${k}" aria-selected="${VP.tab === k}">${esc(tr(l))}</button>`).join('')}</div>
      <div class="vp-panel" role="tabpanel">${body}</div>
      <button type="button" class="btn block" data-action="vp-apply">${esc(tr(coach ? 'Lagre mål og dato' : 'Bruk planen'))}</button>
      ${coach ? `<p class="muted small" style="margin:6px 0 0">${esc(tr('Treneren setter dagsmålet ditt. Planen lagrer målvekt og dato, og treneren ser den.'))}</p>` : ''}`;
  }
  function vpCardHtml(wp) {
    const on = wp && wp.date >= today();
    return `<button type="button" class="card tap vp-card" data-open-sheet="vektplan">
      <span class="vp-ci">${glyph('target')}</span>
      <span><b>${esc(tr(on ? 'Din vektplan' : 'Lag en vektplan'))}</b>
      <small class="muted">${on ? `${esc(kgTxt(wp.startKg))} → ${esc(kgTxt(wp.targetKg))} kg · ${esc(shortDate(wp.date))} · ${fmt(wp.kcal, 0)} kcal` : esc(tr('Velg målvekt og dato. Appen viser trygt tempo, hvor mye du skal spise og når.'))}</small></span>
      <span class="chev" aria-hidden="true">›</span></button>`;
  }
  function vpPaint() { const el = $('#vp'); if (el) el.innerHTML = vpInner(); }
  function vpAction(action, id) {
    if (action === 'vp-tab') VP.tab = id;
    else if (action === 'vp-kg') VP.target = Math.max(30, Math.min(250, Math.round((VP.target + Number(id)) * 2) / 2));
    else if (action === 'vp-day') { const d = PC.addDays(VP.date, Number(id)); if (d > today()) VP.date = d; }
    else if (action === 'vp-date') VP.date = PC.addDays(today(), Number(id));
    else if (action === 'vp-pace') VP.pace = id;
    else if (action === 'vp-w') {
      const el = $('#vp-w');
      const v = el ? numOrNull(String(el.value).replace(',', '.')) : null;
      if (!(v >= 30 && v <= 250)) { toast(tr('Skriv inn en vekt mellom 30 og 250 kg'), true); return; }
      state.athlete.weightKg = v; state.athlete.weightAt = today();
      if (VP.target == null) VP.target = Math.round(v - 3);
      touch();
    } else if (action === 'vp-apply') {
      const x = vpCalc();
      if (!x) return;
      const a = state.athlete;
      a.targetWeightKg = x.targetKg;
      a.weighInDate = VP.date;
      a.weightPlan = { pace: x.pace, start: today(), startKg: x.weightKg, targetKg: x.targetKg, date: VP.date, kcal: x.kcal };
      if (!coachFoodGoal()) a.foodGoal = { kcal: x.kcal, prot: x.prot, carb: x.carb, fat: x.fat, note: 'Vektplan' };
      if (x.dir === 'ned' && a.goal !== 'vektned' && a.goal !== 'vektklasse') a.goal = 'vektned';
      touch();
      closeSheet();
      render();
      toast(`${tr('Vektplanen er lagret')} · ${fmt(x.kcal, 0)} kcal`);
      return;
    }
    vpPaint();
  }

  function fgWeight() {
    const el = $('#fg-w');
    if (!el) return null;
    const v = numOrNull(String(el.value).replace(',', '.'));
    return v != null && v >= 30 && v <= 250 ? v : null;
  }

  function foodEntrySheet(x) {
    return `<form data-form="food-edit" novalidate>
      <input type="hidden" name="id" value="${esc(x.id)}">
      <p class="muted small" style="margin-top:-6px">${esc(x.brand ? x.brand + ' · ' : '')}${esc(SOURCE_TEXT[x.source] || '')} · ${kcalText(Food.itemFor(x))}</p>
      ${amountFieldHtml(Food.itemFor(x), x.grams, x.amt)}
      <div id="food-prev">${foodPreviewHtml(x, x.grams)}</div>
      <div class="field"><span>Måltid</span><select name="meal">${optionHtml(PC.MEALS, x.meal)}</select></div>
      ${foodInsightsHtml(x.n, x.grams, x.proc)}
      <details class="ndetails"><summary><span>Næringsstoffer i denne mengden</span><span class="chev" aria-hidden="true">›</span></summary>${nutrientTableHtml(PC.foodAmount(x))}</details>
      <button class="btn block" type="submit">Lagre</button>
      <button type="button" class="btn block ghost" style="margin-top:10px" data-action="food-again" data-id="${esc(x.id)}">Legg til igjen i dag</button>
      <button type="button" class="btn block danger" style="margin-top:10px" data-action="food-del" data-id="${esc(x.id)}">Fjern</button></form>`;
  }

  // Strekkoden i en QR-kode: rene tall, eller GS1 Digital Link (…/01/<GTIN>).
  function barcodeFrom(text) {
    const s = String(text || '').trim();
    if (/^\d{8,14}$/.test(s)) return s;
    const m = /\/01\/(\d{8,14})(?:[/?#]|$)/.exec(s) || /^\(?01\)?(\d{14})/.exec(s);
    if (m) return m[1].replace(/^0+(?=\d{13}$)/, '');
    return null;
  }

  // Kameraskanner: BarcodeDetector der nettleseren har det (Android/Chrome), ellers ZXing (lastes ved behov).
  const Scanner = {
    stream: null,
    timer: null,
    busy: false,
    async open() {
      const root = document.createElement('div');
      root.className = 'scanner';
      root.id = 'scanner';
      root.innerHTML = `<video playsinline muted autoplay></video><div class="scan-frame"><i></i></div>
        <div class="scan-top"><button class="iconbtn" data-action="scan-close" aria-label="Lukk">✕</button></div>
        <div class="scan-bottom"><p id="scan-msg">Hold strekkoden eller QR-koden inne i rammen</p>
          <form data-form="scan-code" class="scan-manual" novalidate><input type="text" name="code" inputmode="numeric" pattern="[0-9]*" placeholder="Eller skriv inn tallene under strekkoden" autocomplete="off"><button class="btn small" type="submit">Søk</button></form></div>`;
      document.body.appendChild(root);
      const msg = (t) => { const m = $('#scan-msg'); if (m) m.textContent = t; };
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg('Kameraet er ikke tilgjengelig her. Skriv inn tallene under strekkoden.'); return; }
      try {
        Scanner.stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
      } catch (e) {
        msg(e && e.name === 'NotAllowedError'
          ? 'Appen har ikke tilgang til kameraet. Gi tilgang i innstillingene på telefonen, eller skriv inn tallene.'
          : 'Fikk ikke startet kameraet. Skriv inn tallene under strekkoden.');
        return;
      }
      if (!$('#scanner')) { Scanner.stop(); return; }
      const video = root.querySelector('video');
      video.srcObject = Scanner.stream;
      await video.play().catch(() => {});
      let detect;
      try { detect = await Scanner.detector(); } catch (e) { msg('Skanneren kunne ikke lastes. Skriv inn tallene under strekkoden.'); return; }
      const loop = async () => {
        if (!Scanner.stream) return;
        if (!Scanner.busy && video.readyState >= 2) {
          Scanner.busy = true;
          const text = await detect(video).catch(() => null);
          Scanner.busy = false;
          if (text && Scanner.stream) {
            const code = barcodeFrom(text);
            if (code) { if (navigator.vibrate) navigator.vibrate(40); Scanner.found(code); return; }
            msg('Fant en kode, men den er ikke en strekkode for mat. Prøv strekkoden på pakken.');
          }
        }
        Scanner.timer = setTimeout(loop, 180);
      };
      loop();
    },
    async detector() {
      if ('BarcodeDetector' in window) {
        const want = ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'qr_code'];
        const have = await window.BarcodeDetector.getSupportedFormats().catch(() => []);
        const formats = want.filter((f) => have.includes(f));
        if (formats.includes('ean_13')) {
          const bd = new window.BarcodeDetector({ formats });
          return async (video) => { const r = await bd.detect(video); return r[0] ? r[0].rawValue : null; };
        }
      }
      if (!window.ZXing) {
        await new Promise((ok, fail) => {
          const s = document.createElement('script');
          s.src = 'vendor/zxing.min.js';
          s.onload = ok;
          s.onerror = fail;
          document.head.appendChild(s);
        });
      }
      const Z = window.ZXing;
      const hints = new Map();
      hints.set(Z.DecodeHintType.POSSIBLE_FORMATS, [Z.BarcodeFormat.EAN_13, Z.BarcodeFormat.EAN_8, Z.BarcodeFormat.UPC_A, Z.BarcodeFormat.UPC_E, Z.BarcodeFormat.QR_CODE]);
      hints.set(Z.DecodeHintType.TRY_HARDER, true);
      const reader = new Z.MultiFormatReader();
      reader.setHints(hints);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      return async (video) => {
        // Midten av bildet, der rammen er. Mindre bilde gir raskere avlesning.
        const vw = video.videoWidth, vh = video.videoHeight;
        if (!vw || !vh) return null;
        const cw = Math.round(vw * 0.8), ch = Math.round(vh * 0.6);
        const scale = Math.min(1, 900 / cw);
        canvas.width = Math.round(cw * scale);
        canvas.height = Math.round(ch * scale);
        ctx.drawImage(video, (vw - cw) / 2, (vh - ch) / 2, cw, ch, 0, 0, canvas.width, canvas.height);
        try {
          const bmp = new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(canvas)));
          return reader.decodeWithState(bmp).getText();
        } catch (e) {
          return null;
        } finally {
          reader.reset();
        }
      };
    },
    stop() {
      clearTimeout(Scanner.timer);
      if (Scanner.stream) Scanner.stream.getTracks().forEach((t) => t.stop());
      Scanner.stream = null;
      Scanner.busy = false;
    },
    close() {
      Scanner.stop();
      const el = $('#scanner');
      if (el) el.remove();
    },
    async found(code) {
      Scanner.stop();
      const m = $('#scan-msg');
      if (m) m.textContent = `Slår opp ${code}…`;
      try {
        const item = await Food.barcode(code);
        Scanner.close();
        Food.pick = item;
        openSheet('food-amount');
      } catch (e) {
        Scanner.close();
        toast(e.status === 404 ? 'Fant ikke varen. Søk på navnet i stedet.' : e.message, true);
        openSheet('food-search');
      }
    },
  };

  const VIEWS = { start: () => viewCoachStart(), hjem: viewHjem, plan: () => (sub === 'ukestruktur' && !isFollower() ? viewUkestruktur() : viewPlan()), innsjekk: viewInnsjekk, okter: viewOkter, mer: viewMer };

  // ---------- Opptak av økt med live puls (Bluetooth) ----------
  // Leser standard pulsmåling (Heart Rate Service 0x180D) fra pulsbelte eller klokke som sender puls.
  // I mobilappen via BluetoothLe-pluginen, i Chrome via Web Bluetooth. Ett punkt per sekund mens opptaket går.
  const HR_SVC = '0000180d-0000-1000-8000-00805f9b34fb';
  const HR_CHR = '00002a37-0000-1000-8000-00805f9b34fb';
  const REC_KEY = 'pc.rec';
  const fmtDur = (sec) => {
    sec = Math.max(0, Math.round(sec));
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(s).padStart(2, '0');
  };
  // Rundetimer som en bokseklokke: runder, rundelengde, pause, varsel før slutt og bjelle.
  const ROUNDS_KEY = 'pc.rounds';
  const Rounds = {
    cfg: (() => { try { return Object.assign({ on: false, sound: true, preset: 'boksing' }, PC.ROUND_PRESETS.boksing, JSON.parse(localStorage.getItem(ROUNDS_KEY) || '{}')); } catch (e) { return Object.assign({ on: false, sound: true, preset: 'boksing' }, PC.ROUND_PRESETS.boksing); } })(),
    last: null,
    save() { try { localStorage.setItem(ROUNDS_KEY, JSON.stringify(this.cfg)); } catch (e) { /* fullt */ } },
    phase(sec) { return this.cfg.on ? PC.roundPhase(this.cfg, sec) : null; },
  };
  // Lyd laget i nettleseren: en bjelle (flere toner som klinger ut) og et kort klikk som varsel.
  const Bell = {
    ctx: null,
    ac() { try { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) this.ctx = new A(); } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); } catch (e) { this.ctx = null; } return this.ctx; },
    ring(times) {
      const c = this.ac(); if (!c || !Rounds.cfg.sound) return;
      for (let i = 0; i < (times || 1); i++) {
        const t0 = c.currentTime + i * 0.45;
        for (const [f, g, d] of [[880, 0.32, 2.2], [1320, 0.14, 1.6], [2210, 0.08, 1.0], [3150, 0.04, 0.6]]) {
          const o = c.createOscillator(), v = c.createGain();
          o.type = 'sine'; o.frequency.value = f;
          v.gain.setValueAtTime(0.0001, t0); v.gain.exponentialRampToValueAtTime(g, t0 + 0.005); v.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
          o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + d + 0.05);
        }
      }
    },
    clack(times) {
      const c = this.ac(); if (!c || !Rounds.cfg.sound) return;
      for (let i = 0; i < (times || 2); i++) {
        const t0 = c.currentTime + i * 0.16;
        const o = c.createOscillator(), v = c.createGain();
        o.type = 'square'; o.frequency.setValueAtTime(1800, t0); o.frequency.exponentialRampToValueAtTime(600, t0 + 0.05);
        v.gain.setValueAtTime(0.18, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
        o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + 0.08);
      }
    },
    beep() {
      const c = this.ac(); if (!c || !Rounds.cfg.sound) return;
      const t0 = c.currentTime, o = c.createOscillator(), v = c.createGain();
      o.type = 'sine'; o.frequency.value = 660; v.gain.setValueAtTime(0.2, t0); v.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
      o.connect(v).connect(c.destination); o.start(t0); o.stop(t0 + 0.2);
    },
  };

  const Rec = {
    open: false, min: false, status: 'idle', // idle | running | paused | done
    startAt: 0, pausedMs: 0, pauseAt: 0, samples: [], bpm: null, bpmAt: 0, type: 'kondisjon',
    planId: null, label: '', ex: null, feel: null, rpe: null, // økt fra planen, og svarene når økta avsluttes
    dev: null, conn: 'none', // none | connecting | on | lost
    timer: null, wake: null, savedAt: 0, webDev: null, retries: 0,
    ble() { return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.BluetoothLe) || null; },
    canBle() { return isNative() ? !!this.ble() : !!(navigator.bluetooth && navigator.bluetooth.requestDevice); },
    maxHr() { return PC.maxHrOf(state.athlete, Number(today().slice(0, 4))); },
    elapsed() {
      if (!this.startAt) return 0;
      const now = Date.now();
      return Math.max(0, (now - this.startAt - this.pausedMs - (this.status === 'paused' ? now - this.pauseAt : 0)) / 1000);
    },
    live() { return this.bpm && Date.now() - this.bpmAt < 5000 ? this.bpm : null; },
    onBpm(b) {
      if (b == null) return;
      this.bpm = b; this.bpmAt = Date.now(); this.retries = 0;
      if (this.conn !== 'on') { this.conn = 'on'; paintRec(); } else if (this.status !== 'running') paintRec(true);
    },
    show() {
      this.open = true; this.min = false; this.enter = true;
      if (this.status === 'idle' && !this.planId) this.type = (sessDraft && sessDraft.type) || 'kondisjon';
      paintRec();
    },
    // Start en økt med tidtaker, fra planen eller rett fra loggen. Puls er valgfritt.
    begin(x) {
      if (this.status === 'running' || this.status === 'paused') { this.show(); return; }
      this.reset();
      Object.assign(this, x ? { planId: x.id, label: x.title || '', ex: Array.isArray(x.exercises) && x.exercises.length ? x.exercises : null, type: x.sessionType || 'styrke' }
        : { planId: null, label: '', ex: null, type: (sessDraft && sessDraft.type) || 'styrke' });
      this.show(); this.start();
    },
    hide() { if (this.status === 'running' || this.status === 'paused') { this.min = true; } else { this.open = false; } paintRec(); },
    async connect() {
      if (!this.canBle()) { toast(isNative() ? 'Bluetooth er ikke med i denne versjonen av appen' : 'Nettleseren støtter ikke Bluetooth. Bruk mobilappen.', true); return; }
      this.conn = 'connecting'; paintRec();
      try {
        if (isNative()) {
          const P = this.ble();
          await P.initialize({ androidNeverForLocation: true });
          const d = await P.requestDevice({ services: [HR_SVC] });
          this.dev = { id: d.deviceId, name: d.name || tr('Pulsmåler') };
        } else {
          const d = await navigator.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
          this.webDev = d;
          d.addEventListener('gattserverdisconnected', () => this.lost());
          this.dev = { id: d.id, name: d.name || tr('Pulsmåler') };
        }
        await this.attach();
        toast(tr('Koblet til') + ' ' + this.dev.name);
      } catch (e) {
        this.conn = this.dev ? 'lost' : 'none';
        const msg = String((e && (e.message || e.name)) || e);
        if (!/cancel|NotFound|avbrutt|chooser/i.test(msg)) toast(tr('Fikk ikke koblet til pulsmåleren') + (msg ? ': ' + msg : ''), true);
      }
      paintRec();
    },
    // Kobler til og starter pulsmeldinger for enheten vi har valgt (også ved ny tilkobling etter brudd).
    async attach() {
      if (isNative()) {
        const P = this.ble(); const id = this.dev.id;
        await P.addListener('disconnected|' + id, () => this.lost());
        await P.connect({ deviceId: id });
        await P.addListener(`notification|${id}|${HR_SVC}|${HR_CHR}`, (ev) => this.onBpm(PC.parseHrMeasurement(PC.hexToBytes(ev && ev.value))));
        await P.startNotifications({ deviceId: id, service: HR_SVC, characteristic: HR_CHR });
      } else {
        const srv = await this.webDev.gatt.connect();
        const ch = await (await srv.getPrimaryService('heart_rate')).getCharacteristic('heart_rate_measurement');
        ch.addEventListener('characteristicvaluechanged', (e) => {
          const v = e.target.value;
          this.onBpm(PC.parseHrMeasurement(Array.from(new Uint8Array(v.buffer, v.byteOffset, v.byteLength))));
        });
        await ch.startNotifications();
      }
      this.conn = 'on';
    },
    // Mistet kontakt (belte for løst, utenfor rekkevidde): prøv igjen hvert 3. sekund så lenge opptaket er åpent.
    lost() {
      if (!this.dev || this.conn === 'none') return;
      this.conn = 'lost'; paintRec();
      if (this.retries++ > 40 || !this.open) return;
      setTimeout(() => { if (this.conn === 'lost' && this.dev) this.attach().then(() => paintRec()).catch(() => this.lost()); }, 3000);
    },
    async disconnect() {
      const d = this.dev; this.dev = null; this.conn = 'none'; this.bpm = null;
      try {
        if (d && isNative()) await this.ble().disconnect({ deviceId: d.id });
        else if (this.webDev && this.webDev.gatt.connected) this.webDev.gatt.disconnect();
      } catch (e) { /* allerede frakoblet */ }
      this.webDev = null;
    },
    async keepAwake(on) {
      try {
        if (on && !this.wake && navigator.wakeLock) { this.wake = await navigator.wakeLock.request('screen'); this.wake.addEventListener('release', () => { this.wake = null; }); }
        if (!on && this.wake) { await this.wake.release(); this.wake = null; }
      } catch (e) { /* ikke støttet */ }
    },
    start() {
      this.status = 'running'; this.startAt = Date.now(); this.pausedMs = 0; this.samples = []; Rounds.last = null; Bell.ac();
      this.run(); paintRec();
    },
    run() {
      clearInterval(this.timer);
      this.timer = setInterval(() => this.tick(), Rounds.cfg.on ? 250 : 1000);
      this.keepAwake(true);
    },
    pause() { if (this.status !== 'running') return; this.status = 'paused'; this.pauseAt = Date.now(); clearInterval(this.timer); this.persist(); paintRec(); },
    resume() { if (this.status !== 'paused') return; this.pausedMs += Date.now() - this.pauseAt; this.status = 'running'; this.run(); paintRec(); },
    finish() {
      if (this.status === 'running') this.pause();
      clearInterval(this.timer); this.keepAwake(false);
      this.status = 'done'; this.min = false; this.open = true;
      if (this.rpe == null) { const S = this.summary(); const pct = S.avg ? S.avg / S.maxHr : 0; this.rpe = pct ? (pct < 0.6 ? 2 : pct < 0.7 ? 3 : pct < 0.78 ? 5 : pct < 0.85 ? 6 : pct < 0.9 ? 7 : 8) : null; }
      this.persist(); // resultatet overlever at appen lukkes før det er lagret som økt
      paintRec();
    },
    reset() {
      clearInterval(this.timer); this.keepAwake(false);
      Object.assign(this, { status: 'idle', startAt: 0, pausedMs: 0, pauseAt: 0, samples: [], min: false, planId: null, label: '', ex: null, feel: null, rpe: null });
      localStorage.removeItem(REC_KEY);
    },
    tick() {
      if (this.status !== 'running') return;
      if (Rounds.cfg.on && this.roundTick()) return;
      const t = Math.round(this.elapsed());
      const last = this.samples[this.samples.length - 1];
      if (!last || last.t !== t) this.samples.push({ t, bpm: this.live() });
      if (Date.now() - this.savedAt > 15e3) this.persist();
      paintRec(true);
    },
    // Rundetimer: bjelle når en runde starter, tre slag når den slutter, klikk ved varseltiden, pip de siste sekundene før start.
    // Etter siste runde avsluttes økta, og spørsmålene kommer.
    roundTick() {
      const ph = Rounds.phase(this.elapsed());
      const prev = Rounds.last; Rounds.last = ph;
      if (!prev) { if (ph.phase === 'work') Bell.ring(1); return false; }
      if (ph.phase !== prev.phase || ph.round !== prev.round) {
        if (ph.phase === 'work') Bell.ring(1);
        else if (ph.phase === 'rest' || ph.phase === 'done') Bell.ring(3);
        if (ph.phase === 'done') { this.finish(); return true; }
      } else if (ph.warn && !prev.warn) Bell.clack(2);
      else if ((ph.phase === 'prep' || ph.phase === 'rest') && Math.ceil(ph.left) !== Math.ceil(prev.left) && Math.ceil(ph.left) <= 3) Bell.beep();
      return false;
    },
    // Lagres underveis, så et opptak overlever at appen lukkes eller telefonen starter på nytt.
    persist() {
      this.savedAt = Date.now();
      try {
        localStorage.setItem(REC_KEY, JSON.stringify({ startAt: this.startAt, pausedMs: this.pausedMs, pauseAt: this.status === 'running' ? Date.now() : this.pauseAt, type: this.type, done: this.status === 'done', planId: this.planId, label: this.label, ex: this.ex, feel: this.feel, rpe: this.rpe,
          s: this.samples.map((x) => [x.t, x.bpm || 0]) }));
      } catch (e) { /* fullt lager */ }
    },
    restore() {
      try {
        const r = JSON.parse(localStorage.getItem(REC_KEY) || 'null');
        if (!r || !r.startAt) return;
        Object.assign(this, { status: r.done ? 'done' : 'paused', startAt: r.startAt, pausedMs: r.pausedMs || 0, pauseAt: r.pauseAt || Date.now(), type: r.type || 'kondisjon',
          samples: (r.s || []).map(([t, b]) => ({ t, bpm: b || null })), open: true, min: !r.done,
          planId: r.planId || null, label: r.label || '', ex: r.ex || null, feel: r.feel || null, rpe: r.rpe != null ? r.rpe : null });
      } catch (e) { localStorage.removeItem(REC_KEY); }
    },
    summary() { return PC.hrSummary(this.samples, this.maxHr()); },
    // Lagrer økta rett: tiden fra tidtakeren, svarene om kropp og innsats, og pulsen hvis den ble målt.
    saveNow() {
      if (!this.feel || !this.rpe) { toast('Svar på hvordan kroppen føltes og hvor tungt det var', true); return; }
      const S = this.summary();
      const dur = Math.max(this.samples.length ? this.samples[this.samples.length - 1].t : 0, Math.round(this.elapsed()));
      const s = { id: uid(), date: today(), type: this.type, minutes: Math.max(1, Math.round(dur / 60)), rpe: this.rpe, feel: this.feel, note: '' };
      if (S.avg) s.hr = { avg: S.avg, max: S.max, maxHr: S.maxHr, zones: S.zones, duration: dur, device: this.dev ? this.dev.name : null, series: PC.hrDownsample(this.samples, 600) };
      const planId = this.planId;
      this.disconnect(); this.reset(); this.open = false;
      logSession(s, planId);
      paintRec(); render();
      toast('Økt lagret · ' + s.minutes + ' min · lagt i planen');
    },
    // Til loggskjemaet: tid, pulsdata og en RPE foreslått ut fra snittpulsen.
    save() {
      const S = this.summary();
      const dur = this.samples.length ? this.samples[this.samples.length - 1].t : Math.round(this.elapsed());
      const pct = S.avg ? S.avg / S.maxHr : 0;
      sessDraft = Object.assign(sessDraft || { sprints: 0, rounds: 0, note: '' }, {
        type: this.type, minutes: Math.max(1, Math.round(dur / 60)),
        rpe: this.rpe || (!pct ? ((sessDraft && sessDraft.rpe) || 5) : pct < 0.6 ? 2 : pct < 0.7 ? 3 : pct < 0.78 ? 5 : pct < 0.85 ? 6 : pct < 0.9 ? 7 : 8), feel: this.feel || null,
        planId: this.planId || (sessDraft && sessDraft.planId) || null, label: this.label || (sessDraft && sessDraft.label) || '',
        hr: S.avg ? { avg: S.avg, max: S.max, maxHr: S.maxHr, zones: S.zones, duration: dur, device: this.dev ? this.dev.name : null, series: PC.hrDownsample(this.samples, 600) } : null,
      });
      this.disconnect(); this.reset(); this.open = false;
      tab = 'okter'; logMode = 'okt';
      paintRec(); render();
      toast(S.avg ? 'Sjekk hvor hard økta føltes, og lagre' : 'Tiden er fylt inn. Lagre økta.');
    },
    discard() { this.disconnect(); this.reset(); this.open = false; paintRec(); },
  };

  // Pulsgraf med fargede soner bak (grønn til rød). Streken får fargen til sonen den ligger i.
  function hrGraph(samples, maxHr, opts) {
    const o = opts || {};
    const W = 340, H = o.h || 170, PL = 4, PR = 26, PT = 6, PB = 18;
    const pts = PC.hrDownsample(samples, 420);
    const bpms = pts.map((x) => x.bpm);
    const lo = Math.floor(Math.min(maxHr * 0.5, ...(bpms.length ? bpms : [maxHr])) / 5) * 5 - 3;
    const hi = Math.max(maxHr, ...(bpms.length ? bpms : [0])) + 3;
    const dur = Math.max(o.dur || 0, pts.length ? pts[pts.length - 1].t : 0, 60);
    const x = (t) => PL + (t / dur) * (W - PL - PR);
    const y = (b) => PT + (1 - (b - lo) / (hi - lo)) * (H - PT - PB);
    const bands = PC.HR_ZONES.map((z) => {
      const y1 = y(Math.min(hi, z.k === 5 ? hi : z.hi * maxHr)), y2 = y(Math.max(lo, z.lo * maxHr));
      return y2 > y1 ? `<rect x="${PL}" y="${y1.toFixed(1)}" width="${W - PL - PR}" height="${(y2 - y1).toFixed(1)}" fill="${z.color}" opacity=".16"></rect>
        <text x="${W - PR + 4}" y="${((y1 + y2) / 2 + 4).toFixed(1)}" fill="${z.color}" class="hrg-z">Z${z.k}</text>` : '';
    }).join('');
    const id = 'hrg' + (o.id || '');
    const stops = [];
    PC.HR_ZONES.forEach((z) => {
      const a = Math.max(0, Math.min(1, (y(z.lo * maxHr) - PT) / (H - PT - PB))), b = Math.max(0, Math.min(1, (y(z.k === 5 ? hi : z.hi * maxHr) - PT) / (H - PT - PB)));
      stops.push(`<stop offset="${b.toFixed(3)}" stop-color="${z.color}"></stop><stop offset="${a.toFixed(3)}" stop-color="${z.color}"></stop>`);
    });
    stops.reverse();
    // Brudd i kurven der sensoren mistet kontakten (mer enn 10 s uten puls).
    const segs = []; let cur = [];
    const raw = (samples || []).length > 420 ? pts : (samples || []).filter((p) => p.bpm > 0);
    raw.forEach((p, i) => { if (cur.length && p.t - raw[i - 1].t > 10) { segs.push(cur); cur = []; } cur.push(p); });
    if (cur.length) segs.push(cur);
    const lines = segs.map((sg) => `<polyline points="${sg.map((p) => x(p.t).toFixed(1) + ',' + y(p.bpm).toFixed(1)).join(' ')}" fill="none" stroke="url(#${id})" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"></polyline>`).join('');
    const lastP = raw[raw.length - 1];
    const dot = o.live && lastP ? `<circle cx="${x(lastP.t).toFixed(1)}" cy="${y(lastP.bpm).toFixed(1)}" r="5.5" fill="${(PC.HR_ZONES[PC.hrZone(lastP.bpm, maxHr) - 1] || { color: '#8e8e93' }).color}" stroke="var(--surface)" stroke-width="2"></circle>` : '';
    return `<svg class="hrg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(tr('Puls over tid med pulssoner'))}">
      <defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="${PT}" x2="0" y2="${H - PB}">${stops.join('')}</linearGradient></defs>
      ${bands}${lines}${dot}
      <text x="${PL}" y="${H - 4}" class="hrg-t">0:00</text><text x="${W - PR}" y="${H - 4}" class="hrg-t" text-anchor="end">${fmtDur(dur)}</text>
      ${raw.length ? '' : `<text x="${(W - PR) / 2}" y="${H / 2}" class="hrg-t" text-anchor="middle">${esc(tr('Pulsen vises her'))}</text>`}
    </svg>`;
  }
  function zoneBars(zones) {
    const total = zones.reduce((a, b) => a + b, 0) || 1;
    return `<div class="zbars">${PC.HR_ZONES.slice().reverse().map((z) => {
      const sec = zones[z.k] || 0;
      return `<div class="zbar"><span class="zl" style="color:${z.color}">Z${z.k}</span><span class="zn">${esc(tr(z.name))}</span>
        <span class="zt"><i style="width:${Math.round((sec / total) * 100)}%;background:${z.color}"></i></span><span class="zs">${fmtDur(sec)}</span></div>`;
    }).join('')}</div>`;
  }
  // Når økta avsluttes: to raske spørsmål. Kroppen 1–5 og hvor tungt 1–10.
  const FEEL_TEXT = ['', 'Veldig dårlig', 'Dårlig', 'Greit', 'Bra', 'Veldig bra'];
  // Egne ansiktssymboler for kroppsfølelse 1–5 (ingen emojier): ring, øyne og en munn som går fra trist til glad.
  const FEEL_MOUTH = ['', 'M8 16.6c1.2-1.9 6.8-1.9 8 0', 'M8.6 16c1.1-1 5.7-1 6.8 0', 'M8.6 15.4h6.8', 'M8.6 14.6c1.1 1.2 5.7 1.2 6.8 0', 'M8 14c1.2 2.6 6.8 2.6 8 0'];
  const feelIcon = (n) => `<svg class="feel-ic f${n}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" stroke-width="1.8"/>
    <circle cx="9" cy="10" r="1.25" fill="currentColor"/><circle cx="15" cy="10" r="1.25" fill="currentColor"/>
    <path d="${FEEL_MOUTH[n]}" fill="${n === 5 ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const FEEL_FACE = [0, 1, 2, 3, 4, 5].map((n) => (n ? feelIcon(n) : ''));
  function recAsk() {
    return `<section class="rec-ask">
      <h3>${esc(tr('Hvordan føltes kroppen?'))}</h3>
      <div class="feel5">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-action="hrrec-feel" data-id="${n}" aria-pressed="${Rec.feel === n}"><span>${FEEL_FACE[n]}</span><b>${n}</b><small>${esc(tr(FEEL_TEXT[n]))}</small></button>`).join('')}</div>
      <h3>${esc(tr('Hvor tungt var det?'))} ${Rec.rpe ? `<span class="muted">${Rec.rpe} · ${esc(tr(RPE_TEXT[Rec.rpe]))}</span>` : ''}</h3>
      <div class="rpe10">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<button type="button" data-action="hrrec-rpe" data-id="${n}" aria-pressed="${Rec.rpe === n}" style="--h:${120 - n * 12}">${n}</button>`).join('')}</div>
      <div class="rpe-ends"><span>${esc(tr('Veldig lett'))}</span><span>${esc(tr('Maks'))}</span></div></section>`;
  }
  // Toppen av loggen: to små ruter. Start en økt med tidtaker nå, eller åpne rundetimer og pulssoner.
  function logStartHtml() {
    const busy = Rec.status === 'running' || Rec.status === 'paused';
    const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
    if (busy) return `<button type="button" class="lg-busy" data-action="hrrec-show"><span class="rcl-dot"></span><b>${esc(tr(Rec.status === 'paused' ? 'Økta er på pause' : 'Økt pågår'))}</b><span>${fmtDur(Rec.elapsed())}</span><span class="chev" aria-hidden="true">›</span></button>`;
    return `<div class="lg-start">
      <button type="button" class="lg-st go" data-action="hrrec-begin"><span class="lg-st-ic">${play}</span><b>${esc(tr('Start økt'))}</b><small>${esc(tr('Tiden tas automatisk'))}</small></button>
      <button type="button" class="lg-st" data-action="hrrec-open"><span class="lg-st-ic">${bellIcon()}</span><b>${esc(tr('Runder og puls'))}</b><small>${esc(tr(Rounds.cfg.on ? 'Rundetimer på' : 'Bokseklokke og soner'))}</small></button>
    </div><p class="lg-or">${esc(tr('Ferdig med økta? Logg den her:'))}</p>`;
  }
  // Inngangen i loggen: viser at dette er en live pulsmåler med soner, ikke bare et opptak.
  function recEntryHtml() {
    const busy = Rec.status === 'running' || Rec.status === 'paused';
    const zs = PC.HR_ZONES.map((z) => `<i style="background:${z.color}"></i>`).join('');
    return `<button type="button" class="rec-entry live" data-action="${busy ? 'hrrec-show' : 'hrrec-open'}">
      <span class="rec-ic" aria-hidden="true"><span class="rec-ic-h">${glyph('heart')}</span></span>
      <span class="rec-ent-t"><b>${esc(tr('Live puls og soner'))} <em class="live-tag"><span class="dotlive"></span>LIVE</em></b>
        <small>${esc(tr(busy ? 'Opptak pågår. Trykk for å se pulsen.' : 'Se pulsen og sonen din i sanntid. Alt lagres når du stopper.'))}</small>
        <svg class="ecg" viewBox="0 0 120 18" aria-hidden="true"><path class="base" d="M0 10 H30 L35 10 L39 2 L44 17 L48 10 H70 L75 10 L79 2 L84 17 L88 10 H120"></path><path class="run" pathLength="100" d="M0 10 H30 L35 10 L39 2 L44 17 L48 10 H70 L75 10 L79 2 L84 17 L88 10 H120"></path></svg>
        <span class="zstripe" aria-hidden="true">${zs}</span></span>
      <span class="chev" aria-hidden="true">›</span></button>`;
  }
  // Sonemåler: en bue i fem soner, markør for pulsen nå og et hjerte som slår i takt med pulsen.
  const GA = { cx: 130, cy: 128, r: 104, a0: 135, sweep: 270 };
  const gPt = (deg, r) => { const a = (deg * Math.PI) / 180; return [GA.cx + r * Math.cos(a), GA.cy + r * Math.sin(a)]; };
  const gArc = (d0, d1, r) => { const [x0, y0] = gPt(d0, r), [x1, y1] = gPt(d1, r); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const gFrac = (b, max) => Math.max(0, Math.min(1, (b / max - 0.5) / 0.5));
  function recGauge(b, max) {
    const zk = PC.hrZone(b, max);
    const segs = PC.HR_ZONES.map((z, i) => {
      const d0 = GA.a0 + (GA.sweep / 5) * i + 1.5, d1 = GA.a0 + (GA.sweep / 5) * (i + 1) - 1.5;
      const [lx, ly] = gPt((d0 + d1) / 2, GA.r + 25);
      return `<path class="gz${zk === z.k ? ' on' : ''}" data-z="${z.k}" d="${gArc(d0, d1, GA.r)}" stroke="${z.color}"></path>
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" class="gzl" fill="${z.color}">Z${z.k}</text>`;
    }).join('');
    const deg = GA.a0 + GA.sweep * gFrac(b || 0, max);
    const z = PC.HR_ZONES[zk - 1];
    return `<div class="rgauge" id="rec-gauge" style="--zc:${z ? z.color : 'var(--grey)'}">
      <svg viewBox="-14 -18 288 254" aria-hidden="true">
        <path d="${gArc(GA.a0, GA.a0 + GA.sweep, GA.r)}" class="gtrack"></path>${segs}
        <g id="rec-mark" style="transform:rotate(${deg.toFixed(1)}deg);transform-origin:${GA.cx}px ${GA.cy}px;${b ? '' : 'opacity:0'}">
          <circle cx="${GA.cx + GA.r}" cy="${GA.cy}" r="11" class="gmark"></circle></g>
      </svg>
      <div class="rg-mid">
        <span class="rg-heart${b ? ' beat' : ''}" id="rec-heart" style="--beat:${b ? (60 / b).toFixed(3) : 1}s">${glyph('heart')}</span>
        <div class="rg-bpm" id="rec-bpm">${b || '–'}</div><div class="rg-unit">bpm</div>
        <div class="rg-zone" id="rec-zname">${esc(recZoneText(b, max))}</div>
      </div></div>`;
  }
  function recZoneText(b, max) {
    if (!b) return tr(Rec.conn === 'on' ? 'Venter på puls…' : Rec.conn === 'lost' ? 'Mistet kontakt' : 'Ingen pulsmåler');
    const z = PC.HR_ZONES[PC.hrZone(b, max) - 1];
    return `${z ? `${tr('Sone')} ${z.k} · ${tr(z.name)}` : tr('Under sone 1')} · ${Math.round((b / max) * 100)} %`;
  }
  // Tid i hver sone, live: én stablet stripe og fem ruter. Sonen du er i nå lyser.
  function recZoneStrip(zones, cur) {
    const total = PC.HR_ZONES.reduce((a, z) => a + (zones[z.k] || 0), 0);
    return `<div class="rzs">${PC.HR_ZONES.map((z) => `<i style="flex:${total ? zones[z.k] || 0 : 1} 1 0;background:${z.color};${total ? '' : 'opacity:.25'}"></i>`).join('')}</div>
      <div class="rzc">${PC.HR_ZONES.map((z) => `<div class="${cur === z.k ? 'on' : ''}" style="--zc:${z.color}"><b>Z${z.k}</b><span>${fmtDur(zones[z.k] || 0)}</span><small>${esc(tr(z.name))}</small></div>`).join('')}</div>`;
  }
  function recLiveRest() {
    const max = Rec.maxHr(); const b = Rec.live();
    if (Rec.status === 'idle') return '';
    const S = Rec.summary();
    return `<div class="rec-stats">
        <div class="wide"><small>${esc(tr('Tid'))}</small><b>${fmtDur(Rec.elapsed())}</b></div>
        <div><small>${esc(tr('Snitt'))}</small><b>${S.avg || '–'}</b></div>
        <div><small>${esc(tr('Maks'))}</small><b>${S.max || '–'}</b></div></div>
      <h3 class="rec-h">${esc(tr('Tid i sonene'))}</h3>${recZoneStrip(S.zones, b ? PC.hrZone(b, max) : 0)}
      ${hrGraph(Rec.samples, max, { live: true, dur: Rec.elapsed(), h: 140 })}`;
  }
  // Tidspanelet: grønn tid når økta går, grå på pause, rød når den er stoppet. Med runder vises nedtelling og runde.
  const mmss = (sec) => { const v = Math.max(0, Math.ceil(sec)); return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}`; };
  function recClockState() {
    const st = Rec.status === 'running' ? 'run' : Rec.status === 'paused' ? 'pause' : Rec.status === 'done' ? 'stop' : 'idle';
    const sec = Rec.elapsed();
    const ph = Rounds.cfg.on && Rec.status !== 'done' ? Rounds.phase(sec) : null;
    const PH = { prep: 'Gjør deg klar', work: 'Runde', rest: 'Pause', done: 'Ferdig' };
    const label = Rec.status === 'idle' ? tr(Rounds.cfg.on ? 'Klar' : 'Klar til start') : Rec.status === 'paused' ? tr('På pause') : Rec.status === 'done' ? tr('Stoppet')
      : ph ? (ph.phase === 'work' ? `${tr('Runde')} ${ph.round} ${tr('av')} ${ph.rounds}` : tr(PH[ph.phase])) : tr('Tiden går');
    const big = ph && Rec.status !== 'idle' ? mmss(ph.left) : Rec.status === 'idle' && Rounds.cfg.on ? mmss(PC.roundCfg(Rounds.cfg).work) : fmtDur(sec);
    return { st, sec, ph, label, big };
  }
  function recClock() {
    const c = recClockState();
    const dots = Rounds.cfg.on ? `<div class="rcl-dots" id="rcl-dots">${recDots(c.ph || (Rec.status === 'done' ? Rounds.phase(c.sec) : null))}</div>` : '';
    return `<div class="rclock ${c.st}${c.ph ? ' ph-' + c.ph.phase : ''}${c.ph && c.ph.warn ? ' warn' : ''}" id="rec-clock" role="timer" aria-live="off">
      <div class="rcl-top"><span class="rcl-dot"></span><span id="rcl-l">${esc(c.label)}</span>${Rounds.cfg.on && Rec.status !== 'idle' ? `<span class="rcl-tot" id="rcl-t">${esc(tr('Totalt'))} ${fmtDur(c.sec)}</span>` : ''}</div>
      <b class="rcl-big" id="rcl-b">${c.big}</b>${dots}</div>`;
  }
  function recDots(ph) {
    const n = PC.roundCfg(Rounds.cfg).rounds;
    if (n > 15) return '';
    const done = !ph ? 0 : ph.phase === 'done' ? n : ph.phase === 'rest' ? ph.round : ph.round - 1;
    return Array.from({ length: n }, (_, i) => `<i class="${i < done ? 'on' : ph && ph.phase === 'work' && i === ph.round - 1 ? 'now' : ''}"></i>`).join('');
  }
  function recClockUpdate() {
    const el = document.getElementById('rec-clock'); if (!el) return;
    const c = recClockState();
    el.className = `rclock ${c.st}${c.ph ? ' ph-' + c.ph.phase : ''}${c.ph && c.ph.warn ? ' warn' : ''}`;
    document.getElementById('rcl-l').textContent = c.label;
    document.getElementById('rcl-b').textContent = c.big;
    const t = document.getElementById('rcl-t'); if (t) t.textContent = `${tr('Totalt')} ${fmtDur(c.sec)}`;
    const d = document.getElementById('rcl-dots'); if (d) d.innerHTML = recDots(c.ph || (Rec.status === 'done' ? Rounds.phase(c.sec) : null));
  }
  // Innstillinger for rundetimeren, før økta starter.
  const rrSec = (v) => (v >= 60 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')}` : `${v} s`);
  function recRoundsHtml() {
    const c = Rounds.cfg, k = PC.roundCfg(c);
    const row = (key, label, val, d) => `<div class="rr-row"><span>${esc(tr(label))}</span><div class="lg-mini"><button type="button" data-action="rr-step" data-id="${key}" data-d="${-d}" aria-label="${esc(tr('Mindre'))}">−</button><output>${val}</output><button type="button" data-action="rr-step" data-id="${key}" data-d="${d}" aria-label="${esc(tr('Mer'))}">+</button></div></div>`;
    return `<section class="rr${c.on ? ' on' : ''}">
      <button type="button" class="rr-head" data-action="rr-toggle" aria-pressed="${!!c.on}"><span class="rr-ic" aria-hidden="true">${bellIcon()}</span>
        <span class="rr-t"><b>${esc(tr('Rundetimer'))}</b><small>${esc(c.on ? `${k.rounds} × ${rrSec(k.work)} · ${tr('pause')} ${rrSec(k.rest)}` : tr('Runder, pauser og bjelle, som en bokseklokke'))}</small></span>
        <span class="rr-sw" aria-hidden="true"><i></i></span></button>
      ${c.on ? `<div class="rr-body">
        <div class="rr-presets">${Object.entries(PC.ROUND_PRESETS).map(([id, p]) => `<button type="button" data-action="rr-preset" data-id="${id}" aria-pressed="${c.preset === id}"><b>${esc(tr(p.label))}</b><small>${p.rounds}×${rrSec(p.work)}</small></button>`).join('')}</div>
        ${row('rounds', 'Runder', k.rounds, 1)}${row('work', 'Rundelengde', rrSec(k.work), k.work >= 60 ? 30 : 5)}${row('rest', 'Pause', rrSec(k.rest), k.rest >= 60 ? 15 : 5)}
        ${row('warn', 'Varsel før slutt', k.warn ? rrSec(k.warn) : tr('Av'), 5)}${row('prep', 'Nedtelling før start', k.prep ? rrSec(k.prep) : tr('Av'), 5)}
        <div class="rr-row"><span>${esc(tr('Lyd'))}</span><button type="button" class="rr-snd" data-action="rr-sound" aria-pressed="${!!c.sound}">${esc(tr(c.sound ? 'Bjelle på' : 'Lyd av'))}</button>
          <button type="button" class="linkbtn" data-action="rr-test">${esc(tr('Test lyden'))}</button></div>
        <p class="tiny muted">${esc(tr('Hele økta tar'))} ${fmtDur(PC.roundPhase(k, 0).total)}. ${esc(tr('Etter siste runde stopper klokka, og du svarer på hvordan økta var.'))}</p>
      </div>` : ''}</section>`;
  }
  const bellIcon = () => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0M12 3v2"/></svg>';

  // Uten pulsmåler under en økt: stor tidtaker med ring mot planlagt eller beregnet tid.
  const recTimerMode = () => Rec.status !== 'idle' && !Rec.live() && !Rec.samples.some((x) => x.bpm);
  const recPlanMin = () => { const x = Rec.planId && Plan.find(Rec.planId); return (x && x.minutes) || PC.estimateMinutes(Rec.ex) || null; };
  function recTimer() {
    if (Rounds.cfg.on) return `<p class="muted small" style="text-align:center;margin:0 0 12px">${esc(tr('Puls er valgfritt. Koble til et pulsbelte eller en klokke for å se sonene live.'))}</p>`;
    const sec = Rec.elapsed(); const pm = recPlanMin(); const f = pm ? Math.min(1, sec / (pm * 60)) : (sec % 60) / 60;
    const C = 2 * Math.PI * 108;
    return `<div class="rtimer" id="rec-timer"><svg viewBox="0 0 240 240" aria-hidden="true"><circle cx="120" cy="120" r="108" class="rt-track"></circle>
        <circle cx="120" cy="120" r="108" class="rt-fill" id="rec-tf" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C * (1 - f)).toFixed(1)}"></circle></svg>
      <div class="rt-mid"><small>${esc(tr(Rec.status === 'paused' ? 'På pause' : 'Tid'))}</small><b id="rec-tt">${fmtDur(sec)}</b>
        <span id="rec-tp">${pm ? esc(tr('av ca.')) + ' ' + pm + ' min' : ''}</span></div></div>
      <p class="muted small" style="text-align:center;margin:0 0 12px">${esc(tr('Puls er valgfritt. Koble til et pulsbelte eller en klokke for å se sonene live.'))}</p>`;
  }
  function recLive() {
    if (Rec.status === 'idle' && Rec.conn !== 'on') return '';
    if (recTimerMode()) return recTimer();
    return `${recGauge(Rec.live(), Rec.maxHr())}<div id="rec-rest">${recLiveRest()}</div>`;
  }
  // Hvert sekund: flytt markøren og bytt tall uten å tegne måleren på nytt, så hjertet slår jevnt.
  function recLiveUpdate() {
    const tm = document.getElementById('rec-timer');
    recClockUpdate();
    if (recTimerMode()) {
      if (Rounds.cfg.on) return true;
      if (!tm) return false;
      const sec = Rec.elapsed(); const pm = recPlanMin(); const f = pm ? Math.min(1, sec / (pm * 60)) : (sec % 60) / 60; const C = 2 * Math.PI * 108;
      document.getElementById('rec-tt').textContent = fmtDur(sec);
      document.getElementById('rec-tf').setAttribute('stroke-dashoffset', (C * (1 - f)).toFixed(1));
      return true;
    }
    const g = document.getElementById('rec-gauge'); if (!g) return false;
    const max = Rec.maxHr(); const b = Rec.live(); const zk = PC.hrZone(b, max); const z = PC.HR_ZONES[zk - 1];
    g.style.setProperty('--zc', z ? z.color : 'var(--grey)');
    document.getElementById('rec-bpm').textContent = b || '–';
    document.getElementById('rec-zname').textContent = recZoneText(b, max);
    const m = document.getElementById('rec-mark');
    m.style.transform = `rotate(${(GA.a0 + GA.sweep * gFrac(b || 0, max)).toFixed(1)}deg)`; m.style.opacity = b ? '' : '0';
    const h = document.getElementById('rec-heart'); h.classList.toggle('beat', !!b); if (b) h.style.setProperty('--beat', (60 / b).toFixed(3) + 's');
    g.querySelectorAll('.gz').forEach((p) => p.classList.toggle('on', Number(p.dataset.z) === zk));
    const r = document.getElementById('rec-rest'); if (r) r.innerHTML = recLiveRest();
    return true;
  }
  // Tidligere økter med puls, så historikken er lett å finne igjen.
  function recHistory() {
    const list = (state.sessions || []).filter((x) => x && x.hr && x.hr.avg).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 5);
    if (!list.length) return `<p class="muted small">${esc(tr('Når du stopper en økt, lagres puls, soner og graf her og på økta.'))}</p>`;
    return `<div class="rec-hist">${list.map((x) => {
      const zz = x.hr.zones || []; const tot = PC.HR_ZONES.reduce((a, z) => a + (zz[z.k] || 0), 0) || 1;
      return `<button type="button" class="rh" data-action="hrrec-hist" data-id="${esc(x.id)}">
        <span class="rh-t"><b>${esc(tr(SESSION_TYPES[x.type] || x.type))}</b><small>${esc(shortDate(x.date))} · ${fmtDur(x.hr.duration || x.minutes * 60 || 0)}</small></span>
        <span class="rh-bar">${PC.HR_ZONES.map((z) => `<i style="flex:${(zz[z.k] || 0) / tot} 1 0;background:${z.color}"></i>`).join('')}</span>
        <span class="rh-n"><b>${x.hr.avg}</b><small>${esc(tr('snitt'))}</small></span></button>`;
    }).join('')}</div>`;
  }
  function recConn() {
    if (Rec.conn === 'on' && Rec.dev) return `<div class="rec-conn on"><span class="dotlive"></span>${esc(Rec.dev.name)} <button type="button" class="linkbtn" data-action="hrrec-disconnect">${esc(tr('Koble fra'))}</button></div>`;
    if (Rec.conn === 'connecting') return `<div class="rec-conn"><span class="muted">${esc(tr('Kobler til…'))}</span></div>`;
    if (Rec.conn === 'lost') return `<div class="rec-conn lost">${esc(tr('Mistet kontakt med pulsmåleren. Prøver igjen…'))} <button type="button" class="linkbtn" data-action="hrrec-connect">${esc(tr('Velg på nytt'))}</button></div>`;
    if (!Rec.canBle()) return `<div class="dev-note"><p>${esc(tr(isNative() ? 'Bluetooth er ikke med i denne versjonen av appen. Oppdater appen.' : /iPhone|iPad/.test(navigator.userAgent) ? 'Safari på iPhone støtter ikke Bluetooth. Bruk Tenata-appen for å ta opp puls.' : 'Denne nettleseren støtter ikke Bluetooth. Bruk Tenata-appen eller Chrome.'))}</p></div>`;
    return `<button type="button" class="btn block ghost rec-pair" data-action="hrrec-connect">${glyph('heart', 'inl')} ${esc(tr('Koble til pulsmåler'))}</button>`;
  }
  function recHtml() {
    if (!Rec.open) return '';
    if (Rec.min) {
      return Rec.status === 'running' || Rec.status === 'paused'
        ? `<button type="button" id="rec-pill" class="rec-pill" data-action="hrrec-show"><span class="dotlive${Rec.status === 'paused' ? ' paused' : ''}"></span><b id="rec-pill-t">${fmtDur(Rec.elapsed())}</b><span id="rec-pill-b">${Rec.live() ? Rec.live() + ' bpm' : ''}</span><span>${esc(tr(Rec.status === 'paused' ? 'På pause' : 'Live puls'))}</span></button>` : '';
    }
    const max = Rec.maxHr();
    const typeChips = `<div class="chips rec-types">${Object.entries(SESSION_TYPES).map(([k, v]) => `<button type="button" class="chip" data-action="hrrec-type" data-id="${k}" aria-pressed="${Rec.type === k}">${esc(tr(v))}</button>`).join('')}</div>`;
    let body = '';
    if (Rec.status === 'done') {
      const S = Rec.summary();
      body = `${recClock()}<div class="rec-sum">
          <div><b>${fmtDur(S.duration)}</b><small>${esc(tr('Tid'))}</small></div>
          <div><b>${S.avg || '–'}</b><small>${esc(tr('Snittpuls'))}</small></div>
          <div><b>${S.max || '–'}</b><small>${esc(tr('Makspuls'))}</small></div></div>
        ${recAsk()}
        ${S.avg ? `<h3 class="rec-h">${esc(tr('Tid i sonene'))}</h3>${recZoneStrip(S.zones, 0)}${hrGraph(Rec.samples, max, { id: 'sum' })}` : ''}
        <div class="hrr-ctl"><button type="button" class="btn ghost" data-action="hrrec-discard">${esc(tr('Forkast'))}</button>
          <button type="button" class="btn" data-action="hrrec-savenow">${esc(tr('Lagre økt'))}</button></div>
        <button type="button" class="linkbtn rec-edit" data-action="hrrec-save">${esc(tr('Juster type, tid eller notat før du lagrer'))}</button>`;
    } else {
      body = Rec.status === 'idle' ? `${recClock()}${recRoundsHtml()}${recConn()}<div id="rec-live">${recLive()}</div>`
        : `${recClock()}${recConn()}<div id="rec-live">${recLive()}</div>`;
      if (Rec.status === 'idle') {
        body += `<h3 class="rec-h">${esc(tr('Type økt'))}</h3>${typeChips}
          <div class="hrr-ctl"><button type="button" class="btn block rec-go" data-action="hrrec-start">${esc(tr(Rounds.cfg.on ? 'Start runde 1' : 'Start økta'))}</button></div>
          <label class="field rec-max"><span>${esc(tr('Makspuls'))}</span><input type="number" inputmode="numeric" min="120" max="230" id="rec-maxhr" value="${esc(state.athlete.maxHr || '')}" placeholder="${max}"></label>
          <p class="muted small" style="margin-top:-8px">${esc(tr(state.athlete.maxHr ? 'Sonene regnes ut fra makspulsen din.' : 'Anslått fra alderen din. Skriv inn din egen hvis du vet den, så blir sonene riktigere.'))}</p>
          <h3 class="rec-h">${esc(tr('Historikk'))}</h3>${recHistory()}
          <p class="muted small">${esc(tr('Virker med pulsbelter som Polar H10, Garmin HRM og Wahoo TICKR, og med klokker som kan sende puls over Bluetooth, som Garmin, Polar, Suunto og Coros. Slå på «Send puls» på klokken. Apple Watch trenger en egen app for å sende puls.'))}</p>`;
      } else {
        body += `<div class="hrr-ctl">${Rec.status === 'running'
          ? `<button type="button" class="btn ghost" data-action="hrrec-pause">${esc(tr('Pause'))}</button>`
          : `<button type="button" class="btn ghost" data-action="hrrec-resume">${esc(tr('Fortsett'))}</button>`}
          <button type="button" class="btn danger" data-action="hrrec-finish">${esc(tr('Avslutt økt'))}</button></div>
          ${Rec.ex ? `<h3 class="rec-h">${esc(tr('Øvelser i økta'))}</h3><div class="rec-ex">${exRows(Rec.ex, false)}</div>` : ''}`;
      }
    }
    const busy = Rec.status === 'running' || Rec.status === 'paused';
    const enter = Rec.enter; Rec.enter = false;
    return `<div class="rec${enter ? ' enter' : ''}" role="dialog" aria-modal="true" aria-label="${esc(tr('Live puls og soner'))}">
      <div class="rec-head"><h2>${Rec.status === 'done' ? esc(tr('Økta er ferdig')) : `<span class="live-tag big${Rec.status === 'paused' ? ' paused' : ''}"><span class="dotlive${Rec.status === 'paused' ? ' paused' : ''}"></span>${Rec.status === 'paused' ? esc(tr('PAUSE')) : 'LIVE'}</span> ${esc(tr(Rec.status === 'idle' ? 'Puls og soner' : 'Økt pågår'))}`}
          <small class="muted">${esc(Rec.label || tr(SESSION_TYPES[Rec.type] || Rec.type || ''))}</small></h2>
        <button type="button" class="iconbtn" data-action="hrrec-hide" aria-label="${esc(tr(busy ? 'Skjul' : 'Lukk'))}">${busy ? '⌄' : '✕'}</button></div>
      ${body}</div>`;
  }
  // Tegner opptaket. lite = bare tallene og grafen (hvert sekund), så knapper og felt ikke tegnes på nytt.
  function paintRec(lite) {
    let root = document.getElementById('rec-root');
    if (!root) { root = document.createElement('div'); root.id = 'rec-root'; document.body.appendChild(root); }
    if (lite) {
      const live = document.getElementById('rec-live');
      if (live && Rec.open && !Rec.min) { if (!recLiveUpdate()) live.innerHTML = recLive(); return; }
      const pt = document.getElementById('rec-pill-t');
      if (pt && Rec.min) { pt.textContent = fmtDur(Rec.elapsed()); document.getElementById('rec-pill-b').textContent = Rec.live() ? Rec.live() + ' bpm' : ''; return; }
    }
    root.innerHTML = recHtml();
    document.body.classList.toggle('rec-on', Rec.open && !Rec.min);
  }
  // Etter en økt: grafen og sonene, åpnet fra økta.
  function hrSessionHtml(hr) {
    return `<div class="rec-sum">
        <div><b>${fmtDur(hr.duration || 0)}</b><small>${esc(tr('Tid'))}</small></div>
        <div><b>${hr.avg || '–'}</b><small>${esc(tr('Snittpuls'))}</small></div>
        <div><b>${hr.max || '–'}</b><small>${esc(tr('Makspuls'))}</small></div></div>
      ${hrGraph(hr.series || [], hr.maxHr || 190, { id: 'sess' })}
      ${zoneBars(hr.zones || [0, 0, 0, 0, 0, 0])}
      <p class="muted small">${esc(tr('Soner ut fra makspuls'))} ${hr.maxHr || ''}${hr.device ? ' · ' + esc(hr.device) : ''}</p>`;
  }

  // ---------- Chat mellom coach og utøver ----------
  // Én samtale per kobling, som i en meldingsapp: åpnes over alt annet, lukkes med ‹ eller tilbakeknappen.
  // Egne meldinger kan endres eller slettes (trykk på dem). Henter nye meldinger hvert 4. sekund mens den er åpen.
  // ---------- Kartlegging ----------
  // Første gang utøveren logger inn (etter introduksjonen): seks korte deler med enkle spørsmål om hode og hverdag,
  // kropp, mat og mage, hormoner, søvn og energi. Svarene lagres i utøverens data, gir råd her i appen og
  // vises for treneren når dere er koblet. Kvinner kan velge å dele syklusen med treneren til slutt.
  const LEVEL = { ok: ['Bra', 'ok'], gul: ['Følg med', 'warn'], rod: ['Ta tak i', 'bad'] };
  const levelPill = (l) => l ? `<span class="pill ${LEVEL[l][1]}">${esc(LEVEL[l][0])}</span>` : '<span class="pill">Ikke svart</span>';
  const profileDone = () => !!(state.profile && state.profile.at);
  const profileSum = () => state.profile ? PC.profileSummary(state.profile.answers, { sex: state.athlete.sex, raw: state.profile.raw, own: state.profile.own, sessions: state.sessions, ref: today() }) : null;

  // Rask kartlegging: symbol per område, hvorfor vi spør, og et vennlig svar på tallet.
  const DOM_GLYPH = { hode: 'mood', kropp: 'body', form: 'run', mage: 'food', hormon: 'hormone', sovn: 'sleep', energi: 'battery' };
  const QUICK_WHY = {
    'energi.sliten': 'Sliten hele tiden kan bety at kroppen får for lite energi til treningen.',
    'hode.stress': 'Stress tærer på restitusjonen like mye som hard trening.',
    'kropp.vondt': 'Da kan ukeplanen trene rundt det som gjør vondt.',
    'hormon.mens': 'Mensen er et av de beste tegnene på at kroppen får nok energi.',
    'hormon.vekttap': 'Vekttap du ikke vil ha, er et tidlig tegn på for lite energi.',
    'form.jogg': 'Utholdenheten din bestemmer hvor hardt planen kan starte.',
    'form.jevnt': 'Jevn trening over tid løfter grunnformen mer enn enkeltøkter.',
    'sovn.timer': 'Søvn er den beste restitusjonen som finnes, og helt gratis.',
    'mage.maltid': 'Jevne måltider gir jevn energi gjennom økta.',
  };
  const NUM_SAY = [['Sterkt', 'ok'], ['Godt utgangspunkt', 'warn'], ['Mye å hente her', 'bad']];
  const Kart = {
    on: false, step: 0, ans: {}, raw: {}, own: {}, ownOpen: {}, sex: null, share: false, only: null, isNew: false, quick: false,
    // Nye deler i kartleggingen: de som allerede har svart på resten, får bare den nye delen som popup.
    NEW_PARTS: ['form', 'fokus'],
    missingPart() {
      if (isFollower() || !profileDone()) return null;
      const a = (state.profile && state.profile.answers) || {}, o = (state.profile && state.profile.own) || {};
      return this.NEW_PARTS.find((d) => d === 'fokus' ? !state.profile.focus : !Object.keys(a).concat(Object.keys(o)).some((k) => k.startsWith(d + '.'))) || null;
    },
    fStep() { return PC.PROFILE.length + 1; },
    // Fokusområder: tre grupper med valg og et eget notat. Brukes i ukeplanen og 3D-balansen.
    focusHtml() {
      const F = this.focus;
      const chip = (g, k, label) => `<button type="button" class="kart-chip" data-kart="fx" data-g="${g}" data-k="${k}" aria-pressed="${F[g].includes(k)}">${esc(tr(label))}</button>`;
      const n = F.str.length + F.end.length + F.inj.length;
      return `<div class="kart-body">
        <p class="kart-area">${this.isNew ? '<span class="pill pro">Ny del</span> · ' : this.only ? '' : `<span>Del ${PC.PROFILE.length + 1} av ${PC.PROFILE.length + 1}</span> · `}<span>${esc(tr('Planlegging'))}</span></p>
        <h2>${esc(tr('Hva bør planen ta hensyn til?'))}</h2>
        ${this.isNew ? `<p class="kart-new">${esc(tr('Ny del i kartleggingen: fortell hva du vil styrke og hvilke skader du har hatt. Ukeplanen legger da inn forebygging der det trengs.'))}</p>` : ''}
        <p class="muted">${esc(tr('Velg så mange du vil, eller ingen. Ukeplanen legger inn korte øvelser for det du velger, og 3D-figuren viser om du får trent det.'))} <span class="kart-count">${n ? `${n} ${esc(tr('valgt'))}` : ''}</span></p>
        <fieldset class="kart-q${F.str.length ? ' done' : ''}"><legend>${esc(tr('Hvilke områder vil du bli sterkere i?'))}</legend>
          <div class="kart-chips">${PC.FOCUS_WEAK.map((k) => chip('str', k, PC.BODY_NAME[k])).join('')}</div></fieldset>
        <fieldset class="kart-q${F.end.length ? ' done' : ''}"><legend>${esc(tr('Hva blir fort slitent? (utholdenhet)'))}</legend>
          <div class="kart-chips">${PC.FOCUS_END.map((k) => chip('end', k, PC.FOCUS_END_NAME[k] || PC.BODY_NAME[k])).join('')}</div></fieldset>
        <fieldset class="kart-q${F.inj.length ? ' done' : ''}"><legend>${esc(tr('Har du hatt en skade som kan komme tilbake?'))}</legend>
          <div class="kart-chips">${Object.entries(PC.FOCUS_INJ).map(([k, v]) => chip('inj', k, v.name)).join('')}</div>
          <p class="small muted" style="margin:8px 0 0">${esc(tr('Gjelder skader du er ferdig med. En skade du har nå, logger du under Mål og skader.'))}</p></fieldset>
        <fieldset class="kart-q${F.note.trim() ? ' done' : ''}"><legend>${esc(tr('Noe annet planen bør vite?'))}</legend>
          <input type="text" class="kart-own-in" data-kart-fnote maxlength="300" placeholder="${esc(tr('For eksempel: operert kne i 2023, stiv i hoftene'))}" value="${esc(F.note)}"></fieldset>
      </div>`;
    },
    askKey(d) { return 'pc.kartAsk.' + d + '.' + ((me && me.id) || 'local'); },
    maybeAsk() {
      const d = this.missingPart();
      if (!d || this.askT) return;
      if (state.profile.at && PC.daysBetween(state.profile.at, today()) < 3) return;
      const later = Number(localStorage.getItem(this.askKey(d))) || 0;
      if (Date.now() - later < 3 * 864e5) return;
      const idle = () => !this.on && !Intro.on && !Intro.due() && !Social.isOpen && !$('#sheet-root').innerHTML.trim() && !$('#intro-root') && !$('#kart-root') && !(me && me.introPending);
      if (!idle()) return;
      this.askT = setTimeout(() => { this.askT = 0; if (idle() && this.missingPart() === d) this.open(d, true); }, 1500);
    },
    steps() { return PC.PROFILE.length + 3; },
    q(k) { const [d, id] = k.split('.'); const dom = PC.PROFILE.find((x) => x.id === d); return dom && dom.qs.find((x) => x.id === id); },
    done(k) { return this.ans[k] != null || !!(this.own[k] && this.own[k].trim()); },
    // Ett spørsmål: tall med −/+ og et forslag i midten, eller knapper. Alle har «Skriv selv» for et eget svar.
    qHtml(d, q) {
      const k = d.id + '.' + q.id;
      const ownOn = !!this.ownOpen[k];
      let ctl;
      if (q.num) {
        const has = this.raw[k] != null && !ownOn;
        const v = has ? this.raw[k] : q.num.def;
        ctl = `<div class="kart-num${has ? '' : ' sugg'}">
            <button type="button" data-kart="num" data-k="${k}" data-d="-1" aria-label="Mindre">−</button>
            <label class="cyc-val"><input type="text" inputmode="decimal" autocomplete="off" data-kart-in="${k}" min="${q.num.min}" max="${q.num.max}" step="${q.num.step}" value="${String(v).replace('.', ',')}" aria-label="${esc(q.q)}"><span>${esc(q.num.unit)}</span></label>
            <button type="button" data-kart="num" data-k="${k}" data-d="1" aria-label="Mer">+</button></div>
          <p class="kart-hint small muted">${has ? '' : 'Forslag. Trykk − eller +, eller trykk på tallet hvis det stemmer.'}</p>`;
      } else {
        ctl = `<div class="kart-opts">${q.opts.map((o, v) => `<button type="button" data-kart="ans" data-k="${k}" data-v="${v}" aria-pressed="${!ownOn && this.ans[k] === v}">${esc(o)}</button>`).join('')}</div>`;
      }
      const first = q.elite && d.qs.find((x) => x.elite) === q;
      return `${first ? `<p class="kart-elite small"><b>${esc(tr('Du har en sterk grunnform.'))}</b> ${esc(tr('Noen spørsmål til skiller topp fra veldig god. Forskjellen er liten, men avgjør hvor mye og hvor hardt planen legger opp til.'))}</p>` : ''}<fieldset class="kart-q${q.elite ? ' elite' : ''}${this.done(k) ? ' done' : ''}" data-q="${k}"><legend>${esc(q.q)}</legend>${ctl}
        <div class="kart-ownrow"><button type="button" class="linkbtn" data-kart="own" data-k="${k}" aria-expanded="${ownOn}">${ownOn ? 'Velg fra forslagene' : 'Annet, skriv selv'}</button></div>
        ${ownOn ? `<input type="text" class="kart-own-in" data-kart-own="${k}" maxlength="300" placeholder="Skriv svaret ditt" value="${esc(this.own[k] || '')}">` : ''}</fieldset>`;
    },
    mark(k) {
      const f = $(`#kart-root [data-q="${k}"]`); if (f) f.classList.toggle('done', this.done(k));
      const d = PC.PROFILE[this.step - 1];
      const c = $('#kart-root .kart-count');
      if (d && c) { const qs = PC.profileQuestions(d, this.sex, this.ans); c.textContent = `${qs.filter((q) => this.done(d.id + '.' + q.id)).length} av ${qs.length} besvart`; }
    },
    // Etter et svar: rull rolig ned til neste spørsmål som mangler svar.
    nextQ(k) {
      const all = [...document.querySelectorAll('#kart-root .kart-q')];
      const i = all.findIndex((f) => f.dataset.q === k);
      const nx = all.slice(i + 1).find((f) => !f.classList.contains('done'));
      if (nx) setTimeout(() => nx.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }), 180);
    },
    setNum(k, v, keepInput) {
      const q = this.q(k); if (!q || !q.num) return;
      const n = q.num;
      const x = Math.min(n.max, Math.max(n.min, Math.round(Number(v) / n.step) * n.step));
      if (!Number.isFinite(x)) return;
      this.raw[k] = x; this.ans[k] = PC.profileNumIndex(q, x); delete this.own[k];
      { const rg = $(`#kart-root [data-kart-range="${k}"]`); if (rg && document.activeElement !== rg) rg.value = x; const sy = $(`#kart-root [data-kq-say="${k}"]`); if (sy) sy.innerHTML = this.sayHtml(k, q, x); }
      const f = $(`#kart-root [data-q="${k}"]`);
      if (f) {
        f.querySelector('.kart-num').classList.remove('sugg');
        const h = f.querySelector('.kart-hint'); if (h) h.textContent = '';
        const inp = f.querySelector('[data-kart-in]'); if (inp && !keepInput) inp.value = String(x).replace('.', ',');
      }
      this.mark(k);
    },
    open(only, isNew) {
      this.on = true; this.isNew = !!isNew;
      // Første gang: rask variant med åtte spørsmål. «Endre svarene» og ett område om gangen viser alt.
      this.quick = !only && !profileDone();
      this.only = typeof only === 'string' && (only === 'fokus' || PC.PROFILE.some((x) => x.id === only)) ? only : null;
      this.step = this.only === 'fokus' ? this.fStep() : this.only ? PC.PROFILE.findIndex((x) => x.id === this.only) + 1 : 0;
      { const f = PC.profileFocus(state.profile && state.profile.focus); this.focus = { str: f.str, end: f.end, inj: f.inj, note: f.note }; }
      this.ans = Object.assign({}, (state.profile && state.profile.answers) || {});
      this.raw = Object.assign({}, (state.profile && state.profile.raw) || {});
      this.own = Object.assign({}, (state.profile && state.profile.own) || {});
      this.ownOpen = {}; for (const k of Object.keys(this.own)) if (this.own[k]) this.ownOpen[k] = true;
      this.sex = state.athlete.sex || null; this.share = !!state.athlete.cycleShare;
      let r = $('#kart-root');
      if (!r) {
        r = document.createElement('div'); r.id = 'kart-root'; document.body.appendChild(r);
        r.innerHTML = '<div class="intro kart" role="dialog" aria-modal="true" aria-label="Kartlegging"></div>';
        r.addEventListener('click', (e) => { const b = e.target.closest('[data-kart]'); if (b) this.act(b.dataset.kart, b); });
        r.addEventListener('change', (e) => { if (e.target.name === 'kart-share') this.share = e.target.checked; });
        r.addEventListener('input', (e) => {
          const t = e.target;
          if (t.dataset.kartRange) {
            const k = t.dataset.kartRange; this.setNum(k, t.value);
            const q = this.q(k); const sy = $(`#kart-root [data-kq-say="${k}"]`); if (sy && q) sy.innerHTML = this.sayHtml(k, q, this.raw[k]);
            return;
          }
          if (t.dataset.kartIn && t.value !== '') { const e0 = PC.eliteOpen(this.ans); this.setNum(t.dataset.kartIn, t.value.replace(',', '.'), true); this.eliteCheck(e0); }
          if (t.dataset.kartOwn) {
            const k = t.dataset.kartOwn; this.own[k] = t.value; this.mark(k);
            // Et tall skrevet selv (f.eks. over det telleren går til) teller som tall.
            const q = this.q(k); const x = PC.ownNum(t.value);
            if (q && q.num) { const e0 = PC.eliteOpen(this.ans); if (x != null) { this.raw[k] = x; this.ans[k] = PC.profileNumIndex(q, x); } else { delete this.raw[k]; delete this.ans[k]; } this.eliteCheck(e0); }
          }
          if (t.hasAttribute('data-kart-fnote')) { this.focus.note = t.value; t.closest('.kart-q').classList.toggle('done', !!t.value.trim()); }
        });
        // Trykk på forslaget = «det stemmer».
        r.addEventListener('focusin', (e) => { const k = e.target.dataset && e.target.dataset.kartIn; if (k && this.raw[k] == null) this.setNum(k, e.target.value.replace(',', '.')); });
        r.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.kart-own-in, [data-kart-in], [data-kart-fnote]')) { e.preventDefault(); e.target.blur(); } });
      }
      if (this.quick) { this.qkeys = (this.sex ? [] : ['sex']).concat(PC.profileQuick(this.sex)); this.step = 0; }
      document.body.classList.add('intro-open');
      this.paint();
    },
    // Rask kartlegging: ett spørsmål per skjerm. Trykk på et svar går videre av seg selv.
    quickHtml() {
      const ks = this.qkeys; const i = this.step; const n = ks.length;
      if (i >= n) {
        const sum = PC.profileSummary(this.ans, { sex: this.sex, raw: this.raw, own: this.own, sessions: state.sessions, ref: today() });
        return `<div class="kart-body">
          <h2>${esc(tr('Profilen din er klar'))}</h2>
          ${this.ringHtml(sum)}
          <div class="kq-unlock">${[['scale', 'Kalorimålet er justert etter formen din'], ['calendar', 'Ukeplanen vet hvor hardt du tåler'], ['sun', 'Sjekk inn i morgen tidlig og få din første dagsform']].map(([g, t], j) => `<div style="--j:${j}"><span class="kq-ic">${glyph(g)}</span><span>${esc(tr(t))}</span></div>`).join('')}</div>
          ${this.sex === 'kvinne' ? `<label class="checkrow kart-share"><input type="checkbox" name="kart-share" ${this.share ? 'checked' : ''}>
            <span><b>Del syklusen med treneren min</b><small class="muted">Treneren ser fase, syklusdag og når neste mens kommer, så treningen kan tilpasses. Symptomer deles aldri. Kan slås av når som helst.</small></span></label>` : ''}
          <p class="small muted">${esc(tr('Vil du at rådene skal treffe enda bedre, kan du svare på flere spørsmål om hvert område under Oppfølging → Kartlegging. Dette er ikke en diagnose.'))}</p>
        </div>`;
      }
      const k = ks[i];
      const head = `<p class="kart-area"><span>${i + 1} ${esc(tr('av'))} ${n}</span>${i === 0 ? ` · <span>${esc(tr('Under ett minutt'))}</span>` : ''}</p>`;
      if (k === 'sex') {
        return `<div class="kart-body kart-quick">${head}<h2>${esc(tr('Er du'))}</h2>
          <div class="kart-opts col">${[['kvinne', 'Jente / kvinne'], ['mann', 'Gutt / mann']].map(([v, l]) => `<button type="button" data-kart="qsex" data-v="${v}" aria-pressed="${this.sex === v}">${esc(tr(l))}</button>`).join('')}</div>
          <p class="small muted">${esc(tr('Noen få spørsmål om søvn, energi, kropp og grunnform. Ingen riktige eller gale svar, og ingen andre ser dem uten at du deler.'))}</p></div>`;
      }
      const [did] = k.split('.'); const d = PC.PROFILE.find((x) => x.id === did); const q = this.q(k);
      const ctl = q.num ? this.qHtml(d, q).replace(/<legend>[\s\S]*?<\/legend>/, '').replace(/<p class="kart-hint[^>]*>[\s\S]*?<\/p>/, this.rangeHtml(k, q))
          + `<button type="button" class="linkbtn kart-skip" data-kart="qnext">${esc(tr('Hopp over'))}</button>`
        : `<div class="kart-opts col">${q.opts.map((o, v) => `<button type="button" data-kart="qans" data-k="${k}" data-v="${v}" aria-pressed="${this.ans[k] === v}">${esc(o)}</button>`).join('')}</div>`;
      return `<div class="kart-body kart-quick"><div class="kq-head"><span class="kq-ic">${glyph(DOM_GLYPH[did] || 'dot')}</span>${head.replace('</p>', ` · <span>${esc(d.label)}</span></p>`)}</div><h2>${esc(q.q)}</h2>
        ${QUICK_WHY[k] ? `<p class="kq-why">${esc(tr(QUICK_WHY[k]))}</p>` : ''}${ctl}
        ${i === 0 && this.sex ? `<p class="small muted">${esc(tr('Noen få spørsmål om søvn, energi, kropp og grunnform. Ingen riktige eller gale svar, og ingen andre ser dem uten at du deler.'))}</p>` : ''}</div>`;
    },
    rangeHtml(k, q) {
      const n = q.num; const v = this.raw[k] != null ? this.raw[k] : n.def;
      const hi = Math.min(n.max, Math.max(n.cut[0] * 2, n.cut[1] * 2, n.def * 2, 10));
      return `<input type="range" class="kart-range" data-kart-range="${k}" min="${n.min}" max="${hi}" step="${n.step}" value="${Math.min(v, hi)}" aria-label="${esc(q.q)}">
        <p class="kq-say" data-kq-say="${k}">${this.sayHtml(k, q, v)}</p>`;
    },
    sayHtml(k, q, v) {
      const ix = PC.profileNumIndex(q, v); if (ix == null) return '';
      const [t, c] = NUM_SAY[ix];
      return `<span class="kq-dot ${c}"></span>${esc(tr(t))}`;
    },
    // Sju områder som en ring: grønt bra, gult følg med, rødt ta tak i, grått ikke svart.
    ringHtml(sum) {
      const D = sum.domains; const n = D.length; const R = 52; const C = 2 * Math.PI * R; const gap = 4; const seg = C / n - gap;
      const col = { ok: 'var(--green)', gul: 'var(--accent)', rod: 'var(--red)' };
      const good = D.filter((x) => x.level === 'ok').length;
      return `<div class="kq-ring"><svg viewBox="0 0 128 128" aria-hidden="true">${D.map((x, j) => `<circle cx="64" cy="64" r="${R}" fill="none" stroke="${col[x.level] || 'var(--surface-2)'}" stroke-width="12" stroke-linecap="butt"
          stroke-dasharray="${seg.toFixed(1)} ${(C - seg).toFixed(1)}" stroke-dashoffset="${(-j * (seg + gap)).toFixed(1)}" transform="rotate(-90 64 64)" style="--j:${j}"/>`).join('')}</svg>
          <div class="kq-rc"><b>${good}</b><span>${esc(tr('av'))} ${n} ${esc(tr('bra'))}</span></div></div>
        <div class="kq-legend">${D.map((x) => `<span><i style="background:${col[x.level] || 'var(--surface-2)'}"></i>${esc(tr(x.label))}</span>`).join('')}</div>`;
    },
    paintQuick() {
      const box = $('#kart-root .kart'); if (!box) return;
      const n = this.qkeys.length; const i = this.step; const end = i >= n;
      const k = this.qkeys[i]; const q = k && k !== 'sex' ? this.q(k) : null;
      const pct = Math.round((Math.min(i, n) / n) * 100);
      box.innerHTML = `
        <div class="intro-top"><div class="kart-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${esc(tr('Fremdrift'))}"><i style="width:${pct}%"></i></div>
          ${end ? '' : `<button type="button" class="btn small ghost" data-kart="later">${esc(tr('Senere'))}</button>`}</div>
        <div class="kart-scroll">${this.quickHtml()}</div>
        <div class="intro-foot">
          ${i > 0 ? `<button type="button" class="btn ghost" data-kart="qprev">${esc(tr('Tilbake'))}</button>` : ''}
          ${end ? `<button type="button" class="btn" data-kart="save">${esc(tr('Ferdig'))}</button>`
            : q && q.num ? `<button type="button" class="btn" data-kart="qnext" data-accept="1">${esc(tr('Neste'))}</button>`
            : `<button type="button" class="btn ghost" data-kart="qnext">${esc(tr('Hopp over'))}</button>`}
        </div>`;
      const sc = box.querySelector('.kart-scroll'); if (sc) sc.scrollTop = 0;
    },
    paint(keepScroll) {
      if (this.quick) { this.paintQuick(); return; }
      const box = $('#kart-root .kart'); if (!box) return;
      const n = this.steps(); const i = this.step;
      const pct = Math.round((i / (n - 1)) * 100);
      let body = '';
      if (i === 0) {
        body = `<div class="intro-body"><div class="intro-ic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4h6M10 2.5h4"/><rect x="5" y="4" width="14" height="17.5" rx="2.5"/><path d="M8.5 10l1.5 1.5 3-3M8.5 16l1.5 1.5 3-3M15 11h1.5M15 17h1.5"/></svg></div>
          <h2>Bli kjent med deg</h2>
          <p>Noen enkle spørsmål om hvordan du har det, kroppen, mat, søvn og energi. Det tar rundt tre minutter.</p>
          <p class="small">Det finnes ingen riktige eller gale svar. Svar det som passer best nå. Hopper du over et spørsmål, går det fint.</p>
          ${this.sex ? '' : `<div class="kart-sex"><span class="small muted">Er du</span><div class="seg" role="group" aria-label="Kjønn">
            <button type="button" data-kart="sex" data-v="kvinne" aria-pressed="${this.sex === 'kvinne'}">Jente / kvinne</button>
            <button type="button" data-kart="sex" data-v="mann" aria-pressed="${this.sex === 'mann'}">Gutt / mann</button></div></div>`}
        </div>`;
      } else if (i === this.fStep()) {
        body = this.focusHtml();
      } else if (i <= PC.PROFILE.length) {
        const d = PC.PROFILE[i - 1];
        const qs = PC.profileQuestions(d, this.sex, this.ans);
        body = `<div class="kart-body">
          <p class="kart-area">${this.isNew ? '<span class="pill pro">Ny del</span> · ' : this.only ? '' : `<span>Del ${i} av ${PC.PROFILE.length + 1}</span> · `}<span>${esc(d.area)}</span></p>
          <h2>${esc(d.label)}</h2>
          ${this.isNew ? `<p class="kart-new">${esc(tr('Vi har lagt til fire korte spørsmål i kartleggingen. Svarene gjør kalorimålet og rådene dine riktigere. Det tar under ett minutt.'))}</p>` : ''}
          <p class="muted">${esc(d.intro)} <span class="kart-count">${qs.filter((q) => this.done(d.id + '.' + q.id)).length} av ${qs.length} besvart</span></p>
          ${qs.map((q) => this.qHtml(d, q)).join('')}
        </div>`;
      } else {
        const sum = PC.profileSummary(this.ans, { sex: this.sex, raw: this.raw, own: this.own, sessions: state.sessions, ref: today() });
        body = `<div class="kart-body">
          <h2>Takk!</h2>
          <p class="muted">Slik ser det ut nå. Rådene finner du under Oppfølging → Kartlegging, og du kan endre svarene når du vil.</p>
          <div class="kart-sum">${sum.domains.map((x) => `<div class="kart-row"><span>${esc(x.label)}</span>${levelPill(x.level)}</div>`).join('')}</div>
          ${focusListHtml(this.focus)}
          ${this.sex === 'kvinne' ? `<label class="checkrow kart-share"><input type="checkbox" name="kart-share" ${this.share ? 'checked' : ''}>
            <span><b>Del syklusen med treneren min</b><small class="muted">Treneren ser fase, syklusdag og når neste mens kommer, så treningen kan tilpasses. Symptomer deles aldri. Kan slås av når som helst.</small></span></label>` : ''}
          <p class="small muted">Treneren din ser vurderingen når dere er koblet, så hen kan hjelpe deg bedre. Dette er ikke en diagnose. Er du bekymret for noe, snakk med lege eller helsesykepleier.</p>
        </div>`;
      }
      const last = i === n - 1 || !!this.only;
      box.innerHTML = `
        <div class="intro-top"><div class="kart-bar"${this.only ? ' style="visibility:hidden"' : ''} role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="Fremdrift"><i style="width:${pct}%"></i></div>
          ${last ? '' : '<button type="button" class="btn small ghost" data-kart="later">Senere</button>'}</div>
        <div class="kart-scroll">${body}</div>
        <div class="intro-foot">
          ${this.only ? `<button type="button" class="btn ghost" data-kart="later">${this.isNew ? 'Senere' : 'Avbryt'}</button>` : i > 0 ? '<button type="button" class="btn ghost" data-kart="prev">Tilbake</button>' : ''}
          <button type="button" class="btn" data-kart="${last ? 'save' : 'next'}">${this.only ? 'Lagre' : last ? 'Ferdig' : i === 0 ? 'Start' : 'Neste'}</button>
        </div>`;
      if (!keepScroll) { const sc = box.querySelector('.kart-scroll'); if (sc) sc.scrollTop = 0; }
    },
    // Toppspørsmålene i Grunnform kommer fram når svarene er på høyeste nivå. Tegn delen på nytt når det endrer seg.
    eliteCheck(before) {
      if (PC.eliteOpen(this.ans) === before) return;
      const d = PC.PROFILE[this.step - 1];
      if (d && d.id === 'form') { this.paint(true); if (PC.eliteOpen(this.ans)) setTimeout(() => { const f = $('#kart-root .kart-q.elite'); if (f) f.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 200); }
    },
    act(a, b) {
      const e0 = PC.eliteOpen(this.ans);
      const r = this.act0(a, b);
      if (a === 'ans' || a === 'num') this.eliteCheck(e0);
      return r;
    },
    act0(a, b) {
      if (a === 'qsex') { this.sex = b.dataset.v; this.qkeys = ['sex'].concat(PC.profileQuick(this.sex)); b.setAttribute('aria-pressed', 'true'); setTimeout(() => { this.step = 1; this.paint(); }, 200); return; }
      if (a === 'qans') {
        const k = b.dataset.k; this.ans[k] = Number(b.dataset.v); delete this.own[k]; delete this.raw[k];
        b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        clearTimeout(this.qT); this.qT = setTimeout(() => { this.step++; this.paint(); }, 220); return;
      }
      if (a === 'qnext') {
        // «Neste» på et tallspørsmål godtar tallet som står (forslaget). «Hopp over» lar det stå tomt.
        const k = this.qkeys[this.step]; const q = k && k !== 'sex' ? this.q(k) : null;
        if (b.dataset.accept && q && q.num && this.raw[k] == null && !(this.own[k] || '').trim()) { const inp = $(`#kart-root [data-kart-in="${k}"]`); this.setNum(k, inp ? inp.value.replace(',', '.') : q.num.def); }
        this.step++; this.paint(); return;
      }
      if (a === 'qprev') { this.step = Math.max(0, this.step - 1); this.paint(); return; }
      if (a === 'ans') {
        const k = b.dataset.k; const v = Number(b.dataset.v);
        if (this.ownOpen[k]) { delete this.ownOpen[k]; delete this.own[k]; }
        if (this.ans[k] === v) delete this.ans[k]; else this.ans[k] = v;
        const f = b.closest('.kart-q');
        if (f && f.querySelector('.kart-own-in')) { this.paint(true); return; }
        b.parentElement.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', String(this.ans[k] === Number(x.dataset.v))));
        this.mark(k);
        if (this.ans[k] != null) this.nextQ(k);
        return;
      }
      if (a === 'num') {
        const k = b.dataset.k; const q = this.q(k); if (!q) return;
        if (this.ownOpen[k]) { delete this.ownOpen[k]; delete this.own[k]; this.raw[k] = q.num.def; this.ans[k] = PC.profileNumIndex(q, q.num.def); this.paint(true); return; }
        const cur = this.raw[k] != null ? this.raw[k] : q.num.def;
        this.setNum(k, cur + Number(b.dataset.d) * q.num.step);
        return;
      }
      if (a === 'own') {
        const k = b.dataset.k;
        if (this.ownOpen[k]) { delete this.ownOpen[k]; delete this.own[k]; }
        else { this.ownOpen[k] = true; delete this.ans[k]; delete this.raw[k]; }
        this.paint(true);
        if (this.ownOpen[k]) setTimeout(() => { const i = $(`#kart-root [data-kart-own="${k}"]`); if (i) i.focus(); }, 40);
        return;
      }
      if (a === 'sex') { this.sex = b.dataset.v; this.paint(true); return; }
      if (a === 'fx') {
        const L = this.focus[b.dataset.g]; const k = b.dataset.k;
        const j = L.indexOf(k); if (j >= 0) L.splice(j, 1); else L.push(k);
        b.setAttribute('aria-pressed', String(j < 0));
        b.closest('.kart-q').classList.toggle('done', L.length > 0);
        const c = $('#kart-root .kart-count'); const n = this.focus.str.length + this.focus.end.length + this.focus.inj.length;
        if (c) c.textContent = n ? `${n} ${tr('valgt')}` : '';
        return;
      }
      if (a === 'next') {
        // Et eget svar må skrives før vi går videre, ellers blir det borte.
        const empty = Object.keys(this.ownOpen).find((k) => this.ownOpen[k] && !(this.own[k] || '').trim() && $(`#kart-root [data-kart-own="${k}"]`));
        if (empty) { toast('Skriv svaret ditt, eller velg et av forslagene', true); const i = $(`#kart-root [data-kart-own="${empty}"]`); i.focus(); return; }
        this.step = Math.min(this.step + 1, this.steps() - 1); this.paint(); return;
      }
      if (a === 'prev') { this.step = Math.max(this.step - 1, 0); this.paint(); return; }
      if (a === 'later') {
        if (this.only && this.isNew) localStorage.setItem(this.askKey(this.only), String(Date.now()));
        const quiet = this.only && !this.isNew;
        this.close(); if (!quiet) toast(this.only ? 'Vi spør igjen om noen dager. Du finner den under Oppfølging → Kartlegging.' : 'Du finner kartleggingen under Oppfølging'); render(); return;
      }
      if (a === 'save') this.save();
    },
    save() {
      const answers = {};
      const raw = {}; const own = {};
      for (const [k, v] of Object.entries(this.ans)) if (Number.isInteger(v) && v >= 0 && v < 6) answers[k] = v;
      for (const [k, v] of Object.entries(this.raw)) { const q = this.q(k); if (q && q.num && Number.isFinite(v) && answers[k] != null) raw[k] = v; }
      for (const [k, v] of Object.entries(this.own)) {
        const t = String(v || '').trim().slice(0, 300); const q = this.q(k); if (!t || !q) continue;
        const x = q.num ? PC.ownNum(t) : null;
        // Rent tall («200», «200 stk»): lagres som tall. Ellers som eget svar, med tallet i tillegg hvis det finnes.
        if (x != null && /^\D{0,6}\d+([.,]\d+)?\s*[a-zæøå.]{0,8}$/i.test(t)) { raw[k] = x; answers[k] = PC.profileNumIndex(q, x); continue; }
        own[k] = t; delete answers[k]; delete raw[k];
        if (x != null) { raw[k] = x; answers[k] = PC.profileNumIndex(q, x); }
      }
      const fo = PC.profileFocus(this.focus);
      state.profile = { v: 2, answers, raw, own, focus: { str: fo.str, end: fo.end, inj: fo.inj, note: fo.note }, at: today() };
      if (this.sex && !state.athlete.sex) state.athlete.sex = this.sex;
      if (state.athlete.sex === 'kvinne') state.athlete.cycleShare = this.share;
      touch();
      const part = this.only;
      this.close();
      toast(!this.isNew && part ? 'Lagret' : part === 'form' ? 'Takk! Kalorimålet ditt tar nå hensyn til grunnformen.' : part === 'fokus' ? (fo.any ? 'Takk! Ukeplanen tar nå hensyn til dette.' : 'Lagret') : 'Kartleggingen er lagret');
      if (part) { render(); return; }
      if (state.athlete.sex === 'kvinne' && this.share && !cycleOn()) { render(); openSheet(answers['hormon.mens'] === 5 ? 'meno-setup' : 'cycle-setup'); return; }
      render();
    },
    close() {
      this.on = false; this.only = null;
      const r = $('#kart-root'); if (r) r.remove();
      document.body.classList.remove('intro-open');
    },
  };

  // Grunnformnivå: topp, veldig god, god, lav. Mellom topp og veldig god vises hva som mangler.
  const FIT_TXT = { topp: ['Topp grunnform', 'ok'], god: ['Veldig god grunnform', 'ok'], middels: ['God grunnform, på vei', 'gul'], lav: ['Mye å gå på', 'gul'] };
  // Topp deles i to sjikt, så det går an å se hvor du ligger og hva som løfter deg.
  function fitTierHtml(fit) {
    const top = fit.top; const n = top.hits.length;
    const up = fit.tier === 'ovre';
    const bar = `<div class="kart-tier" role="img" aria-label="${esc(tr('Topp grunnform'))}: ${esc(tr(up ? 'øvre sjikt' : 'nedre sjikt'))}">
      <span class="${up ? '' : 'on'}">${esc(tr('Nedre sjikt'))}<small>6–7 ${esc(tr('tegn'))}</small></span>
      <span class="${up ? 'on' : ''}">${esc(tr('Øvre sjikt'))}<small>8–9 ${esc(tr('tegn'))}${esc(tr(', med logg'))}</small></span></div>`;
    const why = up
      ? `<p class="small muted">${esc(tr('Du er i øvre sjikt. Hold kontinuiteten, og bruk planen til å finslipe kvaliteten på de harde øktene.'))}</p>`
      : `<p class="small muted">${esc(tr('Du har'))} ${n} ${esc(tr('av 9 tegn.'))} ${esc(tr(n >= 8 ? 'Loggen må bekrefte mengden for øvre sjikt.' : 'Øvre sjikt krever minst 8, og at loggen bekrefter mengden.'))}</p>`;
    const nx = (top.next || []).slice(0, up ? 1 : 3);
    const list = nx.length ? `<p class="small muted">${esc(tr(up ? 'Det siste tegnet' : 'Fokus for øvre sjikt'))}:</p><ul class="kart-next">${nx.map((x) => `<li><b>${esc(tr(x.label))}</b><span>${esc(tr(x.tip))}</span></li>`).join('')}</ul>` : '';
    return `${bar}${why}${list}<p class="small muted">${esc(tr('Planen legger opp til flere økter og mer kvalitet, med ekstra vekt på restitusjon.'))}</p>`;
  }
  function fitLevelHtml(fit) {
    if (!fit || !fit.level) return '';
    const t = FIT_TXT[fit.level];
    const top = fit.top;
    return `<div class="kart-fit"><span class="pill lv-${t[1]}">${esc(tr(t[0]))}</span>
      ${fit.level === 'topp' ? fitTierHtml(fit) : ''}
      ${fit.level === 'god' && top ? `<p class="small muted">${esc(tr('Topp krever minst'))} ${top.need} ${esc(tr('av'))} ${top.hits.length + top.missing.length} ${esc(tr('tegn. Du har'))} ${top.hits.length}.</p>
        ${(top.next || []).length ? `<p class="small muted">${esc(tr('Mangler for topp'))}:</p><ul class="kart-next">${top.next.slice(0, 3).map((x) => `<li><b>${esc(tr(x.label))}</b><span>${esc(tr(x.tip))}</span></li>`).join('')}</ul>` : ''}` : ''}</div>`;
  }

  // Fokusområdene fra kartleggingen, gruppert. Tom streng når ingenting er valgt.
  function focusListHtml(focus) {
    const L = PC.focusList(focus); const note = PC.profileFocus(focus).note;
    if (!L.length && !note) return '';
    const grp = ['skade', 'styrke', 'utholdenhet'].map((g) => [g, L.filter((x) => x.kind === g)]).filter(([, a]) => a.length);
    return `<div class="kart-fl">${grp.map(([g, a]) => `<div class="kart-fg"><span class="small muted">${esc(tr(PC.FOCUS_KIND[g]))}</span>
      <div class="kart-fp">${a.map((x) => `<span class="pill${g === 'skade' ? ' warn' : ''}">${esc(tr(x.name))}</span>`).join('')}</div></div>`).join('')}
      ${note ? `<p class="small kart-det">«${esc(note)}»</p>` : ''}</div>`;
  }

  function profileCardHtml() {
    if (isFollower()) return '';
    if (!profileDone()) {
      // Inngangen til kartleggingen: kort, visuell og lett å si ja til.
      const areas = [['sovn', 'Søvn'], ['energi', 'Energi'], ['hode', 'Hode'], ['kropp', 'Kropp'], ['form', 'Form'], ['mage', 'Mat'], ['hormon', 'Hormon']];
      return `<section class="card kh">
        <span class="kh-glow" aria-hidden="true"></span>
        <span class="kh-eye">${glyph('clock')}${esc(tr('Under ett minutt'))}</span>
        <h3>${esc(tr('Hvordan har du det egentlig?'))}</h3>
        <p>${esc(tr('Noen raske trykk om søvn, energi, kropp og mat. Du får en profil med råd som passer deg.'))}</p>
        <div class="kh-orbs" aria-hidden="true">${areas.map(([k, l], i) => `<span style="--i:${i}"><i>${glyph(DOM_GLYPH[k])}</i><small>${esc(tr(l))}</small></span>`).join('')}</div>
        <button class="kh-go" data-action="kart-start">${esc(tr('Lag profilen min'))}${glyph('right', 'kh-arrow')}</button></section>`;
    }
    const sum = profileSum();
    return `<button class="card tap kart-mini" data-sub="kartlegging"><span style="flex:1;min-width:0"><b>Kartlegging</b>
        <span class="kart-dots" aria-hidden="true">${sum.domains.map((d) => `<i class="lv-${d.level || 'na'}"></i>`).join('')}</span>
        <span class="muted small">${sum.attention ? `${sum.attention} ${sum.attention === 1 ? 'område' : 'områder'} å ta tak i` : 'Se rådene dine'}</span></span><span class="chev">›</span></button>`;
  }

  // Det viktigste rådet fra kartleggingen, til Hjem.
  function profileFocusHtml() {
    if (isFollower() || !profileDone()) return '';
    const sum = profileSum();
    const d = sum.domains.find((x) => x.level === 'rod') || sum.domains.find((x) => x.level === 'gul');
    if (!d) return '';
    return `<button class="card tap kart-focus" data-go="innsjekk" data-sub="kartlegging"><span class="pill ${LEVEL[d.level][1]}">${esc(d.label)}</span>
      <span class="small">${esc(d.tip)}</span></button>`;
  }

  function viewKartlegging() {
    const head = subHead('Kartlegging');
    if (!profileDone()) return `${head}${profileCardHtml()}`;
    const sum = profileSum();
    return `${head}
      <p class="muted small" style="margin-top:0">Svart ${esc(shortDate(state.profile.at, { day: 'numeric', month: 'long', year: 'numeric' }))}. Fargen viser hvor du står nå, og rådet sier hva du kan gjøre.</p>
      ${sum.domains.map((d) => `<section class="card kart-dom lv-${d.level || 'na'}"><div class="row"><h3 style="margin:0">${esc(d.label)}</h3>${levelPill(d.level)}</div>
        <p class="small" style="margin:8px 0 0">${esc(d.tip || 'Ikke svart ennå.')}</p>
        ${d.id === 'form' ? fitLevelHtml(d.fitness) : ''}
        ${PC.profileDetails(state.profile.answers, state.profile.raw, state.profile.own, { sex: state.athlete.sex }).filter((x) => x.domain === d.id && x.own).map((x) => `<p class="small kart-det"><span class="muted">${esc(x.q)}</span> «${esc(x.a)}»</p>`).join('')}
        ${(() => { const left = PC.profileQuestions(PC.PROFILE.find((x) => x.id === d.id), state.athlete.sex || null).length - d.answered; return left > 0 ? `<button type="button" class="linkbtn kart-more" data-action="kart-dom" data-id="${d.id}">${esc(tr(d.answered ? `Svar på ${left} spørsmål til` : `Svar på ${left} korte spørsmål`))} ›</button>` : ''; })()}</section>`).join('')}
      <section class="card kart-dom kart-fokus"><div class="row"><h3 style="margin:0">${esc(tr('Planlegging'))}</h3><button type="button" class="linkbtn" data-action="kart-fokus">${esc(tr('Endre'))}</button></div>
        ${focusListHtml(state.profile.focus) || `<p class="small" style="margin:8px 0 0">${esc(tr('Ingen områder valgt. Velg hva du vil styrke og hvilke skader du har hatt, så legger ukeplanen inn forebygging.'))}</p>`}</section>
      <button class="btn block" data-action="kart-start" style="margin-top:8px">Endre svarene</button>
      ${state.athlete.sex === 'kvinne' ? `<div class="list" style="margin-top:14px"><label class="setting"><span>Del syklusen med treneren min</span><input type="checkbox" class="switch" data-cycle-share ${state.athlete.cycleShare ? 'checked' : ''}></label></div>` : ''}
      <p class="muted small" style="margin-top:14px">Treneren din ser vurderingen når dere er koblet. Dette er ikke en diagnose. Er du bekymret for noe, snakk med lege eller helsesykepleier.</p>`;
  }

  // Til utøverprofilen hos treneren.
  function coachProfileHtml(s, ref) {
    const p = s.profile;
    if (!p) return `<h2>Kartlegging</h2><section class="card"><p class="muted small" style="margin:0">Utøveren har ikke svart på kartleggingen ennå.</p></section>`;
    return `<h2>Kartlegging</h2><section class="card">
      <p class="muted small" style="margin:0 0 8px">Svart ${esc(shortDate(p.at, { day: 'numeric', month: 'long' }))}.</p>
      ${p.flags && p.flags.length ? `<div class="kart-flags">${p.flags.map((f) => `<p class="small"><b>Ta opp:</b> ${esc(f.text)}</p>`).join('')}</div>` : ''}
      ${p.domains.map((d) => `<div class="kart-crow"><div class="row"><b class="small">${esc(d.label)}</b>${levelPill(d.level)}</div>
        ${d.level && d.level !== 'ok' ? `<p class="small muted" style="margin:4px 0 0">${esc(d.coach)}</p>` : ''}
        ${(p.details || []).filter((x) => x.domain === d.id && (x.own || /\d/.test(x.a))).map((x) => `<p class="small kart-det"><span class="muted">${esc(x.q)}</span> ${x.own ? '«' + esc(x.a) + '»' : esc(x.a)}</p>`).join('')}</div>`).join('')}
      ${p.fitness && p.fitness.level ? `<div class="kart-crow"><b class="small">${esc(tr('Grunnform'))}</b>${fitLevelHtml(p.fitness)}</div>` : ''}
      ${p.focus ? `<div class="kart-crow"><b class="small">${esc(tr('Bør tas med i planleggingen'))}</b>${focusListHtml(p.focus)}</div>` : ''}
      ${p.attention ? `<button class="btn block ghost" ${ref('profile', 'Kartlegging')} style="margin-top:10px">Snakk om kartleggingen</button>` : ''}</section>`;
  }

  function coachCycleHtml(s) {
    const c = s.cycle;
    if (!c) return '';
    if (c.meno) return `<h2>Overgangsalder</h2><section class="card"><b>${esc(tr(c.label))}</b>${c.age ? `<span class="muted small"> · ${c.age} ${esc(tr('år'))}</span>` : ''}
      ${c.hrt ? '<p class="small muted" style="margin:6px 0 0">Bruker hormonbehandling.</p>' : ''}
      <p class="small" style="margin:8px 0 0">${esc(tr(c.guide))}</p>
      <p class="small" style="margin:8px 0 0">${esc(tr(c.coach))}</p>
      <p class="muted small" style="margin:6px 0 0">Delt av utøveren. Symptomer deles ikke.</p></section>`;
    if (c.none) return `<h2>Syklus</h2><section class="card"><p class="muted small" style="margin:0">Deles med deg, men ingen mens er logget ennå.</p></section>`;
    return `<h2>Syklus</h2><section class="card"><div class="row"><b>Dag ${c.day} · ${esc(tr(c.label))}</b>
      <span class="muted small">${c.daysToNext > 0 ? `Neste mens om ${c.daysToNext} ${c.daysToNext === 1 ? 'dag' : 'dager'}` : c.daysToNext === 0 ? 'Mensen ventes i dag' : 'Mensen er forsinket'}</span></div>
      ${c.hormonal ? '<p class="small muted" style="margin:6px 0 0">Bruker hormonell prevensjon, så fasene er mindre forutsigbare.</p>' : c.guide ? `<p class="small" style="margin:8px 0 0">${esc(c.guide)}</p>` : ''}
      <p class="muted small" style="margin:6px 0 0">Delt av utøveren. Symptomer deles ikke.</p></section>`;
  }

  // ---------- Introduksjon ----------
  // Vises første gang en ny konto logger inn: noen korte skjermer om hvordan appen virker.
  // Kan åpnes igjen fra Mer → Se introduksjonen. Utøvere og trenere får hver sin versjon.
  const INTRO_ICON = {
    hei: '<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/>',
    logg: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    plan: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    form: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 9 9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
    folg: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/><path d="M12 15.5s-3.5-2-3.5-4.3a1.8 1.8 0 0 1 3.5-.6 1.8 1.8 0 0 1 3.5.6c0 2.3-3.5 4.3-3.5 4.3z"/>',
    klar: '<circle cx="12" cy="12" r="9"/><path d="M7.5 12.5l3 3 6-6.5"/>',
    mer: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    folk: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c2 .8 3.2 2.5 3.6 5.2"/>',
    kode: '<rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    lys: '<rect x="8" y="2.5" width="8" height="19" rx="4"/><circle cx="12" cy="7" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="17" r="1.6"/>',
    profil: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-6.5 8-6.5s7 2 8 6.5"/>',
  };
  const Intro = {
    on: false, i: 0, slides: [], tx: null,
    key() { return 'pc.intro.' + (me && me.id); },
    due() {
      if (!me) return false;
      if (me.introPending && !localStorage.getItem(this.key())) return true;
      return !isFollower() && !localStorage.getItem(this.key() + '.v3');
    },
    build() {
      const pro = unlocked() ? '' : ' <span class="pill pro">Utøver</span>';
      if (isFollower()) {
        return [
          { ic: 'hei', t: 'Velkommen, trener', p: 'Tenata gjør det enkelt å følge utøverne dine 1:1: se hvordan de har det, lag planer og skriv sammen. Her er det viktigste på ett minutt.' },
          { ic: 'kode', t: 'Legg til en utøver', p: 'Utøveren lager en kode under Oppfølging → Trener og tilgang. Du skriver inn koden, og utøveren godkjenner deg. Ingen ser noe uten at utøveren sier ja.' },
          { ic: 'lys', t: 'Hvem trenger deg i dag?', p: 'Oversikten sorterer utøverne for deg. Rødt: trenger hvile. Gult: følg med. Grønt: klar for trening. Du ser også hvem som ikke har sjekket inn.' },
          { ic: 'profil', t: 'Utøverprofilen', p: 'Trykk på en utøver for å se dagsformen forklart i klartekst, dagens innsjekk, de siste 14 dagene, skader og mål.' },
          { ic: 'folg', t: 'Chat og tilbakemelding', p: 'Trykk Svar eller Kommenter ved en innsjekk, økt eller skade, så havner det rett i chatten. Med ett trykk kan du minne om innsjekken.' },
          { ic: 'plan', t: 'Planlegging', p: 'Under Plan lager du ukeplaner med økter, øvelser og måltider for hver utøver, og maler du kan bruke om igjen.' },
          { ic: 'klar', t: 'Klar!', p: 'Innstillinger, språk, utseende og abonnement finner du under Mer. Du kan se denne introduksjonen igjen der.', end: true },
        ];
      }
      const fresh = !!(me && me.introPending);
      return [
        { ic: 'hei', vis: 'hei', t: fresh ? 'Velkommen til Tenata' : 'Nytt i Tenata', p: fresh ? 'Treneren i lomma: tren smart, spis riktig og hvil nok. Tre minutter nå, så kjenner appen deg.' : 'Nytt utseende og smartere råd. Her er det viktigste.' },
        { ic: 'form', vis: 'form', t: 'Hvordan er formen i dag?' + pro, p: 'Seks trykk hver morgen gir deg en dagsform fra 0 til 100: <b>grønt</b> kjør på, <b>gult</b> følg med, <b>rødt</b> ta det rolig.' },
        { ic: 'form', vis: 'hjem', t: 'Mat som passer treningen', p: 'Appen regner ut hva <b>akkurat du</b> trenger. Treningsdager får mer, hviledager litt mindre.' },
        { ic: 'logg', vis: 'logg', t: 'Alt logges med +', p: 'Økt, mat eller test. Mat kan du søke opp, skanne eller ta bilde av.' },
        { ic: 'plan', vis: 'plan', t: 'Vet ikke hva du skal trene?', p: 'Trykk <b>Foreslå økt</b>, svar på tre spørsmål og velg blant tre ferdige økter.' },
        { ic: 'folk', vis: 'venner', t: 'Tren sammen med venner', p: 'Se hverandres økter i feeden. Bare treningen deles, aldri mat, vekt eller innsjekk.' },
        { ic: 'klar', vis: 'klar', t: fresh ? 'Nå skal appen bli din' : 'Klar!', p: fresh ? 'Noen raske trykk om deg, så får du ditt eget energibehov og din første profil.' : 'Du finner denne gjennomgangen igjen under Mer → Slik bruker du Tenata.' + (unlocked() ? '' : ' Gratis gir deg Logg og Plan.'), end: true },
      ];
    },
    // Små levende utsnitt av appen, så man kjenner igjen det man ser etterpå.
    vis(k) {
      const G = (n) => glyph(n);
      const V = {
        hei: `<div class="iv-hei"><img src="tenata-192.png" alt=""><i></i><i></i><i></i></div>`,
        logg: `<div class="iv-logg"><span class="iv-chip c1">${G('run')} Økt</span><span class="iv-chip c2">${G('food')} Mat</span><span class="iv-chip c3">${G('trend')} Test</span><span class="iv-plus">+</span></div>`,
        hjem: `<div class="iv-hjem"><div class="iv-card"><small>Energi i dag</small><b>1 850 <em>/ 2 600 kcal</em></b><span class="iv-bar"><i></i></span></div>
          <div class="iv-card"><small>Belastning</small><span class="iv-band"><i class="z1"></i><i class="z2"></i><i class="z3"></i><i class="z4"></i><u></u><s></s></span><em class="iv-ok">Innenfor målet for fasen</em></div></div>`,
        form: `<div class="iv-form"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" class="bg"/><circle cx="60" cy="60" r="50" class="fg"/></svg><b>80</b><span class="iv-lights"><i class="g"></i><i class="y"></i><i class="r"></i></span></div>`,
        folg: `<div class="iv-folg"><span class="iv-t">${G('ok')}<b>80</b></span><span class="iv-t alert">${G('chat')}<b>1 ny</b><i>1</i></span><span class="iv-t alert a2">${G('calendar')}<b>Ny plan</b><i>1</i></span><span class="iv-t">${G('week')}<b>Uka</b></span></div>`,
        venner: `<div class="iv-ven"><span class="on"><i>KH</i></span><span class="on"><i>JL</i></span><span><i>AN</i></span><span class="add"><i>+</i></span></div>`,
        coach: `<div class="iv-coach"><span class="iv-code">7F3A 9C21</span><span class="iv-arrow">→</span><span class="iv-av">${G('users')}</span></div>`,
        plan: `<div class="iv-plan"><span class="iv-pbtn">${G('bulb')} Foreslå økt</span><div class="iv-pcards"><span style="--i:0"><b>Styrke</b><small>45 min</small></span><span style="--i:1" class="on"><b>Intervall</b><small>40 min</small></span><span style="--i:2"><b>Mobilitet</b><small>30 min</small></span></div></div>`,
        kart: `<div class="iv-kart">${[['Søvn', 'ok'], ['Energi', 'ok'], ['Kropp', 'gul'], ['Grunnform', 'new']].map(([n, l], i) => `<span style="--i:${i}" class="l-${l}"><i></i>${n}</span>`).join('')}</div>`,
        fase: `<div class="iv-fase">${['Grunnlag', 'Styrke', 'Kraft', 'Konk.', 'Taper', 'Hvile'].map((n, i) => `<span style="--i:${i}"><i></i><small>${n}</small></span>`).join('')}</div>`,
        klar: `<div class="iv-klar">${G('ok')}</div>`,
      };
      return V[k] || '';
    },
    open() {
      this.on = true; this.i = 0; this.slides = this.build();
      let r = $('#intro-root');
      if (!r) {
        r = document.createElement('div'); r.id = 'intro-root'; document.body.appendChild(r);
        r.addEventListener('click', (e) => { const b = e.target.closest('[data-intro]'); if (b) this.act(b.dataset.intro); });
        r.addEventListener('touchstart', (e) => { this.tx = e.touches[0].clientX; }, { passive: true });
        r.addEventListener('touchend', (e) => {
          if (this.tx == null) return;
          const dx = e.changedTouches[0].clientX - this.tx; this.tx = null;
          if (dx < -50) this.act('next'); else if (dx > 50) this.act('prev');
        });
      }
      document.body.classList.add('intro-open');
      this.paint();
      setTimeout(() => { const b = $('#intro-root [data-intro="next"], #intro-root [data-intro="go"]'); if (b) b.focus(); }, 60);
    },
    paint() {
      const r = $('#intro-root'); if (!r) return;
      const s = this.slides[this.i]; const n = this.slides.length; const last = this.i === n - 1;
      const fresh = !!(me && me.introPending);
      const first = isFollower() ? 'Legg til første utøver' : fresh ? 'Kom i gang' : unlocked() ? 'Gjør første innsjekk' : 'Logg første økt';
      let box = r.querySelector('.intro');
      if (!box) { r.innerHTML = '<div class="intro" role="dialog" aria-modal="true" aria-label="Introduksjon til appen"></div>'; box = r.querySelector('.intro'); }
      box.innerHTML = `
        <div class="intro-top"><span class="muted small">${this.i + 1} av ${n}</span>${last ? '' : '<button type="button" class="btn small ghost" data-intro="skip">Hopp over</button>'}</div>
        <div class="intro-body" aria-live="polite">
          ${s.vis ? `<div class="intro-vis" aria-hidden="true">${this.vis(s.vis)}</div>` : `<div class="intro-ic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${INTRO_ICON[s.ic]}</svg></div>`}
          <h2>${s.t}</h2>
          <p>${s.p}</p>
        </div>
        <div class="intro-dots" aria-hidden="true">${this.slides.map((_, k) => `<span class="${k === this.i ? 'on' : ''}"></span>`).join('')}</div>
        <div class="intro-foot">
          ${last ? `<button type="button" class="btn full" data-intro="go">${first}</button>` : ''}
          ${this.i > 0 ? '<button type="button" class="btn ghost" data-intro="prev">Tilbake</button>' : ''}
          ${last && fresh && !isFollower() ? '' : last ? '<button type="button" class="btn ghost" data-intro="done">Gå til appen</button>'
            : '<button type="button" class="btn" data-intro="next">Neste</button>'}
        </div>`;
    },
    act(a) {
      if (a === 'next' && this.i < this.slides.length - 1) { this.i++; this.paint(); }
      else if (a === 'prev' && this.i > 0) { this.i--; this.paint(); }
      else if (a === 'skip' || a === 'done') this.finish();
      else if (a === 'go' && me && me.introPending && !isFollower()) this.finish();
      else if (a === 'go') {
        this.finish(true);
        if (isFollower()) { tab = 'hjem'; sub = null; render(); setTimeout(() => { const i = $('#app input[name="code"]'); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } }, 120); }
        else { tab = unlocked() ? 'innsjekk' : 'okter'; sub = null; render(); }
      }
    },
    finish(quiet) {
      this.on = false;
      const firstRun = !!(me && me.introPending);
      const r = $('#intro-root'); if (r) r.remove();
      document.body.classList.remove('intro-open');
      if (me) localStorage.setItem(this.key() + '.v3', '1');
      if (me && me.introPending) {
        localStorage.setItem(this.key(), '1');
        me.introPending = false; saveMe();
        api('POST', '/api/me/intro').catch(() => {});
      }
      if (!quiet) render();
      if (firstRun && !isFollower()) {
        const a = state.athlete;
        if (!a.birthYear || !a.heightCm || !latestWeight()) Onb.open();
        else if (!profileDone()) Kart.open();
      }
    },
  };

  // ---------- Første oppsett: «Om deg» som en rask, levende flyt ----------
  // Ett spørsmål per skjerm, glidebrytere og store kort. Energibehovet vokser fram øverst mens man svarer,
  // så man ser hva svarene gjør. Lagres med samme skjema-handler som profilen (FORMS.athlete).
  const Onb = {
    on: false, i: 0, touched: false,
    steps: ['sex', 'age', 'height', 'weight', 'sport', 'goal', 'activity', 'result'],
    open() {
      this.on = true; this.i = 0;
      const a = state.athlete; const y = new Date().getFullYear(); const w = latestWeight();
      const r = document.createElement('div'); r.id = 'onb-root'; document.body.appendChild(r);
      const sexDef = a.sex === 'kvinne' ? [168, 64] : a.sex === 'mann' ? [181, 80] : [174, 72];
      r.innerHTML = `<div class="intro onb" role="dialog" aria-modal="true" aria-label="${esc(tr('Om deg'))}"><form id="onb-form" novalidate onsubmit="return false">
        <input type="hidden" name="sex" value="${esc(a.sex || '')}" data-picked="${a.sex ? 1 : ''}"><input type="hidden" name="goal" value="${esc(PC.GOALS[a.goal] ? a.goal : '')}"><input type="hidden" name="activity" value="${esc(a.activity || '')}">
        <input type="hidden" name="birthYear" value="${esc(a.birthYear || y - 25)}"><input type="hidden" name="heightCm" value="${esc(a.heightCm || sexDef[0])}"><input type="hidden" name="weightKg" value="${esc(w != null ? w : sexDef[1])}"><input type="hidden" name="sport" value="${esc(PC.SPORTS[a.sport] ? a.sport : 'mosjon')}"><input type="hidden" name="sportName" value="${esc(a.sportName || '')}">
        <div class="intro-top"><div class="kart-bar" role="progressbar" aria-label="${esc(tr('Fremdrift'))}"><i></i></div><span class="onb-kcal" aria-live="polite"></span></div>
        <div class="kart-scroll"><div class="onb-step"></div></div>
        <div class="intro-foot"></div></form></div>`;
      r.addEventListener('click', (e) => { const b = e.target.closest('[data-onb]'); if (b) this.act(b.dataset.onb, b); else if (e.target.closest('[data-sport]')) setTimeout(() => this.kcal(), 0); });
      r.addEventListener('input', (e) => {
        const t = e.target;
        if (t.hasAttribute('data-onb-sn')) { this.form().elements.sportName.value = t.value; return; }
        if (t.dataset.sportQ != null) setTimeout(() => this.kcal(), 0);
        if (!t.dataset.onbRange) return;
        this.set(t.dataset.onbRange, t.value); this.touched = true;
      });
      document.body.classList.add('intro-open');
      this.paint();
    },
    form() { return $('#onb-form'); },
    val(n) { const f = this.form(); return f && f.elements[n] ? f.elements[n].value : ''; },
    set(n, v) {
      const f = this.form(); if (!f) return;
      f.elements[n].value = v;
      const big = $('#onb-root [data-onb-big]'); if (big) big.innerHTML = this.bigHtml();
      this.kcal();
    },
    kcal() {
      const el = $('#onb-root .onb-kcal'); if (!el) return;
      const n = needFor(athleteDraft(this.form()));
      el.innerHTML = n && this.i >= 3 && this.steps[this.i] !== 'result' ? `${glyph('food', 'inl')}<b>${fmt(n.kcal, 0)}</b> kcal` : '';
      el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
    },
    bigHtml() {
      const k = this.steps[this.i]; const y = new Date().getFullYear();
      if (k === 'age') { const by = Number(this.val('birthYear')); return `<b>${y - by}</b><span>${esc(tr('år'))}</span><small>${esc(tr('født'))} ${by}</small>`; }
      if (k === 'height') return `<b>${this.val('heightCm')}</b><span>cm</span>`;
      if (k === 'weight') return `<b>${String(this.val('weightKg')).replace('.', ',')}</b><span>kg</span>`;
      return '';
    },
    slider(name, min, max, step, rev) {
      const v = this.val(name);
      return `<div class="onb-big" data-onb-big>${this.bigHtml()}</div>
        <div class="onb-range"><button type="button" class="onb-pm" data-onb="pm" data-n="${name}" data-d="${rev ? step : -step}" aria-label="${esc(tr('Mindre'))}">−</button>
          <input type="range" data-onb-range="${name}" min="${min}" max="${max}" step="${step}" value="${v}"${rev ? ' class="rev"' : ''} aria-label="${esc(tr('Velg'))}">
          <button type="button" class="onb-pm" data-onb="pm" data-n="${name}" data-d="${rev ? -step : step}" aria-label="${esc(tr('Mer'))}">+</button></div>`;
    },
    cards(name, items) {
      const cur = name === 'sex' && !this.form().elements.sex.dataset.picked ? null : this.val(name);
      return `<div class="onb-cards">${items.map(([v, l, d, g]) => `<button type="button" class="onb-card" data-onb="pick" data-n="${name}" data-v="${esc(v)}" aria-pressed="${cur === v}">
        ${g ? `<span class="onb-ic">${glyph(g)}</span>` : ''}<span class="onb-ct"><b>${esc(tr(l))}</b>${d ? `<small>${esc(tr(d))}</small>` : ''}</span><span class="onb-tick">${glyph('ok')}</span></button>`).join('')}</div>`;
    },
    stepHtml() {
      const k = this.steps[this.i]; const y = new Date().getFullYear();
      const H = (t, p) => `<h2>${esc(tr(t))}</h2>${p ? `<p class="onb-why">${esc(tr(p))}</p>` : ''}`;
      if (k === 'sex') return `${H(`Hei${(state.athlete.name || (me && me.name)) ? ', ' + String(state.athlete.name || me.name).split(' ')[0] : ''}! La oss gjøre appen til din.`, 'Sju raske trykk, så regner appen ut hva kroppen din trenger. Først: er du')}
        ${this.cards('sex', [['kvinne', 'Jente / kvinne', '', 'female'], ['mann', 'Gutt / mann', '', 'male'], ['', 'Vil ikke oppgi', 'Appen bruker et snitt', 'dot']])}`;
      if (k === 'age') return `${H('Hvor gammel er du?', 'Forbrenningen endrer seg med alderen. Under 18 får du aldri kaloriunderskudd.')}${this.slider('birthYear', y - 90, y - 8, 1, true)}`;
      if (k === 'height') return `${H('Hvor høy er du?', 'Høyde og vekt gir hvileforbrenningen, grunnmuren i energibehovet.')}${this.slider('heightCm', 120, 220, 1)}`;
      if (k === 'weight') return `${H('Og vekten?', 'Protein og karbohydrater regnes per kilo. Ingen andre ser tallet.')}${this.slider('weightKg', 35, 160, 0.5)}`;
      if (k === 'sport') return `${H('Hva trener du mest?', 'Matrådene, testene og ukeplanen følger idretten din.')}${sportPicker({ sport: this.val('sport'), sportName: this.val('sportName') }).replace('<span>Idrett eller aktivitet</span>', '').replace(/<input type="hidden" name="sport"[^>]*>/, '').replace('name="sportName"', 'data-onb-sn')}`;
      if (k === 'goal') return `${H('Hva vil du oppnå?', 'Målet styrer om du får litt over, likt eller litt under det du forbruker.')}
        ${this.cards('goal', Object.keys(PC.GOALS).filter((g) => g !== 'vektklasse').map((g) => [g, PC.GOALS[g], PC.GOAL_INFO ? PC.GOAL_INFO[g] : '', { prestasjon: 'star', styrke: 'strength', utholdenhet: 'lungs', helse: 'heart', vektned: 'scale' }[g]]))}`;
      if (k === 'activity') return `${H('Hvordan ser hverdagen ut, utenom trening?', 'Trening legges til av seg selv fra øktene du logger.')}
        ${this.cards('activity', Object.entries(PC.ACTIVITY).map(([v, x]) => [v, x.label, '', { lav: 'book', middels: 'move', hoy: 'bag' }[v]]))}`;
      const n = needFor(athleteDraft(this.form()));
      return `<div class="onb-res">${H('Dette trenger kroppen din', 'Et snitt per dag. På treningsdager får du mer, særlig karbohydrater, og på hviledager litt mindre.')}
        ${n ? `<div class="onb-kbig"><b data-count="${Math.round(n.kcal)}">0</b><span>kcal ${esc(tr('per dag'))}</span></div>
        <div class="onb-mac">${[['protein', n.prot, 'g'], ['karbo', n.carb, 'g'], ['fett', n.fat, 'g']].map(([l, v, u], j) => `<span style="--j:${j}"><b>${v} ${u}</b>${esc(tr(l))}</span>`).join('')}</div>` : `<p class="muted">${esc(tr('Legg inn vekten for å få et tall.'))}</p>`}
        <p class="onb-next">${glyph('spark', 'inl')} ${esc(tr('Neste: 8 raske spørsmål om søvn, energi og form, så blir rådene dine personlige.'))}</p></div>`;
    },
    paint() {
      const root = $('#onb-root'); if (!root) return;
      const n = this.steps.length; const k = this.steps[this.i]; const last = k === 'result';
      root.querySelector('.kart-bar i').style.width = Math.round((this.i / (n - 1)) * 100) + '%';
      const st = root.querySelector('.onb-step');
      st.innerHTML = this.stepHtml(); st.classList.remove('in'); void st.offsetWidth; st.classList.add('in');
      root.querySelector('.kart-scroll').scrollTop = 0;
      const tapOnly = ['sex', 'goal', 'activity'].includes(k);
      root.querySelector('.intro-foot').innerHTML = `
        ${this.i > 0 ? `<button type="button" class="btn ghost" data-onb="prev">${esc(tr('Tilbake'))}</button>` : `<button type="button" class="btn ghost" data-onb="skip">${esc(tr('Senere'))}</button>`}
        ${last ? `<button type="button" class="btn" data-onb="save">${esc(tr('Fortsett'))}</button>`
          : tapOnly ? `<button type="button" class="btn ghost" data-onb="next">${esc(tr('Hopp over'))}</button>`
          : `<button type="button" class="btn" data-onb="next">${esc(tr('Neste'))}</button>`}`;
      this.kcal();
      if (last) this.countUp();
    },
    countUp() {
      const b = $('#onb-root [data-count]'); if (!b) return;
      const to = Number(b.dataset.count); const t0 = performance.now();
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const step = (t) => { const x = reduce ? 1 : Math.min(1, (t - t0) / 900); b.textContent = fmt(Math.round(to * (1 - Math.pow(1 - x, 3))), 0); if (x < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    },
    act(a, b) {
      if (a === 'pick') {
        if (b.dataset.n === 'sex') {
          const E = this.form().elements; E.sex.dataset.picked = '1';
          // Forslaget til høyde og vekt følger kjønnet, så glidebryteren starter nær der folk flest er.
          if (!this.touched && !state.athlete.heightCm && latestWeight() == null) { const d = b.dataset.v === 'kvinne' ? [168, 64] : b.dataset.v === 'mann' ? [181, 80] : [174, 72]; E.heightCm.value = d[0]; E.weightKg.value = d[1]; }
        }
        this.set(b.dataset.n, b.dataset.v);
        b.parentElement.querySelectorAll('.onb-card').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        clearTimeout(this.t); this.t = setTimeout(() => { this.i++; this.paint(); }, 260); return;
      }
      if (a === 'pm') {
        const n = b.dataset.n; const r = $(`#onb-root [data-onb-range="${n}"]`);
        const v = Math.min(Number(r.max), Math.max(Number(r.min), Math.round((Number(this.val(n)) + Number(b.dataset.d)) * 10) / 10));
        r.value = v; this.set(n, v); return;
      }
      if (a === 'next') { this.i = Math.min(this.i + 1, this.steps.length - 1); this.paint(); return; }
      if (a === 'prev') { this.i = Math.max(0, this.i - 1); this.paint(); return; }
      if (a === 'skip') { this.close(); afterOnb(); return; }
      if (a === 'save') {
        const f = this.form(); const fd = new FormData(f);
        if (!fd.get('goal')) fd.set('goal', PC.goalOf({ sport: fd.get('sport') }));
        if (!fd.get('activity')) fd.set('activity', 'lav');
        FORMS.athlete(fd); afterSubmit = null;
        this.close(); render(); afterOnb();
      }
    },
    close() { this.on = false; const r = $('#onb-root'); if (r) r.remove(); document.body.classList.remove('intro-open'); },
  };
  // Etter «Om deg» første gang: normal uke, så kartleggingen.
  function afterOnb() {
    if (!state.normalWeek) { openSheet('ws-setup', 'first'); return; }
    if (!profileDone()) Kart.open();
  }

  const QUICK = {
    coach: ['Bra jobba!', 'Hvordan kjennes kroppen?', 'Ta det rolig i dag', 'Husk søvn og mat'],
    utover: ['Takk!', 'Kjennes bra', 'Litt sliten i dag', 'Kan vi justere planen?'],
  };
  const Chat = {
    threads: null, link: null, person: '', msgs: [], otherRead: 0, timer: null, busy: false,
    sel: null, editing: null, ref: null, loadingThreads: null,
    reset() { this.close(true); this.threads = null; },
    hasCoach() { return !!(this.threads && this.threads.some((t) => t.role === 'coach')); },
    unread() { return (this.threads || []).reduce((a, t) => a + t.unread, 0); },
    thread(linkId) { return (this.threads || []).find((t) => t.linkId === linkId); },
    byPerson(id) { return (this.threads || []).find((t) => t.personId === id); },
    async loadThreads() {
      if (!token) { this.threads = []; return; }
      if (this.loadingThreads) return this.loadingThreads;
      this.loadingThreads = (async () => {
        try { this.threads = (await api('GET', '/api/chat')).threads; } catch (e) { this.threads = this.threads || []; }
        finally { this.loadingThreads = null; }
      })();
      return this.loadingThreads;
    },
    // Kortet øverst på Oppfølging (utøver): samtalen med treneren, eller hvordan man får en.
    cardHtml() {
      if (this.threads == null) { this.loadThreads().then(() => { if (tab === 'innsjekk' && !sub) render(); }); return ''; }
      const list = this.threads.filter((t) => t.role === 'coach');
      if (!list.length) {
        return `<button class="card tap coach-cta" data-sub="folgere"><span class="avatar ghost">＋</span>
          <span style="flex:1;min-width:0"><b>Har du en trener?</b><span class="muted small">Del en kode, så kan dere chatte og følge opp her.</span></span><span class="chev">›</span></button>`;
      }
      return list.map((t) => this.rowHtml(t, 'Trener')).join('');
    },
    // På Hjem: bare når det finnes uleste meldinger.
    homeHtml() {
      if (this.threads == null) { if (token) this.loadThreads().then(() => { if (tab === 'hjem' && this.unread()) render(); }); return ''; }
      return this.threads.filter((t) => t.unread).map((t) => `<button class="card tap chat-home" data-action="chat-open" data-id="${esc(t.linkId)}">
        <span class="avatar sm">${esc(initialsOf(t.person))}</span><span style="flex:1;min-width:0"><b>${t.unread === 1 ? 'Ny melding' : `${t.unread} nye meldinger`} fra ${esc(t.person)}</b>
        <span class="muted small cr-last">${esc(t.last && !t.last.deleted ? t.last.text : '')}</span></span><span class="cr-badge">${t.unread > 9 ? '9+' : t.unread}</span></button>`).join('');
    },
    rowHtml(t, roleLabel) {
      const last = t.last ? (t.last.deleted ? 'Meldingen ble slettet' : (t.last.from === (me && me.id) ? 'Du: ' : '') + t.last.text) : 'Ingen meldinger ennå. Si hei!';
      return `<button class="card tap chat-row${t.unread ? ' unread' : ''}" data-action="chat-open" data-id="${esc(t.linkId)}">
        <span class="avatar">${esc(initialsOf(t.person))}</span>
        <span class="cr-main"><span class="cr-top"><b>${esc(t.person)}</b>${roleLabel ? `<span class="muted small">${esc(roleLabel)}</span>` : ''}<span class="cr-when">${t.last ? esc(agoShort(t.last.at)) : ''}</span></span>
          <span class="cr-last">${esc(last)}</span></span>
        ${t.unread ? `<span class="cr-badge">${t.unread > 9 ? '9+' : t.unread}</span>` : '<span class="chev">›</span>'}</button>`;
    },
    async open(linkId, opts) {
      const o = opts || {};
      if (!this.threads) await this.loadThreads();
      const t = this.thread(linkId);
      this.link = linkId; this.person = t ? t.person : o.person || ''; this.msgs = []; this.sel = null; this.editing = null;
      this.ref = o.ref || null;
      this.draft = o.text || '';
      this.mount();
      await this.fetch(true);
      clearInterval(this.timer);
      this.timer = setInterval(() => { if (document.visibilityState === 'visible') this.fetch(); }, 4000);
      if (t && t.unread) { t.unread = 0; Notif.readChat(linkId); }
      setTimeout(() => { const i = $('#chat-in'); if (i && !isNative()) i.focus(); }, 80);
    },
    async openWith(personId, opts) {
      if (!this.threads) await this.loadThreads();
      const t = this.byPerson(personId);
      if (!t) { toast('Chat er ikke tilgjengelig ennå. Utøveren må godkjenne deg først.', true); return; }
      return this.open(t.linkId, opts);
    },
    close(silent) {
      clearInterval(this.timer); this.timer = null;
      const r = $('#chat-root');
      if (r) r.remove();
      const was = this.link;
      this.link = null; this.msgs = []; this.sel = null; this.editing = null; this.ref = null;
      document.body.classList.remove('chat-open');
      if (was && !silent) { this.loadThreads().then(render); }
    },
    async fetch(first) {
      if (!this.link) return;
      const id = this.link;
      try {
        const r = await api('GET', `/api/chat/${id}`);
        if (id !== this.link) return;
        const changed = JSON.stringify(r.messages) !== JSON.stringify(this.msgs) || r.otherRead !== this.otherRead;
        this.person = r.person || this.person;
        this.msgs = r.messages; this.otherRead = r.otherRead;
        if (changed || first) this.paint(first);
      } catch (e) {
        if (first) { this.close(true); toast(e.message, true); }
      }
    },
    mount() {
      let r = $('#chat-root');
      if (!r) { r = document.createElement('div'); r.id = 'chat-root'; document.body.appendChild(r); }
      document.body.classList.add('chat-open');
      const role = me && isFollower() ? 'coach' : 'utover';
      r.innerHTML = `<div class="chat" role="dialog" aria-modal="true" aria-label="Chat med ${esc(this.person)}">
        <div class="chat-head"><button class="iconbtn" data-action="chat-close" aria-label="Tilbake">‹</button>
          <span class="avatar sm">${esc(initialsOf(this.person))}</span><b>${esc(this.person)}</b>
          ${isFollower() && this.thread(this.link) ? `<button class="btn small ghost" data-action="athlete-open" data-id="${esc(this.thread(this.link).personId)}">Profil</button>` : ''}</div>
        <div class="chat-list" id="chat-list"><p class="muted small" style="text-align:center">Laster…</p></div>
        <div class="chat-foot">
          <div id="chat-ctx"></div>
          <div class="chat-quick" id="chat-quick">${QUICK[role].map((q) => `<button type="button" class="chip" data-action="chat-quick" data-id="${esc(q)}">${esc(q)}</button>`).join('')}</div>
          <form class="chat-form" data-chat-form>
            <textarea id="chat-in" rows="1" maxlength="2000" placeholder="Skriv en melding" aria-label="Melding">${esc(this.draft || '')}</textarea>
            <button class="chat-send" type="submit" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6l.1 6.5L15 12 3.5 13.9z" fill="currentColor"/></svg></button>
          </form></div></div>`;
      this.paintCtx();
      this.grow();
    },
    paintCtx() {
      const el = $('#chat-ctx');
      if (!el) return;
      const q = $('#chat-quick');
      if (this.editing) {
        el.innerHTML = `<div class="chat-ctx"><span><b>Endrer melding</b></span><button type="button" class="linkbtn" data-action="chat-edit-cancel">Avbryt</button></div>`;
      } else if (this.ref) {
        el.innerHTML = `<div class="chat-ctx"><span class="cref">${esc(this.ref.label)}</span><button type="button" class="iconbtn sm" data-action="chat-ref-clear" aria-label="Fjern">✕</button></div>`;
      } else el.innerHTML = '';
      if (q) q.hidden = !!this.editing || !!(($('#chat-in') || {}).value || '').trim();
    },
    grow() {
      const i = $('#chat-in');
      if (!i) return;
      i.style.height = 'auto';
      i.style.height = Math.min(140, i.scrollHeight) + 'px';
    },
    listHtml() {
      if (!this.msgs.length) return `<div class="chat-empty"><span class="avatar lg">${esc(initialsOf(this.person))}</span><b>${esc(this.person)}</b><p class="muted small">Her kan dere skrive sammen. Trykk på en melding du har sendt for å endre eller slette den.</p></div>`;
      let lastDay = null;
      const mine = (x) => me && x.from === me.id;
      const lastMine = [...this.msgs].reverse().find((x) => mine(x) && !x.deleted);
      return this.msgs.map((x) => {
        const d = new Date(x.at);
        const day = PC.dayKey(d);
        const sep = day !== lastDay ? `<div class="chat-day">${esc(day === today() ? tr('I dag') : day === PC.addDays(today(), -1) ? tr('I går') : d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' }))}</div>` : '';
        lastDay = day;
        const time = d.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
        const cls = `bub ${mine(x) ? 'me' : 'them'}${x.deleted ? ' del' : ''}${this.sel === x.id ? ' sel' : ''}`;
        const body = x.deleted ? `<i>${esc(tr('Meldingen ble slettet'))}</i>`
          : `${x.ref ? `<span class="cref">${esc(x.ref.label)}</span>` : ''}<span class="bt">${esc(x.text)}</span>`;
        const meta = `<span class="bm">${esc(time)}${x.editedAt && !x.deleted ? ' · ' + esc(tr('endret')) : ''}</span>`;
        const acts = this.sel === x.id && mine(x) && !x.deleted ? `<div class="bub-acts"><button type="button" data-action="chat-edit" data-id="${esc(x.id)}">Endre</button><button type="button" data-action="chat-copy" data-id="${esc(x.id)}">Kopier</button><button type="button" class="danger" data-action="chat-del" data-id="${esc(x.id)}">Slett</button></div>` : '';
        const seen = lastMine && x.id === lastMine.id ? `<div class="chat-seen">${esc(tr(this.otherRead >= x.at ? 'Sett' : 'Sendt'))}</div>` : '';
        return `${sep}<div class="brow ${mine(x) ? 'me' : 'them'}"><button type="button" class="${cls}" ${mine(x) && !x.deleted ? `data-action="chat-sel" data-id="${esc(x.id)}"` : 'tabindex="-1"'}>${body}${meta}</button></div>${acts}${seen}`;
      }).join('');
    },
    paint(scroll) {
      const el = $('#chat-list');
      if (!el) return;
      const near = el.scrollHeight - el.scrollTop - el.clientHeight < 120;
      el.innerHTML = this.listHtml();
      if (scroll || near) el.scrollTop = el.scrollHeight;
      this.paintCtx();
    },
    async send() {
      const i = $('#chat-in');
      const text = i ? i.value.trim() : '';
      if (!text || this.busy || !this.link) return;
      this.busy = true;
      try {
        if (this.editing) {
          const r = await api('PATCH', `/api/chat/${this.link}/${this.editing}`, { text });
          const k = this.msgs.findIndex((x) => x.id === this.editing);
          if (k >= 0) this.msgs[k] = r.message;
          this.editing = null;
        } else {
          const r = await api('POST', `/api/chat/${this.link}`, { text, ref: this.ref });
          this.msgs.push(r.message);
          this.ref = null;
        }
        i.value = ''; this.sel = null;
        this.grow();
        this.paint(true);
        haptic();
      } catch (e) { toast(e.message, true); }
      finally { this.busy = false; }
    },
    async action(a, id) {
      const x = this.msgs.find((m) => m.id === id);
      if (a === 'chat-close') { this.close(); return; }
      if (a === 'chat-sel') { this.sel = this.sel === id ? null : id; this.paint(); return; }
      if (a === 'chat-quick') { const i = $('#chat-in'); if (i) { i.value = id; this.send(); } return; }
      if (a === 'chat-ref-clear') { this.ref = null; this.paintCtx(); return; }
      if (a === 'chat-edit-cancel') { this.editing = null; const i = $('#chat-in'); if (i) i.value = ''; this.grow(); this.paintCtx(); return; }
      if (!x) return;
      if (a === 'chat-edit') {
        this.editing = id; this.sel = null;
        const i = $('#chat-in');
        if (i) { i.value = x.text; this.grow(); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
        this.paint(); return;
      }
      if (a === 'chat-copy') { try { await navigator.clipboard.writeText(x.text); toast('Kopiert'); } catch (e) { toast('Fikk ikke kopiere', true); } this.sel = null; this.paint(); return; }
      if (a === 'chat-del') {
        if (!confirm('Slette meldingen? Den forsvinner for begge.')) return;
        try {
          const r = await api('DELETE', `/api/chat/${this.link}/${id}`);
          const k = this.msgs.findIndex((m) => m.id === id);
          if (k >= 0) this.msgs[k] = r.message;
          this.sel = null; this.paint();
        } catch (e) { toast(e.message, true); }
      }
    },
  };
  const initialsOf = (name) => String(name || '?').trim().split(/\s+/).map((w) => w[0] || '').slice(0, 2).join('').toUpperCase() || '?';
  const agoShort = (ms) => {
    const min = Math.round((Date.now() - ms) / 60000);
    if (min < 1) return tr('nå');
    if (min < 60) return `${min} min`;
    if (min < 1440 && PC.dayKey(new Date(ms)) === today()) return new Date(ms).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' });
    if (PC.dayKey(new Date(ms)) === PC.addDays(today(), -1)) return tr('i går');
    return new Date(ms).toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
  };
  document.addEventListener('input', (e) => {
    if (!e.target || e.target.id !== 'fg-w') return;
    const box = $('#fg-sug'); const w = fgWeight();
    if (box) box.innerHTML = w ? fgCardsHtml(w) : `<p class="muted small fg-wait">${esc(tr('Forslagene kommer her når du har skrevet inn vekten.'))}</p>`;
  });
  document.addEventListener('input', (e) => {
    if (!e.target || e.target.id !== 'soc-q') return;
    Social.q = e.target.value;
    clearTimeout(Social.timer);
    Social.timer = setTimeout(() => { Social.loadUsers().then(() => { render(); const i = $('#soc-q'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }).catch((err) => toast(err.message, true)); }, 250);
  });
  document.addEventListener('input', (e) => {
    if (e.target && e.target.id === 'test-q') {
      const q = e.target.value.trim().toLowerCase(); let n = 0;
      if (q && progCat !== 'alle') { progCat = 'alle'; const v = e.target.value; render(); const i = $('#test-q'); if (i) { i.value = v; i.focus(); i.dispatchEvent(new Event('input', { bubbles: true })); } return; }
      $$('#tcards .tcard').forEach((c) => { const on = !q || q.split(/\s+/).every((w) => c.dataset.q.includes(w)); c.hidden = !on; if (on) n++; });
      const none = $('#tcards .tq-none'); if (none) none.hidden = n > 0;
    }
    if (e.target && e.target.id === 'an-rot' && Anat.v) { Anat.v.touched = true; Anat.v.goalAz = null; Anat.v.az = Number(e.target.value); Anat.v.draw(); }
  });
  document.addEventListener('input', (e) => { if (e.target && e.target.id === 'chat-in') { Chat.grow(); Chat.paintCtx(); } });
  document.addEventListener('toggle', (e) => { if (e.target.classList && e.target.classList.contains('ptools')) planToolsOpen = e.target.open; }, true);
  // Skriver hun inn syklusens lengde selv, er den kjent: fjern «Vet ikke».
  document.addEventListener('input', (e) => { const t = e.target; if (t && t.name === 'cycleLen' && t.form && t.form.elements.unsure) t.form.elements.unsure.checked = false; });
  // «Annet, skriv selv»: vis tekstfeltet når det velges.
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t.matches || !t.matches('select[data-own-sel]')) return;
    const inp = t.parentElement.querySelector('.own-in');
    if (inp) { inp.hidden = t.value !== OWN; if (t.value === OWN) setTimeout(() => inp.focus(), 30); }
    if (t.value === OWN) e.stopImmediatePropagation();
  }, true);
  // Et eget svar må være skrevet før skjemaet sendes. Teksten blir verdien til valglista.
  document.addEventListener('submit', (e) => {
    const f = e.target; if (!f || !f.querySelectorAll) return;
    for (const sel of f.querySelectorAll('select[data-own-sel]')) {
      if (sel.value !== OWN) continue;
      const inp = sel.parentElement.querySelector('.own-in');
      const v = ((inp && inp.value) || '').trim().slice(0, 80);
      if (!v) { e.preventDefault(); e.stopImmediatePropagation(); toast('Skriv ditt eget svar, eller velg fra lista', true); if (inp) { inp.hidden = false; inp.focus(); } return; }
      let o = sel.querySelector('option[data-own-tmp]');
      if (!o) { o = document.createElement('option'); o.dataset.ownTmp = '1'; sel.appendChild(o); }
      o.value = v; o.textContent = v; sel.value = v;
    }
  }, true);
  // Skadestatus rett i lista: lagres når feltet forlates eller Enter trykkes.
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (!t.classList || !t.classList.contains('own-in')) return;
    const sel = t.parentElement.querySelector('select[data-change="injstatus"]');
    const v = t.value.trim().slice(0, 80);
    if (!sel || !v) return;
    const inj = state.injuries.find((x) => x.id === sel.dataset.id);
    if (inj) { inj.status = v; touch(); toast('Lagret'); render(); }
  });
  document.addEventListener('submit', (e) => { if (e.target && e.target.matches && e.target.matches('[data-chat-form]')) { e.preventDefault(); Chat.send(); } });
  document.addEventListener('keydown', (e) => {
    if (e.target && e.target.id === 'chat-in' && e.key === 'Enter' && !e.shiftKey && !e.isComposing && !isNative()) { e.preventDefault(); Chat.send(); }
  });

  // ---------- Ark (bottom sheet) ----------

  // Moderator: én bruker. Gi eller fjern Utøver/Toppidrettsutøver/Trener, endre rolle, moderator og passord.
  function adminUserSheet(u) {
    const until = (t) => (t && t > Date.now() ? 'til ' + new Date(t).toLocaleDateString(LOC) : '');
    const plan = (key, label, desc) => {
      const t = u[key + 'Until'];
      const has = t && t > Date.now();
      return `<section class="card" style="padding:14px">
        <div class="row"><h3 style="margin:0">${label}</h3>${has ? `<span class="pill pro">Aktiv ${esc(until(t))}</span>` : '<span class="pill">Ikke gitt</span>'}</div>
        <p class="muted small" style="margin:6px 0 10px">${desc}</p>
        <div class="chips">${[[30, '1 måned'], [90, '3 måneder'], [365, '1 år'], [3650, 'Uten slutt']].map(([d, l]) =>
          `<button type="button" class="chip" data-action="admin-pro" data-id="${esc(u.id)}" data-plan="${key}" data-days="${d}">${l}</button>`).join('')}
          ${has ? `<button type="button" class="chip" style="color:var(--red)" data-action="admin-pro" data-id="${esc(u.id)}" data-plan="${key}" data-days="0">Fjern</button>` : ''}</div></section>`;
    };
    const self = u.id === me.id;
    return `<p class="muted small" style="margin-top:-6px">@${esc(u.username)} · ${esc(TIER_TEXT[u.tier] || 'Gratis')}${u.proVia ? ` (Utøver via ${esc(u.proVia)})` : ''}${u.createdAt ? ' · med siden ' + new Date(u.createdAt).toLocaleDateString(LOC) : ''}</p>
      <section class="card" style="padding:14px"><h3 style="margin:0 0 10px">Rolle</h3>
        <div class="seg" role="group" aria-label="Rolle" style="margin:0">
          <button type="button" data-action="admin-role" data-id="${esc(u.id)}" data-role="utover" aria-pressed="${u.role !== 'coach'}">Utøver</button>
          <button type="button" data-action="admin-role" data-id="${esc(u.id)}" data-role="coach" aria-pressed="${u.role === 'coach'}">Trener</button></div>
        <div class="setting" style="cursor:default;padding:12px 0 0"><span>Moderator<br><span class="muted small">Alle funksjoner, kan gi tilgang til andre</span></span>
          ${u.fixedModerator ? '<span class="pill">Fast</span>' : self ? '<span class="pill">Deg</span>'
            : `<button type="button" class="btn small ${u.moderator ? 'danger' : 'ghost'}" data-action="admin-mod" data-id="${esc(u.id)}" data-on="${u.moderator ? '0' : '1'}">${u.moderator ? 'Fjern' : 'Gjør til moderator'}</button>`}</div></section>
      ${plan('pro', 'Utøver', 'Dagsform, trender, progresjon og AI-vurdering.')}
      ${plan('topp', 'Toppidrettsutøver', 'Alt i Utøver, pluss videohopp, 3D-anatomi, mønstre og full AI-trener.')}
      ${plan('coaching', 'Trener', 'Alt, og personlig oppfølging av utøvere. Utøverne treneren følger får Utøver inkludert.')}
      ${self ? '' : `<button type="button" class="btn block ghost" data-action="admin-reset" data-id="${esc(u.id)}" data-name="${esc(u.name)}">Nullstill passord</button>`}`;
  }


  // ---------- Profil som styrer energibehovet ----------
  // Feltene brukes både første gang (eget ark) og under Mer → Profil.
  function profileFieldsHtml(a, onb) {
    const yMax = new Date().getFullYear() - 8;
    const w = latestWeight();
    return `<h4 class="sec">Om deg</h4>
      <div class="field"><span>Kjønn</span>
        <input type="hidden" name="sex" value="${esc(a.sex || '')}">
        <div class="seg seg3" role="group" aria-label="Kjønn">${[['kvinne', 'Kvinne'], ['mann', 'Mann'], ['', 'Vil ikke oppgi']].map(([k, l]) => `<button type="button" data-sex="${k}" aria-pressed="${(a.sex || '') === k}">${l}</button>`).join('')}</div></div>
      ${onb ? '' : `<label class="switchrow cycle-opt" ${a.sex === 'kvinne' ? '' : 'hidden'}>
        <span><b>Følg menstruasjonssyklus</b><small>Settes opp med tre korte spørsmål. Fase, råd, kalender og prognose finner du under Oppfølging → Syklus.</small></span>
        <input type="checkbox" class="switch" name="cycle" value="1" ${a.cycle ? 'checked' : ''}></label>`}
      <div class="grid3">
        <div class="field"><span>Fødselsår</span><input type="number" inputmode="numeric" name="birthYear" min="1920" max="${yMax}" placeholder="f.eks. 1998" value="${esc(a.birthYear || '')}"></div>
        <div class="field"><span>Høyde (cm)</span><input type="number" inputmode="numeric" name="heightCm" min="120" max="230" placeholder="175" value="${esc(a.heightCm || '')}"></div>
        <div class="field"><span>Vekt (kg)</span><input type="text" inputmode="decimal" autocomplete="off" step="0.1" name="weightKg" min="30" max="250" placeholder="70" value="${esc(w != null ? String(w).replace('.', ',') : '')}"></div></div>
      <h4 class="sec">Idrett og mål</h4>
      ${sportPicker(a)}
      <div class="field"><span>Mål med treningen</span>${ownSelect('goal', PC.GOALS, PC.GOALS[a.goal] ? a.goal : a.goal || PC.goalOf(a))}</div>
      <h4 class="sec">Hverdagen</h4>
      <div class="field"><span>Aktivitet i hverdagen, utenom trening</span><select name="activity">${optionHtml(Object.fromEntries(Object.entries(PC.ACTIVITY).map(([k, v]) => [k, v.label])), a.activity || 'lav')}</select>
        <small>Trening hentes fra øktene du logger og planlegger, og legges til på dagene du trener.</small></div>`;
  }
  // Det skjemaet viser nå, som et utkast av profilen. Bare gyldige verdier tas med.
  function athleteDraft(form) {
    const E = form.elements; const o = {};
    const num = (n, lo, hi) => { const v = numOrNull(E[n] && String(E[n].value).replace(',', '.')); return v != null && v >= lo && v <= hi ? v : null; };
    if (E.sex) o.sex = ['mann', 'kvinne'].includes(E.sex.value) ? E.sex.value : null;
    if (E.birthYear) o.birthYear = num('birthYear', 1920, new Date().getFullYear() - 8);
    if (E.heightCm) o.heightCm = num('heightCm', 120, 230);
    if (E.weightKg) { const w = num('weightKg', 30, 250); if (w != null) o.weightKg = w; }
    if (E.sport && PC.SPORTS[E.sport.value]) o.sport = E.sport.value;
    if (E.goal) o.goal = E.goal.value === OWN ? 'egen' : E.goal.value;
    if (E.activity) o.activity = E.activity.value;
    return o;
  }
  function needFor(extra) {
    try { return PC.energyNeeds(Object.assign({}, state.athlete, Food.needInput(), extra || {}), today()); } catch (e) { return null; }
  }
  // Energibehovet slik profilen er nå, og hvor mye det endrer seg fra det lagrede.
  function profLiveHtml(draft) {
    const before = needFor();
    const after = needFor(draft);
    if (!after) return `<div class="prof-live empty">${glyph('food')}<span>Skriv inn vekten din, så regner appen ut hvor mye energi, protein og karbohydrater du trenger.</span></div>`;
    const d = before ? after.kcal - before.kcal : 0;
    const diff = (a, b, unit) => (b != null && a !== b ? `<i class="${a > b ? 'up' : 'down'}">${a > b ? '+' : '−'}${fmt(Math.abs(a - b), 0)}${unit}</i>` : '');
    const miss = after.missing.filter((x) => x !== 'hverdagsaktivitet');
    return `<div class="prof-live">
        <div class="pl-top"><span>Ditt energibehov</span>${d ? `<span class="pl-diff ${d > 0 ? 'up' : 'down'}">${d > 0 ? '+' : '−'}${fmt(Math.abs(d), 0)} kcal</span>` : ''}</div>
        <div class="pl-kcal"><b>${fmt(after.kcal, 0)}</b><span>kcal per dag i snitt</span></div>
        <div class="pl-mac"><span><b>${after.prot} g</b>protein ${diff(after.prot, before && before.prot, ' g')}</span><span><b>${after.carb} g</b>karbo ${diff(after.carb, before && before.carb, ' g')}</span><span><b>${after.fat} g</b>fett ${diff(after.fat, before && before.fat, ' g')}</span></div>
        <div class="pl-why">
          <span>Hvile ${fmt(after.bmr, 0)} kcal${after.age != null ? ` · ${after.age} år` : ''}</span>
          <span>Hverdag ×${fmt(after.pal, 2)}</span>
          <span>Trening +${fmt(after.training, 0)} kcal/dag</span>
          <span>${esc(tr(after.sport))} · ${esc(tr(PC.GOALS[after.goal] || ''))}</span></div>
        ${miss.length ? `<p class="pl-miss">${glyph('alert', 'inl')} Mangler ${esc(miss.join(', '))}. Fyll ut for et mer treffsikkert tall.</p>` : ''}
      </div>`;
  }
  function profLivePaint(form) {
    const el = form && form.querySelector('.prof-live-wrap');
    if (el) el.innerHTML = profLiveHtml(athleteDraft(form));
  }
  // Etter lagring: hva som ble endret, og hva det betyr.
  function profileResultHtml(r) {
    const A = r.after; const B = r.before;
    const row = (label, a, b, unit) => `<div class="pr-row"><span>${esc(label)}</span><span>${b != null && b !== a ? `<s class="muted">${fmt(b, 0)}</s> → ` : ''}<b>${fmt(a, 0)} ${unit}</b>${b != null && b !== a ? ` <i class="${a > b ? 'up' : 'down'}">${a > b ? '+' : '−'}${fmt(Math.abs(a - b), 0)}</i>` : ''}</span></div>`;
    const body = A ? `<div class="pr-table">${row('Energi', A.kcal, B && B.kcal, 'kcal')}${row('Protein', A.prot, B && B.prot, 'g')}${row('Karbohydrater', A.carb, B && B.carb, 'g')}${row('Fett', A.fat, B && B.fat, 'g')}</div>`
      : '<p class="muted">Legg inn vekten din for å få energibehovet regnet ut.</p>';
    return `${r.first ? '<p class="muted" style="margin-top:0">Dette er utgangspunktet ditt. På treningsdager får du mer, særlig karbohydrater, og på hviledager litt mindre.</p>' : ''}
      ${body}
      ${r.changes.length ? `<h4 class="sec">Dette ble endret</h4><ul class="pr-list">${r.changes.map((c) => `<li>${glyph('ok', 'inl')}<span>${esc(c)}</span></li>`).join('')}</ul>` : ''}
      ${!r.first && A && B && A.kcal === B.kcal && !r.changes.length ? '<p class="muted small">Ingen endring i energibehovet.</p>' : ''}
      <button type="button" class="btn block" data-action="prof-done" data-id="${r.first ? 'first' : ''}" style="margin-top:14px">${r.first && !profileDone() ? 'Fortsett' : 'Se energi i dag'}</button>`;
  }

  // Idrettsvelger: de vanligste som knapper, søk gir forslag, og «Annen» med eget navn.
  function sportChips(ids, cur) {
    return ids.map((id) => { const x = PC.SPORTS[id]; return `<button type="button" class="chip" data-sport="${esc(id)}" aria-pressed="${id === cur}">${esc(x.label)}</button>`; }).join('');
  }
  function sportPicker(a) {
    const cur = PC.SPORTS[a.sport] ? a.sport : 'mosjon';
    const list = PC.POPULAR_SPORTS.includes(cur) ? PC.POPULAR_SPORTS : [cur].concat(PC.POPULAR_SPORTS);
    const x = PC.SPORTS[cur];
    return `<div class="field sportpick"><span>Idrett eller aktivitet</span>
        <input type="hidden" name="sport" value="${esc(cur)}">
        <input type="search" data-sport-q placeholder="Søk: f.eks. padel, maraton, Hyrox, klatring" autocomplete="off">
        <div class="chips" id="sport-res">${sportChips(list, cur)}</div>
        <small id="sport-kind">${esc(PC.KINDS[x.kind])}</small></div>
      <div class="field sport-other" ${x.other ? '' : 'hidden'}><span>Navn på idretten</span><input type="text" name="sportName" maxlength="40" value="${esc(a.sportName || '')}" placeholder="f.eks. Sandvolleyball"></div>`;
  }

  // ---------- Koble til (Whoop, Strava, Apple Helse / Health Connect, syklus) ----------
  // Serveren henter fra Whoop og Strava; appen viser bare rådata som er nyttige for treningen.
  const SRC_COLOR = { Whoop: '#2b2b2b', Strava: '#fc4c02', 'Apple Helse': '#ff2d55', 'Health Connect': '#4285f4', Syklus: '#e0569b', Innsjekk: 'var(--accent)' };
  const Connect = {
    status: null, data: null, at: 0, loading: null, error: null,
    async load(force) {
      if (!token || isFollower()) return null;
      if (this.loading && !force) return this.loading;
      this.at = Date.now();
      this.loading = (async () => {
        try {
          this.status = (await api('GET', '/api/connect')).providers;
          const any = Object.values(this.status).some((x) => x.connected);
          this.data = any ? await api('GET', '/api/connect/data' + (force ? '?force=1' : '')) : null;
          this.error = null;
        } catch (e) { this.error = e.message; }
        finally { this.loading = null; }
      })();
      return this.loading;
    },
    auto() {
      if (!token || isFollower() || this.loading || Date.now() - this.at < 10 * 60e3) return;
      const before = JSON.stringify([this.status, this.data]);
      this.load().then(() => { if (JSON.stringify([this.status, this.data]) !== before) render(); });
    },
    async start(p) {
      const r = await api('POST', `/api/connect/${p}/start`);
      const B = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
      if (B) await B.open({ url: r.url });
      else if (!window.open(r.url, '_blank', 'noopener')) location.href = r.url;
      this.at = 0;
    },
    async stop(p) { await api('DELETE', `/api/connect/${p}`); await this.load(true); },
    get(p) { return this.data && this.data[p] && !this.data[p].error ? this.data[p] : null; },
    // Økter fra Whoop og Strava som ikke er lagt inn i loggen eller skjult, i samme form som fra helseappen.
    pending() {
      const used = new Set(state.sessions.map((x) => x.healthId).filter(Boolean));
      const skip = new Set(Health.skipped());
      return PC.connectWorkouts({ whoop: this.get('whoop'), strava: this.get('strava') })
        .filter((w) => w.minutes >= 5 && !used.has(w.id) && !skip.has(w.id) && PC.daysBetween(w.date, today()) <= 7)
        .map((w) => ({ healthId: w.id, date: w.date, type: w.kind || 'kondisjon', minutes: w.minutes, label: w.type, source: w.source, km: w.km }));
    },
  };
  const cycleOn = () => state.athlete.sex === 'kvinne' && !!state.athlete.cycle;
  const menoOn = () => cycleOn() && state.athlete.cycleMode === 'overgang';
  // Hvor lenge en mens uten sluttdato regnes som pågående: forventet lengde + litt slingring, inntil 99 dager.
  function mensWin() { const a = state.athlete || {}; const c = cycleNow(); const pl = Math.max(Number(a.periodLen) || 0, c ? c.periodLen : 5); return Math.min(99, Math.max(10, pl + 3)); }
  // Mensen som dagen d hører til: innenfor start–slutt, eller dagen rett etter siste blødningsdag.
  function mensFor(d) {
    const win = mensWin();
    return (state.periods || []).filter((p) => p && p.start && d >= p.start && PC.daysBetween(p.start, d) < 99)
      .sort((x, y) => y.start.localeCompare(x.start))
      .find((p) => (p.end ? d <= p.end || PC.daysBetween(p.end, d) <= 1 : PC.daysBetween(p.start, d) < win || (cycleLogFor(PC.addDays(d, -1)).flow || 0) >= 1));
  }
  function cycleNow() { return cycleOn() && !menoOn() ? PC.cycleInfo(state.periods, today(), { cycleLen: state.athlete.cycleLen, periodLen: state.athlete.periodLen }) : null; }

  // ---------- AI-trener (Claude på serveren) ----------
  // Nivå fra serveren: 'full' (Toppidrettsutøver, Trener og utøvere med coach), 'tracking' (Utøver: bare vurdering), 'none' (Gratis).
  // Vurderingen regnes alltid ut lokalt (PC.assessAthlete). AI-rådene hentes på toppen, høyst hver 6. time automatisk.
  const AI_INS_KEY = 'pc.ai.ins';
  const AI = {
    loading: false, err: null, ask: {}, gen: 0,
    // Tømmer spørsmål og svar når man går ut av skjermen, så neste gang starter blankt.
    // Svar som kommer etter at man har gått videre, kastes (gen).
    reset(...scopes) { if (!scopes.length) this.err = null; (scopes.length ? scopes : Object.keys(this.ask)).forEach((k) => { delete this.ask[k]; }); this.gen++; },
    level() { return (me && me.ai) || 'none'; },
    ready() { return !!(me && me.aiReady) && !!token; },
    assess() { return PC.assessAthlete({ state, today: today(), needs: Food.need(), cycle: cycleNow(), week: energyWeek() }); },
    cached() { try { const c = JSON.parse(localStorage.getItem(AI_INS_KEY) || 'null'); return c && me && c.user === me.id ? c : null; } catch (e) { return null; } },
    async insight(force) {
      if (this.loading || this.level() === 'none' || !this.ready()) return;
      const A = this.assess();
      if (A.markers.every((m) => m.status === 'unknown')) { if (force) toast('Logg mat, søvn og økter i noen dager først', true); return; }
      const c = this.cached();
      if (!force && c && c.date === today() && Date.now() - c.at < 6 * 3600e3) return;
      // Etter en feil prøver vi ikke automatisk igjen på 10 minutter (ellers nytt kall ved hver opptegning).
      if (!force && this.failedAt && Date.now() - this.failedAt < 10 * 60e3) return;
      this.loading = true; this.err = null;
      paintAssess();
      try {
        const res = await api('POST', '/api/ai/insight', { summary: A.summary, lang: LANG });
        localStorage.setItem(AI_INS_KEY, JSON.stringify({ user: me.id, date: today(), at: Date.now(), res }));
        this.failedAt = 0;
      } catch (e) { this.err = e.message; this.failedAt = Date.now(); }
      this.loading = false;
      paintAssess();
    },
    catalog() {
      const L = Ex.lib(); if (!L) return [];
      return L.list.map((e) => ({ id: e.id, name: L.name(e, LANG), cat: e.cat }));
    },
    async run(scope, q) {
      q = String(q || '').trim();
      if (this.level() !== 'full') { toast(this.level() === 'tracking' ? 'AI-søk er med i Toppidrettsutøver. Utøver har AI-vurdering av kosthold og restitusjon.' : 'AI-søk er med i Toppidrettsutøver', true); return; }
      if (q.length < 2) { toast('Skriv hva du leter etter først', true); return; }
      if (!this.ready()) { toast('AI-treneren er ikke satt opp ennå', true); return; }
      if (scope !== 'food') await Ex.load().catch(() => {});
      if (this.ask[scope] && this.ask[scope].loading) return;
      const gen = this.gen;
      const st = this.ask[scope] = { q, loading: true };
      paintAi(scope);
      try {
        const body = { q, scope, lang: LANG, catalog: scope === 'food' ? [] : this.catalog() };
        if (scope !== 'exercise' || q.split(/\s+/).length > 2) body.summary = this.assess().summary;
        st.res = await api('POST', '/api/ai/ask', body);
      } catch (e) { st.err = e.message; }
      st.loading = false;
      if (gen !== this.gen || this.ask[scope] !== st) return;
      paintAi(scope);
    },
  };
  function assessHtml() {
    if (isFollower()) return '';
    const A = AI.assess();
    const lvl = AI.level();
    const c = lvl !== 'none' ? AI.cached() : null;
    const ai = c && c.date === today() ? c.res : null;
    const rows = A.markers.map((m) => `<details class="as-row">
        <summary><span class="sdot st-${m.status}"></span><b>${esc(tr(m.label))}</b><span class="as-v st-${m.status}">${esc(tr(m.verdict))}</span></summary>
        <p>${esc(m.tip)}</p>${ai && ai.markers[m.k] && m.status !== 'unknown' ? `<p class="ai-tip"><span class="ai-mark">${glyph('spark')}</span> ${esc(ai.markers[m.k])}</p>` : ''}</details>`).join('');
    let foot = '';
    if (lvl === 'none') foot = `<button class="ai-lock" data-go="mer" data-sub="pro"><span class="ai-mark">${glyph('spark')}</span> ${esc(tr('Personlige AI-råd er med i Utøver og Toppidrettsutøver'))}</button>`;
    else if (!AI.ready()) foot = `<p class="muted small">${esc(tr('AI-treneren er ikke satt opp på serveren ennå. Rådene over er appens egne.'))}</p>`;
    else {
      const status = AI.loading ? tr('AI-treneren ser på tallene…') : AI.err ? AI.err : ai ? `${tr('AI-råd oppdatert')} ${new Date(c.at).toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' })}` : tr('Personlige råd fra AI-treneren');
      foot = `<div class="as-foot"><span class="muted small">${esc(status)}</span>
        <button class="back small" data-action="ai-refresh" ${AI.loading ? 'disabled' : ''}>${ai ? esc(tr('Oppdater')) : glyph('spark', 'inl') + ' ' + esc(tr('Få AI-råd'))}</button></div>`;
    }
    const askBox = lvl === 'full' && AI.ready() ? `<div class="ai-ask"><input type="search" id="ai-q-all" placeholder="${esc(tr('Spør AI-treneren om trening, mat eller restitusjon'))}" enterkeyhint="send" maxlength="300" value="${esc((AI.ask.all && AI.ask.all.q) || '')}">
        <button class="btn small" data-action="ai-ask" data-scope="all" aria-label="${esc(tr('Spør'))}">${glyph('spark')}</button></div><div id="ai-all">${aiResultHtml('all')}</div>` : '';
    return `<section class="card assess" id="assess">
      <div class="as-head"><h3>${esc(tr('Helhetsvurdering'))}</h3><span class="muted small">${esc(tr('siste 7 dager'))}</span></div>
      ${ai && ai.overall ? `<p class="ai-overall"><span class="ai-mark">${glyph('spark')}</span> ${esc(ai.overall)}</p>` : ''}
      <div class="as-list">${rows}</div>${foot}${askBox}</section>`;
  }
  function paintAssess() {
    const el = $('#assess');
    if (!el) return;
    const open = $$('#assess details[open] summary b').map((b) => b.textContent);
    const tmp = document.createElement('div'); tmp.innerHTML = assessHtml();
    const n = tmp.firstElementChild; if (!n) return;
    n.querySelectorAll('details').forEach((d) => { if (open.includes(d.querySelector('summary b').textContent)) d.open = true; });
    el.replaceWith(n);
  }
  function aiResultHtml(scope) {
    const st = AI.ask[scope];
    if (!st) return '';
    if (st.loading) return `<p class="muted small ai-wait"><span class="ai-mark">${glyph('spark')}</span> ${esc(tr('AI-treneren tenker…'))}</p>`;
    if (st.err) return `<p class="small danger-t">${esc(st.err)}</p>`;
    const r = st.res || {};
    const L = Ex.lib();
    const ex = (r.exercises || []).filter((x) => L && L.byId[x.id]);
    return `<div class="ai-res">${r.answer ? `<p><span class="ai-mark">${glyph('spark')}</span> ${esc(r.answer)}</p>` : ''}
      ${ex.map((x) => scope === 'exercise'
        ? `<button type="button" class="exhit" data-ex-add="${esc(x.id)}"><b>${esc(L.name(L.byId[x.id], LANG))}</b><small>${esc(x.why)}</small><span>+</span></button>`
        : `<div class="ai-item"><b>${esc(L.name(L.byId[x.id], LANG))}</b><small>${esc(x.why)}</small></div>`).join('')}
      ${(r.foods || []).map((f) => `<button type="button" class="ai-item tap" data-action="ai-food" data-q="${esc(f.name)}"><b>${esc(f.name)}</b><small>${esc(f.why)}</small></button>`).join('')}</div>`;
  }
  function paintAi(scope) {
    const el = $('#ai-' + scope);
    if (el) el.innerHTML = aiResultHtml(scope);
  }
  function aiButton(scope) {
    const lvl = AI.level();
    if (lvl === 'none' || isFollower()) return '';
    return `<button type="button" class="ai-btn${lvl === 'full' ? '' : ' locked'}" data-action="ai-ask" data-scope="${scope}"><span class="ai-mark">${glyph('spark')}</span> ${esc(tr(scope === 'food' ? 'Spør AI hva du bør spise' : 'Spør AI om øvelser'))}${lvl === 'full' ? '' : ' · Topp'}</button>`;
  }
  function connectSrc() {
    return { health: Health.enabled() ? Health.data : null, healthName: Health.name(), whoop: Connect.get('whoop'), strava: Connect.get('strava'), cycle: cycleNow(), cycleSource: 'Syklus', checkins: state.checkins };
  }
  function chosenMetrics() { return PC.pickMetrics(state.athlete.connectMetrics, cycleOn() && !menoOn()); }
  function metricValue(k, m) {
    if (!m) return '–';
    const v = m.value;
    if (typeof v !== 'number') return esc(tr(String(v)));
    if (k === 'sleep' || k === 'deep') { const m = Math.round(v * 60); return `${Math.floor(m / 60)}<small> t</small>${m % 60 ? ` ${m % 60}<small> min</small>` : ''}`; }
    return `<span data-count="${v}">${fmt(v, k === 'skinTemp' || k === 'spo2' || k === 'resp' || k === 'km7' ? 1 : 0)}</span>`;
  }
  function sparkline(series) {
    const v = (series || []).filter((x) => x != null);
    if (v.length < 2) return '';
    const min = Math.min(...v), max = Math.max(...v), span = max - min || 1;
    const pts = v.map((x, i) => `${(i / (v.length - 1) * 100).toFixed(1)},${(26 - (x - min) / span * 22).toFixed(1)}`).join(' ');
    return `<svg class="spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"></polyline></svg>`;
  }
  function srcDot(name) {
    const key = String(name || '').split(' · ')[0];
    return `<i class="sdot" style="background:${SRC_COLOR[key] || 'var(--muted)'}"></i>`;
  }
  function metricTile(k, m, i) {
    const def = PC.METRICS[k];
    const unit = m && typeof m.value === 'number' && k !== 'sleep' && k !== 'deep' ? def.unit : '';
    return `<div class="cc-tile" style="--i:${i}">
      <div class="cc-l">${esc(def.label)}</div>
      <div class="cc-v">${metricValue(k, m)}${unit ? `<small> ${esc(unit)}</small>` : ''}</div>
      ${m && m.series && m.series.length > 1 ? sparkline(m.series) : `<div class="cc-sub">${m && m.sub ? esc(m.sub) : m ? '' : esc(tr('Ingen data ennå'))}</div>`}
      <div class="cc-s">${m ? srcDot(m.source) + esc(m.source) : ''}</div></div>`;
  }
  function connectedNames() {
    const out = [];
    if (Health.enabled()) out.push(Health.name());
    for (const [p, x] of Object.entries(Connect.status || {})) if (x.connected) out.push(x.label);
    if (cycleOn()) out.push('Syklus');
    return out;
  }
  const METRIC_HELP = {
    hrv: 'Variasjonen mellom hjerteslagene. Høyere enn det som er vanlig for deg tyder på god restitusjon. Lavere kan bety stress, sykdom eller for lite søvn.',
    rhr: 'Pulsen i hvile, best målt om morgenen. Noen slag over det vanlige kan bety at kroppen ikke har hentet seg inn.',
    sleep: 'Total søvn siste natt. De fleste som trener mye, trenger 7 til 9 timer.',
    deep: 'Dyp søvn er når kroppen reparerer mest. Den varierer mye fra natt til natt.',
    spo2: 'Hvor mye oksygen blodet frakter. Normalt ligger det mellom 95 og 100 prosent.',
    skinTemp: 'Avvik i hudtemperatur fra det vanlige. En økning kan komme før sykdom eller henge sammen med syklusen.',
    resp: 'Pust per minutt under søvn. En tydelig økning kan tyde på sykdom eller stress.',
    train7: 'Minutter med trening de siste sju dagene, fra alle kildene dine.',
    km7: 'Distanse de siste sju dagene fra løping, sykling og gåing.',
    last: 'Den siste økta som er hentet fra klokken eller appene dine.',
    steps: 'Skritt i dag. Hverdagsaktivitet teller også for restitusjon og energibruk.',
    cycle: 'Hvor du er i syklusen. Rådene tilpasses fasen.',
    nextPeriod: 'Når neste mens ventes, beregnet fra syklusene du har logget.',
  };
  let ccOpen = null;
  function ccDetail(k, m) {
    const def = PC.METRICS[k];
    const unit = m && typeof m.value === 'number' && k !== 'sleep' && k !== 'deep' ? def.unit : '';
    return `<div class="cc-detail" id="cc-detail">
      <div class="cc-dh"><div><div class="cc-l">${esc(tr(def.label))}</div>
        <div class="cc-dv">${metricValue(k, m)}${unit ? `<small> ${esc(unit)}</small>` : ''}</div></div>
        ${m && m.series && m.series.length > 1 ? sparkline(m.series) : ''}</div>
      ${m && m.sub ? `<div class="cc-sub">${esc(m.sub)}</div>` : ''}
      <p class="cc-help">${esc(tr(METRIC_HELP[k] || ''))}</p>
      <div class="cc-s">${m ? srcDot(m.source) + esc(m.source) + (m.date ? ' · ' + esc(shortDate(m.date)) : '') : esc(tr('Ingen data ennå'))}</div></div>`;
  }
  function connectCard() {
    if (isFollower()) return '';
    const M = PC.connectMetrics(connectSrc(), today());
    // Søvn, HRV og hvilepuls vises allerede i flisene på Hjem, så de tas ikke med to ganger.
    const keys = chosenMetrics().filter((k) => !['sleep', 'hrv', 'rhr'].includes(k));
    const names = connectedNames();
    const has = keys.some((k) => M[k]);
    if (ccOpen && !keys.includes(ccOpen)) ccOpen = null;
    const unitOf = (k) => (M[k] && typeof M[k].value === 'number' && k !== 'sleep' && k !== 'deep' ? PC.METRICS[k].unit : '');
    const chip = (k, i) => `<button type="button" class="cc-chip${ccOpen === k ? ' on' : ''}${M[k] ? '' : ' none'}" data-cc="${k}" aria-expanded="${ccOpen === k}" aria-controls="cc-detail" style="--i:${i}">
      <span class="cc-l">${esc(tr(PC.METRICS[k].label))}</span>
      <span class="cc-v">${metricValue(k, M[k])}${unitOf(k) ? `<small> ${esc(unitOf(k))}</small>` : ''}</span></button>`;
    return `<section class="card connect-card">
      <button type="button" class="cc-head" data-go="mer" data-sub="koble"><h3>Koble til</h3>
        <span class="cc-srcs">${names.length ? names.map((n) => `<span>${srcDot(n)}${esc(n)}</span>`).join('') : `<span class="muted">${esc(tr('Apple Watch, Garmin, Polar, Samsung og alle andre klokker'))}</span>`}</span>
        <span class="chev" aria-hidden="true">›</span></button>
      ${has ? `<div class="cc-chips">${keys.map(chip).join('')}</div>${ccOpen ? ccDetail(ccOpen, M[ccOpen]) : ''}`
        : names.length || state.checkins.some((c) => c.hrv != null || c.restingHr != null) ? ''
        : `<p class="muted small" style="margin:2px 0 2px;text-align:left">${esc(tr('Hent søvn, HRV, hvilepuls og økter fra klokken eller appene du bruker.'))}</p>`}
    </section>`;
  }

  function cycleRing(c) {
    const R = 52, C = 2 * Math.PI * R, L = c.length;
    const seg = (from, to, cls) => { const a = (from - 1) / L, b = Math.min(1, to / L); return `<circle class="${cls}" cx="70" cy="70" r="${R}" stroke-dasharray="${((b - a) * C - 2).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-a * C).toFixed(1)}"></circle>`; };
    const ang = ((Math.min(c.day, L) - 0.5) / L) * 2 * Math.PI - Math.PI / 2;
    const mx = 70 + R * Math.cos(ang), my = 70 + R * Math.sin(ang);
    return `<svg class="cring" viewBox="0 0 140 140" aria-hidden="true"><g transform="rotate(-90 70 70)">
      ${seg(1, c.periodLen, 'c-mens')}${seg(c.periodLen + 1, c.ovulationDay - 2, 'c-fol')}${seg(c.ovulationDay - 1, c.ovulationDay + 1, 'c-ov')}${seg(c.ovulationDay + 2, L, 'c-lut')}</g>
      <circle class="c-mark" cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7"></circle>
      <text x="70" y="66" text-anchor="middle" class="c-day">${esc(tr('Dag'))} ${c.day}</text>
      <text x="70" y="86" text-anchor="middle" class="c-of">${esc(tr('av'))} ${L}</text></svg>`;
  }

  // ---------- Syklus: oppsett, fase, råd, kalender og symptomer ----------
  // Slås på med et kort oppsett (siste mens, menslengde, sykluslengde). Deretter viser siden fase og råd for
  // trening, kropp, mat og humør, en kalender med logget og forventet mens, og daglig logg av blødning og symptomer.
  // Syklusdata deles aldri med trenere.
  const FLOW = ['Ingen', 'Lett', 'Middels', 'Kraftig'];
  let cycMonth = null;
  const cycleOpts = () => ({ cycleLen: state.athlete.cycleLen, periodLen: state.athlete.periodLen });
  const hormonal = () => ['piller', 'spiral'].includes(state.athlete.cycleHormonal);

  function cycleSetupHtml() {
    const a = state.athlete;
    const last = (state.periods || []).slice().sort((x, y) => y.start.localeCompare(x.start))[0];
    const pl = a.periodLen || 5, cl = a.cycleLen || 28;
    const stepper = (k, v, lo, hi) => `<div class="stepper sm"><button type="button" data-cyc-step="${k}" data-d="-1" data-lo="${lo}" data-hi="${hi}" aria-label="Færre">−</button>
      <label class="cyc-val"><input type="number" inputmode="numeric" name="${k}" min="${lo}" max="${hi}" value="${v}" aria-label="${esc(tr('dager'))}"><span>${esc(tr('dager'))}</span></label>
      <button type="button" data-cyc-step="${k}" data-d="1" data-lo="${lo}" data-hi="${hi}" aria-label="Flere">+</button></div>`;
    return `<form data-form="cycle-setup" novalidate>
      <p class="muted small" style="margin-top:0">Tre raske spørsmål, så regner appen ut syklusdag, fase og når neste mens kommer. Alt kan endres senere.</p>
      <div class="field"><span>Første dag av siste mens</span>
        <input type="date" name="start" required max="${today()}" min="${PC.addDays(today(), -90)}" value="${esc(last ? last.start : '')}"></div>
      <div class="field"><span>Hvor mange dager varer mensen vanligvis?</span>${stepper('periodLen', pl, 1, 99)}</div>
      <div class="field"><span>Hvor lang er syklusen din? (fra én mens starter til neste)</span>${stepper('cycleLen', cl, 15, 99)}
        <label class="checkrow"><input type="checkbox" name="unsure" value="1" ${a.cycleLen ? '' : 'checked'}> Vet ikke, bruk 28 dager til appen har lært</label></div>
      <div class="field"><span>Bruker du hormonell prevensjon?</span>
        ${ownSelect('hormonal', { nei: 'Nei', piller: 'Ja: p-piller, plaster eller ring', spiral: 'Ja: hormonspiral, p-stav eller sprøyte', '': 'Vil ikke oppgi' }, a.cycleHormonal == null ? 'nei' : a.cycleHormonal)}
        <small>Med hormonell prevensjon er eggløsning og faser mindre forutsigbare. Appen viser da blødning, symptomer og prognose for neste blødning.</small></div>
      <button class="btn block" type="submit">${cycleOn() ? 'Lagre' : 'Start syklusoppfølging'}</button>
      <label class="checkrow"><input type="checkbox" name="share" value="1" ${a.cycleShare ? 'checked' : ''}> Del syklusen med treneren min</label>
      <p class="muted small" style="margin-bottom:0">Deler du, ser treneren fase, syklusdag og når neste mens kommer, så treningen kan tilpasses. Symptomer og logg deles aldri. Du kan slå det av når som helst.</p>
      <button type="button" class="btn ghost block" style="margin-top:12px" data-open-sheet="meno-setup">Har du ikke mens lenger? Velg overgangsalder</button></form>`;
  }

  // Egne symptomer: vises som valgte knapper (trykk igjen for å fjerne), pluss «Annet, skriv selv».
  let symOwn = null;
  function symOwnHtml(kind, d, sym, known) {
    const k = new Set(known.map((x) => x[0]));
    const act = kind === 'meno' ? 'meno-sym' : 'cyc-sym';
    const mine = (sym || []).filter((x) => !k.has(x)).map((x) => `<button type="button" class="chip" data-action="${act}" data-date="${d}" data-id="${esc(x)}" aria-pressed="true">${esc(x)}</button>`).join('');
    const open = symOwn && symOwn.kind === kind && symOwn.date === d;
    return mine + (open
      ? `<span class="sym-own"><input type="text" class="own-in" data-sym-own="${kind}" data-date="${d}" maxlength="40" placeholder="Skriv symptomet" aria-label="Eget symptom"><button type="button" class="btn small" data-action="sym-own-add" data-kind="${kind}" data-date="${d}">Legg til</button></span>`
      : `<button type="button" class="chip ghost-chip" data-action="sym-own" data-kind="${kind}" data-date="${d}">＋ Annet, skriv selv</button>`);
  }
  function cycleLogFor(d) { return (state.cycleLog || {})[d] || { flow: 0, sym: [] }; }
  function cycleLogHtml(d) {
    const L = cycleLogFor(d);
    return `<div class="seg seg4 cyc-flow" role="group" aria-label="Blødning">${FLOW.map((l, i) => `<button type="button" data-action="cyc-flow" data-date="${d}" data-id="${i}" aria-pressed="${(L.flow || 0) === i}">${esc(l)}</button>`).join('')}</div>
      <div class="chips cyc-sym">${PC.CYCLE_SYMPTOMS.map(([k, l]) => `<button type="button" class="chip" data-action="cyc-sym" data-date="${d}" data-id="${k}" aria-pressed="${(L.sym || []).includes(k)}">${esc(l)}</button>`).join('')}${symOwnHtml('cyc', d, L.sym, PC.CYCLE_SYMPTOMS)}</div>`;
  }

  function cycleDayHtml(d) {
    if (d > today()) {
      const st = PC.cycleDays(state.periods, d, d, today(), cycleOpts())[d];
      return `<p>${st === 'mens-ventet' ? 'Mensen ventes rundt denne dagen.' : st === 'egg-ventet' && !hormonal() ? 'Eggløsning ventes rundt denne dagen.' : 'Ingen prognose for denne dagen.'}</p>
        <p class="muted small">Prognosen blir mer presis for hver mens du logger.</p>`;
    }
    const inPeriod = (() => { const p = mensFor(d); return p && (!p.end || d <= p.end) ? p : null; })();
    return `<h4 class="sec" style="margin-top:0">Blødning</h4>${cycleLogHtml(d)}
      <div class="row" style="gap:8px;margin-top:14px">
        ${inPeriod && inPeriod.start !== d ? `<button class="btn ghost" style="flex:1" data-action="cyc-end" data-date="${d}" data-id="${esc(inPeriod.start)}">Mensen sluttet denne dagen</button>` : ''}
        ${inPeriod ? (inPeriod.start === d ? `<button class="btn ghost danger" style="flex:1" data-action="cycle-del" data-id="${esc(d)}">Fjern mensstart</button>` : '')
          : `<button class="btn" style="flex:1" data-action="cyc-start" data-date="${d}">Mensen startet denne dagen</button>`}</div>`;
  }

  function cycleCal() {
    const t = today();
    const m = cycMonth || t.slice(0, 8) + '01';
    const d0 = new Date(m + 'T12:00:00');
    const n = new Date(d0.getFullYear(), d0.getMonth() + 1, 0).getDate();
    const last = m.slice(0, 8) + String(n).padStart(2, '0');
    const st = PC.cycleDays(state.periods, m, last, t, cycleOpts());
    const lead = (d0.getDay() + 6) % 7;
    const cells = Array.from({ length: lead }, () => '<span></span>').join('') + Array.from({ length: n }, (_, i) => {
      const d = m.slice(0, 8) + String(i + 1).padStart(2, '0');
      let k = st[d] || '';
      if (hormonal() && (k === 'egg' || k === 'egg-ventet')) k = '';
      const L = (state.cycleLog || {})[d];
      return `<button type="button" class="cd ${k} ${d === t ? 'today' : ''} ${L && (L.flow || (L.sym && L.sym.length)) ? 'logged' : ''}" data-open-sheet="cycle-day" data-id="${d}" aria-label="${esc(shortDate(d, { day: 'numeric', month: 'long' }))}">${i + 1}</button>`;
    }).join('');
    return `<section class="card ccal">
      <div class="ccal-h"><button class="iconbtn" data-action="cyc-month" data-id="-1" aria-label="Forrige måned">‹</button>
        <b>${esc(d0.toLocaleDateString(LOC, { month: 'long', year: 'numeric' }))}</b>
        <button class="iconbtn" data-action="cyc-month" data-id="1" aria-label="Neste måned">›</button></div>
      <div class="ccal-g">${DAY_NAMES.map((x) => `<span class="cw">${esc(tr(x).slice(0, 2))}</span>`).join('')}${cells}</div>
      <div class="cyc-legend"><span><i class="k-mens"></i>${esc(tr('Mens'))}</span><span><i class="k-mv"></i>${esc(tr('Forventet mens'))}</span>${hormonal() ? '' : `<span><i class="k-egg"></i>${esc(tr('Eggløsning (ca.)'))}</span>`}<span><i class="k-log"></i>${esc(tr('Logget'))}</span></div>
      <p class="muted small" style="margin:6px 0 0">Trykk på en dag for å logge blødning og symptomer.</p></section>`;
  }

  // Vanligste symptomer per fase, fra loggen.
  function cycleInsights(c) {
    const log = state.cycleLog || {};
    const byPhase = {};
    const sorted = (state.periods || []).map((p) => p.start).sort();
    for (const [d, L] of Object.entries(log)) {
      if (!L.sym || !L.sym.length) continue;
      const start = sorted.filter((x) => x <= d).pop();
      if (!start) continue;
      const info = PC.cycleInfo(state.periods, d, cycleOpts());
      if (!info) continue;
      const ph = info.phase;
      byPhase[ph] = byPhase[ph] || {};
      for (const k of L.sym) byPhase[ph][k] = (byPhase[ph][k] || 0) + 1;
    }
    const name = Object.fromEntries(PC.CYCLE_SYMPTOMS);
    const rows = Object.entries(byPhase).map(([ph, cnt]) => {
      const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => name[k] || k).join(', ');
      return `<div class="kv"><span>${esc(tr(PC.CYCLE_PHASES[ph].label))}</span><b>${esc(top)}</b></div>`;
    }).join('');
    const avg = c.lengths.length ? Math.round(c.lengths.reduce((a, b) => a + b, 0) / c.lengths.length) : null;
    return `<section class="card">
      <div class="kv"><span>Syklus</span><b>${avg ? `${avg} ${tr('dager')} (${c.lengths.length} ${tr(c.lengths.length === 1 ? 'syklus' : 'sykluser')})` : `${c.length} ${tr('dager')} · ${tr('fra oppsettet')}`}</b></div>
      ${c.lengths.length >= 2 ? `<div class="kv"><span>Variasjon</span><b>${Math.min(...c.lengths)}–${Math.max(...c.lengths)} ${tr('dager')}</b></div>` : ''}
      <div class="kv"><span>Mens</span><b>${c.periodLen} ${tr('dager')}</b></div>
      ${c.unusual ? `<p class="muted small" style="margin:8px 0 0">${esc(tr('Syklus over 35 dager eller mens over 7 dager er lengre enn vanlig. Ta det gjerne opp med lege, særlig hvis det er nytt for deg.'))}</p>` : ''}
      ${rows ? `<h4 class="sec" style="margin-top:12px">Det du ofte merker</h4>${rows}` : '<p class="muted small" style="margin:8px 0 0">Logg symptomer noen dager, så ser du hva som går igjen i hver fase.</p>'}</section>`;
  }

  // ---------- Overgangsalder ----------
  // For kvinner som ikke har mens lenger: råd i stedet for faser, råd etter alder og hormonbehandling,
  // og en daglig symptomlogg som gir råd for det som går igjen. Deles med coach bare ved avkrysning.
  function menoAge() { const by = Number(state.athlete.birthYear); return by > 1900 ? Number(today().slice(0, 4)) - by : null; }
  function menoSetupHtml() {
    const a = state.athlete;
    return `<form data-form="meno-setup" novalidate>
      <p class="muted small" style="margin-top:0">For deg som ikke har mens lenger. Du får råd om trening, kropp, mat, søvn og hormoner, tilpasset alderen din.</p>
      <div class="field"><span>Når hadde du mens sist?</span>
        ${ownSelect('stage', { nylig: tr('For under ett år siden'), etter: tr('For mer enn ett år siden'), ukjent: tr('Vet ikke') }, a.menoStageOwn || a.menoStage || 'etter')}</div>
      ${a.birthYear ? '' : `<div class="field"><span>Fødselsår</span><input type="number" name="birthYear" inputmode="numeric" min="1920" max="${new Date().getFullYear() - 25}" placeholder="1970"><small>Brukes til råd som passer alderen din.</small></div>`}
      <div class="field"><span>Bruker du hormonbehandling (østrogen)?</span>
        ${ownSelect('hrt', { nei: tr('Nei'), ja: tr('Ja: tabletter, plaster, gel eller spray'), '': tr('Vil ikke oppgi') }, a.menoHrt == null ? 'nei' : a.menoHrt)}</div>
      <button class="btn block" type="submit">${menoOn() ? 'Lagre' : 'Start'}</button>
      <label class="checkrow"><input type="checkbox" name="share" value="1" ${a.cycleShare ? 'checked' : ''}> Del med treneren min</label>
      <p class="muted small" style="margin-bottom:0">Deler du, ser treneren at du er i eller etter overgangsalderen, og hva det betyr for treningen. Symptomer deles aldri.</p></form>`;
  }
  function menoLogHtml(d) {
    const L = (state.menoLog || {})[d] || { sym: [] };
    return `<div class="chips cyc-sym">${PC.MENO_SYMPTOMS.map(([k, l]) => `<button type="button" class="chip" data-action="meno-sym" data-date="${d}" data-id="${k}" aria-pressed="${(L.sym || []).includes(k)}">${esc(tr(l))}</button>`).join('')}${symOwnHtml('meno', d, L.sym, PC.MENO_SYMPTOMS)}</div>`;
  }
  function menoMiniHtml() {
    const st = PC.MENO_STAGES[state.athlete.menoStage] || PC.MENO_STAGES.ukjent;
    const top = PC.menoSummary(state.menoLog, today(), 14).top[0];
    return `<button class="card tap cyc-mini" data-sub="syklus"><span class="cm-day" aria-hidden="true">${glyph('moon')}</span>
      <span style="flex:1;min-width:0"><b>${esc(tr(st.label))}</b><span class="muted small">${top ? `${esc(tr('Mest plaget av'))} ${esc(tr(top.label).toLowerCase())}` : esc(tr('Logg hvordan du har det i dag'))}</span></span><span class="chev">›</span></button>`;
  }
  function viewOvergang() {
    const a = state.athlete;
    const st = PC.MENO_STAGES[a.menoStage] || PC.MENO_STAGES.ukjent;
    const G = PC.MENO_GUIDE;
    const sum = PC.menoSummary(state.menoLog, today(), 30);
    const tips = PC.menoTips({ age: menoAge(), stage: a.menoStage, hrt: a.menoHrt });
    const tile = (ic, t, x) => `<div class="cg-tile"><span class="cg-ic" aria-hidden="true">${glyph(ic)}</span><b>${esc(tr(t))}</b><p>${esc(tr(x))}</p></div>`;
    const tip = (t) => `<div class="meno-tip${t.warn ? ' warn' : ''}"><b>${esc(tr(t.title))}</b><p>${esc(tr(t.text))}</p></div>`;
    const age = menoAge();
    return `${subHead('Overgangsalder')}
      <section class="card cycle-card meno-card"><div class="meno-top"><span class="meno-ic" aria-hidden="true">${glyph('moon')}</span><div>
        <div class="cc-l">${esc(tr(st.label))}</div>
        <div class="muted small">${age ? `${age} ${esc(tr('år'))}` : ''}${age && a.menoHrt === 'ja' ? ' · ' : ''}${a.menoHrt === 'ja' ? esc(tr('Hormonbehandling')) : ''}</div></div></div>
        <p class="small" style="margin:10px 0 0">${esc(tr(st.note))}</p></section>
      <h2>${esc(tr('Råd for deg'))}</h2>
      <div class="cg-grid">${tile('strength', 'Trening', G.train)}${tile('body', 'Kropp', G.body)}${tile('food', 'Mat', G.food)}${tile('sleep', 'Søvn', G.sleep)}${tile('mood', 'Humør', G.mood)}${tile('hormone', 'Hormoner', G.hormones)}</div>
      <h2>${esc(tr('Alder og hormoner'))}</h2>
      <section class="card meno-tips">${tips.map(tip).join('')}</section>
      <h2>${esc(tr('I dag'))}</h2>
      <section class="card"><p class="muted small" style="margin-top:0">Hva kjenner du i dag? Trykk på det som passer.</p>${menoLogHtml(today())}</section>
      <h2>${esc(tr('Det du ofte merker'))}</h2>
      <section class="card meno-tips">${sum.top.length ? sum.top.map((x) => `<div class="meno-tip"><b>${esc(tr(x.label))} · ${x.days} ${esc(tr(x.days === 1 ? 'dag' : 'dager'))}</b><p>${esc(tr(x.tip))}</p></div>`).join('')
        + '<p class="muted small" style="margin:8px 0 0">Siste 30 dager.</p>'
        : '<p class="muted small" style="margin:0">Logg symptomer noen dager, så får du råd for det som går igjen.</p>'}</section>
      <div class="list" style="margin-top:18px">
        <button class="setting" data-open-sheet="meno-setup"><span>Endre oppsett</span><span>›</span></button>
        <label class="setting"><span>Del med treneren min</span><input type="checkbox" class="switch" data-cycle-share ${a.cycleShare ? 'checked' : ''}></label>
        <button class="setting" data-open-sheet="cycle-setup"><span>Har mens igjen? Bytt til syklus</span><span>›</span></button>
        <button class="setting" data-action="cycle-off" style="color:var(--red)"><span>Slå av</span><span></span></button></div>
      <p class="muted small" style="margin-top:12px">${a.cycleShare ? 'Treneren din ser at du er i eller etter overgangsalderen, og råd for treningen. Symptomer deles ikke.' : 'Dette deles ikke med trenere.'} Rådene er generelle og erstatter ikke lege.</p>`;
  }

  function viewSyklus() {
    if (menoOn()) return viewOvergang();
    if (!cycleOn()) {
      return `${subHead('Syklus')}
        <section class="card"><h3>Følg syklusen sammen med treningen</h3>
          <p class="muted small">Se hvilken fase du er i, hva den betyr for trening, kropp, mat og humør, og når neste mens kommer.</p>
          <button class="btn block" data-open-sheet="cycle-setup">Sett opp</button></section>
        <section class="card"><h3>Har du ikke mens lenger?</h3>
          <p class="muted small">Få råd om trening, kropp, mat, søvn og hormoner i og etter overgangsalderen, tilpasset alderen din.</p>
          <button class="btn ghost block" data-open-sheet="meno-setup">Velg overgangsalder</button></section>`;
    }
    const c = cycleNow();
    if (!c) return `${subHead('Syklus')}<section class="card"><p>Legg inn første dag av siste mens for å komme i gang.</p><button class="btn block" data-open-sheet="cycle-setup">Sett opp</button></section>`;
    const g = PC.CYCLE_GUIDE[c.phase];
    const list = (state.periods || []).slice().sort((a, b) => b.start.localeCompare(a.start));
    const open = list[0] && !list[0].end && mensFor(today()) === list[0] ? list[0] : null;
    const tile = (ic, t, x) => `<div class="cg-tile"><span class="cg-ic" aria-hidden="true">${glyph(ic)}</span><b>${esc(tr(t))}</b><p>${esc(tr(x))}</p></div>`;
    return `${subHead('Syklus')}
      <section class="card cycle-card">
        <div class="cycle-top">${cycleRing(c)}<div><div class="cc-l">${esc(tr(hormonal() && c.phase !== 'mens' && c.phase !== 'sen' ? 'Mellom blødninger' : c.label))}</div>
          <div class="cyc-next">${c.daysToNext > 0 ? `${esc(tr('Neste mens om'))} <b>${c.daysToNext}</b> ${esc(tr(c.daysToNext === 1 ? 'dag' : 'dager'))}` : c.daysToNext === 0 ? esc(tr('Mensen ventes i dag')) : esc(tr('Mensen er forsinket'))}</div>
          <p class="small" style="margin:6px 0 0">${esc(tr(c.note))}</p></div></div>
        <div class="cyc-legend"><span><i class="c-mens"></i>${esc(tr('Mens'))}</span><span><i class="c-fol"></i>${esc(tr('Follikulær'))}</span><span><i class="c-ov"></i>${esc(tr('Eggløsning'))}</span><span><i class="c-lut"></i>${esc(tr('Luteal'))}</span></div>
        <div class="row" style="gap:8px;margin-top:10px">
          ${open ? `<button type="button" class="btn ghost" style="flex:1" data-action="cyc-end" data-date="${today()}" data-id="${esc(open.start)}">Mensen sluttet i dag</button>`
            : `<button type="button" class="btn" style="flex:1" data-action="cyc-start" data-date="${today()}">Mensen startet i dag</button>`}</div>
      </section>
      <h2>${esc(tr('I denne fasen'))}</h2>
      <div class="cg-grid">${tile('run', 'Trening', g.train)}${tile('temp', 'Kropp', g.body)}${tile('food', 'Mat', g.food)}${tile('mood', 'Humør', g.mood)}</div>
      <h2>${esc(tr('I dag'))}</h2>
      <section class="card">${cycleLogHtml(today())}</section>
      <h2>${esc(tr('Kalender'))}</h2>
      ${cycleCal()}
      <h2>${esc(tr('Innsikt'))}</h2>
      ${cycleInsights(c)}
      ${list.length ? `<h2>${esc(tr('Tidligere mens'))}</h2><div class="list">${list.slice(0, 8).map((x) => `<div class="item"><div><div class="t">${esc(shortDate(x.start, { day: 'numeric', month: 'long', year: 'numeric' }))}</div>
        <div class="s">${x.end ? `${PC.daysBetween(x.start, x.end) + 1} ${esc(tr('dager'))}` : esc(tr('Pågår eller ikke avsluttet'))}</div></div>
        <button class="btn small ghost" data-action="cycle-del" data-id="${esc(x.start)}" aria-label="Slett">✕</button></div>`).join('')}</div>` : ''}
      <div class="list" style="margin-top:18px">
        <button class="setting" data-open-sheet="cycle-setup"><span>Endre syklusoppsett</span><span>›</span></button>
        <label class="setting"><span>Del syklusen med treneren min</span><input type="checkbox" class="switch" data-cycle-share ${state.athlete.cycleShare ? 'checked' : ''}></label>
        <button class="setting" data-action="cycle-off" style="color:var(--red)"><span>Slå av syklusoppfølging</span><span></span></button></div>
      <p class="muted small" style="margin-top:12px">${state.athlete.cycleShare ? 'Treneren din ser fase, syklusdag og når neste mens kommer. Symptomer og logg deles ikke.' : 'Syklusen deles ikke med trenere.'} Appen er ikke prevensjon og ikke et medisinsk verktøy.</p>`;
  }

  // Logger blødning for en dag. Første blødning som ikke hører til en logget mens, starter en ny.
  function cycleSetFlow(d, flow) {
    state.cycleLog = Object.assign({}, state.cycleLog);
    const L = Object.assign({ flow: 0, sym: [] }, state.cycleLog[d]);
    L.flow = flow;
    state.cycleLog[d] = L;
    const own = mensFor(d);
    if (flow >= 2 || (flow === 1 && own)) {
      state.periods = (state.periods || []).map((p) => (p === own ? Object.assign({}, p) : p));
      const near = own ? state.periods.find((p) => p.start === own.start) : null;
      // Lang mens (opptil 99 dager): blødning dagen etter forrige blødningsdag forlenger den samme mensen.
      if (near) { if ((near.end && near.end < d) || (!near.end && PC.daysBetween(near.start, d) >= mensWin())) near.end = d; }
      else {
        const after = state.periods.find((p) => PC.daysBetween(d, p.start) > 0 && PC.daysBetween(d, p.start) <= 3);
        if (after) after.start = d; else if (flow >= 2 && !state.periods.some((p) => Math.abs(PC.daysBetween(p.start, d)) < 10)) state.periods.push({ start: d });
      }
    }
    touch();
  }

  // ---------- Klokker og pulsmålere ----------
  // Appen leser fra samlepunktene på telefonen (Apple Helse på iPhone, Health Connect på Android), fra Strava og direkte fra Whoop.
  // Nesten alle klokker deler med minst ett av dem. Ruten under er den sikreste per merke og plattform:
  // 'hub' = slå på deling til Apple Helse / Health Connect i klokkens app, 'strava' = del økter til Strava, 'whoop' = direkte.
  const DEVICES = [
    ['apple', 'Apple Watch', 'Helse', 'hub', null],
    ['garmin', 'Garmin', 'Garmin Connect', 'hub', 'hub'],
    ['polar', 'Polar', 'Polar Flow', 'hub', 'hub'],
    ['samsung', 'Samsung Galaxy Watch', 'Samsung Health', 'strava', 'hub'],
    ['huawei', 'Huawei', 'Huawei Helse', 'hub', 'strava'],
    ['fitbit', 'Fitbit og Pixel Watch', 'Fitbit', 'strava', 'hub'],
    ['suunto', 'Suunto', 'Suunto', 'hub', 'strava'],
    ['coros', 'Coros', 'Coros', 'hub', 'strava'],
    ['oura', 'Oura', 'Oura', 'hub', 'hub'],
    ['amazfit', 'Amazfit og Xiaomi', 'Zepp eller Mi Fitness', 'hub', 'strava'],
    ['wahoo', 'Wahoo', 'Wahoo', 'strava', 'strava'],
    ['whoop', 'Whoop', 'Whoop', 'whoop', 'whoop'],
    ['strap', 'Pulsbelte', '', 'hub', 'hub'],
    ['other', 'Annen klokke', '', 'hub', 'hub'],
  ];
  // iPhone eller Android: i mobilappen vet vi det, på nettet gjetter vi ut fra nettleseren.
  let devPlat = null; // valgt på nettet (iPhone/Android-bryteren i veiviseren)
  function devPlatform() {
    if (isNative()) return Health.ios() ? 'ios' : 'android';
    if (devPlat) return devPlat;
    return /iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent || '') ? 'ios' : 'android';
  }
  function devicesHtml() {
    return `<h2 style="margin-top:4px">${esc(tr('Klokke eller pulsmåler'))}</h2>
      <p class="muted small" style="margin:-4px 2px 10px">${esc(tr('Appen virker med alle klokker og pulsmålere. Velg din, så viser vi hvordan.'))}</p>
      <div class="dev-grid">${DEVICES.map(([k, label]) => `<button type="button" class="dev-btn" data-open-sheet="device" data-id="${k}"><span>${esc(tr(label))}</span><span class="chev" aria-hidden="true">›</span></button>`).join('')}</div>`;
  }
  // Knappen som faktisk kobler til, eller en tydelig grunn til at den ikke kan brukes her.
  function devAction(route) {
    if (!token) return `<p class="muted small">${esc(tr('Logg inn for å koble til.'))}</p>`;
    if (route === 'hub') {
      if (Health.enabled()) return `<p class="dev-ok">✓ ${esc(tr('Tilkoblet'))}: ${esc(Health.name())}</p><button class="btn block ghost" data-action="health-refresh">${esc(tr('Hent på nytt'))}</button>`;
      if (Health.supported()) return `<button class="btn block" data-action="health-connect">${esc(tr('Koble til'))} ${esc(Health.name())}</button>`;
      return `<div class="dev-note"><b>${esc(tr('Gjøres i mobilappen'))}</b><p>${esc(tr(devPlatform() === 'ios'
        ? 'Apple Helse kan bare leses av appen på iPhone, ikke fra nettleseren. Åpne Tenata-appen på telefonen og koble til der.'
        : 'Health Connect kan bare leses av appen på Android, ikke fra nettleseren. Åpne Tenata-appen på telefonen og koble til der.'))}</p></div>`;
    }
    const p = route === 'whoop' ? 'whoop' : 'strava';
    const x = (Connect.status || {})[p] || {};
    if (x.connected) return `<p class="dev-ok">✓ ${esc(tr('Tilkoblet'))}: ${p === 'whoop' ? 'Whoop' : 'Strava'}</p>`;
    if (x.configured === false) return `<div class="dev-note"><p>${esc(tr(p === 'whoop' ? 'Whoop er ikke satt opp på serveren ennå.' : 'Strava er ikke satt opp på serveren ennå.'))}</p></div>`;
    return `<button class="btn block" data-action="connect-start" data-id="${p}">${esc(tr('Koble til'))} ${p === 'whoop' ? 'Whoop' : 'Strava'}</button>`;
  }
  function deviceSheet(id) {
    const d = DEVICES.find((x) => x[0] === id) || DEVICES[DEVICES.length - 1];
    const [k, label, app] = d;
    const plat = devPlatform();
    const route = plat === 'ios' ? d[3] : d[4];
    const hub = plat === 'ios' ? 'Apple Helse' : 'Health Connect';
    const ol = (items) => `<ol class="dev-steps">${items.map((t) => `<li>${t}</li>`).join('')}</ol>`;
    const T = (t) => esc(tr(t));
    // I mobilappen vet vi plattformen; på nettet kan man velge selv.
    let body = isNative() ? '' : `<div class="seg dev-plat">${['ios', 'android'].map((x) => `<button type="button" data-action="dev-plat" data-id="${x}" data-dev="${k}" aria-pressed="${x === plat}">${x === 'ios' ? 'iPhone' : 'Android'}</button>`).join('')}</div>`;
    if (!route) {
      body += `<div class="dev-note"><p>${T('Apple Watch virker bare sammen med iPhone. Bruker du Android, velg klokken du har nå.')}</p></div>`;
      return { title: label, body };
    }
    if (k === 'strap') body += `<p>${T('Et pulsbelte, som Polar H10, Garmin HRM eller Wahoo TICKR, lagrer ikke data selv. Koble beltet til klokken eller treningsappen du bruker under økta. Da kommer pulsen med økta derfra.')}</p>`;
    if (k === 'other') body += `<p>${T('Nesten alle klokker deler data med Apple Helse på iPhone, Health Connect på Android eller Strava. Slå på deling i klokkens egen app.')}</p>`;
    const appName = app ? `<b>${esc(tr(app))}</b>` : T('klokkens app');
    if (route === 'hub') {
      body += ol([
        k === 'apple' ? T('Apple Watch lagrer alt i Helse-appen automatisk. Du trenger ikke gjøre noe der.')
          : `${T('Åpne')} ${appName}. ${T('Gå til innstillinger og slå på deling til')} <b>${hub}</b>.`,
        `${T('Trykk på knappen under og tillat at appen leser søvn, HRV, hvilepuls og økter.')}`,
        T('Ferdig. Nye data hentes automatisk når du åpner appen.'),
      ]);
      if (k === 'garmin' && plat === 'android') body += `<p class="muted small">${T('Deling til Health Connect krever Android 14 eller nyere. Ser du ikke valget i Garmin Connect, bruk Strava.')}</p>`;
      body += devAction('hub');
      if (k !== 'apple') body += `<p class="muted small dev-alt">${T('Vil du bare ha øktene? Strava virker også, også på nettet.')}</p>${devAction('strava')}`;
    } else if (route === 'strava') {
      body += ol([
        `${T('Åpne')} ${appName} ${T('og koble til Strava. Det ligger ofte under «Partnere» eller «Tilkoblede apper».')}`,
        T('Trykk på knappen under og logg inn på Strava.'),
        T('Ferdig. Øktene dine kommer inn med tid, distanse og puls.'),
      ]);
      body += devAction('strava');
      body += `<p class="muted small dev-alt">${T('Strava gir økter, men ikke søvn og HRV. Logg søvnen i innsjekken.')}</p>`;
    } else {
      body += ol([T('Trykk på knappen under og logg inn på Whoop.'), T('Ferdig. Søvn, HRV, hvilepuls og økter hentes automatisk.')]);
      body += devAction('whoop');
    }
    return { title: label, body };
  }

  function sourcesHtml() {
    const st = Connect.status || {};
    const row = (name, desc, right) => `<div class="item src-row"><div style="flex:1;min-width:0"><div class="t">${srcDot(name)}${esc(name)}</div><div class="s">${esc(tr(desc))}</div></div>${right}</div>`;
    const prov = (p, desc) => {
      const x = st[p] || {};
      const right = !token ? `<span class="pill">${esc(tr('Logg inn'))}</span>`
        : x.connected ? `<button class="btn small ghost" data-action="connect-stop" data-id="${p}">${x.broken ? 'Koble til på nytt' : 'Koble fra'}</button>`
        : x.configured === false ? `<span class="pill warn">${esc(tr('Ikke satt opp'))}</span>`
        : `<button class="btn small" data-action="connect-start" data-id="${p}">Koble til</button>`;
      const err = Connect.data && Connect.data[p] && Connect.data[p].error;
      return row(x.label || (p === 'whoop' ? 'Whoop' : 'Strava'), err || (x.broken ? 'Tilgangen er trukket tilbake. Koble til på nytt.' : desc), right);
    };
    return `<div class="list">
      ${Health.supported()
        ? row(Health.name(), 'Søvn, HRV, hvilepuls, oksygenmetning, skritt og økter fra telefonen og klokken.', Health.enabled() ? `<button class="btn small ghost" data-sub="helse">${esc(tr('Innstillinger'))}</button>` : `<button class="btn small" data-action="health-connect">Koble til</button>`)
        : row(devPlatform() === 'ios' ? 'Apple Helse' : 'Health Connect', 'Apple Helse og Health Connect kobles til i mobilappen.', `<button class="btn small ghost" data-open-sheet="device" data-id="${devPlatform() === 'ios' ? 'apple' : 'other'}">${esc(tr('Slik gjør du'))}</button>`)}
      ${prov('whoop', 'Søvn med søvnfaser, HRV, hvilepuls, oksygenmetning, hudtemperatur og økter. Ikke Whoop sine egne poeng (strain og recovery).')}
      ${prov('strava', 'Økter med type, tid, distanse, høydemeter og puls.')}
      ${state.athlete.sex === 'kvinne' ? row(menoOn() ? 'Overgangsalder' : 'Syklus', menoOn() ? 'Råd, symptomer og tips etter alder.' : cycleOn() ? 'Fase, prognose, symptomer og råd.' : 'Følg syklusen sammen med treningen.', cycleOn() ? `<button class="btn small ghost" data-sub="syklus">${esc(tr('Åpne'))}</button>` : `<button class="btn small" data-open-sheet="cycle-setup">${esc(tr('Sett opp'))}</button>`) : ''}
    </div>`;
  }

  function whoopTable(W) {
    const nights = (W.sleep || []).slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 7);
    if (!nights.length) return '';
    const rec = new Map((W.recovery || []).map((r) => [r.date, r]));
    const t = (h) => (h == null ? '–' : `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`);
    return `<h2>Søvn og restitusjon</h2><div class="card dtable-wrap"><table class="dtable">
      <thead><tr><th>${esc(tr('Natt'))}</th><th>${esc(tr('Søvn'))}</th><th>${esc(tr('Dyp'))}</th><th>REM</th><th>HRV</th><th>${esc(tr('Puls'))}</th><th>SpO₂</th><th>°C</th></tr></thead>
      <tbody>${nights.map((n) => { const r = rec.get(n.date) || {}; return `<tr><td>${esc(shortDate(n.date, { weekday: 'short', day: 'numeric' }))}</td><td>${t(n.hours)}</td><td>${t(n.deep)}</td><td>${t(n.rem)}</td>
        <td>${r.hrv ?? '–'}</td><td>${r.rhr ?? '–'}</td><td>${r.spo2 != null ? fmt(r.spo2, 1) : '–'}</td><td>${r.skinTemp != null ? fmt(r.skinTemp, 1) : '–'}</td></tr>`; }).join('')}</tbody></table>
      <p class="muted small" style="margin:8px 2px 0">${esc(tr('Fra Whoop. Puls er hvilepuls, °C er hudtemperatur under søvn.'))}</p></div>`;
  }

  function workoutsList() {
    const list = PC.connectWorkouts(connectSrc()).slice(0, 10);
    if (!list.length) return '';
    const used = new Set(state.sessions.map((x) => x.healthId).filter(Boolean));
    return `<h2>Økter</h2><div class="list">${list.map((w) => `<div class="item">
      <div style="flex:1;min-width:0"><div class="t">${srcDot(w.source)}${esc(tr(w.type))}${w.name ? ` <span class="muted">· ${esc(w.name)}</span>` : ''}</div>
        <div class="s">${esc(shortDate(w.date, { weekday: 'short', day: 'numeric', month: 'short' }))} · ${w.minutes} min${w.km ? ' · ' + fmt(w.km, 1) + ' km' : ''}${w.elev ? ' · ' + w.elev + ' hm' : ''}${w.avgHr ? ' · ' + w.avgHr + ' bpm' : ''}</div></div>
      ${used.has(w.id) ? `<span class="pill">${esc(tr('I loggen'))}</span>` : `<button class="btn small" data-action="health-use" data-id="${esc(w.id)}">Legg til</button>`}</div>`).join('')}</div>`;
  }

  function viewKoble() {
    if (!Connect.status && token && !Connect.loading) Connect.load().then(render);
    const M = PC.connectMetrics(connectSrc(), today());
    const chosen = chosenMetrics();
    const all = Object.keys(PC.METRICS).filter((k) => (cycleOn() && !menoOn()) || (k !== 'cycle' && k !== 'nextPeriod'));
    const W = Connect.get('whoop');
    return `${subHead('Koble til')}
      <p class="muted small" style="margin:-6px 2px 14px">${esc(tr('Data fra appene du bruker, vist sammen med din egen trening. Bare tall som er nyttige for treningen hentes.'))}</p>
      ${devicesHtml()}
      <h2>${esc(tr('Tilkoblinger'))}</h2>
      ${sourcesHtml()}
      <h2>På hjemskjermen</h2>
      <p class="muted small" style="margin:-4px 2px 10px">${esc(tr('Velg fem tall.'))} <b id="mcount">${chosen.length}/5</b></p>
      <div class="chips mchips">${all.map((k) => { const on = chosen.includes(k); return `<button type="button" class="chip" data-action="metric-toggle" data-id="${k}" aria-pressed="${on}" ${!on && chosen.length >= 5 ? 'disabled' : ''}>${esc(PC.METRICS[k].label)}${M[k] ? '' : ' <span class="muted">·</span>'}</button>`; }).join('')}</div>
      <div class="cc-grid cc-big">${chosen.map((k, i) => metricTile(k, M[k], i)).join('')}</div>
      ${W ? whoopTable(W) : ''}
      ${workoutsList()}
      <p class="muted small" style="margin-top:16px">${esc(tr('Tilgangen til Whoop og Strava lagres bare på serveren og kan trekkes tilbake her. Dataene vises ikke for følgere og brukes aldri til reklame.'))}</p>`;
  }

  // ---------- Øvelser i planen ----------
  // Biblioteket (exercises.js) og 3D-visningen (three.js + ex3d.js + modell) lastes først når de trengs.
  const scriptCache = {};
  function loadScript(src) {
    if (!scriptCache[src]) scriptCache[src] = new Promise((ok, fail) => {
      const sc = document.createElement('script');
      sc.src = src; sc.onload = ok; sc.onerror = () => { delete scriptCache[src]; fail(new Error('Fikk ikke lastet ' + src)); };
      document.head.appendChild(sc);
    });
    return scriptCache[src];
  }
  // Utkast: det man har fylt ut i planskjemaet eller loggen lagres på enheten mens man skriver,
  // så det ikke forsvinner om man lukker arket eller appen. Neste gang spør vi: fortsett eller forkast.
  const Drafts = {
    t: null, base: null, key: null, resuming: false,
    k(name) { return 'pc.draft.' + (me ? me.id : 'local') + '.' + name; },
    get(name) { try { return JSON.parse(localStorage.getItem(this.k(name)) || 'null'); } catch (e) { return null; } },
    put(name, v) { try { localStorage.setItem(this.k(name), JSON.stringify(Object.assign(v, { at: Date.now() }))); } catch (e) { /* fullt */ } },
    drop(name) { clearTimeout(this.t); this.t = null; if (name) localStorage.removeItem(this.k(name)); },
    fields(form) {
      const o = {};
      if (!form) return o;
      for (const el of form.elements) {
        if (!el.name || el.name === 'id' || el.type === 'hidden' || el.type === 'submit' || el.type === 'button') continue;
        if ((el.type === 'radio' || el.type === 'checkbox') && !el.checked) continue;
        o[el.name] = el.value;
      }
      return o;
    },
    fill(form, f) {
      if (!form || !f) return;
      for (const [n, v] of Object.entries(f)) {
        const el = form.elements[n]; if (!el) continue;
        if (el instanceof RadioNodeList || (el.length && !el.tagName)) { for (const r of el) if (r.value === v) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); } }
        else if (el.type === 'checkbox' || el.type === 'radio') { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
        else el.value = v;
      }
      const d = form.querySelector('.pf-more'); if (d && f.details) d.open = true;
    },
    // Planskjemaet
    planSnap() { const f = $('form[data-form="plan"]'); return f ? JSON.stringify({ fields: this.fields(f), ex: Ex.draft }) : null; },
    planLater() {
      if (!this.key || !$('form[data-form="plan"]')) return;
      clearTimeout(this.t);
      this.t = setTimeout(() => {
        const snap = this.planSnap(); if (!snap || snap === this.base) return;
        const v = JSON.parse(snap); v.title = v.fields.title || '';
        this.put(this.key, v);
      }, 350);
    },
    // Loggen
    sessLater() {
      clearTimeout(this.t);
      this.t = setTimeout(() => {
        const f = $('form[data-form="session"]'); if (!f || !sessDraft) return;
        sessFresh = false;
        this.put('session', { sess: sessDraft, fields: this.fields(f), title: SESSION_TYPES[sessDraft.type] || sessDraft.type || '' });
      }, 350);
    },
    bar(name, d) {
      return `<div class="draft-bar" data-draft-name="${esc(name)}"><span class="draft-ic">${glyph('note')}</span>
        <span class="draft-t"><b>${esc(tr('Du har et utkast'))}</b><small>${esc(d.title || tr('Uten tittel'))} · ${esc(agoShort(d.at))}</small></span>
        <button type="button" class="draft-go" data-draft="resume">${esc(tr('Fortsett'))}</button>
        <button type="button" class="draft-x" data-draft="discard">${esc(tr('Forkast'))}</button></div>`;
    },
  };
  let sessFresh = false;
  const Ex = {
    draft: [],          // øvelsene i skjemaet som er åpent
    open: -1,           // raden som redigeres
    q: '', cat: '', into: -1, sort: false, added: 0,
    lib() { return window.PCExercises || null; },
    load() { return loadScript('exercises.js'); },
    async load3d() { await this.load(); await loadScript('vendor/three/three.pc.min.js'); await loadScript('ex3d.js'); },
    name(x) { const L = this.lib(); if (x.ex && L && L.byId[x.ex]) return L.name(L.byId[x.ex], LANG); return x.name || ''; },
    mine() { try { return JSON.parse(localStorage.getItem('pc.myex') || '[]'); } catch (e) { return []; } },
    saveMine(x) {
      const list = this.mine().filter((y) => y.name !== x.name);
      list.unshift({ name: x.name, p: x.p, cue: x.cue || '' });
      try { localStorage.setItem('pc.myex', JSON.stringify(list.slice(0, 60))); } catch (e) { /* */ }
    },
    fromLib(id) {
      const L = this.lib(); const e = L.byId[id]; const d = e.dose || {};
      return { ex: e.id, name: e.names[0], p: e.p, eq: e.eq || '', sets: d.sets || null, reps: d.reps != null ? String(d.reps) : (d.secs ? d.secs + ' s' : ''),
        load: '', rest: d.reps || d.secs ? 90 : null, tempo: '', work: d.work || null, workRest: d.rest != null && d.work ? d.rest : null,
        rounds: d.rounds || null, minutes: d.minutes || null, note: '', cue: '' };
    },
  };
  const secTxt = (v) => (v == null || v === '' ? '' : v >= 60 && v % 60 === 0 ? `${v / 60} min` : v >= 60 ? `${Math.floor(v / 60)}:${String(v % 60).padStart(2, '0')} min` : `${v} s`);
  function exDose(x) {
    const parts = [];
    if (x.work) parts.push(`${x.sets && x.sets > 1 ? x.sets + ' × ' : ''}${x.rounds || 1} × ${secTxt(x.work)}${x.workRest ? ' / ' + secTxt(x.workRest) + ' pause' : ''}`);
    else if (x.minutes) parts.push(`${x.minutes} min`);
    else if (x.sets || x.reps) parts.push(`${x.sets || 1} × ${x.reps || '–'}`);
    if (x.load) parts.push(x.load);
    if (x.rpe != null && x.rpe !== '') parts.push(`RPE ${x.rpe}`);
    if (!x.work && x.rest) parts.push(`${secTxt(x.rest)} pause`);
    if (x.tempo) parts.push(`tempo ${x.tempo}`);
    return parts.join(' · ');
  }
  // RPE (Borg CR-10) for styrke: hvor mange repetisjoner man har igjen (RIR). For kondisjon: hvor hardt det kjennes.
  function rpeText(r) {
    if (r == null || r === '' || Number(r) === 0) return 'Ikke satt. Dra for å velge innsats.';
    r = Number(r);
    if (r >= 10) return 'RPE 10: maks, ingen repetisjoner igjen';
    if (r >= 9) return 'RPE 9: veldig hardt, 1 repetisjon igjen';
    if (r >= 8) return 'RPE 8: hardt, 2 repetisjoner igjen';
    if (r >= 7) return 'RPE 7: ganske hardt, 3 repetisjoner igjen';
    if (r >= 5) return `RPE ${r}: moderat, kan snakke i korte setninger`;
    if (r >= 3) return `RPE ${r}: lett, kan prate uanstrengt`;
    return `RPE ${r}: veldig lett`;
  }
  // Deler av økta: overskrifter i øvelseslista. Øvelsene under hører til delen til neste overskrift.
  // Del = oppvarming/hoveddel/avslutning. Gruppe = øvelser som gjøres sammen i runder (A1, A2 …).
  const EX_BLOCKS = {
    oppvarming: { label: 'Oppvarming', c: '#e0a526', hint: 'Gjør øvelsene i rekkefølge, rolig opp i fart' },
    hoveddel: { label: 'Hoveddel', c: 'var(--accent)', hint: 'Det viktigste i økta' },
    supersett: { label: 'Supersett', c: '#3fa66b', group: true, rounds: 3, rest: 90, hint: 'To øvelser rett etter hverandre, så pause' },
    sirkel: { label: 'Sirkeltrening', c: '#2f9fc2', group: true, rounds: 3, rest: 60, hint: 'Alle øvelsene etter hverandre, pause etter hver runde' },
    power: { label: 'Power circuit', c: '#e5484d', group: true, rounds: 4, rest: 120, hint: 'Eksplosivt og med full innsats, god pause mellom rundene' },
    amrap: { label: 'AMRAP', c: '#8e6bd6', group: true, minutes: 12, hint: 'Så mange runder som mulig på tiden' },
    emom: { label: 'EMOM', c: '#d46aa5', group: true, minutes: 10, hint: 'Start en ny runde hvert minutt' },
    avslutning: { label: 'Avslutning', c: 'var(--indigo)', hint: 'Nedtrapping og tøying' },
  };
  const exBlk = (x) => EX_BLOCKS[x.sec] || EX_BLOCKS.hoveddel;
  function exBlkMeta(x) {
    const parts = [];
    if (x.minutes) parts.push(`${x.minutes} min`);
    if (x.rounds) parts.push(`${x.rounds} ${x.rounds === 1 ? 'runde' : 'runder'}`);
    if (x.rest) parts.push(`${secTxt(x.rest)} pause ${exBlk(x).group ? 'etter runden' : ''}`.trim());
    return parts.join(' · ');
  }
  const exCount = (list) => (list || []).filter((e) => e && !e.sec).length;
  // Slutten av delen som starter på h (der neste del begynner).
  function exBlkEnd(list, h) { let j = h + 1; while (j < list.length && !list[j].sec) j++; return j; }
  function exNewBlock(sec) { const b = EX_BLOCKS[sec]; return { sec, title: '', rounds: b.rounds || null, rest: b.rest || null, minutes: b.minutes || null }; }
  function exBlockHead(x, i, editable) {
    const b = exBlk(x);
    const meta = exBlkMeta(x);
    const open = editable && Ex.open === i;
    const f = (k, label, extra) => `<label class="field"><span>${esc(label)}</span><input type="number" inputmode="numeric" data-ex-f="${k}" value="${esc(x[k] == null ? '' : x[k])}" ${extra}></label>`;
    return `<div class="exhd${open ? ' open' : ''}">
      <${editable ? `button type="button" data-ex-edit="${i}"` : 'div'} class="exhd-main">
        ${x.title ? `<span class="exhd-tag">${esc(b.label)}</span>` : ''}
        <span class="exhd-t"><b>${esc(x.title || b.label)}</b><small>${esc(meta || b.hint)}</small></span>
        ${editable ? `<span class="exhd-ed">${open ? '✓' : '✎'}</span>` : ''}</${editable ? 'button' : 'div'}>
      ${open ? `<div class="exedit">
        <label class="field"><span>${esc(tr('Navn på delen (valgfritt)'))}</span><input type="text" data-ex-f="title" maxlength="40" value="${esc(x.title || '')}" placeholder="${esc(b.label)}"></label>
        <div class="grid3">${b.minutes || x.sec === 'amrap' || x.sec === 'emom' ? f('minutes', 'Minutter', 'min="1" max="120"') : f('rounds', 'Runder', 'min="1" max="50"')}
          ${x.sec === 'amrap' || x.sec === 'emom' ? '' : f('rest', b.group ? 'Pause etter runden (s)' : 'Pause (s)', 'min="0" max="900"')}
          ${b.group || x.sec === 'amrap' || x.sec === 'emom' ? '' : f('minutes', 'Minutter', 'min="0" max="120"')}</div>
        <div class="row exbtns"><button type="button" class="btn small ghost" data-ex-move="-1" data-i="${i}" ${i ? '' : 'disabled'}>↑</button>
          <button type="button" class="btn small ghost" data-ex-move="1" data-i="${i}" ${i < Ex.draft.length - 1 ? '' : 'disabled'}>↓</button>
          <button type="button" class="btn small ghost danger-t" data-ex-del="${i}">${esc(tr('Fjern delen'))}</button></div></div>` : ''}
    </div>`;
  }
  // Valg for å dele opp økta, under lista.
  function exBlockAdd() {
    const has = Ex.draft.some((e) => e.sec);
    return `<div class="exba">
      ${has ? '' : `<button type="button" class="exba-std" data-ex-std>${glyph('week')}<span><b>${esc(tr('Del opp økten'))}</b><small>${esc(tr('Oppvarming, hoveddel og avslutning'))}</small></span></button>`}
      <div class="exba-chips">${Object.entries(EX_BLOCKS).map(([k, b]) => `<button type="button" class="exba-c" data-ex-blk="${k}" style="--bc:${b.c}">+ ${esc(b.label)}</button>`).join('')}</div></div>`;
  }
  // Lite piktogram av mønsteret når 3D ikke er lastet: kategori-farge og forbokstav.
  // Rediger: flat liste der hver rad kan dras i håndtaket (≡) eller fjernes.
  function exSortRows(list) {
    return `<div class="exs">${list.map((x, i) => x.sec
      ? `<div class="exs-r hd" data-i="${i}" style="--bc:${exBlk(x).c}"><button type="button" class="exs-del" data-ex-del="${i}" aria-label="${esc(tr('Fjern'))}">−</button><span class="exs-t"><b>${esc(x.title || exBlk(x).label)}</b></span><span class="exs-h" data-ex-drag aria-label="${esc(tr('Dra for å flytte'))}">≡</span></div>`
      : `<div class="exs-r" data-i="${i}"><button type="button" class="exs-del" data-ex-del="${i}" aria-label="${esc(tr('Fjern'))}">−</button><span class="exs-t"><b>${esc(Ex.name(x))}</b><small>${esc(exDose(x))}</small></span><span class="exs-h" data-ex-drag aria-label="${esc(tr('Dra for å flytte'))}">≡</span></div>`).join('')}</div>
      <p class="muted small exs-tip">${esc(tr('Dra i ≡ for å flytte. Øvelsene hører til delen over seg.'))}</p>`;
  }
  function exRows(list, editable) {
    if (editable && Ex.sort && list.length) return exSortRows(list);
    if (!list.length) return editable ? '<p class="muted small" style="margin:4px 2px 10px">Ingen øvelser ennå. Legg til fra banken eller lag din egen, og del gjerne opp økten.</p>' : '';
    const out = [];
    let blk = null, letter = 0, n = 0, inBlk = false;
    list.forEach((x, i) => {
      if (x.sec) {
        if (inBlk) out.push('</div></div>');
        blk = exBlk(x); n = 0;
        if (blk.group) letter++;
        out.push(`<div class="exblk${blk.group ? ' grp' : ''}" style="--bc:${blk.c}">${exBlockHead(x, i, editable)}<div class="exblk-l">`);
        inBlk = true;
        if (editable && exBlkEnd(list, i) === i + 1) out.push(`<p class="exblk-empty">${esc(tr('Ingen øvelser i denne delen ennå.'))}</p>`);
        if (editable) out.push(`<!--add:${i}-->`);
        return;
      }
      n++;
      const label = blk && blk.group ? String.fromCharCode(64 + Math.min(26, letter)) + n : (blk ? n : i + 1);
      out.push(`<div class="exrow${editable && Ex.open === i ? ' open' : ''}">
      <button type="button" class="exmain" ${editable ? `data-ex-edit="${i}"` : `data-ex-view="${i}"`}>
        <span class="exn">${label}</span>
        <span class="ext"><b>${esc(Ex.name(x))}</b><small>${esc(exDose(x))}</small></span>
        ${editable ? `<span class="exchev">${Ex.open === i ? '⌃' : '⌄'}</span>` : `<span class="explay" data-ex-view="${i}" aria-label="Vis øvelsen">${glyph('play')}</span>`}</button>
      ${editable && Ex.open === i ? exEditor(x, i) : ''}</div>`);
    });
    if (inBlk) out.push('</div></div>');
    // «+ Øvelse» nederst i hver del
    let html = out.join('');
    if (editable) html = html.replace(/<!--add:(\d+)-->([\s\S]*?)(<\/div><\/div>)/g, (m, h, body, end) => `${body}<button type="button" class="exblk-add${Ex.into === Number(h) && Ex.picking ? ' on' : ''}" data-ex-into="${h}">+ ${esc(tr('Øvelse i denne delen'))}</button>${end}`);
    return `<div class="exlist${editable ? ' dense' : ''}">${html}</div>`;
  }
  function exEditor(x, i) {
    const L = Ex.lib();
    const isInt = !!x.work;
    const custom = !x.ex;
    const pat = L ? L.patternList().map((p) => `<option value="${p}" ${p === x.p ? 'selected' : ''}>${esc(p)}</option>`).join('') : '';
    const f = (k, label, type, extra) => `<label class="field"><span>${esc(label)}</span><input type="${type}" data-ex-f="${k}" value="${esc(x[k] == null ? '' : x[k])}" ${extra || ''}></label>`;
    return `<div class="exedit">
      ${custom ? `${f('name', 'Navn', 'text', 'maxlength="80" placeholder="f.eks. Sandsekk, 3 min"')}
        <label class="field"><span>Animasjon (bevegelsesmønster)</span><select data-ex-f="p">${pat}</select></label>` : ''}
      <div class="seg seg2 exmode"><button type="button" data-ex-mode="sett" aria-pressed="${!isInt}">Sett og reps</button><button type="button" data-ex-mode="int" aria-pressed="${isInt}">Intervall</button></div>
      ${isInt ? `<div class="grid3">${f('rounds', 'Drag', 'number', 'min="1" max="100" inputmode="numeric"')}${f('work', 'Arbeid (s)', 'number', 'min="1" max="3600" inputmode="numeric"')}${f('workRest', 'Pause (s)', 'number', 'min="0" max="3600" inputmode="numeric"')}</div>
        <div class="grid3">${f('sets', 'Serier', 'number', 'min="1" max="20" inputmode="numeric"')}${f('load', 'Intensitet', 'text', 'maxlength="30" placeholder="90 % makspuls"')}${f('tempo', 'Fart/watt', 'text', 'maxlength="12"')}</div>`
      : `<div class="grid3">${f('sets', 'Sett', 'number', 'min="1" max="20" inputmode="numeric"')}${f('reps', 'Reps', 'text', 'maxlength="20" placeholder="8–10"')}${f('load', 'Belastning', 'text', 'maxlength="30" placeholder="60 kg / RPE 8"')}</div>
        <div class="grid3">${f('rest', 'Pause (s)', 'number', 'min="0" max="900" inputmode="numeric"')}${f('tempo', 'Tempo', 'text', 'maxlength="12" placeholder="3-1-1"')}${f('minutes', 'Minutter', 'number', 'min="0" max="600" inputmode="numeric"')}</div>`}
      <label class="field"><span>RPE, innsats (1–10)</span><input type="range" min="0" max="10" step="1" data-ex-f="rpe" value="${x.rpe == null ? 0 : x.rpe}"><small class="exrpe">${esc(rpeText(x.rpe))}</small></label>
      <label class="field"><span>Instruksjon</span><textarea data-ex-f="cue" rows="2" maxlength="600" placeholder="${esc(custom ? 'Hvordan øvelsen gjøres' : 'Egne punkter i tillegg til standardinstruksjonen')}">${esc(x.cue || '')}</textarea></label>
      ${f('note', 'Notat', 'text', 'maxlength="300" placeholder="f.eks. øk vekten hvis lett"')}
      <div class="row exbtns"><button type="button" class="btn small ghost" data-ex-move="-1" data-i="${i}" ${i ? '' : 'disabled'}>↑</button>
        <button type="button" class="btn small ghost" data-ex-move="1" data-i="${i}" ${i < Ex.draft.length - 1 ? '' : 'disabled'}>↓</button>
        <button type="button" class="btn small ghost" data-ex-view="${i}">Vis øvelsen</button>
        <button type="button" class="btn small ghost danger-t" data-ex-del="${i}">Fjern</button></div></div>`;
  }
  function exPicker() {
    const L = Ex.lib();
    if (!L) return '<p class="muted small">Laster øvelsesbanken…</p>';
    const res = L.search(Ex.q, Ex.cat, LANG).slice(0, 120);
    const mine = Ex.mine().filter((m) => !Ex.q || m.name.toLowerCase().includes(Ex.q.toLowerCase()));
    const into = Ex.into >= 0 && Ex.draft[Ex.into] && Ex.draft[Ex.into].sec ? Ex.draft[Ex.into] : null;
    return `<div class="expick">
      ${into ? `<p class="expick-into" style="--bc:${exBlk(into).c}">${esc(tr('Legger til i'))} <b>${esc(into.title || exBlk(into).label)}</b></p>` : ''}
      <div class="exq-w"><input type="search" class="exq" data-ex-q placeholder="Søk i ${L.list.length} øvelser, intervaller og teknikker" value="${esc(Ex.q)}" autocomplete="off">
        <button type="button" class="exq-x" data-ex-qclear aria-label="Tøm søket" ${Ex.q ? '' : 'hidden'}>✕</button></div>
      ${aiButton('exercise')}<div id="ai-exercise">${aiResultHtml('exercise')}</div>
      <div class="chips excats"><button type="button" class="chip${Ex.cat ? '' : ' on'}" data-ex-cat="">Alle</button>${L.cats.map((c) => `<button type="button" class="chip${Ex.cat === c[0] ? ' on' : ''}" data-ex-cat="${c[0]}">${esc(c[1 + Math.max(0, L.langs.indexOf(LANG))])}</button>`).join('')}</div>
      <div class="exres">${!Ex.cat && mine.length ? mine.slice(0, 8).map((m, i) => `<button type="button" class="exhit" data-ex-mine="${i}"><b>${esc(m.name)}</b><small>Egen øvelse</small><span>+</span></button>`).join('') : ''}
        ${res.map((e, i) => `<div class="exhit-w"><button type="button" class="exhit" data-ex-add="${esc(e.id)}"><b>${esc(L.name(e, LANG))}</b><small>${esc(exDose(Ex.fromLib(e.id)))}</small><span>+</span></button><button type="button" class="exhit-v" data-ex-peek="${i}" aria-label="${esc(tr('Se øvelsen'))}">${glyph('eye')}</button></div>`).join('') || '<p class="muted small">Ingen treff. Lag en egen øvelse.</p>'}</div>
      <button type="button" class="btn small ghost block" data-ex-custom>+ Lag egen øvelse eller oppgave</button></div>`;
  }
  // Øvelsesbanken åpnes som eget lag over skjemaet, med søket låst øverst.
  function exPickLayer() {
    let root = $('#exp-root');
    if (!Ex.picking) { if (root) root.innerHTML = ''; return; }
    if (!root) { root = document.createElement('div'); root.id = 'exp-root'; document.body.appendChild(root); }
    const into = Ex.into >= 0 && Ex.draft[Ex.into] && Ex.draft[Ex.into].sec ? Ex.draft[Ex.into] : null;
    const done = `${tr('Ferdig')}${Ex.added ? ` (${Ex.added})` : ''}`;
    if (!root.innerHTML) {
      root.innerHTML = `<div class="sheet-backdrop ex-layer exp-layer" data-exp-backdrop><div class="sheet exp" role="dialog" aria-modal="true" aria-label="${esc(tr('Legg til øvelser'))}">
        <div class="exp-top"><div class="grab"></div><div class="sheet-head"><h3>${esc(tr('Legg til øvelser'))}</h3><button type="button" class="back small exp-done" data-ex-pick>${esc(done)}</button></div></div>
        <div id="ex-pick">${exPicker()}</div></div></div>`;
      setTimeout(() => { const q = $('#exp-root [data-ex-q]'); if (q && !('ontouchstart' in window)) q.focus(); }, 60);
    } else {
      const pk = $('#ex-pick'); if (pk) pk.innerHTML = exPicker();
    }
    const d = $('#exp-root .exp-done'); if (d) d.textContent = done;
    const sh = $('#exp-root .sheet'); if (sh && into) sh.style.setProperty('--bc', exBlk(into).c);
  }
  function exSection() {
    return `<div class="exsec only-trening">
      <div class="row"><b>Øvelser <small class="ex-est" id="ex-est">${exEstTxt()}</small></b><span class="exsec-b">${exSortBtn()}<button type="button" class="back small" data-ex-pick>+ ${esc(tr('Legg til'))}</button></span></div>
      <div id="ex-list">${exRows(Ex.draft, true)}</div>
      <div id="ex-blk">${Ex.sort ? '' : exBlockAdd()}</div></div>`;
  }
  const exEstTxt = () => { const m = PC.estimateMinutes(Ex.draft); return m ? `≈ ${m} min` : ''; };
  const exSortBtn = () => Ex.draft.length > 1 ? `<button type="button" class="back small" data-ex-sort>${esc(tr(Ex.sort ? 'Ferdig' : 'Rediger'))}</button>` : '';
  function paintEx() {
    const l = $('#ex-list'); if (l) l.innerHTML = exRows(Ex.draft, true);
    const es = $('#ex-est'); if (es) es.textContent = exEstTxt();
    const mi = document.querySelector('form[data-form="plan"] input[name="minutes"]'); if (mi) mi.placeholder = PC.estimateMinutes(Ex.draft) ? `≈ ${PC.estimateMinutes(Ex.draft)}` : '';
    const bl = $('#ex-blk'); if (bl) bl.innerHTML = Ex.sort ? '' : exBlockAdd();
    const sb = $('.exsec-b'); if (sb) sb.innerHTML = `${exSortBtn()}<button type="button" class="back small" data-ex-pick>+ ${esc(tr('Legg til'))}</button>`;
    exPickLayer();
    Drafts.planLater();
  }
  function paintExResults() {
    const pk = $('#ex-pick .exres'); if (!pk) return paintEx();
    const tmp = document.createElement('div'); tmp.innerHTML = exPicker();
    pk.innerHTML = tmp.querySelector('.exres').innerHTML;
    $$('#ex-pick [data-ex-cat]').forEach((b) => b.classList.toggle('on', b.dataset.exCat === Ex.cat));
  }

  // 3D-arket: øvelsen med tidslinje, avspilling, kameravinkler, muskler og instruksjon.
  const View3D = { v: null, raf: 0, x: null };
  // Illustrasjon som bildestripe: halv fart (360 ms per bilde), fram og tilbake, unntatt løp og lignende som går i ring.
  function exSprite(id, alt, still) {
    const L = Ex.lib(), m = L && L.mediaInfo ? L.mediaInfo(id) : null;
    if (!m) return '';
    const ar = 384 / m.h, w = Math.min(100, ar / (4 / 3) * 100);
    const n = m.n, st = m.loop ? `--s:${n};--to:${(n / (n - 1) * 100).toFixed(3)}%;--j:jump-end;--dir:normal;--d:${(n * 0.36).toFixed(2)}s` : `--s:${n - 1};--to:100%;--j:jump-none;--dir:alternate;--d:${((n - 1) * 0.36).toFixed(2)}s`;
    return `<div class="exspr${still ? ' still' : ''}" role="img" aria-label="${esc(alt || '')}" style="background-image:url('${esc(m.src)}');background-size:${n * 100}% 100%;--n:${n};width:${w.toFixed(2)}%;aspect-ratio:${ar.toFixed(4)};${st}"></div>`;
  }
  function exSheet(x) {
    const L = Ex.lib();
    const lid = Math.max(0, L ? L.langs.indexOf(LANG) : 0);
    const anim = L ? L.anim(x.p, x.eq || null) : null;
    const muscles = anim ? (anim.muscles || []).map((m) => L.muscles[m] ? L.muscles[m][lid] : m) : [];
    const cues = L ? L.cues(x.p, LANG, x.ex) : [];
    const own = String(x.cue || '').split('\n').map((c) => c.trim()).filter(Boolean);
    const int = x.work ? protocolChart(x) : '';
    const img = L && x.ex ? L.media(x.ex) : null;
    const cr = L ? L.mediaCredit : null;
    const stage = img ? `<div class="exillu">${exSprite(x.ex, Ex.name(x))}</div>
      <p class="exillu-cr">Illustrasjon: <a href="${esc(cr.url)}" target="_blank" rel="noopener">${esc(cr.name)}</a> av ${esc(cr.author)}, <a href="${esc(cr.licenseUrl)}" target="_blank" rel="noopener">${esc(cr.license)}</a>. Nedskalert.</p>` : null;
    return `<div class="ex3d">
      ${stage || `<div class="ex3d-stage"><canvas id="ex3d-c" aria-label="3D-animasjon av øvelsen"></canvas>
        <div class="ex3d-load" id="ex3d-load">Laster 3D…</div>
        <div class="ex3d-phase" id="ex3d-phase"></div><div class="ex3d-angle" id="ex3d-angle"></div>
        <div class="ex3d-cams" role="group" aria-label="Kameravinkel">
          <button type="button" data-cam="0">Forfra</button><button type="button" data-cam="70">Side</button><button type="button" data-cam="180">Bak</button><button type="button" data-cam="top">Over</button></div></div>
      <div class="ex3d-ctl">
        <button type="button" class="iconbtn" id="ex3d-play" aria-label="Pause">${glyph('pause')}</button>
        <input type="range" id="ex3d-t" min="0" max="1000" value="0" aria-label="Tidslinje">
        <select id="ex3d-speed" aria-label="Fart"><option value="0.25">0,25×</option><option value="0.5">0,5×</option><option value="1" selected>1×</option><option value="1.5">1,5×</option></select></div>
      <div class="ex3d-marks" id="ex3d-marks"></div>
      <p class="muted small" style="margin:2px 0 10px">Dra i tidslinjen for å se hver fase, og dra i figuren for å snu den.</p>`}
      ${exDose(x) ? `<div class="pill" style="margin-bottom:10px">${esc(exDose(x))}</div>` : ''}
      ${x.rpe ? `<p class="small" style="margin:-4px 2px 10px"><b>Innsats:</b> ${esc(rpeText(x.rpe))}</p>` : ''}
      ${int}
      ${muscles.length ? `<div class="exmus"><span class="muted small">Muskler</span>${muscles.map((m) => `<span class="mchip">${esc(m)}</span>`).join('')}</div>` : ''}
      ${own.length || cues.length ? `<h3 style="margin:14px 0 6px">Slik gjør du det</h3><ol class="excues">${own.map((c) => `<li><b>${esc(c)}</b></li>`).join('')}${(x.ex ? cues : own.length ? [] : cues).map((c) => `<li>${esc(c)}</li>`).join('')}</ol>` : ''}
      ${x.note ? `<div class="pdesc"><b>Notat</b><br>${esc(x.note)}</div>` : ''}
    </div>`;
  }
  // Arbeid og pause som stolper, så protokollen er lett å lese.
  function protocolChart(x) {
    const rounds = Math.min(40, x.rounds || 1), sets = Math.min(6, x.sets || 1);
    const tot = sets * rounds * ((x.work || 0) + (x.workRest || 0));
    const bars = [];
    for (let s2 = 0; s2 < sets; s2++) for (let r = 0; r < rounds; r++) {
      bars.push(`<i class="w" style="flex:${x.work}"></i>`);
      if (x.workRest) bars.push(`<i class="r" style="flex:${x.workRest}"></i>`);
    }
    return `<div class="proto"><div class="proto-bars">${bars.join('')}</div>
      <div class="row muted small"><span><i class="dot w"></i> Arbeid ${esc(secTxt(x.work))}</span><span><i class="dot r"></i> Pause ${esc(secTxt(x.workRest || 0))}</span><span>${esc(secTxt(Math.round(tot)))} totalt</span></div></div>`;
  }
  async function startView3D(x) {
    View3D.x = x;
    if (!$('#ex3d-c')) return; // Øvelsen har illustrasjon i stedet for 3D
    try { await Ex.load3d(); } catch (e) { const l = $('#ex3d-load'); if (l) l.textContent = 'Fikk ikke lastet 3D-visningen'; return; }
    const cv = $('#ex3d-c'); if (!cv) return;
    // Løp, sprint og løpsskolering står på en bane, alt annet i et treningsrom.
    const v = await window.PCEx3D.create(cv, { env: /^(run|sprint|highKnees|aSkip|walk)$/.test(x.p) && x.cat !== 'styrke' ? 'track' : 'gym' });
    if (!document.body.contains(cv)) { v.dispose(); return; }
    stopView3D();
    View3D.v = v;
    const L = Ex.lib();
    v.load(L.anim(x.p, x.eq || null));
    const ld = $('#ex3d-load'); if (ld) ld.remove();
    const marks = $('#ex3d-marks');
    // Fasemerker under tidslinjen. Merker som står tett, vises som strek uten tekst.
    if (marks) {
      let prev = -1; let prevLab = '';
      marks.innerHTML = v.keys.filter((k) => k.label && k.t < 1).map((k) => {
        const room = k.t - prev > 0.3 && k.label !== prevLab;
        if (room) { prev = k.t; prevLab = k.label; }
        return `<button type="button" style="left:${(k.t * 100).toFixed(1)}%" data-ex-t="${k.t}" aria-label="${esc(k.label)}">${room ? esc(tr(k.label)) : ''}</button>`;
      }).join('');
    }
    const slider = $('#ex3d-t'), ph = $('#ex3d-phase'), an = $('#ex3d-angle');
    let lastPhase = '';
    const loop = (now) => {
      if (!document.body.contains(cv)) { stopView3D(); return; }
      if (cv.clientWidth && (cv.width !== Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1)))) v.resize();
      v.tick(now);
      if (v.playing && slider) slider.value = Math.round(v.t * 1000);
      const p = v.phase(); if (ph && p !== lastPhase) { ph.textContent = p ? tr(p) : ''; lastPhase = p; }
      const a = v.angle(); if (an) an.textContent = a ? `${tr(a.label)} ${a.deg}°` : '';
      View3D.raf = requestAnimationFrame(loop);
    };
    View3D.raf = requestAnimationFrame(loop);
  }
  function stopView3D() {
    if (View3D.raf) cancelAnimationFrame(View3D.raf);
    View3D.raf = 0;
    if (View3D.v) { try { View3D.v.dispose(); View3D.v.renderer.forceContextLoss(); } catch (e) { /* */ } View3D.v = null; }
  }
  // Lignende øvelser: samme bevegelse først, så samme kategori med de samme musklene.
  function exRelated(x) {
    const L = Ex.lib(); if (!L) return [];
    const me = x.ex && L.byId[x.ex];
    const mus = ((L.patterns[x.p] || {}).muscles || []);
    const score = (e) => (e.p === x.p ? 3 : 0) + (me && e.cat === me.cat ? 1 : 0) + ((L.patterns[e.p] || {}).muscles || []).filter((m) => mus.indexOf(m) >= 0).length * 0.6;
    return L.list.filter((e) => e.id !== x.ex && (!x.name || L.name(e, LANG) !== x.name)).map((e) => [e, score(e)]).filter((r) => r[1] >= 2)
      .sort((a, b) => b[1] - a[1]).slice(0, 10).map((r) => r[0]);
  }
  // Øvelsen vises i et eget lag over arket, så skjemaet under står urørt.
  // ctx: listen man kom fra ({ items, i }), så man kan bla med pilene eller sveipe uten å søke på nytt.
  const ExNav = { items: null, i: 0, lib: false };
  function openExercise(x, ctx) {
    stopView3D();
    if (ctx) { ExNav.items = ctx.items; ExNav.i = ctx.i; ExNav.lib = !!ctx.lib; } else if (ctx !== false) { ExNav.items = null; ExNav.lib = false; }
    Ex.load().then(() => {
      let root = $('#ex-root');
      if (!root) { root = document.createElement('div'); root.id = 'ex-root'; document.body.appendChild(root); }
      const n = ExNav.items ? ExNav.items.length : 0;
      const nav = n > 1 ? `<div class="exnav"><button type="button" class="iconbtn" data-ex-nav="-1" aria-label="${esc(tr('Forrige øvelse'))}"${ExNav.i <= 0 ? ' disabled' : ''}>${glyph('left')}</button>
        <span class="tiny muted">${ExNav.i + 1} / ${n}</span>
        <button type="button" class="iconbtn" data-ex-nav="1" aria-label="${esc(tr('Neste øvelse'))}"${ExNav.i >= n - 1 ? ' disabled' : ''}>${glyph('right')}</button></div>` : '';
      const rel = exRelated(x);
      const L = Ex.lib();
      const take = ExNav.lib && Ex.picking && x.ex ? `<button type="button" class="btn block" data-ex-take="${esc(x.ex)}">+ ${esc(tr('Legg til i økta'))}</button>` : '';
      root.innerHTML = `<div class="sheet-backdrop ex-layer" data-ex-close-backdrop>
        <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(Ex.name(x))}">
          <div class="grab"></div>
          <div class="sheet-head"><h3>${esc(Ex.name(x) || 'Øvelse')}</h3><button class="iconbtn" data-ex-close aria-label="Lukk">✕</button></div>
          ${nav}
          ${exSheet(x)}
          ${take}
          ${rel.length ? `<h3 class="exrel-h">${esc(tr('Lignende øvelser'))}</h3><div class="exrel">${rel.map((e, i) => `<button type="button" class="exrel-c" data-ex-rel="${i}">${L.media(e.id) ? exSprite(e.id, '', true) : `<i>${glyph('body')}</i>`}<span>${esc(L.name(e, LANG))}</span></button>`).join('')}</div>` : ''}
        </div></div>`;
      ExNav.rel = rel.map((e) => e.id);
      swipeNav(root.querySelector('.sheet'));
      startView3D(x);
    }).catch(() => toast('Fikk ikke lastet øvelsesbanken', true));
  }
  function exGo(d) {
    if (!ExNav.items) return;
    const j = ExNav.i + d; if (j < 0 || j >= ExNav.items.length) return;
    ExNav.i = j;
    const it = ExNav.items[j];
    openExercise(typeof it === 'string' ? Ex.fromLib(it) : it, false);
    const sh = $('#ex-root .sheet'); if (sh) { sh.classList.add(d > 0 ? 'in-r' : 'in-l'); sh.scrollTop = 0; }
  }
  // Sveip til siden på arket (ikke på 3D-figuren, som roteres ved å dra) for å bla.
  function swipeNav(el) {
    if (!el) return;
    let s = null;
    el.addEventListener('touchstart', (e) => { if (e.target.closest('canvas, input, .exrel')) { s = null; return; } const t = e.touches[0]; s = { x: t.clientX, y: t.clientY }; }, { passive: true });
    el.addEventListener('touchend', (e) => {
      if (!s) return; const t = e.changedTouches[0]; const dx = t.clientX - s.x, dy = t.clientY - s.y; s = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 45) exGo(dx < 0 ? 1 : -1);
    }, { passive: true });
  }
  function exViewClick(t) {
    const nv = t.closest('[data-ex-nav]');
    if (nv) { exGo(Number(nv.dataset.exNav)); return; }
    const rl = t.closest('[data-ex-rel]');
    if (rl && ExNav.rel) { const ids = ExNav.rel; openExercise(Ex.fromLib(ids[Number(rl.dataset.exRel)]), { items: ids, i: Number(rl.dataset.exRel), lib: ExNav.lib }); return; }
    const tk = t.closest('[data-ex-take]');
    if (tk) {
      const h = Ex.into >= 0 && Ex.draft[Ex.into] && Ex.draft[Ex.into].sec ? Ex.into : -1;
      const at = h >= 0 ? exBlkEnd(Ex.draft, h) : Ex.draft.length;
      const x = Ex.fromLib(tk.dataset.exTake);
      if (h >= 0 && exBlk(Ex.draft[h]).group && !x.work) x.rest = null;
      Ex.draft.splice(at, 0, x); Ex.added = (Ex.added || 0) + 1;
      toast('La til ' + Ex.name(x)); tk.disabled = true; tk.textContent = tr('Lagt til');
      paintEx(); return;
    }
    const v = View3D.v;
    const cam = t.closest('[data-cam]');
    if (cam && v) { if (cam.dataset.cam === 'top') { v.el = 70; } else { v.az = Number(cam.dataset.cam) + 0.0001; v.el = 10; } v.draw(); return; }
    const mk = t.closest('[data-ex-t]');
    if (mk && v) { v.playing = false; v.setT(Number(mk.dataset.exT)); const s2 = $('#ex3d-t'); if (s2) s2.value = Math.round(v.t * 1000); playBtn(); return; }
    if (t.closest('#ex3d-play') && v) { v.playing = !v.playing; v.last = 0; playBtn(); }
  }
  function playBtn() { const b = $('#ex3d-play'); const v = View3D.v; if (b && v) { b.innerHTML = glyph(v.playing ? 'pause' : 'play'); b.setAttribute('aria-label', v.playing ? 'Pause' : 'Spill av'); } }
  // Klikk i øvelsesdelen av øktskjemaet og øvelseslisten i øktvisningen. Gir true når klikket er håndtert.
  function exFormClick(t, e) {
    const L = Ex.lib();
    const view = t.closest('[data-ex-view]');
    if (view) {
      e.preventDefault(); e.stopPropagation();
      const i = Number(view.dataset.exView);
      const pid = view.dataset.planId;
      const list = pid ? ((Plan.find(pid) || {}).exercises || []) : Ex.draft;
      const items = list.filter((y) => !y.sec);
      if (list[i]) openExercise(list[i], { items, i: Math.max(0, items.indexOf(list[i])) });
      return true;
    }
    const peek = t.closest('[data-ex-peek]');
    if (peek && L) {
      e.preventDefault();
      const ids = L.search(Ex.q, Ex.cat, LANG).slice(0, 120).map((r) => r.id);
      const i = Number(peek.dataset.exPeek);
      if (ids[i]) openExercise(Ex.fromLib(ids[i]), { items: ids, i, lib: true });
      return true;
    }
    if (t.matches('[data-exp-backdrop]') && e.target === t) { Ex.picking = false; paintEx(); return true; }
    const b = t.closest('[data-ex-pick],[data-ex-edit],[data-ex-add],[data-ex-mine],[data-ex-custom],[data-ex-cat],[data-ex-del],[data-ex-move],[data-ex-mode],[data-ex-into],[data-ex-blk],[data-ex-std],[data-ex-sort],[data-ex-qclear]');
    if (!b) return false;
    e.preventDefault();
    const d = b.dataset;
    // Ny øvelse havner nederst i delen man valgte, ellers nederst i økta.
    const put = (x) => {
      const h = Ex.into >= 0 && Ex.draft[Ex.into] && Ex.draft[Ex.into].sec ? Ex.into : -1;
      const at = h >= 0 ? exBlkEnd(Ex.draft, h) : Ex.draft.length;
      if (h >= 0 && exBlk(Ex.draft[h]).group && !x.work) x.rest = null; // pausen kommer etter runden
      Ex.draft.splice(at, 0, x);
      return at;
    };
    if (d.exQclear != null) { Ex.q = ''; const q = $('[data-ex-q]'); if (q) { q.value = ''; q.focus(); } b.hidden = true; paintExResults(); return true; }
    if (d.exSort != null) { Ex.sort = !Ex.sort; Ex.open = -1; paintEx(); return true; }
    if (d.exInto != null) { const h = Number(d.exInto); const same = Ex.picking && Ex.into === h; Ex.into = same ? -1 : h; Ex.picking = !same; Ex.added = 0; Ex.open = -1; paintEx(); if (Ex.picking) setTimeout(() => { const pk = $('#ex-pick'); if (pk) pk.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50); return true; }
    if (d.exBlk != null) {
      // Nye deler legges før avslutningen (avslutning og oppvarming på sine faste plasser).
      const endAt = Ex.draft.findIndex((e) => e.sec === 'avslutning');
      const at = d.exBlk === 'oppvarming' ? 0 : d.exBlk !== 'avslutning' && endAt >= 0 ? endAt : Ex.draft.length;
      Ex.draft.splice(at, 0, exNewBlock(d.exBlk)); Ex.into = at; Ex.open = -1; Ex.picking = true; Ex.added = 0; paintEx();
      setTimeout(() => { const pk = $('#ex-pick'); if (pk) pk.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 50);
      return true;
    }
    if (d.exStd != null) {
      Ex.draft = [exNewBlock('oppvarming'), exNewBlock('hoveddel')].concat(Ex.draft, [exNewBlock('avslutning')]);
      Ex.into = 0; Ex.open = -1; Ex.picking = true; Ex.added = 0; paintEx();
      return true;
    }
    if (d.exPick != null) { Ex.picking = !Ex.picking; Ex.sort = false; if (Ex.picking) { Ex.into = -1; Ex.added = 0; } paintEx(); return true; }
    if (d.exEdit != null) { const i = Number(d.exEdit); Ex.open = Ex.open === i ? -1 : i; paintEx(); if (Ex.open >= 0) setTimeout(() => { const o = $('#ex-list .open'); if (o) o.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 30); return true; }
    if (d.exAdd != null && L) { const at = put(Ex.fromLib(d.exAdd)); Ex.added = (Ex.added || 0) + 1; toast('La til ' + Ex.name(Ex.draft[at])); b.classList.add('added'); paintEx(); return true; }
    if (d.exMine != null) {
      const m = Ex.mine().filter((y) => !Ex.q || y.name.toLowerCase().includes(Ex.q.toLowerCase()))[Number(d.exMine)];
      if (m) { put(Object.assign(cleanEx({}), { name: m.name, p: m.p, cue: m.cue, sets: 3, reps: '10' })); Ex.added = (Ex.added || 0) + 1; toast('La til ' + m.name); paintEx(); }
      return true;
    }
    if (d.exCustom != null) {
      Ex.open = put(Object.assign(cleanEx({}), { name: '', p: 'squat', sets: 3, reps: '10' })); Ex.picking = false; paintEx();
      const n = $('.exedit [data-ex-f="name"]'); if (n) n.focus();
      return true;
    }
    if (d.exCat != null) { Ex.cat = d.exCat; paintExResults(); return true; }
    if (d.exDel != null) { const i = Number(d.exDel); Ex.draft.splice(i, 1); Ex.open = -1; if (Ex.into === i) Ex.into = -1; else if (Ex.into > i) Ex.into--; paintEx(); return true; }
    if (d.exMove != null) {
      const i = Number(d.i), j = i + Number(d.exMove);
      if (j >= 0 && j < Ex.draft.length) { const x = Ex.draft.splice(i, 1)[0]; Ex.draft.splice(j, 0, x); Ex.open = j; Ex.into = -1; paintEx(); }
      return true;
    }
    if (d.exMode != null && Ex.open >= 0 && !Ex.draft[Ex.open].sec) {
      const x = Ex.draft[Ex.open];
      if (d.exMode === 'int' && !x.work) { x.work = 240; x.workRest = 180; x.rounds = 4; x.sets = 1; x.reps = ''; x.rest = null; }
      if (d.exMode === 'sett' && x.work) { x.work = null; x.workRest = null; x.rounds = null; x.sets = 3; x.reps = '10'; }
      paintEx();
      return true;
    }
    return false;
  }
  // Utkast: lagres mens man skriver, og «Fortsett»/«Forkast» i baren øverst.
  const draftWatch = (e) => {
    const t = e.target; if (!t || !t.closest) return;
    if (t.closest('form[data-form="plan"]')) Drafts.planLater();
    else if (t.closest('form[data-form="session"]') && !t.closest('[data-draft]')) Drafts.sessLater();
  };
  document.addEventListener('input', draftWatch);
  document.addEventListener('change', draftWatch);
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('[data-draft]');
    if (!b) { draftWatch(e); return; }
    e.preventDefault(); e.stopPropagation();
    const bar = b.closest('.draft-bar'); const name = bar.dataset.draftName;
    const d = Drafts.get(name);
    if (b.dataset.draft === 'discard' || !d) { Drafts.drop(name); bar.remove(); toast(tr('Utkastet er forkastet')); return; }
    if (name === 'session') {
      sessDraft = Object.assign({ type: 'styrke', minutes: 60, rpe: 5, sprints: 0, rounds: 0, note: '' }, d.sess); sessFresh = false;
      render();
      Drafts.fill($('form[data-form="session"]'), d.fields);
      return;
    }
    Ex.draft = Array.isArray(d.ex) ? d.ex : []; Ex.keep = true; Ex.open = -1; Ex.picking = false; Ex.into = -1; Ex.sort = false;
    const [kind, extra] = Drafts.open || ['plan-new'];
    Drafts.resuming = true; openSheet(kind, extra); Drafts.resuming = false;
    Drafts.fill($('form[data-form="plan"]'), d.fields);
  }, true);
  // Dra og slipp i Rediger-lista. Pekerhendelser, så det virker likt med finger og mus.
  const ExDrag = { d: null };
  document.addEventListener('pointerdown', (e) => {
    const h = e.target.closest && e.target.closest('[data-ex-drag]');
    if (!h) return;
    const row = h.closest('.exs-r'); const list = row && row.parentNode; if (!list) return;
    e.preventDefault();
    const rows = [...list.children];
    const box = row.closest('.sheet') || document.scrollingElement;
    ExDrag.d = { row, rows, from: rows.indexOf(row), to: rows.indexOf(row), y0: e.clientY, s0: box.scrollTop, box,
      rects: rows.map((r) => r.getBoundingClientRect()), id: e.pointerId };
    try { h.setPointerCapture(e.pointerId); } catch (err) { /* */ }
    row.classList.add('drag'); list.classList.add('dragging');
    if (navigator.vibrate) navigator.vibrate(8);
  });
  document.addEventListener('pointermove', (e) => {
    const d = ExDrag.d; if (!d || e.pointerId !== d.id) return;
    e.preventDefault();
    // Rull arket når fingeren er nær kanten.
    const br = d.box.getBoundingClientRect ? d.box.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    if (e.clientY < Math.max(0, br.top) + 60) d.box.scrollTop -= 8; else if (e.clientY > Math.min(innerHeight, br.bottom) - 60) d.box.scrollTop += 8;
    const dy = e.clientY - d.y0 + (d.box.scrollTop - d.s0);
    d.row.style.transform = `translateY(${dy}px)`;
    const r0 = d.rects[d.from]; const h = r0.height + 6; const mid = r0.top + r0.height / 2 + dy;
    let to = 0;
    d.rects.forEach((r, i) => { if (i !== d.from && r.top + r.height / 2 < mid) to++; });
    d.to = to;
    d.rows.forEach((r, i) => {
      if (i === d.from) return;
      const shift = d.from < to && i > d.from && i <= to ? -h : d.from > to && i >= to && i < d.from ? h : 0;
      r.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  }, { passive: false });
  const exDragEnd = (e) => {
    const d = ExDrag.d; if (!d || (e && e.pointerId !== d.id)) return;
    ExDrag.d = null;
    if (d.to !== d.from) { const x = Ex.draft.splice(d.from, 1)[0]; Ex.draft.splice(d.to, 0, x); }
    paintEx();
  };
  document.addEventListener('pointerup', exDragEnd);
  document.addEventListener('pointercancel', exDragEnd);
  function closeExercise() { stopView3D(); const r = $('#ex-root'); if (r) r.innerHTML = ''; }


  function openSheet(kind, extra) {
    const root = $('#sheet-root');
    let title = '', body = '';
    if (kind === 'onboard-profile') {
      const first = extra === 'first';
      title = 'Om deg';
      body = `<p class="muted" style="margin-top:0">Alder, kjønn, kropp og idrett bestemmer hvor mye energi, protein og karbohydrater du trenger. Tallet oppdateres mens du fyller ut.</p>
        <form class="prof-form" data-form="athlete" novalidate><input type="hidden" name="onb" value="${first ? 'first' : 'sheet'}">
          <div class="prof-live-wrap">${profLiveHtml({})}</div>
          ${profileFieldsHtml(state.athlete, true)}
          <button class="btn block" type="submit">${first ? 'Lagre og fortsett' : 'Lagre'}</button>
          ${first ? '<button type="button" class="btn block ghost" data-action="prof-done" data-id="first" style="margin-top:8px">Hopp over</button>' : ''}</form>`;
    } else if (kind === 'profile-result') {
      title = extra.first ? 'Ditt energibehov' : 'Profilen er oppdatert';
      body = profileResultHtml(extra);
    } else if (kind === 'goal') {
      title = 'Nytt mål';
      const t0 = sportOf().tests.find((t) => PC.TESTS[t]);
      const ideas = ['Trene 3 ganger i uka', 'Sjekke inn hver morgen', 'Sove minst 8 timer', t0 ? `Ny pers i ${PC.TESTS[t0].label}` : 'Ny pers', 'Komme tilbake etter skade'];
      body = `<form data-form="goal" novalidate class="nf">
        <input class="nf-big" type="text" name="text" required maxlength="120" placeholder="${esc(tr('Hva vil du oppnå?'))}" autocomplete="off">
        <div class="nf-ideas">${ideas.map((x) => `<button type="button" class="idea" data-fill="text">${esc(tr(x))}</button>`).join('')}</div>
        <p class="nf-q">${esc(tr('Hva slags mål?'))}</p>
        ${pickChips('kind', GOAL_KINDS.map(([v, l, d]) => [v, tr(l), tr(d)]), 'prosess', { cls: 'pk-col' })}
        <p class="nf-q">${esc(tr('Når vil du nå det?'))}</p>
        ${dateQuick('due', '', { items: [['none', tr('Ingen frist')], ['30', tr('1 mnd')], ['91', tr('3 mnd')], ['182', tr('6 mnd')]] })}
        <button class="btn block nf-go" type="submit">${esc(tr('Legg til mål'))}</button></form>`;
    } else if (kind === 'injury') {
      title = 'Hvor gjør det vondt?';
      body = `<form data-form="injury" novalidate class="nf">
        ${bodyMap()}
        <input class="nf-in" type="text" name="areaText" maxlength="60" placeholder="${esc(tr('Skriv hvor'))}" hidden>
        <p class="nf-q">${esc(tr('Hvor vondt?'))}</p>
        ${scalePick('severity', 0, 10, 3, sayPain, [tr('Ingenting'), tr('Verst')])}
        <p class="nf-q">${esc(tr('Hvordan er det nå?'))}</p>
        ${pickChips('status', INJ_STATUS.map(([v, l]) => [v, tr(l)]), 'aktiv')}
        <input class="nf-in" type="text" name="note" maxlength="200" placeholder="${esc(tr('Hva skjedde? (valgfritt)'))}">
        <button class="btn block nf-go" type="submit">${esc(tr('Lagre'))}</button></form>`;
    } else if (kind === 'test') {
      // extra = "test" eller "test|verdi|notat" (fra videomålingen)
      const [xT, xV, xN] = String(extra || '').split('|');
      const pre = PC.TESTS[xT] ? xT : progTest && PC.TESTS[progTest] ? progTest : null;
      const tests = [...new Set([pre, ...sportOf().tests, ...state.tests.map((x) => x.test)].filter((t) => t && PC.TESTS[t]))];
      const cur = pre || tests[0];
      const lastOf = (t) => sortDesc(state.tests.filter((x) => x.test === t), 'date')[0];
      const meta = (t) => { const d = PC.TESTS[t]; const l = lastOf(t); return `data-unit="${esc(d.unit || '')}" data-step="${TEST_STEP[d.unit] || 1}" data-prev="${l ? esc(`${fmt(Number(l.value), 2)} ${d.unit || ''} · ${shortDate(l.date)}`) : ''}" data-val="${l ? esc(l.value) : ''}"`; };
      const d0 = PC.TESTS[cur]; const l0 = lastOf(cur);
      title = 'Ny testmåling';
      body = `<form data-form="test" novalidate class="nf">
        <p class="nf-q">${esc(tr('Hvilken test?'))}</p>
        ${pickChips('test', tests.map((t) => [t, tr(PC.TESTS[t].label), '', `data-test-pick ${meta(t)}`]), cur, { cls: 'pk-wrap' })}
        <p class="nf-q">${esc(tr('Resultat'))} <span class="muted small tp-prev">${l0 ? `${esc(tr('Forrige'))}: ${esc(`${fmt(Number(l0.value), 2)} ${d0.unit || ''} · ${shortDate(l0.date)}`)}` : ''}</span></p>
        ${numStep('value', xV ? xV : l0 ? l0.value : '', TEST_STEP[d0.unit] || 1, d0.unit, { req: true })}
        <p class="nf-q">${esc(tr('Når?'))}</p>
        ${dateQuick('date', today())}
        <input class="nf-in" type="text" name="note" maxlength="120" value="${esc(xN || '')}" placeholder="${esc(tr('Notat (valgfritt)'))}">
        <button class="btn block nf-go" type="submit">${esc(tr('Lagre måling'))}</button></form>`;
    } else if (kind === 'plan-new' || kind === 'plan-edit') {
      const x = kind === 'plan-edit' ? Plan.find(extra) : null;
      if (!Ex.keep) { Ex.draft = x && Array.isArray(x.exercises) ? x.exercises.map((e) => Object.assign({}, e)) : []; Ex.open = -1; Ex.picking = false; Ex.q = ''; Ex.into = -1; Ex.sort = false; }
      Ex.keep = false;
      Ex.load().then(() => paintEx()).catch(() => {});
      title = x ? 'Rediger' : 'Legg til i planen';
      const dk = kind === 'plan-new' ? 'plan-new' : 'plan-edit:' + extra;
      const dd = Drafts.resuming ? null : Drafts.get(dk);
      Drafts.key = dk; Drafts.open = [kind, extra];
      body = (dd ? Drafts.bar(dk, dd) : '') + planFormHtml(x, extra && kind === 'plan-new' ? extra : today());
      setTimeout(() => { Drafts.base = Drafts.planSnap(); }, 0);
    } else if (kind === 'plan-mark') {
      // Krysse av: fullført eller ikke fullført. Begge lukker punktet.
      const x = Plan.find(extra);
      if (!x) return;
      title = x.title;
      body = `<p class="muted" style="margin-top:0">${esc(tr('Ble det gjort?'))}</p>
        <div class="pmark">
          <button type="button" class="pmark-b ok" data-action="plan-mark" data-id="${esc(x.id)}" data-v="done">${glyph('ok')}<b>${esc(tr('Fullført'))}</b><small>${esc(tr(x.kind === 'trening' ? 'Økta ble gjennomført' : 'Det ble gjort'))}</small></button>
          <button type="button" class="pmark-b no" data-action="plan-mark" data-id="${esc(x.id)}" data-v="missed">${glyph('close')}<b>${esc(tr('Ikke fullført'))}</b><small>${esc(tr('Hoppet over eller avbrutt'))}</small></button>
        </div>`;
    } else if (kind === 'plan-done') {
      // Rett etter avkryssing: to raske trykk så feeden og belastningen får riktige tall.
      const [pid, chain] = String(extra).split('|');
      const x = Plan.find(pid);
      if (!x) return;
      title = 'Hvordan gikk det?';
      const m0 = x.doneMinutes || x.minutes || 60;
      const opts = [20, 30, 45, 60, 75, 90, 120];
      const cur = opts.reduce((a, b) => (Math.abs(b - m0) < Math.abs(a - m0) ? b : a), opts[0]);
      const left = chain ? (Plan.backlog || []).length : 0;
      body = `<form data-form="plandone" novalidate class="nf"><input type="hidden" name="id" value="${esc(x.id)}">${chain ? '<input type="hidden" name="chain" value="1">' : ''}
        <p class="muted" style="margin-top:0">${esc(x.title)}${chain ? ` · ${esc(shortDate(x.date))}${left > 1 ? ` · ${esc(tr('{} igjen').replace('{}', left))}` : ''}` : ''}</p>
        <p class="nf-q">${esc(tr('Hvor lenge?'))}</p>
        ${pickChips('minutes', opts.map((v) => [v, socDur(v)]), cur, { cls: 'pk-wrap' })}
        <p class="nf-q">${esc(tr('Hvor hardt?'))}</p>
        ${scalePick('rpe', 1, 10, x.doneRpe || x.rpe || '', (v) => tr(RPE_TEXT[v]), [tr('Lett'), tr('Maks')])}
        <button class="btn block nf-go" type="submit">${esc(tr('Lagre'))}</button>
        <button type="button" class="btn block ghost" data-close style="margin-top:8px">${esc(tr('Hopp over'))}</button></form>`;
    } else if (kind === 'plan-item') {
      const x = Plan.find(extra);
      if (!x) return;
      title = (PLAN_KINDS[x.kind] || PLAN_KINDS.notat).label;
      body = planItemSheet(x);
    } else if (kind === 'plan-cal') {
      Cal.m = (Plan.week || today()).slice(0, 7);
      title = 'Velg dato';
      body = `<div id="cal-root">${calHtml()}</div>`;
    } else if (kind === 'tpl-save') {
      const ref = extra || 'uke';
      const span = ref.split(':')[0];
      title = tplSaveTitle(ref);
      const ph = { okt: 'f.eks. Intervaller 4x4', dag: 'f.eks. Kampdag, Hviledag', uke: 'f.eks. Grunntrening, Konkurranseuke', maned: 'f.eks. Oppkjøring, Grunnperiode' }[span] || '';
      body = `<form data-form="tpl-save" novalidate><input type="hidden" name="ref" value="${esc(ref)}">
        <p class="muted small" style="margin-top:-4px" id="tpl-sum">${esc(tr('Teller opp…'))}</p>
        <div class="field"><span>Navn på malen</span><input type="text" name="name" maxlength="60" required placeholder="${esc(ph)}" value="${esc(span === 'okt' && Plan.find(ref.slice(4)) ? Plan.find(ref.slice(4)).title : '')}"></div>
        <button class="btn block" type="submit">Lagre mal</button></form>`;
      tplSource(ref).then((src) => {
        const items = Templates.fromRange(src.items, src.start, TPL_SPANS[src.span].days);
        const el = $('#tpl-sum');
        if (el) el.textContent = items.length ? `${Templates.summary(items)}. ${tr('Avkrysninger og kommentarer tas ikke med.')}` : tr('Det er ingenting å lagre her ennå.');
      }).catch((e) => toast(e.message, true));
    } else if (kind === 'plan-hist') {
      title = 'Hent fra loggen';
      body = `<div id="ph-body">${planHistHtml(extra || today())}</div>`;
    } else if (kind === 'tpl-list') {
      title = 'Maler';
      body = `<div id="tpl-body">${tplListHtml()}</div>`;
      if (Templates.list == null) Templates.load().catch((e) => toast(e.message, true)).then(() => { const el = $('#tpl-body'); if (el) el.innerHTML = tplListHtml(); });
    } else if (kind === 'tpl-apply') {
      const t = Templates.find(extra);
      if (!t) return;
      title = t.name;
      body = tplApplyHtml(t);
    } else if (kind === 'food-search') {
      Food.results = null;
      Food.query = '';
      title = isPaid() ? `Legg til i ${(PC.MEALS[Food.meal] || 'dagboken').toLowerCase()}${Food.date && Food.date < today() ? ` · ${foodDayName(Food.date)}` : ''}` : 'Sjekk matvare';
      body = `<div class="food-search"><input type="search" id="food-q" placeholder="Søk på matvare eller merke" autocomplete="off" enterkeyhint="search" aria-label="Søk etter mat">
          <button class="btn ghost scanbtn" data-action="food-scan" aria-label="Skann strekkode">${SCAN_ICON}</button></div>
        ${aiButton('food')}<div id="ai-food">${aiResultHtml('food')}</div>
        <div class="rp-entry"><button type="button" class="rp-tile main" data-action="food-photo">${glyph('camera')}<span><b>${esc(tr('Ta bilde av maten'))}</b><small>${esc(tr('AI anslår ingredienser og vekt'))}</small></span></button>
          <button type="button" class="rp-tile" data-action="rec-new">${glyph('paste')}<span><b>${esc(tr('Ny rett'))}</b><small>${esc(tr('Hel rett i bilde, eller fra ingrediensliste'))}</small></span></button></div>
        <div id="food-results">${foodResultsHtml()}</div>
        <p class="muted small" style="margin-top:14px">Kilder: Matvaretabellen (Mattilsynet, CC BY 4.0), Livsmedelsdatabasen (Livsmedelsverket, CC BY 4.0), USDA FoodData Central (offentlig eiendom) og Open Food Facts (ODbL).</p>`;
    } else if (kind === 'recipe') {
      title = Recipe.mode === 'plate' ? tr('Matbilde') : Recipe.editId ? 'Endre rett' : 'Ny rett';
      body = `<div id="recipe-body">${recipeBodyHtml()}</div>`;
    } else if (kind === 'dish') {
      const d = (state.dishes || []).find((x) => x.id === extra);
      if (!d) return;
      title = d.name;
      body = dishSheet(d);
    } else if (kind === 'food-amount') {
      const item = Food.withMine(Food.pick);
      if (!item) return;
      Food.pick = item;
      Food.previewItem = item;
      title = item.name;
      body = foodAmountSheet(item, Food.meal || PC.mealFor());
    } else if (kind === 'food-entry') {
      const x = (state.foods || []).find((f) => f.id === extra);
      if (!x) return;
      Food.previewItem = x;
      title = x.name;
      body = foodEntrySheet(x);
    } else if (kind === 'food-nutr') {
      title = 'Næringsinnhold';
      body = foodNutrSheet(extra || Food.date || today());
    } else if (kind === 'prog-import') {
      title = 'Importer program';
      body = progSheet();
    } else if (kind === 'idea') {
      title = 'Forslag til økt';
      Idea.date = extra || today();
      if (!Idea.type) Idea.type = ideaDefaultType();
      body = ideaSheet();
    } else if (kind === 'vektplan') {
      title = 'Vektplan';
      vpInit();
      body = `<div class="vp" id="vp">${vpInner()}</div>`;
    } else if (kind === 'food-goal') {
      title = 'Dagsmål';
      body = foodGoalSheet();
    } else if (kind === 'admin-user') {
      const u = (adminUsers || []).find((x) => x.id === extra);
      title = u ? u.name : 'Bruker';
      body = u ? adminUserSheet(u) : '<p class="muted">Fant ikke brukeren.</p>';
    } else if (kind === 'form') {
      title = 'Formen din';
      body = formSheet();
    } else if (kind === 'today-edit') {
      title = 'Endre økt og måltid';
      teDay = 0;
      body = `<div id="te-root">${todayEditHtml()}</div>`;
    } else if (kind === 'sess-edit') {
      const x = state.sessions.find((q) => q.id === extra);
      if (!x) return;
      title = x.title || tr(SESSION_TYPES[x.type] || x.type || 'Økt');
      body = sessEditSheet(x);
    } else if (kind === 'hr') {
      const x = state.sessions.find((q) => q.id === extra);
      if (!x || !x.hr) return;
      title = `${tr(SESSION_TYPES[x.type] || x.type)} · ${shortDate(x.date)}`;
      body = hrSessionHtml(x.hr);
    } else if (kind === 'device') {
      ({ title, body } = deviceSheet(extra));
    } else if (kind === 'varsler') {
      title = 'Varsler';
      body = Notif.listHtml();
      Notif.markAllRead();
    } else if (kind === 'soc-settings') {
      title = 'Din sosiale profil';
      body = socSettingsForm((Social.me && Social.me.profile) || {}, false);
    } else if (kind === 'add-athlete') {
      title = 'Legg til utøver';
      body = addAthleteSheet();
    } else if (kind === 'coach-remind') {
      title = 'Send påminnelse';
      body = coachRemindSheet();
    } else if (kind === 'coach-pick') {
      title = { msg: 'Send melding til', plan: 'Lag eller endre plan for', 'plan-next': 'Planlegg neste uke for', uke: 'Ukevurdering for', mnd: 'Månedsvurdering for', juster: 'Juster for' }[extra] || 'Velg utøver';
      body = coachPickSheet(extra);
    } else if (kind === 'coach-adjust-menu') {
      const f = Trener.find(extra);
      title = `Juster for ${f && f.summary ? f.summary.name : 'utøver'}`;
      body = coachAdjustMenu(extra);
    } else if (kind === 'coach-adjust') {
      title = { food: 'Kostholdsmål', load: 'Belastning', focus: 'Fokus for perioden', checkins: 'Faste vurderinger' }[extra.sec] || 'Juster';
      body = coachAdjustSheet(extra.id, extra.sec);
    } else if (kind === 'coach-assess') {
      const f = Trener.find(extra.id);
      title = `${extra.kind === 'mnd' ? 'Månedsvurdering' : 'Ukevurdering'}${f && f.summary ? ': ' + f.summary.name : ''}`;
      body = coachAssessSheet(extra.id, extra.kind, extra.period);
    } else if (kind === 'coach-assess-list') {
      title = 'Vurderinger fra treneren';
      body = (coachSet && coachSet.assessments || []).map((a) => assessmentHtml(a, false)).join('') || '<div class="empty">Ingen vurderinger ennå.</div>';
    } else if (kind === 'chats') {
      title = 'Meldinger';
      body = chatListSheet();
    } else if (kind === 'cycle-setup') {
      title = 'Følg syklusen';
      body = cycleSetupHtml();
    } else if (kind === 'meno-setup') {
      title = 'Overgangsalder';
      body = menoSetupHtml();
    } else if (kind === 'cycle-day') {
      title = shortDate(extra, { weekday: 'long', day: 'numeric', month: 'long' });
      body = cycleDayHtml(extra);
    }
    if (String(kind).startsWith('ws-') || String(kind).startsWith('ev-')) { const w = wsSheet(kind, extra); if (w) [title, body] = w; }
    if (String(kind).startsWith('ns-')) { const w = nsSheet(kind, extra); if (w) [title, body] = w; }
    root.innerHTML = `<div class="sheet-backdrop" data-close-backdrop>
      <div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="grab"></div>
        <div class="sheet-head"><h3>${esc(title)}</h3><button class="iconbtn" data-close aria-label="Lukk">✕</button></div>
        ${body}
      </div></div>`;
    if (kind === 'food-search') setTimeout(() => { const q = $('#food-q'); if (q) q.focus(); }, 60);
  }

  function closeSheet() {
    if (Drafts.key && $('form[data-form="plan"]')) { const snap = Drafts.planSnap(); if (snap && snap !== Drafts.base) { const v = JSON.parse(snap); v.title = v.fields.title || ''; Drafts.put(Drafts.key, v); } }
    clearTimeout(Drafts.t); Drafts.key = null;
    closeExercise();
    Ex.picking = false; { const ep = $('#exp-root'); if (ep) ep.innerHTML = ''; }
    AI.reset('food', 'exercise');
    $('#sheet-root').innerHTML = '';
    // Avbrutt syklusoppsett: bryteren i profilen går tilbake til av.
    const cb = document.querySelector('form[data-form="athlete"] input[name="cycle"]');
    if (cb && cb.checked && !(state.periods || []).length) cb.checked = false;
  }

  // ---------- Skjemahandlere ----------

  // Lagrer en økt i loggen og i planen: krysser av planpunktet den kom fra, eller legger den inn som gjennomført.
  // Bilder tar plass i dataene: bare de 12 nyeste øktene beholder bildet sitt.
  const PHOTO_KEEP = 12;
  function prunePhotos() {
    const withPhoto = state.sessions.filter((x) => x.photo).sort((a, b) => b.date.localeCompare(a.date));
    for (const x of withPhoto.slice(PHOTO_KEEP)) delete x.photo;
  }
  function logSession(s, planId) {
    if (planId) s.planId = planId;
    state.sessions.push(s);
    if (s.photo) prunePhotos();
    touch();
    if (isFollower()) return;
    // Faktisk tid og innsats inn i planen der utøveren selv eier punktet (trenerens punkter krysses bare av).
    const done = (id) => { const x = Plan.find(id); const own = Plan.local() || !x || Plan.mine(x);
      return Plan.update(id, Object.assign({ done: true, sessionId: s.id }, own && x ? { minutes: s.minutes, rpe: s.rpe } : {})); };
    const p = planId ? done(planId)
      : Plan.add([{ date: s.date, kind: 'trening', title: tr(SESSION_TYPES[s.type] || s.type || 'Økt'), minutes: s.minutes, rpe: s.rpe, sessionType: s.type }])
        .then((made) => { const x = made && made[0]; if (!x) return null; s.planId = x.id; touch(); return done(x.id); });
    p.then(() => { Plan.loadedKey = null; render(); }).catch((e) => toast(e.message, true));
  }

  function cleanEx(e) {
    const n = (v, max) => { const x = Number(v); return v === '' || v == null || !Number.isFinite(x) ? null : Math.max(0, Math.min(max, Math.round(x))); };
    const t = (v, max) => String(v == null ? '' : v).trim().slice(0, max);
    if (e.sec) return { sec: EX_BLOCKS[e.sec] ? e.sec : 'hoveddel', title: t(e.title, 40), rounds: n(e.rounds, 50), rest: n(e.rest, 900), minutes: n(e.minutes, 120) };
    return { ex: t(e.ex, 40), name: t(e.name, 80), p: t(e.p, 30), eq: t(e.eq, 10), cue: t(e.cue, 600), note: t(e.note, 300),
      sets: n(e.sets, 20), reps: t(e.reps, 20), load: t(e.load, 30), rest: n(e.rest, 900), tempo: t(e.tempo, 12),
      work: n(e.work, 3600), workRest: n(e.workRest, 3600), rounds: n(e.rounds, 100), minutes: n(e.minutes, 600), rpe: n(e.rpe, 10) || null };
  }
  const FORMS = {
    async plan(fd) {
      const id = String(fd.get('id') || '');
      const kind = String(fd.get('kind') || 'notat');
      const title = String(fd.get('title') || '').trim();
      if (!title) return ['Skriv en tittel', true];
      const date = String(fd.get('date') || today());
      const item = { kind, title, date, time: String(fd.get('time') || ''), details: String(fd.get('details') || '').trim() };
      item.minutes = kind === 'trening' || kind === 'restitusjon' ? numOrNull(fd.get('minutes')) : null;
      item.rpe = kind === 'trening' ? numOrNull(fd.get('rpe')) : null;
      item.sessionType = kind === 'trening' ? String(fd.get('sessionType') || 'styrke').slice(0, 40) : null;
      item.exercises = kind === 'trening' ? Ex.draft.filter((e) => e.sec || e.name || e.ex).map(cleanEx) : [];
      item.exercises.filter((e) => !e.ex && !e.sec).forEach((e) => Ex.saveMine(e));
      // Tom varighet: regn den ut fra øvelsene og pausene.
      if (kind === 'trening' && item.minutes == null) item.minutes = PC.estimateMinutes(item.exercises);
      if (id) { await Plan.update(id, item); Plan.loadedKey = null; return ['Lagret']; }
      const repeat = Number(fd.get('repeat') || 0);
      const list = [item];
      for (let w = 1; w <= repeat; w++) list.push(Object.assign({}, item, { date: PC.addDays(date, 7 * w) }));
      await Plan.add(list);
      if (weekStartOf(date) !== Plan.week) Plan.week = weekStartOf(date);
      return [list.length > 1 ? `Lagt inn i ${list.length} uker` : 'Lagt til i planen'];
    },
    'food-add'(fd) {
      const item = Food.pick;
      const grams = numOrNull(fd.get('grams'));
      if (!item) return ['Velg en matvare', true];
      if (!(grams > 0 && grams <= 5000)) return ['Skriv inn mengden, f.eks. 2 ss eller 150 g', true];
      const meal = String(fd.get('meal') || 'snacks');
      const d = Food.date || today();
      const amt = amtOf(fd);
      Food.add(item, grams, meal, d, amt ? PC.amountText(amt.q, amt.k, item) : null, amt);
      Food.meal = meal;
      tab = 'okter';
      logMode = 'mat';
      return [`${item.name} er lagt til`];
    },
    'sess-edit'(fd) {
      const s = state.sessions.find((x) => x.id === String(fd.get('id')));
      if (!s) return ['Fant ikke økta', true];
      const minutes = numOrNull(fd.get('minutes'));
      const rpe = numOrNull(fd.get('rpe'));
      const date = String(fd.get('date') || s.date);
      if (!(minutes >= 1 && minutes <= 600)) return ['Skriv inn varighet mellom 1 og 600 minutter', true];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today()) return ['Velg en dato som ikke er fram i tid', true];
      s.type = String(fd.get('type') || s.type);
      s.minutes = Math.round(minutes);
      if (rpe >= 1 && rpe <= 10) s.rpe = rpe;
      s.date = date;
      s.note = String(fd.get('note') || '').trim().slice(0, 500);
      touch();
      // Planpunktet utøveren selv eier, følger med.
      const x = s.planId && !isFollower() ? Plan.find(s.planId) : null;
      if (x && (Plan.local() || Plan.mine(x))) Plan.update(x.id, { minutes: s.minutes, rpe: s.rpe }).then(() => { Plan.loadedKey = null; render(); }).catch(() => {});
      return ['Økta er oppdatert · belastning ' + Math.round(PC.sessionLoad(s))];
    },
    'food-edit'(fd) {
      const x = (state.foods || []).find((f) => f.id === String(fd.get('id')));
      const grams = numOrNull(fd.get('grams'));
      if (!x) return ['Fant ikke matvaren', true];
      if (!(grams > 0 && grams <= 5000)) return ['Skriv inn mengden, f.eks. 2 ss eller 150 g', true];
      const amt = amtOf(fd);
      if (grams !== x.grams || amt) { x.amt = amt; x.portion = amt ? PC.amountText(amt.q, amt.k, Food.itemFor(x)) : null; }
      x.grams = grams;
      x.meal = String(fd.get('meal') || x.meal);
      touch();
      return ['Lagret'];
    },
    'food-goal'(fd) {
      const kcal = numOrNull(fd.get('kcal'));
      if (!(kcal >= 800 && kcal <= 8000)) return ['Skriv inn kalorier mellom 800 og 8000', true];
      const pos = (v) => { const n = numOrNull(v); return n != null && n >= 0 ? Math.round(n) : null; };
      state.athlete.foodGoal = { kcal: Math.round(kcal), prot: pos(fd.get('prot')), carb: pos(fd.get('carb')), fat: pos(fd.get('fat')) };
      touch();
      return ['Målet er lagret'];
    },
    'scan-code'(fd) {
      const code = barcodeFrom(String(fd.get('code') || '').replace(/\s/g, ''));
      if (!code) return ['Skriv inn 8 til 14 siffer', true];
      Scanner.found(code);
      return [''];
    },
    async 'tpl-save'(fd) {
      const name = String(fd.get('name') || '').trim();
      if (!name) return ['Gi malen et navn', true];
      const src = await tplSource(String(fd.get('ref') || 'uke'));
      const items = Templates.fromRange(src.items, src.start, TPL_SPANS[src.span].days);
      if (!items.length) return ['Det er ingenting å lagre', true];
      try { await Templates.save(name, items, src.span); } catch (err) {
        if (err.code === 'upgrade_required') { closeSheet(); tab = 'mer'; sub = 'pro'; render(); }
        throw err;
      }
      return [`Malen «${name}» er lagret`];
    },
    async 'tpl-apply'(fd) {
      const t = Templates.find(String(fd.get('id') || ''));
      if (!t) return ['Fant ikke malen', true];
      const weeks = fd.getAll('week').map(String).sort();
      const span = tplSpan(t);
      const byDate = span === 'okt' || span === 'dag';
      if (!weeks.length) return [byDate ? 'Velg minst én dag' : 'Velg minst én uke', true];
      const n = await Templates.apply(t, weeks);
      Plan.week = weekStartOf(weeks[0]);
      Plan.loadedKey = null;
      if (byDate) return [weeks.length === 1 ? `La inn ${n} ${n === 1 ? 'punkt' : 'punkter'} ${shortDate(weeks[0])}` : `La inn ${n} punkter på ${weeks.length} dager`];
      return [weeks.length === 1 ? `La inn ${n} punkter fra uke ${isoWeek(weeks[0])}` : `La inn ${n} punkter i ${weeks.length} ${span === 'maned' ? 'perioder' : 'uker'}`];
    },
    async 'plan-note'(fd) {
      await Plan.update(String(fd.get('id')), { athleteNote: String(fd.get('athleteNote') || '').trim() });
      return ['Kommentar lagret'];
    },
    session(fd) {
      if (!sessDraft.type) { setTimeout(() => { const i = $('#sess-type-own'); if (i) i.focus(); }, 30); return ['Skriv hva slags økt det var, eller velg en type', true]; }
      const minutes = sessDraft.minutes;
      const s = { id: uid(), date: String(fd.get('date') || today()), type: sessDraft.type, minutes, rpe: sessDraft.rpe, note: String(fd.get('note') || '') };
      if (sessDraft.healthId) s.healthId = sessDraft.healthId;
      if (sessDraft.hr) s.hr = sessDraft.hr;
      if (sessDraft.feel) s.feel = sessDraft.feel;
      if (sessDraft.planId && sessDraft.label) s.title = String(sessDraft.label).slice(0, 80);
      if (sessDraft.cover) s.cover = sessDraft.cover;
      if (sessDraft.photo) s.photo = sessDraft.photo;
      const planId = sessDraft.planId || null;
      if (sportOf().combat) { if (sessDraft.rounds) s.rounds = sessDraft.rounds; }
      else if (sportOf().kind === 'mosjon' || sportOf().kind === 'styrke' || sportOf().kind === 'teknikk' || sportOf().kind === 'funksjonell') { /* ingen teller */ }
      else if (sessDraft.sprints) s.sprints = sessDraft.sprints;
      logSession(s, planId);
      sessDraft = null;
      return [isPaid() ? 'Økt lagret i loggen og planen · belastning ' + Math.round(PC.sessionLoad(s)) : 'Økt lagret i loggen og planen'];
    },
    test(fd) {
      const value = numOrNull(fd.get('value'));
      if (value == null) return ['Skriv inn en verdi', true];
      progTest = String(fd.get('test'));
      state.tests.push({ id: uid(), date: String(fd.get('date') || today()), test: progTest, value, note: String(fd.get('note') || '').trim() });
      touch();
      return ['Måling lagret'];
    },
    goal(fd) {
      const text = String(fd.get('text') || '').trim();
      if (!text) return ['Skriv hva målet er', true];
      state.goals.push({ id: uid(), text, kind: String(fd.get('kind') || 'prosess').slice(0, 80), due: fd.get('due') || null, done: false });
      touch();
      return ['Mål lagt til'];
    },
    injury(fd) {
      const part = String(fd.get('part') || '');
      const side = String(fd.get('side') || '');
      const bp = BODY_PARTS[part];
      const area = part === 'annet' || !bp ? String(fd.get('areaText') || fd.get('area') || '').trim().slice(0, 60)
        : tr(bp[0]) + (bp[1] && side ? ` · ${tr(side)}` : '');
      if (!area) return [part === 'annet' ? 'Skriv hvor det gjør vondt' : 'Trykk der det gjør vondt', true];
      state.injuries.push({ id: uid(), area, severity: numOrNull(fd.get('severity')) ?? 0, startDate: today(), status: String(fd.get('status') || 'aktiv').slice(0, 80), note: String(fd.get('note') || '') });
      touch();
      return ['Registrert'];
    },
    async remind(fd) {
      const to = fd.getAll('to');
      if (!to.length) return ['Velg hvem som skal få påminnelsen', true];
      const type = String(fd.get('rtype') || 'innsjekk');
      const when = String(fd.get('when') || today());
      const time = String(fd.get('time') || '');
      const note = String(fd.get('note') || '').trim();
      const day = when === today() ? tr('i dag') : when === PC.addDays(today(), 1) ? tr('i morgen') : shortDate(when, { weekday: 'long', day: 'numeric', month: 'short' });
      const at = `${day}${time ? ` ${tr('kl.')} ${time}` : ''}`;
      const head = type === 'innsjekk' ? `${tr('Husk innsjekken')} ${at}.` : type === 'mote' ? `${tr('Påminnelse: møte')} ${at}.` : type === 'frist' ? `${tr('Påminnelse: frist')} ${at}.` : `${tr('Påminnelse')} (${at}):`;
      if (type === 'annet' && !note) return ['Skriv hva påminnelsen gjelder', true];
      const text = `${head}${note ? ' ' + note : ''}`;
      if (!Chat.threads) await Chat.loadThreads();
      let n = 0;
      for (const id of to) {
        const th = Chat.byPerson(id);
        if (!th) continue;
        await api('POST', `/api/chat/${th.linkId}`, { text });
        n++;
      }
      Chat.loadThreads();
      return [n === 1 ? 'Påminnelse sendt' : `Påminnelse sendt til ${n}`];
    },
    weigh(fd) {
      const kg = numOrNull(fd.get('kg'));
      if (kg == null || kg < 25 || kg > 250) return ['Skriv inn vekten i kg', true];
      const date = String(fd.get('date') || today());
      const fat = numOrNull(String(fd.get('fatPct') || '').replace(',', '.'));
      const waist = numOrNull(String(fd.get('waistCm') || '').replace(',', '.'));
      if (fat != null && (fat < 3 || fat > 60)) return ['Fettprosent må være mellom 3 og 60', true];
      if (waist != null && (waist < 40 || waist > 200)) return ['Midjemål må være mellom 40 og 200 cm', true];
      const entry = { id: uid(), date, kg: Math.round(kg * 10) / 10 };
      if (fat != null) entry.fatPct = Math.round(fat * 10) / 10;
      if (waist != null) entry.waistCm = Math.round(waist * 10) / 10;
      state.weighIns = (state.weighIns || []).filter((x) => x.date !== date).concat(entry);
      const c = state.checkins.find((x) => x.date === date);
      if (c) c.bodyMassKg = Math.round(kg * 10) / 10;
      const a = state.athlete;
      if (!a.weightAt || date >= a.weightAt) { a.weightKg = Math.round(kg * 10) / 10; a.weightAt = date; }
      touch();
      return ['Veiing lagret'];
    },
    weight(fd) {
      state.athlete.targetWeightKg = numOrNull(fd.get('targetWeightKg'));
      state.athlete.weighInDate = fd.get('weighInDate') || null;
      touch();
      return ['Vektmål lagret'];
    },
    review(fd) {
      const weekStart = String(fd.get('weekStart'));
      const ratings = {};
      for (const k of ['progresjon', 'soevn', 'helse', 'motivasjon']) {
        const v = numOrNull(fd.get('r_' + k));
        if (v != null) ratings[k] = Math.min(10, Math.max(1, v));
      }
      const prev = state.reviews.find((r) => r.weekStart === weekStart);
      const rev = {
        id: prev ? prev.id : uid(), weekStart, ratings,
        highlights: String(fd.get('highlights') || ''), problems: String(fd.get('problems') || ''),
        nextFocus: String(fd.get('nextFocus') || ''), coachNote: String(fd.get('coachNote') || ''),
        tags: fd.getAll('tag').map(String).filter((k) => WEEK_TAG_TXT[k]),
      };
      state.reviews = state.reviews.filter((r) => r.weekStart !== weekStart).concat(rev);
      touch();
      return ['Ukeoppfølging lagret'];
    },
    athlete(fd) {
      const a = state.athlete;
      const prev = { sport: a.sport, sex: a.sex, birthYear: a.birthYear, heightCm: a.heightCm, goal: a.goal, activity: a.activity, weight: latestWeight() };
      const before = needFor();
      if (fd.has('name')) a.name = String(fd.get('name') || '').trim();
      a.sport = PC.SPORTS[fd.get('sport')] ? String(fd.get('sport')) : a.sport || 'mosjon';
      a.sportName = PC.SPORTS[a.sport].other ? String(fd.get('sportName') || '').trim().slice(0, 40) : '';
      const goal = String(fd.get('goal') || '').trim();
      a.goal = PC.GOALS[goal] ? goal : goal ? goal.slice(0, 80) : null;
      if (fd.has('phase')) a.phase = String(fd.get('phase') || 'akkumulering').slice(0, 80);
      const by = numOrNull(fd.get('birthYear'));
      a.birthYear = by && by >= 1920 && by <= new Date().getFullYear() - 8 ? Math.round(by) : null;
      const hc = numOrNull(fd.get('heightCm'));
      a.heightCm = hc && hc >= 120 && hc <= 230 ? Math.round(hc) : null;
      const wk = numOrNull(String(fd.get('weightKg') || '').replace(',', '.'));
      if (wk && wk >= 30 && wk <= 250 && wk !== prev.weight) { a.weightKg = Math.round(wk * 10) / 10; a.weightAt = today(); }
      a.sex = ['mann', 'kvinne'].includes(fd.get('sex')) ? fd.get('sex') : null;
      if (fd.has('cycle') || fd.has('name')) {
        const wantCycle = a.sex === 'kvinne' && fd.get('cycle') === '1';
        // Syklusen settes opp før den slås på: uten en mensstart kan ingenting regnes ut.
        if (wantCycle && !(state.periods || []).length) afterSubmit = () => openSheet('cycle-setup');
        a.cycle = wantCycle && !!(state.periods || []).length;
      } else if (a.sex !== 'kvinne') a.cycle = false;
      a.activity = PC.ACTIVITY[fd.get('activity')] ? String(fd.get('activity')) : 'lav';
      touch();
      const after = needFor();
      // Hva endringen betyr, i klartekst.
      const changes = [];
      const sportLabel = (id) => tr(PC.SPORTS[id] ? PC.SPORTS[id].label : id);
      if (prev.sport !== a.sport) {
        const tests = sportOf().tests.filter((t) => PC.TESTS[t]).slice(0, 3).map((t) => PC.TESTS[t].label);
        changes.push(`Idrett: ${sportLabel(a.sport)}. Matrådene, karbohydratene på treningsdager og testene under Progresjon (${tests.join(', ')}) følger nå denne idretten.`);
      }
      if (prev.sex !== a.sex) changes.push(a.sex ? `Kjønn: ${a.sex === 'kvinne' ? 'kvinne' : 'mann'}. Hvileforbrenningen er regnet om.${a.sex === 'kvinne' ? ' Du kan følge syklusen under Oppfølging.' : ''}` : 'Kjønn er ikke oppgitt. Appen bruker et snitt.');
      if (prev.birthYear !== a.birthYear && after && after.age != null) changes.push(`Alder: ${after.age} år. ${after.age < 18 ? 'Under 18 får du aldri kaloriunderskudd i målet.' : after.age >= 50 ? 'Fra 50 år anbefales mer protein for å holde på musklene.' : 'Hvileforbrenningen er regnet om.'}`);
      if (prev.heightCm !== a.heightCm && a.heightCm) changes.push(`Høyde: ${a.heightCm} cm. Hvileforbrenningen regnes nå mer nøyaktig.`);
      if (after && prev.weight !== after.weightKg) changes.push(`Vekt: ${fmt(after.weightKg, 1)} kg. Protein og karbohydrater regnes per kilo.`);
      if (prev.goal !== a.goal) changes.push(`Mål: ${tr(PC.GOALS[a.goal] || a.goal || PC.GOALS[PC.goalOf(a)])}.${a.goal === 'vektned' || a.goal === 'vektklasse' ? ' Målet har et lite, rolig underskudd og høyt protein, hvis det er trygt for deg.' : a.goal === 'styrke' ? ' Mer protein og et lite overskudd for å bygge muskler.' : ''}`);
      if (prev.activity !== a.activity) changes.push(`Hverdagen: ${tr(PC.ACTIVITY[a.activity].label)}.`);
      const first = fd.get('onb') === 'first';
      const res = { before: first ? null : before, after, changes: first ? [] : changes, first };
      if (!afterSubmit) afterSubmit = () => openSheet('profile-result', res); // syklusoppsett går foran når det trengs
      return [first ? 'Profilen er lagret' : 'Profil lagret'];
    },
    'meno-setup'(fd) {
      const a = state.athlete;
      const stage = String(fd.get('stage') || '').trim();
      a.menoStage = ['nylig', 'etter'].includes(stage) ? stage : 'ukjent';
      a.menoStageOwn = ['nylig', 'etter', 'ukjent', ''].includes(stage) ? '' : stage.slice(0, 80);
      const by = numOrNull(fd.get('birthYear'));
      if (fd.has('birthYear') && fd.get('birthYear') !== '') {
        if (!by || by < 1920 || by > new Date().getFullYear() - 25) return ['Skriv et gyldig fødselsår', true];
        a.birthYear = Math.round(by);
      }
      a.menoHrt = String(fd.get('hrt') || '').trim().slice(0, 80);
      a.cycleShare = !!fd.get('share');
      a.sex = 'kvinne';
      a.cycle = true;
      a.cycleMode = 'overgang';
      touch();
      tab = 'innsjekk'; sub = 'syklus';
      return ['Lagret'];
    },
    'cycle-setup'(fd) {
      const d = String(fd.get('start') || '');
      if (!/^\d{4}-\d\d-\d\d$/.test(d)) return ['Velg første dag av siste mens', true];
      if (d > today()) return ['Datoen kan ikke være frem i tid', true];
      if (PC.daysBetween(d, today()) > 90) return ['Velg en dato innen de siste tre månedene', true];
      const a = state.athlete;
      const pl = Math.max(1, Math.min(99, Math.round(Number(fd.get('periodLen')) || 5)));
      const cl = Math.max(15, Math.min(99, Math.round(Number(fd.get('cycleLen')) || 28)));
      a.periodLen = pl;
      if (fd.get('unsure') === '1') delete a.cycleLen; else a.cycleLen = cl;
      a.cycleHormonal = String(fd.get('hormonal') || '').trim().slice(0, 80);
      a.cycleShare = !!fd.get('share');
      a.sex = 'kvinne';
      a.cycle = true;
      a.cycleMode = 'syklus';
      state.periods = (state.periods || []).slice();
      const end = PC.addDays(d, pl - 1);
      const near = state.periods.find((p) => Math.abs(PC.daysBetween(p.start, d)) < 10);
      if (near) { near.start = d; if (end < today()) near.end = end; }
      else state.periods.push(end < today() ? { start: d, end } : { start: d });
      touch();
      tab = 'innsjekk'; sub = 'syklus';
      return ['Syklusen er satt opp'];
    },
    async 'soc-set'(fd) {
      const first = fd.get('first') === '1';
      await Social.save({ on: true, bio: String(fd.get('bio') || ''),
        share: { sessions: fd.get('share_sessions') === 'on', tests: fd.get('share_tests') === 'on', activity: fd.get('share_activity') === 'on' } });
      if (first) { Social.view = 'finn'; localStorage.setItem(Social.setupKey(), 'done'); }
      Social.users = null;
      return [first ? 'Profilen er lagret. Her er noen du kanskje kjenner.' : 'Lagret'];
    },
    async 'coach-set'(fd) {
      const id = String(fd.get('id') || '');
      const sec = fd.get('sec');
      const n = (k) => { const v = String(fd.get(k) || '').trim().replace(',', '.'); return v === '' ? null : Number(v); };
      const txt = (k) => String(fd.get(k) || '').trim();
      let patch;
      if (sec === 'food') {
        const kcal = n('kcal');
        if (!(kcal >= 800)) return ['Skriv inn kalorier per dag', true];
        patch = { foodGoal: { kcal, prot: n('prot'), carb: n('carb'), fat: n('fat'), note: txt('note') } };
      } else if (sec === 'load') {
        patch = { load: { change: n('change'), maxRpe: n('maxRpe'), maxSessions: n('maxSessions'), restDays: n('restDays'), note: txt('note') } };
      } else if (sec === 'focus') {
        patch = { focus: txt('focus') };
      } else {
        patch = { checkins: { weekly: fd.get('weekly') === 'on', monthly: fd.get('monthly') === 'on' } };
      }
      await Trener.saveSettings(id, patch);
      return ['Lagret. Utøveren får beskjed.'];
    },
    async 'coach-assess'(fd) {
      const id = String(fd.get('id') || '');
      const ratings = {};
      for (const [k] of ASSESS_KEYS) { const v = fd.get('r_' + k); if (v) ratings[k] = Number(v); }
      const body = { kind: fd.get('kind'), period: String(fd.get('period') || ''), ratings, text: String(fd.get('text') || '').trim(), nextFocus: String(fd.get('nextFocus') || '').trim() };
      if (!body.text && !Object.keys(ratings).length) return ['Skriv en vurdering eller gi en karakter', true];
      await api('POST', `/api/athletes/${id}/assessments`, body);
      if (fd.get('setFocus') === 'on' && body.nextFocus) await api('PUT', `/api/athletes/${id}/settings`, { focus: body.nextFocus });
      await Trener.refresh(id);
      return ['Vurderingen er sendt til utøveren'];
    },
    async 'parent-code'(fd) {
      const code = String(fd.get('code') || '').toUpperCase().replace(/\s/g, '');
      if (code.length < 6) return ['Skriv inn foreldrekoden', true];
      await api('POST', '/api/parents/accept', { code });
      return ['Forespørsel sendt. Barnet må godkjenne.'];
    },
    async 'accept-code'(fd) {
      const code = String(fd.get('code') || '').toUpperCase().replace(/\s/g, '');
      if (code.length < 6) return ['Skriv inn koden du har fått', true];
      try {
        await api('POST', '/api/links/accept', { code });
      } catch (err) {
        if (err.code === 'upgrade_required' && isCoach()) { sub = 'pro'; render(); }
        throw err;
      }
      return ['Forespørsel sendt. Utøveren må godkjenne.'];
    },
    async password(fd) {
      const oldPassword = String(fd.get('oldPassword') || '');
      const newPassword = String(fd.get('newPassword') || '');
      if (newPassword.length < 8) return ['Nytt passord må ha minst 8 tegn', true];
      const r = await api('POST', '/api/password', { oldPassword, newPassword });
      me = r.user;
      saveMe();
      return ['Passordet er byttet'];
    },
    async 'admin-purge'(fd) {
      const c = String(fd.get('confirm') || '').trim().toUpperCase();
      if (c !== 'SLETT') return ['Skriv SLETT for å bekrefte', true];
      if (!confirm('Slette alle andre brukere og alle dataene deres for godt?')) return ['Ikke slettet', true];
      const r = await api('POST', '/api/admin/purge', { confirm: 'SLETT' });
      await loadAdminUsers();
      return [`${r.deleted} brukere er slettet`];
    },
    async 'delete-account'(fd) {
      const password = String(fd.get('password') || '');
      if (!password) return ['Skriv passordet ditt', true];
      if (!confirm('Slette kontoen og alle data for godt?')) return ['Ikke slettet', true];
      await api('DELETE', '/api/account', { password });
      clearSession();
      state = emptyState();
      localStorage.removeItem(LOCAL_KEY);
      localStorage.removeItem(OWNER_KEY);
      saveLocal();
      tab = 'hjem';
      sub = null;
      return ['Kontoen er slettet'];
    },
    async plandone(fd) {
      const id = String(fd.get('id') || '');
      const rpe = numOrNull(fd.get('rpe'));
      if (rpe == null) return ['Velg hvor hardt det var', true];
      await Plan.update(id, { doneMinutes: numOrNull(fd.get('minutes')), doneRpe: rpe });
      Social.stale();
      if (Plan.backlog) Plan.backlog = Plan.backlog.filter((y) => y.id !== id);
      if (fd.get('chain') && Plan.backlog && Plan.backlog.length) { const nx = Plan.backlog[0].id; afterSubmit = () => openSheet('plan-done', nx + '|chain'); }
      return ['Lagret'];
    },
    async auth(fd) {
      const username = String(fd.get('username') || '').trim().toLowerCase();
      const password = String(fd.get('password') || '');
      const keep = !!fd.get('keep');
      localStorage.setItem(KEEP_KEY, keep ? '1' : '0');
      if (fd.get('remember') && username) localStorage.setItem(REMEMBER_KEY, username); else localStorage.removeItem(REMEMBER_KEY);
      if (authMode === 'register') {
        const name = String(fd.get('name') || '').trim();
        if (!name) return ['Skriv navnet ditt', true];
        const signupCode = String(fd.get('signupCode') || '').trim();
        if (signupRequired && !signupCode) return ['Skriv inn registreringskoden', true];
        if (!fd.get('consent')) return ['Du må bekrefte alder og vilkår', true];
        const data = await api('POST', '/api/register', { username, password, name, role: authRole, signupCode, consent: true });
        await afterAuth(data, keep);
      } else {
        const data = await api('POST', '/api/login', { username, password });
        await afterAuth(data, keep);
      }
      return ['Velkommen'];
    },
  };

  // ---------- Handlinger ----------

  async function loadLinks() {
    if (!token) return;
    try {
      links = await api('GET', '/api/links');
    } catch (e) { links = links || { asAthlete: [], asFollower: [] }; }
    await loadParents();
    await loadCoachSet();
  }

  // Moderator bytter mellom utøver- og coachvisning. Egne data og oppfølging hentes på nytt.
  async function switchModView(view) {
    if (view === modView()) return;
    localStorage.setItem(MOD_VIEW_KEY, view === 'coach' ? 'coach' : 'utover');
    Plan.reset();
    Chat.reset();
    followed = null;
    render();
    await loadLinks();
    if (isFollower()) await loadFollowed();
    else { await pullData(); if (state._pending) scheduleSync(); }
    toast(view === 'coach' ? 'Coachvisning' : 'Utøvervisning');
    render();
  }

  // Henter utøverne treneren følger. Flere kall samtidig deler samme henting, og listen byttes ut i ett
  // stykke når alt er hentet. Før kunne to samtidige hentinger skrive inn i samme liste, så antallet
  // hoppet mens den lastet og samme utøver kunne dukke opp to til fire ganger.
  let followedLoading = null;
  function loadFollowed() {
    if (!token || !isFollower()) { followed = followed || []; return Promise.resolve(); }
    if (followedLoading) return followedLoading;
    followedLoading = (async () => {
      await loadLinks();
      const seen = new Set();
      const approved = ((links && links.asFollower) || []).filter((l) => l.status === 'approved' && !seen.has(l.athleteId) && seen.add(l.athleteId));
      followed = await Promise.all(approved.map(async (l) => {
        if (l.locked) return { athleteId: l.athleteId, locked: true, summary: { name: l.person, empty: true } };
        try {
          const r = await api('GET', `/api/athletes/${l.athleteId}/summary`);
          return { athleteId: l.athleteId, summary: r.summary };
        } catch (e) {
          return { athleteId: l.athleteId, summary: { name: l.person, empty: true } };
        }
      }));
    })().finally(() => { followedLoading = null; });
    return followedLoading;
  }

  function exportJson() {
    const payload = Object.assign({}, state);
    delete payload._pending;
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `performance-coach-${today()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast('Eksport startet');
  }

  async function importFile(file) {
    try {
      const obj = JSON.parse(await file.text());
      if (!obj || obj.version !== 1 || !Array.isArray(obj.sessions) || !Array.isArray(obj.checkins)) throw new Error('format');
      if (!confirm('Erstatte dataene på denne enheten med filen?')) return;
      state = normalize(obj);
      touch();
      toast('Data importert');
    } catch (e) {
      toast('Kunne ikke importere: ugyldig fil', true);
    }
  }

  function startWizard() {
    wiz = { step: 0, draft: {} };
    const done = state.checkins.find((c) => c.date === today());
    if (done) wiz.draft = Object.assign({}, done);
    const h = Health.enabled() ? Health.today() : null;
    if (h) {
      wiz.fromHealth = [];
      const fill = (k, v) => { if (v != null && wiz.draft[k] == null) { wiz.draft[k] = v; wiz.fromHealth.push(k); } };
      fill('sleepHours', h.sleepHours);
      fill('hrv', h.hrv);
      fill('restingHr', h.restingHr);
      fill('bodyMassKg', h.weightKg);
    }
    wiz.draft.pain = wiz.draft.pain || [];
    for (const p of wiz.draft.pain) wiz.draft['pain__' + (state.injuries.find((i) => i.area === p.area) || {}).id] = p.score;
  }

  function saveWizard(extra) {
    const d = wiz.draft;
    const pain = [];
    for (const inj of state.injuries.filter((i) => i.status !== 'gjenopptatt')) {
      const v = d['pain__' + inj.id];
      if (v != null) pain.push({ area: inj.area, score: v });
    }
    const prev = state.checkins.find((c) => c.date === today());
    const c = {
      id: prev ? prev.id : uid(), date: today(),
      sleepHours: d.sleepHours ?? null,
      sleepQuality: d.sleepQuality ?? null, fatigue: d.fatigue ?? null, soreness: d.soreness ?? null,
      mood: d.mood ?? null, stress: d.stress ?? null, digestion: d.digestion ?? null,
      hrv: numOrNull(extra.hrv), restingHr: numOrNull(extra.restingHr), bodyMassKg: numOrNull(extra.weight),
      pain, note: String(extra.note || ''),
    };
    if ((wiz.fromHealth && wiz.fromHealth.length) || (prev && prev.fromHealth)) c.fromHealth = true;
    state.checkins = state.checkins.filter((x) => x.date !== c.date).concat(c);
    touch();
    const single = wiz.single;
    wiz = null;
    tab = 'hjem';
    toast(single ? 'Svaret er endret' : 'Innsjekk lagret');
  }

  // ---------- Hendelser ----------

  // ---------- Tydelig trykk ----------
  // Markerer elementet man trykker på (.pressed) til fingeren slippes, minst 180 ms, så korte trykk også synes.
  // Avbrytes når man begynner å scrolle. I mobilappen gir trykket også en liten vibrasjon.
  const PRESSABLE = 'button, a, label.btn, .tap, .item, .setting, [data-action], [data-open-sheet], [data-sub], [data-tab], [data-go], .seg4 label';
  let pressedEl = null, pressedAt = 0, pressStart = null;
  function releasePress() {
    const el = pressedEl;
    if (!el) return;
    pressedEl = null;
    const wait = Math.max(0, 180 - (Date.now() - pressedAt));
    setTimeout(() => el.classList.remove('pressed'), wait);
  }
  document.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    const el = e.target.closest(PRESSABLE);
    if (!el || el.disabled || el.getAttribute('aria-disabled') === 'true') return;
    releasePress();
    pressedEl = el;
    pressedAt = Date.now();
    pressStart = { x: e.clientX, y: e.clientY };
    el.classList.add('pressed');
  }, { passive: true });
  document.addEventListener('pointermove', (e) => {
    if (pressedEl && pressStart && Math.hypot(e.clientX - pressStart.x, e.clientY - pressStart.y) > 10) {
      pressedEl.classList.remove('pressed');
      pressedEl = null;
    }
  }, { passive: true });
  document.addEventListener('pointerup', releasePress, { passive: true });
  document.addEventListener('pointercancel', () => { if (pressedEl) { pressedEl.classList.remove('pressed'); pressedEl = null; } }, { passive: true });
  function haptic() {
    const H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
    if (H && isNative()) { try { H.impact({ style: 'LIGHT' }); } catch (err) { /* eldre app */ } }
  }
  document.addEventListener('click', (e) => { if (e.target.closest(PRESSABLE)) haptic(); }, true);

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('#chat-root')) {
      const a = t.closest('[data-action]');
      if (!a) return;
      e.preventDefault();
      if (a.dataset.action === 'athlete-open') { openAthlete(a.dataset.id); return; }
      Chat.action(a.dataset.action, a.dataset.id);
      return;
    }
    if (t.closest('[data-ex-close]') || (t.matches('[data-ex-close-backdrop]') && e.target === t)) { closeExercise(); return; }
    if (t.matches('[data-jv-close-backdrop]') && e.target === t) { Jump.close(); return; }
    if (t.closest('#ex-root')) { exViewClick(t); return; }
    const sx = t.closest('[data-sex]');
    if (sx && sx.closest('form')) {
      e.preventDefault();
      const form = sx.closest('form');
      form.elements.sex.value = sx.dataset.sex;
      form.querySelectorAll('[data-sex]').forEach((b) => b.setAttribute('aria-pressed', String(b === sx)));
      const c = form.querySelector('.cycle-opt'); if (c) c.hidden = sx.dataset.sex !== 'kvinne';
      profLivePaint(form);
      return;
    }
    const cs = t.closest('[data-cyc-step]');
    if (cs) {
      e.preventDefault();
      const k = cs.dataset.cycStep;
      const inp = cs.closest('form').elements[k];
      const v = Math.max(Number(cs.dataset.lo), Math.min(Number(cs.dataset.hi), Number(inp.value) + Number(cs.dataset.d)));
      inp.value = v;
      const out = document.getElementById('cyc-' + k); if (out) out.textContent = `${v} ${tr('dager')}`;
      if (k === 'cycleLen') { const u = cs.closest('form').elements.unsure; if (u) u.checked = false; }
      return;
    }
    const sp = t.closest('[data-sport]');
    if (sp) {
      e.preventDefault();
      const id = sp.dataset.sport; const x = PC.SPORTS[id]; const form = sp.closest('form');
      form.elements.sport.value = id;
      $$('[data-sport]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.sport === id)));
      const k = $('#sport-kind'); if (k) k.textContent = tr(PC.KINDS[x.kind]);
      const o = form.querySelector('.sport-other'); if (o) o.hidden = !x.other;
      if (!state.athlete.goal) form.elements.goal.value = PC.goalOf({ sport: id });
      profLivePaint(form);
      return;
    }
    if (t.closest('.exsec, #exp-root, [data-ex-view]') && exFormClick(t, e)) return;
    const go = t.closest('[data-go]');
    if (go) {
      e.preventDefault();
      if (go.closest('.sheet')) closeSheet();
      if (go.dataset.go !== tab) AI.reset();
      tab = go.dataset.go;
      sub = go.dataset.sub || null;
      if (go.dataset.planPick) proPick = go.dataset.planPick;
      if (FOLG_SUBS.includes(sub)) tab = isFollower() ? 'hjem' : 'innsjekk';
      if (tab === 'innsjekk') wiz = null;
      if (sub === 'folgere') loadLinks().then(render);
      if (sub === 'pro') refreshMe().then(render).catch(() => {});
      render();
      return;
    }
    const tabBtn = t.closest('[data-tab]');
    if (tabBtn) {
      e.preventDefault();
      if (tab === 'innsjekk' && tabBtn.dataset.tab !== 'innsjekk') wiz = null;
      AI.reset();
      sub = null;
      tab = tabBtn.dataset.tab;
      if (tab === 'mer' || tab === 'innsjekk') loadLinks().then(render);
      if (tab === 'innsjekk' || (tab === 'hjem' && isFollower())) Chat.loadThreads().then(render);
      if (tab === 'hjem' && isFollower()) { loadFollowed().then(render); }
      if (tab === 'hjem' && !isFollower() && Plan.week) Plan.week = weekStartOf(today());
      render();
      window.scrollTo(0, 0);
      return;
    }
    const subBtn = t.closest('[data-sub]');
    if (subBtn && subBtn.closest('#app')) {
      e.preventDefault();
      sub = subBtn.dataset.sub || null;
      // Fra Ukestruktur åpnet i Plan: andre undersider hører hjemme under Oppfølging.
      if (tab === 'plan' && sub && sub !== 'ukestruktur') tab = isFollower() ? 'hjem' : 'innsjekk';
      if (sub === 'folgere') loadLinks().then(render);
      if (sub === 'admin') { adminReset = null; loadAdminUsers().then(render); }
      if (sub === 'foreldre') loadParents().then(render);
      if (sub === 'barn' && parentSel) ParentView.drop(parentSel);
      if (sub === 'pro') refreshMe().then(render).catch(() => {});
      render();
      return;
    }
    const pick = t.closest('[data-pick]');
    if (pick) {
      const kind = pick.dataset.pick;
      if (kind === 'type' && sessDraft) { sessDraft.type = pick.dataset.value; sessDraft.typeOwn = false; }
      if (kind === 'type-own' && sessDraft) { sessDraft.typeOwn = true; if (SESSION_TYPES[sessDraft.type]) sessDraft.type = ''; setTimeout(() => { const i = $('#sess-type-own'); if (i) i.focus(); }, 60); }
      if (kind === 'test') progTest = pick.dataset.value;
      if (kind === 'feel' && sessDraft) { sessDraft.feel = Number(pick.dataset.value); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
      render();
      return;
    }
    const qmin = t.closest('[data-qmin]');
    if (qmin && sessDraft) { sessDraft.minutes = Number(qmin.dataset.qmin); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    const stepBtn = t.closest('[data-step]');
    if (stepBtn && sessDraft) {
      const k = stepBtn.dataset.step;
      const d = Number(stepBtn.dataset.d);
      const min = k === 'minutes' ? 5 : 0;
      const max = k === 'minutes' ? 300 : 50;
      sessDraft[k] = Math.max(min, Math.min(max, sessDraft[k] + d));
      const y = window.scrollY; render(); window.scrollTo(0, y);
      return;
    }
    const openSum = t.closest('[data-open-summary]');
    if (openSum) { openAthlete(openSum.dataset.openSummary); return; }
    const openSh = t.closest('[data-open-sheet]');
    if (openSh) { openSheet(openSh.dataset.openSheet, openSh.dataset.id); return; }
    const rset = t.closest('[data-rpe-set]');
    if (rset) {
      const f = rset.closest('form');
      if (f && f.elements.rpe) { f.elements.rpe.value = rset.dataset.rpeSet; f.elements.rpe.dispatchEvent(new Event('input', { bubbles: true })); }
      return;
    }
    const preset = t.closest('[data-plan-preset]');
    if (preset) {
      const form = preset.closest('form');
      form.elements.title.value = preset.dataset.planPreset;
      if (preset.dataset.type) form.elements.sessionType.value = preset.dataset.type;
      return;
    }
    if (t.closest('[data-close]') || (t.matches('[data-close-backdrop]') && e.target === t)) { closeSheet(); return; }
    const pwBtn = t.closest('[data-pw-toggle]');
    if (pwBtn) { const i = pwBtn.parentElement.querySelector('input'); const on = i.type === 'password'; i.type = on ? 'text' : 'password'; pwBtn.setAttribute('aria-pressed', String(on)); pwBtn.setAttribute('aria-label', tr(on ? 'Skjul passord' : 'Vis passord')); pwBtn.innerHTML = glyph(on ? 'eyeoff' : 'eye'); return; }
    const authModeBtn = t.closest('[data-auth-mode]');
    if (authModeBtn) { authMode = authModeBtn.dataset.authMode; render(); return; }
    const roleBtn = t.closest('[data-auth-role]');
    if (roleBtn) { authRole = roleBtn.dataset.authRole; render(); return; }
    const notifBtn = t.closest('[data-notif]');
    if (notifBtn) { e.preventDefault(); Notif.open(notifBtn.dataset.notif); return; }
    const themeBtn = t.closest('[data-theme-set]');
    if (themeBtn && window.PCTheme) {
      window.PCTheme.set(themeBtn.dataset.themeSet);
      render();
      toast({ system: 'Følger telefonen', light: 'Lys modus', dark: 'Mørk modus' }[themeBtn.dataset.themeSet]);
      return;
    }
    const advBtn = t.closest('[data-adv-day]');
    if (advBtn) { const i = Number(advBtn.dataset.advDay); advDay = advDay === i ? null : i; render(); return; }
    const ccBtn = t.closest('[data-cc]');
    if (ccBtn) { ccOpen = ccOpen === ccBtn.dataset.cc ? null : ccBtn.dataset.cc; render(); return; }
    const trendBtn = t.closest('[data-home-trend]');
    if (trendBtn) { homeTrend = trendBtn.dataset.homeTrend; render(); return; }
    const modBtn = t.closest('[data-mod-view]');
    if (modBtn && isMod()) { switchModView(modBtn.dataset.modView); return; }
    const wizSetBtn = t.closest('[data-wiz-set]');
    if (wizSetBtn && wiz) {
      wiz.draft[wizSetBtn.dataset.wizSet] = Number(wizSetBtn.dataset.v);
      advanceWizard();
      return;
    }
    const wizStepBtn = t.closest('[data-wiz-step]');
    if (wizStepBtn && wiz) {
      const k = wizStepBtn.dataset.wizStep;
      const v = (wiz.draft[k] ?? 7) + Number(wizStepBtn.dataset.d);
      wiz.draft[k] = Math.max(0, Math.min(14, Math.round(v * 2) / 2));
      render();
      return;
    }
    if (t.closest('[data-wiz-next]') && wiz) { advanceWizard(); return; }
    if (t.closest('[data-wiz-back]') && wiz) { wiz.step = Math.max(0, wiz.step - 1); render(); return; }
    const hit = t.closest('[data-food-hit]');
    if (hit) {
      const list = hit.dataset.list === 'recent' ? Food.recent() : hit.dataset.list === 'dishes' ? (state.dishes || []).map(dishItem) : Array.isArray(Food.results) ? Food.results : [];
      const item = list[Number(hit.dataset.foodHit)];
      if (hit.dataset.meal) Food.meal = hit.dataset.meal;
      if (hit.dataset.date) Food.date = hit.dataset.date;
      if (item) { Food.pick = item; openSheet('food-amount'); }
      return;
    }
    const recPick = t.closest('[data-rec-pick]');
    if (recPick && Array.isArray(Recipe.searchResults)) { Recipe.pick(Recipe.searchRow, Recipe.searchResults[Number(recPick.dataset.recPick)]); return; }
    const unitBtn = t.closest('[data-amt-unit]');
    if (unitBtn && Food.previewItem) { amtPickUnit(Food.amtItem(), unitBtn.dataset.amtUnit); return; }
    const amtStepBtn = t.closest('[data-amt-step]');
    if (amtStepBtn && Food.previewItem) { amtStep(Food.amtItem(), Number(amtStepBtn.dataset.amtStep)); return; }
    const recRow = t.closest('[data-rec-x],[data-rec-undo],[data-rec-swap],[data-rec-alt]');
    if (recRow && Recipe.lines) {
      const d = recRow.dataset, i = Number(d.recX ?? d.recUndo ?? d.recSwap ?? d.recAlt), l = Recipe.lines[i];
      if (!l) return;
      if (d.recX != null) { l.off = true; if (Recipe.searchRow === i) Recipe.searchRow = null; }
      else if (d.recUndo != null) { l.off = false; if (!(l.grams > 0) && l.item) Recipe.pick(i, l.item); }
      else if (d.recAlt != null) { Recipe.pick(i, l.options[Number(d.j)]); return; }
      else {
        Recipe.searchRow = i; Recipe.searchResults = null; paintRecipe();
        const q = $('#rec-q'); if (q) { q.focus(); q.select(); Recipe.search(q.value); }
        return;
      }
      const y = window.scrollY; paintRecipe(); paintRecipeSum(); window.scrollTo(0, y);
      return;
    }
    const recUnit = t.closest('[data-rec-unit]');
    if (recUnit && Recipe.lines) { recAmtPick(Number(recUnit.dataset.recUnit), recUnit.dataset.k); return; }
    const act = t.closest('[data-action]');
    if (!act) return;
    handleAction(act, e);
  });

  function advanceWizard() {
    if (wiz.single) {
      // Ett svar endret fra Oppfølging: lagre med en gang og bli der.
      const d = wiz.draft;
      saveWizard({ hrv: d.hrv, restingHr: d.restingHr, weight: d.bodyMassKg, note: d.note });
      tab = 'innsjekk';
      render();
      return;
    }
    const steps = wizSteps();
    if (wiz.step >= steps.length - 1) { render(); return; }
    wiz.step++;
    render();
  }

  async function planAction(action, id, btn) {
    try {
      if (action === 'plan-week') {
        Plan.week = id === '0' ? weekStartOf(today()) : PC.addDays(Plan.week, 7 * Number(id));
      } else if (action === 'plan-jump' && planView === 'dag') {
        planDaySel = id;
      } else if (action === 'plan-dstep') {
        const nd = PC.addDays(planDaySel || today(), Number(id));
        const wk = weekStartOf(nd);
        planDaySel = nd;
        if (wk !== Plan.week) Plan.week = wk; else { render(); return; }
      } else if (action === 'plan-jump') {
        const el = document.getElementById('day-' + id);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      } else if (action === 'plan-reload') {
        Plan.loadedKey = null;
      } else if (action === 'plan-athlete') {
        Plan.athleteId = id;
        Plan.loadedKey = null;
        closeSheet();
        tab = 'plan';
      } else if (action === 'plan-toggle') {
        const x = Plan.find(id);
        if (!x) return;
        const was = x.done;
        // Åpent punkt: velg Fullført eller Ikke fullført. Lukket punkt: åpnes igjen.
        if (!was) { openSheet('plan-mark', id); return; }
        btn.disabled = true;
        await Plan.update(id, { done: false, missed: false });
        if ($('#sheet-root').innerHTML) openSheet('plan-item', id);
        if (!was) toast('Gjort');
      } else if (action === 'plan-delete') {
        if (!confirm('Slette dette fra planen?')) return;
        await Plan.remove(id);
        closeSheet();
        toast('Slettet');
      } else if (action === 'plan-hist-add') {
        const date = btn.dataset.date || today();
        const item = planHistItem(id, date);
        if (!item) { toast(tr('Fant ikke dette i loggen lenger'), true); return; }
        btn.disabled = true;
        await Plan.add([item]);
        btn.classList.add('added');
        const dayIdx = (new Date(date + 'T12:00:00').getDay() + 6) % 7;
        toast(`${item.title} ${tr('lagt inn')} ${tr(DAY_NAMES[dayIdx]).toLowerCase()} ${shortDate(date)}`);
        Plan.week = weekStartOf(date);
        Plan.loadedKey = null;
        Plan.load();
        return;
      } else if (action === 'plan-move') {
        const date = btn.dataset.date;
        const x = Plan.find(id);
        if (!x || !date || x.date === date) return;
        await Plan.update(id, { date });
        Plan.loadedKey = null;
        closeSheet();
        const dayIdx = (new Date(date + 'T12:00:00').getDay() + 6) % 7;
        toast(`${tr('Flyttet til')} ${tr(DAY_NAMES[dayIdx]).toLowerCase()} ${shortDate(date)}`);
      } else if (action === 'plan-tpl-del') {
        if (!confirm(`Slette malen «${btn.dataset.name}»? Planer der den allerede er brukt, endres ikke.`)) return;
        await Templates.remove(id);
        const el = $('#tpl-body');
        if (el) el.innerHTML = tplListHtml();
        toast('Malen er slettet');
        return;
      } else if (action === 'plan-copy' || action === 'plan-copy-prev') {
        if (action === 'plan-copy-prev') {
          const cur = Plan.week;
          Plan.week = PC.addDays(cur, -7);
          await Plan.load();
          const n = await Plan.copyWeek(1);
          Plan.week = cur;
          Plan.loadedKey = null;
          toast(n ? `Hentet ${n} punkter fra forrige uke` : 'Forrige uke var tom');
        } else {
          const weeks = Number(id);
          let n = 0;
          for (let w = 1; w <= weeks; w++) n += await Plan.copyWeek(w);
          toast(weeks > 1 ? `Uken er gjentatt ${weeks} ganger (${n} punkter)` : `Kopiert ${n} punkter til neste uke`);
        }
      } else if (action === 'plan-start') {
        const x = Plan.find(id);
        if (!x) return;
        closeSheet();
        Rec.begin(x);
      } else if (action === 'plan-quick') {
        // S2: planlagt økt registreres som planlagt, med tid og innsats fra planen. Se G3 i docs/DESIGN.md.
        const x = Plan.find(id);
        if (!x || x.done) return;
        const s = { id: uid(), date: x.date, type: x.sessionType || 'styrke', minutes: x.minutes || PC.estimateMinutes(x.exercises) || 60, rpe: x.rpe, note: '' };
        if (x.title) s.title = String(x.title).slice(0, 80);
        logSession(s, x.id);
        x.done = true; x.sessionId = s.id;
        toast(tr('Logget som planlagt'));
      } else if (action === 'plan-log') {
        const x = Plan.find(id);
        if (!x) return;
        sessDraft = { step: 2, type: x.sessionType || 'styrke', minutes: x.minutes || 60, rpe: x.rpe != null ? x.rpe : 5, sprints: 0, rounds: 0,
          note: '', date: x.date, planId: x.id, label: x.title };
        sessFromPlan = true;
        closeSheet();
        tab = 'okter';
        window.scrollTo(0, 0);
      }
    } catch (err) {
      toast(err.message || 'Noe gikk galt', true);
    }
    render();
  }

  // Snarveiene for treneren: planlegg uke, vurdering eller justering for én utøver.
  async function coachDo(id, kind) {
    closeSheet();
    if (kind === 'msg') { Chat.openWith(id); return; }
    if (kind === 'plan' || kind === 'plan-next') {
      Plan.athleteId = id;
      Plan.loadedKey = null;
      if (kind === 'plan-next') { Plan.week = PC.addDays(weekStartOf(today()), 7); planDaySel = Plan.week; }
      tab = 'plan';
      render(); window.scrollTo(0, 0);
      return;
    }
    if (kind === 'uke' || kind === 'mnd') { openSheet('coach-assess', { id, kind }); return; }
    if (kind === 'juster') openSheet('coach-adjust-menu', id);
  }

  async function handleAction(btn, e) {
    const action = btn.dataset.action;
    const id = btn.dataset.id;
    if (action && (action.startsWith('ws-') || action.startsWith('ev-'))) { wsAct(action, id, btn); return; }
    if (action && action.startsWith('ns-')) { await nsAct(action, id); return; }
    if (action === 'chat-open') { closeSheet(); Chat.open(id); return; }
    if (action === 'pro-pick') { proPick = id; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (action === 'intro-open') { Intro.open(); return; }
    if (action === 'kart-start') { Kart.open(); return; }
    if (action === 'kart-fokus') { Kart.open('fokus'); return; }
    if (action === 'kart-dom') { Kart.open(id); return; }
    if (action === 'prof-done') {
      closeSheet();
      // Ny profil: lag en normal uke, så kartleggingen.
      if (id === 'first' && !state.normalWeek) { openSheet('ws-setup', 'first'); return; }
      if (id === 'first' && !profileDone()) { Kart.open(); return; }
      tab = 'hjem'; sub = null; render(); window.scrollTo(0, 0); return;
    }
    if (action === 'phase-set') {
      const p = PC.PHASES.find((x) => x.id === id);
      if (!p) return;
      state.athlete.phase = p.id; phaseOpen = null; touch();
      toast(tr('Fase') + ': ' + tr(p.short));
      render();
      const el = $('#phase-sec'); if (el) el.scrollIntoView({ block: 'start' });
      return;
    }
    if (action === 'phase-show') {
      phaseOpen = id; render();
      const el = $('#ph-' + id); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
      return;
    }
    if (action === 'phase-go') { tab = 'mer'; sub = 'plan'; render(); setTimeout(() => { const el = $('#phase-sec'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); return; }
    if (action === 'phase-jump') { const el = $('#phase-sec'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; }
    if (action === 'soc-open') { await Social.open(btn.dataset.kind || 'feed', id || null); return; }
    if (action === 'soc-close') { Social.close(); return; }
    if (action === 'soc-view') { Social.view = id; Social.profile = null; Social.showN = 10; if (id === 'feed') Social.feed = null; if (id === 'finn') { Social.users = null; Social.loadMe().then(render); } render(); socTop(); return; }
    if (action === 'soc-user') {
      closeSheet();
      if (me && id === me.id) { Social.view = 'meg'; Social.profile = null; render(); socTop(); return; }
      await Social.openProfile(id); return;
    }
    if (action === 'soc-follow' || action === 'soc-unfollow') {
      btn.disabled = true;
      try { await (action === 'soc-follow' ? Social.follow(id) : Social.unfollow(id)); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (action === 'soc-approve' || action === 'soc-deny') {
      btn.disabled = true;
      try { await api(action === 'soc-approve' ? 'POST' : 'DELETE', '/api/social/requests/' + id + (action === 'soc-approve' ? '/approve' : '')); await Social.refresh(); toast(action === 'soc-approve' ? 'Godtatt' : 'Avslått'); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (action === 'soc-remove') {
      if (!confirm(tr('Fjerne denne følgeren? Personen ser ikke lenger treningen din.'))) return;
      try { await api('DELETE', '/api/social/followers/' + id); await Social.refresh(); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (action === 'soc-kudos') {
      const art = btn.closest('.sp');
      const title = art && art.querySelector('.sp-title') ? art.querySelector('.sp-title').textContent.trim() : '';
      Social.popId = btn.getAttribute('aria-pressed') === 'true' ? null : id;
      setTimeout(() => { Social.popId = null; }, 800);
      try { await Social.kudos(btn.dataset.owner, id, title); } catch (err) { toast(err.message, true); }
      const y = Social.isOpen ? null : window.scrollY; render(); if (y != null) window.scrollTo(0, y); return;
    }
    if (action === 'soc-showmore') { Social.showN = (Social.showN || 10) + 20; render(); return; }
    if (action === 'soc-more') { try { await Social.loadFeed(true); } catch (err) { toast(err.message, true); } render(); return; }
    if (action === 'soc-off') {
      if (!confirm(tr('Slå av den sosiale profilen? Ingen ser treningen din før du slår den på igjen.'))) return;
      try { await Social.save({ on: false }); closeSheet(); toast('Profilen er slått av'); } catch (err) { toast(err.message, true); }
      render(); return;
    }
    if (action === 'chat-list') { await Chat.loadThreads(); openSheet('chats'); return; }
    if (action === 'ath-tab') { athTab = id; const y = window.scrollY; render(); window.scrollTo(0, Math.min(y, 260)); return; }
    if (action === 'coach-pick') {
      const list = (followed || []).filter((f) => !f.locked && f.summary && !f.summary.empty);
      if (list.length === 1) { await coachDo(list[0].athleteId, btn.dataset.kind); return; }
      openSheet('coach-pick', btn.dataset.kind); return;
    }
    if (action === 'coach-do') { await coachDo(id, btn.dataset.kind); return; }
    if (action === 'cs-overview') { CoachHome.ov = !CoachHome.ov; if (!CoachHome.ov) CoachHome.sel = null; render(); if (CoachHome.ov) setTimeout(() => { const o = $('.ov'); if (o) o.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); return; }
    if (action === 'cs-pick') {
      if (btn.dataset.open) { CoachHome.ov = true; CoachHome.sel = id; } else CoachHome.sel = CoachHome.sel === id ? null : id;
      if (CoachHome.sel) { Activity.markSeen(CoachHome.sel); Activity.load(true).then(() => { if (tab === 'start') render(); }); }
      render(); if (CoachHome.sel) setTimeout(() => { const c = $('.cw'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 80); return; }
    if (action === 'cs-view') { CoachHome.view = id === 'uke' ? 'uke' : 'plan'; render(); return; }
    if (action === 'cs-week') { Plan.week = PC.addDays(Plan.week, Number(btn.dataset.d)); Plan.loadedKey = null; render(); return; }
    if (action === 'coach-adjust-menu') { openSheet('coach-adjust-menu', id); return; }
    if (action === 'coach-fix') {
      // S6: treneren legger inn forslagene på sine egne økter hos utøveren (samme regler som utøverens «Juster øktene»).
      const f = (followed || []).find((x) => x.athleteId === id);
      const cf = ((f && f.summary && f.summary.conflicts) || []).filter((c) => me && c.by === me.id);
      let n = 0;
      for (const c of cf) {
        const patch = { rpe: c.rpe };
        if (c.minutes) patch.minutes = c.minutes;
        try { await api('PATCH', `/api/athletes/${encodeURIComponent(id)}/plan/${encodeURIComponent(c.id)}`, patch); n++; } catch (e) { toast(e.message || tr('Noe gikk galt'), true); break; }
      }
      if (f && f.summary) f.summary.conflicts = (f.summary.conflicts || []).filter((c) => !(me && c.by === me.id));
      Plan.loadedKey = null; CoachWeek.key = null;
      toast(`${n} ${tr(n === 1 ? 'økt justert' : 'økter justert')}`);
      loadFollowed().then(render).catch(render);
      return;
    }
    if (action === 'coach-adjust') { openSheet('coach-adjust', { id, sec: btn.dataset.kind }); return; }
    if (action === 'coach-assess') { openSheet('coach-assess', { id, kind: btn.dataset.kind, period: btn.dataset.period }); return; }
    if (action === 'coach-kcal') {
      const inp = btn.closest('form').elements.kcal;
      inp.value = Math.max(800, (Number(inp.value) || 0) + Number(btn.dataset.kind));
      return;
    }
    if (action === 'coach-focus-pick') { btn.closest('form').elements.focus.value = btn.dataset.kind; return; }
    if (action === 'coach-set-clear') {
      const key = { food: 'foodGoal', load: 'load', focus: 'focus' }[btn.dataset.kind];
      btn.disabled = true;
      try { await Trener.saveSettings(id, { [key]: null }); toast('Fjernet'); closeSheet(); render(); } catch (err) { toast(err.message, true); btn.disabled = false; }
      return;
    }
    if (action === 'coach-assess-del') {
      if (!confirm('Slette vurderingen?')) return;
      try { await api('DELETE', `/api/athletes/${id}/assessments/${btn.dataset.kind}`); await Trener.refresh(id); toast('Slettet'); render(); } catch (err) { toast(err.message, true); }
      return;
    }
    if (action === 'chat-coach') { closeSheet(); tab = 'innsjekk'; sub = null; render(); return; }
    if (action === 'athlete-open') { openAthlete(id); return; }
    if (action === 'chat-athlete') { Chat.openWith(id); return; }
    if (action === 'coach-body-focus') {
      try { await Trener.saveSettings(id, { focus: btn.dataset.label }); toast(tr('Fokus er satt og vises hos utøveren')); render(); } catch (err) { toast(err.message, true); }
      return;
    }
    if (action === 'chat-ref') { Chat.openWith(id, { ref: { kind: btn.dataset.kind, label: btn.dataset.label } }); return; }
    if (action === 'chat-remind') { Chat.openWith(id, { text: 'Hei! Husker du innsjekken i dag?' }); return; }
    if (action === 'fw-plan') {
      const ids = Notif.items.filter((x) => !x.read && x.type === 'plan').map((x) => x.id);
      if (ids.length) {
        Notif.items.forEach((x) => { if (ids.includes(x.id)) x.read = true; });
        Notif.unread = Math.max(0, Notif.unread - ids.length); Notif.paintBell();
        api('POST', '/api/notifications/read', { ids }).catch(() => {});
      }
      AI.reset(); tab = 'plan'; sub = null; Plan.loadedKey = null; render(); window.scrollTo(0, 0);
      return;
    }
    if (action === 'ci-open') {
      const d = document.querySelector('.ci-det');
      if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return;
    }
    if (action === 'wiz-start' || action === 'wiz-edit') {
      tab = 'innsjekk'; sub = null;
      startWizard();
      if (action === 'wiz-edit') { const i = wizSteps().findIndex((x) => x.id === id); if (i >= 0) { wiz.step = i; wiz.single = true; } }
      render(); window.scrollTo(0, 0); return;
    }
    if (action === 'wiz-cancel') { wiz = null; render(); return; }
    if (action === 'wiz-save') {
      saveWizard({ hrv: $('#wiz-hrv').value, restingHr: $('#wiz-rhr').value, weight: $('#wiz-weight').value, note: $('#wiz-note').value });
      render();
      return;
    }
    if (action === 'export') { exportJson(); return; }
    if (action === 'log-mode') { logMode = id === 'mat' ? 'mat' : 'okt'; render(); window.scrollTo(0, 0); return; }
    if (action === 'adv-plan') { advToPlan(); return; }
    if (btn.dataset.date && /^food-(add|scan|photo|open)$/.test(action)) Food.date = btn.dataset.date > today() ? today() : btn.dataset.date;
    if (action === 'food-open') { tab = 'okter'; logMode = 'mat'; Food.date = btn.dataset.date ? Food.date : today(); render(); window.scrollTo(0, 0); return; }
    if (action === 'food-add') { Food.meal = id || PC.mealFor(); openSheet('food-search'); return; }
    if (action === 'rec-new') { Recipe.start(); openSheet('recipe'); return; }
    if (action === 'food-photo') { if (id) Food.meal = id; Recipe.start(null, 'plate'); openSheet('recipe'); return; }
    if (action === 'rec-parse') { Recipe.parse(); return; }
    if (action === 'rec-serv-fix') { Recipe.servings = Number(id) || Recipe.servings; const f = $('#rec-serv'); if (f) f.value = Recipe.servings; paintRecipe(); return; }
    if (action === 'food-myportion') {
      const it = Food.pick;
      if (!it) return;
      state.myPortions = Object.assign({}, state.myPortions || {});
      if (id === 'reset') { delete state.myPortions[it.id]; toast(tr('Bruker normal porsjon igjen')); }
      else {
        const g = Number(($('#food-grams') || {}).value);
        if (!(g > 0 && g <= 3000)) { toast(tr('Skriv inn mengden først'), true); return; }
        state.myPortions[it.id] = Math.round(g * 10) / 10;
        toast(`${tr('Din porsjon')}: ${fmt(g, 0)} g`);
      }
      touch();
      const base = Object.assign({}, it); delete base.myPortion;
      Food.pick = base;
      openSheet('food-amount');
      return;
    }
    if (action === 'rec-back') { Recipe.lines = null; Recipe.shot = null; Recipe.est = null; Recipe.wasFood = false; if (Recipe.mode === 'plate') Recipe.text = ''; paintRecipe(); return; }
    if (action === 'rec-log') {
      const dish = Recipe.build(tr('Måltid'));
      if (!dish) return;
      const it = dishItem(dish);
      Food.add(it, dish.totalG, Food.meal || PC.mealFor(), Food.date || today(), it.portions[0].name);
      closeSheet();
      tab = 'okter';
      logMode = 'mat';
      toast(`${dish.name} ${tr('er lagt til')}`);
      render();
      return;
    }
    if (action === 'rec-paste') {
      try {
        const txt = await navigator.clipboard.readText();
        if (txt) { Recipe.text = (Recipe.text.trim() ? Recipe.text.trim() + '\n' : '') + txt.trim(); paintRecipe(); } else toast('Utklippstavlen er tom', true);
      } catch (err) { toast('Fikk ikke lese utklippstavlen. Hold inne i feltet og velg Lim inn.', true); }
      return;
    }
    if (action === 'rec-addline') {
      Recipe.lines.push({ raw: '', name: '', qty: null, unit: null, grams: 100, amtText: null, options: [], item: null, off: false, query: '' });
      Recipe.searchRow = Recipe.lines.length - 1;
      Recipe.searchResults = null;
      paintRecipe();
      setTimeout(() => { const q = $('#rec-q'); if (q) q.focus(); }, 30);
      return;
    }
    if (action === 'rec-save' || action === 'rec-save-log') {
      const dish = Recipe.save();
      if (!dish) return;
      closeSheet();
      tab = 'okter';
      logMode = 'mat';
      if (action === 'rec-save-log') {
        const it = dishItem(dish);
        Food.add(it, it.portions[0].g, Food.meal || PC.mealFor(), Food.date || today(), it.portions[0].name);
        toast(`${dish.name} er lagret og lagt til`);
      } else toast(`${dish.name} er lagret under Mine retter`);
      render();
      return;
    }
    if (action === 'dish-log' || action === 'dish-edit') {
      const d = (state.dishes || []).find((x) => x.id === id);
      if (!d) return;
      if (action === 'dish-edit') { Recipe.start(d); openSheet('recipe'); return; }
      Food.pick = dishItem(d);
      Food.meal = Food.meal || PC.mealFor();
      openSheet('food-amount');
      return;
    }
    if (action === 'dish-del') {
      if (!confirm('Slette retten? Det du allerede har logget blir liggende.')) return;
      state.dishes = (state.dishes || []).filter((x) => x.id !== id);
      touch();
      closeSheet();
      toast('Retten er slettet');
      render();
      return;
    }
    if (action === 'food-scan') { if (!btn.closest('.sheet') || !Food.meal) Food.meal = PC.mealFor(); closeSheet(); Scanner.open(); return; }
    if (action === 'scan-close') { Scanner.close(); return; }
    if (action.startsWith('vp-')) { vpAction(action, id); return; }
    if (action.startsWith('idea-')) { ideaAction(action, id); return; }
    if (action.startsWith('prog-')) { progAction(action, id); return; }
    if (action === 'sess-next' && sessDraft) {
      const f = $('form[data-form="session"]');
      if (f) { const fd = new FormData(f); sessDraft.date = String(fd.get('date') || today()); sessDraft.note = String(fd.get('note') || ''); }
      const own = $('#sess-type-own');
      if (own) sessDraft.type = own.value.trim();
      if (!sessDraft.type) { toast(tr('Skriv hva slags økt det var, eller velg en type')); if (own) own.focus(); return; }
      sessDraft.step = 2; render(); window.scrollTo(0, 0); return;
    }
    if (action === 'sess-cover' && sessDraft) { sessDraft.cover = id || ''; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (action === 'sess-photo-del' && sessDraft) { delete sessDraft.photo; const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (action === 'sess-back' && sessDraft) { sessDraft.step = 1; render(); return; }
    if (action === 'sess-rpe' && sessDraft) { sessDraft.rpe = Number(id); const y = window.scrollY; render(); window.scrollTo(0, y); return; }
    if (action === 'jump-video') { if (!isTopp()) { proPick = 'topp'; tab = 'mer'; sub = 'pro'; render(); window.scrollTo(0, 0); toast(tr('Hopp målt med video er med i Toppidrettsutøver')); return; } Jump.open(id); return; }
    if (action === 'jv-close') { Jump.close(); return; }
    if (action === 'jv-run') { Jump.run(); return; }
    if (action === 'jv-fps') { Jump.fps = Number(id); if (Jump.frames) { Jump.frames = null; Jump.run(); } else { const c = $('#jv-ctl .jv-fps'); if (c) c.outerHTML = Jump.fpsHtml(); } return; }
    if (action === 'jv-adj') { const [w, d] = id.split(':').map(Number); Jump.adj(w, d); return; }
    if (action === 'jv-see') { Jump.see(Number(id)); return; }
    if (action === 'jv-save') { Jump.save(); return; }
    if (action === 'jv-again') { const r = $('#jv-body'); Jump.reset(); if (r) r.innerHTML = Jump.guideHtml(); return; }
    if (action === 'test-cat') { progCat = id; render(); return; }
    if (action === 'test-open') { progTest = progTest === id ? null : id; render(); if (progTest) { const d = $('#tdet'); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } return; }
    if (action === 'an-pick') { if (Anat.sel === btn.dataset.anG) Anat.close(); else Anat.show(btn.dataset.anG); return; }
    if (action === 'an-close') { Anat.close(); return; }
    if (action === 'fig-view') { figView = id === 'back' ? 'back' : 'front'; render(); return; }
    if (action === 'bg-pick') {
      const g = BODY_GOALS[id];
      if (!g) return;
      const a = state.athlete;
      a.bodyGoal = id;
      a.goal = g.goal;
      const wp = a.weightPlan;
      const wdir = wp ? (wp.targetKg < wp.startKg ? 'ned' : wp.targetKg > wp.startKg ? 'opp' : 'hold') : null;
      if (wp && wdir !== g.dir) { delete a.weightPlan; if (a.foodGoal && a.foodGoal.note === 'Vektplan') delete a.foodGoal; }
      if (a.foodGoal && a.foodGoal.note !== 'Vektplan') delete a.foodGoal;
      touch();
      render();
      toast(`${tr('Mål')}: ${tr(g.t).replace('\u00ad', '')}`);
      return;
    }
    if (action === 'plan-ws') { WS.week = id || null; sub = 'ukestruktur'; render(); window.scrollTo(0, 0); return; }
    if (action === 'en-day') { enDay = id === today() ? null : id; render(); return; }
    if (action === 'en-step') { enStep(Number(id)); return; }
    if (action === 'fd-show') { localStorage.setItem('pc.fdShow', id); render(); return; }
    if (action === 'food-day') {
      const d = PC.addDays(Food.date || today(), Number(id));
      Food.date = d > today() ? today() : d;
      render();
      return;
    }
    if (action === 'te-day') { teDay = Number(id) || 0; const r = $('#te-root'); if (r) r.innerHTML = todayEditHtml(); return; }
    if (action === 'te-log') {
      const d = PC.addDays(today(), -teDay);
      closeSheet();
      tab = 'okter'; sub = null; logMode = id === 'mat' ? 'mat' : 'okt';
      if (logMode === 'mat') Food.date = d;
      render(); window.scrollTo(0, 0);
      return;
    }
    if (action === 'se-min') {
      const i = btn.closest('form') && btn.closest('form').elements.minutes;
      if (i) i.value = Math.max(1, Math.min(600, (Number(i.value) || 0) + Number(id)));
      return;
    }
    if (action === 'sess-del') {
      const s = state.sessions.find((x) => x.id === id);
      if (!s || !confirm(tr('Slette økta fra loggen?'))) return;
      state.sessions = state.sessions.filter((x) => x.id !== id);
      touch();
      const x = s.planId && !isFollower() ? Plan.find(s.planId) : null;
      if (x && x.sessionId === s.id) Plan.update(x.id, { done: false, sessionId: null }).then(() => { Plan.loadedKey = null; render(); }).catch(() => {});
      closeSheet();
      toast('Økta er slettet');
      render();
      return;
    }
    if (action === 'food-del') {
      state.foods = (state.foods || []).filter((x) => x.id !== id);
      touch();
      closeSheet();
      toast('Fjernet');
      render();
      return;
    }
    if (action === 'food-again') {
      const x = (state.foods || []).find((f) => f.id === id);
      if (x) { Food.add({ id: x.ref, name: x.name, brand: x.brand, source: x.source, n: x.n, proc: x.proc, portions: Food.itemFor(x).portions }, x.grams, x.meal, today(), x.portion, x.amt); toast('Lagt til i dag'); }
      closeSheet();
      render();
      return;
    }
    if (action === 'fg-pick') {
      const w = fgWeight();
      if (w != null) { state.athlete.weightKg = w; state.athlete.weightAt = today(); }
      state.athlete.goal = btn.dataset.goal;
      delete state.athlete.foodGoal;
      touch();
      const n = Food.need();
      closeSheet();
      render();
      toast(`${tr(PC.GOALS[btn.dataset.goal])}${n ? ': ' + fmt(n.kcal, 0) + ' kcal' : ''}`);
      return;
    }
    if (action === 'food-goal-reset') { delete state.athlete.foodGoal; touch(); closeSheet(); toast('Bruker forslaget'); render(); return; }
    if (action === 'cal-open') { openSheet('plan-cal'); return; }
    if (action === 'cal-step') { calStep(Number(id)); return; }
    if (action === 'cal-pick') { calPick(id); return; }
    if (action === 'plan-view') { planView = id === 'dag' ? 'dag' : 'uke'; localStorage.setItem('pc.planView', planView); render(); return; }
    if (action === 'ptodo-tick') { openSheet('plan-mark', id); return; }
    if (action === 'plan-mark') {
      const x = Plan.find(id); if (!x) return;
      const missed = btn.dataset.v === 'missed';
      btn.disabled = true;
      try { await Plan.update(id, { done: true, missed }); } catch (e) { toast(e.message, true); btn.disabled = false; return; }
      closeSheet();
      render();
      const nx = Plan.find(id);
      if (missed) toast(tr('Logget som ikke fullført'));
      else if (!askPlanDone(nx)) toast(tr('Gjort'));
      return;
    }
    if (action === 'plan-backlog') { const b = (Plan.backlog || [])[0]; if (b) openSheet('plan-done', b.id + '|chain'); return; }
    if (action === 'ptodo-undo') { PlanTick.undo(id); return; }
    if (action && action.startsWith('plan-')) { await planAction(action, id, btn); return; }
    if (action === 'health-connect' || action === 'health-refresh') {
      btn.disabled = true;
      try {
        if (action === 'health-connect') await Health.connect(); else await Health.refresh(true);
        if (btn.closest('.sheet')) closeSheet();
        const d = Health.today();
        toast(Health.hasVitals(d) || (d && d.workouts.length) ? `Hentet fra ${Health.name()}` : 'Tilkoblet. Ingen data funnet ennå.');
      } catch (err) { toast(err.message || 'Fikk ikke tilgang', true); }
      btn.disabled = false;
      render();
      return;
    }
    if (action && action.startsWith('rr-')) {
      const c = Rounds.cfg;
      if (action === 'rr-toggle') c.on = !c.on;
      else if (action === 'rr-preset') { Object.assign(c, PC.ROUND_PRESETS[id] || {}, { preset: id }); delete c.label; }
      else if (action === 'rr-sound') c.sound = !c.sound;
      else if (action === 'rr-test') { Bell.ring(1); setTimeout(() => Bell.clack(2), 1400); return; }
      else if (action === 'rr-step') {
        const k = PC.roundCfg(c);
        const lim = { rounds: [1, 50], work: [5, 3600], rest: [0, 1800], warn: [0, 60], prep: [0, 60] }[id];
        if (lim) { c[id] = Math.max(lim[0], Math.min(lim[1], k[id] + Number(btn.dataset.d))); c.preset = null; }
      }
      Rounds.save(); paintRec(); return;
    }
    if (action && action.startsWith('hrrec-')) {
      if (action === 'hrrec-open' || action === 'hrrec-show') Rec.show();
      else if (action === 'hrrec-hide') Rec.hide();
      else if (action === 'hrrec-hist') { Rec.open = false; paintRec(); openSheet('hr', id); }
      else if (action === 'hrrec-connect') await Rec.connect();
      else if (action === 'hrrec-disconnect') { await Rec.disconnect(); paintRec(); }
      else if (action === 'hrrec-type') { Rec.type = id; paintRec(); }
      else if (action === 'hrrec-start') Rec.start();
      else if (action === 'hrrec-pause') Rec.pause();
      else if (action === 'hrrec-resume') Rec.resume();
      else if (action === 'hrrec-finish') { if (Rec.elapsed() < 10 || confirm(tr('Avslutte økta?'))) Rec.finish(); }
      else if (action === 'hrrec-save') Rec.save();
      else if (action === 'hrrec-savenow') Rec.saveNow();
      else if (action === 'hrrec-feel') { Rec.feel = Number(id); Rec.persist(); paintRec(); }
      else if (action === 'hrrec-rpe') { Rec.rpe = Number(id); Rec.persist(); paintRec(); }
      else if (action === 'hrrec-begin') Rec.begin(null);
      else if (action === 'hrrec-discard') { if (confirm(tr('Forkaste opptaket? Det kan ikke angres.'))) Rec.discard(); }
      else if (action === 'hrrec-drop') { if (sessDraft) sessDraft.hr = null; render(); }
      return;
    }
    if (action === 'dev-plat') { devPlat = id; openSheet('device', btn.dataset.dev); return; }
    if (action === 'health-disconnect') { Health.disconnect(); toast('Henter ikke lenger data'); render(); return; }
    if (action === 'health-settings') { Health.plugin().openHealthConnectSettings().catch(() => {}); return; }
    if (action === 'health-skip') { Health.skip(id); render(); return; }
    if (action === 'ai-refresh') { AI.insight(true); return; }
    if (action === 'ai-ask') {
      const scope = btn.dataset.scope || 'all';
      const input = scope === 'food' ? $('#food-q') : scope === 'exercise' ? $('[data-ex-q]') : $('#ai-q-all');
      await AI.run(scope, input ? input.value : '');
      return;
    }
    if (action === 'ai-food') {
      const q = btn.dataset.q || '';
      if (!$('#food-q')) openSheet('food-search');
      setTimeout(() => { const inp = $('#food-q'); if (inp) { inp.value = q; Food.search(q); } }, 80);
      return;
    }
    if (action === 'connect-start') {
      btn.disabled = true;
      try { await Connect.start(id); toast('Fullfør i nettleseren, og kom tilbake hit'); } catch (e) { toast(e.message, true); }
      btn.disabled = false;
      return;
    }
    if (action === 'connect-stop') {
      const name = id === 'whoop' ? 'Whoop' : 'Strava';
      const broken = Connect.status && Connect.status[id] && Connect.status[id].broken;
      if (!broken && !confirm(tr('Koble fra') + ' ' + name + '?')) return;
      try { await Connect.stop(id); if (broken) await Connect.start(id); else toast(name + ' er koblet fra'); } catch (e) { toast(e.message, true); }
      render();
      return;
    }
    if (action === 'metric-toggle') {
      const cur = chosenMetrics();
      const next = cur.includes(id) ? cur.filter((k) => k !== id) : cur.length < 5 ? cur.concat(id) : cur;
      state.athlete.connectMetrics = next;
      touch();
      render();
      return;
    }
    if (action === 'cycle-add' || action === 'cycle-end') {
      const d = ($('#cycle-date') || {}).value || today();
      if (d > today()) { toast('Velg en dato som ikke er frem i tid', true); return; }
      state.periods = (state.periods || []).slice();
      if (action === 'cycle-end') {
        const x = state.periods.find((p) => p.start === id);
        if (x && d >= x.start) x.end = d; else { toast('Sluttdatoen må være etter start', true); return; }
      } else {
        if (state.periods.some((p) => Math.abs(PC.daysBetween(p.start, d)) < 10)) { toast('Det er allerede logget en mens nær denne datoen', true); return; }
        state.periods.push({ start: d });
      }
      touch();
      toast('Lagret');
      render();
      return;
    }
    if (action === 'cycle-del') {
      if (!confirm(tr('Slette denne mensen?'))) return;
      state.periods = (state.periods || []).filter((p) => p.start !== id);
      touch();
      closeSheet();
      render();
      return;
    }
    if (action === 'sym-own') {
      symOwn = { kind: btn.dataset.kind, date: btn.dataset.date };
      const sheetDay = btn.closest('.sheet') && btn.dataset.kind === 'cyc' ? btn.dataset.date : null;
      const y = window.scrollY; render(); window.scrollTo(0, y);
      if (sheetDay) openSheet('cycle-day', sheetDay);
      setTimeout(() => { const i = $(`[data-sym-own="${btn.dataset.kind}"]`); if (i) i.focus(); }, 60);
      return;
    }
    if (action === 'sym-own-add') {
      const inp = btn.parentElement.querySelector('[data-sym-own]');
      const v = ((inp && inp.value) || '').trim().slice(0, 40);
      if (!v) { toast('Skriv symptomet først', true); if (inp) inp.focus(); return; }
      const d = btn.dataset.date || today();
      symOwn = null;
      if (d > today()) return;
      const meno = btn.dataset.kind === 'meno';
      const logKey = meno ? 'menoLog' : 'cycleLog';
      state[logKey] = Object.assign({}, state[logKey]);
      const L = Object.assign(meno ? { sym: [] } : { flow: 0, sym: [] }, state[logKey][d]);
      if (!L.sym.includes(v)) L.sym = L.sym.concat(v);
      state[logKey][d] = L;
      touch(); toast('Lagret');
      const sheetDay = btn.closest('.sheet') && !meno ? d : null;
      const y = window.scrollY; render(); window.scrollTo(0, y);
      if (sheetDay) openSheet('cycle-day', sheetDay);
      return;
    }
    if (action === 'meno-sym') {
      const d = btn.dataset.date || today();
      if (d > today()) return;
      state.menoLog = Object.assign({}, state.menoLog);
      const L = Object.assign({ sym: [] }, state.menoLog[d]);
      L.sym = L.sym.includes(id) ? L.sym.filter((x) => x !== id) : L.sym.concat(id);
      if (L.sym.length) state.menoLog[d] = L; else delete state.menoLog[d];
      touch();
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
      return;
    }
    if (action === 'cyc-flow' || action === 'cyc-sym' || action === 'cyc-start' || action === 'cyc-end') {
      const d = btn.dataset.date || today();
      if (d > today()) return;
      if (action === 'cyc-flow') cycleSetFlow(d, Number(id) || 0);
      else if (action === 'cyc-sym') {
        state.cycleLog = Object.assign({}, state.cycleLog);
        const L = Object.assign({ flow: 0, sym: [] }, state.cycleLog[d]);
        L.sym = L.sym.includes(id) ? L.sym.filter((x) => x !== id) : L.sym.concat(id);
        state.cycleLog[d] = L;
        touch();
      } else if (action === 'cyc-start') {
        if ((state.periods || []).some((p) => Math.abs(PC.daysBetween(p.start, d)) < 10)) { toast('Det er allerede logget en mens nær denne datoen', true); return; }
        cycleSetFlow(d, Math.max(2, cycleLogFor(d).flow || 0));
        toast('Lagret');
      } else {
        const x = (state.periods || []).find((p) => p.start === id);
        if (!x || d < x.start) { toast('Sluttdatoen må være etter start', true); return; }
        x.end = d;
        touch();
        toast('Lagret');
      }
      const sheetDay = $('#sheet-root .sheet') && btn.closest('.sheet') ? d : null;
      render();
      if (sheetDay) openSheet('cycle-day', sheetDay);
      return;
    }
    if (action === 'cyc-month') {
      const base = cycMonth || today().slice(0, 8) + '01';
      const dt = new Date(base + 'T12:00:00');
      dt.setMonth(dt.getMonth() + Number(id));
      cycMonth = PC.dayKey(dt).slice(0, 8) + '01';
      const y = window.scrollY;
      render();
      window.scrollTo(0, y);
      return;
    }
    if (action === 'cycle-off') {
      if (!confirm(tr('Slå av syklusoppfølgingen? Det du har logget, blir liggende.'))) return;
      state.athlete.cycle = false;
      touch();
      sub = null;
      render();
      return;
    }
    if (action === 'health-use') {
      const w = Health.pending().concat(Connect.pending()).find((x) => x.healthId === id);
      if (w) sessDraft = { step: 2, type: w.type, minutes: w.minutes, rpe: 5, sprints: 0, rounds: 0, note: '', date: w.date, healthId: w.healthId, label: w.label, source: w.source };
      tab = 'okter'; sub = null;
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (action === 'demo-start') {
      localStorage.setItem(DEMO_KEY, '1');
      tab = 'hjem';
      render();
      return;
    }
    if (action === 'auth-open') {
      localStorage.removeItem(DEMO_KEY);
      clearSession();
      render();
      return;
    }
    if (action === 'demo') {
      if (!confirm('Erstatte dataene på denne enheten med demodata?')) return;
      state = normalize(PC.makeDemo(today()));
      touch();
      toast('Demodata lastet inn');
      return;
    }
    if (action === 'reset') {
      if (!confirm('Slette alle data på denne enheten?' + (token ? ' Data på serveren slettes ikke.' : ''))) return;
      state = emptyState();
      saveLocal();
      toast('Data slettet på denne enheten');
    } else if (action === 'del') {
      if (!confirm('Slette denne posten?')) return;
      state[btn.dataset.coll] = state[btn.dataset.coll].filter((x) => x.id !== id);
      touch();
    } else if (action === 'inj-status') {
      const inj = state.injuries.find((x) => x.id === id);
      if (inj) { inj.status = btn.dataset.v; touch(); }
    } else if (action === 'cut-clear') {
      state.athlete.targetWeightKg = null; state.athlete.weighInDate = null; touch(); toast(tr('Vektkutt fjernet'));
    } else if (action === 'goal') {
      const g = state.goals.find((x) => x.id === id);
      if (g) { g.done = btn.checked; touch(); }
      return;
    } else if (action === 'refresh-follow') {
      followed = null;
      render();
      await Promise.all([loadFollowed(), Chat.loadThreads()]);
    } else if (action === 'parent-invite') {
      try { parentInvite = await api('POST', '/api/parent-invites'); render(); toast('Ny foreldrekode laget'); } catch (err) { toast(err.message, true); }
      return;
    } else if (action === 'parent-open') {
      parentSel = id; tab = 'mer'; sub = 'barn'; render(); window.scrollTo(0, 0); return;
    } else if (action === 'parent-approve' || action === 'parent-unlink') {
      try {
        if (action === 'parent-approve') await api('POST', `/api/parents/${id}/approve`); else await api('DELETE', `/api/parents/${id}`);
        await loadParents(); toast(action === 'parent-approve' ? 'Godkjent. Forelderen ser nå treningen din.' : 'Fjernet');
      } catch (err) { toast(err.message, true); }
      render(); return;
    } else if (action === 'parent-remind') {
      try {
        const r = await api('POST', `/api/parents/${id}/remind`);
        const c = ParentView.cache[id]; if (c && c.v) c.v.remindedAt = r.remindedAt;
        toast('Påminnelsen er sendt');
      } catch (err) { toast(err.message, true); }
      render(); return;
    } else if (action === 'invite') {
      try {
        const inv = await api('POST', '/api/invites');
        invite = inv;
        render();
        toast('Ny kode laget');
      } catch (err) { toast(err.message, true); }
      return;
    } else if (action === 'approve') {
      if (!confirm(`Godkjenne at ${btn.dataset.name} ser dagsform, belastning, skader og siste økter? Du kan fjerne tilgangen når som helst.`)) return;
      await linkCall('POST', `/api/links/${id}/approve`, 'Tilgang godkjent');
      return;
    } else if (action === 'unlink') {
      if (!confirm('Fjerne denne tilgangen?')) return;
      await linkCall('DELETE', `/api/links/${id}`, 'Tilgang fjernet');
      return;
    } else if (action === 'admin-reset') {
      if (!confirm(`Nullstille passordet til ${btn.dataset.name}? Personen logges ut på alle enheter.`)) return;
      try {
        adminReset = await api('POST', `/api/admin/users/${id}/reset`);
      } catch (err) { toast(err.message, true); }
      closeSheet();
      render();
      return;
    } else if (action === 'admin-pro' || action === 'admin-role' || action === 'admin-mod') {
      try {
        if (action === 'admin-pro') {
          if (!Number(btn.dataset.days) && !confirm(`Fjerne ${TIER_TEXT[btn.dataset.plan]}?`)) return;
          await api('POST', `/api/admin/users/${id}/pro`, { plan: btn.dataset.plan, days: Number(btn.dataset.days) });
          toast(`${TIER_TEXT[btn.dataset.plan]} ${Number(btn.dataset.days) ? 'gitt' : 'fjernet'}`);
        } else if (action === 'admin-role') {
          await api('POST', `/api/admin/users/${id}/role`, { role: btn.dataset.role });
          toast(btn.dataset.role === 'coach' ? 'Rolle: trener' : 'Rolle: utøver');
        } else {
          const on = btn.dataset.on === '1';
          if (!confirm(on ? 'Gjøre denne brukeren til moderator? De får alle funksjoner og kan gi tilgang til andre.' : 'Fjerne som moderator?')) return;
          await api('POST', `/api/admin/users/${id}/role`, { moderator: on });
          toast(on ? 'Er nå moderator' : 'Ikke lenger moderator');
        }
        await loadAdminUsers();
        if (id === me.id) await refreshMe();
        openSheet('admin-user', id);
      } catch (err) { toast(err.message, true); }
      render();
      return;
    } else if (action === 'pro-buy' || action === 'pro-restore') {
      btn.disabled = true;
      try {
        const plan = btn.dataset.plan || (isCoach() ? 'coaching' : 'pro');
        const ok = action === 'pro-buy' ? await Billing.buy(plan) : await Billing.restore();
        if (ok) {
          await refreshMe();
          Plan.reset();
          if (isPaid()) await pullData();
          toast(isPaid() ? `${TIER_TEXT[tier()]} er aktiv` : 'Kjøpet er registrert. Det kan ta litt tid før det vises.');
        }
        else if (action === 'pro-restore') toast('Fant ingen aktive kjøp', true);
      } catch (err) { toast(err.message, true); }
      render();
      return;
    } else if (action === 'pro-manage') {
      Billing.manage();
      return;
    } else if (action === 'admin-food-load') {
      adminFood = 'loading'; render();
      try { adminFood = await api('GET', '/api/admin/food-check?min=' + (Number(btn.dataset.min) || 2000)); } catch (err) { adminFood = null; toast(err.message, true); }
      render();
      return;
    } else if (action === 'admin-food') {
      const [uid, eid] = String(id).split('|');
      const typ = btn.dataset.t || 'entry';
      const row = adminFood && adminFood.rows ? adminFood.rows.find((r) => r.userId === uid && r.id === eid && (r.type || 'entry') === typ) : null;
      if (!row) return;
      let body;
      if (btn.dataset.v === 'kcal') {
        const inp = document.querySelector(`[data-af-kcal="${CSS.escape(id + '|' + typ)}"]`);
        const k = Number(inp && inp.value);
        if (!(k > 0 && k <= 5000)) { toast('Skriv riktig energi i kcal (1–5000)', true); return; }
        if (!confirm(typ === 'dish' ? `Sette én porsjon av retten «${row.name}» hos ${row.user} til ${k} kcal i stedet for ${row.kcal}? Alle ingrediensmengdene skaleres.` : `Sette «${row.name}» hos ${row.user} (${row.date}) til ${k} kcal i stedet for ${row.kcal}?`)) return;
        body = { type: typ, userId: uid, id: eid, action: 'kcal', kcal: k };
      } else {
        if (!confirm(typ === 'dish' ? `Slette retten «${row.name}» fra Mine retter hos ${row.user}? Kan ikke angres.` : `Slette «${row.name}» (${row.kcal} kcal) hos ${row.user}, ${row.date}? Kan ikke angres.`)) return;
        body = { type: typ, userId: uid, id: eid, action: 'delete' };
      }
      try {
        await api('POST', '/api/admin/food-check', body);
        toast(body.action === 'delete' ? (typ === 'dish' ? 'Retten er slettet' : 'Oppføringen er slettet') : 'Energien er rettet');
        adminFood = await api('GET', '/api/admin/food-check?min=' + (adminFood.min || 2000));
        if (uid === me.id) await pullData();
      } catch (err) { toast(err.message, true); }
      render();
      return;
    } else if (action === 'admin-hide') {
      adminReset = null;
      render();
      return;
    } else if (action === 'logout') {
      if (!confirm('Logge ut?')) return;
      try { await api('POST', '/api/logout'); } catch (err) { /* offline: logg ut lokalt likevel */ }
      clearSession();
      state = emptyState();
      localStorage.removeItem(LOCAL_KEY);
      localStorage.removeItem(OWNER_KEY);
      toast('Logget ut');
    } else {
      return;
    }
    saveLocal();
    render();
  }

  async function refreshMe() {
    const r = await api('GET', '/api/me');
    me = r.user;
    saveMe();
  }

  // ---------- Varsler ----------
  // Serveren lager varsler (forespørsler, godkjenninger, plan, rødt lys, abonnement). Appen henter dem hvert
  // 30. sekund når den er åpen, viser et banner øverst for nye, og en liste bak bjelleikonet på Hjem.
  const NOTIF_SEEN_KEY = 'pc.notifSeen';
  const NOTIF_ICON = { request: 'adduser', approved: 'ok', plan: 'calendar', 'plan-done': 'ok', 'plan-note': 'chat', red: 'alert', billing: 'star', chat: 'chat', checkin: 'note', 'coach-set': 'target', assessment: 'trend', follow: 'users', 'follow-req': 'adduser', kudos: 'heart' };
  const Notif = {
    items: [],
    unread: 0,
    timer: null,
    reset() { this.items = []; this.unread = 0; this.hideBanner(); },
    bell() {
      if (!token) return '';
      const n = this.unread;
      return `<button class="bell" data-open-sheet="varsler" aria-label="Varsler${n ? `, ${n} uleste` : ''}">${BELL}<span class="bell-badge"${n ? '' : ' hidden'}>${n > 9 ? '9+' : n}</span></button>`;
    },
    paintBell() {
      document.querySelectorAll('.bell').forEach((b) => {
        const badge = b.querySelector('.bell-badge');
        badge.textContent = this.unread > 9 ? '9+' : String(this.unread);
        badge.hidden = !this.unread;
        b.setAttribute('aria-label', `Varsler${this.unread ? `, ${this.unread} uleste` : ''}`);
      });
    },
    async load() {
      if (!token) return;
      let r;
      try { r = await api('GET', '/api/notifications'); } catch (e) { return; }
      const seen = Number(localStorage.getItem(NOTIF_SEEN_KEY)) || 0;
      // En melding i samtalen som er åpen nå, er allerede lest.
      const openChat = r.items.filter((x) => !x.read && x.type === 'chat' && Chat.link && x.target && x.target.chat === Chat.link);
      if (openChat.length) { openChat.forEach((x) => { x.read = true; }); r.unread = Math.max(0, r.unread - openChat.length); api('POST', '/api/notifications/read', { ids: openChat.map((x) => x.id) }).catch(() => {}); }
      const fresh = r.items.filter((x) => !x.read && x.createdAt > seen);
      this.items = r.items;
      this.unread = r.unread;
      this.paintBell();
      if (!fresh.length) return;
      localStorage.setItem(NOTIF_SEEN_KEY, String(Math.max(...fresh.map((x) => x.createdAt))));
      this.banner(fresh[0], fresh.length - 1);
      this.refreshFor(fresh);
    },
    // Henter det som er endret, så skjermen viser det varselet handler om.
    async refreshFor(list) {
      const types = new Set(list.map((x) => x.type));
      if (types.has('billing')) { try { await refreshMe(); } catch (e) { /* offline */ } }
      if (types.has('request') || types.has('approved') || types.has('eat-low')) await loadLinks();
      else if (types.has('coach-set') || types.has('assessment')) await loadCoachSet();
      if (isFollower() && (types.has('approved') || types.has('red'))) await loadFollowed();
      if (types.has('plan') || types.has('plan-done') || types.has('plan-note')) Plan.loadedKey = null;
      if (types.has('chat')) await Chat.loadThreads();
      if (isFollower() && types.has('checkin')) await loadFollowed();
      if (!$('#sheet-root').innerHTML) render();
    },
    // Varsler om meldinger i en samtale som nettopp ble åpnet, merkes som lest.
    readChat(linkId) {
      const ids = this.items.filter((x) => !x.read && x.type === 'chat' && x.target && x.target.chat === linkId).map((x) => x.id);
      if (!ids.length) return;
      this.items.forEach((x) => { if (ids.includes(x.id)) x.read = true; });
      this.unread = Math.max(0, this.unread - ids.length);
      this.paintBell();
      api('POST', '/api/notifications/read', { ids }).catch(() => {});
    },
    start() {
      clearInterval(this.timer);
      this.load();
      this.timer = setInterval(() => { if (document.visibilityState === 'visible') this.load(); }, 30000);
    },
    listHtml() {
      if (!this.items.length) return '<div class="empty">Ingen varsler ennå. Her dukker forespørsler, endringer i planen og annet viktig opp.</div>';
      const ago = (ms) => {
        const min = Math.round((Date.now() - ms) / 60000);
        if (min < 1) return 'nå';
        if (min < 60) return `${min} min siden`;
        if (min < 1440) return `${Math.round(min / 60)} t siden`;
        return new Date(ms).toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
      };
      return `<div class="list notif-list">${this.items.map((x) => `<button class="item notif ${x.read ? '' : 'unread'}" data-notif="${esc(x.id)}">
          <span class="ni" aria-hidden="true">${glyph(NOTIF_ICON[x.type] || 'bell')}</span>
          <div style="flex:1;min-width:0"><div class="t">${esc(x.title)}</div>${x.body ? `<div class="s">${esc(x.body)}</div>` : ''}</div>
          <span class="muted small" style="white-space:nowrap">${esc(ago(x.createdAt))}</span></button>`).join('')}</div>`;
    },
    async markAllRead() {
      if (!this.unread) return;
      this.unread = 0;
      this.paintBell();
      try { await api('POST', '/api/notifications/read'); this.items.forEach((x) => { x.read = true; }); } catch (e) { /* prøver igjen neste gang */ }
    },
    banner(x, more) {
      let el = $('#nbanner');
      if (!el) {
        el = document.createElement('button');
        el.id = 'nbanner';
        el.className = 'nbanner';
        document.body.appendChild(el);
      }
      el.dataset.notif = x.id;
      el.innerHTML = `<span class="nb-app" aria-hidden="true"><img src="tenata-192.png" alt=""><i>${glyph(NOTIF_ICON[x.type] || 'bell')}</i></span>
        <span class="nb-text"><b>${esc(x.title)}</b>${x.body ? `<span>${esc(x.body)}</span>` : ''}${more > 0 ? `<span class="muted">+${more} til</span>` : ''}</span>`;
      el.setAttribute('aria-live', 'polite');
      el.hidden = false;
      el.classList.remove('show');
      void el.offsetWidth;
      el.classList.add('show');
      clearTimeout(this.bannerTimer);
      this.bannerTimer = setTimeout(() => this.hideBanner(), 6000);
    },
    hideBanner() {
      const el = $('#nbanner');
      if (el) el.hidden = true;
      clearTimeout(this.bannerTimer);
    },
    // Trykk på et varsel: merk som lest og gå dit det handler om.
    async open(id) {
      const x = this.items.find((n) => n.id === id);
      this.hideBanner();
      closeSheet();
      if (!x) return;
      if (!x.read) {
        x.read = true;
        this.unread = Math.max(0, this.unread - 1);
        api('POST', '/api/notifications/read', { ids: [id] }).catch(() => {});
      }
      const t = x.target || { tab: 'hjem' };
      if (t.chat) { await Chat.open(t.chat); return; }
      if (t.athleteId && (isFollower() || isMod()) && (t.tab || 'hjem') === 'hjem') { await openAthlete(t.athleteId); return; }
      if (t.athleteId && !isFollower() && isMod()) await switchModView('coach');
      if (t.sub === 'sosial') { await Social.open(t.social === 'requests' ? 'finn' : 'feed', t.user); return; }
      if (t.tab === 'kost') { tab = 'okter'; logMode = 'mat'; sub = null; Food.date = today(); render(); return; }
      if (t.parentLink) { parentSel = t.parentLink; ParentView.drop(t.parentLink); await loadParents(); }
      tab = t.tab || 'hjem';
      sub = t.sub || null;
      if (FOLG_SUBS.includes(sub)) tab = isFollower() ? 'hjem' : 'innsjekk';
      if (sub === 'folgere') await loadLinks();
      if (tab === 'plan') {
        if (t.athleteId && isFollower()) Plan.athleteId = t.athleteId;
        if (t.date) Plan.week = weekStartOf(t.date);
        Plan.loadedKey = null;
      }
      render();
    },
  };

  // ---------- Apple Helse / Health Connect ----------
  // Leser søvn, HRV, hvilepuls, vekt og treningsøkter (også fra Apple Watch) når utøveren har gitt tilgang.
  // Bare lesing. Dataene brukes til å fylle ut innsjekken og foreslå økter; utøveren bekrefter alltid selv.
  const Health = {
    READ: ['sleep', 'heartRateVariability', 'restingHeartRate', 'weight', 'workouts', 'oxygenSaturation', 'respiratoryRate', 'steps'],
    data: null,
    loading: null,
    fetchedAt: 0,
    error: null,
    plugin() {
      return (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Health) || null;
    },
    supported() { return isNative() && !!this.plugin() && !isFollower(); },
    ios() { return !!(window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'ios'); },
    name() { return this.ios() ? 'Apple Helse' : 'Health Connect'; },
    enabled() { return this.supported() && localStorage.getItem(HEALTH_KEY) === '1'; },
    skipped() { try { return JSON.parse(localStorage.getItem(HEALTH_SKIP_KEY)) || []; } catch (e) { return []; } },
    skip(id) { localStorage.setItem(HEALTH_SKIP_KEY, JSON.stringify(this.skipped().concat(id).slice(-200))); },
    async connect() {
      const P = this.plugin();
      if (!P) throw new Error('Bare tilgjengelig i mobilappen');
      const a = await P.isAvailable();
      if (!a || !a.available) {
        throw new Error(this.ios() ? 'Apple Helse finnes ikke på denne enheten' : 'Installer Health Connect fra Google Play først');
      }
      await P.requestAuthorization({ read: this.READ });
      localStorage.setItem('pc.health.read', this.READ.join(',')); // allerede spurt, ikke spør igjen i refresh
      localStorage.setItem(HEALTH_KEY, '1');
      await this.refresh(true);
    },
    disconnect() {
      localStorage.removeItem(HEALTH_KEY);
      this.data = null;
      this.fetchedAt = 0;
    },
    // Henter på nytt høyst hvert 5. minutt. Tegner skjermen på nytt når noe er endret.
    auto() {
      if (!this.enabled() || this.loading || Date.now() - this.fetchedAt < 5 * 60e3) return;
      const before = JSON.stringify(this.data);
      this.refresh().then(() => { if (JSON.stringify(this.data) !== before) render(); });
    },
    refresh(force) {
      if (!this.enabled()) return Promise.resolve(null);
      if (this.loading && !force) return this.loading;
      const P = this.plugin();
      const key = today();
      const now = new Date();
      const since = (days) => new Date(now.getTime() - days * 864e5).toISOString();
      const read = (dataType, days, limit) => P.readSamples({ dataType, startDate: since(days), endDate: now.toISOString(), limit })
        .then((r) => (r && r.samples) || []).catch(() => []);
      this.fetchedAt = Date.now();
      // Nye datatyper (oksygenmetning, pust, skritt) krever at tilgangen spørres om på nytt én gang.
      const ask = localStorage.getItem('pc.health.read') === this.READ.join(',') ? Promise.resolve()
        : P.requestAuthorization({ read: this.READ }).then(() => localStorage.setItem('pc.health.read', this.READ.join(','))).catch(() => {});
      this.loading = ask.then(() => Promise.all([
        read('sleep', 2, 500),
        read('heartRateVariability', 2, 300),
        read('restingHeartRate', 3, 20),
        read('weight', 7, 20),
        P.queryWorkouts({ startDate: since(7), endDate: now.toISOString(), limit: 50 }).then((r) => (r && r.workouts) || []).catch(() => []),
        read('oxygenSaturation', 2, 300),
        read('respiratoryRate', 2, 300),
        read('steps', 1, 500),
      ])).then(([sleep, hrv, rhr, weight, workouts, spo2, resp, steps]) => {
        const midnight = new Date(key + 'T00:00:00').getTime();
        const stepSum = steps.filter((x) => new Date(x.startDate).getTime() >= midnight).reduce((a, x) => a + (Number(x.value) || 0), 0);
        const avg = (v) => (v == null ? null : Math.round(v * 10) / 10);
        const w = PC.latestFrom(weight, key, 3);
        const r = PC.latestFrom(rhr, key, 1);
        this.data = {
          date: key,
          sleepHours: PC.sleepHoursFrom(sleep, key),
          hrv: PC.averageFrom(hrv, key, now),
          restingHr: r == null ? null : Math.round(r),
          weightKg: w == null ? null : Math.round(w * 10) / 10,
          workouts,
          spo2: avg(PC.averageFrom(spo2, key, now)),
          respRate: avg(PC.averageFrom(resp, key, now)),
          steps: stepSum > 0 ? Math.round(stepSum) : null,
        };
        this.error = null;
        return this.data;
      }).catch((e) => { this.error = e.message || String(e); return null; })
        .finally(() => { this.loading = null; });
      return this.loading;
    },
    today() { return this.data && this.data.date === today() ? this.data : null; },
    hasVitals(d) { return !!d && (d.sleepHours != null || d.hrv != null || d.restingHr != null); },
    pending() { return this.enabled() && this.data ? PC.pendingWorkouts(this.data.workouts, state.sessions, this.skipped()) : []; },
  };

  function healthStatsHtml(d) {
    const sm = Math.round((d.sleepHours || 0) * 60);
    const sleep = d.sleepHours == null ? '–' : `${Math.floor(sm / 60)} t${sm % 60 ? ` ${sm % 60} min` : ''}`;
    return `<div class="grid3">
      <div class="stat"><div class="l">Søvn</div><div class="v">${sleep}</div></div>
      <div class="stat"><div class="l">HRV</div><div class="v">${d.hrv == null ? '–' : esc(d.hrv) + '<small> ms</small>'}</div></div>
      <div class="stat"><div class="l">Hvilepuls</div><div class="v">${d.restingHr == null ? '–' : esc(d.restingHr) + '<small> bpm</small>'}</div></div>
    </div>`;
  }

  // ---------- Betaling (Pro og Coaching) ----------
  // Bruker RevenueCat-pluginen i mobilappen. Serveren får beskjed via webhook og er den som
  // bestemmer om brukeren har Pro. Appen spør serveren etter kjøp.
  const Billing = {
    ready: null,
    plugin() {
      const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Purchases;
      if (!P) throw new Error('Kjøp er bare tilgjengelig i mobilappen');
      return P;
    },
    async init() {
      if (!isNative() || !me) return;
      const P = this.plugin();
      const platform = window.Capacitor.getPlatform();
      const apiKey = (CFG.revenuecat || {})[platform];
      if (!apiKey) throw new Error('Kjøp er ikke satt opp i denne versjonen');
      if (!this.ready) this.ready = P.configure({ apiKey, appUserID: me.id });
      await this.ready;
      await P.logIn({ appUserID: me.id });
    },
    // Har kjøpet gitt en av tilgangene (eller den som er nevnt)?
    active(info, plan) {
      const ent = info && info.customerInfo ? info.customerInfo.entitlements : info && info.entitlements;
      const names = plan ? [CFG.plans[plan].entitlement] : Object.values(CFG.plans).map((x) => x.entitlement);
      return !!(ent && ent.active && names.some((n) => ent.active[n]));
    },
    async buy(plan) {
      await this.init();
      const P = this.plugin();
      const offerings = await P.getOfferings();
      // Én «offering» per abonnement i RevenueCat: «pro» (Utøver), «topp» og «coaching» (Trener).
      const off = (offerings.all && offerings.all[CFG.plans[plan].offering]) || null;
      const pkg = off && off.availablePackages && off.availablePackages[0];
      if (!pkg) throw new Error('Fant ikke abonnementet i butikken. Prøv igjen senere.');
      try {
        const r = await P.purchasePackage({ aPackage: pkg });
        await this.waitForServer(plan);
        return this.active(r, plan);
      } catch (e) {
        if (e && (e.userCancelled || e.code === '1' || /cancel/i.test(e.message || ''))) return false;
        throw e;
      }
    },
    async restore() {
      await this.init();
      const r = await this.plugin().restorePurchases();
      if (this.active(r)) await this.waitForServer();
      return this.active(r);
    },
    async waitForServer(plan) {
      // Webhooken kommer vanligvis innen sekunder.
      for (let i = 0; i < 10; i++) {
        await refreshMe();
        if (plan === 'coaching' ? me.coaching : plan === 'topp' ? isTopp() : isPaid()) return;
        await new Promise((r) => setTimeout(r, 1500));
      }
    },
    manage() {
      const url = window.Capacitor && window.Capacitor.getPlatform() === 'ios'
        ? 'https://apps.apple.com/account/subscriptions'
        : 'https://play.google.com/store/account/subscriptions';
      window.open(url, '_blank');
    },
  };

  async function loadAdminUsers() {
    try {
      adminUsers = (await api('GET', '/api/admin/users')).users;
    } catch (err) { adminUsers = []; toast(err.message, true); }
  }

  async function linkCall(method, path, msg) {
    try {
      await api(method, path);
      await loadLinks();
      toast(msg);
    } catch (err) {
      toast(err.message, true);
    }
    render();
  }

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.form && t.form.dataset.form === 'athlete') profLivePaint(t.form);
    if (t.id === 'sess-type-own' && sessDraft) { sessDraft.type = t.value.trim().slice(0, 40); return; }
    if (t.id === 'ex3d-t' && View3D.v) { View3D.v.playing = false; View3D.v.setT(Number(t.value) / 1000); playBtn(); return; }
    if (t.dataset && t.dataset.exQ != null) { Ex.q = t.value; const x = t.parentNode.querySelector('.exq-x'); if (x) x.hidden = !t.value; paintExResults(); return; }
    if (t.dataset && t.dataset.sportQ != null) {
      const form = t.closest('form'); const cur = form.elements.sport.value;
      const ids = PC.searchSports(t.value);
      $('#sport-res').innerHTML = ids.length ? sportChips(ids, cur) : '<span class="muted small">' + tr('Ingen treff. Velg «Annen» og skriv navnet.') + '</span>' + sportChips(Object.keys(PC.SPORTS).filter((k) => PC.SPORTS[k].other), cur);
      return;
    }
    if (t.dataset && t.dataset.exF && Ex.open >= 0 && Ex.draft[Ex.open]) {
      const x = Ex.draft[Ex.open]; const k = t.dataset.exF;
      x[k] = t.type === 'number' ? (t.value === '' ? null : Number(t.value)) : t.value;
      if (k === 'rpe') { x.rpe = Number(t.value) || null; const h = t.parentNode.querySelector('.exrpe'); if (h) h.textContent = rpeText(x.rpe); }
      if (x.sec) { const hd = t.closest('.exhd'); const tt = hd && hd.querySelector('.exhd-t'); if (tt) tt.innerHTML = `<b>${esc(x.title || exBlk(x).label)}</b><small>${esc(exBlkMeta(x) || exBlk(x).hint)}</small>`; return; }
      if (k === 'name' || k === 'p' || k !== 'cue') { const row = t.closest('.exrow'); const sm = row && row.querySelector('.ext'); if (sm) sm.innerHTML = `<b>${esc(Ex.name(x))}</b><small>${esc(exDose(x))}</small>`; }
      return;
    }
    if (t.id === 'admin-q') {
      adminQuery = t.value;
      render();
      const q = $('#admin-q');
      if (q) { q.focus(); q.setSelectionRange(q.value.length, q.value.length); }
      return;
    }
    if (t.id === 'rec-name') { Recipe.name = t.value; return; }
    if (t.id === 'rec-text') { Recipe.text = t.value; return; }
    if (t.id === 'rec-serv') { Recipe.servings = numOrNull(t.value) || 1; paintRecipeSum(); return; }
    if (t.dataset.recAmt != null) { recAmtSet(Number(t.dataset.recAmt), t.value); return; }
    if (t.id === 'rec-q') {
      const l = Recipe.lines && Recipe.lines[Recipe.searchRow];
      if (l) l.query = t.value;
      clearTimeout(Recipe.timer);
      Recipe.timer = setTimeout(() => Recipe.search(t.value), 280);
      return;
    }
    if (t.id === 'food-q') {
      clearTimeout(Food.timer);
      Food.timer = setTimeout(() => Food.search(t.value), 280);
      return;
    }
    if (t.id === 'food-amt') { if (Food.previewItem) amtUpdate(Food.amtItem()); return; }
    if (t.dataset.live === 'rpe' && sessDraft) {
      sessDraft.rpe = Number(t.value);
      const txt = $('#rpe-txt');
      if (txt) txt.textContent = `${sessDraft.rpe} · ${RPE_TEXT[sessDraft.rpe]}`;
      const lp = $('#load-prev');
      if (lp) lp.textContent = Math.round(sessDraft.rpe * sessDraft.minutes);
    } else if (t.dataset.wizRange && wiz) {
      wiz.draft[t.dataset.wizRange] = Number(t.value);
      const out = $('#pain-out');
      if (out) out.textContent = `${t.value} / 10`;
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.name === 'food-date' && e.target.value) { const v = e.target.value; Food.date = v > today() ? today() : v; render(); return; }
    if (e.target.id === 'ex3d-speed' && View3D.v) { View3D.v.speed = Number(e.target.value) || 1; return; }
    if (e.target.dataset && e.target.dataset.cal) {
      const [y, mo] = Cal.m.split('-');
      const v = String(e.target.value);
      Cal.m = e.target.dataset.cal === 'y' ? `${v}-${mo}` : `${y}-${v.padStart(2, '0')}`;
      calPaint();
      return;
    }
    if (e.target.dataset && e.target.dataset.exF === 'p' && Ex.open >= 0) { Ex.draft[Ex.open].p = e.target.value; return; }
    const langSel = e.target.closest && e.target.closest('[data-lang-set]');
    if (langSel && window.PCI18N) { window.PCI18N.set(langSel.value); return; }
    const t = e.target;
    if (t.dataset.recPhoto && t.files && t.files[0]) { const f = t.files[0]; t.value = ''; Recipe.photo(f, t.dataset.recPhoto); return; }
    if (t.dataset.recSel != null && Recipe.lines) {
      const i = Number(t.dataset.recSel);
      const l = Recipe.lines[i];
      if (t.value === 'search') {
        Recipe.searchRow = i;
        Recipe.searchResults = null;
        paintRecipe();
        const q = $('#rec-q');
        if (q) { q.focus(); Recipe.search(q.value); }
      } else if (t.value === 'off') { l.off = true; paintRecipe(); }
      else if (t.value !== '') Recipe.pick(i, l.options[Number(t.value)]);
      return;
    }
    if (t.name === 'kind' && t.closest('.plan-form')) {
      const form = t.closest('.plan-form');
      form.dataset.kind = t.value;
      form.elements.details.placeholder = PLAN_DETAILS_HINT[t.value] || '';
      return;
    }
    if (t.dataset.change === 'injstatus') {
      const inj = state.injuries.find((x) => x.id === t.dataset.id);
      if (inj) { inj.status = t.value; touch(); }
      render();
    } else if (t.dataset.change === 'import' && t.files && t.files[0]) {
      importFile(t.files[0]).then(render);
      t.value = '';
    }
  });

  // Ett steg tilbake: 3D-visning, så ark, så innsjekk/underside, så Hjem. Gir false når det ikke er noe å gå tilbake fra.
  function goBack(full) {
    if (Intro.on) { Intro.finish(); return true; }
    if (Kart.on) { Kart.close(); render(); return true; }
    if (Chat.link) {
      if (Chat.editing) Chat.action('chat-edit-cancel');
      else if (Chat.sel) { Chat.sel = null; Chat.paint(); } else Chat.close();
      return true;
    }
    if (Rec.open && !Rec.min) { Rec.hide(); return true; }
    const ex = $('#ex-root');
    if (ex && ex.innerHTML.trim()) { closeExercise(); return true; }
    { const ep = $('#exp-root'); if (ep && ep.innerHTML.trim()) { Ex.picking = false; paintEx(); return true; } }
    if ($('#sheet-root').innerHTML.trim()) { closeSheet(); return true; }
    if (Social.isOpen) { if (Social.view === 'profil') { Social.view = 'feed'; Social.profile = null; render(); } else Social.close(); return true; }
    if (!full) return false;
    if (wiz) { wiz = null; render(); return true; }
    if (sub) { sub = null; render(); return true; }
    if (tab !== 'hjem') { AI.reset(); tab = 'hjem'; render(); return true; }
    return false;
  }
  document.addEventListener('change', (e) => {
    if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-cycle-share')) {
      state.athlete.cycleShare = e.target.checked;
      touch();
      toast(e.target.checked ? 'Syklusen deles med treneren din' : 'Syklusen deles ikke lenger');
      render();
      return;
    }
    // Profil: syklusen slås på via oppsettet.
    if (e.target && e.target.name === 'cycle' && e.target.form && e.target.form.dataset.form === 'athlete' && e.target.checked && !(state.periods || []).length) {
      openSheet('cycle-setup');
      return;
    }
    if (e.target && e.target.id === 'rec-maxhr') {
      const v = Number(e.target.value);
      if (v >= 120 && v <= 230) state.athlete.maxHr = Math.round(v); else delete state.athlete.maxHr;
      touch(); paintRec();
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target && e.target.id === 'ai-q-all') { e.preventDefault(); AI.run('all', e.target.value); }
    if (e.key === 'Enter' && e.target && e.target.dataset && e.target.dataset.symOwn) { e.preventDefault(); const b = e.target.parentElement.querySelector('[data-action="sym-own-add"]'); if (b) b.click(); }
    if (e.key === 'Enter' && e.target && e.target.classList && e.target.classList.contains('own-in') && !e.target.form) { e.preventDefault(); e.target.blur(); }
    if (e.key === 'Escape' && goBack(false)) e.preventDefault();
  });
  // Android: tilbakeknappen skal gå ett steg tilbake i appen, ikke lukke den.
  (function () {
    const A = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (!A || !isNative()) return;
    try { A.addListener('backButton', () => { if (!goBack(true)) A.minimizeApp ? A.minimizeApp() : A.exitApp(); }); } catch (err) { /* eldre app */ }
  })();

  document.addEventListener('submit', async (e) => {
    const name = e.target.dataset.form;
    if (!name || !FORMS[name]) return;
    e.preventDefault();
    const fd = new FormData(e.target);
    const btn = e.target.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      const [msg, isErr] = await FORMS[name](fd);
      if (isErr) {
        if (name === 'auth') $('#auth-err').textContent = msg;
        else toast(msg, true);
        return;
      }
      if (name === 'scan-code') return;
      if (e.target.reset) e.target.reset(); // ellers holder paint() på det som ble skrevet
      if (name === 'auth') { return; }
      if (name === 'accept-code') { await loadLinks(); toast(msg); closeSheet(); render(); return; }
      if (name === 'parent-code') { await loadParents(); toast(msg); render(); return; }
      if (name === 'password') { toast(msg); render(); return; }
      if (name === 'delete-account' || name === 'admin-purge') { toast(msg); render(); return; }
      if (name === 'plan' && Drafts.key) { Drafts.drop(Drafts.key); Drafts.base = Drafts.planSnap(); }
      if (name === 'session') { Drafts.drop('session'); sessFresh = true; }
      toast(msg);
      closeSheet();
      if (name === 'session') { tab = sessFromPlan ? 'plan' : 'hjem'; sessFromPlan = false; }
      if (name === 'test' || name === 'goal' || name === 'injury') sub = name === 'test' ? 'progresjon' : 'mal';
      if (name === 'test' || name === 'goal' || name === 'injury') tab = 'innsjekk';
      render();
      if (afterSubmit) { const f = afterSubmit; afterSubmit = null; f(); }
    } catch (err) {
      if (name === 'auth') $('#auth-err').textContent = err.message;
      else toast(err.message, true);
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  // ---------- Rendering ----------

  function tabsFor() { return isFollower() ? FOLLOWER_TABS : ATHLETE_TABS; }

  function renderTabbar() {
    const bar = $('#tabbar');
    const icon = (k, on) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k][on ? 1 : 0]}</svg>`;
    bar.hidden = false;
    bar.style.setProperty('--tabs', tabsFor().length);
    bar.innerHTML = tabsFor().map((k) => {
      const on = tab === k;
      if (k === 'okter') {
        return `<button class="plus ${on ? 'on' : ''}" data-tab="okter" aria-label="Logg økt eller mat" aria-current="${on ? 'page' : 'false'}"><span class="fab" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></span><span>Logg</span></button>`;
      }
      const label = isFollower() ? ({ start: 'Hjem', hjem: 'Oppfølging' }[k] || TAB_LABEL[k]) : TAB_LABEL[k];
      const ik = isFollower() ? ({ start: 'hjem', hjem: 'innsjekk' }[k] || k) : k;
      return `<button data-tab="${k}" class="${on ? 'on' : ''}" aria-current="${on ? 'page' : 'false'}">${icon(ik, on)}<span>${esc(label)}</span></button>`;
    }).join('');
  }

  function render() {
    const authed = !!token || localStorage.getItem(DEMO_KEY) === '1';
    const app = $('#app');
    if (!authed) {
      $('#tabbar').hidden = true;
      paint(app, viewAuth());
      return;
    }
    if (isFollower() && !coachStartShown) { coachStartShown = true; if (tab === 'hjem' && !sub) tab = 'start'; }
    if (!tabsFor().includes(tab)) tab = isFollower() ? 'start' : 'hjem';
    renderTabbar();
    const fn = VIEWS[tab] || viewHjem;
    const keep = document.activeElement && document.activeElement.id;
    const mustChange = me && me.mustChangePassword && !(tab === 'mer' && sub === 'data')
      ? `<button class="card tap" data-go="mer" data-sub="data" style="border-color:var(--yellow);width:100%;text-align:left"><b>Velg nytt passord</b><div class="muted small">Du logget inn med et midlertidig passord. Trykk her for å bytte det.</div></button>`
      : '';
    paint(app, mustChange + fn());
    paintSocial();
    Anat.mount();
    lastPaintedTab = tab;
    countUp(app);
    Health.auto();
    Connect.auto();
    if (tab === 'hjem' && !isFollower() && isPaid()) AI.insight();
    if (tab === 'hjem' && !isFollower() && token && !Social.homeTried) {
      Social.homeTried = true;
      Social.loadMe().then(() => (Social.on() ? Social.loadFeed() : null)).then(render).catch(() => {});
    }
    if (!isFollower()) Kart.maybeAsk();
    if (Social.me) Social.maybeSetup();
    else if (token && me && !me.introPending && !isFollower() && localStorage.getItem(Social.setupKey()) !== 'done' && !Social.meTried) { Social.meTried = true; Social.loadMe().then(() => Social.maybeSetup()).catch(() => {}); }
    if ((tab === 'hjem' || tab === 'plan') && isFollower() && followed == null) loadFollowed().then(render);
    if (keep) { const el = document.getElementById(keep); if (el && el.focus) el.focus(); }
  }

  // Tegner skjermen på nytt uten å miste det brukeren har skrevet i et skjema
  // (f.eks. når data lastes ferdig i bakgrunnen mens man skriver inn en kode).
  function paint(root, html) {
    const typed = [];
    root.querySelectorAll('form[data-form] input[name], form[data-form] textarea[name], form[data-form] select[name]').forEach((i) => {
      if (i.type === 'file' || i.type === 'hidden') return;
      const dirty = i.type === 'checkbox' || i.type === 'radio' ? i.checked !== i.defaultChecked
        : i.tagName === 'SELECT' ? false : i.value !== i.defaultValue;
      if (dirty) typed.push({ form: i.form.dataset.form, name: i.name, value: i.value, checked: i.checked });
    });
    const focused = document.activeElement && document.activeElement.form && document.activeElement.form.dataset.form
      ? [document.activeElement.form.dataset.form, document.activeElement.name] : null;
    root.innerHTML = html;
    for (const t of typed) {
      const el = root.querySelector(`form[data-form="${t.form}"] [name="${t.name}"]`);
      if (!el) continue;
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = t.checked; else el.value = t.value;
    }
    if (focused) {
      const el = root.querySelector(`form[data-form="${focused[0]}"] [name="${focused[1]}"]`);
      if (el && el.focus) el.focus();
    }
  }

  // ---------- Oppstart ----------

  async function boot() {
    fixPortions();
    Rec.restore();
    render();
    paintRec();
    api('GET', '/api/health').then((h) => {
      signupRequired = !!h.signupCodeRequired;
      if (!token) render();
    }).catch(() => {});
    if (token) {
      try {
        const r = await api('GET', '/api/me');
        me = r.user;
        saveMe();
        await pullData();
        await loadLinks();
        if (isFollower()) await loadFollowed();
        Notif.start();
        if (location.hash === '#koble') { tab = 'mer'; sub = 'koble'; history.replaceState(null, '', location.pathname); }
        Connect.load().then(render);
        if (Intro.due()) Intro.open();
      } catch (e) {
        if (e.status === 401) clearSession();
        else setSync('Offline – bruker lokale data');
      }
      render();
    }
    if (!isNative() && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && Rec.status === 'running') { Rec.keepAwake(true); Rec.tick(); }
    if (document.visibilityState === 'visible') { Health.fetchedAt = 0; Health.auto(); Connect.at = 0; Connect.auto(); Notif.load(); }
  });

  boot();
})();
