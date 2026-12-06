// Taipei 101 (2004, C.Y. Lee & partners): 508 m with the pinnacle. A tapering base section (floors 1-26, a
// truncated pyramid from 54 m to 40 m) under eight stacked modules of eight floors each, every module flaring
// outwards like an inverted trapezoid (a bamboo stalk / a pagoda: "8" the lucky number), a horizontal ledge between
// them; blue-green glass, double-notched corners; the giant ruyi (cloud / coin) emblems on all four faces above the
// base; the narrower crown (floors 91-101), its cap and the 60 m spire. At the foot the 25 m podium ring and the
// mall to the north-west. Faces to the compass points (bearing 1.2). Layout and heights from OSM (way 1159328965
// the complex, 198637969 the tower base 53.8 m, 615183621 the 386 m deck 49.3 m, 615183622 the crown 21.6 m).
import { box, prism, lathe, rect, ngon, polyFill, extrude } from '../lib/shapes.mjs';
import { loft, scaleRing } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'taipei_101', name: 'Taipei 101', wikidata: 'Q83101',
  lat: 25.033668, lon: 121.56481, bearing: 1.2, heightM: 508,
  osm: ['way/1159328965', 'way/615183621', 'way/198637969', 'way/64566862', 'way/1159328963', 'way/1159328964'], refRadius: 150,
  lodM: { near: 70, mid: 190, far: 460 },
  budget: { near: 4200, mid: 1800, far: 700 },
  aoDist: 14,
  maxEdge: { near: 40, mid: 70 },
  fit: { maxShiftM: 4, maxTurnDeg: 3 },
};

const GLASS = hex('#3d7d78'), GLASS_L = hex('#7fb3a8'), FRAME = hex('#8fa39f'), RUYI = hex('#4e8f86'), SPIRE = hex('#c9ccce'), POD = hex('#c8c2b6');
const H0 = 26.9;                              // the base's half width (OSM)
const BASE_TOP = 110, MOD_H = 34.5, MOD_B = 20.25, MOD_T = 24.6; // the eight modules (386 m at the top)
const COMPLEX = [[-95.5,-95.2],[-95.5,24.2],[-83.5,24.2],[-83.5,31.2],[-69.1,31.1],[-69.1,24.2],[-56.5,24.2],[-56.5,14.9],[-32.3,14.9],[-32.3,32],[-9.4,32],[-9.4,29.9],[-5.9,29.9],[-5.9,42.7],[6.1,42.7],[6.1,29.9],[9.5,29.9],[9.5,32],[32.1,32],[32.1,6],[42.8,6],[42.8,-6.2],[32.1,-6.2],[32.1,-32.1],[14.9,-32.1],[14.9,-56.5],[24.2,-56.5],[24.2,-68.5],[31,-68.5],[31,-83.7],[24.2,-83.7],[24.2,-95.2],[-23.8,-95.2],[-24.4,-101],[-23.8,-103.2],[-48.1,-103.2],[-47.5,-101],[-48.1,-95.2]]; // (OSM way 1159328965)
const MALL = [[-56.5,24.2],[-56.5,-12.5],[-26.9,-12.5],[-26.9,-21.3],[-21.4,-26.8],[-12.5,-26.8],[-12.5,-56.5],[24.2,-56.5],[24.2,-95.2],[-95.5,-95.2],[-95.5,24.2]]; // (OSM way 64566862, simplified)

