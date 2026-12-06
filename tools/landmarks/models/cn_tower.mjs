// CN Tower, Toronto (1976): a hexagonal concrete core braced by three tapering fluted legs (a Y in plan) to the
// main pod at 330-370 m (the white doughnut with the dark window bands of the observation decks and the 360
// restaurant, the microwave drums under it), the core on to the SkyPod at 447 m and the antenna to 553.3 m. Plans
// from OSM (way 32742038 the base, 288273458-461 the legs and core, 288273793-795 the main pod, 288273454 the
// SkyPod, 288273451-456 the antenna); the model is drawn full size: a level needs a ~700 m rectangle to hold it
// 1:1 (smaller rectangles scale it, lmplace.js).
import { prism, box, extrude, polyFill, lathe, around } from '../lib/shapes.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'cn_tower', name: 'CN Tower', wikidata: 'Q134883',
  lat: 43.642588, lon: -79.387088, bearing: 0, heightM: 553.33,
  osm: ['way/32742038', 'way/288273458', 'way/288273459', 'way/288273460', 'way/288273461', 'way/288273793', 'way/288273794', 'way/288273795', 'way/288273454', 'way/288273451', 'way/288273452', 'way/288273453', 'way/288273455', 'way/288273456'],
  refRadius: 90,
  lodM: { near: 90, mid: 330, far: 800 },
  budget: { far: 760 },
  unitsPerM: 32, // (553 m: Int16 at 1/32 m holds +-1024 m)
};

const CONC = hex('#cfcbc2'), CONC_D = hex('#a7a39a'), GLASS = hex('#2b333c'), WHITE = hex('#e8e6e0');
const BASE = [[-22.7, -3.5], [-23.2, -0.5], [-22.6, 5], [-20.7, 10.2], [-17.6, 14.9], [-13.5, 18.6], [-8.6, 21.3], [-3.2, 22.8], [2.3, 22.9], [4, 28.1], [9.6, 26.6], [8.8, 21.2], [12.9, 19.2], [17.2, 15.5], [20.4, 11], [22.5, 5.9], [23.3, 0.4], [22.7, -5.2], [20.9, -10.4], [19, -13.2], [23.3, -18.1], [19.2, -22.1], [14.2, -18.2], [8.7, -21.5], [3.3, -22.9], [-2.3, -23], [-7.8, -21.8], [-12.8, -19.3], [-17, -15.7], [-20.8, -10], [-27, -11.3], [-28.5, -5.7]]; // (OSM way 32742038)
const CORE = [[3.8, -9.9], [-7.8, -7.4], [-10.2, 1.5], [-2.2, 9.6], [6.7, 7.2], [10.3, -3.5]];
const LEGS = [-43.4, 76, -163]; // (directions of the three legs, degrees clockwise from +x seen from above)

