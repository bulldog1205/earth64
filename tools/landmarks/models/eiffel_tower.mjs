// Eiffel Tower, Paris (1889, Gustave Eiffel): wrought-iron lattice, 330 m with the antennas. Four curved lattice
// legs on masonry piers (base 125 m square), the decorative arches under the first floor (57.6 m), the legs meet at
// the second floor (115.7 m), one tapering shaft to the top platform (276 m), the campanile and the mast.
// Outline half-width w(y) = 4.5 + 58 e^(-y/88) m (fits the platforms: 62.5 m at 0, 35 at 57.6, 20 at 115.7, 7 at 276).
// The lattice is cut-out textures on the legs' faces (double-sided), the corner girders solid. Painted in the
// three "Eiffel brown" shades, darkest at the bottom.
import { box, beam, prism, lathe, rect, ngon, stairs } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'eiffel_tower', name: 'Eiffel Tower', wikidata: 'Q243',
  lat: 48.858260, lon: 2.294500, bearing: 45, heightM: 330,
  osm: ['way/5013364'], refRadius: 110,
  lodM: { near: 70, mid: 170, far: 420 },
  budget: { near: 4200, mid: 1800, far: 900 },
  aoDist: 14,
};

const W = (y) => 4.5 + 58 * Math.exp(-y / 88);               // outer half-width of the tower
const I = (y) => (y >= 115.7 ? 0 : 36.5 * Math.pow(1 - y / 115.7, 1.08)); // the legs' inner edge (they meet at 115.7)
const BROWN_LO = hex('#5f4b3a'), BROWN_MID = hex('#6f5944'), BROWN_HI = hex('#86705a');
const brown = (y) => (y < 115 ? mix(BROWN_LO, BROWN_MID, y / 115) : mix(BROWN_MID, BROWN_HI, Math.min(1, (y - 115) / 160)));