// the plan at half width h: a square whose corners step in twice (the double notch) with a little diagonal fin
// (detail 2), one notch (1) or a plain square (0); CCW from above (x east, z south)
function plan(h, detail) {
  const q = [];
  if (detail === 0) q.push([1, 1]);
  else if (detail === 1) q.push([1, 0.8], [0.88, 0.8], [0.88, 0.88], [0.8, 0.88], [0.8, 1]);
  else q.push([1, 0.795], [0.885, 0.795], [0.885, 0.84], [0.94, 0.9], [0.9, 0.94], [0.845, 0.878], [0.8, 0.878], [0.8, 1]);
  const ring = [];
  // the +x +z corner's points (x first descending along the side), turned for the other three corners
  for (const [sx, sz, sw] of [[1, 1, false], [-1, 1, true], [-1, -1, false], [1, -1, true]]) {
    const pts = q.map(([a, b]) => (sw ? [b, a] : [a, b]));
    for (const [a, b] of sw ? pts : pts) ring.push([sx * a * h, sz * b * h]);
  }
  // order: walk the outline with the outside on the right
  const out = [];
  // build by angle (the ring is star-shaped about the centre)
  ring.sort((p, r) => Math.atan2(p[1], p[0]) - Math.atan2(r[1], r[0]));
  for (const p of ring) out.push(p);
  // signedArea < 0 wanted: atan2 ascending in (x, z) with z south runs clockwise on screen -> check
  let a = 0; for (let i = 0; i < out.length; i++) { const p = out[i], r = out[(i + 1) % out.length]; a += p[0] * r[1] - r[0] * p[1]; }
  return a < 0 ? out : out.reverse();
}

