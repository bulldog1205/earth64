// Brooklyn Bridge, New York (1883, John A. and Washington Roebling): a hybrid cable-stayed / suspension bridge over
// the East River: two granite and limestone towers 84 m above the water, each pierced by two tall pointed (Gothic)
// arches the roadways pass through; four main cables and the web of diagonal stays radiating from the tower tops,
// the vertical suspenders, the 26 m deck with its truss, the elevated wooden promenade in the middle; the masonry
// anchorages at both ends. Modelled whole from the Manhattan approach (-z) to the Brooklyn one (+z) and placed along
// the scene's bridge roads (SPEC.bridge). Towers: OSM ways 1255363983 (Manhattan) / 317352708 (Brooklyn), 486 m apart
// (axis 136.2 degrees); anchorages ways 1255363984 / 888759002; outline way 375157262.
import { box, rect, around } from '../lib/shapes.mjs';
import { deck, truss, curtain, parabola, parabolaY, cable, stations } from '../lib/bridge.mjs';
import { tube } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

const ZT = 242.5, ZA = 530, ZE = 760, HW = 13, TOPC = 82;
export const SPEC = {
  id: 'brooklyn_bridge', name: 'Brooklyn Bridge', wikidata: 'Q125006',
  lat: 40.705686, lon: -73.996345, bearing: -43.8, heightM: 84.3,
  osm: ['way/375157262', 'way/1255363983', 'way/317352708', 'way/1255363984', 'way/888759002'], refRadius: 800,
  unitsPerM: 32, flatten: false, fit: { maxShiftM: 10, maxTurnDeg: 2 },
  bridge: { axis: [[0, -ZE], [0, ZE]], deckW: 26, deck: [[-HW - 1, -ZE], [-HW - 1, ZE], [HW + 1, ZE], [HW + 1, -ZE]] },
  lodM: { near: 60, mid: 240, far: 700 },
  budget: { near: 7000, mid: 3200, far: 900 },
};
const GRANITE = hex('#b8ab95'), TAN = hex('#c8b89a'), TAN_D = hex('#8c7f68'), ROAD = hex('#4a4a4a'), WOOD = hex('#8e6e4c');
// the deck: 41 m at mid span, ~36 m at the towers, down to ~22 m at the anchorages and the approaches beyond
const yAt = (z) => { const a = Math.abs(z); return a <= ZT ? 41 - 5 * (a / ZT) ** 2 : a <= ZA ? 36 - ((a - ZT) / (ZA - ZT)) * 10 : Math.max(12, 26 - (a - ZA) * 0.055); };

