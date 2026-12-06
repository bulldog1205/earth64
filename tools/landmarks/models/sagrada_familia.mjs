// Sagrada Família, Barcelona (Gaudí, 1882-; the Tower of Jesus Christ completed 2026): a cluster of perforated
// spindle-shaped towers. The central Tower of Jesus (172.5 m) with its four-armed white cross, the four Evangelist
// towers round it and the Tower of Mary with its glass star over the apse; the Nativity facade (north-east) and
// the Passion facade (south-west) with four bell towers each, honeycombed, their tips clad in red, yellow and
// white Venetian mosaic (mitres, rings and crosses); the nave and transept with the dripping sculpture of the
// Nativity portals and the bony slanted columns of the Passion, the apse with its pinnacles, the unfinished
// Glory front. Model frame: +x along the nave towards the Glory facade (compass 134 deg), the Tower of Jesus at the
// origin. Towers from OSM (relation 9194723 + 147 building:parts: positions and heights of all 18).
import { box, prism, spire, lathe, around, rect, ngon, polyFill, beam } from '../lib/shapes.mjs';
import { band, quadN, cylinder, orb } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale, rng, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'sagrada_familia', name: 'Sagrada Familia', wikidata: 'Q48435',
  lat: 41.403588, lon: 2.17434, bearing: 44, heightM: 172.5,
  osm: ['relation/9194723'], refRadius: 110,
  lodM: { near: 65, mid: 180, far: 450 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 6400, mid: 3800, far: 1100 }, // (18 perforated towers with their mosaic pinnacles)
};

const OLD = hex('#a08a6c'), NEW = hex('#d4c2a2'), DARK = hex('#6e5f4c'), RED = hex('#c8342b'), YEL = hex('#e5b931'), WHT = hex('#f2efe8');
const OSM = [[45.5,39.9],[45.6,32.4],[17.4,32.1],[16.1,30.7],[17.6,29.3],[16.1,28],[16,22.7],[21.3,22.8],[22.2,24.2],[28.6,22.9],[29.5,24.3],[30.9,22.9],[36.1,22.8],[37,24.4],[38.5,23],[52.7,22.8],[54.3,19.8],[52.8,16],[54.4,10.4],[52.8,6.9],[55.4,0.3],[53.3,-7.1],[54.1,-22],[52.6,-24],[39,-23.6],[38.1,-25],[36.7,-23.8],[31.4,-23.8],[30.6,-25.1],[29.3,-23.9],[24.2,-23.8],[23.3,-25],[16.5,-23.8],[16.5,-29.9],[20.8,-33],[21.2,-40],[15.3,-40],[14.4,-38.1],[9.7,-38.2],[8,-39.8],[5.2,-36.2],[-2.8,-36.2],[-5.7,-40.2],[-7.9,-38.3],[-11.6,-38.2],[-12.6,-40.1],[-18.9,-40],[-18.7,-33.1],[-14.1,-29.9],[-14.1,-23.2],[-15.4,-22.2],[-16.5,-24.3],[-19.8,-24.3],[-23.3,-22],[-23.2,-19.2],[-26.1,-22.1],[-26.3,-20.7],[-29.9,-20.8],[-30.2,-17.9],[-33.8,-17.5],[-34.2,-18.8],[-36,-16.1],[-37.5,-16.8],[-36.9,-13],[-39.9,-11],[-40.9,-12.1],[-41.5,-8.7],[-43,-8.7],[-41,-5.8],[-42.7,-2.6],[-44.6,-2.4],[-43.3,-1.6],[-44.7,0.9],[-41.5,2.7],[-41.8,6.2],[-43.4,6.3],[-41.1,9.1],[-42,10.1],[-38.3,10.4],[-37.1,13.8],[-38.4,14.5],[-35.2,15.8],[-35.5,17.2],[-32,16],[-29.5,18.5],[-30.4,19.6],[-26.7,19.7],[-26.6,20.8],[-23.6,18.1],[-24,20.9],[-20.3,23.2],[-17.1,23.1],[-16,21],[-15.8,30.3],[-17.2,32],[-32.8,31.9],[-32.7,23.7],[-37.2,18.9],[-40.1,18.4],[-39.3,15.6],[-40.8,14.2],[-42.8,14.2],[-44.3,15.6],[-44.1,19.1],[-52.6,19.3],[-52.3,38.7],[-49.8,40.1],[-46.9,39],[-16.4,39.6],[-14.6,42.1],[-9,41.1],[-7.7,42.9],[-0.8,38.9],[3,39.7],[7.1,42.9],[8.4,41.2],[14.7,42.3],[16.8,39.3]];
// the towers from OSM (model frame): [x, z, height of the shaft, finial kind]
const PASSION = [[-14, 35.5, 107], [-7, 35.5, 112], [7, 35.5, 112], [14, 35.5, 107]];
const NATIVITY = [[-14, -34.5, 98], [-6, -34.5, 107], [9, -34.5, 107], [16, -34.5, 98]];
const EVANG = [[-10, -11.5], [11, -11.5], [11, 10.5], [-11, 10.5]];
const NW = 22.5, EAVE = 45;

