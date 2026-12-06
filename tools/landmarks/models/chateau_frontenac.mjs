// Chateau Frontenac, Quebec City (1893-1924, Bruce Price / the Maxwells): the railway hotel in the shape of a Loire
// chateau on the cliff over the St. Lawrence -- red brick and grey stone wings round a courtyard under steep
// copper-green roofs crowded with dormers, the round turrets with conical caps, and the central tower (1924) rising to
// its tall hipped copper roof (~80 m). Outline OSM relation 32580; the tower way 396293672, the big turret way
// 396293665; the long axis along the model's x (bearing -26).
import { box, extrude, polyFill, lathe, prism, rect } from '../lib/shapes.mjs';
import { ccwRing, ringOffset } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'chateau_frontenac', name: 'Chateau Frontenac', wikidata: 'Q745964',
  lat: 46.81182, lon: -71.20538, bearing: -26, heightM: 80,
  osm: ['relation/32580'], refRadius: 140,
  lodM: { near: 60, mid: 200, far: 400 },
};
const BRICK = hex('#9a4a36'), STONE = hex('#a9a296'), COPPER = hex('#5f9a86'), WIN = hex('#2a2c2e');
const OUT = ccwRing([[-39.6, -24.7], [-43.6, -24.7], [-43.7, -19.9], [-47, -19.9], [-47, -21.7], [-63.3, -21.9], [-63.3, -20], [-78.5, -20.1], [-76.5, 31.8], [-80.8, 32], [-80, 35.1], [-26.5, 33.1], [39.3, 35.6], [42.8, 32.7], [42.6, 29.8], [48.8, 26.5], [55, 31.5], [58.4, 30.3], [71.4, 4.7], [70.1, 0.8], [75.7, -2.4], [77.3, -7.7], [75, -12.9], [69.4, -15.8], [59.5, -36], [60, -42.3], [55.2, -45.7], [49.6, -43.6], [25.7, -44.8], [24.1, -47.1], [-39.8, -44.4]]);
const H = 28;

export function build(M) {
  M.tex('brick', () => { const c = new Canvas(32, 32, BRICK); c.ashlar(1, 4, 0.88, { seed: 3, vary: 0.08 }); for (const x of [6, 22]) { c.rect(x - 2.5, 6, 5, 8, WIN); c.rect(x - 2.5, 20, 5, 8, WIN); c.rect(x - 3, 14, 6, 1, STONE); c.rect(x - 3, 28, 6, 1, STONE); } c.rect(0, 0, 32, 1.5, STONE); c.fmt = 'ci8'; return c; });
  M.tex('roof', () => { const c = new Canvas(16, 16, COPPER); for (let k = 0; k < 4; k++) c.rect(k * 4, 0, 0.6, 16, scale(COPPER, 0.85)); c.rect(5, 6, 6, 6, scale(COPPER, 0.8)); c.rect(6, 7, 4, 4, WIN); c.fmt = 'ci4'; return c; });
  const brick = M.far ? M.mat('brick_far', { color: BRICK }) : M.mat('brick', { tex: 'brick', texM: [7, 7] });
  const roof = M.far ? M.mat('roof_far', { color: COPPER }) : M.mat('roof', { tex: 'roof', texM: [5, 5] });
  const stone = M.mat('stone', { color: STONE });
  // the wings (28 m) and their steep copper roofs with dormers (to 38 m)
  extrude(M, brick, OUT, -3, H);
  M.colPrism(OUT, -3, H, { topKind: 'roof' });
  const i1 = ringOffset(OUT, -5);
  for (let i = 0; i < OUT.length; i++) { const a = OUT[i], b = OUT[(i + 1) % OUT.length], c = i1[(i + 1) % i1.length], d = i1[i]; M.quad(roof, [a[0], H, a[1]], [b[0], H, b[1]], [c[0], 38, c[1]], [d[0], 38, d[1]]); }
  polyFill(M, M.mat('flat', { color: scale(COPPER, 0.8) }), i1, 38);
  // the central tower (20 x 41 m) to 62 m and its tall hipped roof to ~80 m
  const TX0 = 4.8, TX1 = 25, TZ0 = -24, TZ1 = 17.3;
  box(M, brick, TX0, H, TZ0, TX1, 62, TZ1, { skip: { bottom: true, top: true } });
  M.colBox(TX0, H, TZ0, TX1, 62, TZ1, { topKind: 'roof' });
  const xm = (TX0 + TX1) / 2, P = (x, y, z) => [x, y, z];
  M.quad(roof, P(TX0, 62, TZ1), P(TX1, 62, TZ1), P(xm + 1, 80, TZ1 - 10), P(xm - 1, 80, TZ1 - 10));
  M.quad(roof, P(TX1, 62, TZ0), P(TX0, 62, TZ0), P(xm - 1, 80, TZ0 + 10), P(xm + 1, 80, TZ0 + 10));
  M.quad(roof, P(TX1, 62, TZ1), P(TX1, 62, TZ0), P(xm + 1, 80, TZ0 + 10), P(xm + 1, 80, TZ1 - 10));
  M.quad(roof, P(TX0, 62, TZ0), P(TX0, 62, TZ1), P(xm - 1, 80, TZ1 - 10), P(xm - 1, 80, TZ0 + 10));
  if (!M.far) for (const z of [TZ0 + 10, TZ1 - 10]) prism(M, stone, 4, 0.5, 80, 83, { r1: 0.05 });
  // the round turrets with their conical caps (the big one on the river side, smaller ones at the corners)
  for (const [x, z, r, h] of [[69, -7, 8, 34], [-78, -20, 4, 32], [-79, 33, 4, 32], [41, 34, 3.6, 33], [57, -42, 3.6, 33]]) M.with(() => {
    M.translate(x, 0, z);
    prism(M, brick, M.seg(12, 6), r, -3, h, { smooth: true, uvU: 2 * Math.PI * r });
    lathe(M, roof, [[r + 0.4, h], [r * 0.6, h + r * 1.1], [0.1, h + r * 2.2]], { segs: M.seg(12, 6) });
    M.colPrism(ccwRing(rect(-r * 0.8, -r * 0.8, r * 0.8, r * 0.8)), -3, h, { topKind: 'roof' });
  });
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(OUT, H);
  M.spot('view', [0, 1.7, 110]);
}
