// Himeji Castle (the White Heron Castle), Himeji (1609): the main keep (tenshu), 46.4 m above its hill: the
// fan-shaped granite base (ishigaki, 14.85 m, curving steeper towards the top), six storeys of brilliant white
// plaster with five tiers of grey-tiled roofs whose white plaster joints make them look striped, triangular
// chidori-hafu and curved kara-hafu gables on the tiers, the hip-and-gable top roof with its shachihoko. The keep's
// long side runs east-west (bearing 5.4), the front to the south. OSM way 23707900 (30 x 25.2 m).
import { box, prism, lathe, polyFill, extrude, rect } from '../lib/shapes.mjs';
import { loft, skirtRoof, hall, eastAsiaMats } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'himeji_castle', name: 'Himeji Castle', wikidata: 'Q188754',
  lat: 34.839331, lon: 134.69402, bearing: 5.4, heightM: 46.4,
  osm: ['way/23707900'], refRadius: 120,
  lodM: { near: 50, mid: 130, far: 280 },
  budget: { near: 3600, mid: 1500, far: 500 },
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const PLASTER = hex('#f8f7f3'), ROOF = hex('#5a5e62'), JOINT = hex('#d9d9d5'), STONE = hex('#9a958b'), WIN = hex('#2b2b2b');
const BASE = 14.85;
// the storeys: [y0, y1, half x, half z, roof out, gables: 'c' chidori on the long sides, 'k' kara on the front]
const ST = [[BASE, 20.4, 12.2, 9.8, 2.2, 'k'], [20.4, 25.4, 11.2, 8.8, 2.0, 'c'], [25.4, 30.2, 10.0, 7.8, 1.9, 'c'], [30.2, 34.6, 8.6, 6.6, 1.8, ''], [34.6, 38.8, 7.2, 5.6, 1.7, 'c']];

