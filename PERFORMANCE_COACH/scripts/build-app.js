#!/usr/bin/env node
// Setter sammen app/app.js fra delene i app/src/ (i filnavnrekkefølge).
// Rediger alltid delene i app/src/, aldri app/app.js direkte. Kjør: npm run build
// Med --check: feiler hvis app/app.js ikke er bygget fra delene slik de er nå.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'app', 'src');
const OUT = path.join(ROOT, 'app', 'app.js');
const HEADER = '// GENERERT FIL. Rediger delene i app/src/ og kjør «npm run build».\n';

function build() {
  const parts = fs.readdirSync(SRC).filter((f) => /^\d\d-[\w-]+\.js$/.test(f)).sort();
  if (!parts.length) throw new Error('Fant ingen deler i app/src/');
  return HEADER + parts.map((f) => fs.readFileSync(path.join(SRC, f), 'utf8')).join('');
}

if (require.main === module) {
  const out = build();
  if (process.argv.includes('--check')) {
    const cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
    if (cur !== out) { console.error('app/app.js er ikke i takt med app/src/. Kjør «npm run build».'); process.exit(1); }
    console.log('app.js er i takt med app/src/');
  } else {
    fs.writeFileSync(OUT, out);
    console.log(`Bygget app/app.js (${out.split('\n').length - 1} linjer)`);
  }
}
module.exports = { build };
