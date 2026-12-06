// Al-Khazneh, "the Treasury", Petra (1st century, Nabataean): a 39 m two-storey temple front carved in relief into
// a sheer rose-red sandstone cliff at the end of the Siq. Lower storey: six Corinthian columns (the middle four free
// standing before the vestibule and its dark door, the outer pairs framing side bays) under an entablature and a
// wide triangular pediment; upper storey: the round tholos with its conical roof and the urn (39 m) between two
// half-pediment pavilions; eroded statues between the columns. The facade sits in a cut 28 m wide in the cliff,
// whose banded rock rises far above it. Faces ENE (bearing -110.9: the model's front is +z). OSM way 488848937.
import { box, prism, lathe, polyFill, rect, column } from '../lib/shapes.mjs';
import { finial } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, noise2, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'petra_treasury', name: 'Al-Khazneh (Petra Treasury)', wikidata: 'Q1259626',
  lat: 30.322075, lon: 35.451525, bearing: -110.9, heightM: 39,
  osm: ['way/488848937'], refRadius: 90,
  lodM: { near: 55, mid: 130, far: 260 },
  budget: { near: 4200, mid: 1600, far: 500 },
  flatten: false, // (it stands in a canyon: the terrain stays; the plinth and the rock reach down)
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const FACADE = hex('#c98a6b'), SHADOW = hex('#9a5a45'), BAND = hex('#b8715a'), DARK = hex('#3a2420'), DUST = hex('#d7b08c');
const OSM = [[-8.6,-3.1],[8.6,-3.1],[8.6,3.1],[-8.6,3.1]]; // (OSM way 488848937: 17.2 x 6.1 m, as a rectangle)
const CX = [-11.2, -7.0, -2.9, 2.9, 7.0, 11.2]; // the lower columns
const HW = 13.8, HT = 41.5, BACK = -4.5;          // the cut in the cliff: half width, top, its back plane

