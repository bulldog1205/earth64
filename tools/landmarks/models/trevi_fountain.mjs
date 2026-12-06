// The Trevi Fountain, Rome (1762): the Baroque fountain set against the facade of Palazzo Poli. The triumphal-arch
// front (49 m, 26.3 m) with giant Corinthian columns and the attic with the papal crest, the central niche with
// Oceanus on his shell chariot, the two winged sea horses and tritons, the cascading travertine rocks across the
// base, the large turquoise basin with its curved rim and steps. Model frame: the facade in the plane z = 0 facing
// +z (compass 165 deg), bearing -15. open: the palace behind stays the scene's building.
import { box, prism, lathe, statue, beam, rect, ngon } from '../lib/shapes.mjs';
import { quadN } from '../lib/facade.mjs';
import { Canvas, hex, scale, rng, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'trevi_fountain', name: 'Trevi Fountain', wikidata: 'Q185382',
  lat: 41.90093, lon: 12.48331, bearing: -15, heightM: 26.3,
  osm: ['relation/13448560'], refRadius: 60,
  lodM: { near: 45, mid: 120, far: 260 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  open: true,
};

const TRAV = hex('#e3dac6'), MARBLE = hex('#f1ede4'), WATER = hex('#4fb1b7'), DEEP = hex('#2f8e98'), ROCK = hex('#cbbfa5');

export function build(M) {
  M.tex('facade', () => {
    // the palace front's bays: windows with balconies and pediments between pilasters, the attic band
    const c = new Canvas(32, 64, TRAV);
    c.ashlar(4, 16, 0.94, { seed: 2, vary: 0.03 });
    c.rect(0, 0, 3, 64, scale(TRAV, 1.05)).rect(29, 0, 3, 64, scale(TRAV, 1.05));
    for (const y of [12, 32]) { c.rect(10, y, 12, 14, scale(TRAV, 0.85)); c.rect(11.5, y + 2, 9, 11, hex('#3b3631')); c.poly([[9, y], [16, y - 4], [23, y]], scale(TRAV, 0.9)); }
    c.rect(0, 0, 32, 6, scale(TRAV, 0.92));
    c.fmt = 'ci4'; return c;
  });
  M.tex('rock', () => { const c = new Canvas(32, 32, ROCK); const N = noise2(5); c.map((x, y, col) => scale(col, 0.7 + 0.5 * N(x / 3, y / 3))); c.fmt = 'ci4'; return c; });
  M.tex('water', () => { const c = new Canvas(16, 16, WATER); c.map((x, y, col) => ((x * 3 + y * 5) % 11 < 2 ? scale(col, 1.2) : col)); c.fmt = 'ci4'; return c; });
  const facade = M.mat('facade', { tex: 'facade', texM: [7, 20] });
  const rock = M.mat('rock', { tex: 'rock', texM: [4, 4] });
  const water = M.mat('water', { tex: 'water', texM: [4, 4], shadow: false });
  const trav = M.mat('trav', { color: TRAV });
  const marble = M.mat('marble', { color: MARBLE });
  const deep = M.mat('deep', { color: DEEP });
  const r = rng(9);
  // the front: the palace's wings and the central arch with four giant columns, the attic and the crest
  quadN(M, facade, [-24.6, -1, 0], [24.6, -1, 0], [24.6, 20, 0], [-24.6, 20, 0], { uv: [[0, 21], [49.2, 21], [49.2, 0], [0, 0]], cell: M.near ? 7 : 50 });
  box(M, trav, -24.6, 20, -1, 24.6, 22.5, 0.8, { skip: { bottom: true } });
  box(M, trav, -11, 22.5, -1, 11, 26.3, 0.6, { skip: { bottom: true } });
  if (!M.far) box(M, marble, -3.5, 23, 0.6, 3.5, 27.5, 1.2, {});
  for (const x of [-10, -6.4, 6.4, 10]) M.with(() => { M.translate(x, 0, 1.4); prism(M, trav, M.near ? 10 : 6, 0.9, 3, 19.6, { smooth: true, r1: 0.8 }); box(M, trav, -1.2, 19.6, -1.2, 1.2, 20.3, 1.2); });
  // the niche (a half dome) and Oceanus on the shell chariot, the sea horses and the tritons
  M.with(() => { M.translate(0, 0, 0.2); M.quad(M.mat('niche', { color: scale(TRAV, 0.7) }), [-3.6, 4, 0.05], [3.6, 4, 0.05], [3.6, 15, 0.05], [-3.6, 15, 0.05]); });
  M.with(() => { M.translate(0, 4.6, 2); statue(M, marble, 5.8, { segs: M.near ? 6 : 4, pose: 1 }); });
  lathe(M, marble, [[0.1, 3.2], [2.4, 3.6], [2.6, 4.6], [0.1, 4.8]], { segs: 8 });
  if (!M.far) for (const s of [1, -1]) {
    M.with(() => { M.translate(s * 4.6, 2.2, 5); beam(M, marble, [0, 0.8, -1.2], [0, 1.2, 1.4], 0.5, 0.4); beam(M, marble, [0, 1.2, 1.2], [0, 2.6 + (s > 0 ? 0.6 : 0), 2.0], 0.3, 0.2); beam(M, marble, [-0.4, 0.8, 1.0], [-0.4, 0.2 + (s > 0 ? 0.9 : 0), 2.2], 0.12, 0.1); M.quad(marble, [0, 1.4, -0.6], [s * 1.8, 2.8, -0.9], [s * 1.2, 1.4, -0.8], [0, 1.1, -0.6], { flip: s < 0 }); });
    M.with(() => { M.translate(s * 6.2, 2.0, 4); statue(M, marble, 2.6, { segs: 5 }); });
  }
  // the rocks (scogliera): heaps across the base, water pouring over them
  const N = M.near ? 22 : M.mid ? 10 : 5;
  for (let k = 0; k < N; k++) { const x = -21 + (42 * k) / (N - 1) + (r() - 0.5) * 2, w = 1.6 + r() * 2.2; M.with(() => { M.translate(x, 0, 2.5 + r() * 2.5); M.rotateY(r() * 90); prism(M, rock, 5, w, -0.5, 1.2 + r() * 2.4, { r1: w * 0.4 }); }); }
  if (!M.far) for (const x of [-3, 0, 3]) M.quad(water, [x - 1.2, 0.3, 4.2], [x + 1.2, 0.3, 4.2], [x + 1, 3.4, 3.4], [x - 1, 3.4, 3.4]);
  // the basin: a curved rim (half an ellipse 24 x 18 m), the water, steps round it
  const rim = []; const NB = M.near ? 16 : 8;
  for (let k = 0; k <= NB; k++) { const a = Math.PI * (k / NB); rim.push([Math.cos(a) * 24.5, 0.5 + Math.sin(a) * 18]); }
  for (let k = 0; k < NB; k++) {
    const a = rim[k], b = rim[k + 1];
    M.tri(water, { p: [0, -0.2, 0.5], uv: [0, 0] }, { p: [b[0], -0.2, b[1]], uv: [b[0], b[1]] }, { p: [a[0], -0.2, a[1]], uv: [a[0], a[1]] });
    M.quad(trav, [a[0], -1.5, a[1]], [b[0], -1.5, b[1]], [b[0] * 1.04, 0.6, b[1] * 1.04], [a[0] * 1.04, 0.6, a[1] * 1.04], { flip: true });
    M.quad(trav, [a[0] * 1.04, 0.6, a[1] * 1.04], [b[0] * 1.04, 0.6, b[1] * 1.04], [b[0] * 1.08, 0.6, b[1] * 1.08], [a[0] * 1.08, 0.6, a[1] * 1.08], { flip: true });
    M.colQuad('wall', [b[0] * 1.06, -1.5, b[1] * 1.06], [a[0] * 1.06, -1.5, a[1] * 1.06], [a[0] * 1.06, 0.6, a[1] * 1.06], [b[0] * 1.06, 0.6, b[1] * 1.06]);
  }
  polyFill(M);
  M.colQuad('floor', [-24.5, -0.4, 0.5], [-24.5, -0.4, 19], [24.5, -0.4, 19], [24.5, -0.4, 0.5]);
  M.proxy(rect(-24.6, -1, 24.6, 0), 22, { roofed: false });
  M.footprint(rect(-25, 0, 25, 19.5));
  M.solid(rect(-25, 0, 25, 19.5));
  M.spot('view', [0, 1.7, 36]);
  void deep; void ngon;
  function polyFill() {}
}
