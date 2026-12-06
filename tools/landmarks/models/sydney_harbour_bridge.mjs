// Sydney Harbour Bridge ("the Coat Hanger", 1932, Dorman Long / John Bradfield): a steel through-arch in bridge
// grey, 503 m between the hinges, the top chord 134 m above the water; two arch trusses 30 m apart joined by
// lateral bracing over the 48.8 m deck (eight lanes, the railway, the footway), the deck hung from the arch by
// vertical hangers and carried on posts where the arch dips below it; at each end a pair of granite pylons (89 m)
// on the abutment towers, and the approach spans on granite piers. Modelled whole (1.13 km along the model's z
// axis, north = -z) and placed along the scene's bridge roads (SPEC.bridge). Axis from the OSM pylon pairs (ways
// 382401361 south, 1169740768 north: 27.7 degrees), the roads (Bradfield Highway, ways 171978153 / 388949144).
import { box, extrude, rect, around } from '../lib/shapes.mjs';
import { deck, truss, curtain, stations } from '../lib/bridge.mjs';
import { tube } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

const ZE = 566, ZA = 251.5, XA = 15, HW = 24.4;
export const SPEC = {
  id: 'sydney_harbour_bridge', name: 'Sydney Harbour Bridge', wikidata: 'Q54495',
  lat: -33.852282, lon: 151.210674, bearing: 27.7, heightM: 134,
  osm: ['relation/3178788', 'way/382401361', 'way/1169740768'], refRadius: 700,
  unitsPerM: 32,
  flatten: false, fit: { maxShiftM: 10, maxTurnDeg: 2 },
  bridge: { axis: [[0, -ZE], [0, ZE]], deckW: 48.8, deck: [[-HW - 1, -ZE], [-HW - 1, ZE], [HW + 1, ZE], [HW + 1, -ZE]] },
  lodM: { near: 140, mid: 400, far: 900 },
  budget: { near: 6500, mid: 3000, far: 1100 },
};

const STEEL = hex('#8b9196'), STEEL_D = hex('#5c6166'), GRANITE = hex('#c9bfae'), ROAD = hex('#4b4b4b');
const yAt = (z) => 49 - 6 * (z / ZE) ** 2;
// the arch: the bottom chord from the hinges (12 m) to 116 m at the crown, the top chord from 64 m to 134 m
const yBot = (z) => 116 - 104 * (z / ZA) ** 2;
const yTop = (z) => 134 - 70 * (z / ZA) ** 2;

