// Building tests (buildings.js, roofs.js, bstyle.js, texlib.js): roof geometry, collision guarantees
// (closed outward walls, roofs as floors that start exactly on the wall tops, <= 900-unit wall pieces),
// the texture library, style classification; the fixtures in out/scenes when they are there.
//   node tests/n64/buildings_test.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { bandRoof, insetRing, planeOf } from '../../web/js/n64/roofs.js';
import { signedArea, pointInPolygon } from '../../web/js/n64/geom.js';
import { sm64Normal } from '../../web/js/n64/terrain.js';
import { compileLevel, detailFor } from '../../web/js/n64/level.js';
import { encodeBlob, classify } from '../../web/js/n64/blob.js';
import { validateBlob } from '../../web/js/n64/dlsim.js';
import { prepareBuildings, MAX_PIECE, roofY } from '../../web/js/n64/buildings.js';
import { prepScene } from '../../web/js/n64/prep.js';
import { packTexels, unpack } from '../../web/js/n64/texture.js';
import { regionOf, roofMaterialFromColor } from '../../web/js/n64/bstyle.js';
import { loadLibrary } from '../../web/js/n64/index.js';
import { wrapLibrary } from '../../web/js/n64/texlib.js';
import { synthScene } from './synth_scene.mjs';

let pass = 0, fail = 0;
async function test(name, fn) {
  try { await fn(); pass++; console.log(`ok   ${name}`); }
  catch (e) { fail++; console.log(`FAIL ${name}\n     ${e.stack.split('\n').slice(0, 3).join('\n     ')}`); }
}
const library = await loadLibrary();

await test('prep: tall towers on flat ground never stretch the terrain (Chicago was x82)', () => {
  const sc = synthScene();
  const n = sc.ground.heights.length;
  sc.ground.heights = new Float32Array(n).map((_, i) => (i % 7) * 0.3); // ~2 m of relief
  sc.buildings = [{ ...sc.buildings[0], height: 300 }];
  const P = prepScene(sc);
  assert.ok(P.vscale <= P.U + 1e-9, `vscale ${P.vscale} <= U ${P.U}`);
});
await test('band roof on a rectangle = a hipped roof (ridge at half the width)', () => {
  const ring = [[0, 0], [1000, 0], [1000, 400], [0, 400]];
  const r = bandRoof([ring], [[300, 300, 300, 300]], 0, 1);
  assert.ok(r);
  assert.equal(r.faces.length, 4);
  const ys = r.faces.flatMap((f) => f.pts.map((p) => p[1]));
  assert.ok(Math.abs(Math.max(...ys) - 200) < 3, `ridge ${Math.max(...ys)}`);
  for (const f of r.faces) {
    // the eave edge on the outline at y 0, the face planar
    assert.equal(f.pts[0][1], 0); assert.equal(f.pts[1][1], 0);
    const pl = planeOf(f.pts);
    for (const p of f.pts) assert.ok(Math.abs(pl(p[0], p[2]) - p[1]) < 1e-6);
  }
});
await test('band roof: a wide L keeps a flat top, faces cover the footprint exactly', () => {
  const ring = [[0, 0], [3000, 0], [3000, 1000], [1000, 1000], [1000, 3000], [0, 3000]];
  const r = bandRoof([ring], [ring.map(() => 300)], 0, 1);
  assert.ok(r && r.top);
  const area = r.faces.reduce((a, f) => a + signedArea(f.pts.map((p) => [p[0], p[2]])), 0) + signedArea(r.top.rings[0]);
  assert.ok(Math.abs(area - signedArea(ring)) < 50, `${area} vs ${signedArea(ring)}`);
});
await test('band roof: fire wall edges (depth 0) are vertical faces up to the roof line', () => {
  const ring = [[0, 0], [1000, 0], [1000, 600], [0, 600]];
  const r = bandRoof([ring], [[300, 0, 300, 0]], 0, 1);
  const walls = r.faces.filter((f) => f.wall);
  assert.equal(walls.length, 2);
  for (const f of walls) {
    const xs = f.pts.map((p) => p[0]);
    assert.ok(Math.max(...xs) - Math.min(...xs) < 1, 'vertical, on its edge line');
    assert.ok(Math.abs(Math.max(...f.pts.map((p) => p[1])) - 300) < 2);
  }
});
await test('insetRing: a mitred square stays square', () => {
  const r = insetRing([[0, 0], [100, 0], [100, 100], [0, 100]], [10, 10, 10, 10]);
  assert.deepEqual(r.map((p) => p.map((v) => Math.round(v))), [[10, 10], [90, 10], [90, 90], [10, 90]]);
});
await test('CI4 textures pack and unpack exactly (<= 16 colours)', () => {
  const w = 16, h = 8, tex = new Float32Array(w * h * 3);
  for (let i = 0; i < w * h; i++) { const k = (i * 7) % 12; tex.set([k * 16, 255 - k * 16, (k * 40) % 256].map((v) => Math.round(v / 8.226) * 8.226), i * 3); }
  const t = packTexels(tex, w, h, 'ci4');
  assert.equal(t.bytes.length, w * h / 2); assert.equal(t.palette.length, 32);
  const back = unpack(t);
  for (let i = 0; i < w * h; i++) for (let c = 0; c < 3; c++) assert.ok(Math.abs(back[i * 4 + c] - tex[i * 3 + c]) < 9);
});
await test('texture library: the art manifest loads, facades are 64x64 CI4', () => {
  assert.ok(library.manifest, 'manifest');
  const tl = wrapLibrary(library);
  const t = tl.texture('vienna_stucco_upper_a');
  assert.ok(t && t.fmt === 'ci4' && t.w === 64 && t.h === 64);
  // placeholders under other names still work
  assert.ok(tl.texture('facade/plinth_stone'));
});
await test('regions and roof colours', () => {
  assert.equal(regionOf(48.2085, 16.372), 'vienna');
  assert.equal(regionOf(40.758, -73.979), 'nyc');
  assert.equal(regionOf(47.562, 13.648), 'alps');
  assert.equal(roofMaterialFromColor([170, 80, 55], 'vienna', true), 'terracotta');
  assert.equal(roofMaterialFromColor([180, 180, 178], 'nyc', false), 'gravel_flat');
});

