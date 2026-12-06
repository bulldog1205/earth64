// Mount Rushmore National Memorial, South Dakota (1927-1941, Gutzon Borglum): the heads of Washington, Jefferson,
// Theodore Roosevelt and Lincoln, 18 m each, carved into the granite of the mountain's south-east face (front_deg
// 135), the talus of blasted rock below them. The carving stands out of a cliff block that reaches back into the
// mountain; the terrain is kept (flatten: false). Anchor: OSM node 357100300 (the carving).
import { box, extrude, polyFill, rect } from '../lib/shapes.mjs';
import { loft } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'mount_rushmore', name: 'Mount Rushmore', wikidata: 'Q83497',
  lat: 43.8791, lon: -103.4591, bearing: -45, heightM: 60,
  osm: ['node/357100300'], refRadius: 120, flatten: false, fit: { enabled: false },
  lodM: { near: 80, mid: 220, far: 450 },
};
const GRANITE = hex('#c9c4b9'), GRANITE_D = hex('#8e897f'), PINE = hex('#2f4a2c');

export function build(M) {
  M.tex('granite', () => { const c = new Canvas(32, 32, GRANITE), N = noise2(4); c.map((x, y) => scale(GRANITE, 0.84 + 0.24 * N(x / 4, y / 8))); for (let k = 0; k < 3; k++) c.line(k * 11, 0, k * 11 + 6, 32, 0.8, GRANITE_D); c.fmt = 'ci8'; return c; });
  const rock = M.far ? M.mat('rock_far', { color: GRANITE }) : M.mat('granite', { tex: 'granite', texM: [10, 10] });
  const face = M.mat('face', { color: mix(GRANITE, hex('#e2ddd2'), 0.4) });
  const pine = M.mat('pine', { color: PINE });
  const g = (x, w) => Math.exp(-((x / w) ** 2));
  // ---- the cliff block: a rounded rock mass (stepped back into the mountain), the talus slope in front
  const C = [[-40, -10], [-36, -4], [-16, -3], [4, -2], [22, -3], [36, -6], [42, -16], [38, -40], [-38, -40], [-44, -22]];
  extrude(M, rock, C.map(([x, z]) => [x, z]).reverse(), -30, 58, { top: rock });
  M.colPrism(C.slice().reverse(), -30, 58, { topKind: 'floor' });
  M.quad(rock, [-42, -30, 30], [40, -30, 30], [36, 6, 4], [-38, 6, 2]);   // the talus
  M.colQuad('floor', [-42, -30, 30], [40, -30, 30], [36, 6, 4], [-38, 6, 2]);
  // ---- the four heads (left to right seen from the front: Washington, Jefferson, Roosevelt, Lincoln)
  const heads = [[-27, 34, 0.5, 1.0, 0], [-11, 32, 2.0, 0.95, -0.25], [4, 30, -1.5, 0.92, 0.1], [21, 31, 0.5, 1.0, 0.05]]; // x, chin y, z, scale, turn
  heads.forEach(([x, y, z, s, turn], i) => M.with(() => {
    M.translate(x, y, z); M.rotateY(turn * 30); M.scale(s);
    // the head: a long oval, the brow, the deep eye sockets, the nose, the jaw -- relief by radius, shadow by colour
    const fx = (a, h) => { const d = a - Math.PI / 2; return 1 + 0.28 * g(d, 0.14) * g(h - 8, 2.2) + 0.12 * g(d, 0.7) * g(h - 11.2, 0.8) - 0.12 * g(Math.abs(d) - 0.4, 0.15) * g(h - 10.2, 1) + 0.08 * g(d, 0.5) * g(h - 2, 1.2); };
    const fc = (a, h) => { const d = a - Math.PI / 2; return mix(GRANITE, hex('#55524c'), Math.min(0.9, 1.4 * g(Math.abs(d) - 0.4, 0.16) * g(h - 10.2, 1.1) + 0.7 * g(d, 0.3) * g(h - 5, 0.45) + 0.4 * g(Math.abs(d) - 0.25, 0.1) * g(h - 7, 1.5))); };
    const HD = [[0, 3.4, 3.2], [2, 4.4, 4.6], [5, 5.2, 5.4], [8, 5.6, 5.8], [11, 5.8, 5.8], [14, 5.4, 5.2], [16.5, 4.4, 4.2], [18, 2.2, 2.2]];
    loft(M, face, HD.map(([h, rx, rz]) => ({ c: [0, h, 0], r: [rx, rz], rf: M.far ? null : (a) => fx(a, h) })), { a0: -10, a1: 190, angles: M.near ? [-10, 20, 45, 62, 74, 82, 87, 90, 93, 98, 106, 118, 135, 160, 190] : null, segs: M.far ? 5 : 9, c: M.far ? null : (a, t) => fc(a, HD[Math.round(t * (HD.length - 1))][0]) });
    // Lincoln's beard, Roosevelt's spectacles' shadow (a dark band), Washington's collar
  }));
  // ---- the pines on the mountain behind and round the carving
  if (!M.far) for (const [x, z, h] of [[-36, -20, 12], [-22, -28, 14], [-4, -24, 12], [14, -30, 13], [30, -22, 12], [40, -8, 10], [-44, -8, 11]]) M.with(() => {
    M.translate(x, 58, z);
    loft(M, pine, [{ c: [0, -2, 0], r: [2.6, 2.6] }, { c: [0, h * 0.5, 0], r: [1.6, 1.6] }, { c: [0, h, 0], r: [0.1, 0.1] }], { segs: 6 });
  });
  M.footprint(C.slice().reverse());
  M.solid(C.slice().reverse());
  M.spot('view', [0, 1.7, 120]);
  void polyFill; void rect;
}
