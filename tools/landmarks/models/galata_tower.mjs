// Galata Tower, Istanbul (1348): the round Genoese stone tower over Karaköy, 62.6 m. A tapering rubble-stone
// cylinder (16.45 m) with small arched windows in rows, the corbelled viewing gallery at 51.6 m with its arches and
// railing, the steep grey conical cap and the finial. Model frame: the tower's axis, bearing 0; OSM way 23236783.
import { prism, lathe, spire, ngon } from '../lib/shapes.mjs';
import { cylinder, annulus } from '../lib/facade.mjs';
import { Canvas, hex, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'galata_tower', name: 'Galata Tower', wikidata: 'Q91274',
  lat: 41.025634, lon: 28.974214, bearing: 0, heightM: 62.6,
  osm: ['way/23236783'], refRadius: 40,
  lodM: { near: 50, mid: 130, far: 280 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const STONE = hex('#a49b88'), DARK = hex('#6d665a'), CONE = hex('#5f6870'), GAL = hex('#d8d3c8');

export function build(M) {
  M.tex('stone', () => {
    // rubble stone courses, a small round-arched window per bay
    const c = new Canvas(32, 32, STONE);
    const N = noise2(3);
    c.map((x, y, col) => scale(col, (y % 4 === 0 ? 0.85 : 1) * (0.85 + 0.3 * N(x / 3, y / 2))));
    c.arch(13, 19, 26, 16, hex('#2e2b27'));
    c.fmt = 'ci4'; return c;
  });
  M.tex('gallery', () => { const c = new Canvas(16, 16, GAL); c.arch(3, 13, 16, 6, hex('#2e2b27')); c.rect(0, 12, 16, 1, DARK); c.fmt = 'ci4'; return c; });
  const stone = M.mat('stone', { tex: 'stone', texM: [5, 6] });
  const gallery = M.mat('gallery', { tex: 'gallery', texM: [1, 4.5], cmt: 2 });
  const cone = M.mat('cone', { color: CONE });
  const gal = M.mat('gal', { color: GAL });
  const n = M.near ? 20 : M.mid ? 14 : 10;
  cylinder(M, stone, 8.4, -2, 46, n, { r1: 7.6, reps: Math.round(n * 0.8) });
  // the corbels and the gallery floor, the arcaded top storey, the railing
  cylinder(M, gal, 7.6, 46, 48.5, n, { r1: 8.6, reps: 1 });
  annulus(M, gal, 7.2, 8.6, 48.5, n);
  cylinder(M, gallery, 7.2, 48.5, 53, n, { reps: 16 });
  if (!M.far) cylinder(M, M.mat('rail', { color: DARK }), 8.6, 48.5, 49.6, n, { reps: 1 });
  // the conical cap and the finial
  lathe(M, cone, [[7.8, 53], [6.5, 55], [0.2, 62]], { segs: n });
  if (!M.far) prism(M, gal, 4, 0.08, 62, 63.2, { a0: 45 });
  M.colPrism(ngon(12, 8.3, 0), -2, 48.5, { topKind: 'floor' });
  M.colPrism(ngon(12, 7.2, 0), 48.5, 53, { topKind: 'roof' });
  M.footprint(ngon(16, 8.6, 0));
  M.solid(ngon(12, 8.8, 0));
  M.proxy(ngon(12, 8.2, 0), 53);
  M.spot('view', [0, 1.7, 45]);
  M.spot('star', [0, 48.6, 8]);
  void spire;
}
