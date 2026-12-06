// Brandenburg Gate, Berlin (1791, Langhans): a pale Elbe-sandstone Doric gate. Twelve fluted columns (two rows
// of six, 13.5 m) before six thick pylon walls forming five passages (the middle one wider), the entablature with
// triglyphs and metopes, the stepped attic with its relief, and on top the copper Quadriga (Victoria in her
// chariot drawn by four horses) facing east to Pariser Platz; open Doric colonnade wings at both sides and the two
// small temple-fronted gatehouses (Torhäuser) reaching east. Model frame: x along the gate (north = +x), +z =
// east (the Pariser Platz front). Layout from OSM (way 518071791 + the gatehouses, 98 building:parts: every
// column, the pylons, the entablature 13.5-16.8 m, the attic to 20 m).
import { box, prism, lathe, beam, statue, rect } from '../lib/shapes.mjs';
import { band, quadN, decal } from '../lib/facade.mjs';
import { Canvas, hex, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'brandenburg_gate', name: 'Brandenburg Gate', wikidata: 'Q82425',
  lat: 52.516275, lon: 13.377702, bearing: -96.6, heightM: 26,
  osm: ['way/206159289', 'way/518071779', 'way/518071791', 'way/518071762', 'way/375247938'], refRadius: 70,
  lodM: { near: 50, mid: 130, far: 280 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 5600, mid: 2000, far: 860 }, // (64 columns and the quadriga)
};

const SAND = hex('#d6ccb4'), SAND_D = hex('#a79c86'), COPPER = hex('#5d8e7b'), PAVE = hex('#a9a49a');
const CX = 6.45;                                   // half depth of the central gate
const PYL = [[-15.55, 2.65], [-9.3, 1.85], [-3.6, 1.85], [3.6, 1.85], [9.3, 1.85], [15.55, 2.65]]; // pylons: x, width
const COL_Z = 4.25, COL_R = 0.87, COL_H = 13.5;
// the union of the gate, the colonnade wings and the gatehouses (OSM ways 518071791, 206159289, 518071779,
// 518071762, 375247938 in the model frame)
const OSM = [[-16.8, -6.45], [16.8, -6.45], [16.8, -5.1], [32.6, -5.1], [32.6, 5.7], [30.6, 5.7], [30.6, 23.4], [19.3, 23.4], [19.6, 5.7], [16.8, 5.7], [16.8, 6.45], [-16.8, 6.45], [-16.9, 5.6], [-20, 5.6], [-20, 23.1], [-31.7, 23.2], [-31.7, 6.9], [-32.8, 5.7], [-32.8, -5.4], [-16.8, -5.4]];
const ngon8 = (x, z, r) => { const o = []; for (let k = 0; k < 8; k++) { const a = (-k * Math.PI) / 4; o.push([x + Math.cos(a) * r, z + Math.sin(a) * r]); } return o; };

// a stylised horse of tapered beams (copper), facing +z, standing on y = 0 (the quadriga's horses rear slightly)
function horse(M, mat, near) {
  beam(M, mat, [0, 2.0, -1.4], [0, 2.25, 0.9], 0.52, 0.46);                  // body
  beam(M, mat, [0, 2.35, 0.7], [0, 3.35, 1.45], 0.24, 0.17);                 // neck
  beam(M, mat, [0, 3.45, 1.3], [0, 3.0, 2.05], 0.16, 0.1);                   // head
  beam(M, mat, [-0.22, 1.7, 0.8], [-0.22, 1.25, 1.5], 0.1, 0.08);           // forelegs, one raised
  beam(M, mat, [0.22, 1.7, 0.75], [0.22, 0.2, 0.95], 0.1, 0.07);
  beam(M, mat, [-0.22, 1.8, -1.2], [-0.22, 0.0, -1.4], 0.12, 0.07);        // hind legs
  beam(M, mat, [0.22, 1.8, -1.2], [0.22, 0.0, -1.1], 0.12, 0.07);
  if (near) { beam(M, mat, [0, 2.1, -1.5], [0, 1.2, -1.9], 0.1, 0.04); beam(M, mat, [0, 3.5, 1.2], [0, 3.85, 1.15], 0.05, 0.02); } // tail, ears
}