export function build(M) {
  // ---- textures: lattice panels (cut-out), the far version denser; the first floor's frieze; the arches
  const latticeTex = (dense) => () => {
    const c = new Canvas(64, 64, [200, 190, 175]);
    c.cut(() => true);
    const bar = (x0, y0, x1, y1, w) => c.line(x0, y0, x1, y1, w, [205, 195, 180]);
    // the panel frame, a big X, and a finer X lattice in each half
    bar(0, 0.5, 64, 0.5, dense ? 4 : 3); bar(0, 32, 64, 32, dense ? 3 : 2);
    bar(0.5, 0, 0.5, 64, dense ? 4 : 3); bar(32, 0, 32, 64, dense ? 2.5 : 1.6);
    bar(0, 0, 64, 64, dense ? 3 : 2.2); bar(64, 0, 0, 64, dense ? 3 : 2.2);
    for (let k = 0; k < 4; k++) { const o = k * 16; bar(o, 0, o + 16, 16, dense ? 2.4 : 1.2); bar(o + 16, 0, o, 16, dense ? 2.4 : 1.2); bar(o, 32, o + 16, 48, dense ? 2.4 : 1.2); bar(o + 16, 32, o, 48, dense ? 2.4 : 1.2); }
    if (dense) for (let y = 4; y < 64; y += 8) bar(0, y, 64, y, 1.4);
    c.map((x, y, col) => scale(col, 0.92 + 0.08 * ((x * 7 + y * 3) % 5) / 4));
    c.fmt = 'ci4'; return c;
  };
  M.tex('lattice', latticeTex(false));
  M.tex('lattice_far', latticeTex(true));
  M.tex('frieze', () => {
    const c = new Canvas(64, 32, [190, 180, 165]);
    c.rect(0, 0, 64, 4, [210, 200, 185]).rect(0, 28, 64, 4, [150, 140, 128]);
    for (let k = 0; k < 4; k++) { c.arch(k * 16 + 2, k * 16 + 14, 26, 12, [110, 100, 90]); c.arch(k * 16 + 4, k * 16 + 12, 26, 13, [70, 62, 56]); }
    for (let k = 0; k < 8; k++) c.ellipse(k * 8 + 4, 6, 2, 1.5, [120, 110, 100]);
    c.fmt = 'ci4'; return c;
  });
  M.tex('archband', () => {
    const c = new Canvas(64, 16, [200, 190, 175]);
    c.cut(() => true);
    c.rect(0, 0, 64, 2.5, [205, 195, 180]).rect(0, 13.5, 64, 2.5, [205, 195, 180]);
    for (let k = 0; k < 8; k++) { c.ring(k * 8 + 4, 8, 3, 4.2, [205, 195, 180]); c.line(k * 8, 2, k * 8, 14, 1.2, [205, 195, 180]); }
    c.fmt = 'ci4'; return c;
  });
  M.tex('stone', () => { const c = new Canvas(32, 32, hex('#c8bba3')); c.ashlar(8, 16, 0.85, { seed: 4 }).grain(0.05, 2, 3); c.fmt = 'ci4'; return c; });
  const lat = M.mat('lattice', { tex: M.far ? 'lattice_far' : 'lattice', texM: [9, 9], layer: 'alpha', cull: false });
  const latF = M.mat('lattice_far', { tex: 'lattice_far', texM: [12, 12], layer: 'alpha', cull: false });
  const chord = M.mat('chord', { color: BROWN_MID });
  const frieze = M.mat('frieze', { tex: 'frieze', texM: [6, 4.5], cms: 0, cmt: 2 });
  const band = M.mat('archband', { tex: 'archband', texM: [5, 2.6], layer: 'alpha', cull: false, cmt: 2 });
  const stone = M.mat('stone', { tex: 'stone', texM: [3, 3] });
  const deck = M.mat('deck', { color: mix(BROWN_LO, [90, 80, 70], 0.5) });
  const L = M.far ? latF : lat;

  // ---- one leg (the +x +z one; the others by rotation): a hollow lattice box between the inner and outer edges,
  // corner girders (chords) solid; segments up the curve
  const legYs = M.near ? [0, 8, 18, 30, 44, 57.6, 72, 88, 102, 115.7] : M.mid ? [0, 14, 30, 57.6, 86, 115.7] : [0, 30, 57.6, 115.7];
  const faceStrip = (pts, ys) => {
    // pts(y) -> [a, b] the face's two edge points at height y (a on the left seen from outside)
    for (let k = 0; k + 1 < ys.length; k++) {
      const [a0, b0] = pts(ys[k]), [a1, b1] = pts(ys[k + 1]);
      const w0 = Math.hypot(b0[0] - a0[0], b0[2] - a0[2]), w1 = Math.hypot(b1[0] - a1[0], b1[2] - a1[2]);
      const c0 = brown(ys[k]), c1 = brown(ys[k + 1]);
      M.quad(L, a0, b0, b1, a1, { uv: [[-w0 / 2, -ys[k]], [w0 / 2, -ys[k]], [w1 / 2, -ys[k + 1]], [-w1 / 2, -ys[k + 1]]], c: [c0, c0, c1, c1] });
    }
  };
  for (let q = 0; q < 4; q++) M.with(() => {
    M.rotateY(q * 90);
    // the leg's four corners at height y: inner (i, i), (w, i), (w, w), (i, w) -- x and z both positive
    const P = (y, cx, cz) => [cx, y, cz];
    // outer faces: +x side (from (w, i) to (w, w) seen from +x) and +z side
    faceStrip((y) => [P(y, W(y), I(y)), P(y, W(y), W(y))], legYs);
    faceStrip((y) => [P(y, W(y), W(y)), P(y, I(y), W(y))], legYs);
    // inner faces (towards the tower's axis): only below where the legs meet
    faceStrip((y) => [P(y, I(y), W(y)), P(y, I(y), I(y))], legYs.filter((y) => y < 115.7).concat([115.7]));
    faceStrip((y) => [P(y, I(y), I(y)), P(y, W(y), I(y))], legYs.filter((y) => y < 115.7).concat([115.7]));
    if (!M.far) {
      // the four corner girders of the leg, segment by segment (box-girder chords)
      const cw = M.near ? 0.9 : 1.2;
      for (const [fx, fz] of [[W, W], [W, I], [I, W], [I, I]]) {
        for (let k = 0; k + 1 < legYs.length; k++) {
          const y0 = legYs[k], y1 = legYs[k + 1];
          if (fx === I && fz === I && y0 >= 100) continue;
          beam(M, chord, [fx(y0), y0, fz(y0)], [fx(y1), y1, fz(y1)], cw, cw, { c: brown(y0) });
        }
      }
    }
    // the masonry pier under the leg's outer corner (and its collision: the leg's base up to 6 m)
    const pw = 7;
    box(M, stone, W(0) - pw * 2.2, -1, W(0) - pw * 2.2, W(0) + 1, 3.2, W(0) + 1, { skip: { bottom: true } });
    M.colPrism([[I(0), I(0)], [I(0), W(0) + 1], [W(0) + 1, W(0) + 1], [W(0) + 1, I(0)]], 0, 8, { topKind: 'roof' });
    // the decorative arch between this leg and the next (on the +z face): an elliptic lattice band
    if (!M.far || true) {
      const segs = M.near ? 14 : M.mid ? 8 : 5;
      const xA = I(9), xB = -I(9);  // spring points (the legs' inner edges at 9 m)
      const zF = (y) => W(y) - 0.3;
      const apex = 39.5, spring = 9;
      const arc = (t) => { const a = Math.PI * t, x = xA + (xB - xA) * (1 - Math.cos(a)) / 2, y = spring + (apex - spring) * Math.sin(a); return [x, y, zF(y)]; };
      for (let k = 0; k < segs; k++) {
        const p0 = arc(k / segs), p1 = arc((k + 1) / segs), h = 2.6;
        const up0 = [p0[0], p0[1] + h, zF(p0[1] + h)], up1 = [p1[0], p1[1] + h, zF(p1[1] + h)];
        const l0 = (k / segs) * 60, l1 = ((k + 1) / segs) * 60;
        M.quad(band, p1, p0, up0, up1, { uv: [[l1, 2.6], [l0, 2.6], [l0, 0], [l1, 0]], c: brown(p0[1]) });
      }
    }
  });

  // ---- first floor (57.6 m): a square ring deck, the frieze skirt around it, a railing
  const f1 = (y0, y1, hw, inner, skirt) => {
    const o = hw, i = inner;
    // the deck's top and bottom (ring = 4 trapezoids)
    for (let q = 0; q < 4; q++) M.with(() => {
      M.rotateY(q * 90);
      M.quad(deck, [-o, y1, o], [o, y1, o], [i, y1, i], [-i, y1, i], { flip: true });
      M.quad(deck, [-o, y0, o], [o, y0, o], [i, y0, i], [-i, y0, i]);
      // the skirt (outer face) with the frieze
      M.quad(frieze, [-o, y0 - skirt, o], [o, y0 - skirt, o], [o, y1, o], [-o, y1, o], { uv: [[0, y1 - y0 + skirt], [2 * o, y1 - y0 + skirt], [2 * o, 0], [0, 0]], c: brown(y0) });
      if (!M.far) M.quad(band, [-o + 0.3, y1, o - 0.3], [o - 0.3, y1, o - 0.3], [o - 0.3, y1 + 1.4, o - 0.3], [-o + 0.3, y1 + 1.4, o - 0.3], { uv: [[0, 2.6], [2 * o, 2.6], [2 * o, 0], [0, 0]], c: brown(y1) });
    });
  };
  f1(57.6, 59.2, W(57.6) + 1.2, I(57.6) - 1, 5.5);
  // the first floor's pavilions (glass and steel, low boxes on the deck)
  if (!M.far) for (let q = 0; q < 4; q++) M.with(() => { M.rotateY(q * 90 + 45); M.translate(0, 0, 0); box(M, deck, 22, 59.2, -5, 30, 63.5, 5, { skip: { bottom: true }, c: hex('#8a8f92') }); });
  // ---- second floor (115.7 m): a smaller deck, skirt and railing, the inner deck closed
  f1(115.7, 117.3, W(115.7) + 1.4, 3.5, 3.2);
  if (!M.far) box(M, deck, -9, 117.3, -9, 9, 121.5, 9, { skip: { bottom: true }, c: hex('#7a7570') });
  // an intermediate gallery (~ 2/3 up the shaft, historic second-floor upper level)
  f1(124, 125, W(124) + 0.6, 4, 1.4);

  // ---- the shaft from 115.7 m to the top platform (276 m): lattice faces, four corner girders
  const shaftYs = M.near ? [115.7, 135, 160, 190, 220, 250, 276] : M.mid ? [115.7, 160, 220, 276] : [115.7, 190, 276];
  for (let q = 0; q < 4; q++) M.with(() => {
    M.rotateY(q * 90);
    faceStrip((y) => [[W(y), y, -W(y)], [W(y), y, W(y)]], shaftYs);
    if (!M.far) for (let k = 0; k + 1 < shaftYs.length; k++) { const y0 = shaftYs[k], y1 = shaftYs[k + 1]; beam(M, chord, [W(y0), y0, W(y0)], [W(y1), y1, W(y1)], M.near ? 0.75 : 1.0, M.near ? 0.6 : 0.9, { c: brown(y0) }); }
    // an inner lattice cross-plane so the shaft is not see-through hollow from the side
    if (M.near) faceStrip((y) => [[W(y) * 0.98, y, 0], [-W(y) * 0.98, y, 0]], [115.7, 160, 220, 276].map((v) => v));
  });
  // the inner core (lift shaft): a slim dark column inside
  prism(M, chord, 4, 2.2, 115.7, 276, { r1: 1.6, a0: 45, c: BROWN_LO });

  // ---- the top: platform, the campanile (the enclosed summit), its lantern and the antenna mast to 330 m
  const tw = W(276) + 0.8;
  box(M, deck, -tw, 275, -tw, tw, 276.6, tw, { c: brown(276) });
  if (!M.far) for (let q = 0; q < 4; q++) M.with(() => { M.rotateY(q * 90); M.quad(band, [-tw, 276.6, tw], [tw, 276.6, tw], [tw, 278, tw], [-tw, 278, tw], { uv: [[0, 2.6], [2 * tw, 2.6], [2 * tw, 0], [0, 0]], c: brown(277) }); });
  box(M, chord, -5.5, 276.6, -5.5, 5.5, 283, 5.5, { c: hex('#8d7a62'), skip: { bottom: true } });
  prism(M, chord, 8, 5.2, 283, 286, { r1: 3.8, a0: 22.5, c: brown(285) });
  prism(M, chord, 8, 3.0, 286, 290.5, { r1: 2.2, a0: 22.5, c: hex('#9a8670') });
  lathe(M, chord, [[2.2, 290.5], [1.4, 293], [0.9, 295.5]], { segs: M.seg(8, 4), c: brown(292) });
  prism(M, chord, 6, 0.9, 295.5, 318, { r1: 0.55, c: hex('#d8d6d0') }); // the white antenna mast
  prism(M, chord, 6, 0.4, 318, 330, { r1: 0.15, c: hex('#e8e4dc') });
  for (const y of [302, 309, 316]) prism(M, chord, 6, 1.4, y, y + 0.7, { c: hex('#cfcac0'), top: chord });

  // ---- placement: the footprint = the four legs' squares and the square between (the OSM outline is the tower's
  // whole base); solid = the four pier blocks (Mario walks under the tower)
  const o = W(0) + 1;
  // the ground outline like OSM's: the four leg squares joined by the arches' inward curves (35 m deep at the middle)
  const fp = [];
  for (let q = 0; q < 4; q++) {
    const R = (x, z) => [[x, z], [-z, x], [-x, -z], [z, -x]][q];
    fp.push(R(o, o), R(I(0), o));
    for (let k = 1; k < 8; k++) { const x = I(0) - (2 * I(0) * k) / 8; fp.push(R(x, 36 + (o - 36) * (x / I(0)) ** 2)); }
    fp.push(R(-I(0), o));
  }
  M.footprint(fp);
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const a = I(0) * sx, b = o * sx, c = I(0) * sz, d = o * sz;
    M.solid(rect(Math.min(a, b), Math.min(c, d), Math.max(a, b), Math.max(c, d)));
    M.proxy(rect(Math.min(a, b), Math.min(c, d), Math.max(a, b), Math.max(c, d)), 40, { roofed: true });
  }
  M.proxy(ngon(4, W(150) * 1.414, 45), 200, { roofed: false });
  M.spot('view', [0, 1.7, -90]);
  void stairs;
}