export function build(M) {
  // ---- textures
  // the arch web (cut-out): verticals at the panel points and the crossing diagonals, scaled to the truss depth
  M.tex('web', () => {
    const c = new Canvas(32, 32, STEEL_D);
    c.cut((x, y) => {
      const u = x / 32, v = y / 32;
      if (u < 0.06 || u > 0.94) return false;                                // the verticals
      if (Math.abs(u - v) < 0.07 || Math.abs(u - (1 - v)) < 0.07) return false; // the diagonals
      return true;
    });
    c.fmt = 'ci4'; return c;
  });
  // the chords: riveted box girders (plates, rivet lines)
  M.tex('chord', () => { const c = new Canvas(32, 16, STEEL); for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 1, 16, scale(STEEL, 0.8)); c.rect(0, 2, 32, 0.6, scale(STEEL, 0.85)); c.rect(0, 13, 32, 0.6, scale(STEEL, 0.85)); c.grain(0.05, 2, 3); c.fmt = 'ci4'; return c; });
  M.tex('granite', () => { const c = new Canvas(32, 32, GRANITE); c.ashlar(4, 10, 0.82, { seed: 7, vary: 0.07 }).grain(0.07, 1.5, 2); c.fmt = 'ci8'; return c; });
  M.tex('pylon', () => {
    // a pylon face: rusticated granite, the arched lookout openings near the top, the stepped cornice band
    const c = new Canvas(32, 64, GRANITE);
    c.ashlar(3, 8, 0.84, { seed: 5, vary: 0.06 });
    c.rect(0, 10, 32, 1.5, scale(GRANITE, 0.8)); c.rect(0, 3, 32, 1, scale(GRANITE, 0.86));
    for (const x of [6, 18]) c.arch(x, x + 8, 22, 15, hex('#2e2b26'));
    c.grain(0.05, 2, 3); c.fmt = 'ci8'; return c;
  });
  M.tex('road', () => { const c = new Canvas(64, 16, ROAD); c.grain(0.08, 2, 5); for (let k = 1; k < 8; k++) if (k !== 4) for (let y = 0; y < 16; y += 8) c.rect(k * 8 - 0.4, y, 0.8, 4, hex('#e8e6de')); c.rect(31, 0, 2, 16, hex('#d8d6ce')); c.fmt = 'ci8'; return c; });
  M.tex('truss', () => { const c = new Canvas(32, 32, STEEL_D); c.cut((x, y) => { if (y < 3 || y > 29) return false; const u = x % 32, d1 = Math.abs(u - (y - 3) * (16 / 26)), d2 = Math.abs(u - (32 - (y - 3) * (16 / 26))); return !(d1 < 1.8 || d2 < 1.8 || u < 1.4 || u > 30.6); }); c.fmt = 'ci4'; return c; });
  M.tex('hang', () => { const c = new Canvas(32, 8, STEEL_D); c.cut((x) => x > 2.4); c.fmt = 'ci4'; return c; });
  M.tex('rail', () => { const c = new Canvas(16, 16, STEEL); c.cut((x, y) => y > 2 && y < 15 && (x % 4) > 1); c.fmt = 'ci4'; return c; });
  const web = M.mat('web', { tex: 'web', texM: [18.3, 18.3], layer: 'alpha', cull: false, cmt: 2 });
  const chord = M.mat('chord', { tex: 'chord', texM: [8, 4] });
  const steel = M.mat('steel', { color: STEEL });
  const steelD = M.mat('steel_d', { color: STEEL_D });
  const granite = M.mat('granite', { tex: 'granite', texM: [5, 5] });
  const pylonM = M.mat('pylon', { tex: 'pylon', texM: [16, 32], cms: 2, cmt: 2 });
  const road = M.mat('road', { tex: 'road', texM: [38, 6] });
  const trussM = M.mat('truss', { tex: 'truss', texM: [8, 8], layer: 'alpha', cull: false, cmt: 2 });
  const hang = M.mat('hang', { tex: 'hang', texM: [18.3, 2], layer: 'alpha', cull: false });
  const rail = M.mat('rail', { tex: 'rail', texM: [2.4, 1.2], layer: 'alpha', cull: false, cmt: 2 });
  const walk = M.mat('walk', { color: hex('#9b978f') });

  // ---- the deck (eight lanes + the railway and the footway as one slab), its approach trusses outside the arch
  deck(M, { z0: -ZE, z1: ZE, hw: HW, yAt, step: 40, top: road, side: steel, bottom: steelD, depth: 2.2, sw: 4, swMat: walk, rail });
  if (!M.far) for (const [z0, z1] of [[-ZE, -297], [297, ZE]]) truss(M, trussM, { z0, z1, hw: XA, yAt, depth: 8, top0: 2.2, step: 54 });
  // the approach piers (granite) every ~54 m
  for (const z of [-540, -486, -432, -378, -324, 324, 378, 432, 486, 540]) {
    if (M.far && Math.abs(z) % 108 !== 0) continue;
    box(M, granite, -XA - 3, -15, z - 4, XA + 3, yAt(z) - 10, z + 4, { skip: { bottom: true } });
    M.colBox(-XA - 3, -15, z - 4, XA + 3, yAt(z) - 10, z + 4, { top: false });
    M.solid(rect(-XA - 3, z - 4, XA + 3, z + 4));
  }

  // ---- the arch: two trusses (x = +-15), top and bottom chords, the web between them, lateral bracing on top
  const n = M.far ? 10 : M.mid ? 16 : 28;
  const zs = stations(-ZA, ZA, (2 * ZA) / n);
  for (const s of [-1, 1]) {
    const x = s * XA;
    const top = zs.map((z) => [x, yTop(z), z]), bot = zs.map((z) => [x, yBot(z), z]);
    tube(M, M.far ? steel : chord, top, M.far ? 2.4 : 1.9, { segs: 4 });
    tube(M, M.far ? steel : chord, bot, M.far ? 2.4 : 1.9, { segs: 4 });
    // the web: a strip between the chords (u along the span, v across the depth: the diagonals stretch with it)
    if (!M.far) for (let k = 0; k + 1 < zs.length; k++) {
      const a = zs[k], b = zs[k + 1], L = b - a;
      M.quad(web, [x, yBot(a), a], [x, yBot(b), b], [x, yTop(b), b], [x, yTop(a), a], { uv: [[0, 18.3], [L * (18.3 / L), 18.3], [18.3, 0], [0, 0]] });
    }
    else M.with(() => { for (let k = 0; k + 1 < zs.length; k++) { const a = zs[k], b = zs[k + 1]; M.quad(steelD, [x, yBot(a), a], [x, yBot(b), b], [x, yTop(b), b], [x, yTop(a), a], { n: [s, 0, 0] }); } });
    // the hangers from the bottom chord to the deck (where the arch rides above it) and the posts below it
    if (!M.far) {
      curtain(M, hang, { x, z0: -201, z1: 201, cy: (z) => yBot(z) - 1.9, yAt, step: 18.3 });
      for (const z of [-237, -219, 219, 237]) tube(M, steelD, [[x, yBot(z) + 1.5, z], [x, yAt(z) - 2.2, z]], 0.8, { segs: 4 });
    }
  }
  // the lateral bracing between the trusses' top chords (the X frames seen from the deck) and the portal frames
  if (!M.far) for (let k = 0; k < zs.length; k += M.near ? 1 : 2) {
    const z = zs[k];
    tube(M, steelD, [[-XA, yTop(z), z], [XA, yTop(z), z]], 0.7, { segs: 4 });
    if (k + 1 < zs.length && M.near) { const z2 = zs[k + 1]; tube(M, steelD, [[-XA, yTop(z), z], [XA, yTop(z2), z2]], 0.45, { segs: 3 }); }
  }
  // the hinges' bearings on the abutments
  for (const z of [-ZA, ZA]) {
    box(M, granite, -XA - 8, -15, z - 14 * Math.sign(z) - 8, XA + 8, 14, z + 8 * Math.sign(z) + 6, { skip: { bottom: true } });
  }

  // ---- the pylons: a granite pair at each end (89 m), on the abutment tower that carries the deck between them
  for (const zc of [-281, 281]) {
    box(M, granite, -HW, -15, zc - 16, HW, yAt(zc) - 2.2, zc + 16, { skip: { bottom: true, top: true } });   // the abutment tower
    M.colBox(-HW, -15, zc - 16, HW, yAt(zc) - 2.2, zc + 16, { top: false });
    for (const s of [-1, 1]) M.with(() => {
      M.translate(s * (HW + 4.6), 0, zc);
      const hx = 4.6, hz = 16;
      // the shaft with the stepped top: textured faces, two receding stages
      for (let k = 0; k < 4; k++) M.with(() => {
        M.rotateY(k * 90);
        const w = k % 2 ? hx : hz, d = k % 2 ? hz : hx;
        M.quad(M.far ? granite : pylonM, [-w, -15, d], [w, -15, d], [w * 0.93, 78, d * 0.93], [-w * 0.93, 78, d * 0.93], { uv: [[0, 32], [16, 32], [16, 0], [0, 0]] });
      });
      box(M, granite, -hx * 0.93 - 0.5, 76.5, -hz * 0.93 - 0.5, hx * 0.93 + 0.5, 79, hz * 0.93 + 0.5, { skip: {} });
      box(M, granite, -hx * 0.8, 79, -hz * 0.8, hx * 0.8, 85, hz * 0.8, { skip: { bottom: true } });
      box(M, granite, -hx * 0.6, 85, -hz * 0.6, hx * 0.6, 89, hz * 0.6, { skip: { bottom: true } });
      M.colBox(-hx, -15, -hz, hx, 89, hz, { topKind: 'roof' });
      M.solid(rect(-hx, -hz, hx, hz));
    });
  }
  // ---- placement data
  M.footprint(rect(-HW - 10, -297, HW + 10, 297));
  M.proxy(rect(-HW - 9.2, -297, -HW, -265), 89, { roofed: false });
  M.proxy(rect(HW, 265, HW + 9.2, 297), 89, { roofed: false });
  M.spot('view', [120, 30, 380]);
  M.spot('star', [0, yTop(0) + 2.5, 0]);
  void extrude; void around; void mix;
}
