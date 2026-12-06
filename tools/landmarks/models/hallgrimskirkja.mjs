// Hallgrímskirkja, Reykjavík (1945-1986, Guðjón Samúelsson): the white concrete church whose tower and stepped wings
// recall basalt columns. The 74.5 m tower with its clock and belfry openings and the pointed steeple, the wings of
// stepped column bundles falling away on both sides of it, the long steep-roofed nave with tall narrow windows and
// the apse behind. Model frame: the nave along z, the tower front at +z (compass 329 deg), bearing 148.8; footprint =
// OSM relation 6184378.
import { box, prism, spire, rect } from '../lib/shapes.mjs';
import { quadN } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'hallgrimskirkja', name: 'Hallgrímskirkja', wikidata: 'Q271466',
  lat: 64.141742, lon: -21.926638, bearing: 148.8, heightM: 74.5,
  osm: ['relation/6184378'], refRadius: 60,
  lodM: { near: 55, mid: 150, far: 320 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const CON = hex('#d9d9d5'), SH = hex('#8f9192'), WIN = hex('#3a4450'), COPPER = hex('#6f8b80');
const OSM = [[24.8,33.6],[24.7,21],[10.2,21],[10.1,-20.3],[7.9,-20.4],[6.4,-30.5],[2.1,-33.5],[-3,-33.4],[-7.2,-30.3],[-8.5,-20.4],[-10.6,-20.2],[-10.1,21.1],[-24.7,21.1],[-24.6,33.6],[-9.1,33.6],[-4.1,30.4],[4.1,30.4],[9.2,33.6]];

export function build(M) {
  M.tex('col', () => {
    // the column bundles: vertical concrete ribs with deep shadowed grooves, a slit window in every third groove
    const c = new Canvas(16, 32, CON);
    c.map((x, y, col) => (x % 4 === 0 ? scale(SH, 1.05) : x % 4 === 1 ? scale(col, 0.9) : scale(col, 1.02)));
    for (let y = 4; y < 32; y += 12) c.rect(8, y, 1, 7, WIN);
    c.fmt = 'ci4'; return c;
  });
  M.tex('nave', () => { const c = new Canvas(16, 32, CON); c.rect(6, 4, 4, 26, WIN); c.rect(5, 3, 6, 1, SH); c.fmt = 'ci4'; return c; });
  const col = M.mat('col', { tex: 'col', texM: [2, 8] });
  const nave = M.mat('nave', { tex: 'nave', texM: [3.4, 14] });
  const con = M.mat('con', { color: CON });
  const copper = M.mat('copper', { color: COPPER });
  const win = M.mat('win', { color: WIN });
  // the nave (x +-10, z 21 .. -20) with its steep copper roof, the apse
  for (const s of [1, -1]) M.with(() => { if (s < 0) M.mirrorX(); quadN(M, nave, [10, -1, -20], [10, -1, 21], [10, 14, 21], [10, 14, -20], { uv: [[0, 15], [41, 15], [41, 0], [0, 0]], cell: M.near ? 8 : 41 }); M.quad(copper, [10.5, 14, 21], [10.5, 14, -20], [0, 30, -20], [0, 30, 21]); });
  M.tri(con, { p: [10, 14, -20] }, { p: [-10, 14, -20] }, { p: [0, 30, -20] });
  for (let k = 0; k < 6; k++) { const a = Math.PI + (k * Math.PI) / 6, b = Math.PI + ((k + 1) * Math.PI) / 6; const P = (t, y) => [Math.cos(t) * 10, y, -20 + Math.sin(t) * 13]; M.quad(nave, P(b, -1), P(a, -1), P(a, 14), P(b, 14), { uv: [[0, 15], [5, 15], [5, 0], [0, 0]], flip: true }); M.tri(copper, { p: P(a, 14) }, { p: P(b, 14) }, { p: [0, 24, -20] }, { flip: true }); }
  M.colBox(-10, -1, -33, 10, 14, 21, { topKind: 'roof' });
  // the tower and the wings: stepped column bundles, symmetrical, from the tower (74.5 m) down to the wings' ends
  const steps = [[0, 7.2, 55], [7.2, 9.2, 44], [9.2, 11.3, 36], [11.3, 13.4, 29], [13.4, 15.6, 23], [15.6, 17.8, 18], [17.8, 20, 14], [20, 22.4, 10.5], [22.4, 24.7, 7.5]];
  for (const [x0, x1, h] of steps) for (const s of x0 === 0 ? [1] : [1, -1]) M.with(() => {
    if (s < 0) M.mirrorX();
    const a = x0 === 0 ? -7.2 : x0;
    box(M, col, a, -1, 21, x1, h, 33.6 - (x1 - 0) * 0.12, { skip: { bottom: true }, top: con });
    M.colBox(a, -1, 21, x1, h, 33.6 - x1 * 0.12, { topKind: 'roof' });
  });
  // the tower's top: the clock stage, the belfry openings, the steeple and the cross
  box(M, con, -4.6, 55, 23, 4.6, 63, 32, { skip: { bottom: true } });
  if (!M.far) for (const [z, f] of [[32.05, 1], [22.95, -1]]) { M.quad(M.mat('clock', { color: hex('#ece8df') }), [-1.8 * f, 56.5, z], [1.8 * f, 56.5, z], [1.8 * f, 60.1, z], [-1.8 * f, 60.1, z]); }
  if (!M.far) for (const x of [-2.6, 0, 2.6]) M.quad(win, [x - 0.7, 61, 32.08], [x + 0.7, 61, 32.08], [x + 0.7, 62.6, 32.08], [x - 0.7, 62.6, 32.08]);
  M.with(() => { M.translate(0, 0, 27.5); spire(M, copper, 4, 6.4, 63, 9.5, { a0: 45 }); if (!M.far) { prism(M, con, 4, 0.12, 72, 74.5, { a0: 45 }); box(M, con, -0.7, 73.4, -0.1, 0.7, 73.6, 0.1); } });
  M.footprint(OSM);
  M.solid(OSM);
  M.proxy(rect(-24.7, 21, 24.7, 33.6), 30); M.proxy(rect(-10, -33, 10, 21), 22);
  M.spot('view', [0, 1.7, 110]);
}
