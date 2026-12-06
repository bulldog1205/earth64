// Tokyo Metropolitan Government Building No. 1, Shinjuku (1991, Kenzo Tange): 243 m, 48 storeys. One stepped slab
// that splits at floor 33 (150 m) into twin towers -- the cathedral front -- each tower's top turning into a
// smaller square rotated 45 degrees (the observatories at 202 m); facades of a dense grid of small windows in two
// granite tones (a circuit-board / kasuri pattern). Plan from OSM (way 89877471).
import { box, prism, polyFill, extrude, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'tokyo_metropolitan_govt', name: 'Tokyo Metropolitan Government Building', wikidata: 'Q1145093',
  lat: 35.6895, lon: 139.691711, bearing: -10.8, heightM: 243.4,
  osm: ['way/89877471'], refRadius: 120,
  lodM: { near: 70, mid: 180, far: 400 },
  budget: { near: 1600, mid: 700, far: 300 },
  aoDist: 14,
  maxEdge: { near: 50, mid: 100 },
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const LIGHT = hex('#c9c3b8'), DARK = hex('#7d7870'), GLASS = hex('#3f4a52');
const OSM = [[-9.8,54.4],[11,54.8],[10.9,48],[16.8,48],[16.6,41.9],[23,42.2],[23.2,22],[16.5,21.9],[16,-20.5],[23,-20.3],[23.3,-42.7],[16.4,-42.8],[16.4,-48.4],[9.7,-48.6],[9.7,-54.7],[-10.5,-54.7],[-10.6,-48.3],[-17.1,-48.2],[-17.1,-41.8],[-23.2,-41.7],[-22.9,-20.8],[-16.7,-20.6],[-16.9,21.7],[-22.8,21.8],[-22.1,42.3],[-16.6,42.4],[-16.3,48.3],[-9.7,48.3]]; // (OSM way 89877471)

export function build(M) {
  M.tex('grid', () => { const c = new Canvas(32, 32, LIGHT); c.map((x, y) => { const blk = ((x >> 3) + (y >> 3)) % 2; const base = blk ? LIGHT : mix(LIGHT, DARK, 0.5); return x % 4 === 1 && y % 4 === 1 ? mix(GLASS, LIGHT, 0.3) : scale(base, 1.08); }); c.fmt = 'ci4'; return c; });
  const grid = M.mat('grid', { tex: 'grid', texM: [12, 12] });
  const roof = M.mat('roof', { color: DARK });
  const ring = signedArea(OSM) < 0 ? OSM : OSM.slice().reverse();
  // ---- the slab to floor 33 (150 m) on the stepped OSM plan, a recessed band at the split
  extrude(M, grid, ring, -1, 150);
  polyFill(M, roof, ring, 150);
  M.colPrism(ring, -1, 150, { topKind: 'roof' });
  // ---- the twin towers (150 -> 202) and their rotated square tops (202 -> 243.4)
  for (const s of [-1, 1]) M.with(() => {
    M.translate(0, 0, s * 33);
    box(M, grid, -16.5, 150, -14.5, 16.5, 202, 14.5, { skip: { bottom: true } });
    prism(M, grid, 4, 15.5 * Math.SQRT2, 202, 236, { a0: 45 });
    prism(M, grid, 4, 18 * Math.SQRT2 * 0.72, 202, 236, { a0: 0 });
    prism(M, roof, 4, 12 * Math.SQRT2, 236, 243.4, { a0: 45, r1: 9 * Math.SQRT2, top: roof });
    M.colBox(-17, 150, -15, 17, 202, 15, { topKind: 'roof' });
  });
  // ---- placement
  M.footprint(ring);
  M.solid(ring);
  M.proxy(ring, 150); M.proxy(rect(-16.5, -47.5, 16.5, -18.5), 243); M.proxy(rect(-16.5, 18.5, 16.5, 47.5), 243);
  M.spot('view', [120, 1.7, 0]);
  void scale;
}
