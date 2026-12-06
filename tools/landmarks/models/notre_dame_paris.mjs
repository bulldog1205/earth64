// Notre-Dame de Paris (1163-1345, the spire rebuilt 2024 after Viollet-le-Duc): the Gothic cathedral on the Ile de
// la Cité. The west front: two flat-topped square towers (69 m) on a near-square facade in three bands -- the
// three deep portals, the Gallery of Kings (28 statues), the great rose between tall lancets, the open Grand
// Gallery linking the towers -- and the belfry storeys with their tall louvred lancets; the long nave under a steep
// lead roof (ridge 45 m), the slender lead spire at the crossing (96 m) with its octagonal lantern, the transept
// fronts with their 13 m roses, flying buttresses round the nave and the apse, the chevet's chapels and the
// sacristy. Model frame: x along the nave (east), the west front at -x, the crossing at the origin. Layout from
// OSM (way 201611261 + 100 building:parts: towers 69 m, facade 45 m, nave 33-45 m, spire 96 m).
import { box, prism, spire, lathe, beam, around, rect, ngon, statue } from '../lib/shapes.mjs';
import { band, quadN, parapet, orb } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'notre_dame_paris', name: 'Notre-Dame de Paris', wikidata: 'Q2981',
  lat: 48.852986, lon: 2.34995, bearing: 26.4, heightM: 96,
  osm: ['way/201611261'], refRadius: 100,
  lodM: { near: 65, mid: 170, far: 380 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 5600, mid: 2300, far: 900 },
};

const STONE = hex('#d6cab0'), STONE_D = hex('#9d917b'), LEAD = hex('#5f6870'), SPIRE = hex('#4f585f');
const ROSE = hex('#3a4a8a'), DOOR = hex('#3d2f25'), WIN = hex('#2c3038');
const WX0 = -69.5, WX1 = -51.3, TZ0 = 4.8, TZ1 = 23.8;      // the west towers (x range, |z| range)
const NW = 8.6, AW = 24, EAVE = 33, RIDGE = 45, AISLE_H = 14, GAL_H = 22;
const AX = 34;                                                // the apse's centre

