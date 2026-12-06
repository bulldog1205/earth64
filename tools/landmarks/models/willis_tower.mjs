// Willis Tower (Sears Tower), Chicago (1973, SOM: Bruce Graham / Fazlur Khan): the bundled tube -- nine 23 m square
// tubes in a 3 x 3 grid, ending at 50, 66, 90 and 108 floors (two, two, three, two) -- in black aluminium and
// bronze-tinted glass, the louvred mechanical belts, the two antennas to 527 m. Every tube is its OSM building:part
// (ways 137162289-99, heights 200 / 260 / 355 / 442 m), the antennas ways 233918141 / 233918220; the lobby podium on
// the lot (way 380868216).
import { prism, extrude, polyFill } from '../lib/shapes.mjs';
import { stack, ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'willis_tower', name: 'Willis Tower', wikidata: 'Q11292',
  lat: 41.87886, lon: -87.63592, bearing: 0, heightM: 527,
  osm: ['way/380868216', 'way/137162289', 'way/137162290', 'way/137162293', 'way/137162295', 'way/137162296', 'way/137162297', 'way/137162298', 'way/137162299', 'way/233918141', 'way/233918220'],
  refRadius: 90, unitsPerM: 32,
  lodM: { near: 90, mid: 320, far: 800 },
};
const BLACK = hex('#1f1e1c'), BRONZE = hex('#3d3630'), LOUVRE = hex('#2b2a27');
const LOT = [[41.5, -46.1], [-50.5, -44.5], [-49.9, -12.8], [-42.2, -12.9], [-41.7, 8.8], [-49.4, 9], [-48.3, 73.8], [-8.2, 73.1], [-8.3, 69.1], [14.4, 68.7], [14.5, 72.8], [43.6, 72.2], [42.4, 8.6], [36.6, 8.2], [36.2, -15.1], [42, -15]];
const TUBES = [
  [[[-34.1, -37], [-33.6, -13.8], [-10.4, -14.3], [-10.8, -37.4]], 200], [[[13.7, 8.6], [14.1, 32], [37, 31.8], [36.6, 8.2]], 200],
  [[[12.8, -37.8], [13.2, -14.7], [36.2, -15.1], [35.6, -38.3]], 260], [[[-33.2, 9.5], [-32.6, 33], [-8.8, 32.5], [-9.3, 9]], 260],
  [[[12.8, -37.8], [-10.8, -37.4], [-10.4, -14.3], [13.2, -14.7]], 355], [[[13.2, -14.7], [13.7, 8.6], [36.6, 8.2], [36.2, -15.1]], 355], [[[-9.3, 9], [-8.8, 32.5], [14.1, 32], [13.7, 8.6]], 355],
  [[[-33.6, -13.8], [-33.2, 9.5], [13.7, 8.6], [13.2, -14.7]], 442],
];

