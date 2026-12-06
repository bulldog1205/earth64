// Chrysler Building, Manhattan (1930, William Van Alen): white and grey brick shaft with dark vertical window
// stripes, the 31st floor's brick frieze of hubcaps and the winged radiator caps, the 61st floor's steel eagle
// gargoyles, and the crown: seven tiers of stainless steel arches (each tier two crossed barrel vaults whose
// semicircular ends carry the sunburst of triangular windows), then the spire to 319 m. Heights and plans from the
// OSM building:parts (ways 196647416 shaft, 260904080-107 the crown's "round" parts, 196647417 the spire); the model
// frame follows the Manhattan grid (bearing -61), the tower's axis at (5.3, 14.1).
import { prism, box, extrude, polyFill, lathe, around } from '../lib/shapes.mjs';
import { stack, band, ccwRing } from '../lib/tower.mjs';
import { tube } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'chrysler_building', name: 'Chrysler Building', wikidata: 'Q11274',
  lat: 40.75162, lon: -73.97551, bearing: -61, heightM: 318.9,
  osm: ['way/42500770', 'way/196647416', 'way/196647417', 'way/260904068', 'way/260904073', 'way/260904074', 'way/260904113', 'way/196647423', 'way/260904071', 'way/260904109', 'way/260904114', 'way/260904069', 'way/260904070'],
  refRadius: 120,
  lodM: { near: 80, mid: 260, far: 600 },
  budget: { near: 4800, mid: 2200 }, // (mid: the crown's ten vault tiers stay whole: they are the landmark)
};

const BRICK = hex('#e3e0d8'), BRICK_D = hex('#55585e'), STEEL = hex('#d3d8dc'), STEEL_D = hex('#8d959c'), GLASS = hex('#2d3640');
const AX = 5.25, AZ = 14.1;
const LOT = [[-26.8, 33.7], [-1.1, 37.6], [27.3, 45.8], [36.1, 45.8], [35.9, -18], [-26.6, -18]];
const SHAFT = [[22.7, 23.4], [22.7, 4.3], [17.8, 4.4], [15.2, 1.4], [15.1, -0.1], [-3.9, -0.2], [-4, 1.5], [-7.2, 4.5], [-12.2, 4.6], [-12.1, 23.6], [-6.7, 23.5], [-4.3, 26.9], [-4.3, 28.4], [14.9, 28.4], [15.1, 26.9], [18, 23.7]];
const WINGS = [ // (OSM parts, height)
  [[[-26.6, -18], [-26.8, 33.7], [-17.5, 35.1], [-18, -9.5], [-8, -9.5], [-8.1, -18]], 50],
  [[[27.4, -9.4], [27.6, 37.2], [17.4, 37.2], [17.5, 43], [27.3, 45.8], [36.1, 45.8], [35.9, -18], [17.4, -18], [17.4, -9.5]], 50],
  [[[-20.5, 34.7], [-17.5, 35.1], [-18, -9.5], [-8, -9.5], [-8.1, -12.3], [-20.4, -12.2]], 70],
  [[[17.4, -9.5], [27.4, -9.4], [27.6, 37.2], [17.4, 37.2], [17.5, 39.9], [30, 39.9], [30.2, -12.3], [17.4, -12.3]], 70],
  [[[-8, -9.5], [-18, -9.5], [-17.5, 35.1], [-7.9, 36.6], [-7.8, 28.3], [-14.7, 28.3], [-14.8, -0.2], [-8, -0.2]], 80],
  [[[17.4, -9.5], [17.4, -0.1], [24.4, -0.1], [24.5, 28.5], [17.4, 28.4], [17.4, 37.2], [27.6, 37.2], [27.4, -9.4]], 80],
  [[[-7.8, 28.3], [-7.9, 36.6], [-1.1, 37.6], [17.5, 43], [17.4, 28.4]], 15],
  [[[17.4, -0.1], [17.4, -18], [-8.1, -18], [-8, -0.2]], 15],
  [[[22.7, 28.5], [24.5, 28.5], [24.4, -0.1], [22.7, -0.1]], 90],
  [[[-14.8, -0.2], [-14.7, 28.3], [-12.1, 28.3], [-12.2, -0.2]], 90],
];
// the crown's tiers: half width a, the arch's top (OSM "round" parts, all from 200 m)
const CROWN = [[14.6, 227], [13.4, 228], [12.2, 229], [10.9, 235], [10.0, 242], [8.4, 249], [6.8, 256], [5.0, 262], [3.9, 267], [2.9, 272]];

