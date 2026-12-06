// Harmandir Sahib (the Golden Temple), Amritsar (1604, gilded 1830): the two-storey square sanctum covered in
// gilded copper over white marble inlay, standing in the middle of the Amrit Sarovar; the fluted inverted-lotus
// gold dome with its finial, small domed chhatris at the corners and a row of cupolas along the parapet; the
// marble causeway (Guru's bridge) with gilded lamps from the Darshani Deori gateway in the west. It stands in the
// water: flatten off, the platform reaches into the pool's bed. Front to the west (the model's -x). OSM way
// 705233057.
import { box, prism, lathe, polyFill, extrude, rect, ngon } from '../lib/shapes.mjs';
import { latheFn, onionFn, finial, chhatri } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'golden_temple', name: 'Golden Temple (Harmandir Sahib)', wikidata: 'Q194280',
  lat: 31.619957, lon: 74.876553, bearing: 0, heightM: 26,
  osm: ['way/705233057'], refRadius: 120,
  lodM: { near: 50, mid: 130, far: 280 },
  budget: { near: 3800, mid: 1800, far: 500 },
  flatten: false,
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const GOLD = hex('#d9a531'), GOLD_D = hex('#9b7021'), MARBLE = hex('#f2efe8'), INLAY = hex('#7a4a38');
const PW = 9.5, S1 = 6.2, S2 = 4.9, Y0 = 1.2, Y1 = 7.6, Y2 = 13.0; // platform half, storeys' halves, heights

