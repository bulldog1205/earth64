// Lincoln Memorial, Washington D.C. (1922, Henry Bacon): a Greek Doric temple of white Colorado Yule marble at the
// west end of the Mall: the colonnade of 36 columns (12 along each long side, 8 along the short ones, 13.4 m) on
// its stylobate, the entablature with the frieze of the states, the raised attic with its festoons, the open east
// front with the seated Lincoln (Daniel Chester French) in the chamber, the great steps down towards the Reflecting
// Pool. Outline OSM way 398769543 (57.4 x 37.3 m); the columns from its building:parts (ways 443679945-83, 4.9 m
// spacing); the front (+z) faces east.
import { prism, box, extrude, polyFill, stairs, rect, around } from '../lib/shapes.mjs';
import { loft } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'lincoln_memorial', name: 'Lincoln Memorial', wikidata: 'Q213559',
  lat: 38.889272, lon: -77.050172, bearing: -90, heightM: 30,
  osm: ['way/398769543'], refRadius: 80,
  lodM: { near: 55, mid: 150, far: 300 },
};
const MARBLE = hex('#eeebe3'), MARBLE_D = hex('#c9c4b8'), GRANITE = hex('#b9b3a8');
const HX = 28.7, HZ = 18.65, ST = 3, CT = 16.4, ET = 20, AT = 29.5;

