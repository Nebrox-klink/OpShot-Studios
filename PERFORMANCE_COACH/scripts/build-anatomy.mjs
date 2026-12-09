// Bygger app/vendor/anatomy/anatomy3.glb fra BodyParts3D (CC BY-SA 2.1 JP), i stil som en skulpturert écorché:
// hver muskel glattes og får sin egen dempede farge (lik på høyre og venstre side), skjelettet ligger under,
// hodet er huden farget etter ansiktsmusklene under, og skyggen mellom musklene er bakt inn (_AO).
// Én mesh per muskelgruppe i appen, så gruppene kan markeres hver for seg.
// Kjør: node scripts/build-anatomy.mjs <bodyparts3d/assets/BodyParts3D_data> app/vendor/anatomy/anatomy3.glb
// Krever npm-pakkene meshoptimizer, @gltf-transform/core, /functions og /extensions (ikke en del av appen).
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { MeshoptSimplifier } from 'meshoptimizer';
import { Document, NodeIO } from '@gltf-transform/core';
import { quantize } from '@gltf-transform/functions';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
const require = createRequire(import.meta.url);
const G = require('./anatomy-groups.cjs');
const SRC = process.argv[2].replace(/\/$/, '');
const D = SRC + '/stl/';
const OUT = process.argv[3];
const NAMES = new Map(fs.readFileSync(SRC + '/parts_list_e.txt', 'latin1').split('\n').map((l) => l.split('\t')).filter((p) => p.length > 1).map((p) => [p[0].replace(/"/g, ''), p[1]]));
const rows = fs.readdirSync(D).filter((f) => f.endsWith('.stl')).map((f) => [f.slice(0, -4), NAMES.get(f.slice(0, -4)) || '']);

// Koordinater: BodyParts3D har x (høyre side negativ), y (forover negativ), z opp, i mm. Appen: y opp, ansiktet mot +Z, meter.
const H = 1.78 / 1656, CZ = -95;
const tf = (x, y, z) => [x * H, (z + 14) * H, -(y - CZ) * H];
function readStl(id, keep) {
  const b = fs.readFileSync(D + id + '.stl');
  const n = b.readUInt32LE(80), out = [];
  for (let i = 0; i < n; i++) {
    const o = 84 + i * 50 + 12, v = [];
    for (let k = 0; k < 3; k++) v.push([b.readFloatLE(o + k * 12), b.readFloatLE(o + k * 12 + 4), b.readFloatLE(o + k * 12 + 8)]);
    if (keep && !keep(v)) continue;
    for (const p of v) out.push(...tf(p[0], p[1], p[2]));
  }
  return out;
}

// ---------- Hvilke deler, og hvilken gruppe ----------
const BONE = /\b(bone|vertebra|rib|sternum|manubrium|xiphoid|sacrum|coccyx|femur|tibia|fibula|patella|humerus|radius|ulna|scapula|clavicle|phalanx|calcaneus|talus|atlas|axis|costal cartilage|disk|sesamoid|trapezium|trapezoid|capitate|hamate|lunate|pisiform|triquetral|scaphoid|cuneiform|cuboid|navicular)\b/;
const NOT_BONE = /tibialis|fibularis|ulnaris|radialis|head of|muscle|tract|levator|subscapularis|ligament|frontal bone|parietal|occipital bone|temporal bone|maxilla|mandible|nasal|lacrimal|zygomatic|palatine|sphenoid|ethmoid|vomer|hyoid|concha|malleus|incus|stapes/;
const FACE = /masseter|temporalis|frontalis|occipitalis|orbicularis|zygomaticus|buccinator|nasalis|mentalis|depressor|levator labii|risorius|corrugator|procerus/;
const parts = []; // { id, name, g }
const face = [];  // ansiktsmusklene: brukes bare til å fargelegge hodet
for (const [id, name] of rows) {
  if (!name || name === 'skin') continue;
  if (name === 'eyeball') { parts.push({ id, name, g: 'eyes' }); continue; }
  if (FACE.test(name) && !/bone/.test(name)) { face.push({ id, name }); continue; }
  if (BONE.test(name) && !NOT_BONE.test(name)) { parts.push({ id, name, g: 'skeleton' }); continue; }
  let g = (G.find(([, re]) => re.test(name)) || ['none'])[0];
  if (g === 'hand' || g === 'foot') g = 'hands_feet';
  if (['none', 'skip', 'face', 'other'].includes(g)) continue;
  parts.push({ id, name, g });
}

// ---------- Farger: dempet palett, én farge per muskel, lik på begge sider ----------
// Dempet nok til at appens markeringer (oransje, blå, rød) står tydelig ut.
const PAL = [0xc4968c, 0xa98fa3, 0x98a88f, 0x8f9db0, 0xcbb592, 0xb98c8c, 0x9aa3b8, 0xa7b49a, 0xc2a3b4, 0xb8a58a];
const hex = (c) => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
function hash(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const side = (n) => n.replace(/\b(right|left)\b/g, '').replace(/\s+/g, ' ').trim();
function colorOf(p) {
  if (p.g === 'skeleton') return hex(0xe4d9c2);
  if (p.g === 'hands_feet') return hex(0xe8ddcf);
  return hex(PAL[hash(side(p.name)) % PAL.length]);
}

// ---------- Geometri: sveis, glatt (Taubin), forenkle, normaler ----------
function weld(p) {
  const map = new Map(), pos = [], idx = new Uint32Array(p.length / 3);
  for (let i = 0; i < p.length / 3; i++) {
    const k = Math.round(p[i * 3] * 2e4) + ',' + Math.round(p[i * 3 + 1] * 2e4) + ',' + Math.round(p[i * 3 + 2] * 2e4);
    let j = map.get(k);
    if (j == null) { j = pos.length / 3; map.set(k, j); pos.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); }
    idx[i] = j;
  }
  return { pos: new Float32Array(pos), idx };
}
function taubin(pos, idx, iters) {
  const n = pos.length / 3, nb = Array.from({ length: n }, () => new Set());
  for (let i = 0; i < idx.length; i += 3) for (let k = 0; k < 3; k++) { const a = idx[i + k], b = idx[i + (k + 1) % 3]; nb[a].add(b); nb[b].add(a); }
  const tmp = new Float32Array(pos.length);
  const step = (f) => {
    for (let v = 0; v < n; v++) {
      const s = nb[v]; if (!s.size) { tmp[v * 3] = pos[v * 3]; tmp[v * 3 + 1] = pos[v * 3 + 1]; tmp[v * 3 + 2] = pos[v * 3 + 2]; continue; }
      let x = 0, y = 0, z = 0; for (const u of s) { x += pos[u * 3]; y += pos[u * 3 + 1]; z += pos[u * 3 + 2]; }
      const c = s.size;
      for (let k = 0; k < 3; k++) { const m = (k === 0 ? x : k === 1 ? y : z) / c; tmp[v * 3 + k] = pos[v * 3 + k] + f * (m - pos[v * 3 + k]); }
    }
    pos.set(tmp);
  };
  for (let i = 0; i < iters; i++) { step(0.5); step(-0.53); }
}
function normals(P, I) {
  const N = new Float32Array(P.length);
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const q of [a, b, c]) { N[q] += nx; N[q + 1] += ny; N[q + 2] += nz; }
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  return N;
}
await MeshoptSimplifier.ready;
function simplify(w, target) {
  if (w.idx.length / 3 <= target) return w;
  const [idx] = MeshoptSimplifier.simplify(w.idx, w.pos, 3, Math.max(3, target * 3), 0.05, []);
  const remap = new Int32Array(w.pos.length / 3).fill(-1), pos = [], ni = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) { let r = remap[idx[i]]; if (r < 0) { r = remap[idx[i]] = pos.length / 3; pos.push(w.pos[idx[i] * 3], w.pos[idx[i] * 3 + 1], w.pos[idx[i] * 3 + 2]); } ni[i] = r; }
  return { pos: new Float32Array(pos), idx: ni };
}

// Antall trekanter per gruppe. Glatting: musklene mest, knoklene litt, hodet litt (ansiktet skal beholde formen).
const BUDGET = { chest: 9000, core: 13000, back: 15000, shoulders: 13000, arms: 11000, fore: 13000, glutes: 8000, quads: 13000, hams: 9000, adductors: 7000, calves: 13000, skeleton: 26000, hands_feet: 7000, head: 16000, eyes: 800 };
const SMOOTH = { skeleton: 3, hands_feet: 4, head: 2, eyes: 2 };
const byG = {};
for (const p of parts) (byG[p.g] = byG[p.g] || []).push(p);
const built = {}; // g -> [{ pos, idx, col }]
for (const g of Object.keys(byG)) {
  const ws = byG[g].map((p) => { const w = weld(readStl(p.id)); return { p, w }; }).filter((x) => x.w.idx.length);
  const tot = ws.reduce((a, x) => a + x.w.idx.length / 3, 0);
  built[g] = ws.map(({ p, w }) => {
    taubin(w.pos, w.idx, SMOOTH[g] != null ? SMOOTH[g] : 8);
    const s = simplify(w, Math.max(40, Math.round(BUDGET[g] * (w.idx.length / 3) / tot)));
    return { pos: s.pos, idx: s.idx, col: colorOf(p), name: p.name };
  });
  console.log(g, byG[g].length, 'deler', Math.round(tot), '->', built[g].reduce((a, x) => a + x.idx.length / 3, 0));
}

// Hodet: huden over halsen, glattet litt, farget etter nærmeste ansiktsmuskel (ellers en lys beige).
{
  const cz = (v) => (v[0][2] + v[1][2] + v[2][2]) / 3;
  const w = simplify((() => { const w = weld(readStl('FMA7163', (v) => cz(v) > 1440)); taubin(w.pos, w.idx, 2); return w; })(), BUDGET.head);
  const pts = []; // punkter på ansiktsmusklene med farge
  for (const f of face) {
    const c = /orbicularis oris/.test(f.name) ? hex(0xc98a8a) : /temporalis|occipitalis|frontalis/.test(f.name) ? hex(0xcdb8a6) : hex(PAL[hash(side(f.name)) % PAL.length]);
    const p = readStl(f.id);
    for (let i = 0; i < p.length; i += 9) pts.push(p[i], p[i + 1], p[i + 2], c);
  }
  // Rutenett for raskt oppslag av nærmeste punkt.
  const S = 0.01, grid = new Map(), key = (x, y, z) => Math.floor(x / S) + ',' + Math.floor(y / S) + ',' + Math.floor(z / S);
  for (let i = 0; i < pts.length; i += 4) { const k = key(pts[i], pts[i + 1], pts[i + 2]); (grid.get(k) || grid.set(k, []).get(k)).push(i); }
  const base = hex(0xdccbb3), n = w.pos.length / 3, col = [];
  for (let v = 0; v < n; v++) {
    const x = w.pos[v * 3], y = w.pos[v * 3 + 1], z = w.pos[v * 3 + 2];
    let best = null, bd = 0.009;
    const gx = Math.floor(x / S), gy = Math.floor(y / S), gz = Math.floor(z / S);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) {
      for (const i of grid.get((gx + a) + ',' + (gy + b) + ',' + (gz + c)) || []) { const d = Math.hypot(pts[i] - x, pts[i + 1] - y, pts[i + 2] - z); if (d < bd) { bd = d; best = pts[i + 3]; } }
    }
    col.push(best || base);
  }
  built.head = [{ pos: w.pos, idx: w.idx, colV: col, name: 'head' }];
}
// Øynene: hvite med mørk iris foran.
for (const e of built.eyes || []) {
  const n = e.pos.length / 3; let cx = 0, cy = 0, cz = 0, mz = -1;
  for (let v = 0; v < n; v++) { cx += e.pos[v * 3]; cy += e.pos[v * 3 + 1]; cz += e.pos[v * 3 + 2]; }
  cx /= n; cy /= n; cz /= n;
  for (let v = 0; v < n; v++) mz = Math.max(mz, e.pos[v * 3 + 2] - cz);
  e.colV = [];
  for (let v = 0; v < n; v++) {
    const dx = e.pos[v * 3] - cx, dy = e.pos[v * 3 + 1] - cy, dz = e.pos[v * 3 + 2] - cz, l = Math.hypot(dx, dy, dz) || 1, a = dz / l;
    e.colV.push(a > 0.93 ? hex(0x1f1b22) : a > 0.8 ? hex(0x4b5a6e) : hex(0xeeeae2));
  }
}

// ---------- Bakt skygge (ambient occlusion) over hele kroppen ----------
// Et rutenett med alle overflatene; fra hvert hjørne sendes korte stråler ut langs normalen. Treffer de en annen
// overflate i nærheten, blir hjørnet mørkere. Det gir dybden mellom musklene som i en skulptur.
const VS = 0.008, occ = new Map();
const vk = (x, y, z) => Math.floor(x / VS) + ',' + Math.floor(y / VS) + ',' + Math.floor(z / VS);
for (const g in built) for (const m of built[g]) {
  const P = m.pos, I = m.idx;
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 3, b = I[i + 1] * 3, c = I[i + 2] * 3;
    for (const [u, w] of [[0.33, 0.33], [0, 0], [1, 0], [0, 1], [0.5, 0], [0, 0.5], [0.5, 0.5]]) {
      const x = P[a] + u * (P[b] - P[a]) + w * (P[c] - P[a]), y = P[a + 1] + u * (P[b + 1] - P[a + 1]) + w * (P[c + 1] - P[a + 1]), z = P[a + 2] + u * (P[b + 2] - P[a + 2]) + w * (P[c + 2] - P[a + 2]);
      occ.set(vk(x, y, z), 1);
    }
  }
}
const DIRS = [];
for (let i = 0; i < 24; i++) { const t = Math.acos(1 - (i + 0.5) / 24), ph = i * 2.39996; DIRS.push([Math.sin(t) * Math.cos(ph), Math.sin(t) * Math.sin(ph), Math.cos(t)]); }
function bakeAO(P, N) {
  const n = P.length / 3, ao = new Uint8Array(n);
  for (let v = 0; v < n; v++) {
    const nx = N[v * 3], ny = N[v * 3 + 1], nz = N[v * 3 + 2];
    let hit = 0, cnt = 0;
    for (const d of DIRS) {
      const dot = d[0] * nx + d[1] * ny + d[2] * nz; if (dot <= 0.1) continue;
      cnt += dot;
      for (let s = 2; s <= 11; s++) {
        const r = s * VS;
        if (occ.has(vk(P[v * 3] + d[0] * r, P[v * 3 + 1] + d[1] * r, P[v * 3 + 2] + d[2] * r))) { hit += dot * (1 - (s - 2) / 10); break; }
      }
    }
    const o = cnt ? hit / cnt : 0;
    ao[v] = Math.round(255 * Math.max(0.35, 1 - o * 1.15));
  }
  return ao;
}