export function build(M) {
  M.tex('gold', () => { const c = new Canvas(16, 16, GOLD); const r = rng(5); c.map((x, y, col) => (((x + y) % 8 === 0 || (x - y + 16) % 8 === 0) ? scale(col, 0.82) : r() > 0.93 ? mix(col, hex('#fff0b8'), 0.5) : null)); c.fmt = 'ci4'; return c; });
  M.tex('lower', () => {
    // the lower storey: marble with inlaid floral panels below, gilded arched windows / doors above
    const c = new Canvas(32, 32, MARBLE);
    c.rect(0, 0, 32, 16, GOLD); c.map((x, y, col) => (y < 16 && (x + y) % 6 === 0 ? GOLD_D : null));
    for (const x of [2, 12, 22]) { c.arch(x, x + 8, 15, 6, hex('#3a2a1a')); c.rect(x - 1, 4, 10, 1, GOLD_D); }
    for (const x of [4, 14, 24]) { c.rect(x, 20, 6, 9, scale(MARBLE, 0.95)); c.ellipse(x + 3, 24.5, 2, 3, INLAY); c.ellipse(x + 3, 24.5, 1, 1.5, hex('#3f6a4a')); }
    c.rect(0, 16, 32, 1, GOLD_D);
    c.fmt = 'ci4'; return c;
  });
  M.tex('upper', () => { const c = new Canvas(32, 16, GOLD); for (const x of [2, 12, 22]) { c.arch(x, x + 7, 14, 5, hex('#4a3216')); c.rect(x - 1, 3, 9, 1, GOLD_D); } c.rect(0, 0, 32, 2, GOLD_D); c.fmt = 'ci4'; return c; });
  M.tex('marble', () => { const c = new Canvas(16, 16, MARBLE); c.ashlar(8, 16, 0.94, { seed: 2, vary: 0.02 }); c.map((x, y, col) => ((x + y) % 16 === 0 ? mix(col, hex('#2c2a28'), 0.5) : null)); c.fmt = 'ci4'; return c; });
  const gold = M.mat('gold', { tex: 'gold', texM: [2, 2] });
  const goldP = M.mat('goldP', { color: GOLD });
  const lower = M.mat('lower', { tex: 'lower', texM: [2 * S1 / 3, Y1 - Y0], cmt: 2 });
  const upper = M.mat('upper', { tex: 'upper', texM: [2 * S2 / 3, Y2 - Y1], cmt: 2 });
  const marble = M.mat('marble', { tex: 'marble', texM: [3, 3] });
  const white = M.mat('white', { color: MARBLE });

  // ---- the platform in the pool, the sanctum's two storeys, the parapets with cupolas, the corner chhatris
  box(M, marble, -PW, -8, -PW, PW, Y0, PW, { skip: { bottom: true } });
  M.colBox(-PW, -8, -PW, PW, Y0, PW, { topKind: 'floor' });
  const storey = (h, y0, y1, mat, u) => { for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); M.quad(mat, [-h, y0, h], [h, y0, h], [h, y1, h], [-h, y1, h], { uv: [[0, y1 - y0], [u, y1 - y0], [u, 0], [0, 0]] }); }); };
  storey(S1, Y0, Y1, lower, 2 * S1);
  box(M, goldP, -S1 - 0.5, Y1 - 0.3, -S1 - 0.5, S1 + 0.5, Y1, S1 + 0.5, { skip: { bottom: false } });
  storey(S2, Y1, Y2, upper, 2 * S2);
  box(M, goldP, -S2 - 0.4, Y2 - 0.3, -S2 - 0.4, S2 + 0.4, Y2, S2 + 0.4, {});
  if (!M.far) {
    // the parapets with rows of little gilded cupolas (on the first roof and the second)
    for (const [h, y, n] of [[S1, Y1, M.near ? 5 : 3], [S2, Y2, M.near ? 3 : 2]]) for (let k = 0; k < 4; k++) M.with(() => {
      M.rotateY(k * 90);
      for (let i = 0; i < n; i++) M.with(() => { const x = -h + 1.4 + ((2 * h - 2.8) * (i + 0.5)) / n; M.translate(x, y, h - 0.3); latheFn(M, goldP, onionFn(0.42, 0.5, 0, 1.0, { rTop: 0.04 }), 2, { segs: 5 }); });
    });
  }
  // the corner chhatris on the first roof
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => { M.translate(sx * (S1 - 0.6), 0, sz * (S1 - 0.6)); chhatri(M, { stone: goldP, arcade: goldP, dome: gold, gold: goldP }, 0.9, Y1, { plinthH: 0.2, arcH: 1.5, domeH: 1.4, finialH: 0.6, segs: 7 }); });
  // the drum, the fluted inverted-lotus dome, the finial (26 m)
  lathe(M, goldP, [[3.6, Y2], [3.6, Y2 + 1.6], [3.3, Y2 + 2.0]], { segs: M.near ? 16 : 10 });
  latheFn(M, gold, (t) => { const r = (onionFn(3.3, 4.0, Y2 + 2, 7.6, { bulgeT: 0.32, rTop: 0.4, pow: 0.9 })(t))[0]; return [r, Y2 + 2 + 7.6 * t]; }, M.near ? 8 : 5, { segs: M.near ? 24 : M.mid ? 12 : 8 });
  // (the dome's flutes: thin vertical ribs, near)
  if (M.near) for (let k = 0; k < 16; k++) M.with(() => { M.rotateY(k * 22.5); M.quad(goldP, [3.85, Y2 + 3.2, -0.08], [3.85, Y2 + 3.2, 0.08], [1.2, Y2 + 8.9, 0.08], [1.2, Y2 + 8.9, -0.08]); });
  finial(M, goldP, Y2 + 9.6, 3.4, 0.5, { segs: M.near ? 8 : 5 });
  M.colBox(-S1, Y0, -S1, S1, Y1, S1, { topKind: 'roof' });
  M.colBox(-S2, Y1, -S2, S2, Y2, S2, { topKind: 'roof' });

  // ---- the causeway to the west with the gilded lamps, and the Darshani Deori gateway at its end
  const CX0 = -PW, CX1 = -66, CW = 2.9;
  box(M, marble, CX1, -8, -CW, CX0, Y0, CW, { skip: { bottom: true, e: true } });
  M.colBox(CX1, -8, -CW, CX0, Y0, CW, { topKind: 'floor' });
  if (!M.far) for (let x = CX0 - 3; x > CX1 + 2; x -= 6) for (const z of [-CW + 0.25, CW - 0.25]) M.with(() => { M.translate(x, Y0, z); prism(M, goldP, 4, 0.12, 0, 1.6, { a0: 45 }); latheFn(M, goldP, onionFn(0.18, 0.28, 1.6, 0.5, { rTop: 0.03 }), 2, { segs: 4 }); });
  if (!M.far) for (const z of [-CW, CW]) M.with(() => { M.quad(goldP, [CX1, Y0, z], [CX0, Y0, z], [CX0, Y0 + 0.9, z], [CX1, Y0 + 0.9, z], { flip: z < 0 }); M.colQuad('wall', ...(z > 0 ? [[CX0, Y0, z], [CX1, Y0, z], [CX1, Y0 + 0.9, z], [CX0, Y0 + 0.9, z]] : [[CX1, Y0, z], [CX0, Y0, z], [CX0, Y0 + 0.9, z], [CX1, Y0 + 0.9, z]])); });
  M.with(() => {
    M.translate(CX1 - 6, 0, 0);
    box(M, white, -6, -1, -9, 6, 6, 9, { skip: { bottom: true } });
    box(M, gold, -5.4, 6, -8, 5.4, 11.2, 8, { skip: { bottom: true } });
    M.quad(M.mat('door', { color: hex('#3a2a1a') }), [6.02, Y0, -1.8], [6.02, Y0, 1.8], [6.02, 5.2, 1.8], [6.02, 5.2, -1.8]);
    latheFn(M, gold, onionFn(2.2, 2.5, 11.2, 3.4, { rTop: 0.2 }), M.near ? 5 : 3, { segs: M.near ? 12 : 6 });
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => { M.translate(sx * 4.6, 0, sz * 7); chhatri(M, { stone: goldP, arcade: goldP, dome: gold, gold: goldP }, 0.8, 11.2, { plinthH: 0.15, arcH: 1.3, domeH: 1.2, finialH: 0.5, segs: 6 }); });
    M.colBox(-6, -1, -9, 6, 11.2, 9, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(rect(-PW, -PW, PW, PW));
  M.solid(rect(-PW, -PW, PW, PW)); M.solid(rect(CX1, -CW, CX0, CW)); M.solid(rect(CX1 - 12, -9, CX1, 9));
  M.proxy(rect(-PW, -PW, PW, PW), 13); M.proxy(rect(CX1 - 12, -9, CX1, 9), 11);
  M.spot('view', [-40, Y0 + 1.7, 0]);
  void polyFill; void extrude; void ngon;
}
