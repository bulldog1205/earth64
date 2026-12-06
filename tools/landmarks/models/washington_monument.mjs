// Washington Monument, Washington D.C. (1848-1884, Robert Mills): a hollow obelisk of white marble on the National
// Mall, 16.8 m square at the base tapering to 10.5 m at 152 m, the aluminium-tipped pyramidion to 169 m; the change in
// the marble's shade at 46 m (the construction pause of 1854-1877), two small windows per face of the observation
// level under the pyramidion, the ring of fifty flags round the base. Base square: OSM way 766761337.
import { box, prism, polyFill, rect, ngon, around } from '../lib/shapes.mjs';
import { obelisk } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'washington_monument', name: 'Washington Monument', wikidata: 'Q178114',
  lat: 38.889475, lon: -77.035243, bearing: 0, heightM: 169.05,
  osm: ['way/766761337'], refRadius: 80,
  lodM: { near: 60, mid: 220, far: 500 },
};
const LOW = hex('#ece6da'), UP = hex('#e0d8c8'), SHADOW = hex('#b6ae9f');

export function build(M) {
  const marble = (c0, seed) => () => { const c = new Canvas(32, 32, c0), N = noise2(seed); c.map((x, y) => scale(c0, 0.95 + 0.08 * N(x / 6, y / 9))); c.ashlar(4, 16, 0.94, { seed, vary: 0.02 }); c.fmt = 'ci8'; return c; };
  M.tex('lower', marble(LOW, 3)); M.tex('upper', marble(UP, 5));
  M.tex('flag', () => { const c = new Canvas(16, 8, hex('#b22234')); for (let k = 1; k < 8; k += 2) c.rect(0, k, 16, 1, hex('#f4f4f0')); c.rect(0, 0, 7, 4, hex('#3c3b6e')); c.fmt = 'ci4'; return c; });
  const lower = M.far ? M.mat('low_far', { color: LOW }) : M.mat('lower', { tex: 'lower', texM: [4, 4] });
  const upper = M.far ? M.mat('up_far', { color: UP }) : M.mat('upper', { tex: 'upper', texM: [4, 4] });
  const cap = M.mat('cap', { color: mix(UP, SHADOW, 0.25) });
  const win = M.mat('window', { color: hex('#2b2c2e') });
  const flag = M.mat('flag', { tex: 'flag', texM: [1.8, 0.95], cms: 2, cmt: 2, cull: false });
  const pole = M.mat('pole', { color: hex('#d8d8d4') });
  const plaza = M.mat('plaza', { color: hex('#c9c2b2') });

  // the plaza round the base and the obelisk on its low plinth
  polyFill(M, plaza, ngon(M.seg(24, 8), 22), 0.05, { holes: [rect(-8.6, -8.6, 8.6, 8.6).reverse()] });
  box(M, lower, -8.6, -3, -8.6, 8.6, 0.6, 8.6, { skip: { bottom: true, top: true } });
  obelisk(M, { b0: 8.4, b1: 5.25, y0: 0.6, y1: 152.4, ph: 16.65, yc: 46, lower, upper, cap });
  // the observation windows: two per face at ~150 m
  if (!M.far) for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); for (const x of [-1.3, 1.3]) M.quad(win, [x - 0.35, 149.2, 5.33], [x + 0.35, 149.2, 5.33], [x + 0.35, 150.6, 5.33], [x - 0.35, 150.6, 5.33]); });
  // the ring of fifty flags (near: all with their flags, mid: every second pole)
  if (!M.far) around(M.near ? 50 : 25, (a) => M.with(() => {
    M.rotateY(a); M.translate(0, 0, 19.5);
    prism(M, pole, 4, 0.08, 0, 9, { r1: 0.05 });
    if (M.near) M.quad(flag, [0, 7.6, 0], [1.8, 7.6, 0], [1.8, 8.55, 0], [0, 8.55, 0]);
  }));
  M.colPrism(rect(-8.4, -8.4, 8.4, 8.4), -3, 152.4, { topKind: 'roof' });
  M.colFloor(ngon(M.seg(24, 8), 22), 0.05, 'floor');
  M.footprint(rect(-8.5, -8.5, 8.5, 8.5));
  M.solid(rect(-8.4, -8.4, 8.4, 8.4));
  M.proxy(rect(-8.4, -8.4, 8.4, 8.4), 169);
  M.spot('view', [0, 1.7, 45]);
}
