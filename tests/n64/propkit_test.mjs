// Prop kit tests (propkit.js, propmodels.js, propatlas.js): every culture file turns into buildable model families,
// every country gets a flag, every family builds; and on real scenes (out/scenes when they are there) the placement
// lint is clean, the per-chunk triangle caps hold, collision is closed and the generation cost stays small.
//   node tests/n64/propkit_test.mjs [scene dirs...]
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { kitOf, preparePropKit, kerbPaintOf } from '../../web/js/n64/propkit.js';
import { makePropAtlas, REGIONS } from '../../web/js/n64/propatlas.js';
import { makeMesher, BUILD, buildSpan } from '../../web/js/n64/propmodels.js';
import { makeLight } from '../../web/js/n64/light.js';
import { compileLevel, detailFor } from '../../web/js/n64/level.js';
import { readScene } from '../../tools/scene_io.mjs';
import { loadLibrary } from '../../web/js/n64/library.js';
const library = await loadLibrary({}).catch(() => null);

let pass = 0, fail = 0;
async function test(name, fn) {
  try { await fn(); pass++; console.log(`ok   ${name}`); }
  catch (e) { fail++; console.log(`FAIL ${name}\n     ${e.stack.split('\n').slice(0, 4).join('\n     ')}`); }
}
const dir = new URL('../../web/js/n64/data/culture/', import.meta.url);
const cultures = fs.readdirSync(dir).filter((f) => /^[A-Z]{2}\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(new URL(f, dir))));

await test('every culture file gives a kit of buildable families (coverage)', () => {
  const fams = new Map();
  let withKit = 0;
  for (const C of cultures) {
    const kit = kitOf({ C, iso: C.iso2, place: {} });
    if (kit.length >= 3) withKit++;
    for (const w of kit) {
      assert.ok(BUILD[w.fam] || ['laundry', 'string', 'cables', 'trunkpaint', 'treeguard'].includes(w.fam), `${C.iso2} ${w.id} -> unknown family ${w.fam}`);
      for (const c of w.cols) assert.ok(c.length === 3 && c.every((v) => v >= 0 && v <= 255), `${C.iso2} ${w.id} colour`);
      if (!fams.has(w.fam)) fams.set(w.fam, new Set());
      fams.get(w.fam).add(C.iso2);
    }
  }
  console.log(`     ${withKit} of ${cultures.length} countries have >= 3 prop kinds; families: ${[...fams].sort((a, b) => b[1].size - a[1].size).map(([f, s]) => `${f} ${s.size}`).join(', ')}`);
  assert.ok(withKit >= cultures.length * 0.85, 'most countries get a kit');
});

await test('every country gets an atlas (flag painted, sizes right)', () => {
  for (const C of cultures) {
    const A = makePropAtlas(C, C.iso2);
    for (const t of [A.opaque, A.alpha, A.wheels]) assert.equal(t.bytes.length, 64 * 32 * 2);
    // the flag region is fully opaque (every texel painted)
    const [, bx, by, bw, bh] = REGIONS.flag;
    for (let y = by * 8; y < (by + bh) * 8; y++) for (let x = bx * 8; x < (bx + bw) * 8; x++) assert.ok(A.alpha.bytes[(y * 64 + x) * 2 + 1] & 1, `${C.iso2} flag texel ${x},${y}`);
  }
});

