// El Angel de la Independencia, Mexico City (1910, Antonio Rivas Mercado): a Corinthian column of grey stone on the
// Paseo de la Reforma roundabout, 36 m on its square plinth with the bronze allegories at the corners, the stepped
// round base; on top the gilded Winged Victory holding a laurel crown (6.7 m, 45 m in all). Base: OSM way
// 1420845680 (the 34 m round monument).
import { prism, lathe, box, polyFill, ngon, stairs, rect } from '../lib/shapes.mjs';
import { loft, tube } from '../lib/loft.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'angel_of_independence', name: 'Angel of Independence', wikidata: 'Q928541',
  lat: 19.427002, lon: -99.167668, bearing: 0, heightM: 45,
  osm: ['way/1420845680', 'way/176477230'], refRadius: 60,
  fit: { enabled: false }, // (the anchor sits within 1 m of the OSM element; the fit matched the roundabout plinth to the column's small ring and drifted 16 m)
  lodM: { near: 50, mid: 150, far: 300 },
};
const STONE = hex('#b9b4aa'), GOLD = hex('#d8ad45'), BRONZE = hex('#4d4a3c');

export function build(M) {
  M.tex('stone', () => { const c = new Canvas(32, 32, STONE); c.ashlar(6, 16, 0.86, { seed: 3, vary: 0.05 }).grain(0.05, 2, 2); c.fmt = 'ci8'; return c; });
  const stone = M.far ? M.mat('stone_far', { color: STONE }) : M.mat('stone', { tex: 'stone', texM: [3, 3] });
  const plain = M.mat('plain', { color: scale(STONE, 1.06) });
  const gold = M.mat('gold', { color: GOLD });
  const bronze = M.mat('bronze', { color: BRONZE });
  // the round stepped base (17 m), the square plinth with its four bronze figures, the column, the capital
  lathe(M, stone, [[17, -1], [17, 0.6], [15.5, 0.6], [15.5, 1.2], [14, 1.2], [14, 1.8], [12.5, 1.8], [12.5, 2.4]], { segs: M.seg(32, 12) });
  polyFill(M, plain, ngon(M.seg(32, 12), 12.5), 2.4, { holes: [rect(-5, -5, 5, 5).reverse()] });
  box(M, stone, -5, 2.4, -5, 5, 9.5, 5, { skip: { bottom: true } });
  box(M, plain, -5.6, 9.5, -5.6, 5.6, 10.4, 5.6);
  if (!M.far) for (const [x, z] of [[-6, -6], [6, -6], [6, 6], [-6, 6]]) M.with(() => { M.translate(x, 2.4, z); box(M, stone, -1.6, 0, -1.6, 1.6, 1.6, 1.6); loft(M, bronze, [{ c: [0, 1.6, 0], r: [0.9, 0.7] }, { c: [0, 3.6, 0], r: [0.7, 0.5] }, { c: [0, 4.4, 0], r: [0.35, 0.35] }, { c: [0, 4.9, 0], r: [0.1, 0.1] }], { segs: 6 }); });
  prism(M, stone, M.seg(16, 8), 2.0, 10.4, 41, { r1: 1.7, smooth: true });
  for (const y of [18, 26, 34]) if (!M.far) prism(M, plain, M.seg(16, 8), 2.1 - (y - 10) * 0.01, y, y + 0.5, { smooth: true });
  box(M, plain, -2.4, 41, -2.4, 2.4, 42.3, 2.4);
  // the gilded Victory: the body, the raised right arm with the laurel, the spread wings
  M.with(() => {
    M.translate(0, 42.3, 0);
    loft(M, gold, [{ c: [0, 0, 0], r: [0.9, 0.7] }, { c: [0, 2.2, 0], r: [0.6, 0.45] }, { c: [0, 3.8, 0], r: [0.55, 0.4] }, { c: [0, 4.4, 0.05], r: [0.25, 0.25] }, { c: [0, 4.9, 0.05], r: [0.28, 0.28] }, { c: [0, 5.2, 0], r: [0.05, 0.05] }], { segs: M.seg(8, 5) });
    tube(M, gold, [[-0.5, 3.6, 0], [-0.9, 5.0, 0.2], [-1.0, 6.4, 0.2]], 0.16, { segs: 4 });
    if (!M.far) M.with(() => { M.translate(-1.0, 0, 0.2); lathe(M, gold, [[0.45, 6.4], [0.55, 6.6], [0.45, 6.8]], { segs: 6 }); });
    const wing = M.mat('wings', { color: GOLD, cull: false }); for (const s of [-1, 1]) M.quad(wing, [s * 0.3, 2.8, -0.4], [s * 2.6, 3.2, -1.3], [s * 2.0, 6.6, -1.1], [s * 0.3, 4.4, -0.4]);
  });
  M.colPrism(ngon(16, 12.5), -1, 2.4, { topKind: 'floor' });
  M.colBox(-5, 2.4, -5, 5, 10.4, 5, { topKind: 'floor' });
  M.colPrism(ngon(8, 2), 10.4, 42.3, { topKind: 'roof' });
  M.footprint(ngon(24, 17));
  M.solid(ngon(16, 17));
  M.proxy(rect(-5, -5, 5, 5), 42);
  M.spot('view', [0, 1.7, 40]);
  void stairs;
}
