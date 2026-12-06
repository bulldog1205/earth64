// Milan Cathedral (Duomo di Milano, 1386-1965): the white-pink Candoglia marble Gothic cathedral bristling with
// spires. The wide five-aisled facade with its pinnacled buttresses, Baroque portals and windows and the central
// gable; the stepped body (outer aisles, inner aisles, the nave's clerestory) whose every buttress carries a slender
// pinnacle crowned by a statue, the flying buttresses between them, the walkable marble roof terraces, the
// transept, the polygonal apse, and the tiburio over the crossing with the openwork main spire and the gilded
// Madonnina (108.5 m). Model frame: x along the nave (east), the facade at -x, bearing 0.5; footprint = OSM
// relation 18017026 (tools/landmarks/data/milan_cathedral_outline.json, model frame).
import fs from 'node:fs';
import { box, prism, spire, statue, beam, rect, ngon, around, lathe } from '../lib/shapes.mjs';
import { band, quadN } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

const OUT = JSON.parse(fs.readFileSync(new URL('../data/milan_cathedral_outline.json', import.meta.url), 'utf8'));

export const SPEC = {
  id: 'milan_cathedral', name: 'Milan Cathedral (Duomo di Milano)', wikidata: 'Q18068',
  lat: 45.464133, lon: 9.19165, bearing: 0.5, heightM: 108.5,
  osm: ['relation/18017026'], refRadius: 110,
  lodM: { near: 60, mid: 170, far: 380 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 5600, mid: 2600, far: 900 }, // (the forest of 120 pinnacles)
};

const MARBLE = hex('#eee5dc'), PINK = hex('#e2cdc4'), SH = hex('#b9ada6'), GOLD = hex('#d4af37'), ROOF = hex('#d8d0c7');
const X0 = -74.8, XT0 = -2, XT1 = 43, XC = 62, AW = 24.5, IW = 15, NW = 8;

