// The Leaning Tower of Pisa (1173-1372): the cathedral's round white-marble campanile, leaning ~4 degrees to the
// south (the top 3.9 m out). The ground storey's blind arcade of 15 arches on engaged columns, six identical
// gallery storeys of 30 small round arches on slim columns round the inner wall, grey marble bands and cornices
// between them, and the narrower belfry on top, set back and built with a correction (the "banana" curve), with its
// low conical roof. Model frame: the base centre at the origin, the lean towards +z (south). OSM relation
// 12982355 (a circle of 8.2 m round the base, with the base's steps).
import { box, prism, lathe, rect, ngon } from '../lib/shapes.mjs';
import { rotateX, cylinder, annulus } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'leaning_tower_pisa', name: 'Leaning Tower of Pisa', wikidata: 'Q39054',
  lat: 43.723007, lon: 10.396633, bearing: 0, heightM: 56.7,
  osm: ['relation/12982355'], refRadius: 60,
  lodM: { near: 50, mid: 130, far: 280 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  flatten: true,
};

const MARBLE = hex('#ebe5d8'), MARBLE_S = hex('#b9b1a2'), GREY = hex('#9a958b'), ROOF = hex('#8b8a84');
const R0 = 7.74, RG = 7.45, RI = 5.95, RB = 5.4;   // ground storey, gallery colonnade, inner wall, belfry
const Y0 = 11, GH = 5.8, YB = Y0 + 6 * GH, YT = YB + 7.2; // gallery storeys from 11 m, the belfry 45.8 .. 53
const LEAN = 3.97, CORR = -0.9;                     // degrees: the lean, the belfry's correction

