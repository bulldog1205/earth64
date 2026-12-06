// Empire State Building, Manhattan (1931, Shreve, Lamb & Harmon): Indiana limestone and granite with vertical
// stripes of windows between chrome-nickel steel mullions; a five-storey base filling the lot (129 x 59 m), the
// tower in setbacks (the wings at the 21st / 25th / 30th floors, the shaft to the 72nd, the 81st / 85th / 86th
// floor crown with the observation deck at 320 m), the art deco mooring mast with its buttress fins (to 373 m) and
// the antenna (443 m). The setback rings are the OSM building:parts (ways 137425125-145, 265932618) in the model
// frame; front (+z) = the Fifth Avenue facade (compass 119, the Manhattan grid's "east").
import { prism, box, extrude, polyFill, lathe, rect, around } from '../lib/shapes.mjs';
import { stack, band, windowGrid, ringOffset } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'empire_state_building', name: 'Empire State Building', wikidata: 'Q9188',
  lat: 40.74844, lon: -73.98566, bearing: -61, heightM: 443.2,
  osm: ['way/34633854', 'relation/10872054', 'way/137425131', 'way/137425133', 'way/137425128', 'way/137425127', 'way/137425129', 'way/137425125', 'way/137425142', 'way/137425144', 'way/265932618', 'way/137425145'],
  refRadius: 120,
  lodM: { near: 90, mid: 320, far: 700 },
  budget: { near: 4600 },
};

const LIME = hex('#cdc4b3'), LIME_D = hex('#9c937f'), GLASS = hex('#3b4652'), STEEL = hex('#9ea6ad');
// (OSM rings, model frame)
const LOT = [[-29.5, -64.8], [-29.3, 64.4], [30, 64.7], [29.8, -64.5]];
const T75 = [[-22.7, -46.9], [-22.7, -35.7], [-27.5, -35.7], [-27.6, -14.3], [-22.8, -14.2], [-22.8, 13.9], [-27.5, 13.8], [-27.5, 35.2], [-22.8, 35.3], [-22.7, 47], [18.3, 47.3], [18.3, 35.5], [22.8, 35.5], [22.8, 14.1], [18.3, 14.1], [18.3, -14], [22.7, -14], [22.7, -35.4], [18.3, -35.4], [18.3, -46.6]];
const T90 = [[22.8, 14.1], [18.3, 14.1], [18.3, -14], [22.7, -14], [22.7, -35.4], [4.8, -35.5], [4.8, -33.9], [-9.6, -34.1], [-9.6, -35.6], [-27.5, -35.7], [-27.6, -14.3], [-22.8, -14.2], [-22.8, 13.9], [-27.5, 13.8], [-27.5, 35.2], [-10, 35.4], [-10, 33.7], [4.7, 33.8], [4.7, 35.4], [22.8, 35.5]];
const T115 = [[18.3, -27.8], [12, -27.9], [12, -33.9], [-16.1, -34.1], [-16.1, -28.1], [-22.8, -28.1], [-22.8, 27.5], [-16.2, 27.6], [-16.2, 33.7], [11.9, 33.9], [11.9, 27.8], [18.3, 27.8]];
const T255 = [[-22.8, -28.1], [-22.8, -9.3], [-16.6, -9.2], [-16.7, 8.9], [-22.8, 8.8], [-22.8, 27.5], [18.3, 27.8], [18.3, 9.2], [12, 9.1], [12, -9], [18.3, -8.9], [18.3, -27.8]];
const T290 = [[-16.7, 10.9], [-20.8, 10.8], [-20.8, 25.5], [16.3, 25.8], [16.3, 11.2], [12, 11.2], [12, -10.9], [16.3, -10.9], [16.3, -25.8], [-20.8, -26.1], [-20.8, -11.2], [-16.6, -11.2]];
const T310 = [[10.1, -22.3], [-14.7, -22.5], [-16.6, -20.7], [-16.7, 20.7], [-15, 22.6], [9.6, 22.8], [12, 20.3], [12, -20.2]];
const T320 = [[9.6, -21.3], [-14.3, -21.5], [-15.6, -20.2], [-15.7, 20.1], [-14.4, 21.6], [8.3, 21.7], [11, 19.1], [11, -19.7]];
const T330 = [[6.5, -18.3], [-11.3, -18.5], [-12.6, -17.1], [-12.7, 17], [-11.2, 18.6], [6.5, 18.7], [8, 17.3], [8.1, -16.8]];
const MX = -2.3, MZ = 0.4; // (the mast's axis)

