// Christ the Redeemer (Cristo Redentor), Corcovado, Rio de Janeiro (1931, Paul Landowski / Heitor da Silva Costa):
// an Art Deco figure of reinforced concrete clad in pale soapstone mosaic, 30 m tall on an 8 m pedestal (the chapel
// of Nossa Senhora Aparecida inside), arms outstretched horizontally to a 28 m span, the robe falling straight in
// vertical pleats, the sleeves hanging under the arms, the head slightly bowed, the heart on the chest. On the
// granite summit of Corcovado, 700 m above the city: the model keeps the terrain (flatten: false) and stands on its
// own stepped plinth and viewing terrace, reaching down into the rock. Pedestal square from OSM way 105667349
// (the chapel); front (+z) = compass 80 (the pedestal's face towards the city and the bay).
import { box, extrude, polyFill, rect, ngon, prism, stairs } from '../lib/shapes.mjs';
import { loft, tube } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'christ_the_redeemer', name: 'Christ the Redeemer', wikidata: 'Q79961',
  lat: -22.951915, lon: -43.210463, bearing: -100, heightM: 38,
  osm: ['way/105667349'], refRadius: 80,
  flatten: false,
  lodM: { near: 60, mid: 180, far: 400 },
};

const SOAP = hex('#e8e3d6'), SOAP_D = hex('#a8a496'), PED = hex('#d6d0c2'), ROCK = hex('#6f6a62');
const TER = [[-14, -9], [-14, 9], [-6, 15], [6, 15], [15, 6], [15, -6], [6, -15], [-6, -15]]; // (the summit terrace)