// ---- whole levels: collision guarantees
function checkLevel(scene, name, { minBuildings = 5 } = {}) {
  const model = compileLevel(scene, { detail: detailFor(0), texBudget: 1.6e6, library });
  const blob = encodeBlob(model, { name: 'test' });
  const v = validateBlob(blob.bytes);
  assert.deepEqual(v.errors, [], `${name}: blob errors`);
  const P = model.P;
  const blds = prepareBuildings(scene, P, { simplifyM: detailFor(0).buildingSimplifyM, minAreaM2: detailFor(0).minBuildingM2, maxCount: detailFor(0).maxBuildings, lib: library });
  assert.ok(blds.length >= minBuildings);
  const col = model.collision;
  // walls: outward (a point in front is outside every footprint), pieces <= MAX_PIECE wide
  let checked = 0, wrong = 0;
  for (const c of col.filter((cc) => cc.kind === 'wall')) {
    const n = sm64Normal(c.tri);
    assert.ok(Math.abs(n[1]) <= 0.01, 'walls are walls');
    const xs = c.tri.map((p) => p[0]), zs = c.tri.map((p) => p[2]);
    assert.ok(Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)) <= MAX_PIECE + 2, 'wall piece too wide');
    const cx = (xs[0] + xs[1] + xs[2]) / 3, cz = (zs[0] + zs[1] + zs[2]) / 3;
    // the building behind the wall must not also be in front of it (parts may overlap other parts)
    const behind = blds.filter((b) => pointInPolygon(cx - n[0] * 25, cz - n[2] * 25, b.outer, b.holes));
    checked++;
    if (!behind.length || behind.every((b) => pointInPolygon(cx + n[0] * 25, cz + n[2] * 25, b.outer, b.holes))) wrong++;
  }
  assert.ok(checked > 50 && wrong / checked < 0.05, `${name}: ${wrong}/${checked} walls not facing out`);
  // roofs: floors (normal.y > 0.01), and every outline corner at the eave is a roof vertex (no gap)
  const roofV = new Set();
  let notFloor = 0;
  for (const c of col.filter((cc) => cc.kind === 'roof' || cc.kind === 'firewall' || cc.kind === 'gable')) {
    if (c.kind === 'roof' && classify(sm64Normal(c.tri)) !== 'floor') { notFloor++; if (notFloor < 3) console.log('     not a floor:', JSON.stringify(c.tri), sm64Normal(c.tri).map((v) => +v.toFixed(3))); }
    for (const p of c.tri) roofV.add(`${p[0]},${p[2]}`);
  }
  assert.ok(notFloor <= 2, `${name}: ${notFloor} roof triangles are not floors`);
  let corners = 0, missing = 0;
  for (const b of blds) {
    if (b.roofKind === 'gabled' || b.roofKind === 'hipped') continue; // (rectangle roofs: their own outline)
    for (const p of b.outer) { corners++; if (!roofV.has(`${p[0]},${p[1]}`)) missing++; }
  }
  assert.ok(missing / Math.max(1, corners) < 0.01, `${name}: ${missing}/${corners} outline corners without a roof vertex`);
  // a point inside each building: the highest floor there is the roof (Mario lands on it)
  let roofsOk = 0, roofsBad = 0;
  for (const b of blds.slice(0, 80)) {
    const x = Math.round(b.cx), z = Math.round(b.cz);
    if (!pointInPolygon(x, z, b.outer, b.holes)) continue;
    const want = roofY(b, x, z);
    let best = -Infinity;
    for (const c of col) {
      if (c.kind === 'ground' || c.kind === 'border') continue;
      const [a, bb, cc] = c.tri;
      const d = (bb[2] - cc[2]) * (a[0] - cc[0]) + (cc[0] - bb[0]) * (a[2] - cc[2]);
      if (!d) continue;
      const l1 = ((bb[2] - cc[2]) * (x - cc[0]) + (cc[0] - bb[0]) * (z - cc[2])) / d, l2 = ((cc[2] - a[2]) * (x - cc[0]) + (a[0] - cc[0]) * (z - cc[2])) / d, l3 = 1 - l1 - l2;
      if (l1 >= -1e-6 && l2 >= -1e-6 && l3 >= -1e-6 && sm64Normal(c.tri)[1] > 0.01) best = Math.max(best, l1 * a[1] + l2 * bb[1] + l3 * cc[1]);
    }
    if (best >= want - 3) roofsOk++; else { roofsBad++; if (process.env.DEBUG) console.log('     no roof', b.id, b.roofKind, b.src.roofShape, x, z, 'want', want, 'got', best); }
  }
  assert.ok(roofsBad <= Math.max(1, roofsOk * 0.03), `${name}: ${roofsBad} buildings without a roof floor where expected (${roofsOk} ok)`);
  return { model, blob, blds };
}
await test('synthetic level with the art library: valid blob, closed outward walls, roofs start on the wall tops', () => {
  checkLevel(synthScene({ size: 300, imagePx: 512 }), 'synth');
});
const fixtures = (process.env.EARTH64_SCENES || 'out/scenes').split(',');
const { loadScene } = await import('../../web/js/platform_node.js');
for (const name of ['stephansplatz', 'hallstatt', 'manhattan_midtown', 'hamburg_speicherstadt', 'rome_tiles']) {
  const dir = `${fixtures[0]}/${name}`;
  if (!fs.existsSync(`${dir}/scene.json`)) { console.log(`skip ${name} (no fixture)`); continue; }
  await test(`fixture ${name}: valid, closed walls, roofs on the wall tops, styles fit`, async () => {
    const scene = await loadScene(dir);
    const { blds } = checkLevel(scene, name);
    const styles = {};
    for (const b of blds) styles[b.style] = (styles[b.style] || 0) + 1;
    const top = Object.entries(styles).sort((a, b) => b[1] - a[1]).map(([k]) => k);
    if (name === 'stephansplatz') { assert.ok(top.slice(0, 2).includes('vienna_stucco'), JSON.stringify(styles)); assert.ok(styles.church_stone > 0); assert.ok(blds.some((b) => b.roofKind === 'spire' && b.hM > 100), 'the cathedral spire'); assert.ok(blds.some((b) => b.roofKind === 'dome'), 'a dome'); }
    if (name === 'manhattan_midtown') assert.ok((styles.artdeco_stone || 0) + (styles.glass_tower || 0) + (styles.brownstone || 0) > blds.length * 0.4, JSON.stringify(styles));
    if (name === 'hamburg_speicherstadt') assert.ok(top[0] === 'brick_warehouse', JSON.stringify(styles));
    if (name === 'rome_tiles') assert.ok(top.filter((k) => k !== 'arena')[0] === 'mediterranean' && (styles.arena || 0) >= 2, JSON.stringify(styles));
    if (name === 'hallstatt') assert.ok(blds.filter((b) => b.roofKind !== 'flat').length > blds.length * 0.5, 'Hallstatt roofs are pitched');
  });
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
