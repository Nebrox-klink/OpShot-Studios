'use strict';
// Helhetsvurdering (model.js) og AI-coachen (server/ai.js): tilgang per abonnement, hva som sendes til Claude, og svarene.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { createServer } = require('../server/server.js');
const { createAi } = require('../server/ai.js');
const PC = require('../app/model.js');

const T = '2026-12-05';

function athleteState() {
  const st = { athlete: { sex: 'kvinne', weightKg: 62, heightCm: 168, birthYear: 1998, activity: 'middels', sport: 'loping', cycle: true }, sessions: [], checkins: [], foods: [], injuries: [] };
  for (let i = 1; i <= 5; i++) {
    const d = PC.addDays(T, -i);
    st.foods.push({ date: d, meal: 'middag', grams: 400, n: { kcal: 150, prot: 8, carb: 20, fat: 4, fiber: 2, fe: 1, ca: 60, vitC: 10, vitD: 0.5, mg: 60, zn: 1.5 } });
    st.checkins.push({ date: d, sleepHours: 6, sleepQuality: 2, fatigue: 2, soreness: 3, mood: 3, stress: 3, digestion: 2 });
  }
  return st;
}

async function run() {
  // ---------- Helhetsvurdering ----------
  const empty = PC.assessAthlete({ state: { athlete: {}, sessions: [], checkins: [], foods: [] }, today: T, needs: null, cycle: null });
  assert.deepEqual(empty.markers.map((m) => m.k), ['energi', 'makro', 'mikro', 'fordoyelse', 'sovn', 'belastning']);
  assert.ok(empty.markers.every((m) => m.status === 'unknown'), 'uten data: ingen vurdering');

  const st = athleteState();
  const needs = PC.energyNeeds(Object.assign({}, st.athlete, { sessions: st.sessions, checkins: st.checkins }), T);
  const cycle = PC.cycleInfo([{ start: PC.addDays(T, -1) }], T);
  const A = PC.assessAthlete({ state: st, today: T, needs, cycle });
  const by = Object.fromEntries(A.markers.map((m) => [m.k, m]));
  assert.equal(by.energi.status, 'bad');
  assert.match(by.energi.tip, /under behovet/);
  assert.equal(by.makro.status, 'bad');
  assert.match(by.mikro.tip, /Du har mens/);
  assert.match(by.mikro.tip, /jern/);
  assert.match(by.mikro.tip, /kalsium/);
  assert.ok(!by.mikro.data.low.some((x) => x.k === 'fiber'), 'fiber vurderes under fordøyelse, ikke som mikronæring');
  assert.equal(by.fordoyelse.status, 'bad', 'dårlig mage og lite fiber');
  assert.equal(by.sovn.status, 'bad');
  assert.equal(by.belastning.status, 'unknown', 'ingen økter logget');

  // Uten syklus: jern for kvinner nevnes, men ikke mens
  const B = PC.assessAthlete({ state: st, today: T, needs, cycle: null });
  assert.doesNotMatch(B.markers.find((m) => m.k === 'mikro').tip, /mens/);

  // Belastning: rask økning + dårlig søvn → senk
  const heavy = athleteState();
  for (let i = 0; i < 35; i++) heavy.sessions.push({ date: PC.addDays(T, -i), minutes: i < 7 ? 120 : 30, rpe: i < 7 ? 8 : 5, type: 'kondisjon' });
  const H = PC.assessAthlete({ state: heavy, today: T, needs, cycle: null }).markers.find((m) => m.k === 'belastning');
  assert.equal(H.verdict, 'Senk');
  // God restitusjon + lav belastning → øk
  const light = { athlete: { sex: 'mann', weightKg: 80 }, foods: [], injuries: [], sessions: [], checkins: [] };
  for (let i = 0; i < 35; i++) light.sessions.push({ date: PC.addDays(T, -i), minutes: i < 7 ? 20 : 60, rpe: 5, type: 'kondisjon' });
  for (let i = 0; i < 7; i++) light.checkins.push({ date: PC.addDays(T, -i), sleepHours: 8.2, sleepQuality: 5, fatigue: 5, soreness: 5, mood: 5, stress: 5 });
  assert.equal(PC.assessAthlete({ state: light, today: T, needs: null, cycle: null }).markers.find((m) => m.k === 'belastning').verdict, 'Øk');

  // Sammendraget til AI-en har ingen navn
  const sum = JSON.stringify(A.summary);
  assert.ok(sum.length < 6000);
  assert.ok(!/name|username/.test(sum));

  // ---------- AI-tjenesten med en falsk Claude-klient ----------
  const sent = [];
  let reply = null;
  const fakeClient = { beta: { messages: { create: async (req) => {
    sent.push(req);
    return { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(reply) }] };
  } } } };
  const ai = createAi({ client: fakeClient, env: {} });
  assert.equal(ai.configured(), true);
  assert.equal(createAi({ env: {} }).configured(), false, 'uten ANTHROPIC_API_KEY er AI av');

  const dataFile = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-ai-')), 'db.json');
  const server = createServer({ dataFile, signupCode: '', admins: 'admin', ai });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  const call = async (method, p, body, token) => {
    const res = await fetch(base + p, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}), body: body ? JSON.stringify(body) : undefined });
    return { status: res.status, data: await res.json().catch(() => null) };
  };
  const reg = async (username, role) => (await call('POST', '/api/register', { username, name: username, password: 'lang-nok-passord', role, consent: true })).data;
  try {
    const admin = await reg('admin', 'utover');
    const free = await reg('gratis', 'utover');
    const pro = await reg('proutover', 'utover');
    const coach = await reg('treneren', 'coach');
    assert.equal(free.user.ai, 'none');
    assert.equal(admin.user.ai, 'full');
    assert.equal((await call('POST', `/api/admin/users/${pro.user.id}/pro`, { plan: 'pro', days: 30 }, admin.token)).status, 200);
    assert.equal((await call('POST', `/api/admin/users/${coach.user.id}/pro`, { plan: 'coaching', days: 30 }, admin.token)).status, 200);
    assert.equal((await call('GET', '/api/ai', null, pro.token)).data.level, 'tracking');
    assert.deepEqual((await call('GET', '/api/ai', null, coach.token)).data, { level: 'full', ready: true });

    // Gratis: ingen AI
    assert.equal((await call('POST', '/api/ai/insight', { summary: A.summary }, free.token)).status, 402);

    // Pro: vurdering, men ikke søk
    reply = { overall: 'Du spiser for lite til treningen.', markers: [{ k: 'mikro', tip: 'Spis mer jern nå i mensen.' }, { k: 'ukjent', tip: 'x' }] };
    let r = await call('POST', '/api/ai/insight', { summary: A.summary, lang: 'no' }, pro.token);
    assert.equal(r.status, 200);
    assert.equal(r.data.overall, 'Du spiser for lite til treningen.');
    assert.deepEqual(r.data.markers, { mikro: 'Spis mer jern nå i mensen.' });
    const req = sent[sent.length - 1];
    assert.equal(req.model, 'claude-opus-5-5');
    assert.equal(req.output_config.format.type, 'json_schema');
    assert.equal(req.fallbacks, 'default');
    assert.ok(!JSON.stringify(req).includes('proutover'), 'brukernavn sendes ikke til Claude');
    r = await call('POST', '/api/ai/ask', { q: 'øvelser for sterke legger', scope: 'exercise' }, pro.token);
    assert.equal(r.status, 402);
    assert.equal(r.data.code, 'upgrade_required');

    // Coaching: søk. Ukjente øvelses-id-er fjernes.
    reply = { answer: 'Tåhev bygger leggene.', exercises: [{ id: 'tåhev', why: 'Legger' }, { id: 'finnes-ikke', why: 'x' }], foods: [{ name: 'Linser', why: 'Jern' }] };
    r = await call('POST', '/api/ai/ask', { q: 'sterke legger', scope: 'exercise', catalog: [{ id: 'tåhev', name: 'Tåhev', cat: 'ben' }, { id: 'knebøy', name: 'Knebøy', cat: 'ben' }] }, coach.token);
    assert.equal(r.status, 200);
    assert.deepEqual(r.data.exercises, [{ id: 'tåhev', why: 'Legger' }]);
    assert.deepEqual(r.data.foods, [], 'øvelsessøk gir ikke matforslag');
    assert.match(JSON.stringify(sent[sent.length - 1].system), /tåhev \| Tåhev \| ben/);
    r = await call('POST', '/api/ai/ask', { q: 'hva bør jeg spise for mer jern', scope: 'food' }, coach.token);
    assert.equal(r.data.foods[0].name, 'Linser');
    assert.equal((await call('POST', '/api/ai/ask', { q: 'x', scope: 'food' }, coach.token)).status, 400);

    // Avslag og feil fra Claude gir en forståelig melding
    const refusing = createAi({ client: { beta: { messages: { create: async () => ({ stop_reason: 'refusal', content: [] }) } } }, env: {} });
    await assert.rejects(refusing.insight({}), /kan ikke svare/);
    // Overbelastet første gang: prøves én gang til. Avvist reserve-modell: prøves uten. Ellers feilkoden i meldingen.
    const Anthropic = require('@anthropic-ai/sdk');
    const ok = { stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify({ overall: 'ok', markers: [] }) }] };
    let n = 0;
    const flaky = createAi({ client: { beta: { messages: { create: async () => { if (n++ === 0) throw new Anthropic.InternalServerError(529, { type: 'overloaded_error' }, 'Overloaded', new Headers()); return ok; } } } }, env: {} });
    assert.equal((await flaky.insight({})).overall, 'ok');
    assert.equal(n, 2);
    const bodies = [];
    const nofb = createAi({ client: { beta: { messages: { create: async (b) => { bodies.push(JSON.parse(JSON.stringify(b))); if (b.fallbacks) throw new Anthropic.BadRequestError(400, { type: 'error', error: { type: 'invalid_request_error', message: 'fallbacks: not supported' } }, undefined, new Headers()); return ok; } } } }, env: {} });
    assert.equal((await nofb.insight({})).overall, 'ok');
    assert.equal(bodies.length, 2); assert.equal(bodies[1].fallbacks, undefined);
    const bad = createAi({ client: { beta: { messages: { create: async () => { throw new Anthropic.BadRequestError(400, {}, 'image too large', new Headers()); } } } }, env: {} });
    await assert.rejects(bad.insight({}), /feil 400/);
    const off = createServer({ dataFile: path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pc-ai2-')), 'db.json'), signupCode: '', admins: 'admin', ai: createAi({ env: {} }) });
    await new Promise((res) => off.listen(0, '127.0.0.1', res));
    const ob = `http://127.0.0.1:${off.address().port}`;
    const ad = await (await fetch(ob + '/api/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'admin', name: 'a', password: 'lang-nok-passord', role: 'utover', consent: true }) })).json();
    assert.equal(ad.user.aiReady, false);
    const res = await fetch(ob + '/api/ai/insight', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + ad.token }, body: JSON.stringify({ summary: {} }) });
    assert.equal(res.status, 503);
    off.close();

    // Matbilde: bildet sendes som bilde-blokk, og svaret matches mot matvaretabellen.
    reply = { kind: 'plate', title: 'Middag', servings: 1, items: [{ name: 'hvitløk', amount: '20 g', grams: 20, sure: true }, { name: '', amount: '', grams: 0, sure: true }] };
    const img = 'data:image/jpeg;base64,' + 'A'.repeat(400);
    let ph = await call('POST', '/api/ai/food-photo', { image: img, mode: 'plate' }, admin.token);
    assert.equal(ph.status, 200);
    assert.equal(ph.data.kind, 'plate'); assert.equal(ph.data.lines.length, 1); assert.equal(ph.data.lines[0].grams, 20);
    // Kalorikontroll: AI-anslaget per 100 g passer ikke med treffet → linjen merkes usikker, og anslaget sendes med.
    reply = { kind: 'plate', title: 'Middag', servings: 1, totalKcal: 180, margin: 60, items: [{ name: 'hvitløk', amount: '20 g', grams: 20, sure: true, kcal: 180, kcal100: 900 }] };
    const ph2 = await call('POST', '/api/ai/food-photo', { image: img, mode: 'plate' }, admin.token);
    assert.equal(ph2.status, 200);
    assert.equal(ph2.data.aiKcal, 180); assert.equal(ph2.data.margin, 60);
    assert.equal(ph2.data.lines[0].unsure, true); assert.equal(ph2.data.lines[0].aiKcal100, 900);
    // Ferdig mat: AI-ens gram vinner over pakningsord. «1 pose ris» ga før en hel pose (flere tusen kcal).
    reply = { kind: 'plate', title: 'Kylling og ris', servings: 1, totalKcal: 640, margin: 80, items: [{ name: 'ris kokt', amount: '1 pose', grams: 250, sure: true, kcal: 325, kcal100: 130 }, { name: 'kyllingfilet stekt', amount: '1 pakke', grams: 160, sure: true, kcal: 260, kcal100: 160 }] };
    const ph3 = await call('POST', '/api/ai/food-photo', { image: img, mode: 'list' }, admin.token);
    assert.equal(ph3.data.kind, 'plate', 'bilde av mat i ingrediensliste behandles som mat');
    assert.deepEqual(ph3.data.lines.map((l) => l.grams), [250, 160]);
    assert.ok(ph3.data.kcal < 1200, 'kylling og ris blir ikke tusenvis av kcal: ' + ph3.data.kcal);
    assert.match(JSON.stringify(sent[sent.length - 1].messages[0].content), /ingrediensliste/);
    // Hel rett: egen modus med porsjoner
    reply = { kind: 'plate', title: 'Lasagne', servings: 6, totalKcal: 3600, margin: 300, items: [{ name: 'lasagne', amount: '', grams: 2400, sure: false, kcal: 3600, kcal100: 150 }] };
    const ph4 = await call('POST', '/api/ai/food-photo', { image: img, mode: 'dish' }, admin.token);
    assert.equal(ph4.data.servings, 6); assert.equal(ph4.data.lines[0].grams, 2400);
    assert.match(JSON.stringify(sent[sent.length - 1].messages[0].content), /hel rett/);
    const content = sent[sent.length - 1].messages[0].content;
    assert.equal(content[0].type, 'image'); assert.equal(content[0].source.media_type, 'image/jpeg');
    assert.equal((await call('POST', '/api/ai/food-photo', { image: 'data:text/html;base64,AAAA' }, admin.token)).status, 400);
    assert.equal((await call('POST', '/api/ai/food-photo', { image: img }, free.token)).status, 402, 'gratis har ikke matbilde');

    // Program fra bilde: linjene renses, og gratis får 402.
    reply = { found: true, title: 'Styrke', lines: ['Uke 1', ' Mandag ', 'Knebøy 4x6 @ 75%', ''] };
    const pg = await call('POST', '/api/ai/program-photo', { image: img }, pro.token);
    assert.equal(pg.status, 200);
    assert.deepEqual(pg.data.lines, ['Uke 1', 'Mandag', 'Knebøy 4x6 @ 75%']);
    assert.equal(sent[sent.length - 1].messages[0].content[0].type, 'image');
    await call('POST', '/api/ai/program-photo', { image: 'data:application/pdf;base64,' + 'A'.repeat(400) }, pro.token);
    assert.equal(sent[sent.length - 1].messages[0].content[0].type, 'document', 'PDF sendes som dokument');
    assert.equal((await call('POST', '/api/ai/program-photo', { image: img }, free.token)).status, 402, 'gratis har ikke programbilde');
    assert.equal((await call('POST', '/api/ai/program-photo', { image: 'data:text/html;base64,AAAA' }, pro.token)).status, 400);

    // Daglig grense
    let last;
    for (let i = 0; i < 26; i++) last = await call('POST', '/api/ai/insight', { summary: A.summary }, admin.token); // moderator har dobbel grense (24)
    assert.equal(last.status, 429);
  } finally {
    server.close();
  }
  console.log('ok - helhetsvurdering, AI-tilgang per abonnement, forespørsel til Claude, avslag og grenser');
}

run().then(() => console.log('AI-tester bestått')).catch((e) => { console.error(e); process.exit(1); });
