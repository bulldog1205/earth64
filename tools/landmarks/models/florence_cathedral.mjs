// Florence Cathedral (Santa Maria del Fiore, 1296-1436; the facade 1887): Brunelleschi's octagonal red-tiled dome
// with its eight white marble ribs and white lantern (114.5 m) on the tall octagonal drum with round oculi, the
// three tribunes with their half-domes and the four small exedras round its foot, the nave clad in white, green
// and pink marble panels, the neo-Gothic polychrome facade, Giotto's square campanile (84.7 m) and the octagonal
// Baptistery of San Giovanni in front. Model frame: x along the nave (east), the facade at -x, the dome's centre
// at the origin. Layout from OSM (way 43768260 + the campanile and the baptistery: dome 50..103 m wide).
import { box, prism, spire, lathe, around, rect, ngon, grid, polyFill } from '../lib/shapes.mjs';
import { band, quadN, cylinder, orb } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'florence_cathedral', name: 'Florence Cathedral', wikidata: 'Q191739',
  lat: 43.773118, lon: 11.256952, bearing: 1.4, heightM: 114.5,
  osm: ['way/43768260', 'way/251650632', 'way/166821303'], refRadius: 140,
  lodM: { near: 65, mid: 180, far: 420 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 6000, mid: 2600, far: 1000 },
};

const WHITE = hex('#ece7db'), GREEN = hex('#3f5f4b'), PINK = hex('#c88f86'), TILE = hex('#b4553b');
const NX0 = -108.5, NX1 = -26, AW = 21.5, NW = 11, EAVE_A = 23, EAVE = 35, RIDGE = 44;
const DR = 24.5, YDR = 42, YD = 55, YL = 91;      // drum circumradius, drum from / to, the lantern's base

