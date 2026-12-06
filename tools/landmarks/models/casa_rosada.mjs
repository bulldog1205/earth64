// Casa Rosada, Buenos Aires (1898, Francesco Tamburini): the pink presidential palace at the east end of the Plaza de
// Mayo -- pink stucco with white Italianate trim, three storeys of pedimented windows between pilasters, balustrades,
// the asymmetric west facade joined by the great central arch (with its iron gates), the balcony of the north wing,
// the mansard turrets at the corners and the flag. Outline OSM relation 2337969; front (+z) = west, on the plaza.
import { box, extrude, polyFill, prism, archWall, rect } from '../lib/shapes.mjs';
import { band, ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'casa_rosada', name: 'Casa Rosada', wikidata: 'Q478926',
  lat: -34.608056, lon: -58.370278, bearing: 90, heightM: 28,
  osm: ['relation/2337969'], refRadius: 120,
  lodM: { near: 55, mid: 160, far: 320 },
};
const PINK = hex('#e3a5a0'), PINK_D = hex('#c98a86'), WHITE = hex('#f1e9e1'), ROOF = hex('#6c6e6f');
const OUT = ccwRing([[64.7, -42.6], [-29.6, -39.3], [-29.3, -31.3], [-36.8, -31], [-36.1, -8.5], [-41.8, -8.3], [-41.1, 12.2], [-34.7, 12], [-33.9, 34.7], [-27.1, 34.4], [-26.8, 41], [65.4, 37.8], [64.9, 21.7], [66.9, 21.7]]);
const H = 21;

export function build(M) {
  M.tex('facade', () => {
    // a bay (4.5 x 21 m): rusticated ground floor, two upper floors with white-framed, pedimented windows, the cornice
    const c = new Canvas(32, 64, PINK), py = (m) => 64 - (m / H) * 64;
    for (let y = py(6.5); y < 64; y += 3) c.rect(0, y, 32, 0.7, PINK_D);
    c.rect(0, py(6.8), 32, 1.4, WHITE); c.rect(0, py(13.6), 32, 1, WHITE);
    for (const [y0, y1] of [[1.3, 5.3], [7.8, 12.4], [14.4, 18.6]]) { c.rect(9, py(y1) - 1, 14, py(y0) - py(y1) + 2, WHITE); c.rect(10.5, py(y1), 11, py(y0) - py(y1), hex('#3b3433')); c.rect(15.5, py(y1), 1, py(y0) - py(y1), WHITE); }
    c.poly([[8, py(12.6)], [24, py(12.6)], [16, py(13.5)]], WHITE);
    c.rect(1, py(19), 3, py(6.8) - py(19), mix(PINK, WHITE, 0.4)); c.rect(28, py(19), 3, py(6.8) - py(19), mix(PINK, WHITE, 0.4));
    c.rect(0, py(20), 32, 2.5, WHITE); for (let k = 0; k < 8; k++) c.rect(k * 4 + 1.3, py(21) + 0.4, 1.4, 2, WHITE);
    c.fmt = 'ci8'; return c;
  });
  const facade = M.far ? M.mat('pink_far', { color: PINK }) : M.mat('facade', { tex: 'facade', texM: [4.5, H], cmt: 2 });
  const pink = M.mat('pink', { color: PINK });
  const white = M.mat('white', { color: WHITE });
  const roof = M.mat('roof', { color: ROOF });
  const dark = M.mat('dark', { color: hex('#2b2523') });

  extrude(M, facade, OUT, -2, H);
  polyFill(M, roof, OUT, H - 0.3);
  if (!M.far) band(M, white, OUT, H - 1.6, H - 1.0, 0.35);
  M.colPrism(OUT, -2, H, { topKind: 'roof' });
  // ---- the great arch on the west front: a tall block with the arched opening (15 m), its pediment and balustrade
  M.with(() => {
    M.translate(16, 0, 42.6);
    archWall(M, pink, -8, 8, 0, 27, 3.2, [{ x: 0, w: 8.5, y: 0, h: 9.5, rise: 4.25 }], { soffit: white, segs: M.seg(10, 4) });
    box(M, white, -8.4, 25.6, -3.4, 8.4, 27.2, 0.4);
    if (!M.far) for (const x of [-6.2, 6.2]) box(M, white, x - 0.7, 0, 0, x + 0.7, 25.6, 0.7, { skip: { bottom: true } });
    M.quad(dark, [-4.25, 0, -2.9], [4.25, 0, -2.9], [4.25, 9.5, -2.9], [-4.25, 9.5, -2.9]); M.tri(dark, { p: [-4.25, 9.5, -2.9] }, { p: [4.25, 9.5, -2.9] }, { p: [0, 13.6, -2.9] });
    M.colBox(-8, 0, -3.2, -4.25, 27, 0, { topKind: 'roof' }); M.colBox(4.25, 0, -3.2, 8, 27, 0, { topKind: 'roof' });
    // the flagpole on top
    if (!M.far) { prism(M, white, 4, 0.12, 27.2, 36, { r1: 0.08 }); box(M, M.mat('flag', { color: hex('#75aadb') }), 0.1, 33.6, -0.05, 3.1, 35.6, 0.05); }
  });
  // ---- the mansard turrets at the west corners, the north wing's balcony
  for (const [x, z] of [[-24.5, 38.6], [62.7, 35.6]]) M.with(() => {
    M.translate(x, 0, z);
    box(M, facade, -4, H, -4, 4, H + 2.5, 4, { skip: { bottom: true, top: true } });
    prism(M, roof, 4, 5.4, H + 2.5, H + 7.5, { r1: 1.2, a0: 45, top: roof });
  });
  if (!M.far) M.with(() => { M.translate(-10, 0, 41.2); box(M, white, -6, 7.2, 0, 6, 7.6, 1.6); for (let k = 0; k < 9; k++) box(M, white, -5.8 + k * 1.45, 7.6, 1.35, -5.6 + k * 1.45, 8.6, 1.6); });
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(OUT, H);
  M.spot('view', [16, 1.7, 95]);
}
