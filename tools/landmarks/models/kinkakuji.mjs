// Kinkaku-ji (the Golden Pavilion, Rokuon-ji), Kyoto (1397, rebuilt 1955): a three-storey pavilion at the edge of
// the Kyōko-chi mirror pond. The ground floor in natural wood with white panels and an open veranda (Shinden style),
// the second (samurai style) and third (Zen style, cusped windows) storeys covered in gold leaf; thin dark shingle
// roofs with gently upturned eaves between the storeys; the pyramidal top roof with the golden phoenix. The OSM
// position is a node (6199656003 "金閣"); faces south over the pond (the model's +z).
import { box, prism, lathe, polyFill, rect } from '../lib/shapes.mjs';
import { skirtRoof, curvedPyramidRoof } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'kinkakuji', name: 'Kinkaku-ji (Golden Pavilion)', wikidata: 'Q217049',
  lat: 35.039518, lon: 135.728454, bearing: 0, heightM: 12.5,
  osm: [], refRadius: 300,
  lodM: { near: 40, mid: 100, far: 220 },
  budget: { near: 1500, mid: 700, far: 260 },
  fit: { enabled: false },
};

const GOLD = hex('#d6a73a'), GOLD_D = hex('#8e6a22'), WOOD = hex('#7b5a3c'), PLASTER = hex('#ece6d8'), BARK = hex('#3c3029'), STONE = hex('#8d8a82');
const HX = 6.35, HZ = 5.2; // the first and second storeys' half sizes

export function build(M) {
  M.tex('ground', () => { const c = new Canvas(32, 32, WOOD); for (const x of [0, 16]) { c.rect(x + 3, 4, 10, 22, PLASTER); c.rect(x + 7.5, 4, 1, 22, WOOD); } c.rect(0, 0, 32, 3, scale(WOOD, 0.8)).rect(0, 27, 32, 5, scale(WOOD, 0.75)); c.fmt = 'ci4'; return c; });
  M.tex('gold2', () => { const c = new Canvas(32, 32, GOLD); for (const x of [0, 16]) { c.rect(x + 2, 8, 12, 14, mix(GOLD, GOLD_D, 0.45)); c.map((xx, y, col) => (xx > x + 2 && xx < x + 14 && y > 8 && y < 22 && (xx + y) % 3 === 0 ? scale(GOLD, 0.7) : null)); c.rect(x, 0, 2, 32, scale(GOLD, 1.1)); } c.rect(0, 26, 32, 3, scale(GOLD, 1.12)); c.fmt = 'ci4'; return c; });
  M.tex('gold3', () => { const c = new Canvas(16, 32, GOLD); c.shape(c.archShape(4, 12, 26, 14, true), GOLD_D); c.arch(5, 11, 25, 15, hex('#3a2a14'), true); c.rect(0, 0, 16, 2, scale(GOLD, 1.1)); c.fmt = 'ci4'; return c; });
  M.tex('bark', () => { const c = new Canvas(16, 16, BARK); c.map((x, y, col) => (y % 3 === 0 ? scale(col, 0.75) : x % 5 === 0 ? scale(col, 1.15) : null)); c.fmt = 'ci4'; return c; });
  const ground = M.mat('ground', { tex: 'ground', texM: [4.2, 3.6], cmt: 2 });
  const gold2 = M.mat('gold2', { tex: 'gold2', texM: [4.2, 3.2], cmt: 2 });
  const gold3 = M.mat('gold3', { tex: 'gold3', texM: [2.2, 1.9], cmt: 2 });
  const bark = M.mat('bark', { tex: 'bark', texM: [1.5, 1.5] });
  const goldP = M.mat('goldP', { color: GOLD });
  const wood = M.mat('wood', { color: WOOD });
  const stone = M.mat('stone', { color: STONE });
  const walls = (mat, hx, hz, y0, y1, uw) => { const r = rect(-hx, -hz, hx, hz); for (let i = 0; i < 4; i++) { const a = r[i], b = r[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); M.quad(mat, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], { uv: [[0, uw], [l, uw], [l, 0], [0, 0]] }); } };

  // ---- the stone base (at the water's edge) and the veranda deck
  box(M, stone, -HX - 1.6, -1.5, -HZ - 1.6, HX + 1.6, 0.5, HZ + 1.6, { skip: { bottom: true } });
  box(M, wood, -HX - 1.1, 0.5, -HZ - 1.1, HX + 1.1, 0.75, HZ + 1.1, { skip: { bottom: true } });
  M.colBox(-HX - 1.6, -1.5, -HZ - 1.6, HX + 1.6, 0.75, HZ + 1.6, { topKind: 'floor' });
  // ---- storey 1 (natural wood, white panels), its thin shingle roof
  walls(ground, HX, HZ, 0.75, 4.35, 3.6);
  skirtRoof(M, bark, HX + 1.7, HZ + 1.7, HX - 0.3, HZ - 0.3, 4.2, 5.0, { lift: 0.35, n: M.near ? 4 : 2, fascia: M.far ? null : wood });
  // ---- storey 2 (gold), its roof with a little balcony rail
  walls(gold2, HX - 0.3, HZ - 0.3, 4.9, 8.1, 3.2);
  if (!M.far) box(M, goldP, -HX - 0.4, 4.95, -HZ - 0.4, HX + 0.4, 5.15, HZ + 0.4, { skip: { bottom: false } });
  skirtRoof(M, bark, HX + 1.4, HZ + 1.4, 3.6, 3.6, 8.0, 8.8, { lift: 0.35, n: M.near ? 4 : 2, fascia: M.far ? null : goldP });
  // ---- storey 3 (Zen: gold, cusped windows), the pyramidal top roof and the phoenix
  walls(gold3, 3.6, 3.6, 8.7, 10.6, 1.9);
  curvedPyramidRoof(M, bark, 5.0, 10.5, 1.7, { sag: 0.25, lift: 0.4, nSlope: M.near ? 2 : 1, nEave: M.near ? 4 : 2, fascia: M.far ? null : goldP });
  lathe(M, goldP, [[0.35, 12.1], [0.2, 12.4]], { segs: 4 });
  if (!M.far) M.with(() => {
    // the phoenix: body, raised wings, tail (gold)
    M.translate(0, 12.4, 0);
    box(M, goldP, -0.15, 0, -0.35, 0.15, 0.35, 0.35, {});
    for (const s of [-1, 1]) M.quad(goldP, [0, 0.25, -0.1], [0, 0.25, 0.2], [s * 0.7, 0.85, 0.05], [s * 0.55, 0.75, -0.25], { flip: s > 0 });
    M.quad(goldP, [-0.1, 0.2, 0.3], [0.1, 0.2, 0.3], [0.05, 0.55, 0.9], [-0.05, 0.55, 0.9]);
  });
  M.colBox(-HX, 0.75, -HZ, HX, 4.35, HZ, { topKind: 'roof' });
  M.colBox(-HX + 0.3, 4.35, -HZ + 0.3, HX - 0.3, 8.1, HZ - 0.3, { topKind: 'roof' });

  // ---- placement
  M.footprint(rect(-HX - 1.6, -HZ - 1.6, HX + 1.6, HZ + 1.6));
  M.solid(rect(-HX - 1.6, -HZ - 1.6, HX + 1.6, HZ + 1.6));
  M.proxy(rect(-HX, -HZ, HX, HZ), 12.5);
  M.spot('view', [0, 1.7, 45]);
  void prism; void polyFill; void mix;
}
