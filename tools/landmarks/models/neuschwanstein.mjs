// Neuschwanstein Castle, Schwangau (1869-1886, for Ludwig II): the fairy-tale castle of white limestone on a rocky
// ridge above the Pöllat gorge. The tall Palas with its steep slate roof, stepped gables and rows of Romanesque
// arched windows, the slender round towers with blue-grey conical roofs and gilded finials (the stair tower is
// the highest, 65 m), the knights' house and the bower round the upper courtyard, the square tower, and the red
// brick gatehouse with its corner turrets at the entrance; all on a rock plinth that covers the ridge's slopes.
// Model frame: x along the ridge (compass 68 deg: the gatehouse at +x, the Palas at -x). Layout and heights from
// OSM (the castle's buildings and 40 building:parts: Palas, Torbau, Ritterhaus, Kemenate, Viereckturm, towers).
import { box, prism, spire, lathe, extrude, polyFill, around, rect, ngon } from '../lib/shapes.mjs';
import { band, quadN, parapet, orb } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'neuschwanstein', name: 'Neuschwanstein Castle', wikidata: 'Q4152',
  lat: 47.5576, lon: 10.7498, bearing: -21.7, heightM: 65,
  osm: ['way/221601969', 'way/221599090', 'way/221599096', 'way/223311650', 'way/221599087', 'way/223069513', 'way/221599086', 'way/223110824', 'way/223071829', 'way/221599101'], refRadius: 120,
  lodM: { near: 55, mid: 150, far: 350 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  flatten: false, // (on its ridge: the rock plinth reaches down the slopes)
  budget: { near: 5200, mid: 2200, far: 900 },
};

const LIME = hex('#eceae2'), LIME_S = hex('#bdb9ad'), BRICK = hex('#b5604a'), SLATE = hex('#5c6b78'), GOLD = hex('#c9a24a'), ROCK = hex('#8e8a80');
const OUT = [[-97, -17], [-36, -17], [-36, -23], [-8, -23], [16, -19], [33, -20], [45, -20], [45, 22], [33, 22], [15, 21], [-11, 24], [-36, 24], [-37, 18], [-97, 18]].reverse(); // (counter-clockwise from above: walls face out)

