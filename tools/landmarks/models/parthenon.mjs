// The Parthenon, Athens (447-432 BC): the Doric temple of Athena on the Acropolis, a roofless ruin of honey-white
// Pentelic marble. The three-step krepis (69.5 x 30.9 m stylobate), the peristyle of 46 fluted columns with
// entasis (8 at the ends, 17 along the sides, 10.4 m), the architrave, the triglyph-and-metope frieze and the
// cornice complete over both fronts with the pediment frames, gaps in the long sides where the 1687 explosion
// broke the colonnade (the middle of the south side stands as stumps), the remains of the inner west porch and
// the cella walls, marble blocks lying round. Model frame: x along the temple (east), z south. OSM way 910010406
// (72.7 x 33.6 m: the krepis' bottom step).
import { box, prism, lathe, rect } from '../lib/shapes.mjs';
import { quadN } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'parthenon', name: 'Parthenon', wikidata: 'Q10288',
  lat: 37.971503, lon: 23.726618, bearing: -12.9, heightM: 18,
  osm: ['way/910010406'], refRadius: 60,
  lodM: { near: 55, mid: 140, far: 300 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 5200, mid: 1900 }, // (46 fluted columns)
};

const MARBLE = hex('#e5d9c2'), HONEY = hex('#d2bc93'), SHADOW = hex('#9f927b');
const SX = 69.5 / 2, SZ = 30.9 / 2, YS = 1.6;            // stylobate half sizes, top
const CX = 33.45, CZ = 14.2, CR = 0.95, CH = 10.4;        // corner column axes, radius, height
const YA = YS + CH, YF = YA + 1.35, YC = YF + 1.35, YT = YC + 0.6, YP = 18;
const OSM = [[38.8, -13.2], [-33.8, -13.2], [-33.7, 20.4], [38.9, 20.4]].map(([x, z]) => [x - 2.55, z - 3.6]);

