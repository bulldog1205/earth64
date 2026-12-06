// The Pyramids of Giza (4th dynasty, ~2560-2510 BC): the Great Pyramid of Khufu (230.3 m base, 138.5 m today, its
// apex gone: a small flat top; the core's stepped courses of yellowish limestone), the Pyramid of Khafre (215 m,
// 136.4 m, on higher rock, the pale Tura limestone casing still on its top quarter), the Pyramid of Menkaure (102 m,
// 61 m, the lower courses cased in red Aswan granite, the vertical gash in its north face), Khufu's three queens'
// pyramids to the east, Menkaure's queens to the south and the tomb of Khentkawes. One asset for the group (SPEC.group:
// placed when any of them is inside the rectangle), every structure on the base square of its OSM way (4420396-8,
// 25416060 / 67, 198032492, 219797724 / 26, 73174154); the sides face the cardinal directions.
import { box, polyFill, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'pyramids_of_giza', name: 'Pyramids of Giza', wikidata: 'Q12508',
  lat: 29.975847, lon: 31.132129, bearing: 0, heightM: 138.5,
  osm: ['way/4420396', 'way/4420397', 'way/4420398', 'way/25416060', 'way/25416067', 'way/198032492', 'way/219797724', 'way/219797726', 'way/73174154'],
  refRadius: 600, unitsPerM: 32,
  group: true, flatten: false, fit: { enabled: false },
  lodM: { near: 80, mid: 360, far: 1500 }, // (the impostor's two crossed cards cannot stand for a 900 m group: it only shows past 1.5 km)
  budget: { near: 5000, mid: 2600, far: 900 },
};

const LIME = hex('#c9a978'), LIME_D = hex('#9c7f55'), CASING = hex('#dcc9a0'), GRANITE = hex('#8e5a4a');
// [name, cx, cz, half x, half z, height, apex (the original top: a truncated pyramid stops at height), kind]
const PYR = [
  ['khufu', 201, -367.4, 115.2, 115.2, 138.5, 146.6, 'great'],
  ['khafre', -134.3, -16.2, 106, 106, 136.4, 143.5, 'cased'],
  ['menkaure', -373, 368.9, 49, 50, 61, 65.5, 'granite'],
  ['g3a', -369, 467, 17.3, 17.3, 21.2, 21.2, 'queen'],
  ['g3b', -416.6, 466, 15.7, 15.7, 15, 21.2, 'stepped'],
  ['hetepheres', 393.7, -334, 21.8, 22, 30.25, 30.25, 'queen'],
  ['meritites', 394, -275.8, 22.9, 23.2, 30, 30, 'queen'],
  ['henutsen', 393, -224.6, 23, 23.6, 29.6, 29.6, 'queen'],
];

