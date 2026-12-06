// Azadi Tower, Tehran (1971, Hossein Amanat): 45 m of white marble in an inverted-Y silhouette -- four splayed
// legs rising into one tower that narrows to its flat top, the great pointed (Sassanid) arch opening between the
// legs on the long sides, smaller arches on the narrow sides, the faceted folds of the skin, the blue-tiled ribbed
// vault under the arch. Legs from OSM (relation 7814369: the four feet at +-19 / +-34 m).
import { box, polyFill, rect } from '../lib/shapes.mjs';
import { loft } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'azadi_tower', name: 'Azadi Tower', wikidata: 'Q658540',
  lat: 35.699738, lon: 51.338061, bearing: 0, heightM: 45,
  osm: ['relation/7814369'], refRadius: 120,
  lodM: { near: 45, mid: 120, far: 260 },
  budget: { near: 1600, mid: 700, far: 300 },
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const MARBLE = hex('#ece8df'), SHADE = hex('#cfc9bd'), TILE = hex('#2f6aa3');

export function build(M) {
  M.tex('skin', () => { const c = new Canvas(32, 32, MARBLE); c.map((x, y, col) => (((x + y) % 16 === 0 || (x - y + 32) % 16 === 0) ? SHADE : null)); c.ashlar(4, 16, 0.96, { seed: 2, vary: 0.02 }); c.fmt = 'ci4'; return c; });
  M.tex('vault', () => { const c = new Canvas(16, 16, TILE); c.map((x, y, col) => ((x % 4 === 0 || y % 4 === 0) ? MARBLE : (x + y) % 4 === 2 ? hex('#5fa0c8') : null)); c.fmt = 'ci4'; return c; });
  const skin = M.mat('skin', { tex: 'skin', texM: [6, 6] });
  const vault = M.mat('vault', { tex: 'vault', texM: [3, 3] });
  const mar = M.mat('marble', { color: MARBLE });
  // ---- the four legs: lofted from their feet up to the body (22 m), leaning in
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const R = (x0, z0, x1, z1) => rect(Math.min(sx * x0, sx * x1), Math.min(sz * z0, sz * z1), Math.max(sx * x0, sx * x1), Math.max(sz * z0, sz * z1));
    const foot = R(8, 18, 21, 36), top = R(5, 9, 12, 22);
    const ys = M.near ? [0, 8, 15, 22] : [0, 22];
    for (let k = 0; k + 1 < ys.length; k++) { const t0 = ys[k] / 22, t1 = ys[k + 1] / 22; const lerp = (t) => foot.map((p, i) => [p[0] + (top[i][0] - p[0]) * Math.pow(t, 0.8), p[1] + (top[i][1] - p[1]) * Math.pow(t, 0.8)]); loft(M, skin, lerp(t0), ys[k], lerp(t1), ys[k + 1]); }
    M.colPrism(foot, -1, 8, { topKind: 'roof' });
  }
  // ---- the body above the arches: tapering to the flat top (45 m), the observation storey's window band
  const B0 = rect(-12, -22, 12, 22), B1 = rect(-9, -14, 9, 14), B2 = rect(-6.5, -7.5, 6.5, 7.5);
  loft(M, skin, B0, 22, B1, 33);
  loft(M, skin, B1, 33, B2, 42);
  loft(M, M.mat('band', { color: hex('#5a6670') }), B2, 42, rect(-6.3, -7.3, 6.3, 7.3), 43.5);
  box(M, mar, -6.6, 43.5, -7.6, 6.6, 45, 7.6, { skip: { bottom: true } });
  // the vault under the body: a pointed barrel along the long axis (the main arch) with blue ribbed tiles
  const seg = M.near ? 6 : 3;
  for (let k = 0; k < seg; k++) {
    const a0 = (k / seg) * Math.PI, a1 = ((k + 1) / seg) * Math.PI;
    const P = (a, z) => [-Math.cos(a) * 11.5, 22 - (1 - Math.sin(a)) * 5 - (Math.abs(Math.cos(a)) > 0.99 ? 0 : 0), z];
    M.quad(vault, P(a1, -22), P(a0, -22), P(a0, 22), P(a1, 22), { flip: true });
  }

  // ---- placement
  M.footprint([[-19.1,-35.2],[-21,-33.1],[-8.2,-9.7],[-6.4,-1.8],[-7.7,6.2],[-18.9,30.4],[-16.3,32.8],[-14.2,32.7],[-8.3,16.1],[-2.5,12],[3.5,11.8],[9.6,15.5],[16.6,31.7],[18.7,31.6],[21.1,29.1],[8.3,5.7],[6.5,-2.2],[7.8,-10.2],[19,-34.5],[16.4,-36.8],[14.3,-36.8],[8.4,-20.2],[2.6,-16],[-3.4,-15.8],[-9.5,-19.6],[-16.5,-35.7]]); // (OSM relation 7814369)
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.solid(rect(Math.min(sx * 8, sx * 21), Math.min(sz * 18, sz * 36), Math.max(sx * 8, sx * 21), Math.max(sz * 18, sz * 36)));
  M.proxy(rect(-12, -22, 12, 22), 45, { roofed: false });
  M.spot('view', [60, 1.7, 0]);
  void polyFill; void mix; void scale;
}
