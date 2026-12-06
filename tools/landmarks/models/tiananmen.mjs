// Tiananmen, the Gate of Heavenly Peace, Beijing (1420 / 1651): the massive red platform (118 x 38.5 m, 13 m)
// pierced by five arched tunnels (the middle one the largest), the portrait over the central arch with the two
// slogan boards, a white marble balustrade along the top; on it the 9 x 5 bay gate tower with red columns, painted
// brackets, big red lanterns and the double-eaved hip-and-gable roof of yellow tiles (34.7 m). Faces south (+z).
// Outline from OSM (relation 8847697; the tower parts 21-35 m).
import { box, prism, lathe, polyFill, extrude, archWall, rect } from '../lib/shapes.mjs';
import { hall, eastAsiaMats, balustrade } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'tiananmen', name: 'Tiananmen', wikidata: 'Q75479',
  lat: 39.907338, lon: 116.391265, bearing: -1.8, heightM: 34.7,
  osm: ['relation/8847697', 'relation/8847696', 'way/637830318', 'way/637830255', 'way/637830242', 'way/637830191', 'way/637830229', 'way/637830305', 'way/637830317'], refRadius: 120,
  lodM: { near: 55, mid: 140, far: 300 },
  budget: { near: 3200, mid: 1400, far: 500 },
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const RED = hex('#9e2f23'), ROOF = hex('#e2a92b'), COL = hex('#a8321f'), MARBLE = hex('#ece9e0'), BRK = hex('#2d5a8a'), LANTERN = hex('#c7261c');
const PX = 58.9, PZ = 19.2, PH = 13; // the platform
const ARCH = [[-34, 4.0, 6.5], [-17, 4.6, 7.4], [0, 5.25, 8.8], [17, 4.6, 7.4], [34, 4.0, 6.5]]; // x, width, spring height

