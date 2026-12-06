// Angkor Wat, Siem Reap (12th century, Suryavarman II): the temple-mountain. Three concentric rectangular galleries,
// each level higher than the last: the outer (first) gallery with its colonnade and bas-relief walls on a 4 m
// plinth, extended to the west; the second gallery on its 11 m platform; the third level (Bakan) rising steeply to
// 23 m, its square gallery and cross galleries crowned by the quincunx of five lotus-bud towers (the central one 65
// m, the corner ones 45 m), pine-cone outlines of receding tiers. Grey-ochre sandstone, dark lichen, corbelled
// stone roofs. The temple faces west (the model's -x). Levels, galleries and tower tiers from the OSM
// building:parts (relation 1535019 / 12094941 / 1648455 and the towers' parts, heights 4 / 11 / 23 / 43 / 62 m).
import { box, prism, lathe, polyFill, extrude, stairs, rect, ngon } from '../lib/shapes.mjs';
import { prang } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, noise2, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'angkor_wat', name: 'Angkor Wat', wikidata: 'Q43473',
  lat: 13.412448, lon: 103.866935, bearing: 0, heightM: 65,
  osm: ['relation/1535019', 'relation/12094941', 'relation/1648455', 'way/888569856', 'way/886790465', 'way/886790466', 'way/886790467', 'way/886790468', 'way/886790457', 'way/886790458', 'way/886790459', 'way/886790460',
    'way/886790453', 'way/886790454', 'way/886790455', 'way/886790456', 'way/886790451', 'way/886790452', 'way/888649880', 'way/888649879', 'way/886790447', 'way/886790446', 'way/886790445', 'way/886790444'],
  refRadius: 150,
  lodM: { near: 70, mid: 180, far: 400 },
  budget: { near: 5000, mid: 2600, far: 900 },
  aoDist: 12,
  maxEdge: { near: 24, mid: 60 },
  fit: { maxShiftM: 4, maxTurnDeg: 4 },
};

const SAND = hex('#8c8170'), SAND_L = hex('#b2a68f'), LICHEN = hex('#4f4a40'), LATERITE = hex('#8a5a3c');
const L1 = { x0: -119, x1: 90, z0: -89.7, z1: 87.3, w: 6, f: 4, r: 10 };     // the first gallery: floor 4, roof 10
const L2 = { x0: -67.4, x1: 52.4, z0: -52.6, z1: 48.3, w: 5, f: 11, r: 17, px0: -74, px1: 53.5, pz0: -52, pz1: 48.8 };
const L3 = { x0: -27.8, x1: 26.6, z0: -28.5, z1: 26.9, w: 4.6, f: 23, r: 29.5, px: 36.6, pz: 37.5 };
const CORNERS = [[24.4, 23.8], [24.4, -25.9], [-25.4, -26.1], [-25.8, 24.5]];
const OSM = [[-127.6,-4.4],[-127.8,1.2],[-122.8,1.2],[-122.8,5.6],[-117.9,5.7],[-118.1,16.2],[-123.6,18.9],[-127.5,18.8],[-127.6,25.1],[-121,26.4],[-118.4,29.5],[-118.9,74.7],[-123.2,76.9],[-127.4,76.9],[-127.5,83.4],[-119.6,85.9],[-117.2,89.8],[-117.3,94.1],[-111.1,94.1],[-108.6,86.1],[-5.7,87.4],[-4.7,100.5],[2.3,100.6],[3.8,87.6],[80.8,88.6],[83.5,93.1],[83.4,97],[89.5,97],[92,89.1],[96.3,86.8],[100.2,86.9],[100.3,80.4],[92.1,77.8],[91.9,31.4],[96.8,28.3],[100.6,28.4],[100.7,21.7],[93.8,20.9],[92.7,7.5],[106.1,5.5],[106.2,-2.6],[92.9,-5.3],[93,-16.7],[101.3,-19.3],[101.4,-25.8],[94.6,-29],[92.7,-29],[92.4,-78.4],[97.1,-80.6],[101.2,-80.6],[101.3,-87.2],[93.3,-89.6],[91.1,-93.5],[91.2,-97.7],[84.9,-97.8],[81.9,-89.5],[5.8,-90.5],[4.7,-108.6],[-3.1,-108.6],[-5,-90.7],[-107.5,-92.1],[-108.6,-96.8],[-116,-100.7],[-118.3,-92.7],[-126.6,-90.6],[-126.7,-83.9],[-122.4,-83.8],[-118.4,-81.6],[-118.3,-33.2],[-120.6,-30.1],[-126.7,-29.2],[-126.8,-23],[-118.3,-20.1],[-118.4,-9.1],[-122.8,-4.3]]; // (OSM relation 1535019, simplified)