export function build(M) {
  // ---- textures (procedural sandstone)
  M.tex('rock', () => {
    const c = new Canvas(32, 32, BAND);
    const N = noise2(4), N2 = noise2(9);
    c.map((x, y) => { const b = Math.sin((y + N(x / 9, y / 5) * 6) * 0.55) * 0.5 + 0.5; const t = N2(x / 4, y / 4); return mix(mix(hex('#c98468'), hex('#a5583f'), b), hex('#d9a27a'), t * 0.35); });
    c.fmt = 'ci4'; return c;
  });
  M.tex('stone', () => { const c = new Canvas(32, 32, FACADE); c.grain(0.08, 3, 5); c.map((x, y, col) => (y % 16 === 0 ? scale(col, 0.92) : null)); c.fmt = 'ci4'; return c; });
  // the frieze: alternating rosettes and vases in relief (the Nabataean frieze), 4 m per repeat
  M.tex('frieze', () => {
    const c = new Canvas(32, 16, FACADE);
    c.rect(0, 0, 32, 2, scale(FACADE, 1.1)).rect(0, 14, 32, 2, SHADOW);
    for (let k = 0; k < 4; k++) { const x = k * 8 + 4; if (k % 2) c.ring(x, 8, 1.5, 3, SHADOW); else { c.rect(x - 1.5, 5, 3, 6, SHADOW); c.ellipse(x, 5, 2.2, 1.2, SHADOW); } }
    c.grain(0.06, 2, 3); c.fmt = 'ci4'; return c;
  });
  // the wall between columns: an eroded statue in a shallow panel (a rider / a dancing figure)
  M.tex('statue', () => {
    const c = new Canvas(16, 32, FACADE);
    c.rect(1, 2, 14, 28, scale(FACADE, 0.86));
    c.ellipse(8, 8, 2.2, 2.4, scale(FACADE, 1.08)); c.poly([[5, 11], [11, 11], [12, 27], [4, 27]], scale(FACADE, 1.04));
    c.line(5, 12, 2, 20, 1.6, scale(FACADE, 1.02)); c.line(11, 12, 14, 19, 1.6, scale(FACADE, 1.02));
    c.grain(0.12, 2, 8); c.fmt = 'ci4'; return c;
  });
  // the Corinthian capital: acanthus leaves (light / dark scallops)
  M.tex('capital', () => { const c = new Canvas(16, 16, FACADE); for (let k = 0; k < 4; k++) { c.ellipse(k * 4 + 2, 12, 1.8, 3.5, scale(FACADE, 1.1)); c.ellipse(k * 4 + 2, 5, 1.6, 3, scale(FACADE, 1.05)); } c.rect(0, 0, 16, 2, scale(FACADE, 1.12)); c.grain(0.08, 2, 2); c.fmt = 'ci4'; return c; });
  const rock = M.mat('rock', { tex: 'rock', texM: [9, 9] });
  const stone = M.mat('stone', { tex: 'stone', texM: [4, 4] });
  const frieze = M.mat('frieze', { tex: 'frieze', texM: [4, 2], cmt: 2 });
  const statue = M.mat('statue', { tex: 'statue', texM: [3, 7], cms: 2, cmt: 2 });
  const capM = M.mat('capital', { tex: 'capital', texM: [2.6, 1.6], cmt: 2 });
  const plain = M.mat('plain', { color: FACADE });
  const shade = M.mat('shade', { color: SHADOW });
  const dark = M.mat('dark', { color: DARK });

  // ---- the cliff: a rough banded rock face around the cut (jittered grid), the cut's sides and lintel, the rock
  // mass above receding, the side flanks
  const J = noise2(11);
  const jz = (x, y) => (J(x / 7, y / 7) - 0.5) * 3.2 + (J(x / 23 + 5, y / 19) - 0.5) * 4;
  const XS = M.near ? [-44, -34, -24, -HW, HW, 24, 34, 44] : M.mid ? [-44, -26, -HW, HW, 26, 44] : [-44, -HW, HW, 44];
  const YS = M.near ? [-6, 0, 10, 20, 30, HT, 52, 64, 76] : M.mid ? [-6, 12, HT, 60, 76] : [-6, HT, 76];
  const P = (x, y) => [x, y, 3 + jz(x, y) * (Math.abs(x) <= HW + 0.01 && y <= HT ? 0 : 1)];
  for (let i = 0; i + 1 < XS.length; i++) for (let j = 0; j + 1 < YS.length; j++) {
    const x0 = XS[i], x1 = XS[i + 1], y0 = YS[j], y1 = YS[j + 1];
    if (x0 >= -HW - 0.01 && x1 <= HW + 0.01 && y1 <= HT + 0.01 && y0 >= -0.01) continue; // (the cut)
    M.quad(rock, P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1), { uv: [[x0, -y0], [x1, -y0], [x1, -y1], [x0, -y1]] });
  }
  // the top of the mass, sloping back, and the flanks (they meet the canyon's own walls)
  const top = YS[YS.length - 1];
  for (let i = 0; i + 1 < XS.length; i++) { const a = P(XS[i], top), b = P(XS[i + 1], top); M.quad(rock, a, b, [b[0], top, -40], [a[0], top, -40]); }
  for (const s of [-1, 1]) M.with(() => { if (s < 0) M.mirrorX(); for (let j = 0; j + 1 < YS.length; j++) { const a = P(44, YS[j]), b = P(44, YS[j + 1]); M.quad(rock, [44, YS[j], -40], a, b, [44, YS[j + 1], -40], { flip: true }); } });
  // the back of the outcrop (the rock mass is closed: it reads as a block of the canyon from every side)
  const B = (x, y) => [x, y, -40 + (Math.abs(x) > 43 || y >= top - 0.1 ? 0 : jz(x + 50, y) * 1.4)];
  for (let i = 0; i + 1 < XS.length; i++) for (let j = 0; j + 1 < YS.length; j++) { const x0 = XS[i + 1], x1 = XS[i], y0 = YS[j], y1 = YS[j + 1]; M.quad(rock, B(x0, y0), B(x1, y0), B(x1, y1), B(x0, y1), { uv: [[x0, -y0], [x1, -y0], [x1, -y1], [x0, -y1]] }); }
  // the cut: its sides and its lintel (rough), the back plane behind the facade
  for (const s of [-1, 1]) M.with(() => { if (s < 0) M.mirrorX(); M.quad(rock, [HW, -1, BACK], [HW, HT, BACK], [HW, HT, 3], [HW, -1, 3], { uv: [[BACK, 1], [BACK, -HT], [3, -HT], [3, 1]] }); });
  M.quad(rock, [-HW, HT, BACK], [-HW, HT, 3], [HW, HT, 3], [HW, HT, BACK]);
  M.quad(stone, [-HW, -1, BACK], [HW, -1, BACK], [HW, HT, BACK], [-HW, HT, BACK], { uv: [[-HW, HT], [HW, HT], [HW, 0], [-HW, 0]] });

  // ---- the lower storey: steps, the vestibule (dark door), the side bays, six columns, entablature, pediment
  const Y0 = 1.2, CH = 12.5, YE = Y0 + CH;
  box(M, stone, -HW, -1.5, -3.5, HW, Y0, 3.6, { skip: { bottom: true, n: true } });
  if (M.near) for (let k = 0; k < 3; k++) box(M, stone, -6, -1.5, 3.6 + k * 0.45, 6, Y0 - (k + 1) * 0.4, 4.05 + k * 0.45, { skip: { bottom: true, n: true } });
  // the vestibule's back wall with the great door, the side bays' walls with their doors
  M.quad(stone, [-4.4, Y0, -2.6], [4.4, Y0, -2.6], [4.4, YE, -2.6], [-4.4, YE, -2.6]);
  M.quad(dark, [-1.8, Y0, -2.55], [1.8, Y0, -2.55], [1.8, Y0 + 7.8, -2.55], [-1.8, Y0 + 7.8, -2.55]);
  for (const s of [-1, 1]) M.with(() => {
    if (s < 0) M.mirrorX();
    M.quad(statue, [8.6, Y0, -0.4], [13.2, Y0, -0.4], [13.2, YE, -0.4], [8.6, YE, -0.4], { uv: [[0, 7], [3, 7], [3, 0], [0, 0]] });
    M.quad(stone, [4.4, Y0, -0.4], [8.6, Y0, -0.4], [8.6, YE, -0.4], [4.4, YE, -0.4]);
    if (!M.far) M.quad(dark, [5.4, Y0, -0.35], [7.6, Y0, -0.35], [7.6, Y0 + 5, -0.35], [5.4, Y0 + 5, -0.35]);
    M.quad(shade, [4.4, Y0, -2.6], [4.4, Y0, -0.4], [4.4, YE, -0.4], [4.4, YE, -2.6]);
  });
  const nC = M.near ? 10 : M.mid ? 6 : 4;
  for (const x of CX) M.with(() => {
    M.translate(x, 0, 1.6);
    if (M.far) prism(M, plain, 4, 1.1, Y0, YE, { a0: 45 });
    else {
      lathe(M, plain, [[1.05, Y0], [0.95, Y0 + 0.5], [0.88, Y0 + 0.7], [0.82, YE - 1.6]], { segs: nC });
      prism(M, capM, M.near ? 8 : 4, 0.82, YE - 1.6, YE - 0.3, { r1: 1.15, a0: 22.5, uvU: 5.2 });
      box(M, plain, -1.2, YE - 0.3, -1.2, 1.2, YE, 1.2, {});
    }
    M.colPrism([[-0.9, -0.9], [-0.9, 0.9], [0.9, 0.9], [0.9, -0.9]], Y0, YE, { topKind: 'roof' });
  });
  // the entablature (architrave, the frieze, the cornice) across the whole front
  box(M, plain, -HW + 0.2, YE, -0.5, HW - 0.2, YE + 0.8, 2.9, { skip: { n: true } });
  M.quad(frieze, [-HW + 0.2, YE + 0.8, 2.6], [HW - 0.2, YE + 0.8, 2.6], [HW - 0.2, YE + 2.0, 2.6], [-HW + 0.2, YE + 2.0, 2.6]);
  box(M, plain, -HW + 0.2, YE + 0.8, -0.5, HW - 0.2, YE + 2.0, 2.6, { skip: { s: true, n: true, bottom: true } });
  box(M, shade, -HW, YE + 2.0, -0.5, HW, YE + 2.6, 3.2, { skip: { n: true } });
  // the pediment over the middle four columns (a triangle with its raking cornice)
  const pw = 9.2, py0 = YE + 2.6, py1 = py0 + 3.8;
  M.tri(stone, { p: [-pw, py0, 2.5] }, { p: [pw, py0, 2.5] }, { p: [0, py1, 2.5] });
  for (const s of [-1, 1]) M.with(() => { if (s < 0) M.mirrorX(); M.quad(shade, [pw + 0.5, py0, 3.0], [0, py1 + 0.6, 3.0], [0, py1 + 0.6, -0.5], [pw + 0.5, py0, -0.5]); M.quad(plain, [pw + 0.5, py0 - 0.01, 3.0], [pw + 0.5, py0 - 0.01, -0.5], [0, py1 + 0.6, -0.5], [0, py1 + 0.6, 3.0]); });
  M.colBox(-HW, -1.5, -3.5, HW, Y0, 3.6, { topKind: 'floor' });

  // ---- the upper storey: podium, the tholos (round, columns, conical roof, urn), the two half-pediment pavilions
  const U0 = py1 + 1.4, UC = U0 + 1.0, UE = UC + 9.5;
  box(M, stone, -HW + 0.4, py0, -2.4, HW - 0.4, UC, 1.2, { skip: { n: true, bottom: true } });
  M.with(() => {
    M.translate(0, 0, -0.9);
    lathe(M, stone, [[3.0, UC], [3.0, UE]], { segs: M.near ? 12 : 8, a0: 180, a1: 360 });
    const nt = M.far ? 0 : M.near ? 5 : 3;
    for (let k = 0; k < nt; k++) M.with(() => { const a = Math.PI * (k / (nt - 1)); M.translate(Math.cos(a) * 3.7, 0, Math.sin(a) * 3.7); lathe(M, plain, [[0.6, UC], [0.5, UE - 1.2]], { segs: 6 }); prism(M, capM, 6, 0.5, UE - 1.2, UE - 0.2, { r1: 0.75 }); });
    lathe(M, plain, [[4.4, UE], [4.4, UE + 1.0], [4.1, UE + 1.2]], { segs: M.near ? 16 : 8 });
    lathe(M, stone, [[4.1, UE + 1.2], [1.0, UE + 4.2]], { segs: M.near ? 16 : 8 });
    // the urn on its capital (39 m)
    lathe(M, plain, [[0.9, UE + 4.2], [1.3, UE + 4.8], [1.5, UE + 5.6], [1.2, UE + 6.6], [0.5, UE + 7.2], [0.05, UE + 7.6]], { segs: M.near ? 10 : 6 });
  });
  for (const s of [-1, 1]) M.with(() => {
    if (s < 0) M.mirrorX();
    // the pavilion: back wall with a statue, two columns, entablature, the half pediment falling outwards
    M.quad(statue, [6.4, UC, -1.6], [12.4, UC, -1.6], [12.4, UE, -1.6], [6.4, UE, -1.6], { uv: [[0, 7], [3, 7], [3, 0], [0, 0]] });
    for (const x of M.far ? [] : [7.0, 11.8]) M.with(() => { M.translate(x, 0, 0.3); lathe(M, plain, [[0.7, UC], [0.6, UE - 1.3]], { segs: nC }); prism(M, capM, 6, 0.6, UE - 1.3, UE - 0.2, { r1: 0.85 }); });
    box(M, plain, 6.0, UE - 0.2, -1.6, 13.0, UE + 1.4, 1.4, { skip: { n: true } });
    M.tri(stone, { p: [13.0, UE + 1.4, 1.2] }, { p: [6.0, UE + 4.0, 1.2] }, { p: [6.0, UE + 1.4, 1.2] });
    M.quad(shade, [13.4, UE + 1.4, 1.6], [13.4, UE + 1.4, -1.6], [6.0, UE + 4.4, -1.6], [6.0, UE + 4.4, 1.6]);
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(rect(-HW, -3.5, HW, 4.2));
  // (the rock's collision: the mass on both sides of the cut, behind it and above it)
  M.colBox(-44, -6, -40, -HW, 76, 2, { topKind: 'roof' }); M.colBox(HW, -6, -40, 44, 76, 2, { topKind: 'roof' });
  M.colBox(-HW, -6, -40, HW, 76, BACK, { topKind: 'roof' }); M.colBox(-HW, HT, BACK, HW, 76, 2, { topKind: 'roof' });
  // (only the facade's plinth is 'solid': the ground level y0 is the median ground over the solids, the canyon floor)
  M.proxy(rect(-44, -40, 44, 3), 60);
  M.spot('view', [0, 1.7, 45]);
  M.spot('coin', [0, Y0 + 0.2, 0]);
  void polyFill; void column; void finial; void DUST; void rng;
}
