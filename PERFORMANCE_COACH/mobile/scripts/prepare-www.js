// Kopierer nettappen (../app) til www/ og skriver config.js med serveradresse og RevenueCat-nøkler.
// Kjøres av `npm run sync`. Endre verdiene i app.config.json, ikke i www/.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const src = path.join(root, '..', 'app');
const out = path.join(root, 'www');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'app.config.json'), 'utf8'));
if (process.env.PC_API_BASE) cfg.apiBase = process.env.PC_API_BASE;

if (!/^https:\/\/[^/]+$/.test(cfg.apiBase || '') || /ENDRE-MEG/.test(cfg.apiBase)) {
  console.error('Sett "apiBase" i mobile/app.config.json til adressen til serveren, f.eks. https://coach.onrender.com (uten / til slutt).');
  process.exit(1);
}
if (!cfg.revenuecat || !cfg.revenuecat.ios || !cfg.revenuecat.android) {
  console.warn('MERK: RevenueCat-nøkler mangler i app.config.json. Appen virker, men Pro og Coaching kan ikke kjøpes.');
}

fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, out, { recursive: true });
// Service worker trengs ikke i mobilappen (filene ligger i appen).
fs.rmSync(path.join(out, 'sw.js'), { force: true });
// Health Connect (Android) viser www/privacypolicy.html når brukeren trykker «Personvern» i tilgangsdialogen.
fs.copyFileSync(path.join(out, 'personvern.html'), path.join(out, 'privacypolicy.html'));
fs.writeFileSync(path.join(out, 'config.js'),
  '// Generert av mobile/scripts/prepare-www.js. Ikke rediger.\n' +
  `window.PC_CONFIG = ${JSON.stringify(cfg, null, 2)};\n`);
console.log(`www/ klar. Server: ${cfg.apiBase}`);