export function build(M) {
  // ---- textures
  // the legs and the core: board-marked concrete with the vertical flutes (shadow lines)
  M.tex('concrete', () => {
    const c = new Canvas(32, 32, CONC);
    c.grain(0.06, 2, 4);
    for (let k = 0; k < 4; k++) c.rect(k * 8 + 3, 0, 1.4, 32, scale(CONC, 0.8)), c.rect(k * 8 + 4.4, 0, 1, 32, scale(CONC, 1.06));
    c.rect(0, 31, 32, 1, scale(CONC, 0.9)); c.fmt = 'ci8'; return c;
  });
  // the pod's window bands: dark glass between white mullions
  M.tex('podglass', () => {
    const c = new Canvas(32, 16, GLASS);
    c.map((x, y) => mix(GLASS, hex('#5e7d98'), 0.45 * (1 - y / 16)));
    for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 1.2, 16, WHITE);
    c.rect(0, 0, 32, 1, WHITE); c.rect(0, 15, 32, 1, WHITE); c.fmt = 'ci8'; return c;
  });
  // the glass-fronted lifts running up one face of the core
  M.tex('lift', () => {
    const c = new Canvas(16, 32, mix(GLASS, hex('#6a8aa6'), 0.3));
    for (let k = 0; k < 8; k++) c.rect(0, k * 4, 16, 0.8, scale(CONC, 0.9));
    c.rect(7, 0, 2, 32, CONC_D); c.fmt = 'ci4'; return c;
  });
  const conc = M.mat('concrete', { tex: 'concrete', texM: [4, 4] });
  const plain = M.mat('conc_plain', { color: CONC });
  const white = M.mat('white', { color: WHITE });
  const glassB = M.mat('podglass', { tex: 'podglass', texM: [5, 4], cmt: 2 });
  const lift = M.mat('lift', { tex: 'lift', texM: [3.5, 8] });
  const dark = M.mat('dark', { color: GLASS });
  const antW = M.mat('antenna', { color: hex('#d9d6cf') });
  const antR = M.mat('antenna_red', { color: hex('#b8442f') });

  // ---- the base: a low drum between the legs (the entrance level), its roof a terrace
  const nb = M.seg(24, 8);
  prism(M, M.far ? plain : glassB, nb, 21.5, -2, 6, { top: M.near ? plain : null, smooth: true, uvU: 135 });
  if (!M.far) prism(M, plain, nb, 22.2, 6, 7.2, { top: plain, smooth: true });
  M.colPrism(ccwRing(BASE), -2, 7.2, { topKind: 'floor' });
  // ---- the core: the hexagon to the SkyPod (it narrows a little above the main pod)
  const coreUp = CORE.map(([x, z]) => [x * 0.82, z * 0.82]);
  extrude(M, conc, ccwRing(CORE), -2, 370, { c: null });
  extrude(M, conc, ccwRing(coreUp), 370, 447, { top: plain });
  // the lift shaft's glass strip on the face between the legs
  if (!M.far) M.with(() => { M.rotateY(16); M.quad(lift, [-2.2, 7, 9.0], [2.2, 7, 9.0], [2.2, 342, 9.0], [-2.2, 342, 9.0], { uv: [[0, 335], [3.5, 335], [3.5, 0], [0, 0]] }); });
  // ---- the three legs: wedges from the core, wide at the foot (tip 29 m out) tapering into the core at 335 m
  const prof = [[0, 29.5], [20, 28.2], [60, 24.6], [110, 20.4], [170, 15.8], [230, 12.2], [290, 9.6], [335, 7.5]]; // (y, tip radius)
  const P = M.far ? prof.filter((_, i) => i % 2 === 0 || i === prof.length - 1) : prof;
  for (const dir of LEGS) M.with(() => {
    M.rotateY(dir);
    const hw = (r) => 2.7 + (r - 7.5) * 0.08; // (half width: 4.4 at the foot, 2.7 at the top)
    for (let k = 0; k + 1 < P.length; k++) {
      const [y0, r0] = P[k], [y1, r1] = P[k + 1];
      // outer face (sloped), the two sides
      M.quad(conc, [r0, y0, hw(r0)], [r0, y0, -hw(r0)], [r1, y1, -hw(r1)], [r1, y1, hw(r1)], { uv: [[0, y1 - y0], [2 * hw(r0), y1 - y0], [2 * hw(r1), 0], [0, 0]] });
      M.quad(conc, [5, y0, hw(5) + 0.6], [r0, y0, hw(r0)], [r1, y1, hw(r1)], [5, y1, hw(5) + 0.6]);
      M.quad(conc, [r0, y0, -hw(r0)], [5, y0, -hw(5) - 0.6], [5, y1, -hw(5) - 0.6], [r1, y1, -hw(r1)]);
    }
    M.quad(plain, [7.5, 335, 2.7], [7.5, 335, -2.7], [5, 337, -2.6], [5, 337, 2.6]);
    if (M.near) M.colQuad('wall', [29.5, -2, 4.4], [29.5, -2, -4.4], [24.6, 60, -4.1], [24.6, 60, 4.1]);
  });
  // ---- the main pod: microwave drums and the dish underneath, the observation level, the white band, the
  // restaurant's windows, the roof dish (a lathe profile, r, y)
  M.with(() => {
    const ns = M.seg(32, 10);
    lathe(M, white, [[9, 329], [15, 331], [20.5, 334], [22.9, 337.5]], { segs: ns });
    lathe(M, M.far ? dark : glassB, [[22.9, 337.5], [24.1, 341.5], [24.4, 345]], { segs: ns, uvU: 150 });
    lathe(M, white, [[24.4, 345], [25.0, 346.2], [25.0, 349], [24.5, 350.2]], { segs: ns });
    lathe(M, M.far ? dark : glassB, [[24.5, 350.2], [24.0, 354], [23.3, 357.5]], { segs: ns, uvU: 150 });
    lathe(M, white, [[23.3, 357.5], [22.4, 359.5], [20.6, 361], [19.8, 364.5], [15.5, 366.5], [9, 367.5]], { segs: ns });
    // the microwave drums (white radomes) round the underside
    if (!M.far) around(M.near ? 12 : 6, (a) => M.with(() => { M.rotateY(a + 15); M.translate(15.5, 0, 0); prism(M, white, M.seg(8, 5), 2.1, 326, 332, { bottom: white, smooth: true }); }));
  });
  // ---- the SkyPod (446-457 m) and the antenna to 553 m
  M.with(() => {
    const ns = M.seg(20, 8);
    lathe(M, white, [[7, 437], [11, 441], [12.7, 443.5]], { segs: ns });
    lathe(M, M.far ? dark : glassB, [[12.7, 443.5], [12.9, 447.5]], { segs: ns, uvU: 80 });
    lathe(M, white, [[12.9, 447.5], [12.2, 451], [9.5, 454], [5.6, 457]], { segs: ns });
    const na = M.seg(10, 5);
    prism(M, antW, na, 5.2, 457, 490, { r1: 4.6, smooth: true });
    prism(M, antW, na, 4.2, 490, 510, { r1: 3.4, smooth: true, top: antW });
    prism(M, antW, na, 2.6, 510, 530, { r1: 1.9, smooth: true, top: antW });
    prism(M, antR, M.seg(8, 4), 1.4, 530, 541, { r1: 0.9, smooth: true });
    prism(M, antW, M.seg(6, 4), 0.8, 541, 553.3, { r1: 0.15, smooth: true });
    if (!M.far) for (const y of [470, 500, 520]) prism(M, antR, na, 5.4 - (y - 470) * 0.07, y, y + 2.5, { smooth: true });
  });

  // ---- placement data
  M.footprint(BASE);
  M.solid(BASE);
  M.proxy(BASE, 8);
  M.proxy(ccwRing(CORE), 447);
  M.spot('view', [0, 1.7, 90]);
  void box; void polyFill; void extrude; void mix;
}