export function build(M) {
  // ---- textures
  // the soapstone mosaic: small triangular tiles in pale greys (the statue's skin)
  M.tex('mosaic', () => {
    const c = new Canvas(32, 32, SOAP), N = noise2(3);
    c.map((x, y) => { const tx = Math.floor(x / 4), ty = Math.floor(y / 4), up = ((x % 4) + (y % 4)) < 4; const v = N(tx * 1.7 + (up ? 0.5 : 0), ty * 1.3) * 0.14; return scale(SOAP, 0.93 + v); });
    for (let k = 0; k < 8; k++) c.rect(0, k * 4, 32, 0.4, scale(SOAP, 0.9));
    c.fmt = 'ci8'; return c;
  });
  M.tex('pedestal', () => {
    const c = new Canvas(32, 32, PED);
    c.ashlar(8, 16, 0.86, { seed: 6, vary: 0.04 }).grain(0.05, 2, 2); c.fmt = 'ci8'; return c;
  });
  M.tex('rock', () => { const c = new Canvas(32, 32, ROCK), N = noise2(8); c.map((x, y) => scale(ROCK, 0.8 + 0.4 * N(x / 5, y / 3))); c.fmt = 'ci4'; return c; });
  M.tex('rail', () => { const c = new Canvas(16, 16, hex('#3c3c3a')); c.cut((x, y) => y > 2 && (x % 8) > 1.2 && y < 15); c.fmt = 'ci4'; return c; });
  const skin = M.mat('mosaic', { tex: 'mosaic', texM: [2.5, 2.5] });
  const skinP = M.mat('soap', { color: SOAP });
  const ped = M.mat('pedestal', { tex: 'pedestal', texM: [4, 4] });
  const rock = M.mat('rock', { tex: 'rock', texM: [8, 8] });
  const pave = M.mat('pave', { color: hex('#c8c2b4') });
  const rail = M.mat('rail', { tex: 'rail', texM: [2, 1.1], layer: 'alpha', cull: false, cmt: 2 });
  const dark = M.mat('door', { color: hex('#3b332a') });

  // ---- the summit: the granite knob under the terrace, the terrace (walkable) with its railing
  extrude(M, rock, TER.map(([x, z]) => [x * 1.25, z * 1.25]), -18, -2.5);
  M.quad(rock, [0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]);
  // (the knob's top slope up to the terrace edge)
  for (let i = 0; i < TER.length; i++) {
    const a = TER[i], b = TER[(i + 1) % TER.length];
    M.quad(rock, [a[0] * 1.25, -2.5, a[1] * 1.25], [b[0] * 1.25, -2.5, b[1] * 1.25], [b[0], 0, b[1]], [a[0], 0, a[1]]);
  }
  polyFill(M, pave, TER, 0);
  M.colPrism(TER, -18, 0, { topKind: 'floor' });
  if (M.near) extrude(M, rail, TER, 0, 1.1);
  // ---- the pedestal: a stepped base (1.5 m), the 8 m block with the chapel door, the cornice
  box(M, ped, -6.4, -1, -6.4, 6.4, 1.5, 6.4, { skip: { bottom: true } });
  if (M.near) M.with(() => { M.rotateY(180); stairs(M, ped, 0, -8.2, 5, 1.8, 0, 1.5, { sides: ped }); });
  box(M, ped, -4.1, 1.5, -4.1, 4.1, 8.0, 4.1, { skip: { bottom: true } });
  box(M, ped, -4.5, 8.0, -4.5, 4.5, 8.8, 4.5, { skip: { bottom: false } });
  if (!M.far) M.quad(dark, [1.2, 1.5, -4.12], [-1.2, 1.5, -4.12], [-1.2, 5.2, -4.12], [1.2, 5.2, -4.12]);
  M.colBox(-6.4, -1, -6.4, 6.4, 1.5, 6.4, { topKind: 'floor' });
  M.colBox(-4.5, 1.5, -4.5, 4.5, 8.8, 4.5, { topKind: 'floor' });

  // ---- the statue (from 8.8 m; figure frame y = 0 at its base, facing +z, arms along x)
  M.with(() => {
    M.translate(0, 8.8, 0);
    // the robe: a slightly flared column with straight vertical pleats, the sash at the waist, the chest
    const pleat = (a, t) => 1 + (t < 0.62 ? 0.045 * Math.sin(12 * a) * (1 - t * 0.6) : 0) + (Math.abs(t - 0.62) < 0.02 ? 0.06 : 0);
    const RB = [[0, 3.4, 2.6], [2, 3.3, 2.55], [8, 3.0, 2.35], [14, 2.75, 2.15], [16.4, 2.7, 2.1], [16.8, 2.85, 2.2], [17.2, 2.7, 2.1], [20.5, 2.95, 2.05], [22.4, 3.0, 1.95], [23.6, 2.2, 1.6], [24.4, 1.05, 1.0]];
    const robe = RB.map(([y, rx, rz]) => ({ c: [0, y, 0], r: [rx, rz], rf: M.far ? null : (a) => pleat(a, y / 24.4) }));
    loft(M, skin, M.far ? [robe[0], robe[3], robe[7], robe[9], robe[10]] : robe, { segs: M.far ? 8 : M.seg(28, 10), capBottom: skinP });
    // the head (3.75 m), bowed forward a little; the hair to the shoulders
    const HD = [[24.3, 0.1, 0.95, 1.0], [25.0, 0.3, 1.05, 1.15], [25.9, 0.42, 1.12, 1.28], [26.8, 0.4, 1.12, 1.3], [27.5, 0.3, 1.0, 1.15], [27.95, 0.18, 0.6, 0.7], [28.1, 0.12, 0.1, 0.1]];
    const nose = (a, y) => 1 + 0.16 * Math.exp(-(((a - Math.PI / 2) / 0.14) ** 2)) * Math.exp(-(((y - 26.1) / 0.45) ** 2));
    loft(M, skinP, HD.map(([y, cz, rx, rz]) => ({ c: [0, y, cz], r: [rx, rz], rf: M.near ? (a) => nose(a, y) : null })), { segs: M.near ? 16 : M.mid ? 10 : 6 });
    if (!M.far) loft(M, skin, [{ c: [0, 23.3, -0.35], r: [1.5, 1.05] }, { c: [0, 25.0, -0.35], r: [1.25, 1.05] }, { c: [0, 26.6, -0.2], r: [1.2, 1.15] }], { a0: 180, a1: 360, segs: M.seg(10, 5) });
    // the arms outstretched: one beam from hand to hand, slightly tapering, with the hands at the ends
    const AY = 22.2;
    for (const s of [-1, 1]) {
      tube(M, skin, [[s * 1.8, AY, 0], [s * 6, AY + 0.1, 0.05], [s * 11, AY + 0.25, 0.1], [s * 12.6, AY + 0.3, 0.1]], M.far ? [1.2, 1.0, 0.8, 0.75] : [1.25, 1.05, 0.82, 0.78], { segs: M.seg(10, 5) });
      // the hand (palm forward), fingers together
      M.with(() => { M.translate(s * 13.25, AY + 0.3, 0.12); box(M, skinP, -0.6, -0.95, -0.28, 0.6, 0.85, 0.28); });
      // the sleeve: the cloth hanging under the arm from the armpit to the wrist (a thick slab, its hem rising
      // towards the wrist)
      const hem = (x) => AY - 4.4 + (Math.abs(x) - 2.4) * 0.36;
      const xs = [2.4, 4.5, 6.6, 8.8, 10.8];
      for (const sideZ of [0.55, -0.55]) {
        for (let k = 0; k + 1 < xs.length; k++) {
          const x0 = s * xs[k], x1 = s * xs[k + 1];
          const q = [[x0, hem(x0), sideZ], [x1, hem(x1), sideZ], [x1, AY - 0.6, sideZ * 1.2], [x0, AY - 0.6, sideZ * 1.2]];
          M.quad(skin, ...q, { flip: (s > 0) !== (sideZ > 0) });
        }
      }
      for (let k = 0; k + 1 < xs.length; k++) {
        const x0 = s * xs[k], x1 = s * xs[k + 1];
        M.quad(skinP, [x0, hem(x0), -0.55], [x1, hem(x1), -0.55], [x1, hem(x1), 0.55], [x0, hem(x0), 0.55], { flip: s < 0 });
      }
    }
    // the heart (a small relief on the chest) and the sash's knot
    if (M.near) {
      M.with(() => { M.translate(0.8, 19.8, 1.75); box(M, skin, -0.55, -0.5, 0, 0.55, 0.55, 0.45); });
    }
  });
  // ---- placement data
  M.footprint([[3.6, 2.5], [3.7, -2.6], [2.4, -4], [-2.5, -4], [-4.1, -2.4], [-4.2, 2.4], [-2.9, 3.8], [2.3, 3.9]]); // (OSM way 105667349: the chapel in the pedestal)
  M.solid(rect(-6.4, -6.4, 6.4, 6.4));
  M.proxy(rect(-5, -5, 5, 5), 38);
  M.spot('star', [0, 8.9, 3.5]);
  M.spot('view', [0, 1.7, 13]);
  void ngon; void prism; void mix;
}
