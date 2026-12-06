// Sultan Ahmed Mosque (the Blue Mosque), Istanbul (1616, Sedefkâr Mehmed Ağa). The cascade of domes: the central
// dome (23.5 m across, 43 m high) on its window drum, four semi-domes around it each with its exedrae, four weight
// turrets with lanterns at the central square's corners, corner domes; the courtyard as large as the prayer hall,
// with its portico of small domes, the hexagonal ablution fountain and the gate; six minarets (three balconies
// at the hall, two at the courtyard's far corners). Light grey stone, grey lead, gilded finials.
// Layout from OSM (relation 18055570: 114 x 65 m, the axis to the qibla, south-east).
import { box, prism, lathe, dome, rect, ngon, around, semidome, minaret, extrude, polyFill } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'blue_mosque', name: 'Sultan Ahmed Mosque', wikidata: 'Q170474',
  lat: 41.005408, lon: 28.976652, bearing: 43.6, heightM: 64,
  osm: ['relation/18055570'], refRadius: 110,
  lodM: { near: 55, mid: 140, far: 300 },
  budget: { near: 4600, mid: 2500, far: 900 }, // (six minarets and the cascade of domes)
  fit: { maxShiftM: 6, maxTurnDeg: 4 },
};

const STONE = hex('#dcd6c9'), STONE_D = hex('#b9b2a2'), LEAD = hex('#7c838b'), GOLD = hex('#d8ae46');
const H = { x0: 2, x1: 57, hz: 32.5, h: 22 };        // the prayer hall
const K = { x0: -57, x1: 0, hz: 32.5, h: 9.5 };      // the courtyard
const DC = [29.5, 0], R = 11.75;                      // the central dome