export function build(M) {
  // ---- textures
  // the curtain wall: blue-green glass in a dark mullion grid, two floors (8.4 m) per repeat, a lighter sky reflection
  const glassTex = (soft) => () => {
    const c = new Canvas(32, 32, GLASS);
    c.map((x, y) => mix(GLASS, GLASS_L, 0.15 + 0.35 * (1 - y / 32)));
    for (const y of [0, 16]) c.rect(0, y, 32, 2, mix(FRAME, GLASS, 0.45));
    for (let x = 0; x < 32; x += 8) c.rect(x, 0, 2, 32, mix(GLASS, hex('#203c3a'), soft ? 0.2 : 0.3));
    c.blur(1);
    c.fmt = 'ci4'; return c;
  };
  M.tex('glass', glassTex(false));
  M.tex('glassF', glassTex(true));
  // the ruyi emblem: a round coin with the cloud scroll (in relief: light rim, darker scroll)
  M.tex('ruyi', () => {
    const c = new Canvas(32, 32, RUYI);
    c.ellipse(16, 16, 15.5, 15.5, mix(RUYI, hex('#d8e8e0'), 0.25));
    c.ring(16, 16, 12.5, 15.5, mix(FRAME, hex('#ffffff'), 0.45));
    c.ring(16, 16, 8.5, 10.5, scale(RUYI, 0.7));
    for (const [x, y] of [[16, 9], [11, 18], [21, 18]]) { c.ring(x, y, 2.6, 3.8, mix(RUYI, hex('#ffffff'), 0.35)); c.ellipse(x, y, 1, 1, scale(RUYI, 0.7)); }
    c.fmt = 'ci4'; return c;
  });
  // the podium / mall: stone piers, glass bands
  M.tex('podium', () => {
    const c = new Canvas(32, 32, POD);
    for (const y of [4, 18]) c.rect(0, y, 32, 8, hex('#556867'));
    for (let x = 0; x < 32; x += 8) c.rect(x, 0, 2, 32, scale(POD, 0.92));
    c.rect(0, 30, 32, 2, scale(POD, 0.8));
    c.fmt = 'ci4'; return c;
  });
  const glass = M.near ? M.mat('glass', { tex: 'glass', texM: [8, 8.4] }) : M.mat('glassF', { tex: 'glassF', texM: [8, 8.4] });
  const frame = M.mat('frame', { color: FRAME });
  const ruyi = M.mat('ruyi', { tex: 'ruyi', texM: [14.8, 14.8], cms: 2, cmt: 2 });
  const podium = M.mat('podium', { tex: 'podium', texM: [8, 12.5], cmt: 2 });
  const roof = M.mat('roof', { color: hex('#a9a69e') });
  const spire = M.mat('spire', { color: SPIRE });
  const det = M.near ? 2 : M.mid ? 1 : 0;

  // ---- the base section: a truncated pyramid from the podium (25 m) to 110 m
  const hb = (y) => H0 + ((MOD_B - H0) * y) / BASE_TOP;
  loft(M, glass, plan(hb(24), det), 24, plan(hb(BASE_TOP), det), BASE_TOP);
  // the ruyi emblems on the four faces near the top of the base section
  if (!M.far) for (let q = 0; q < 4; q++) M.with(() => {
    M.rotateY(q * 90);
    const y = 95, w = hb(y), r = 7.4, t = Math.atan((H0 - MOD_B) / BASE_TOP);
    M.translate(0, y, w + 0.4);
    M.with(() => { M.rotateY(0); const ring = []; for (let k = 0; k < (M.near ? 16 : 10); k++) ring.push([Math.cos((k / (M.near ? 16 : 10)) * Math.PI * 2) * r, Math.sin((k / (M.near ? 16 : 10)) * Math.PI * 2) * r]);
      // (a disc in the wall's plane, leaning back with the wall)
      const P = ([x, yy]) => [x, yy * Math.cos(t), -yy * Math.sin(t)];
      for (let k = 0; k < ring.length; k++) { const a = ring[k], b = ring[(k + 1) % ring.length]; M.tri(ruyi, { p: [0, 0, 0], uv: [r, r] }, { p: P(a), uv: [r + a[0], r - a[1]] }, { p: P(b), uv: [r + b[0], r - b[1]] }); }
    });
  });
  // ---- the eight modules: each flares from MOD_B to MOD_T; the ledge between them; the slanted soffit under each
  for (let k = 0; k < 8; k++) {
    const y0 = BASE_TOP + k * MOD_H, y1 = y0 + MOD_H;
    const a = plan(MOD_B, det), b = plan(MOD_T, det);
    loft(M, glass, a, y0, b, y1, { vTop: 0 });
    // the ledge (the next module starts narrower): a frame band and the flat top
    if (!M.far) loft(M, frame, plan(MOD_T, Math.min(det, 1)), y1 - 0.9, plan(MOD_T + 0.25, Math.min(det, 1)), y1 + 0.3);
    if (k === 7 || !M.far) polyFill(M, roof, plan(MOD_T + (M.far ? 0 : 0.25), Math.min(det, 1)), y1 + (M.far ? 0 : 0.3));
  }
  // ---- the crown: floors 91-101 (390.6 - 439), stepping in, the cap (439 - 448) and the spire to 508
  const TOP = BASE_TOP + 8 * MOD_H; // 386
  extrude(M, frame, plan(MOD_T - 0.3, Math.min(det, 1)), TOP + 0.3, TOP + 4.6, { top: roof });
  const crown = [[TOP + 4.6, 410, 12.4, 11.2], [410, 425, 10.6, 9.4], [425, 439, 8.6, 7.6]];
  for (const [y0, y1, r0, r1] of crown) {
    loft(M, glass, plan(r0, Math.min(det, 1)), y0, plan(r1, Math.min(det, 1)), y1);
    polyFill(M, roof, plan(r1, 0), y1);
  }
  prism(M, frame, 4, 7.0 * Math.SQRT2, 439, 448, { r1: 2.6 * Math.SQRT2, a0: 45 });
  prism(M, spire, M.near ? 8 : 4, 1.3, 448, 508, { r1: 0.15 });
  if (!M.far) for (const y of [458, 470, 482, 494]) prism(M, spire, 6, 1.9 - (y - 458) * 0.025, y, y + 1.2, { top: spire, bottom: spire });

  // ---- the podium (25 m) on the complex outline, the mall's top storey (30 m)
  extrude(M, podium, COMPLEX, -1, 25);
  polyFill(M, roof, COMPLEX, 25);
  extrude(M, podium, MALL, 25, 30, { top: roof });
  M.colPrism(COMPLEX, -1, 25, { topKind: 'roof' });
  M.colPrism(MALL, 25, 30, { topKind: 'roof' });
  M.colPrism(plan(hb(25), 0), 25, BASE_TOP, { topKind: 'roof' });
  if (M.near) { box(M, frame, -7, 0, 42.7, 7, 6.5, 47, { skip: { bottom: true } }); M.colBox(-7, 0, 42.7, 7, 6.5, 47, { topKind: 'roof' }); }

  // ---- placement
  M.footprint(COMPLEX);
  M.solid(COMPLEX);
  M.proxy(COMPLEX, 25); M.proxy(plan(H0, 0), 386);
  M.spot('star', [-40, 30.2, -40]);
  M.spot('view', [0, 1.7, 140]);
  void rect; void ngon; void lathe; void scaleRing;
}
