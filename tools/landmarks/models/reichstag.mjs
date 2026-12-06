// The Reichstag building, Berlin (1894; the glass dome by Norman Foster, 1999): a heavy neo-Renaissance sandstone
// block (137 x 104 m) with a rusticated ground floor, giant pilasters and a heavy cornice, four square corner towers
// with German flags, the west portico of six Corinthian columns under a pediment with DEM DEUTSCHEN VOLKE, and the
// glass dome (40 m, to 47 m) with its ribs and the mirrored cone inside. Model frame: x along the long side (south),
// the portico at +z (west), bearing 90; footprint = OSM relation 2201742.
import { box, prism, lathe, spire, rect, around } from '../lib/shapes.mjs';
import { band, quadN } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'reichstag', name: 'Reichstag Building', wikidata: 'Q151897',
  lat: 52.518596, lon: 13.376102, bearing: 90, heightM: 47,
  osm: ['relation/2201742'], refRadius: 90,
  lodM: { near: 60, mid: 170, far: 360 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const SAND = hex('#c8bea6'), DARK = hex('#958b75'), GLASS = hex('#a8bfc8');
const HX = 68, HZ = 52, H = 26;

export function build(M) {
  M.tex('wall', () => {
    // a bay (7 x 26 m): rusticated ground floor, two storeys of tall windows between giant pilasters, the frieze
    const c = new Canvas(32, 64, SAND);
    c.map((x, y, col) => (y > 44 && y % 3 === 0 ? scale(col, 0.85) : col));
    c.rect(0, 0, 4, 44, scale(SAND, 1.06)).rect(28, 0, 4, 44, scale(SAND, 1.06));
    for (const [y, h] of [[8, 14], [26, 12]]) { c.rect(10, y, 12, h, DARK); c.rect(11, y + 1, 10, h - 2, hex('#2e3338')); }
    c.rect(11, 49, 10, 9, hex('#2e3338')); c.rect(0, 0, 32, 4, DARK);
    c.fmt = 'ci4'; return c;
  });
  M.tex('dome', () => { const c = new Canvas(32, 32, GLASS); c.map((x, y, col) => (x % 8 < 1 || y % 6 < 1 ? hex('#d8dcdc') : scale(col, 0.9 + 0.15 * Math.sin(x * 0.3 + y * 0.2)))); c.fmt = 'ci4'; return c; });
  M.tex('inscr', () => { const c = new Canvas(64, 8, SAND); for (let k = 0; k < 18; k++) c.rect(3 + k * 3.3, 2, 2, 4, hex('#3a332a')); c.fmt = 'ci4'; return c; });
  M.tex('flag', () => { const c = new Canvas(16, 16, hex('#000000')); c.rect(0, 5.3, 16, 5.4, hex('#dd0000')).rect(0, 10.7, 16, 5.3, hex('#ffce00')); c.fmt = 'ci4'; return c; });
  const wall = M.mat('wall', { tex: 'wall', texM: [7, H] , cmt: 2 });
  const dome = M.mat('dome', { tex: 'dome', texM: [6, 4] });
  const inscr = M.mat('inscr', { tex: 'inscr', texM: [26, 1.6], cms: 2, cmt: 2 });
  const flag = M.mat('flag', { tex: 'flag', texM: [5, 3], cms: 2, cmt: 2, cull: false, shadow: false });
  const sand = M.mat('sand', { color: SAND });
  const dark = M.mat('dark', { color: DARK });
  const roof = M.mat('roof', { color: hex('#6f7476') });
  const CELL = M.near ? 9 : 0;
  // the block: four faces of bays, the cornice, the balustrade, the flat roof
  for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    const w = k % 2 ? HZ : HX, d = k % 2 ? HX : HZ;
    const P = [[-w, -2, d], [w, -2, d], [w, H, d], [-w, H, d]], uv = [[0, H + 2], [2 * w, H + 2], [2 * w, 0], [0, 0]];
    if (CELL) quadN(M, wall, ...P, { uv, cell: CELL }); else M.quad(wall, ...P, { uv });
  });
  band(M, sand, rect(-HX, -HZ, HX, HZ), H - 1, H + 0.6, 0.9, { slope: true });
  box(M, roof, -HX + 1, H, -HZ + 1, HX - 1, H + 1.6, HZ - 1, { skip: { bottom: true } });
  M.colBox(-HX, -2, -HZ, HX, H + 1.6, HZ, { topKind: 'floor' });
  // the four corner towers (20 m square, to 40 m) with their flags
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => {
    M.translate(sx * (HX - 9), 0, sz * (HZ - 9));
    box(M, wall, -10, H, -10, 10, 38, 10, { skip: { bottom: true, top: true } });
    band(M, sand, rect(-10, -10, 10, 10), 37.4, 38.6, 0.6, { slope: true });
    box(M, roof, -9.4, 38.6, -9.4, 9.4, 39.6, 9.4, { skip: { bottom: true } });
    if (!M.far) { prism(M, dark, 4, 0.12, 39.6, 47, { a0: 45 }); M.quad(flag, [0.1, 43.8, 0], [5.1, 43.8, 0], [5.1, 46.8, 0], [0.1, 46.8, 0], { uv: [[0, 3], [5, 3], [5, 0], [0, 0]] }); }
    M.colBox(-10, H, -10, 10, 39.6, 10, { topKind: 'roof' });
  });
  // the west portico (+z): six Corinthian columns, the entablature with the inscription, the pediment, steps
  M.with(() => {
    const z0 = HZ, z1 = HZ + 9;
    for (let k = 0; k < 6; k++) M.with(() => { M.translate(-17 + k * 6.8, 0, z1 - 1.5); prism(M, sand, M.near ? 10 : 6, 1.1, 2, 21, { smooth: true, r1: 0.95 }); box(M, dark, -1.4, 21, -1.4, 1.4, 22, 1.4); M.colPrism([[-1, -1], [-1, 1], [1, 1], [1, -1]], 0, 22, { top: false }); });
    box(M, sand, -19.5, 22, z0, 19.5, 25, z1, {});
    M.quad(inscr, [-13, 22.6, z1 + 0.15], [13, 22.6, z1 + 0.15], [13, 24.2, z1 + 0.15], [-13, 24.2, z1 + 0.15], { uv: [[0, 1.6], [26, 1.6], [26, 0], [0, 0]] });
    M.tri(sand, { p: [-20, 25, z1] }, { p: [20, 25, z1] }, { p: [0, 33, z1] });
    for (const s of [1, -1]) M.quad(roof, ...(s > 0 ? [[20, 25, z1], [20, 25, z0], [0, 33, z0], [0, 33, z1]] : [[-20, 25, z0], [-20, 25, z1], [0, 33, z1], [0, 33, z0]]));
    box(M, sand, -20, -2, z0, 20, 2, z1 + 4, { skip: { bottom: true } });
    M.colBox(-20, -2, z0, 20, 2, z1 + 4, { topKind: 'floor' });
  });
  // the glass dome: ribbed glass shell (r 20) on the roof, the lantern ring, the mirrored cone inside
  const segs = M.near ? 24 : M.mid ? 16 : 10;
  const prof = []; for (let k = 0; k <= (M.near ? 8 : 5); k++) { const t = k / (M.near ? 8 : 5), a = t * Math.PI / 2; prof.push([Math.max(5, 20 * Math.cos(a)), H + 1.6 + 19 * Math.sin(a)]); }
  lathe(M, dome, prof, { segs, uvU: 125 });
  prism(M, dark, segs, 5.2, prof[prof.length - 1][1], prof[prof.length - 1][1] + 1.2, { smooth: true, top: dark });
  if (!M.far) lathe(M, M.mat('mirror', { color: hex('#c9d0d2') }), [[2, H + 2], [8.5, H + 17]], { segs: 12 });
  if (!M.far) around(segs, (a) => M.with(() => { M.rotateY(a); for (let k = 0; k + 1 < prof.length; k++) M.quad(dark, [prof[k][0] + 0.15, prof[k][1], -0.25], [prof[k][0] + 0.15, prof[k][1], 0.25], [prof[k + 1][0] + 0.15, prof[k + 1][1], 0.2], [prof[k + 1][0] + 0.15, prof[k + 1][1], -0.2], { flip: false }); }));
  M.footprint(rect(-HX, -HZ, HX, HZ + 9));
  M.solid(rect(-HX, -HZ, HX, HZ + 13));
  M.proxy(rect(-HX, -HZ, HX, HZ), H);
  M.spot('view', [0, 1.7, 160]);
  M.spot('star', [0, H + 1.7, -30]);
  void spire;
}
