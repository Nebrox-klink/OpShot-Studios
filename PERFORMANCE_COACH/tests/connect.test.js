// Kjør med: node PERFORMANCE_COACH/tests/connect.test.js
// Koble til Whoop og Strava: OAuth-flyt, nøkler bare på serveren, normalisering og frakobling. Falsk fetch, ikke nettverk.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');
const { createConnect, whoopData, stravaData } = require('../server/connect.js');
const PC = require('../app/model.js');

// Health Connect gir aldri en tillatelse som er fjernet i AndroidManifest. Alt appen ber om (Health.READ) må stå der.
function manifestMatchesRead() {
  const app = fs.readFileSync(path.join(__dirname, '../app/app.js'), 'utf8');
  const read = JSON.parse(/READ: (\[[^\]]*\])/.exec(app)[1].replace(/'/g, '"'));
  const manifest = fs.readFileSync(path.join(__dirname, '../mobile/android/app/src/main/AndroidManifest.xml'), 'utf8');
  const removed = new Set([...manifest.matchAll(/health\.(READ_[A-Z_]+)" tools:node="remove"/g)].map((m) => m[1]));
  for (const t of read) {
    const perm = t === 'workouts' ? 'READ_EXERCISE' : 'READ_' + t.replace(/([A-Z])/g, '_$1').toUpperCase();
    assert.ok(!removed.has(perm), `${t} ber appen om, men ${perm} er fjernet i AndroidManifest.xml`);
  }
}

async function run() {
  manifestMatchesRead();
  // --- Normalisering: bare rådata, ikke Whoop sine poeng ---
  const w = whoopData(
    [{ sleep_id: 's1', created_at: '2026-12-05T06:00:00Z', score_state: 'SCORED', score: { recovery_score: 77, resting_heart_rate: 49.6, hrv_rmssd_milli: 71.3, spo2_percentage: 96.4, skin_temp_celsius: 33.71 } }],
    [{ id: 's1', nap: false, start: '2026-12-04T22:00:00Z', end: '2026-12-05T06:00:00Z', timezone_offset: '+01:00', score_state: 'SCORED',
      score: { respiratory_rate: 15.3, sleep_efficiency_percentage: 91.2, stage_summary: { total_light_sleep_time_milli: 3.5 * 3600e3, total_slow_wave_sleep_time_milli: 1.5 * 3600e3, total_rem_sleep_time_milli: 2 * 3600e3, total_awake_time_milli: 0.5 * 3600e3 } } }],
    [{ id: 'abc', sport_name: 'running', start: '2026-12-04T16:00:00Z', end: '2026-12-04T16:45:00Z', timezone_offset: '+01:00', score: { strain: 12.3, average_heart_rate: 151, max_heart_rate: 181, kilojoule: 2092, distance_meter: 8200 } }],
  );
  assert.deepEqual(w.recovery, [{ date: '2026-12-05', hrv: 71, rhr: 50, spo2: 96.4, skinTemp: 33.7 }]);
  assert.equal(w.sleep[0].hours, 7);
  assert.equal(w.sleep[0].deep, 1.5);
  assert.equal(w.workouts[0].minutes, 45);
  assert.equal(w.workouts[0].kcal, 500);
  assert.ok(!JSON.stringify(w).includes('strain') && !JSON.stringify(w).includes('recovery_score'), 'Whoop sine egne poeng tas ikke med');
  const st = stravaData([{ id: 9, name: 'Morgentur', sport_type: 'Run', start_date_local: '2026-12-04T17:01:00Z', moving_time: 2640, distance: 8250, total_elevation_gain: 64, average_heartrate: 149.4, suffer_score: 80 }]);
  assert.deepEqual(st.workouts[0], { id: 'strava:9', date: '2026-12-04', type: 'Run', name: 'Morgentur', minutes: 44, km: 8.3, elev: 64, avgHr: 149, maxHr: null, kcal: null });

  // Samme løpetur fra Strava og Whoop telles én gang, med norsk navn.
  const M = PC.connectMetrics({ whoop: w, strava: st }, '2026-12-05');
  assert.equal(M.train7.value, 44);
  assert.equal(M.last.value, 'Løping');
  assert.equal(M.hrv.value, 71);
  assert.ok(!M.cycle, 'syklus vises bare når den er slått på');
  assert.deepEqual(PC.pickMetrics(['hrv', 'cycle', 'rhr', 'sleep', 'km7', 'spo2', 'steps'], false), ['hrv', 'rhr', 'sleep', 'km7', 'spo2']);
  assert.deepEqual(PC.pickMetrics(null, true), ['hrv', 'rhr', 'sleep', 'train7', 'cycle']);

  // Syklus
  const c = PC.cycleInfo([{ start: '2026-10-10', end: '2026-10-14' }, { start: '2026-11-08', end: '2026-11-12' }, { start: '2026-12-06' }], '2026-12-05');
  assert.equal(c.length, 29);
  assert.equal(c.day, 28);
  assert.equal(c.phase, 'luteal');
  assert.equal(PC.cycleInfo([{ start: '2026-12-03' }], '2026-12-05').phase, 'mens');
  assert.equal(PC.cycleInfo([{ start: '2026-10-01' }], '2026-12-05').phase, 'sen');
  assert.equal(PC.cycleInfo([], '2026-12-05'), null);

  // --- OAuth gjennom serveren ---
  const calls = [];
  const fake = async (url, init) => {
    calls.push({ url, init });
    const u = new URL(url);
    const ok = (body) => ({ ok: true, status: 200, json: async () => body });
    if (u.pathname === '/oauth/token') return ok({ access_token: 'strava-access', refresh_token: 'strava-refresh', expires_at: Math.floor(Date.now() / 1000) + 3600, athlete: { id: 1 } });
    if (u.pathname === '/oauth/oauth2/token') return ok({ access_token: 'whoop-access', refresh_token: 'whoop-refresh', expires_in: 3600 });
    if (u.pathname === '/api/v3/athlete/activities') return ok([{ id: 9, sport_type: 'Ride', start_date_local: '2026-12-04T10:00:00Z', moving_time: 3600, distance: 30000 }]);
    if (u.pathname.startsWith('/developer/v2/')) return init.headers.Authorization === 'Bearer whoop-access' ? ok({ records: [] }) : { ok: false, status: 401, json: async () => ({}) };
    if (u.pathname === '/oauth/deauthorize') return ok({});
    return { ok: false, status: 404, json: async () => null };
  };
  const env = { STRAVA_CLIENT_ID: '123', STRAVA_CLIENT_SECRET: 'hemmelig-strava', WHOOP_CLIENT_ID: 'w1', WHOOP_CLIENT_SECRET: 'hemmelig-whoop' };
  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-connect-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', connect: createConnect({ fetch: fake, env }), publicUrl: 'https://app.example' });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  async function call(method, p, body, token) {
    const res = await fetch(base + p, { method, redirect: 'manual', headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    let data; try { data = JSON.parse(text); } catch (e) { data = text; }
    return { status: res.status, data };
  }
  try {
    const a = (await call('POST', '/api/register', { username: 'loper', name: 'Løper', password: 'lang-nok-passord', role: 'utover', consent: true })).data;
    const b = (await call('POST', '/api/register', { username: 'annen', name: 'Annen', password: 'lang-nok-passord', role: 'utover', consent: true })).data;
    assert.equal((await call('GET', '/api/connect')).status, 401);
    let r = await call('GET', '/api/connect', null, a.token);
    assert.deepEqual(Object.keys(r.data.providers), ['whoop', 'strava']);
    assert.equal(r.data.providers.strava.configured, true);
    assert.equal(r.data.providers.strava.connected, false);

    r = await call('POST', '/api/connect/strava/start', null, a.token);
    const auth = new URL(r.data.url);
    assert.equal(auth.origin + auth.pathname, 'https://www.strava.com/oauth/authorize');
    assert.equal(auth.searchParams.get('redirect_uri'), 'https://app.example/api/connect/strava/callback');
    assert.ok(!r.data.url.includes('hemmelig'), 'hemmeligheten sendes aldri til appen');
    const state = auth.searchParams.get('state');

    // Feil eller gjenbrukt state avvises.
    r = await call('GET', '/api/connect/strava/callback?code=x&state=feil');
    assert.equal(r.status, 400);
    r = await call('GET', `/api/connect/strava/callback?code=kode1&state=${state}`);
    assert.equal(r.status, 200);
    assert.match(r.data, /Tilkoblet/);
    r = await call('GET', `/api/connect/strava/callback?code=kode1&state=${state}`);
    assert.equal(r.status, 400, 'state kan bare brukes én gang');

    r = await call('GET', '/api/connect', null, a.token);
    assert.equal(r.data.providers.strava.connected, true);
    assert.equal((await call('GET', '/api/connect', null, b.token)).data.providers.strava.connected, false, 'tilkoblingen gjelder bare brukeren selv');
    assert.ok(!JSON.stringify(r.data).includes('strava-access'), 'tilgangsnøkkelen sendes aldri til appen');

    r = await call('GET', '/api/connect/data', null, a.token);
    assert.equal(r.data.strava.workouts[0].km, 30);
    assert.ok(!JSON.stringify(r.data).includes('strava-access'));
    const act = calls.find((x) => x.url.includes('/athlete/activities'));
    assert.equal(act.init.headers.Authorization, 'Bearer strava-access');

    // Whoop
    r = await call('POST', '/api/connect/whoop/start', null, a.token);
    const ws = new URL(r.data.url);
    assert.match(ws.searchParams.get('scope'), /read:recovery/);
    assert.ok(!/read:cycles/.test(ws.searchParams.get('scope')), 'ber bare om det vi bruker');
    await call('GET', `/api/connect/whoop/callback?code=k&state=${ws.searchParams.get('state')}`);
    r = await call('GET', '/api/connect/data?force=1', null, a.token);
    assert.deepEqual(r.data.whoop, { recovery: [], sleep: [], workouts: [] });

    // Lagret på disk, men bare på serveren.
    const disk = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    assert.equal(disk.connections.length, 2);

    // Koble fra Strava trekker tilgangen tilbake hos Strava også.
    r = await call('DELETE', '/api/connect/strava', null, a.token);
    assert.equal(r.status, 200);
    assert.ok(calls.some((x) => x.url.includes('/oauth/deauthorize')));
    assert.equal((await call('GET', '/api/connect', null, a.token)).data.providers.strava.connected, false);

    // Uten nøkler på serveren: tydelig beskjed.
    const bare = createServer({ dataFile: path.join(path.dirname(dataFile), 'db2.json'), signupCode: '', connect: createConnect({ fetch: fake, env: {} }) });
    await new Promise((res) => bare.listen(0, '127.0.0.1', res));
    const b2 = `http://127.0.0.1:${bare.address().port}`;
    const u2 = await (await fetch(b2 + '/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'tester2', name: 'Tester', password: 'lang-nok-passord', role: 'utover', consent: true }) })).json();
    const s2 = await fetch(b2 + '/api/connect/whoop/start', { method: 'POST', headers: { Authorization: 'Bearer ' + u2.token } });
    assert.equal(s2.status, 503);
    bare.close();

    // Slettet konto fjerner tilkoblingene.
    await call('DELETE', '/api/account', { password: 'lang-nok-passord' }, a.token);
    const after = JSON.parse(fs.readFileSync(dataFile, 'utf8'));
    assert.equal(after.connections.filter((x) => x.userId === a.user.id).length, 0);
  } finally {
    server.close();
  }
  console.log('Koble til-tester bestått');
}
run().catch((e) => { console.error(e); process.exit(1); });
