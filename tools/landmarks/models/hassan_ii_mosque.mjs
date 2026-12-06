// Hassan II Mosque, Casablanca (1993, Michel Pinseau): the square minaret, 210 m -- 24 m a side, faced with
// travertine and panels of green and blue zellij and carved stone, tall horseshoe windows, the lantern with its dome
// and the gilded finial -- beside the prayer hall on the Atlantic shore with its tiers of emerald-green glazed tile
// roofs (to 60 m) over the arcades. From the OSM building:parts: hall relation 6002963 / ways 416471474, 416251749,
// 416471475, 416251741; minaret ways 416251743 (to 172 m), 416251746 (lantern), 416546889, 416595299 (top).
import { box, extrude, polyFill, prism, lathe, rect } from '../lib/shapes.mjs';
import { ccwRing, band } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'hassan_ii_mosque', name: 'Hassan II Mosque', wikidata: 'Q41346',
  lat: 33.60734, lon: -7.63256, bearing: 3.4, heightM: 210,
  osm: ['relation/6002963', 'way/416251743', 'way/416251746', 'way/416546889', 'way/416595299', 'way/416471474', 'way/416251749', 'way/416471475', 'way/416251741'],
  refRadius: 160, unitsPerM: 32,
  lodM: { near: 70, mid: 240, far: 600 },
};
const STONE = hex('#e7dcc4'), GREEN = hex('#2e7d4f'), BLUE = hex('#1b5f8c'), ZGREEN = hex('#26845a'), BRASS = hex('#b58b3d');
const HALL = ccwRing([[77.8, -182.7], [-8.8, -182], [-8.7, -185.9], [-18.5, -185.9], [-18.5, -181.9], [-36.5, -181.8], [-36.6, -185.6], [-45.8, -185.4], [-45.7, -181.8], [-126.9, -181.4], [-125.1, -79.4], [-34.2, -79.9], [-25.1, -89], [-16, -80], [77.8, -80]]);
const MX = -25.7, MZ = -71.6, MS = 12; // (the minaret: centre, half side; turned 45 degrees)

