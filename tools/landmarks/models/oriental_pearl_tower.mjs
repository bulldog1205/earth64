// Oriental Pearl Tower, Shanghai (1994, Jiang Huan Chen): 468 m. Three 9 m columns rising from the base to the
// upper sphere, three inclined struts bracing them from the ground to the lower sphere; the pink-glazed spheres
// strung on them like pearls ("big and small pearls falling on a jade plate"): the lower sphere (50 m, centre 93
// m), five small spheres between, the upper sphere (45 m, centre 263 m), the space module (14 m, 350 m), the
// antenna mast to 468 m; three small spheres at the struts' feet. Positions from OSM (way 40778038 and the column /
// strut parts); bearing 109.7 (the struts point to model +x and +-120 degrees).
import { box, prism, lathe, polyFill, extrude, ngon, rect } from '../lib/shapes.mjs';
import { beamQuad } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'oriental_pearl_tower', name: 'Oriental Pearl Tower', wikidata: 'Q215316',
  lat: 31.241887, lon: 121.495251, bearing: 109.7, heightM: 468,
  osm: ['way/40778038', 'way/520990194', 'way/520990196'], refRadius: 120,
  lodM: { near: 70, mid: 190, far: 450 },
  budget: { near: 4000, mid: 2000, far: 700 },
  aoDist: 14,
  maxEdge: { near: 50, mid: 90 },
  fit: { enabled: false },
};

const PINK = hex('#c03a6e'), PINK_L = hex('#e0739b'), COL = hex('#c4c6c9'), COL_D = hex('#80858b'), ANT = hex('#d0d2d4');
const CR = 8.2, CD = 4.5; // the columns' circle and radius

export function build(M) {
  M.tex('sphere', () => {
    // pink glass panels: a lattice of lighter frames, a highlight band
    const c = new Canvas(32, 32, PINK);
    c.map((x, y) => mix(PINK, PINK_L, 0.25 + 0.35 * Math.max(0, Math.sin((y / 32) * Math.PI * 2))));
    c.map((x, y, col) => (x % 8 === 0 || y % 8 === 0 ? mix(col, hex('#f2c9d8'), 0.55) : null));
    c.fmt = 'ci4'; return c;
  });
  M.tex('column', () => { const c = new Canvas(16, 32, COL); c.map((x, y, col) => (y % 8 === 0 ? scale(col, 0.88) : x % 8 === 4 ? scale(col, 1.06) : null)); c.fmt = 'ci4'; return c; });
  const sph = M.mat('sphere', { tex: 'sphere', texM: [10, 10] });
  const colM = M.mat('column', { tex: 'column', texM: [6, 12] });
  const steel = M.mat('steel', { color: COL });
  const dark = M.mat('dark', { color: COL_D });
  const ant = M.mat('ant', { color: ANT });
  const n = M.near ? 14 : M.mid ? 9 : 6;
  const sphere = (cy, r, segs = n) => {
    const rings = M.near ? 9 : M.mid ? 6 : 4, prof = [];
    for (let k = 0; k <= rings; k++) { const a = -Math.PI / 2 + (Math.PI * k) / rings; prof.push([Math.max(0.01, Math.cos(a) * r), cy + Math.sin(a) * r]); }
    lathe(M, sph, prof, { segs: Math.round(segs * 1.5), uvU: 2 * Math.PI * r });
  };
  // ---- the three columns and the three struts
  for (let k = 0; k < 3; k++) M.with(() => {
    M.rotateY(k * 120);
    M.with(() => { M.translate(CR, 0, 0); lathe(M, colM, [[CD + 0.4, -1], [CD, 2], [CD, 287]], { segs: n, uvU: 28 }); M.colPrism(ngon(8, CD), -1, 70, { topKind: 'roof' }); });
    // the strut: from the ground 52 m out to the lower sphere's foot, with the small sphere at its foot
    const foot = [52, 0, 0], top = [CR + 3, 72, 0];
    if (M.far) beamQuad(M, steel, foot, top, 2.6);
    if (!M.far) M.with(() => {
      // (a round strut: a cylinder along the diagonal, built with beam-like quads of 8 sides)
      const d = [top[0] - foot[0], top[1] - foot[1]], len = Math.hypot(...d), ang = (Math.atan2(d[1], d[0]) * 180) / Math.PI;
      M.translate(foot[0], foot[1], 0);
      const sides = M.near ? 8 : 6, r = 3.6;
      for (let i = 0; i < sides; i++) {
        const a0 = (i / sides) * Math.PI * 2, a1 = ((i + 1) / sides) * Math.PI * 2;
        const P = (a, t) => { const c = Math.cos((ang * Math.PI) / 180), s = Math.sin((ang * Math.PI) / 180); const ux = -s, uy = c; const off = [ux * Math.cos(a) * r, uy * Math.cos(a) * r, Math.sin(a) * r]; return [d[0] * t + off[0], d[1] * t + off[1], off[2]]; };
        M.quad(colM, P(a0, 0), P(a1, 0), P(a1, 1), P(a0, 1), { uv: [[0, len], [2.8, len], [2.8, 0], [0, 0]] });
      }
    });
    M.with(() => { M.translate(52, 0, 0); sphere(5, 6.5, M.near ? 8 : 5); M.colPrism(ngon(8, 6), -1, 8, { topKind: 'roof' }); });
  });
  // ---- the pearls: the lower sphere, the five small ones, the upper sphere, the space module
  sphere(93, 25, n);
  for (const y of [138, 160, 182, 204, 226]) if (!M.far || y === 182) sphere(y, 6.2, M.near ? 8 : 5);
  sphere(263, 22.5, n);
  // the observation rings below the upper sphere (a dark glazed band)
  lathe(M, dark, [[19, 248], [20.5, 252], [20.5, 256]], { segs: n * 2 });
  // the single shaft above, the space module, the antenna
  lathe(M, colM, [[5.2, 285], [4.4, 344]], { segs: n, uvU: 28 });
  sphere(350, 7.2, M.near ? 10 : 6);
  lathe(M, ant, [[2.6, 356], [2.0, 400], [1.2, 440], [0.4, 468]], { segs: M.near ? 8 : 5 });
  if (!M.far) for (const y of [372, 395, 418]) prism(M, ant, 8, 3.4 - (y - 372) * 0.04, y, y + 2, { top: ant, bottom: ant });

  // ---- the base hall (a low podium round the feet), placement
  const pod = ngon(M.near ? 24 : 12, 26);
  extrude(M, dark, pod, -1, 6, { top: steel });
  M.colPrism(ngon(12, 26), -1, 6, { topKind: 'roof' });
  M.footprint(ngon(16, 46));
  M.solid(ngon(12, 27));
  for (let k = 0; k < 3; k++) { const a = (k * 120 * Math.PI) / 180; M.solid(ngon(8, 7, 0, Math.cos(a) * 52, Math.sin(a) * 52)); }
  M.proxy(ngon(12, 26), 6); M.proxy(ngon(12, 22), 285, { roofed: false });
  M.spot('star', [0, 6.2, 18]);
  M.spot('view', [0, 1.7, 160]);
  void box; void polyFill; void rect; void scale;
}
