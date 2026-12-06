// Flatiron Building, Manhattan (1902, Daniel Burnham): a 22-storey steel-framed wedge between Fifth Avenue (west
// face, along the grid) and Broadway (east face), its rounded prow only 2 m wide pointing north at Madison Square;
// the Beaux-Arts tripartite facade -- rusticated limestone base, buff terracotta shaft with the gently undulating
// oriel bays, the ornate top floors with arched windows -- and the deep projecting cornice; the glass "cowcatcher"
// shop at the prow. Outline OSM way 264768896 (the model frame is the true north frame: the faces keep OSM's angles).
import { extrude, polyFill, box } from '../lib/shapes.mjs';
import { band, ccwRing, ringOffset } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'flatiron_building', name: 'Flatiron Building', wikidata: 'Q220728',
  lat: 40.74111, lon: -73.98972, bearing: 0, heightM: 87,
  osm: ['way/264768896', 'way/764237515'], refRadius: 80,
  lodM: { near: 60, mid: 180, far: 380 },
};
const TERRA = hex('#d8c9a8'), LIME = hex('#cfc3a8'), WIN = hex('#3b3f44'), CORN = hex('#a99a7c');
const OUT = ccwRing([[11.7, 38.2], [12.7, 36.9], [18.4, -17.1], [18, -19.1], [17.3, -19.9], [16.1, -20.7], [14.6, -21], [13.1, -20.8], [11.5, -19.7], [-12.2, 22.4], [-12.8, 24.2], [-12.3, 26.1], [-11.4, 27.2], [8.8, 38.5], [9.7, 38.7]]); // (OSM way 264768896)

export function build(M) {
  // the shaft: buff terracotta, pairs of windows per bay, the oriels' soft vertical shading, 4 floors per repeat
  M.tex('shaft', () => {
    const c = new Canvas(32, 64, TERRA);
    c.map((x, y) => scale(TERRA, 0.93 + 0.1 * Math.sin((x / 32) * Math.PI * 2)));
    for (let r = 0; r < 4; r++) { for (const x of [4, 12, 20, 26]) c.rect(x, r * 16 + 4, 4.5, 9, WIN); c.rect(0, r * 16 + 14, 32, 1, scale(TERRA, 0.84)); }
    c.grain(0.04, 2, 3); c.fmt = 'ci8'; return c;
  });
  M.tex('base', () => {
    const c = new Canvas(32, 32, LIME);
    c.ashlar(3, 10, 0.84, { seed: 6, vary: 0.04 });
    c.rect(2, 18, 28, 14, mix(WIN, hex('#6f7c86'), 0.3)); c.rect(15, 18, 1.5, 14, LIME);
    for (const x of [4, 18]) c.rect(x, 5, 9, 8, WIN);
    c.fmt = 'ci8'; return c;
  });
  M.tex('top', () => {
    const c = new Canvas(32, 32, TERRA);
    for (const x of [3, 11, 19, 27]) c.arch(x - 2.2, x + 2.2, 22, 13, WIN);
    c.rect(0, 4, 32, 2, scale(TERRA, 0.78)); for (let k = 0; k < 8; k++) c.ellipse(k * 4 + 2, 1.8, 1.2, 1.2, scale(TERRA, 0.86));
    c.rect(0, 25, 32, 2, scale(TERRA, 0.82)); for (const x of [3, 11, 19, 27]) c.rect(x - 2, 27, 4, 4, WIN);
    c.fmt = 'ci8'; return c;
  });
  M.tex('shaft_far', () => { const c = new Canvas(16, 16, TERRA); for (let k = 0; k < 4; k++) c.rect(k * 4 + 1.2, 0, 1.6, 16, mix(TERRA, WIN, 0.55)); c.fmt = 'ci4'; return c; });
  const shaft = M.near ? M.mat('shaft', { tex: 'shaft', texM: [4.2, 14.8] }) : M.mat('shaft_far', { tex: 'shaft_far', texM: [8.4, 14.8] });
  const base = M.mat('base', { tex: 'base', texM: [4.2, 6.6], cmt: 2 });
  const top = M.mat('top', { tex: 'top', texM: [4.2, 10], cmt: 2 });
  const corn = M.mat('cornice', { color: CORN });
  const roof = M.mat('roof', { color: hex('#8f8b84') });
  const glass = M.mat('shop', { color: mix(WIN, hex('#8fa6b6'), 0.35) });

  extrude(M, base, OUT, -3, 13.2);
  if (!M.far) band(M, corn, OUT, 12.6, 13.4, 0.35);
  extrude(M, shaft, OUT, 13.2, 72.5);
  extrude(M, M.far ? shaft : top, OUT, 72.5, 84.2);
  // the deep cornice and the parapet, the roof
  band(M, corn, OUT, 84.2, 85.6, M.far ? 1.0 : 1.4);
  extrude(M, corn, ringOffset(OUT, -0.2), 85.6, 87);
  polyFill(M, roof, OUT, 86.2);
  // the "cowcatcher": the one-storey glass shop at the prow
  if (!M.far) M.with(() => {
    M.translate(14.8, 0, -21);
    const w = [[-2.6, 2.2], [0, -2.6], [2.6, 2.2]];
    for (let i = 0; i < 2; i++) { const a = w[i], b = w[i + 1]; M.quad(glass, [b[0], 0, b[1]], [a[0], 0, a[1]], [a[0], 4.4, a[1]], [b[0], 4.4, b[1]]); }
    M.tri(corn, { p: [w[0][0], 4.4, w[0][1]] }, { p: [w[2][0], 4.4, w[2][1]] }, { p: [w[1][0], 4.4, w[1][1]] });
  });
  M.colPrism(OUT, -3, 86.2, { topKind: 'roof' });
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(OUT, 87);
  M.spot('view', [15, 1.7, -75]);
  void box;
}
