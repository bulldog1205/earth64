// The Shard, London Bridge (2012, Renzo Piano): a 310 m glass pyramid of eight tilted glass facets ("shards") that
// do not meet at the top, leaving the splintered open crown; the facets' fritted glass catches the sky. Taller than
// the level's room: modelled at full size, applyLandmarks scales it uniformly. Model frame: the tower's centre, x
// along the long side (compass 128 deg), bearing 38.1; footprint = OSM way 31110737 (with the podium).
import { box, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'the_shard', name: 'The Shard', wikidata: 'Q18536',
  lat: 51.504398, lon: -0.086346, bearing: 38.1, heightM: 310,
  osm: ['way/31110737'], refRadius: 60,
  lodM: { near: 60, mid: 180, far: 450 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const GLASS = hex('#b5c6d3'), SKY = hex('#d9e4ec'), SHADE = hex('#6f8293'), FRAME = hex('#9ba4aa');

export function build(M) {
  M.tex('glass', () => {
    // the facets' floors: horizontal mullion lines every storey (3.3 m), vertical joints, sky reflected above
    const c = new Canvas(16, 32, GLASS);
    c.map((x, y, col) => (y % 8 === 0 ? FRAME : x % 8 === 0 ? scale(col, 0.9) : mix(col, SKY, 0.35 + 0.25 * Math.sin(y * 0.2))));
    c.fmt = 'ci4'; return c;
  });
  const glass = M.mat('glass', { tex: 'glass', texM: [6, 13.2] });
  const shade = M.mat('shade', { color: SHADE });
  const podium = M.mat('podium', { color: hex('#7d8288') });
  // eight facets: on each side of the base two shards, each a tilted quad leaning in to just short of the axis,
  // ending at its own height (the open crown); the base is a 54 x 38 m rectangle with cut corners
  const HX = 27, HZ = 19, SEG = M.near ? 6 : M.mid ? 4 : 2;
  const facets = [
    [[-HX, HZ - 8], [-6, HZ], 306], [[-6, HZ], [HX - 8, HZ], 290], [[HX - 8, HZ], [HX, 4], 300], [[HX, 4], [HX, -HZ + 8], 284],
    [[HX, -HZ + 8], [6, -HZ], 309], [[6, -HZ], [-HX + 8, -HZ], 296], [[-HX + 8, -HZ], [-HX, -4], 288], [[-HX, -4], [-HX, HZ - 8], 280],
  ];
  for (const [a, b, top] of facets) {
    // the facet narrows towards its top: points move towards the axis (leaving a 1.5 m gap) as it rises
    const P = (p, t, y) => [p[0] * (1 - t * 0.94), y, p[1] * (1 - t * 0.94)];
    for (let k = 0; k < SEG; k++) {
      const t0 = k / SEG, t1 = (k + 1) / SEG, y0 = top * t0 - 2 * (1 - t0), y1 = top * t1;
      const A0 = P(a, t0, y0), B0 = P(b, t0, y0), A1 = P(a, t1, y1), B1 = P(b, t1, y1);
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      M.quad(glass, A0, B0, B1, A1, { uv: [[0, y1 - y0], [L * (1 - t0 * 0.94), y1 - y0], [L * (1 - t1 * 0.94), 0], [0, 0]] });
      M.quad(shade, B1, B0, A0, A1);   // (the inside, seen through the open crown)
    }
  }
  box(M, podium, -40, -2, -28, 42, 8, 28, { skip: { bottom: true } });
  M.colBox(-40, -2, -28, 42, 8, 28, { topKind: 'floor' });
  M.colBox(-HX, 8, -HZ, HX, 240, HZ, { topKind: 'roof' });
  M.footprint(rect(-43.4, -30.6, 43.4, 30.6));
  M.solid(rect(-43, -30, 43, 30));
  M.proxy(rect(-HX, -HZ, HX, HZ), 240); M.proxy(rect(-40, -28, 42, 28), 8);
  M.spot('view', [0, 1.7, 160]);
}
