// St Mark's Campanile, Venice (rebuilt 1912 as it was): the 98.6 m bell tower on Piazza San Marco. A plain square
// brick shaft (12 m) with five shallow pilaster strips per face to 50 m, the white Istrian-stone belfry with four
// arches per side, the attic with the lion of St Mark and the figure of Venice, the green pyramidal spire and the
// golden angel weathervane; the marble Loggetta at its foot. Model frame: the shaft's centre, its faces along x / z
// (compass 160 deg for x), bearing 70.2; footprint = OSM way 252637693.
import { box, prism, spire, statue, rect } from '../lib/shapes.mjs';
import { band, quadN } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'st_marks_campanile', name: "St Mark's Campanile", wikidata: 'Q754194',
  lat: 45.434039, lon: 12.339043, bearing: 70.2, heightM: 98.6,
  osm: ['way/252637693'], refRadius: 40,
  lodM: { near: 50, mid: 140, far: 300 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const BRICK = hex('#a9573f'), BRICK_S = hex('#7c3f2e'), STONE = hex('#ece6d8'), GREEN = hex('#6f9887'), GOLD = hex('#d4af37'), MARBLE = hex('#d9c7b0');

export function build(M) {
  M.tex('shaft', () => {
    // a face of the shaft (12 m wide): brick, five pilaster strips, a tiny window slit
    const c = new Canvas(32, 32, BRICK);
    c.map((x, y, col) => (y % 2 === 0 ? scale(col, 0.92) : col));
    for (let k = 0; k < 5; k++) c.rect(1 + k * 7, 0, 2.5, 32, scale(BRICK, 1.12));
    c.rect(15, 12, 1, 4, BRICK_S);
    c.fmt = 'ci4'; return c;
  });
  M.tex('belfry', () => { const c = new Canvas(32, 32, STONE); for (let k = 0; k < 4; k++) { c.arch(2 + k * 8, 7 + k * 8, 30, 10, hex('#3a3632')); c.rect(4 + k * 8, 10, 1, 20, STONE); } c.fmt = 'ci4'; return c; });
  M.tex('attic', () => { const c = new Canvas(32, 32, BRICK); c.rect(4, 4, 24, 24, STONE); c.ellipse(16, 18, 7, 6, GOLD); c.ellipse(11, 12, 3, 3, GOLD); c.fmt = 'ci4'; return c; });
  const shaft = M.mat('shaft', { tex: 'shaft', texM: [12, 12] });
  const belfry = M.mat('belfry', { tex: 'belfry', texM: [12.6, 8], cms: 2, cmt: 2 });
  const attic = M.mat('attic', { tex: 'attic', texM: [12, 8], cms: 2, cmt: 2 });
  const stone = M.mat('stone', { color: STONE });
  const green = M.mat('green', { color: GREEN });
  const gold = M.mat('gold', { color: GOLD });
  const marble = M.mat('marble', { color: MARBLE });
  const H = 6, B = 6.3;
  for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    quadN(M, shaft, [-H, -1, H], [H, -1, H], [H, 50, H], [-H, 50, H], { uv: [[0, 51], [12, 51], [12, 0], [0, 0]], cell: M.near ? 8 : 52 });
    M.quad(belfry, [-B, 51, B], [B, 51, B], [B, 59, B], [-B, 59, B], { uv: [[0, 8], [12.6, 8], [12.6, 0], [0, 0]] });
    M.quad(attic, [-H, 60, H], [H, 60, H], [H, 68, H], [-H, 68, H], { uv: [[0, 8], [12, 8], [12, 0], [0, 0]] });
  });
  band(M, stone, rect(-H, -H, H, H), 50, 51, 0.5, { slope: true });
  band(M, stone, rect(-B, -B, B, B), 59, 60, 0.4, { slope: true });
  band(M, stone, rect(-H, -H, H, H), 68, 69.5, 0.5, { slope: true });
  if (!M.far) for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => { M.translate(x * 5.8, 0, z * 5.8); prism(M, stone, 4, 0.5, 69.5, 72, { a0: 45 }); });
  spire(M, green, 4, 6 * Math.SQRT2, 69.5, 26, { a0: 45 });
  M.with(() => { M.translate(0, 95.5, 0); statue(M, gold, 3.1, { segs: M.near ? 5 : 4, pose: 1 }); });
  M.colBox(-H, -1, -H, H, 51, H, { topKind: 'floor' });
  // the Loggetta at the east foot: a small marble arcade with an attic
  if (!M.far) M.with(() => { M.rotateY(-90); box(M, marble, -7, -1, H, 7, 8.5, H + 4.5, { skip: { bottom: true, n: true } }); M.colBox(-7, -1, H, 7, 8.5, H + 4.5, { topKind: 'roof' }); });
  M.footprint(rect(-6.7, -6.2, 6.7, 6.2));
  M.solid(rect(-6.5, -6.5, 6.5, 6.5));
  M.proxy(rect(-H, -H, H, H), 69);
  M.spot('view', [0, 1.7, 60]);
}