export function build(M) {
  // ---- textures
  const sh = (c, s) => c.grain(0.06, 2, s);
  M.tex('portal', () => {
    // a portal (12 x 20 m): the pointed arch with stepped archivolts full of small figures, the tympanum, the
    // doors with the trumeau statue, the jamb statues
    const c = new Canvas(32, 64, STONE);
    c.ashlar(4, 12, 0.92, { seed: 2, vary: 0.04 });
    for (let k = 0; k < 4; k++) c.arch(2 + k * 1.5, 30 - k * 1.5, 64, 24 + k * 2.5, scale(STONE_D, 1 - k * 0.07), true);
    for (let k = 0; k < 4; k++) for (let j = 0; j < 9; j++) { const t = j / 8, a = Math.PI * (1 - t); c.ellipse(16 + Math.cos(a) * (12 - k * 1.5), 34 - Math.sin(a) * (11 - k * 1.2), 0.6, 0.9, scale(STONE, 1.08)); }
    c.arch(8, 24, 64, 34, scale(STONE_D, 0.85), true);
    for (let r = 0; r < 3; r++) for (let j = 0; j < 5; j++) c.ellipse(10 + j * 3, 38 + r * 4.5, 0.8, 1.8, scale(STONE, 1.05)); // tympanum registers
    c.rect(8.5, 50, 15, 14, DOOR); c.rect(15, 50, 2, 14, scale(STONE, 1.0)); c.ellipse(16, 49, 1.2, 3, scale(STONE, 1.08));
    for (const x of [3, 5, 27, 29]) c.ellipse(x, 52, 0.8, 4, scale(STONE, 1.05));
    sh(c, 3); c.fmt = 'ci4'; return c;
  });
  M.tex('kings', () => {
    // the Gallery of Kings: crowned statues in trefoiled niches (8 per repeat)
    const c = new Canvas(64, 16, scale(STONE_D, 0.9));
    for (let k = 0; k < 8; k++) { const x = 4 + k * 8; c.arch(x - 3, x + 3, 15, 4, scale(STONE_D, 0.62), true); c.ellipse(x, 10, 1.6, 4.2, scale(STONE, 1.05)); c.ellipse(x, 4.6, 1.0, 1.1, scale(STONE, 1.1)); c.rect(x - 1, 2.8, 2, 0.8, hex('#c4b07a')); }
    c.rect(0, 0, 64, 1.5, scale(STONE, 1.05)).rect(0, 15, 64, 1, STONE_D);
    c.fmt = 'ci4'; return c;
  });
  M.tex('rose', () => {
    // a rose window in its square frame (the west rose and the transept roses): spokes, rings of lancet lights,
    // blue and red glass, the tracery; statues of Mary and angels / the gable's blind tracery round it
    const c = new Canvas(64, 64, STONE);
    c.ashlar(4, 12, 0.93, { seed: 5, vary: 0.04 });
    const cx = 32, cy = 32;
    c.ellipse(cx, cy, 29, 29, scale(STONE_D, 0.9)); c.ellipse(cx, cy, 27, 27, ROSE);
    const fr = (a, n) => ((((a + Math.PI) * n) / (2 * Math.PI)) % 1 + 1) % 1;
    c.shape((x, y) => { const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx); return d > 13 && d < 19.5 && Math.abs(fr(a, 12) - 0.5) < 0.2; }, hex('#8a2a2a'));
    c.shape((x, y) => { const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx); return d > 21 && d < 26 && Math.abs(fr(a, 24) - 0.5) < 0.22; }, hex('#5a6ab0'));
    c.shape((x, y) => { const d = Math.hypot(x - cx, y - cy), a = Math.atan2(y - cy, x - cx); return d < 27 && ((d > 6 && Math.abs(fr(a, 24) - 0.02) < 0.05) || Math.abs(d - 12) < 0.8 || Math.abs(d - 20) < 0.8); }, scale(STONE, 0.92));
    c.ellipse(cx, cy, 5, 5, hex('#c9a44a')); c.ellipse(cx, cy, 3, 3, ROSE);
    sh(c, 7); c.fmt = 'ci8'; return c;
  });
  M.tex('lancet', () => {
    // the towers' faces at the rose level (blind lancet pairs with statues) and the belfry's tall louvred lancets
    const c = new Canvas(32, 64, STONE);
    c.ashlar(4, 12, 0.93, { seed: 8, vary: 0.04 });
    for (const x of [4, 18]) { c.arch(x - 1, x + 11, 62, 16, scale(STONE_D, 0.85), true); c.arch(x, x + 10, 61, 18, WIN, true); for (let y = 26; y < 60; y += 3) c.rect(x, y, 10, 1, hex('#5a5e64')); c.rect(x + 4.6, 14, 0.8, 46, scale(STONE_D, 0.9)); }
    c.rect(14.5, 6, 3, 58, scale(STONE, 1.05));
    sh(c, 9); c.fmt = 'ci4'; return c;
  });
  M.tex('gallery', () => {
    // the Grand Gallery: tall slender colonnettes and trefoil arches, open to the sky (cut out), the balustrade
    const c = new Canvas(64, 32, STONE);
    c.rect(0, 0, 64, 4, scale(STONE, 1.04)).rect(0, 28, 64, 4, scale(STONE_D, 1.0));
    c.cut((x, y) => { const xx = x % 8; return y > 6 && y < 28 && xx > 1.4 && xx < 6.6 && (y > 11 || Math.hypot(xx - 4, y - 11) < 2.6); });
    c.fmt = 'ci4'; return c;
  });
  M.tex('wall', () => {
    // a nave / aisle bay (6 x 14 m): a tall pointed window with tracery, a buttress strip
    const c = new Canvas(32, 64, STONE);
    c.ashlar(4, 12, 0.9, { seed: 11, vary: 0.05 });
    c.arch(6, 26, 58, 20, scale(STONE_D, 0.85), true); c.arch(7.5, 24.5, 57, 21, WIN, true);
    c.rect(15.4, 22, 1.2, 35, scale(STONE_D, 0.9)); c.ring(16, 15, 2.5, 3.4, scale(STONE_D, 0.9));
    c.rect(0, 0, 2.5, 64, scale(STONE, 1.05)).rect(29.5, 0, 2.5, 64, scale(STONE, 1.05));
    sh(c, 12); c.fmt = 'ci4'; return c;
  });
  M.tex('lead', () => { const c = new Canvas(16, 32, LEAD); c.map((x, y, col) => (x % 8 === 0 ? scale(col, 0.84) : y % 16 === 0 ? scale(col, 0.92) : col)).grain(0.05, 2, 3); c.fmt = 'ci4'; return c; });
  M.tex('tower', () => { const c = new Canvas(32, 32, STONE); c.ashlar(4, 12, 0.9, { seed: 13, vary: 0.05 }); sh(c, 13); c.fmt = 'ci4'; return c; });
  const portal = M.mat('portal', { tex: 'portal', texM: [12, 20], cms: 2, cmt: 2 });
  const kings = M.mat('kings', { tex: 'kings', texM: [13.6, 3.4], cmt: 2 });
  const rose = M.mat('rose', { tex: 'rose', texM: [1, 1], cms: 2, cmt: 2 });
  const lancet = M.mat('lancet', { tex: 'lancet', texM: [1, 1], cms: 2, cmt: 2 });
  const gallery = M.mat('gallery', { tex: 'gallery', texM: [8, 8], layer: 'alpha', cull: false, cmt: 2 });
  const wall = M.mat('wall', { tex: 'wall', texM: [6.2, AISLE_H] });
  const lead = M.mat('lead', { tex: 'lead', texM: [2, 4] });
  const tower = M.mat('tower', { tex: 'tower', texM: [3, 3] });
  const stone = M.mat('stone', { color: STONE });
  const stoneD = M.mat('stoneD', { color: STONE_D });
  const spireM = M.mat('spire', { color: SPIRE });
  const gilt = M.mat('gilt', { color: hex('#c9a24a') });
  const CELL = M.near ? 6 : M.mid ? 12 : 0;
  const Q = (mat, a, b, c, d, uv) => (CELL ? quadN(M, mat, a, b, c, d, { uv, cell: CELL }) : M.quad(mat, a, b, c, d, { uv }));
  // a decal panel on the plane x = X facing -x (west): z from za to zb (za > zb looks right from the front), y0 .. y1
  const west = (mat, X, za, zb, y0, y1, uv = [[0, 1], [1, 1], [1, 0], [0, 0]]) => M.quad(mat, [X, y0, zb], [X, y0, za], [X, y1, za], [X, y1, zb], { uv });
  const pin = (y0, h, r, mat = stone) => { prism(M, mat, 4, r, y0, y0 + h * 0.4, { a0: 45 }); spire(M, mat, 4, r, y0 + h * 0.4, h * 0.6, { a0: 45 }); };

  // ---- the west front: the three bands over the full width, the towers above
  const FZ = TZ1, X = WX0;
  // the masses: the towers (to 69) and the centre section (to 45)
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    box(M, tower, WX0, -1, TZ0, WX1, 69, TZ1, { skip: { bottom: true, w: true } });
    M.colBox(WX0, -1, TZ0, WX1, 69, TZ1, { topKind: 'floor' });
    // the tower's west face: the side portal, the lancets at the rose level, the belfry's lancets
    if (!M.far) {
      west(portal, X - 0.2, TZ1 - 2.5, TZ0 + 2.5, -0.5, 19.5, [[0, 20], [12, 20], [12, 0], [0, 0]]);
      west(lancet, X - 0.2, TZ1 - 1.5, TZ0 + 1.5, 25.2, 37);
      west(lancet, X - 0.2, TZ1 - 1, TZ0 + 1, 46, 66.5);
      // the belfry's lancets on the other faces too (south / north, east above the nave roof, the inner face)
      M.quad(lancet, [WX0 + 0.6, 46, TZ1 + 0.18], [WX1 - 0.6, 46, TZ1 + 0.18], [WX1 - 0.6, 66.5, TZ1 + 0.18], [WX0 + 0.6, 66.5, TZ1 + 0.18], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      M.quad(lancet, [WX0 + 0.6, 25.2, TZ1 + 0.18], [WX1 - 0.6, 25.2, TZ1 + 0.18], [WX1 - 0.6, 37, TZ1 + 0.18], [WX0 + 0.6, 37, TZ1 + 0.18], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      M.quad(lancet, [WX1 + 0.18, 46, TZ1 - 0.6], [WX1 + 0.18, 46, TZ0 + 0.6], [WX1 + 0.18, 66.5, TZ0 + 0.6], [WX1 + 0.18, 66.5, TZ1 - 0.6], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      M.quad(lancet, [WX1 - 0.6, 46, TZ0 - 0.18], [WX0 + 0.6, 46, TZ0 - 0.18], [WX0 + 0.6, 66.5, TZ0 - 0.18], [WX1 - 0.6, 66.5, TZ0 - 0.18], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
      for (const y of [24.2, 36.8, 45.3]) box(M, stone, WX0, y - 0.35, TZ1, WX1, y + 0.35, TZ1 + 0.7, { skip: { n: true } });
    }
    Q(tower, [X, -1, TZ0], [X, -1, TZ1], [X, 69, TZ1], [X, 69, TZ0], [[0, 70], [19, 70], [19, 0], [0, 0]]);
    // the tower's top: the parapet with its small pinnacles, the low roof, the north tower's spirelet
    if (!M.far) {
      parapet(M, stone, rect(WX0 + 0.4, TZ0 + 0.4, WX1 - 0.4, TZ1 - 0.4), 69, 1.4, 0.4, { closed: true });
      for (const [x, z] of [[WX0 + 0.6, TZ0 + 0.6], [WX0 + 0.6, TZ1 - 0.6], [WX1 - 0.6, TZ0 + 0.6], [WX1 - 0.6, TZ1 - 0.6]]) M.with(() => { M.translate(x, 0, z); pin(69, 4, 0.5); });
    }
    M.with(() => { M.translate((WX0 + WX1) / 2, 0, (TZ0 + TZ1) / 2); spire(M, lead, 4, 7.5, 69, 3.5, { a0: 45 }); if (s > 0 && !M.far) M.with(() => { M.translate(-1.5, 0, -2); prism(M, lead, 8, 0.6, 70, 74, { a0: 22.5 }); spire(M, lead, 8, 0.6, 74, 4, { a0: 22.5 }); }); });
    // the corner buttresses of the facade: flat strips rising to the gallery
    if (!M.far) for (const z of [TZ1, TZ0]) box(M, stone, X - 1.2, -1, z - (z === TZ1 ? 1.6 : 0), X + 0.4, 44, z + (z === TZ0 ? 1.6 : 0), { skip: { bottom: true, e: true } });
  });
  // the centre section (z -TZ0 .. TZ0): the central portal, the rose, the gallery, the nave gable behind
  box(M, tower, WX0, -1, -TZ0, WX1, 45, TZ0, { skip: { bottom: true, n: true, s: true, w: true } });
  Q(tower, [X, -1, -TZ0], [X, -1, TZ0], [X, 45, TZ0], [X, 45, -TZ0], [[0, 46], [9.6, 46], [9.6, 0], [0, 0]]);
  west(portal, X - 0.2, TZ0 + 1.6, -TZ0 - 1.6, -0.5, 20.5, [[0, 20], [12, 20], [12, 0], [0, 0]]);
  if (!M.far) west(rose, X - 0.25, TZ0 + 0.6, -TZ0 - 0.6, 24.4, 36.6);
  // the Gallery of Kings across the whole front (20.5 .. 24), cornice bands
  M.quad(kings, [X - 0.22, 20.6, -FZ], [X - 0.22, 20.6, FZ], [X - 0.22, 24, FZ], [X - 0.22, 24, -FZ], { uv: [[0, 3.4], [2 * FZ, 3.4], [2 * FZ, 0], [0, 0]] });
  if (!M.far) for (const y of [20.2, 24.2, 36.8]) box(M, stone, X - 0.9, y - 0.35, -FZ - 1.2, X, y + 0.35, FZ + 1.2, { skip: { e: true } });
  // the Grand Gallery (37 .. 45): an open screen of colonnettes across the front, its balustrade
  M.quad(gallery, [X - 0.5, 37.2, FZ + 1.2], [X - 0.5, 37.2, -FZ - 1.2], [X - 0.5, 45, -FZ - 1.2], [X - 0.5, 45, FZ + 1.2], { uv: [[0, 8], [2 * FZ + 2.4, 8], [2 * FZ + 2.4, 0], [0, 0]] });
  if (!M.far) box(M, stone, X - 0.9, 45, -FZ - 1.2, X - 0.1, 45.6, FZ + 1.2, { skip: { e: true } });
  M.colBox(WX0 - 1, -1, -TZ0, WX1, 45, TZ0, { topKind: 'floor' });

  // ---- the nave, choir and apse: aisles (14 m) with lean-to roofs, galleries, clerestory (to 33), the lead roof
  const XE = AX;                                       // nave walls run to the apse
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    // aisle wall (x WX1 .. XE) and the transept front (z = AW) handled below
    for (const [x0, x1] of [[WX1, -7.9], [7.9, XE]]) {
      Q(wall, [x0, -1, AW], [x1, -1, AW], [x1, AISLE_H, AW], [x0, AISLE_H, AW], [[0, AISLE_H + 1], [x1 - x0, AISLE_H + 1], [x1 - x0, 0], [0, 0]]);
      M.quad(lead, [x0, AISLE_H, AW], [x1, AISLE_H, AW], [x1, GAL_H, NW + 0.5], [x0, GAL_H, NW + 0.5], { uv: [[0, 0], [x1 - x0, 0], [x1 - x0, -17], [0, -17]] });
      Q(wall, [x0, GAL_H, NW], [x1, GAL_H, NW], [x1, EAVE, NW], [x0, EAVE, NW], [[0, 13], [x1 - x0, 13], [x1 - x0, 1], [0, 1]]);
      M.quad(lead, [x0, EAVE, NW], [x1, EAVE, NW], [x1, RIDGE, 0], [x0, RIDGE, 0], { uv: [[0, 0], [x1 - x0, 0], [x1 - x0, -15], [0, -15]] });
      M.colQuad('roof', [x0, EAVE, NW], [x1, EAVE, NW], [x1, RIDGE, 0], [x0, RIDGE, 0]);
    }
    if (!M.far) band(M, stoneD, [[WX1, NW], [XE, NW], [XE, NW + 0.01], [WX1, NW + 0.01]].reverse(), EAVE - 0.3, EAVE + 0.8, 0.35, { under: false, top: false });
    // flying buttresses: a pier with its pinnacle on the aisle line, one long flyer to the clerestory
    for (let x = WX1 + 4; x < XE - 2; x += 6.4) {
      if (Math.abs(x) < 9) continue;
      box(M, stone, x - 0.9, -1, AW - 0.2, x + 0.9, 24, AW + 2.2, { skip: { bottom: true } });
      M.colBox(x - 0.9, -1, AW - 0.2, x + 0.9, 24, AW + 2.2, { topKind: 'roof' });
      if (!M.far) { M.with(() => { M.translate(x, 0, AW + 1); pin(24, 6, 0.8); }); beam(M, stone, [x, 23, AW], [x, 30.5, NW + 0.2], 0.4, 0.35, { up: [1, 0, 0] }); }
    }
  });
  // the west gable of the nave roof behind the gallery
  M.tri(stone, { p: [WX1, EAVE, -NW] }, { p: [WX1, EAVE, NW] }, { p: [WX1, RIDGE, 0] }, { flip: true });
  // the transept: the arms' roofs (ridge along z), the fronts with their great roses and gables
  M.with(() => {
    M.rotateY(90);
    for (const s of [1, -1]) M.with(() => { if (s < 0) M.mirrorZ(); M.quad(lead, [-AW, EAVE, 7.9], [AW, EAVE, 7.9], [AW, RIDGE, 0], [-AW, RIDGE, 0], { uv: [[0, 0], [48, 0], [48, -15], [0, -15]] }); });
  });
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    const Z = AW + 0.6;
    Q(tower, [-7.9, -1, Z], [7.9, -1, Z], [7.9, EAVE, Z], [-7.9, EAVE, Z], [[0, 34], [15.8, 34], [15.8, 0], [0, 0]]);
    M.tri(tower, { p: [-7.9, EAVE, Z], uv: [0, 12] }, { p: [7.9, EAVE, Z], uv: [15.8, 12] }, { p: [0, RIDGE + 2, Z], uv: [7.9, 0] });
    M.quad(portal, [-6, -0.5, Z + 0.2], [6, -0.5, Z + 0.2], [6, 17, Z + 0.2], [-6, 17, Z + 0.2], { uv: [[0, 20], [12, 20], [12, 2], [0, 2]] });
    if (!M.far) M.quad(rose, [-7.2, 18.3, Z + 0.25], [7.2, 18.3, Z + 0.25], [7.2, 32.7, Z + 0.25], [-7.2, 32.7, Z + 0.25], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] });
    for (const x of [-7.9, 7.9]) M.with(() => { M.translate(x, 0, Z); box(M, stone, -1, -1, -1, 1, EAVE + 2, 1, { skip: { bottom: true } }); if (!M.far) pin(EAVE + 2, 9, 0.9); });
    M.quad(stone, [-7.9, -1, AW], [-7.9, -1, Z], [-7.9, EAVE, Z], [-7.9, EAVE, AW]);
    M.quad(stone, [7.9, -1, Z], [7.9, -1, AW], [7.9, EAVE, AW], [7.9, EAVE, Z]);
    M.colBox(-7.9, -1, NW, 7.9, EAVE, Z, { top: false });
  });
  // the apse: a half-polygon (radius NW) round x = AX, its half-cone roof; the chevet's chapel ring at 14 m
  {
    const n = M.far ? 4 : 7, ap = [];
    for (let k = 0; k <= n; k++) { const a = -Math.PI / 2 + (k * Math.PI) / n; ap.push([AX + Math.cos(a) * NW, Math.sin(a) * NW]); }
    for (let k = 0; k < n; k++) {
      const p = ap[k], q = ap[k + 1];
      M.quad(wall, [q[0], GAL_H, q[1]], [p[0], GAL_H, p[1]], [p[0], EAVE, p[1]], [q[0], EAVE, q[1]], { uv: [[0, 13], [6.2, 13], [6.2, 1], [0, 1]] });
      M.tri(lead, { p: [p[0], EAVE, p[1]] }, { p: [q[0], EAVE, q[1]] }, { p: [AX, RIDGE, 0] }, { flip: true });
    }
    const ch = [];
    for (let k = 0; k <= n * 2; k++) { const a = -Math.PI / 2 + (k * Math.PI) / (n * 2); ch.push([AX + Math.cos(a) * (AW + 6), Math.sin(a) * AW]); }
    for (let k = 0; k < ch.length - 1; k++) {
      const p = ch[k], q = ch[k + 1], pi = [AX + (p[0] - AX) * 0.4, p[1] * 0.38], qi = [AX + (q[0] - AX) * 0.4, q[1] * 0.38];
      Q(wall, [q[0], -1, q[1]], [p[0], -1, p[1]], [p[0], AISLE_H, p[1]], [q[0], AISLE_H, q[1]], [[0, AISLE_H + 1], [6.2, AISLE_H + 1], [6.2, 0], [0, 0]]);
      M.quad(lead, [p[0], AISLE_H, p[1]], [q[0], AISLE_H, q[1]], [qi[0], GAL_H, qi[1]], [pi[0], GAL_H, pi[1]], { flip: true });
      // the apse's flying buttresses: a pier on the chapel ring, a long flyer to the apse wall
      if (k % 2 === 1 && !M.far) {
        const d = [(p[0] - AX) / (AW + 6), p[1] / AW], L = Math.hypot(d[0], d[1]); const u = [d[0] / L, d[1] / L];
        const pp = [AX + u[0] * (AW + 4.5), u[1] * (AW + 1)], top = [AX + u[0] * (NW + 0.3), u[1] * (NW + 0.3)];
        M.with(() => { M.translate(pp[0], 0, pp[1]); box(M, stone, -0.9, -1, -0.9, 0.9, 24, 0.9, { skip: { bottom: true } }); pin(24, 6, 0.8); });
        beam(M, stone, [pp[0], 23, pp[1]], [top[0], 30.5, top[1]], 0.4, 0.35);
      }
    }
    M.colPrism(ch.slice().reverse().concat([[AX - 1, AW], [AX - 1, -AW]]).reverse(), -1, AISLE_H, { topKind: 'roof' });
  }
  // the aisles' collision (nave + choir), the clerestory block
  M.colBox(WX1, -1, -AW, AX, AISLE_H, AW, { topKind: 'roof' });
  M.colBox(WX1, AISLE_H, -NW, AX, EAVE, NW, { top: false });
  // the sacristy (south-east: x 10 .. 42, z 23 .. 50) as a low block with a lead roof
  box(M, wall, 12, -1, AW + 2.2, 40, 12, 48, { skip: { bottom: true, n: true }, top: lead });
  M.colBox(12, -1, AW + 2.2, 40, 12, 48, { topKind: 'roof' });

  // ---- the spire: the octagonal lantern with gables over the crossing, the lead needle, the rooster (96 m)
  M.with(() => {
    M.translate(0, 0, 0);
    prism(M, spireM, 8, 3.6, RIDGE - 3, 57, { a0: 22.5 });
    if (!M.far) around(8, (a) => M.with(() => { M.rotateY(a + 22.5); M.translate(3.4, 0, 0); M.rotateY(90); M.tri(spireM, { p: [-1.3, 54, 0.1] }, { p: [1.3, 54, 0.1] }, { p: [0, 58.5, 0.1] }); pin(52, 7, 0.22, spireM); }));
    spire(M, spireM, 8, 3.2, 57, 96 - 57 - 1.5, { a0: 22.5 });
    if (!M.far) for (const y of [62, 70, 78]) { const r = 3.2 * (1 - (y - 57) / (96 - 58.5)) + 0.1; prism(M, gilt, 8, r, y, y + 0.35, { a0: 22.5 }); }
    lathe(M, gilt, [[0.08, 94], [0.08, 95.4]], { segs: 4 });
    orb(M, gilt, 0.35, 95.6, { segs: 4 });
    // the twelve apostles climbing the roof slopes towards the spire (copper-green figures), near only
    if (M.near) for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 0; k < 3; k++) M.with(() => { const d = 5 + k * 2.2; M.translate(dx * d, RIDGE - 1.2 - k * 1.6 + (dz ? -1 : 0), dz * (d * 0.6)); statue(M, M.mat('verd', { color: hex('#6f9a86') }), 2.2, { segs: 4 }); });
    M.colPrism(ngon(8, 3.6, 22.5), RIDGE - 3, 57, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(OSM);
  M.proxy(rect(WX0, -FZ, AX + NW, FZ), EAVE);
  M.proxy(rect(WX0, -TZ1, WX1, TZ1), 69);
  M.spot('view', [-150, 1.7, -30]);
  M.spot('star', [(WX0 + WX1) / 2, 69.1, (TZ0 + TZ1) / 2]);
  void rng; void mix;
}

// the outline (OSM way 201611261 in the model frame: shifted to the crossing)
const OSM = [[-52.6,18.6],[-52.6,21.4],[-50.2,21.3],[-49.6,17.2],[-46.2,17.1],[-46,21.3],[-17,20.4],[-15.9,22.3],[-12.4,22.2],[-12.4,20.3],[-4.8,20.1],[-4.4,22],[12.9,21.3],[12.9,19.9],[19.8,19.6],[19.9,25],[14.8,25.1],[14.8,24.3],[13.3,25.4],[14.3,25.9],[14.4,30.6],[13.5,30.7],[14.6,39.1],[13.7,40.1],[14.8,41.1],[20.5,40.1],[20.9,41.8],[22.9,41.8],[22.5,43],[23.9,43.3],[24.7,40],[29.2,39.8],[29.5,46.2],[28.2,47.2],[29.6,47.1],[29.7,48.4],[30.4,47.2],[38.2,46.8],[38.2,48],[39.4,48],[40.6,45.6],[39.2,45.7],[39,39.6],[43.4,40.2],[45.2,39.3],[44.2,38.4],[44,34.7],[45,34.6],[43.9,30.1],[44.9,29],[43,28.3],[43,29.1],[38.4,29.3],[38.6,21.1],[35.1,21.2],[35,19.1],[47.7,18.4],[48.2,19.5],[59.2,12.5],[60.1,13.4],[60.2,11.8],[64.5,7.7],[63.8,7.1],[67.6,-3.6],[67.1,-10.2],[61.6,-20.4],[62.5,-21.1],[57.7,-24.3],[58.4,-25.2],[47.5,-29.1],[46.8,-30.4],[44.5,-29.3],[11.2,-28.1],[10.5,-30.5],[-6.5,-29.9],[-6.5,-28.5],[-46.9,-27.8],[-46.8,-23.5],[-50.3,-23.6],[-50.9,-27.7],[-53,-27.7],[-53.1,-24],[-54.8,-24.1],[-56.4,-27.8],[-58,-27.8],[-59.7,-24],[-61.8,-24],[-62,-27.7],[-64,-27.6],[-64.6,-23.9],[-67.6,-23.8],[-66.6,-10.5],[-67.4,-8.6],[-66.6,-8.6],[-67.3,17.8],[-64.3,17.8],[-63.7,21.5],[-61.4,21.4],[-61.5,17.8],[-59.5,17.7],[-57.5,21.5],[-56.1,21.5],[-54.4,18.6]].map(([x, z]) => [x - 3.15, z + 3.5]);
