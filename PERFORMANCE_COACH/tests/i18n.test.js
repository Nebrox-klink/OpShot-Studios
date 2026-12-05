// Kjør med: node PERFORMANCE_COACH/tests/i18n.test.js
// Språk: ordlisten er komplett og konsistent, og oversettelsen virker på tekst med verdier i.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const APP = path.join(__dirname, '..', 'app');

// Ordlisten
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(APP, 'i18n-data.js'), 'utf8'), ctx);
const data = ctx.window.PC_I18N_DATA;
assert.deepEqual([...data.langs], ['en', 'es', 'sh', 'de']);
const keys = new Set();
for (const r of data.rows) {
  assert.equal(r.length, 5, 'fem kolonner: ' + r[0]);
  assert.ok(!keys.has(r[0]), 'dobbel nøkkel: ' + r[0]);
  keys.add(r[0]);
  const n = (r[0].match(/\{\}/g) || []).length;
  for (const t of r.slice(1)) {
    assert.ok(t && t.trim(), 'tom oversettelse: ' + r[0]);
    if (/\{\d\}/.test(t)) for (const m of t.match(/\{(\d)\}/g)) assert.ok(Number(m[1]) < n, 'ugyldig {n}: ' + r[0]);
    else assert.equal((t.match(/\{\}/g) || []).length, n, 'antall verdier: ' + r[0] + ' → ' + t);
  }
}
assert.ok(data.rows.length > 1000);
// Navigasjonen og «Dagsform» (tidligere «Beredskap») må være med.
for (const k of ['Hjem', 'Plan', 'Innsjekk', 'Logg', 'Mer', 'Dagsform', 'Språk']) assert.ok(keys.has(k), 'mangler ' + k);
assert.ok(![...keys].some((k) => /beredskap/i.test(k)), 'Beredskap skal ikke brukes lenger');

// Oversetteren, med en enkel nettleser rundt.
function load(lang) {
  const store = { 'pc.lang': lang };
  const win = {
    PC_I18N_DATA: data,
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
  };
  const doc = {
    readyState: 'complete',
    documentElement: { setAttribute() {} },
    head: { appendChild: (s) => s.onload && s.onload() },
    body: {},
    createElement: () => ({}),
    createTreeWalker: () => ({ nextNode: () => null }),
  };
  win.document = doc;
  const sandbox = { window: win, document: doc, navigator: { languages: ['nb-NO'] }, localStorage: win.localStorage, location: { reload() {} },
    MutationObserver: class { observe() {} }, WeakMap, Map, RegExp, Number, String };
  sandbox.window.confirm = () => true; sandbox.window.alert = () => {}; sandbox.window.prompt = () => '';
  vm.runInNewContext(fs.readFileSync(path.join(APP, 'i18n.js'), 'utf8'), sandbox);
  return win.PCI18N;
}

const nb = load('nb');
assert.equal(nb.lang, 'nb');
assert.equal(nb.t('Hjem'), 'Hjem', 'norsk er uendret');

const en = load('en');
assert.equal(en.locale, 'en-GB');
assert.equal(en.t('Hjem'), 'Home');
assert.equal(en.t('Dagsform'), 'Readiness');
assert.equal(en.t('  Lagre  '), '  Save  ', 'mellomrom beholdes');
assert.equal(en.t('Hei, Kari'), 'Hi, Kari', 'verdi settes inn');
assert.equal(en.t('Smerte i kne?'), 'Pain in kne?', 'ukjent verdi står som den er');
assert.equal(en.t('Lav dagsform (42/100): bytt til restitusjon, mobilitet eller teknikk med lav intensitet.'),
  'Low readiness (42/100): switch to recovery, mobility or low-intensity technique.');
assert.equal(en.t('Hjem · Plan'), 'Home · Plan', 'deler med · oversettes hver for seg');
assert.equal(en.t('3 porsjoner · 5 ingredienser'), '3 portion(s) · 5 ingredients', 'indekserte verdier');
assert.equal(en.t('Legg til Lørdag'), 'Add Saturday', 'verdien oversettes også');
assert.equal(en.t('Brukernavnet er tatt'), 'The username is taken', 'feilmeldinger fra serveren');
assert.equal(en.t('Noe helt annet'), 'Noe helt annet');

const de = load('de');
assert.equal(de.t('Dagsform'), 'Tagesform');
assert.equal(de.t('Legg til Mandag'), 'Montag hinzufügen');
const sh = load('sh');
assert.equal(sh.t('Dagsform'), 'Dnevna forma');
const es = load('es');
assert.equal(es.t('Dagsform'), 'Forma del día');

// Mat: vurderingen settes sammen av oversatte biter.
const PC = require('../app/model.js');
global.window = { PCI18N: en };
const ins = PC.foodInsights({ kcal: 370, prot: 13, carb: 57, sugar: 1, fiber: 10, fat: 7, sat: 1.2, mufa: 2.5, pufa: 2.6, salt: 0.01 }, { grams: 100 });
const text = ins.map((x) => x.text).join(' ');
assert.ok(/kcal in 100 g is \d+ % of a typical daily need/.test(text), text);
assert.ok(/High in carbohydrates: 57 g, little sugar and high in fibre/.test(text), text);
assert.ok(!/[æøå]| og /.test(text), 'ingen norsk igjen: ' + text);
delete global.window;
console.log('Språk-tester bestått');
