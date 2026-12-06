// Belém Tower, Lisbon (1519): the Manueline fortress on the Tagus. The square four-storey limestone tower (12 m,
// 30 m) with its loggia and balconies, the shield-shaped merlons carved with the cross of the Order of Christ, the
// Moorish ribbed-dome bartizans at the corners, and the hexagonal bastion jutting into the river with its terrace,
// crenellations and corner watchtowers. Model frame: the tower at -z (land), the bastion's prow at +z (the river,
// south), bearing 9.6; footprint = OSM way 24341353 (41 x 25 m).
import { box, prism, lathe, rect, ngon } from '../lib/shapes.mjs';
import { merlons, band, quadN } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'belem_tower', name: 'Belém Tower', wikidata: 'Q215003',
  lat: 38.691601, lon: -9.215925, bearing: 9.6, heightM: 30,
  osm: ['way/24341353'], refRadius: 60,
  lodM: { near: 45, mid: 120, far: 260 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  flatten: false,
};

const LIME = hex('#e6dcc8'), SH = hex('#b5a98f'), RIBS = hex('#d8ccb3'), RED = hex('#a3332a');

export function build(M) {
  M.tex('tower', () => {
    // a tower face storey (12 x 7 m): the arched loggia / window pair with twisted-rope framing, the cross shield
    const c = new Canvas(32, 32, LIME);
    c.ashlar(4, 10, 0.92, { seed: 3, vary: 0.04 });
    c.arch(7, 25, 30, 14, SH); c.arch(9, 15, 30, 16, hex('#2f2c28')); c.arch(17, 23, 30, 16, hex('#2f2c28'));
    c.ellipse(16, 6, 3, 3.6, LIME); c.rect(15.3, 3.5, 1.4, 5, RED); c.rect(13.6, 5, 4.8, 1.4, RED);
    c.fmt = 'ci4'; return c;
  });
  M.tex('stone', () => { const c = new Canvas(32, 32, LIME); c.ashlar(4, 12, 0.9, { seed: 6, vary: 0.05 }); c.rect(0, 0, 32, 2, SH); c.fmt = 'ci4'; return c; });
  const tower = M.mat('tower', { tex: 'tower', texM: [12, 7] });
  const stone = M.mat('stone', { tex: 'stone', texM: [5, 5] });
  const lime = M.mat('lime', { color: LIME });
  const ribs = M.mat('ribs', { color: RIBS });
  // the bastion: a hexagonal prow into the river (8 m) with its terrace and crenellations
  const B = [[-12.5, -6], [12.5, -6], [12.5, 10], [6, 19], [-6, 19], [-12.5, 10]].reverse();
  for (let i = 0; i < B.length; i++) { const a = B[i], b = B[(i + 1) % B.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); quadN(M, stone, [a[0], -6, a[1]], [b[0], -6, b[1]], [b[0], 8, b[1]], [a[0], 8, a[1]], { uv: [[0, 14], [l, 14], [l, 0], [0, 0]], cell: M.near ? 6 : 40 }); }
  box(M, lime, -12, 7.9, -5.5, 12, 8, 18.5, { skip: { bottom: true } });
  if (!M.far) merlons(M, lime, [...B, B[0]].map(([x, z]) => [x * 0.97, z * 0.97 + 0.3]), 8, 1.3, 0.5, { mw: 1.2, gw: 0.9 });
  M.colPrism(B, -6, 8, { topKind: 'floor' });
  // the watchtowers (bartizans) with ribbed domes at the bastion's corners
  const bart = (x, z, y) => M.with(() => { M.translate(x, 0, z); prism(M, lime, 6, 1.1, y - 2.5, y + 2.2, { a0: 30 }); lathe(M, ribs, [[1.3, y + 2.2], [1.1, y + 3], [0.4, y + 3.8], [0.05, y + 4.2]], { segs: M.near ? 6 : 4 }); });
  for (const [x, z] of [[-12.5, 10], [12.5, 10], [-6, 19], [6, 19]]) bart(x, z, 8);
  // the tower: 12 m square on the bastion's north side, four storeys to 30 m, merlons, corner bartizans, roof turret
  M.with(() => {
    M.translate(0, 0, -6);
    for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); M.quad(tower, [-6, -6, 6], [6, -6, 6], [6, 28, 6], [-6, 28, 6], { uv: [[0, 34], [12, 34], [12, 0], [0, 0]] }); });
    band(M, lime, rect(-6, -6, 6, 6), 27.4, 28.2, 0.4, { under: false });
    box(M, lime, -5.6, 28, -5.6, 5.6, 28.3, 5.6, { skip: { bottom: true } });
    if (!M.far) merlons(M, lime, [[-6, -6], [-6, 6], [6, 6], [6, -6], [-6, -6]], 28.2, 1.6, 0.6, { mw: 1.3, gw: 0.9 });
    for (const [x, z] of [[-6, -6], [-6, 6], [6, 6], [6, -6]]) bart(x, z, 26);
    if (!M.far) { box(M, lime, -1.5, 28.3, -1.5, 1.5, 31, 1.5, { skip: { bottom: true } }); lathe(M, ribs, [[1.8, 31], [1.2, 32.2], [0.05, 33]], { segs: 6 }); }
    M.colBox(-6, -6, -6, 6, 28.3, 6, { topKind: 'floor' });
  });
  M.footprint(rect(-12.6, -18.5, 12.6, 22.5));
  M.solid(rect(-12.6, -12, 12.6, 19.5));
  M.proxy(rect(-6, -12, 6, 0), 28); M.proxy(B, 8);
  M.spot('view', [0, 1.7, 60]);
  M.spot('star', [0, 28.4, -6]);
  void ngon; void scale;
}