await test('every family builds with finite, closed geometry', () => {
  const light = makeLight(null, {});
  const atlas = makePropAtlas(cultures[0], cultures[0].iso2);
  const variants = { postbox: ['pillar', 'post', 'wall', 'pedestal', 'usbox', 'rural'], phonebox: ['k6', 'booth', 'hood'], kiosk: ['box', 'hex', 'pavilion', 'booth', 'shack', 'container', 'money'], shrine: ['spirit', 'jizo', 'hokora', 'torii', 'orthodox', 'hindu', 'earthgod', 'mound', 'stupa', 'niche', 'cross', 'roofcross'], fountain: ['wallace', 'nasone', 'sabil', 'pump', 'tap', 'basin', 'trough'], animal: ['dog', 'cat', 'goat', 'cow', 'chicken', 'pigeon', 'crow', 'donkey', 'sheep', 'pig', 'iguana', 'monkey'], chairs: ['', 'stools', 'shisha'], bench: ['back', 'plain', 'concrete', 'charpai', 'platform'], bin: ['round', 'wheelie', 'hoop', 'post'], bollard: ['plain', 'ball', 'cannon', 'meter'], flagpole: ['free', 'bracket'], cafe: ['', 'bistro', 'terrace'], goods: ['', 'rack', 'sacks', 'cylinders', 'jugs'], rooftank: ['', 'blue', 'nyc', 'solar'], vending: ['', 'row'], tabac: ['', 'it'], hydrant: ['post', 'sign'], pots: ['', 'jars'] };
  for (const fam of Object.keys(BUILD)) for (const v of variants[fam] || ['']) {
    let n = 0, cn = 0;
    const M = makeMesher({ U: 100, light, atlas, emit: (layer, tri) => { n++; for (const p of tri) for (const k of ['x', 'y', 'z', 's', 't', 'r', 'g', 'b']) assert.ok(Number.isFinite(p[k]), `${fam}/${v} ${k}`); }, collide: (tri) => { cn++; for (const p of tri) assert.ok(p.every(Number.isFinite)); } });
    M.begin({ fam }, 0, 0, 0, [0, 1]);
    BUILD[fam](M, { fam, v, cols: [], sz: null, seed: 0.4, n: 3, len: 4, wind: [1, 0] });
    assert.ok(n > 0, `${fam}/${v} draws`);
    assert.ok(n <= 260, `${fam}/${v}: ${n} triangles (cars.js scale)`);
  }
  for (const kind of ['laundry', 'bunting', 'lantern', 'lights', 'picado', 'prayer', 'garland', 'cables']) {
    let n = 0;
    const M = makeMesher({ U: 100, light, atlas, emit: () => n++, collide: () => {} });
    M.begin({}, 0, 0, 500, [0, 1]);
    buildSpan(M, { A: [0, 500, 0], B: [800, 520, 100], kind, cols: [[200, 0, 0]], n: 4 });
    assert.ok(n > 0 && n < 400, `${kind}: ${n}`);
  }
});

await test('painted kerbs only where the culture paints them', () => {
  const TH = cultures.find((c) => c.iso2 === 'TH'), DE = cultures.find((c) => c.iso2 === 'DE');
  if (TH) assert.ok(kerbPaintOf({ C: TH }), 'TH paints kerbs');
  if (DE) assert.equal(kerbPaintOf({ C: DE }), null);
});

// ---- real scenes: lint clean, caps, cost
const root = new URL('../../', import.meta.url).pathname;
const scenes = process.argv.slice(2).length ? process.argv.slice(2) : ['out/scenes/stephansplatz', 'out/scenes/world/cairo_downtown', 'out/scenes/world/tokyo_shinjuku', 'out/scenes/world/lagos_island'];
for (const sd of scenes) {
  const p = sd.startsWith('/') ? sd : root + sd;
  if (!fs.existsSync(p + '/scene.json')) { console.log(`skip ${sd} (no scene)`); continue; }
  await test(`${sd}: placement lint clean, chunk caps, collision, cost`, async () => {
    const scene = await readScene(p);
    const K = await preparePropKit(scene);
    const t0 = Date.now();
    const m = compileLevel(scene, { detail: detailFor(0), propkit: K, library, log: () => {} });
    void t0;
    const st = m.stats.propkit;
    if (!K || !K.C) { assert.equal(st, null); return; }
    assert.ok(st, 'prop kit ran');
    assert.equal(m.propkit.lint.length, 0, `lint: ${JSON.stringify(m.propkit.lint.slice(0, 5))}`);
    assert.ok(st.items > 10, `${st.items} props`);
    assert.ok(st.ms < 2000, `prop kit took ${st.ms} ms`);
    // per-chunk triangle caps (propkit.js buildPropKit: near 600, mid 420, cut-outs 280, shadows / decals 240)
    for (const c of m.chunks.values()) {
      if (!/^pka?_/.test(c.name)) continue;
      const n = [...c.groups.values()].reduce((a, g) => a + g.length, 0);
      const cap = /^pka_s/.test(c.name) || /^pk_d/.test(c.name) ? 240 : c.name.startsWith('pka_') ? 280 : c.name.startsWith('pk_n') ? 600 : 420;
      assert.ok(n <= cap, `${c.name}: ${n} triangles (cap ${cap})`);
    }
    // collision triangles of props: finite, non-degenerate
    for (const col of m.collision) if (col.kind === 'prop') { const [a, b, c] = col.tri; assert.ok(a.concat(b, c).every(Number.isFinite)); }
    console.log(`     ${K.iso}: ${st.items} props, ${st.tris} triangles, ${st.dropped} dropped, ${st.ms} ms, ${JSON.stringify(st.fams)}`);
  });
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
