// Sheikh Zayed Grand Mosque, Abu Dhabi (2007): white Macedonian marble. The prayer hall in the west under the main
// dome (32.8 m across, 85 m) flanked by two 65 m domes and crowded with smaller domes; the vast courtyard with its
// floral marble floor, enclosed by colonnades whose roofs carry rows of small domes; the four 107 m minarets at the
// courtyard's corners (square base, octagonal middle, round top, gilded finials); the east entrance dome. Gilded
// crescent finials. Positions from the OSM building:parts (domes 85 / 65 / 50 m, minarets 104 m): the axis runs
// to compass 77 (bearing -13), the qibla (prayer hall) at the model's -x.
import { box, prism, lathe, polyFill, extrude, rect, ngon } from '../lib/shapes.mjs';
import { latheFn, onionFn, finial } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'sheikh_zayed_mosque', name: 'Sheikh Zayed Grand Mosque', wikidata: 'Q1046036',
  lat: 24.412456, lon: 54.475074, bearing: -13, heightM: 107,
  osm: ['relation/1635169', 'way/118727324', 'way/118727326', 'way/118727327', 'way/118727328', 'way/118727329', 'way/118727331', 'way/118727333', 'way/118727334', 'way/118727336'], refRadius: 170,
  lodM: { near: 70, mid: 180, far: 400 },
  budget: { near: 4900, mid: 2300, far: 1000 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const WHITE = hex('#f3f1ec'), SHADE = hex('#d8d4cc'), GOLD = hex('#d2a845'), POOL = hex('#3f7f98');
const HALL = { x0: -128, x1: -46, hz: 62, h: 20 };
const CRT = { x0: -46, x1: 85, hz: 72, w: 9, h: 12 };
const MIN = [[-34, -72], [85, -72], [85, 72], [-34, 72]];

export function build(M) {
  M.tex('arcade', () => { const c = new Canvas(32, 32, WHITE); for (const x of [0, 16]) { c.arch(x + 3, x + 13, 32, 14, scale(SHADE, 0.75), true); c.rect(x, 10, 3, 22, WHITE); c.rect(x + 1, 28, 1, 4, GOLD); } c.rect(0, 0, 32, 4, SHADE).rect(0, 4, 32, 0.8, GOLD); c.fmt = 'ci4'; return c; });
  M.tex('floor', () => { const c = new Canvas(32, 32, WHITE); const r = rng(4); for (let k = 0; k < 7; k++) { const x = r() * 32, y = r() * 32; c.ellipse(x, y, 2.4, 1.2, hex('#6f9b5a')); c.ellipse(x + 2, y + 1, 1.2, 1.2, hex('#c9a43c')); c.line(x, y, x - 4, y + 4, 0.6, hex('#6f9b5a')); } c.fmt = 'ci4'; return c; });
  const arcade = M.mat('arcade', { tex: 'arcade', texM: [8, 12], cmt: 2 });
  const floor = M.mat('floor', { tex: 'floor', texM: [16, 16] });
  const white = M.mat('white', { color: WHITE });
  const shade = M.mat('shade', { color: SHADE });
  const gold = M.mat('gold', { color: GOLD });
  const dome = (x, z, r, y0, h, segs) => M.with(() => {
    M.translate(x, 0, z);
    const small = r < 5;
    if (!small) lathe(M, shade, [[r * 1.04, y0 - 0.6], [r * 1.04, y0]], { segs });
    latheFn(M, white, onionFn(r, r * 1.08, y0, h, { bulgeT: 0.28, rTop: r * 0.08, pow: 0.9 }), small ? 2 : M.near ? 6 : M.mid ? 4 : 3, { segs });
    if (!M.far && !small) finial(M, gold, y0 + h, Math.max(1, r * 0.35), r * 0.07, { segs: 4, crescent: M.near && r > 10, simple: r <= 10 });
    else if (M.near) prism(M, gold, 3, 0.25, y0 + h - 0.2, y0 + h + 1.2, { r1: 0.02 });
  });
  const sdS = M.near ? 7 : 5;

  // ---- the prayer hall with its domes
  const hall = rect(HALL.x0, -HALL.hz, HALL.x1, HALL.hz);
  extrude(M, arcade, hall, -1, HALL.h);
  polyFill(M, white, hall, HALL.h);
  M.colPrism(hall, -1, HALL.h, { topKind: 'roof' });
  M.with(() => { M.translate(-93.5, 0, 0); prism(M, white, M.near ? 24 : 12, 18, HALL.h, HALL.h + 14, { smooth: true }); M.colPrism(ngon(12, 17.5), HALL.h, HALL.h + 14, { topKind: 'roof' }); });
  dome(-93.5, 0, 16.4, HALL.h + 14, 44, M.near ? 22 : M.mid ? 14 : 10);
  for (const s of [-1, 1]) { M.with(() => { M.translate(-90, 0, s * 46); prism(M, white, 12, 13.6, HALL.h, HALL.h + 10, { smooth: true }); }); dome(-90, s * 46, 12.2, HALL.h + 10, 31, M.near ? 18 : 10); }
  dome(-49.7, 0, 7.8, HALL.h + 4, 24, M.near ? 14 : 8);
  if (!M.far) for (const x of [-120, -66]) for (const z of [-50, -28, 22, 50]) dome(x, z, 4.6, HALL.h, 7, sdS);

  // ---- the courtyard: the marble floor, the colonnades round it with their rows of small domes
  polyFill(M, floor, rect(CRT.x0 + CRT.w, -CRT.hz + CRT.w, CRT.x1 - CRT.w, CRT.hz - CRT.w), 0.3);
  M.colFloor(rect(CRT.x0, -CRT.hz, CRT.x1, CRT.hz), 0.3, 'floor');
  const sides = [[CRT.x0, -CRT.hz, CRT.x1, -CRT.hz + CRT.w], [CRT.x0, CRT.hz - CRT.w, CRT.x1, CRT.hz], [CRT.x1 - CRT.w, -CRT.hz, CRT.x1, CRT.hz]];
  for (const [a, b, c, d] of sides) {
    box(M, arcade, a, -1, b, c, CRT.h, d, { skip: { bottom: true }, top: white });
    M.colBox(a, -1, b, c, CRT.h, d, { topKind: 'roof' });
    if (M.near) { const along = c - a > d - b; const L = along ? c - a : d - b, n = Math.floor(L / 18); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; dome(along ? a + (c - a) * t : (a + c) / 2, along ? (b + d) / 2 : b + (d - b) * t, 3.2, CRT.h, 5, M.near ? 7 : 5); } }
  }
  // the east entrance with its dome, the reflecting pools along the outside
  M.with(() => { box(M, arcade, 85, -1, -14, 101, 18, 14, { skip: { bottom: true } }); M.colBox(85, -1, -14, 101, 18, 14, { topKind: 'roof' }); });
  dome(93.5, 0, 7.2, 18, 26, M.near ? 14 : 8);
  if (!M.far) for (const s of [-1, 1]) polyFill(M, M.mat('pool', { color: POOL }), rect(CRT.x0, s * (CRT.hz + 2) - (s < 0 ? 8 : 0), CRT.x1, s * (CRT.hz + 2) + (s > 0 ? 8 : 0)), 0.1);
  // ---- the four minarets: square base, octagonal shaft, round upper shaft with balconies, the lantern, finial
  for (const [x, z] of MIN) M.with(() => {
    M.translate(x, 0, z);
    box(M, white, -6, -1, -6, 6, 24, 6, { skip: { bottom: true } });
    prism(M, white, 8, 5.6, 24, 62, { a0: 22.5, r1: 5.0 });
    prism(M, shade, M.near ? 16 : 8, 6.8, 62, 64, { top: white });
    prism(M, white, M.near ? 12 : 8, 4.2, 64, 88, { r1: 3.8, smooth: true });
    prism(M, shade, M.near ? 16 : 8, 5.6, 88, 90, { top: white });
    prism(M, white, M.near ? 12 : 6, 3.4, 90, 97, { smooth: true });
    latheFn(M, gold, onionFn(3.2, 3.5, 97, 6, { rTop: 0.3 }), M.near ? 3 : 2, { segs: M.near ? 8 : 6 });
    if (!M.far) finial(M, gold, 103, 4, 0.4, { segs: 4, simple: true });
    M.colBox(-6, -1, -6, 6, 24, 6, { topKind: 'roof' });
  });

  // ---- placement (no star on the mosque)
  const fp = [[-128, -62], [-128, 62], [-46, 62], [-46, 72], [101, 72], [101, -72], [-46, -72], [-46, -62]];
  M.footprint(fp);
  M.solid(rect(-128, -62, -46, 62)); for (const s of sides) M.solid(rect(s[0], s[1], s[2], s[3]));
  M.proxy(hall, HALL.h); M.proxy(ngon(12, 16), 85);
  for (const [a, b, c, d] of sides) M.proxy(rect(a, b, c, d), CRT.h);
  M.spot('view', [190, 1.7, 0]);
  void mix;
}
