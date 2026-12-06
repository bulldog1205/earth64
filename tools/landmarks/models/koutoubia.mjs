// Koutoubia Mosque minaret, Marrakech (Almohad, 1195): a square tower of warm ochre rubble stone and sandstone,
// 12.5 m a side and 62 m to its crenellated top (1:5), each face different -- tiers of small arched windows,
// polylobed blind arches and the sebka (interlaced lozenge) panels -- the band of turquoise glazed tiles under the
// stepped merlons, the small lantern on top with its own tile band, ribbed dome and the finial of three gilded copper
// balls (77 m). The prayer hall with its green-tiled roofs stays the generic OSM buildings (its many parts). The
// minaret: OSM ways 364034893 (shaft), 364034894 (lantern), 364041064 (dome); its faces turned 19 degrees.
import { box, extrude, polyFill, lathe, prism, rect, around } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'koutoubia', name: 'Koutoubia Mosque', wikidata: 'Q1137533',
  lat: 31.624087, lon: -7.993281, bearing: -19, heightM: 77,
  osm: ['way/364034893', 'way/364034894', 'way/364041064'], refRadius: 90,
  lodM: { near: 55, mid: 160, far: 340 },
};
const STONE = hex('#c08a62'), MERLON = hex('#b47a52'), TILE = hex('#2a8f8a'), GOLD = hex('#c9a040');
const H = 62, S = 6.3;

export function build(M) {
  // a face of the shaft (12.6 x 62 m on one 32 x 128 texture): the windows' column, the lobed blind arches, two
  // tiers of sebka lozenge panels, the tile band under the top, weathered warm stone
  const face = (variant) => () => {
    const c = new Canvas(32, 128, STONE), N = noise2(variant + 3);
    c.map((x, y) => scale(STONE, 0.9 + 0.16 * N(x / 4, y / 7)));
    const D = scale(STONE, 0.62), L = scale(STONE, 1.08);
    const py = (m) => 128 - (m / H) * 128;
    // the windows: a column of small arched openings in tiers (offset per face: the stair inside winds round)
    for (let k = 0; k < 5; k++) { const y = py(8 + k * 9 + variant * 2); c.arch(14, 18, y + 4, y, hex('#3a2a22')); c.rect(12.5, y - 1.5, 7, 0.8, L); }
    // the polylobed blind arch frames (two tiers)
    for (const m of [30, 44]) { const y = py(m); c.arch(6, 26, y + 18, y + 4, D); c.arch(7.5, 24.5, y + 18, y + 5, STONE); for (let k = 0; k < 5; k++) c.ellipse(8 + k * 4, y + 5, 1.6, 1.6, D); }
    // the sebka: an interlaced lozenge net in the upper panel
    const y0 = py(55), y1 = py(47);
    c.shape((x, y) => y > y0 && y < y1 && x > 4 && x < 28 && (Math.abs(((x + (y - y0) * 0.8) % 6) - 3) < 0.6 || Math.abs(((x - (y - y0) * 0.8 + 60) % 6) - 3) < 0.6), D);
    c.rect(3, y0 - 1, 26, 1, D); c.rect(3, y1, 26, 1, D);
    // the glazed tile band (turquoise and white chequer) under the merlons
    const t0 = py(60.2), t1 = py(57.6);
    c.shape((x, y) => y > t0 && y < t1, (x, y) => ((Math.floor(x / 2) + Math.floor(y / 2)) & 1 ? TILE : mix(TILE, hex('#f0ece0'), 0.75)));
    c.rect(0, py(57.6), 32, 0.8, D); c.rect(0, py(60.2) - 0.8, 32, 0.8, D);
    c.fmt = 'ci4'; return c;
  };
  for (let k = 0; k < 4; k++) M.tex(`face${k}`, face(k));
  M.tex('lantern', () => { const c = new Canvas(16, 16, STONE); c.arch(5, 11, 13, 7, hex('#3a2a22')); c.rect(0, 1, 16, 2.5, TILE); c.rect(0, 0, 16, 1, scale(STONE, 0.7)); c.fmt = 'ci4'; return c; });
  const faces = [0, 1, 2, 3].map((k) => (M.far ? M.mat('stone_far', { color: STONE }) : M.mat(`face${k}`, { tex: `face${k}`, texM: [2 * S, H], cms: 2, cmt: 2 })));
  const stone = M.mat('stone', { color: STONE });
  const merl = M.mat('merlon', { color: MERLON });
  const lant = M.mat('lantern', { tex: 'lantern', texM: [4.2, 7], cms: 2, cmt: 2 });
  const tile = M.mat('dome', { color: mix(TILE, STONE, 0.35) });
  const gold = M.mat('gold', { color: GOLD });

  // ---- the shaft: four different faces (from -2 m: the garden falls a little)
  for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); M.quad(faces[k], [-S, -2, S], [S, -2, S], [S, H, S], [-S, H, S], { uv: [[0, H + 2], [2 * S, H + 2], [2 * S, 0], [0, 0]] }); });
  polyFill(M, stone, rect(-S, -S, S, S), H);
  // the stepped merlons round the top
  if (!M.far) for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    const n = M.near ? 6 : 4;
    for (let j = 0; j < n; j++) { const x = -S + 0.5 + (j * (2 * S - 1)) / (n - 1); box(M, merl, x - 0.55, H, S - 0.9, x + 0.55, H + 1.5, S, { skip: { bottom: true } }); if (M.near) box(M, merl, x - 0.3, H + 1.5, S - 0.75, x + 0.3, H + 2.1, S - 0.15, { skip: { bottom: true } }); }
  });
  // ---- the lantern (6.6 m square to 69 m), its merlons, the ribbed dome, the three gilded balls on the finial
  const LS = 3.3, LH = 69;
  for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); M.quad(M.far ? stone : lant, [-LS, H, LS], [LS, H, LS], [LS, LH, LS], [-LS, LH, LS], { uv: [[0, 7], [6.6, 7], [6.6, 0], [0, 0]] }); });
  polyFill(M, stone, rect(-LS, -LS, LS, LS), LH);
  if (!M.far) for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); for (const x of [-2.6, 0, 2.6]) box(M, merl, x - 0.4, LH, LS - 0.7, x + 0.4, LH + 1.0, LS, { skip: { bottom: true } }); });
  lathe(M, tile, [[2.6, LH], [2.5, LH + 0.8], [2.0, LH + 1.7], [1.1, LH + 2.3], [0.3, LH + 2.6]], { segs: M.seg(12, 6) });
  prism(M, gold, 4, 0.08, LH + 2.5, 76.2, { r1: 0.06 });
  for (const [y, r] of [[LH + 3.4, 0.75], [LH + 4.9, 0.6], [LH + 6.1, 0.45]]) lathe(M, gold, [[0, y - r], [r * 0.7, y - r * 0.7], [r, y], [r * 0.7, y + r * 0.7], [0, y + r]], { segs: M.seg(8, 5) });
  // ---- collision: the shaft (its terrace walkable round the lantern), the lantern
  M.colPrism(rect(-S, -S, S, S), -2, H, { topKind: 'floor' });
  M.colPrism(rect(-LS, -LS, LS, LS), H, LH, { topKind: 'roof' });
  M.footprint(rect(-S, -S, S, S));
  M.solid(rect(-S, -S, S, S));
  M.proxy(rect(-S, -S, S, S), H);
  M.spot('star', [0, H + 0.2, S - 1.5]);
  M.spot('view', [0, 1.7, 45]);
  void extrude; void around;
}
