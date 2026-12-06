// Hagia Sophia (Ayasofya), Istanbul (537). The great ribbed dome (31 m across, 55.6 m high) with its ring of forty
// windows on the pendentive core, the tympanum walls to the north and south, the two great semi-domes east and
// west with their exedrae, the apse, the galleried aisles, the narthexes, the massive buttresses, all in the
// building's ochre-pink plaster under grey lead; the four Ottoman minarets (the south-east one of red brick).
// Layout from OSM (way 109862851 + building:parts: dome 40-56 m, semi-domes 23-39 m, buttresses 36 m, minarets).
import { box, prism, lathe, dome, rect, ngon, around, semidome, minaret, extrude } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'hagia_sophia', name: 'Hagia Sophia', wikidata: 'Q12506',
  lat: 41.008480, lon: 28.979951, bearing: 34, heightM: 56,
  osm: ['way/109862851', 'way/776067032'], refRadius: 110,
  lodM: { near: 55, mid: 140, far: 300 },
  budget: { near: 4400, mid: 1900, far: 800 },
  fit: { maxShiftM: 6, maxTurnDeg: 4 },
};

const PINK = hex('#dcae92'), PINK_D = hex('#c08d72'), LEAD = hex('#80868c'), WHITE = hex('#e6e0d2'), BRICK = hex('#a9583f'), GOLD = hex('#d9b048');
const C = [4, -9.5]; // the church's centre (the dome's axis) in the frame

