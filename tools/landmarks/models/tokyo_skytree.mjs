// Tokyo Skytree (2012, Nikken Sekkei): 634 m. A white steel-tube lattice (the "Skytree White", a faint blue) on a
// triangular tripod base (68 m sides) whose section turns into a circle by 300 m; the slender concave taper (sori)
// with the slight convex swell above (mukuri); the three-storey Tembo Deck drum at 340-356 m, the Tembo Galleria
// ring at 445-452 m, the gain tower (lattice, then the mast) to 634 m; the central concrete shaft visible through
// the lattice. Base triangle from OSM (way 557938593: corners at -7 / 113 / 233 degrees).
import { lathe, prism, polyFill, extrude, ngon } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'tokyo_skytree', name: 'Tokyo Skytree', wikidata: 'Q8101',
  lat: 35.710051, lon: 139.810713, bearing: 0, heightM: 634,
  osm: ['way/288269147', 'way/557938593', 'way/362351414', 'way/362351415', 'way/288269148'], refRadius: 150,
  posPerM: 32,
  lodM: { near: 80, mid: 220, far: 600 },
  budget: { near: 3000, mid: 1300, far: 500 },
  aoDist: 14,
  maxEdge: { near: 60, mid: 120 },
  fit: { maxShiftM: 4, maxTurnDeg: 4 },
};

const WHITE = hex('#e6edf1'), SHADOW = hex('#9aa6ae'), DECK = hex('#55626c');
const OSM = [[-6.7,-26.7],[-13.7,-24],[-16.8,-21.9],[-22.2,-16.7],[-26,-10.2],[-27.3,-6.6],[-28.2,0.8],[-27.9,4.6],[-27.2,8.2],[-24.2,15.1],[-19.5,20.9],[-16.5,23.4],[-13.3,25.4],[-6.3,28],[1.2,28.7],[8.7,27.4],[12.2,26],[18.5,21.9],[21.2,19.3],[25.5,13.1],[26.9,9.6],[28.4,2.2],[28.3,-1.5],[26.8,-8.9],[25.2,-12.3],[23.3,-15.5],[18.2,-21],[15.1,-23.2],[8.2,-26.3],[4.5,-27.2],[-2.9,-27.3]]; // (OSM way 288269147, the base building)
// the outer radius (to a corner) by height, and the triangle-to-circle blend
const RAD = [[0, 39.5], [60, 30], [150, 21.5], [240, 16.5], [300, 14.2], [340, 13.6], [440, 11.6], [452, 10.2], [497, 7.6]];
const rAt = (y) => { for (let k = 0; k + 1 < RAD.length; k++) if (y <= RAD[k + 1][0]) { const t = (y - RAD[k][0]) / (RAD[k + 1][0] - RAD[k][0]); return RAD[k][1] + (RAD[k + 1][1] - RAD[k][1]) * t; } return RAD[RAD.length - 1][1]; };
function rPlan(phi, y) {
  const t = Math.min(1, y / 300), R = rAt(y);
  const d = ((((phi + 7) % 120) + 120) % 120) - 60; // (0 at the middle of a side)
  const tri = (R * 0.5) / Math.cos((Math.min(59, Math.abs(d)) * Math.PI) / 180) * 1.0;
  const triC = Math.min(R, tri * (1 + 0.04 * Math.cos((d * Math.PI) / 60))); // (slightly convex sides, rounded corners)
  return triC * (1 - t) + R * 0.92 * t;
}

