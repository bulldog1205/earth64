// Palacio de Bellas Artes, Mexico City (1904-1934, Adamo Boari / Federico Mariscal): white Carrara marble in Art
// Nouveau dress outside -- the facade on the Alameda with its arched portal, the sculpture groups, the colonnaded
// upper floor -- under the great dome of orange and yellow glazed tiles with its blue-black ribs and the lantern with
// the eagle and Pegasus group, the smaller tiled domes round it. Outline OSM way 157051087; the main front (+z) faces
// west onto the Alameda (front_deg 270).
import { box, extrude, polyFill, lathe, prism, rect } from '../lib/shapes.mjs';
import { ccwRing, band } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'palacio_bellas_artes', name: 'Palacio de Bellas Artes', wikidata: 'Q1139081',
  lat: 19.43528, lon: -99.14139, bearing: 90, heightM: 53,
  osm: ['way/157051087'], refRadius: 120,
  lodM: { near: 60, mid: 180, far: 360 },
};
const MARBLE = hex('#ece7dd'), ORANGE = hex('#d98a2b'), YELLOW = hex('#e3b23c'), RIB = hex('#3f6a8a'), BRONZE = hex('#4c4335'), WIN = hex('#2d2c2a');
const OUT = ccwRing([[26, 19.1], [27.8, 7.3], [26.3, 7.1], [27.1, 1.9], [31.3, 1.3], [34.7, -4.6], [33.2, -11.7], [29.4, -13.4], [30.1, -18.4], [31.5, -18.2], [33.4, -30.6], [29.8, -31.1], [30.4, -34.7], [16.4, -36.8], [17.3, -42.4], [14.2, -42.9], [12.7, -45.6], [7.8, -47.8], [2.7, -47.1], [0.5, -45], [-2.5, -45.5], [-3.5, -39], [-35.9, -44], [-35.5, -46.8], [-60.3, -50.6], [-60.5, -49.6], [-65.8, -48], [-68.1, -43.4], [-69.5, -43.6], [-72, -27.4], [-75, -27.9], [-77, -15.5], [-74, -15], [-76.6, 1.1], [-75.2, 1.3], [-73.3, 7], [-69.4, 8.8], [-69.5, 9.9], [-44.8, 13.8], [-44.4, 11.5], [-12.5, 16.5], [-13.4, 22.5], [-9.8, 23.1], [-8.3, 25.9], [-3.4, 28], [1.6, 27.3], [3.9, 25.1], [7.4, 25.7], [8.2, 20.7], [21.4, 22.7], [22, 18.5]]);
const H = 26, DX = -5, DZ = -10;

export function build(M) {
  M.tex('marble', () => { const c = new Canvas(32, 64, MARBLE), py = (m) => 64 - (m / H) * 64; c.rect(0, py(8), 32, 1.5, scale(MARBLE, 0.85)); c.arch(9, 23, py(1), py(6), WIN); c.rect(4, py(19), 3, py(9) - py(19), scale(MARBLE, 1.05)); c.rect(25, py(19), 3, py(9) - py(19), scale(MARBLE, 1.05)); c.arch(11, 21, py(10), py(17), WIN); c.rect(0, py(20.5), 32, 2.5, scale(MARBLE, 0.82)); c.rect(0, py(25), 32, 1.5, scale(MARBLE, 0.88)); c.grain(0.03, 2, 3); c.fmt = 'ci8'; return c; });
  M.tex('tiles', () => { const c = new Canvas(32, 32, ORANGE); c.map((x, y) => (((x >> 2) + (y >> 2)) & 1 ? ORANGE : YELLOW)); for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 1.6, 32, RIB); c.fmt = 'ci4'; return c; });
  const marble = M.far ? M.mat('marble_far', { color: MARBLE }) : M.mat('marble', { tex: 'marble', texM: [6, H], cmt: 2 });
  const tiles = M.far ? M.mat('tiles_far', { color: mix(ORANGE, YELLOW, 0.4) }) : M.mat('tiles', { tex: 'tiles', texM: [6, 6] });
  const white = M.mat('white', { color: MARBLE });
  const bronze = M.mat('bronze', { color: BRONZE });
  const roof = M.mat('roof', { color: scale(MARBLE, 0.8) });
  extrude(M, marble, OUT, -2, H);
  polyFill(M, roof, OUT, H - 0.05);
  if (!M.far) band(M, white, OUT, H - 1.2, H, 0.5);
  M.colPrism(OUT, -2, H, { topKind: 'roof' });
  // the great dome: drum with windows, the tiled dome with ribs, the lantern and the bronze group
  M.with(() => {
    M.translate(DX, 0, DZ);
    const ns = M.seg(24, 10);
    lathe(M, white, [[13, H], [13, 32], [13.6, 32.6], [12.6, 33.2]], { segs: ns });
    const prof = []; for (let k = 0; k <= 7; k++) { const a = (k / 7) * Math.PI / 2; prof.push([Math.max(3, 12.6 * Math.cos(a)), 33.2 + 13 * Math.sin(a)]); }
    lathe(M, tiles, prof, { segs: ns, uvU: 79 });
    lathe(M, white, [[3, 46.2], [3, 49], [2.2, 49.6]], { segs: M.seg(12, 6) });
    lathe(M, bronze, [[1.2, 49.6], [1.6, 51.2], [0.8, 52.4], [0.1, 53]], { segs: M.seg(8, 4) });
  });
  // the smaller tiled domes over the front pavilions and the stage tower's corners
  for (const [x, z, r] of [[-36, 8, 5.5], [20, 15, 5.5], [-60, -35, 4.5], [15, -40, 4.5], [-70, -10, 4]]) M.with(() => { M.translate(x, 0, z); lathe(M, white, [[r, H], [r, H + 2]], { segs: M.seg(12, 6) }); const p = []; for (let k = 0; k <= 4; k++) { const a = (k / 4) * Math.PI / 2; p.push([r * Math.cos(a), H + 2 + r * 1.1 * Math.sin(a)]); } lathe(M, tiles, p, { segs: M.seg(12, 6) }); });
  // the portal's sculpture groups on the front (bronze blocks on the cornice)
  if (!M.far) for (const x of [-8, 6]) box(M, bronze, x - 1.5, H, 22, x + 1.5, H + 4.5, 25);
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(OUT, H);
  M.spot('view', [DX, 1.7, 110]);
}
