// Sydney Opera House (1973, Jørn Utzon) on Bennelong Point. The shells are all cut from one sphere of radius
// 75.2 m (Utzon's "spherical solution"): every half-shell here is a spherical triangle (tip, rear foot on the ridge,
// side foot) on a sphere of that radius, white-and-cream chevron tiles outside, the ribbed concrete inside. Two
// halls (the Concert Hall to the west, the Joan Sutherland Theatre to the east, slightly splayed) rising to the
// north with bronze-glass walls in the mouths and a reversed louvre shell at each north end, the small
// Bennelong restaurant shells in the south-west, all on the granite podium with the Monumental Steps (97 m wide)
// to the south. Outline from OSM (relation 9596872); the highest shell 67 m above sea level.
import { box, extrude, polyFill, stairs, rect } from '../lib/shapes.mjs';
import { v3, norm } from '../lib/mesh.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { simplifyRing, signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'sydney_opera_house', name: 'Sydney Opera House', wikidata: 'Q45178',
  lat: -33.857200, lon: 151.215120, bearing: 13.3, heightM: 63,
  osm: ['relation/9596872'], refRadius: 140,
  lodM: { near: 60, mid: 150, far: 320 },
  budget: { near: 4600, mid: 2000, far: 800 },
  fit: { maxShiftM: 8, maxTurnDeg: 5 },
};

// the podium outline (OSM relation 9596872 in the model frame: rotated by -13.3 degrees about the anchor)
const PODIUM = [[37.8, 74], [-48.3, 74.1], [-48, 22.8], [-47.9, -31], [-54.5, -45.6], [-54, -64.5], [-59.4, -64.4], [-59.4, -83.3], [-49.4, -88.5], [-37.8, -92.7], [-25, -94.9], [-14.5, -94.9], [-5.9, -93.9], [1, -76.1], [2.8, -61.7], [7.4, -61.5], [17.4, -84], [31.7, -85.2], [46.7, -81.8], [54.8, -77.5], [54.8, -48.2], [48.6, -33.2], [48.3, 27.7], [47.8, 50.8], [38.2, 50.9]];
if (signedArea(PODIUM) > 0) PODIUM.reverse(); // (outline winding: CCW seen from above)
const PH = 9;          // podium deck height above the forecourt
const STEPS_Z = 40;    // the Monumental Steps run from here (top) to the podium's south edge (bottom)
const R = 75.2;        // Utzon's sphere
const TILE = hex('#f6f4ee'), CREAM = hex('#e9e4d6'), RIB = hex('#e6dccb'), GRANITE = hex('#c9a690'), GLASS = hex('#4a3a2c');

// sphere centre through three points with radius r (the one on the side of `inner`); bigger r when they can't fit
function sphereThrough(a, b, c, r, inner) {
  const ab = v3.sub(b, a), ac = v3.sub(c, a), n = v3.cross(ab, ac);
  const n2 = v3.dot(n, n);
  // circumcentre
  const t = v3.add(v3.mul(v3.cross(n, ab), v3.dot(ac, ac)), v3.mul(v3.cross(ac, n), v3.dot(ab, ab)));
  const cc = v3.add(a, v3.mul(t, 1 / (2 * n2)));
  const rc = Math.hypot(...v3.sub(a, cc));
  const rr = Math.max(r, rc * 1.04);
  const h = Math.sqrt(rr * rr - rc * rc), nn = norm(n);
  const c1 = v3.add(cc, v3.mul(nn, h)), c2 = v3.add(cc, v3.mul(nn, -h));
  return { c: v3.dot(v3.sub(c1, inner), v3.sub(c1, inner)) < v3.dot(v3.sub(c2, inner), v3.sub(c2, inner)) ? c1 : c2, r: rr };
}

