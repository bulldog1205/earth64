// Elizabeth Tower ("Big Ben"), Westminster (1859, Barry and Pugin): a 96 m Perpendicular Gothic clock tower of
// honey Anston limestone. A square shaft (12 m, corner buttresses) panelled in tracery, the projecting clock stage
// with the four 7 m opal-glass dials in square gilded frames on Prussian blue, the inscription band, corner
// pinnacles; the belfry stage with its pointed openings, the steep cast-iron roof with two rows of gabled
// lucarnes, the Ayrton Light lantern, the spire and the gilded orb-and-cross finial. Stages from OSM
// (way 123557148 + 118 building:parts: shaft 51 m, clock stage 48.5-60.5 m, roof 60.5-82 m, lantern 72.5 m).
import { box, prism, spire, lathe, around, rect } from '../lib/shapes.mjs';
import { band, quadN, parapet, orb } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'big_ben', name: 'Big Ben (Elizabeth Tower)', wikidata: 'Q41225',
  lat: 51.500701, lon: -0.124573, bearing: 6.3, heightM: 96,
  osm: ['way/123557148'], refRadius: 40,
  lodM: { near: 42, mid: 150, far: 320 }, // (near 60 put the 1400-triangle near tier into the Westminster suite's street1 view: 28.8 fps)
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const STONE = hex('#c8b48a'), STONE_D = hex('#9c8964'), DIAL = hex('#efe9d8'), BLUE = hex('#1f3b63');
const GILT = hex('#c9a24a'), IRON = hex('#3d4b5f'), HANDS = hex('#14161a');
const S = 6.1, CS = 7.3, Y_CLOCK = 48.5, Y_BELL = 60.5, Y_ROOF = 66, Y_LANT = 72.5, Y_SPIRE = 76.5;
const OSM = [[6.6, 6.6], [6.7, -6.6], [-6.7, -6.5], [-6.9, 5.6], [-6.7, 6.7]];

