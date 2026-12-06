// Arc de Triomphe de l'Étoile, Paris (1806-1836, Chalgrin): a pale limestone block 44.8 x 22.2 x 49.5 m with one
// 14.6 m round arch (crown 29.2 m) through the long faces and an 8.4 m arch (crown 18.7 m) through the short ones,
// crossing under a coffered vault; the four colossal sculpture groups on pedestals before the pillars (La
// Marseillaise on the right seen from the Champs-Élysées), relief panels above them, winged Fames in the spandrels,
// the great frieze, a heavy cornice, the attic with its 30 shields, the flat roof terrace; the Tomb of the Unknown
// Soldier with the eternal flame under the arch. Model frame: x along the facade (bearing 26 deg), +z = the
// Champs-Élysées front (116 deg). OSM way 226413508 (50 x 28 m, the pedestals and the base included).
import { box, statue, rect, stairs } from '../lib/shapes.mjs';
import { face, vault, wallPoly, decal, archRing, band, parapet, quadN } from '../lib/facade.mjs';
import { archCurve } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'arc_de_triomphe', name: 'Arc de Triomphe', wikidata: 'Q64436',
  lat: 48.87378, lon: 2.29504, bearing: -64, heightM: 49.5,
  osm: ['way/226413508'], refRadius: 60,
  lodM: { near: 55, mid: 140, far: 300 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const STONE = hex('#d9ccb0'), STONE_D = hex('#a89c84'), RELIEF = hex('#cbbd9f'), PAVE = hex('#8f8a80');
const HX = 22.41, HZ = 11.1;                       // half facade, half depth
const MAIN = { x: 0, w: 14.62, y: 0, h: 29.19 - 7.31 }; // main arch: crown 29.19
const SIDE = { x: 0, w: 8.44, y: 0, h: 18.68 - 4.22 };  // side arch: crown 18.68
const TOP = 30.6;                                   // the arcade storey's top (entablature above)
const OSM = [[-25, 14.3], [24.9, 13.2], [24.8, -13.9], [-25.4, -13.7]];

// painted figures (relief / sculpture): a shaded body of ellipses, the light from the upper left
function figure(c, x, y, s, col, { wing = false, arm = 0, seed = 1 } = {}) {
  const r = rng(seed), lit = scale(col, 1.12), sh = scale(col, 0.62);
  if (wing) { c.poly([[x, y - 6 * s], [x + 9 * s, y - 13 * s], [x + 5 * s, y - 3 * s]], sh); c.poly([[x, y - 6 * s], [x + 8 * s, y - 12 * s], [x + 4 * s, y - 4 * s]], lit); }
  c.ellipse(x + 0.6 * s, y + 0.5 * s, 2.3 * s, 5.4 * s, sh);       // shadow side
  c.ellipse(x, y, 2.1 * s, 5.2 * s, col);                          // body
  c.ellipse(x - 0.6 * s, y - 1.5 * s, 1.0 * s, 3 * s, lit);         // lit flank
  c.ellipse(x, y - 6.6 * s, 1.3 * s, 1.5 * s, col);                 // head
  c.ellipse(x - 0.4 * s, y - 6.9 * s, 0.6 * s, 0.7 * s, lit);
  c.line(x + 1.6 * s, y - 3.5 * s, x + (3 + arm) * s, y - (4 + arm * 2) * s, 1.1 * s, col);
  c.line(x - 1 * s, y + 4 * s, x - (1.5 + r()) * s, y + 7.5 * s, 1.2 * s, sh);
  c.line(x + 1 * s, y + 4 * s, x + (1.5 + r()) * s, y + 7.5 * s, 1.2 * s, sh);
}

export function build(M) {
  // ---- textures
  M.tex('stone', () => {
    // fine ashlar courses (0.5 m), long blocks, a slight weathering darker at the bottom
    const c = new Canvas(64, 64, STONE);
    c.ashlar(8, 24, 0.86, { seed: 4, vary: 0.05 }).grain(0.05, 2.5, 3);
    c.fmt = 'ci8'; return c;
  });
  M.tex('names', () => {
    // the inner walls of the passages: the engraved names of generals in columns
    const c = new Canvas(32, 64, scale(STONE, 0.97));
    c.ashlar(8, 32, 0.9, { seed: 6, vary: 0.03 });
    for (let col = 0; col < 2; col++) for (let y = 4; y < 60; y += 3) { const w = 5 + ((y * 7 + col * 3) % 6); c.rect(3 + col * 16, y, w, 1, scale(STONE_D, 0.8)); }
    c.fmt = 'ci4'; return c;
  });
  M.tex('coffer', () => {
    // the vault: square coffers with a rosette (2.2 m)
    const c = new Canvas(32, 32, scale(STONE, 0.95));
    c.rect(0, 0, 32, 3, scale(STONE, 1.04)).rect(0, 0, 3, 32, scale(STONE, 1.04));
    c.rect(4, 4, 25, 25, scale(STONE_D, 0.95)); c.rect(7, 7, 19, 19, scale(STONE_D, 0.8));
    c.ellipse(16.5, 16.5, 6, 6, scale(STONE, 1.0)); c.ellipse(16.5, 16.5, 3, 3, scale(STONE, 1.1));
    for (let k = 0; k < 8; k++) { const a = (k * Math.PI) / 4; c.ellipse(16.5 + Math.cos(a) * 4.2, 16.5 + Math.sin(a) * 4.2, 1.4, 1.4, scale(STONE, 1.08)); }
    c.fmt = 'ci4'; return c;
  });
  M.tex('relief', () => {
    // a relief panel (e.g. the Funeral of Marceau): a moulded frame, a crowd of figures, 9 x 6 m
    const c = new Canvas(64, 32, RELIEF);
    c.rect(0, 0, 64, 32, scale(STONE_D, 0.9)).rect(2, 2, 60, 28, scale(RELIEF, 0.84));
    const r = rng(9);
    for (let k = 0; k < 9; k++) figure(c, 8 + k * 6 + (r() - 0.5) * 2, 18 + (r() - 0.5) * 2, 1.15, mix(RELIEF, STONE, 0.4), { seed: k + 3, arm: r() * 2 });
    c.rect(0, 29, 64, 3, scale(STONE_D, 0.9));
    c.fmt = 'ci8'; return c;
  });
  M.tex('group', () => {
    // a colossal sculpture group (La Marseillaise / the Triumph of 1810): warriors below, a winged genius above;
    // a cut-out: only the sculpture's silhouette stands before the pillar
    const BG = [1, 2, 3];
    const c = new Canvas(64, 64, BG);
    figure(c, 30, 14, 2.0, RELIEF, { wing: true, arm: 3, seed: 2 });    // the genius of Liberty, flying, arm raised
    figure(c, 18, 42, 2.4, RELIEF, { seed: 3, arm: 1 });
    figure(c, 34, 44, 2.6, RELIEF, { seed: 4, arm: 2 });
    figure(c, 48, 43, 2.2, RELIEF, { seed: 5 });
    c.line(36, 26, 56, 6, 2, scale(RELIEF, 0.7));                           // a raised sword
    c.poly([[8, 64], [10, 50], [24, 52], [44, 54], [56, 50], [58, 64]], scale(RELIEF, 0.8)); // the rock / trophies at the base
    c.ellipse(26, 26, 9, 12, scale(RELIEF, 0.74)); c.ellipse(40, 30, 8, 12, scale(RELIEF, 0.7)); // the massed bodies behind
    figure(c, 18, 42, 2.4, RELIEF, { seed: 3, arm: 1 }); figure(c, 34, 44, 2.6, RELIEF, { seed: 4, arm: 2 });
    c.cut((x, y) => { const p = c.get(Math.floor(x), Math.floor(y)); return p[0] === 1 && p[1] === 2 && p[2] === 3; });
    c.fmt = 'ci8'; return c;
  });
  M.tex('fame', () => {
    // the spandrel over the arch: a winged Fame reclining with a trumpet (fills a box 9 x 8.5 m, arch at bottom left)
    const c = new Canvas(64, 64, STONE);
    c.ashlar(8, 24, 0.9, { seed: 4, vary: 0.04 });
    // (the arch's outer curve is a circle of 61 px about the bottom-left corner: the figure lies along it)
    const F = mix(RELIEF, STONE, 0.3);
    c.poly([[24, 5], [58, 24], [62, 36], [55, 36], [20, 11]], scale(F, 0.7));          // the body's shadow
    c.poly([[22, 3], [57, 22], [60, 32], [55, 32], [19, 8]], F);                        // the body along the arch
    c.poly([[40, 13], [62, 1], [63, 9], [50, 19]], scale(F, 1.12));                     // the wing
    c.ellipse(18, 5, 3.4, 3.2, F);                                                      // head
    c.line(15, 4, 2, 1.5, 1.8, scale(F, 0.85));                                         // the trumpet
    c.line(56, 30, 63, 46, 3, scale(F, 0.75));                                          // the drapery
    c.fmt = 'ci8'; return c;
  });
  M.tex('frieze', () => {
    // the great frieze under the cornice: a procession of figures (one repeat 8 x 3.4 m)
    const c = new Canvas(64, 32, RELIEF);
    c.rect(0, 0, 64, 3, scale(STONE, 1.03)).rect(0, 29, 64, 3, scale(STONE_D, 0.95));
    for (let k = 0; k < 8; k++) figure(c, 4 + k * 8, 17, 1.2, mix(RELIEF, STONE, 0.5), { seed: 20 + k, arm: (k % 3) * 0.8 });
    c.map((x, y, col) => (y > 2 && y < 29 ? scale(col, 0.9) : col));
    c.fmt = 'ci8'; return c;
  });
  M.tex('attic', () => {
    // one attic bay (5 m x 9.5 m): the round shield with a battle's name in a laurel wreath, under a moulding
    const c = new Canvas(32, 64, STONE);
    c.ashlar(6, 32, 0.92, { seed: 8, vary: 0.03 });
    c.rect(0, 0, 32, 5, scale(STONE, 1.05)).rect(0, 5, 32, 1, scale(STONE_D, 0.8));
    c.ring(16, 22, 8, 10, scale(RELIEF, 0.75));        // laurel
    c.ellipse(16, 22, 8, 8, scale(STONE, 1.06));        // the shield
    c.ellipse(16.6, 22.6, 7.4, 7.4, scale(STONE, 0.94));
    c.rect(11, 21, 11, 1.4, scale(STONE_D, 0.6));      // the name
    c.rect(0, 40, 32, 1, scale(STONE_D, 0.85)); c.rect(0, 58, 32, 6, scale(STONE, 0.93));
    c.fmt = 'ci4'; return c;
  });
  M.tex('pave', () => { const c = new Canvas(32, 32, PAVE); c.ashlar(8, 16, 0.85, { seed: 2, vary: 0.08 }).grain(0.06, 2, 7); c.fmt = 'ci4'; return c; });
  M.tex('flame', () => { const c = new Canvas(16, 16, hex('#ffb030')); c.ellipse(8, 11, 5, 5, hex('#ffd060')); c.ellipse(8, 12, 2.5, 3, hex('#fff2c0')); c.fmt = 'ci4'; return c; });

  const stone = M.mat('stone', { tex: 'stone', texM: [4, 4] });
  const names = M.mat('names', { tex: 'names', texM: [3, 6] });
  const coffer = M.mat('coffer', { tex: 'coffer', texM: [2.2, 2.2] });
  const relief = M.mat('relief', { tex: 'relief', texM: [9, 4.5], cms: 2, cmt: 2 });
  const reliefS = M.mat('reliefS', { tex: 'relief', texM: [15.2, 6], cms: 2, cmt: 2 });
  const group = M.mat('group', { tex: 'group', texM: [8, 11], cms: 2, cmt: 2, layer: 'alpha', cull: false });
  const groupF = M.mat('groupF', { color: mix(RELIEF, STONE_D, 0.3) });
  const fame = M.mat('fame', { tex: 'fame', texM: [8.6, 8.6], cms: 2, cmt: 2 });
  const frieze = M.mat('frieze', { tex: 'frieze', texM: [8, 3.4], cmt: 2 });
  const attic = M.mat('attic', { tex: 'attic', texM: [HX * 2 / 9, 9.6], cmt: 2 });
  const pave = M.mat('pave', { tex: 'pave', texM: [2, 2] });
  const plain = M.mat('plain', { color: STONE });
  const dark = M.mat('dark', { color: STONE_D });
  const flame = M.mat('flame', { tex: 'flame', texM: [1, 1], cms: 2, cmt: 2, emissive: 1, shadow: false });
  const bronze = M.mat('bronze', { color: hex('#4b4636') });

  const segsM = M.near ? 16 : M.mid ? 10 : 6, segsS = M.near ? 10 : M.mid ? 6 : 4, CELL = M.near ? 5 : M.mid ? 10 : 0;

  // ---- the platform (granite paving, the outline of the OSM way: base course and steps)
  box(M, pave, -25.2, -3, -13.9, 25, 0.2, 14, { skip: { bottom: true } });
  M.colBox(-25.2, -3, -13.9, 25, 0.2, 14, { topKind: 'floor' });
  // the base course (a plinth around the body)
  if (!M.far) band(M, dark, rect(-HX, -HZ, HX, HZ), 0.2, 1.4, 0.45, { under: false, slope: true });

  // ---- the arcade storey: four faces with the arches, the crossing vaults
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.rotateY(180);
    // main face (+z) with the main arch
    face(M, stone, -HX, HX, 0.2, TOP, [{ ...MAIN, y: 0.2, h: MAIN.h - 0.2 }], { z: HZ, segs: segsM, cell: CELL });
    // side face (+x) with the side arch
    M.with(() => { M.rotateY(-90); face(M, stone, -HZ, HZ, 0.2, TOP, [{ ...SIDE, y: 0.2, h: SIDE.h - 0.2 }], { z: HX, segs: segsS, cell: CELL }); });
  });
  // the main vault (coffered) from front to back; its jambs are walls with the side arch through them
  vault(M, coffer, { ...MAIN, y: 0.2, h: MAIN.h - 0.2 }, -HZ, HZ, { segs: segsM, jambs: false });
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.rotateY(180);
    // the jamb wall at x = -7.31 facing +x (into the passage)
    M.with(() => { M.translate(-MAIN.w / 2, 0, 0); M.rotateY(-90); face(M, names, -HZ, HZ, 0.2, MAIN.h, [{ ...SIDE, y: 0.2, h: SIDE.h - 0.2 }], { z: 0, segs: segsS, cell: CELL }); });
    // the side passage from the main passage to the side face (+x)
    M.with(() => { M.rotateY(-90); vault(M, coffer, { ...SIDE, y: 0.2, h: SIDE.h - 0.2 }, MAIN.w / 2, HX, { segs: segsS, vaultMat: coffer }); });
  });

  // ---- mouldings: the impost band at the main arch's spring, the archivolts, the entablature
  const ring = rect(-HX, -HZ, HX, HZ);
  if (!M.far) {
    for (const s of [1, -1]) M.with(() => {
      if (s < 0) M.rotateY(180);
      // impost band across the pillar faces (both sides of the arch) at the spring line
      for (const sx of [-1, 1]) M.with(() => { if (sx < 0) M.mirrorX(); box(M, plain, MAIN.w / 2, MAIN.h - 0.5, HZ, HX + 0.3, MAIN.h + 0.5, HZ + 0.35, { skip: { bottom: false, n: true } }); });
      archRing(M, plain, MAIN, 0.9, 0.3, { z: HZ, segs: segsM });
      M.with(() => { M.rotateY(-90); archRing(M, plain, SIDE, 0.7, 0.25, { z: HX, segs: segsS }); for (const sx of [-1, 1]) M.with(() => { if (sx < 0) M.mirrorX(); box(M, plain, SIDE.w / 2, SIDE.h - 0.4, HX, HZ + 0.3, SIDE.h + 0.4, HX + 0.3, { skip: { n: true } }); }); });
    });
  }
  // the entablature: architrave, the frieze band, the cornice (projecting), the attic, its cornice, the parapet
  band(M, plain, ring, TOP, TOP + 0.8, 0.25, { under: !M.far });
  M.with(() => {
    // the frieze (a 3.4 m band of figures) all round, flush with the wall
    const y0 = TOP + 0.8, y1 = y0 + 3.4;
    for (const s of [1, -1]) M.with(() => { if (s < 0) M.rotateY(180); M.quad(frieze, [-HX, y0, HZ], [HX, y0, HZ], [HX, y1, HZ], [-HX, y1, HZ], { uv: [[0, 3.4], [2 * HX, 3.4], [2 * HX, 0], [0, 0]] }); M.quad(frieze, [HX, y0, HZ], [HX, y0, -HZ], [HX, y1, -HZ], [HX, y1, HZ], { uv: [[0, 3.4], [2 * HZ, 3.4], [2 * HZ, 0], [0, 0]] }); });
  });
  const C0 = TOP + 4.2, C1 = C0 + 2.2, A1 = 46.9;
  band(M, plain, ring, C0, C1, M.far ? 0.8 : 1.3, { slope: true });
  if (!M.far) band(M, dark, ring, C0 - 0.35, C0, 0.6, { top: false });
  // the attic: 30 shields (9 per main face, 6 per side), the attic cornice, the roof parapet
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.rotateY(180);
    const aq = (...a) => (CELL ? quadN(M, attic, ...a.slice(0, 4), { uv: a[4], cell: CELL }) : M.quad(attic, ...a.slice(0, 4), { uv: a[4] }));
    // (in two rows: a 0.8 m strip over the cornice, where the AO falls off, and the rest: no sawtooth)
    for (const [ya, yb] of [[C1, C1 + 0.8], [C1 + 0.8, A1 - 0.8], [A1 - 0.8, A1]]) {
      const v0 = A1 - ya, v1 = A1 - yb;
      aq([-HX, ya, HZ], [HX, ya, HZ], [HX, yb, HZ], [-HX, yb, HZ], [[0, v0], [2 * HX, v0], [2 * HX, v1], [0, v1]]);
      aq([HX, ya, HZ], [HX, ya, -HZ], [HX, yb, -HZ], [HX, yb, HZ], [[0.8, v0], [0.8 + 2 * HZ * 1.2, v0], [0.8 + 2 * HZ * 1.2, v1], [0.8, v1]]);
    }
  });
  band(M, plain, ring, A1, A1 + 1.2, 0.8, { slope: true });
  box(M, stone, -HX + 0.2, A1 + 1.2, -HZ + 0.2, HX - 0.2, 49.5, HZ - 0.2, { skip: { bottom: true }, top: pave });
  if (!M.far) parapet(M, plain, rect(-HX + 0.4, -HZ + 0.4, HX - 0.4, HZ - 0.4), 49.5, 1.1, 0.3, { closed: true });
  // the cupola of the stair on the roof (the small hut), the terrace's railings implied by the parapet
  if (!M.far) box(M, plain, -4, 49.5, -3, 4, 52, 3, { top: dark });

  // ---- decoration on the faces: the spandrel Fames, the relief panels, the sculpture groups
  const pierC = (MAIN.w / 2 + HX) / 2;                 // the pillar's centre (14.9 m)
  for (const s of [1, -1]) M.with(() => {
    if (s < 0) M.rotateY(180);
    if (!M.far) {
      // the spandrels above the main arch (outside the archivolt), left and right
      const ring2 = archCurve({ ...MAIN, w: MAIN.w + 1.8, rise: MAIN.w / 2 + 0.9 }, 12);
      for (const sx of [-1, 1]) M.with(() => {
        if (sx < 0) M.mirrorX();
        // (the outer curve from the crown down to the right spring, then up the box's right edge and back)
        const pts = ring2.filter((p) => p[0] >= 0.2 && p[0] <= 8.4).map((p) => [p[0], p[1]]);
        const poly = [...pts, [8.4, MAIN.h], [8.4, TOP - 0.2], [0.2, TOP - 0.2]];
        wallPoly(M, fame, poly, { z: HZ + 0.16, box: [0, TOP - 8.8, 8.6, TOP - 0.2] });
      });
      // the relief panels above the groups (9 x 4.5 m) at 23.5 .. 28
      for (const sx of [-1, 1]) decal(M, relief, sx * pierC - 4.5, 23.4, sx * pierC + 4.5, 27.9, { z: HZ + 0.15 });
      if (!M.far) for (const sx of [-1, 1]) box(M, plain, sx * pierC - 4.8, 27.9, HZ, sx * pierC + 4.8, 28.4, HZ + 0.4, { skip: { n: true } });
      // the side faces: one relief panel above the side arch (the Battle of Aboukir / Jemappes)
      M.with(() => { M.rotateY(-90); decal(M, reliefS, -7.6, 21.6, 7.6, 27.6, { z: HX + 0.15 }); });
    }
    // the sculpture groups on their pedestals (main faces: four groups)
    for (const sx of [-1, 1]) M.with(() => {
      M.translate(sx * pierC, 0, HZ);
      const pw = 4.3, pd = 2.8, ph = 4.6;
      box(M, stone, -pw, 0, 0, pw, ph, pd, { skip: { bottom: true, n: true } });
      if (!M.far) box(M, plain, -pw - 0.25, ph, -0.05, pw + 0.25, ph + 0.4, pd + 0.25, { skip: { n: true } });
      M.colBox(-pw, -1, 0, pw, ph + 0.4, pd + 0.25);
      // the group: a high relief slab, and free-standing figures in front
      if (M.far) M.quad(groupF, [-pw + 1.2, ph + 0.4, 0.6], [pw - 1.2, ph + 0.4, 0.6], [pw - 2.2, ph + 10.4, 0.4], [-pw + 2.2, ph + 10.4, 0.4]);
      else M.quad(group, [-pw + 0.3, ph + 0.4, 0.9], [pw - 0.3, ph + 0.4, 0.9], [pw - 0.3, ph + 11.4, 0.5], [-pw + 0.3, ph + 11.4, 0.5], { uv: [[0, 11], [8, 11], [8, 0], [0, 0]] });
      if (!M.far) {
        const figs = M.near ? [[-2.3, 0, 5.4, 0], [0.2, 0, 6.2, 1], [2.5, 0, 5.2, 0], [0.6, 5.6, 4.6, 1]] : [[0, 0, 6.2, 1]];
        for (const [fx, fy, fh, pose] of figs) M.with(() => { M.translate(fx, ph + 0.4 + fy, 1.8 - fy * 0.1); statue(M, plain, fh, { segs: M.near ? 6 : 4, pose }); });
        // the genius's wings (flat stone blades behind the flying figure)
        if (M.near) for (const sw of [-1, 1]) M.quad(plain, [0.6, ph + 9.2, 1.6], [0.6 + sw * 3.2, ph + 12.4, 1.2], [0.6 + sw * 2.6, ph + 10.0, 1.3], [0.6 + sw * 0.6, ph + 8.4, 1.5], { flip: sw < 0 });
      }
    });
  });

  // ---- the Tomb of the Unknown Soldier under the arch: a bronze-edged slab with the eternal flame
  if (M.near) {
    box(M, dark, -1, 0.2, -2, 1, 0.32, 2, { skip: { bottom: true }, top: bronze });
    M.with(() => { M.translate(0, 0.32, -2.6); box(M, bronze, -0.3, 0, -0.3, 0.3, 0.35, 0.3); });
    for (const a of [0, 90]) M.with(() => { M.translate(0, 0.67, -2.6); M.rotateY(a); M.quad(flame, [-0.35, 0, 0], [0.35, 0, 0], [0.2, 0.9, 0], [-0.2, 0.9, 0], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] }); M.quad(flame, [0.35, 0, 0], [-0.35, 0, 0], [-0.2, 0.9, 0], [0.2, 0.9, 0], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] }); });
  }
  // steps up to the platform at the main faces
  if (M.near) for (const s of [1, -1]) M.with(() => { if (s < 0) M.rotateY(180); void stairs; });

  // ---- collision: the four pillars, the bridges over the side arches, the upper block, the roof terrace
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const xa = sx > 0 ? MAIN.w / 2 : -HX, xb = sx > 0 ? HX : -MAIN.w / 2, za = sz > 0 ? SIDE.w / 2 : -HZ, zb = sz > 0 ? HZ : -SIDE.w / 2;
    M.colBox(xa, -1, za, xb, 30.6, zb, { top: false });
  }
  for (const sx of [-1, 1]) { const xa = sx > 0 ? MAIN.w / 2 : -HX, xb = sx > 0 ? HX : -MAIN.w / 2; M.colBox(xa, SIDE.y + SIDE.h + SIDE.w / 2, -SIDE.w / 2, xb, 30.6, SIDE.w / 2, { top: false }); }
  M.colBox(-HX, MAIN.h + MAIN.w / 2, -HZ, HX, 30.6, HZ, { top: false });
  M.colBox(-HX - 1.3, 30.6, -HZ - 1.3, HX + 1.3, 49.5, HZ + 1.3, { topKind: 'floor' });
  // the parapet keeps Mario on the terrace (walls facing in)
  M.colPrism(rect(-HX + 0.25, -HZ + 0.25, HX - 0.25, HZ - 0.25).reverse(), 49.5, 50.6, { top: false });

  // ---- placement
  M.footprint(OSM);
  M.solid(rect(-25.2, -13.9, 25, 14));
  M.proxy(rect(-HX, -HZ, HX, HZ), 49.5, { roofed: true });
  M.spot('view', [0, 1.7, 120]);
  M.spot('star', [0, 49.6, 0]);
  void scale;
}
