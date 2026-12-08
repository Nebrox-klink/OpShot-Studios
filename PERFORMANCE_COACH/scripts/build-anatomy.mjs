// Bygger app/vendor/anatomy/anatomy2.glb fra BodyParts3D (CC BY-SA 2.1 JP).
// Én mesh per muskelgruppe i appen, pluss skjelett, hånd- og fotmuskler og et skjult hode til plassering.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { MeshoptSimplifier } from 'meshoptimizer';
import { Document, NodeIO } from '@gltf-transform/core';
import { quantize } from '@gltf-transform/functions';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
const require = createRequire(import.meta.url);
const G = require('./anatomy-groups.cjs');
// Kjør: node scripts/build-anatomy.mjs <bodyparts3d/assets/BodyParts3D_data> app/vendor/anatomy/anatomy2.glb
// Krever npm-pakkene meshoptimizer, @gltf-transform/core, /functions og /extensions (ikke en del av appen).
const SRC = process.argv[2].replace(/\/$/, '');
const D = SRC + '/stl/';
const OUT = process.argv[3];
const TOTAL = Number(process.argv[4] || 140000);
// Navn på delene (FMA-id -> engelsk navn) for filene som finnes i stl-mappen.
const NAMES = new Map(fs.readFileSync(SRC + '/parts_list_e.txt', 'latin1').split('\n').map((l) => l.split('\t')).filter((p) => p.length > 1).map((p) => [p[0].replace(/"/g, ''), p[1]]));
const rows = fs.readdirSync(D).filter((f) => f.endsWith('.stl')).map((f) => [f.slice(0, -4), NAMES.get(f.slice(0, -4)) || '']);

// Koordinater: BodyParts3D har x (høyre side negativ), y (forover negativ), z opp, i mm.
// Appen: y opp, ansiktet mot +Z, meter. Høyden skaleres til 1,78 m.
const H = 1.78 / 1656, CZ = -95;
const tf = (x, y, z) => [x * H, (z + 14) * H, -(y - CZ) * H];

function readStl(id, keep) {
  const b = fs.readFileSync(D + id + '.stl');
  const n = b.readUInt32LE(80);
  const out = [];
  for (let i = 0; i < n; i++) {
    const o = 84 + i * 50 + 12;
    const v = [];
    for (let k = 0; k < 3; k++) v.push([b.readFloatLE(o + k * 12), b.readFloatLE(o + k * 12 + 4), b.readFloatLE(o + k * 12 + 8)]);
    if (keep && !keep(v)) continue;
    for (const p of v) out.push(...tf(p[0], p[1], p[2]));
  }
  return out;
}
// Huden: bare hodet, hendene og føttene.
const cz = (v) => (v[0][2] + v[1][2] + v[2][2]) / 3, cx = (v) => (v[0][0] + v[1][0] + v[2][0]) / 3;
// Huden på hodet brukes bare til å plassere det tegnede hodet i appen (skjult).
const SKIN = { head: (v) => cz(v) > 1440 };

// Skjelettet under musklene fyller hullene mellom dem. Hodeskallen er med ikke, hodet tegnes i appen.
const BONE = /\b(bone|vertebra|rib|sternum|manubrium|xiphoid|sacrum|coccyx|femur|tibia|fibula|patella|humerus|radius|ulna|scapula|clavicle|phalanx|calcaneus|talus|atlas|axis|costal cartilage|disk|sesamoid|trapezium|trapezoid|capitate|hamate|lunate|pisiform|triquetral|scaphoid|cuneiform|cuboid|navicular)\b/;
const NOT_BONE = /tibialis|fibularis|ulnaris|radialis|head of|muscle|tract|levator|subscapularis|ligament|frontal bone|parietal|occipital bone|temporal bone|maxilla|mandible|nasal|lacrimal|zygomatic|palatine|sphenoid|ethmoid|vomer|hyoid|concha|malleus|incus|stapes/;
const groups = {};
for (const [id, name] of rows) {
  if (!name || name === 'skin') continue;
  if (BONE.test(name) && !NOT_BONE.test(name)) { (groups.skeleton = groups.skeleton || []).push(id); continue; }
  let g = (G.find(([, re]) => re.test(name)) || ['none'])[0];
  // Hånd- og fotmusklene vises i stedet for hud, men er ikke en egen muskelgruppe i appen.
  if (g === 'hand' || g === 'foot') g = 'hands_feet';
  if (['none', 'skip', 'face', 'other'].includes(g)) continue;
  (groups[g] = groups[g] || []).push(id);
}
const raw = {};
for (const g in groups) { raw[g] = []; for (const id of groups[g]) { const t = readStl(id); for (let i = 0; i < t.length; i++) raw[g].push(t[i]); } }
for (const k in SKIN) raw['skin_' + k] = readStl('FMA7163', SKIN[k]);

// Sveis like hjørner, forenkle, regn normaler.
function weldArr(p) {
  const map = new Map(), pos = [], idx = new Uint32Array(p.length / 3);
  for (let i = 0; i < p.length / 3; i++) {
    const k = Math.round(p[i * 3] * 2e4) + ',' + Math.round(p[i * 3 + 1] * 2e4) + ',' + Math.round(p[i * 3 + 2] * 2e4);
    let j = map.get(k);
    if (j == null) { j = pos.length / 3; map.set(k, j); pos.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); }
    idx[i] = j;
  }
  return { pos: new Float32Array(pos), idx };
}
await MeshoptSimplifier.ready;
const totalIn = Object.values(raw).reduce((a, p) => a + p.length / 9, 0);
const doc = new Document();
const buf = doc.createBuffer();
const scene = doc.createScene('anatomy');
const TARGET = { chest: 9000, core: 13000, back: 14000, shoulders: 12000, arms: 10000, fore: 14000, glutes: 7000, quads: 12000, hams: 8000, adductors: 6000, calves: 14000, skin_head: 800, skeleton: 30000, hands_feet: 9000 };
let tot = 0;
for (const g of Object.keys(raw)) {
  const w = weldArr(raw[g]);
  const nIn = w.idx.length / 3;
  const target = Math.round((TARGET[g] || 5000) * TOTAL / 140000);
  let [idx] = MeshoptSimplifier.simplify(w.idx, w.pos, 3, Math.min(w.idx.length, target * 3), 0.02, ['LockBorder']);
  // Fjern ubrukte hjørner.
  const remap = new Int32Array(w.pos.length / 3).fill(-1); const pos = [];
  const ni = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) { let r = remap[idx[i]]; if (r < 0) { r = remap[idx[i]] = pos.length / 3; pos.push(w.pos[idx[i] * 3], w.pos[idx[i] * 3 + 1], w.pos[idx[i] * 3 + 2]); } ni[i] = r; }
  const P = new Float32Array(pos), N = new Float32Array(P.length);
  for (let i = 0; i < ni.length; i += 3) {
    const a = ni[i] * 3, b = ni[i + 1] * 3, c = ni[i + 2] * 3;
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const q of [a, b, c]) { N[q] += nx; N[q + 1] += ny; N[q + 2] += nz; }
  }
  for (let i = 0; i < N.length; i += 3) { const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
  const big = P.length / 3 > 65535;
  const prim = doc.createPrimitive()
    .setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(P).setBuffer(buf))
    .setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(N).setBuffer(buf))
    .setIndices(doc.createAccessor().setType('SCALAR').setArray(big ? ni : new Uint16Array(ni)).setBuffer(buf));
  const mesh = doc.createMesh(g).addPrimitive(prim);
  scene.addChild(doc.createNode(g).setMesh(mesh));
  tot += ni.length / 3;
  console.log(g, nIn, '->', ni.length / 3, 'verts', P.length / 3);
}
await doc.transform(quantize({ quantizePosition: 14, quantizeNormal: 8 }));
doc.createExtension(KHRMeshQuantization).setRequired(true);
await new NodeIO().registerExtensions([KHRMeshQuantization]).write(OUT, doc);
console.log('totalt', tot, 'trekanter', fs.statSync(OUT).size, 'bytes');