export function build(M) {
  // ---- textures: the polychrome marble
  M.tex('marble', () => {
    // a wall bay (6 x 12 m): white marble with green framed panels and pink insets, a pilaster, a tall window
    const c = new Canvas(32, 64, WHITE);
    c.rect(0, 0, 3, 64, GREEN).rect(29, 0, 3, 64, GREEN);
    for (const [y0, y1] of [[4, 22], [40, 60]]) { c.rect(5, y0, 22, y1 - y0, GREEN).rect(6.5, y0 + 1.5, 19, y1 - y0 - 3, WHITE).rect(10, y0 + 4, 12, y1 - y0 - 8, PINK); }
    c.rect(11, 25, 10, 12, GREEN); c.arch(12.5, 19.5, 36, 28, hex('#2c2f33'), true);
    c.rect(0, 0, 32, 2, GREEN).rect(0, 62, 32, 2, GREEN);
    c.fmt = 'ci4'; return c;
  });
  M.tex('drum', () => {
    // a drum face: white with green frames round the round oculus
    const c = new Canvas(32, 32, WHITE);
    c.rect(0, 0, 32, 3, GREEN).rect(0, 29, 32, 3, GREEN).rect(0, 0, 2, 32, GREEN).rect(30, 0, 2, 32, GREEN);
    c.ellipse(16, 16, 9, 9, GREEN); c.ellipse(16, 16, 7.6, 7.6, WHITE); c.ellipse(16, 16, 5.5, 5.5, hex('#2c2f33'));
    c.rect(4, 5, 4, 20, PINK).rect(24, 5, 4, 20, PINK);
    c.fmt = 'ci4'; return c;
  });
  M.tex('tiles', () => {
    // the dome's terracotta tiles: rows of overlapping tiles, weathered tones
    const c = new Canvas(32, 32, TILE);
    c.map((x, y, col) => { const row = Math.floor(y / 3); const off = (row % 2) * 2; const g = (x + off) % 4 === 0 ? 0.82 : 1; return scale(col, g * (y % 3 === 2 ? 0.86 : 1) * (0.95 + ((x * 13 + row * 7) % 7) * 0.015)); });
    c.fmt = 'ci4'; return c;
  });
  M.tex('facade', () => {
    // the neo-Gothic facade's centre (16 x 45 m): the central portal with its mosaic lunette, the rose window,
    // statue niches, polychrome bands, the gable with its relief
    const c = new Canvas(32, 64, WHITE);
    for (let y = 0; y < 64; y += 6) c.rect(0, y, 32, 1, GREEN);
    c.rect(2, 44, 28, 20, GREEN).rect(3.5, 45, 25, 19, WHITE);
    c.arch(9, 23, 64, 50, hex('#3a3430'), true); c.arch(10, 22, 50, 46, hex('#c9a24a'), true);
    c.ellipse(16, 26, 7, 7, GREEN); c.ellipse(16, 26, 5.8, 5.8, hex('#5b6aa8')); c.ellipse(16, 26, 1.6, 1.6, hex('#c9a24a'));
    for (let k = 0; k < 6; k++) { c.arch(2 + k * 5, 5 + k * 5, 40, 34, PINK, true); c.ellipse(3.5 + k * 5, 37, 0.8, 2, WHITE); }
    c.poly([[2, 12], [16, 2], [30, 12]], PINK); c.poly([[6, 12], [16, 5], [26, 12]], WHITE);
    c.fmt = 'ci4'; return c;
  });
  M.tex('campanile', () => {
    // one campanile storey (15 x 14 m): green framed panels, the Gothic bifora windows with twisted columns
    const c = new Canvas(32, 32, WHITE);
    c.rect(0, 0, 4, 32, GREEN).rect(28, 0, 4, 32, GREEN).rect(0, 0, 32, 2, GREEN).rect(0, 30, 32, 2, PINK);
    for (const x of [8, 17]) { c.arch(x, x + 7, 28, 10, hex('#2c2f33'), true); c.rect(x + 3.2, 10, 0.6, 18, WHITE); }
    c.poly([[6, 8], [16, 3], [26, 8]], PINK);
    c.fmt = 'ci4'; return c;
  });
  const marble = M.mat('marble', { tex: 'marble', texM: [6, 12] });
  const drum = M.mat('drum', { tex: 'drum', texM: [1, YD - YDR], cmt: 2 });
  const tiles = M.mat('tiles', { tex: 'tiles', texM: [3, 3] });
  const facade = M.mat('facade', { tex: 'facade', texM: [16, 45], cms: 2, cmt: 2 });
  const camp = M.mat('campanile', { tex: 'campanile', texM: [1, 14], cmt: 2 });
  const white = M.mat('white', { color: WHITE });
  const green = M.mat('green', { color: GREEN });
  const tileC = M.mat('tileC', { color: TILE });
  const gilt = M.mat('gilt', { color: hex('#c9a24a') });
  const CELL = M.near ? 8 : 0;
  const Q = (mat, a, b, c, d, uv) => (CELL ? quadN(M, mat, a, b, c, d, { uv, cell: CELL }) : M.quad(mat, a, b, c, d, { uv }));

  // ---- the nave and aisles: walls to 23 m, the clerestory to 35 m, lean-to aisle roofs, the nave roof
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    Q(marble, [NX0, -2, AW], [NX1, -2, AW], [NX1, EAVE_A, AW], [NX0, EAVE_A, AW], [[0, 25], [NX1 - NX0, 25], [NX1 - NX0, 0], [0, 0]]);
    M.quad(tileC, [NX0, EAVE_A, AW + 0.5], [NX1, EAVE_A, AW + 0.5], [NX1, 27, NW], [NX0, 27, NW]);
    Q(marble, [NX0, 27, NW], [NX1, 27, NW], [NX1, EAVE, NW], [NX0, EAVE, NW], [[0, 9], [NX1 - NX0, 9], [NX1 - NX0, 1], [0, 1]]);
    M.quad(tiles, [NX0, EAVE, NW + 0.6], [NX1, EAVE, NW + 0.6], [NX1, RIDGE, 0], [NX0, RIDGE, 0], { uv: [[0, 0], [NX1 - NX0, 0], [NX1 - NX0, -14], [0, -14]] });
    if (!M.far) { band(M, green, [[NX0, AW], [NX1, AW], [NX1, AW - 0.01], [NX0, AW - 0.01]].reverse(), EAVE_A - 0.6, EAVE_A + 0.3, 0.4, { under: false, top: false }); }
    M.colQuad('roof', [NX0, EAVE, NW + 0.6], [NX1, EAVE, NW + 0.6], [NX1, RIDGE, 0], [NX0, RIDGE, 0]);
  });
  M.colBox(NX0, -2, -AW, NX1, EAVE_A, AW, { topKind: 'roof' });
  M.colBox(NX0, EAVE_A, -NW, NX1, EAVE, NW, { top: false });

  // ---- the facade (x = NX0): the centre with its gable, the side parts with portals, pinnacled buttresses
  {
    const X = NX0 - 0.2;
    M.quad(facade, [X, -2, -8], [X, -2, 8], [X, 45, 8], [X, 45, -8], { uv: [[0, 47], [16, 47], [16, 0], [0, 0]] });
    for (const s of [1, -1]) M.with(() => {
      if (s < 0) M.mirrorZ();
      Q(marble, [X, -2, 8], [X, -2, AW], [X, 30, AW], [X, 30, 8], [[0, 32], [13.5, 32], [13.5, 0], [0, 0]]);
      M.tri(marble, { p: [X, 30, AW], uv: [0, 6] }, { p: [X, 30, 8], uv: [13.5, 6] }, { p: [X, 35, 8], uv: [13.5, 0] }, { flip: s > 0 });
      for (const z of [8, AW]) M.with(() => { M.translate(X, 0, z); box(M, white, -1.2, -2, -1.2, 1.2, z === 8 ? 45 : 32, 1.2, { skip: { bottom: true } }); if (!M.far) { prism(M, white, 8, 1.3, z === 8 ? 45 : 32, z === 8 ? 47 : 34, { a0: 22.5 }); spire(M, green, 8, 1.2, z === 8 ? 47 : 34, 5, { a0: 22.5 }); } });
    });
    M.tri(facade, { p: [X, 45, 8], uv: [16, 10] }, { p: [X, 45, -8], uv: [0, 10] }, { p: [X, 52, 0], uv: [8, 0] }, { flip: true });
    M.colBox(X - 1.2, -2, -AW - 1.2, NX0, 30, AW + 1.2);
  }

  // ---- the octagon: the crossing's walls, the drum with its oculi, the dome with eight ribs, the lantern
  const oct = (r) => ngon(8, r, 22.5);
  const RO = DR / Math.cos(Math.PI / 8) * Math.cos(Math.PI / 8);   // (the drum's corners at DR)
  void RO;
  prism(M, marble, 8, DR + 1.5, -2, YDR, { a0: 22.5, uvU: 8 * 12 });
  prism(M, drum, 8, DR, YDR, YD, { a0: 22.5, uvU: 8 });
  if (!M.far) { band(M, green, oct(DR + 1.5), YDR - 0.8, YDR + 0.4, 0.5, { under: false }); band(M, white, oct(DR), YD - 0.8, YD + 0.4, 0.6, { slope: true, under: false }); }
  // the dome: eight curved faces (pointed fifth profile), faceted, tiles; eight white ribs on the corners
  const prof = []; const NP = M.near ? 8 : M.mid ? 5 : 3;
  for (let k = 0; k <= NP; k++) { const t = k / NP, a = t * (Math.PI / 2) * 0.86; prof.push([DR * (1 - (1 - Math.cos(a)) * 1.25) * (1 - t * 0.02) + (t === 1 ? 0 : 0), YD + 36 * Math.sin(a) / Math.sin((Math.PI / 2) * 0.86)]); }
  prof[NP][0] = 4.2;
  for (let f = 0; f < 8; f++) {
    const a0 = ((22.5 + 45 * f) * Math.PI) / 180, a1 = ((22.5 + 45 * (f + 1)) * Math.PI) / 180, am = (a0 + a1) / 2;
    grid(M, tiles, (u, v) => {
      const k = Math.round(v * NP), [r, y] = prof[k], a = a0 + (a1 - a0) * u;
      // (points on the flat face between the two corners at radius r)
      const p0 = [r * Math.cos(a0), r * Math.sin(a0)], p1 = [r * Math.cos(a1), r * Math.sin(a1)];
      const p = [p0[0] + (p1[0] - p0[0]) * u, y, p0[1] + (p1[1] - p0[1]) * u];
      void a;
      return { p, uv: [u * 2 * r * Math.sin(Math.PI / 8), (YL - y)] };
    }, 1, NP, { outward: [Math.cos(am), 0.3, Math.sin(am)] });
  }
  if (!M.far) around(8, (deg) => M.with(() => {
    M.rotateY(deg + 22.5);
    for (let k = 0; k < NP; k++) { const [r0, y0] = prof[k], [r1, y1] = prof[k + 1]; M.quad(white, [r0 + 0.5, y0, -0.9], [r0 + 0.5, y0, 0.9], [r1 + 0.4, y1, 0.6], [r1 + 0.4, y1, -0.6], { flip: false }); }
  }));
  // the lantern: a white marble octagon with buttress volutes, its conical cap, the gilded ball and cross
  prism(M, white, 8, 4.4, YL, YL + 1, { a0: 22.5, top: white });
  prism(M, M.far ? white : marble, 8, 3.2, YL + 1, 101, { a0: 22.5, uvU: 16 });
  if (!M.far) around(8, (deg) => M.with(() => { M.rotateY(deg + 22.5); M.translate(3.4, 0, 0); box(M, white, 0, YL + 1, -0.35, 1.8, YL + 7, 0.35, {}); M.quad(white, [1.8, YL + 7, 0.35], [1.8, YL + 7, -0.35], [0.2, 100, -0.35], [0.2, 100, 0.35]); }));
  prism(M, white, 8, 3.4, 101, 102, { a0: 22.5 });
  spire(M, white, 8, 2.6, 102, 7, { a0: 22.5 });
  orb(M, gilt, 1.1, 110.6, { segs: M.near ? 8 : 4 });
  prism(M, gilt, 4, 0.1, 111.6, 114.5, { a0: 45 }); if (!M.far) box(M, gilt, -0.7, 113.4, -0.08, 0.7, 113.6, 0.08);
  M.colPrism(oct(DR + 1.5), -2, YDR, { topKind: 'roof' });
  M.colPrism(oct(DR), YDR, YD, { topKind: 'roof' });

  // ---- the three tribunes (north, south, east) with their half-domes, the four small exedras between them
  for (const deg of [0, 90, -90]) M.with(() => {
    M.rotateY(deg);
    M.translate(DR + 6, 0, 0);
    const ring = []; for (let k = 0; k <= 4; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 4; ring.push([Math.cos(a) * 16.5, Math.sin(a) * 16.5]); }
    for (let k = 0; k < 4; k++) { const p = ring[k], q = ring[k + 1]; Q(marble, [q[0], -2, q[1]], [p[0], -2, p[1]], [p[0], 30, p[1]], [q[0], 30, q[1]], [[0, 32], [12.6, 32], [12.6, 0], [0, 0]]); M.tri(tileC, { p: [p[0], 30, p[1]] }, { p: [q[0], 30, q[1]] }, { p: [0, 39, 0] }, { flip: true }); }
    if (!M.far) { prism(M, white, 8, 2.2, 39, 42, { a0: 22.5 }); spire(M, white, 8, 2.4, 42, 2.6, { a0: 22.5 }); }
    M.colPrism(ring.concat([[0, 16.5]]).slice().reverse(), -2, 30, { topKind: 'roof' });
  });
  for (const deg of [45, 135, -45, -135]) M.with(() => {
    M.rotateY(deg); M.translate(DR + 1, 0, 0);
    prism(M, marble, 8, 5.5, -2, 22, { a0: 22.5, uvU: 24 });
    lathe(M, tileC, [[5.8, 22], [4.6, 25], [2, 27], [0.01, 27.4]], { segs: M.near ? 8 : 6 });
    M.colPrism(ngon(8, 5.5, 22.5), -2, 22, { topKind: 'roof' });
  });

  // ---- Giotto's Campanile (15 m square, 84.7 m): five storeys, octagonal corner buttresses, the top terrace
  M.with(() => {
    M.translate(-100, 0, 32.5);
    const h = 7.25;
    around(4, (deg) => M.with(() => {
      M.rotateY(deg);
      const stages = [[-2, 16, marble, [6, 12]], [16, 31, marble, [6, 12]], [31, 45, camp, [1, 14]], [45, 59, camp, [1, 14]], [59, 78, camp, [1, 19]]];
      for (const [y0, y1, mat, tm] of stages) M.quad(mat, [-h, y0, h], [h, y0, h], [h, y1, h], [-h, y1, h], { uv: mat === camp ? [[0, y1 - y0], [1, y1 - y0], [1, 0], [0, 0]].map(([u, v]) => [u, v * (14 / (y1 - y0))]) : [[0, y1 - y0], [2 * h, y1 - y0], [2 * h, 0], [0, 0]] });

    }));
    if (!M.far) for (const y of [16, 31, 45, 59]) band(M, green, rect(-h, -h, h, h), y - 0.4, y + 0.4, 0.35, { under: false });
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => { M.translate(sx * h, 0, sz * h); prism(M, white, M.far ? 4 : 8, 1.2, -2, 78, { a0: 22.5 }); });
    // the cornice on corbels and the terrace's balustrade
    box(M, white, -h - 1.4, 78, -h - 1.4, h + 1.4, 80.5, h + 1.4, { skip: { bottom: false } });
    if (!M.far) band(M, green, rect(-h - 1.4, -h - 1.4, h + 1.4, h + 1.4), 80.5, 81.6, 0.01, { top: true, under: false });
    M.colBox(-h - 1.4, -2, -h - 1.4, h + 1.4, 80.5, h + 1.4, { topKind: 'floor' });
  });

  // ---- the Baptistery of San Giovanni: an octagon (25.6 m) in green and white, the low pyramid roof, lantern
  M.with(() => {
    M.translate(-152.5, 0, 1);
    prism(M, marble, 8, 14, -2, 26, { a0: 22.5, uvU: 8 * 10.7 });
    if (!M.far) for (const y of [11, 21]) band(M, green, ngon(8, 14, 22.5), y - 0.4, y + 0.4, 0.4, { under: false });
    band(M, white, ngon(8, 14, 22.5), 25.4, 26.4, 0.6, { slope: true, under: false });
    prism(M, white, 8, 14.2, 26.4, 33, { r1: 3, a0: 22.5 });
    prism(M, white, 8, 2.4, 33, 36, { a0: 22.5 }); spire(M, white, 8, 2.6, 36, 3, { a0: 22.5 }); if (!M.far) orb(M, gilt, 0.5, 39.4, { segs: 4 });
    // the scarsella (the rectangular apse to the west)
    box(M, marble, -21, -2, -5, -12, 16, 5, { skip: { bottom: true }, top: tileC });
    M.colPrism(ngon(8, 14, 22.5), -2, 26.4, { topKind: 'roof' });
    M.colBox(-21, -2, -5, -12, 16, 5, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(OSM); M.solid(rect(-108.5, 24, -91.5, 41)); M.solid(ngon(8, 15, 22.5, -152.5, 1));
  M.proxy(rect(NX0, -AW, NX1, AW), EAVE); M.proxy(ngon(8, DR + 1.5, 22.5), YD);
  M.proxy(rect(-107.5, 25, -92.5, 40), 80);
  M.spot('view', [-200, 1.7, 60]);
  M.spot('star', [-100, 80.6, 32.5]);
  void cylinder; void mix; void polyFill;
}

const OSM = [[-108,-22.8],[-108,21.2],[-27.8,21],[-22.8,26.3],[-18.8,26.1],[-19.1,37],[-7.6,48.2],[8,48.3],[17.7,37.3],[17.5,26.6],[20.9,26.6],[26.2,22.4],[26.1,17.6],[36.2,17.8],[47.3,7.3],[47.6,-8],[37.1,-18.7],[25.9,-18.8],[25.6,-24],[21.7,-27.7],[18.1,-27.8],[18.2,-37.4],[7.7,-48.1],[-8.1,-48],[-18.1,-38],[-18.4,-28.4],[-22.7,-28.5],[-26.7,-25.4],[-27.9,-22.9]]; // (OSM way 43768260, model frame)