export function build(M) {
  const N = noise2(3);
  M.tex('plaster', () => { const c = new Canvas(16, 32, scale(PLASTER, 1.04)); c.rect(6, 14, 4, 5, WIN); for (let k = 0; k < 3; k++) c.rect(7 + k, 14, 0.5, 5, scale(PLASTER, 0.85)); c.rect(0, 30, 16, 2, scale(PLASTER, 0.9)); c.fmt = 'ci4'; return c; });
  M.tex('stone', () => { const c = new Canvas(32, 32, STONE); c.ashlar(5, 9, 0.72, { seed: 4, vary: 0.12 }); c.map((x, y, col) => scale(col, 0.92 + 0.16 * N(x / 5, y / 5))); c.fmt = 'ci4'; return c; });
  const m = eastAsiaMats(M, { Canvas, tile: ROOF, tileD: scale(ROOF, 0.8), ridge: JOINT, wall: PLASTER, door: PLASTER, bracketA: PLASTER, bracketB: scale(PLASTER, 0.9), marble: PLASTER, pave: STONE, prefix: 'hj', bay: 3.6, wallH: 5 });
  // (the roof tiles: grey with the white joint lines every 1.6 m)
  M.tex('hj_tile2', () => { const c = new Canvas(16, 32, ROOF); c.map((x, y) => (x % 8 === 0 ? JOINT : x % 8 === 1 ? scale(ROOF, 1.15) : y % 4 === 0 ? scale(ROOF, 0.85) : ROOF)); c.fmt = 'ci4'; return c; });
  const tile = M.mat('hj_tile2', { tex: 'hj_tile2', texM: [1.6, 3.2] });
  const plaster = M.mat('plaster', { tex: 'plaster', texM: [3.6, 5], cmt: 2 });
  const stone = M.mat('stone', { tex: 'stone', texM: [5, 5] });
  const white = M.mat('white', { color: PLASTER });
  const dark = M.mat('dark', { color: scale(ROOF, 0.7) });
  const mats = { ...m, tile, wall: plaster, ridge: M.mat('joint', { color: JOINT }), gable: white, bracket: null };

  // ---- the ishigaki: a fan-shaped curve (gentle at the foot, near vertical at the top)
  const bands = M.near ? 5 : M.mid ? 3 : 2;
  const off = (t) => 3.0 * (1 - Math.pow(1 - t, 0.45)); // (inset from the foot outline at height t of the base)
  for (let k = 0; k < bands; k++) {
    const t0 = k / bands, t1 = (k + 1) / bands, y0 = -2 + (BASE + 2) * t0, y1 = -2 + (BASE + 2) * t1;
    loft(M, stone, rect(-15 + off(t0), -12.6 + off(t0), 15 - off(t0), 12.6 - off(t0)), y0, rect(-15 + off(t1), -12.6 + off(t1), 15 - off(t1), 12.6 - off(t1)), y1);
  }
  polyFill(M, stone, rect(-12, -9.6, 12, 9.6), BASE);
  M.colPrism(rect(-15, -12.6, 15, 12.6), -2, 3, { topKind: 'floor', top: false });
  M.colPrism(rect(-12.3, -9.9, 12.3, 9.9), -2, BASE, { topKind: 'floor' });

  // ---- the storeys: white walls, the skirt roof at the top of each, the gables
  for (const [y0, y1, hx, hz, out, g] of ST) {
    const r = rect(-hx, -hz, hx, hz);
    extrude(M, plaster, r, y0, y1);
    const nx = ST.find((s) => s[0] === y1);
    const ix = nx ? nx[2] : hx - 1, iz = nx ? nx[3] : hz - 1;
    skirtRoof(M, tile, hx + out, hz + out, ix, iz, y1 - 0.9, y1 + 0.6, { lift: 0.55, n: M.near ? 4 : 2, fascia: M.far ? null : white, under: M.near ? white : null });
    if (M.far || !g) continue;
    // a gable dormer on each long side (chidori-hafu: a triangle; kara-hafu: a curved bargeboard on the front)
    for (const s of [1, -1]) M.with(() => {
      if (s < 0) M.rotateY(180);
      const gw = g === 'k' ? 3.2 : 4.2, gy = y1 - 0.4, gh = g === 'k' ? 2.6 : 3.4, z = hz + out * 0.55;
      M.tri(white, { p: [-gw, gy, z] }, { p: [gw, gy, z] }, { p: [0, gy + gh, z] });
      for (const sx of [-1, 1]) M.quad(tile, [sx * (gw + 0.5), gy - 0.2, z + 0.4], [0, gy + gh + 0.4, z + 0.4], [0, gy + gh + 0.4, z - 2.6], [sx * (gw + 0.5), gy - 0.2, z - 2.6], { flip: sx > 0 });
      if (g === 'k' && M.near) for (let i = 0; i < 6; i++) { const a0 = (Math.PI * i) / 6, a1 = (Math.PI * (i + 1)) / 6; M.quad(dark, [Math.cos(a0) * gw, gy + Math.sin(a0) * gh * 0.8, z + 0.45], [Math.cos(a1) * gw, gy + Math.sin(a1) * gh * 0.8, z + 0.45], [Math.cos(a1) * gw, gy + Math.sin(a1) * gh * 0.8 + 0.35, z + 0.45], [Math.cos(a0) * gw, gy + Math.sin(a0) * gh * 0.8 + 0.35, z + 0.45], { flip: true }); }
    });
  }
  // ---- the top storey and the hip-and-gable roof, the shachihoko on the ridge ends
  const top = hall(M, mats, { hx: 6.0, hz: 4.6, y0: 38.8, h: 3.4, out: 2.0, kind: 'xieshan', rise: 46.4 - 42.2 - 0.2, ridge: 5.2, sag: 0.2 });
  if (!M.far) for (const s of [-1, 1]) M.with(() => { M.translate(s * 5.4, top.top, 0); box(M, dark, -0.3, -0.2, -0.25, 0.3, 1.3, 0.25, {}); box(M, dark, s > 0 ? -0.9 : 0.3, 0.8, -0.2, s > 0 ? -0.3 : 0.9, 1.4, 0.2, {}); });
  M.colBox(-12.2, BASE, -9.8, 12.2, 20.4, 9.8, { topKind: 'roof' });
  M.colBox(-8.6, 20.4, -6.6, 8.6, 38.8, 6.6, { topKind: 'roof' });

  // ---- placement
  M.footprint(rect(-15, -12.6, 15, 12.6));
  M.solid(rect(-15, -12.6, 15, 12.6));
  M.proxy(rect(-15, -12.6, 15, 12.6), 46);
  M.spot('view', [0, 1.7, 60]);
  void prism; void lathe; void mix;
}
