// Shwedagon Pagoda, Yangon: the 99 m golden stupa on Singuttara hill. Octagonal terraces ringed by small golden
// stupas, the round mouldings, the great bell (anda), the turban band, the inverted alms bowl, the lotus petals, the
// banana bud and the jewelled hti umbrella with its vane and diamond orb; four shrines (tazaung) with tiered
// pyatthat roofs before the stairways at the cardinal points. All gilded. Base from OSM (way 117379705: the
// stair shrines' projections at 73 / 163 / 253 / 343 degrees: bearing -17).
import { box, prism, lathe, polyFill, extrude, ngon, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'shwedagon_pagoda', name: 'Shwedagon Pagoda', wikidata: 'Q207498',
  lat: 16.79834, lon: 96.149606, bearing: -17, heightM: 99.5,
  osm: ['way/117379705'], refRadius: 150,
  lodM: { near: 60, mid: 160, far: 340 },
  budget: { near: 4200, mid: 1800, far: 500 },
  fit: { maxShiftM: 4, maxTurnDeg: 5 },
};

const GOLD = hex('#e3ae34'), GOLD_D = hex('#9a6e1c'), MARBLE = hex('#e7e2d6'), WHITE = hex('#f0ece2'), RED = hex('#a8332a');
const OSM = [[-10.3,56.3],[9,50.5],[10.7,55.8],[21.5,52.5],[19.8,47.2],[41.2,40.7],[57.7,29],[56.3,9.1],[50.7,-9.1],[52.3,-9.6],[49,-20.2],[47.3,-19.7],[41.4,-38.9],[29.2,-55.4],[8.7,-56.2],[-10.4,-50.4],[-11.4,-53.9],[-20.4,-51.1],[-19.5,-48],[-38.6,-42.1],[-56.4,-31.7],[-57.7,-10.6],[-51.9,8.4],[-56.2,9.7],[-53.1,19.9],[-48.8,18.6],[-42.6,38.6],[-30.5,55.4]]; // (OSM way 117379705)
// the stupa's profile above the terraces (radius, height)
const PROF = [[35, 9], [35, 11], [33, 12], [33, 14], [31, 15], [31, 17], [31.5, 22], [30, 30], [26, 37], [20, 42], [15, 45], [15.5, 45.2], [15.5, 47], [13.5, 48], [14, 50], [12, 51], [12.8, 51.5], [13.5, 53], [11, 56], [11.5, 56.4], [10, 60], [9.8, 60.2], [9, 64], [7, 70], [4, 76], [1.8, 80]];
const PROF_MID = [[35, 9], [31, 17], [31.5, 22], [30, 30], [26, 37], [20, 42], [15, 45], [15.5, 47], [12, 51], [13.5, 53], [11, 56], [10, 60], [9, 64], [7, 70], [4, 76], [1.8, 80]];
const PROF_FAR = [[35, 9], [31, 17], [30.5, 28], [24, 39], [15, 45], [12, 51], [11, 56], [9, 64], [4, 76], [1.8, 80]];

export function build(M) {
  M.tex('gold', () => { const c = new Canvas(16, 16, GOLD); const r = rng(3); c.map((x, y, col) => { const v = r(); return v > 0.88 ? mix(col, hex('#fff2c0'), 0.55) : v < 0.12 ? scale(col, 0.82) : null; }); c.map((x, y, col) => (y % 8 === 0 ? scale(col, 0.9) : null)); c.fmt = 'ci4'; return c; });
  M.tex('marble', () => { const c = new Canvas(32, 32, MARBLE); c.ashlar(8, 8, 0.92, { seed: 5, vary: 0.03 }); c.fmt = 'ci4'; return c; });
  const gold = M.mat('gold', { tex: 'gold', texM: [3, 3], lum: 1.2 }); // (gilded: the sun's side reads bright gold, not ochre)
  const goldP = M.mat('goldP', { color: GOLD, lum: 1.2 });
  const marble = M.mat('marble', { tex: 'marble', texM: [4, 4], lum: 1.2 });
  const white = M.mat('white', { color: WHITE });
  const red = M.mat('red', { color: RED });
  const n = M.near ? 28 : M.mid ? 16 : 10;
  // ---- the platform (marble) and the octagonal gold terraces
  polyFill(M, marble, ngon(16, 64), 0);
  extrude(M, marble, ngon(16, 64), -3, 0);
  for (const [r, y0, y1] of [[50, 0, 3], [44, 3, 6], [38, 6, 9]]) { prism(M, gold, 8, r, y0, y1, { a0: 22.5, top: goldP }); M.colPrism(ngon(8, r, 22.5), y0 - (y0 ? 0 : 2), y1, { topKind: 'floor' }); }
  // ---- the stupa: mouldings, the bell, bands, the bowl, lotus, the banana bud
  lathe(M, gold, M.near ? PROF : M.mid ? PROF_MID : PROF_FAR, { segs: n });
  // the hti (umbrella tiers), the vane, the orb
  lathe(M, goldP, M.far ? [[3.5, 80], [0.6, 90], [0.05, 99.5]] : [[3.5, 80], [3.2, 82], [2.5, 84], [1.6, 87], [0.8, 90], [0.4, 90.5], [0.4, 95], [0.8, 96], [0.9, 97], [0.3, 98.5], [0.05, 99.5]], { segs: M.near ? 10 : 6 });
  if (!M.far) for (const y of [81, 83, 85.5, 88]) prism(M, goldP, M.near ? 10 : 6, 4.2 - (y - 81) * 0.35, y, y + 0.3, { r1: 4.4 - (y - 81) * 0.35, top: goldP, bottom: goldP });
  M.colPrism(ngon(12, 31), 9, 30, { topKind: 'roof' });
  // ---- the ring of small stupas on the first terrace, the shrines at the cardinal points
  const ns = M.near ? 32 : M.mid ? 16 : 0;
  for (let k = 0; k < ns; k++) M.with(() => {
    const a = ((k + 0.5) / ns) * Math.PI * 2;
    M.translate(Math.cos(a) * 46.5, 3, Math.sin(a) * 46.5);
    prism(M, goldP, 4, 1.6, 0, 1.2, { a0: 45, top: goldP });
    lathe(M, gold, [[1.2, 1.2], [1.3, 2.2], [0.8, 3.2], [0.08, 5.6]], { segs: M.near ? 6 : 4 });
  });
  for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    M.translate(0, 0, 56);
    // the tazaung: a red-and-gold hall under four receding pyatthat roofs and a spire
    box(M, red, -5, 0, -4, 5, 5, 4, { skip: { bottom: true, top: true } });
    for (let i = 0; i < (M.far ? 2 : 4); i++) prism(M, goldP, 4, (7.4 - i * 1.6) * Math.SQRT2 * 0.72, 5 + i * 2.2, 6.6 + i * 2.2, { a0: 45, r1: (5.4 - i * 1.6) * Math.SQRT2 * 0.72 });
    prism(M, goldP, M.near ? 6 : 4, 1.2, 13.8, 20, { r1: 0.06 });
    M.colBox(-5, 0, -4, 5, 5, 4, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(ngon(16, 58));
  M.proxy(ngon(8, 50, 22.5), 9, { roofed: false }); M.proxy(ngon(12, 31), 80);
  M.spot('star', [0, 9.2, 36]);
  M.spot('view', [0, 1.7, 110]);
  void rect; void white;
}
