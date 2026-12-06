// United States Capitol, Washington D.C. (1800-1868; Thornton, Latrobe, Bulfinch, Walter): the white neoclassical
// palace on Capitol Hill, 228 x 108 m -- the central block with the east portico, the Senate (north) and House (south)
// wings with their own porticoes and low hipped roofs -- and Thomas U. Walter's cast-iron dome: the drum over the
// Rotunda, the peristyle of 36 columns, the attic, the ribbed dome with its windows, the lantern colonnade and the
// bronze Statue of Freedom (87.6 m). Outline OSM way 66418809; the dome's radii and heights from its building:parts
// (ways 507459314-24, 507842343, 507832690); front (+z) = the west front over the Mall (front_deg 270).
import { prism, box, extrude, polyFill, lathe, column, rect, around } from '../lib/shapes.mjs';
import { band, ccwRing } from '../lib/tower.mjs';
import { loft } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'us_capitol', name: 'United States Capitol', wikidata: 'Q54109',
  lat: 38.88972, lon: -77.00917, bearing: 90, heightM: 88,
  osm: ['way/66418809', 'way/657315658', 'way/311181726', 'way/311181727', 'way/507459309', 'way/507459314', 'way/507459320', 'way/507459322'],
  refRadius: 150, unitsPerM: 32,
  lodM: { near: 70, mid: 220, far: 450 },
  budget: { near: 5600, mid: 3000, far: 900 }, // (a 228 m palace + the dome: the big walls split for vertex light)
};
const WHITE = hex('#efece4'), WHITE_D = hex('#c8c3b8'), ROOF = hex('#8a8f8e'), BRONZE = hex('#5a4a3a');
const OUT = ccwRing([[-123.9, -28.8], [-124.1, 9.6], [-120.7, 9.6], [-120.7, 27.5], [-115, 27.5], [-115, 30.7], [-81.9, 30.9], [-81.9, 27.4], [-77.5, 27.4], [-77.4, -1.3], [-62.8, -1.3], [-62.9, 9.3], [-36.4, 9.4], [-36.5, 31.4], [-26.2, 31.5], [-26.3, 34.9], [6.4, 35], [6.5, 31.1], [16.5, 31.1], [16.6, 9.2], [43.1, 9.3], [43.1, -1.1], [56.7, -1], [56.6, 27.5], [62.4, 27.5], [62.4, 30.5], [95.2, 30.7], [95.2, 27.4], [100.4, 27.4], [100.5, 9.1], [103.5, 9.1], [103.6, -27.6], [99.9, -27.6], [100, -49.1], [89.6, -49.2], [89.2, -61], [93.4, -60.9], [93.4, -72.8], [63.2, -73], [63.3, -61.5], [66.4, -61.5], [66.5, -49.4], [57.2, -49.4], [56.8, -32.1], [43, -32.2], [43, -38.2], [15.5, -38.4], [15.5, -42.3], [1.7, -42.2], [1.7, -56.2], [0.5, -56.2], [0.4, -60.9], [-20.7, -60.6], [-20.7, -56], [-21.8, -56], [-21.8, -42.6], [-35.1, -42.6], [-35.2, -38.9], [-62, -39.1], [-62, -38.2], [-63.1, -38.2], [-63.1, -32.2], [-77.2, -32.2], [-77.7, -49.5], [-87.2, -49.4], [-87.2, -61.5], [-83.9, -61.5], [-83.7, -72.9], [-114.2, -72.9], [-114.1, -61.5], [-110.6, -61.4], [-110.6, -49.3], [-120, -49.4], [-120, -46.8], [-120.8, -46.8], [-120.8, -28.8]]); // (OSM way 66418809)
const DX = -9.3, DZ = -8.5, TOP = 21.2;

// a light column: a smooth shaft, a square capital and base (column() is too dense for 60 of them)
const col = (M, mat, r, y0, y1, n) => { prism(M, mat, n, r, y0, y1 - 0.5, { r1: r * 0.88, smooth: true }); prism(M, mat, 4, r * 1.75, y1 - 0.5, y1, { a0: 45, top: mat }); };

