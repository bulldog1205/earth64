// Mosque of Muhammad Ali, Cairo Citadel (1830-1848, Yusuf Bushnak): an Ottoman imperial mosque in Istanbul's manner
// clad in alabaster -- the cascade of domes (the central dome on its drum to 52 m, four semi-domes, the four corner
// domes), the two pencil minarets (82 m) at the junction of the prayer hall and the arcaded courtyard with its domed
// porticoes and the clock tower. Outline OSM relation 446128; minarets ways 1104471455 / 456, the domes' parts; the
// courtyard faces +z (front_deg 315).
import { box, extrude, polyFill, rect, dome, semidome, minaret, prism, around } from '../lib/shapes.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'muhammad_ali_mosque', name: 'Mosque of Muhammad Ali', wikidata: 'Q652046',
  lat: 30.02861, lon: 31.25972, bearing: 135, heightM: 82,
  osm: ['relation/446128'], refRadius: 120,
  lodM: { near: 60, mid: 180, far: 360 },
};
const ALAB = hex('#dcd6c8'), LEAD = hex('#8d9496'), DARK = hex('#3a3732');
const OUT = ccwRing([[-11.7, -10.7], [-11.6, -9.4], [-19.4, -9.1], [-20.9, -10.2], [-21.2, -16.7], [-42.5, -15.9], [-42.2, -9.4], [-43.6, -9.3], [-43.6, -7.9], [-51, -7.6], [-51.1, -8.9], [-59.4, -7.1], [-55.1, 95.9], [0.8, 94.1], [-3.5, -9.9]]);
const HX = -29, HZ = 5.5;

export function build(M) {
  M.tex('wall', () => { const c = new Canvas(32, 32, ALAB); c.ashlar(4, 12, 0.9, { seed: 4, vary: 0.04 }); for (const x of [6, 22]) { c.arch(x - 3, x + 3, 22, 12, DARK); c.rect(x - 3, 25, 6, 4, DARK); } c.fmt = 'ci8'; return c; });
  M.tex('arcade', () => { const c = new Canvas(32, 16, ALAB); for (let k = 0; k < 4; k++) c.arch(k * 8 + 1.5, k * 8 + 6.5, 16, 8, scale(DARK, 1.3)); c.rect(0, 0, 32, 2, scale(ALAB, 0.9)); c.fmt = 'ci4'; return c; });
  const wall = M.far ? M.mat('alab_far', { color: ALAB }) : M.mat('wall', { tex: 'wall', texM: [8, 8] });
  const arcade = M.far ? M.mat('alab_far', { color: ALAB }) : M.mat('arcade', { tex: 'arcade', texM: [16, 8], cmt: 2 });
  const lead = M.mat('lead', { color: LEAD });
  const alab = M.mat('alab', { color: ALAB });
  const gold = M.mat('gold', { color: hex('#c9a040') });
  // ---- the prayer hall (41 x 41 m, 20 m), the dome cascade
  extrude(M, wall, ccwRing(rect(HX - 20.5, HZ - 20.5, HX + 20.5, HZ + 20.5)), -2, 20, { top: alab });
  M.colBox(HX - 20.5, -2, HZ - 20.5, HX + 20.5, 20, HZ + 20.5, { topKind: 'roof' });
  M.with(() => {
    M.translate(HX, 0, HZ);
    const ns = M.seg(24, 10);
    prism(M, wall, ns, 11, 20, 33, { smooth: true, uvU: 69 });                 // the drum
    dome(M, lead, 10.8, 13, 33, { segs: ns, rings: M.seg(7, 3) });             // the central dome (to ~46) + finial
    prism(M, gold, 4, 0.2, 46, 52, { r1: 0.05 });
    for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); M.translate(11, 0, 0); semidome(M, lead, 9, 20, { rise: 9, segs: M.seg(12, 6), rings: M.seg(5, 2) }); });
    for (const [x, z] of [[-14, -14], [14, -14], [14, 14], [-14, 14]]) M.with(() => { M.translate(x, 0, z); prism(M, alab, M.seg(10, 6), 4, 20, 23, { smooth: true }); dome(M, lead, 4, 4.5, 23, { segs: M.seg(10, 6), rings: M.seg(4, 2) }); });
  });
  // ---- the courtyard: the arcaded porticoes (to 11 m) with their row of little domes, the open court
  const CZ0 = 25.5, CZ1 = 95, CX0 = -55.5, CX1 = 0;
  extrude(M, arcade, ccwRing(rect(CX0, CZ0, CX1, CZ1)), -2, 11, { top: null });
  const inner = ccwRing(rect(CX0 + 7, CZ0 + 7, CX1 - 7, CZ1 - 7));
  extrude(M, arcade, inner.slice().reverse(), -2, 11);
  polyFill(M, alab, ccwRing(rect(CX0, CZ0, CX1, CZ1)), 11, { holes: [inner.slice().reverse()] });
  M.colPrism(ccwRing(rect(CX0, CZ0, CX1, CZ1)), -2, 11, { top: false });
  if (!M.far) { const pts = []; for (let k = 0; k < 7; k++) { pts.push([CX0 + 3.5, CZ0 + 3.5 + k * 10.3], [CX1 - 3.5, CZ0 + 3.5 + k * 10.3]); } for (let k = 1; k < 5; k++) pts.push([CX0 + 3.5 + k * 9.7, CZ1 - 3.5]); for (const [x, z] of pts) M.with(() => { M.translate(x, 0, z); dome(M, lead, 2.6, 2.4, 11, { segs: M.seg(8, 5), rings: 2 }); }); }
  // the clock tower over the courtyard's west portico
  M.with(() => { M.translate(CX0 + 3.5, 0, 60); box(M, alab, -2, 11, -2, 2, 19, 2); prism(M, lead, 8, 2.4, 19, 22, { r1: 0.3 }); });
  // ---- the two pencil minarets (82 m)
  for (const [x, z] of [[-50.8, 37], [-6.5, 35.6]]) M.with(() => { M.translate(x, 0, z); minaret(M, alab, lead, 82, { r: 1.9, baseH: 12, balconies: 2, sides: 10, finial: gold, trim: alab }); M.colBox(-2.4, -1, -2.4, 2.4, 70, 2.4, { topKind: 'roof' }); });
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(ccwRing(rect(HX - 20.5, HZ - 20.5, HX + 20.5, HZ + 20.5)), 30);
  M.proxy(ccwRing(rect(CX0, CZ0, CX1, CZ1)), 11, { roofed: false });
  M.spot('view', [HX, 1.7, 130]);
  void around; void mix;
}