export function build(M) {
  M.tex('wall', () => {
    // the hall's walls: two tiers of arched windows (the lower with grilles), string course, a plinth
    const c = new Canvas(32, 64, STONE);
    c.ashlar(4, 12, 0.92, { seed: 7, vary: 0.04 });
    for (const x of [4, 18]) { c.arch(x, x + 10, 54, 40, STONE_D); c.arch(x + 1, x + 9, 53, 41, hex('#353a42')); c.rect(x + 1, 47, 8, 1, STONE_D); }
    for (const x of [6, 20]) { c.arch(x, x + 6, 26, 16, hex('#353a42')); }
    c.ellipse(16, 10, 2.2, 2.2, hex('#353a42'));
    c.rect(0, 33, 32, 2, STONE_D); c.rect(0, 60, 32, 4, STONE_D);
    c.fmt = 'ci4'; return c;
  });
  M.tex('drum', () => { const c = new Canvas(32, 16, STONE); for (const x of [3, 19]) c.arch(x, x + 10, 15, 6, hex('#30353d')); c.rect(0, 0, 2, 16, STONE_D); c.rect(16, 0, 2, 16, STONE_D); c.fmt = 'ci4'; return c; });
  M.tex('lead', () => { const c = new Canvas(16, 32, LEAD); c.map((x, y, col) => (x % 8 === 0 ? scale(col, 1.18) : y % 8 === 0 ? scale(col, 0.92) : col)).grain(0.05, 2, 6); c.fmt = 'ci4'; return c; });
  M.tex('arcade', () => {
    // the courtyard portico seen from inside: pointed arches on columns, the dark gallery behind
    const c = new Canvas(32, 32, STONE);
    for (const x of [0, 16]) { c.arch(x + 2, x + 14, 32, 12, hex('#4a4740'), true); c.rect(x, 12, 2, 20, STONE); }
    c.map((x, y, col) => (y < 6 && (x + y) % 6 === 0 ? STONE_D : col));
    c.fmt = 'ci4'; return c;
  });
  M.tex('paving', () => { const c = new Canvas(32, 32, hex('#e4e0d6')); c.ashlar(8, 8, 0.9, { seed: 4, vary: 0.04 }); c.fmt = 'ci4'; return c; });
  M.tex('minaret', () => { const c = new Canvas(16, 32, STONE); c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.93) : y % 8 === 0 ? scale(col, 0.9) : col)); c.fmt = 'ci4'; return c; });
  const wall = M.mat('wall', { tex: 'wall', texM: [7, 22], cmt: 2 });
  const drum = M.mat('drum', { tex: 'drum', texM: [4.6, 3.2], cmt: 2 });
  const lead = M.mat('lead', { tex: 'lead', texM: [2.5, 5] });
  const arcade = M.mat('arcade', { tex: 'arcade', texM: [6, 6], cmt: 2 });
  const paving = M.mat('paving', { tex: 'paving', texM: [3, 3] });
  const minM = M.mat('minaret', { tex: 'minaret', texM: [2.5, 5] });
  const stone = M.mat('stone', { color: STONE });
  const stoneD = M.mat('stoneD', { color: STONE_D });
  const leadP = M.mat('leadP', { color: LEAD });
  const gold = M.mat('gold', { color: GOLD });

  // ---- the prayer hall
  const hall = rect(H.x0, -H.hz, H.x1, H.hz);
  extrude(M, wall, hall, -1, H.h);
  box(M, leadP, H.x0, H.h, -H.hz, H.x1, H.h + 0.8, H.hz, { skip: { bottom: true } });
  M.colPrism(hall, -1, H.h + 0.8, { topKind: 'roof' });
  // the central dome on its drum, the finial
  M.with(() => {
    M.translate(DC[0], 0, DC[1]);
    box(M, stoneD, -R - 1, H.h, -R - 1, R + 1, 31, R + 1, { skip: { bottom: true } });
    prism(M, drum, M.seg(20, 10), R + 0.4, 31, 35.5, { smooth: true, uvU: (R + 0.4) * Math.PI * 2 });
    if (!M.far) prism(M, stoneD, M.seg(20, 10), R + 0.9, 35.3, 36, { smooth: true });
    dome(M, lead, R, 7.2, 35.5, { segs: M.seg(20, 10), rings: M.seg(6, 3) });
    lathe(M, gold, [[0.5, 42.6], [0.3, 43.6], [0.45, 44.6], [0.05, 46]], { segs: M.seg(6, 4) });
    // four semi-domes (each on a half drum) and two exedrae each
    around(4, (a) => M.with(() => {
      M.rotateY(a); M.translate(R, 0, 0);
      lathe(M, drum, [[R, 27], [R, 29.5]], { segs: M.seg(12, 6), a0: -90, a1: 90 });
      semidome(M, lead, R, 29.5, { rise: 6, segs: M.seg(12, 6), rings: M.seg(4, 2) });
      if (!M.far) for (const s of [-1, 1]) M.with(() => { M.translate(6.5, 0, s * 7.2); M.rotateY(s * 45); lathe(M, stone, [[4.6, H.h], [4.6, 24.5]], { segs: M.seg(8, 5), a0: -90, a1: 90 }); semidome(M, lead, 4.6, 24.5, { rise: 3, segs: M.seg(8, 5), rings: 2 }); });
    }));
    // the four weight turrets (octagonal, a lantern dome on top) at the square's corners
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => {
      M.translate(sx * (R + 1.5), 0, sz * (R + 1.5));
      prism(M, stone, 8, 2.6, H.h, 36, { a0: 22.5, top: stoneD });
      if (!M.far) prism(M, stoneD, 8, 1.9, 36, 38.5, { a0: 22.5 });
      dome(M, lead, 2.1, 1.8, 38.5, { segs: M.seg(8, 6), rings: 2, tip: 1.2 });
    });
    // the corner domes over the corner bays
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => { M.translate(sx * 20, 0, sz * 20); prism(M, stoneD, 8, 6.2, H.h, 24.5, { a0: 22.5 }); dome(M, lead, 6, 3.4, 24.5, { segs: M.seg(12, 6), rings: M.seg(3, 2) }); });
    M.colPrism(ngon(12, R + 1), H.h, 35.5, { topKind: 'roof' });
  });

  // ---- the courtyard: outer walls (the gate in the middle of the north-west side), the portico with its small
  // domes inside, the paved court, the fountain
  const kIn = { x0: K.x0 + 6, x1: K.x1 - 6, hz: K.hz - 6 };
  // outer walls (outward) -- the gate gap at x = K.x0, |z| < 4
  M.quad(wall, [K.x0, -1, K.hz], [K.x1, -1, K.hz], [K.x1, K.h, K.hz], [K.x0, K.h, K.hz], { uv: [[0, 22], [57, 22], [57, 22 - K.h - 1], [0, 22 - K.h - 1]] });
  M.quad(wall, [K.x1, -1, -K.hz], [K.x0, -1, -K.hz], [K.x0, K.h, -K.hz], [K.x1, K.h, -K.hz], { uv: [[0, 22], [57, 22], [57, 22 - K.h - 1], [0, 22 - K.h - 1]] });
  for (const s of [1, -1]) M.with(() => { if (s < 0) M.mirrorZ(); M.quad(wall, [K.x0, -1, 4], [K.x0, -1, K.hz], [K.x0, K.h, K.hz], [K.x0, K.h, 4], { uv: [[0, 22], [28.5, 22], [28.5, 22 - K.h - 1], [0, 22 - K.h - 1]] }); M.colQuad('wall', [K.x0, -1, 4], [K.x0, -1, K.hz], [K.x0, K.h, K.hz], [K.x0, K.h, 4]); });
  M.colQuad('wall', [K.x0, -1, K.hz], [K.x1, -1, K.hz], [K.x1, K.h, K.hz], [K.x0, K.h, K.hz]);
  M.colQuad('wall', [K.x1, -1, -K.hz], [K.x0, -1, -K.hz], [K.x0, K.h, -K.hz], [K.x1, K.h, -K.hz]);
  // the portico's roof ring (flat lead) and the inner arcade facing the court
  const ring = [[K.x0, K.hz], [K.x1, K.hz], [K.x1, kIn.hz], [kIn.x0, kIn.hz]];
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    M.quad(leadP, [K.x0, K.h, kIn.hz], [K.x0, K.h, K.hz], [K.x1, K.h, K.hz], [K.x1, K.h, kIn.hz], { flip: true });
    M.quad(arcade, [kIn.x1, 0, kIn.hz], [kIn.x0, 0, kIn.hz], [kIn.x0, K.h, kIn.hz], [kIn.x1, K.h, kIn.hz], { uv: [[0, K.h], [kIn.x1 - kIn.x0, K.h], [kIn.x1 - kIn.x0, 0], [0, 0]] });
    M.colFloor([[K.x0, kIn.hz], [K.x0, K.hz], [K.x1, K.hz], [K.x1, kIn.hz]], K.h, 'roof');
  });
  void ring;
  M.quad(leadP, [K.x0, K.h, -kIn.hz], [K.x0, K.h, kIn.hz], [kIn.x0, K.h, kIn.hz], [kIn.x0, K.h, -kIn.hz], { flip: true });
  M.quad(arcade, [kIn.x0, 0, kIn.hz], [kIn.x0, 0, -kIn.hz], [kIn.x0, K.h, -kIn.hz], [kIn.x0, K.h, kIn.hz], { uv: [[0, K.h], [2 * kIn.hz, K.h], [2 * kIn.hz, 0], [0, 0]], flip: true });
  M.quad(arcade, [kIn.x1, 0, -kIn.hz], [kIn.x1, 0, kIn.hz], [kIn.x1, K.h, kIn.hz], [kIn.x1, K.h, -kIn.hz], { uv: [[0, K.h], [2 * kIn.hz, K.h], [2 * kIn.hz, 0], [0, 0]], flip: true });
  // the court's paving (a little raised) and its collision
  polyFill(M, paving, rect(K.x0 + 0.2, -K.hz + 0.2, K.x1, K.hz - 0.2), 0.12);
  M.colFloor(rect(K.x0, -K.hz, K.x1, K.hz), 0.12, 'floor');
  // the portico's small domes: along the four sides (26)
  const sd = (x, z) => M.with(() => { M.translate(x, 0, z); dome(M, lead, 2.6, 2.0, K.h, { segs: M.near ? 7 : 5, rings: M.near ? 2 : 1 }); });
  if (!M.far) {
    for (let k = 0; k < 8; k++) { const x = K.x0 + 3.5 + (k * (K.x1 - K.x0 - 7)) / 7; sd(x, K.hz - 3); sd(x, -K.hz + 3); }
    for (let k = 1; k < 5; k++) { const z = -K.hz + 3 + (k * (2 * K.hz - 6)) / 5; sd(K.x0 + 3, z); sd(K.x1 - 3, z); }
  }
  // the hexagonal fountain (şadırvan) in the court with its little dome on columns
  M.with(() => {
    M.translate((K.x0 + K.x1) / 2, 0, 0);
    prism(M, stoneD, 6, 3.4, 0, 1.0, { top: stone });
    if (M.near) around(6, (a) => M.with(() => { M.rotateY(a); M.translate(3.0, 0, 0); prism(M, stone, 4, 0.22, 1, 4.6, { a0: 45 }); }));
    prism(M, stone, 6, 3.6, 4.6, 5.2, { top: stone, bottom: stone });
    dome(M, lead, 3.2, 1.8, 5.2, { segs: M.seg(10, 6), rings: 2, tip: 0.8 });
    M.colPrism(ngon(6, 3.4), 0, 1.0, { topKind: 'floor' });
  });
  // the gate: a taller portal block with a small dome over the passage
  M.with(() => { M.translate(K.x0, 0, 0); box(M, wall, -1.5, -1, -5.5, 2.5, 14, -4, { skip: { bottom: true } }); box(M, wall, -1.5, -1, 4, 2.5, 14, 5.5, { skip: { bottom: true } }); box(M, stone, -1.5, 9.5, -5.5, 2.5, 14, 5.5, { skip: { bottom: false } }); dome(M, lead, 2.2, 1.6, 14, { segs: M.seg(8, 5), rings: 2 }); M.colBox(-1.5, -1, -5.5, 2.5, 14, -4); M.colBox(-1.5, -1, 4, 2.5, 14, 5.5); });

  // ---- the six minarets
  const mins = [[H.x0, H.hz, 3], [H.x0, -H.hz, 3], [H.x1, H.hz, 3], [H.x1, -H.hz, 3], [K.x0, K.hz, 2], [K.x0, -K.hz, 2]];
  for (const [x, z, bal] of mins) M.with(() => { M.translate(x, 0, z); minaret(M, minM, leadP, bal === 3 ? 64 : 58, { r: 2.0, baseH: bal === 3 ? 24 : 11, balconies: bal, finial: gold, trim: stone }); M.colBox(-2.6, -1, -2.6, 2.6, bal === 3 ? 24 : 11, 2.6, { topKind: 'roof' }); });

  // ---- placement
  const fp = rect(K.x0 - 1.5, -K.hz - 2.5, H.x1 + 2.5, K.hz + 2.5);
  M.footprint(rect(K.x0, -K.hz, H.x1, H.hz));
  M.solid(hall);
  M.solid(rect(K.x0, K.hz - 6, K.x1, K.hz)); M.solid(rect(K.x0, -K.hz, K.x1, -K.hz + 6));
  for (const [x, z] of mins) M.solid(rect(x - 3, z - 3, x + 3, z + 3));
  M.proxy(hall, 30); M.proxy(rect(K.x0, -K.hz, K.x1, K.hz), 10, { roofed: false });
  M.proxy(ngon(12, R, 0, DC[0], DC[1]), 43);
  M.spot('view', [K.x0 - 40, 1.7, 0]);
  void fp; void mix;
}
