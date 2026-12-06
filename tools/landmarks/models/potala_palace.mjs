// The Potala Palace, Lhasa (1645-1694): the fortress-palace climbing the Marpo Ri, 400 m wide, 117 m above the
// valley. Massive white battered walls (leaning inwards) with rows of small black-framed trapezoid windows and
// the dark maroon penbey band at their tops: the White Palace (east) and the western wings stepping down the hill,
// the Red Palace crowning the centre with its gilded Chinese-style roofs and victory banners, the yellow building in
// the west. The terrain is kept (flatten off): the base walls reach down into the hill; the model's level is the
// rock under the Red Palace (groundRing). Outline from OSM (way 31475419; bearing -10.2).
import { box, prism, lathe, polyFill, extrude, rect, ngon } from '../lib/shapes.mjs';
import { loft } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'potala_palace', name: 'Potala Palace', wikidata: 'Q42797',
  lat: 29.65789, lon: 91.11752, bearing: -10.2, heightM: 117,
  osm: ['way/31475419'], refRadius: 220,
  lodM: { near: 70, mid: 180, far: 420 },
  budget: { near: 3000, mid: 1400, far: 600 },
  flatten: false,
  groundRing: [[-50, -55], [-50, 0], [5, 0], [5, -55]],
  fit: { maxShiftM: 5, maxTurnDeg: 3 },
};
const OSM = [[5.9,-51.1],[7.2,-57],[-24.6,-67.4],[-25.8,-62.4],[-37.4,-64.8],[-38,-59.7],[-45.8,-63],[-48.1,-58.3],[-59.9,-61.7],[-77.5,-56.9],[-89.3,-43.7],[-89.7,-28.4],[-94.4,-27.9],[-95.1,-31.3],[-116.7,-27.5],[-114.7,-18.6],[-156.4,-14],[-173.4,-7.1],[-175.7,0.4],[-179.3,0.4],[-182.2,9.9],[-191.3,9.5],[-192.1,24.2],[-149.6,29.6],[-148.3,35.3],[-129.3,35.2],[-129.7,31.6],[-127,31.2],[-127.5,26.7],[-124.9,26.2],[-125.8,21.6],[-123,20.7],[-123.3,15.6],[-99.9,9.5],[-97.8,17.1],[-15.5,20.8],[-15.1,12.1],[52.8,26.2],[52,32.7],[72.5,35.4],[73.2,28.7],[86.8,30.1],[94.5,11.5],[110.2,12.8],[115.5,5.1],[148.3,3.3],[148.7,7],[177.1,13.1],[177.4,9],[184.7,11.4],[187.7,8.2],[187.5,4.4],[185,1.6],[180.8,1.2],[177.9,3.5],[177,-10.4],[166.9,-11.2],[166,-17.7],[143.2,-19.4],[141.8,-24.6],[127.6,-25.3],[127.7,-17.8],[95.8,-14.1],[76.7,-25.3],[73.6,-36.5],[54.2,-40.8],[52.1,-30.1],[12.5,-41],[14.1,-48.3]]; // (OSM way 31475419)

const WHITE = hex('#efece3'), RED = hex('#8e2a22'), PENBEY = hex('#5a2320'), WIN = hex('#1f1a18'), GOLD = hex('#d2a23b'), ROCK = hex('#8b7c66'), YELLOW = hex('#d8b35a');
// the blocks above the base walls: [x0, z0, x1, z1, top, kind]
const BLOCKS = [[15, -38, 95, 18, 12, 'w'], [-130, -30, -60, 20, 0, 'w'], [95, -15, 150, 10, -14, 'w'], [-185, 0, -130, 25, -24, 'y'], [-60, -62, 15, 10, 27, 'r']];
const BASE = -38;

