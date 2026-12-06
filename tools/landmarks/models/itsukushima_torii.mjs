// The Great Torii of Itsukushima Shrine, Miyajima (1875): the vermilion "floating" gate, 16.6 m, standing in the
// sea 200 m before the shrine. Two massive main pillars of camphor wood (girth 9.9 m) with four auxiliary legs
// (the ryōbu style) joined by short tie beams with little roofs; the black kasagi on top (24.2 m) curving up at the
// ends over the shimaki; the nuki tie beam; the plaque between them. It stands in the water: flatten off, the legs
// reach into the sea bed. The outline is OSM way 555763409 (the kasagi along the model x axis, bearing 130.5:
// the gate faces the open sea to the north-west, the model's +z... the shrine side -z).
import { box, prism, lathe, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'itsukushima_torii', name: 'Itsukushima Floating Torii', wikidata: 'Q1147390',
  lat: 34.297295, lon: 132.318133, bearing: 130.5, heightM: 16.6,
  osm: ['way/555763409'], refRadius: 150,
  lodM: { near: 45, mid: 120, far: 260 },
  budget: { near: 1400, mid: 600, far: 200 },
  flatten: false,
  fit: { maxShiftM: 2, maxTurnDeg: 4 },
};

const VERM = hex('#d4452b'), BLACK = hex('#1e1c1b'), PLAQUE = hex('#2a2420'), GOLD = hex('#c9a24a');
const OSM = [[10.8,-1.7],[5.8,-1.7],[5.8,-3.8],[6.3,-3.8],[6.4,-5.5],[4.3,-5.6],[4.3,-3.8],[5.2,-3.8],[5,-1.7],[1.7,-1.7],[1.6,-2.3],[-2.8,-2.3],[-2.8,-1.7],[-4.7,-1.7],[-4.9,-4.4],[-4.2,-4.5],[-4.3,-6],[-6.7,-5.9],[-6.6,-4.2],[-5.7,-4.3],[-5.7,-1.7],[-11.8,-1.7],[-11.8,2.1],[-5.9,2.1],[-5.8,3.5],[-6.9,3.6],[-6.9,5.7],[-4.8,5.7],[-4.8,3.5],[-5.3,3.6],[-5.3,2.1],[-2.8,2.1],[-2.8,2.6],[4.8,2.2],[4.7,3.8],[4,3.8],[3.9,5.8],[6.1,5.9],[6.1,4],[5.5,3.9],[5.4,2.2],[10.8,2.2]]; // (OSM way 555763409)
const X0 = -0.5, PX = 5.5, AZ = 4.7; // the gate's centre in x, the main pillars' half spacing, the auxiliary legs

