// Varig lagring i Postgres (for eksempel Neon, gratis), for servere uten varig disk (Render Free).
// Databasen er fortsatt én JSON-fil på serveren. Ved oppstart hentes siste kopi fra Postgres og skrives til
// filen. Etter hver lagring sendes filen til Postgres (samlet, høyst hvert par sekunder).
// Slås på med miljøvariabelen DATABASE_URL.
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const KEY = 'db';

function createPgStore(url, opts = {}) {
  const { Pool } = require('pg');
  const pool = new Pool({ connectionString: url, max: 2, ssl: /sslmode=disable/.test(url) ? false : { rejectUnauthorized: false } });
  const delay = opts.delayMs != null ? opts.delayMs : 2000;
  let timer = null; let pendingFile = null; let running = Promise.resolve();

  async function init() {
    await pool.query('CREATE TABLE IF NOT EXISTS tenata_store (k text PRIMARY KEY, v text NOT NULL, updated timestamptz NOT NULL DEFAULT now())');
  }

  // Henter siste kopi og skriver den til filen. Returnerer true hvis det fantes en kopi.
  async function restore(file) {
    await init();
    const r = await pool.query('SELECT v FROM tenata_store WHERE k = $1', [KEY]);
    if (!r.rows.length) return false;
    JSON.parse(r.rows[0].v); // stopper oppstarten hvis kopien er ødelagt, i stedet for å starte tomt
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, r.rows[0].v);
    return true;
  }

  async function upload(file) {
    const v = fs.readFileSync(file, 'utf8');
    await pool.query('INSERT INTO tenata_store (k, v, updated) VALUES ($1, $2, now()) ON CONFLICT (k) DO UPDATE SET v = EXCLUDED.v, updated = now()', [KEY, v]);
  }

  function flush() {
    if (timer) { clearTimeout(timer); timer = null; }
    if (!pendingFile) return running;
    const f = pendingFile; pendingFile = null;
    running = running.then(() => upload(f)).catch((e) => console.error('Lagring til Postgres feilet:', e.message));
    return running;
  }

  // Kalles etter hver lagring av filen.
  function onPersist(file) {
    pendingFile = file;
    if (!timer) timer = setTimeout(flush, delay);
  }

  async function close() { await flush(); await pool.end(); }

  return { restore, onPersist, flush, close };
}

module.exports = { createPgStore };
