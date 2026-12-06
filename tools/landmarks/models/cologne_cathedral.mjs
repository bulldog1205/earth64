// Cologne Cathedral (Kölner Dom, 1248-1880): the High Gothic cathedral with the twin 157 m openwork spires on its
// huge west front, almost black with weathering. Square towers covered in vertical tracery, gables (wimpergs) and
// pinnacles, the octagonal belfry stages ringed by tall pinnacles, the pierced tracery spires with their galleries
// and the great cross-flower finials; the five-aisled nave and the transept under steep lead roofs (ridge 61 m),
// the forest of flying buttresses and pinnacles, the slender gilded crossing spire (dachreiter), the choir's
// chevet with its ring of chapels. Model frame: x along the nave (east), the west front at -x. Layout from OSM
// (way 4532022 + 118 building:parts: towers 71 m square, spires from 100.9 m, galleries, nave/choir 61.1 m).
import { box, prism, spire, lathe, beam, around, rect, ngon } from '../lib/shapes.mjs';
import { band, quadN, face } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'cologne_cathedral', name: 'Cologne Cathedral', wikidata: 'Q4176',
  lat: 50.941313, lon: 6.958117, bearing: -1.8, heightM: 157.4,
  osm: ['way/4532022'], refRadius: 110,
  lodM: { near: 70, mid: 180, far: 400 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 6400, mid: 2900, far: 950 }, // (tier 1: two 157 m spires, ~30 flying buttresses)
};

const BLACK = hex('#4f4b46'), GREY = hex('#7c776e'), CLEAN = hex('#a39b8b'), LEAD = hex('#5b636a');
const STONE = mix(BLACK, GREY, 0.45), STONE_L = mix(GREY, CLEAN, 0.4), WIN = hex('#23252b');
const TX0 = -70.5, TX1 = -47, TZ = 16.5, THW = 12.2;   // the west towers: x range, centre |z|, half width (z)
const NAVE = 8.2, AISLE = 24, EAVE = 45.6, RIDGE = 61.1, AW = 21;
const OCT_R = 9.6, Y_OCT = 71, Y_SPIRE = 101, Y_TOP = 157.4;