export function build(M) {
  // ---- textures
  M.tex('sand', () => { const c = new Canvas(32, 32, SAND); c.ashlar(6, 16, 0.88, { seed: 3, vary: 0.05 }).grain(0.06, 2, 5); c.fmt = 'ci4'; return c; });
  M.tex('flute', () => {
    // Doric fluting: 20 shallow flutes round the shaft (one repeat = 4 flutes), sharp arrises
    const c = new Canvas(16, 32, SAND);
    c.map((x, y, col) => { const t = (x % 4) / 4; return scale(col, 0.84 + 0.22 * Math.sin(t * Math.PI)); });
    c.grain(0.04, 2, 3); c.fmt = 'ci4'; return c;
  });
  M.tex('frieze', () => {
    // the Doric frieze: triglyphs (three vertical bars) and metopes with small reliefs (one repeat 2.9 m)
    const c = new Canvas(32, 16, SAND);
    c.rect(0, 0, 9, 16, scale(SAND, 0.96)); for (const x of [1.5, 4, 6.5]) c.rect(x, 1, 1.2, 14, scale(SAND_D, 0.8));
    c.ellipse(20.5, 8, 5, 5, scale(SAND, 0.9)); c.ellipse(20, 7.4, 3.4, 4.4, scale(SAND, 1.06));
    c.rect(0, 0, 32, 1, scale(SAND_D, 0.9));
    c.fmt = 'ci4'; return c;
  });
  M.tex('relief', () => {
    // the attic relief (the Procession of Peace): figures and horses in a framed panel, one repeat 6 x 2.6 m
    const c = new Canvas(64, 32, SAND);
    c.rect(0, 0, 64, 32, scale(SAND_D, 0.95)).rect(1, 2, 62, 28, scale(SAND, 0.92));
    const r = rng(5);
    for (let k = 0; k < 7; k++) {
      const x = 5 + k * 9 + (r() - 0.5) * 2, F = scale(SAND, 1.06), S = scale(SAND_D, 0.92);
      if (k % 3 === 1) { c.ellipse(x + 1, 18, 5, 3, S); c.ellipse(x, 17, 5, 2.6, F); c.line(x + 4, 16, x + 6, 11, 1.6, F); c.line(x - 3, 19, x - 3, 27, 1, F); c.line(x + 3, 19, x + 3, 27, 1, F); }
      else { c.ellipse(x + 0.6, 18, 2, 7, S); c.ellipse(x, 17.5, 1.8, 7, F); c.ellipse(x, 9, 1.4, 1.5, F); c.line(x + 1, 13, x + 3.5, 10, 0.9, F); }
    }
    c.fmt = 'ci8'; return c;
  });
  M.tex('pylon', () => {
    // the passages' side walls: ashlar with a framed relief panel (the deeds of Hercules) and a cornice line
    const c = new Canvas(32, 64, SAND);
    c.ashlar(6, 16, 0.9, { seed: 8, vary: 0.04 });
    c.rect(4, 10, 24, 26, scale(SAND_D, 0.9)).rect(6, 12, 20, 22, scale(SAND, 0.95));
    for (let k = 0; k < 3; k++) { const x = 9 + k * 7; c.ellipse(x, 24, 1.8, 6, scale(SAND, 1.08)); c.ellipse(x, 16.5, 1.3, 1.4, scale(SAND, 1.08)); }
    c.rect(0, 40, 32, 1.5, scale(SAND, 1.06)).rect(0, 41.5, 32, 0.7, SAND_D);
    c.fmt = 'ci4'; return c;
  });
  M.tex('pave', () => { const c = new Canvas(32, 32, PAVE); c.ashlar(4, 8, 0.86, { seed: 4, vary: 0.07 }).grain(0.07, 1.5, 9); c.fmt = 'ci4'; return c; });
  const sand = M.mat('sand', { tex: 'sand', texM: [3, 3] });
  const flute = M.mat('flute', { tex: 'flute', texM: [1.1, 4] });
  const frieze = M.mat('frieze', { tex: 'frieze', texM: [2.9, 1.4], cmt: 2 });
  const relief = M.mat('relief', { tex: 'relief', texM: [6, 2.6], cmt: 2 });
  const pylon = M.mat('pylon', { tex: 'pylon', texM: [6.4, COL_H], cms: 2, cmt: 2 });
  const pave = M.mat('pave', { tex: 'pave', texM: [2, 2] });
  const plain = M.mat('plain', { color: SAND });
  const dark = M.mat('dark', { color: SAND_D });
  const copper = M.mat('copper', { color: COPPER });
  const CELL = M.near ? 4 : 0;

  // a Doric column with an (Ionic-style) base: fluted shaft, echinus and abacus. The gate's twelve big columns get
  // round bases and capitals; the wings' small ones (r < 0.6) a 6-sided fluted shaft and block capital and base
  const column = (x, z, r, h) => M.with(() => {
    M.translate(x, 0, z);
    const big = r > 0.6;
    if (M.far || (!big && M.mid)) { prism(M, plain, 4, r * 1.1, -0.4, h, { r1: r * 0.95, a0: 45 }); if (big) box(M, plain, -r * 1.2, h - r * 0.4, -r * 1.2, r * 1.2, h, r * 1.2, { skip: { bottom: true } }); return; }
    const segs = big ? M.seg(10, 6) : 6;
    box(M, plain, -r * 1.3, -0.4, -r * 1.3, r * 1.3, 0.25, r * 1.3, { skip: { bottom: true } });
    if (big && M.near) lathe(M, plain, [[r * 1.2, 0.25], [r * 1.02, 0.6]], { segs });
    lathe(M, flute, [[r, big ? 0.55 : 0.25], [r * 0.85, h - r * 0.75]], { segs, uvU: 2 * Math.PI * r });
    if (big) lathe(M, plain, [[r * 0.85, h - r * 0.75], [r * 1.12, h - r * 0.38]], { segs });
    box(M, plain, -r * 1.2, h - r * 0.38, -r * 1.2, r * 1.2, h, r * 1.2, { skip: { bottom: true } });
  });
  const ngon4 = (x, z, r) => [[x - r, z - r], [x - r, z + r], [x + r, z + r], [x + r, z - r]];

  // ---- the central gate: pylons, columns, entablature, attic, quadriga
  for (const [x, w] of PYL) {
    // the pylon wall between the colonnades (its passage faces carry the relief panel)
    const x0 = x - w / 2, x1 = x + w / 2, zf = COL_Z - 1.1;
    M.quad(pylon, [x1, -0.2, zf], [x1, -0.2, -zf], [x1, COL_H, -zf], [x1, COL_H, zf], { uv: [[0, COL_H], [6.4, COL_H], [6.4, 0], [0, 0]] });
    M.quad(pylon, [x0, -0.2, -zf], [x0, -0.2, zf], [x0, COL_H, zf], [x0, COL_H, -zf], { uv: [[0, COL_H], [6.4, COL_H], [6.4, 0], [0, 0]] });
    for (const s of [1, -1]) M.quad(sand, [s > 0 ? x0 : x1, -0.2, s * zf], [s > 0 ? x1 : x0, -0.2, s * zf], [s > 0 ? x1 : x0, COL_H, s * zf], [s > 0 ? x0 : x1, COL_H, s * zf]);
    M.colBox(x0, -1, -zf, x1, COL_H, zf, { top: false });
    for (const s of [1, -1]) { column(x, s * COL_Z, COL_R, COL_H); M.colPrism(ngon8(x, s * COL_Z, COL_R * 1.05), -1, COL_H, { top: false }); }
  }
  // the entablature: architrave (13.5 .. 14.6), the triglyph frieze (14.6 .. 16), the cornice (16 .. 16.8)
  const ent = rect(-16.15, -CX + 0.3, 16.15, CX - 0.3);
  box(M, sand, -16.15, COL_H, -CX + 0.3, 16.15, 14.6, CX - 0.3, { skip: { top: true } });
  {
    const y0 = 14.6, y1 = 16;
    const fq = (a, b, c, d, L) => M.quad(frieze, a, b, c, d, { uv: [[0, 1.4], [L, 1.4], [L, 0], [0, 0]] });
    fq([-16.15, y0, CX - 0.3], [16.15, y0, CX - 0.3], [16.15, y1, CX - 0.3], [-16.15, y1, CX - 0.3], 32.3);
    fq([16.15, y0, -CX + 0.3], [-16.15, y0, -CX + 0.3], [-16.15, y1, -CX + 0.3], [16.15, y1, -CX + 0.3], 32.3);
    fq([16.15, y0, CX - 0.3], [16.15, y0, -CX + 0.3], [16.15, y1, -CX + 0.3], [16.15, y1, CX - 0.3], 11.6);
    fq([-16.15, y0, -CX + 0.3], [-16.15, y0, CX - 0.3], [-16.15, y1, CX - 0.3], [-16.15, y1, -CX + 0.3], 11.6);
  }
  band(M, plain, ent, 16, 16.8, 0.55, { slope: true });
  if (M.near) band(M, dark, ent, 14.5, 14.65, 0.12, { top: false });
  // the attic: the relief on the long faces (16.8 .. 19.4), a moulding, the stepped central pedestal (to 21)
  for (const s of [1, -1]) {
    const zz = s * (CX - 0.6), a = s > 0 ? -15.8 : 15.8, b = -a, y0 = 16.8, y1 = 19.4;
    const P = [[a, y0, zz], [b, y0, zz], [b, y1, zz], [a, y1, zz]], uv = [[0, 2.7], [31.6, 2.7], [31.6, 0.1], [0, 0.1]];
    if (CELL) quadN(M, relief, ...P, { uv, cell: 8 }); else M.quad(relief, ...P, { uv });
  }
  box(M, sand, -15.8, 16.8, -CX + 0.6, 15.8, 19.4, CX - 0.6, { skip: { bottom: true, n: true, s: true } });
  band(M, plain, rect(-15.8, -CX + 0.6, 15.8, CX - 0.6), 19.4, 19.75, 0.2);
  box(M, sand, -5.2, 19.75, -CX + 0.9, 5.2, 20.4, CX - 0.9, { skip: { bottom: true } });
  box(M, sand, -4.4, 20.4, -CX + 1.4, 4.4, 21.0, CX - 1.4, { skip: { bottom: true } });
  M.colBox(-16.7, COL_H, -CX, 16.7, 19.75, CX, { topKind: 'floor' });
  M.colBox(-5.2, 19.75, -CX + 0.9, 5.2, 21.0, CX - 0.9, { topKind: 'floor' });

  // ---- the Quadriga: four horses abreast, the chariot, Victoria with her staff (iron cross, wreath, eagle)
  M.with(() => {
    M.translate(0, 21.0, 0.3);
    const horses = M.far ? [] : M.near ? [-2.25, -0.75, 0.75, 2.25] : [-1.5, 1.5];
    const hs = M.near ? 1 : 1.25;
    for (const hx of horses) M.with(() => { M.translate(hx, 0, 0.6); M.scale(hs, 1, 1); horse(M, copper, M.near); });
    if (M.far) box(M, copper, -3, 0, -1.6, 3, 2.6, 3.2, { skip: { bottom: true } });
    // the chariot behind the horses: the car and its wheels
    box(M, copper, -1.1, 0.9, -2.6, 1.1, 2.2, -1.2, { skip: { bottom: true } });
    if (!M.far) for (const s of [-1, 1]) M.with(() => { M.translate(s * 1.25, 0.95, -1.9); M.rotateY(90); wheel(M, copper, 0.95, M.seg(10, 6)); });
    // Victoria: standing in the car, the staff raised in her right hand, wings behind
    if (M.far) box(M, copper, -0.4, 2.2, -2.3, 0.4, 5.6, -1.5, { skip: { bottom: true } });
    else M.with(() => { M.translate(0, 2.2, -1.9); statue(M, copper, 3.1, { segs: M.near ? 7 : 5, pose: 1 }); });
    if (!M.far) {
      beam(M, copper, [0.5, 3.0, -1.7], [0.55, 6.6, -1.6], 0.06);
      box(M, copper, 0.15, 6.0, -1.68, 0.95, 6.15, -1.52); box(M, copper, 0.47, 5.65, -1.68, 0.63, 6.45, -1.52); // the iron cross
      for (const s of [-1, 1]) M.quad(copper, [0, 4.6, -2.2], [s * 1.3, 6.0, -2.5], [s * 1.0, 4.5, -2.4], [s * 0.3, 3.9, -2.2], { flip: s < 0 });
    }
  });

  // ---- the colonnade wings (16.8 .. 32.6) and the gatehouses (19.6 .. 31, z 5.7 .. 23.3), both sides
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorX();
    // the wall closing the gate's end, the stylobate, the Doric colonnade (10 m), its entablature and roof
    box(M, sand, 16.8, -0.2, -3.2, 18.1, 10, 3.2, { skip: { bottom: true } });
    box(M, pave, 16.8, -0.5, -5.1, 32.6, 0.3, 5.7, { skip: { bottom: true } });
    M.colBox(16.8, -0.5, -5.1, 32.6, 0.3, 5.7, { topKind: 'floor' });
    for (const x of [17.6, 20.9, 24.5, 28.0, 31.6]) for (const z of [-4.3, -1.3, 1.8, 4.9]) {
      const outer = Math.abs(z) > 4;
      if ((x === 17.6 || x === 24.5) && !outer) continue;
      if (!M.far || (outer && x !== 17.6)) column(x, z, 0.45, 9.6);
      M.colPrism(ngon4(x, z, 0.45), -0.5, 9.6, { top: false });
    }
    box(M, sand, 16.8, 9.6, -5.1, 32.6, 10.4, 5.7, { skip: { top: true } });
    {
      const y0 = 10.4, y1 = 11.3, fq = (a, b, c, d, L) => M.quad(frieze, a, b, c, d, { uv: [[0, 1.4], [L, 1.4], [L, 0], [0, 0]] });
      fq([16.8, y0, 5.7], [32.6, y0, 5.7], [32.6, y1, 5.7], [16.8, y1, 5.7], 15.8);
      fq([32.6, y0, -5.1], [16.8, y0, -5.1], [16.8, y1, -5.1], [32.6, y1, -5.1], 15.8);
      fq([32.6, y0, 5.7], [32.6, y0, -5.1], [32.6, y1, -5.1], [32.6, y1, 5.7], 10.8);
    }
    band(M, plain, rect(16.8, -5.1, 32.6, 5.7), 11.3, 11.9, 0.35, { slope: true });
    box(M, sand, 17, 11.9, -4.9, 32.4, 12.2, 5.5, { skip: { bottom: true } });
    M.colBox(16.8, 9.6, -5.4, 32.9, 12.2, 6, { topKind: 'floor' });
    // the gatehouse: a small Doric temple facing east, the cella with columns round it, a low pediment roof
    const gx0 = 20.2, gx1 = 29.5, gz0 = 7.2, gz1 = 22.4;
    box(M, pave, gx0 - 0.9, -0.5, 5.7, gx1 + 0.9, 0.3, gz1 + 0.9, { skip: { bottom: true } });
    box(M, sand, 21.4, 0.3, gz0, 28.3, 9.6, 20.6, { skip: { bottom: true, top: true } });
    if (M.near) decal(M, dark, 23.6, 0.3, 26.1, 4.5, { z: 20.62 });
    for (const x of [gx0, gx1]) for (let k = 0; k < 5; k++) { const z = gz0 + 0.9 + (k * (gz1 - gz0 - 0.9)) / 4; if (!M.far || k === 4) column(x, z, 0.45, 9.6); M.colPrism(ngon4(x, z, 0.45), -0.5, 9.6, { top: false }); }
    for (const x of [23.3, 26.4]) { column(x, gz1, 0.45, 9.6); M.colPrism(ngon4(x, gz1, 0.45), -0.5, 9.6, { top: false }); }
    box(M, sand, gx0 - 0.7, 9.6, 5.7, gx1 + 0.7, 11.2, gz1 + 0.7);
    band(M, plain, rect(gx0 - 0.7, 5.7, gx1 + 0.7, gz1 + 0.7), 11.2, 11.7, 0.3, { slope: true });
    const xm = (gx0 + gx1) / 2, rz0 = 5.7, rz1 = gz1 + 0.9, ry = 11.7, rt = 13.3;
    M.quad(dark, [gx1 + 0.9, ry, rz1], [gx1 + 0.9, ry, rz0], [xm, rt, rz0], [xm, rt, rz1]);
    M.quad(dark, [gx0 - 0.9, ry, rz0], [gx0 - 0.9, ry, rz1], [xm, rt, rz1], [xm, rt, rz0]);
    M.tri(sand, { p: [gx0 - 0.9, ry, rz1] }, { p: [gx1 + 0.9, ry, rz1] }, { p: [xm, rt, rz1] });
    M.colBox(21.4, -0.5, gz0, 28.3, 11.2, 20.6, { topKind: 'roof' });
  });
  // the paving through the passages
  box(M, pave, -16.8, -0.5, -CX, 16.8, 0.05, CX, { skip: { bottom: true } });

  // ---- placement
  M.footprint(OSM);
  M.solid(rect(-32.8, -6.45, 32.8, 6.45)); M.solid(rect(19, 5.7, 31.2, 23.5)); M.solid(rect(-31.8, 5.7, -19.4, 23.5));
  M.proxy(rect(-16.8, -CX, 16.8, CX), 20, { roofed: false });
  M.proxy(rect(16.8, -5.1, 32.6, 5.7), 12, { roofed: false }); M.proxy(rect(-32.8, -5.4, -16.8, 5.6), 12, { roofed: false });
  M.spot('view', [0, 1.7, 90]);
  M.spot('star', [0, 21.1, -CX + 1.8]);
}

// a spoked wheel disc facing +z (radius r, hub at the origin)
function wheel(M, mat, r, segs) {
  for (let k = 0; k < segs; k++) {
    const a0 = (k / segs) * Math.PI * 2, a1 = ((k + 1) / segs) * Math.PI * 2;
    const P = (a, rr, z) => [Math.cos(a) * rr, Math.sin(a) * rr, z];
    for (const z of [0.06, -0.06]) M.quad(mat, P(a0, r * 0.8, z), P(a1, r * 0.8, z), P(a1, r, z), P(a0, r, z), { flip: z < 0 });
  }
  beam(M, mat, [-r * 0.85, 0, 0], [r * 0.85, 0, 0], 0.05); beam(M, mat, [0, -r * 0.85, 0], [0, r * 0.85, 0], 0.05, 0.05, { up: [1, 0, 0] });
}
