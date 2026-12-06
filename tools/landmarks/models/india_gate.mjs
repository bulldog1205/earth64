// India Gate, New Delhi (1931, Edwin Lutyens): a 42 m triumphal arch of buff Bharatpur sandstone on a red
// sandstone base; the great round arch (9.1 m wide) opening east-west, smaller arches north-south, the inscribed
// cornice and the stepped attic with INDIA on it, the shallow domed bowl on top. Outline from OSM (way 361709652).
import { box, lathe, archWall, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'india_gate', name: 'India Gate', wikidata: 'Q170355',
  lat: 28.612932, lon: 77.229492, bearing: 2, heightM: 42,
  osm: ['way/361709652'], refRadius: 100,
  lodM: { near: 45, mid: 120, far: 260 },
  budget: { near: 1400, mid: 600, far: 250 },
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const BUFF = hex('#d2b48c'), RED = hex('#9a4b35'), SHADOW = hex('#7a6248');
const HX = 9.0, HZ = 13.6, H1 = 30.5; // the body: half depth (E-W), half width (N-S), the cornice

export function build(M) {
  M.tex('stone', () => { const c = new Canvas(32, 32, BUFF); c.ashlar(4, 12, 0.94, { seed: 4, vary: 0.04 }); c.map((x, y, col) => scale(col, 1.06)); c.fmt = 'ci4'; return c; });
  M.tex('inscription', () => { const c = new Canvas(64, 8, BUFF); const r = rng(2); for (let x = 4; x < 60; x += 2.4) c.rect(x, 2, 1.4 + r(), 4, SHADOW); c.fmt = 'ci4'; return c; });
  const stone = M.mat('stone', { tex: 'stone', texM: [4, 4] });
  const ins = M.mat('ins', { tex: 'inscription', texM: [2 * HZ, 2.4], cms: 2, cmt: 2 });
  const red = M.mat('red', { color: RED });
  const dark = M.mat('dark', { color: SHADOW });
  const buff = M.mat('buff', { color: BUFF });
  // ---- the red base, the body pierced by the main arch (along x) and the side arches (along z)
  box(M, red, -HX - 1.5, -1, -HZ - 1.5, HX + 1.5, 1.2, HZ + 1.5, { skip: { bottom: true } });
  M.colBox(-HX - 1.5, -1, -HZ - 1.5, HX + 1.5, 1.2, HZ + 1.5, { topKind: 'floor' });
  for (const s of [1, -1]) M.with(() => { M.rotateY(s > 0 ? 90 : -90); M.translate(-HZ, 0, HX); archWall(M, stone, 0, 2 * HZ, 1.2, H1, 2 * HX, [{ x: HZ, w: 9.1, y: 1.2, h: 17.5, rise: 4.55 }], { soffit: dark, segs: M.seg(10, 4), back: false, sides: false }); });
  for (const s of [1, -1]) M.with(() => { if (s < 0) M.rotateY(180); M.translate(-HX, 0, HZ); archWall(M, stone, 0, 2 * HX, 1.2, H1, 4.2, [{ x: HX, w: 4.4, y: 1.2, h: 9, rise: 2.2 }], { soffit: dark, segs: M.seg(8, 3), back: false, sides: false }); });
  // the arch's ceiling, the cornice with the inscription, the stepped attic and the bowl
  M.quad(dark, [-HX, 18.7 + 4.5, -4.55], [HX, 18.7 + 4.5, -4.55], [HX, 18.7 + 4.5, 4.55], [-HX, 18.7 + 4.5, 4.55]);
  box(M, buff, -HX - 0.6, H1, -HZ - 0.6, HX + 0.6, H1 + 1.2, HZ + 0.6, {});
  for (const s of [1, -1]) M.quad(ins, [s * (HX + 0.61), H1 + 1.2 + 0.1, -s * HZ], [s * (HX + 0.61), H1 + 1.2 + 0.1, s * HZ], [s * (HX + 0.61), H1 + 2.6, s * HZ], [s * (HX + 0.61), H1 + 2.6, -s * HZ], { flip: s < 0 });
  box(M, stone, -HX + 0.6, H1 + 1.2, -HZ + 0.6, HX - 0.6, H1 + 5.2, HZ - 0.6, { skip: { bottom: true } });
  box(M, stone, -HX + 2.4, H1 + 5.2, -HZ + 3.6, HX - 2.4, H1 + 8.2, HZ - 3.6, { skip: { bottom: true } });
  lathe(M, buff, [[4.4, H1 + 8.2], [4.0, H1 + 9.6], [2.6, H1 + 11], [0.2, H1 + 11.3]], { segs: M.near ? 16 : 8 });
  M.colBox(-HX, 1.2, -HZ, HX, H1 + 5.2, -4.55, { topKind: 'roof' }); M.colBox(-HX, 1.2, 4.55, HX, H1 + 5.2, HZ, { topKind: 'roof' });
  // the Amar Jawan Jyoti under the arch (a dark plinth with the rifle and helmet, the flames)
  if (M.near) { box(M, dark, -1.5, 1.2, -1.5, 1.5, 2.2, 1.5, {}); box(M, M.mat('flame', { color: hex('#f0a030') }), -0.2, 2.2, -1.4, 0.2, 2.9, -1.0, {}); }

  // ---- placement
  M.footprint(rect(-HX - 0.4, -HZ - 0.3, HX + 0.4, HZ + 0.3));
  M.solid(rect(-HX - 1.5, -HZ - 1.5, HX + 1.5, HZ + 1.5));
  M.proxy(rect(-HX, -HZ, HX, HZ), 42);
  M.spot('view', [70, 1.7, 0]);
  void mix; void scale;
}