export function build(M) {
  // a minaret face (24 x 172 m): stone with the long zellij panels, the tall horseshoe windows, the carved bands
  M.tex('minaret', () => {
    const c = new Canvas(32, 128, STONE), py = (m) => 128 - (m / 172) * 128;
    c.rect(4, py(160), 24, py(24) - py(160), mix(STONE, BLUE, 0.15));
    c.shape((x, y) => y > py(160) && y < py(24) && x > 5 && x < 27 && ((Math.floor(x / 2) + Math.floor(y / 2)) % 3 === 0), ZGREEN);
    for (const m of [40, 75, 110, 140]) { c.arch(11, 21, py(m - 9), py(m), hex('#2c2a26')); c.rect(9, py(m) - 2, 14, 1.2, BRASS); }
    c.rect(0, py(164), 32, 3, GREEN); c.rect(0, py(168), 32, 2, BLUE); c.rect(0, py(24), 32, 1.5, BRASS);
    c.fmt = 'ci4'; return c;
  });
  M.tex('tiles', () => { const c = new Canvas(16, 16, GREEN); for (let k = 0; k < 8; k++) c.rect(0, k * 2, 16, 0.6, scale(GREEN, 0.7)); for (let k = 0; k < 4; k++) c.rect(k * 4, 0, 0.5, 16, scale(GREEN, 1.15)); c.fmt = 'ci4'; return c; });
  M.tex('arcade', () => { const c = new Canvas(32, 32, STONE); for (let k = 0; k < 4; k++) { c.arch(k * 8 + 1.5, k * 8 + 6.5, 32, 14, hex('#3b352c')); c.rect(k * 8 + 1.5, 10, 5, 2, ZGREEN); } c.rect(0, 0, 32, 4, mix(STONE, BRASS, 0.3)); c.fmt = 'ci8'; return c; });
  const face = M.far ? M.mat('stone_far', { color: STONE }) : M.mat('minaret', { tex: 'minaret', texM: [24, 172], cms: 2, cmt: 2 });
  const stone = M.mat('stone', { color: STONE });
  const tiles = M.far ? M.mat('tiles_far', { color: GREEN }) : M.mat('tiles', { tex: 'tiles', texM: [3, 3] });
  const arcade = M.far ? stone : M.mat('arcade', { tex: 'arcade', texM: [16, 27], cmt: 2 });
  const gold = M.mat('gold', { color: BRASS });

  // ---- the prayer hall: the arcaded walls (27 m) and the green tiers (40 / 50 / 60 m)
  extrude(M, arcade, HALL, -2, 27);
  M.colPrism(HALL, -2, 27, { topKind: 'roof' });
  const tier = (x0, z0, x1, z1, y0, y1, ridge) => {
    extrude(M, stone, ccwRing(rect(x0, z0, x1, z1)), y0, y1 - ridge);
    const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, d = Math.min(x1 - x0, z1 - z0) * 0.32;
    const yb = y1 - ridge, P = (x, z, y) => [x, y, z];
    M.quad(tiles, P(x0, z1, yb), P(x1, z1, yb), P(x1 - d, z1 - d, y1), P(x0 + d, z1 - d, y1));
    M.quad(tiles, P(x1, z0, yb), P(x0, z0, yb), P(x0 + d, z0 + d, y1), P(x1 - d, z0 + d, y1));
    M.quad(tiles, P(x1, z1, yb), P(x1, z0, yb), P(x1 - d, z0 + d, y1), P(x1 - d, z1 - d, y1));
    M.quad(tiles, P(x0, z0, yb), P(x0, z1, yb), P(x0 + d, z1 - d, y1), P(x0 + d, z0 + d, y1));
    polyFill(M, tiles, ccwRing(rect(x0 + d, z0 + d, x1 - d, z1 - d)), y1);
    void xm; void zm;
  };
  tier(-116.3, -175.4, 66.3, -93.4, 27, 40, 5);
  tier(-110.2, -170.7, 59.3, -102, 40, 50, 5);
  tier(-60.6, -162.2, 16.7, -111.9, 50, 60, 6);
  // ---- the minaret (turned 45 degrees), the gallery, the lantern, its dome and the finial
  M.with(() => {
    M.translate(MX, 0, MZ); M.rotateY(45);
    for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); M.quad(face, [-MS, -2, MS], [MS, -2, MS], [MS, 172, MS], [-MS, 172, MS], { uv: [[0, 174], [24, 174], [24, 0], [0, 0]] }); });
    polyFill(M, stone, rect(-MS, -MS, MS, MS), 172);
    if (!M.far) band(M, gold, ccwRing(rect(-MS, -MS, MS, MS)), 170.5, 172, 0.5);
    // merlons on the gallery
    if (!M.far) for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); for (let j = 0; j < 7; j++) { const x = -MS + 1.2 + j * ((2 * MS - 2.4) / 6); box(M, stone, x - 0.6, 172, MS - 1, x + 0.6, 174.2, MS, { skip: { bottom: true } }); } });
    const LS = 8.5;
    box(M, face, -LS, 172, -LS, LS, 190, LS, { skip: { bottom: true } });
    lathe(M, M.mat('dome', { color: GREEN }), [[LS * 0.9, 190], [LS * 0.8, 191.6], [LS * 0.55, 193.2], [LS * 0.2, 194.2]], { segs: M.seg(12, 6) });
    prism(M, gold, 4, 0.25, 194, 204, { r1: 0.15 });
    for (const [y, r] of [[196.5, 1.4], [199.4, 1.1], [201.8, 0.8]]) lathe(M, gold, [[0, y - r], [r * 0.75, y - r * 0.7], [r, y], [r * 0.75, y + r * 0.7], [0, y + r]], { segs: M.seg(8, 5) });
    prism(M, gold, 4, 0.2, 204, 210, { r1: 0.05 });
    M.colBox(-MS, -2, -MS, MS, 172, MS, { topKind: 'floor' });
    M.colBox(-LS, 172, -LS, LS, 190, LS, { topKind: 'roof' });
  });
  M.footprint(HALL);
  M.solid(HALL);
  M.solid(ccwRing([[-8.2, -72.3], [-25.1, -89], [-43.3, -70.7], [-26.3, -54.1]]));
  M.proxy(HALL, 27);
  M.spot('star', [MX, 172.2, MZ]);
  M.spot('view', [MX + 60, 1.7, MZ + 80]);
}
