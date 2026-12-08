// Innstillinger for appen. Nettversjonen bruker standardverdiene.
// Mobilappen (Capacitor) får en egen config.js fra mobile/scripts/prepare-www.js,
// med adressen til serveren og RevenueCat-nøklene.
window.PC_CONFIG = Object.assign({
  apiBase: '',                 // tom = samme server som appen lastes fra
  revenuecat: { ios: '', android: '' }, // offentlige SDK-nøkler fra RevenueCat
  // Abonnementer: navnet på tilgangen (entitlement) og tilbudet (offering) i RevenueCat, og prisen som vises.
  plans: {
    pro: { entitlement: 'pro', offering: 'pro', price: '20,99 kr/mnd' },          // Utøver
    topp: { entitlement: 'topp', offering: 'topp', price: '23,99 kr/mnd' },        // Toppidrettsutøver
    coaching: { entitlement: 'coaching', offering: 'coaching', price: '37,99 kr/mnd' }, // Trener
  },
}, window.PC_CONFIG || {});
