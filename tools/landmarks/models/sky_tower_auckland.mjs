// Sky Tower, Auckland (1997, Gordon Moller): a 328 m concrete tower -- the 12 m shaft on eight splayed legs at its
// foot, the pod of the main observation level, restaurant and Sky Deck (186-220 m) with its glazed bands, and the
// steel mast in tapering stages with the antenna rings to 328 m. Base: OSM relation 19745928.
import { prism, lathe, ngon, around } from '../lib/shapes.mjs';
import { tube } from '../lib/loft.mjs';
import { Canvas, hex, mix } from '../lib/tex.mjs';

export const SPEC = {
  id: 'sky_tower_auckland', name: 'Sky Tower', wikidata: 'Q722125',
  lat: -36.848466, lon: 174.762185, bearing: 0, heightM: 328,
  osm: ['relation/19745928'], refRadius: 80, unitsPerM: 32,
  lodM: { near: 70, mid: 260, far: 650 },
};
const CONC = hex('#d8d6d0'), GLASS = hex('#3f5868'), STEEL = hex('#b8bcc0');

export function build(M) {
  M.tex('glass', () => { const c = new Canvas(32, 16, GLASS); c.map((x, y) => mix(GLASS, hex('#9ab4c6'), 0.5 * (1 - y / 16))); for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 1, 16, CONC); c.fmt = 'ci4'; return c; });
  const conc = M.mat('conc', { color: CONC });
  const glass = M.far ? M.mat('glass_far', { color: GLASS }) : M.mat('glass', { tex: 'glass', texM: [5, 4], cmt: 2 });
  const steel = M.mat('steel', { color: STEEL });
  const ns = M.seg(24, 8);
  // the eight legs splaying from the shaft to the ground, the shaft
  around(8, (a) => M.with(() => { M.rotateY(a); tube(M, conc, [[18, -2, 0], [12, 20, 0], [6.2, 46, 0]], [1.6, 1.3, 1.0], { segs: M.seg(6, 4) }); }));
  lathe(M, conc, [[6.4, -2], [6.0, 186]], { segs: M.seg(16, 8) });
  // the pod: the underside, the observation and restaurant glass bands, the Sky Deck
  lathe(M, conc, [[6, 182], [11, 186], [15, 189]], { segs: ns });
  lathe(M, glass, [[15, 189], [15.6, 196]], { segs: ns, uvU: 95 });
  lathe(M, conc, [[15.6, 196], [16, 197.5], [15.4, 199]], { segs: ns });
  lathe(M, glass, [[15.4, 199], [15, 206]], { segs: ns, uvU: 95 });
  lathe(M, conc, [[15, 206], [12, 209], [9, 211]], { segs: ns });
  lathe(M, glass, [[9, 211], [8.6, 219]], { segs: ns, uvU: 55 });
  lathe(M, conc, [[8.6, 219], [6, 221], [3.4, 222]], { segs: ns });
  // the mast in stages
  prism(M, steel, M.seg(10, 6), 3.4, 222, 260, { r1: 2.6, smooth: true });
  prism(M, steel, M.seg(8, 4), 2.2, 260, 300, { r1: 1.4, smooth: true });
  prism(M, steel, M.seg(6, 4), 1.0, 300, 328, { r1: 0.2, smooth: true });
  if (!M.far) for (const y of [240, 272, 290, 310]) prism(M, steel, M.seg(10, 6), 3.6 - (y - 240) * 0.03, y, y + 1.6, { top: steel, bottom: steel });
  M.colPrism(ngon(8, 6.4), -2, 186, { topKind: 'roof' });
  M.colPrism(ngon(12, 15.4), 186, 206, { topKind: 'roof' });
  M.footprint(ngon(16, 19.5));
  M.solid(ngon(12, 18.5));
  M.proxy(ngon(8, 6.4), 222, { roofed: false });
  M.spot('view', [0, 1.7, 70]);
}
