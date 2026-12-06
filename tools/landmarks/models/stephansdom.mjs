// St. Stephen's Cathedral (Stephansdom), Vienna. Gothic hall church, 107 m long: the nave and the hall choir
// under one enormous steep roof (ridge ~60 m) tiled in the famous zigzag of yellow, green, black and white glazed
// tiles, with the double-headed eagle on the choir's south slope and the arms of Vienna and Austria on the north;
// buttresses with pinnacles and ornamental gables along the eaves; the polygonal apse; the South Tower ("Steffl",
// 136.4 m) beside the south aisle, the unfinished North Tower (68 m) with its Renaissance cap, the two Romanesque
// Heathen Towers (Heidentürme, 65 m) flanking the west front with the Giant's Door. Layout from OSM (way
// 212496461 + building:parts: Südturm 138 m, nave 60 m with a 38 m roof).
import { box, prism, spire, extrude, lathe, dome, rect, ngon, around, polyFill, archWall } from '../lib/shapes.mjs';
import { v3, norm } from '../lib/mesh.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'stephansdom', name: 'Stephansdom', wikidata: 'Q131714',
  lat: 48.208462, lon: 16.373192, bearing: 35, heightM: 136.4,
  osm: ['way/212496461', 'way/252281935', 'way/664194118'], refRadius: 90,
  lodM: { near: 55, mid: 130, far: 300 },
  budget: { near: 4400, mid: 1900, far: 800 },
  fit: { maxShiftM: 6, maxTurnDeg: 4 },
};

const STONE = hex('#b3a78f'), STONE_D = hex('#8e826d'), STONE_L = hex('#c9bfa8'), WIN = hex('#3a3a44');
// the body: x -38 (west front) .. 40 (apse start), half width 17; eaves 25 m, ridge 60 m
const X0 = -46, X1 = 37, HW = 17.5, EAVE = 25, RIDGE = 60;
// the outline from OSM (way 212496461 in the model frame, tools/landmarks/ref_ring.mjs): the footprint to fit
const OSM = [[-51.6,23],[-51.6,21.5],[-47.3,21.4],[-47.3,22.9],[-45.8,22.9],[-45.8,21.4],[-41.6,21.4],[-41.6,22.9],[-39.6,22.8],[-39.4,18.6],[-36.7,18.6],[-36.8,22.4],[-34.1,23.8],[-29.4,22],[-29.7,29.9],[-7.1,29.5],[-7.2,32.3],[-3.4,31.6],[-3.3,35.6],[11.9,35.6],[12.2,31.5],[16.5,31.5],[16,28.1],[28.6,23.6],[27.5,18.1],[33.6,18.1],[33.5,20],[35.1,20],[35.1,18.1],[38.2,18.1],[39,20.1],[40.4,19.5],[39.6,17.6],[42.9,15.1],[50.1,16.1],[49.2,6.6],[51.8,3.7],[53.9,4.4],[54.4,2.9],[52.4,2.3],[52.4,-1.7],[54.5,-2.6],[53.6,-16.1],[45.2,-15.9],[43.3,-14.8],[39.9,-17.4],[40.7,-19.6],[39.4,-20.1],[39.3,-22.3],[35.5,-22.2],[33.9,-18],[27.8,-18],[27.8,-20.1],[26.3,-20.1],[20.6,-26.6],[18.5,-28.3],[16.3,-28.1],[16.3,-32.1],[12.7,-31.6],[12.7,-35.6],[8.8,-34.7],[-2.8,-35.5],[-29.3,-33],[-29.2,-22],[-33.6,-23.4],[-36.1,-21.8],[-36.2,-18.5],[-39.3,-18.5],[-39.3,-22.6],[-41.1,-22.6],[-41.1,-21.1],[-45.5,-21.2],[-45.5,-22.6],[-46.8,-22.6],[-46.8,-21.2],[-51.2,-21.1],[-51.2,-22.6],[-52.6,-22.6],[-53.6,-20.5],[-52.7,-14],[-53.6,-14],[-53.3,-6.1],[-54.4,-5.1],[-54.6,5.3],[-53.4,6.7],[-53,19.8],[-53.9,20.9],[-53,23]];

