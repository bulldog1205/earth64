// Palace of Westminster, London (1840-1870, Barry and Pugin): the Houses of Parliament, a 270 m Perpendicular
// Gothic palace of honey Anston limestone along the Thames. The river front: an endless rhythm of narrow bays
// between buttress fins with pinnacles, two mansard-roofed pavilions with corner turrets, the end pavilions with
// their steep roofs; the massive square Victoria Tower (98.5 m) at the south-west corner with its corner turrets,
// the Sovereign's Entrance and the flagpole; the octagonal Central Tower with its spire over the Central Lobby;
// steep dark cast-iron roofs with cresting. Elizabeth Tower (Big Ben) at the north end is its own model (big_ben),
// Westminster Hall (outside this outline in OSM) stays a generic building. Footprint: OSM relation 1567699,
// heights from its building:parts (ranges 24-28 m, river pavilions 36-39 m, Victoria Tower 73 m + turrets 96 m).
import { box, prism, spire, extrude, polyFill, around, rect, lathe } from '../lib/shapes.mjs';
import { band, quadN, parapet, orb } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { simplifyRing, signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'palace_of_westminster', name: 'Palace of Westminster', wikidata: 'Q62408',
  lat: 51.49929, lon: -0.12461, bearing: 7.1, heightM: 98.5,
  osm: ['relation/1567699'], refRadius: 190,
  lodM: { near: 45, mid: 190, far: 600 }, // (far: the crossed impostor cards of a 270 m long palace look thin: keep the far mesh to the level's edge)
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 6000, mid: 2600, far: 900 }, // (a 270 m palace: the near tier is only drawn within ~70 m of a part of it)
};

const STONE = hex('#c8b48a'), STONE_D = hex('#8e7c5a'), ROOF = hex('#45505a'), GILT = hex('#c9a24a');
const H = 24;   // the ranges' parapet height
// the outline (OSM relation 1567699 in the model frame, simplified 1 m)
const OSM = [[-44.6,-62.8],[-42.7,-62.7],[-42.9,-58.9],[-36.5,-58.5],[-36.3,-62.2],[-34.4,-62.1],[-32.7,-87.6],[-23.7,-87.1],[-23.6,-88.6],[-21.8,-88.5],[-21.8,-73.5],[-24.7,-72.1],[-24.7,-69.5],[-21.8,-68.2],[-21.8,-54],[-27.5,-53.8],[-28.1,-47.4],[-24.3,-47],[-25,-37.5],[-19.9,-37.3],[-20,-20.4],[-22.5,-20.3],[-23.3,1.3],[-20.1,1.3],[-20.2,9.3],[-34,9.3],[-35.2,1.1],[-40.8,0.3],[-42.4,-3.6],[-47,-2.1],[-48.2,0.3],[-47.7,40.9],[-48.5,44.9],[-51.9,44],[-52.9,47.2],[-52.8,53.2],[-48.5,53.2],[-47.7,56.3],[-48.2,100.7],[-46,102.1],[-30.9,102],[-28.4,100.4],[-26.8,101.5],[-26.8,104.1],[-28.5,104.8],[-28.6,119.7],[-27,121.7],[36.9,121.8],[37.4,123.1],[48.7,123.1],[48,103.1],[49.3,102.5],[49.3,93.6],[37.6,93.3],[37.9,30.3],[39,29.8],[37.9,28.5],[39.2,26.7],[37.8,16.1],[38.8,15.5],[38,-40.2],[39,-40.8],[38,-42.1],[39.2,-46],[38,-47],[39,-48.4],[37.8,-54],[37.7,-112.5],[49.4,-113.3],[47.9,-125.6],[49.1,-142.6],[-10.3,-141.4],[-11.4,-148.2],[-21.7,-148.1],[-21.5,-97.9],[-24.6,-96.9],[-24.5,-95.3],[-29.2,-96.6],[-33.5,-95.7],[-34.1,-96.9],[-34.9,-95.7],[-39.3,-97.1],[-44.2,-96.1],[-46.8,-83.8],[-43.8,-83.6],[-42.9,-88.1]];
// the river front (x = 38) between the end pavilions, and the pavilions (x 38 .. 49)
const RIVER_X = 38, RZ0 = -112.5, RZ1 = 93.3;
const VT = { x0: -50, x1: -27, z0: 100, z1: 123.5 };   // Victoria Tower

