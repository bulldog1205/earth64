// Cathedral of Brasilia (1970, Oscar Niemeyer): a hyperboloid crown of sixteen white concrete columns, each a
// boomerang-shaped rib rising from the ring (60 m across) to bend outward at the top (40 m), the glass between them
// (blue, green and white stained glass), the reflecting pool round it, the free-standing bell tower (20 m) and the
// four bronze evangelists at the entrance ramp. Base ring: OSM way 66379902 (57.5 m).
import { prism, polyFill, ngon, box, around } from '../lib/shapes.mjs';
import { tube } from '../lib/loft.mjs';
import { Canvas, hex, mix } from '../lib/tex.mjs';

export const SPEC = {
  id: 'brasilia_cathedral', name: 'Cathedral of Brasilia', wikidata: 'Q201720',
  lat: -15.798345, lon: -47.875547, bearing: 0, heightM: 40,
  osm: ['way/66379902'], refRadius: 80,
  lodM: { near: 55, mid: 160, far: 320 },
};
const WHITE = hex('#f2f1ec'), GLASS = hex('#5f8fb0'), WATER = hex('#5a7f92');

export function build(M) {
  M.tex('glass', () => { const c = new Canvas(16, 32, GLASS); c.map((x, y) => mix(hex('#4a7ea8'), hex('#9cc6d6'), ((x * 3 + y * 5) % 13) / 13)); for (let k = 0; k < 4; k++) c.rect(0, k * 8, 16, 0.6, WHITE); c.fmt = 'ci4'; return c; });
  const white = M.mat('white', { color: WHITE });
  const glass = M.far ? M.mat('glass_far', { color: GLASS }) : M.mat('glass', { tex: 'glass', texM: [4, 8] });
  const water = M.mat('pool', { color: WATER });
  // a column's centre line (radius, height): leaning in from the ring to the waist, then bending out to the crown
  const prof = [[28.7, 0], [22, 6], [14, 14], [9, 22], [7.2, 28], [8.2, 33], [11, 37], [13, 40]];
  const P = M.far ? prof.filter((_, i) => i % 2 === 0 || i === prof.length - 1) : prof;
  const n = 16;
  around(n, (a) => M.with(() => { M.rotateY(a); tube(M, white, P.map(([r, y]) => [r, y, 0]), P.map(([, y]) => (y < 20 ? 1.4 : 0.9)), { segs: M.far ? 3 : 5 }); }));
  // the glass between the columns (a surface of revolution through the same profile, set a little inside)
  M.with(() => { const g = prof.slice(0, 6).map(([r, y]) => [r - 0.6, y]); for (let k = 0; k + 1 < g.length; k++) { const [r0, y0] = g[k], [r1, y1] = g[k + 1]; prism(M, glass, M.seg(32, 16), r0, y0, y1, { r1, smooth: true }); } });
  // the roof ring at the waist (a glazed disc), the reflecting pool, the bell tower
  polyFill(M, M.mat('roof', { color: mix(WHITE, GLASS, 0.4) }), ngon(16, 6.6), 28);
  polyFill(M, water, ngon(M.seg(32, 12), 42), 0.05, { holes: [ngon(M.seg(32, 12), 30).reverse()] });
  M.with(() => { M.translate(-48, 0, 6); box(M, white, -0.5, 0, -2.5, 0.5, 20, 2.5); box(M, white, -0.5, 16, -4, 0.5, 19, 4); box(M, M.mat('bell', { color: hex('#6b5a3a') }), -0.6, 16.6, -0.6, 0.6, 18.4, 0.6); });
  M.colPrism(ngon(16, 28.7), -1, 6, { topKind: 'roof' });
  M.footprint(ngon(24, 28.7));
  M.solid(ngon(16, 30));
  M.proxy(ngon(16, 25), 14, { roofed: false });
  M.spot('view', [0, 1.7, 60]);
}