export function build(M) {
  // ---- textures
  // the shaft: white brick piers, dark grey brick stripes through the window columns (2 bays x 4 floors)
  M.tex('brick', () => {
    const c = new Canvas(32, 64, BRICK);
    for (let k = 0; k < 2; k++) c.rect(k * 16 + 5, 0, 6, 64, mix(BRICK_D, BRICK, 0.12));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) c.rect(k * 16 + 5, r * 16 + 4, 6, 9, mix(GLASS, hex('#7d8b99'), 0.25));
    c.grain(0.05, 1.5, 3); c.fmt = 'ci8'; return c;
  });
  M.tex('brick_far', () => { const c = new Canvas(16, 16, BRICK); for (let k = 0; k < 4; k++) c.rect(k * 4 + 1.3, 0, 1.4, 16, mix(BRICK, BRICK_D, 0.6)); c.fmt = 'ci4'; return c; });
  // the 31st floor frieze: grey brick band with white hubcaps (the 1929 Chrysler wheel)
  M.tex('frieze', () => {
    const c = new Canvas(32, 16, mix(BRICK_D, BRICK, 0.2));
    for (let k = 0; k < 2; k++) { c.ellipse(k * 16 + 8, 8, 5.5, 5.5, BRICK); c.ellipse(k * 16 + 8, 8, 2.5, 2.5, STEEL_D); c.rect(k * 16, 7, 2, 2, BRICK); }
    c.fmt = 'ci8'; return c;
  });
  // the sunburst: a semicircular steel arch face with rings of triangular windows radiating from its centre
  M.tex('sunburst', () => {
    const c = new Canvas(64, 32, STEEL);
    const cx = 32, cy = 32;
    c.shape((x, y) => {
      const dx = x - cx, dy = cy - y, r = Math.hypot(dx, dy) / 32, a = Math.atan2(dy, dx);
      if (r > 0.97 || r < 0.35) return false;
      const ring = r < 0.62 ? 0 : 1, n = ring ? 13 : 8, f = ((a / Math.PI) * n) % 1;
      const r0 = ring ? 0.66 : 0.38, r1 = ring ? 0.93 : 0.6, tr = (r - r0) / (r1 - r0);
      return tr > 0 && tr < 1 && Math.abs(f - 0.5) < 0.5 * (1 - tr) * 0.8;
    }, GLASS);
    c.shape((x, y) => Math.abs(Math.hypot(x - cx, cy - y) - 31) < 1, STEEL_D);
    c.fmt = 'ci8'; return c;
  });
  M.tex('steel', () => {
    // stainless scales: rows of overlapping plates
    const c = new Canvas(32, 32, STEEL);
    c.map((x, y) => { const row = Math.floor(y / 4), off = (row % 2) * 4, f = ((x + off) % 8) / 8, v = (y % 4) / 4; return scale(STEEL, 0.86 + 0.18 * (1 - v) * (0.6 + 0.4 * Math.sin(f * Math.PI))); });
    c.fmt = 'ci8'; return c;
  });
  M.tex('roof', () => { const c = new Canvas(32, 32, hex('#8e8b86')); c.grain(0.08, 3, 2); c.fmt = 'ci4'; return c; });
  const brick = M.near ? M.mat('brick', { tex: 'brick', texM: [3.2, 15.2] }) : M.mat('brick_far', { tex: 'brick_far', texM: [6.4, 15.2] });
  const frieze = M.mat('frieze', { tex: 'frieze', texM: [4, 2], cmt: 2 });
  const sun = M.mat('sunburst', { tex: 'sunburst', texM: [1, 1], cms: 2, cmt: 2 });
  const steel = M.mat('steel', { tex: 'steel', texM: [2, 2] });
  const steelP = M.mat('steel_plain', { color: STEEL });
  const roof = M.mat('roof', { tex: 'roof', texM: [6, 6] });
  const darkB = M.mat('band', { color: mix(BRICK_D, BRICK, 0.15) });

  // ---- the wings and the base (the lot), the shaft to 199 m
  stack(M, WINGS.map(([ring, h]) => ({ ring, y0: -3, y1: h, mat: brick, roofMat: roof })));
  stack(M, [{ ring: SHAFT, y0: -3, y1: 199, mat: brick, roofMat: roof }]);
  // the dark bands and the 31st floor's hubcap frieze (at the wings' 90 m setback), the dark 61st floor band
  if (!M.far) {
    band(M, frieze, SHAFT, 94, 96, 0.2);
    band(M, darkB, SHAFT, 184, 186.5, 0.25);
  }
  // ---- the corner ornaments: winged radiator caps (31st floor) and the eagle gargoyles (61st floor)
  if (M.near) {
    const corners = [[22.7, 4.3, 45], [-12.2, 4.6, 135], [-12.1, 23.6, 225], [22.7, 23.4, 315]];
    for (const [x, z, a] of corners) M.with(() => {
      M.translate(x, 0, z); M.rotateY(-a);
      // the eagle: a steel head and neck thrust out diagonally (2 per corner, ~6 m)
      for (const s of [-1.6, 1.6]) tube(M, steelP, [[-0.5, 185.6, s], [2.0, 186.0, s * 1.1], [4.2, 186.9, s * 1.25], [5.4, 186.6, s * 1.3]], [0.75, 0.6, 0.5, 0.15], { segs: M.near ? 6 : 4 });
      // (the 31st floor caps: a winged block at the corner)
      box(M, steelP, -0.5, 96, -2.4, 2.2, 97.2, 2.4, { skip: { bottom: false } });
    });
    // (the eagles project horizontally: their prisms built upright, turned)
  }
  // ---- the crown: from 199 m, seven tiers of crossed barrel vaults with the sunburst ends, then the spire
  M.with(() => {
    M.translate(AX, 0, AZ);
    const segs = M.seg(14, 5);
    CROWN.forEach(([a, top], i) => {
      if (M.far && i % 2 === 1) return;
      const ys = top - a, y0 = 199;
      for (const rot of [0, 90]) M.with(() => {
        M.rotateY(rot);
        // the vault (axis along x): its curved roof, the sunburst ends at x = +-a, the side walls below the springing
        const P = (t, x) => { const ang = Math.PI * t; return [x, ys + Math.sin(ang) * a, Math.cos(ang) * a]; };
        for (let k = 0; k < segs; k++) {
          const t0 = k / segs, t1 = (k + 1) / segs;
          M.quad(steel, P(t0, a), P(t1, a), P(t1, -a), P(t0, -a), { n: [[0, Math.sin(Math.PI * t0), Math.cos(Math.PI * t0)], [0, Math.sin(Math.PI * t1), Math.cos(Math.PI * t1)], [0, Math.sin(Math.PI * t1), Math.cos(Math.PI * t1)], [0, Math.sin(Math.PI * t0), Math.cos(Math.PI * t0)]], uv: [[0, t0 * a * 3], [0, t1 * a * 3], [2 * a, t1 * a * 3], [2 * a, t0 * a * 3]] });
        }
        for (const sx of [1, -1]) M.with(() => {
          if (sx < 0) M.rotateY(180);
          // the end wall: a fan of the semicircle (texture: the sunburst over the arch) and the wall below it
          const uvOf = (z, y) => [0.5 - z / (2 * a), 1 - (y - ys) / a];
          for (let k = 0; k < segs; k++) {
            const p0 = P(k / segs, a), p1 = P((k + 1) / segs, a), c0 = [a, ys, 0];
            M.tri(M.far ? steelP : sun, { p: c0, uv: uvOf(0, ys), n: [1, 0, 0] }, { p: p1, uv: uvOf(p1[2], p1[1]), n: [1, 0, 0] }, { p: p0, uv: uvOf(p0[2], p0[1]), n: [1, 0, 0] });
          }
          M.quad(i === 0 ? brick : steelP, [a, y0, a], [a, y0, -a], [a, ys, -a], [a, ys, a], { uv: [[0, ys - y0], [2 * a, ys - y0], [2 * a, 0], [0, 0]] });
        });
      });
      if (M.near) M.colBox(-a, 199, -a, a, ys, a, { top: true, topKind: 'roof' });
    });
    // the spire: a needle of stainless steel from 272 m to 318.9 m
    prism(M, steelP, M.seg(8, 4), 1.6, 270, 285, { r1: 1.0, smooth: true });
    prism(M, steelP, M.seg(6, 4), 1.0, 285, 318.9, { r1: 0.06, smooth: true });
  });
  // ---- placement data
  M.footprint(LOT);
  M.solid(LOT);
  M.proxy(LOT, 50);
  M.proxy(ccwRing(SHAFT), 199);
  M.spot('view', [AX, 1.7, 80]);
  void extrude; void polyFill; void lathe; void around;
}
