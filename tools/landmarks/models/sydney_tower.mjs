// Sydney Tower (Centrepoint, 1981): the golden turret -- a nine-level drum of gold-tinted glass 250-270 m up, its
// rim and crown -- on a slender shaft held by a hyperboloid net of 56 steel cables from the podium roof (45 m), and
// the spire to 309 m. Base: OSM way 197801072 (the podium shaft's square).
import { prism, lathe, ngon, box, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix } from '../lib/tex.mjs';

export const SPEC = {
  id: 'sydney_tower', name: 'Sydney Tower', wikidata: 'Q827268',
  lat: -33.870495, lon: 151.208947, bearing: 0, heightM: 309,
  osm: ['way/197801072'], refRadius: 80, unitsPerM: 32,
  fit: { enabled: false }, // (the anchor sits within 1 m of the OSM element; the fit pulled the turret toward the podium's merged outline)
  lodM: { near: 70, mid: 260, far: 650 },
};
const GOLD = hex('#c9a24a'), GOLD_D = hex('#8a6a2a'), STEEL = hex('#c4c6c8'), CONC = hex('#a8a59e');

export function build(M) {
  M.tex('turret', () => { const c = new Canvas(32, 32, GOLD); c.map((x, y) => mix(GOLD_D, GOLD, 0.5 + 0.5 * ((y % 8) / 8))); for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 0.8, 32, GOLD_D); c.fmt = 'ci4'; return c; });
  M.tex('cables', () => { const c = new Canvas(16, 16, STEEL); c.cut((x) => (x % 4) > 0.7); c.fmt = 'ci4'; return c; });
  const turret = M.far ? M.mat('gold_far', { color: GOLD }) : M.mat('turret', { tex: 'turret', texM: [5, 5] });
  const steel = M.mat('steel', { color: STEEL });
  const cables = M.mat('cables', { tex: 'cables', texM: [2.5, 8], layer: 'alpha', cull: false });
  const conc = M.mat('conc', { color: CONC });
  const ns = M.seg(24, 10);
  // the podium block it rises from (to 45 m), the shaft
  box(M, conc, -14.6, -2, -14.5, 14.6, 45, 14.5, { skip: { bottom: true } });
  M.colBox(-14.6, -2, -14.5, 14.6, 45, 14.5, { topKind: 'roof' });
  lathe(M, steel, [[3.6, 45], [3.4, 248]], { segs: M.seg(12, 6) });
  // the cable net: a hyperboloid from the podium roof to the turret's underside
  if (!M.far) lathe(M, cables, [[13, 45], [7.5, 120], [5.2, 170], [6.5, 215], [11, 248]], { segs: ns, uvU: 80 });
  // the turret
  lathe(M, steel, [[3.6, 246], [9, 248], [14, 250]], { segs: ns });
  lathe(M, turret, [[14, 250], [15, 256], [15, 264], [14, 270]], { segs: ns, uvU: 94 });
  lathe(M, steel, [[14, 270], [12, 271.5], [8, 273], [4, 274]], { segs: ns });
  prism(M, steel, M.seg(8, 4), 1.6, 274, 290, { r1: 1.0, smooth: true });
  prism(M, steel, M.seg(6, 4), 1.0, 290, 309, { r1: 0.15, smooth: true });
  M.colPrism(ngon(8, 3.6), 45, 250, { topKind: 'roof' });
  M.footprint(rect(-14.6, -14.5, 14.6, 14.5));
  M.solid(rect(-14.6, -14.5, 14.6, 14.5));
  M.proxy(rect(-14.6, -14.5, 14.6, 14.5), 45);
  M.spot('view', [0, 1.7, 70]);
}
