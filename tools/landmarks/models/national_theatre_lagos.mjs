// National Arts Theatre, Lagos (1976): a round building shaped like a general's cap -- the drum ringed by a deep
// projecting brim, the roof of folded, pointed plates rising to a crown at 31 m -- with its entrance ramps. The site
// ring is OSM way 217574079 (the ramps' arms included); the drum (~100 m) stands at its middle.
import { lathe, prism, box, ngon, around } from '../lib/shapes.mjs';
import { loft } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'national_theatre_lagos', name: 'National Theatre, Lagos', wikidata: 'Q6970499',
  lat: 6.476466, lon: 3.369483, bearing: 0, heightM: 31,
  osm: ['way/217574079'], refRadius: 120, fit: { enabled: false },
  lodM: { near: 70, mid: 200, far: 400 },
};
const WALL = hex('#d9d4c8'), ROOF = hex('#a8a9a2'), DARK = hex('#3b3d3a'), BRIM = hex('#c9c6bc');

export function build(M) {
  M.tex('wall', () => { const c = new Canvas(32, 16, WALL); for (let k = 0; k < 4; k++) c.rect(k * 8 + 2, 3, 4, 10, mix(DARK, WALL, 0.25)); c.fmt = 'ci4'; return c; });
  const wall = M.far ? M.mat('wall_far', { color: WALL }) : M.mat('wall', { tex: 'wall', texM: [8, 8], cmt: 2 });
  const roof = M.mat('roof', { color: ROOF });
  const brim = M.mat('brim', { color: BRIM });
  const ns = M.near ? 48 : M.mid ? 32 : 16;
  // the drum (r 46) to 14 m, the brim (out to 54 m) at 14-16 m
  lathe(M, wall, [[46, -2], [46, 14]], { segs: ns, uvU: 290 });
  lathe(M, brim, [[46, 14], [54, 14.6], [54, 16], [44, 16.4]], { segs: ns });
  // the folded cap roof: a cone whose radius alternates (16 pleats) rising to the crown
  const pleat = (a) => 1 + 0.09 * Math.cos(a * 16);
  loft(M, roof, [[44, 16.4], [36, 21], [26, 25.5], [15, 28.6], [6, 30.4], [0.6, 31]].map(([r, y]) => ({ c: [0, y, 0], r: [r, r], rf: pleat })), { segs: M.near ? 64 : M.mid ? 32 : 16 });
  // the four entrance ramps (arms of the site ring)
  around(4, (a) => M.with(() => { M.rotateY(a + 45); box(M, brim, 46, 0, -6, 80, 1.2, 6, { skip: { bottom: true } }); M.quad(brim, [80, 1.2, 6], [80, 1.2, -6], [92, -0.5, -6], [92, -0.5, 6]); M.colBox(46, -1, -6, 80, 1.2, 6, { topKind: 'floor' }); }));
  M.colPrism(ngon(16, 46), -2, 14, { topKind: 'roof' });
  M.footprint(ngon(24, 54));
  M.solid(ngon(16, 47));
  M.proxy(ngon(16, 46), 25);
  M.spot('view', [0, 1.7, 110]);
  void prism; void scale;
}
