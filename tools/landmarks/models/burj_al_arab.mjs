// Burj Al Arab, Dubai (1999, Tom Wright): the sail. A V of two wings of rooms meeting at the curved spine, the
// open side between the wing tips spanned by the great white fabric wall bulging like a filled spinnaker; the wings
// draw in towards the spine as they rise, so the whole is a sail 200 m tall; white steel exoskeleton trusses on the
// wings' faces; the helipad disc and the Al Muntaha restaurant wing cantilevered near the top; the mast to 321 m;
// on its own island. Plan from OSM (way 12700546: the spine corner at the model's (-52, 36), the wing tips at
// (49, 36) and (18, -36), the fabric between them; bearing 60).
import { box, prism, lathe, polyFill, extrude, ngon, rect } from '../lib/shapes.mjs';
import { beamQuad } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'burj_al_arab', name: 'Burj Al Arab', wikidata: 'Q207702',
  lat: 25.141435, lon: 55.18537, bearing: 60, heightM: 321,
  osm: ['way/12700546'], refRadius: 150,
  lodM: { near: 70, mid: 180, far: 420 },
  budget: { near: 2800, mid: 1200, far: 500 },
  aoDist: 14,
  maxEdge: { near: 40, mid: 80 },
  fit: { maxShiftM: 4, maxTurnDeg: 4 },
};

const WHITE = hex('#f3f3ef'), STEEL = hex('#e4e6e6'), GLASS = hex('#6c8897'), SAND = hex('#d4c7a6');
const OSM = [[-52.4,35.6],[49,35.5],[51.4,26.3],[52.3,16.8],[51.6,7.3],[49.3,-1.9],[45.5,-10.6],[40.3,-18.5],[33.9,-25.4],[26.3,-31.2],[18,-35.6]]; // (OSM way 12700546)
const A = [-52.4, 35.6], B = [49, 35.5], C = [18, -35.6], TOP = 200;
const sail = (y) => Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, y) / (TOP + 6), 2.3)));
// the fabric's bulge: the arc from B to C bows out by `bow` of the chord
const fabricPts = (s, n) => { const b = [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s], c = [A[0] + (C[0] - A[0]) * s, A[1] + (C[1] - A[1]) * s]; const mx = (b[0] + c[0]) / 2, mz = (b[1] + c[1]) / 2; const dx = mx - A[0], dz = mz - A[1], l = Math.hypot(dx, dz) || 1; const out = []; for (let k = 0; k <= n; k++) { const t = k / n, bow = 0.16 * Math.sin(Math.PI * t) * Math.hypot(c[0] - b[0], c[1] - b[1]); out.push([b[0] + (c[0] - b[0]) * t + (dx / l) * bow, b[1] + (c[1] - b[1]) * t + (dz / l) * bow]); } return out; };