export function build(M) {
  // ---- textures
  M.tex('wall', () => {
    // one bay of the aisle / choir walls (7.6 x 21 m): a tall four-light tracery window under a gable line
    const c = new Canvas(32, 64, STONE);
    c.ashlar(3, 10, 0.88, { seed: 3, vary: 0.08 });
    c.arch(5, 27, 58, 20, scale(STONE, 0.75), true); c.arch(7, 25, 57, 21, WIN, true);
    for (const x of [11, 15.5, 20]) c.rect(x, 22, 0.9, 35, scale(STONE_L, 0.8));
    c.ring(16, 15, 2.6, 3.6, scale(STONE_L, 0.8)); c.rect(0, 59, 32, 5, scale(STONE, 0.85));
    c.rect(0, 0, 2, 64, scale(STONE_L, 0.9)); c.rect(30, 0, 2, 64, scale(STONE_L, 0.9));
    c.grain(0.1, 2, 9); c.fmt = 'ci4'; return c;
  });
  M.tex('tower', () => {
    // the towers' skin (one storey, 12 x 20 m): pairs of tall lancets with tracery heads, blind tracery panels
    // between thin shafts, a gable (wimperg) crowning each pair: the vertical lace of the west front
    const c = new Canvas(64, 64, mix(STONE, BLACK, 0.3));
    c.ashlar(3, 8, 0.9, { seed: 6, vary: 0.1 });
    for (const x0 of [2, 34]) {
      c.arch(x0 + 2, x0 + 28, 62, 22, scale(STONE, 0.7), true);
      for (const k of [0, 1]) c.arch(x0 + 4 + k * 12, x0 + 14 + k * 12, 61, 26, WIN, true);
      c.rect(x0 + 14.5, 22, 1.4, 40, scale(STONE_L, 0.85));
      c.ring(x0 + 15, 16, 3, 4.2, scale(STONE_L, 0.85));
      c.poly([[x0, 14], [x0 + 15, 0], [x0 + 30, 14], [x0 + 27, 14], [x0 + 15, 3], [x0 + 3, 14]], scale(STONE_L, 0.9));
    }
    for (let x = 0; x < 64; x += 4) c.rect(x, 0, 0.7, 64, scale(STONE_L, 0.75));
    c.grain(0.12, 2, 4); c.fmt = 'ci4'; return c;
  });
  M.tex('lace', () => {
    // the openwork spire: crossing ribs and quatrefoil openings (cut out: the sky shows through the tracery)
    const c = new Canvas(32, 32, STONE);
    c.grain(0.1, 2, 5);
    c.cut((x, y) => { const u = (x % 16) - 8, v = (y % 16) - 8; const d = Math.hypot(u, v); return d < 5.2 && Math.abs(u) > 1 && Math.abs(v) > 1; });
    c.map((x, y, col) => (x % 16 < 1.2 || y % 16 < 1.2 ? scale(col, 1.15) : col));
    c.fmt = 'ci4'; return c;
  });
  M.tex('lead', () => { const c = new Canvas(16, 32, LEAD); c.map((x, y, col) => (x % 8 === 0 ? scale(col, 0.82) : y % 16 === 0 ? scale(col, 0.9) : col)).grain(0.06, 2, 3); c.fmt = 'ci4'; return c; });
  M.tex('west', () => {
    // the west front between the towers (15 x 45 m): the main portal (deep pointed arch with figures in its
    // archivolts), the great west window with its tracery, the gable with blind tracery
    const c = new Canvas(32, 64, mix(STONE, BLACK, 0.3));
    c.ashlar(3, 8, 0.9, { seed: 9, vary: 0.1 });
    for (let k = 0; k < 4; k++) c.arch(4 + k, 28 - k, 64, 50 + k * 1.5, scale(STONE, 0.95 - k * 0.12), true);
    c.arch(9, 23, 64, 54, hex('#2e2620'), true);
    c.arch(5, 27, 38, 12, scale(STONE, 0.7), true); c.arch(6.5, 25.5, 37, 13, WIN, true);
    for (const x of [10.5, 14, 17.5, 21]) c.rect(x, 18, 0.8, 19, scale(STONE_L, 0.8));
    c.ring(16, 10, 3, 4.2, scale(STONE_L, 0.8));
    c.grain(0.1, 2, 7); c.fmt = 'ci4'; return c;
  });
  const wall = M.mat('wall', { tex: 'wall', texM: [7.6, AW] });
  const tower = M.mat('tower', { tex: 'tower', texM: [12.2, 20] });
  const lace = M.mat('lace', { tex: 'lace', texM: [3.2, 3.2], layer: 'alpha', cull: false });
  const lead = M.mat('lead', { tex: 'lead', texM: [2, 4] });
  const west = M.mat('west', { tex: 'west', texM: [15, 45], cms: 2, cmt: 2 });
  const stone = M.mat('stone', { color: STONE });
  const stoneL = M.mat('stoneL', { color: STONE_L });
  const gilt = M.mat('gilt', { color: hex('#b8963e') });
  const CELL = M.near ? 10 : 0;
  const Q = (mat, a, b, c, d, uv) => (CELL ? quadN(M, mat, a, b, c, d, { uv, cell: CELL }) : M.quad(mat, a, b, c, d, { uv }));
  const pin = (y0, h, r, mat = stone) => { if (!M.near) { spire(M, mat, 4, r, y0, h, { a0: 45 }); return; } prism(M, mat, 4, r, y0, y0 + h * 0.4, { a0: 45 }); spire(M, mat, 4, r * 1.05, y0 + h * 0.4, h * 0.6, { a0: 45 }); };

  // ---- the body: aisles (to 21 m) round nave, transept and choir; the clerestory and the steep roofs
  // aisle walls: nave (x TX1 .. -11), transept arms (z 24 .. 42), choir (x 23 .. 47)
  const aisleRing = [[TX1, -AISLE], [-11, -AISLE], [-11, -42], [23, -42], [23, -AISLE], [47, -AISLE], [47, AISLE], [23, AISLE], [23, 42], [-11, 42], [-11, AISLE], [TX1, AISLE]];
  {
    let u = 0;
    for (let i = 0; i < aisleRing.length; i++) {
      const a = aisleRing[i], b = aisleRing[(i + 1) % aisleRing.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (Math.abs(a[0] - TX1) < 0.1 && Math.abs(b[0] - TX1) < 0.1) continue;   // (the west side is the towers)
      // walls run counter-clockwise seen from above with the outside on the right (signedArea < 0 rings)
      Q(wall, [b[0], -2, b[1]], [a[0], -2, a[1]], [a[0], AW, a[1]], [b[0], AW, b[1]], [[u, AW + 2], [u + l, AW + 2], [u + l, 0], [u, 0]]);
      u += Math.round(l / 7.6) * 7.6;
    }
  }
  if (!M.far) band(M, stone, aisleRing.slice().reverse(), AW - 0.6, AW + 1.2, 0.4, { under: false });
  // lean-to aisle roofs up to the clerestory (nave and choir, both sides), flat over the transept aisles
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    for (const [x0, x1] of [[TX1, -11], [23, 47]]) M.quad(lead, [x0, AW + 1, AISLE], [x1, AW + 1, AISLE], [x1, 29, NAVE + 0.5], [x0, 29, NAVE + 0.5], { uv: [[0, 0], [x1 - x0, 0], [x1 - x0, -16], [0, -16]] });
    // the transept's aisles: lean-to roofs sloping along x up to its clerestory (x -1 and 15), their gable ends
    M.quad(lead, [-11, AW + 1, NAVE + 0.5], [-11, AW + 1, 42], [-1, 29, 42], [-1, 29, NAVE + 0.5], { uv: [[0, 0], [33.5, 0], [33.5, -12], [0, -12]] });
    M.quad(lead, [23, AW + 1, 42], [23, AW + 1, NAVE + 0.5], [15, 29, NAVE + 0.5], [15, 29, 42], { uv: [[0, 0], [33.5, 0], [33.5, -12], [0, -12]] });
    M.tri(stone, { p: [-11, AW + 1, 42] }, { p: [-1, AW + 1, 42] }, { p: [-1, 29, 42] }); M.quad(stone, [-11, AW - 1, 42], [-1, AW - 1, 42], [-1, AW + 1, 42], [-11, AW + 1, 42]);
    M.tri(stone, { p: [15, AW + 1, 42] }, { p: [23, AW + 1, 42] }, { p: [15, 29, 42] }); M.quad(stone, [15, AW - 1, 42], [23, AW - 1, 42], [23, AW + 1, 42], [15, AW + 1, 42]);
    // (the ends of the nave and choir aisle roofs against the transept)
    M.tri(stone, { p: [-11, AW + 1, AISLE] }, { p: [-11, 29, NAVE + 0.5] }, { p: [-11, AW + 1, NAVE + 0.5] });
    M.tri(stone, { p: [23, AW + 1, NAVE + 0.5] }, { p: [23, 29, NAVE + 0.5] }, { p: [23, AW + 1, AISLE] });
  });
  // the clerestory walls (29 .. 45.6) of the nave + choir (z = +-NAVE) and of the transept (x = -1, 15)
  const clere = (a, b) => Q(wall, [a[0], 29, a[1]], [b[0], 29, b[1]], [b[0], EAVE, b[1]], [a[0], EAVE, a[1]], [[0, EAVE - 29 + 4], [Math.hypot(b[0] - a[0], b[1] - a[1]), EAVE - 29 + 4], [Math.hypot(b[0] - a[0], b[1] - a[1]), 4], [0, 4]]);
  clere([TX1, NAVE], [-1, NAVE]); clere([15, NAVE], [47, NAVE]); clere([47, -NAVE], [15, -NAVE]); clere([-1, -NAVE], [TX1, -NAVE]);
  clere([-1, -41.5], [-1, -NAVE]); clere([-1, NAVE], [-1, 41.5]); clere([15, 41.5], [15, NAVE]); clere([15, -NAVE], [15, -41.5]);
  // the transept front gables (z = +-41.5): the portal and the great window
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    M.quad(west, [-1, -2, 41.6], [15, -2, 41.6], [15, EAVE, 41.6], [-1, EAVE, 41.6], { uv: [[0, 45], [15, 45], [15, 0], [0, 0]] });
    M.tri(tower, { p: [-1, EAVE, 41.6], uv: [0, 16] }, { p: [15, EAVE, 41.6], uv: [16, 16] }, { p: [7, RIDGE, 41.6], uv: [8, 0] });
    for (const x of [-1.8, 15.8]) M.with(() => { M.translate(x, 0, 41.6); prism(M, stone, 8, 1.6, -2, 52, { a0: 22.5 }); spire(M, stoneL, 8, 1.7, 52, 12, { a0: 22.5 }); });
  });
  // the great roofs: nave + choir ridge along x, transept ridge along z, the hipped apse
  const R = (x0, x1) => { M.quad(lead, [x0, EAVE, NAVE], [x1, EAVE, NAVE], [x1, RIDGE, 0], [x0, RIDGE, 0], { uv: [[0, 0], [x1 - x0, 0], [x1 - x0, -17.5], [0, -17.5]] }); M.quad(lead, [x1, EAVE, -NAVE], [x0, EAVE, -NAVE], [x0, RIDGE, 0], [x1, RIDGE, 0], { uv: [[0, 0], [x1 - x0, 0], [x1 - x0, -17.5], [0, -17.5]] }); };
  R(TX1, 47);
  M.with(() => { M.translate(7, 0, 0); M.rotateY(90); M.translate(-7, 0, 0); M.with(() => { M.translate(7, 0, 0); R(-41.5, 41.5); }); });
  // the apse: a 5/10 polygon east of x 47 (radius NAVE) with a half-pyramid roof
  const apse = [];
  for (let k = 0; k <= 5; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5; apse.push([47 + Math.cos(a) * NAVE, Math.sin(a) * NAVE]); }
  for (let k = 0; k + 1 < apse.length; k++) {
    const p = apse[k], q = apse[k + 1];
    M.quad(wall, [q[0], 29, q[1]], [p[0], 29, p[1]], [p[0], EAVE, p[1]], [q[0], EAVE, q[1]], { uv: [[0, 20.6], [5, 20.6], [5, 4], [0, 4]] });
    M.tri(lead, { p: [p[0], EAVE, p[1]] }, { p: [q[0], EAVE, q[1]] }, { p: [47, RIDGE - 1, 0] }, { flip: true });
  }
  // the chevet: the ambulatory and the ring of chapels round the apse (x 47 .. 72), low walls with a lead roof
  {
    const ring = [];
    for (let k = 0; k <= 14; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 14; const r = k % 2 ? 23.5 : 21.5; ring.push([47 + Math.cos(a) * r * 1.05, Math.sin(a) * AISLE * (r / 23.5)]); }
    for (let k = 0; k + 1 < ring.length; k++) {
      const p = ring[k], q = ring[k + 1];
      M.quad(wall, [q[0], -2, q[1]], [p[0], -2, p[1]], [p[0], AW - 2, p[1]], [q[0], AW - 2, q[1]], { uv: [[0, AW], [7.6, AW], [7.6, 2], [0, 2]] });
      M.quad(lead, [p[0], AW - 2, p[1]], [q[0], AW - 2, q[1]], [47 + (q[0] - 47) * 0.45, 29, q[1] * 0.45], [47 + (p[0] - 47) * 0.45, 29, p[1] * 0.45], { flip: true });
      if (!M.far && k % 2 === 0) M.with(() => { M.translate(p[0], 0, p[1]); pin(AW - 3, 9, 0.7); });
    }
    if (M.near) M.colPrism(ring.slice().reverse().concat([[47, 0]]).reverse(), -2, AW - 2, { topKind: 'roof' });
  }

  // ---- the flying buttresses: an outer pier with its pinnacle at every bay, a middle pier, two flyers each
  const bays = [-42.3, -32.2, -24.6, -16.9, 28.7, 36.1, 43.5];
  for (const s of [1, -1]) for (const x of bays) M.with(() => {
    if (s < 0) M.mirrorZ();
    box(M, stone, x - 1.1, -2, AISLE, x + 1.1, 36, AISLE + 3.2, { skip: { bottom: true } });
    M.colBox(x - 1.1, -2, AISLE, x + 1.1, 36, AISLE + 3.2, { topKind: 'roof' });
    if (!M.far) {
      M.with(() => { M.translate(x, 0, AISLE + 1.6); pin(36, 12, 1.0, stoneL); });
      M.with(() => { M.translate(x, 0, 16.2); prism(M, stone, 4, 1.0, 29, 40, { a0: 45 }); if (M.near) pin(40, 8, 0.8, stoneL); });
      beam(M, stone, [x, 34.5, AISLE + 0.2], [x, 39.5, 16.8], 0.45, 0.4, { up: [1, 0, 0] });
      if (M.near) beam(M, stone, [x, 38.5, 15.6], [x, 42.5, NAVE + 0.1], 0.45, 0.4, { up: [1, 0, 0] });
      else beam(M, stone, [x, 39.5, 16.2], [x, 42.5, NAVE + 0.1], 0.45, 0.4, { up: [1, 0, 0] });
      if (M.near) { beam(M, stone, [x, 31, AISLE + 0.2], [x, 35.5, 16.8], 0.3, 0.3, { up: [1, 0, 0] }); beam(M, stone, [x, 35, 15.6], [x, 38.5, NAVE + 0.1], 0.3, 0.3, { up: [1, 0, 0] }); }
    }
  });
  // pinnacles and a pierced parapet along the clerestory's eaves
  if (M.near) for (const s of [1, -1]) for (let x = TX1 + 4; x < 46; x += 7.6) if (x < -2 || x > 16) M.with(() => { M.translate(x, 0, s * (NAVE + 0.3)); pin(EAVE, 5, 0.45, stoneL); });
  if (!M.far) band(M, stoneL, rect(TX1, -NAVE, 47, NAVE), EAVE - 0.3, EAVE + 0.9, 0.35, { under: false, top: false });

  // ---- the crossing spire (dachreiter): a slender gilded-lead octagon on the ridge, 105 m
  M.with(() => {
    M.translate(7, 0, 0);
    prism(M, lead, 8, 2.4, RIDGE - 4, 80, { r1: 2.0, a0: 22.5 });
    if (!M.far) around(8, (a) => M.with(() => { M.rotateY(a + 22.5); M.translate(2.5, 0, 0); pin(76, 8, 0.25, gilt); }));
    spire(M, lead, 8, 2.1, 80, 25, { a0: 22.5 });
    if (!M.far) { box(M, gilt, -0.06, 104.5, -0.06, 0.06, 107, 0.06); box(M, gilt, -0.6, 106, -0.06, 0.6, 106.15, 0.06); }
  });

  // ---- the west towers: square to 71 m (corner buttresses, lace skin, gables), the octagonal belfry ringed by
  // pinnacles to 110 m, the openwork spire with its galleries, the cross-flower finial
  for (const s of [1, -1]) M.with(() => {
    const cx = (TX0 + TX1) / 2, hx = (TX1 - TX0) / 2;
    M.translate(cx, 0, s * TZ);
    // the square stages: the lace skin on all four faces (inner faces only above the nave's west gable)
    around(4, (a, k) => M.with(() => {
      M.rotateY(a);
      const hw = k % 2 ? THW : hx, hd = k % 2 ? hx : THW;
      const inner = (k === 2 && s > 0) || (k === 0 && s < 0);
      const yb = inner ? EAVE : -2;
      Q(tower, [-hw, yb, hd], [hw, yb, hd], [hw, Y_OCT, hd], [-hw, Y_OCT, hd], [[0, Y_OCT - yb], [2 * hw, Y_OCT - yb], [2 * hw, 0], [0, 0]]);
      // the tower portal at the bottom of the west face
      if (k === 1 && !M.far) M.quad(west, [-5.5, -2, hd + 0.05], [5.5, -2, hd + 0.05], [5.5, 30, hd + 0.05], [-5.5, 30, hd + 0.05], { uv: [[1.5, 45], [13.5, 45], [13.5, 13], [1.5, 13]] });
      if (!M.far) for (const y of [24, 46]) box(M, stoneL, -hw, y, hd - 0.2, hw, y + 0.7, hd + 0.5, { skip: { n: true } });
    }));
    // corner buttresses: stepped piers with pinnacles at 71 m
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => {
      M.translate(sx * hx, 0, sz * THW);
      if (M.far) { box(M, stone, -1.4, -2, -1.4, 1.4, Y_OCT, 1.4, { skip: { bottom: true } }); return; }
      prism(M, tower, 4, 2.6, -2, 46, { r1: 2.2, a0: 45, uvU: 14 }); prism(M, tower, 4, 2.2, 46, Y_OCT, { r1: 1.8, a0: 45, uvU: 12 });
      pin(Y_OCT, 12, 1.4, stoneL);
    });
    // the octagonal belfry with its tall lancets, the eight pinnacle shafts round it
    prism(M, tower, 8, OCT_R, Y_OCT, Y_SPIRE, { a0: 22.5, uvU: 8 * 7.4 });
    if (!M.far) band(M, stoneL, ngon(8, OCT_R + 0.1, 22.5), Y_SPIRE - 1, Y_SPIRE, 0.5, { slope: true });
    around(8, (a) => M.with(() => {
      M.rotateY(a); M.translate(OCT_R + 1.8, 0, 0);
      if (M.far && a % 90 !== 0) return;
      prism(M, stone, 4, 0.9, Y_OCT, 101, { r1: 0.7, a0: 45 });
      spire(M, stoneL, 4, 0.75, 101, 9, { a0: 45 });
      if (M.near) beam(M, stone, [0, 92, 0], [-1.8, 96, 0], 0.25, 0.25, { up: [0, 0, 1] });
    }));
    // the spire: an octagonal pyramid of open tracery (cut-out), ribs at the edges, galleries, the finial
    const rB = OCT_R - 0.6, hS = 150 - Y_SPIRE;
    spire(M, M.far ? stone : lace, 8, rB, Y_SPIRE, hS, { a0: 22.5 });
    if (!M.far) around(8, (a) => M.with(() => { M.rotateY(a + 22.5); beam(M, stoneL, [rB, Y_SPIRE, 0], [0.3, 150, 0], 0.35, 0.15); }));
    if (!M.far) for (const y of M.near ? [106, 112.7, 117.8, 123.4, 131, 140] : [112.7, 123.4]) { const r = rB * (1 - (y - Y_SPIRE) / hS); prism(M, stoneL, 8, r + 0.5, y, y + 0.6, { r1: r + 0.3, a0: 22.5, top: M.near ? stoneL : null }); }
    // the cross-flower finial (Kreuzblume): a knob with four leaf arms and a pointed top
    prism(M, stoneL, 8, 0.9, 148, 151, { r1: 0.6, a0: 22.5 });
    if (!M.far) around(4, (a) => M.with(() => { M.rotateY(a); beam(M, stoneL, [0, 152.2, 0], [2.6, 153.2, 0], 0.45, 0.2); }));
    lathe(M, stoneL, [[0.6, 151], [1.3, 152.6], [0.9, 154.2], [0.4, 155.6], [0.01, Y_TOP]], { segs: M.seg(8, 4) });
    // collision: the square tower and the octagon (steep: Mario slides off the spire)
    M.colBox(-hx - 1.2, -2, -THW - 1.2, hx + 1.2, Y_OCT, THW + 1.2, { topKind: 'floor' });
    M.colPrism(ngon(8, OCT_R, 22.5), Y_OCT, Y_SPIRE, { topKind: 'roof' });
  });
  // the west front between the towers: the main portal and window, the nave's west gable
  M.quad(west, [TX0 + 0.8, -2, -TZ + THW], [TX0 + 0.8, -2, TZ - THW], [TX0 + 0.8, EAVE, TZ - THW], [TX0 + 0.8, EAVE, -TZ + THW], { uv: [[1.4, 45.5], [13.6, 45.5], [13.6, -2], [1.4, -2]] });
  M.tri(tower, { p: [TX0 + 0.8, EAVE, -TZ + THW], uv: [0, 16] }, { p: [TX0 + 0.8, EAVE, TZ - THW], uv: [9, 16] }, { p: [TX0 + 0.8, RIDGE + 4, 0], uv: [4.5, 0] });
  M.quad(lead, [TX0 + 0.8, EAVE, NAVE * 0.5], [TX1, EAVE, NAVE * 0.5], [TX1, RIDGE, 0], [TX0 + 0.8, RIDGE, 0]);
  M.quad(lead, [TX1, EAVE, -NAVE * 0.5], [TX0 + 0.8, EAVE, -NAVE * 0.5], [TX0 + 0.8, RIDGE, 0], [TX1, RIDGE, 0]);

  // ---- collision: the aisles, the clerestory, the roofs
  M.colPrism(aisleRing.slice().reverse(), -2, AW, { topKind: 'roof' });
  M.colBox(TX1, AW, -NAVE, 47, EAVE, NAVE, { top: false });
  M.colBox(-1, AW, -41.5, 15, EAVE, 41.5, { top: false });
  M.colBox(TX0, -2, -TZ + THW, TX1, EAVE, TZ - THW, { top: false });
  M.colQuad('roof', [TX1, EAVE, NAVE], [55, EAVE, NAVE], [55, RIDGE, 0], [TX1, RIDGE, 0]);
  M.colQuad('roof', [55, EAVE, -NAVE], [TX1, EAVE, -NAVE], [TX1, RIDGE, 0], [55, RIDGE, 0]);

  // ---- placement
  M.footprint(OSM);
  M.solid(OSM);
  M.proxy(aisleRing, 30);
  M.proxy(rect(TX0, -TZ - THW, TX1, TZ + THW), 100);
  M.spot('view', [-170, 1.7, 40]);
  void face;
}

