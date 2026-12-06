// Golden Gate Bridge, San Francisco (1937, Joseph Strauss / Charles Ellis / Irving Morrow): a suspension bridge in
// International Orange. Two art deco towers 227 m above the water (twin legs in diminishing tiers with recessed
// vertical ribs, four portal struts above the deck and the X-bracing below it), the main cables sweeping from the
// tower tops to just above the deck in the 1280 m main span and down to the anchorages over the 330 m side spans,
// the suspenders every 15 m, the 27 m deck on its 7.6 m Warren truss, the steel arch over Fort Point at the south end.
// The whole structure is modelled (2.1 km along the model's z axis, north = -z, deck centre line x = 0) and placed
// by lmplace.js along the scene's bridge roads (SPEC.bridge); a level shows the part inside its rectangle, clipped at
// the border. Axis and ends from OSM (way 537838948, the deck from the north to the south anchorage, 1941 m;
// relation 21407754 the outline).
import { prism, box, extrude, lathe, rect, around } from '../lib/shapes.mjs';
import { deck, truss, curtain, parabola, parabolaY, cable } from '../lib/bridge.mjs';
import { tube } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

const ZN = -970, ZS = 970, ZT = 640, XC = 13.7, TOP = 227, SAD = 224.5;
export const SPEC = {
  id: 'golden_gate_bridge', name: 'Golden Gate Bridge', wikidata: 'Q44440',
  lat: 37.816765, lon: -122.477925, bearing: -7.06, heightM: 227,
  osm: ['relation/21407754', 'way/370672707'], refRadius: 1100,
  unitsPerM: 16, // (2.1 km long: Int16 at 1/16 m holds +-2 km)
  flatten: false, fit: { maxShiftM: 10, maxTurnDeg: 1.5 },
  bridge: { axis: [[0, -1045], [0, 1110]], deckW: 27.4, deck: [[-15, -1045], [-15, 1110], [15, 1110], [15, -1045]] },
  lodM: { near: 75, mid: 260, far: 900 },
  // (the whole 2.1 km; a level's rectangle holds a few hundred metres of it: the emission clips the rest)
  budget: { near: 9000, mid: 4200, far: 1500, collision: 1500 },
};

const ORANGE = hex('#c0362c'), ORANGE_D = hex('#7a2219'), ROAD = hex('#4a4a4a'), CONC = hex('#b9b3a8');
// the deck's height: 67 m at mid span, 60 m at the anchorages, then down the approaches to the cliff tops
const yAt = (z) => (Math.abs(z) <= ZS ? 67 - 7 * (z / ZS) ** 2 : Math.max(57, 60 - (Math.abs(z) - ZS) * 0.025));

