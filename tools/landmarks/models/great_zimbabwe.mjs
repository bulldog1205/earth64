// Great Zimbabwe (11th-15th century): the Great Enclosure, the largest ancient structure south of the Sahara -- an
// elliptical dry-stone wall of granite blocks laid without mortar, up to 11 m high and 5 m thick, ~100 x 80 m, the
// chevron (zigzag) frieze along the top of its north-east stretch, the narrow parallel passage inside it, and the
// solid conical tower (10 m) with its smaller companion; the entrances as rounded gaps. Anchor: OSM node 2492683868
// (the site area way 1566895497); the enclosure's wall: OSM way 335665013 (81 x 80 m); placed by its anchor.
import { box, extrude, polyFill, prism, lathe, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'great_zimbabwe', name: 'Great Zimbabwe', wikidata: 'Q209217',
  lat: -20.272983, lon: 30.934349, bearing: 0, heightM: 11,
  osm: ['way/335665013'], refRadius: 120, fit: { enabled: false },
  lodM: { near: 60, mid: 170, far: 340 },
};
const GRANITE = hex('#9c8f7c'), GRANITE_L = hex('#b8ab96'), LICHEN = hex('#7d8060');

export function build(M) {
  // the coursed dry-stone wall: long thin granite blocks, lichen, the chevron band (one texture, v from the top)
  M.tex('wall', () => {
    const c = new Canvas(32, 32, GRANITE), N = noise2(6);
    c.ashlar(2, 6, 0.75, { seed: 8, vary: 0.12 });
    c.map((x, y, col) => mix(col, LICHEN, Math.max(0, N(x / 6, y / 5) - 0.65) * 1.5));
    c.fmt = 'ci8'; return c;
  });
  M.tex('chevron', () => {
    const c = new Canvas(32, 16, GRANITE);
    c.ashlar(2, 6, 0.8, { seed: 3, vary: 0.1 });
    c.shape((x, y) => y > 4 && y < 12 && Math.abs(((x % 8) - 4)) * 1.0 + 4 > y - 4 && Math.abs(((x % 8) - 4)) * 1.0 + 2 < y - 4 + 2, hex('#5f554a'));
    c.fmt = 'ci4'; return c;
  });
  const wall = M.far ? M.mat('wall_far', { color: GRANITE }) : M.mat('wall', { tex: 'wall', texM: [3, 3] });
  const chev = M.mat('chevron', { tex: 'chevron', texM: [4, 2], cmt: 2 });
  const top = M.mat('top', { color: GRANITE_L });
  const grass = M.mat('grass', { color: hex('#8a8a55') });
  // the enclosure: an ellipse (52 x 42 m half axes), walls 5 m thick, height falling from 11 m (north-east) to 6 m
  const n = M.near ? 56 : M.mid ? 32 : 18, RX = 41, RZ = 40;
  const hAt = (a) => 8.5 + 2.5 * Math.cos(a + Math.PI * 0.25);
  const gaps = [[Math.PI * 0.5, 0.06], [Math.PI * 1.1, 0.05], [Math.PI * 1.75, 0.05]]; // (the entrances)
  const inGap = (a) => gaps.some(([g, w]) => Math.abs(Math.atan2(Math.sin(a - g), Math.cos(a - g))) < w);
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    if (inGap(am)) continue;
    const P = (a, f, y) => [Math.cos(a) * RX * f, y, Math.sin(a) * RZ * f];
    const fo = 1, fi = 1 - 5 / 40, h0 = hAt(a0), h1 = hAt(a1), b = 0.06;
    M.quad(wall, P(a1, fo + b, -1), P(a0, fo + b, -1), P(a0, fo, h0), P(a1, fo, h1));          // the outer face (battered)
    M.quad(wall, P(a0, fi - b, -1), P(a1, fi - b, -1), P(a1, fi, h1), P(a0, fi, h0));          // the inner face
    M.quad(top, P(a1, fo, h1), P(a0, fo, h0), P(a0, fi, h0), P(a1, fi, h1));                   // the top
    // the chevron frieze on the high north-east stretch
    if (!M.far && Math.cos(am + Math.PI * 0.25) > 0.55) M.quad(chev, P(a1, fo + 0.005, h1 - 2.2), P(a0, fo + 0.005, h0 - 2.2), P(a0, fo + 0.005, h0 - 0.6), P(a1, fo + 0.005, h1 - 0.6));
    if (M.near) {
      M.colQuad('wall', P(a1, fo, -1), P(a0, fo, -1), P(a0, fo, h0), P(a1, fo, h1));
      M.colQuad('wall', P(a0, fi, -1), P(a1, fi, -1), P(a1, fi, h1), P(a0, fi, h0));
      M.colQuad('floor', P(a1, fo, h1), P(a0, fo, h0), P(a0, fi, h0), P(a1, fi, h1));
    }
  }
  // the parallel passage: a second inner wall along the north-east, 1 m apart
  if (!M.far) for (let k = 0; k < 10; k++) {
    const a0 = -Math.PI * 0.62 + k * 0.09, a1 = a0 + 0.09, f = 0.84, P = (a, ff, y) => [Math.cos(a) * RX * ff, y, Math.sin(a) * RZ * ff];
    M.quad(wall, P(a1, f, -1), P(a0, f, -1), P(a0, f, 6.5), P(a1, f, 6.5));
    M.quad(wall, P(a0, f - 0.05, -1), P(a1, f - 0.05, -1), P(a1, f - 0.05, 6.5), P(a0, f - 0.05, 6.5));
    M.quad(top, P(a1, f, 6.5), P(a0, f, 6.5), P(a0, f - 0.05, 6.5), P(a1, f - 0.05, 6.5));
  }
  // the conical tower (10 m, 5.5 m across at the base) and its small companion, inside the north-east wall
  M.with(() => { M.translate(20, 0, -16); lathe(M, wall, [[2.8, -1], [2.75, 0], [2.4, 5], [1.85, 9.4], [1.3, 10]], { segs: M.seg(14, 6) }); prism(M, top, M.seg(14, 6), 1.3, 10, 10.05, { top: top }); M.colPrism([[2.8, 0], [0, 2.8], [-2.8, 0], [0, -2.8]], -1, 10, { topKind: 'roof' }); });
  M.with(() => { M.translate(25, 0, -12); lathe(M, wall, [[1.2, -1], [1.0, 3.2], [0.7, 4]], { segs: M.seg(10, 5) }); });
  M.footprint(rect(-RX, -RZ, RX, RZ));
  M.solid(rect(-RX, -RZ, RX, RZ));
  M.spot('star', [20, 10.1, -16]);
  M.spot('view', [0, 1.7, 0]);
  void box; void extrude; void scale;
}
