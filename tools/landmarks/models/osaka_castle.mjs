// Osaka Castle, the main keep (1931 reconstruction): 55 m on its 13.5 m stone base -- white walls, five tiers of
// green (verdigris copper) roofs with gold-trimmed chidori and kara gables, the top storey painted black with gold
// tigers and cranes, the golden shachihoko on the ridge. OSM way 34619038 (41.5 x 37.4 m; bearing 5.3).
import { box, polyFill, extrude, rect } from '../lib/shapes.mjs';
import { loft, skirtRoof, hall, eastAsiaMats } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'osaka_castle', name: 'Osaka Castle', wikidata: 'Q194251',
  lat: 34.687373, lon: 135.525856, bearing: 5.3, heightM: 55,
  osm: ['way/34619038'], refRadius: 100,
  lodM: { near: 50, mid: 130, far: 280 },
  budget: { near: 2600, mid: 1100, far: 400 },
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const WHITE = hex('#f2f1ec'), GREEN = hex('#5e9a86'), GOLD = hex('#d6aa3e'), BLACK = hex('#24221f'), STONE = hex('#9a958b');
const BASE = 13.5;
const ST = [[BASE, 20, 14.5, 16.5, 2.6, 'c'], [20, 25.5, 13, 15, 2.3, 'k'], [25.5, 30.5, 11.4, 13.4, 2.1, 'c'], [30.5, 35.2, 9.8, 11.6, 2.0, ''], [35.2, 39.6, 8.0, 9.8, 1.9, 'c'], [39.6, 43.8, 6.6, 8.2, 1.8, '']];

export function build(M) {
  const N = noise2(6);
  M.tex('plaster', () => { const c = new Canvas(16, 32, WHITE); c.rect(6, 13, 4, 6, hex('#2b2b2b')); c.rect(0, 30, 16, 2, scale(WHITE, 0.88)); c.fmt = 'ci4'; return c; });
  M.tex('top', () => { const c = new Canvas(32, 32, BLACK); for (const x of [4, 20]) { c.ellipse(x + 4, 16, 5, 3, GOLD); c.ellipse(x + 8, 13, 2, 2, GOLD); c.line(x, 18, x - 2, 22, 1, GOLD); } c.rect(0, 0, 32, 2, GOLD).rect(0, 30, 32, 2, GOLD); c.fmt = 'ci4'; return c; });
  M.tex('stone', () => { const c = new Canvas(32, 32, STONE); c.ashlar(5, 9, 0.72, { seed: 7, vary: 0.12 }); c.map((x, y, col) => scale(col, 0.9 + 0.18 * N(x / 5, y / 5))); c.fmt = 'ci4'; return c; });
  M.tex('roof', () => { const c = new Canvas(16, 32, GREEN); c.map((x, y) => (x % 8 === 0 ? scale(GREEN, 1.25) : x % 8 === 1 ? scale(GREEN, 1.1) : y % 4 === 0 ? scale(GREEN, 0.85) : null)); c.fmt = 'ci4'; return c; });
  const m = eastAsiaMats(M, { Canvas, tile: GREEN, tileD: scale(GREEN, 0.8), ridge: GOLD, wall: WHITE, door: WHITE, bracketA: WHITE, bracketB: WHITE, marble: WHITE, pave: STONE, prefix: 'oc', bay: 3.6, wallH: 5 });
  const plaster = M.mat('plaster', { tex: 'plaster', texM: [3.6, 5], cmt: 2 });
  const topM = M.mat('topwall', { tex: 'top', texM: [6, 4.4], cmt: 2 });
  const stone = M.mat('stone', { tex: 'stone', texM: [5, 5] });
  const roof = M.mat('roof', { tex: 'roof', texM: [1.6, 3.2] });
  const gold = M.mat('gold', { color: GOLD });
  // ---- the stone base: a steep battered dry-stone wall
  loft(M, stone, rect(-18.7, -20.7, 18.7, 20.7), -2, rect(-15.7, -17.7, 15.7, 17.7), BASE);
  polyFill(M, stone, rect(-15.7, -17.7, 15.7, 17.7), BASE);
  M.colPrism(rect(-18.7, -20.7, 18.7, 20.7), -2, 4, { topKind: 'floor', top: false });
  M.colPrism(rect(-16, -18, 16, 18), -2, BASE, { topKind: 'floor' });
  // ---- the storeys and their green skirt roofs with gold-trimmed gables
  for (const [y0, y1, hx, hz, out, g] of ST) {
    extrude(M, plaster, rect(-hx, -hz, hx, hz), y0, y1);
    const nx = ST.find((s) => s[0] === y1), ix = nx ? nx[2] : hx - 1, iz = nx ? nx[3] : hz - 1;
    skirtRoof(M, roof, hx + out, hz + out, ix, iz, y1 - 0.9, y1 + 0.6, { lift: 0.6, n: M.near ? 4 : 2, fascia: M.far ? null : gold });
    if (M.far || !g) continue;
    for (const s of [1, -1]) M.with(() => {
      if (s < 0) M.rotateY(180);
      const gw = g === 'k' ? 3.4 : 4.4, gy = y1 - 0.4, gh = 3.2, z = hz + out * 0.55;
      M.tri(gold, { p: [-gw, gy, z] }, { p: [gw, gy, z] }, { p: [0, gy + gh, z] });
      M.tri(plaster, { p: [-gw + 0.4, gy + 0.1, z + 0.05] }, { p: [gw - 0.4, gy + 0.1, z + 0.05] }, { p: [0, gy + gh - 0.5, z + 0.05] });
      for (const sx of [-1, 1]) M.quad(roof, [sx * (gw + 0.5), gy - 0.2, z + 0.4], [0, gy + gh + 0.4, z + 0.4], [0, gy + gh + 0.4, z - 2.6], [sx * (gw + 0.5), gy - 0.2, z - 2.6], { flip: sx > 0 });
    });
  }
  // ---- the black-and-gold top storey and its hip-and-gable roof with the golden shachihoko
  const r = hall(M, { ...m, tile: roof, wall: topM, ridge: gold, gable: gold, bracket: null }, { hx: 6.6, hz: 5.2, y0: 43.8, h: 4.4, out: 2.0, kind: 'xieshan', rise: 55 - 48.4, ridge: 5.6, sag: 0.2 });
  if (!M.far) for (const s of [-1, 1]) M.with(() => { M.translate(s * 5.8, r.top, 0); box(M, gold, -0.35, -0.2, -0.3, 0.35, 1.6, 0.3, {}); box(M, gold, s > 0 ? -1.0 : 0.35, 1.0, -0.25, s > 0 ? -0.35 : 1.0, 1.7, 0.25, {}); });
  M.colBox(-14.5, BASE, -16.5, 14.5, 20, 16.5, { topKind: 'roof' }); M.colBox(-9.8, 20, -11.6, 9.8, 43.8, 11.6, { topKind: 'roof' });
  // ---- placement
  M.footprint([[-18.9, 20.7], [18.5, 20.8], [18.2, -20.7], [-18.9, -20.7]]); // (OSM way 34619038)
  M.solid(rect(-18.7, -20.7, 18.7, 20.7));
  M.proxy(rect(-18.7, -20.7, 18.7, 20.7), 55);
  M.spot('view', [0, 1.7, 70]);
  void mix;
}
