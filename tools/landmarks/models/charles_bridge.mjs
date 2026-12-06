// Charles Bridge, Prague (1357-1402): the 516 m stone bridge over the Vltava on 16 arches with massive piers and
// icebreakers, the cobbled deck 13 m above the water lined with 30 dark Baroque statues on the parapets, the Gothic
// Old Town Bridge Tower at the east end (47 m, steep dark roof, corner turrets), and the two Lesser Town towers (44
// and 30 m) joined by a gate at the west end. Model frame: x along the bridge (east, compass 102.6 deg), bearing
// 12.6, flatten: false (the river). Longer than most levels: the rectangle clips it.
import { box, prism, spire, statue, rect, ngon } from '../lib/shapes.mjs';
import { face, vault, parapet } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'charles_bridge', name: 'Charles Bridge', wikidata: 'Q204871',
  lat: 50.08647, lon: 14.4114, bearing: 12.6, heightM: 47,
  osm: ['way/119016167'], refRadius: 90,
  lodM: { near: 60, mid: 180, far: 500 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  flatten: false,
  budget: { near: 4800, mid: 2000, far: 960 }, // (516 m, 16 arches, 30 statues)
};

const STONE = hex('#9c8f7b'), DARK = hex('#4a443c'), ROOF = hex('#3e4346');
const L = 250, W = 4.75, DECK = 13;

