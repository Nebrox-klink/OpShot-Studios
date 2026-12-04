// Innstillinger for appen. Nettversjonen bruker standardverdiene.
// Mobilappen (Capacitor) får en egen config.js fra mobile/scripts/prepare-www.js,
// med adressen til serveren og RevenueCat-nøklene.
window.PC_CONFIG = Object.assign({
  apiBase: '',                 // tom = samme server som appen lastes fra
  revenuecat: { ios: '', android: '' }, // offentlige SDK-nøkler fra RevenueCat
  entitlement: 'coach_pro',    // navnet på tilgangen i RevenueCat
  price: '79,90 kr/mnd',
}, window.PC_CONFIG || {});
