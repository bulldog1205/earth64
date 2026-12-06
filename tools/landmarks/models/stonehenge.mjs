// Stonehenge, Salisbury Plain (c. 2500 BC): the ruined ring of grey sarsen uprights (33 m across, 4.1 m) with
// their curved lintels, partly fallen (17 of 30 uprights stand, six lintels in place), the inner horseshoe of five
// great trilithons rising to 7.3 m and opening to the north-east on the midsummer-sunrise axis, the smaller
// bluestone circle and horseshoe, the fallen stones and the Altar Stone, the Heel Stone 77 m out on the axis, the
// circular henge bank and ditch (110 m) and the visitors' path. Model frame: +x along the solstice axis
// (compass 50 deg), the circle's centre at the origin. OSM way 37118074 is the henge area (the fit uses the ring).
import { rect, ngon } from '../lib/shapes.mjs';
import { annulus } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale, rng, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'stonehenge', name: 'Stonehenge', wikidata: 'Q39671',
  lat: 51.17886, lon: -1.82619, bearing: -40, heightM: 7.3,
  osm: ['way/37118074'], refRadius: 90,
  lodM: { near: 60, mid: 150, far: 320 },
  open: true, // (no OSM building to replace: the stones stand in grassland)
  fit: { maxShiftM: 5, maxTurnDeg: 4 }, // (no OSM building there: nothing to fit to, it stays at the anchor)
};

const SARSEN = hex('#8f8c7f'), LICHEN = hex('#a7a68a'), DARK = hex('#5f5d54'), BLUE = hex('#6a6f72');
const GRASS = hex('#7a9a50'), CHALK = hex('#d9d6c8');

