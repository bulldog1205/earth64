// Estadio Azteca, Mexico City (1966, Pedro Ramirez Vazquez): the huge concrete bowl ringed outside by tall exposed
// vertical concrete frames, the spiral access ramps, two steep tiers of seats (blue and orange), the thin
// cantilevered roof ring over the upper tier, the pitch. On the stadium's OSM area (way 4758704), placed by its
// anchor; the pitch along the model's z (bearing 6.4).
import { prism, around, lathe } from '../lib/shapes.mjs';
import { bowl } from '../lib/stadium.mjs';
import { tube } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'estadio_azteca', name: 'Estadio Azteca', wikidata: 'Q320454',
  lat: 19.302861, lon: -99.150528, bearing: 6.4, heightM: 48,
  osm: ['way/4758704'], refRadius: 200, fit: { enabled: false },
  lodM: { near: 60, mid: 240, far: 520 },
};
const CONC = hex('#cfcac0'), PIER = hex('#bdb7ab'), ROOF = hex('#e5e5e2'), BLUE = hex('#21409a'), ORANGE = hex('#e06b20'), GRASS = hex('#4f8f3a');

export function build(M) {
  // the facade: the exposed concrete frames (piers) with dark gaps between them
  M.tex('frames', () => { const c = new Canvas(32, 32, mix(hex('#3a3c3e'), CONC, 0.35)); for (let k = 0; k < 4; k++) c.rect(k * 8 + 2, 0, 4, 32, PIER); for (const y of [10, 21]) c.rect(0, y, 32, 2, CONC); c.fmt = 'ci4'; return c; });
  M.tex('seats', () => { const c = new Canvas(16, 16, BLUE); for (let r = 0; r < 8; r++) c.rect(0, r * 2 + 1, 16, 0.6, scale(BLUE, 0.6)); c.rect(0, 0, 16, 5, ORANGE); c.fmt = 'ci4'; return c; });
  const facade = M.far ? M.mat('conc_far', { color: CONC }) : M.mat('frames', { tex: 'frames', texM: [9, 48], cmt: 2 });
  const seats = M.far ? M.mat('seats_far', { color: BLUE }) : M.mat('seats', { tex: 'seats', texM: [8, 8] });
  const { outline } = bowl(M, { rx: 125, rz: 145, facade, stands: seats, roof: M.mat('roof', { color: ROOF }), under: M.mat('under', { color: scale(CONC, 0.75) }), field: M.mat('pitch', { color: GRASS }), h: 46, roofH: 48, roofIn: 0.86, sections: [[0.5, 1], [0.53, 3], [0.74, 22], [0.76, 25], [0.95, 44]] });
  // the spiral ramps outside (four, near / mid)
  if (!M.far) around(4, (a) => M.with(() => { M.rotateY(a + 45); M.translate(142, 0, 0); const pts = []; for (let k = 0; k <= 12; k++) { const t = k / 12, ang = t * Math.PI * 4; pts.push([Math.cos(ang) * 6, t * 30, Math.sin(ang) * 6]); } tube(M, M.mat('ramp', { color: CONC }), pts, 1.6, { segs: 4 }); }));
  M.footprint(outline);
  M.solid(outline);
  M.proxy(outline, 46, { roofed: false });
  M.spot('view', [0, 1.7, 190]);
  void prism; void lathe;
}