export function build(M) {
  // ---- textures
  M.tex('shaft', () => {
    // one face of the shaft (12.2 m wide, a 6 m repeat): three bays of Perpendicular panelling, the middle one
    // with its stacked lancet windows, cusped heads, transoms, string courses
    const c = new Canvas(64, 32, scale(STONE, 1.08));
    c.ashlar(4, 12, 0.95, { seed: 3, vary: 0.04 });
    const D = scale(STONE_D, 0.95);
    for (const x of [2, 22, 42]) {
      c.rect(x, 2, 20, 1, D);
      for (let k = 0; k < 4; k++) { const xx = x + 1 + k * 5; c.arch(xx, xx + 3.6, 28, 6, scale(STONE_D, 1.0), true); c.rect(xx - 0.6, 3, 0.8, 26, D); }
    }
    for (let k = 0; k < 2; k++) { c.arch(28 + k * 5, 31.4 + k * 5, 25, 9, hex('#2c3038'), true); }
    c.rect(0, 30, 64, 2, scale(STONE, 1.06));
    c.grain(0.05, 1.5, 5); c.fmt = 'ci4'; return c;
  });
  M.tex('clock', () => {
    // the clock stage's face (14.6 x 12 m): the square gilt frame on Prussian blue with gilt tracery in the
    // corners around the dial, the inscription band below, pinnacled panels at the sides
    const c = new Canvas(64, 64, STONE);
    c.ashlar(4, 12, 0.93, { seed: 4, vary: 0.04 });
    c.rect(9, 6, 46, 46, GILT); c.rect(11, 8, 42, 42, BLUE);
    for (const [x, y] of [[13, 10], [51, 10], [13, 48], [51, 48]]) { c.ring(x, y, 2, 3, GILT); c.ellipse(x, y, 1, 1, GILT); }
    for (let k = 0; k < 4; k++) c.line(11 + k * 2, 8, 11, 8 + k * 2, 0.6, GILT);
    c.ellipse(32, 29, 17.5, 17.5, GILT); c.ellipse(32, 29, 15.5, 15.5, DIAL);
    c.rect(8, 54, 48, 5, BLUE);
    for (let k = 0; k < 22; k++) c.rect(10 + k * 2.1, 55.5, 1.3, 2, GILT);       // DOMINE SALVAM FAC REGINAM ...
    for (const x of [2, 58]) { c.rect(x, 4, 4, 56, scale(STONE_D, 0.95)); for (let y = 8; y < 56; y += 8) c.arch(x + 0.6, x + 3.4, y + 6, y + 1, scale(STONE_D, 0.7), true); }
    c.fmt = 'ci8'; return c;
  });
  M.tex('dial', () => {
    // the opal glass dial in its cast-iron tracery: the minute ring, the Roman hour marks, radial ribs
    const c = new Canvas(64, 64, DIAL);
    const ctr = 31.5;
    for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; c.line(ctr + Math.cos(a) * 8, ctr + Math.sin(a) * 8, ctr + Math.cos(a) * 21, ctr + Math.sin(a) * 21, 0.5, hex('#b7b3a6')); }
    c.ring(ctr, ctr, 8, 9, hex('#b7b3a6')); c.ring(ctr, ctr, 4, 5, hex('#8d8a80'));
    c.ring(ctr, ctr, 29, 31.5, HANDS); c.ring(ctr, ctr, 21.5, 22.3, HANDS);
    for (let k = 0; k < 60; k++) { const a = (k * Math.PI) / 30; c.line(ctr + Math.cos(a) * 29, ctr + Math.sin(a) * 29, ctr + Math.cos(a) * 26.5, ctr + Math.sin(a) * 26.5, k % 5 ? 0.5 : 1.2, HANDS); }
    for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; const x = ctr + Math.cos(a) * 24.2, y = ctr + Math.sin(a) * 24.2; c.ellipse(x, y, 1.6, 1.6, HANDS); c.ellipse(x, y, 0.8, 0.8, DIAL); }
    c.cut((x, y) => Math.hypot(x - 32, y - 32) > 32);
    c.fmt = 'ci8'; return c;
  });
  M.tex('belfry', () => {
    // the belfry stage (12 m wide, 5.5 m): three tall pointed louvred openings, tracery, a pierced parapet line
    const c = new Canvas(64, 32, STONE);
    c.ashlar(4, 12, 0.93, { seed: 6, vary: 0.04 });
    for (let k = 0; k < 3; k++) { const x = 6 + k * 19; c.arch(x - 1, x + 15, 31, 9, scale(STONE_D, 0.9), true); c.arch(x + 1, x + 13, 30, 10, hex('#30343a'), true); for (let y = 14; y < 30; y += 3) c.rect(x + 1, y, 12, 1, hex('#5a5e64')); c.rect(x + 6.5, 10, 1, 20, scale(STONE_D, 0.9)); }
    c.fmt = 'ci4'; return c;
  });
  M.tex('iron', () => {
    // the cast-iron roof: slate-blue plates, gilt ribs and a diaper of small gilt crosses
    const c = new Canvas(32, 32, IRON);
    c.map((x, y, col) => ((x + y) % 8 === 0 || (x - y + 64) % 8 === 0 ? scale(col, 0.82) : col));
    for (let y = 4; y < 32; y += 8) for (let x = 4; x < 32; x += 8) { c.rect(x - 1, y, 3, 1, GILT); c.rect(x, y - 1, 1, 3, GILT); }
    c.rect(0, 0, 32, 1, scale(GILT, 0.8));
    c.fmt = 'ci4'; return c;
  });
  M.tex('lantern', () => {
    // the Ayrton Light: pointed lancets glazed in pale gold, gilt framing
    const c = new Canvas(32, 32, scale(GILT, 0.9));
    for (let k = 0; k < 3; k++) { const x = 2 + k * 10; c.arch(x, x + 8, 30, 8, hex('#f2e2a8'), true); c.rect(x + 3.6, 6, 0.8, 24, scale(GILT, 0.7)); }
    c.rect(0, 0, 32, 3, IRON);
    c.fmt = 'ci4'; return c;
  });

  const shaft = M.mat('shaft', { tex: 'shaft', texM: [S * 2, 6] });
  const clock = M.mat('clock', { tex: 'clock', texM: [CS * 2, Y_BELL - Y_CLOCK], cms: 2, cmt: 2 });
  const dial = M.mat('dial', { tex: 'dial', texM: [7, 7], cms: 2, cmt: 2, layer: 'alpha' });
  const belfry = M.mat('belfry', { tex: 'belfry', texM: [12, Y_ROOF - Y_BELL], cms: 2, cmt: 2 });
  const iron = M.mat('iron', { tex: 'iron', texM: [2.5, 2.5] });
  const lantern = M.mat('lantern', { tex: 'lantern', texM: [6.6, Y_SPIRE - Y_LANT], cms: 2, cmt: 2 });
  const stone = M.mat('stone', { color: STONE });
  const stoneD = M.mat('stoneD', { color: STONE_D });
  const gilt = M.mat('gilt', { color: GILT });
  const hands = M.mat('hands', { color: HANDS });
  const CELL = M.near ? 6 : M.mid ? 12 : 0;
  const Q = (mat, a, b, c, d, uv) => (CELL ? quadN(M, mat, a, b, c, d, { uv, cell: CELL }) : M.quad(mat, a, b, c, d, { uv }));

  // ---- plinth and shaft
  box(M, stoneD, -7.4, -3, -7.4, 7.4, 2.2, 7.4, { skip: { bottom: true } });
  M.colBox(-7.4, -3, -7.4, 7.4, 2.2, 7.4);
  around(4, (a) => M.with(() => {
    M.rotateY(a);
    Q(shaft, [-S, 2.2, S], [S, 2.2, S], [S, Y_CLOCK, S], [-S, Y_CLOCK, S], [[0, Y_CLOCK - 2.2], [2 * S, Y_CLOCK - 2.2], [2 * S, 0], [0, 0]]);
    // the corner buttress (a square pier set diagonally, with set-offs), and its pinnacle at the clock stage
    if (!M.far) M.with(() => {
      M.translate(S, 0, S);
      prism(M, stone, 4, 0.95, 2.2, 30, { a0: 45 }); prism(M, stone, 4, 0.95, 30, 31, { r1: 0.75, a0: 45 });
      prism(M, stone, 4, 0.75, 31, Y_CLOCK, { a0: 45 });
    });
    // the clock stage: the face with the gilt frame, the dial (proud), the hands
    M.quad(clock, [-CS, Y_CLOCK, CS], [CS, Y_CLOCK, CS], [CS, Y_BELL, CS], [-CS, Y_BELL, CS], { uv: [[0, Y_BELL - Y_CLOCK], [2 * CS, Y_BELL - Y_CLOCK], [2 * CS, 0], [0, 0]] });
    if (!M.far) {
      const DY = Y_CLOCK + (Y_BELL - Y_CLOCK) * (1 - 29 / 64), n = M.near ? 20 : 10, R = 3.5, z = CS + 0.12;
      for (let k = 0; k < n; k++) {
        const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2;
        const P = (a) => [Math.cos(a) * R, DY + Math.sin(a) * R, z], UV = (a) => [3.5 + Math.cos(a) * 3.5, 3.5 - Math.sin(a) * 3.5];
        M.tri(dial, { p: [0, DY, z], uv: [3.5, 3.5] }, { p: P(a0), uv: UV(a0) }, { p: P(a1), uv: UV(a1) });
      }
      // the gilt bezel ring
      if (M.near) for (let k = 0; k < n; k++) {
        const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2, r0 = R, r1 = R + 0.35;
        M.quad(gilt, [Math.cos(a0) * r1, DY + Math.sin(a0) * r1, z - 0.02], [Math.cos(a1) * r1, DY + Math.sin(a1) * r1, z - 0.02], [Math.cos(a1) * r0, DY + Math.sin(a1) * r0, z + 0.05], [Math.cos(a0) * r0, DY + Math.sin(a0) * r0, z + 0.05], { flip: true });
      }
      // the hands (hour hand towards ten, minute hand to two: the clockmaker's ten past ten)
      const hand = (ang, L, w) => { const d = [Math.sin(ang), Math.cos(ang)], nn = [d[1], -d[0]]; const q = (t, s) => [d[0] * t + nn[0] * s, DY + d[1] * t + nn[1] * s, z + 0.15]; M.quad(hands, q(-0.4, -w), q(L * 0.85, -w * 0.6), q(L, 0), q(-0.4, w), { flip: false }); };
      hand((-60 * Math.PI) / 180, 2.0, 0.22); hand((60 * Math.PI) / 180, 3.1, 0.14);
    }
    // the inscription / sill band and the cornice of the clock stage
    if (!M.far) box(M, stone, -CS - 0.25, Y_CLOCK - 0.6, CS - 0.4, CS + 0.25, Y_CLOCK, CS + 0.25, { skip: { n: true } });
  }));
  // the clock stage's sides beyond the shaft: soffit, the top cornice, corner turrets with pinnacles
  M.with(() => { box(M, stone, -CS, Y_CLOCK - 0.6, -CS, CS, Y_CLOCK, CS, { skip: { top: true, n: true, s: true, e: true, w: true } }); });
  band(M, stone, rect(-CS, -CS, CS, CS), Y_BELL - 0.6, Y_BELL, 0.35, { slope: true });
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => {
    M.translate(sx * CS, 0, sz * CS);
    prism(M, stone, M.far ? 4 : 8, 0.85, Y_CLOCK - 0.6, Y_BELL + 1.6, { a0: 22.5 });
    spire(M, stone, M.far ? 4 : 8, 0.85, Y_BELL + 1.6, 3.6, { a0: 22.5 });
    if (M.near) orb(M, gilt, 0.22, Y_BELL + 5.3, { segs: 5 });
  });
  // a pierced parapet round the belfry gallery
  if (!M.far) parapet(M, stone, rect(-CS + 0.3, -CS + 0.3, CS - 0.3, CS - 0.3), Y_BELL, 0.9, 0.25, { closed: true });

  // ---- belfry stage
  const BS = 6.0;
  around(4, (a) => M.with(() => { M.rotateY(a); M.quad(belfry, [-BS, Y_BELL, BS], [BS, Y_BELL, BS], [BS, Y_ROOF, BS], [-BS, Y_ROOF, BS], { uv: [[0, Y_ROOF - Y_BELL], [12, Y_ROOF - Y_BELL], [12, 0], [0, 0]] }); }));
  band(M, stone, rect(-BS, -BS, BS, BS), Y_ROOF - 0.5, Y_ROOF, 0.3, { slope: true });
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!M.far) M.with(() => {
    M.translate(sx * BS, 0, sz * BS);
    prism(M, stone, 4, 0.6, Y_BELL, Y_ROOF + 1, { a0: 45 }); spire(M, stone, 4, 0.6, Y_ROOF + 1, 3.2, { a0: 45 });
  });

  // ---- the roof: a truncated iron pyramid with two rows of lucarnes, the Ayrton Light lantern, the spire
  const LS = 3.3;
  around(4, (a) => M.with(() => {
    M.rotateY(a);
    M.quad(iron, [-BS + 0.2, Y_ROOF, BS - 0.2], [BS - 0.2, Y_ROOF, BS - 0.2], [LS, Y_LANT, LS], [-LS, Y_LANT, LS], { uv: [[0, 7], [12, 7], [3 + 6.6, 0], [3, 0]] });
    // lucarnes: small gabled dormers, four in the lower row, three in the upper
    if (!M.far) for (const [y, n, sz] of [[Y_ROOF + 0.4, 4, 1.0], [Y_ROOF + 3.3, 3, 0.85]]) {
      const t = (y - Y_ROOF) / (Y_LANT - Y_ROOF), half = BS - 0.2 + (LS - BS + 0.2) * t, zf = half + 0.6;
      for (let k = 0; k < (M.near ? n : 2); k++) {
        const x = -half + ((k + 0.5) * 2 * half) / (M.near ? n : 2), w = sz, h = sz * 1.3;
        M.quad(iron, [x - w, y, zf], [x + w, y, zf], [x + w, y + h, zf], [x - w, y + h, zf]);
        M.tri(gilt, { p: [x - w - 0.1, y + h, zf + 0.05] }, { p: [x + w + 0.1, y + h, zf + 0.05] }, { p: [x, y + h + sz * 1.4, zf + 0.05] });
        M.quad(iron, [x - w - 0.1, y + h, zf + 0.05], [x, y + h + sz * 1.4, zf + 0.05], [x, y + h + sz * 1.4, zf - 1.6], [x - w - 0.1, y + h, zf - 1.6], { flip: true });
        M.quad(iron, [x + w + 0.1, y + h, zf + 0.05], [x + w + 0.1, y + h, zf - 1.6], [x, y + h + sz * 1.4, zf - 1.6], [x, y + h + sz * 1.4, zf + 0.05], { flip: true });
      }
    }
    // the lantern's glazed faces
    M.quad(lantern, [-LS, Y_LANT, LS], [LS, Y_LANT, LS], [LS, Y_SPIRE, LS], [-LS, Y_SPIRE, LS], { uv: [[0, 4], [6.6, 4], [6.6, 0], [0, 0]] });
  }));
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!M.far) M.with(() => {
    M.translate(sx * LS, 0, sz * LS);
    prism(M, gilt, 4, 0.35, Y_LANT, Y_SPIRE + 0.6, { a0: 45 }); spire(M, gilt, 4, 0.35, Y_SPIRE + 0.6, 2.6, { a0: 45 });
  });
  band(M, gilt, rect(-LS, -LS, LS, LS), Y_SPIRE, Y_SPIRE + 0.5, 0.2);
  // the spire: tall iron pyramid with gilt bands, then the finial with the orb and the cross
  spire(M, iron, 4, LS * Math.SQRT2 - 0.3, Y_SPIRE + 0.5, 91 - Y_SPIRE - 0.5, { a0: 45 });
  if (!M.far) for (const y of [80.5, 85]) { const r = (LS * Math.SQRT2 - 0.3) * (1 - (y - Y_SPIRE - 0.5) / (91 - Y_SPIRE - 0.5)); prism(M, gilt, 4, r + 0.12, y, y + 0.5, { r1: r + 0.06, a0: 45 }); }
  prism(M, gilt, 4, 0.18, 90, 94.2, { a0: 45 });
  orb(M, gilt, 0.45, 94.5, { segs: M.near ? 8 : 4 });
  if (!M.far) { box(M, gilt, -0.08, 94.9, -0.08, 0.08, 96, 0.08); box(M, gilt, -0.4, 95.4, -0.08, 0.4, 95.6, 0.08); }

  // ---- collision: shaft, clock stage (a walkable gallery round the belfry), belfry, the roof
  M.colBox(-6.8, 2.2, -6.8, 6.8, Y_CLOCK, 6.8, { top: false });
  M.colBox(-CS - 0.3, Y_CLOCK - 0.6, -CS - 0.3, CS + 0.3, Y_BELL, CS + 0.3, { topKind: 'floor' });
  M.colPrism(rect(-CS + 0.3, -CS + 0.3, CS - 0.3, CS - 0.3), Y_BELL, Y_BELL + 0.9, { top: false });
  M.colBox(-BS, Y_BELL, -BS, BS, Y_ROOF, BS, { top: false });
  around(4, (a) => M.with(() => { M.rotateY(a); M.colQuad('roof', [-BS, Y_ROOF, BS], [BS, Y_ROOF, BS], [LS, Y_LANT, LS], [-LS, Y_LANT, LS]); }));
  M.colBox(-LS, Y_LANT, -LS, LS, Y_SPIRE, LS, { topKind: 'roof' });

  // ---- placement
  M.footprint(OSM);
  M.solid(rect(-7.4, -7.4, 7.4, 7.4));
  M.proxy(rect(-6.8, -6.8, 6.8, 6.8), 66);
  M.spot('view', [60, 1.7, 30]);
  M.spot('star', [0, Y_BELL + 0.1, CS - 0.8]);
  void lathe; void mix;
}