export function build(M) {
  // ---- textures
  M.tex('ground', () => {
    // the ground storey: one blind arch on engaged columns (1/15 of the round), lozenge inlays in the spandrels
    const c = new Canvas(32, 64, MARBLE);
    c.ashlar(4, 16, 0.95, { seed: 2, vary: 0.03 });
    c.arch(5, 27, 64, 16, scale(MARBLE_S, 0.95)); c.arch(6.5, 25.5, 64, 17, scale(MARBLE, 0.93));
    c.rect(1, 18, 3, 46, scale(MARBLE, 1.03)).rect(28, 18, 3, 46, scale(MARBLE, 1.03)); c.rect(0, 15, 32, 3, MARBLE_S);
    c.poly([[16, 4], [19, 8], [16, 12], [13, 8]], GREY); c.rect(12, 40, 8, 10, scale(GREY, 0.5));
    for (let y = 0; y < 64; y += 9) c.rect(0, y, 32, 1, scale(GREY, 1.1));
    c.rect(0, 0, 32, 3, MARBLE_S);
    c.fmt = 'ci4'; return c;
  });
  M.tex('gallery', () => {
    // one bay of a gallery storey (1/30 of the round): a slim column at the edge, the round arch, the cornice
    // and the floor band; open (cut out) between the columns
    const c = new Canvas(16, 64, MARBLE);
    const ys = 26;                                          // spring line
    c.rect(0, 0, 16, 7, scale(MARBLE, 0.98)).rect(0, 6, 16, 1, GREY).rect(0, 0, 16, 2, MARBLE_S);
    c.rect(0, 58, 16, 6, scale(MARBLE, 0.97)).rect(0, 58, 16, 1, GREY);
    c.rect(0, 7, 2, 51, scale(MARBLE, 1.04)).rect(14, 7, 2, 51, scale(MARBLE, 1.04));
    c.rect(0, ys - 2, 2.5, 3, MARBLE_S).rect(13.5, ys - 2, 2.5, 3, MARBLE_S);   // capitals
    c.cut((x, y) => x > 2 && x < 14 && y < 58 && (y > ys || Math.hypot(x - 8, y - ys) < 6) && y > 8);
    c.fmt = 'ci4'; return c;
  });
  M.tex('galleryO', () => {
    // (the far tier: the same bay, opaque, the openings dark)
    const c = new Canvas(16, 32, MARBLE);
    c.rect(0, 0, 16, 4, MARBLE_S).rect(0, 29, 16, 3, scale(MARBLE, 0.95));
    c.arch(3, 13, 29, 12, hex('#55504a'));
    c.fmt = 'ci4'; return c;
  });
  M.tex('inner', () => {
    // the inner wall behind the colonnade: banded marble with a door on every other bay
    const c = new Canvas(32, 32, scale(MARBLE, 0.92));
    for (let y = 0; y < 32; y += 6) c.rect(0, y, 32, 1, scale(GREY, 1.1));
    c.rect(12, 10, 8, 22, hex('#4a4640')); c.arch(12, 20, 12, 8, hex('#4a4640'));
    c.fmt = 'ci4'; return c;
  });
  M.tex('belfry', () => {
    // the belfry: tall round-arched openings (the bells' dark chamber), banded piers
    const c = new Canvas(16, 64, MARBLE);
    for (let y = 0; y < 64; y += 8) c.rect(0, y, 16, 1, scale(GREY, 1.1));
    c.arch(3, 13, 58, 14, hex('#36322d')); c.rect(0, 0, 16, 5, MARBLE_S); c.rect(0, 60, 16, 4, MARBLE_S);
    c.fmt = 'ci4'; return c;
  });
  const ground = M.mat('ground', { tex: 'ground', texM: [1, Y0], cmt: 2 });
  const gallery = M.mat('gallery', { tex: 'gallery', texM: [1, GH], layer: 'alpha', cull: false, cmt: 2 });
  const galleryF = M.mat('galleryF', { tex: 'galleryO', texM: [1, GH], cmt: 2 });
  const inner = M.mat('inner', { tex: 'inner', texM: [1, 4] });
  const belfry = M.mat('belfry', { tex: 'belfry', texM: [1, YT - YB], cmt: 2 });
  const marble = M.mat('marble', { color: MARBLE });
  const grey = M.mat('grey', { color: MARBLE_S });
  const roof = M.mat('roof', { color: ROOF });
  const lawn = M.mat('lawn', { color: hex('#e2dccd') });

  const NG = M.near ? 30 : M.mid ? 20 : 12;

  // ---- the base: a low stepped marble ring round the foot (not tilted)
  prism(M, lawn, M.seg(24, 10), 8.2, -1.5, 0.35, { smooth: true, top: lawn });
  M.colPrism(ngon(16, 8.2, 0), -1.5, 0.35, { topKind: 'floor' });

  M.with(() => {
    rotateX(M, LEAN);
    // ---- the ground storey: the blind arcade (15 arches) to 11 m, a cornice
    cylinder(M, ground, R0, -1, Y0, NG, { reps: 15 });
    // ---- six gallery storeys: the inner wall, the colonnade (cut out), the floors and cornices
    for (let s = 0; s < 6; s++) {
      const y0 = Y0 + s * GH, y1 = y0 + GH;
      if (M.far) { cylinder(M, galleryF, RG, y0, y1, NG, { reps: 15 }); continue; }
      cylinder(M, inner, RI, y0, y1, M.near ? 20 : 12, { reps: M.near ? 10 : 6 });
      cylinder(M, gallery, RG, y0, y1, NG, { reps: 30 });
      annulus(M, grey, RI, RG + 0.35, y0 + 0.02, NG);
      if (!M.mid || s % 2 === 0) annulus(M, grey, RI, RG, y1 - 0.5, NG, { down: true });
      cylinder(M, grey, RG + 0.35, y0 - 0.25, y0 + 0.02, NG, { reps: 1 });
    }
    // the top terrace and the belfry (with its correction)
    annulus(M, grey, RB, RG + 0.35, YB, NG);
    cylinder(M, grey, RG + 0.35, YB - 0.3, YB, NG, { reps: 1 });
    if (!M.far) cylinder(M, marble, RG + 0.1, YB, YB + 1.0, NG, { reps: 1 });   // the parapet
    M.with(() => {
      M.translate(0, YB, 0); rotateX(M, CORR); M.translate(0, -YB, 0);
      cylinder(M, belfry, RB, YB, YT, M.near ? 16 : 12, { reps: M.near ? 16 : 12 });
      cylinder(M, grey, RB + 0.3, YT, YT + 0.6, M.near ? 16 : 12, { reps: 1 });
      lathe(M, roof, [[RB + 0.3, YT + 0.6], [RB - 0.6, YT + 1.6], [1.2, YT + 2.6], [0.01, YT + 3.0]], { segs: M.near ? 16 : 8 });
      if (!M.far) { prism(M, marble, 6, 0.6, YT + 2.4, YT + 3.4, { top: roof }); }
      M.colPrism(ngon(12, RB, 0), YB, YT, { top: false });
      M.colFloor(ngon(12, RB + 0.3, 0), YT + 0.6, 'roof');
    });
    // collision: the leaning tower (its gallery storeys walkable round the inner wall), the terrace
    M.colPrism(ngon(16, R0, 0), -1, Y0, { top: false });
    for (let s = 0; s < 6; s++) { const y0 = Y0 + s * GH; M.colPrism(ngon(16, RI, 0), y0, y0 + GH, { top: false }); }
    M.colPrism(ngon(16, RG + 0.35, 0).reverse(), Y0, Y0 + 1, { top: false });
    for (let s = 0; s <= 6; s++) { const ring = ngon(16, RG + 0.35, 0); M.colFloor(ring, Y0 + s * GH, 'floor'); }
  });

  // ---- placement
  const OSM = [[-0.7,-8.2],[-3.4,-7.5],[-5.5,-6.2],[-7.1,-4.2],[-8,-2.1],[-8.3,0.1],[-8,2.3],[-5.9,5.9],[-3.9,7.3],[-0.2,8.3],[3.9,7.3],[5.5,6.1],[7.8,2.5],[8.2,0.3],[7.9,-2.3],[5.7,-5.9],[3.5,-7.4]];
  M.footprint(OSM);
  M.solid(ngon(16, 8.4, 0));
  M.proxy(ngon(16, R0, 0), 50);
  M.spot('view', [-30, 1.7, 55]);
  M.spot('star', [0, YB + 0.1, 6.8]);
  void box; void rect;
}
