// Borobudur, Central Java (9th century): the stepped mandala of grey-black andesite, 123 m square. Six square
// terraces with indented (redented) corners, their balustrades lined with niches and little stupas; three circular
// terraces with 72 perforated bell stupas (32 / 24 / 16), the great closed central stupa crowning the top (35 m);
// the four axial staircases climbing straight through the gateways. Mossy grey stone. OSM relation 22176009.
import { box, prism, lathe, polyFill, extrude, ngon, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'borobudur', name: 'Borobudur', wikidata: 'Q42798',
  lat: -7.607952, lon: 110.203824, bearing: 0, heightM: 35,
  osm: ['relation/22176009'], refRadius: 120,
  lodM: { near: 60, mid: 150, far: 300 },
  budget: { near: 4400, mid: 1800, far: 600 },
  maxEdge: { near: 40, mid: 70 },
  fit: { maxShiftM: 4, maxTurnDeg: 4 },
};

const STONE = hex('#6f6a61'), STONE_L = hex('#938c80'), MOSS = hex('#4d5a3b');
const redent = (h, i) => [[-h + i, -h], [-h + i, -h + i], [-h, -h + i], [-h, h - i], [-h + i, h - i], [-h + i, h], [h - i, h], [h - i, h - i], [h, h - i], [h, -h + i], [h - i, -h + i], [h - i, -h]];
const SQ = [[61.5, -1.5, 4], [52, 4, 8.5], [46, 8.5, 12.5], [40, 12.5, 16.5], [35, 16.5, 20], [30.5, 20, 23.5]];
const RO = [[25, 23.5, 24.7, 32], [20, 24.7, 25.9, 24], [15, 25.9, 27.1, 16]];

export function build(M) {
  const N = noise2(8);
  const weather = (c) => c.map((x, y, col) => mix(col, MOSS, Math.max(0, N(x / 5, y / 4) - 0.55) * 1.3));
  M.tex('wall', () => { const c = new Canvas(32, 16, STONE); c.ashlar(4, 8, 0.82, { seed: 3, vary: 0.08 }); for (const x of [4, 20]) { c.arch(x, x + 8, 14, 6, scale(STONE, 0.5)); c.ellipse(x + 4, 10, 1.6, 2.4, STONE_L); } c.rect(0, 0, 32, 2, STONE_L); weather(c); c.fmt = 'ci4'; return c; });
  M.tex('relief', () => { const c = new Canvas(32, 16, STONE_L); c.rect(0, 0, 32, 2, STONE).rect(0, 14, 32, 2, STONE); for (let x = 2; x < 32; x += 5) { c.ellipse(x, 7, 1.2, 1.4, scale(STONE_L, 0.75)); c.rect(x - 1, 8.5, 2, 4, scale(STONE_L, 0.8)); } weather(c); c.fmt = 'ci4'; return c; });
  M.tex('steps', () => { const c = new Canvas(16, 16, STONE_L); c.map((x, y, col) => (y % 4 === 3 ? scale(STONE, 0.7) : null)); c.fmt = 'ci4'; return c; });
  M.tex('lattice', () => { const c = new Canvas(16, 16, STONE); c.cut((x, y) => (Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0 && x % 4 > 0.8 && y % 4 > 0.8); c.fmt = 'ci4'; return c; });
  const wall = M.mat('wall', { tex: 'wall', texM: [6, 3], cmt: 2 });
  const relief = M.mat('relief', { tex: 'relief', texM: [6, 3], cmt: 2 });
  const steps = M.mat('steps', { tex: 'steps', texM: [2, 1.4] });
  const lat = M.mat('lattice', { tex: 'lattice', texM: [1.6, 1.6], layer: 'alpha', cull: false });
  const stone = M.mat('stone', { color: STONE });
  const top = M.mat('top', { color: mix(STONE, STONE_L, 0.4) });

  // ---- the six square terraces (faces with relief; a balustrade with niches on each), little stupas on top
  for (const [h, y0, y1] of SQ) {
    const r = redent(h, h * 0.12);
    extrude(M, relief, r, y0, y1 - 1.4);
    extrude(M, wall, r, y1 - 1.4, y1);
    polyFill(M, top, r, y1);
    M.colPrism(r, y0, y1, { topKind: 'floor' });
    if (M.near) { const r2 = redent(h - 0.7, h * 0.12); extrude(M, wall, r2, y1, y1 + 1.6, { top: stone }); }
  }
  // ---- the circular terraces with their perforated stupas
  for (const [r, y0, y1, n] of RO) {
    prism(M, top, M.near ? 32 : 16, r, y0, y1, { top });
    M.colPrism(ngon(16, r), y0, y1, { topKind: 'floor' });
    const nn = M.near ? n : M.mid ? n / 2 : 0;
    for (let k = 0; k < nn; k++) M.with(() => {
      const a = ((k + 0.5) / nn) * Math.PI * 2;
      M.translate(Math.cos(a) * (r - 2.4), y1, Math.sin(a) * (r - 2.4));
      if (M.near) lathe(M, lat, [[1.85, 0], [1.6, 2.4], [0.3, 3.5], [0.08, 4.8]], { segs: 5 });
      else prism(M, stone, 4, 1.9, 0, 4.2, { a0: 45, r1: 0.1 });
    });
  }
  // ---- the central stupa (27.1 -> 35 m)
  lathe(M, stone, [[9.0, 27.1], [9.0, 28.0], [8.4, 28.4], [8.8, 30], [8.0, 31.8], [5.6, 33.4], [2.0, 34.2]], { segs: M.near ? 24 : 12 });
  prism(M, stone, 4, 1.8, 34.2, 35.4, { a0: 45, top: stone });
  prism(M, stone, 8, 0.6, 35.4, 37, { r1: 0.1 });
  // ---- the four axial staircases (ground -> the top square terrace), straight through the gateways
  for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    const z0 = 64, z1 = 30.5, w = 2.2;
    M.quad(steps, [-w, 0, z0], [w, 0, z0], [w, 23.6, z1], [-w, 23.6, z1], { uv: [[0, 40], [4.4, 40], [4.4, 0], [0, 0]] });
    if (!M.far) for (const s of [-1, 1]) M.quad(stone, ...(s > 0 ? [[w + 0.4, 0, z0], [w + 0.4, 23.6, z1], [w + 0.4, 24.6, z1], [w + 0.4, 1.0, z0]] : [[-w - 0.4, 23.6, z1], [-w - 0.4, 0, z0], [-w - 0.4, 1.0, z0], [-w - 0.4, 24.6, z1]]));
    M.colQuad('stair', [-w, 0, z0], [w, 0, z0], [w, 23.6, z1], [-w, 23.6, z1]);
  });

  // ---- placement
  M.footprint(redent(61.5, 61.5 * 0.12));
  M.solid(redent(61.5, 61.5 * 0.12));
  M.proxy(redent(61.5, 7), 23.5); M.proxy(ngon(12, 9), 35);
  M.spot('star', [0, 27.3, 12]);
  M.spot('view', [0, 1.7, 110]);
  void box; void rect;
}
