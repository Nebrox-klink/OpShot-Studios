'use strict';
/*
 * Estimater for vanlige retter (gatekjøkken, restaurant, takeaway, kafé, bakst, middager og drikke).
 * Verdiene er anslag for en typisk variant, satt sammen fra vanlige oppskrifter, offisielle tabeller
 * og oppgitt næringsinnhold hos kjeder. De er et brukbart alternativ når retten ikke finnes i de
 * offisielle tabellene, ikke nøyaktige tall.
 *
 * Dataene ligger i retter/*.txt, én rett per linje. Linjer som starter med # er kommentarer.
 *   Fem felt: id | navn | søkeord | kcal,protein,karbo,fett,mettet,sukker,fiber,salt | porsjoner
 *   Fire felt: navn | søkeord | protein,karbo,fett,mettet,sukker,fiber,salt | porsjoner
 *     (id lages av navnet, og kcal regnes ut som 4·protein + 4·karbo + 9·fett + 2·fiber)
 * Alle tall er per 100 g (eller 100 ml for drikke). Porsjoner skrives «navn:gram;navn:gram».
 */
const fs = require('node:fs');
const path = require('node:path');

const DIR = path.join(__dirname, 'retter');
const KEYS = ['kcal', 'prot', 'carb', 'fat', 'sat', 'sugar', 'fiber', 'salt'];

const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

// Appen skriver antallet foran navnet («2 stk»), så navnet skal stå uten tall.
// «1 stykke» → «stykke», «6 stk» → «stk» med gram per stykk, andre tall → «porsjon (0,33 l)».
const SINGULAR = { stk: 'stk', biter: 'bit', skiver: 'skive', spyd: 'spyd', ss: 'ss', ts: 'ts', ruter: 'rute', kuler: 'kule', egg: 'egg', poteter: 'potet' };
const SIZES = { liten: 'liten porsjon', medium: 'medium porsjon', stor: 'stor porsjon' };
function portion(name, g) {
  let m = /^1 (.+)$/.exec(name);
  if (m) name = m[1];
  else if ((m = /^(\d+) (\S+)$/.exec(name)) && SINGULAR[m[2]]) { name = SINGULAR[m[2]]; g = Math.round((g / Number(m[1])) * 10) / 10; }
  else if (/^\d/.test(name)) name = `porsjon (${name})`;
  return { name: SIZES[name] || name, g };
}

function parse(line, file) {
  const f = line.split('|').map((x) => x.trim());
  if (f.length !== 4 && f.length !== 5) throw new Error(`${file}: feil antall felt: ${line}`);
  const [id, name, kw, vals, por] = f.length === 5 ? f : [slug(f[0]), ...f];
  let v = vals.split(',').map(Number);
  if (v.length === 7) v = [Math.round(4 * v[0] + 4 * v[1] + 9 * v[2] + 2 * v[5])].concat(v);
  if (v.length !== 8 || v.some((x) => !isFinite(x) || x < 0)) throw new Error(`${file}: feil tall: ${line}`);
  const n = {};
  KEYS.forEach((k, i) => { n[k] = v[i]; });
  const portions = por.split(';').map((p) => { const i = p.lastIndexOf(':'); return portion(p.slice(0, i).trim(), Number(p.slice(i + 1))); });
  if (portions.some((p) => !p.name || !(p.g > 0))) throw new Error(`${file}: feil porsjon: ${line}`);
  return { id: 'est:' + id, name, kw, source: 'est', est: true, n, portions };
}

const DISHES = [];
const seen = new Set();
for (const file of fs.readdirSync(DIR).filter((x) => x.endsWith('.txt')).sort()) {
  for (const line of fs.readFileSync(path.join(DIR, file), 'utf8').split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const d = parse(line, file);
    let id = d.id;
    for (let i = 2; seen.has(id); i++) id = d.id + '-' + i;
    d.id = id; seen.add(id);
    DISHES.push(d);
  }
}

module.exports = { DISHES };