export function build(M) {
  // ---- textures
  const weather = (c, seed) => { const r = rng(seed); c.map((x, y, col) => mix(col, HONEY, 0.25 + 0.3 * Math.sin(x * 0.4 + y * 0.13 + seed) * 0.5 + r() * 0.15)); return c; };
  M.tex('marble', () => { const c = new Canvas(32, 32, MARBLE); c.ashlar(6, 16, 0.86, { seed: 3, vary: 0.05 }); weather(c, 2).grain(0.07, 2, 3); c.fmt = 'ci4'; return c; });
  M.tex('flute', () => {
    // 20 sharp-edged Doric flutes (one repeat = 4 flutes), the column drums' joints, honey weathering
    const c = new Canvas(16, 64, MARBLE);
    c.map((x, y, col) => { const t = (x % 4) / 4; return scale(col, 0.8 + 0.26 * Math.sin(t * Math.PI)); });
    for (const y of [9, 21, 30, 41, 52]) c.rect(0, y, 16, 1, scale(SHADOW, 0.95));
    weather(c, 5).grain(0.06, 2, 4); c.fmt = 'ci4'; return c;
  });
  M.tex('frieze', () => {
    // the Doric frieze: triglyphs and weathered metopes (one repeat = 2 triglyph spacings, 4.2 m)
    const c = new Canvas(64, 16, MARBLE);
    for (const x0 of [0, 32]) { c.rect(x0, 0, 10, 16, scale(MARBLE, 0.97)); for (const x of [x0 + 2, x0 + 5, x0 + 8]) c.rect(x - 0.6, 1, 1.2, 15, scale(SHADOW, 0.85)); c.ellipse(x0 + 21, 8, 6, 5.5, scale(HONEY, 0.88)); c.ellipse(x0 + 20, 7, 4, 4, scale(MARBLE, 0.98)); }
    c.rect(0, 0, 64, 1.5, scale(MARBLE, 1.05));
    weather(c, 8).grain(0.05, 2, 6); c.fmt = 'ci4'; return c;
  });
  M.tex('tymp', () => {
    // a pediment's tympanum (30 x 3.5 m): weathered blocks, the surviving figures in the corners (west)
    const c = new Canvas(64, 16, scale(MARBLE, 0.92));
    c.ashlar(4, 12, 0.9, { seed: 6 });
    for (const x of [8, 14, 50, 56]) { c.ellipse(x, 11, 2.2, 4.5, scale(MARBLE, 1.04)); c.ellipse(x, 6, 1.2, 1.3, scale(MARBLE, 1.04)); }
    weather(c, 9); c.fmt = 'ci4'; return c;
  });
  M.tex('step', () => { const c = new Canvas(32, 16, HONEY); c.ashlar(16, 12, 0.82, { seed: 4, vary: 0.08 }); weather(c, 11).grain(0.08, 2, 4); c.fmt = 'ci4'; return c; });
  const marble = M.mat('marble', { tex: 'marble', texM: [3, 3] });
  const flute = M.mat('flute', { tex: 'flute', texM: [1.5, CH] });
  const frieze = M.mat('frieze', { tex: 'frieze', texM: [8.4, 1.35], cmt: 2 });
  const tymp = M.mat('tymp', { tex: 'tymp', texM: [2 * CZ + 1.5, YP - YT], cms: 2, cmt: 2 });
  const step = M.mat('step', { tex: 'step', texM: [4, 0.53], cmt: 2 });
  const plain = M.mat('plain', { color: mix(MARBLE, HONEY, 0.3) });
  const shade = M.mat('shade', { color: SHADOW });

  // ---- the krepis: three steps up to the stylobate
  for (let k = 0; k < 3; k++) {
    const g = (2 - k) * 0.65, y0 = k === 0 ? -1.5 : (k * YS) / 3, y1 = ((k + 1) * YS) / 3;
    box(M, step, -SX - g, y0, -SZ - g, SX + g, y1, SZ + g, { skip: { bottom: true }, top: marble });
    M.colBox(-SX - g, y0, -SZ - g, SX + g, y1, SZ + g, { topKind: 'floor' });
  }

  // ---- the peristyle: which columns stand, how tall (the middle of the south side is broken)
  const cols = [];
  for (let i = 0; i < 17; i++) for (const s of [-1, 1]) cols.push([-CX + (2 * CX * i) / 16, s * CZ, s > 0 && i >= 6 && i <= 10 ? [3.2, 5.6, 2.1, 4.4, 1.3][i - 6] : CH]);
  for (let j = 1; j < 7; j++) for (const s of [-1, 1]) cols.push([s * CX, -CZ + (2 * CZ * j) / 7, CH]);
  const column = (x, z, h, r = CR) => M.with(() => {
    M.translate(x, 0, z);
    const top = YS + h;
    if (M.far) { prism(M, plain, 4, r * 1.05, YS, top, { r1: r * 0.85, a0: 45 }); return; }
    const segs = M.near ? 10 : 6;
    lathe(M, flute, (M.near ? [[r, YS], [r * 0.96, YS + CH * 0.45], [r * (1 - 0.2 * Math.min(1, h / CH)), top - (h === CH ? 0.75 : 0)]] : [[r, YS], [r * 0.82, top]]), { segs, uvU: 2 * Math.PI * r });
    if (h === CH) {
      if (M.near) lathe(M, plain, [[r * 0.8, top - 0.75], [r * 0.86, top - 0.6], [r * 1.18, top - 0.35]], { segs });
      box(M, plain, -r * 1.22, top - 0.35, -r * 1.22, r * 1.22, top, r * 1.22, { skip: { bottom: true } });
    } else if (M.near) lathe(M, shade, [[r * 0.85, top], [r * 0.4, top + 0.15]], { segs: 6 });   // the broken drum's top
    M.colPrism([[-r, -r], [-r, r], [r, r], [r, -r]], YS, top, { topKind: 'floor' });
  });
  for (const [x, z, h] of cols) column(x, z, h);

  // ---- the entablature: complete over both fronts and the first four bays of the long sides
  const ent = (x0, x1, z0, z1) => {
    const L = Math.abs(x1 - x0);
    // architrave (plain blocks), frieze (triglyphs), cornice (projecting)
    box(M, marble, x0, YA, z0, x1, YF, z1, { skip: { top: true } });
    for (const [a, b, zz] of [[[x0, z1], [x1, z1], z1], [[x1, z0], [x0, z0], z0]]) {
      const P = [[a[0], YF, zz], [b[0], YF, zz], [b[0], YC, zz], [a[0], YC, zz]], uv = [[0, 1.35], [L, 1.35], [L, 0], [0, 0]];
      M.quad(frieze, ...P, { uv }); void a; void b;
    }
    box(M, marble, x0 - 0.4, YC, z0 - 0.4, x1 + 0.4, YT, z1 + 0.4, { skip: { bottom: false } });
    M.colBox(x0 - 0.4, YA, z0 - 0.4, x1 + 0.4, YT, z1 + 0.4, { topKind: 'floor' });
  };
  const bayX = (i) => -CX + (2 * CX * i) / 16;
  for (const s of [-1, 1]) {
    // the long sides: four bays at each end
    ent(-CX - 1.1, bayX(4) + 1.1, s * CZ - 1.1, s * CZ + 1.1);
    ent(bayX(12) - 1.1, CX + 1.1, s * CZ - 1.1, s * CZ + 1.1);
    if (s < 0) ent(bayX(4) + 1.1, bayX(8), -CZ - 1.1, -CZ + 1.1);   // (the north side keeps a longer stretch)
  }
  // the fronts (east +x, west -x) with the frieze facing out, and the pediments
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.rotateY(180);
    const x0 = CX - 1.1, x1 = CX + 1.1, z0 = -CZ - 1.1, z1 = CZ + 1.1, L = z1 - z0;
    box(M, marble, x0, YA, z0, x1, YF, z1, { skip: { top: true } });
    M.quad(frieze, [x1, YF, z1], [x1, YF, z0], [x1, YC, z0], [x1, YC, z1], { uv: [[0, 1.35], [L, 1.35], [L, 0], [0, 0]] });
    M.quad(frieze, [x0, YF, z0], [x0, YF, z1], [x0, YC, z1], [x0, YC, z0], { uv: [[0, 1.35], [L, 1.35], [L, 0], [0, 0]] });
    box(M, marble, x0 - 0.4, YC, z0 - 0.4, x1 + 0.4, YT, z1 + 0.4);
    // the pediment: the tympanum triangle (recessed), the raking cornices
    const zp = z1 + 0.4, xt = x1 - 0.5;
    M.tri(tymp, { p: [xt, YT, -zp + 0.6], uv: [0.3, YP - YT] }, { p: [xt, YT, zp - 0.6], uv: [L + 0.5, YP - YT] }, { p: [xt, YP - 0.5, 0], uv: [L / 2 + 0.4, 0.4] }, { flip: true });
    for (const sz of [1, -1]) {
      const a = [x1 + 0.4, YT, sz * zp], b = [x1 + 0.4, YP, 0], a2 = [x0 - 0.2, YT, sz * zp], b2 = [x0 - 0.2, YP, 0];
      M.quad(plain, ...(sz > 0 ? [a, a2, b2, b] : [a2, a, b, b2]), { flip: true });
      M.quad(marble, ...(sz > 0 ? [[a[0], YT - 0.0, a[2]], [b[0], YP - 0.0, b[2]], [b[0], YP - 0.7, b[2]], [a[0], YT - 0.7, a[2]]] : [[b[0], YP, b[2]], [a[0], YT, a[2]], [a[0], YT - 0.7, a[2]], [b[0], YP - 0.7, b[2]]]), { flip: true });
    }
    M.colQuad('roof', [x1 + 0.4, YT, zp], [x0, YT, zp], [x0, YP, 0], [x1 + 0.4, YP, 0]);
    M.colQuad('roof', [x0, YT, -zp], [x1 + 0.4, YT, -zp], [x1 + 0.4, YP, 0], [x0, YP, 0]);
  });

  // ---- inside: the inner west porch (six columns), the ruined cella walls, blocks lying round
  if (!M.far) for (let j = 0; j < 6; j++) column(-27.6, -10.2 + (20.4 * j) / 5, j === 2 ? 6.2 : CH, 0.8);
  if (!M.far) box(M, marble, -26.4, -1.5, -10.6, -25.0, YS + 9.2, 10.6, { skip: { bottom: true } });   // the west cella wall (with the door gap below)
  M.colBox(-26.4, YS, -10.6, -25.0, YS + 9.2, 10.6, { topKind: 'roof' });
  for (const s of [-1, 1]) {
    // the long cella walls: low courses only
    box(M, marble, -25, YS, s * 10.6 - 0.6, 22, YS + (M.near ? 1.4 : 1.2), s * 10.6 + 0.6, { skip: { bottom: true } });
    M.colBox(-25, YS, s * 10.6 - 0.6, 22, YS + 1.4, s * 10.6 + 0.6, { topKind: 'floor' });
  }
  if (M.near) {
    const r = rng(21);
    for (let k = 0; k < 14; k++) {
      const x = -30 + r() * 60, z = (r() < 0.5 ? -1 : 1) * (CZ + 3 + r() * 6), w = 0.8 + r() * 1.2;
      M.with(() => { M.translate(x, 0, z); M.rotateY(r() * 90); box(M, k % 3 ? marble : flute, -w, -0.3, -0.6, w, 0.4 + r() * 0.6, 0.6, { skip: { bottom: true } }); });
    }
  }

  // ---- placement
  M.footprint(OSM);
  M.solid(rect(-SX - 1.4, -SZ - 1.4, SX + 1.4, SZ + 1.4));
  M.proxy(rect(-SX, -SZ, SX, SZ), YT, { roofed: false });
  M.spot('view', [80, 1.7, 45]);
  M.spot('star', [0, YS + 0.05, 0]);
  void quadN;
}
