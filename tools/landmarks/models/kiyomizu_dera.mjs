// Kiyomizu-dera, Kyoto (1633): the main hall under its huge hip-and-gable roof of hinoki bark, its wings, and the
// famous stage (butai) cantilevered over the wooded valley on a grid of tall wooden pillars (13 m, joined by tie
// beams, no nails); the vermilion three-storey pagoda up the approach. The terrain is kept (the stage hangs over the
// slope; the pillars reach down into the hillside); the level is the hall's floor (groundRing at its back). Plan
// from OSM (本堂 way 102164590, 舞台 way 340294693, 三重塔 way 102164638); bearing -9, the stage to the south.
import { box, prism, lathe, polyFill, rect, ngon } from '../lib/shapes.mjs';
import { hall, eastAsiaMats, curvedHipRoof, curvedPyramidRoof } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'kiyomizu_dera', name: 'Kiyomizu-dera', wikidata: 'Q1046470',
  lat: 34.99483, lon: 135.785, bearing: -9, heightM: 31,
  osm: ['way/102164590', 'way/340294693', 'way/102164638'], refRadius: 300,
  lodM: { near: 55, mid: 140, far: 300 },
  budget: { near: 3400, mid: 1400, far: 500 },
  flatten: false,
  groundRing: [[-15, -16], [-15, -6], [15, -6], [15, -16]],
  fit: { maxShiftM: 4, maxTurnDeg: 4 },
};

const WOOD = hex('#7b6450'), BARK = hex('#4a3a30'), VERM = hex('#c8402c'), WHITE = hex('#e9e2d2'), TILE = hex('#5a5e62');
const OSM = [[-18.6,-2.7],[-24.5,-2.7],[-24.5,9.9],[-18.3,9.9],[-18.3,18.3],[-7.4,18.3],[-7.5,13.5],[8.3,13.3],[8.3,18.4],[19.1,18.4],[19,-17.8],[-18.6,-17.7]]; // (OSM way 102164590)
const PAG = [-100.7, -42.1, 28];

export function build(M) {
  const m = eastAsiaMats(M, { Canvas, tile: BARK, tileD: scale(BARK, 0.75), ridge: scale(BARK, 0.8), wall: WOOD, door: WHITE, bracketA: WOOD, bracketB: scale(WOOD, 0.8), marble: hex('#a59c8c'), pave: WOOD, prefix: 'kd', bay: 3.6, wallH: 7 });
  M.tex('kd_bark2', () => { const c = new Canvas(16, 16, BARK); c.map((x, y, col) => (y % 2 === 0 ? scale(col, 0.82) : x % 6 === 0 ? scale(col, 1.12) : null)); c.fmt = 'ci4'; return c; });
  const bark = M.mat('kd_bark2', { tex: 'kd_bark2', texM: [1.2, 1.2] });
  const wood = M.mat('wood', { color: WOOD });
  const deck = M.mat('deck', { color: scale(WOOD, 1.15) });
  const verm = M.mat('verm', { color: VERM });
  const mats = { ...m, tile: bark };
  // ---- the main hall: its floor, the body, the great bark roof; the two front wings
  box(M, deck, -18.6, -1, -17.7, 19, 0, 12, { skip: { bottom: true } });
  M.colBox(-18.6, -3, -17.7, 19, 0, 12, { topKind: 'floor' });
  const r = hall(M, mats, { hx: 16, hz: 12, y0: 0, h: 6.6, out: 3.6, kind: 'xieshan', rise: 18 - 6.6, ridge: 9, lift: 0.9, sag: 0.22 });
  M.colBox(-16, 0, -12, 16, r.eave, 12, { topKind: 'roof' });
  for (const [x0, x1] of [[-18.3, -7.4], [8.3, 19.1]]) M.with(() => {
    box(M, m.wall, x0, 0, 10, x1, 5, 18.3, { skip: { bottom: true, top: true } });
    M.translate((x0 + x1) / 2, 0, 14.2);
    curvedHipRoof(M, bark, (x1 - x0) / 2 + 1.4, 5.5, 5, 3.2, { rx: 0, nSlope: 1, nEave: M.near ? 3 : 2, lift: 0.5 });
    M.colBox(-(x1 - x0) / 2, 0, -4.2, (x1 - x0) / 2, 5, 4.2, { topKind: 'roof' });
  });
  // ---- the stage: the deck, its low railing, the grid of pillars with tie beams down the slope
  box(M, deck, -7.5, -0.6, 13.3, 8.4, 0, 23.6, { skip: { bottom: false } });
  M.colBox(-7.5, -0.6, 12, 8.4, 0, 23.6, { topKind: 'floor' });
  if (!M.far) for (const [a, b, c, d] of [[-7.5, 23.4, 8.4, 23.6], [-7.6, 13.3, -7.4, 23.6], [8.3, 13.3, 8.5, 23.6]]) { box(M, wood, a, 0, b, c, 1.0, d, {}); M.colBox(a, 0, b, c, 1.0, d, { topKind: 'roof' }); }
  const xs = M.near ? [-7.2, -3.4, 0.4, 4.2, 8.1] : [-7.2, 0.4, 8.1], zs = M.near ? [13.6, 17, 20.3, 23.3] : [13.6, 23.3];
  for (const x of xs) for (const z of zs) { box(M, wood, x - 0.35, -22, z - 0.35, x + 0.35, -0.6, z + 0.35, { skip: { bottom: true, top: true } }); M.colBox(x - 0.35, -22, z - 0.35, x + 0.35, -0.6, z + 0.35, { top: false }); }
  if (!M.far) for (const y of [-4, -8, -12, -16]) { for (const z of zs) box(M, wood, -7.5, y, z - 0.2, 8.4, y + 0.4, z + 0.2, {}); for (const x of xs) box(M, wood, x - 0.2, y - 1.2, 13.3, x + 0.2, y - 0.8, 23.6, {}); }
  // (the hall's own south half also stands on pillars over the slope)
  for (const x of M.near ? [-18, -12, -6, 6, 12, 18] : [-18, 18]) for (const z of [2, 11]) box(M, wood, x - 0.4, -22, z - 0.4, x + 0.4, -1, z + 0.4, { skip: { bottom: true, top: true } });
  // ---- the three-storey pagoda (31 m)
  M.with(() => {
    M.translate(PAG[0], 0, PAG[1]); M.rotateY(PAG[2]);
    box(M, m.marble, -5, -10, -5, 5, 0.8, 5, { skip: { bottom: true } });
    let y = 0.8;
    for (let k = 0; k < 3; k++) {
      const w = 3.5 - k * 0.35, sh = k ? 3.6 : 4.6;
      box(M, verm, -w, y, -w, w, y + sh, w, { skip: { bottom: true, top: true } });
      y += sh;
      curvedPyramidRoof(M, M.mat('pg_tile', { color: TILE }), w + 2.6, y - 0.3, 2.0, { sag: 0.2, lift: 0.5, nSlope: 1, nEave: M.near ? 3 : 2, fascia: M.far ? null : verm });
      y += 1.0;
    }
    prism(M, M.mat('bronze', { color: hex('#5c5f4e') }), M.near ? 6 : 4, 0.35, y, 31, { r1: 0.12 });
    M.colBox(-5, -10, -5, 5, 0.8, 5, { topKind: 'floor' });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(OSM); M.solid(rect(-7.5, 13.3, 8.4, 23.6));
  M.proxy(rect(-16, -12, 16, 12), 18);
  M.spot('view', [10, 1.7, 75]);
  void lathe; void polyFill; void ngon; void mix;
}