export function build(M) {
  M.tex('stone', () => { const c = new Canvas(32, 32, STONE); c.ashlar(4, 10, 0.85, { seed: 2, vary: 0.08 }).grain(0.08, 2, 4); c.fmt = 'ci4'; return c; });
  M.tex('tower', () => { const c = new Canvas(32, 64, scale(STONE, 0.9)); c.ashlar(4, 10, 0.86, { seed: 7, vary: 0.06 }); c.arch(6, 26, 64, 34, DARK, true); for (const x of [6, 18]) c.arch(x, x + 8, 22, 10, DARK, true); c.rect(0, 26, 32, 2, scale(STONE, 1.1)); c.fmt = 'ci4'; return c; });
  M.tex('cobble', () => { const c = new Canvas(16, 16, hex('#7d756a')); c.map((x, y, col) => ((x % 4 === 0 || (y + (x >> 2) * 2) % 4 === 0) ? scale(col, 0.75) : col)); c.fmt = 'ci4'; return c; });
  const stone = M.mat('stone', { tex: 'stone', texM: [4, 4] });
  const tower = M.mat('tower', { tex: 'tower', texM: [10, 20] });
  const cobble = M.mat('cobble', { tex: 'cobble', texM: [2, 2] });
  const dark = M.mat('dark', { color: DARK });
  const roof = M.mat('roof', { color: ROOF });
  // the arches: 16 spans (about 30 m) between piers; each side face is a wall with the arch opening
  const N = 16, span = (2 * L) / N, holes = [];
  for (let k = 0; k < N; k++) holes.push({ x: -L + span * (k + 0.5), w: span - 7, y: -6, h: 6, rise: (span - 7) / 2 * 0.75 });
  for (const s of [1, -1]) M.with(() => { if (s < 0) M.rotateY(180); face(M, stone, -L, L, -6, DECK, M.far ? [] : holes, { z: W, segs: M.near ? 6 : 3 }); });
  if (!M.far) for (const h of holes) vault(M, stone, { ...h }, -W, W, { segs: M.near ? 6 : 3, jambs: false });
  // the piers' icebreakers (pointed upstream and downstream)
  for (let k = 0; k <= N; k++) {
    const x = -L + span * k;
    for (const s of [1, -1]) M.with(() => { M.translate(x, 0, s * W); prism(M, stone, 4, 3.4, -6, 6, { a0: 45, r1: 2.6 }); });
  }
  // the deck: cobbles, the parapets, the statues (15 per side)
  box(M, cobble, -L, DECK - 0.6, -W, L, DECK, W, { skip: { bottom: true } });
  for (const s of [1, -1]) parapet(M, stone, [[-L, s * (W - 0.3)], [L, s * (W - 0.3)]], DECK, 1.2, 0.6);
  M.colBox(-L, -6, -W, L, DECK, W, { topKind: 'floor' });
  for (const s of [1, -1]) { M.colQuad('wall', ...(s > 0 ? [[-L, DECK, W - 0.6], [L, DECK, W - 0.6], [L, DECK + 1.2, W - 0.6], [-L, DECK + 1.2, W - 0.6]] : [[L, DECK, -W + 0.6], [-L, DECK, -W + 0.6], [-L, DECK + 1.2, -W + 0.6], [L, DECK + 1.2, -W + 0.6]])); }
  if (!M.far) for (let k = 0; k < 15; k++) for (const s of [1, -1]) M.with(() => {
    const x = -L + span * (k + 1) + (k % 2 ? 0 : 0);
    M.translate(x, DECK + 1.2, s * (W - 0.3));
    box(M, dark, -1, 0, -0.8, 1, 1.6, 0.8);
    M.translate(0, 1.6, 0); M.rotateY(s > 0 ? 180 : 0);
    if (M.near) statue(M, dark, 3.2, { segs: 4, pose: k % 3 === 0 ? 1 : 0 }); else prism(M, dark, 4, 0.5, 0, 3, { a0: 45, r1: 0.3 });
  });
  // the Old Town Bridge Tower (east): a 10 x 12 m Gothic tower over the deck with a gate, steep roof, turrets
  M.with(() => {
    M.translate(L + 5, 0, 0);
    box(M, tower, -5, -6, -6, 5, 32, 6, { skip: { bottom: true } });
    M.quad(dark, [-5.05, DECK, -2.4], [-5.05, DECK, 2.4], [-5.05, DECK + 7, 2.4], [-5.05, DECK + 7, -2.4]);
    prism(M, roof, 4, 7.6, 32, 47, { r1: 0.4, a0: 45 });
    if (!M.far) for (const [x, z] of [[-5, -6], [5, -6], [-5, 6], [5, 6]]) M.with(() => { M.translate(x, 0, z); prism(M, stone, 6, 0.9, 30, 34, {}); spire(M, roof, 6, 1.1, 34, 5, {}); });
    M.colBox(-5, -6, -6, 5, 32, 6, { topKind: 'roof' });
  });
  // the Lesser Town towers (west): the tall one (44 m) and the Judith tower (30 m), the gate between
  M.with(() => {
    M.translate(-L - 6, 0, 0);
    M.with(() => { M.translate(0, 0, 7); box(M, tower, -5, -6, -4.5, 5, 30, 4.5, { skip: { bottom: true } }); prism(M, roof, 4, 7, 30, 44, { r1: 0.3, a0: 45 }); M.colBox(-5, -6, -4.5, 5, 30, 4.5, { topKind: 'roof' }); });
    M.with(() => { M.translate(0, 0, -7); box(M, tower, -4, -6, -3.5, 4, 22, 3.5, { skip: { bottom: true } }); prism(M, roof, 4, 5.4, 22, 30, { r1: 0.3, a0: 45 }); M.colBox(-4, -6, -3.5, 4, 22, 3.5, { topKind: 'roof' }); });
    box(M, stone, -3, DECK + 6, -3.5, 3, DECK + 11, 3.5, {});
  });
  M.proxy(rect(L, -6, L + 10, 6), 32); M.proxy(rect(-L - 11, 2.5, -L - 1, 11.5), 30); M.proxy(rect(-L - 10, -10.5, -L - 2, -3.5), 22);
  M.footprint(rect(-L - 12, -W - 3, L + 10, W + 3));
  M.solid(rect(-L, -W, L, W));
  M.spot('view', [0, DECK + 1.7, 0]);
  void ngon;
}
