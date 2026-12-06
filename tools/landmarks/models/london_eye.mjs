// The London Eye (2000): a 120 m cantilevered observation wheel on the South Bank, 135 m high. The white rim (a
// triangular truss), 64 spoke cables to the hub at 69 m, 32 egg-shaped glass capsules on the outside of the rim,
// the A-frame legs leaning from the bank, the backstay cables, the boarding pier over the river. Model frame: the
// wheel's plane along x (compass 7.3 deg, the river's line), the hub above the origin; +z points out over the river.
// OSM way 204068874 (the wheel's line on the ground, 134 x 8.5 m).
import { box, prism, lathe, beam, rect, ngon } from '../lib/shapes.mjs';
import { rotateX } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'london_eye', name: 'London Eye', wikidata: 'Q160659',
  lat: 51.503342, lon: -0.119677, bearing: -82.7, heightM: 135,
  osm: ['way/204068874'], refRadius: 90,
  lodM: { near: 60, mid: 170, far: 400 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  flatten: false,
  budget: { near: 4400, mid: 2200 }, // (32 capsules, 64 spokes)
};

const STEEL = hex('#eeeeec'), CABLE = hex('#bfc3c6'), GLASS = hex('#a9c4d0'), FRAME = hex('#d9dcdc');

export function build(M) {
  const steel = M.mat('steel', { color: STEEL });
  const cable = M.mat('cable', { color: CABLE });
  const glass = M.mat('glass', { color: GLASS });
  const frame = M.mat('frame', { color: FRAME });
  const HY = 69, R = 60, N = M.near ? 32 : M.mid ? 24 : 16;
  const P = (a, r, z = 0) => [Math.cos(a) * r, HY + Math.sin(a) * r, z];
  // the rim: two chords of the triangular truss (front and back) and the bracing
  for (let k = 0; k < N; k++) {
    const a = (k / N) * Math.PI * 2, b = ((k + 1) / N) * Math.PI * 2;
    for (const z of [-1.6, 1.6]) beam(M, steel, P(a, R, z), P(b, R, z), 0.45, 0.45, { up: [0, 0, 1] });
    if (!M.far) beam(M, steel, P(a, R - 2.4, 0), P(b, R - 2.4, 0), 0.35, 0.35, { up: [0, 0, 1] });
    if (M.near && k % 2 === 0) { beam(M, steel, P(a, R, 1.6), P(b, R - 2.4, 0), 0.15, 0.15); beam(M, steel, P(a, R, -1.6), P(b, R - 2.4, 0), 0.15, 0.15); }
  }
  // the spokes: thin cables from the hub to the rim (64, fewer far away)
  const NS = M.near ? 64 : M.mid ? 32 : 16;
  for (let k = 0; k < NS; k++) { const a = (k / NS) * Math.PI * 2, z = k % 2 ? 4 : -4; beam(M, cable, [0, HY, z], P(a, R - 2.4, z * 0.4), 0.07, 0.07, {}); }
  // the hub and spindle
  M.with(() => { M.translate(0, HY, 0); lathe(M, steel, [[0.01, -6], [2.2, -5.4], [2.6, 0], [2.2, 5.4], [0.01, 6]].map(([r, y]) => [r, y]), { segs: 8 }); });
  beam(M, steel, [0, HY, -7], [0, HY, 7], 1.1, 1.1, {});
  // the 32 capsules on the rim's outside: an ellipsoid of glass with a frame ring
  const NC = M.far ? 16 : 32;
  for (let k = 0; k < NC; k++) {
    const a = (k / NC) * Math.PI * 2, c = P(a, R + 3.2, 0);
    M.with(() => {
      M.translate(c[0], c[1] - 1.6, 0);
      if (M.far) { box(M, glass, -1.8, 0, -4, 1.8, 3.2, 4); return; }
      // (the egg lies across the wheel: its axis along z, 8 m long, 4 m wide)
      M.translate(0, 1.6, 0); rotateX(M, 90);
      lathe(M, glass, M.near ? [[0.01, -4], [1.4, -3.2], [1.9, 0], [1.4, 3.2], [0.01, 4]] : [[0.01, -4], [1.8, -2], [1.8, 2], [0.01, 4]], { segs: M.near ? 7 : 5 });
      if (M.near) prism(M, frame, 8, 1.95, -0.1, 0.1, { smooth: true });
    });
  }
  // the A-frame legs from the bank (+z side: the land behind), the backstays, the boarding pier
  for (const s of [1, -1]) beam(M, steel, [s * 9, 0, 38], [s * 1.2, HY, 4.5], 1.5, 1.1, {});
  if (!M.far) for (const s of [1, -1]) beam(M, cable, [s * 20, 0, 60], [s * 1.2, HY + 2, 5], 0.15, 0.15, {});
  box(M, frame, -40, -2, -6, 40, 1.5, 6, { skip: { bottom: true } });
  M.colBox(-40, -2, -6, 40, 1.5, 6, { topKind: 'floor' });
  for (const s of [1, -1]) M.colBox(s * 9 - 1.5, -1, 36.5, s * 9 + 1.5, 12, 39.5, { topKind: 'roof' });
  M.footprint(rect(-67, -4.3, 67, 4.3));
  M.solid(rect(-40, -6, 40, 6)); M.solid(rect(-12, 35, 12, 41));
  M.proxy(rect(-40, -6, 40, 6), 1.5, { roofed: false });
  M.spot('view', [0, 1.7, 150]);
  void ngon; void scale; void Canvas;
}
