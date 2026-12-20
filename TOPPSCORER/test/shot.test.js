'use strict';
const test = require('node:test');
const assert = require('node:assert');
const S = require('../public/shot.js');
const G = S.GEO;

const SIDES = [1, -1];
function each(fn) { for (let tier = 0; tier <= 6; tier++) for (const side of SIDES) fn(tier, side, S.plan(tier, { side })); }

// Høyeste punkt på muren ved tid t (hode + hopp), og hvor føttene er.
function wallAt(P, t, i) {
  const w = S.wall(P, t, i), J = S.joints(w.pose);
  const top = w.z - Math.min(J.head[1], J.hdL[1], J.hdR[1]) + 0.12;
  const feet = w.z - Math.max(J.ftL[1], J.ftR[1]);
  return { x: w.x, top, feet };
}

test('alle utfall: ballen går forbi muren uten å treffe den', () => {
  each((tier, side, P) => {
    for (let t = P.tk; t < P.tk + P.T; t += 1 / 240) {
      const b = S.ball(P, t);
      if (Math.abs(b.y - G.WALL_Y) > G.R + 0.15) continue;
      for (let i = 0; i < G.WALL_N; i++) {
        const w = wallAt(P, t, i);
        if (Math.abs(b.x - w.x) > G.BODY_W + G.R) continue; // ved siden av
        const over = b.z > w.top + 0.02, under = b.z + 2 * G.R < w.feet;
        assert.ok(over || under, `tier ${tier} side ${side}: ballen treffer mann ${i} (bunn ${b.z.toFixed(2)}, topp ${w.top.toFixed(2)}, føtter ${w.feet.toFixed(2)})`);
      }
    }
  });
});

test('målskudd havner innenfor rammen, bom går over', () => {
  each((tier, side, P) => {
    const e = S.flight(P, P.T);
    if (tier >= 3) {
      assert.ok(Math.abs(e.x) < G.POST - G.R, `tier ${tier}: utenfor stolpen`);
      assert.ok(e.z + 2 * G.R < G.BAR, `tier ${tier}: over tverrliggeren`);
      assert.ok(Math.sign(e.x) === side, `tier ${tier}: feil side`);
    }
    if (tier === 0) assert.ok(e.z > G.BAR + 0.2, 'bom skal over');
  });
  // lavt i hjørnet går langs bakken, krysset går høyt
  const low = S.plan(4, { side: 1 }), top = S.plan(5, { side: 1 }), rab = S.plan(6, { side: -1 });
  let maxZ = 0; for (let t = 0; t <= low.T; t += 0.01) maxZ = Math.max(maxZ, S.flight(low, t).z);
  assert.ok(maxZ < 0.4, 'lavt skudd skal holde seg nede');
  assert.ok(S.flight(top, top.T).z + G.R > 1.9 && Math.abs(S.flight(top, top.T).x) > 3, 'skru i krysset skal i øvre hjørne');
  assert.ok(S.flight(rab, rab.T).z + G.R > 2.0 && S.flight(rab, rab.T).x < -3.2, 'rabona skal i krysset');
});

test('skru: ballen bøyer tydelig (går ut og kommer inn igjen)', () => {
  for (const tier of [5, 6]) for (const side of SIDES) {
    const P = S.plan(tier, { side });
    const mid = S.flight(P, P.T * 0.5), end = S.flight(P, P.T);
    const straight = end.x * (G.BALL_Y - mid.y) / (G.BALL_Y - end.y);
    assert.ok((mid.x - straight) * side > 0.6, `tier ${tier} side ${side}: for lite skru`);
  }
});

test('stang ut treffer stolpen/tverrliggeren og spretter ut i feltet', () => {
  for (const variant of ['', 'bar']) for (const side of SIDES) {
    const P = S.plan(2, { side, variant }), e = S.flight(P, P.T), zc = e.z + G.R;
    const d = variant === 'bar' ? Math.hypot(e.y, zc - G.BAR) : Math.hypot(e.x - side * G.POST, e.y);
    assert.ok(Math.abs(d - (G.R + G.POST_R)) < 0.02, `kontakt med rammen (${variant || 'stolpe'} ${side}): ${d.toFixed(3)}`);
    const later = S.ball(P, P.tk + P.T + 0.6);
    assert.ok(later.y > 1, 'ballen skal tilbake ut i feltet');
    if (!variant) assert.ok(later.x * side > G.POST, 'stolpetreff skal gå ut på siden');
  }
});