// the outline (OSM way 4532022 in the model frame, simplified 0.8 m)
const OSM = [[45.6,-26.4],[42.6,-26.4],[42.6,-22.9],[37.3,-23],[37.3,-26.5],[35.1,-26.5],[35,-23],[29.9,-22.9],[29.8,-26.7],[27.7,-26.7],[27.7,-23.5],[24.6,-23.6],[23.2,-25.2],[23.2,-28.3],[26,-28.3],[26.1,-31.2],[23.3,-31.3],[23.5,-35.1],[26.1,-36.5],[26.2,-39.3],[24.4,-39.4],[24.2,-41.7],[20.6,-41.3],[18.8,-37.8],[17.1,-37.8],[14.8,-41.8],[11.8,-41.9],[8.7,-37.9],[6,-38.9],[4,-38],[1.2,-41.9],[-1.3,-41.9],[-4.2,-38],[-6,-38],[-8.1,-41.9],[-11.1,-41.9],[-11.3,-39.7],[-13.9,-39.7],[-14,-36.9],[-10.4,-35.5],[-10.5,-31.6],[-14,-31.7],[-14.1,-28.7],[-10.4,-28.6],[-10.5,-25.8],[-12,-24],[-15.8,-24.1],[-15.8,-27.5],[-18,-27.5],[-18,-24],[-23.5,-24],[-23.5,-27.4],[-25.7,-27.4],[-25.7,-24],[-31,-24],[-31.1,-27.5],[-33.3,-27.5],[-33.3,-24],[-38.7,-23.9],[-38.8,-27.6],[-40.9,-27.6],[-41,-24.1],[-43.7,-24.1],[-43.8,-26.3],[-46.1,-26],[-47.8,-27.6],[-48.1,-30.9],[-52,-30],[-52.1,-25.5],[-62.5,-25.6],[-61.6,-28.7],[-64.6,-28.1],[-64.6,-29.3],[-67.9,-29.2],[-67.1,-26.4],[-69.1,-24.3],[-72.6,-25.4],[-71.8,-23.9],[-72.6,-21.4],[-69.1,-22],[-69.2,-15.2],[-70,-15.2],[-69,-8.3],[-71.9,-8.9],[-71.8,-5.4],[-69.5,-6],[-69.4,6.5],[-71.4,5.8],[-71.3,9.7],[-68.4,9],[-68.2,14.8],[-69.2,14.8],[-69.2,16.1],[-68.2,16.1],[-67.9,22.5],[-71,22],[-71,25.9],[-68.8,25.4],[-68.2,29.8],[-65,29.9],[-64.3,28.6],[-62,29.1],[-61.8,26.3],[-59.1,26.3],[-57.8,27.6],[-57.1,26.3],[-51.7,26.3],[-51.2,29.9],[-48.1,29.9],[-47.3,26.1],[-46,24.8],[-43.6,25.6],[-43.3,23.1],[-40.8,23.1],[-40.8,26.6],[-38.6,26.7],[-38.5,23.2],[-33,23.1],[-32.9,26.6],[-30.7,26.7],[-30.7,23.1],[-25.4,23.1],[-25.4,26.8],[-23.2,26.8],[-23.2,23.1],[-17.7,23.1],[-17.7,26.8],[-15.4,26.8],[-15.5,23.3],[-11.6,23.2],[-10.1,24.9],[-10.3,28.3],[-13.5,28.3],[-13.5,31.2],[-10.3,31.2],[-10.4,37.1],[-13.6,37.2],[-13.6,39.8],[-10.4,39.9],[-10.4,43],[-7.9,43],[-6,38.6],[-3,39.9],[-2.8,43.7],[1.8,42.5],[4,38.8],[6.2,39.6],[8.3,38.8],[10.5,42.9],[14.8,43.8],[15.2,40.3],[18.1,39],[19.7,43.8],[22.7,43.8],[22.7,40.6],[25.4,40.7],[25.3,38],[22.6,36.4],[22.7,30.9],[25.6,30.9],[25.6,28.8],[22.8,28.7],[22.9,25.7],[24.3,24.1],[27.5,24.2],[27.5,27.3],[29.6,27.3],[29.7,24.2],[35,24.2],[35,27.4],[37.2,27.4],[37.2,24.2],[42.4,24.2],[42.4,27.5],[44.6,27.5],[44.6,24.5],[49.7,23.4],[50.2,24.8],[51.7,24.2],[51.1,22.8],[52.6,21.4],[52.9,22.3],[55.5,21.6],[55.3,20.5],[57.4,22.8],[59,22.5],[58.8,20.9],[63.3,19.2],[62.1,18.1],[62.6,16.3],[64.8,15.3],[64,14.5],[67,15.3],[68.8,10.9],[70.3,11.1],[68.4,7.4],[69.4,7.6],[70,5.5],[69.2,5.2],[70.4,3.7],[71.9,4.4],[72.5,2.9],[71,2.3],[71,-0.5],[72.5,-1.1],[72.1,-2.4],[70.6,-1.8],[69.3,-3],[70.3,-3.2],[69.5,-5.8],[68.7,-5.6],[69.2,-7.6],[70.5,-7.7],[70.3,-9.3],[68.9,-9.1],[67.5,-11.4],[68.5,-12.6],[67.4,-13.7],[66.3,-12.5],[64.1,-13.2],[64.8,-13.8],[63.3,-15.4],[62.6,-14.8],[62.1,-16.7],[63.2,-17.6],[58.8,-19.4],[58.8,-20.8],[55.2,-19.1],[55.5,-19.9],[52.8,-19.9],[50.4,-23.3],[49.8,-22],[47.7,-22],[47.7,-23.2],[45.6,-23.6]];
