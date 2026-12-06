// Kenyatta International Convention Centre, Nairobi (1973, Karl Henrik Nostvik): the 28-storey cylindrical tower in
// terracotta-red concrete with its vertical fins and strip windows, crowned by the saucer helipad (the stylised
// African hut roof) at 103-105 m, and beside it the amphitheatre's conical roof like a traditional hut (25 m) on the
// low podium. Tower: OSM ways 123414928 (to 103 m), 1396270912 (the crown); amphitheatre way 123414930; podium way
// 1553682723.
import { prism, lathe, extrude, polyFill, ngon, rect } from '../lib/shapes.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'kicc_nairobi', name: 'Kenyatta International Convention Centre', wikidata: 'Q3272625',
  lat: -1.288727, lon: 36.823051, bearing: 0, heightM: 105,
  osm: ['way/123414928', 'way/1396270912', 'way/123414930'], refRadius: 100,
  lodM: { near: 60, mid: 200, far: 420 },
};
const RED = hex('#a9573d'), RED_D = hex('#6e3626'), GLASS = hex('#2e3438'), CONE = hex('#7a5a46');

export function build(M) {
  M.tex('fins', () => { const c = new Canvas(32, 32, RED); for (let k = 0; k < 4; k++) c.rect(k * 8 + 2, 0, 4, 32, mix(GLASS, RED_D, 0.3)); for (let r = 0; r < 4; r++) c.rect(0, r * 8 + 7, 32, 1, RED_D); c.fmt = 'ci4'; return c; });
  const fins = M.far ? M.mat('red_far', { color: mix(RED, GLASS, 0.3) }) : M.mat('fins', { tex: 'fins', texM: [3, 3.6] });
  const red = M.mat('red', { color: RED });
  const cone = M.mat('cone', { color: CONE });
  const pod = M.mat('podium', { color: scale(RED, 0.9) });
  const ns = M.seg(24, 10);
  // the tower (diameter 23 m) and its crown: the saucer roof and the helipad deck on its stem
  prism(M, fins, ns, 11.5, -2, 100, { smooth: true, uvU: 72 });
  lathe(M, red, [[11.5, 100], [14, 101.2], [16.5, 102.2], [16.5, 103], [11, 103.6], [6, 104.2], [0.1, 105]], { segs: ns });
  // the amphitheatre: a drum and the conical hut roof
  M.with(() => { M.translate(-42.6, 0, 21.4); prism(M, pod, ns, 15, -2, 10, { smooth: true }); lathe(M, cone, [[17, 10], [12, 15], [6, 20.5], [0.1, 25]], { segs: ns }); M.colPrism(ngon(12, 15), -2, 10, { topKind: 'roof' }); });
  // the podium (10 m)
  const pod0 = ccwRing(rect(-30, -40, 40, 10));
  extrude(M, pod, pod0, -2, 9.5, { top: M.mat('podroof', { color: hex('#8c8680') }) });
  M.colPrism(pod0, -2, 9.5, { topKind: 'roof' });
  M.colPrism(ngon(12, 11.5), 9.5, 103, { topKind: 'roof' });
  M.footprint(ngon(24, 11.5));
  M.solid(ngon(16, 11.5));
  M.proxy(ngon(12, 11.5), 103);
  M.spot('view', [0, 1.7, 60]);
  void polyFill;
}