export function build(M) {
  // ---- textures
  M.tex('wall', () => {
    // one bay (8 m) of the aisle wall: a tall pointed window with two mullions and tracery, a plinth
    const c = new Canvas(32, 64, STONE);
    c.ashlar(4, 9, 0.86, { seed: 3, vary: 0.07 });
    c.arch(9, 23, 56, 20, scale(STONE_D, 0.9), true);
    c.arch(10.5, 21.5, 55, 21, WIN, true);
    c.rect(15.5, 14, 1, 42, STONE_D); c.rect(12.5, 22, 1, 34, STONE_D); c.rect(18.5, 22, 1, 34, STONE_D);
    c.ring(16, 18, 2.2, 3.1, STONE_D);
    c.rect(0, 56, 32, 8, scale(STONE, 0.9));
    c.map((x, y, col) => scale(col, 0.85 + 0.15 * (1 - y / 64))); // (soot: darker below)
    c.grain(0.06, 1.5, 9); c.fmt = 'ci4'; return c;
  });
  M.tex('roof', () => {
    // the zigzag: chevron bands in yellow, green, black and white glazed tiles (one band repeat)
    const c = new Canvas(64, 64);
    const cols = [hex('#d6ae3c'), hex('#2f5a3e'), hex('#e9e2cf'), hex('#2b2a28'), hex('#c49a32'), hex('#3d6b4b'), hex('#e9e2cf'), hex('#6b3d22')];
    c.map((x, y) => { const z = (y + Math.abs((x % 32) - 16)) % 64; const band = Math.floor(z / 8); return cols[band]; });
    c.map((x, y, col) => (y % 2 === 0 ? scale(col, 0.92) : col));
    c.fmt = 'ci8'; return c;
  });
  M.tex('eagle', () => {
    // the double-headed eagle mosaic (black on gold), seen on the choir's south slope
    const c = new Canvas(64, 64, hex('#d3a937'));
    c.map((x, y, col) => ((x + y) % 4 === 0 ? scale(col, 0.9) : col));
    const B = hex('#1e1c1a');
    c.ellipse(32, 36, 7, 11, B);                          // body
    c.poly([[26, 30], [4, 18], [6, 30], [3, 34], [8, 38], [6, 44], [26, 42]], B);   // left wing
    c.poly([[38, 30], [60, 18], [58, 30], [61, 34], [56, 38], [58, 44], [38, 42]], B); // right wing
    c.ellipse(25, 20, 3.4, 3, B); c.ellipse(39, 20, 3.4, 3, B); // two heads
    c.line(27, 24, 30, 28, 3, B); c.line(37, 24, 34, 28, 3, B);
    c.poly([[28, 46], [36, 46], [40, 56], [24, 56]], B);   // tail
    c.rect(28, 10, 8, 4, hex('#e8c860')); c.ellipse(32, 10, 3, 2, hex('#e8c860')); // crown
    c.ellipse(32, 36, 3.2, 4.5, hex('#b02020'));          // the shield on the breast
    c.fmt = 'ci4'; return c;
  });
  M.tex('arms', () => {
    // the arms of Vienna (white cross on red) and Austria (red-white-red) on the north slope
    const c = new Canvas(64, 32, hex('#d3a937'));
    c.poly([[6, 4], [28, 4], [28, 18], [17, 28], [6, 18]], hex('#b42222')); c.rect(15, 6, 4, 18, hex('#f0ece0')); c.rect(9, 12, 16, 4, hex('#f0ece0'));
    c.poly([[36, 4], [58, 4], [58, 18], [47, 28], [36, 18]], hex('#b42222')); c.rect(36, 11, 22, 6, hex('#f0ece0'));
    c.fmt = 'ci4'; return c;
  });
  M.tex('tower', () => {
    // the tower's stone: blind tracery panels with pointed heads and lancet openings
    const c = new Canvas(32, 64, STONE_L);
    c.ashlar(4, 10, 0.88, { seed: 5, vary: 0.06 });
    for (const x of [3, 17]) { c.arch(x, x + 12, 62, 30, scale(STONE_D, 0.95), true); c.arch(x + 2, x + 10, 60, 33, scale(WIN, 1.2), true); c.rect(x + 5.5, 33, 1, 27, STONE_D); }
    c.arch(6, 26, 26, 10, scale(STONE_D, 0.9), true);
    c.map((x, y, col) => scale(col, 0.88 + 0.12 * (y / 64)));
    c.grain(0.05, 1.5, 2); c.fmt = 'ci4'; return c;
  });
  M.tex('spire', () => {
    // the spire's openwork: crocket ribs at the edges, tracery rosettes
    const c = new Canvas(32, 32, STONE_L);
    c.map((x, y, col) => (y % 8 < 1 ? scale(col, 0.8) : col));
    for (let k = 0; k < 2; k++) c.ring(8 + k * 16, 16, 3, 5, scale(STONE_D, 0.9));
    c.rect(0, 0, 2, 32, scale(STONE_D, 0.85)); c.rect(30, 0, 2, 32, scale(STONE_D, 0.85));
    c.grain(0.05, 1.5, 6); c.fmt = 'ci4'; return c;
  });
  M.tex('gable', () => {
    // an ornamental gable (wimperg) over a bay: blind tracery in a triangle
    const c = new Canvas(32, 32, STONE_L);
    c.arch(6, 26, 31, 14, scale(STONE_D, 0.85), true); c.arch(9, 23, 30, 16, scale(STONE, 0.9), true);
    c.ring(16, 12, 3, 4.4, STONE_D);
    c.fmt = 'ci4'; return c;
  });
  M.tex('copper', () => { const c = new Canvas(16, 32, hex('#6f9e86')); c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.85) : col)).grain(0.08, 2, 3); c.fmt = 'ci4'; return c; });
  M.tex('west', () => {
    // the west front: the Giant's Door (a deep round-arched Romanesque portal), the gallery and a large window
    const c = new Canvas(64, 64, STONE);
    c.ashlar(4, 10, 0.86, { seed: 11 });
    for (let k = 0; k < 4; k++) c.arch(14 + k * 2, 50 - k * 2, 64, 44 + k, scale(STONE_D, 0.95 - k * 0.08));
    c.arch(22, 42, 64, 48, hex('#2c2a2a'));
    for (let k = 0; k < 7; k++) c.arch(8 + k * 7, 13 + k * 7, 34, 29, scale(STONE_D, 0.85));
    c.arch(20, 44, 24, 8, scale(STONE_D, 0.9), true); c.arch(22, 42, 23, 9, WIN, true); c.rect(31.5, 9, 1, 14, STONE_D);
    c.grain(0.05, 1.5, 4); c.fmt = 'ci8'; return c;
  });
  const wall = M.mat('wall', { tex: 'wall', texM: [8, EAVE], cmt: 2 });
  const roof = M.mat('roof', { tex: 'roof', texM: [11, 11] });
  const eagle = M.mat('eagle', { tex: 'eagle', texM: [1, 1], cms: 2, cmt: 2 });
  const arms = M.mat('arms', { tex: 'arms', texM: [1, 1], cms: 2, cmt: 2 });
  const tower = M.mat('tower', { tex: 'tower', texM: [5, 10] });
  const spireM = M.mat('spire', { tex: 'spire', texM: [3, 3] });
  const gable = M.mat('gable', { tex: 'gable', texM: [1, 1], cms: 2, cmt: 2 });
  const copper = M.mat('copper', { tex: 'copper', texM: [2, 4] });
  const west = M.mat('west', { tex: 'west', texM: [1, 1], cms: 2, cmt: 2 });
  const stone = M.mat('stone', { color: STONE });
  const stoneL = M.mat('stoneL', { color: STONE_L });

  // ---- the body: aisle walls (window bays), the apse, buttresses with pinnacles
  const bays = Math.round((X1 - X0) / 8);
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    // south wall (facing +z): bays of 8 m
    for (let k = 0; k < bays; k++) {
      const a = X0 + ((X1 - X0) * k) / bays, b = X0 + ((X1 - X0) * (k + 1)) / bays;
      M.quad(wall, [a, -1, HW], [b, -1, HW], [b, EAVE, HW], [a, EAVE, HW], { uv: [[0, EAVE + 1], [8, EAVE + 1], [8, 0], [0, 0]] });
      // the buttress at the bay's start: a stepped pier with a pinnacle on top
      if (k > 0) {
        box(M, stone, a - 0.9, -1, HW, a + 0.9, EAVE - 3, HW + 3.2, { skip: { bottom: true, n: true } });
        if (!M.far) M.with(() => { M.translate(a, 0, HW + 1.6); spire(M, stoneL, 4, 0.9, EAVE - 3, 7.5, { a0: 45 }); });
        M.colBox(a - 0.9, -1, HW, a + 0.9, EAVE - 3, HW + 3.2, { top: true });
      }
      // an ornamental gable over each bay along the eaves (wimperg), in front of the roof
      if (!M.far && k % (M.near ? 1 : 2) === 0) {
        const m = (a + b) / 2, gw = 3.2, gh = 6.5;
        M.tri(gable, { p: [m - gw, EAVE, HW + 0.2], uv: [0, 1] }, { p: [m + gw, EAVE, HW + 0.2], uv: [1, 1] }, { p: [m, EAVE + gh, HW + 0.2], uv: [0.5, 0] });
        if (M.near) M.tri(stone, { p: [m - gw, EAVE, HW + 0.2] }, { p: [m, EAVE + gh, HW + 0.2] }, { p: [m, EAVE + gh, HW - 1.6] });
        if (M.near) M.tri(stone, { p: [m + gw, EAVE, HW + 0.2] }, { p: [m + gw, EAVE, HW - 1.2] }, { p: [m, EAVE + gh, HW - 1.6] }, { flip: true });
      }
    }
    // the eave's parapet (a tracery balustrade band)
    if (!M.far) box(M, stoneL, X0, EAVE, HW - 0.4, X1, EAVE + 1.1, HW + 0.25, { skip: { bottom: true } });
  });
  // the apse: half a 10-gon east of X1, walls to the eaves, a polygonal half-pyramid roof
  const apse = [];
  for (let k = 0; k <= 5; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5; apse.push([X1 + Math.cos(a) * HW, Math.sin(a) * HW]); }
  for (let k = 0; k + 1 < apse.length; k++) {
    const p = apse[k], q = apse[k + 1];
    M.quad(wall, [q[0], -1, q[1]], [p[0], -1, p[1]], [p[0], EAVE, p[1]], [q[0], EAVE, q[1]], { uv: [[0, EAVE + 1], [8, EAVE + 1], [8, 0], [0, 0]] });
    if (k > 0) M.with(() => { const d = norm([p[0] - X1, 0, p[1]]); M.translate(p[0] + d[0] * 1.4, 0, p[1] + d[2] * 1.4); box(M, stone, -0.9, -1, -0.9, 0.9, EAVE - 3, 0.9, { skip: { bottom: true } }); if (!M.far) spire(M, stoneL, 4, 0.9, EAVE - 3, 7, { a0: 45 }); });
  }
  // west wall (the front between the Heathen Towers) with the Giant's Door
  M.quad(west, [X0, -1, HW], [X0, -1, -HW], [X0, EAVE, -HW], [X0, EAVE, HW], { uv: [[0.04, 1], [0.96, 1], [0.96, 0], [0.04, 0]] });
  // the porch in front of the door (the "Bischofstor" vestibule): a low gabled block
  box(M, stone, X0 - 4.5, -1, -6, X0, 11, 6, { skip: { bottom: true, e: true } });
  M.colBox(X0 - 4.5, -1, -6, X0, 11, 6);

  // ---- the great roof: two planes from the eaves (inset) to the ridge, a hipped half-cone over the apse; the
  // eagle and the arms as mosaics on the choir slopes
  const ri = HW - 0.6;
  M.quad(roof, [X0, EAVE, ri], [X1, EAVE, ri], [X1, RIDGE, 0], [X0, RIDGE, 0], { uv: [[0, 0], [X1 - X0, 0], [X1 - X0, -36], [0, -36]] });
  M.quad(roof, [X1, EAVE, -ri], [X0, EAVE, -ri], [X0, RIDGE, 0], [X1, RIDGE, 0], { uv: [[0, 0], [X1 - X0, 0], [X1 - X0, -36], [0, -36]] });
  // the west gable (the roof's end over the front) in stone with blind tracery
  M.tri(tower, { p: [X0, EAVE, -ri], uv: [0, 35] }, { p: [X0, EAVE, ri], uv: [2 * ri, 35] }, { p: [X0, RIDGE, 0], uv: [ri, 0] });
  for (let k = 0; k + 1 < apse.length; k++) {
    const p = apse[k], q = apse[k + 1];
    const pi = [X1 + (p[0] - X1) * (ri / HW), p[1] * (ri / HW)], qi = [X1 + (q[0] - X1) * (ri / HW), q[1] * (ri / HW)];
    M.tri(roof, { p: [pi[0], EAVE, pi[1]], uv: [k * 10, 0] }, { p: [qi[0], EAVE, qi[1]], uv: [k * 10 + 10, 0] }, { p: [X1, RIDGE - 2, 0], uv: [k * 10 + 5, -36] }, { flip: true });
  }
  if (!M.far) {
    // mosaics: an 18 m panel on the choir's south slope, the arms on the north slope
    const slope = (x0, x1, t0, t1, side) => { const P = (x, t) => [x, EAVE + (RIDGE - EAVE) * t, side * ri * (1 - t) + side * 0.08]; return [P(x0, t0), P(x1, t0), P(x1, t1), P(x0, t1)]; };
    const e = slope(12, 30, 0.18, 0.72, 1);
    M.quad(eagle, e[0], e[1], e[2], e[3], { uv: [[0, 64], [64, 64], [64, 0], [0, 0]].map(([u, v]) => [u / 64, v / 64]) });
    const a = slope(30, 12, 0.22, 0.6, -1);
    M.quad(arms, a[0], a[1], a[2], a[3], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
  }
  // ridge crest + the small roof turret (Dachreiter) is omitted; the ridge cresting
  if (M.near) box(M, stoneL, X0, RIDGE - 0.3, -0.35, X1, RIDGE + 0.6, 0.35, { skip: { bottom: true } });
  // collision: walls (the body + apse), the roof planes (steep: Mario slides)
  M.colPrism([[X0, -HW], [X0, HW], ...apse.slice().reverse()], -1, EAVE, { top: false });
  M.colQuad('roof', [X0, EAVE, HW], [X1, EAVE, HW], [X1, RIDGE, 0], [X0, RIDGE, 0]);
  M.colQuad('roof', [X1, EAVE, -HW], [X0, EAVE, -HW], [X0, RIDGE, 0], [X1, RIDGE, 0]);
  M.colTri('wall', [X0, EAVE, -HW], [X0, EAVE, HW], [X0, RIDGE, 0]);

  // ---- the South Tower (Steffl, 136.4 m) at x 4, z 24: square stages with setbacks, gables, the spire
  M.with(() => {
    M.translate(4, 0, 28);
    const stage = (y0, y1, hw, k) => {
      box(M, tower, -hw, y0, -hw, hw, y1, hw, { skip: { bottom: true, top: true } });
      // corner buttresses + pinnacles at the stage's top
      if (!M.far) for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => { M.translate(sx * hw, 0, sz * hw); box(M, stone, -1.1, y0, -1.1, 1.1, y1 - 2, 1.1, { skip: { bottom: true } }); spire(M, stoneL, 4, 0.9, y1 - 2, 4 + k, { a0: 45 }); });
    };
    stage(-1, 38, 7.5, 3); stage(38, 62, 6.4, 4);
    M.colBox(-8.6, -1, -8.6, 8.6, 62, 8.6, { topKind: 'roof' });
    // the octagonal belfry with a gable (wimperg) on each face
    prism(M, tower, 8, 6.2, 62, 80, { a0: 22.5, uvU: 30 });
    if (!M.far) around(8, (a) => M.with(() => { M.rotateY(a); M.translate(5.75, 0, 0); M.rotateY(90); M.tri(gable, { p: [-2.4, 80, 0.4], uv: [0, 1] }, { p: [2.4, 80, 0.4], uv: [1, 1] }, { p: [0, 87, 0.4], uv: [0.5, 0] }); }));
    if (!M.far) around(8, (a) => M.with(() => { M.rotateY(a + 22.5); M.translate(6.4, 0, 0); spire(M, stoneL, 4, 0.7, 76, 10, { a0: 45 }); }));
    // the spire: octagonal, ribs (crockets) on the edges, gallery bands
    spire(M, spireM, 8, 5.6, 80, 54, { a0: 22.5 });
    if (M.near) for (const y of [96, 112]) { const r = 5.6 * (1 - (y - 80) / 54) + 0.5; prism(M, stoneL, 8, r, y, y + 0.8, { a0: 22.5, top: stoneL }); }
    // finial: an orb and the double cross
    lathe(M, stoneL, [[0.6, 134], [0.9, 134.6], [0.6, 135.3], [0.1, 135.6]], { segs: M.seg(6, 4) });
    if (!M.far) { box(M, stone, -0.12, 135.5, -0.12, 0.12, 136.4, 0.12); box(M, stone, -0.55, 135.9, -0.1, 0.55, 136.1, 0.1); }
  });
  // ---- the North Tower (68 m, unfinished) at x 5, z -25: square stages, the Renaissance cap (copper lantern)
  M.with(() => {
    M.translate(5, 0, -28);
    box(M, tower, -7.2, -1, -7.2, 7.2, 52, 7.2, { skip: { bottom: true, top: true } });
    if (!M.far) for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => { M.translate(sx * 7.2, 0, sz * 7.2); box(M, stone, -1.1, -1, -1.1, 1.1, 50, 1.1, { skip: { bottom: true } }); spire(M, stoneL, 4, 0.9, 50, 5, { a0: 45 }); });
    prism(M, tower, 8, 6.4, 52, 58, { a0: 22.5, top: stone });
    dome(M, copper, 5.6, 5, 58, { segs: M.seg(12, 6), rings: M.seg(4, 2) });
    prism(M, copper, 8, 1.6, 63, 66, { a0: 22.5 });
    dome(M, copper, 1.8, 1.4, 66, { segs: M.seg(8, 6), rings: 2, tip: 1.6 });
    M.colBox(-8.3, -1, -8.3, 8.3, 58, 8.3, { topKind: 'roof' });
  });
  // ---- the Heathen Towers: octagonal Romanesque towers on square bases flanking the west front, pointed caps
  for (const s of [1, -1]) M.with(() => {
    M.translate(X0 - 1.5, 0, s * (HW - 3.5));
    box(M, tower, -4, -1, -4, 4, 28, 4, { skip: { bottom: true } });
    prism(M, tower, 8, 4.2, 28, 54, { a0: 22.5, uvU: 25 });
    if (!M.far) prism(M, stoneL, 8, 4.6, 54, 55, { a0: 22.5, top: stoneL });
    spire(M, spireM, 8, 4.4, 55, 10, { a0: 22.5 });
    M.colBox(-4.3, -1, -4.3, 4.3, 28, 4.3, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(rect(X0 - 5.5, -HW - 3, X1 + HW, HW + 3));
  M.solid(rect(-5, HW, 13, 37)); M.solid(rect(-4, -37, 14, -HW));
  M.proxy(rect(X0, -HW, X1 + HW * 0.8, HW), 42);
  M.proxy(rect(-4, 17, 12, 36), 100); M.proxy(rect(-3, -36, 13, -17), 60);
  M.spot('view', [-75, 1.7, 0]);
  void extrude; void polyFill; void archWall; void v3; void rng; void mix;
}
