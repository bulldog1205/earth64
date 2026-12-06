// Great Mosque of Djenne, Mali (1907): the largest mud-brick building -- sun-baked ferey bricks under mud plaster on a
// platform 3 m high; the qibla (east) facade over the market with three tall tapering tower minarets crowned by cone
// pinnacles and ostrich eggs, the rounded buttresses with conical tips all along the walls, the grid of protruding
// palm-wood toron sticks (the scaffold for the yearly re-plastering), the soft hand-moulded edges, the courtyard on the
// west. Outline OSM relation 11916275 (the east side's tower projections included).
import { box, extrude, polyFill, prism, lathe, rect } from '../lib/shapes.mjs';
import { ringOffset, ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'djenne_mosque', name: 'Great Mosque of Djenne', wikidata: 'Q683632',
  lat: 13.90528, lon: -4.55556, bearing: 0, heightM: 16,
  osm: ['relation/11916275'], refRadius: 90,
  lodM: { near: 55, mid: 150, far: 300 },
  budget: { mid: 2600 }, // (the ring of buttress pinnacles is the silhouette: kept in mid)
};
const MUD = hex('#b48a5e'), MUD_D = hex('#7e5d3c'), SAND = hex('#cda979'), EGG = hex('#f0ebe0');
const OUT = ccwRing([[14.2, 44.8], [34.3, 45.2], [34.5, 36], [38.5, 36.1], [38.6, 29.7], [36, 29.7], [36.1, 21.8], [40, 21.9], [40.1, 16], [37.8, 15.9], [37.9, 7.4], [43.2, 7.5], [43.3, 1.8], [37.3, 1.7], [37.4, -5.9], [27.5, -6.1], [27.6, -8], [23.4, -8], [23.4, -5.7], [17.4, -5.8], [17.4, -9], [12.8, -9.1], [12.7, -5.6], [-16.4, -6.1], [-17.3, 48.7], [14.1, 49.2]]);
const PH = 3, WH = 11;

export function build(M) {
  // the mud plaster: hand-smoothed, streaked by the rains, the toron sticks' ends as dark dots in a grid
  M.tex('mud', () => {
    const c = new Canvas(32, 32, MUD), N = noise2(4);
    c.map((x, y) => scale(MUD, 0.88 + 0.2 * N(x / 3, y / 9)));
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { c.rect(k * 8 + 3 + (r % 2) * 4, r * 8 + 3, 1.6, 1.6, MUD_D); c.rect(k * 8 + 3 + (r % 2) * 4, r * 8 + 4.6, 1.6, 0.8, scale(MUD, 1.15)); }
    c.fmt = 'ci8'; return c;
  });
  const mud = M.far ? M.mat('mud_far', { color: MUD }) : M.mat('mud', { tex: 'mud', texM: [3.6, 3.6] });
  const mudP = M.mat('mud_plain', { color: mix(MUD, SAND, 0.2) });
  const roof = M.mat('roof', { color: mix(MUD, SAND, 0.45) });
  const egg = M.mat('egg', { color: EGG });
  const stick = M.mat('toron', { color: hex('#5c4630') });
  const dark = M.mat('door', { color: hex('#3a2a1c') });

  // ---- the platform (3 m) a few metres beyond the walls, its ramps to the east and the north
  const plat = ringOffset(OUT, 4.5);
  extrude(M, mudP, plat, -2, PH, { top: roof });
  M.colPrism(plat, -2, PH, { topKind: 'floor' });
  for (const [z, dir] of [[19, 1]]) M.with(() => { M.translate(48.5, 0, z); M.quad(mudP, [6, 0, -4], [6, 0, 4], [0, PH, 4], [0, PH, -4]); M.colQuad('stair', [6, 0, 4], [6, 0, -4], [0, PH, -4], [0, PH, 4]); void dir; });
  // ---- the walls (8 m over the platform), the prayer hall's roof on the east half, the courtyard on the west
  extrude(M, mud, OUT, PH, WH);
  polyFill(M, roof, ccwRing(rect(10, -5.5, 37, 44.6)), WH - 0.3);
  polyFill(M, roof, ccwRing(rect(-16.6, -5.5, 10, 48.4)), PH + 0.05);
  M.colPrism(OUT, PH, WH, { top: false });
  M.colFloor(ccwRing(rect(10, -5.5, 37, 44.6)), WH - 0.3, 'roof');
  // ---- the buttresses with their cone pinnacles every ~3.6 m along the walls
  const pin = (x, z, h, r) => {
    prism(M, mud, M.far ? 4 : 6, r * 1.15, PH, h, { r1: r * 0.95, smooth: true, a0: 45 });
    if (M.far) return;
    prism(M, mudP, 8, r * 1.1, h, h + 1.3, { r1: 0.15, smooth: true });
  };
  for (let i = 0; i < OUT.length; i++) {
    const a = OUT[i], b = OUT[(i + 1) % OUT.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 3) continue;
    const n = Math.max(1, Math.round(L / (M.far ? 10 : 4.5)));
    for (let k = 0; k <= n; k++) { const t = k / n; pin(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, WH + 0.7, 0.85); }
  }
  // ---- the three tower minarets of the east facade: tapering, a ring of pinnacles, the cone and the ostrich egg
  for (const [x, z] of [[40.4, 4.6], [38.2, 18.9], [37.4, 32.9]]) M.with(() => {
    M.translate(x, 0, z);
    prism(M, mud, 4, 3.6, PH, 14.2, { r1: 2.4, a0: 45 });
    if (!M.far) for (const [dx, dz] of [[-1.8, -1.8], [1.8, -1.8], [1.8, 1.8], [-1.8, 1.8]]) M.with(() => { M.translate(dx * 0.9, 0, dz * 0.9); prism(M, mudP, 4, 0.5, 13.6, 15.4, { r1: 0.1, a0: 45 }); });
    prism(M, mudP, 4, 1.6, 14.2, 16.0, { r1: 0.2, a0: 45 });
    lathe(M, egg, [[0, 15.95], [0.28, 16.15], [0.32, 16.4], [0.2, 16.65], [0, 16.75]], { segs: M.seg(8, 4) });
    // the toron sticks on the tower (near: a few rows of real sticks)
    if (M.near) for (let r = 0; r < 4; r++) for (let k = -1; k <= 1; k++) box(M, stick, 2.5 - r * 0.15, 5 + r * 2.4 - 0.08, k * 1.1 - 0.08, 3.4 - r * 0.15, 5 + r * 2.4 + 0.08, k * 1.1 + 0.08);
    M.colBox(-2.5, PH, -2.5, 2.5, 14.2, 2.5, { topKind: 'roof' });
  });
  // the main doors on the east and the north
  if (!M.far) for (const z of [12, 26]) M.quad(dark, [37.92, PH, z + 1.2], [37.92, PH, z - 1.2], [37.92, PH + 3.4, z - 1.2], [37.92, PH + 3.4, z + 1.2], { n: [1, 0, 0] });
  M.footprint(OUT);
  M.solid(plat);
  M.proxy(OUT, WH);
  M.spot('star', [38.2, 14.4, 18.9]);
  M.spot('view', [80, 1.7, 19]);
}