export function build(M) {
  // ---- textures
  M.tex('bay', () => {
    // one Perpendicular bay (4 m x 8 m, a storey): a mullioned window with a cusped head and transom, the
    // traceried heraldic panel above it, thin buttress strips at the sides
    const c = new Canvas(32, 64, STONE);
    c.ashlar(4, 12, 0.93, { seed: 2, vary: 0.04 });
    c.rect(0, 0, 3, 64, scale(STONE, 1.06)); c.rect(29, 0, 3, 64, scale(STONE, 1.06)); c.rect(3, 0, 1, 64, STONE_D);
    c.rect(6, 22, 20, 30, scale(STONE_D, 0.9)); c.arch(7, 25, 51, 25, hex('#2d3036'), true);
    c.rect(15.5, 24, 1, 27, scale(STONE_D, 0.85)); c.rect(7, 36, 18, 1, scale(STONE_D, 0.85));
    for (const x of [7, 17]) c.arch(x, x + 8, 14, 7, scale(STONE_D, 0.8), true);
    c.rect(5, 4, 22, 1, scale(STONE_D, 0.9)); c.rect(0, 56, 32, 3, scale(STONE, 0.95)); c.rect(0, 59, 32, 1, STONE_D);
    c.grain(0.05, 1.5, 4); c.fmt = 'ci4'; return c;
  });
  M.tex('roof', () => {
    // the cast-iron roof tiles: dark slate-grey diamonds with lighter seams, a row of cresting at the top
    const c = new Canvas(32, 32, ROOF);
    c.map((x, y, col) => ((x + y * 2) % 16 === 0 || (x - y * 2 + 64) % 16 === 0 ? scale(col, 1.25) : col));
    c.grain(0.08, 2, 5); c.fmt = 'ci4'; return c;
  });
  M.tex('lead', () => { const c = new Canvas(16, 16, mix(ROOF, hex('#8a8f90'), 0.4)); c.map((x, y, col) => (x % 8 === 0 ? scale(col, 0.85) : col)).grain(0.06, 2, 3); c.fmt = 'ci4'; return c; });
  M.tex('vt', () => {
    // a Victoria Tower stage (16 x 12 m): three tall traceried windows between panelled buttresses, statue
    // niches, a band of shields at the top
    const c = new Canvas(64, 64, STONE);
    c.ashlar(4, 14, 0.93, { seed: 7, vary: 0.04 });
    for (let k = 0; k < 3; k++) { const x = 8 + k * 18; c.rect(x - 2, 12, 14, 48, scale(STONE_D, 0.92)); c.arch(x, x + 10, 58, 18, hex('#2d3036'), true); c.rect(x + 4.6, 18, 0.8, 40, scale(STONE_D, 0.8)); c.rect(x, 36, 10, 0.8, scale(STONE_D, 0.8)); }
    for (let k = 0; k < 4; k++) { const x = 2 + k * 18; c.arch(x, x + 3, 30, 22, scale(STONE_D, 0.7), true); c.ellipse(x + 1.5, 25, 1, 2.6, scale(STONE, 1.1)); }
    for (let k = 0; k < 8; k++) c.ellipse(4 + k * 8, 5, 2.2, 2.4, k % 2 ? hex('#a32a2a') : hex('#29436e'));
    c.rect(0, 62, 64, 2, STONE_D);
    c.grain(0.05, 1.5, 3); c.fmt = 'ci4'; return c;
  });
  M.tex('entrance', () => {
    // the Sovereign's Entrance: the great pointed arch with its deep mouldings and statues
    const c = new Canvas(32, 64, STONE);
    for (let k = 0; k < 4; k++) c.arch(3 + k, 29 - k, 64, 22 + k * 2, scale(STONE_D, 1 - k * 0.08), true);
    c.arch(8, 24, 64, 30, hex('#3a2f26'), true);
    for (let k = 0; k < 5; k++) c.arch(2 + k * 6, 6 + k * 6, 14, 6, scale(STONE_D, 0.75), true);
    c.fmt = 'ci4'; return c;
  });
  M.tex('flag', () => {
    // the Union Flag (flown when the Lords sit): blue field, white and red saltires and cross
    const c = new Canvas(32, 16, hex('#1d3c78'));
    c.line(0, 0, 32, 16, 3.2, hex('#f2f2f2')); c.line(0, 16, 32, 0, 3.2, hex('#f2f2f2'));
    c.line(0, 0, 32, 16, 1.2, hex('#c8102e')); c.line(0, 16, 32, 0, 1.2, hex('#c8102e'));
    c.rect(13, 0, 6, 16, hex('#f2f2f2')); c.rect(0, 5.5, 32, 5, hex('#f2f2f2')); c.rect(14.3, 0, 3.4, 16, hex('#c8102e')); c.rect(0, 6.6, 32, 2.8, hex('#c8102e'));
    c.fmt = 'ci4'; return c;
  });
  const bay = M.mat('bay', { tex: 'bay', texM: [4, 8] });
  const roof = M.mat('roof', { tex: 'roof', texM: [3, 3] });
  const lead = M.mat('lead', { tex: 'lead', texM: [4, 4], ao: false }); // (the big roof deck: AO from the ridges smeared over 50 m triangles)
  const vt = M.mat('vt', { tex: 'vt', texM: [VT.x1 - VT.x0 - 6, 12] });
  const entr = M.mat('entrance', { tex: 'entrance', texM: [8, 16], cms: 2, cmt: 2 });
  const flag = M.mat('flag', { tex: 'flag', texM: [7, 3.5], cms: 2, cmt: 2, cull: false, shadow: false });
  const stone = M.mat('stone', { color: STONE });
  const stoneD = M.mat('stoneD', { color: STONE_D });
  const iron = M.mat('iron', { color: ROOF });
  const gilt = M.mat('gilt', { color: GILT });
  const CELL = M.near ? 14 : 0; // (ares: the whole near tier is drawn within 45 m of any part: keep it light)
  const Q = (mat, a, b, c, d, uv) => (CELL ? quadN(M, mat, a, b, c, d, { uv, cell: CELL }) : M.quad(mat, a, b, c, d, { uv }));
  const pin = (x, z, y, h, r = 0.5) => { prism(M, stone, 4, r, y - 0.5, y + h * 0.35, { a0: 45 }); spire(M, stone, 4, r, y + h * 0.35, h * 0.65, { a0: 45 }); };

  // ---- the main mass: the outline's walls to the parapet (bays), the roof deck, the parapet
  // (mid / far: the outline simplified to 2.5 m -- the Westminster suite's street1 camera looks down the palace's whole
  // length from 50 m, mostly hidden behind houses, and the mid tier's 3400 vertices cost 5 ms of RSP there)
  const RING = M.near ? OSM : (() => { const r = simplifyRing(OSM, 2.5); return Math.sign(signedArea(r)) === Math.sign(signedArea(OSM)) ? r : r.reverse(); })();
  {
    let u = 0;
    for (let i = 0; i < RING.length; i++) {
      const a = RING[i], b = RING[(i + 1) % RING.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      Q(bay, [a[0], -2, a[1]], [b[0], -2, b[1]], [b[0], H, b[1]], [a[0], H, a[1]], [[u, H + 2], [u + l, H + 2], [u + l, 0], [u, 0]]);
      u += Math.round(l / 4) * 4 || 4;
    }
  }
  polyFill(M, lead, RING, H);
  if (M.near) band(M, stone, [[RIVER_X, RZ0], [RIVER_X, RZ1], [RIVER_X - 0.01, RZ1], [RIVER_X - 0.01, RZ0]], H - 0.6, H + 0.8, 0.3, { under: false });
  M.colPrism(OSM, -2, H, { topKind: 'floor' });

  // ---- the river front: buttress fins with pinnacles every bay, the pitched iron roof behind the parapet
  const rf = (z0, z1) => {
    const n = Math.round((z1 - z0) / 4);
    for (let k = 0; k <= n; k++) {
      const z = z0 + ((z1 - z0) * k) / n;
      if (M.near) box(M, stone, RIVER_X - 0.1, -2, z - 0.35, RIVER_X + 0.6, H + 0.8, z + 0.35, { skip: { bottom: true, w: true, top: true } });
      if (M.near && k % 2 === 0) M.with(() => { M.translate(RIVER_X + 0.25, 0, z); spire(M, stone, 4, 0.4, H + 0.6, M.near ? 3.4 : 4, { a0: 45 }); });
    }
  };
  rf(RZ0 + 1, -48.5); rf(-40.5, 21); rf(30, RZ1 - 1);
  // the pitched roof over the river range (x 26 .. 37.5), ridge at 29, iron cresting
  const ridge = (x0, x1, z0, z1, y0, y1, ends = true) => {
    const xm = (x0 + x1) / 2;
    M.quad(roof, [x1, y0, z1], [x1, y0, z0], [xm, y1, z0], [xm, y1, z1], { uv: [[0, 0], [z1 - z0, 0], [z1 - z0, -(x1 - xm)], [0, -(x1 - xm)]] });
    M.quad(roof, [x0, y0, z0], [x0, y0, z1], [xm, y1, z1], [xm, y1, z0], { uv: [[0, 0], [z1 - z0, 0], [z1 - z0, -(xm - x0)], [0, -(xm - x0)]] });
    if (ends) { M.tri(stone, { p: [x0, y0, z1] }, { p: [x1, y0, z1] }, { p: [xm, y1, z1] }); M.tri(stone, { p: [x1, y0, z0] }, { p: [x0, y0, z0] }, { p: [xm, y1, z0] }); }
    if (M.near) box(M, iron, xm - 0.08, y1, z0, xm + 0.08, y1 + 0.7, z1, { skip: { bottom: true } });
  };
  ridge(26, 37.6, RZ0 + 1, -49, H, 29.5); ridge(26, 37.6, -40.5, 21.5, H, 29.5); ridge(26, 37.6, 30, RZ1 - 1, H, 29.5);
  // the west and inner ranges (simplified ridges over the courts' blocks)
  ridge(-48, -39, -3, 102, H, 28.5, false); ridge(-17, -1, 31, 107, H, 28, false); ridge(-17, -1, -137, -50, H, 28, false);
  ridge(12, 24, -113, -47, H, 28, false); ridge(12, 24, 27, 94, H, 28, false);
  // the two mansard pavilions on the river front (x 27 .. 38.8, z -49 .. -41 and 21 .. 30) with corner turrets
  for (const [z0, z1] of [[-49.5, -40.5], [21, 30]]) {
    box(M, bay, 27, -2, z0, 38.8, 31, z1, { skip: { bottom: true, top: true } });
    M.colBox(27, -2, z0, 38.8, 31, z1, { topKind: 'roof' });
    const hm = M.far ? 0 : 1.2;
    M.quad(roof, [38.8, 31, z1], [38.8, 31, z0], [33.5, 36, z0 + hm], [33.5, 36, z1 - hm]);
    M.quad(roof, [27, 31, z0], [27, 31, z1], [32.3, 36, z1 - hm], [32.3, 36, z0 + hm]);
    M.quad(roof, [27, 31, z1], [38.8, 31, z1], [33.5, 36, z1 - hm], [32.3, 36, z1 - hm]);
    M.quad(roof, [38.8, 31, z0], [27, 31, z0], [32.3, 36, z0 + hm], [33.5, 36, z0 + hm]);
    polyFill(M, lead, rect(32.3, z0 + hm, 33.5, z1 - hm), 36);
    for (const [x, z] of [[27.8, z0 + 0.8], [38, z0 + 0.8], [27.8, z1 - 0.8], [38, z1 - 0.8]]) M.with(() => { M.translate(x, 0, z); prism(M, stone, M.near ? 8 : 4, 1.1, -2, 34, { a0: 22.5 }); spire(M, iron, M.near ? 8 : 4, 1.2, 34, 5, { a0: 22.5 }); if (M.near) spire(M, gilt, 4, 0.2, 39, 0.8); });
  }
  // the end pavilions on the river (north: x 38 .. 49, z -142 .. -113; south: z 93 .. 123): steep hipped roofs, turrets
  for (const [z0, z1] of [[-142.6, -112.8], [93.5, 123]]) {
    const x0 = 37.6, x1 = 49.2, y0 = 27, y1 = 35;
    polyFill(M, lead, rect(x0 + 3, z0 + 3, x1 - 3, z1 - 3), y1);
    M.quad(roof, [x1, y0, z1], [x1, y0, z0], [x1 - 3, y1, z0 + 3], [x1 - 3, y1, z1 - 3]);
    M.quad(roof, [x0, y0, z0], [x0, y0, z1], [x0 + 3, y1, z1 - 3], [x0 + 3, y1, z0 + 3]);
    M.quad(roof, [x0, y0, z1], [x1, y0, z1], [x1 - 3, y1, z1 - 3], [x0 + 3, y1, z1 - 3]);
    M.quad(roof, [x1, y0, z0], [x0, y0, z0], [x0 + 3, y1, z0 + 3], [x1 - 3, y1, z0 + 3]);
    extrude(M, bay, rect(x0, z0, x1, z1), H, y0);
    for (const [x, z] of [[x1, z0], [x1, z1], [x0, z0], [x0, z1]]) M.with(() => { M.translate(x, 0, z); prism(M, stone, M.near ? 8 : 4, 1.0, -2, y1 + 1, { a0: 22.5 }); spire(M, iron, M.near ? 8 : 4, 1.1, y1 + 1, 4, { a0: 22.5 }); });
    M.colBox(x0, H, z0, x1, y0, z1, { top: false });
  }
  // the smaller roof towers at the river range's ends (x 24 .. 27, 37 m)
  for (const z of [-116, 96]) M.with(() => { M.translate(25.5, 0, z); prism(M, stone, M.near ? 8 : 4, 2, H, 31, { a0: 22.5 }); spire(M, iron, M.near ? 8 : 4, 2.2, 31, 6.5, { a0: 22.5 }); });

  // ---- the Central Tower: the square base over the Central Lobby, the octagonal lantern, the spire (91 m)
  M.with(() => {
    M.translate(-9, 0, -9.5);
    box(M, bay, -9, H, -9, 9, 30, 9, { skip: { bottom: true }, top: lead });
    if (M.near) for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => { M.translate(sx * 9, 0, sz * 9); pin(0, 0, 30, 5, 0.7); });
    const R = 6.4;
    prism(M, M.far ? stone : bay, 8, R, 30, 58, { a0: 22.5, uvU: 8 * 2 * R * Math.sin(Math.PI / 8) });
    if (M.near) band(M, stone, [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [R * Math.cos(((22.5 - 45 * k) * Math.PI) / 180), R * Math.sin(((22.5 - 45 * k) * Math.PI) / 180)]), 57.5, 59, 0.4, { slope: true });
    // pinnacles round the spire's foot, then the octagonal spire with gilded bands
    if (M.near) around(8, (a) => M.with(() => { M.rotateY(a + 22.5); M.translate(R, 0, 0); pin(0, 0, 59, 6, 0.55); }));
    spire(M, roof, 8, R - 0.6, 59, 91 - 59, { a0: 22.5 });
    if (M.near) for (const y of [68, 78]) { const r = (R - 0.6) * (1 - (y - 59) / 32) + 0.15; prism(M, gilt, 8, r, y, y + 0.5, { a0: 22.5 }); }
    spire(M, gilt, 4, 0.3, 91, 1.2);
    M.colBox(-9, H, -9, 9, 30, 9, { topKind: 'roof' });
    M.colPrism([0, 1, 2, 3, 4, 5, 6, 7].map((k) => [R * Math.cos(((22.5 - 45 * k) * Math.PI) / 180), R * Math.sin(((22.5 - 45 * k) * Math.PI) / 180)]), 30, 59, { topKind: 'roof' });
  });

  // ---- Victoria Tower: 23 m square, 73 m to the parapet, octagonal corner turrets to 96 m, the flagpole
  M.with(() => {
    const { x0, x1, z0, z1 } = VT, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hw = (x1 - x0) / 2, top = 73;
    M.translate(cx, 0, cz);
    around(4, (a, k) => M.with(() => {
      M.rotateY(a);
      // the face between the turrets: stages of tall windows (the vt texture), the entrance arch on the south
      const w = hw - 3;
      Q(vt, [-w, -2, hw], [w, -2, hw], [w, top, hw], [-w, top, hw], [[0, top + 2 + 10], [2 * w, top + 2 + 10], [2 * w, 10], [0, 10]]);
      if (k === 0 && !M.far) M.quad(entr, [-4.5, -0.5, hw + 0.08], [4.5, -0.5, hw + 0.08], [4.5, 17.5, hw + 0.08], [-4.5, 17.5, hw + 0.08], { uv: [[0, 16], [8, 16], [8, 0], [0, 0]] });
      if (M.near) for (const y of [18, 33, 48, 63]) box(M, stone, -w, y, hw - 0.1, w, y + 0.6, hw + 0.4, { skip: { n: true } });
      // the parapet with small pinnacles
      if (M.near) { parapet(M, stone, [[-w, hw], [w, hw]], top, 1.6, 0.5); for (let i = 1; i < 4; i++) M.with(() => { M.translate(-w + (2 * w * i) / 4, 0, hw); pin(0, 0, top + 1.6, 3.2, 0.35); }); }
    }));
    // the corner turrets: octagonal, panelled, to 89 m, pyramid caps to 96 m with gilt finials
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => {
      M.translate(sx * (hw - 1.6), 0, sz * (hw - 1.6));
      prism(M, M.far ? stone : vt, M.near ? 8 : 6, 2.6, -2, 89, { a0: 22.5, uvU: 10 });
      if (M.near) for (const y of [top, 85]) prism(M, stone, 8, 2.95, y, y + 0.8, { a0: 22.5, top: stone });
      spire(M, roof, M.near ? 8 : 4, 2.7, 89, 7, { a0: 22.5 });
      if (!M.far) spire(M, gilt, 4, 0.3, 96, 1.0);
    });
    // the roof (iron pyramid behind the parapet) and the flagpole lantern
    polyFill(M, lead, rect(-hw + 2, -hw + 2, hw - 2, hw - 2), top);
    spire(M, roof, 4, (hw - 3) * Math.SQRT2, top, 11, { a0: 45 });
    if (!M.far) {
      box(M, stone, -2.4, 83, -2.4, 2.4, 89, 2.4, { top: roof });
      lathe(M, stone, [[0.22, 89], [0.12, 118]], { segs: 4 });
      M.quad(flag, [0.2, 110.5, 0], [7.2, 110.5, 0], [7.2, 114.4, 0], [0.2, 114.4, 0], { uv: [[0, 3.5], [7, 3.5], [7, 0], [0, 0]] });
    }
    M.colBox(-hw, -2, -hw, hw, top, hw, { topKind: 'floor' });
    M.colPrism(rect(-hw + 0.5, -hw + 0.5, hw - 0.5, hw - 0.5).reverse(), top, top + 1.6, { top: false });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(OSM);
  M.proxy(OSM, H + 4);
  M.proxy(rect(VT.x0, VT.z0, VT.x1, VT.z1), 89);
  M.spot('view', [140, 1.7, -20]);
  M.spot('star', [(VT.x0 + VT.x1) / 2, 73.1, (VT.z0 + VT.z1) / 2 - 6]);
}