export function build(M) {
  // ---- textures: weathered sandstone blocks with lichen, the colonnade, the bas-relief wall, the stone tiles,
  // the tower tiers with their antefixes
  const N = noise2(7);
  const stoneTex = (w, h, seed) => () => { const c = new Canvas(w, h, SAND); c.ashlar(6, 12, 0.84, { seed, vary: 0.09 }); c.map((x, y, col) => mix(col, LICHEN, Math.max(0, N(x / 6 + seed, y / 5) - 0.55) * 1.4)); c.fmt = 'ci4'; return c; };
  M.tex('stone', stoneTex(32, 32, 2));
  M.tex('colonnade', () => {
    // square pillars with lotus capitals before the dark gallery, the lintel band above (one bay 3 m)
    const c = new Canvas(16, 32, SAND);
    c.rect(4, 8, 12, 22, hex('#2b2924'));
    c.rect(0, 0, 16, 6, SAND_L).rect(0, 6, 16, 2, scale(SAND, 0.75)).rect(0, 30, 16, 2, scale(SAND, 0.85));
    c.rect(0, 8, 4, 22, SAND).rect(0, 8, 4, 2, SAND_L);
    c.map((x, y, col) => mix(col, LICHEN, Math.max(0, N(x / 5, y / 7) - 0.6) * 1.3));
    c.fmt = 'ci4'; return c;
  });
  M.tex('relief', () => { const c = new Canvas(32, 16, SAND); const r = rng(3); for (let i = 0; i < 10; i++) { const x = r() * 32, y = 3 + r() * 9; c.ellipse(x, y, 1, 1.2, scale(SAND, 0.7)); c.line(x, y + 1, x + (r() - 0.5) * 3, y + 4, 0.9, scale(SAND, 0.75)); } c.rect(0, 0, 32, 2, SAND_L).rect(0, 14, 32, 2, scale(SAND, 0.8)); c.fmt = 'ci4'; return c; });
  M.tex('tiles', () => { const c = new Canvas(16, 16, scale(SAND, 0.9)); c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.78) : y % 8 === 0 ? scale(col, 0.85) : null)); c.map((x, y, col) => mix(col, LICHEN, Math.max(0, N(x / 4 + 3, y / 4) - 0.5) * 1.6)); c.fmt = 'ci4'; return c; });
  M.tex('tower', () => {
    // a tier band: a cornice line and a row of leaf-shaped antefixes (light) against the shadow (one tier = 16 px)
    const c = new Canvas(16, 16, SAND);
    c.rect(0, 12, 16, 4, scale(SAND, 0.8));
    for (let k = 0; k < 4; k++) c.poly([[k * 4 + 0.5, 11], [k * 4 + 2, 3], [k * 4 + 3.5, 11]], SAND_L);
    c.map((x, y, col) => mix(col, LICHEN, Math.max(0, N(x / 4, y / 4 + 9) - 0.55) * 1.2));
    c.fmt = 'ci4'; return c;
  });
  M.tex('steps', () => { const c = new Canvas(16, 16, SAND_L); c.map((x, y, col) => (y % 4 === 3 ? scale(SAND, 0.62) : y % 4 === 0 ? scale(SAND_L, 1.06) : null)); c.fmt = 'ci4'; return c; });
  const stone = M.mat('stone', { tex: 'stone', texM: [4, 4] });
  const stepsM = M.mat('steps', { tex: 'steps', texM: [2, 1.36] });
  // a flight as one textured slope (the steps painted: 0.34 m each), its cheeks, and (walk: true) a collision ramp;
  // from (x, z) at y0 rising to y1 along +z over `run`, width w
  const flight = (x, z, w, run, y0, y1, { walk = true, cheek = stone } = {}) => {
    const L = Math.hypot(run, y1 - y0);
    M.quad(stepsM, [x + w / 2, y0, z], [x - w / 2, y0, z], [x - w / 2, y1, z + run], [x + w / 2, y1, z + run], { uv: [[w, L], [0, L], [0, 0], [w, 0]], flip: true });
    if (cheek && !M.far) for (const s of [-1, 1]) { const xx = x + (s * w) / 2; const q = [[xx, y0 - 0.5, z], [xx, y0 - 0.5, z + run], [xx, y1 + 0.6, z + run], [xx, y0 + 0.6, z]]; if (s > 0) M.quad(cheek, q[1], q[0], q[3], q[2]); else M.quad(cheek, q[0], q[1], q[2], q[3]); }
    if (walk) M.colQuad('stair', [x - w / 2, y0, z], [x - w / 2, y1, z + run], [x + w / 2, y1, z + run], [x + w / 2, y0, z]);
  };
  const colon = M.mat('colonnade', { tex: 'colonnade', texM: [3, 6], cmt: 2 });
  const relief = M.mat('relief', { tex: 'relief', texM: [6, 3], cmt: 2 });
  const tiles = M.mat('tiles', { tex: 'tiles', texM: [2.4, 2.4] });
  const towerM = M.mat('tower', { tex: 'tower', texM: [2.5, 2.2] });
  const dark = M.mat('dark', { color: hex('#2b2924') });

  // a gallery round a rectangle: the ring of walls (colonnade outside, relief inside), the corbelled vault roof
  // (a pointed half-barrel of 3 facets each side), corner pavilions with a stepped roof, axis gopuras
  const gallery = (G, vaultH, { gopura = true } = {}) => {
    const { x0, x1, z0, z1, w, f, r } = G;
    const outer = rect(x0, z0, x1, z1), inner = rect(x0 + w, z0 + w, x1 - w, z1 - w);
    extrude(M, colon, outer, f, r, {});
    extrude(M, relief, inner.slice().reverse(), f, r, {});
    // the vault roofs along the four sides: two sloping faces per side meeting at the ridge (concave profile)
    const sides = [[[x0, z1], [x1, z1], [0, -1]], [[x1, z1], [x1, z0], [-1, 0]], [[x1, z0], [x0, z0], [0, 1]], [[x0, z0], [x0, z1], [1, 0]]];
    for (const [a, b, inw] of sides) {
      const mid = w / 2, ridge = r + vaultH;
      const A = (p, d, y) => [p[0] + inw[0] * d, y, p[1] + inw[1] * d];
      const steps = M.near ? [[0, r], [mid * 0.55, r + vaultH * 0.7], [mid, ridge]] : [[0, r], [mid, ridge]];
      for (let k = 0; k + 1 < steps.length; k++) {
        const [d0, y0] = steps[k], [d1, y1] = steps[k + 1];
        // (the outer slope, then the inner one mirrored about the ridge)
        M.quad(tiles, A(a, d0, y0), A(b, d0, y0), A(b, d1, y1), A(a, d1, y1));
        M.quad(tiles, A(b, w - d0, y0), A(a, w - d0, y0), A(a, w - d1, y1), A(b, w - d1, y1));
      }
    }
    // the corner pavilions: a stepped pyramid on a cross-shaped base
    for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) M.with(() => {
      M.translate(cx + (cx === x0 ? w / 2 : -w / 2), 0, cz + (cz === z0 ? w / 2 : -w / 2));
      box(M, stone, -w * 0.8, f, -w * 0.8, w * 0.8, r + 0.5, w * 0.8, { skip: { bottom: true } });
      prism(M, tiles, 4, w * 0.95 * Math.SQRT2, r + 0.5, r + vaultH + 2.2, { a0: 45, r1: w * 0.25 * Math.SQRT2 });
    });
    if (gopura && !M.far) for (const [gx, gz, along] of [[x0, 0, 'z'], [x1, 0, 'z'], [(x0 + x1) / 2, z0, 'x'], [(x0 + x1) / 2, z1, 'x']]) M.with(() => {
      M.translate(gx + (gx === x0 ? w / 2 : gx === x1 ? -w / 2 : 0), 0, gz + (gz === z0 ? w / 2 : gz === z1 ? -w / 2 : 0));
      if (along === 'x') M.rotateY(90);
      // (a raised cross block with a stepped roof over the entrance)
      box(M, stone, -w * 0.9, f, -w * 1.6, w * 0.9, r + 1.2, w * 1.6, { skip: { bottom: true } });
      M.quad(dark, [-w * 0.92, f, -1.4], [-w * 0.92, f, 1.4], [-w * 0.92, f + 4, 1.4], [-w * 0.92, f + 4, -1.4]);
      prism(M, tiles, 4, w * 1.3, r + 1.2, r + vaultH + 3.4, { a0: 45, r1: w * 0.3 });
    });
  };

  // ---- the first level: a 4 m plinth under the first gallery, the courtyard at 1 m inside, the gallery itself
  const L1o = rect(L1.x0 - 2, L1.z0 - 2, L1.x1 + 2, L1.z1 + 2), L1i = rect(L1.x0 + L1.w, L1.z0 + L1.w, L1.x1 - L1.w, L1.z1 - L1.w);
  extrude(M, stone, L1o, -1.5, L1.f);
  polyFill(M, stone, L1o, L1.f, { holes: [L1i.slice().reverse()] });
  // (the courtyard in a grid of pieces: vertices inside it for the light / AO, also in the far tier)
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const a = L1i[0][0] + ((L1i[2][0] - L1i[0][0]) * i) / 4, b = L1i[0][0] + ((L1i[2][0] - L1i[0][0]) * (i + 1)) / 4, c = L1i[0][1] + ((L1i[1][1] - L1i[0][1]) * j) / 3, d = L1i[0][1] + ((L1i[1][1] - L1i[0][1]) * (j + 1)) / 3; polyFill(M, stone, rect(a, c, b, d), 1.0); }
  extrude(M, stone, L1i.slice().reverse(), 1.0, L1.f);
  gallery(L1, 2.6);
  M.colPrism(L1o, -1.5, L1.f, { topKind: 'floor', top: false });
  M.colFloor(L1i, 1.0, 'floor');
  for (const [a, b] of [[[L1.x0, L1.z0], [L1.x1, L1.z0]], [[L1.x0, L1.z1], [L1.x1, L1.z1]]]) M.colBox(a[0], L1.f, Math.min(a[1], b[1]) + (a[1] === L1.z0 ? 0 : -L1.w), b[0], L1.r, Math.min(a[1], b[1]) + (a[1] === L1.z0 ? L1.w : 0), { topKind: 'roof' });
  M.colBox(L1.x0, L1.f, L1.z0, L1.x0 + L1.w, L1.r, L1.z1, { topKind: 'roof' });
  M.colBox(L1.x1 - L1.w, L1.f, L1.z0, L1.x1, L1.r, L1.z1, { topKind: 'roof' });
  // the west entrance stair to the first level (and the gallery's west door: a gap in the collision)
  M.with(() => { M.translate(L1.x0 - 2, 0, 0); M.rotateY(-90); M.rotateY(180); flight(0, 0, 8, 7, -0.2, L1.f + 0.05); });

  // ---- the second level: the platform (1 -> 11 m), its gallery; the cruciform cloister before it (west)
  const P2 = rect(L2.px0, L2.pz0, L2.px1, L2.pz1);
  extrude(M, stone, P2, 1.0, L2.f, { top: stone });
  gallery({ ...L2, f: L2.f, r: L2.r }, 2.2);
  M.colPrism(P2, 1.0, L2.f, { topKind: 'floor' });
  M.colBox(L2.x0, L2.f, L2.z0, L2.x1, L2.r, L2.z0 + L2.w, { topKind: 'roof' }); M.colBox(L2.x0, L2.f, L2.z1 - L2.w, L2.x1, L2.r, L2.z1, { topKind: 'roof' });
  M.colBox(L2.x0, L2.f, L2.z0, L2.x0 + L2.w, L2.r, L2.z1, { topKind: 'roof' }); M.colBox(L2.x1 - L2.w, L2.f, L2.z0, L2.x1, L2.r, L2.z1, { topKind: 'roof' });
  if (!M.far) {
    // the cruciform cloister (Preah Poan): a cross of low galleries at 4 m
    for (const [a, b, c, d] of [[-105, -2.5, -74, 2.5], [-92, -28, -87, 26]]) { box(M, colon, a, 1, b, c, 6, d, { skip: { bottom: true, top: true } }); prism(M, tiles, 4, 1, 0, 0); M.quad(tiles, [a, 6, b], [a, 6, d], [c, 6, d], [c, 6, b], { flip: true }); }
  }
  M.with(() => { M.translate(L2.px0, 0, 0); M.rotateY(90); flight(0, -13.5, 7, 13.5, 1.0, L2.f + 0.05); });

  // ---- the third level (Bakan): the steep platform 11 -> 23 m with its stairs on the axes, the square gallery,
  // the cross galleries and the five towers
  const P3 = rect(-L3.px, -L3.pz, L3.px, L3.pz);
  extrude(M, stone, P3, L2.f, L3.f, { top: stone });
  M.colPrism(P3, L2.f, L3.f, { topKind: 'floor' });
  // the steep ceremonial stairs (70 degrees: visual; the walls collide), and the walkable modern stair on the east
  for (const [rot, len] of [[0, 1], [90, 1], [180, 1], [270, 1]]) M.with(() => {
    M.rotateY(rot);
    M.translate(0, 0, L3.pz);
    M.rotateY(180); flight(0, -4.4, 6, 4.4, L2.f, L3.f, { walk: false });
    void len;
  });
  // (the walkable modern wooden stair on the east face, 37 degrees)
  M.with(() => { M.translate(L3.px, 0, 9); M.rotateY(90); flight(0, -16, 3.2, 16, L2.f, L3.f + 0.05, { cheek: M.mat('wood', { color: hex('#6b4a32') }) }); });
  gallery(L3, 2.4, { gopura: true });
  M.colBox(L3.x0, L3.f, L3.z0, L3.x1, L3.r, L3.z0 + L3.w, { topKind: 'roof' }); M.colBox(L3.x0, L3.f, L3.z1 - L3.w, L3.x1, L3.r, L3.z1, { topKind: 'roof' });
  M.colBox(L3.x0, L3.f, L3.z0, L3.x0 + L3.w, L3.r, L3.z1, { topKind: 'roof' }); M.colBox(L3.x1 - L3.w, L3.f, L3.z0, L3.x1, L3.r, L3.z1, { topKind: 'roof' });
  // the cross galleries joining the central tower to the gallery's axes
  for (const [a, b, c, d] of [[L3.x0 + 2, -3.9, L3.x1 - 2, 3.9], [-3.9, L3.z0 + 2, 3.9, L3.z1 - 2]]) {
    box(M, colon, a, L3.f, b, c, L3.r, d, { skip: { bottom: true, top: true } });
    const along = c - a > d - b;
    if (along) { M.quad(tiles, [a, L3.r, d], [c, L3.r, d], [c, L3.r + 2.2, 0], [a, L3.r + 2.2, 0]); M.quad(tiles, [c, L3.r, b], [a, L3.r, b], [a, L3.r + 2.2, 0], [c, L3.r + 2.2, 0]); }
    else { M.quad(tiles, [c, L3.r, d], [c, L3.r, b], [0, L3.r + 2.2, b], [0, L3.r + 2.2, d]); M.quad(tiles, [a, L3.r, b], [a, L3.r, d], [0, L3.r + 2.2, d], [0, L3.r + 2.2, b]); }
  }
  // the five lotus-bud towers: the central sanctuary (with its four porches) to 65 m, the corner towers to 45 m
  M.with(() => {
    box(M, stone, -8.5, L3.f, -8.5, 8.5, L3.f + 6, 8.5, { skip: { bottom: true } });
    if (!M.far) for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); box(M, stone, -3.2, L3.f, 8.5, 3.2, L3.f + 7.5, 12, { skip: { bottom: true, n: true } }); M.quad(dark, [-1.5, L3.f, 12.02], [1.5, L3.f, 12.02], [1.5, L3.f + 4.5, 12.02], [-1.5, L3.f + 4.5, 12.02]); prism(M, tiles, 4, 4.4, L3.f + 7.5, L3.f + 10, { a0: 45, r1: 1.2 }); });
    prang(M, towerM, 9.4, L3.f + 6, 65 - L3.f - 6, { tiers: 10, segs: 12, base: 0.12, bud: 2.3 });
    M.colBox(-8.5, L3.f, -8.5, 8.5, L3.f + 6, 8.5, { topKind: 'roof' });
  });
  for (const [x, z] of CORNERS) M.with(() => {
    M.translate(x, 0, z);
    box(M, stone, -5.6, L3.f, -5.6, 5.6, L3.f + 4, 5.6, { skip: { bottom: true } });
    prang(M, towerM, 6.4, L3.f + 4, 45 - L3.f - 4, { tiers: 8, segs: 10, base: 0.14, bud: 2.3 });
    M.colBox(-5.6, L3.f, -5.6, 5.6, L3.f + 4, 5.6, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(L1o);
  M.proxy(L1o, L1.r, { roofed: false }); M.proxy(P2, L2.r, { roofed: false }); M.proxy(P3, L3.r);
  M.proxy(ngon(8, 9), 65);
  M.spot('star', [0, L3.f + 0.2, -20]);
  M.spot('coin', [-40, L2.f + 0.2, 0]);
  M.spot('view', [-190, 1.7, 0]);
  void lathe; void LATERITE; void SAND_L;
}
