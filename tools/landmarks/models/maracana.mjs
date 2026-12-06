// Maracana (Estadio Jornalista Mario Filho), Rio de Janeiro (1950; rebuilt 2013): the great oval bowl -- the outer
// ring of slender concrete pillars, the white tensile membrane roof (2013) running round the whole rim, the single
// tier of blue, yellow and white seats falling to the pitch. Outline: the grandstand ring OSM relation 5588917
// (~292 x 308 m; the complex is relation 4587734); the pitch along the model's z axis.
import { polyFill, rect, ngon } from '../lib/shapes.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'maracana', name: 'Maracana', wikidata: 'Q155174',
  lat: -22.912167, lon: -43.230164, bearing: 62.8, heightM: 32,
  osm: ['relation/4587734', 'relation/5588917'], refRadius: 260, fit: { enabled: false },
  lodM: { near: 60, mid: 240, far: 520 },
};
const CONC = hex('#cfcac0'), WHITE = hex('#f2f2ee'), BLUE = hex('#2b55a6'), YELLOW = hex('#e8c02c'), GRASS = hex('#4c8a3a');
const CX = -1.6, CZ = 1.25, RX = 146, RZ = 154;

export function build(M) {
  M.tex('pillars', () => { const c = new Canvas(32, 32, mix(CONC, hex('#3c3c3a'), 0.55)); for (let k = 0; k < 4; k++) c.rect(k * 8 + 2, 0, 3, 32, CONC); c.rect(0, 0, 32, 3, CONC); for (const y of [12, 21]) c.rect(0, y, 32, 1.5, scale(CONC, 0.9)); c.fmt = 'ci8'; return c; });
  M.tex('seats', () => { const c = new Canvas(32, 32, BLUE); for (let r = 0; r < 8; r++) { c.rect(0, r * 4 + 3, 32, 1, scale(BLUE, 0.6)); } c.rect(0, 0, 32, 8, YELLOW); c.rect(0, 8, 32, 3, WHITE); c.fmt = 'ci4'; return c; });
  M.tex('pitch', () => { const c = new Canvas(32, 32, GRASS); for (let k = 0; k < 4; k++) c.rect(0, k * 8, 32, 4, scale(GRASS, 1.12)); c.fmt = 'ci4'; return c; });
  const pillars = M.far ? M.mat('conc_far', { color: mix(CONC, hex('#3c3c3a'), 0.3) }) : M.mat('pillars', { tex: 'pillars', texM: [8, 27] , cmt: 2 });
  const seats = M.far ? M.mat('seats_far', { color: BLUE }) : M.mat('seats', { tex: 'seats', texM: [6, 30] });
  const pitch = M.mat('pitch', { tex: 'pitch', texM: [20, 20] });
  const roof = M.mat('roof', { color: WHITE });
  const under = M.mat('under', { color: hex('#b9b8b2') });
  const lines = M.mat('lines', { color: hex('#eef2ea') });
  const n = M.near ? 32 : M.mid ? 24 : 16;
  const E = (f, a) => [CX + Math.cos(a) * RX * f, CZ + Math.sin(a) * RZ * f];
  // the stands' cross-section (fraction of the outer ellipse, height): the pitch edge to the rim
  const sec = [[0.44, 1.0], [0.47, 2.6], [0.72, 15], [0.93, 26.5]];
  for (let k = 0; k < n; k++) {
    const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2;
    const P = (f, a, y) => { const [x, z] = E(f, a); return [x, y, z]; };
    // the outer facade (pillars) and the roof membrane (a sloping ring), its underside
    M.quad(pillars, P(1, a1, -2), P(1, a0, -2), P(1, a0, 27), P(1, a1, 27), { uv: [[0, 29], [RX * 0.13, 29], [RX * 0.13, 0], [0, 0]] });
    M.quad(roof, P(1.01, a1, 32), P(1.01, a0, 32), P(0.66, a0, 30), P(0.66, a1, 30));
    M.quad(under, P(0.66, a1, 29.6), P(0.66, a0, 29.6), P(1.0, a0, 27), P(1.0, a1, 27));
    // the stands (inner faces up), the rim walkway from the top of the seats to the facade
    for (let s = 0; s + 1 < sec.length; s++) { const [f0, y0] = sec[s], [f1, y1] = sec[s + 1]; M.quad(s === 0 ? under : seats, P(f0, a0, y0), P(f0, a1, y0), P(f1, a1, y1), P(f1, a0, y1)); }
    M.quad(under, P(0.93, a0, 26.5), P(0.93, a1, 26.5), P(1, a1, 27), P(1, a0, 27));
    if (M.near) {
      M.colQuad('wall', P(1, a1, -2), P(1, a0, -2), P(1, a0, 27), P(1, a1, 27));
      for (let s = 0; s + 1 < sec.length; s++) { const [f0, y0] = sec[s], [f1, y1] = sec[s + 1]; M.colQuad('floor', P(f0, a0, y0), P(f0, a1, y0), P(f1, a1, y1), P(f1, a0, y1)); }
      M.colQuad('roof', P(1.01, a1, 32), P(1.01, a0, 32), P(0.66, a0, 30), P(0.66, a1, 30));
    }
  }
  // the pitch and its surrounds (inside the lowest ring), the lines
  const inner = []; for (let k = 0; k < n; k++) inner.push(E(0.44, (k / n) * Math.PI * 2));
  polyFill(M, pitch, ccwRing(inner), 1.0);
  M.colFloor(ccwRing(inner), 1.0, 'floor');
  if (!M.far) for (const [x0, z0, x1, z1] of [[-34, -52.5, 34, -52.1], [-34, 52.1, 34, 52.5], [-34, -52.5, -33.6, 52.5], [33.6, -52.5, 34, 52.5], [-34, -0.2, 34, 0.2]]) polyFill(M, lines, ccwRing(rect(CX + x0, CZ + z0, CX + x1, CZ + z1)), 1.03);
  const outer = []; for (let k = 0; k < 24; k++) outer.push(E(1, (k / 24) * Math.PI * 2));
  M.footprint(ccwRing(outer));
  M.solid(ccwRing(outer));
  M.proxy(ccwRing(outer), 27, { roofed: false });
  M.spot('view', [CX, 27.2, CZ + 140]);
  void ngon;
}