export function build(M) {
  M.tex('sarsen', () => {
    // weathered sarsen: grey sandstone with pale yellow-green lichen patches, dark cracks and pits
    const c = new Canvas(32, 32, scale(SARSEN, 1.12));
    const N = noise2(3), N2 = noise2(9);
    c.map((x, y, col) => { const n = N(x / 6, y / 6), l = N2(x / 4, y / 4); let o = scale(col, 0.82 + 0.3 * n); if (l > 0.66) o = mix(o, scale(LICHEN, 1.1), 0.7); if (l < 0.18) o = mix(o, hex('#c9c27a'), 0.35); return o; });
    const r = rng(4); for (let k = 0; k < 5; k++) { const x = r() * 32, y = r() * 32; c.line(x, y, x + (r() - 0.5) * 10, y + r() * 12, 0.7, DARK); }
    c.fmt = 'ci4'; return c;
  });
  M.tex('blue', () => { const c = new Canvas(16, 16, BLUE); const N = noise2(5); c.map((x, y, col) => scale(col, 0.85 + 0.3 * N(x / 4, y / 4))); c.fmt = 'ci4'; return c; });
  M.tex('turf', () => { const c = new Canvas(16, 16, GRASS); const N = noise2(7); c.map((x, y, col) => scale(col, 0.85 + 0.3 * N(x / 3, y / 3))); c.fmt = 'ci4'; return c; });
  const sarsen = M.mat('sarsen', { tex: 'sarsen', texM: [2.2, 2.2] });
  const blue = M.mat('blue', { tex: 'blue', texM: [1, 1] });
  const turf = M.mat('turf', { tex: 'turf', texM: [3, 3], shadow: false });
  const chalk = M.mat('chalk', { color: CHALK, shadow: false });
  const r = rng(17);

  // a rough standing stone: w (tangential) x t (radial) x h, tapering, its top uneven; lean: degrees towards +z
  const stone = (mat, w, t, h, { lean = 0, top = 0.9, solid = true } = {}) => {
    const j = () => (r() - 0.5) * 0.12 * w;
    const b = [[-w / 2, -t / 2], [w / 2, -t / 2], [w / 2, t / 2], [-w / 2, t / 2]];
    const mids = M.near ? [0.55] : [];
    const rings = [b.map(([x, z]) => [x, -0.8, z]), ...mids.map((f) => b.map(([x, z]) => [x * (1 + 0.06) + j(), h * f, z * 1.05 + j() * 0.5])), b.map(([x, z]) => [x * top + j(), h + (r() - 0.5) * 0.25, z * top + j() * 0.5])];
    const sh = (p) => [p[0], p[1], p[2] + Math.sin((lean * Math.PI) / 180) * Math.max(0, p[1])];
    for (let k = 0; k + 1 < rings.length; k++) for (let i = 0; i < 4; i++) {
      const a = rings[k][i], bb = rings[k][(i + 1) % 4], c = rings[k + 1][(i + 1) % 4], d = rings[k + 1][i];
      M.quad(mat, sh(bb), sh(a), sh(d), sh(c), { uv: [[1, h], [0, h], [0, 0], [1, 0]].map(([u, v]) => [u * (i % 2 ? t : w), v]) });
    }
    const T = rings[rings.length - 1].map(sh);
    M.quad(mat, T[3], T[2], T[1], T[0]);
    if (solid) M.colBox(-w / 2, -1, -t / 2, w / 2, h, t / 2, { topKind: 'floor' });
  };
  // a fallen stone lying in the grass
  const fallen = (mat, w, t, L) => { stone(mat, L, w, t, { top: 0.95 }); };

  // ---- the sarsen circle: 30 positions, 17 standing; lintels on the north-east arc and on 21-22
  const RS = 15.5, standing = new Set([1, 2, 3, 4, 5, 6, 7, 10, 11, 16, 21, 22, 23, 27, 28, 29, 30]);
  const ang = (k) => 6 + 12 * (k - 1);                                   // degrees clockwise from the axis (+x)
  for (let k = 1; k <= 30; k++) {
    const a = ang(k);
    if (standing.has(k)) M.with(() => { M.rotateY(a); M.translate(RS, 0, 0); M.rotateY(90); stone(sarsen, k === 11 ? 1.2 : 2.1, 1.1, k === 11 ? 2.6 : 4.1, { lean: k === 16 ? 6 : (r() - 0.5) * 3 }); });
    else if (!M.far && r() < 0.45) M.with(() => { M.rotateY(a + (r() - 0.5) * 8); M.translate(RS + 2.5 + r() * 2, 0, 0); M.rotateY(r() * 60); fallen(sarsen, 1.1, 0.9, 4.0); });
  }
  for (const [p, q] of [[30, 1], [1, 2], [2, 3], [5, 6], [6, 7], [21, 22]]) {
    const a0 = ang(p) - 5, a1 = ang(q) + 5 - (p === 30 ? 360 : 0);
    M.with(() => {
      M.rotateY((a0 + a1) / 2);
      // a curved lintel (two straight halves) on the uprights' tops, 0.8 m high, 1.0 m thick
      const half = ((a1 - a0) / 2) * (Math.PI / 180);
      const P = (t, rr, y) => [rr * Math.cos(t), y, rr * Math.sin(t)];
      const segs = M.near ? 2 : 1;
      for (let i = 0; i < segs; i++) {
        const t0 = -half + (2 * half * i) / segs, t1 = -half + (2 * half * (i + 1)) / segs, ri = RS - 0.5, ro = RS + 0.5, y0 = 4.05, y1 = 4.85;
        M.quad(sarsen, P(t1, ro, y0), P(t0, ro, y0), P(t0, ro, y1), P(t1, ro, y1));
        M.quad(sarsen, P(t0, ri, y0), P(t1, ri, y0), P(t1, ri, y1), P(t0, ri, y1));
        M.quad(sarsen, P(t0, ro, y1), P(t0, ri, y1), P(t1, ri, y1), P(t1, ro, y1));
        if (M.near) M.quad(sarsen, P(t1, ro, y0), P(t1, ri, y0), P(t0, ri, y0), P(t0, ro, y0));
        M.colQuad('floor', P(t0, ro, y1), P(t0, ri, y1), P(t1, ri, y1), P(t1, ro, y1));
      }
      if (M.near) for (const t of [-half, half]) { const s = t < 0 ? -1 : 1; M.quad(sarsen, ...(s > 0 ? [P(t, RS + 0.5, 4.05), P(t, RS - 0.5, 4.05), P(t, RS - 0.5, 4.85), P(t, RS + 0.5, 4.85)] : [P(t, RS - 0.5, 4.05), P(t, RS + 0.5, 4.05), P(t, RS + 0.5, 4.85), P(t, RS - 0.5, 4.85)])); }
    });
  }

  // ---- the trilithon horseshoe (opening to +x): the Great Trilithon at the apex, two complete pairs each side
  const tri = (a, rad, h, state) => M.with(() => {
    M.rotateY(a); M.translate(rad, 0, 0); M.rotateY(90);
    const gap = 0.45, w = 2.3, t = 1.3;
    if (state !== 'fallen-left') M.with(() => { M.translate(-(gap / 2 + w / 2), 0, 0); stone(sarsen, w, t, h, { lean: state === 'one' ? -4 : 0 }); });
    if (state === 'one' || state === 'fallen-left') { if (!M.far) M.with(() => { M.translate(gap / 2 + w / 2 + 1.5, 0, state === 'one' ? 3 : -2.5); M.rotateY(70); fallen(sarsen, 1.3, 1.1, h); }); }
    else M.with(() => { M.translate(gap / 2 + w / 2, 0, 0); stone(sarsen, w, t, h); });
    if (state === 'complete') { M.with(() => { const L = 2 * w + gap + 0.3; M.quad(sarsen, [-L / 2, h, 0.6], [L / 2, h, 0.6], [L / 2, h + 0.9, 0.55], [-L / 2, h + 0.9, 0.55]); M.quad(sarsen, [L / 2, h, -0.6], [-L / 2, h, -0.6], [-L / 2, h + 0.9, -0.55], [L / 2, h + 0.9, -0.55]); M.quad(sarsen, [-L / 2, h + 0.9, 0.55], [L / 2, h + 0.9, 0.55], [L / 2, h + 0.9, -0.55], [-L / 2, h + 0.9, -0.55]); M.quad(sarsen, [-L / 2, h, -0.6], [-L / 2, h, 0.6], [-L / 2, h + 0.9, 0.55], [-L / 2, h + 0.9, -0.55]); M.quad(sarsen, [L / 2, h, 0.6], [L / 2, h, -0.6], [L / 2, h + 0.9, -0.55], [L / 2, h + 0.9, 0.55]); M.colBox(-L / 2, h, -0.6, L / 2, h + 0.9, 0.6, { topKind: 'floor' }); }); }
  });
  tri(180, 8.2, 6.7, 'one');            // the Great Trilithon: one upright standing, its partner and lintel fallen
  tri(125, 8.6, 6.0, 'complete'); tri(-125, 8.6, 6.0, 'complete');
  tri(72, 9.2, 5.6, 'complete'); tri(-72, 9.2, 5.6, 'fallen-left');
  // the Altar Stone, under the fallen lintel of the Great Trilithon
  if (!M.far) M.with(() => { M.translate(-5.4, 0, 0.6); M.rotateY(8); fallen(sarsen, 1.0, 0.5, 4.9); });

  // ---- bluestones: a circle (r 11.5) and a horseshoe (r 5.5) of small stones, many missing or leaning
  if (!M.far) {
    for (let k = 0; k < 30; k++) { if (r() < 0.45) continue; M.with(() => { M.rotateY(k * 12 + r() * 4); M.translate(11.5, 0, 0); M.rotateY(90 + r() * 20); stone(blue, 0.8, 0.5, 1.6 + r() * 0.6, { lean: (r() - 0.5) * 14, solid: M.near }); }); }
    for (let k = 0; k < 13; k++) { const a = 70 + (k * 220) / 12; M.with(() => { M.rotateY(a); M.translate(5.6, 0, 0); M.rotateY(90); stone(blue, 0.6, 0.45, 2.0 + r() * 0.4, { solid: M.near }); }); }
  }
  // ---- the Heel Stone (77 m out on the axis) and the Slaughter Stone (fallen at the entrance)
  M.with(() => { M.translate(77, 0, 1.5); M.rotateY(20); stone(sarsen, 2.4, 2.1, 4.7, { lean: -10, top: 0.7 }); });
  if (!M.far) M.with(() => { M.translate(33, 0, 1.5); M.rotateY(80); fallen(sarsen, 1.8, 0.8, 6.4); });

  // ---- the henge bank and ditch (110 m), the visitors' chalk path (r 27)
  const NB = M.near ? 48 : M.mid ? 32 : 20;
  annulus(M, chalk, 26, 27.6, 0.06, NB);
  if (!M.far) {
    for (let k = 0; k < NB; k++) {
      // the bank: a low turf ridge (r 50 .. 56, 0.6 m), the ditch just outside it sinks below the ground
      const a = (2 * Math.PI * k) / NB, b = (2 * Math.PI * (k + 1)) / NB, P = (t, rr, y) => [rr * Math.cos(t), y, rr * Math.sin(t)];
      if (Math.abs(Math.sin(a / 2 + b / 2)) < 0.12 && Math.cos((a + b) / 2) > 0) continue; // (the entrance on the axis)
      M.quad(turf, P(b, 56, -0.1), P(a, 56, -0.1), P(a, 53, 0.6), P(b, 53, 0.6));
      M.quad(turf, P(a, 50, -0.1), P(b, 50, -0.1), P(b, 53, 0.6), P(a, 53, 0.6));
    }
  }

  // ---- placement
  M.footprint(ngon(24, 17.5, 0));
  M.solid(ngon(24, 17.5, 0)); M.solid(ngon(8, 2.5, 0, 77, 1.5));
  M.proxy(ngon(24, 16.5, 0), 5, { roofed: false });
  M.spot('view', [60, 1.7, 0]);
  M.spot('star', [0, 0.2, 0]);
  void rect;
}