export function build(M) {
  M.tex('wood', () => { const c = new Canvas(16, 32, VERM); c.map((x, y, col) => scale(col, 0.92 + 0.12 * ((x * 7 + (y >> 2) * 3) % 5) / 4)); c.fmt = 'ci4'; return c; });
  M.tex('plaque', () => { const c = new Canvas(16, 32, PLAQUE); c.rect(1, 1, 14, 30, scale(PLAQUE, 1.3)); for (let y = 6; y < 28; y += 6) { c.rect(5, y, 6, 1.4, GOLD); c.rect(7, y - 2, 1.4, 4, GOLD); } c.fmt = 'ci4'; return c; });
  const wood = M.mat('wood', { tex: 'wood', texM: [3, 6] });
  const verm = M.mat('verm', { color: VERM });
  const black = M.mat('black', { color: BLACK });
  const plaque = M.mat('plaque', { tex: 'plaque', texM: [2.2, 3.4], cms: 2, cmt: 2 });
  const n = M.near ? 12 : M.mid ? 8 : 6;
  M.translate(X0, 0, 0);

  // ---- the main pillars (1.6 m radius, a slight taper), the black base caps in the water
  for (const s of [-1, 1]) M.with(() => {
    M.translate(s * PX, 0, 0);
    lathe(M, wood, [[1.65, -3], [1.6, 14.2], [1.45, 14.6]], { segs: n, uvU: 10 });
    if (!M.far) lathe(M, black, [[1.85, -3], [1.85, 0.6], [1.65, 0.8]], { segs: n });
    M.colPrism([[-1.6, -1.6], [-1.6, 1.6], [1.6, 1.6], [1.6, -1.6]], -3, 14.2, { topKind: 'roof' });
    // the auxiliary legs fore and aft with their two tie beams and little roofs
    for (const z of [-AZ, AZ]) M.with(() => {
      M.translate(0, 0, z);
      lathe(M, wood, [[0.62, -3], [0.58, 8.4]], { segs: M.near ? 8 : 5 });
      if (!M.far) { box(M, black, -0.95, 8.4, -0.95, 0.95, 8.7, 0.95, {}); prism(M, black, 4, 1.25, 8.7, 9.3, { a0: 45, r1: 0.2 }); }
    });
    for (const y of M.far ? [7.0] : [3.4, 7.0]) box(M, verm, -0.32, y, -AZ, 0.32, y + 0.55, AZ, {});
  });
  // ---- the nuki (tie beam, through the pillars), the plaque, the shimaki and the black kasagi with its curved ends
  box(M, verm, -9.2, 11.4, -0.55, 9.2, 12.4, 0.55, {});
  if (!M.far) M.quad(plaque, [-1.1, 12.4, 0.62], [1.1, 12.4, 0.62], [1.1, 14.6, 0.62], [-1.1, 14.6, 0.62]);
  if (!M.far) M.quad(plaque, [1.1, 12.4, -0.62], [-1.1, 12.4, -0.62], [-1.1, 14.6, -0.62], [1.1, 14.6, -0.62]);
  box(M, verm, -1.3, 12.4, -0.5, 1.3, 14.6, 0.5, { skip: { s: !M.far, n: !M.far } });
  // (the kasagi and the shimaki as one lofted beam: the ends sweep up, the black cap on top)
  const segs = M.near ? 8 : M.mid ? 4 : 2;
  const sweep = (t) => 1.3 * Math.pow(Math.abs(2 * t - 1), 3.2);
  for (let k = 0; k < segs; k++) {
    const t0 = k / segs, t1 = (k + 1) / segs, x0 = -12 + 24 * t0, x1 = -12 + 24 * t1;
    const yb0 = 14.6 + sweep(t0), yb1 = 14.6 + sweep(t1);
    // the shimaki (vermilion) and the kasagi (black, wider, its top)
    const beam = (mat, ya0, ya1, hb, w) => {
      M.quad(mat, [x0, ya0, w], [x1, ya1, w], [x1, ya1 + hb, w], [x0, ya0 + hb, w]);
      M.quad(mat, [x1, ya1, -w], [x0, ya0, -w], [x0, ya0 + hb, -w], [x1, ya1 + hb, -w]);
      M.quad(mat, [x0, ya0 + hb, w], [x1, ya1 + hb, w], [x1, ya1 + hb, -w], [x0, ya0 + hb, -w]);
      M.quad(mat, [x1, ya1, w], [x0, ya0, w], [x0, ya0, -w], [x1, ya1, -w]);
    };
    beam(verm, yb0, yb1, 0.8, 0.6);
    beam(black, yb0 + 0.8, yb1 + 0.8, 0.85, 0.85);
  }
  for (const s of [-1, 1]) { const x = s * 12, y = 14.6 + sweep(1); M.quad(black, ...(s > 0 ? [[x, y, 0.85], [x, y, -0.85], [x, y + 1.65, -0.85], [x, y + 1.65, 0.85]] : [[x, y, -0.85], [x, y, 0.85], [x, y + 1.65, 0.85], [x, y + 1.65, -0.85]])); }
  M.colBox(-12, 14.6, -0.85, 12, 16.3, 0.85, { topKind: 'roof' });

  // ---- placement
  M.footprint(OSM.map(([x, z]) => [x - X0, z]));
  for (const s of [-1, 1]) { M.solid(rect(s * PX - 2, -2, s * PX + 2, 2)); M.solid(rect(s * PX - 0.9, -AZ - 0.9, s * PX + 0.9, AZ + 0.9)); }
  M.proxy(rect(-12, -0.85, 12, 0.85), 16.6, { roofed: false });
  M.spot('view', [0, 1.7, -60]);
}