export function build(M) {
  // ---- textures
  M.tex('spire', () => {
    // a bell tower's skin: honeycombed stone with the slotted openings of the spiral stairs (cut out) and the
    // lettering bands ("Sanctus") in relief
    // (Gaudí's towers: vertical ribs, the louvres of the spiral stairs as short slanted slats rising in a helix,
    // and the "Sanctus" lettering band winding up -- a lattice, not a grid of windows)
    const c = new Canvas(32, 64, NEW);
    const N = noise2(4);
    c.map((x, y, col) => scale(col, (0.86 + 0.2 * N(x / 3, y / 3)) * (x % 4 === 0 ? 0.78 : x % 4 === 2 ? 1.08 : 1)));
    c.map((x, y, col) => (((y + x * 0.5) % 32) < 3 ? scale(col, 1.16) : col));
    c.cut((x, y) => { const v = (y + Math.floor(x / 4) * 3) % 9; return x % 4 === 1 && v > 1 && v < 6; });
    c.fmt = 'ci4'; return c;
  });
  M.tex('spireS', () => {
    // the towers' lower shafts: fluted stone with long narrow louvre slits
    const c = new Canvas(16, 32, NEW); const N = noise2(6);
    c.map((x, y, col) => scale(col, (0.85 + 0.22 * N(x / 3, y / 3)) * (x % 4 === 0 ? 0.75 : x % 4 === 2 ? 1.1 : 1)));
    for (let x = 1; x < 16; x += 8) c.rect(x, 3, 1, 26, scale(DARK, 0.6));
    c.fmt = 'ci4'; return c;
  });
  M.tex('mosaic', () => {
    // the Venetian glass finials: red, yellow and white trencadís
    const c = new Canvas(16, 16, RED);
    c.map((x, y) => { const k = (Math.floor(x / 4) + Math.floor(y / 4) * 3) % 4; return [RED, YEL, WHT, RED][k]; });
    c.map((x, y, col) => ((x % 4 === 0 || y % 4 === 0) ? scale(col, 0.7) : col));
    c.fmt = 'ci4'; return c;
  });
  M.tex('nativity', () => {
    // the Nativity facade: dripping, organic sculpture in old dark stone, three portals, the green cypress
    const c = new Canvas(64, 64, OLD);
    const N = noise2(8), r = rng(3);
    c.map((x, y, col) => scale(col, 0.7 + 0.5 * N(x / 3, y / 2.5)));
    for (const [x0, x1, top] of [[4, 18, 30], [24, 40, 24], [46, 60, 30]]) { c.arch(x0, x1, 64, top + 8, scale(DARK, 0.7), true); c.arch(x0 + 3, x1 - 3, 64, top + 14, hex('#2a231c'), true); }
    for (let k = 0; k < 60; k++) { const x = r() * 64, y = r() * 40; c.line(x, y, x + (r() - 0.5), y + 3 + r() * 6, 1, scale(OLD, 1.2)); }
    c.poly([[32, 0], [27, 18], [37, 18]], hex('#3f7a46')); c.ellipse(32, 12, 4, 7, hex('#3f7a46'));
    c.fmt = 'ci8'; return c;
  });
  M.tex('passion', () => {
    // the Passion facade: smooth pale stone, slanted bone-like columns under the portico, angular sculptures
    const c = new Canvas(64, 64, NEW);
    c.rect(0, 0, 64, 20, scale(NEW, 0.95));
    for (let k = 0; k < 7; k++) { const x = 4 + k * 9.5; c.poly([[x, 64], [x + 3, 64], [x + 6, 24], [x + 4, 22]], scale(NEW, 1.08)); c.poly([[x + 3, 64], [x + 4, 64], [x + 6.5, 25], [x + 6, 24]], scale(DARK, 1.0)); }
    c.rect(0, 22, 64, 3, scale(NEW, 0.8));
    for (let k = 0; k < 6; k++) { c.rect(6 + k * 10, 6, 3, 12, scale(DARK, 1.2)); c.rect(5 + k * 10, 6, 5, 3, scale(DARK, 1.2)); }
    c.rect(0, 30, 64, 34, scale(c.get(0, 30), 1)); void 0;
    c.cut(() => false);
    c.map((x, y, col) => (y > 26 && !((x + 0) % 9.5 < 6) ? scale(col, 0.55) : col));
    c.fmt = 'ci8'; return c;
  });
  M.tex('wall', () => {
    // the nave's walls: tall windows with organic tracery, pinnacle buttresses, pale stone
    const c = new Canvas(32, 64, NEW);
    const N = noise2(9);
    c.map((x, y, col) => scale(col, 0.88 + 0.18 * N(x / 4, y / 4)));
    // (tall windows of dark stained glass: mullions, a rosette of small roundels at the head, stone pinnacles)
    c.arch(7, 25, 62, 14, scale(DARK, 0.85)); c.arch(9, 23, 60, 16, hex('#2c3340'));
    const r = rng(11), GL = [hex('#6a8f4e'), hex('#c98a32'), hex('#4c6f93'), hex('#a8453a')];
    for (let k = 0; k < 40; k++) { const x = 10 + r() * 12, y = 20 + r() * 38; c.rect(x, y, 1, 1, GL[k % 4]); }
    for (const x of [13, 19]) c.rect(x, 26, 1, 34, scale(NEW, 0.9));
    c.ring(16, 19, 3.2, 4.4, scale(NEW, 0.95)); for (const [dx, dy] of [[-4, 4], [4, 4]]) c.ring(16 + dx, 19 + dy, 1.4, 2.2, scale(NEW, 0.95));
    c.rect(15, 17, 2, 2, GL[1]);
    c.poly([[0, 64], [3, 64], [2, 4], [1, 4]], scale(NEW, 1.08)); c.poly([[29, 64], [32, 64], [31, 4], [30, 4]], scale(NEW, 1.08));
    c.fmt = 'ci4'; return c;
  });
  M.tex('roofT', () => {
    // the vaults' roofs: ribbed stone slabs with drip lines (the roofs read as flat grey planes from above)
    const c = new Canvas(16, 16, hex('#a8977c'));
    c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.72) : x % 4 === 1 ? scale(col, 1.1) : scale(col, 0.95 + (y % 8 === 0 ? -0.1 : 0))));
    c.fmt = 'ci4'; return c;
  });
  const roofM = M.mat('roofT', { tex: 'roofT', texM: [2.5, 2.5] });
  const spireM = M.mat('spire', { tex: 'spire', texM: [6, 12], layer: 'alpha', cull: false });
  const spireS = M.mat('spireS', { tex: 'spireS', texM: [5, 8] });
  const mosaic = M.mat('mosaic', { tex: 'mosaic', texM: [1.5, 1.5] });
  const nativity = M.mat('nativity', { tex: 'nativity', texM: [36, 38], cms: 2, cmt: 2 });
  const passion = M.mat('passion', { tex: 'passion', texM: [36, 38], cms: 2, cmt: 2 });
  const wall = M.mat('wall', { tex: 'wall', texM: [7.5, EAVE] , cmt: 2 });
  const stone = M.mat('stone', { color: NEW });
  const old = M.mat('old', { color: OLD });
  const white = M.mat('white', { color: WHT });
  const glass = M.mat('glass', { color: hex('#dfe8f0'), emissive: 1 });
  const red = M.mat('red', { color: RED });
  const yellow = M.mat('yellow', { color: YEL });
  const CELL = M.near ? 15 : 0;
  const Q = (mat, a, b, c, d, uv) => (CELL ? quadN(M, mat, a, b, c, d, { uv, cell: CELL }) : M.quad(mat, a, b, c, d, { uv }));

  // a ball (octahedron: 8 triangles) -- the pinnacles' white Hosanna balls
  const ball = (mat, r, x, y, z) => {
    const P = [[x + r, y, z], [x, y, z + r], [x - r, y, z], [x, y, z - r]], T = [x, y + r, z], B = [x, y - r, z];
    for (let k = 0; k < 4; k++) { const a = P[k], b = P[(k + 1) % 4]; M.tri(mat, { p: b }, { p: a }, { p: T }, {}); M.tri(mat, { p: a }, { p: b }, { p: B }, {}); }
  };
  // a Gaudí bell tower: a spindle (paraboloid) of height h, radius r at the base, perforated above 40 %, and
  // its mosaic finial (a mitre-like stack: ring, ball, cross)
  // (finial false: the shaft runs to the top -- the Evangelists' and Mary's towers carry their own crown, which sat
  // floating over an apostle's mosaic finial before)
  const bellTower = (x, z, h, r, mat = stone, { finial = true } = {}) => M.with(() => {
    M.translate(x, 0, z);
    const segs = M.near ? 8 : M.mid ? 6 : 4;
    // (the shaft tapers all the way like a parabolic arch turned round: r (1 - 0.9 t)^0.75)
    const P = (t) => [r * Math.pow(1 - 0.9 * t, 0.75), t * h * (finial ? 0.8 : 1)];
    const ts = M.near ? [0, 0.25, 0.45, 0.62, 0.76, 0.87, 0.95, 1] : M.mid ? [0, 0.45, 0.8, 1] : [0, 0.6, 1];
    const prof = ts.map(P); prof[prof.length - 1][0] = r * 0.12;
    const lower = prof.filter((p) => p[1] <= h * 0.36), upper = prof.filter((p) => p[1] >= h * 0.36 - 1e-6);
    lathe(M, mat === stone ? spireS : mat, [[r * 1.05, -2], ...lower, [P(0.45)[0], h * 0.36]], { segs, uvU: 2 * Math.PI * r });
    lathe(M, M.far ? spireS : spireM, [[P(0.45)[0], h * 0.36], ...upper.filter((p) => p[1] > h * 0.36)], { segs, uvU: 2 * Math.PI * r });
    // the pinnacle (a fifth of the tower): a mosaic stem swelling into the bishop's mitre, a crown of white
    // balls, the crossed arms with their balls and the top cross -- red, yellow and white trencadís
    if (!finial) { M.colPrism(ngon(8, r * 0.95, 22.5), -2, h * 0.5, { topKind: 'roof' }); return; }
    const y0 = h * 0.8, H = h * 0.2, rr = r * 0.1 + 1.2;
    lathe(M, mosaic, M.far ? [[rr, y0], [rr * 1.9, y0 + H * 0.5], [0.01, y0 + H * 0.85]] : [[rr, y0], [rr * 1.25, y0 + H * 0.2], [rr * 2, y0 + H * 0.45], [rr * 1.6, y0 + H * 0.62], [rr * 0.7, y0 + H * 0.7], [0.01, y0 + H * 0.82]], { segs: M.near ? 6 : 4, a0: 45 });
    if (!M.far) {
      for (const a of [0, 90]) M.with(() => { M.rotateY(a); box(M, M.near ? mosaic : red, -rr * 2.4, y0 + H * 0.4, -0.35, rr * 2.4, y0 + H * 0.5, 0.35, { skip: { top: !M.near, bottom: true } }); });
      if (M.near) {
        for (let k = 0; k < 4; k++) { const a = (k + 0.5) * Math.PI / 2; ball(white, rr * 0.45, Math.cos(a) * rr * 1.5, y0 + H * 0.66, Math.sin(a) * rr * 1.5); }
        for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ball(white, rr * 0.5, dx * rr * 2.6, y0 + H * 0.45, dz * rr * 2.6);
        for (const a of [0, 90]) M.with(() => { M.rotateY(a); box(M, white, -rr * 0.8, y0 + H * 0.93, -0.2, rr * 0.8, y0 + H * 0.96, 0.2, { skip: { bottom: true } }); });
      }
      ball(yellow, rr * 0.6, 0, y0 + H * 0.86, 0);
      box(M, white, -0.2, y0 + H * 0.88, -0.2, 0.2, y0 + H, 0.2, { skip: { bottom: true } });
    }
    M.colPrism(ngon(8, r * 0.95, 22.5), -2, h * 0.5, { topKind: 'roof' });
  });

  // ---- the body: nave and aisles (x -40 .. 52), the transept (z -30 .. 31), walls to 45 m, the roofs
  const NX0 = -38, NX1 = 52;
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    for (const [x0, x1] of [[NX0, -14], [17, NX1]]) Q(wall, [x0, -2, NW], [x1, -2, NW], [x1, EAVE - 15, NW], [x0, EAVE - 15, NW], [[0, 32], [x1 - x0, 32], [x1 - x0, 0], [0, 0]]);
    for (const [x0, x1] of [[NX0, -14], [17, NX1]]) { M.quad(roofM, [x0, EAVE - 15, NW], [x1, EAVE - 15, NW], [x1, EAVE + 2, 9], [x0, EAVE + 2, 9]); Q(wall, [x0, EAVE + 2, 9], [x1, EAVE + 2, 9], [x1, EAVE + 14, 9], [x0, EAVE + 14, 9], [[0, 12], [x1 - x0, 12], [x1 - x0, 0], [0, 0]]); M.quad(roofM, [x0, EAVE + 14, 9], [x1, EAVE + 14, 9], [x1, EAVE + 24, 0], [x0, EAVE + 24, 0]); }
    // (the clerestory roof's ridge: a row of small stone pinnacles with white tips -- the long roof planes read as
    // bare slanted slabs from above without them)
    if (!M.far && s > 0) for (let x = NX0 + 5; x < NX1 - 2; x += 6) { if (x > -18 && x < 20) continue; M.with(() => { M.translate(x, EAVE + 24, 0); prism(M, stone, M.near ? 6 : 4, 0.9, -0.5, 4.5, { r1: 0.15 }); ball(white, 0.5, 0, 4.9, 0); }); }
    if (!M.far) for (let x = NX0 + 4; x < NX1 - 2; x += 8) { if (x > -18 && x < 20) continue; M.with(() => { M.translate(x, EAVE + 2, 10.5); prism(M, stone, 4, 0.8, -0.5, 3.5, { r1: 0.12, a0: 45 }); }); }
    // pinnacles ("fruit baskets") along the aisle eaves
    if (!M.far) for (let x = NX0 + 4; x < NX1; x += 7.5) { if (x > -16 && x < 19) continue; M.with(() => { M.translate(x, 0, NW + 0.3); prism(M, stone, 6, 1.0, EAVE - 15, EAVE - 8, { a0: 30 }); ball(M.near ? mosaic : stone, 1.3, 0, EAVE - 6.6, 0); }); }
  });
  M.colBox(NX0, -2, -NW, NX1, EAVE - 15, NW, { topKind: 'roof' });
  // the transept arms with the facades (Nativity at -z, Passion at +z)
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    const Z = 31;
    // (the transept's side walls run in to the clerestory, z 9: from above, the roof's eaves met nothing over the aisle)
    Q(wall, [-17, -2, 9], [-17, -2, Z], [-17, EAVE, Z], [-17, EAVE, 9], [[0, 47], [22, 47], [22, 0], [0, 0]]);
    Q(wall, [19, -2, Z], [19, -2, 9], [19, EAVE, 9], [19, EAVE, Z], [[0, 47], [22, 47], [22, 0], [0, 0]]);
    M.quad(s > 0 ? passion : nativity, [-18, -2, Z + 0.3], [20, -2, Z + 0.3], [20, 38, Z + 0.3], [-18, 38, Z + 0.3], { uv: [[0, 38], [36, 38], [36, 0], [0, 0]] });
    M.tri(stone, { p: [-17, EAVE, Z] }, { p: [19, EAVE, Z] }, { p: [1, EAVE + 24, Z] }, {});
    M.quad(roofM, [-17, EAVE, 9], [-17, EAVE, Z], [1, EAVE + 24, Z], [1, EAVE + 24, 9]);
    M.quad(roofM, [19, EAVE, Z], [19, EAVE, 9], [1, EAVE + 24, 9], [1, EAVE + 24, Z]);
    M.colBox(-17, -2, NW, 19, EAVE, Z, { topKind: 'roof' });
  });
  // the facades' sculpture in the round (built on the +z side, mirrored for the Nativity at -z)
  const gable = (mat, x0, x1, y0, ay, zf, zb) => {
    const ax = (x0 + x1) / 2;
    M.tri(mat, { p: [x0, y0, zf] }, { p: [x1, y0, zf] }, { p: [ax, ay, zf] }, {});
    M.quad(mat, [x0, y0, zf], [ax, ay, zf], [ax, ay, zb], [x0, y0, zb]);
    M.quad(mat, [x1, y0, zf], [x1, y0, zb], [ax, ay, zb], [ax, ay, zf]);
  };
  M.with(() => {
    // Nativity: the three portals of Faith, Charity and Hope under steep, dripping peaks, the cypress of life
    // (green, with white doves) crowning the Charity portal between the bell towers
    M.mirrorZ();
    const Z = 31.3;
    for (const [x0, x1, ay] of [[-17.5, -5, 54], [-5, 7, 64], [7, 19.5, 54]]) gable(old, x0, x1, 30, ay, Z + 2.2, Z);
    if (!M.far) {
      M.with(() => { M.translate(1, 0, Z + 1.6); prism(M, M.mat('cypress', { color: hex('#3c6e43') }), 8, 2.6, 58, 60, { r1: 2.8 }); spire(M, M.mat('cypress', { color: hex('#3c6e43') }), 8, 2.8, 60, 16, {}); orb(M, white, 0.9, 76.5, { segs: 4 }); });
      for (const x of [-11.2, 13.2]) M.with(() => { M.translate(x, 0, Z + 1.6); spire(M, old, 6, 1.4, 53, 6, { a0: 30 }); });
    }
  });
  M.with(() => {
    // Passion: the portico of six slanted bone-like columns under a heavy lintel, the frieze of eighteen bone
    // columns above it and the Christ's cross between the bell towers
    const Z = 31.3;
    box(M, stone, -16, 26, Z, 18, 30, Z + 9);
    for (let k = 0; k < 6; k++) {
      const x = -13 + k * 5.8, lean = (k < 3 ? -1 : 1) * 1.6;
      beam(M, stone, [x + lean, -2, Z + 6.8], [x, 26.2, Z + 7.6], M.near ? 1.4 : 1.6, M.near ? 0.9 : 1.6);
    }
    if (!M.far) for (let k = 0; k < 18; k++) M.with(() => { M.translate(-15 + k * 1.85, 0, Z + 0.8); prism(M, stone, M.near ? 6 : 4, 0.6, 38, 47 + (k % 3 === 1 ? 2 : 0), { r1: 0.45 }); });
    box(M, stone, -16, 37, Z, 18, 38.2, Z + 2);
    if (!M.far) { box(M, white, 0.4, 47, Z + 0.6, 1.6, 60, Z + 1.8); box(M, white, -3, 55, Z + 0.6, 5, 56.2, Z + 1.8); }
  });
  for (const t of PASSION) bellTower(t[0], t[1], t[2], 3.6);
  for (const t of NATIVITY) bellTower(t[0], t[1], t[2], 3.6, old);
  // the Glory front (+x): the unfinished facade, plain new stone
  Q(wall, [NX1, -2, NW], [NX1, -2, -NW], [NX1, EAVE, -NW], [NX1, EAVE, NW], [[0, 47], [45, 47], [45, 0], [0, 0]]);
  M.tri(stone, { p: [NX1, EAVE, NW] }, { p: [NX1, EAVE, -NW] }, { p: [NX1, EAVE + 24, 0] }, { flip: true });
  // the apse (-x): half of a 14-gon with the seven chapels' pinnacles
  {
    const ap = []; for (let k = 0; k <= 7; k++) { const a = Math.PI / 2 + (k * Math.PI) / 7; ap.push([NX0 + Math.cos(a) * NW, Math.sin(a) * NW]); }
    for (let k = 0; k < 7; k++) {
      const p = ap[k], q = ap[k + 1];
      M.quad(wall, [p[0], -2, p[1]], [q[0], -2, q[1]], [q[0], EAVE - 10, q[1]], [p[0], EAVE - 10, p[1]], { uv: [[0, 37], [10, 37], [10, 0], [0, 0]], flip: true });
      M.tri(stone, { p: [p[0], EAVE - 10, p[1]] }, { p: [q[0], EAVE - 10, q[1]] }, { p: [NX0, EAVE + 20, 0] });
      if (!M.far) M.with(() => { M.translate(p[0], 0, p[1]); prism(M, old, 6, 1.4, EAVE - 12, EAVE - 2, { a0: 30 }); spire(M, old, 6, 1.4, EAVE - 2, 8, { a0: 30 }); ball(mosaic, 0.8, 0, EAVE + 6.4, 0); });
    }
    M.colPrism(ap.concat([[NX0 + 1, -NW]]).reverse(), -2, EAVE - 10, { topKind: 'roof' });
  }

  // ---- the central towers: the Evangelists (135 m), Mary (138 m, the star), Jesus Christ (172.5 m, the cross)
  // (the shafts run up to their crowns: the white orb on its stem, the yellow point; Mary's star on its stem)
  for (const [x, z] of EVANG) bellTower(x, z, 129.6, 5.2, stone, { finial: false });
  if (!M.far) for (const [x, z] of EVANG) M.with(() => { M.translate(x, 0, z); orb(M, white, 1.6, 131, { segs: M.near ? 6 : 5 }); prism(M, yellow, 4, 0.2, 132.5, 135, { a0: 45 }); });
  bellTower(-23, -0.5, 128, 8, stone, { finial: false });
  M.with(() => { M.translate(-23, 0, -0.5); prism(M, white, 6, 0.6, 127, 131.5, {}); });
  M.with(() => {
    // Mary's twelve-pointed glass star
    M.translate(-23, 131.5, -0.5);
    for (const rot of [0, 60, 120]) M.with(() => { M.rotateY(rot); for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6, b = ((k + 1) * Math.PI) / 6, am = (a + b) / 2; M.tri(glass, { p: [0, 0, 0] }, { p: [Math.cos(a) * 1.6, Math.sin(a) * 1.6, 0] }, { p: [Math.cos(am) * 4.2, Math.sin(am) * 4.2, 0] }); M.tri(glass, { p: [0, 0, 0] }, { p: [Math.cos(am) * 4.2, Math.sin(am) * 4.2, 0] }, { p: [Math.cos(b) * 1.6, Math.sin(b) * 1.6, 0] }); } });
  });
  M.with(() => {
    // Jesus: the stepped base (60 / 80 / 100 m), the tall perforated spindle, the four-armed white cross
    const segs = M.near ? 12 : M.mid ? 8 : 6;
    lathe(M, stone, [[11.5, EAVE + 15], [11.2, 80], [10.8, 100]], { segs });
    lathe(M, M.far ? stone : spireM, (M.near ? [[10.8, 100], [10, 110], [9.5, 120], [9, 130], [7.5, 140], [6, 150], [4.5, 160]] : [[10.8, 100], [9, 130], [4.5, 160]]), { segs, uvU: 60 });
    lathe(M, white, [[4.5, 160], [3.2, 163], [0.01, 164]], { segs });
    for (const a of [0, 90]) M.with(() => { M.rotateY(a); box(M, white, -0.9, 163, -0.9, 0.9, 172.5, 0.9); box(M, white, -4, 167.2, -0.9, 4, 169, 0.9); });
    M.colPrism(ngon(12, 11.5, 0), EAVE + 15, 100, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(OSM);
  M.proxy(rect(NX0 - NW, -NW, NX1, NW), EAVE); M.proxy(ngon(12, 11.5, 0), 100);
  M.spot('view', [-30, 1.7, -110]);
  void polyFill; void band; void cylinder; void red; void mix;
}
