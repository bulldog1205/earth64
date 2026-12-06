// Cairo Tower, Gezira island (1961): a 187 m concrete tower whose shaft wears a lattice like a woven reed basket
// (the pharaonic lotus), widening at the top into the lotus crown -- the open-latticed petals round the revolving
// restaurant (160 m) and the observation deck (172 m) -- and the mast; on its low granite base. Base: OSM way
// 767933342.
import { prism, lathe, polyFill, ngon } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'cairo_tower', name: 'Cairo Tower', wikidata: 'Q614684',
  lat: 30.04603, lon: 31.224313, bearing: 0, heightM: 187,
  osm: ['way/767933342'], refRadius: 80,
  lodM: { near: 60, mid: 220, far: 480 },
};
const CONC = hex('#c9b99a'), CONC_D = hex('#8f7f62'), GLASS = hex('#3b4a54');

export function build(M) {
  // the lattice: a diagonal net of concrete ribs over the darker shaft
  M.tex('lattice', () => { const c = new Canvas(32, 32, CONC_D); c.shape((x, y) => Math.abs(((x + y) % 16) - 8) < 1.6 || Math.abs(((x - y + 64) % 16) - 8) < 1.6, CONC); c.fmt = 'ci4'; return c; });
  M.tex('petals', () => { const c = new Canvas(32, 32, CONC); c.cut((x, y) => (Math.abs(((x + y) % 8) - 4) > 1.3 && Math.abs(((x - y + 64) % 8) - 4) > 1.3) && y > 4); c.fmt = 'ci4'; return c; });
  const lat = M.far ? M.mat('conc_far', { color: mix(CONC, CONC_D, 0.4) }) : M.mat('lattice', { tex: 'lattice', texM: [4, 4] });
  const pet = M.mat('petals', { tex: 'petals', texM: [4, 4], layer: 'alpha', cull: false });
  const conc = M.mat('conc', { color: CONC });
  const glass = M.mat('glass', { color: GLASS });
  const ns = M.seg(20, 8);
  // the base, the shaft (14 m), its flare into the crown
  prism(M, conc, M.seg(16, 8), 12, -2, 6, { smooth: true, top: conc });
  lathe(M, lat, [[7.2, 6], [7.0, 80], [6.6, 140], [7.4, 150]], { segs: ns, uvU: 44 });
  lathe(M, conc, [[7.4, 150], [9.5, 156], [10, 157]], { segs: ns });
  lathe(M, glass, [[10, 157], [10, 164]], { segs: ns });
  lathe(M, conc, [[10, 164], [10.6, 165], [10.6, 166], [9.6, 167]], { segs: ns });
  lathe(M, glass, [[9.6, 167], [9.6, 172]], { segs: ns });
  lathe(M, conc, [[9.6, 172], [10.4, 172.5], [8, 174], [4, 175]], { segs: ns });
  // the lotus petals: an open lattice cone flaring round the crown
  if (!M.far) lathe(M, pet, [[7.4, 146], [10.5, 158], [12.6, 172], [13.2, 176]], { segs: ns, uvU: 80 });
  prism(M, conc, M.seg(8, 4), 1.2, 175, 180, { r1: 0.8 });
  prism(M, conc, 4, 0.5, 180, 187, { r1: 0.1 });
  M.colPrism(ngon(8, 12), -2, 6, { topKind: 'floor' });
  M.colPrism(ngon(8, 7.2), 6, 150, { topKind: 'roof' });
  M.footprint(ngon(16, 12));
  M.solid(ngon(12, 12));
  M.proxy(ngon(8, 7.2), 150, { roofed: false });
  M.spot('view', [0, 1.7, 45]);
  void polyFill; void scale;
}
