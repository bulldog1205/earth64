// The White House, Washington D.C. (1800, James Hoban; porticoes 1824/1829): the Executive Residence, a Palladian
// block of white-painted Aquia sandstone, 52 x 26 m: rusticated ground (basement) storey, the State and the private
// floors with alternating triangular and segmental window pediments, a cornice and balustrade hiding the low hipped
// roof and its chimneys. To the north (Pennsylvania Avenue, -z here) the porte-cochere portico, four Ionic columns
// under a pediment; to the south (the Ellipse, +z) the semicircular portico of six Ionic columns with the Truman
// Balcony. Outline and parts: OSM relation 19761182, ways 257920156 (north portico), 257920173 / 257920202 (south
// portico), 257920157 (roof), 257920188-198 (chimneys).
import { prism, box, extrude, polyFill, lathe, column, stairs, rect, around } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'white_house', name: 'White House', wikidata: 'Q35525',
  lat: 38.897676, lon: -77.036553, bearing: 0, heightM: 21.3,
  osm: ['relation/19761182', 'way/257920185', 'way/257920182', 'way/257920157', 'way/257920156', 'way/257920203', 'way/257920202', 'way/257920173'],
  refRadius: 80,
  lodM: { near: 55, mid: 150, far: 300 },
};

const WHITE = hex('#f3f1ea'), WHITE_D = hex('#cfcbbf'), GLASS = hex('#2c3438'), ROOF = hex('#7e858a');
const X0 = -26, X1 = 26, Z0 = -12.8, Z1 = 13.4; // (the block, centred)
const OUT = [[-8.9, 15.5], [-6.2, 18.5], [-3, 20.5], [-0.1, 21], [1.1, 20.9], [3, 20.3], [5.7, 18.7], [8, 16.7], [9.4, 13.6], [26.1, 13.6], [26, -12.7], [8.6, -12.7], [8.6, -25.7], [-7.9, -25.7], [-7.9, -12.8], [-26, -12.8], [-26, 13.6], [-9.6, 13.6]];