export function build(M) {
  M.tex('tiles', () => {
    // the roof's tile "lids": glossy white and matte cream tiles in chevrons, the lids' joints a little darker
    const c = new Canvas(64, 64, TILE);
    c.map((x, y) => { const k = (Math.floor((x + Math.abs((y % 16) - 8)) / 4) + Math.floor(y / 4)) % 3; return k === 0 ? CREAM : k === 1 ? TILE : mix(TILE, CREAM, 0.4); });
    c.map((x, y, col) => (x % 32 === 0 || y % 32 === 0 ? scale(col, 0.88) : (x % 4 === 0 || y % 4 === 0) ? scale(col, 0.97) : col));
    c.fmt = 'ci8'; return c;
  });
  M.tex('ribs', () => {
    // inside the shells: the precast concrete ribs fanning up (vertical stripes)
    const c = new Canvas(32, 32, RIB);
    c.map((x, y, col) => (x % 8 < 2 ? scale(col, 0.78) : x % 8 === 2 ? scale(col, 1.05) : col)).grain(0.04, 2, 3);
    c.fmt = 'ci4'; return c;
  });
  M.tex('glass', () => {
    // the bronze-tinted glass walls: dark amber panes, bronze mullions, reflections of the sky up top
    const c = new Canvas(32, 64, GLASS);
    c.map((x, y) => mix(hex('#6d5a48'), GLASS, Math.min(1, y / 50)));
    c.map((x, y, col) => (x % 8 === 0 ? hex('#8a6a46') : y % 16 === 0 ? hex('#7c6040') : col));
    c.fmt = 'ci4'; return c;
  });
  M.tex('granite', () => { const c = new Canvas(32, 32, GRANITE); c.ashlar(8, 16, 0.86, { seed: 6, vary: 0.05 }).grain(0.08, 1.5, 4); c.fmt = 'ci4'; return c; });
  M.tex('paving', () => { const c = new Canvas(32, 32, hex('#c9b29c')); c.ashlar(16, 16, 0.9, { seed: 8, vary: 0.04 }).grain(0.05, 2, 5); c.fmt = 'ci4'; return c; });
  M.tex('steps', () => { const c = new Canvas(32, 32, hex('#d9c4ae')); c.map((x, y, col) => (y % 8 < 1 ? scale(col, 0.8) : col)).grain(0.05, 2, 7); c.fmt = 'ci4'; return c; });
  const tiles = M.mat('tiles', { tex: 'tiles', texM: [5, 5] });
  const ribs = M.mat('ribs', { tex: 'ribs', texM: [4, 6] });
  const glass = M.mat('glass', { tex: 'glass', texM: [6, 12] });
  const granite = M.mat('granite', { tex: 'granite', texM: [3, 3] });
  const paving = M.mat('paving', { tex: 'paving', texM: [4, 4] });
  const stepsM = M.mat('steps', { tex: 'steps', texM: [8, 1.36] });

  // ---- the podium: granite walls, paved deck, the Monumental Steps to the south
  const deck = PODIUM.filter((p) => p[1] <= STEPS_Z).concat([]);
  const podTop = PODIUM.map(([x, z]) => [x, Math.min(z, STEPS_Z)]);
  extrude(M, granite, podTop, -6, PH);
  polyFill(M, paving, simplifyRing(podTop, 0.5), PH);
  M.colPrism(simplifyRing(podTop, 0.8), -2, PH, { topKind: 'floor' });
  // the steps: the full width of the podium's south part, from the deck down to the forecourt
  {
    const x0 = -15, x1 = 47.5, run = 74 - STEPS_Z;
    M.with(() => { M.rotateY(180); stairs(M, stepsM, -(x0 + x1) / 2, -74, x1 - x0, run, 0, PH, { sides: granite }); });
    // the west part (beside the restaurant): a granite terrace at deck level
    extrude(M, granite, rect(-48.3, STEPS_Z, x0, 74), -2, PH, { top: paving });
    M.colPrism(rect(-48.3, STEPS_Z, x0, 74), -2, PH, { topKind: 'floor' });
  }
  void deck;

  // ---- shells. A hall: origin at its south end on the deck, axis to the north (-z), turned by `turn` degrees.
  const shell = ({ s0, s1, h, spread, rev = false, glassWall = true }) => {
    const n = M.near ? (h > 30 ? 7 : 5) : M.mid ? (h > 30 ? 4 : 3) : 2;
    const sg = rev ? -1 : 1;
    const zt = -s1, zb = -s0;
    const T = [0, PH + h, zt], B = [0, PH, zb];
    const zs = zt + sg * 0.16 * (s1 - s0);
    for (const side of [1, -1]) {
      const S = [side * spread, PH, zs];
      const { c: C, r } = sphereThrough(T, B, S, R, [0, PH - 40, (zt + zb) / 2]);
      const P = (a, b) => { // barycentric a (T), b (B), 1 - a - b (S) -> a point on the sphere, never under the deck
        const d = norm(v3.add(v3.add(v3.mul(v3.sub(T, C), a), v3.mul(v3.sub(B, C), b)), v3.mul(v3.sub(S, C), 1 - a - b)));
        const p = v3.add(C, v3.mul(d, r));
        if (p[1] < PH) p[1] = PH;
        return { p, n: d };
      };
      // rows from the tip: row i has i + 1 points between the ridge (T -> B) and the front edge (T -> S)
      const rows = [];
      for (let i = 0; i <= n; i++) { const row = []; for (let j = 0; j <= i; j++) { const t = i / n, a = 1 - t, b = i ? (t * (i - j)) / i : 0; row.push(P(a, b)); } rows.push(row); }
      const uvOf = (q) => [q.p[0] + q.p[2] * 0.3, -q.p[1] - q.p[2] * 0.5];
      const emit = (a, b, c) => {
        // outside (tiles), inside (ribs: normals reversed, darker)
        M.tri(tiles, { p: a.p, n: a.n, uv: uvOf(a) }, { p: b.p, n: b.n, uv: uvOf(b) }, { p: c.p, n: c.n, uv: uvOf(c) });
        if (!M.far) {
          const inn = (q) => ({ p: q.p, n: v3.mul(q.n, -1), uv: [q.p[0] * 1 + q.p[2] * 0.2, -q.p[1]], c: [236, 228, 214] });
          M.tri(ribs, inn(a), inn(b), inn(c));
        }
      };
      for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) {
        emit(rows[i][j], rows[i + 1][j], rows[i + 1][j + 1]);
        if (j < i) emit(rows[i][j], rows[i + 1][j + 1], rows[i][j + 1]);
      }
      // collision: the half-shell as a coarse mesh (Mario lands on the gentle lower parts, slides off the steep)
      if (M.near) {
        const cr = [0, Math.ceil(n / 2), n].map((i) => i);
        const Pc = (i, j) => rows[i][j].p;
        for (let k = 0; k + 1 < cr.length; k++) {
          const i0 = cr[k], i1 = cr[k + 1];
          const a = Pc(i0, 0), b = Pc(i1, 0), c = Pc(i1, i1), d = Pc(i0, i0);
          const up = v3.sub(rows[i0][0].n, [0, 0, 0]);
          // (orient by the surface normal: outward = away from the sphere's centre)
          const f = (p, q, s) => { const nn = v3.cross(v3.sub(q, p), v3.sub(s, p)); return v3.dot(nn, up) >= 0 ? M.colTri('shell', p, q, s) : M.colTri('shell', p, s, q); };
          f(a, b, c); if (i0 > 0) f(a, c, d);
        }
      }
      // the glass wall in the mouth (under the front edge T -> S, down to the deck), recessed a little
      if (glassWall) {
        const edge = rows.map((row) => row[row.length - 1].p);
        const foot = [0, PH, zs - sg * 1.5];
        for (let i = 0; i + 1 < edge.length; i++) {
          const a = [edge[i][0] * 0.96, edge[i][1] - 0.6, edge[i][2] - sg * 0.6], b = [edge[i + 1][0] * 0.96, edge[i + 1][1] - 0.6, edge[i + 1][2] - sg * 0.6];
          const g = (p) => ({ p, uv: [p[0], -p[1]] });
          // (facing out of the mouth: towards -z for a north-facing shell)
          const nrm = norm(v3.cross(v3.sub(b, foot), v3.sub(a, foot)));
          if (nrm[2] * -sg >= 0) M.tri(glass, g(foot), g(b), g(a)); else M.tri(glass, g(foot), g(a), g(b));
        }
      }
    }
  };
  const hall = (x, z, turn, scaleK, defs) => M.with(() => {
    M.translate(x, 0, z); M.rotateY(turn);
    for (const d of defs) shell({ s0: d[0] * scaleK, s1: d[1] * scaleK, h: d[2] * scaleK, spread: d[3] * scaleK, rev: !!d[4], glassWall: d[5] !== false });
    // the hall's base walls between the shells' feet (the stage boxes, granite to the deck)
    const L = defs[defs.length - 2][1] * scaleK;
    box(M, granite, -14 * scaleK, PH, -L + 4, 14 * scaleK, PH + 6 * scaleK, -4, { skip: { bottom: true } });
  });
  // [s0 rear foot, s1 tip, h, spread, reversed]: ascending to the north, the louvre shell reversed at the north end
  const BIG = [[0, 30, 19, 15], [14, 56, 31, 22], [34, 88, 43, 28], [58, 118, 54, 33], [128, 106, 30, 21, true, false]];
  hall(-11, 31, -1.5, 1, BIG);                                           // Concert Hall
  hall(20, 11.6, 14, 0.86, BIG);                                         // Joan Sutherland Theatre (splayed)
  hall(-31, 66, -8, 0.36, [[0, 30, 19, 16], [16, 57, 31, 24], [64, 46, 20, 17, true, false]]); // Bennelong restaurant
  // the restaurant's terrace under it is the west terrace (deck level)

  // ---- placement
  M.footprint(PODIUM);
  M.solid(PODIUM.map(([x, z]) => [x, Math.min(z, STEPS_Z)]));
  M.proxy(PODIUM.map(([x, z]) => [x, Math.min(z, STEPS_Z)]), PH, { roofed: true });
  M.proxy(rect(-38, -95, 14, 30), 50, { roofed: true });
  M.proxy(rect(14, -88, 60, 10), 44, { roofed: true });
  M.spot('star', [-11, PH + 0.2, -30]);
  M.spot('view', [10, 1.7, 110]);
}
