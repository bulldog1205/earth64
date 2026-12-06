// The Grand Palace, Bangkok: its golden heart, Wat Phra Kaew (1782). On the upper terrace in a row from the west:
// Phra Si Rattana Chedi (the gold-tiled Sri Lankan bell chedi with its ringed spire, 40 m), Phra Mondop (the
// library: a cube of green-blue glass mosaic with gilded columns under a tall tiered spire) and Prasat Phra Thep
// Bidon (the cruciform pantheon: tiered orange-green roofs and the central prang); south of the terrace the
// ubosot of the Emerald Buddha (a long hall under three stepped tiers of orange-and-green roofs, gold gables,
// chofa horns, the gilded colonnade); the two golden chedis on their demons; the row of eight porcelain prangs
// (Phra Atthamaha Chedi) along the east. Model x = east (bearing -2.9). Positions from OSM (the named ways).
import { box, prism, lathe, polyFill, extrude, stairs, rect, ngon } from '../lib/shapes.mjs';
import { thaiRoof, prang, bellChedi, balustrade } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'grand_palace_bangkok', name: 'Grand Palace (Wat Phra Kaew)', wikidata: 'Q873769',
  lat: 13.751493, lon: 100.492687, bearing: -2.9, heightM: 40,
  osm: ['way/23482983', 'way/23482988', 'way/23482989', 'way/23482990', 'way/23482991', 'way/23482992', 'way/23482993', 'way/23482994', 'way/23482995', 'way/23482996', 'way/23482997', 'way/23482998', 'way/229771456', 'way/229771457'],
  refRadius: 150,
  lodM: { near: 60, mid: 150, far: 320 },
  budget: { near: 5000, mid: 2200, far: 900 },
  fit: { enabled: false }, // (the anchor and the positions come from the OSM ways; the terrace is not mapped)
};

const ORANGE = hex('#d4602a'), GREEN = hex('#2f7a4b'), EDGE = hex('#2e4d8c'), GOLD = hex('#d6a72c'), GOLD_D = hex('#9a7420');
const WHITE = hex('#f3efe4'), MOSAIC = hex('#2c62a8'), PAVE = hex('#c9c2b2');
const TER = { x0: -55, x1: 25, z0: -36, z1: 4, h: 2.6 }; // the upper terrace
const PRANGS = [[43.5, -65.5], [45.3, -45.9], [45.25, -27.9], [47.5, -8.6], [50.5, 8.6], [52.3, 26.6], [54.9, 40.7], [56.75, 59.25]];
const PRANG_C = ['#f1efe8', '#3f6fb0', '#d98fa2', '#4f9a6a', '#c4473b', '#8a6bb0', '#e0b04a', '#5fa9b8'].map(hex);

