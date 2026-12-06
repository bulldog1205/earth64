// Shanghai Tower (2015, Gensler): 632 m, the second tallest building in the world. The outer glass skin: a rounded
// triangle in plan (83 m at the base, 42 m at the top) twisting 120 degrees as it rises and tapering, with the
// V-shaped notch at one corner spiralling up the tower; nine zones marked by the bright bands of the refuge floors;
// the crown where the skin rises past the roof (583 m) on one side to 632 m. Plan and twist from OSM (way 165792123
// at the base; the 495-587 m parts higher up).
import { lathe, polyFill, extrude, ngon } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'shanghai_tower', name: 'Shanghai Tower', wikidata: 'Q1045838',
  lat: 31.235619, lon: 121.501267, bearing: 0, heightM: 632,
  osm: ['way/165792123', 'way/376023554'], refRadius: 150,
  posPerM: 32,
  lodM: { near: 80, mid: 220, far: 600 },
  budget: { near: 3000, mid: 1200, far: 500 },
  aoDist: 16,
  maxEdge: { near: 60, mid: 120 },
  fit: { maxShiftM: 4, maxTurnDeg: 4 },
};

const GLASS = hex('#a9bac6'), GLASS_D = hex('#5e7280'), FRAME = hex('#d1d6da');
const OSM = [[-51.4,13.2],[-44.3,30.2],[-37.6,32.6],[-40.1,39.8],[-28.1,44.1],[-10.6,47.5],[5.4,47.4],[12.5,46.4],[32,41.5],[45.5,35],[49.3,30.3],[51.3,24.3],[49.5,14.5],[29,-22.7],[12.4,-43.4],[6.1,-47.6],[-0.5,-45.6],[-7.9,-40.3],[-21,-29.5],[-38.9,-8.7]]; // (OSM way 165792123)
const TOP = 583, CROWN = 632;
const R = (y) => 54 * (1 - 0.5 * Math.pow(Math.max(0, y) / TOP, 1.15));      // the corner radius
const TW = (y) => 7 - (120 * y) / CROWN;                         // the twist: the first corner's direction (deg)
// the plan in polar form: a rounded triangle (corners at TW + k 120), the notch at corner 0
function rPlan(phi, y) {
  const d = (((phi - TW(y)) % 360) + 360) % 360, a = 0.2;
  let r = (R(y) * (1 - a)) / (1 - a * Math.cos((3 * d * Math.PI) / 180));
  const dn = Math.min(Math.abs(d), Math.abs(360 - d));
  if (dn < 7) r *= 1 - 0.11 * (1 - dn / 7);
  return r;
}

export function build(M) {
  M.tex('skin', () => {
    // the curtain wall: floor lines every 4.2 m, a refuge-floor band (bright, 1 per zone: here the texture spans 64 m)
    const c = new Canvas(16, 64, GLASS);
    c.map((x, y) => mix(GLASS, hex('#d0dbe3'), 0.25 + 0.25 * Math.sin((y / 64) * Math.PI)));
    for (let y = 0; y < 64; y += 4) c.rect(0, y, 16, 1, mix(GLASS, GLASS_D, 0.3));
    c.rect(0, 58, 16, 5, FRAME).rect(0, 63, 16, 1, GLASS_D);
    c.fmt = 'ci4'; return c;
  });
  const skin = M.mat('skin', { tex: 'skin', texM: [6, 64.8] });
  const frame = M.mat('frame', { color: FRAME });
  const dark = M.mat('dark', { color: GLASS_D });
  const N = M.near ? 36 : M.mid ? 21 : 12;
  const ys = []; const nY = M.near ? 22 : M.mid ? 11 : 6;
  for (let k = 0; k <= nY; k++) ys.push(-1 + ((TOP + 1) * k) / nY);
  // the crown's top edge: the skin rises on the side opposite the notch up to 632 m
  const crownY = (phi) => { const d = (((phi - TW(TOP) - 180) % 360) + 360) % 360; const dd = Math.min(d, 360 - d); return TOP + (CROWN - TOP) * Math.max(0, 1 - dd / 150); };
  // ---- the skin: rings (angle samples follow the twist), quads between, the crown band on top
  const ring = (y, top = false) => Array.from({ length: N }, (_, i) => { const phi = TW(Math.min(y, TOP)) + (360 * i) / N; const r = rPlan(phi, Math.min(y, TOP)) * (top ? 0.985 : 1); const yy = top ? crownY(phi) : y; return [Math.sin((phi * Math.PI) / 180) * r, yy, -Math.cos((phi * Math.PI) / 180) * r]; });
  const rings = ys.map((y) => ring(y));
  rings.push(ring(TOP, true));
  for (let j = 0; j + 1 < rings.length; j++) {
    const A = rings[j], B = rings[j + 1];
    let u = 0;
    for (let i = 0; i < N; i++) {
      const a0 = A[i], a1 = A[(i + 1) % N], b0 = B[i], b1 = B[(i + 1) % N];
      const l = Math.hypot(a1[0] - a0[0], a1[2] - a0[2]);
      // (clockwise samples from above: the quad a1 a0 b0 b1 faces out)
      M.quad(j === rings.length - 2 ? frame : skin, a1, a0, b0, b1, { uv: [[u + l, 632 - a1[1]], [u, 632 - a0[1]], [u, 632 - b0[1]], [u + l, 632 - b1[1]]] });
      u += l;
    }
  }
  // the roof inside the crown (dark), the inner face of the crown skin
  const roofR = ring(TOP).map(([x, , z]) => [x * 0.97, z * 0.97]);
  polyFill(M, dark, signedArea(roofR) < 0 ? roofR : roofR.slice().reverse(), TOP);
  if (!M.far) { const top = rings[rings.length - 1], low = rings[rings.length - 2]; for (let i = 0; i < N; i++) { const a0 = low[i], a1 = low[(i + 1) % N], b0 = top[i], b1 = top[(i + 1) % N]; M.quad(dark, a0, a1, b1, b0); } }
  // ---- the podium (the base outline, 2 storeys), its collision
  const pod = signedArea(OSM) < 0 ? OSM : OSM.slice().reverse();
  extrude(M, dark, pod, -1, 9, { top: frame });
  M.colPrism(pod, -1, 9, { topKind: 'roof' });
  M.colPrism(ngon(12, 36), 9, 60, { topKind: 'roof' });

  // ---- placement
  M.footprint(pod);
  M.solid(pod);
  M.proxy(pod, 9); M.proxy(ngon(12, 38), 583);
  M.spot('view', [0, 1.7, 200]);
  void lathe; void scale;
}