export function build(M) {
  const wallTex = (col, band) => () => {
    const c = new Canvas(16, 32, col);
    c.rect(0, 0, 16, 4, band);
    for (const y of [9, 17, 25]) for (const x of [2, 10]) { c.poly([[x, y], [x + 4, y], [x + 3.5, y + 5], [x + 0.5, y + 5]], WIN); c.rect(x - 0.5, y - 0.5, 5, 0.8, PENBEY); }
    c.grain(0.03, 2, 3); c.fmt = 'ci4'; return c;
  };
  M.tex('white', wallTex(WHITE, PENBEY)); M.tex('red', wallTex(RED, PENBEY)); M.tex('yellow', wallTex(YELLOW, PENBEY));
  M.tex('base', () => { const c = new Canvas(32, 32, WHITE); c.map((x, y, col) => ((x + y * 2) % 23 === 0 ? scale(col, 0.85) : null)); c.rect(0, 0, 32, 2, PENBEY); c.grain(0.04, 3, 5); c.fmt = 'ci4'; return c; });
  const mats = { w: M.mat('white', { tex: 'white', texM: [8, 14] }), r: M.mat('red', { tex: 'red', texM: [8, 14] }), y: M.mat('yellow', { tex: 'yellow', texM: [8, 14] }) };
  const base = M.mat('base', { tex: 'base', texM: [10, 10] });
  const roof = M.mat('roof', { color: mix(WHITE, ROCK, 0.3) });
  const gold = M.mat('gold', { color: GOLD });
  const penbey = M.mat('penbey', { color: PENBEY });
  // ---- the base walls on the OSM outline (battered: they lean in), down into the hill, the terrace on top
  const ring = signedArea(OSM) < 0 ? OSM : OSM.slice().reverse();
  const c = ring.reduce((s, p) => [s[0] + p[0] / ring.length, s[1] + p[1] / ring.length], [0, 0]);
  const inset = ring.map(([x, z]) => { const dx = c[0] - x, dz = c[1] - z, l = Math.hypot(dx, dz) || 1; return [x + (dx / l) * 2.5, z + (dz / l) * 2.5]; });
  loft(M, base, ring, -95, inset, BASE);
  polyFill(M, roof, inset, BASE);
  M.colPrism(ring, -95, BASE, { topKind: 'floor' });
  // ---- the palace blocks (battered walls, the dark penbey band at the top, small trapezoid windows)
  for (const [x0, z0, x1, z1, top, k] of BLOCKS) {
    const lo = rect(x0, z0, x1, z1), hi = rect(x0 + 1.5, z0 + 1.5, x1 - 1.5, z1 - 1.5);
    loft(M, mats[k], lo, BASE - 0.5, hi, top);
    polyFill(M, roof, hi, top);
    if (!M.far) extrude(M, penbey, hi, top, top + 1.2);
    M.colPrism(lo, BASE - 0.5, top, { topKind: 'roof' });
  }
  // ---- the Red Palace's gilded Chinese-style roofs and the victory banners
  if (!M.far) for (const [x, z, w] of [[-45, -45, 7], [-28, -50, 6], [-10, -45, 7], [-28, -30, 5], [5, -40, 5]]) M.with(() => {
    M.translate(x, 27, z);
    box(M, mats.r, -w * 0.8, 0, -w * 0.8, w * 0.8, 3, w * 0.8, { skip: { bottom: true, top: true } });
    prism(M, gold, 4, w * 1.35, 3, 5.6, { a0: 45, r1: w * 0.35 });
    prism(M, gold, 6, 0.5, 5.6, 7.5, { r1: 0.15 });
  });
  if (M.near) for (let x = -56; x <= 12; x += 8) M.with(() => { M.translate(x, 27, 9); prism(M, gold, 6, 0.7, 0, 2.2, { r1: 0.5 }); });

  // ---- placement: terrain kept (the palace climbs the Marpo Ri), the level from the Red Palace's rock
  M.footprint(ring);
  M.solid(ring);
  M.proxy(ring, 30);
  M.spot('view', [0, 1.7, 160]);
  void lathe; void ngon; void ROCK;
}
