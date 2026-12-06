// Tokyo Tower (1958, Tachū Naitō): a 332.9 m four-legged steel lattice tower painted in international orange and
// white (aviation bands). Four straight-ish legs (88 m apart at the base) joined by lattice arches, meeting at
// ~85 m; one tapering square shaft to the Top Deck (250 m); the two-storey Main Deck box at 140-156 m; the striped
// antenna mast to 333 m; the 4-5 storey FootTown block between the legs. Axes from OSM (the FootTown relation
// 4247312 and the legs: the faces are parallel to FootTown, bearing 34.2).
// Outline half-width W(y) = 4 + 40 e^(-y/80) m (44 at the base, 12.5 at the Main Deck, 5.8 at the Top Deck).
import { box, beam, prism, rect, ngon, polyFill, extrude, stairs } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'tokyo_tower', name: 'Tokyo Tower', wikidata: 'Q183536',
  lat: 35.658587, lon: 139.745449, bearing: 34.2, heightM: 332.9,
  osm: ['relation/4247312', 'relation/4247313'], refRadius: 150,
  lodM: { near: 70, mid: 180, far: 450 },
  budget: { near: 4600, mid: 1900, far: 800 },
  aoDist: 14,
  fit: { maxShiftM: 4, maxTurnDeg: 3 },
};

const ORANGE = hex('#e8532b'), WHITE = hex('#f3f1ec'), STEEL = hex('#6d6a66'), GLASS = hex('#4f5f6c'), FOOT = hex('#d9d6cf');
const W = (y) => 4 + 40 * Math.exp(-y / 80);
const YM = 85;                                                 // the legs meet
const I = (y) => (y >= YM ? 0 : 30 * Math.pow(1 - y / YM, 1.1)); // the legs' inner edge
// the paint: orange legs, a white band under the Main Deck, alternating bands above, the striped mast
const BANDS = [[0, 96, ORANGE], [96, 124, WHITE], [124, 160, ORANGE], [160, 178, WHITE], [178, 196, ORANGE], [196, 214, WHITE], [214, 232, ORANGE], [232, 253, WHITE]];
const paint = (y) => { for (const [a, b, c] of BANDS) if (y >= a && y < b) return c; return y >= 253 ? (Math.floor((y - 253) / 10) % 2 ? WHITE : ORANGE) : ORANGE; };
const FOOTRING = [[37.5,-22.9],[-38.7,-22.2],[-39,23.5],[16.1,23.4],[16.1,26.7],[19.5,29.7],[37.5,29.2]]; // (OSM relation 4247312)

