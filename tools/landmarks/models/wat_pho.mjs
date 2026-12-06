// Wat Pho, Bangkok: the four great chedis (Phra Maha Chedi Si Rajakarn, 42 m) standing together, each clad in
// ceramic mosaic of its own colour (green, white, yellow, blue) -- indented-corner square bases, the bell, the tall
// ringed spire -- and the long Thai-roofed vihara of the Reclining Buddha (orange and green tiers, gold gables).
// Positions from OSM (the four พระมหาเจดีย์ ways, พระวิหารพระพุทธไสยาส way 23630142).
import { box, prism, lathe, polyFill, rect, ngon } from '../lib/shapes.mjs';
import { thaiRoof } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'wat_pho', name: 'Wat Pho', wikidata: 'Q1057985',
  lat: 13.74631, lon: 100.49206, bearing: 0, heightM: 42,
  osm: ['way/23630142', 'way/783589706', 'way/783589707', 'way/783589708', 'way/783589709'], refRadius: 150,
  lodM: { near: 55, mid: 140, far: 300 },
  budget: { near: 2800, mid: 1200, far: 450 },
  fit: { enabled: false }, // (separate buildings in a large precinct: placed by their OSM positions)
};

const ORANGE = hex('#d4602a'), GREEN = hex('#2f7a4b'), GOLD = hex('#d6a72c'), WHITE = hex('#ece9e1');
const CHEDIS = [[31.3, -11.2, hex('#4f9a6a')], [17.5, 14.2, hex('#f0eee8')], [37.9, 8.1, hex('#e0b54a')], [45, 27.6, hex('#4f7fbf')]];
const VIH = [-39.8, -21.5, -21.7];

export function build(M) {
  M.tex('mosaic', () => { const c = new Canvas(16, 16, [235, 235, 235]); const r = rng(5); for (let k = 0; k < 10; k++) { const x = r() * 16, y = r() * 16; c.ellipse(x, y, 1.4, 1.4, [255, 255, 255]); c.ellipse(x, y, 0.6, 0.6, [190, 150, 90]); } c.map((x, y, col) => (y % 8 === 0 ? scale(col, 0.85) : null)); c.fmt = 'ci4'; return c; });
  M.tex('roof', () => { const c = new Canvas(16, 32, ORANGE); c.map((x, y) => { const base = y > 25 ? GREEN : y > 23 ? hex('#2e4d8c') : ORANGE; return scale(base, x % 4 === 0 ? 0.82 : 1); }); c.fmt = 'ci4'; return c; });
  M.tex('gable', () => { const c = new Canvas(32, 16, hex('#9c2a22')); c.ellipse(16, 10, 7, 5, GOLD); c.map((x, y, col) => ((x + y) % 6 === 0 ? GOLD : null)); c.fmt = 'ci4'; return c; });
  const mosaic = M.mat('mosaic', { tex: 'mosaic', texM: [2.5, 2.5] });
  const roof = M.mat('roof', { tex: 'roof', texM: [3.2, 7], cmt: 2 });
  const gable = M.mat('gable', { tex: 'gable', texM: [10, 5], cms: 2, cmt: 2 });
  const goldP = M.mat('gold', { color: GOLD });
  const white = M.mat('white', { color: WHITE });
  // ---- the four great chedis (indented-corner square sections: 12-sided lathes turned 15 degrees)
  const n = M.near ? 12 : M.mid ? 8 : 4;
  for (const [x, z, col] of CHEDIS) M.with(() => {
    M.translate(x, 0, z);
    const prof = [[8.2, -0.5], [8.2, 2], [7.0, 2.2], [7.0, 4.5], [6.0, 4.7], [6.0, 7.5], [5.2, 8], [5.6, 11], [5.0, 14.5], [3.6, 16.5], [2.6, 17], [2.6, 19.5]];
    lathe(M, mosaic, M.far ? [[8.2, -0.5], [6.0, 7.5], [5.4, 12], [2.6, 19.5]] : prof, { segs: n, a0: 15, a1: 375, c: col });
    // the ringed spire
    const nr = M.near ? 8 : M.mid ? 4 : 2;
    for (let k = 0; k < nr; k++) { const y0 = 19.5 + (k * 16) / nr, y1 = 19.5 + ((k + 1) * 16) / nr, r0 = 2.6 * (1 - (0.8 * k) / nr), r1 = 2.6 * (1 - (0.8 * (k + 1)) / nr); lathe(M, mosaic, M.near ? [[r0, y0], [r0 * 1.12, y0 + 0.4], [r1, y1]] : [[r0, y0], [r1, y1]], { segs: Math.max(4, n - 4), a0: 15, a1: 375, c: col }); }
    prism(M, goldP, M.near ? 6 : 4, 0.5, 35.5, 42, { r1: 0.06 });
    M.colPrism(ngon(8, 8.2), -0.5, 7.5, { topKind: 'roof' });
  });
  // ---- the vihara of the Reclining Buddha: white-and-gold body, gilded columns, the stepped Thai roof
  M.with(() => {
    M.translate(VIH[0], 0, VIH[1]); M.rotateY(VIH[2]);
    box(M, white, -32, -0.5, -13.8, 32, 1.4, 13.8, { skip: { bottom: true } });
    box(M, white, -28, 1.4, -9.5, 28, 11, 9.5, { skip: { bottom: true, top: true } });
    if (M.near) for (let i = 0; i <= 14; i++) for (const zz of [-12.4, 12.4]) box(M, goldP, -28 + i * 4 - 0.3, 1.4, zz - 0.3, -28 + i * 4 + 0.3, 8.4, zz + 0.3, { skip: { bottom: true, top: true } });
    const sk = (ax, az, bx, bz, cx, cz, dx, dz) => M.quad(roof, [ax, 8.4, az], [bx, 8.4, bz], [cx, 11, cz], [dx, 11, dz], { uv: [[0, 7], [Math.hypot(bx - ax, bz - az), 7], [Math.hypot(bx - ax, bz - az), 0], [0, 0]] });
    sk(-31, 13.4, 31, 13.4, 28, 9.5, -28, 9.5); sk(31, -13.4, -31, -13.4, -28, -9.5, 28, -9.5);
    sk(31, 13.4, 31, -13.4, 28, -9.5, 28, 9.5); sk(-31, -13.4, -31, 13.4, -28, 9.5, -28, -9.5);
    thaiRoof(M, { tile: roof, gable, gold: goldP }, { hx: 30, hz: 10.8, y0: 11, pitch: 1.15, tiers: 3, dy: 1.5 });
    M.colBox(-32, -0.5, -13.8, 32, 1.4, 13.8, { topKind: 'floor' }); M.colBox(-28, 1.4, -9.5, 28, 11, 9.5, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(rect(-76, -48, 55, 37));
  for (const [x, z] of CHEDIS) M.solid(ngon(8, 8.4, 0, x, z));
  M.solid([[-74.8, -22.5], [-64.4, 3.3], [-4.8, -20.4], [-15.2, -46.2]].reverse());
  for (const [x, z] of CHEDIS) M.proxy(ngon(8, 8, 0, x, z), 42);
  M.spot('view', [20, 1.7, 70]);
  void polyFill; void mix;
}