export function build(M) {
  // ---- textures
  M.tex('marble', () => { const c = new Canvas(32, 32, MARBLE); c.ashlar(6, 16, 0.94, { seed: 3, vary: 0.02 }).grain(0.03, 2, 4); c.fmt = 'ci8'; return c; });
  // the frieze over the colonnade: the state names in panels between the wreaths (strokes, not text)
  M.tex('frieze', () => {
    const c = new Canvas(64, 16, MARBLE);
    c.rect(0, 0, 64, 2, scale(MARBLE, 0.82)); c.rect(0, 14, 64, 2, scale(MARBLE, 0.86));
    for (let k = 0; k < 4; k++) { c.ellipse(k * 16 + 3, 8, 2.2, 2.2, scale(MARBLE, 0.8)); for (let j = 0; j < 5; j++) c.rect(k * 16 + 7 + j * 1.7, 6.5, 1, 3, scale(MARBLE, 0.72)); }
    c.fmt = 'ci8'; return c;
  });
  // the attic: festoons (garlands) between eagles' panels over a plain band
  M.tex('attic', () => {
    const c = new Canvas(64, 32, MARBLE);
    c.rect(0, 0, 64, 3, scale(MARBLE, 0.84)); c.rect(0, 29, 64, 3, scale(MARBLE, 0.88));
    for (let k = 0; k < 4; k++) { c.ring(k * 16 + 8, 6, 6, 7.5, scale(MARBLE, 0.78)); c.rect(k * 16 + 6, 12, 4, 8, scale(MARBLE, 0.9)); }
    c.fmt = 'ci8'; return c;
  });
  const marble = M.far ? M.mat('marble_far', { color: MARBLE }) : M.mat('marble', { tex: 'marble', texM: [4, 4] });
  const frieze = M.mat('frieze', { tex: 'frieze', texM: [12, 3], cmt: 2 });
  const attic = M.mat('attic', { tex: 'attic', texM: [12, 6], cmt: 2 });
  const plain = M.mat('plain', { color: MARBLE });
  const shade = M.mat('shade', { color: MARBLE_D });
  const granite = M.mat('granite', { color: GRANITE });
  const dark = M.mat('chamber', { color: hex('#6e6a62') });

  // ---- the stylobate (3 m) and the great steps to the east
  extrude(M, granite, rect(-HX, -HZ, HX, HZ), -3, ST, { top: marble });
  M.colBox(-HX, -3, -HZ, HX, ST, HZ, { topKind: 'floor' });
  if (M.near) stairs(M, granite, 0, HZ + 6, 34, -6, ST, -ST, { collide: false, sides: granite });
  if (M.near) M.colQuad('stair', [-17, 0, HZ + 6], [17, 0, HZ + 6], [17, ST, HZ], [-17, ST, HZ]);
  else M.quad(granite, [-17, 0, HZ + 6], [17, 0, HZ + 6], [17, ST, HZ], [-17, ST, HZ]);
  // ---- the cella (the chamber's walls inside the colonnade), its open east front with the statue
  const CX = 24, CZ = 12.5;
  extrude(M, marble, rect(-CX, -CZ, CX, CZ), ST, ET, { top: null });
  if (!M.far) {
    M.quad(dark, [-7.5, ST, CZ + 0.05], [7.5, ST, CZ + 0.05], [7.5, CT - 1, CZ + 0.05], [-7.5, CT - 1, CZ + 0.05]);
    // Lincoln, seated (5.8 m) on his pedestal, seen through the opening
    if (M.near) M.with(() => {
      M.translate(0, ST, CZ - 4);
      box(M, plain, -2.4, 0, -1.6, 2.4, 3.2, 1.6);
      loft(M, plain, [{ c: [0, 3.2, 0.3], r: [2.0, 1.6] }, { c: [0, 5.6, 0.0], r: [1.6, 1.1] }, { c: [0, 7.6, -0.1], r: [1.4, 0.8] }, { c: [0, 8.3, 0], r: [0.55, 0.6] }, { c: [0, 9.2, 0.05], r: [0.5, 0.55] }, { c: [0, 9.7, 0], r: [0.1, 0.1] }], { segs: 8 });
      for (const s of [-1, 1]) box(M, plain, s * 1.6 - 0.5, 3.2, 0.6, s * 1.6 + 0.5, 4.4, 2.5);
    });
  }
  M.colBox(-CX, ST, -CZ, CX, ET, CZ, { top: false });
  // ---- the colonnade: 12 x 8 Doric columns (4.9 m apart), fluted shafts, the capitals' square abaci
  const xs = [], zs = [];
  for (let k = 0; k < 12; k++) xs.push(-26.95 + k * 4.9);
  for (let k = 0; k < 8; k++) zs.push(-17.15 + k * 4.9);
  const cols = [];
  for (const x of xs) cols.push([x, -17.15], [x, 17.15]);
  for (const z of zs.slice(1, -1)) cols.push([-26.95, z], [26.95, z]);
  for (const [x, z] of cols) M.with(() => {
    M.translate(x, 0, z);
    if (M.far) { box(M, plain, -0.95, ST, -0.95, 0.95, CT, 0.95, { skip: { bottom: true, top: true } }); return; }
    prism(M, marble, M.near ? 10 : 6, 1.13, ST, CT - 0.9, { r1: 0.92, smooth: true, uvU: 3 });
    prism(M, plain, M.near ? 10 : 6, 0.92, CT - 0.9, CT - 0.4, { r1: 1.25, smooth: true });
    box(M, plain, -1.35, CT - 0.4, -1.35, 1.35, CT, 1.35, { skip: { bottom: false } });
  });
  // ---- the entablature (architrave, the frieze of the states, the cornice) and the raised attic
  extrude(M, shade, rect(-HX + 0.6, -HZ + 0.6, HX - 0.6, HZ - 0.6), CT, CT + 1.4);
  extrude(M, M.far ? plain : frieze, rect(-HX + 0.4, -HZ + 0.4, HX - 0.4, HZ - 0.4), CT + 1.4, ET - 0.8, { u0: 0 });
  extrude(M, plain, rect(-HX - 0.2, -HZ - 0.2, HX + 0.2, HZ + 0.2), ET - 0.8, ET, { top: marble, bottom: shade });
  polyFill(M, shade, rect(-HX + 0.6, -HZ + 0.6, HX - 0.6, HZ - 0.6), CT, { down: true });
  extrude(M, M.far ? plain : attic, rect(-24.5, -13.2, 24.5, 13.2), ET, AT - 0.6, { top: marble });
  extrude(M, plain, rect(-24.9, -13.6, 24.9, 13.6), AT - 0.6, AT, { top: marble, bottom: shade });
  M.colBox(-HX, CT, -HZ, HX, ET, HZ, { topKind: 'roof' });
  M.colBox(-24.9, ET, -13.6, 24.9, AT, 13.6, { topKind: 'roof' });
  for (const [x, z] of cols) if (M.near) M.colBox(x - 1.1, ST, z - 1.1, x + 1.1, CT, z + 1.1, { top: false });
  // ---- placement data
  M.footprint([[27.8 + 0.9, -21.3 + 2.75], [-29.5 + 0.9, -21.4 + 2.75], [-29.6 + 0.9, 15.8 + 2.75], [27.8 + 0.9, 15.9 + 2.75]]);
  M.solid(rect(-HX, -HZ, HX, HZ));
  M.proxy(rect(-HX, -HZ, HX, HZ), AT);
  M.spot('star', [0, AT + 0.2, 0]);
  M.spot('view', [0, 1.7, 55]);
  void around; void mix;
}
