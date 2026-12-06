// Tower Bridge, London (1886-1894): a bascule and suspension bridge over the Thames. Two Victorian Gothic towers
// (65 m) clad in Portland stone and granite stand on boat-shaped piers in the river, each with four corner turrets
// under pointed slate roofs, tall pointed windows and a steep central roof; the two high-level walkways (42 m)
// of pale-blue and white lattice girders join them over the bascule road deck; the side spans hang from curved
// suspension chains running down from the towers to the small abutment towers on the banks. Model frame: x along
// the bridge (north bank at +x, compass 22.7 deg), the middle of the bascule span at the origin. Layout from
// OSM (way 378541210 + building:parts: towers 9-47 m, roofs to 65 m, turrets 36-58 m, walkways 40-45 m).
import { box, prism, spire, beam, rect, ngon, around } from '../lib/shapes.mjs';
import { band, quadN, parapet } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'tower_bridge', name: 'Tower Bridge', wikidata: 'Q83125',
  lat: 51.505515, lon: -0.075363, bearing: -67.3, heightM: 65,
  osm: ['way/378541210'], refRadius: 180,
  lodM: { near: 55, mid: 160, far: 500 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  flatten: false,
  budget: { near: 5000, mid: 2200, far: 900 },
};

const STONE = hex('#c9c1ae'), GRANITE = hex('#9b968c'), BLUE = hex('#5d8fc0'), WHITE = hex('#f0f0ec'), SLATE = hex('#4b5560');
const TX = 41, THX = 5.5, THZ = 10, DECK = 8.6, WY0 = 40, WY1 = 45, AX = 138;