export function build(M) {
  // ---- textures: the lattice (cut-out, painted white: the vertex colour paints it orange or white)
  const latticeTex = (dense) => () => {
    const c = new Canvas(64, 64, [235, 235, 235]);
    c.cut(() => true);
    const bar = (x0, y0, x1, y1, w) => c.line(x0, y0, x1, y1, w, [240, 238, 236]);
    // a panel: frame, a big K/X brace, secondary diagonals (Tokyo Tower's bracing is stiffer / denser than Eiffel's)
    bar(0, 1.5, 64, 1.5, dense ? 5 : 4); bar(0, 32, 64, 32, dense ? 4 : 3);
    bar(1.5, 0, 1.5, 64, dense ? 5 : 4); bar(32, 0, 32, 64, dense ? 3.5 : 2.6);
    for (const o of [0, 32]) { bar(0, o, 64, o + 32, dense ? 4 : 3); bar(64, o, 0, o + 32, dense ? 4 : 3); }
    for (let k = 0; k < 4; k++) { const o = k * 16; bar(o, 0, o + 16, 16, dense ? 2.4 : 1.8); bar(o + 16, 0, o, 16, dense ? 2.4 : 1.8); bar(o, 48, o + 16, 64, dense ? 2.4 : 1.8); bar(o + 16, 48, o, 64, dense ? 2.4 : 1.8); }
    for (let y = 16; y < 64; y += 32) bar(0, y, 64, y, dense ? 2.4 : 1.6);
    c.map((x, y, col) => scale(col, 0.9 + 0.1 * (((x * 5 + y * 3) % 7) / 6)));
    c.fmt = 'ci4'; return c;
  };
  M.tex('lattice', latticeTex(false));
  M.tex('latticeF', latticeTex(true));
  // the arch band between the legs (cut-out truss)
  M.tex('archband', () => {
    const c = new Canvas(64, 16, [240, 238, 236]);
    c.cut(() => true);
    c.rect(0, 0, 64, 2.5, [240, 238, 236]).rect(0, 13.5, 64, 2.5, [240, 238, 236]);
    for (let k = 0; k < 8; k++) { c.line(k * 8, 2, k * 8 + 8, 14, 1.4, [240, 238, 236]); c.line(k * 8 + 8, 2, k * 8, 14, 1.4, [240, 238, 236]); }
    c.fmt = 'ci4'; return c;
  });
  // deck windows: continuous dark glass with white mullions (one storey = 32 px)
  M.tex('deck', () => {
    const c = new Canvas(32, 32, WHITE);
    c.rect(0, 9, 32, 17, GLASS);
    for (let x = 0; x < 32; x += 4) c.rect(x, 9, 1, 17, mix(WHITE, STEEL, 0.4));
    c.rect(0, 13, 32, 1, mix(GLASS, WHITE, 0.25));
    c.rect(0, 26, 32, 2, mix(WHITE, STEEL, 0.25)).rect(0, 0, 32, 2, mix(WHITE, STEEL, 0.2));
    c.fmt = 'ci4'; return c;
  });
  // FootTown: cream panels, window rows (4 storeys of 5 m), signs
  M.tex('foottown', () => {
    const c = new Canvas(32, 64, FOOT);
    for (let k = 0; k < 4; k++) { const y = 4 + k * 15; c.rect(0, y, 32, 8, hex('#5d6b75')); for (let x = 0; x < 32; x += 8) c.rect(x, y, 1, 8, FOOT); }
    c.rect(0, 62, 32, 2, scale(FOOT, 0.8));
    c.grain(0.03, 2, 5); c.fmt = 'ci4'; return c;
  });
  M.tex('roof', () => { const c = new Canvas(32, 32, hex('#9c9a94')); c.rect(4, 4, 10, 10, hex('#b8b4ac')).rect(18, 16, 10, 12, hex('#86847e')); c.grain(0.05, 3, 2); c.fmt = 'ci4'; return c; });

  const lat = M.mat('lattice', { tex: M.far ? 'latticeF' : 'lattice', texM: [7, 7], layer: 'alpha', cull: false });
  const chord = M.mat('chord', { color: ORANGE });
  const band = M.mat('archband', { tex: 'archband', texM: [5, 2.4], layer: 'alpha', cull: false, cmt: 2 });
  const deckM = M.mat('deck', { tex: 'deck', texM: [3, 3.4], cmt: 2 });
  const plain = M.mat('plain', { color: WHITE });
  const steel = M.mat('steel', { color: STEEL });
  const footM = M.mat('foottown', { tex: 'foottown', texM: [8, 21], cmt: 2 });
  const roofM = M.mat('roof', { tex: 'roof', texM: [12, 12] });

  // ---- the lattice faces: strips of quads between heights ys, the vertex colour = the paint of the segment
  const split = (ys) => { // (cut at the paint bands so a segment has one colour)
    const out = new Set(ys);
    for (const [a, b] of BANDS) { if (a > ys[0] && a < ys[ys.length - 1]) out.add(a); if (b > ys[0] && b < ys[ys.length - 1]) out.add(b); }
    return [...out].sort((a, b) => a - b);
  };
  const faceStrip = (pts, ys) => {
    for (let k = 0; k + 1 < ys.length; k++) {
      const [a0, b0] = pts(ys[k]), [a1, b1] = pts(ys[k + 1]);
      const w0 = Math.hypot(b0[0] - a0[0], b0[2] - a0[2]), w1 = Math.hypot(b1[0] - a1[0], b1[2] - a1[2]);
      const c = paint((ys[k] + ys[k + 1]) / 2);
      M.quad(lat, a0, b0, b1, a1, { uv: [[-w0 / 2, -ys[k]], [w0 / 2, -ys[k]], [w1 / 2, -ys[k + 1]], [-w1 / 2, -ys[k + 1]]], c });
    }
  };
  const chordLine = (fx, fz, ys, w0, w1) => {
    for (let k = 0; k + 1 < ys.length; k++) {
      const y0 = ys[k], y1 = ys[k + 1];
      beam(M, chord, [fx(y0), y0, fz(y0)], [fx(y1), y1, fz(y1)], w0, w1, { c: paint((y0 + y1) / 2) });
    }
  };
  // ---- the four legs (the +x +z one, the others by rotation) up to YM
  const legYs = split(M.near ? [0, 12, 26, 42, 58, 72, YM] : M.mid ? [0, 26, 50, YM] : [0, 40, YM]);
  for (let q = 0; q < 4; q++) M.with(() => {
    M.rotateY(q * 90);
    const P = (y, x, z) => [x, y, z];
    faceStrip((y) => [P(y, W(y), I(y)), P(y, W(y), W(y))], legYs);
    faceStrip((y) => [P(y, W(y), W(y)), P(y, I(y), W(y))], legYs);
    if (!M.far) {
      faceStrip((y) => [P(y, I(y), W(y)), P(y, I(y), I(y))], legYs);
      faceStrip((y) => [P(y, I(y), I(y)), P(y, W(y), I(y))], legYs);
      const cw = M.near ? 0.8 : 1.1;
      for (const [fx, fz] of [[W, W], [W, I], [I, W], [I, I]]) chordLine(fx, fz, legYs.filter((y) => !(fx === I && fz === I && y > YM - 10)), cw, cw * 0.9);
    } else chordLine(W, W, legYs, 1.4, 1.2);
    // the concrete pier under the leg and its collision (the leg's base up to 8 m)
    box(M, steel, I(0) - 0.5, -1, I(0) - 0.5, W(0) + 1.5, 1.2, W(0) + 1.5, { skip: { bottom: true }, c: hex('#9a958c') });
    M.colPrism([[I(0), I(0)], [I(0), W(0) + 1], [W(0) + 1, W(0) + 1], [W(0) + 1, I(0)]], -1, 8, { topKind: 'roof' });
    // the lattice arch between this leg and the next one (on the +z face), springing at 8 m, apex 44 m
    const segs = M.near ? 12 : M.mid ? 7 : 4;
    const xA = I(8), xB = -I(8), spring = 8, apex = 44;
    const zF = (y) => W(y) - 0.2;
    const arc = (t) => { const a = Math.PI * t; return [xA + ((xB - xA) * (1 - Math.cos(a))) / 2, spring + (apex - spring) * Math.sin(a)]; };
    for (let k = 0; k < segs; k++) {
      const [x0, y0] = arc(k / segs), [x1, y1] = arc((k + 1) / segs), h = 3.2;
      const l0 = (k / segs) * 70, l1 = ((k + 1) / segs) * 70;
      if (M.far) M.quad(chord, [x1, y1, zF(y1)], [x0, y0, zF(y0)], [x0, y0 + h * 0.5, zF(y0 + h * 0.5)], [x1, y1 + h * 0.5, zF(y1 + h * 0.5)], { c: ORANGE });
      else M.quad(band, [x1, y1, zF(y1)], [x0, y0, zF(y0)], [x0, y0 + h, zF(y0 + h)], [x1, y1 + h, zF(y1 + h)], { uv: [[l1, 2.4], [l0, 2.4], [l0, 0], [l1, 0]], c: ORANGE });
    }
  });
  // ---- the shaft from YM to the Top Deck (250 m): lattice faces, corner chords, horizontal girder rings
  const shaftYs = split(M.near ? [YM, 104, 124, 140, 156, 178, 196, 214, 232, 241] : M.mid ? [YM, 124, 140, 156, 196, 241] : [YM, 140, 156, 241]);
  for (let q = 0; q < 4; q++) M.with(() => {
    M.rotateY(q * 90);
    faceStrip((y) => [[W(y), y, -W(y)], [W(y), y, W(y)]], shaftYs.filter((y) => y <= 140).concat([140]).filter((v, i, a) => a.indexOf(v) === i));
    faceStrip((y) => [[W(y), y, -W(y)], [W(y), y, W(y)]], shaftYs.filter((y) => y >= 156));
    chordLine(W, W, shaftYs, M.near ? 0.7 : M.mid ? 1.0 : 1.3, M.near ? 0.5 : M.mid ? 0.8 : 1.0);
    if (!M.far) {
      // horizontal girders at the section levels (they read as the tower's "rings")
      for (const y of M.near ? [42, YM, 104, 124, 178, 214] : [YM, 124, 196]) {
        const w = y < YM ? null : W(y);
        if (w) beam(M, chord, [-w, y, w], [w, y, w], 0.45, 0.45, { c: paint(y) });
      }
    }
  });
  // an inner lattice cross-plane (so the shaft is not see-through hollow), the dark inner core (lift shafts, stairs)
  if (M.near) for (const r of [0, 90]) M.with(() => { M.rotateY(r); faceStrip((y) => [[W(y) * 0.97, y, 0], [-W(y) * 0.97, y, 0]], [YM, 140, 156, 196, 241]); });
  prism(M, steel, 4, 3.2, 20, 241, { r1: 2.2, a0: 45, c: hex('#5d5a56') });

  // ---- the Main Deck: two storeys (140-147.5, 148-155.5), chamfered square 29 m, a white base / roof band
  const deckRing = (h, c) => [[h - c, h], [-(h - c), h], [-h, h - c], [-h, -(h - c)], [-(h - c), -h], [h - c, -h], [h, -(h - c)], [h, h - c]].reverse();
  const MD = deckRing(14.5, 4.8);
  extrude(M, plain, MD, 137.6, 140, { top: null });
  extrude(M, deckM, MD, 140, 147.6, {});
  extrude(M, plain, MD, 147.6, 148.2);
  const MD2 = deckRing(13.6, 4.4);
  polyFill(M, plain, MD, 148.2);
  extrude(M, deckM, MD2, 148.2, 155.6, {});
  extrude(M, plain, MD2, 155.6, 157.2, { top: plain });
  polyFill(M, plain, MD, 137.6, { down: true });
  // ---- the Top Deck (241-252): an octagonal glass drum
  const TD = ngon(8, 7.4, 22.5);
  extrude(M, plain, TD, 240, 241.5, { bottom: plain });
  extrude(M, deckM, TD, 241.5, 249.5);
  extrude(M, plain, TD, 249.5, 253, { top: plain });
  // ---- the antenna mast 253 -> 333: a square lattice tapering, then a striped pole
  const mastYs = M.near ? [253, 263, 273, 283, 293, 303] : [253, 273, 293, 303];
  const MW = (y) => 3.2 - (2.0 * (y - 253)) / 50;
  for (let q = 0; q < 4; q++) M.with(() => { M.rotateY(q * 90); faceStrip((y) => [[MW(y), y, -MW(y)], [MW(y), y, MW(y)]], mastYs); if (!M.far) chordLine((y) => MW(y), (y) => MW(y), mastYs, 0.3, 0.25); });
  for (let y = 303; y < 333; y += 10) prism(M, chord, M.near ? 6 : 4, 1.1 - (y - 303) * 0.025, y, Math.min(332.9, y + 10), { r1: 1.1 - (y + 10 - 303) * 0.025, c: paint(y + 1) });

  // ---- FootTown (the 4-5 storey block between the legs, 21 m) with its roof
  extrude(M, footM, FOOTRING, -1, 21, {});
  polyFill(M, roofM, FOOTRING, 21);
  if (!M.far) extrude(M, plain, FOOTRING, 21, 22.2);
  M.colPrism(FOOTRING, -1, 21, { topKind: 'roof' });
  // a few steps to the entrance at the FootTown's north-west face
  if (M.near) M.with(() => { M.translate(-10, 0, -22.6); M.rotateY(180); stairs(M, roofM, 0, -4, 12, 4, 0, 0.6, { sides: null }); });

  // ---- placement: the footprint = FootTown (the OSM outline); solids = FootTown + the four piers
  M.footprint(FOOTRING);
  M.solid(FOOTRING);
  for (const [sx, sz] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) {
    const a = I(0) * sx, b = (W(0) + 1.5) * sx, c = I(0) * sz, d = (W(0) + 1.5) * sz;
    const r = rect(Math.min(a, b), Math.min(c, d), Math.max(a, b), Math.max(c, d));
    M.solid(r); M.proxy(r, 40, { roofed: true });
  }
  M.proxy(FOOTRING, 21);
  M.proxy(ngon(4, W(150) * 1.414, 45), 250, { roofed: false });
  M.spot('star', [0, 21.3, 0]);
  M.spot('view', [0, 1.7, 120]);
}