export function build(M) {
  // the curtain wall: black aluminium mullions, bronze glass, the floor lines (2 bays x 4 floors per repeat)
  M.tex('wall', () => {
    const c = new Canvas(32, 64, BRONZE);
    c.map((x, y) => mix(BRONZE, hex('#6a5f55'), 0.25 * (1 - (y % 16) / 16)));
    for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 1.6, 64, BLACK);
    for (let r = 0; r < 4; r++) c.rect(0, r * 16 + 14, 32, 2, BLACK);
    c.fmt = 'ci8'; return c;
  });
  M.tex('wall_far', () => { const c = new Canvas(16, 16, mix(BRONZE, BLACK, 0.4)); for (let k = 0; k < 4; k++) c.rect(k * 4, 0, 0.8, 16, BLACK); c.fmt = 'ci4'; return c; });
  // the mechanical belts (louvres) as a band material
  M.tex('louvre', () => { const c = new Canvas(16, 16, LOUVRE); for (let k = 0; k < 8; k++) c.rect(0, k * 2, 16, 0.8, scale(LOUVRE, 1.5)); c.fmt = 'ci4'; return c; });
  const wall = M.near ? M.mat('wall', { tex: 'wall', texM: [6, 15.6] }) : M.mat('wall_far', { tex: 'wall_far', texM: [12, 15.6] });
  const louvre = M.mat('louvre', { tex: 'louvre', texM: [6, 4] });
  const roof = M.mat('roof', { color: hex('#4a4844') });
  const ant = M.mat('antenna', { color: hex('#d8d8d4') });
  const podium = M.mat('podium', { color: mix(BLACK, BRONZE, 0.6) });

  // the podium on the lot, the nine tubes, the belts (29-31, 64-65, 88-89, 104-106 floors) as louvred bands
  extrude(M, podium, ccwRing(LOT), -3, 7, { top: roof });
  M.colPrism(ccwRing(LOT), -3, 7, { topKind: 'roof' });
  // (the bundle as four stacked tiers of the tubes' union: no walls between touching tubes)
  const [x0, x1, x2, x3] = [-33.6, -10.4, 13.5, 36.6], [z0, z1, z2, z3] = [-37.6, -14.5, 8.8, 32.3];
  stack(M, [
    { ring: [[x0, z0], [x0, z3], [x3, z3], [x3, z0]], y0: 7, y1: 200, mat: wall, roofMat: roof },
    { ring: [[x1, z0], [x3, z0], [x3, z2], [x2, z2], [x2, z3], [x0, z3], [x0, z1], [x1, z1]], y0: 200, y1: 260, mat: wall, roofMat: roof },
    { ring: [[x1, z0], [x2, z0], [x2, z1], [x3, z1], [x3, z2], [x2, z2], [x2, z3], [x1, z3], [x1, z2], [x0, z2], [x0, z1], [x1, z1]], y0: 260, y1: 355, mat: wall, roofMat: roof },
    { ring: [[x0, z1], [x0, z2], [x2, z2], [x2, z1]], y0: 355, y1: 442, mat: wall, roofMat: roof },
  ]);
  if (!M.far) for (const [y, r] of [[118, [[x0, z0], [x0, z3], [x3, z3], [x3, z0]]], [254, [[x1, z0], [x2, z0], [x2, z1], [x3, z1], [x3, z2], [x2, z2], [x2, z3], [x1, z3], [x1, z2], [x0, z2], [x0, z1], [x1, z1]]], [348, [[x1, z0], [x2, z0], [x2, z1], [x3, z1], [x3, z2], [x2, z2], [x2, z3], [x1, z3], [x1, z2], [x0, z2], [x0, z1], [x1, z1]]], [418, [[x0, z1], [x0, z2], [x2, z2], [x2, z1]]]]) extrude(M, louvre, ccwRing(r).map(([x, z]) => [x * 1.004, z * 1.004]), y, y + 6);
  // the two antennas (white, red-lit bands)
  for (const [x, z] of [[3.6, -2.8], [-23.1, -2.4]]) M.with(() => {
    M.translate(x, 0, z);
    prism(M, ant, M.seg(8, 4), 2.4, 442, 470, { r1: 1.8, top: ant });
    prism(M, ant, M.seg(6, 4), 1.5, 470, 505, { r1: 0.9 });
    prism(M, ant, 4, 0.8, 505, 527, { r1: 0.2 });
    if (!M.far) for (const y of [462, 490, 512]) prism(M, M.mat('red', { color: hex('#b33a2c') }), M.seg(6, 4), 2.6 - (y - 462) * 0.03, y, y + 1.2, { top: ant });
  });
  M.footprint(ccwRing(LOT));
  M.solid(ccwRing(LOT));
  M.proxy(ccwRing(TUBES[7][0]), 442);
  M.spot('view', [0, 1.7, 110]);
  M.spot('star', [-10, 442.2, -2.6]);
  void polyFill;
}