export function build(M) {
  // ---- textures
  // the stepped core courses: rows of big limestone blocks, each step's top lit, its riser in shadow
  M.tex('courses', () => {
    const c = new Canvas(32, 32, LIME), N = noise2(6);
    c.ashlar(4, 9, 0.9, { seed: 11, vary: 0.1 });
    c.map((x, y, col) => { const r = y % 4; const k = r === 0 ? 1.12 : r === 3 ? 0.72 : 1; const n = 0.88 + 0.24 * N(x / 6, y / 5); return scale(col, k * n); });
    c.fmt = 'ci8'; return c;
  });
  // the casing: smooth pale Tura limestone, faint joints, weathered streaks
  M.tex('casing', () => { const c = new Canvas(32, 32, CASING), N = noise2(3); c.map((x, y) => scale(CASING, 0.9 + 0.18 * N(x / 4, y / 14))); for (let k = 0; k < 4; k++) c.rect(0, k * 8 + 7, 32, 0.5, scale(CASING, 0.88)); c.fmt = 'ci8'; return c; });
  M.tex('granite', () => { const c = new Canvas(32, 32, GRANITE); c.ashlar(6, 12, 0.8, { seed: 4, vary: 0.1 }).grain(0.1, 1.5, 7); c.fmt = 'ci8'; return c; });
  const courses = M.mat('courses', { tex: 'courses', texM: [7, 7] });
  // (mid: the same courses averaged into soft bands -- no mipmaps on the N64: fine lines shimmer from afar)
  M.tex('courses_mid', () => { const c = new Canvas(16, 16, LIME), N = noise2(9); c.map((x, y) => scale(LIME, (y % 4 === 3 ? 0.9 : 1.0) * (0.92 + 0.14 * N(x / 5, y / 3)))); c.fmt = 'ci4'; return c; });
  const coursesMid = M.mat('courses_mid', { tex: 'courses_mid', texM: [14, 14] });
  const coursesFar = M.mat('courses_far', { color: mix(LIME, LIME_D, 0.25) });
  const casing = M.mat('casing', { tex: 'casing', texM: [6, 6] });
  const casingFar = M.mat('casing_far', { color: CASING });
  const granite = M.mat('granite', { tex: 'granite', texM: [4, 4] });
  const dark = M.mat('gash', { color: hex('#6e5536') });

  // a pyramid face band: the faces between heights y0 and y1 of a pyramid with base halves (hx, hz) and apex A
  const band = (cx, cz, hx, hz, apex, y0, y1, mat, base = 0) => {
    const k0 = 1 - (y0 - base) / (apex - base), k1 = 1 - (y1 - base) / (apex - base);
    const P = (sx, sz, k, y) => [cx + sx * hx * k, y, cz + sz * hz * k];
    const sides = [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]];
    for (const [[ax, az], [bx, bz]] of sides) {
      const a0 = P(ax, az, k0, y0), b0 = P(bx, bz, k0, y0), b1 = P(bx, bz, k1, y1), a1 = P(ax, az, k1, y1);
      const w0 = Math.hypot(b0[0] - a0[0], b0[2] - a0[2]), w1 = Math.hypot(b1[0] - a1[0], b1[2] - a1[2]), sl = Math.hypot(y1 - y0, (k0 - k1) * hx);
      if (k1 < 1e-4) M.tri(mat, { p: a0, uv: [0, sl] }, { p: b0, uv: [w0, sl] }, { p: a1, uv: [w0 / 2, 0] });
      else M.quad(mat, a0, b0, b1, a1, { uv: [[0, sl], [w0, sl], [w0 - (w0 - w1) / 2, 0], [(w0 - w1) / 2, 0]] });
    }
  };
  for (const [name, cx, cz, hx, hz, h, apex, kind] of PYR) {
    const near = M.near, far = M.far;
    const coreM = far ? coursesFar : M.mid ? coursesMid : courses;
    // the base: a plinth below ground (the plateau slopes: the bases reach down 15 m)
    box(M, far ? coursesFar : courses, cx - hx, -15, cz - hz, cx + hx, 0, cz + hz, { skip: { bottom: true, top: true } });
    if (kind === 'cased') {
      // Khafre: the core below, the casing's sharp edge at ~ 3/4 of the height, the cased cap above
      const yc = h * 0.76;
      band(cx, cz, hx, hz, apex, 0, yc, coreM);
      // (the cap stands 0.8 m proud of the core: the ledge where the casing begins)
      M.with(() => { M.translate(0, yc, 0); band(cx, cz, hx * (1 - yc / apex) + 0.8, hz * (1 - yc / apex) + 0.8, apex - yc, 0, h - yc, far ? casingFar : casing, 0); });
      if (!far) { const k = 1 - yc / apex; polyFill(M, casing, rect(cx - hx * k - 0.8, cz - hz * k - 0.8, cx + hx * k + 0.8, cz + hz * k + 0.8), yc, { holes: [] }); }
    } else if (kind === 'granite') {
      // Menkaure: red granite casing on the lowest sixteen courses, limestone above, the gash in the north face
      band(cx, cz, hx, hz, apex, 0, 12, far ? granite : granite);
      band(cx, cz, hx, hz, apex, 12, h, coreM);
      if (!far) { const k = 1 - 20 / apex; M.quad(dark, [cx - 3, 3, cz - hz * (1 - 3 / apex) - 0.05], [cx + 3, 3, cz - hz * (1 - 3 / apex) - 0.05], [cx + 3, 26, cz - hz * (1 - 26 / apex) - 0.05], [cx - 3, 26, cz - hz * (1 - 26 / apex) - 0.05], { n: [0, 0.6, -0.8] }); void k; }
    } else if (kind === 'stepped') {
      // a stepped queen's pyramid: four receding tiers
      for (let t = 0; t < 4; t++) { const f0 = 1 - t * 0.22, f1 = 1 - (t + 1) * 0.22, y0 = (t * h) / 4, y1 = ((t + 1) * h) / 4; band(cx, cz, hx * f0, hz * f0, y1 + (y1 - y0) * 3, y0, y1, coreM, y0); polyFill(M, coreM, rect(cx - hx * f0 * 0.95, cz - hz * f0 * 0.95, cx + hx * f0 * 0.95, cz + hz * f0 * 0.95), y1); void f1; }
    } else {
      band(cx, cz, hx, hz, apex, 0, h, coreM);
    }
    // the truncated top (Khufu: the small platform where the apex is missing)
    if (h < apex - 0.5 && kind !== 'stepped') { const k = 1 - h / apex; polyFill(M, coreM, rect(cx - hx * k, cz - hz * k, cx + hx * k, cz + hz * k), h); }
    // collision: the four faces (steep: Mario slides), the top platform
    if (near) {
      const k = 1 - h / apex, sides = [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]];
      for (const [[ax, az], [bx, bz]] of sides) { if (k < 0.01) M.colTri('roof', [cx + ax * hx, 0, cz + az * hz], [cx + bx * hx, 0, cz + bz * hz], [cx, h, cz]); else M.colQuad('roof', [cx + ax * hx, 0, cz + az * hz], [cx + bx * hx, 0, cz + bz * hz], [cx + bx * hx * k, h, cz + bz * hz * k], [cx + ax * hx * k, h, cz + az * hz * k]); }
      if (k > 0.01) M.colFloor(rect(cx - hx * k, cz - hz * k, cx + hx * k, cz + hz * k), h, 'floor');
      M.colPrism(rect(cx - hx, cz - hz, cx + hx, cz + hz), -15, 0, { top: false });
    }
    M.solid(rect(cx - hx, cz - hz, cx + hx, cz + hz));
    M.proxy(rect(cx - hx * 0.6, cz - hz * 0.6, cx + hx * 0.6, cz + hz * 0.6), h * 0.4, { roofed: false });
  }
  // ---- the tomb of Khentkawes: a bedrock block with a mastaba-shaped superstructure (rotated ~6 degrees)
  M.with(() => {
    M.translate(321.8, 0, 272); M.rotateY(-6);
    box(M, M.far ? coursesFar : courses, -22, -15, -22, 22, 10, 22, { skip: { bottom: true } });
    box(M, M.far ? coursesFar : courses, -15, 10, -12, 15, 18.5, 12, { skip: { bottom: true } });
    M.colBox(-22, -15, -22, 22, 10, 22, { topKind: 'floor' });
    M.colBox(-15, 10, -12, 15, 18.5, 12, { topKind: 'roof' });
    M.solid(rect(-22, -22, 22, 22));
  });
  // ---- placement data (the footprint: Khafre's base, the group's centre piece)
  M.footprint(rect(-134.3 - 106, -16.2 - 106, -134.3 + 106, -16.2 + 106));
  M.spot('star', [201, 138.7, -367.4]);
  M.spot('view', [60, 1.7, -150]);
}