export function build(M) {
  // ---- textures
  M.tex('roof', () => {
    // glazed tiles: orange field, a green border band at the eave end (v near 1), blue edge line
    const c = new Canvas(16, 32, ORANGE);
    c.map((x, y) => { const base = y > 25 ? GREEN : y > 23 ? EDGE : ORANGE; return scale(base, x % 4 === 0 ? 0.82 : y % 4 === 0 ? 0.9 : 1.0); });
    c.fmt = 'ci4'; return c;
  });
  M.tex('gold', () => { const c = new Canvas(16, 16, GOLD); const r = rng(4); c.map((x, y, col) => { const v = r(); return v > 0.9 ? mix(col, hex('#fff2b0'), 0.6) : v < 0.15 ? scale(col, 0.8) : null; }); c.fmt = 'ci4'; return c; });
  M.tex('gable', () => {
    // a gilded gable with red ground and blue-glass mosaic (Vishnu on Garuda reduced to an emblem)
    const c = new Canvas(32, 16, hex('#9c2a22'));
    c.map((x, y, col) => ((x * 3 + y * 5) % 11 === 0 ? MOSAIC : (x + y) % 5 === 0 ? GOLD_D : null));
    c.ellipse(16, 10, 7, 5.5, GOLD); c.ellipse(16, 10, 2.5, 2.2, hex('#c43a2a'));
    for (let k = 0; k < 6; k++) c.line(16, 10, 16 + Math.cos(Math.PI * (0.1 + k * 0.16)) * 12, 10 - Math.sin(Math.PI * (0.1 + k * 0.16)) * 8, 0.8, GOLD);
    c.fmt = 'ci4'; return c;
  });
  M.tex('hallwall', () => {
    // the ubosot's walls: gilded columns, mosaic panels, a gold-framed window
    const c = new Canvas(16, 32, hex('#c9a64a'));
    c.rect(4, 4, 8, 22, MOSAIC); c.map((x, y, col) => (x > 4 && x < 12 && y > 4 && y < 26 && (x + y) % 3 === 0 ? GOLD : null));
    c.rect(0, 0, 3, 32, GOLD).rect(13, 0, 3, 32, GOLD).rect(6, 8, 4, 12, hex('#3a1e14'));
    c.rect(0, 28, 16, 4, WHITE);
    c.fmt = 'ci4'; return c;
  });
  M.tex('mosaic', () => { const c = new Canvas(16, 16, hex('#2f8a6a')); c.map((x, y) => ((x + 2 * y) % 5 === 0 ? GOLD : (x * y) % 7 === 1 ? MOSAIC : null)); c.rect(0, 0, 16, 2, GOLD); c.fmt = 'ci4'; return c; });
  M.tex('white', () => { const c = new Canvas(16, 16, WHITE); c.grain(0.03, 2, 3); c.rect(0, 14, 16, 2, scale(WHITE, 0.88)); c.fmt = 'ci4'; return c; });
  M.tex('pave', () => { const c = new Canvas(32, 32, PAVE); c.ashlar(8, 16, 0.9, { seed: 3, vary: 0.04 }); c.fmt = 'ci4'; return c; });
  M.tex('balus', () => { const c = new Canvas(32, 16, WHITE); c.cut((x, y) => y > 4 && y < 12 && (x % 8) > 2); c.rect(0, 0, 32, 3, scale(WHITE, 1.02)); c.fmt = 'ci4'; return c; });
  const roof = M.mat('roof', { tex: 'roof', texM: [3.2, 7], cmt: 2 });
  const gold = M.mat('gold', { tex: 'gold', texM: [3, 3] });
  const goldP = M.mat('goldP', { color: GOLD });
  const gable = M.mat('gable', { tex: 'gable', texM: [10, 5], cms: 2, cmt: 2 });
  const hallwall = M.mat('hallwall', { tex: 'hallwall', texM: [3.6, 7], cmt: 2 });
  const mosaic = M.mat('mosaic', { tex: 'mosaic', texM: [3, 3] });
  const white = M.mat('white', { tex: 'white', texM: [4, 4] });
  const pave = M.mat('pave', { tex: 'pave', texM: [4, 4] });
  const balus = M.mat('balus', { tex: 'balus', texM: [3, 1], layer: 'alpha', cull: false, cmt: 2 });
  const prangM = M.mat('prang', { color: [255, 255, 255] });
  const mats = { tile: roof, gable, gold: goldP };

  // ---- the upper terrace (2.6 m) with its balustrade and stairs at the west and east ends
  const ter = rect(TER.x0, TER.z0, TER.x1, TER.z1);
  extrude(M, white, ter, -1.2, TER.h);
  polyFill(M, pave, ter, TER.h);
  if (!M.far) balustrade(M, balus, ter, TER.h, 0.9);
  M.colPrism(ter, -1.2, TER.h, { topKind: 'floor' });
  for (const [x, rot] of [[TER.x0, 90], [TER.x1, -90]]) M.with(() => {
    M.translate(x, 0, -16); M.rotateY(rot);
    if (M.near) stairs(M, white, 0, -5.5, 6, 5.5, 0, TER.h, { sides: white });
    else M.quad(white, [-3, 0, -5.5], [-3, TER.h, 0], [3, TER.h, 0], [3, 0, -5.5]);
  });

  // ---- Phra Si Rattana Chedi (gold bell chedi, 40 m)
  M.with(() => { M.translate(-42.4, TER.h, -16); bellChedi(M, gold, 7.6, 0, 40 - TER.h, { segs: 16 }); M.colPrism(ngon(8, 9.5), 0, 4, { topKind: 'roof' }); });
  // ---- Phra Mondop: the mosaic cube with gilded corner columns, its tiered spire
  M.with(() => {
    M.translate(-21.35, TER.h, -14.8);
    box(M, white, -7.4, 0, -7.4, 7.4, 1.2, 7.4, { skip: { bottom: true } });
    box(M, mosaic, -6.4, 1.2, -6.4, 6.4, 10.5, 6.4, { skip: { bottom: true, top: true } });
    if (!M.far) for (const [x, z] of [[-6.4, -6.4], [6.4, -6.4], [-6.4, 6.4], [6.4, 6.4]]) box(M, goldP, x - 0.5, 1.2, z - 0.5, x + 0.5, 10.5, z + 0.5, { skip: { bottom: true } });
    // the spire: receding square tiers (gold, with small green-tiled skirts), then the slim needle
    const nt = M.far ? 4 : 8;
    for (let k = 0; k < nt; k++) {
      const y = 10.5 + k * (11 / nt), w = 7.2 * (1 - k / (nt + 1.5));
      prism(M, k % 2 ? gold : roof, 4, w * Math.SQRT2, y, y + 11 / nt, { a0: 45, r1: w * Math.SQRT2 * 0.82 });
    }
    prism(M, gold, M.near ? 8 : 4, 1.4, 21.5, 31, { r1: 0.06 });
    M.colBox(-6.4, 0, -6.4, 6.4, 10.5, 6.4, { topKind: 'roof' });
  });
  // ---- Prasat Phra Thep Bidon: the cruciform hall, tiered roofs on its four arms, the central prang
  M.with(() => {
    M.translate(5.25, TER.h, -16.3);
    for (const r of [0, 90]) M.with(() => {
      M.rotateY(r);
      const hx = r ? 15.4 : 16.0, hz = r ? 5.4 : 5.6;
      box(M, hallwall, -hx + 0.8, 0, -hz + 0.8, hx - 0.8, 7.2, hz - 0.8, { skip: { bottom: true, top: true } });
      thaiRoof(M, mats, { hx, hz, y0: 7.2, pitch: 1.1, tiers: 2, dy: 1.3 });
    });
    prang(M, M.mat('prangG', { tex: 'gold', texM: [3, 3] }), 4.2, 12, 20.5, { tiers: 7, segs: 8 });
    M.colBox(-15.2, 0, -4.8, 15.2, 7.2, 4.8, { topKind: 'roof' }); M.colBox(-4.8, 0, -14.6, 4.8, 7.2, 14.6, { topKind: 'roof' });
  });
  // ---- the ubosot of the Emerald Buddha: platform, gilded colonnade, three stepped roof tiers
  M.with(() => {
    M.translate(-10.5, 0, 34.4);
    box(M, white, -30.6, -1.2, -13.9, 30.6, 1.4, 13.9, { skip: { bottom: true }, top: pave });
    box(M, hallwall, -24.5, 1.4, -8.2, 24.5, 11.5, 8.2, { skip: { bottom: true, top: true } });
    // the colonnade (gilded square pillars) round the hall and its lean-to skirt roof
    if (M.near) for (let i = 0; i <= 14; i++) for (const z of [-12, 12]) { const x = -28 + i * 4; box(M, goldP, x - 0.35, 1.4, z - 0.35, x + 0.35, 8.6, z + 0.35, { skip: { bottom: true, top: true } }); }
    if (M.near) for (const x of [-28, 28]) for (let i = 1; i < 6; i++) { const z = -12 + i * 4; box(M, goldP, x - 0.35, 1.4, z - 0.35, x + 0.35, 8.6, z + 0.35, { skip: { bottom: true, top: true } }); }
    // (the skirt: four sloping strips from the colonnade's eave up to the hall's wall)
    const sk = (ax, az, bx, bz, cx, cz, dx, dz) => M.quad(roof, [ax, 8.6, az], [bx, 8.6, bz], [cx, 11.5, cz], [dx, 11.5, dz], { uv: [[0, 7], [Math.hypot(bx - ax, bz - az), 7], [Math.hypot(bx - ax, bz - az), 0], [0, 0]] });
    sk(-29, 13, 29, 13, 24.5, 8.2, -24.5, 8.2); sk(29, -13, -29, -13, -24.5, -8.2, 24.5, -8.2);
    sk(29, 13, 29, -13, 24.5, -8.2, 24.5, 8.2); sk(-29, -13, -29, 13, -24.5, 8.2, -24.5, -8.2);
    thaiRoof(M, mats, { hx: 27, hz: 9.4, y0: 11.5, pitch: 1.18, tiers: 3, dy: 1.5 });
    M.colBox(-30.6, -1.2, -13.9, 30.6, 1.4, 13.9, { topKind: 'floor' });
    M.colBox(-24.5, 1.4, -8.2, 24.5, 11.5, 8.2, { topKind: 'roof' });
  });
  // ---- the two golden chedis before the Prasat's east door, the eight porcelain prangs along the east
  for (const [x, z] of [[26.75, -1.4], [25.35, -34.2]]) M.with(() => { M.translate(x, 0, z); bellChedi(M, gold, 3.6, 0, 13, { segs: 10 }); M.colPrism(ngon(6, 4.4), 0, 2.5, { topKind: 'roof' }); });
  PRANGS.forEach(([x, z], i) => M.with(() => {
    M.translate(x, 0, z);
    const col = PRANG_C[i];
    prang(M, prangM, 4.4, 0, 21, { tiers: 6, segs: 8, c: (t) => (t < 0.12 ? WHITE : t > 0.95 ? GOLD : col) });
    M.colPrism(ngon(4, 6.2, 45), 0, 5, { topKind: 'roof' });
  }));

  // ---- placement
  M.footprint(ter);
  M.solid(ter); M.solid(rect(-41.1, 20.5, 20.1, 48.3));
  for (const [x, z] of PRANGS) M.solid(ngon(6, 5, 0, x, z));
  M.proxy(ter, TER.h, { roofed: false }); M.proxy(rect(-41.1, 20.5, 20.1, 48.3), 22);
  M.spot('star', [-21.35, TER.h + 0.2, -3]);
  M.spot('view', [-10, 1.7, 75]);
  void lathe; void mix;
}
