// Pyramid of the Sun, Teotihuacan (~200 AD): the great stepped pyramid on the Avenue of the Dead, 225 x 220 m at the
// base and 65 m high: five sloping talud tiers of rough volcanic stone with narrow terraces between them, the
// double stairway climbing the west face (front_deg 285) through the platform that juts out at its foot, the flat
// top. Base: OSM relation 3373254 (the west stair platform included); the stair faces -x here.
import { polyFill, rect } from '../lib/shapes.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'teotihuacan_sun', name: 'Pyramid of the Sun', wikidata: 'Q29238',
  lat: 19.6925, lon: -98.8438, bearing: 15.5, heightM: 65,
  osm: ['relation/3373254'], refRadius: 160, unitsPerM: 32,
  lodM: { near: 80, mid: 240, far: 500 },
};
const STONE = hex('#8a7b68'), STONE_L = hex('#a8987f'), GRASS = hex('#7f8a52');
const OUT = ccwRing([[-83.5, -21.1], [-94.5, -21.1], [-94.6, 26.6], [-83.6, 26.6], [-83.6, 33.5], [-94.6, 33.6], [-94.6, 46.5], [-83.6, 46.5], [-83.8, 113], [141.1, 112.7], [141.6, -107.8], [-83.3, -107.5], [-83.4, -40.9], [-94.4, -40.9], [-94.4, -28], [-83.5, -28]]);
const CX = 29, CZ = 2.6;

export function build(M) {
  M.tex('stone', () => { const c = new Canvas(32, 32, STONE), N = noise2(4); c.map((x, y) => scale(STONE, 0.8 + 0.35 * N(x / 2.5, y / 2.5))); c.fmt = 'ci8'; return c; });
  M.tex('steps', () => { const c = new Canvas(16, 16, STONE_L); for (let k = 0; k < 4; k++) c.rect(0, k * 4 + 2.6, 16, 1.4, scale(STONE, 0.75)); c.fmt = 'ci4'; return c; });
  const stone = M.far ? M.mat('stone_far', { color: STONE }) : M.mat('stone', { tex: 'stone', texM: [6, 6] });
  const steps = M.mat('steps', { tex: 'steps', texM: [6, 1.2], ao: false });
  const ledge = M.mat('ledge', { color: mix(STONE_L, GRASS, 0.5), ao: false });
  // the five tiers: half sizes (x, z) at their foot and top, heights
  const T = [[112.5, 110, 0, 20.5, 0.82], [84, 82, 20.5, 36.5, 0.86], [64, 62.5, 36.5, 46, 0.88], [50, 49, 46, 56, 0.9], [40, 39, 56, 63, 0.9]];
  for (const [hx, hz, y0, y1, k] of T) M.with(() => {
    M.translate(CX, 0, CZ);
    const a = [hx, hz], b = [hx * k, hz * k];
    const C = (s, h) => [[-s[0], -s[1]], [-s[0], s[1]], [s[0], s[1]], [s[0], -s[1]]].map(([x, z]) => [x, h, z]);
    const lo = C(a, y0 - (y0 === 0 ? 3 : 0)), hi = C(b, y1);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; M.quad(stone, lo[i], lo[j], hi[j], hi[i], { uv: [[0, 20], [60, 20], [60, 0], [0, 0]] }); }
    polyFill(M, ledge, ccwRing([[-b[0], -b[1]], [-b[0], b[1]], [b[0], b[1]], [b[0], -b[1]]]), y1);
    // collision: the tier's sloped faces (steep: they slide) and its ledge
    if (M.near) { for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; M.colQuad('roof', lo[i], lo[j], hi[j], hi[i]); } M.colFloor(ccwRing([[-b[0], -b[1]], [-b[0], b[1]], [b[0], b[1]], [b[0], -b[1]]]), y1, 'floor'); }
  });
  // the west stair: from the foot platform up the face to the top (two flights side by side)
  M.with(() => {
    M.translate(CX, 0, CZ);
    const xb = -122, xt = -36.9, w = 9;
    M.quad(steps, [xb, 1.2, -w], [xb, 1.2, w], [xt, 64.2, w], [xt, 64.2, -w], { uv: [[0, 106], [18, 106], [18, 0], [0, 0]] });
    if (M.near) M.colQuad('stair', [xb, 0, -w], [xb, 0, w], [xt, 63, w], [xt, 63, -w]);
    // the foot platform jutting out west
    polyFill(M, ledge, ccwRing(rect(-123.6, -48, -112.5, 49)), 2);
  });
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(ccwRing(rect(CX - 70, CZ - 70, CX + 70, CZ + 70)), 30, { roofed: false });
  M.spot('star', [CX, 63.2, CZ]);
  M.spot('view', [CX - 200, 1.7, CZ]);
}