export function build(M) {
  M.tex('granite', () => { const c = new Canvas(32, 32, GRANITE); c.ashlar(4, 9, 0.84, { seed: 5, vary: 0.07 }).grain(0.06, 1.5, 3); c.fmt = 'ci8'; return c; });
  // a tower face: the two pointed arches (dark: the roadways go through), the cornice, the recessed panels above
  M.tex('towerface', () => {
    const c = new Canvas(32, 64, GRANITE);
    c.ashlar(3, 8, 0.86, { seed: 9, vary: 0.06 });
    const py = (m) => 64 - ((m - 12) / (84.3 - 12)) * 64;
    for (const x of [3.5, 18.5]) { c.arch(x, x + 10, py(36), py(56), hex('#9b8f7a'), true); c.arch(x + 0.8, x + 9.2, py(36), py(55.5), hex('#2a2724'), true); }
    c.rect(0, py(80), 32, 1.5, scale(GRANITE, 0.78)); c.rect(0, py(82.5), 32, 1, scale(GRANITE, 1.08));
    for (const x of [3, 14, 25]) c.rect(x, py(78), 4, py(66) - py(78), scale(GRANITE, 0.86));
    c.fmt = 'ci8'; return c;
  });
  // the stays' web (cut-out): diagonals crossing the verticals
  M.tex('web', () => { const c = new Canvas(32, 32, TAN_D); c.cut((x, y) => { const d1 = Math.abs(((x + y) % 16) - 8), d2 = Math.abs(((x - y + 64) % 16) - 8); return x % 8 > 0.9 && d1 > 0.7 && d2 > 0.7; }); c.fmt = 'ci4'; return c; });
  M.tex('susp', () => { const c = new Canvas(32, 8, TAN_D); c.cut((x) => (x % 8) > 0.9); c.fmt = 'ci4'; return c; });
  M.tex('truss', () => { const c = new Canvas(32, 32, TAN_D); c.cut((x, y) => { if (y < 3 || y > 29) return false; const u = x % 32, d1 = Math.abs(u - (y - 3) * (16 / 26)), d2 = Math.abs(u - (32 - (y - 3) * (16 / 26))); return !(d1 < 1.6 || d2 < 1.6 || u < 1.2 || u > 30.8); }); c.fmt = 'ci4'; return c; });
  M.tex('road', () => { const c = new Canvas(32, 16, ROAD); c.grain(0.08, 2, 4); for (const x of [8, 24]) for (let y = 0; y < 16; y += 8) c.rect(x, y, 0.8, 4, hex('#e0ded6')); c.fmt = 'ci4'; return c; });
  M.tex('planks', () => { const c = new Canvas(16, 16, WOOD); for (let k = 0; k < 8; k++) c.rect(0, k * 2, 16, 0.5, scale(WOOD, 0.75)); c.grain(0.1, 2, 7); c.fmt = 'ci4'; return c; });
  M.tex('rail', () => { const c = new Canvas(16, 16, TAN); c.cut((x, y) => y > 2 && y < 15 && (x % 4) > 1); c.fmt = 'ci4'; return c; });
  const granite = M.far ? M.mat('granite_far', { color: GRANITE }) : M.mat('granite', { tex: 'granite', texM: [5, 5] });
  const face = M.far ? granite : M.mat('towerface', { tex: 'towerface', texM: [41, 72.3], cms: 2, cmt: 2 });
  const tan = M.mat('tan', { color: TAN });
  const tanD = M.mat('tan_d', { color: TAN_D });
  const web = M.mat('web', { tex: 'web', texM: [12, 12], layer: 'alpha', cull: false });
  const susp = M.mat('susp', { tex: 'susp', texM: [12, 2], layer: 'alpha', cull: false });
  const trussM = M.mat('truss', { tex: 'truss', texM: [6, 6], layer: 'alpha', cull: false, cmt: 2 });
  const road = M.mat('road', { tex: 'road', texM: [13, 6] });
  const planks = M.mat('planks', { tex: 'planks', texM: [3, 3] });
  const rail = M.mat('rail', { tex: 'rail', texM: [2.4, 1.2], layer: 'alpha', cull: false, cmt: 2 });
  const dark = M.mat('arch', { color: hex('#2a2724') });

  // ---- the roadway deck and its truss, the elevated promenade down the middle
  deck(M, { z0: -ZE, z1: ZE, hw: HW, yAt, step: 40, top: road, side: tan, bottom: tanD, depth: 1.2, rail });
  if (M.near) truss(M, trussM, { z0: -ZA, z1: ZA, hw: HW - 0.2, yAt, depth: 5.2, top0: 1.2, step: 40 });
  if (!M.far) for (const z of stations(-ZA, ZA, M.near ? 40 : 80).slice(0, -1).map((a, i, arr) => [a, arr[i + 1] ?? ZA])) {
    const [a, b] = z, ya = yAt(a) + 4.6, yb = yAt(b) + 4.6;
    M.quad(planks, [-2.6, ya, a], [2.6, ya, a], [2.6, yb, b], [-2.6, yb, b], { n: [0, 1, 0] });
    if (M.near) { M.colQuad('floor', [-2.6, Math.min(ya, yb), Math.min(a, b)], [-2.6, a < b ? yb : ya, Math.max(a, b)], [2.6, a < b ? yb : ya, Math.max(a, b)], [2.6, Math.min(ya, yb), Math.min(a, b)]); for (const s of [-1, 1]) M.quad(rail, [s * 2.6, ya, a], [s * 2.6, yb, b], [s * 2.6, yb + 1.1, b], [s * 2.6, ya + 1.1, a]); }
  }
  // ---- the four main cables (two outer, two inner) over the saddles, the suspenders, the stays' web
  const xs = [-HW + 0.6, -3.4, 3.4, HW - 0.6];
  const nMain = M.far ? 8 : M.mid ? 10 : 16, nSide = M.far ? 3 : M.mid ? 4 : 6;
  const sideSag = (TOPC + yAt(ZA)) / 2 - 7;
  for (const x of xs) {
    cable(M, tan, parabola([x, TOPC, -ZT], [x, TOPC, ZT], 44, nMain), M.far ? 0.9 : 0.5, 3);
    cable(M, tan, parabola([x, yAt(ZA) + 2, -ZA], [x, TOPC, -ZT], sideSag, nSide), M.far ? 0.9 : 0.5, 3);
    cable(M, tan, parabola([x, TOPC, ZT], [x, yAt(ZA) + 2, ZA], sideSag, nSide), M.far ? 0.9 : 0.5, 3);
  }
  if (M.near) for (const x of [xs[0], xs[3]]) {
    // the outer planes: the web of stays near the towers, the suspenders elsewhere
    curtain(M, web, { x, z0: -ZT, z1: -ZT + 120, cy: (z) => parabolaY([x, TOPC, -ZT], [x, TOPC, ZT], 44, z), yAt, step: 24 });
    curtain(M, web, { x, z0: ZT - 120, z1: ZT, cy: (z) => parabolaY([x, TOPC, -ZT], [x, TOPC, ZT], 44, z), yAt, step: 24 });
    curtain(M, susp, { x, z0: -ZT + 120, z1: ZT - 120, cy: (z) => parabolaY([x, TOPC, -ZT], [x, TOPC, ZT], 44, z), yAt, step: 24 });
    curtain(M, web, { x, z0: -ZA, z1: -ZT, cy: (z) => parabolaY([x, yAt(ZA) + 2, -ZA], [x, TOPC, -ZT], sideSag, z), yAt, step: 24 });
    curtain(M, web, { x, z0: ZT, z1: ZA, cy: (z) => parabolaY([x, TOPC, ZT], [x, yAt(ZA) + 2, ZA], sideSag, z), yAt, step: 24 });
  }
  // ---- the towers: granite, 41 x 20 m, the two Gothic arches, the cornice; the roadways pass through
  for (const zt of [-ZT, ZT]) M.with(() => {
    M.translate(0, 0, zt);
    const hx = 20.5, hz = 10, yb = -6, yt = 84.3;
    // the masses beside and between the arches (box pieces), the faces textured with the arches
    for (const [x0, x1] of [[-hx, -13.5], [-2, 2], [13.5, hx]]) box(M, granite, x0, yb, -hz, x1, yt, hz, { skip: { bottom: true } });
    box(M, granite, -13.5, yb, -hz, 13.5, 36, hz, { skip: { bottom: true, top: true } });
    box(M, granite, -13.5, 58, -hz, 13.5, yt, hz, { skip: {} });
    for (const s of [-1, 1]) M.quad(face, [-hx * s, yb, hz * s + 0.03 * s], [hx * s, yb, hz * s + 0.03 * s], [hx * s, yt, hz * s + 0.03 * s], [-hx * s, yt, hz * s + 0.03 * s], { uv: [[0, 90.3], [41, 90.3], [41, 0], [0, 0]], n: [0, 0, s] });
    // the arch passages (dark vaults seen through)
    if (!M.far) for (const x of [-7.75, 7.75]) M.quad(dark, [x - 5.4, 58, -hz], [x + 5.4, 58, -hz], [x + 5.4, 58, hz], [x - 5.4, 58, hz], { n: [0, -1, 0] });
    box(M, granite, -hx - 0.6, yt - 1.2, -hz - 0.6, hx + 0.6, yt, hz + 0.6, { skip: {} });
    M.colBox(-hx, yb, -hz, -13.5, yt, hz, { topKind: 'roof' });
    M.colBox(13.5, yb, -hz, hx, yt, hz, { topKind: 'roof' });
    M.colBox(-2, yb, -hz, 2, yt, hz, { topKind: 'roof' });
    M.colBox(-13.5, 58, -hz, 13.5, yt, hz, { topKind: 'roof' });
    M.solid(rect(-hx, -hz, hx, hz));
  });
  // ---- the anchorages: masonry blocks under the deck where the cables go down
  for (const s of [-1, 1]) M.with(() => {
    M.translate(0, 0, s * (ZA + 35));
    box(M, granite, -26, -4, -35, 26, yAt(ZA) - 1.2, 35, { skip: { bottom: true } });
    M.colBox(-26, -4, -35, 26, yAt(ZA) - 1.2, 35, { top: false });
    M.solid(rect(-26, -35, 26, 35));
  });
  M.footprint(rect(-26, -ZA - 70, 26, ZA + 70));
  M.proxy(rect(-20.5, -ZT - 10, 20.5, -ZT + 10), 84, { roofed: false });
  M.proxy(rect(-20.5, ZT - 10, 20.5, ZT + 10), 84, { roofed: false });
  M.spot('star', [0, 84.4, -ZT]);
  M.spot('view', [80, 10, -ZT - 120]);
  void around; void mix; void tube;
}
