// Lager server/sources/livsmedelsverket.json fra Livsmedelsverkets åpne API (CC BY 4.0).
// Kjør på nytt når tabellen oppdateres: node server/tools/build-slv.js
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const B = 'https://dataportal.livsmedelsverket.se/livsmedel/api/v1';
const OUT = path.join(__dirname, '..', 'sources', 'livsmedelsverket.json');

// Vår nøkkel → EuroFIR-kode(r) i Livsmedelsverket. Omega-3 = ALA + EPA + DPA + DHA.
const CODES = {
  prot: 'PROT', carb: 'CHO', fat: 'FAT', sat: 'FASAT', mufa: 'FAMS', pufa: 'FAPU', sugar: 'SUGAR', fiber: 'FIBT', salt: 'NACL',
  vitA: 'VITA', vitD: 'VITD', vitE: 'VITE', b1: 'THIACLHCL', b2: 'RIBF', b3: 'NIA', b6: 'VITB6', folate: 'FOL', b12: 'VITB12', vitC: 'VITC',
  ca: 'CA', fe: 'FE', mg: 'MG', k: 'K', na: 'NA', zn: 'ZN', se: 'SE', i: 'ID', p: 'P',
};
const OMEGA3 = ['F18:3', 'F20:5', 'F22:5', 'F22:6'];
const round = (v) => { const a = Math.abs(v); const d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3; return Number(v.toFixed(d)); };

async function get(url, tries = 4) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) { if (i >= tries) throw e; await new Promise((ok) => setTimeout(ok, 800 * (i + 1))); }
  }
}

(async () => {
  const sv = (await get(`${B}/livsmedel?offset=0&limit=5000&sprak=1`)).livsmedel;
  const en = new Map((await get(`${B}/livsmedel?offset=0&limit=5000&sprak=2`)).livsmedel.map((x) => [x.nummer, x.namn]));
  const foods = [];
  let next = 0;
  async function worker() {
    while (next < sv.length) {
      const f = sv[next++];
      const rows = await get(`${B}/livsmedel/${f.nummer}/naringsvarden?sprak=1`);
      const by = {};
      for (const r of rows) {
        if (r.varde == null) continue;
        if (r.euroFIRkod === 'ENERC') { if (r.enhet === 'kcal') by.KCAL = r.varde; continue; }
        by[r.euroFIRkod] = r.varde;
      }
      if (by.KCAL == null) continue;
      const n = { kcal: round(by.KCAL) };
      for (const [k, c] of Object.entries(CODES)) if (by[c] != null) n[k] = round(by[c]);
      if (OMEGA3.some((c) => by[c] != null)) n.omega3 = round(OMEGA3.reduce((s, c) => s + (by[c] || 0), 0));
      foods.push({ id: 'slv:' + f.nummer, name: f.namn, en: en.get(f.nummer) || '', n });
      if (foods.length % 250 === 0) console.log(foods.length, '/', sv.length);
    }
  }
  await Promise.all(Array.from({ length: 6 }, worker));
  foods.sort((a, b) => Number(a.id.slice(4)) - Number(b.id.slice(4)));
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const info = await get(`${B}/api-info`).catch(() => ({}));
  fs.writeFileSync(OUT, JSON.stringify({ source: 'Livsmedelsverket, Livsmedelsdatabasen (CC BY 4.0)', version: info.version || null, built: new Date().toISOString().slice(0, 10), foods }));
  console.log('skrev', foods.length, 'matvarer til', OUT, Math.round(fs.statSync(OUT).size / 1024), 'kB');
})().catch((e) => { console.error(e); process.exit(1); });