export function build(M) {
  // the lattice: white tubes in a diamond grid with horizontal rings (cut-out), denser for the distance
  const latTex = (dense) => () => {
    const c = new Canvas(32, 32, WHITE); c.cut(() => true);
    const bar = (x0, y0, x1, y1, w) => c.line(x0, y0, x1, y1, w, WHITE);
    bar(0, 0, 32, 32, dense ? 3 : 2.2); bar(32, 0, 0, 32, dense ? 3 : 2.2); bar(16, 0, 32, 16, dense ? 2.6 : 1.8); bar(0, 16, 16, 32, dense ? 2.6 : 1.8); bar(16, 0, 0, 16, dense ? 2.6 : 1.8); bar(32, 16, 16, 32, dense ? 2.6 : 1.8);
    bar(0, 0.5, 32, 0.5, dense ? 3 : 2); bar(0, 16, 32, 16, dense ? 2 : 1.2);
    c.map((x, y, col) => scale(col, 0.92 + 0.08 * ((x + y) % 3) / 2));
    c.fmt = 'ci4'; return c;
  };
  M.tex('lat', latTex(false)); M.tex('latF', latTex(true));
  M.tex('deck', () => { const c = new Canvas(16, 32, WHITE); for (const y of [4, 14, 24]) c.rect(0, y, 16, 6, DECK); for (let x = 0; x < 16; x += 4) c.rect(x, 0, 1, 32, WHITE); c.fmt = 'ci4'; return c; });
  const lat = M.mat('lat', { tex: M.far ? 'latF' : 'lat', texM: [9, 9], layer: 'alpha', cull: false });
  const core = M.mat('core', { color: mix(WHITE, SHADOW, 0.35) });
  const white = M.mat('white', { color: WHITE });
  const deck = M.mat('deck', { tex: 'deck', texM: [4, 16], cmt: 2 });
  const N = M.near ? 30 : M.mid ? 18 : 12;
  const ys = M.near ? [-1, 30, 60, 100, 150, 200, 250, 300, 340] : M.mid ? [-1, 60, 150, 240, 340] : [-1, 150, 340];
  // ---- the lattice body (0 - 340 m) and the shaft above the deck (356 - 445, 452 - 497)
  const band = (y0, y1, rr, mat, nn = N) => {
    let u = 0;
    for (let i = 0; i < nn; i++) {
      const p0 = (360 * i) / nn - 7, p1 = (360 * (i + 1)) / nn - 7;
      const P = (p, y) => { const r = rr ? rr(y) : rPlan(p, y); return [Math.sin((p * Math.PI) / 180) * r, y, -Math.cos((p * Math.PI) / 180) * r]; };
      const a0 = P(p0, y0), a1 = P(p1, y0), b0 = P(p0, y1), b1 = P(p1, y1), l = Math.hypot(a1[0] - a0[0], a1[2] - a0[2]);
      M.quad(mat, a1, a0, b0, b1, { uv: [[u + l, -y0], [u, -y0], [u, -y1], [u + l, -y1]] });
      u += l;
    }
  };
  for (let k = 0; k + 1 < ys.length; k++) band(ys[k], ys[k + 1], null, lat);
  // the central shaft (concrete, white) inside, its own taper
  lathe(M, core, [[9.5, -1], [7.5, 340]], { segs: M.near ? 12 : 8 });
  // ---- the Tembo Deck (340 - 356): a three-storey drum
  lathe(M, white, [[13.6, 338], [20.5, 341]], { segs: N });
  lathe(M, deck, [[20.5, 341], [20.5, 354]], { segs: N, uvU: 128 });
  lathe(M, white, [[20.5, 354], [18, 356.5], [12.4, 357]], { segs: N });
  band(357, 445, (y) => 12.2 - ((y - 357) * 0.7) / 88, lat, M.near ? 24 : 12);
  lathe(M, core, [[6.5, 357], [5.6, 445]], { segs: M.near ? 10 : 6 });
  // ---- the Tembo Galleria (445 - 452): the glass ring
  lathe(M, white, [[11.4, 444], [15, 446]], { segs: N });
  lathe(M, deck, [[15, 446], [15, 451.5]], { segs: N, uvU: 94 });
  lathe(M, white, [[15, 451.5], [10.2, 453]], { segs: N });
  band(453, 497, (y) => 10 - ((y - 453) * 2.4) / 44, lat, M.near ? 18 : 10);
  lathe(M, core, [[5.2, 453], [4.2, 497]], { segs: 6 });
  // ---- the gain tower (the antenna lattice) and the mast to 634 m
  prism(M, core, M.near ? 8 : 6, 4.4, 497, 600, { r1: 2.2 });
  if (!M.far) for (let y = 510; y < 600; y += 15) prism(M, white, 8, 5.2 - (y - 510) * 0.03, y, y + 1.2, { top: white, bottom: white });
  prism(M, white, 6, 1.6, 600, 634, { r1: 0.3 });

  // ---- the base (the station building ring in OSM: a low podium), collision on the legs
  const pod = signedArea(OSM) < 0 ? OSM : OSM.slice().reverse();
  extrude(M, core, pod, -1, 6, { top: white });
  M.colPrism(pod, -1, 6, { topKind: 'roof' });
  M.colPrism(ngon(12, 22), 6, 80, { topKind: 'roof' });
  M.footprint(pod);
  M.solid(pod);
  M.proxy(pod, 6); M.proxy(ngon(12, 22), 340, { roofed: false });
  M.spot('view', [0, 1.7, 220]);
  void polyFill;
}