export function build(M) {
  // ---- textures
  M.tex('palas', () => {
    // a Palas bay (6 x 12 m): a group of three round-arched windows on slim colonnettes under a relieving arch,
    // a string course, white limestone ashlar
    const c = new Canvas(32, 64, LIME);
    c.ashlar(4, 12, 0.93, { seed: 3, vary: 0.03 });
    for (const y0 of [8, 40]) {
      c.arch(4, 28, y0 + 18, y0 + 4, scale(LIME_S, 0.95));
      for (let k = 0; k < 3; k++) { const x = 6 + k * 7; c.arch(x, x + 6, y0 + 18, y0 + 7, hex('#2b3038')); }
      c.rect(4, y0 + 18, 24, 1.5, LIME_S);
    }
    c.rect(0, 30, 32, 2, scale(LIME_S, 0.9)).rect(0, 62, 32, 2, scale(LIME_S, 0.9));
    c.fmt = 'ci4'; return c;
  });
  M.tex('slate', () => { const c = new Canvas(16, 16, SLATE); c.map((x, y, col) => (y % 4 === 0 ? scale(col, 0.78) : ((x + (Math.floor(y / 4) % 2) * 4) % 8 === 0 ? scale(col, 0.88) : scale(col, 1.04)))); c.fmt = 'ci4'; return c; });
  M.tex('brick', () => { const c = new Canvas(32, 32, BRICK); c.ashlar(3, 8, 0.82, { seed: 6, vary: 0.08 }); for (let k = 0; k < 2; k++) { c.arch(4 + k * 16, 12 + k * 16, 22, 12, LIME); c.arch(5 + k * 16, 11 + k * 16, 21, 13, hex('#2b2522')); } c.fmt = 'ci4'; return c; });
  M.tex('rock', () => { const c = new Canvas(32, 32, ROCK); const N = noise2(7), N2 = noise2(3); c.map((x, y, col) => scale(mix(col, hex('#6f7a5e'), N2(x / 6, y / 6) > 0.7 ? 0.4 : 0), 0.75 + 0.45 * N(x / 4, y / 3))); c.fmt = 'ci4'; return c; });
  const palas = M.mat('palas', { tex: 'palas', texM: [7, 15] });
  const slate = M.mat('slate', { tex: 'slate', texM: [2, 2] });
  const brick = M.mat('brick', { tex: 'brick', texM: [6, 6] });
  const rock = M.mat('rock', { tex: 'rock', texM: [6, 6] });
  const lime = M.mat('lime', { color: LIME });
  const limeS = M.mat('limeS', { color: LIME_S });
  const gold = M.mat('gold', { color: GOLD });
  const CELL = M.near ? 7 : 0;
  const walls = (ring, y0, y1, mat = palas) => {
    let u = 0;
    for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const P = [[a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]], uv = [[u, y1 - y0], [u + l, y1 - y0], [u + l, 0], [u, 0]]; if (CELL) quadN(M, mat, ...P, { uv, cell: CELL }); else M.quad(mat, ...P, { uv }); u += l; }
  };
  // a gabled block x0..x1 (ridge along x) or along z, walls to y1, ridge at yr, with stepped / plain gable ends
  const block = (x0, z0, x1, z1, y1, yr, { mat = palas, alongZ = false, col = true } = {}) => {
    walls(rect(x0, z0, x1, z1), -1, y1, mat);
    if (!alongZ) {
      const zm = (z0 + z1) / 2;
      M.quad(slate, [x0, y1, z1], [x1, y1, z1], [x1, yr, zm], [x0, yr, zm]); M.quad(slate, [x1, y1, z0], [x0, y1, z0], [x0, yr, zm], [x1, yr, zm]);
      M.tri(mat, { p: [x0, y1, z0], uv: [0, yr - y1] }, { p: [x0, y1, z1], uv: [z1 - z0, yr - y1] }, { p: [x0, yr, zm], uv: [(z1 - z0) / 2, 0] });
      M.tri(mat, { p: [x1, y1, z1], uv: [0, yr - y1] }, { p: [x1, y1, z0], uv: [z1 - z0, yr - y1] }, { p: [x1, yr, zm], uv: [(z1 - z0) / 2, 0] });
      if (col) { M.colQuad('roof', [x0, y1, z1], [x1, y1, z1], [x1, yr, zm], [x0, yr, zm]); M.colQuad('roof', [x1, y1, z0], [x0, y1, z0], [x0, yr, zm], [x1, yr, zm]); }
    } else {
      const xm = (x0 + x1) / 2;
      M.quad(slate, [x1, y1, z1], [x1, y1, z0], [xm, yr, z0], [xm, yr, z1]); M.quad(slate, [x0, y1, z0], [x0, y1, z1], [xm, yr, z1], [xm, yr, z0]);
      M.tri(mat, { p: [x0, y1, z1] }, { p: [x1, y1, z1] }, { p: [xm, yr, z1] }); M.tri(mat, { p: [x1, y1, z0] }, { p: [x0, y1, z0] }, { p: [xm, yr, z0] });
    }
    if (col) M.colBox(x0, -1, z0, x1, y1, z1, { top: false });
  };
  // a round tower: radius r to y1, a cornice, the conical slate roof to yt, the gilded finial
  const tower = (x, z, r, y1, yt, { mat = palas, n = M.near ? 10 : 6 } = {}) => M.with(() => {
    M.translate(x, 0, z);
    prism(M, M.far ? lime : mat, n, r, -1, y1, { smooth: true, uvU: 6 });
    if (!M.far) prism(M, limeS, n, r + 0.4, y1, y1 + 0.7, { smooth: true, top: limeS });
    spire(M, slate, n, r + 0.5, y1 + 0.7, yt - y1 - 0.7, { smooth: true });
    if (!M.far) { prism(M, gold, 4, 0.08, yt, yt + 1.8, { a0: 45 }); orb(M, gold, 0.25, yt + 0.6, { segs: 4 }); }
    M.colPrism(ngon(8, r, 22.5), -1, y1, { topKind: 'roof' });
  });

  // ---- the rock and the retaining walls: a plinth down the ridge's slopes, the terrace walls with merlons
  extrude(M, rock, OUT.map(([x, z]) => [x * 1.03, z * 1.12]), -28, -0.5, {});
  walls(OUT, -6, 1.2, lime);
  polyFill(M, M.mat('court', { color: hex('#b9b3a3') }), OUT, 0.2);
  M.colPrism(OUT, -28, 0.2, { topKind: 'floor' });

  // ---- the Palas (x -95 .. -36): walls to 39 m, the steep slate roof (ridge 52), stepped gables, the towers
  block(-95, -15, -36, 17, 39, 52);
  // the stepped gable at the west end and the gable to the courtyard: steps on the gable's edges
  if (!M.far) for (const x of [-95.4, -35.6]) for (let k = 0; k < 6; k++) { const t = k / 6, z = -15 + 16 * t, y = 39 + 13 * t; for (const zz of [z, 2 - (z - -15) + 15]) box(M, lime, x - 0.6, y, zz - 1.3, x + 0.6, y + 2.2, zz + 1.3, { skip: { bottom: true } }); }
  // dormers along the roof, the balcony over the cliff (south), the winter garden
  if (!M.far) for (let x = -88; x < -40; x += 9) M.with(() => { for (const s of [1, -1]) { const zz = s * 9.5 + 1; box(M, lime, x - 1.2, 42, zz - 1.2, x + 1.2, 45, zz + 1.2, { skip: { bottom: true }, top: slate }); spire(M, slate, 4, 1.7, 45, 2.6, { a0: 45 }); void zz; } });
  box(M, lime, -52, 18, 17, -42, 19, 21, { skip: { bottom: false } });
  box(M, M.mat('glass', { color: hex('#9fb5c4') }), -49, 22, -13, -40, 29, -8, { skip: { bottom: true } });
  // the towers: the tall stair tower (octagonal, cone to 65 m), the slim north tower (cone to 60 m), the corner
  // turrets at the Palas' east end
  M.with(() => {
    M.translate(-75, 0, -11);
    prism(M, M.far ? lime : palas, 8, 4.2, -1, 46, { a0: 22.5, uvU: 24 });
    if (!M.far) prism(M, limeS, 8, 4.7, 46, 47, { a0: 22.5, top: limeS });
    spire(M, slate, 8, 4.8, 47, 18, { a0: 22.5 });
    if (!M.far) { prism(M, gold, 4, 0.1, 65, 67, { a0: 45 }); orb(M, gold, 0.3, 65.6, { segs: 4 }); }
    M.colPrism(ngon(8, 4.2, 22.5), -1, 46, { topKind: 'roof' });
  });
  tower(-68, 10.5, 3.0, 52, 61);
  tower(-38, -8, 1.4, 33, 39); tower(-37, 7, 1.4, 33, 39);
  tower(-95, -15, 1.8, 41, 48); tower(-95, 17, 1.8, 41, 48);

  // ---- the upper courtyard: the knights' house (north), the bower (south), the connecting wing, the small tower
  block(-35, -22, -8, -12, 26, 33);
  block(-35, 9, -11, 23, 14, 19);
  block(-36, -13, 7, -8, 14, 19);
  M.with(() => { M.translate(-14, 0, -19); box(M, palas, -2.2, -1, -2.2, 2.2, 31, 2.2, { skip: { bottom: true } }); spire(M, slate, 4, 3.0, 31, 6, { a0: 45 }); if (!M.far) prism(M, gold, 4, 0.08, 37, 38.5, { a0: 45 }); M.colBox(-2.2, -1, -2.2, 2.2, 31, 2.2, { topKind: 'roof' }); });
  M.with(() => { M.translate(-34.5, 0, 18); tower(0, 0, 2.6, 17, 23); });
  // the square tower (Viereckturm): 9 x 10 m to 32 m, the upper stage, the cone
  M.with(() => {
    M.translate(11.5, 0, -13);
    box(M, palas, -4.5, -1, -5, 4.5, 32, 5, { skip: { bottom: true } });
    if (!M.far) parapet(M, lime, rect(-4.3, -4.8, 4.3, 4.8), 32, 1.1, 0.4, { closed: true });
    prism(M, palas, 8, 3.4, 32, 38, { a0: 22.5, uvU: 20 });
    spire(M, slate, 8, 3.8, 38, 7, { a0: 22.5 });
    if (!M.far) prism(M, gold, 4, 0.08, 45, 46.6, { a0: 45 });
    M.colBox(-4.5, -1, -5, 4.5, 32, 5, { topKind: 'floor' });
  });
  // ---- the gatehouse (Torbau, red brick): x 33 .. 44, the gate arch, the corner turrets, the stepped gable
  block(33, -19, 44, 21, 17.5, 22, { mat: brick, alongZ: true });
  M.quad(M.mat('gate', { color: hex('#2b2522') }), [44.05, -1, -2.5], [44.05, -1, 2.5], [44.05, 6.5, 2.5], [44.05, 6.5, -2.5], { flip: false });
  for (const z of [-17, 18.5]) M.with(() => { M.translate(40.5, 0, z); prism(M, brick, M.near ? 8 : 6, 2.6, -1, 20, { a0: 22.5 }); spire(M, slate, M.near ? 8 : 6, 2.9, 20, 5.5, { a0: 22.5 }); if (!M.far) prism(M, gold, 4, 0.07, 25.5, 27, { a0: 45 }); M.colPrism(ngon(8, 2.6, 22.5), -1, 20, { topKind: 'roof' }); });
  // the lower building beside the gate (x 16 .. 34)
  block(16, -17, 34, -13, 10, 14);

  // ---- placement
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(rect(-95, -15, -36, 17), 45); M.proxy(rect(-35, -22, 44, 23), 20, { roofed: false });
  M.spot('view', [-60, 1.7, -120]);
  M.spot('star', [-10, 0.3, 2]);
  void lathe; void around; void band;
}