export function build(M) {
  // ---- textures
  // a pair of window bays (8.4 x 18 m): rusticated ground storey with its window, the State floor's windows under a
  // triangular (left) and a segmental (right) pediment, the second floor's, the cornice and the balustrade
  M.tex('facade', () => {
    const c = new Canvas(64, 64, WHITE), W = (s) => scale(WHITE, s);
    const py = (m) => Math.round(64 - (m / 18) * 64); // metres from the ground -> texel row
    for (let y = py(5.5); y < 64; y++) if (y % 3 === 0) c.rect(0, y, 64, 0.7, W(0.86)); // (rustication)
    c.rect(0, py(5.6), 64, 1.4, W(0.84));                                                 // string course
    c.rect(0, py(16.6), 64, 1.8, W(0.8)); c.rect(0, py(16.1), 64, 1, W(0.9));              // cornice
    for (let k = 0; k < 16; k++) c.rect(k * 4 + 1.3, py(18) + 0.5, 1.6, 4, W(0.97)), c.rect(k * 4, py(18) + 4.3, 4, 0.6, W(0.82)); // balusters
    c.rect(0, py(18), 64, 0.6, W(0.85));
    for (let b = 0; b < 2; b++) {
      const x = b * 32 + 10, w = 12;
      c.rect(x, py(4.3), w, py(1.2) - py(4.3), GLASS); c.rect(x + w / 2 - 0.4, py(4.3), 0.8, py(1.2) - py(4.3), W(0.95));       // ground
      c.rect(x, py(10.2), w, py(6.4) - py(10.2), GLASS); c.rect(x + w / 2 - 0.4, py(10.2), 0.8, py(6.4) - py(10.2), W(0.95));  // State floor
      c.rect(x - 1, py(10.2) - 0.8, w + 2, 1.2, W(0.85));
      if (b === 0) c.poly([[x - 2, py(10.6)], [x + w + 2, py(10.6)], [x + w / 2, py(10.6) - 4.5]], W(0.88)), c.poly([[x - 0.5, py(10.6) - 0.6], [x + w + 0.5, py(10.6) - 0.6], [x + w / 2, py(10.6) - 3.6]], W(1.0));
      else c.ellipse(x + w / 2, py(10.6), w / 2 + 2, 3.6, W(0.88)), c.rect(x - 3, py(10.6), w + 6, 3, WHITE), c.ellipse(x + w / 2, py(10.6) + 0.2, w / 2 + 0.6, 2.4, WHITE);
      c.rect(x, py(15.2), w, py(12.2) - py(15.2), GLASS); c.rect(x + w / 2 - 0.4, py(15.2), 0.8, py(12.2) - py(15.2), W(0.95));  // second floor
      c.rect(x - 1, py(12.2), w + 2, 0.8, W(0.85));
    }
    c.grain(0.025, 2, 7); c.fmt = 'ci8'; return c;
  });
  M.tex('roof', () => { const c = new Canvas(32, 32, ROOF); for (let k = 0; k < 8; k++) c.rect(k * 4, 0, 0.8, 32, scale(ROOF, 0.85)); c.grain(0.05, 2, 3); c.fmt = 'ci4'; return c; });
  M.tex('rail', () => { const c = new Canvas(16, 16, WHITE); c.rect(0, 0, 16, 2, WHITE_D); c.rect(0, 14, 16, 2, WHITE_D); c.cut((x, y) => y > 2 && y < 14 && (x % 4) > 2.2); c.fmt = 'ci4'; return c; });
  M.tex('lawn', () => { const c = new Canvas(32, 32, hex('#6f9a4e')); c.grain(0.12, 2, 5); c.fmt = 'ci4'; return c; });
  const facade = M.mat('facade', { tex: 'facade', texM: [8.4, 18], cmt: 2 });
  const white = M.mat('white', { color: WHITE });
  const shade = M.mat('shade', { color: WHITE_D });
  const roof = M.mat('roof', { tex: 'roof', texM: [4, 4] });
  const rail = M.mat('rail', { tex: 'rail', texM: [1.2, 1.2], layer: 'alpha', cull: false, cmt: 2 });
  const glass = M.mat('glass', { color: GLASS });

  // ---- the block: 52 x 26 m to the cornice (16.5) and the balustrade (18)
  const ring = rect(X0, Z0, X1, Z1);
  extrude(M, facade, ring, -2, 18, { u0: 2.1 });
  M.colPrism(ring, -2, 18, { top: false });
  // the roof: low hip from 18 to 21 behind the balustrade, the eight chimneys
  const rx0 = X0 + 3.5, rx1 = X1 - 3.5, rz0 = Z0 + 3.5, rz1 = Z1 - 3.5;
  polyFill(M, roof, rect(X0 + 0.3, Z0 + 0.3, X1 - 0.3, Z1 - 0.3), 17.2);
  const RH = 21.2, ri = 6.5;
  const top = [[rx0 + ri, (rz0 + rz1) / 2], [rx1 - ri, (rz0 + rz1) / 2]];
  M.quad(roof, [rx0, 17.2, rz1], [rx1, 17.2, rz1], [top[1][0], RH, top[1][1]], [top[0][0], RH, top[0][1]]);
  M.quad(roof, [rx1, 17.2, rz0], [rx0, 17.2, rz0], [top[0][0], RH, top[0][1]], [top[1][0], RH, top[1][1]]);
  M.tri(roof, { p: [rx0, 17.2, rz0] }, { p: [rx0, 17.2, rz1] }, { p: [top[0][0], RH, top[0][1]] });
  M.tri(roof, { p: [rx1, 17.2, rz1] }, { p: [rx1, 17.2, rz0] }, { p: [top[1][0], RH, top[1][1]] });
  M.colQuad('roof', [X0, 18, Z1], [X1, 18, Z1], [X1, 18, Z0], [X0, 18, Z0]);
  for (const [x, z] of [[-12.9, -7.9], [-6.8, -8], [6.7, -7.9], [12.3, -8], [-12.9, 6.7], [-4.9, 6.7], [4.3, 6.8], [12.1, 6.8]]) {
    box(M, white, x - 0.9, 17, z - 0.6, x + 0.9, 23, z + 0.6, { skip: { bottom: true } });
    if (!M.far) box(M, shade, x - 1.05, 22.6, z - 0.75, x + 1.05, 23.1, z + 0.75);
  }
  // the inner balustrade (a rail behind the cornice, visible against the sky)
  if (M.near) extrude(M, rail, rect(X0 + 0.6, Z0 + 0.6, X1 - 0.6, Z1 - 0.6).reverse(), 16.6, 18);

  // ---- the north portico (porte-cochere, -z): a pediment on four front columns and two returns, steps
  M.with(() => {
    const x0 = -7.8, x1 = 8.5, z0 = -25.4, z1 = Z0, cy = 16.4;
    const cols = [x0 + 0.9, x0 + 5.1, x1 - 5.1, x1 - 0.9];
    if (!M.far) for (const x of cols) for (const z of [z0 + 1, z0 + 5]) M.with(() => { M.translate(x, 0, z); column(M, white, 0.62, 1.2, cy, { segs: M.seg(10, 6) }); });
    else for (const x of cols) box(M, white, x - 0.6, 1.2, z0 + 0.4, x + 0.6, cy, z0 + 1.6);
    // the entablature and the pediment (gable) with its tympanum, the roof back to the block
    box(M, white, x0, cy, z0, x1, cy + 1.6, z1, { skip: { s: true } });
    const pk = cy + 1.6 + 3.2, xm = (x0 + x1) / 2;
    M.tri(white, { p: [x0, cy + 1.6, z0] }, { p: [x1, cy + 1.6, z0] }, { p: [xm, pk, z0] }, { flip: true });
    M.quad(roof, [x1, cy + 1.6, z0], [x1, cy + 1.6, z1], [xm, pk, z1], [xm, pk, z0], { flip: true });
    M.quad(roof, [x0, cy + 1.6, z1], [x0, cy + 1.6, z0], [xm, pk, z0], [xm, pk, z1], { flip: true });
    M.quad(shade, [x0, cy, z1], [x1, cy, z1], [x1, cy, z0], [x0, cy, z0]);
    // the floor (the portico's terrace) and the steps down to the drive
    box(M, white, x0, -1, z0, x1, 1.2, z1, { skip: { bottom: true } });
    M.colBox(x0, -1, z0, x1, 1.2, z1, { topKind: 'floor' });
    if (M.near) stairs(M, white, xm, z0 - 2.1, 12, 2.1, 0, 1.2, { sides: white });
    // the door and its fanlight under the portico
    if (!M.far) M.quad(glass, [xm - 1.6, 1.2, Z0 - 0.02], [xm + 1.6, 1.2, Z0 - 0.02], [xm + 1.6, 7.0, Z0 - 0.02], [xm - 1.6, 7.0, Z0 - 0.02], { flip: true });
    M.solid(rect(x0, z0, x1, z1));
  });
  // ---- the south portico (+z): a half round of six Ionic columns on the arcaded ground storey, the Truman Balcony
  // at the second floor, the balustraded flat roof
  M.with(() => {
    const cx = 0.1, cz = Z1, R = 7.6, n = 6;
    const arc = (r, k, m) => { const a = Math.PI * (k / m); return [cx - Math.cos(a) * r, cz + Math.sin(a) * r]; };
    const ns = M.seg(14, 6);
    // the ground storey's curved wall (arcade) and its floor = the State floor terrace at 5.5 m
    const g = []; for (let k = 0; k <= ns; k++) g.push(arc(R + 0.6, k, ns));
    for (let k = 0; k < ns; k++) M.quad(facade, [g[k][0], -2, g[k][1]], [g[k + 1][0], -2, g[k + 1][1]], [g[k + 1][0], 5.5, g[k + 1][1]], [g[k][0], 5.5, g[k][1]], { uv: [[k * 1.6, 18 - 0], [(k + 1) * 1.6, 18], [(k + 1) * 1.6, 12.5], [k * 1.6, 12.5]] });
    polyFill(M, white, [...g, [cx + R + 0.6, cz]].reverse(), 5.5);
    M.colFloor(g, 5.5, 'floor');
    M.colPrism(g, -2, 5.5, { top: false });
    // the six columns (two storeys: 5.5 -> 16.4)
    for (let k = 0; k < n; k++) {
      const [x, z] = arc(R, (k + 0.5) * (ns / n), ns);
      if (!M.far) M.with(() => { M.translate(x, 0, z); column(M, white, 0.55, 5.5, 16.4, { segs: M.seg(10, 6) }); });
      else box(M, white, x - 0.5, 5.5, z - 0.5, x + 0.5, 16.4, z + 0.5);
    }
    // the Truman Balcony (second floor, 11.4 m) with its rail, the entablature ring and the roof
    const b = []; for (let k = 0; k <= ns; k++) b.push(arc(R + 0.1, k, ns));
    polyFill(M, white, [...b, [cx + R, cz]].reverse(), 11.4);
    polyFill(M, white, [...b, [cx + R, cz]], 11.2, { down: true });
    if (M.near) for (let k = 0; k < ns; k++) M.quad(rail, [b[k][0], 11.4, b[k][1]], [b[k + 1][0], 11.4, b[k + 1][1]], [b[k + 1][0], 12.4, b[k + 1][1]], [b[k][0], 12.4, b[k][1]]);
    const e = []; for (let k = 0; k <= ns; k++) e.push(arc(R + 0.9, k, ns));
    for (let k = 0; k < ns; k++) M.quad(white, [e[k][0], 16.4, e[k][1]], [e[k + 1][0], 16.4, e[k + 1][1]], [e[k + 1][0], 18.0, e[k + 1][1]], [e[k][0], 18.0, e[k][1]]);
    polyFill(M, white, [...e, [cx + R + 0.9, cz]].reverse(), 18.0);
    polyFill(M, shade, [...e, [cx + R + 0.9, cz]], 16.4, { down: true });
    // the curved wall behind the columns (the Blue Room's bow) with tall windows: the block's facade texture
    const w = []; for (let k = 0; k <= ns; k++) w.push(arc(R - 2.4, k, ns));
    for (let k = 0; k < ns; k++) M.quad(facade, [w[k][0], 5.5, w[k][1]], [w[k + 1][0], 5.5, w[k + 1][1]], [w[k + 1][0], 16.4, w[k + 1][1]], [w[k][0], 16.4, w[k][1]], { uv: [[k * 2.2, 12.5], [(k + 1) * 2.2, 12.5], [(k + 1) * 2.2, 1.6], [k * 2.2, 1.6]] });
    M.solid(g);
  });
  // ---- placement data
  M.footprint(OUT);
  M.solid(ring);
  M.proxy(ring, 18);
  M.spot('view', [0, 1.7, 60]);
  M.spot('star', [0.1, 18.2, Z1 + 4]);
  void prism; void lathe; void around; void mix;
}
