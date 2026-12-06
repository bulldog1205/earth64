// The Atomium, Brussels (1958): an iron crystal's unit cell magnified 165 billion times, 102 m high. Nine stainless
// steel spheres (18 m) at the corners and the centre of a cube standing on one corner, joined by 3 m tubes along
// the twelve edges and the four body diagonals through the centre; the top sphere with its window band, three
// bipod supports under the lower spheres, the entrance pavilion. Model frame: the vertical body diagonal on the y
// axis (centre sphere at 51 m), bearing 0. OSM relation 19189218 is the site (100 x 96 m), not the structure.
import { prism, lathe, beam, box, rect, ngon } from '../lib/shapes.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'atomium', name: 'Atomium', wikidata: 'Q180901',
  lat: 50.89495, lon: 4.34151, bearing: 0, heightM: 102,
  osm: ['relation/19189218'], refRadius: 60,
  lodM: { near: 55, mid: 150, far: 320 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  open: true, // (the OSM element is the site: no building stands for the structure)
};

const STEEL = hex('#c9ced2'), DARK = hex('#7c858c'), WIN = hex('#2b3136');

export function build(M) {
  M.tex('panels', () => {
    // the spheres' stainless triangle panels: a diamond grid with soft sky reflections
    const c = new Canvas(32, 32, STEEL);
    c.map((x, y, col) => { const a = (x + y) % 8 < 1, b = (x - y + 64) % 8 < 1; return a || b ? scale(col, 0.78) : scale(col, 0.95 + 0.12 * Math.sin((x + y * 0.5) * 0.25)); });
    c.fmt = 'ci4'; return c;
  });
  const panels = M.mat('panels', { tex: 'panels', texM: [4, 4] });
  const steel = M.mat('steel', { color: STEEL });
  const dark = M.mat('dark', { color: DARK });
  const win = M.mat('win', { color: WIN });
  // the cube's corners: (+-1, +-1, +-1) * a / 2 turned so that (1, 1, 1) points up, centred at 51 m
  const H = 42, a = (2 * H) / Math.sqrt(3);
  const up = [1, 1, 1].map((v) => v / Math.sqrt(3)), ex = [1, -1, 0].map((v) => v / Math.SQRT2), ez = [1, 1, -2].map((v) => v / Math.sqrt(6));
  const P = (c) => { const v = c.map((k) => (k * a) / 2); const d = (u) => v[0] * u[0] + v[1] * u[1] + v[2] * u[2]; return [d(ex), 51 + d(up), d(ez)]; };
  const corners = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) corners.push([x, y, z]);
  const R = 9, segs = M.near ? 12 : M.mid ? 8 : 6, rings = M.near ? 7 : M.mid ? 5 : 3;
  const sphere = (p, top = false) => M.with(() => {
    M.translate(p[0], 0, p[2]);
    const prof = []; for (let k = 0; k <= rings; k++) { const t = -Math.PI / 2 + (k * Math.PI) / rings; prof.push([Math.max(0.01, R * Math.cos(t)), p[1] + R * Math.sin(t)]); }
    lathe(M, panels, prof, { segs, uvU: 56 });
    if (top && !M.far) prism(M, win, segs, R * 1.005, p[1] + 1.2, p[1] + 3.4, { smooth: true });
    M.colPrism(ngon(8, R * 0.9, 22.5), p[1] - R * 0.6, p[1] + R * 0.6, { topKind: 'roof' });
  });
  const pts = corners.map(P);
  pts.forEach((p, i) => sphere(p, p[1] > 90));
  sphere([0, 51, 0]);
  // the tubes: the cube's edges (corners differing in one coordinate) and the diagonals to the centre
  const tr = 1.5;
  for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) {
    const d = corners[i].reduce((s, v, k) => s + (v !== corners[j][k] ? 1 : 0), 0);
    if (d === 1) beam(M, steel, pts[i], pts[j], tr, tr, {});
  }
  for (const p of pts) beam(M, steel, p, [0, 51, 0], tr, tr, {});
  // the three bipods under the three lower spheres (not the bottom one), the entrance pavilion round the base
  const low = pts.filter((p) => p[1] > 20 && p[1] < 40);
  for (const p of low) { const d = Math.hypot(p[0], p[2]), o = [p[0] / d, p[2] / d], s = [-o[1], o[0]]; for (const k of [-1, 1]) beam(M, dark, [p[0] + o[0] * 6 + s[0] * k * 6, -1, p[2] + o[1] * 6 + s[1] * k * 6], [p[0], p[1] - 6, p[2]], 1.1, 0.8, {}); }
  beam(M, dark, [0, -1, 0], [0, 9 - 8, 0], 2.2, 2.2, {});
  if (!M.far) { prism(M, M.mat('pav', { color: hex('#d9dad6') }), 6, 9, -1, 4, { a0: 0, top: dark }); }
  M.colPrism(ngon(6, 9, 0), -1, 4, { topKind: 'floor' });
  M.footprint(ngon(16, 48, 0));
  M.solid(ngon(12, 14, 0)); for (const p of low) M.solid(ngon(6, 8, 0, p[0], p[2]));
  M.proxy(ngon(8, 10, 0), 4);
  M.spot('view', [0, 1.7, 110]);
  void box; void rect;
}
