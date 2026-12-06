// Gateway Arch, St. Louis (1965, Eero Saarinen): a weighted catenary of stainless steel, 192 m wide and 192 m tall,
// its legs equilateral triangles in section (16.5 m sides at the ground, 5.2 m at the top), the flat face outward and
// an edge inward; on the Mississippi riverfront, the arch's plane running north-south (it faces east over the
// river). The centroid curve is the official one: y = 625.0925 - 68.7672 cosh(3.0022 x / 299.2239) (feet), the
// section's area falling from 1262.67 to 125.1 sq ft. Anchor: OSM node 4004558403.
import { polyFill, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'gateway_arch', name: 'Gateway Arch', wikidata: 'Q2027162',
  lat: 38.62461, lon: -90.18497, bearing: 90, heightM: 192,
  osm: ['node/4004558403'], refRadius: 140, fit: { enabled: false },
  lodM: { near: 70, mid: 260, far: 600 },
};
const STEEL = hex('#c8ccd0'), STEEL_D = hex('#8f969d');
const FT = 0.3048;
const yC = (x) => (625.0925 - 68.7672 * Math.cosh((3.0022 * (x / FT)) / 299.2239)) * FT; // (x, y metres)
const span = 299.2239 * FT;

export function build(M) {
  M.tex('steel', () => {
    // brushed stainless: fine vertical streaks, the panel seams (2.4 m)
    const c = new Canvas(32, 32, STEEL), N = noise2(4);
    c.map((x, y) => scale(STEEL, 0.9 + 0.16 * N(x / 1.2, y / 18)));
    c.rect(0, 31, 32, 1, scale(STEEL, 0.82)); c.rect(31, 0, 1, 32, scale(STEEL, 0.86));
    c.fmt = 'ci8'; return c;
  });
  const steel = M.far ? M.mat('steel_far', { color: STEEL }) : M.mat('steel', { tex: 'steel', texM: [2.4, 2.4] });
  const lawn = M.mat('lawn', { color: hex('#6d9a4b') });
  const walk = M.mat('walk', { color: hex('#c2bcb0') });
  // the centroid curve sampled by arc length-ish (denser at the top), the section at each station
  const n = M.near ? 44 : M.mid ? 24 : 12;
  const xs = []; for (let k = 0; k <= n; k++) { const t = -1 + (2 * k) / n; xs.push(span * Math.sign(t) * (1 - Math.cos((Math.abs(t) * Math.PI) / 2))); }
  const ymax = yC(0);
  const st = xs.map((x) => {
    const y = Math.max(0, yC(x)), d = 0.5, ty = (yC(x + d) - yC(x - d)) / (2 * d);
    const tl = Math.hypot(1, ty), T = [1 / tl, ty / tl];       // tangent in the arch plane (x, y)
    let N2 = [T[1], -T[0]];                                    // normal: outward = away from the arch's centre below the curve
    if (N2[1] < 0 && Math.abs(x) < 1) N2 = [-N2[0], -N2[1]];
    if (x * N2[0] + (y - ymax * 0.4) * N2[1] < 0) N2 = [-N2[0], -N2[1]];
    const area = (1262.67 - (1262.67 - 125.1) * (y / ymax)) * FT * FT, s = Math.sqrt((4 * area) / Math.sqrt(3)), h = (s * Math.sqrt(3)) / 2;
    const P = (a, z) => [x + N2[0] * a, y + N2[1] * a, z];
    // the outer face at +h/3 (corners z = +-s/2), the inner edge at -2h/3
    return { o1: P(h / 3, s / 2), o2: P(h / 3, -s / 2), i: P((-2 * h) / 3, 0), y };
  });
  // (the legs start below the ground: extend the first and last sections down)
  for (const k of [0, n]) for (const key of ['o1', 'o2', 'i']) st[k][key] = [st[k][key][0], st[k][key][1] - 4, st[k][key][2]];
  for (let k = 0; k < n; k++) {
    const a = st[k], b = st[k + 1];
    const L = Math.hypot(b.o1[0] - a.o1[0], b.o1[1] - a.o1[1]);
    // three faces (the winding follows the outward normals computed from the section)
    const face = (p0, p1, q1, q0) => {
      const ctr = [(a.o1[0] + a.o2[0] + a.i[0] + b.o1[0] + b.o2[0] + b.i[0]) / 6, (a.o1[1] + a.o2[1] + a.i[1] + b.o1[1] + b.o2[1] + b.i[1]) / 6, 0];
      const m = [(p0[0] + p1[0] + q0[0] + q1[0]) / 4 - ctr[0], (p0[1] + p1[1] + q0[1] + q1[1]) / 4 - ctr[1], (p0[2] + p1[2] + q0[2] + q1[2]) / 4 - ctr[2]];
      const l = Math.hypot(...m) || 1, nn = m.map((v) => v / l);
      const w = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
      M.quad(steel, p0, p1, q1, q0, { n: nn, uv: [[0, k * L], [w, k * L], [w, (k + 1) * L], [0, (k + 1) * L]] });
      if (M.near) M.colQuad(nn[1] > 0.3 ? 'roof' : 'wall', ...(() => { const e1 = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], e2 = [q1[0] - p0[0], q1[1] - p0[1], q1[2] - p0[2]]; const cr = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; return cr[0] * nn[0] + cr[1] * nn[1] + cr[2] * nn[2] >= 0 ? [p0, p1, q1, q0] : [p0, q0, q1, p1]; })());
    };
    face(a.o1, a.o2, b.o2, b.o1);
    face(a.o2, a.i, b.i, b.o2);
    face(a.i, a.o1, b.o1, b.i);
  }
  // the grounds: the lawn round each leg's foot and the paths (a walk between the legs)
  if (!M.far) {
    polyFill(M, walk, rect(-span - 14, -6, span + 14, 6), 0.05);
    for (const s of [-1, 1]) polyFill(M, lawn, rect(s > 0 ? span - 30 : -span - 30, -40, s > 0 ? span + 30 : -span + 30, -6), 0.04);
  }
  // ---- placement data: the two legs' feet
  for (const s of [-1, 1]) {
    const f = s < 0 ? st[0] : st[n];
    const ring = [[f.o1[0], f.o1[2]], [f.o2[0], f.o2[2]], [f.i[0], f.i[2]]];
    M.solid(ring.map(([x, z]) => [x * 1.05, z * 1.05]));
  }
  M.footprint(rect(-span - 9, -9, span + 9, 9));
  M.proxy(rect(-span - 8, -8, -span + 8, 8), 60, { roofed: false });
  M.proxy(rect(span - 8, -8, span + 8, 8), 60, { roofed: false });
  M.spot('star', [0, ymax + 3.6, 0]);
  M.spot('view', [0, 1.7, 160]);
  void mix; void STEEL_D;
}