export function build(M) {
  // ---- textures
  M.tex('tower', () => {
    // a tower face bay (10 x 12 m): tall paired pointed windows with stone mullions, string courses, ashlar
    const c = new Canvas(32, 64, STONE);
    c.ashlar(4, 12, 0.92, { seed: 3, vary: 0.04 });
    for (const x of [6, 18]) { c.arch(x - 1, x + 9, 58, 18, scale(STONE, 0.8), true); c.arch(x, x + 8, 57, 20, hex('#2d3138'), true); c.rect(x + 3.6, 22, 0.8, 35, scale(STONE, 0.85)); }
    c.rect(0, 0, 32, 3, scale(STONE, 1.05)).rect(0, 60, 32, 4, scale(GRANITE, 1.0));
    c.grain(0.05, 1.5, 4); c.fmt = 'ci4'; return c;
  });
  M.tex('lattice', () => {
    // the walkways' and chains' girders: pale blue frame, white diagonal lattice (cut out between the bars)
    const c = new Canvas(32, 16, BLUE);
    c.rect(0, 0, 32, 2, BLUE).rect(0, 14, 32, 2, BLUE);
    c.cut((x, y) => { if (y < 2 || y > 14) return false; const u = x % 8, v = y - 2; return Math.abs(u - v * 8 / 12) > 1.1 && Math.abs(u - (8 - v * 8 / 12)) > 1.1 && u > 0.8; });
    c.map((x, y, col) => (y >= 2 && y <= 14 ? WHITE : col));
    c.fmt = 'ci4'; return c;
  });
  M.tex('slate', () => { const c = new Canvas(16, 16, SLATE); c.map((x, y, col) => (y % 4 === 0 ? scale(col, 0.8) : (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0 ? scale(col, 0.88) : col)); c.fmt = 'ci4'; return c; });
  M.tex('road', () => { const c = new Canvas(32, 32, hex('#55565a')); c.grain(0.08, 1.5, 3); c.rect(15, 0, 2, 16, hex('#e9e6d6')); c.rect(0, 0, 2, 32, hex('#e9e6d6')).rect(30, 0, 2, 32, hex('#e9e6d6')); c.fmt = 'ci4'; return c; });
  M.tex('granite', () => { const c = new Canvas(32, 32, GRANITE); c.ashlar(6, 14, 0.82, { seed: 7, vary: 0.08 }).grain(0.07, 2, 5); c.fmt = 'ci4'; return c; });
  const tower = M.mat('tower', { tex: 'tower', texM: [10, 12] });
  const lattice = M.mat('lattice', { tex: 'lattice', texM: [4, 2], layer: 'alpha', cull: false, cmt: 2 });
  const chainM = M.mat('chain', { tex: 'lattice', texM: [1.4, 4], layer: 'alpha', cull: false });
  const slate = M.mat('slate', { tex: 'slate', texM: [2, 2] });
  const road = M.mat('road', { tex: 'road', texM: [8, 8] });
  const granite = M.mat('granite', { tex: 'granite', texM: [4, 4] });
  const stone = M.mat('stone', { color: STONE });
  const blue = M.mat('blue', { color: BLUE });
  const white = M.mat('white', { color: WHITE });
  const gilt = M.mat('gilt', { color: hex('#c9a24a') });

  // ---- the two main towers on their piers
  for (const s of [1, -1]) M.with(() => {
    M.translate(s * TX, 0, 0);
    // the boat-shaped granite pier in the river, to the deck
    const pier = [[-9, -16], [9, -16], [11, -12], [11, 12], [9, 16], [-9, 16], [-11, 12], [-11, -12]].map(([x, z]) => [x * 0.75, z * 1.2]);
    const pr = pier.map(([x, z]) => [z, -x]);   // (long axis along the river: z)
    void pr;
    box(M, granite, -8.5, -8, -19, 8.5, DECK - 0.4, 19, { skip: { bottom: true } });
    for (const sz of [1, -1]) M.with(() => { if (sz < 0) M.mirrorZ(); prism(M, granite, 4, 8.5 * Math.SQRT2 * 0.72, -8, DECK - 0.4, { a0: 45 }); });
    M.colBox(-8.5, -8, -19, 8.5, DECK - 0.4, 19, { topKind: 'floor' });
    // the tower body (9 .. 47): Gothic faces, the road arch through it (deck .. 20 m)
    for (const sz of [1, -1]) M.with(() => {
      if (sz < 0) M.mirrorZ();
      // the faces along the river (+z side): with a pointed window grid
      (M.far ? M.quad.bind(M) : (m, a, b, c, d, o) => quadN(M, m, a, b, c, d, { ...o, cell: M.near ? 6 : 14 }))(tower, [-THX, DECK, THZ], [THX, DECK, THZ], [THX, 47, THZ], [-THX, 47, THZ], { uv: [[0, 47 - DECK], [2 * THX, 47 - DECK], [2 * THX, 0], [0, 0]] });
    });
    for (const sx of [1, -1]) M.with(() => {
      if (sx < 0) M.mirrorX();
      // the bridge-facing faces: above the road arch
      M.quad(tower, [THX, 20, THZ - 3], [THX, 20, -THZ + 3], [THX, 47, -THZ + 3], [THX, 47, THZ - 3], { uv: [[0, 27], [14, 27], [14, 0], [0, 0]] });
      for (const sz of [1, -1]) M.quad(tower, [THX, DECK, sz * (THZ - 3)], [THX, DECK, sz * THZ], [THX, 47, sz * THZ], [THX, 47, sz * (THZ - 3)].slice(), { uv: [[0, 38], [3, 38], [3, 0], [0, 0]], flip: sz < 0 });
      // the arch soffit
      M.quad(stone, [THX, 20, THZ - 3], [-THX, 20, THZ - 3], [-THX, 20, -THZ + 3], [THX, 20, -THZ + 3].slice(), { flip: true });
    });
    for (const sz of [1, -1]) M.quad(stone, [-THX, DECK, sz * (THZ - 3)], [THX, DECK, sz * (THZ - 3)], [THX, 20, sz * (THZ - 3)], [-THX, 20, sz * (THZ - 3)], { flip: sz > 0 });
    if (!M.far) for (const y of [20, 30, 36]) band(M, stone, rect(-THX, -THZ, THX, THZ), y - 0.4, y + 0.3, 0.3, { under: false });
    // the corner turrets (octagonal, corbelled out at 36 m, to 50 m) with their pointed slate roofs and finials
    for (const [cx, cz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => {
      M.translate(cx * THX, 0, cz * THZ);
      prism(M, M.far ? stone : tower, M.near ? 8 : 6, 1.9, DECK, 50, { a0: 22.5, uvU: 6 });
      if (!M.far) prism(M, stone, 8, 2.3, 49.5, 50.5, { a0: 22.5, top: stone });
      spire(M, slate, M.near ? 8 : 6, 2.2, 50.5, 7.5, { a0: 22.5 });
      if (!M.far) { prism(M, gilt, 4, 0.08, 58, 59.5, { a0: 45 }); }
    });
    // the steep central roof with its lucarnes, the lantern and the spire finial (65 m)
    box(M, stone, -THX, 47, -THZ, THX, 47.6, THZ, { skip: { bottom: true }, top: slate });
    M.quad(slate, [THX, 47.6, THZ], [THX, 47.6, -THZ], [1.2, 61, -1.2], [1.2, 61, 1.2]);
    M.quad(slate, [-THX, 47.6, -THZ], [-THX, 47.6, THZ], [-1.2, 61, 1.2], [-1.2, 61, -1.2]);
    M.quad(slate, [-THX, 47.6, THZ], [THX, 47.6, THZ], [1.2, 61, 1.2], [-1.2, 61, 1.2]);
    M.quad(slate, [THX, 47.6, -THZ], [-THX, 47.6, -THZ], [-1.2, 61, -1.2], [1.2, 61, -1.2]);
    if (!M.far) for (const sz of [1, -1]) for (const x of M.near ? [-2.5, 2.5] : [0]) M.with(() => {
      const zz = sz * (THZ * 0.62);
      M.quad(stone, [x - 1.2, 52, zz], [x + 1.2, 52, zz], [x + 1.2, 54.5, zz], [x - 1.2, 54.5, zz], { flip: sz < 0 });
      M.tri(slate, { p: [x - 1.4, 54.5, zz] }, { p: [x + 1.4, 54.5, zz] }, { p: [x, 56.5, zz] }, { flip: sz < 0 });
    });
    prism(M, gilt, 4, 0.25, 61, 65, { r1: 0.05, a0: 45 });
    M.colBox(-THX - 1.9, DECK, -THZ - 1.9, THX + 1.9, 47.6, -THZ + 3, { topKind: 'roof' });
    M.colBox(-THX - 1.9, DECK, THZ - 3, THX + 1.9, 47.6, THZ + 1.9, { topKind: 'roof' });
    M.colBox(-THX, 20, -THZ + 3, THX, 47.6, THZ - 3, { top: false });
  });

  // ---- the high-level walkways (40 .. 45 m) between the towers: lattice girders, a roof and a floor
  for (const sz of [1, -1]) M.with(() => {
    if (sz < 0) M.mirrorZ();
    const z0 = 4.5, z1 = 9.5, x0 = -TX + THX, x1 = TX - THX, L = x1 - x0;
    M.quad(lattice, [x0, WY0, z1], [x1, WY0, z1], [x1, WY1, z1], [x0, WY1, z1], { uv: [[0, 2], [L, 2], [L, 0], [0, 0]] });
    M.quad(lattice, [x1, WY0, z0], [x0, WY0, z0], [x0, WY1, z0], [x1, WY1, z0], { uv: [[0, 2], [L, 2], [L, 0], [0, 0]] });
    box(M, blue, x0, WY1, z0 - 0.2, x1, WY1 + 0.5, z1 + 0.2, { skip: { bottom: false } });
    box(M, blue, x0, WY0 - 0.5, z0 - 0.2, x1, WY0, z1 + 0.2, { skip: { top: false } });
    M.colBox(x0, WY0 - 0.5, z0, x1, WY0, z1, { topKind: 'floor' });
    M.colQuad('wall', [x0, WY0, z1], [x1, WY0, z1], [x1, WY1, z1], [x0, WY1, z1]);
    M.colQuad('wall', [x1, WY0, z0], [x0, WY0, z0], [x0, WY1, z0], [x1, WY1, z0]);
  });

  // ---- the road deck: the bascules between the towers, the side spans, the abutments, blue railings
  const DW = 9;
  const deck = (x0, x1) => {
    box(M, blue, x0, DECK - 1.6, -DW, x1, DECK, DW, { skip: { top: true } });
    M.quad(road, [x0, DECK, DW], [x1, DECK, DW], [x1, DECK, -DW], [x0, DECK, -DW], { uv: [[0, 18], [x1 - x0, 18], [x1 - x0, 0], [0, 0]], flip: true });
    M.colBox(x0, DECK - 1.6, -DW, x1, DECK, DW, { topKind: 'floor' });
    if (!M.far) for (const sz of [1, -1]) { parapet(M, M.near ? blue : blue, [[x0, sz * (DW - 0.2)], [x1, sz * (DW - 0.2)]], DECK, 1.2, 0.2); }
    M.colQuad('wall', [x0, DECK, DW - 0.1], [x1, DECK, DW - 0.1], [x1, DECK + 1.2, DW - 0.1], [x0, DECK + 1.2, DW - 0.1].slice());
    M.colQuad('wall', [x1, DECK, -DW + 0.1], [x0, DECK, -DW + 0.1], [x0, DECK + 1.2, -DW + 0.1], [x1, DECK + 1.2, -DW + 0.1]);
  };
  deck(-TX + THX, TX - THX);
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorX();
    deck(TX - THX, AX + 22);
    // the abutment tower on the bank: a small Gothic block with corner turrets and a hipped roof
    box(M, tower, AX - 4, -6, -10, AX + 4, 22, 10, { skip: { bottom: true } });
    M.quad(slate, [AX + 4, 22, 10], [AX + 4, 22, -10], [AX, 29, -6], [AX, 29, 6]);
    M.quad(slate, [AX - 4, 22, -10], [AX - 4, 22, 10], [AX, 29, 6], [AX, 29, -6]);
    M.tri(slate, { p: [AX - 4, 22, 10] }, { p: [AX + 4, 22, 10] }, { p: [AX, 29, 6] });
    M.tri(slate, { p: [AX + 4, 22, -10] }, { p: [AX - 4, 22, -10] }, { p: [AX, 29, -6] });
    for (const [x, z] of [[AX - 4, 10], [AX + 4, 10], [AX - 4, -10], [AX + 4, -10]]) M.with(() => { M.translate(x, 0, z); prism(M, stone, 6, 1.3, DECK, 24, { a0: 30 }); spire(M, slate, 6, 1.5, 24, 4.5, { a0: 30 }); });
    M.colBox(AX - 4, -6, -10, AX + 4, 22, -DW, { topKind: 'roof' }); M.colBox(AX - 4, -6, DW, AX + 4, 22, 10, { topKind: 'roof' });
    // the embankment under the approach (granite), the side span's land pier
    box(M, granite, AX + 4, -6, -DW, AX + 22, DECK - 1.6, DW, { skip: { bottom: true, top: true } });
    // the suspension chains: a curve from the main tower down over the side span and up to the abutment
    for (const sz of [1, -1]) {
      const z = sz * (DW + 0.4), P = (t) => { const x = TX + THX + (AX - 4 - TX - THX) * t; const y = 38 * (1 - t) * (1 - t) - 5 * 2 * t * (1 - t) + 21 * t * t; return [x, y, z]; };
      const n = M.near ? 10 : M.mid ? 6 : 4;
      for (let k = 0; k < n; k++) beam(M, M.far ? blue : chainM, P(k / n), P((k + 1) / n), 0.7, 0.7, { up: [0, 0, 1] });
      if (!M.far) for (let k = 1; k < n; k++) { const p = P(k / n); if (p[1] > DECK + 1.5) beam(M, white, [p[0], DECK, z], [p[0], p[1] - 0.6, z], 0.12); }
    }
  });

  // ---- placement
  const OSMR = [[-160, -10], [160, -10], [160, 10], [-160, 10]];
  M.footprint(OSMR);
  for (const s of [1, -1]) { M.solid(rect(s * TX - 9, -19, s * TX + 9, 19)); M.solid(rect(s * AX - 4, -10, s * AX + 4, 10)); }
  for (const s of [1, -1]) M.proxy(rect(s * TX - THX, -THZ, s * TX + THX, THZ), 47, { roofed: true });
  M.spot('view', [0, 12, 140]);
  M.spot('star', [0, WY0 + 0.1, 7]);
  void ngon; void around; void mix;
}