export function build(M) {
  const m = eastAsiaMats(M, { Canvas, tile: ROOF, tileD: scale(ROOF, 0.7), ridge: scale(ROOF, 0.9), wall: COL, door: RED, bracketA: hex('#2b6b5e'), bracketB: BRK, marble: MARBLE, pave: hex('#b9b2a5'), prefix: 'tm', bay: 5.8, wallH: 9 });
  M.tex('platform', () => { const c = new Canvas(32, 32, RED); c.map((x, y, col) => scale(col, 0.94 + 0.08 * (((x >> 2) + (y >> 1)) % 3) / 2)); c.rect(0, 28, 32, 4, mix(RED, hex('#4a4a46'), 0.5)); c.fmt = 'ci4'; return c; });
  // the portrait (a stylised figure: no likeness) and the slogan boards (white strokes on red)
  M.tex('portrait', () => { const c = new Canvas(16, 32, hex('#d8cfb8')); c.rect(0, 0, 16, 32, hex('#7a6a4e')); c.rect(1, 1, 14, 30, hex('#c9c3b0')); c.ellipse(8, 12, 4, 5, hex('#d9b48e')); c.ellipse(8, 7.5, 4.2, 3, hex('#2a2622')); c.poly([[2, 31], [3, 20], [8, 18], [13, 20], [14, 31]], hex('#55564f')); c.fmt = 'ci4'; return c; });
  M.tex('slogan', () => { const c = new Canvas(64, 8, RED); const r = rng(9); for (let x = 1; x < 64; x += 4.5) { c.rect(x, 1.5, 3, 0.6, hex('#f4f2ec')); c.rect(x + 1.2, 1.2, 0.6, 5.5, hex('#f4f2ec')); c.rect(x + r() * 1.5, 4, 2.5, 0.6, hex('#f4f2ec')); } c.fmt = 'ci4'; return c; });
  const plat = M.mat('platform', { tex: 'platform', texM: [6, 6] });
  const portrait = M.mat('portrait', { tex: 'portrait', texM: [4.6, 6.4], cms: 2, cmt: 2 });
  const slogan = M.mat('slogan', { tex: 'slogan', texM: [18, 2.2], cms: 2, cmt: 2 });
  const dark = M.mat('dark', { color: hex('#2a1e18') });
  const lant = M.mat('lantern', { color: LANTERN });
  const goldM = M.mat('gold', { color: hex('#d6a640') });

  // ---- the platform: the south and north faces with the five arches (real tunnels), the ends, the marble top
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.rotateY(180);
    M.translate(0, 0, PZ);
    const holes = ARCH.map(([x, w, h]) => ({ x: x + PX, w, y: -1, h: h + 1, rise: w / 2 }));
    M.with(() => { M.translate(-PX, 0, 0); archWall(M, plat, 0, 2 * PX, -1, PH, 2 * PZ, holes, { soffit: dark, segs: M.seg(8, 3), back: false, sides: false }); });
    if (s > 0 && !M.far) {
      M.quad(portrait, [-2.3, 10.4 - 6.4 + 1.8, 0.15], [2.3, 10.4 - 6.4 + 1.8, 0.15], [2.3, 12.2, 0.15], [-2.3, 12.2, 0.15]);
      for (const sx of [-1, 1]) M.quad(slogan, [sx * 9.5 - 9, 9.6, 0.12], [sx * 9.5 + 9, 9.6, 0.12], [sx * 9.5 + 9, 11.8, 0.12], [sx * 9.5 - 9, 11.8, 0.12]);
    }
  });
  for (const s of [1, -1]) M.quad(plat, [s * PX, -1, s * PZ], [s * PX, -1, -s * PZ], [s * PX, PH, -s * PZ], [s * PX, PH, s * PZ], { uv: [[0, PH + 1], [2 * PZ, PH + 1], [2 * PZ, 0], [0, 0]] });
  box(M, m.marble, -PX - 0.2, PH, -PZ - 0.2, PX + 0.2, PH + 0.5, PZ + 0.2, { skip: { bottom: true }, top: m.pave });
  if (!M.far) balustrade(M, m.balus, rect(-PX, -PZ, PX, PZ), PH + 0.5, 1.1);
  // collision: the platform's blocks between the tunnels, its top
  let x0 = -PX;
  for (const [x, w] of ARCH) { M.colBox(x0, -1, -PZ, x - w / 2, PH, PZ, { top: false }); x0 = x + w / 2; }
  M.colBox(x0, -1, -PZ, PX, PH, PZ, { top: false });
  M.colFloor(rect(-PX, -PZ, PX, PZ), PH + 0.5, 'floor');
  for (const [x, w, h] of ARCH) M.colFloor(rect(x - w / 2, -PZ, x + w / 2, PZ), -0.9, 'floor'), M.colQuad('roof', [x - w / 2, h + w / 2, PZ], [x + w / 2, h + w / 2, PZ], [x + w / 2, h + w / 2, -PZ], [x - w / 2, h + w / 2, -PZ]);

  // ---- the gate tower: the stylobate, the 9 x 5 bay hall with its double-eaved xieshan roof, the lanterns
  M.with(() => {
    M.translate(-1.1, 0, 0);
    box(M, m.marble, -30, PH + 0.5, -14.6, 30, PH + 1.6, 14.6, { skip: { bottom: true }, top: m.pave });
    const r = hall(M, m, { hx: 27.2, hz: 12.7, y0: PH + 1.6, h: 8.6, out: 3.4, double: true, kind: 'xieshan', skirtRise: 2.8, clerestory: 2.4, rise: 34.7 - (PH + 1.6 + 8.6 + 0.6 + 2.8 + 2.4), ridge: 18 });
    M.colBox(-27.2, PH + 1.6, -12.7, 27.2, r.eave, 12.7, { topKind: 'roof' });
    if (M.near) for (let i = 0; i < 8; i++) M.with(() => { const x = -24.5 + i * 7; M.translate(x, PH + 8.4, 14.6); lathe(M, lant, [[0.2, 0], [1.0, 0.4], [1.1, 1.0], [0.95, 1.6], [0.2, 2.0]], { segs: 7 }); box(M, goldM, -0.25, 2.0, -0.25, 0.25, 2.4, 0.25, {}); });
  });

  // ---- placement
  M.footprint(rect(-PX, -PZ, PX, PZ));
  M.solid(rect(-PX, -PZ, PX, PZ));
  M.proxy(rect(-PX, -PZ, PX, PZ), PH); M.proxy(rect(-28.3, -12.7, 26.1, 12.7), 34.7);
  M.spot('star', [0, PH + 0.7, 17]);
  M.spot('view', [0, 1.7, 75]);
  void prism; void polyFill; void extrude;
}