export function build(M) {
  // ---- textures
  // the tower legs: orange steel plate with recessed vertical ribs (the art deco fluting), rivet seams
  M.tex('tower', () => {
    const c = new Canvas(32, 32, ORANGE);
    for (let k = 0; k < 4; k++) { c.rect(k * 8 + 2, 0, 3, 32, scale(ORANGE, 0.72)); c.rect(k * 8 + 5, 0, 1, 32, scale(ORANGE, 1.12)); }
    for (let k = 0; k < 4; k++) c.rect(0, k * 8, 32, 0.6, scale(ORANGE, 0.86));
    c.grain(0.04, 2, 3); c.fmt = 'ci8'; return c;
  });
  // the portal struts: stepped art deco panels
  M.tex('strut', () => {
    const c = new Canvas(32, 16, ORANGE);
    for (let k = 0; k < 4; k++) { c.rect(k * 8 + 1.5, 2, 5, 12, scale(ORANGE, 0.78)); c.rect(k * 8 + 2.5, 3.5, 3, 9, scale(ORANGE, 0.62)); }
    c.rect(0, 0, 32, 1.2, scale(ORANGE, 1.1)); c.rect(0, 14.8, 32, 1.2, scale(ORANGE, 0.7)); c.fmt = 'ci8'; return c;
  });
  // the Warren truss (cut-out): chords and diagonals
  M.tex('truss', () => {
    const c = new Canvas(32, 32, ORANGE_D);
    c.cut((x, y) => {
      if (y < 3 || y > 29) return false;                        // the chords
      const u = x % 32, d1 = Math.abs(u - (y - 3) * (16 / 26)), d2 = Math.abs(u - (32 - (y - 3) * (16 / 26)));
      if (d1 < 1.6 || d2 < 1.6 || u < 1.2 || u > 30.8) return false; // the diagonals and posts
      return true;
    });
    c.fmt = 'ci4'; return c;
  });
  // the suspenders (cut-out): pairs of ropes every 15.2 m
  M.tex('susp', () => { const c = new Canvas(32, 8, ORANGE); c.cut((x) => !(x < 1.2 || (x > 2.2 && x < 3.4))); c.fmt = 'ci4'; return c; });
  M.tex('road', () => {
    // six lanes: asphalt, dashed white lane lines, the yellow moveable barrier in the middle
    const c = new Canvas(64, 16, ROAD);
    c.grain(0.08, 2, 5);
    for (const x of [10.6, 21.3, 42.6, 53.3]) for (let y = 0; y < 16; y += 8) c.rect(x, y, 0.8, 4, hex('#e8e6de'));
    c.rect(31.2, 0, 1.6, 16, hex('#d8b23a'));
    c.fmt = 'ci8'; return c;
  });
  M.tex('rail', () => { const c = new Canvas(16, 16, ORANGE); c.rect(0, 0, 16, 2, ORANGE); c.cut((x, y) => y > 2 && y < 15 && (x % 4) > 1); c.fmt = 'ci4'; return c; });
  M.tex('conc', () => { const c = new Canvas(32, 32, CONC); c.grain(0.08, 3, 2); c.ashlar(8, 32, 0.9, { seed: 2, vary: 0.03 }); c.fmt = 'ci4'; return c; });
  const tower = M.mat('tower', { tex: 'tower', texM: [6, 6] });
  const strut = M.mat('strut', { tex: 'strut', texM: [12, 6], cmt: 2 });
  const orange = M.mat('orange', { color: ORANGE });
  const orangeD = M.mat('orange_d', { color: ORANGE_D });
  const trussM = M.mat('truss', { tex: 'truss', texM: [7.6, 7.6], layer: 'alpha', cull: false, cmt: 2 });
  const susp = M.mat('susp', { tex: 'susp', texM: [15.2, 2], layer: 'alpha', cull: false });
  const road = M.mat('road', { tex: 'road', texM: [21.4, 6] });
  const rail = M.mat('rail', { tex: 'rail', texM: [2.4, 1.2], layer: 'alpha', cull: false, cmt: 2 });
  const conc = M.mat('conc', { tex: 'conc', texM: [8, 8] });
  const walk = M.mat('sidewalk', { color: hex('#9a9690') });

  // ---- the deck from the north approach to the south approach, its truss under the suspended part
  deck(M, { z0: -1045, z1: 1110, hw: XC, yAt, step: 40, top: road, side: orange, bottom: orangeD, depth: 1.4, sw: 3.2, swMat: walk, rail });
  if (M.near) truss(M, trussM, { z0: ZN, z1: ZS, hw: XC - 0.3, yAt, depth: 7.6, top0: 1.4, step: 40 });
  else for (const s of [-1, 1]) for (let z = ZN; z < ZS; z += 160) { const z2 = Math.min(ZS, z + 160); M.quad(orangeD, [s * XC, yAt(z) - 9, z], [s * XC, yAt(z2) - 9, z2], [s * XC, yAt(z2) - 1.4, z2], [s * XC, yAt(z) - 1.4, z], { n: [s, 0, 0] }); }

  // ---- the main cables: the main span (sag to 3 m over the deck), the side spans to the anchorages
  const segs = M.near ? 5 : 3, nMain = M.far ? 10 : M.mid ? 14 : 26, nSide = M.far ? 4 : M.mid ? 5 : 10;
  const sideSag = (z0, z1) => (SAD + 62) / 2 - 12; // (the side spans hang ~12 m under their chords)
  for (const s of [-1, 1]) {
    const x = s * XC;
    cable(M, orange, parabola([x, SAD, -ZT], [x, SAD, ZT], 70, nMain), M.far ? 1.4 : 0.9, segs);
    cable(M, orange, parabola([x, 62, ZN], [x, SAD, -ZT], sideSag(), nSide), M.far ? 1.4 : 0.9, segs);
    cable(M, orange, parabola([x, SAD, ZT], [x, 62, ZS], sideSag(), nSide), M.far ? 1.4 : 0.9, segs);
    // the suspenders under them (near only: a cut-out curtain costs fill, and from afar the cables carry the shape)
    if (M.near) {
      curtain(M, susp, { x, z0: -ZT, z1: ZT, cy: (z) => parabolaY([x, SAD, -ZT], [x, SAD, ZT], 70, z), yAt, step: 30 });
      curtain(M, susp, { x, z0: ZN, z1: -ZT, cy: (z) => parabolaY([x, 62, ZN], [x, SAD, -ZT], sideSag(), z), yAt, step: 30 });
      curtain(M, susp, { x, z0: ZT, z1: ZS, cy: (z) => parabolaY([x, SAD, ZT], [x, 62, ZS], sideSag(), z), yAt, step: 30 });
    }
  }

  // ---- the two towers
  const legTiers = [[12, 67, 5.3, 8.3], [67, 110, 4.6, 7.8], [110, 150, 4.2, 7.1], [150, 186, 3.8, 6.5], [186, 216, 3.4, 5.9], [216, TOP, 3.1, 5.3]]; // (y0, y1, half x, half z)
  const struts = [[96, 104], [131, 139], [168, 176], [207, 218]];
  for (const zt of [-ZT, ZT]) M.with(() => {
    M.translate(0, 0, zt);
    // the pier (concrete, with its fender) from below the water to 12 m
    box(M, conc, -26, -4, -17, 26, 12, 17, { skip: { bottom: true } });
    M.colBox(-26, -4, -17, 26, 12, 17, { topKind: 'floor' });
    M.solid(rect(-26, -17, 26, 17));
    for (const s of [-1, 1]) M.with(() => {
      M.translate(s * XC, 0, 0);
      for (const [y0, y1, hx, hz] of !M.near ? [[12, 110, 5.0, 8.1], [110, 186, 4.0, 6.8], [186, TOP, 3.3, 5.6]] : legTiers) {
        box(M, tower, -hx, y0, -hz, hx, y1, hz, { skip: { bottom: true } });
        // (the stepped shoulder at each tier's top)
        if (M.near && y1 < TOP) box(M, orange, -hx - 0.35, y1 - 1.2, -hz - 0.35, hx + 0.35, y1, hz + 0.35, { skip: { bottom: false } });
      }
      // the cable saddle housing on the top
      box(M, orange, -2.2, TOP, -4.2, 2.2, TOP + 2.2, 4.2, { skip: { bottom: true } });
      M.colBox(-5.3, 12, -8.3, 5.3, TOP, 8.3, { topKind: 'roof' });
    });
    // the portal struts between the legs above the deck (art deco panels front and back)
    for (const [y0, y1] of M.far ? [struts[3]] : struts) {
      const xi = XC - 3.4;
      box(M, orange, -xi, y0, -2.6, xi, y1, 2.6, { skip: {} });
      if (M.near) for (const sz of [-1, 1]) M.quad(strut, [-xi * sz, y0, 2.62 * sz], [xi * sz, y0, 2.62 * sz], [xi * sz, y1, 2.62 * sz], [-xi * sz, y1, 2.62 * sz], { uv: [[0, 6], [2 * xi, 6], [2 * xi, 0], [0, 0]], n: [0, 0, sz] });
    }
    // the X-bracing under the deck and the deck's cross girder at the tower
    if (M.near) for (const sz of [-3.5, 3.5]) {
      tube(M, orange, [[-XC + 4, 18, sz], [XC - 4, 57, sz]], 1.0, { segs: 4 });
      tube(M, orange, [[XC - 4, 18, sz], [-XC + 4, 57, sz]], 1.0, { segs: 4 });
    }
    box(M, orange, -XC + 4, 57, -3, XC - 4, 60, 3, { skip: {} });
  });

  // ---- the anchorages (concrete housings where the cables go into the ground) and the south pylon + the Fort Point arch
  for (const za of [ZN, ZS]) M.with(() => {
    M.translate(0, 0, za);
    const d = za < 0 ? -1 : 1;
    // (the housing's upper part: below it the cliff -- the ground there stands ~60 m over the water)
    box(M, conc, -24, yAt(za) - 26, Math.min(0, d * 40), 24, yAt(za) - 1.4, Math.max(0, d * 40), { skip: { bottom: true } });
    M.colBox(-24, yAt(za) - 26, Math.min(0, d * 40), 24, yAt(za) - 1.4, Math.max(0, d * 40), { top: false });
    M.solid(rect(-24, Math.min(0, d * 40), 24, Math.max(0, d * 40)));
    // the pylon (a stepped concrete tower above the anchorage, carrying lamps)
    if (!M.far) for (const s of [-1, 1]) box(M, conc, s * XC - 2.6, yAt(za), -3, s * XC + 2.6, yAt(za) + 9, 3, { skip: { bottom: true } });
  });
  // the Fort Point arch: a steel arch rib each side under the south approach (98 m span)
  if (!M.far) for (const s of [-1, 1]) {
    const pts = [], n = M.near ? 10 : 5;
    for (let k = 0; k <= n; k++) { const t = k / n, z = ZS + 40 + t * 98; pts.push([s * (XC - 2), 22 + Math.sin(t * Math.PI) * 28, z]); }
    tube(M, orange, pts, 1.3, { segs: M.near ? 4 : 3 });
    if (M.near) for (let k = 1; k < n; k++) { const p = pts[k]; tube(M, orangeD, [[p[0], p[1], p[2]], [p[0], yAt(p[2]) - 1.4, p[2]]], 0.35, { segs: 3 }); }
  }
  // ---- placement data (standing parts only: the towers' piers and the anchorages, above)
  M.footprint(rect(-26, ZN, 26, ZS));
  M.proxy(rect(-26, -ZT - 17, 26, -ZT + 17), 12, { roofed: false });
  M.proxy(rect(-26, ZT - 17, 26, ZT + 17), 12, { roofed: false });
  M.spot('view', [60, 70, ZT + 160]);
  M.spot('star', [0, TOP + 2.4, ZT]);
  void prism; void extrude; void lathe; void around; void mix;
}
