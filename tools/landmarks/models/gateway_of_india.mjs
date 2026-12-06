// Gateway of India, Mumbai (1924, George Wittet): an Indo-Saracenic triumphal arch of yellow Kharodi basalt on
// Apollo Bunder. Central block with the 26 m arch hall (great pointed arch to the harbour and to the city), four
// octagonal corner turrets with chhatri caps, two side wings with large jali-screened arches, a crenellated
// parapet and small corner domes. Dimensions from OSM (way 28845634 + building:parts): 43.6 x 19.7 m, top 26 m.
import { lathe, dome, prism, box, extrude, archWall, polyFill, stairs, rect, ngon, around, column } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'gateway_of_india', name: 'Gateway of India', wikidata: 'Q1338608',
  lat: 18.921963, lon: 72.834561, bearing: -37.9, heightM: 26,
  osm: ['way/28845634', 'way/434893333', 'way/434893308'], refRadius: 50,
  lodM: { near: 40, mid: 110, far: 220 },
  budget: { far: 900 }, // (small and ornate: its far tier is seen from ~100 m)
};

const BASALT = hex('#cfa96c'), BASALT_D = hex('#a98450'), SHADOW = hex('#5a4430');

export function build(M) {
  // ---- textures
  M.tex('basalt', () => {
    const c = new Canvas(64, 64, BASALT);
    c.ashlar(8, 21, 0.8, { seed: 5, vary: 0.07 }).grain(0.07, 2.5, 11);
    c.fmt = 'ci8'; return c;
  });
  // the carved frieze: a row of small cusped arches over a lotus band (one repeat = 2 m x 1 m)
  M.tex('frieze', () => {
    const c = new Canvas(64, 32, BASALT);
    for (let i = 0; i < 4; i++) {
      const x0 = i * 16 + 2, x1 = x0 + 12;
      c.arch(x0, x1, 26, 14, scale(BASALT, 0.55), true);
      c.arch(x0 + 2, x1 - 2, 26, 15, scale(BASALT, 0.42), true);
    }
    c.rect(0, 0, 64, 3, scale(BASALT, 1.08)).rect(0, 3, 64, 1, scale(BASALT, 0.7)).rect(0, 28, 64, 4, scale(BASALT, 0.86));
    for (let i = 0; i < 16; i++) c.ellipse(i * 4 + 2, 30, 1.6, 1.4, scale(BASALT, 1.05));
    c.grain(0.05, 2, 3); c.fmt = 'ci8'; return c;
  });
  // the wings' great window: a pointed arch filled with a jali (pierced stone lattice), framed (8 x 12 m)
  M.tex('wingarch', () => {
    const c = new Canvas(64, 64, BASALT);
    c.ashlar(6, 16, 0.84, { seed: 9, vary: 0.05 });
    const frame = c.archShape(10, 54, 63, 24, true), hole = c.archShape(14, 50, 63, 26, true);
    c.shape(frame, scale(BASALT, 1.06));
    c.shape(hole, (x, y) => {
      // jali: a carved stone screen (light) pierced by small dark star / lozenge holes
      const gx = (x % 4) - 2, gy = (y % 4) - 2;
      return Math.abs(gx) + Math.abs(gy) < 1.3 ? scale(SHADOW, 0.7) : scale(BASALT, 0.86);
    });
    c.rect(14, 44, 36, 2, scale(BASALT, 0.9));
    c.grain(0.05, 2, 4); c.fmt = 'ci8'; return c;
  });
  // the inscription panel / blind arcading over the great arch
  M.tex('panel', () => {
    const c = new Canvas(64, 32, BASALT);
    c.rect(2, 2, 60, 28, scale(BASALT, 0.92)).rect(4, 4, 56, 24, scale(BASALT, 1.05));
    for (let i = 0; i < 7; i++) c.arch(6 + i * 8, 12 + i * 8, 26, 12, scale(BASALT, 0.7), true);
    c.fmt = 'ci8'; return c;
  });
  M.tex('paving', () => {
    const c = new Canvas(32, 32, hex('#b9a990'));
    c.ashlar(8, 16, 0.82, { seed: 2, vary: 0.06 }).grain(0.06, 2, 9); c.fmt = 'ci8'; return c;
  });
  const stone = M.mat('stone', { tex: 'basalt', texM: [4, 4] });
  const frieze = M.mat('frieze', { tex: 'frieze', texM: [2, 1] });
  const wing = M.mat('wing', { tex: 'wingarch', texM: [10, 10], cms: 2, cmt: 2 });
  const panel = M.mat('panel', { tex: 'panel', texM: [9, 4.5], cms: 2, cmt: 2 });
  const pave = M.mat('pave', { tex: 'paving', texM: [2, 2] });
  const plain = M.mat('plain', { color: BASALT });
  const dark = M.mat('dark', { color: mix(BASALT_D, SHADOW, 0.3) });

  // ---- the platform (0.9 m, steps on the harbour side and the city side)
  const L = 21.8, D = 9.85, PH = 0.9;
  box(M, stone, -L - 2, -8, -D - 3, L + 2, PH, D + 3, { skip: { bottom: true }, top: pave });
  M.colBox(-L - 2, -2, -D - 3, L + 2, PH, D + 3, { topKind: 'floor' });
  for (const s of [1, -1]) M.with(() => { if (s > 0) M.rotateY(180); stairs(M, pave, 0, -(D + 4.4), 16, 1.4, 0, PH); });

  // ---- the central block: x -7.5 .. 7.5, the arch hall through it (front and back great arches)
  const CW = 7.5, CH = 22, WD = 2.2;
  const great = { x: 0, w: 9.4, y: PH, h: 11.2, rise: 5.6, pointed: true };
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.rotateY(180);
    M.translate(0, 0, D);
    archWall(M, stone, -CW, CW, PH, CH, WD, [great], { soffit: dark, segs: M.seg(12, 4), sides: false });
    // the frieze band and the panel above the arch
    if (!M.far) {
      M.quad(panel, [-4.5, 18.0, 0.05], [4.5, 18.0, 0.05], [4.5, 21.0, 0.05], [-4.5, 21.0, 0.05]);
      M.quad(frieze, [-CW, 16.6, 0.12], [CW, 16.6, 0.12], [CW, 17.6, 0.12], [-CW, 17.6, 0.12]);
      M.quad(plain, [-CW, 17.6, 0.12], [CW, 17.6, 0.12], [CW, 17.6, 0], [-CW, 17.6, 0]);
    }
  });
  // the hall's side walls (towards the wings) with a cross arch, and the vault
  for (const s of [1, -1]) M.with(() => {
    M.rotateY(s > 0 ? 90 : -90);
    M.translate(0, 0, CW);
    // (the wall faces into the hall: the wing is solid behind it, the cross arch a dark recess)
    M.rotateY(180); M.translate(0, 0, -1.2);
    archWall(M, stone, -D + WD, D - WD, PH, 19.2, 1.2, [{ x: 0, w: 6, y: PH, h: 7, rise: 3, pointed: true }], { soffit: dark, segs: M.seg(8, 3), back: false, sides: false });
    M.quad(dark, [3, PH, -1.2], [-3, PH, -1.2], [-3, 12, -1.2], [3, 12, -1.2], { flip: true });
  });
  // the hall ceiling (seen from below), the roof
  M.quad(dark, [-CW + 0.01, 19.2, D - WD], [CW - 0.01, 19.2, D - WD], [CW - 0.01, 19.2, -D + WD], [-CW + 0.01, 19.2, -D + WD], { flip: true });
  box(M, stone, -CW, CH - 0.01, -D, CW, CH + 0.01, D, { skip: { n: true, s: true, e: true, w: true, bottom: true } });
  M.colBox(-CW, CH - 0.5, -D, CW, CH, D, { topKind: 'roof' });
  // piers for collision (Mario walks through the arch)
  for (const sx of [-1, 1]) {
    const x0 = sx < 0 ? -CW : great.w / 2, x1 = sx < 0 ? -great.w / 2 : CW;
    for (const sz of [-1, 1]) M.colBox(x0, 0, sz < 0 ? -D : D - WD, x1, CH, sz < 0 ? -D + WD : D, { top: false });
  }
  // ---- the central dome on the roof and the parapet with merlons
  dome(M, stone, 4.6, 3.2, CH, { segs: M.seg(20, 8), rings: M.seg(6, 3), base: 0.8 });
  if (!M.far) {
    lathe(M, plain, [[0.5, CH + 3.2], [0.25, CH + 4.0], [0.05, CH + 4.6]], { segs: M.seg(8, 4) });
  }
  const parapet = (x0, x1, z, y, n) => {
    if (M.far) return;
    for (let k = 0; k < n; k++) {
      const a = x0 + ((x1 - x0) * (k + 0.2)) / n, b = x0 + ((x1 - x0) * (k + 0.8)) / n;
      box(M, stone, a, y, z - 0.35, b, y + 0.9, z + 0.05, { skip: { bottom: true } });
    }
  };
  for (const s of [1, -1]) M.with(() => { if (s < 0) M.rotateY(180); parapet(-CW + 1.6, CW - 1.6, D, CH, M.near ? 7 : 4); });

  // ---- four octagonal corner turrets with chhatri caps
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) M.with(() => {
    M.translate(sx * CW, 0, sz * (D - 0.3));
    prism(M, stone, 8, 1.35, 0, 23.2, { a0: 22.5, top: plain, uvU: 8.5 });
    // string courses
    if (!M.far) for (const y of [8, 16.6]) prism(M, plain, 8, 1.55, y, y + 0.5, { a0: 22.5, top: plain });
    // the chhatri: 8 slender posts, a drum, an onion dome and a finial
    if (M.near) around(8, (a) => M.with(() => { M.rotateY(a + 22.5); M.translate(1.0, 0, 0); prism(M, plain, 4, 0.14, 23.2, 24.6, { a0: 45 }); }));
    else prism(M, dark, 8, 1.0, 23.2, 24.6, { a0: 22.5 });
    prism(M, plain, 8, 1.45, 24.6, 24.9, { a0: 22.5, top: plain, bottom: plain });
    dome(M, stone, 1.15, 1.6, 24.9, { segs: M.seg(10, 6), rings: M.seg(5, 2), onion: true });
    M.colPrism(ngon(8, 1.35, 22.5), 0, 23.2, { topKind: 'roof' });
  });

  // ---- the wings: x 7.5 .. 21.8, z -7.2 .. 7.2, 20 m, a great jali window on each long face
  const WZ = 7.2, WH = 20;
  for (const sx of [-1, 1]) M.with(() => {
    if (sx < 0) M.mirrorX();
    const x0 = CW, x1 = L;
    // front / back faces: the great window texture, side (end) face: ashlar with a smaller arch
    M.quad(wing, [x0, PH, WZ], [x1, PH, WZ], [x1, WH, WZ], [x0, WH, WZ], { uv: [[0, 10], [10, 10], [10, 0], [0, 0]].map(([u, v]) => [u, v]) });
    M.quad(wing, [x1, PH, -WZ], [x0, PH, -WZ], [x0, WH, -WZ], [x1, WH, -WZ], { uv: [[0, 10], [10, 10], [10, 0], [0, 0]] });
    M.quad(stone, [x1, PH, WZ], [x1, PH, -WZ], [x1, WH, -WZ], [x1, WH, WZ]);
    M.quad(stone, [x0, PH, -WZ], [x0, PH, -D + WD], [x0, WH, -D + WD], [x0, WH, -WZ]);
    M.quad(stone, [x0, PH, D - WD], [x0, PH, WZ], [x0, WH, WZ], [x0, WH, D - WD]);
    // the frieze around the wing
    if (!M.far) for (const [a, b] of [[[x0, WZ], [x1, WZ]], [[x1, WZ], [x1, -WZ]], [[x1, -WZ], [x0, -WZ]]]) M.quad(frieze, [a[0], 15.2, a[1]], [b[0], 15.2, b[1]], [b[0], 16.2, b[1]], [a[0], 16.2, a[1]]);
    box(M, stone, x0, WH - 0.01, -WZ, x1, WH + 0.01, WZ, { skip: { n: true, s: true, e: true, w: true, bottom: true } });
    M.colBox(x0, 0, -WZ, x1, WH, WZ, { topKind: 'roof' });
    // parapet merlons along the three outer edges
    if (!M.far) {
      for (const z of [WZ, -WZ]) M.with(() => { if (z < 0) M.mirrorZ(); parapet(x0 + 0.6, x1 - 0.6, WZ, WH, M.near ? 6 : 3); });
    }
    // corner domes (small chhatris) at the outer corners and a low dome on the wing roof
    for (const z of [WZ - 1, -WZ + 1]) M.with(() => {
      M.translate(x1 - 1, 0, z);
      prism(M, stone, 8, 1.0, WH, WH + 0.6, { a0: 22.5, top: plain });
      dome(M, stone, 0.95, 1.3, WH + 0.6, { segs: M.seg(10, 6), rings: M.seg(4, 2), onion: true });
    });
    dome(M, stone, 3.2, 1.6, WH, { segs: M.seg(16, 8), rings: M.seg(5, 2), base: 0.4 });
  });

  // ---- placement data
  M.footprint([[-21.8,6.9],[-9.2,6.9],[-9.2,9.9],[-4.8,9.9],[-4.8,9.1],[6.3,9.2],[6.3,9.9],[10.4,9.9],[10.4,6.9],[21.8,6.9],[21.7,-6.8],[10.2,-6.8],[10.2,-9.8],[6.4,-9.9],[6.4,-8.9],[-4.8,-8.9],[-4.8,-9.9],[-9.2,-9.9],[-9.2,-6.9],[-21.8,-6.9]]); // (OSM way 28845634)
  M.solid(rect(-L, -D, -CW, D)); M.solid(rect(CW, -D, L, D));
  M.solid(rect(-CW, -D, -great.w / 2, D)); M.solid(rect(great.w / 2, -D, CW, D));
  M.proxy(rect(-L, -WZ, L, WZ), 21);
  M.spot('star', [0, CH + 0.2, 0]);
  M.spot('view', [0, 1.7, D + 14]);
}