export function build(M) {
  // ---- textures
  // the facades: rusticated ground floor, the principal and upper floors with pedimented windows between pilasters,
  // the entablature and the balustrade (one bay 5 m x 21 m)
  M.tex('facade', () => {
    const c = new Canvas(32, 64, WHITE), W = (s) => scale(WHITE, s), py = (m) => 64 - (m / 21.2) * 64;
    for (let y = py(6.5); y < 64; y += 2.5) c.rect(0, y, 32, 0.6, W(0.88));
    c.rect(0, py(6.8), 32, 1.2, W(0.82));
    c.rect(1, py(18.5), 3, py(6.8) - py(18.5), W(1.04)); c.rect(28, py(18.5), 3, py(6.8) - py(18.5), W(1.04)); // pilasters
    c.rect(10, py(13.5), 12, py(7.8) - py(13.5), hex('#2e3236')); c.poly([[8.5, py(13.6)], [23.5, py(13.6)], [16, py(15.4)]], W(0.86));
    c.rect(11, py(17.8), 10, py(15.6) - py(17.8), hex('#2e3236'));
    c.rect(11, py(5.4), 10, py(2) - py(5.4), hex('#2e3236'));
    c.rect(0, py(19.6), 32, 1.5, W(0.8)); for (let k = 0; k < 8; k++) c.rect(k * 4 + 1.2, py(21.2) + 0.6, 1.5, 3, W(0.95));
    c.grain(0.02, 2, 3); c.fmt = 'ci8'; return c;
  });
  // the dome's skin: ribs between the window bands
  M.tex('dome', () => { const c = new Canvas(32, 32, WHITE); for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 1.6, 32, W2(0.86)); for (const y of [6, 18]) for (let k = 0; k < 4; k++) c.rect(k * 8 + 3, y, 3, 5, hex('#3a3e42')); c.fmt = 'ci4'; return c; function W2(s) { return scale(WHITE, s); } });
  M.tex('roof', () => { const c = new Canvas(16, 16, ROOF); for (let k = 0; k < 4; k++) c.rect(k * 4, 0, 0.8, 16, scale(ROOF, 0.85)); c.fmt = 'ci4'; return c; });
  const facade = M.far ? M.mat('facade_far', { color: WHITE }) : M.mat('facade', { tex: 'facade', texM: [5, 21.2], cmt: 2 });
  const white = M.mat('white', { color: WHITE });
  const shade = M.mat('shade', { color: WHITE_D });
  const domeM = M.far ? white : M.mat('dome', { tex: 'dome', texM: [5.2, 6] });
  const roof = M.mat('roof', { tex: 'roof', texM: [4, 4] });
  const bronze = M.mat('bronze', { color: BRONZE });

  // ---- the building: the outline to the balustrade (21.2 m), the roofs, the wings' low hipped roofs
  extrude(M, facade, OUT, -3, TOP);
  polyFill(M, roof, OUT, TOP - 0.6);
  if (!M.far) band(M, shade, OUT, TOP - 1.4, TOP - 0.8, 0.3);
  M.colPrism(OUT, -3, TOP, { topKind: 'roof' });
  for (const [x0, x1] of [[-120.8, -77.4], [56.8, 100.4]]) {
    const z0 = -49, z1 = 27.4, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, rh = 3.2;
    M.quad(roof, [x0, TOP - 0.6, z1], [x1, TOP - 0.6, z1], [x1 - 8, TOP - 0.6 + rh, zm], [x0 + 8, TOP - 0.6 + rh, zm]);
    M.quad(roof, [x1, TOP - 0.6, z0], [x0, TOP - 0.6, z0], [x0 + 8, TOP - 0.6 + rh, zm], [x1 - 8, TOP - 0.6 + rh, zm]);
    M.tri(roof, { p: [x0, TOP - 0.6, z0] }, { p: [x0, TOP - 0.6, z1] }, { p: [x0 + 8, TOP - 0.6 + rh, zm] });
    M.tri(roof, { p: [x1, TOP - 0.6, z1] }, { p: [x1, TOP - 0.6, z0] }, { p: [x1 - 8, TOP - 0.6 + rh, zm] });
    void xm;
  }
  // ---- the porticoes: the central east portico (8 Corinthian columns under a pediment) and the wings' east porticoes
  const portico = (x0, x1, zf, n, depth) => {
    const zb = zf + depth;
    const cy = TOP - 2.6;
    if (!M.far) for (let k = 0; k < n; k++) M.with(() => { M.translate(x0 + 1 + (k * (x1 - x0 - 2)) / (n - 1), 0, zf + 1.2); col(M, white, 0.75, 4.5, cy, M.near ? 6 : 4); });
    box(M, white, x0, cy, zf, x1, TOP, zb, { skip: { bottom: false } });
    const pk = TOP + (x1 - x0) * 0.14, xm = (x0 + x1) / 2;
    M.tri(white, { p: [x1, TOP, zf] }, { p: [x0, TOP, zf] }, { p: [xm, pk, zf] }, { flip: false });
    M.quad(roof, [x0, TOP, zf], [xm, pk, zf], [xm, pk, zb], [x0, TOP, zb], { n: [-0.4, 1, 0] });
    M.quad(roof, [xm, pk, zf], [x1, TOP, zf], [x1, TOP, zb], [xm, pk, zb], { n: [0.4, 1, 0] });
    box(M, white, x0 - 1, -3, zf - 6, x1 + 1, 4.5, zb, { skip: { bottom: true } });   // the stair podium
    M.colBox(x0 - 1, -3, zf - 6, x1 + 1, 4.5, zb, { topKind: 'floor' });
  };
  portico(-21.8, 1.7, -60.6, 8, 15);
  portico(-114.2, -83.7, -72.9, 8, 12);
  portico(63.2, 93.4, -73.0, 8, 12);
  // ---- the dome (centre DX, DZ): drum, peristyle of 36 columns, attic, ribbed dome, lantern, the Statue of Freedom
  M.with(() => {
    M.translate(DX, 0, DZ);
    const ns = M.far ? 12 : M.seg(32, 16);
    lathe(M, white, [[20.9, TOP - 1], [20.9, 27]], { segs: ns });
    lathe(M, white, [[20.9, 27], [18.8, 27.4], [18.8, 39.3]], { segs: ns });
    lathe(M, shade, [[15.2, 39.3], [15.2, 49.0]], { segs: ns });                                   // the drum behind the columns
    if (M.near) around(36, (a) => M.with(() => { M.rotateY(a); M.translate(17.6, 0, 0); col(M, white, 0.55, 39.3, 48.6, 5); }));
    else if (M.mid) around(18, (a) => M.with(() => { M.rotateY(a); M.translate(17.6, 0, 0); prism(M, white, 4, 0.6, 39.3, 48.6); }));
    lathe(M, white, [[18.8, 39.3], [18.8, 39.0]], { segs: ns });
    lathe(M, white, [[18.6, 48.6], [18.6, 49.4], [16.3, 49.6], [16.3, 51.8], [14.7, 52.0]], { segs: ns }); // entablature + attic
    // the dome itself: a tall half-ellipse from r 13.4 to the lantern's ring at 65.3
    const prof = []; for (let k = 0; k <= 8; k++) { const t = k / 8, a = (t * Math.PI) / 2; prof.push([Math.max(5.3, 14.6 * Math.cos(a)), 52 + 13.6 * Math.sin(a)]); }
    lathe(M, domeM, prof, { segs: ns, uvU: 92 });
    // the lantern: a ring of slim columns round a drum, the cap, the bronze statue (6 m) on its globe
    lathe(M, white, [[5.3, 65.3], [5.3, 67.3], [3.7, 67.5]], { segs: M.seg(16, 8) });
    lathe(M, shade, [[3.0, 67.5], [3.0, 74.8]], { segs: M.seg(12, 6) });
    if (!M.far) around(M.near ? 12 : 6, (a) => M.with(() => { M.rotateY(a); M.translate(3.6, 0, 0); prism(M, white, 4, 0.25, 67.5, 74.6); }));
    lathe(M, white, [[3.9, 74.6], [3.9, 75.4], [2.6, 76.2], [1.45, 78.5], [0.8, 80.5], [0.5, 81.7]], { segs: M.seg(12, 6) });
    loft(M, bronze, [{ c: [0, 81.7, 0], r: [0.9, 0.9] }, { c: [0, 84.0, 0], r: [0.75, 0.6] }, { c: [0, 85.9, 0], r: [0.55, 0.5] }, { c: [0, 86.4, 0], r: [0.3, 0.3] }, { c: [0, 87.6, 0], r: [0.25, 0.2] }], { segs: M.seg(8, 4) });
  });
  M.colPrism(ccwRing(rect(DX - 19, DZ - 19, DX + 19, DZ + 19)), TOP, 51.8, { topKind: 'roof' });
  // ---- placement data
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(OUT, TOP);
  M.proxy(ccwRing(rect(DX - 18, DZ - 18, DX + 18, DZ + 18)), 70, { roofed: false });
  M.spot('view', [DX, 1.7, 120]);
  M.spot('star', [DX, 52, DZ + 17]);
  void extrude; void mix;
}