export function build(M) {
  const ccw = (r) => r; // (rings are CCW from above already: checked by the builder's area sign)
  // ---- textures
  // the shaft: limestone piers between continuous window stripes (window over dark aluminium spandrel), 4 bays x 4
  // floors per repeat (bay 1.55 m, floor 3.8 m)
  M.tex('shaft', () => windowGrid({ w: 32, h: 64, cols: 4, rows: 4, pier: LIME, spandrel: hex('#7a7d82'), glass: GLASS, winW: 0.42, winH: 0.62, vstripe: true, reflect: 0.4, lit: 0.1, seed: 3 }));
  // (mid / far: the same facade averaged -- no mipmaps on the N64: fine stripes seen from afar shimmer)
  M.tex('shaft_far', () => { const c = new Canvas(16, 16, LIME); for (let k = 0; k < 4; k++) c.rect(k * 4 + 1.2, 0, 1.6, 16, mix(LIME, hex('#5a6068'), 0.7)); c.shadeV(1.02, 0.98); c.fmt = 'ci4'; return c; });
  // the base: shop fronts (bronze-framed glass) below a limestone band, office windows above
  M.tex('base', () => {
    const c = new Canvas(32, 64, LIME);
    c.ashlar(6, 16, 0.92, { seed: 2, vary: 0.04 });
    c.rect(0, 46, 32, 18, hex('#2c3036')); for (let k = 0; k < 4; k++) c.rect(k * 8, 46, 1, 18, hex('#8a6b3c'));
    c.rect(0, 44, 32, 2, LIME_D);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 2; k++) c.rect(k * 16 + 4, 4 + r * 10, 8, 6, GLASS);
    c.grain(0.04, 2, 4); c.fmt = 'ci8'; return c;
  });
  // the crown / mast: aluminium and glass, art deco ribs
  M.tex('mast', () => {
    const c = new Canvas(32, 32, STEEL);
    for (let k = 0; k < 4; k++) c.rect(k * 8 + 2.5, 2, 3, 28, mix(GLASS, STEEL, 0.45));
    for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 1.5, 32, scale(STEEL, 1.15));
    c.rect(0, 15, 32, 2, scale(STEEL, 0.8)); c.fmt = 'ci8'; return c;
  });
  M.tex('roof', () => { const c = new Canvas(32, 32, hex('#8d8a83')); c.grain(0.08, 3, 2); c.rect(0, 0, 32, 1, hex('#6d6a64')); c.fmt = 'ci4'; return c; });
  M.tex('entrance', () => {
    // the Fifth Avenue entrance: a three-storey portal, the marquee with the name band, the bronze doors
    const c = new Canvas(32, 32, LIME);
    c.rect(6, 4, 20, 28, hex('#2a2a2c')); c.rect(8, 6, 16, 9, hex('#4c5a66')); c.rect(5, 15, 22, 3, hex('#b8a06a'));
    for (let k = 0; k < 4; k++) c.rect(8 + k * 4, 20, 3, 12, hex('#7a5a2c'));
    c.rect(4, 2, 24, 2, LIME_D); c.fmt = 'ci8'; return c;
  });
  const shaft = M.near ? M.mat('shaft', { tex: 'shaft', texM: [6.2, 15.2] }) : M.mat('shaft_far', { tex: 'shaft_far', texM: [12.4, 15.2] });
  const base = M.mat('base', { tex: 'base', texM: [6.2, 24], cmt: 2 });
  const mast = M.mat('mast', { tex: 'mast', texM: [4, 4] });
  const roof = M.mat('roof', { tex: 'roof', texM: [6, 6] });
  const portal = M.mat('portal', { tex: 'entrance', texM: [12, 12], cms: 2, cmt: 2 });
  const lime = M.mat('lime', { color: LIME });
  const steel = M.mat('steel', { color: STEEL });
  const ant = M.mat('antenna', { color: hex('#c9ccd0') });

  // ---- the base (to 24 m: five storeys on the whole lot), its parapet; the entrance on Fifth Avenue
  extrude(M, base, LOT, -3, 24, { top: roof });
  if (!M.far) band(M, lime, LOT, 23.2, 24.6, 0.35);
  if (!M.far) M.quad(portal, [-6, 0, 64.75], [6, 0, 64.75], [6, 12, 64.75], [-6, 12, 64.75], { uv: [[0, 12], [12, 12], [12, 0], [0, 0]] });
  M.colPrism(LOT, -3, 24, { topKind: 'roof' });
  // ---- the tower: the wings (to 75 / 90 / 115 m), the shaft (to 255), the crown setbacks (290 / 310 / 320 / 330)
  const tiers = [
    { ring: T75, y0: 24, y1: 75 }, { ring: T90, y0: 75, y1: 90 }, { ring: T115, y0: 90, y1: 115 },
    { ring: T255, y0: 115, y1: 255 }, { ring: T290, y0: 255, y1: 290 }, { ring: T310, y0: 290, y1: 310 },
    { ring: T320, y0: 310, y1: 320 }, { ring: T330, y0: 320, y1: 330 },
  ].map((t) => ({ ...t, ring: ccw(t.ring), mat: shaft, roofMat: roof, vTop: 0 }));
  if (M.far) {
    // (far: the wings merged, every second setback)
    stack(M, [{ ring: T75, y0: 24, y1: 90, mat: shaft, roofMat: roof }, { ring: T115, y0: 90, y1: 115, mat: shaft, roofMat: roof }, { ring: T255, y0: 115, y1: 255, mat: shaft, roofMat: roof }, { ring: T290, y0: 255, y1: 310, mat: shaft, roofMat: roof }, { ring: T330, y0: 310, y1: 330, mat: shaft, roofMat: roof }]);
  } else stack(M, tiers);
  // the setbacks' parapets (limestone copings)
  if (M.near) for (const t of tiers) band(M, lime, t.ring, t.y1 - 0.9, t.y1 + 0.5, 0.25);
  // the 86th floor observation deck: the parapet with its railing posts (the open terrace around T330)
  if (M.near) {
    const o = ringOffset(T320, -0.3);
    extrude(M, lime, o, 320, 321.3);
    around(24, (a) => M.with(() => { M.translate(MX, 0, MZ); M.rotateY(a); box(M, steel, 15.2, 321.3, -0.08, 15.4, 323.2, 0.08, { skip: { bottom: true } }); }));
  }
  // ---- the mooring mast: an octagonal drum with four buttress fins at the corners, the glass lantern bands, the
  // 102nd floor cap; then the antenna
  M.with(() => {
    M.translate(MX, 0, MZ);
    const n = M.far ? 8 : M.seg(16, 8);
    prism(M, mast, 8, 8.4, 330, 346, { r1: 7.7, a0: 22.5, top: roof });
    prism(M, mast, 8, 6.9, 346, 362, { r1: 6.1, a0: 22.5, top: roof });
    if (!M.far) {
      // the fins (buttresses) stepping in, four on the diagonals
      around(4, (a) => M.with(() => {
        M.rotateY(a + 45);
        for (const s of [-1, 1]) M.quad(lime, [7.4, 330, 0.5 * s], [10.0, 330, 0.5 * s], [7.6, 350, 0.5 * s], [6.2, 364, 0.5 * s], { flip: s < 0 });
        M.quad(lime, [10.0, 330, 0.5], [10.0, 330, -0.5], [7.6, 350, -0.5], [7.6, 350, 0.5]);
        M.quad(lime, [7.6, 350, 0.5], [7.6, 350, -0.5], [6.2, 364, -0.5], [6.2, 364, 0.5]);
      }));
    }
    lathe(M, mast, [[6.1, 362], [5.6, 366], [4.6, 369.5], [3.3, 372], [2.4, 373]], { segs: n });
    lathe(M, steel, [[2.6, 373], [2.2, 376], [1.6, 378.5]], { segs: M.seg(10, 6) });
    // the antenna: a stepped mast to 443 m
    prism(M, ant, M.seg(8, 4), 1.3, 378.5, 400, { r1: 0.9 });
    prism(M, ant, M.seg(6, 4), 0.9, 400, 425, { r1: 0.5 });
    prism(M, ant, 4, 0.5, 425, 443.2, { r1: 0.12 });
    if (!M.far) for (const y of [392, 410]) prism(M, steel, M.seg(8, 4), 1.7, y, y + 1.2, { top: steel, bottom: steel });
  });

  // ---- placement data
  M.footprint(LOT);
  M.solid(LOT);
  M.proxy(LOT, 24);
  M.proxy(T255, 255);
  M.spot('star', [MX, 330.2, 14]);
  M.spot('view', [0, 1.7, 110]);
  void rect; void polyFill;
}
