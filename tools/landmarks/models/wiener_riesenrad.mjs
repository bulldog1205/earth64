// The Wiener Riesenrad, Prater, Vienna (1897): the 64.75 m giant Ferris wheel. A 61 m wheel of two riveted steel
// lattice rims in oxide red, the hub on its axle (34 m) carried by four lattice pylons, spoke cables, the fifteen
// red wooden gondolas with white trim hanging from the rim, the entrance building at the foot. Model frame: the
// wheel's plane along x (compass 7 deg), bearing -83; footprint = OSM way 97979333 (74 x 42 m).
import { box, beam, rect } from '../lib/shapes.mjs';
import { Canvas, hex } from '../lib/tex.mjs';

export const SPEC = {
  id: 'wiener_riesenrad', name: 'Wiener Riesenrad', wikidata: 'Q697578',
  lat: 48.216682, lon: 16.395897, bearing: -83, heightM: 64.75,
  osm: ['way/97979333'], refRadius: 60,
  lodM: { near: 55, mid: 150, far: 320 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const STEEL = hex('#6d2c27'), RED = hex('#b23a2e'), TRIM = hex('#e8dcc5'), BASE = hex('#d9cfb8');

export function build(M) {
  M.tex('cab', () => { const c = new Canvas(16, 16, RED); c.rect(0, 0, 16, 2, TRIM).rect(0, 14, 16, 2, TRIM); for (const x of [2, 6, 10]) c.rect(x, 4, 3, 6, hex('#2f3337')); c.fmt = 'ci4'; return c; });
  const steel = M.mat('steel', { color: STEEL });
  const cable = M.mat('cable', { color: hex('#4a3a36') });
  const cab = M.mat('cab', { tex: 'cab', texM: [6, 3] });
  const base = M.mat('base', { color: BASE });
  const roofM = M.mat('roofM', { color: hex('#5c6b78') });
  const HY = 34, R = 30.5, N = M.near ? 30 : M.mid ? 20 : 15;
  const P = (a, r, z) => [Math.cos(a) * r, HY + Math.sin(a) * r, z];
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2, b = ((k + 1) / N) * Math.PI * 2;
    for (const z of [-3, 3]) { beam(M, steel, P(a, R, z), P(b, R, z), 0.35, 0.35, { up: [0, 0, 1] }); if (!M.far) beam(M, steel, P(a, R - 2.2, z), P(b, R - 2.2, z), 0.2, 0.2, { up: [0, 0, 1] }); }
    if (M.near) for (const z of [-3, 3]) beam(M, steel, P(a, R, z), P(b, R - 2.2, z), 0.1, 0.1);
  }
  const NS = M.near ? 60 : M.mid ? 30 : 12;
  for (let k = 0; k < NS; k++) { const a = (k / NS) * Math.PI * 2, z = k % 2 ? 3 : -3; beam(M, cable, [0, HY, z * 0.6], P(a, R - 2.2, z), 0.05, 0.05); }
  beam(M, steel, [0, HY, -5], [0, HY, 5], 0.8, 0.8);
  // the four lattice pylons (two A-frames) carrying the axle
  for (const z of [-5, 5]) for (const s of [-1, 1]) beam(M, steel, [s * 14, -1, z * 1.8], [0, HY, z], 0.7, 0.45);
  // the fifteen gondolas (5.5 x 2.6 x 2.7 m) hanging under the rim
  for (let k = 0; k < 15; k++) {
    const a = (k / 15) * Math.PI * 2, p = P(a, R, 0);
    M.with(() => { M.translate(p[0], 0, 0); box(M, cab, -1.3, p[1] - 3.4, -2.8, 1.3, p[1] - 0.7, 2.8, {}); if (!M.far) box(M, roofM, -1.5, p[1] - 0.7, -3, 1.5, p[1] - 0.3, 3, {}); });
  }
  // the entrance building at the foot
  box(M, base, -20, -1, 5, 20, 7, 18, { skip: { bottom: true }, top: roofM });
  M.colBox(-20, -1, 5, 20, 7, 18, { topKind: 'roof' });
  for (const z of [-9, 9]) for (const s of [-1, 1]) M.colBox(s * 14 - 1, -1, z - 1, s * 14 + 1, 6, z + 1, { topKind: 'roof' });
  M.footprint(rect(-37, -21, 37, 21));
  M.solid(rect(-20, -12, 20, 18));
  M.proxy(rect(-20, 5, 20, 18), 7);
  M.spot('view', [0, 1.7, 80]);
}
