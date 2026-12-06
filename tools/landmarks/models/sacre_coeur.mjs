// The Basilica of the Sacred Heart (Sacré-Cœur), Montmartre (1875-1914): the bright white Romano-Byzantine basilica
// on top of the hill. The ovoid central dome on its tall colonnaded drum with the lantern (83 m), the four smaller
// domes (two over the front corners, two flanking the main one), the triple-arched portico with the two bronze
// equestrian statues, the apse, the square campanile behind (91 m), the stairs down the hill. Model frame: the
// portico at +z (south), the main dome at the origin, bearing -4.5; footprint = OSM way 23762981.
import { box, prism, lathe, rect, ngon, statue } from '../lib/shapes.mjs';
import { cylinder, band, quadN } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'sacre_coeur', name: 'Basilica of the Sacred Heart (Sacré-Cœur)', wikidata: 'Q28785',
  lat: 48.886795, lon: 2.343017, bearing: -4.5, heightM: 83,
  osm: ['way/23762981'], refRadius: 90,
  lodM: { near: 55, mid: 150, far: 330 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  flatten: false,
  budget: { far: 780 }, // (five domes)
};

const STONE = hex('#f1ede3'), SH = hex('#c9c2b2'), BRONZE = hex('#3f4a3d');

export function build(M) {
  M.tex('wall', () => { const c = new Canvas(32, 32, STONE); c.ashlar(4, 12, 0.94, { seed: 5, vary: 0.03 }); c.arch(11, 21, 28, 12, SH); c.arch(12.5, 19.5, 28, 13, hex('#3a3836')); c.rect(0, 0, 32, 2, SH); c.fmt = 'ci4'; return c; });
  M.tex('drum', () => { const c = new Canvas(16, 32, STONE); c.rect(0, 0, 2, 32, scale(STONE, 1.05)); c.arch(5, 11, 26, 10, hex('#3a3836')); c.rect(0, 28, 16, 4, SH); c.fmt = 'ci4'; return c; });
  M.tex('portico', () => { const c = new Canvas(64, 32, STONE); for (let k = 0; k < 3; k++) { c.arch(4 + k * 20, 20 + k * 20, 32, 14, SH); c.arch(6 + k * 20, 18 + k * 20, 32, 16, hex('#2f2d2b')); } c.rect(0, 0, 64, 4, SH); c.fmt = 'ci4'; return c; });
  const wall = M.mat('wall', { tex: 'wall', texM: [9, 10] });
  const drum = M.mat('drum', { tex: 'drum', texM: [1, 14], cmt: 2 });
  const portico = M.mat('portico', { tex: 'portico', texM: [24, 12], cms: 2, cmt: 2 });
  const stone = M.mat('stone', { color: STONE });
  const sh = M.mat('sh', { color: SH });
  const bronze = M.mat('bronze', { color: BRONZE });
  const segs = M.near ? 16 : M.mid ? 10 : 6;
  // an ovoid Byzantine dome on a drum at (x, z): drum radius r from y0 to y1, egg-shaped dome to yt, a lantern
  const domeAt = (x, z, r, y0, y1, yt, lantern = true) => M.with(() => {
    M.translate(x, 0, z);
    cylinder(M, M.far ? stone : drum, r, y0, y1, segs, { reps: segs });
    if (!M.far) band(M, sh, ngon(segs, r, 0), y1 - 0.4, y1 + 0.4, 0.4, { under: false });
    const h = yt - y1;
    lathe(M, stone, [[r * 0.98, y1 + 0.4], [r * 0.95, y1 + h * 0.3], [r * 0.75, y1 + h * 0.62], [r * 0.4, y1 + h * 0.86], [r * 0.12, y1 + h]], { segs });
    if (lantern) { cylinder(M, stone, r * 0.16 + 0.5, yt, yt + h * 0.22, 8, { reps: 8 }); lathe(M, stone, [[r * 0.2 + 0.6, yt + h * 0.22], [0.2, yt + h * 0.36]], { segs: 8 }); }
  });
  // the body: a Greek-cross basilica (nave z -28 .. 20, transept x +-26), walls to 30 m, flat roofs
  const body = [[-12, 26], [12, 26], [12, 12], [26, 12], [26, -12], [14, -12], [14, -26], [-14, -26], [-14, -12], [-26, -12], [-26, 12], [-12, 12]].reverse();
  let u = 0;
  for (let i = 0; i < body.length; i++) { const a = body[i], b = body[(i + 1) % body.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const P = [[a[0], -10, a[1]], [b[0], -10, b[1]], [b[0], 30, b[1]], [a[0], 30, a[1]]], uv = [[u, 40], [u + l, 40], [u + l, 0], [u, 0]]; if (M.near) quadN(M, wall, ...P, { uv, cell: 8 }); else M.quad(wall, ...P, { uv }); u += l; }
  band(M, sh, body, 29.4, 30.6, 0.6, { slope: true });
  box(M, stone, -25.5, 30, -11.5, 25.5, 31, 11.5, { skip: { bottom: true } }); box(M, stone, -11.5, 30, -25.5, 11.5, 31, 25.5, { skip: { bottom: true } });
  M.colPrism(body, -10, 31, { topKind: 'floor' });
  // the apse to the north (-z), a half-cylinder with a half dome
  M.with(() => { M.translate(0, 0, -26); cylinder(M, wall, 10, -10, 28, segs, { reps: segs }); lathe(M, stone, [[10, 28], [8, 33], [0.1, 36]], { segs }); });
  // the domes: the main ovoid dome (drum from 31 to 55, to 76; lantern to 83), two front, two flanking
  domeAt(0, 0, 9, 31, 55, 77);
  for (const s of [1, -1]) { domeAt(s * 13, 19, 3.2, 30, 37, 45); domeAt(s * 19, -4, 4.5, 30, 40, 50); }
  M.colPrism(ngon(12, 9, 0), 31, 55, { topKind: 'roof' });
  // the portico (z 26 .. 32): three arches, the gable, the two equestrian statues on top
  box(M, stone, -14, -10, 26, 14, 20, 32, { skip: { bottom: true, n: true } });
  M.quad(portico, [-12, -1, 32.1], [12, -1, 32.1], [12, 18, 32.1], [-12, 18, 32.1], { uv: [[0, 12], [24, 12], [24, 0], [0, 0]] });
  M.tri(stone, { p: [-14, 20, 32] }, { p: [14, 20, 32] }, { p: [0, 26, 32] });
  if (!M.far) for (const s of [1, -1]) M.with(() => { M.translate(s * 12, 20, 30); box(M, bronze, -1.5, 0, -0.6, 1.5, 2.2, 0.6); M.translate(0, 2.2, 0); statue(M, bronze, 2.6, { segs: 5, pose: 1 }); });
  M.colBox(-14, -10, 26, 14, 20, 32, { topKind: 'roof' });
  // the campanile behind the apse (square, to 91 m above the floor's level)
  M.with(() => { M.translate(0, 0, -42); box(M, wall, -5, -10, -5, 5, 70, 5, { skip: { bottom: true, top: true } }); band(M, sh, rect(-5, -5, 5, 5), 69.4, 70.6, 0.5, { slope: true }); domeAt(0, 0, 4, 70, 78, 87, true); M.colBox(-5, -10, -5, 5, 70, 5, { topKind: 'roof' }); });
  // the parvis and the first flights of stairs down the hill to the south
  box(M, M.mat('steps', { color: hex('#bdb6a7') }), -22, -10, 32, 22, 0, 42, { skip: { bottom: true } });
  M.colBox(-22, -10, 32, 22, 0, 42, { topKind: 'floor' });
  M.footprint(rect(-26, -47, 26, 42));
  M.solid(rect(-26, -47, 26, 42));
  M.proxy(rect(-26, -26, 26, 26), 31);
  M.spot('view', [0, 1.7, 110]);
}