export function build(M) {
  M.tex('wall', () => {
    // a bay (9.6 x 24 m): a tall traceried window between buttress strips, blind tracery panels, the pink veins
    const c = new Canvas(32, 64, MARBLE);
    c.map((x, y, col) => ((x * 3 + y * 7) % 23 < 2 ? PINK : col));
    c.rect(0, 0, 3, 64, scale(MARBLE, 1.04)).rect(29, 0, 3, 64, scale(MARBLE, 1.04));
    c.arch(9, 23, 56, 18, SH, true); c.arch(10.5, 21.5, 55, 19, hex('#3d4048'), true); c.rect(15.5, 20, 1, 35, SH);
    for (let y = 4; y < 14; y += 5) for (let x = 5; x < 28; x += 5) c.arch(x, x + 3, y + 4, y, SH, true);
    c.fmt = 'ci4'; return c;
  });
  M.tex('facade', () => {
    // the facade's middle (a 9 m bay, 30 m): a Baroque portal with its pediment, two tiers of windows, reliefs
    const c = new Canvas(32, 64, MARBLE);
    c.map((x, y, col) => ((x * 5 + y * 3) % 29 < 2 ? PINK : col));
    c.rect(8, 44, 16, 20, SH); c.rect(10, 46, 12, 18, hex('#4a3c30')); c.poly([[6, 44], [16, 38], [26, 44]], SH);
    c.rect(11, 22, 10, 12, SH); c.rect(12, 23, 8, 10, hex('#3d4048')); c.poly([[10, 22], [16, 18], [22, 22]], SH);
    c.arch(11, 21, 14, 6, hex('#3d4048'), true);
    c.fmt = 'ci4'; return c;
  });
  const wall = M.mat('wall', { tex: 'wall', texM: [9.6, 24] });
  const facade = M.mat('facade', { tex: 'facade', texM: [9.6, 30], cmt: 2 });
  const marble = M.mat('marble', { color: MARBLE });
  const roof = M.mat('roof', { color: ROOF });
  const gold = M.mat('gold', { color: GOLD });
  const CELL = M.near ? 9.6 : 0;
  // a pinnacle with its statue: a slender square shaft, a spire, the little figure on top
  const pin = (x, z, y0, h) => M.with(() => {
    M.translate(x, 0, z);
    if (M.far) { spire(M, marble, 4, 0.6, y0, h, { a0: 45 }); return; }
    prism(M, marble, 4, 0.55, y0, y0 + h * 0.55, { a0: 45 }); spire(M, marble, 4, 0.65, y0 + h * 0.55, h * 0.45, { a0: 45 });
    if (M.near) M.with(() => { M.translate(0, y0 + h, 0); prism(M, marble, 4, 0.22, 0, 1.6, { r1: 0.12, a0: 45 }); });
  });
  // the body: the outer walls of the outline to 24 m (the aisles), terraces stepping up to the clerestory (45 m)
  let u = 0;
  for (let i = 0; i < OUT.length; i++) { const a = OUT[i], b = OUT[(i + 1) % OUT.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (a[0] < X0 + 0.5 && b[0] < X0 + 0.5) { u += l; continue; } const P = [[a[0], -2, a[1]], [b[0], -2, b[1]], [b[0], 24, b[1]], [a[0], 24, a[1]]], uv = [[u, 26], [u + l, 26], [u + l, 0], [u, 0]]; if (CELL && l > 6) quadN(M, wall, ...P, { uv, cell: CELL }); else M.quad(wall, ...P, { uv }); u += l; }
  M.colPrism(OUT, -2, 24, { topKind: 'floor' });
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.mirrorZ();
    for (const [x0, x1] of [[X0, XT0], [XT1, XC]]) {
      // outer aisle terrace (24 .. 31 at the inner aisle wall), inner aisle wall, terrace to the clerestory
      M.quad(roof, [x0, 24, AW], [x1, 24, AW], [x1, 31, IW], [x0, 31, IW]);
      M.quad(wall, [x0, 31, IW], [x1, 31, IW], [x1, 36, IW], [x0, 36, IW], { uv: [[0, 6], [x1 - x0, 6], [x1 - x0, 0], [0, 0]] });
      M.quad(roof, [x0, 36, IW], [x1, 36, IW], [x1, 38, NW], [x0, 38, NW]);
      M.quad(wall, [x0, 38, NW], [x1, 38, NW], [x1, 45, NW], [x0, 45, NW], { uv: [[0, 8], [x1 - x0, 8], [x1 - x0, 0], [0, 0]] });
      M.quad(roof, [x0, 45, NW], [x1, 45, NW], [x1, 49, 0], [x0, 49, 0]);
      M.colQuad('floor', [x0, 45, NW], [x1, 45, NW], [x1, 49, 0], [x0, 49, 0]);
      // the forest: pinnacles on every buttress of the three rows, flying buttresses between the rows
      for (let x = x0 + 4.8; x < x1; x += 9.6) {
        if (!M.near && Math.round((x - x0) / 9.6) % 2) continue;
        pin(x, AW + 0.4, 24, 14); pin(x, IW + 0.3, 36, 11); if (M.near) pin(x, NW + 0.3, 45, 8);
        if (!M.far) { beam(M, marble, [x, 30, AW], [x, 34, IW + 0.5], 0.22, 0.22, { up: [1, 0, 0] }); beam(M, marble, [x, 40, IW], [x, 43, NW + 0.4], 0.22, 0.22, { up: [1, 0, 0] }); }
      }
    }
    // the transept arms' roofs (terraces to the nave level)
    M.quad(roof, [XT0, 24, 37], [XT1, 24, 37], [XT1, 45, NW], [XT0, 45, NW]);
    for (let x = XT0 + 4; x < XT1; x += 9) pin(x, 37.5, 24, 14);
  });
  M.quad(roof, [XT0, 45, NW], [XT1, 45, NW], [XT1, 45, -NW], [XT0, 45, -NW], { flip: true });
  // the apse (x 62 .. 75): pinnacles round its polygon, a half-pyramid roof
  for (let k = 0; k <= 6; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 6; pin(XC + Math.cos(a) * 13, Math.sin(a) * 22, 24, 13); }
  lathe(M, roof, [[22, 24], [9, 40], [0.1, 45]], { segs: 8, a0: -90, a1: 90 });
  // the facade (x = X0): five parts stepping up to the central gable, six pinnacled buttresses, the portals
  M.with(() => {
    const X = X0 - 0.2, parts = [[-AW, -IW, 26], [-IW, -5, 33], [-5, 5, 46], [5, IW, 33], [IW, AW, 26]];
    for (const [z0, z1, h] of parts) {
      M.quad(facade, [X, -2, z0], [X, -2, z1], [X, h, z1], [X, h, z0], { uv: [[0, 30], [z1 - z0, 30], [z1 - z0, 30 - h - 2], [0, 30 - h - 2]].map(([a, b]) => [a, Math.max(0, b)]) });
      M.tri(marble, { p: [X, h, z0] }, { p: [X, h, z1] }, { p: [X, h + (z1 - z0) * 0.5, (z0 + z1) / 2] }, { flip: true });
    }
    for (const z of [-AW, -IW, -5, 5, IW, AW]) M.with(() => { box(M, marble, X - 1.6, -2, z - 1.1, X + 0.2, Math.abs(z) < 6 ? 50 : 34, z + 1.1, { skip: { bottom: true, e: true } }); pin(X - 0.7, z, Math.abs(z) < 6 ? 50 : 34, Math.abs(z) < 6 ? 14 : 11); });
    M.colBox(X - 1.6, -2, -AW, X0, 26, AW, { topKind: 'roof' });
  });
  // the tiburio over the crossing (x 20): the octagonal lantern with its pinnacles, the main spire, the Madonnina
  M.with(() => {
    M.translate(20, 0, 0);
    prism(M, wall, 8, 9, 45, 65, { a0: 22.5, uvU: 54 });
    if (!M.far) around(8, (a) => M.with(() => { M.rotateY(a + 22.5); pin(9.4, 0, 60, 12); }));
    band(M, marble, ngon(8, 9, 22.5), 64.4, 65.6, 0.5, { slope: true });
    prism(M, marble, 8, 4.2, 65.6, 80, { a0: 22.5, r1: 3.2 });
    spire(M, marble, 8, 3.4, 80, 24, { a0: 22.5 });
    if (!M.far) for (const y of [84, 92]) { const r = 3.4 * (1 - (y - 80) / 24) + 0.25; prism(M, marble, 8, r, y, y + 0.5, { a0: 22.5 }); }
    M.with(() => { M.translate(0, 104, 0); statue(M, gold, 4.2, { segs: M.near ? 6 : 4, pose: 1 }); });
    M.colPrism(ngon(8, 9, 22.5), 45, 65, { topKind: 'floor' });
  });
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(rect(X0, -AW, 75, AW), 45);
  M.spot('view', [-150, 1.7, 0]);
  M.spot('star', [20, 65.7, 8]);
}
