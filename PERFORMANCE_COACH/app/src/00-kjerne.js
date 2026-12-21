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
  const PARENT_TABS = ['hjem', 'mer'];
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
  const APP_VERSION = '200'; // samme tall som VERSION i sw.js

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
  // S7: forelderkonto. En utøverkonto som bare viser barna til egen trening slås på (me.parentMode).
  const isParentOnly = () => !!me && !!me.parentMode && !isCoach();
  const ROLE_TEXT = { utover: 'Utøver', folger: 'Utøver', coach: 'Trener' };
  const roleText = (u) => (u && (u.moderator || u.admin) ? 'Moderator' : u && u.parentMode && u.role === 'utover' ? 'Forelder' : ROLE_TEXT[u && u.role] || 'Utøver');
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
    const timer = ctl && setTimeout(() => ctl.abort(), path === '/api/ai/program-photo' ? 100e3 : path === '/api/ai/food-photo' ? 210e3 : path.startsWith('/api/ai/') ? 90e3 : 30e3);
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
              ${[['utover', 'Utøver', 'Logg trening, form og mat', 'run'], ['coach', 'Trener', 'Følg og planlegg for utøvere', 'users'], ['forelder', 'Forelder', 'Se at barnet har det bra', 'heart']].map(([v, l, d, g]) => `<button type="button" data-auth-role="${v}" aria-pressed="${authRole === v}">${glyph(g)}<b>${esc(tr(l))}</b><small>${esc(tr(d))}</small></button>`).join('')}
            </div>
            <p class="a2-note">${esc({ forelder: tr('Du ser hvordan barnet har det, hva som kommer denne uka, og råd om søvn og mat. Barnet godkjenner deg med en kode.'), utover: tr('Du logger trening og helse, og velger selv hvem som får se.'), coach: `${tr('Personlig oppfølging av utøvere med Trener')} (${CFG.plans.coaching.price}). ${tr('Utøverne dine får Utøver inkludert.')}` }[authRole])}</p>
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

