// Space Needle, Seattle (1962, John Graham / Edward Carlson): three pairs of slender white steel legs forming an
// hourglass with its waist at ~114 m, the Skyline Level ring at 30 m, the gold elevator cabs on the core, and the
// "flying saucer" top house: the white underside, the glass band of the restaurant and the observation deck (152-158
// m), the galaxy-gold halo ring at 160 m, the domed roof and the spire to 184 m. Base: OSM way 12903132 (a 37.7 m
// round plaza).
import { prism, box, lathe, polyFill, ngon, around } from '../lib/shapes.mjs';
import { tube } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'space_needle', name: 'Space Needle', wikidata: 'Q5317',
  lat: 47.620507, lon: -122.349304, bearing: 0, heightM: 184,
  osm: ['way/12903132'], refRadius: 80,
  lodM: { near: 60, mid: 200, far: 450 },
};
const WHITE = hex('#f2f2ee'), GOLD = hex('#d79a2a'), GLASS = hex('#5f7d93');

export function build(M) {
  M.tex('glass', () => { const c = new Canvas(32, 16, GLASS); c.map((x, y) => mix(GLASS, hex('#a9c3d6'), 0.5 * (1 - y / 16))); for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 1.2, 16, WHITE); c.rect(0, 7, 32, 1, WHITE); c.fmt = 'ci8'; return c; });
  const white = M.mat('white', { color: WHITE });
  const gold = M.mat('gold', { color: GOLD });
  const glass = M.mat('glass', { tex: 'glass', texM: [4, 7], cmt: 2 });
  const glassFar = M.mat('glass_far', { color: mix(GLASS, WHITE, 0.2) });
  const plaza = M.mat('plaza', { color: hex('#bdb6aa') });
  const core = M.mat('core', { color: hex('#c9c7c0') });

  // the plaza disc round the base
  polyFill(M, plaza, ngon(M.seg(24, 8), 18.8), 0.05, { holes: [ngon(6, 4.5).reverse()] });
  // ---- the legs: three pairs, each pair two tubes in a vertical plane, the hourglass profile (radius at height)
  const prof = [[0, 17.5], [15, 14.6], [30, 12.0], [55, 8.4], [80, 5.9], [100, 4.7], [114, 4.4], [126, 5.4], [137, 7.6], [146, 10.5]];
  const P = M.far ? prof.filter((_, i) => i % 3 === 0 || i === prof.length - 1) : prof;
  around(3, (a) => M.with(() => {
    M.rotateY(a + 30);
    for (const s of [-1, 1]) {
      const half = (y) => (y < 114 ? 1.6 - (y / 114) * 1.0 : 0.6 + ((y - 114) / 32) * 0.5); // (the pair's spread)
      tube(M, white, P.map(([y, r]) => [r, y, s * half(y)]), M.far ? 0.9 : P.map(([y]) => (y < 20 ? 0.85 : 0.6)), { segs: M.far ? 3 : M.near ? 6 : 4 });
    }
    // the cross struts between the pair (every ~25 m) and the ties to the core
    if (!M.far) for (const [y, r] of prof.filter((_, i) => i % 2 === 1)) tube(M, white, [[r, y, -1.4], [r, y, 1.4]], 0.3, { segs: 3 });
    if (M.near) for (const [y, r] of [[30, 12], [80, 5.9], [126, 5.4]]) tube(M, white, [[r, y, 0], [1.6, y, 0]], 0.3, { segs: 3 });
  }));
  // the core with the elevator shafts, the gold cabs on it
  prism(M, core, 6, 1.6, 0, 146, { r1: 1.6 });
  if (!M.far) for (const [a, y] of [[0, 64], [120, 104], [240, 38]]) M.with(() => { M.rotateY(a); box(M, gold, 1.4, y, -1.1, 3.0, y + 3.2, 1.1); });
  // the Skyline Level ring at 30 m
  lathe(M, white, [[11.0, 29.2], [13.4, 30.2], [13.4, 31.4], [11.2, 32.0]], { segs: M.seg(24, 8) });
  // ---- the top house: underside, the glass band, the deck lip, the halo, the roof, the spire
  const ns = M.seg(32, 10);
  lathe(M, white, [[9, 145], [12.5, 147.2], [15.6, 149.4], [16.8, 150.6]], { segs: ns });
  lathe(M, M.far ? glassFar : glass, [[16.8, 150.6], [17.2, 156.8]], { segs: ns, uvU: 106 });
  lathe(M, white, [[17.2, 156.8], [18.6, 157.1], [18.6, 157.7], [17.4, 158.0]], { segs: ns });
  lathe(M, M.far ? glassFar : glass, [[17.4, 158.0], [17.2, 159.0]], { segs: ns, uvU: 106 });
  lathe(M, gold, [[17.2, 159.0], [21.3, 159.3], [21.3, 160.1], [17.5, 160.6]], { segs: ns });   // the halo
  lathe(M, white, [[17.5, 160.6], [13, 161.6], [8.5, 162.8], [5, 163.8], [3.6, 165]], { segs: ns });
  prism(M, white, M.seg(10, 6), 3.6, 165, 167.5, { r1: 2.2, smooth: true, top: white });
  prism(M, white, M.seg(8, 4), 0.9, 167.5, 184, { r1: 0.12, smooth: true });
  // ---- collision: the legs' feet, the core, the top house (its roof walkable)
  M.colPrism(ngon(6, 2.2), -2, 146, { topKind: 'roof' });
  M.colPrism(ngon(12, 17.5), 146, 160.6, { topKind: 'roof' });
  for (let k = 0; k < 3; k++) M.with(() => { M.rotateY(k * 120 + 30); M.colBox(15.5, -2, -2.5, 19.5, 12, 2.5, { topKind: 'roof' }); });
  M.footprint(ngon(24, 18.85));
  M.solid(ngon(12, 18.5));
  M.proxy(ngon(8, 6), 146, { roofed: false });
  M.spot('star', [0, 165.2, 0]);
  M.spot('view', [0, 1.7, 60]);
}
