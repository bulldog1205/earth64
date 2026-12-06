// Obelisco de Buenos Aires (1936, Alberto Prebisch): a white obelisk 67.5 m tall in the Plaza de la Republica, where
// Avenida 9 de Julio crosses Corrientes; a 6.8 m square shaft (hollow concrete clad in white stone), a small
// pyramidion with one tiny window under it on each face, the inscriptions on its base, the oval lawn island round it.
// Base: OSM way 1332861812 (7.3 x 6.9 m, its sides along the avenue).
import { box, polyFill, rect, ngon } from '../lib/shapes.mjs';
import { obelisk } from '../lib/tower.mjs';
import { Canvas, hex, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'obelisco_buenos_aires', name: 'Obelisco de Buenos Aires', wikidata: 'Q831389',
  lat: -34.603709, lon: -58.381631, bearing: 0, heightM: 67.5,
  osm: ['way/1332861812'], refRadius: 60,
  lodM: { near: 50, mid: 150, far: 320 },
};
const WHITE = hex('#ece8df'), SHADOW = hex('#c1bcb1');

export function build(M) {
  M.tex('stone', () => { const c = new Canvas(32, 32, WHITE), N = noise2(2); c.map((x, y) => scale(WHITE, 0.95 + 0.07 * N(x / 5, y / 12))); c.ashlar(8, 16, 0.95, { seed: 4, vary: 0.02 }); c.fmt = 'ci8'; return c; });
  // the base's inscriptions: lines of carved letters (strokes, not text) in a sunk panel
  M.tex('inscr', () => { const c = new Canvas(32, 32, WHITE); c.rect(3, 6, 26, 20, scale(WHITE, 0.94)); for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) if ((k * 7 + r * 3) % 5) c.rect(5 + k * 2.1, 9 + r * 4.4, 1.2, 2.4, SHADOW); c.fmt = 'ci4'; return c; });
  const stone = M.far ? M.mat('stone_far', { color: WHITE }) : M.mat('stone', { tex: 'stone', texM: [3.4, 3.4] });
  const inscr = M.mat('inscr', { tex: 'inscr', texM: [6.8, 6.8], cms: 2, cmt: 2 });
  const win = M.mat('window', { color: hex('#33363a') });
  const lawn = M.mat('lawn', { color: hex('#6c9a4a') });
  const kerb = M.mat('kerb', { color: hex('#bdb8ad') });

  // the oval lawn island with its kerb, the shaft, the pyramidion
  const oval = ngon(M.seg(24, 10), 1).map(([x, z]) => [x * 22, z * 13]);
  polyFill(M, lawn, oval, 0.2, { holes: [rect(-3.5, -3.5, 3.5, 3.5).reverse()] });
  if (!M.far) for (let i = 0; i < oval.length; i++) { const a = oval[i], b = oval[(i + 1) % oval.length]; M.quad(kerb, [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0.2, b[1]], [a[0], 0.2, a[1]]); }
  box(M, stone, -3.5, -2, -3.5, 3.5, 0.3, 3.5, { skip: { bottom: true, top: true } });
  obelisk(M, { b0: 3.4, b1: 1.95, y0: 0.3, y1: 63.5, ph: 4, lower: stone, cap: M.mat('cap', { color: SHADOW }) });
  if (!M.far) for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    M.quad(inscr, [-3.0, 0.8, 3.4], [3.0, 0.8, 3.4], [3.0, 6.8, 3.32], [-3.0, 6.8, 3.32]);
    M.quad(win, [-0.4, 61.6, 1.99], [0.4, 61.6, 1.99], [0.4, 62.6, 1.98], [-0.4, 62.6, 1.98]);
  });
  M.colPrism(rect(-3.4, -3.4, 3.4, 3.4), -2, 63.5, { topKind: 'roof' });
  M.colFloor(oval, 0.2, 'floor');
  M.footprint(rect(-3.6, -3.5, 3.6, 3.5));
  M.solid(rect(-3.4, -3.4, 3.4, 3.4));
  M.proxy(rect(-3.4, -3.4, 3.4, 3.4), 67.5);
  M.spot('view', [0, 1.7, 40]);
}