export function build(M) {
  M.tex('wing', () => { const c = new Canvas(16, 32, mix(GLASS, WHITE, 0.45)); for (let y = 0; y < 32; y += 4) c.rect(0, y, 16, 1, WHITE); for (let x = 0; x < 16; x += 8) c.rect(x, 0, 1, 32, STEEL); c.fmt = 'ci4'; return c; });
  M.tex('fabric', () => { const c = new Canvas(16, 32, WHITE); c.map((x, y, col) => (y % 16 === 0 ? scale(col, 0.88) : x % 8 === 0 ? scale(col, 0.95) : null)); c.fmt = 'ci4'; return c; });
  M.tex('truss', () => { const c = new Canvas(32, 32, STEEL); c.cut(() => true); const bar = (a, b, d, e, w) => c.line(a, b, d, e, w, STEEL); bar(0, 1, 32, 1, 3); bar(1, 0, 1, 32, 3); bar(0, 0, 32, 32, 2.5); bar(32, 0, 0, 32, 2.5); c.fmt = 'ci4'; return c; });
  const wing = M.mat('wing', { tex: 'wing', texM: [6, 13] });
  const fabric = M.mat('fabric', { tex: 'fabric', texM: [8, 16] });
  const truss = M.mat('truss', { tex: 'truss', texM: [14, 14], layer: 'alpha', cull: false });
  const white = M.mat('white', { color: WHITE });
  const sand = M.mat('sand', { color: SAND });
  const ys = M.near ? [0, 30, 60, 90, 120, 145, 165, 182, 194, TOP] : M.mid ? [0, 60, 120, 165, 190, TOP] : [0, 100, 170, TOP];
  const nF = M.near ? 8 : M.mid ? 5 : 3;
  // (a quad turned to face away from the plan's centre line)
  const CEN = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  const quadOut = (mat, a, b, c, d) => { const n = [(b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), 0, (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0])]; const mx = (a[0] + b[0] + c[0] + d[0]) / 4 - CEN[0], mz = (a[2] + b[2] + c[2] + d[2]) / 4 - CEN[1]; if (n[0] * mx + n[2] * mz < 0) M.quad(mat, b, a, d, c); else M.quad(mat, a, b, c, d); };
  const P = (s, base) => [A[0] + (base[0] - A[0]) * s, A[1] + (base[1] - A[1]) * s];
  for (let k = 0; k + 1 < ys.length; k++) {
    const y0 = ys[k], y1 = ys[k + 1], s0 = sail(y0), s1 = sail(y1);
    // the wings' outer faces (A -> B is the one, C -> A the other), the exoskeleton a little outside them
    const face = (mat, p0a, p0b, p1a, p1b, off = 0) => quadOut(mat, [p0a[0], y0, p0a[1] + off], [p0b[0], y0, p0b[1] + off], [p1b[0], y1, p1b[1] + off], [p1a[0], y1, p1a[1] + off]);
    face(wing, P(s0, A), P(s0, B), P(s1, A), P(s1, B));
    face(wing, P(s0, C), P(s0, A), P(s1, C), P(s1, A));
    if (!M.far) { face(truss, P(s0, A), P(s0, B), P(s1, A), P(s1, B), 1.6); M.with(() => { const d = [C[0] - A[0], C[1] - A[1]], l = Math.hypot(...d), nx = -d[1] / l, nz = d[0] / l; M.translate(-nx * 1.6, 0, -nz * 1.6); face(truss, P(s0, C), P(s0, A), P(s1, C), P(s1, A)); }); }
    // the fabric between the tips (bulging)
    const f0 = fabricPts(s0, nF), f1 = fabricPts(s1, nF);
    for (let i = 0; i < nF; i++) quadOut(fabric, [f0[i][0], y0, f0[i][1]], [f0[i + 1][0], y0, f0[i + 1][1]], [f1[i + 1][0], y1, f1[i + 1][1]], [f1[i][0], y1, f1[i][1]]);
  }
  // the top: the spine's crown rising to the mast; the helipad disc and the restaurant wing near the top
  const top = P(sail(TOP), B);
  M.with(() => {
    M.translate(A[0] + 6, 0, A[1] - 6);
    prism(M, white, 6, 4.2, 150, TOP + 6, { r1: 3 });
    prism(M, white, M.near ? 8 : 4, 2.2, TOP + 6, 321, { r1: 0.25 });
    if (!M.far) for (const y of [240, 270, 300]) prism(M, white, 6, 2.6 - (y - 240) * 0.02, y, y + 1.2, { top: white, bottom: white });
  });
  M.with(() => { M.translate(A[0] + 26, 0, A[1] + 14); lathe(M, white, [[0.5, 205], [12, 209.5], [12, 210.3], [0.1, 210.4]], { segs: M.near ? 18 : 10 }); beamQuad(M, white, [-14, 196, -10], [0, 209.5, 0], 1.2); });
  M.with(() => { M.translate(A[0] + 20, 0, A[1] - 24); box(M, wing, -10, 196, -4, 16, 204, 4, {}); beamQuad(M, white, [-10, 190, 0], [8, 196, 0], 1); });
  void top;
  // ---- the island podium (the OSM outline), its sand edge
  const pod = signedArea(OSM) < 0 ? OSM : OSM.slice().reverse();
  extrude(M, sand, pod, -2, 4, { top: sand });
  M.colPrism(pod, -2, 4, { topKind: 'floor' });
  M.colPrism([[A[0], A[1]], [B[0], B[1]], [C[0], C[1]]].map((p) => [A[0] + (p[0] - A[0]) * 0.9, A[1] + (p[1] - A[1]) * 0.9]).reverse(), 4, 60, { topKind: 'roof' });

  // ---- placement
  M.footprint(pod);
  M.solid(pod);
  M.proxy(pod, 4); M.proxy([A, B, C].map((p) => [A[0] + (p[0] - A[0]) * 0.8, A[1] + (p[1] - A[1]) * 0.8]).reverse(), 200, { roofed: false });
  M.spot('view', [120, 1.7, -60]);
  void polyFill; void ngon; void rect; void mix;
}
