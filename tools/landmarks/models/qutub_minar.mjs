// Qutub Minar, Delhi (1199-1220, Qutb ud-Din Aibak / Iltutmish, top storeys rebuilt 1369): the 72.5 m tapering
// minaret of red and buff sandstone, base 14.3 m, top 2.75 m. Five storeys, each ending in a projecting balcony on
// muqarnas corbels: the first storey fluted alternately round and angular (24 flutes), the second round, the third
// angular, the fourth and fifth faced in white marble banded with sandstone; bands of carved Quranic inscriptions.
// Outline from OSM (way 369140381).
import { lathe, prism, polyFill, extrude, ngon, rect } from '../lib/shapes.mjs';
import { latheFn } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'qutub_minar', name: 'Qutub Minar', wikidata: 'Q188256',
  lat: 28.524417, lon: 77.18545, bearing: 0, heightM: 72.5,
  osm: ['way/369140381'], refRadius: 80,
  lodM: { near: 45, mid: 120, far: 260 },
  budget: { near: 2600, mid: 1000, far: 300 },
  fit: { maxShiftM: 3, maxTurnDeg: 6 },
};

const RED = hex('#a0533a'), BUFF = hex('#c89c6e'), MARBLE = hex('#e8e2d6'), SHADOW = hex('#6e3a2a');
// the storeys: [y0, y1, radius at y0, radius at y1, flute kind 0 alternate / 1 round / 2 angular / 3 plain marble]
const R = (y) => 7.16 - (5.78 * y) / 72.5;
const ST = [[0, 29.5, 0], [29.5, 45.8, 1], [45.8, 57.4, 2], [57.4, 65.3, 3], [65.3, 71.0, 3]];

export function build(M) {
  // the sandstone with the inscription bands (one band every 7 m) and the carved courses
  M.tex('red', () => { const c = new Canvas(16, 32, RED); const r = rng(3); c.map((x, y, col) => (y % 8 === 0 ? scale(col, 0.82) : null)); c.rect(0, 12, 16, 5, BUFF); for (let x = 0.5; x < 16; x += 1.4) c.rect(x, 13 + r(), 0.7, 2 + r() * 1.5, SHADOW); c.grain(0.06, 2, 4); c.fmt = 'ci4'; return c; });
  M.tex('marble', () => { const c = new Canvas(16, 32, MARBLE); c.rect(0, 0, 16, 6, RED).rect(0, 18, 16, 3, RED); c.map((x, y, col) => (y % 8 === 7 ? scale(col, 0.9) : null)); c.fmt = 'ci4'; return c; });
  M.tex('balcony', () => { const c = new Canvas(16, 16, BUFF); for (let k = 0; k < 4; k++) c.arch(k * 4, k * 4 + 4, 16, 9, scale(BUFF, 0.7)); c.rect(0, 0, 16, 3, scale(BUFF, 1.08)); c.fmt = 'ci4'; return c; });
  const red = M.mat('red', { tex: 'red', texM: [3, 7] });
  const marble = M.mat('marble', { tex: 'marble', texM: [3, 7] });
  const balc = M.mat('balcony', { tex: 'balcony', texM: [2, 1.4], cmt: 2 });
  const buff = M.mat('buff', { color: BUFF });
  const stone = M.mat('stone', { color: mix(BUFF, hex('#9a8a78'), 0.4) });

  // a fluted section: per ring the flutes as radius modulation (24 flutes; round = smooth cosine bumps, angular =
  // star points, alternate = both)
  const fluted = (mat, y0, y1, kind) => {
    const nF = 24, per = M.near ? 4 : M.mid ? 2 : 1, n = nF * per;
    const f = (a) => {
      const t = (a * nF) / (2 * Math.PI), k = Math.floor(t), u = t - k;
      const round = 0.5 + 0.5 * Math.cos(2 * Math.PI * (u - 0.5)), ang = 1 - 2 * Math.abs(u - 0.5);
      const m = kind === 1 ? round : kind === 2 ? ang : kind === 0 ? (k % 2 ? ang : round) : 0;
      return 1 + (M.far ? 0 : 0.055 * m);
    };
    const ys = M.near ? [y0, (y0 + y1) / 2, y1] : [y0, y1];
    for (let j = 0; j + 1 < ys.length; j++) for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
      const P = (a, y) => [Math.cos(a) * R(y) * f(a), y, Math.sin(a) * R(y) * f(a)];
      const u0 = (i / n) * 44, u1 = ((i + 1) / n) * 44;
      M.quad(mat, P(a1, ys[j]), P(a0, ys[j]), P(a0, ys[j + 1]), P(a1, ys[j + 1]), { uv: [[u1, 72.5 - ys[j]], [u0, 72.5 - ys[j]], [u0, 72.5 - ys[j + 1]], [u1, 72.5 - ys[j + 1]]] });
    }
  };
  // ---- the plinth (a low platform) and the five storeys with their balconies
  const nP = M.near ? 24 : 12;
  prism(M, stone, nP, 9.2, -1, 0.8, { top: stone });
  for (const [y0, y1, kind] of ST) {
    if (kind === 3) lathe(M, marble, [[R(y0), y0], [R(y1), y1]], { segs: M.near ? 24 : M.mid ? 16 : 8, uvU: 44 });
    else fluted(red, y0, y1, kind);
    // the balcony: a muqarnas corbel cone, the floor, the parapet
    const rb = R(y1);
    lathe(M, balc, [[rb * 1.0, y1 - 1.6], [rb + 1.15, y1]], { segs: M.near ? 24 : M.mid ? 12 : 8, uvU: 44 });
    if (!M.far) lathe(M, buff, [[rb + 1.15, y1], [rb + 1.15, y1 + 0.9], [rb + 1.0, y1 + 0.95]], { segs: M.near ? 24 : 12 });
  }
  // the top: a small domed cupola stump (the 1369 storey) and the plain cap
  lathe(M, marble, [[R(71), 71.0], [R(72.5) * 0.9, 72.5]], { segs: M.near ? 12 : 6 });
  M.colPrism(ngon(16, 9.2), -1, 0.8, { topKind: 'floor' });
  M.colPrism(ngon(16, 7.3), 0.8, 29.5, { topKind: 'roof' });

  // ---- placement
  M.footprint(ngon(16, 7.1));
  M.solid(ngon(16, 9.2));
  M.proxy(ngon(16, 7.1), 72.5);
  M.spot('view', [0, 1.7, 55]);
  void polyFill; void extrude; void rect; void latheFn; void SHADOW;
}