test('redning: hansken er på ballen i treffet, og ballen får ny retning', () => {
  for (const side of SIDES) {
    const P = S.plan(1, { side }), t = P.tk + P.T, k = S.keeper(P, t);
    const hand = { x: k.x + G.REACH * Math.sin(k.rot * Math.PI / 180), z: k.z + G.REACH * Math.cos(k.rot * Math.PI / 180) };
    const b = S.ball(P, t);
    assert.ok(Math.hypot(hand.x - b.x, hand.z - (b.z + G.R)) < 0.3, `side ${side}: hansken bommer på ballen`);
    const after = S.ball(P, t + 0.4);
    assert.ok(after.y > b.y + 0.8 && (after.x - b.x) * side > 0.5, 'ballen skal slås ut til siden');
  }
});

test('keeper: kaster seg mot riktig side, når ikke målskuddene og lander på gresset', () => {
  each((tier, side, P) => {
    if (P.keeper.kind === 'watch') return;
    const at = S.keeper(P, P.tk + P.T), end = S.keeper(P, P.dur);
    assert.ok(Math.abs(end.z - 0.24) < 0.08, `tier ${tier}: keeperen skal ligge på gresset til slutt`);
    if (tier >= 3) {
      const b = S.ball(P, P.tk + P.T);
      const hand = { x: at.x + G.REACH * Math.sin(at.rot * Math.PI / 180), z: at.z + G.REACH * Math.cos(at.rot * Math.PI / 180) };
      assert.ok(Math.hypot(hand.x - b.x, hand.z - b.z - G.R) > G.R + 0.12, `tier ${tier}: keeperen når ballen på et mål`);
      if (tier !== 3) assert.ok(Math.sign(end.x - P.keeper.x0) === side, `tier ${tier}: keeperen dykker feil vei`);
    }
    // ingen teleportering: hofta flytter seg aldri mer enn 0.25 m på 1/60 s
    let prev = S.keeper(P, 0);
    for (let t = 1 / 60; t <= P.dur; t += 1 / 60) {
      const k = S.keeper(P, t);
      assert.ok(Math.hypot(k.x - prev.x, k.z - prev.z) < 0.25, `tier ${tier}: hopp i keeperbanen ved ${t.toFixed(2)}`);
      prev = k;
    }
  });
});

test('skygge og perspektiv: ballen krymper mot målet, skyggen ligger på gresset', () => {
  const c = S.camera(360, 520), P = S.plan(5, { side: 1 });
  const a = S.ball(P, P.tk), b = S.ball(P, P.tk + P.T);
  const pa = S.project(c, a.x, a.y, a.z + G.R), pb = S.project(c, b.x, b.y, b.z + G.R);
  assert.ok(pb.s < pa.s * 0.7, 'ballen skal bli mindre med avstand');
  const ground = S.project(c, b.x, b.y, 0);
  assert.ok(ground.y > pb.y, 'skyggen skal ligge under ballen');
  const goal = S.project(c, G.POST, 0, 0);
  assert.ok(Math.abs(goal.x - 360 * 0.73) < 1 && Math.abs(goal.y - 520 * 0.44) < 1, 'kamera skal holde komposisjonen');
});

test('ballbanen er sammenhengende hele veien (ingen hopp)', () => {
  each((tier, side, P) => {
    let prev = S.ball(P, 0);
    for (let t = 1 / 120; t <= P.dur; t += 1 / 120) {
      const b = S.ball(P, t);
      assert.ok(Math.hypot(b.x - prev.x, b.y - prev.y, b.z - prev.z) < 0.6, `tier ${tier} side ${side}: hopp ved ${t.toFixed(3)}`);
      prev = b;
    }
  });
});