// ---------- Skriv glTF ----------
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('anatomy');
let tot = 0;
for (const g of Object.keys(built)) {
  const ms = built[g];
  const nv = ms.reduce((a, m) => a + m.pos.length / 3, 0), ni = ms.reduce((a, m) => a + m.idx.length, 0);
  const P = new Float32Array(nv * 3), C = new Uint8Array(nv * 3), I = new Uint32Array(ni);
  let ov = 0, oi = 0;
  for (const m of ms) {
    P.set(m.pos, ov * 3);
    for (let i = 0; i < m.idx.length; i++) I[oi + i] = m.idx[i] + ov;
    const n = m.pos.length / 3;
    for (let v = 0; v < n; v++) { const c = m.colV ? m.colV[v] : m.col; for (let k = 0; k < 3; k++) C[(ov + v) * 3 + k] = Math.round(c[k] * 255); }
    ov += n; oi += m.idx.length;
  }
  // Normaler per del (ikke på tvers av deler), så kantene mellom musklene blir skarpe.
  const N = new Float32Array(nv * 3); ov = 0; oi = 0;
  for (const m of ms) { N.set(normals(m.pos, m.idx), ov * 3); ov += m.pos.length / 3; }
  const AO = bakeAO(P, N);
  const big = nv > 65535;
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(P).setBuffer(buf))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(N).setBuffer(buf))
    .setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(C).setNormalized(true).setBuffer(buf))
    .setAttribute('_AO', doc.createAccessor().setType('SCALAR').setArray(AO).setNormalized(true).setBuffer(buf))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(big ? I : new Uint16Array(I)).setBuffer(buf));
  const name = g === 'head' ? 'skin_head' : g;
  scene.addChild(doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)));
  tot += ni / 3;
  console.log('skrevet', name, nv, 'hjørner', ni / 3, 'trekanter');
}
await doc.transform(quantize({ quantizePosition: 14, quantizeNormal: 8, pattern: /^(POSITION|NORMAL)$/ }));
doc.createExtension(KHRMeshQuantization).setRequired(true);
await new NodeIO().registerExtensions([KHRMeshQuantization]).write(OUT, doc);
console.log('totalt', tot, 'trekanter', fs.statSync(OUT).size, 'bytes');
