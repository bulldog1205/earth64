// The Louvre Pyramid (I. M. Pei, 1989) in the Cour Napoléon: a 35.4 m square glass pyramid (21.6 m, 51.7 deg) of
// rhombus panes in a dark steel frame, the three small pyramids round it, the triangular fountain basins and the
// granite court. Model frame: the pyramid's centre, its sides along x / z (compass 20.7 deg for x).
// OSM way 375076234 (37 x 36.5 m with the curb).
import { box, rect, ngon, polyFill } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'louvre_pyramid', name: 'Louvre Pyramid', wikidata: 'Q13397',
  lat: 48.861011, lon: 2.335853, bearing: 20.7, heightM: 21.6,
  osm: ['way/375076234'], refRadius: 80,
  lodM: { near: 45, mid: 120, far: 260 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const GLASS = hex('#a7bfc4'), REFL = hex('#d5e3ea'), FRAME = hex('#6f7579'), WATER = hex('#7c96a0'), STONE = hex('#c9c0ae');

export function build(M) {
  M.tex('glass', () => {
    // the rhombus panes: diagonal mullions in two directions, the sky reflected brighter at the top
    const c = new Canvas(32, 32, GLASS);
    c.map((x, y, col) => { const a = (x + y) % 8 < 1, b = (x - y + 64) % 8 < 1; return a || b ? FRAME : mix(col, REFL, 0.5 * (1 - y / 32)); });
    c.fmt = 'ci4'; return c;
  });
  const glass = M.mat('glass', { tex: 'glass', texM: [3.3, 3.3] });
  const frame = M.mat('frame', { color: FRAME });
  const water = M.mat('water', { color: WATER, shadow: false });
  const stone = M.mat('stone', { color: STONE, shadow: false });
  const pyramid = (cx, cz, s, h) => M.with(() => {
    M.translate(cx, 0, cz);
    const H = s / 2, T = [0, h, 0];
    const base = [[-H, H], [H, H], [H, -H], [-H, -H]];
    for (let i = 0; i < 4; i++) {
      const a = base[i], b = base[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), sl = Math.hypot(h, H);
      M.tri(glass, { p: [a[0], 0, a[1]], uv: [0, sl] }, { p: [b[0], 0, b[1]], uv: [L, sl] }, { p: T, uv: [L / 2, 0] });
      if (!M.far) { M.with(() => { M.quad(frame, [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0.5, b[1]], [a[0], 0.5, a[1]]); }); }
    }
    M.colTri('roof', [-H, 0, H], [H, 0, H], T); M.colTri('roof', [H, 0, H], [H, 0, -H], T); M.colTri('roof', [H, 0, -H], [-H, 0, -H], T); M.colTri('roof', [-H, 0, -H], [-H, 0, H], T);
    M.colBox(-H, -1, -H, H, 0.5, H, { top: false });
  });
  // the court's granite, the triangular basins (the water mirrors round the pyramid), the curbs
  box(M, stone, -48, -1, -48, 48, 0.08, 48, { skip: { bottom: true } });
  for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) M.with(() => {
    const ang = Math.atan2(dz, dx) * 180 / Math.PI; M.rotateY(ang);
    const tri = [[21, -17], [21, 17], [46, 0]];
    polyFill(M, water, tri.map(([x, z]) => [x, z]).reverse(), 0.15);
    if (!M.far) for (let i = 0; i < 3; i++) { const a = tri[i], b = tri[(i + 1) % 3]; M.quad(stone, [b[0], 0.05, b[1]], [a[0], 0.05, a[1]], [a[0], 0.35, a[1]], [b[0], 0.35, b[1]], {}); }
  });
  pyramid(0, 0, 35.4, 21.6);
  // the three small pyramids (5 m) on the north, south and east
  for (const [x, z] of [[0, -28], [0, 28], [28, 0]]) pyramid(x, z, 7.6, 4.8);
  M.footprint(rect(-18.3, -18.3, 18.3, 18.3));
  M.solid(rect(-18.3, -18.3, 18.3, 18.3));
  M.proxy(rect(-17.7, -17.7, 17.7, 17.7), 21.6, { roofed: true });
  M.spot('view', [0, 1.7, 70]);
  void ngon; void scale;
}