export function build(M) {
  M.tex('plaster', () => {
    // ochre-pink plaster, two rows of small arched windows, a darker plinth, streaks
    const c = new Canvas(32, 64, PINK);
    c.grain(0.08, 3, 2);
    for (const x of [9]) { c.arch(x, x + 14, 30, 14, scale(PINK_D, 0.95)); c.arch(x + 2, x + 12, 29, 15, hex('#3c3530')); c.rect(x + 6.5, 15, 1, 14, PINK_D); }
    c.arch(12, 20, 50, 42, hex('#4a403a'));
    c.rect(0, 34, 32, 1.5, PINK_D);
    c.rect(0, 58, 32, 6, scale(PINK_D, 0.95));
    c.map((x, y, col) => scale(col, 0.92 + 0.08 * Math.sin(x * 0.7)));
    c.fmt = 'ci4'; return c;
  });
  M.tex('tympanum', () => {
    // the north / south tympanum wall: the great arch filled with rows of windows (one 32 m wide panel)
    const c = new Canvas(64, 32, PINK);
    c.grain(0.07, 3, 5);
    c.arch(3, 61, 32, 14, PINK_D);
    c.arch(5, 59, 32, 15, scale(PINK, 1.02));
    for (let k = 0; k < 7; k++) c.arch(8 + k * 7, 13 + k * 7, 22, 16, hex('#3a3430'));
    for (let k = 0; k < 5; k++) c.arch(15 + k * 7, 19 + k * 7, 30, 25, hex('#3a3430'));
    for (let k = 0; k < 4; k++) c.arch(20 + k * 7, 24 + k * 7, 12, 8, hex('#3a3430'));
    c.fmt = 'ci4'; return c;
  });
  M.tex('drum', () => {
    // the dome's base: forty arched windows between small buttresses
    const c = new Canvas(32, 16, PINK);
    for (const x of [2, 18]) { c.arch(x + 2, x + 12, 15, 6, hex('#2e2a28')); }
    c.rect(0, 0, 2, 16, PINK_D); c.rect(16, 0, 2, 16, PINK_D);
    c.fmt = 'ci4'; return c;
  });
  M.tex('lead', () => {
    // lead sheets with standing seams (the dome's ribs)
    const c = new Canvas(16, 32, LEAD);
    c.map((x, y, col) => (x % 8 === 0 ? scale(col, 1.18) : y % 8 === 0 ? scale(col, 0.92) : col)).grain(0.05, 2, 4);
    c.fmt = 'ci4'; return c;
  });
  M.tex('minaret', () => { const c = new Canvas(16, 32, WHITE); c.map((x, y, col) => (y % 8 === 0 ? scale(col, 0.88) : x % 4 === 0 ? scale(col, 0.96) : col)).grain(0.04, 2, 3); c.fmt = 'ci4'; return c; });
  M.tex('brick', () => { const c = new Canvas(16, 32, BRICK); c.map((x, y, col) => (y % 4 === 0 ? hex('#d9c6aa') : (x + (Math.floor(y / 4) % 2) * 4) % 8 === 0 ? hex('#d9c6aa') : col)).grain(0.06, 2, 3); c.fmt = 'ci4'; return c; });
  const plaster = M.mat('plaster', { tex: 'plaster', texM: [7, 14] });
  const tymp = M.mat('tympanum', { tex: 'tympanum', texM: [1, 1], cms: 2, cmt: 2 });
  const drum = M.mat('drum', { tex: 'drum', texM: [5.2, 3.6], cmt: 2 });
  const lead = M.mat('lead', { tex: 'lead', texM: [3, 6] });
  const white = M.mat('minaret', { tex: 'minaret', texM: [3, 6] });
  const brick = M.mat('brick', { tex: 'brick', texM: [2, 4] });
  const pinkD = M.mat('pinkD', { color: PINK_D });
  const leadP = M.mat('leadP', { color: LEAD });
  const gold = M.mat('gold', { color: GOLD });
  const whiteP = M.mat('whiteP', { color: WHITE });

  M.with(() => {
    M.translate(C[0], 0, C[1]);
    // ---- the aisles and galleries: the main body x -39 .. 39, z -37.5 .. 37.5, 25 m, flat lead roofs
    const body = rect(-39, -37.5, 39, 37.5);
    extrude(M, plaster, body, -1, 25);
    box(M, leadP, -39, 24.99, -37.5, 39, 25.6, 37.5, { skip: { bottom: true } });
    M.colPrism(body, -1, 25.6, { topKind: 'roof' });
    // ---- the narthex (inner, 25 m) and the exonarthex (low, 9 m) to the west
    box(M, plaster, -50, -1, -37, -39, 25, 37, { skip: { bottom: true, e: true } });
    box(M, leadP, -50, 25, -37, -39, 26, 37, { skip: { bottom: true } });
    box(M, plaster, -58, -1, -33, -50, 9, 33, { skip: { bottom: true, e: true } });
    box(M, leadP, -58.3, 9, -33.3, -50, 9.8, 33.3, { skip: { bottom: true } });
    M.colBox(-58, -1, -37, -39, 25, 37, { topKind: 'roof' });
    // ---- the core: the square under the dome (x -16 .. 16, z -16 .. 16), the tympana north and south
    for (const s of [1, -1]) M.with(() => {
      if (s < 0) M.mirrorZ();
      M.quad(tymp, [-16.5, 25, 16.5], [16.5, 25, 16.5], [16.5, 41, 16.5], [-16.5, 41, 16.5], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      // the buttress towers (the great piers' tops) at the core's corners, lead-capped
      for (const x of [-17.5, 17.5]) M.with(() => { M.translate(x, 0, 23); box(M, plaster, -4, 24, -6.5, 4, 37, 15, { skip: { bottom: true } }); box(M, leadP, -4.3, 37, -6.8, 4.3, 38, 15.3, { skip: { bottom: true } }); M.colBox(-4, -1, -6.5, 4, 37, 15); });
      // the massive outer buttresses (on the ground, against the aisle walls)
      for (const x of [-17.5, 17.5]) M.with(() => { M.translate(x, 0, 37.5); box(M, plaster, -4, -1, 0, 4, 30, 5, { skip: { bottom: true, n: true } }); M.quad(leadP, [-4, 30, 5], [4, 30, 5], [4, 33, 0], [-4, 33, 0]); M.colBox(-4, -1, 0, 4, 30, 5); });
    });
    box(M, pinkD, -16.5, 25, -16.5, 16.5, 41, 16.5, { skip: { n: true, s: true, bottom: true, top: true } });
    // ---- the dome: the window ring (40 windows), the lead dome with ribs, the crescent finial
    prism(M, drum, M.seg(40, 12), 16.4, 41, 44.5, { smooth: true, uvU: 16.4 * Math.PI * 2 });
    if (!M.far) prism(M, pinkD, M.seg(40, 12), 16.9, 44.3, 45, { smooth: true });
    dome(M, lead, 16.2, 11.2, 44.5, { segs: M.seg(40, 12), rings: M.seg(6, 3) });
    lathe(M, gold, [[0.6, 55.6], [0.3, 56.6], [0.4, 57.4], [0.05, 58.4]], { segs: M.seg(6, 4) });
    // the 40 buttress ribs around the window ring
    if (M.near) around(20, (a) => M.with(() => { M.rotateY(a); box(M, pinkD, 16.2, 41, -0.35, 17.4, 44.6, 0.35, { skip: { bottom: true } }); }));
    M.colPrism(ngon(16, 16.4), 25, 44.5, { topKind: 'roof' });
    // ---- the two great semi-domes (east and west) on their half-drums, the exedrae, the apse
    for (const s of [1, -1]) M.with(() => {
      if (s < 0) M.rotateY(180);
      M.translate(16, 0, 0);
      lathe(M, drum, [[16, 28], [16, 31.5]], { segs: M.seg(20, 8), a0: -90, a1: 90 });
      semidome(M, lead, 16, 31.5, { rise: 8.5, segs: M.seg(20, 8), rings: M.seg(5, 3) });
      // two exedrae on the diagonals (smaller semi-domes, lower)
      for (const zz of [-1, 1]) M.with(() => { M.translate(8.5, 0, zz * 9.5); M.rotateY(zz * 50); lathe(M, plaster, [[7, 24], [7, 26.5]], { segs: M.seg(10, 6), a0: -90, a1: 90 }); semidome(M, lead, 7, 26.5, { rise: 4.5, segs: M.seg(10, 6), rings: M.seg(4, 2) }); });
      if (s > 0) {
        // the apse: a half cylinder beyond the east semi-dome
        M.with(() => { M.translate(23, 0, 0); lathe(M, plaster, [[7.5, -1], [7.5, 24]], { segs: M.seg(12, 6), a0: -90, a1: 90 }); semidome(M, lead, 7.5, 24, { rise: 5, segs: M.seg(12, 6), rings: M.seg(4, 2) }); M.colPrism(ngon(8, 7.5), -1, 24, { topKind: 'roof' }); });
      }
    });
  });

  // ---- the minarets: white limestone (three), red brick (the south-east one)
  const mins = [[48, 23, 60, brick, 1], [-49, 25, 60, white, 2], [48, -42, 58, white, 1], [-49, -44, 60, white, 2]];
  for (const [x, z, h, mat, bal] of mins) M.with(() => { M.translate(x, 0, z); minaret(M, mat, leadP, h, { r: 2.0, baseH: mat === brick ? 21 : 10, balconies: bal, finial: gold, trim: whiteP }); M.colBox(-2.6, -1, -2.6, 2.6, mat === brick ? 21 : 10, 2.6, { topKind: 'roof' }); });

  // ---- placement
  const fp = [[-54, -46.5], [-54, 27.5], [-35, 27.5], [-35, 33], [-12, 33], [-12, 28], [24, 28], [24, 33], [46, 33], [46, -48], [24, -48], [24, -52], [-12, -52], [-12, -48], [-35, -48], [-35, -46.5]];
  M.footprint(fp);
  M.solid(fp);
  for (const [x, z] of mins) M.solid(rect(x - 3, z - 3, x + 3, z + 3));
  M.proxy(fp, 28);
  M.proxy(ngon(12, 16, 0, C[0], C[1]), 56);
  M.spot('view', [C[0] - 110, 1.7, C[1]]);
  void mix;
}
