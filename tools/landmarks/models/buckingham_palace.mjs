// Buckingham Palace, London: the quadrangle round its inner court with the wide flat neoclassical east front
// (108 m, refaced 1913 in pale Portland stone): three storeys and an attic between giant pilasters, the central
// pavilion with paired columns, a pediment and the famous balcony, the slightly projecting end pavilions with their
// pediments, the flagpole with the Royal Standard on the roof, the forecourt behind tall black-and-gold railings.
// Model frame: the east front at +z (compass 58 deg towards the Mall), bearing -122, the court's centre at the
// origin. The OSM relation 5208404 covers the whole complex (215 x 143 m): the footprint is the main quadrangle.
import { box, prism, rect } from '../lib/shapes.mjs';
import { band, quadN, parapet } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'buckingham_palace', name: 'Buckingham Palace', wikidata: 'Q42182',
  lat: 51.5014, lon: -0.14189, bearing: -122, heightM: 24,
  osm: ['relation/5208404'], refRadius: 120,
  lodM: { near: 55, mid: 160, far: 360 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const STONE = hex('#d9d4c8'), SH = hex('#a9a396'), WIN = hex('#3a3e44'), GILT = hex('#c9a24a');
const HX = 54, HZ = 58, H = 22;

export function build(M) {
  M.tex('front', () => {
    // a bay of the east front (5.4 x 22 m): rusticated ground floor, the piano nobile window with its pediment,
    // the second floor window, the attic window, pilasters
    const c = new Canvas(32, 64, STONE);
    c.map((x, y, col) => (y > 46 && y % 4 === 0 ? scale(col, 0.86) : col));
    c.rect(0, 0, 3, 46, scale(STONE, 1.05)).rect(29, 0, 3, 46, scale(STONE, 1.05));
    c.rect(11, 50, 10, 12, WIN); c.rect(10, 26, 12, 16, SH); c.rect(11, 27, 10, 14, WIN); c.poly([[9, 26], [16, 22], [23, 26]], SH);
    c.rect(11, 12, 10, 8, WIN); c.rect(12, 3, 8, 5, WIN); c.rect(0, 8, 32, 2, SH);
    c.fmt = 'ci4'; return c;
  });
  M.tex('flag', () => { const c = new Canvas(16, 16, hex('#c8102e')); c.rect(8, 0, 8, 8, hex('#e2b13a')).rect(0, 8, 8, 8, hex('#1d3c78')).rect(8, 8, 8, 8, hex('#c8102e')); c.fmt = 'ci4'; return c; });
  const front = M.mat('front', { tex: 'front', texM: [5.4, H] });
  const flag = M.mat('flag', { tex: 'flag', texM: [6, 3], cms: 2, cmt: 2, cull: false, shadow: false });
  const stone = M.mat('stone', { color: STONE });
  const sh = M.mat('sh', { color: SH });
  const lead = M.mat('lead', { color: hex('#6f7476') });
  M.tex('rail', () => { const c = new Canvas(16, 16, hex('#1e2022')); c.rect(0, 0, 16, 1, GILT); c.cut((x, y) => y > 1.5 && y < 15 && x % 4 > 1); c.fmt = 'ci4'; return c; });
  const iron = M.mat('iron', { color: hex('#1e2022') });
  const rail = M.mat('rail', { tex: 'rail', texM: [1, 3.2], layer: 'alpha', cull: false, cmt: 2 });
  const gilt = M.mat('gilt', { color: GILT });
  const CELL = M.near ? 9 : 0;
  // the quadrangle's four ranges round the inner court (the ranges 18 m deep)
  const outer = rect(-HX, -HZ, HX, HZ), D = 18;
  for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    const w = k % 2 ? HZ : HX, d = k % 2 ? HX : HZ;
    const P = [[-w, -1, d], [w, -1, d], [w, H, d], [-w, H, d]], uv = [[0, H + 1], [2 * w, H + 1], [2 * w, 0], [0, 0]];
    if (CELL) quadN(M, front, ...P, { uv, cell: CELL }); else M.quad(front, ...P, { uv });
    M.quad(front, [w - D, -1, d - D], [-w + D, -1, d - D], [-w + D, H, d - D], [w - D, H, d - D], { uv: [[0, H + 1], [2 * (w - D), H + 1], [2 * (w - D), 0], [0, 0]] });
    M.quad(lead, [-w, H + 1.4, d], [w, H + 1.4, d], [w - D, H + 1.4, d - D], [-w + D, H + 1.4, d - D]);
  });
  band(M, stone, outer, H - 0.5, H + 0.4, 0.6, { slope: true, under: false });
  if (!M.far) parapet(M, stone, rect(-HX + 0.3, -HZ + 0.3, HX - 0.3, HZ - 0.3), H + 0.4, 1.2, 0.4, { closed: true });
  M.colPrism(outer, -1, H + 1.4, { topKind: 'floor' });
  // the east front's central pavilion (+z): paired columns, the pediment, the balcony; the end pavilions
  M.with(() => {
    const z = HZ;
    box(M, front, -12, -1, z, 12, H + 1, z + 1.6, { skip: { bottom: true, n: true } });
    for (let k = 0; k < 4; k++) for (const d of [-0.7, 0.7]) M.with(() => { M.translate(-7.5 + k * 5 + d, 0, z + 2.3); prism(M, stone, M.near ? 8 : 5, 0.45, 8, H - 1, { smooth: true }); });
    M.tri(stone, { p: [-12.5, H + 1, z + 2.8] }, { p: [12.5, H + 1, z + 2.8] }, { p: [0, H + 5.5, z + 2.8] });
    for (const s of [1, -1]) M.quad(lead, ...(s > 0 ? [[12.5, H + 1, z + 2.8], [12.5, H + 1, z], [0, H + 5.5, z], [0, H + 5.5, z + 2.8]] : [[-12.5, H + 1, z], [-12.5, H + 1, z + 2.8], [0, H + 5.5, z + 2.8], [0, H + 5.5, z]]));
    box(M, stone, -5, 8, z + 1.6, 5, 8.6, z + 4.2, {}); if (!M.far) parapet(M, iron, [[-5, z + 4], [5, z + 4]], 8.6, 1, 0.1);
    for (const s of [1, -1]) M.with(() => { M.translate(s * (HX - 7), 0, z); box(M, front, -7, -1, 0, 7, H + 0.6, 1.2, { skip: { bottom: true, n: true } }); M.tri(stone, { p: [-7.3, H + 0.6, 1.3] }, { p: [7.3, H + 0.6, 1.3] }, { p: [0, H + 3.4, 1.3] }); });
    // the flagpole and the Royal Standard
    if (!M.far) { prism(M, stone, 4, 0.15, H + 1.4, H + 16, { a0: 45 }); M.quad(flag, [0.15, H + 11.5, z - 3], [6.15, H + 11.5, z - 3], [6.15, H + 14.5, z - 3], [0.15, H + 14.5, z - 3], { uv: [[0, 3], [6, 3], [6, 0], [0, 0]] }); }
    M.with(() => { M.translate(0, 0, -3); void 0; });
  });
  // the forecourt's railings (black with gilt tops) and the gates
  if (!M.far) { const fz = HZ + 24; for (const s of [1, -1]) { const pts = [[s * HX, HZ + 4], [s * HX, fz], [s * 8, fz]]; for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); M.quad(rail, [a[0], -0.5, a[1]], [b[0], -0.5, b[1]], [b[0], 2.7, b[1]], [a[0], 2.7, a[1]], { uv: [[0, 3.2], [l, 3.2], [l, 0], [0, 0]] }); } } for (const x of [-8, 8]) M.with(() => { M.translate(x, 0, HZ + 24); box(M, stone, -0.8, -0.5, -0.8, 0.8, 4.5, 0.8); box(M, gilt, -0.5, 4.5, -0.5, 0.5, 5.2, 0.5); }); }
  M.colBox(-12, -1, HZ, 12, H + 1, HZ + 1.6, { topKind: 'roof' }); for (const s of [1, -1]) M.colBox(s * (HX - 7) - 7, -1, HZ, s * (HX - 7) + 7, H + 0.6, HZ + 1.2, { topKind: 'roof' });
  M.footprint(outer);
  M.solid(rect(-HX, -HZ, HX, HZ + 4));
  M.proxy(outer, H);
  M.spot('view', [0, 1.7, 150]);
}
