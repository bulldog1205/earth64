// Bete Giyorgis (Church of St George), Lalibela (~1200): a church in the shape of a Greek cross carved downwards out
// of the red volcanic tuff, its roof at the level of the surrounding rock, standing 12 m deep in its square pit
// (25 m): the three nested crosses in relief on the roof, the stepped plinth, the rows of windows (blind below, the
// floral ones above), the trench and the pit's raw rock walls. SPEC.sink lowers the ground in the pit (lmplace.js);
// the model lines the pit and covers the feather with a rock lip. Plan: OSM way 266054164 (the cross, turned 9.5).
import { box, extrude, polyFill, rect } from '../lib/shapes.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

const D = 12, P = 12.5; // (depth, the pit's half side)
export const SPEC = {
  id: 'lalibela', name: 'Church of St. George, Lalibela', wikidata: 'Q7971367',
  lat: 12.031626, lon: 39.041142, bearing: 9.5, heightM: 12,
  osm: ['way/266054164'], refRadius: 60,
  sink: D,
  fit: { enabled: false }, // (the anchor sits on the church within 2 m; the fit matched the pit's square to the church's cross and drifted 8 m)
  lodM: { near: 50, mid: 140, far: 280 },
};
const TUFF = hex('#a0604a'), TUFF_D = hex('#6e3e2e'), LICHEN = hex('#8a8a5a');
const CROSS = ccwRing([[-3.3, 6.5], [2.1, 6.5], [2.1, 3.1], [5.1, 3.1], [5.1, -2], [1.9, -2], [1.9, -5.4], [-3.4, -5.4], [-3.4, -2.1], [-6.7, -2.1], [-6.7, 2.9], [-3.3, 2.9]]);

export function build(M) {
  M.tex('wall', () => {
    const c = new Canvas(16, 32, TUFF), N = noise2(5);
    c.map((x, y) => mix(scale(TUFF, 0.9 + 0.15 * N(x / 3, y / 4)), LICHEN, Math.max(0, N(x / 2 + 5, y / 3) - 0.7)));
    c.rect(6, 6, 4, 6, TUFF_D); c.ellipse(8, 6, 2, 1.6, TUFF_D);       // the upper (floral) window
    c.rect(6, 18, 4, 5, scale(TUFF, 0.75));                             // the blind lower one
    c.rect(0, 14, 16, 0.8, scale(TUFF, 0.8)); c.rect(0, 1, 16, 1, scale(TUFF, 1.1));
    c.fmt = 'ci4'; return c;
  });
  M.tex('rock', () => { const c = new Canvas(32, 32, TUFF), N = noise2(9); c.map((x, y) => scale(mix(TUFF, hex('#8a5a44'), N(x / 7, y / 3)), 0.8 + 0.3 * N(x / 3, y / 5))); c.fmt = 'ci8'; return c; });
  const wall = M.mat('wall', { tex: 'wall', texM: [3.4, 7], cmt: 2 });
  const rock = M.far ? M.mat('rock_far', { color: TUFF }) : M.mat('rock', { tex: 'rock', texM: [6, 6] });
  const roof = M.mat('roof', { color: scale(TUFF, 1.05) });
  const relief = M.mat('relief', { color: scale(TUFF, 0.82) });
  // ---- the church: the plinth (three steps), the walls to the roof at the rock level, the roof's nested crosses
  for (let k = 0; k < 3; k++) { const g = (2 - k) * 0.5; extrude(M, rock, CROSS.map(([x, z]) => [x * (1 + g / 6), z * (1 + g / 6)]), k * 0.6 - 0.5, (k + 1) * 0.6, { top: rock }); }
  extrude(M, wall, CROSS, 1.8, D, { u0: 0 });
  polyFill(M, roof, CROSS, D);
  if (!M.far) for (const f of [0.7, 0.42]) { const r = CROSS.map(([x, z]) => [x * f - 0.8 * (1 - f), z * f + 0.55 * (1 - f)]); extrude(M, relief, r, D, D + 0.25 * (f > 0.5 ? 1 : 2), { top: roof }); }
  M.colPrism(CROSS, -0.5, D, { topKind: 'roof' });
  M.proxy(CROSS, D); // (the map and the ground's shadow / roof mask: its roof sits at the rock level)
  // ---- the pit: its four rock walls (from the floor up to the rock level), the lip round the top over the
  // ground's feather, the trench cut in from the west
  const pit = ccwRing(rect(-P, -P, P, P));
  for (let i = 0; i < 4; i++) {
    const a = pit[i], b = pit[(i + 1) % 4];
    M.quad(rock, [b[0], -0.5, b[1]], [a[0], -0.5, a[1]], [a[0], D, a[1]], [b[0], D, b[1]], { uv: [[0, D], [25, D], [25, 0], [0, 0]] }); // (facing in)
    if (M.near) M.colQuad('wall', [b[0], -0.5, b[1]], [a[0], -0.5, a[1]], [a[0], D, a[1]], [b[0], D, b[1]]);
  }
  polyFill(M, rock, rect(-P - 5, -P - 5, P + 5, P + 5), D, { holes: [rect(-P, -P, P, P).reverse()] });
  M.colFloor(ccwRing(rect(-P - 5, -P - 5, -P, P + 5)), D, 'floor'); M.colFloor(ccwRing(rect(P, -P - 5, P + 5, P + 5)), D, 'floor');
  M.colFloor(ccwRing(rect(-P, -P - 5, P, -P)), D, 'floor'); M.colFloor(ccwRing(rect(-P, P, P, P + 5)), D, 'floor');
  polyFill(M, M.mat('floor', { color: scale(TUFF, 0.95) }), rect(-P, -P, P, P), 0.02, { holes: [CROSS.slice().reverse()] });
  M.footprint(rect(-P, -P, P, P));
  M.solid(CROSS);
  M.spot('star', [0, D + 0.6, 0]);
  M.spot('view', [0, D + 1.7, P + 10]);
  void box;
}
