// Ahu Tongariki, Rapa Nui (Easter Island): the largest ahu, a 100 m stone platform on the shore of Hotuiti Bay with
// fifteen moai (5.6-8.7 m) standing in a row, their backs to the sea, facing inland (front_deg 300): the long heads
// with the heavy brow, the long nose, the thin pursed lips and the long ears, the arms along the body and the hands
// on the belly, all of dark volcanic tuff spotted with lichen; one wears its red scoria pukao (topknot). Placed on
// OSM way 221696391 (the ahu's site, 218 x 18 m along 31 degrees).
import { box, polyFill, prism, lathe, rect } from '../lib/shapes.mjs';
import { loft } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'moai_tongariki', name: 'Ahu Tongariki', wikidata: 'Q3448354',
  lat: -27.12583, lon: -109.27694, bearing: 120, heightM: 8.7,
  osm: ['way/221696391'], refRadius: 140, fit: { enabled: false },
  lodM: { near: 60, mid: 170, far: 350 },
  budget: { near: 5100, mid: 2800 }, // (fifteen statues with faces)
};
const TUFF = hex('#6d6458'), LICHEN = hex('#9a9a72'), SCORIA = hex('#8a4a32'), STONE = hex('#77716a');
const HEIGHTS = [6.1, 7.2, 6.4, 8.0, 7.0, 6.6, 7.8, 8.7, 7.4, 6.8, 7.6, 6.2, 7.1, 5.6, 6.5];

export function build(M) {
  M.tex('tuff', () => { const c = new Canvas(32, 32, TUFF), N = noise2(5); c.map((x, y) => { const n = N(x / 5, y / 5); return mix(scale(TUFF, 0.95 + 0.1 * N(x / 9 + 3, y / 7)), LICHEN, Math.max(0, n - 0.6) * 1.2); }); c.fmt = 'ci8'; return c; });
  M.tex('wall', () => { const c = new Canvas(32, 32, STONE); c.ashlar(6, 10, 0.8, { seed: 9, vary: 0.12 }).grain(0.1, 2, 3); c.fmt = 'ci8'; return c; });
  const tuff = M.far ? M.mat('tuff_far', { color: TUFF }) : M.mat('tuff', { tex: 'tuff', texM: [2.5, 2.5] });
  const wall = M.mat('wall', { tex: 'wall', texM: [4, 4] });
  const pave = M.mat('pave', { color: mix(STONE, hex('#8e8a80'), 0.5) });
  const pukao = M.mat('pukao', { color: SCORIA });
  const eye = M.mat('eye', { color: hex('#3a352e') });

  // ---- the ahu: the platform (100 x 6 m, 2.2 m high) and its paved ramp sloping inland
  const L = 50;
  box(M, wall, -L, -1, -3, L, 2.2, 3, { skip: { bottom: true }, top: pave });
  M.colBox(-L, -1, -3, L, 2.2, 3, { topKind: 'floor' });
  M.quad(pave, [-L, 2.2, 3], [L, 2.2, 3], [L, 0, 16], [-L, 0, 16]);
  M.colQuad('floor', [-L, 2.2, 3], [-L, 0, 16], [L, 0, 16], [L, 2.2, 3]);
  // ---- the fifteen moai, 6.3 m apart, facing +z
  const g = (x, w) => Math.exp(-((x / w) ** 2));
  HEIGHTS.forEach((h, i) => M.with(() => {
    M.translate(-44.1 + i * 6.3, 2.2, 0.3);
    const s = h / 8;
    M.scale(s);
    // the torso: a flat-fronted block rounding into the shoulders (superellipse), the head above it: long, the
    // heavy brow and the nose standing out at the front, the long ears at the sides
    if (M.far) { box(M, tuff, -1.3, 0, -0.9, 1.3, 3.4, 0.9, { skip: { bottom: true } }); box(M, tuff, -1.1, 3.4, -0.9, 1.1, 8, 1.05, { skip: { bottom: true } }); if (i === 7) box(M, pukao, -1, 8, -1, 1, 9.4, 1); return; }
    const sq = (a) => 1 / Math.pow(Math.abs(Math.cos(a)) ** 3 + Math.abs(Math.sin(a)) ** 3, 1 / 3);
    const T = [[0, 1.55, 1.05], [1.6, 1.5, 1.0], [3.0, 1.35, 0.95], [3.5, 1.05, 0.85]];
    loft(M, tuff, T.map(([y, rx, rz]) => ({ c: [0, y, 0], r: [rx, rz], rf: sq })), { segs: M.near ? 10 : 6 });
    const HD = [[3.5, 1.05, 0.85], [4.0, 1.15, 0.95], [4.7, 1.2, 1.0], [5.5, 1.22, 1.0], [6.3, 1.22, 1.0], [6.9, 1.2, 1.05], [7.6, 1.12, 0.95], [8.0, 0.5, 0.45]];
    const face = (a, y) => { const d = a - Math.PI / 2; return 1 + 0.42 * g(d, 0.16) * g(y - 5.6, 0.7) + 0.2 * g(d, 0.7) * g(y - 6.9, 0.2) + 0.14 * g(d, 0.4) * g(y - 4.1, 0.25) - 0.06 * g(Math.abs(d) - 0.45, 0.15) * g(y - 6.4, 0.3); };
    loft(M, tuff, HD.map(([y, rx, rz]) => ({ c: [0, y, 0.1], r: [rx, rz], rf: (a) => face(a, y) * sq(a) })), { segs: 8, angles: M.near ? [0, 50, 70, 82, 90, 98, 110, 130, 180, 250, 320, 360] : [0, 60, 82, 90, 98, 120, 180, 270, 360] });
    if (M.near) {
      for (const sx of [-1, 1]) {
        box(M, tuff, sx * 1.05 - 0.18, 4.6, -0.3, sx * 1.05 + 0.18, 7.0, 0.4);                       // the ears
        box(M, eye, sx * 0.42 - 0.22, 6.3, 0.98, sx * 0.42 + 0.22, 6.6, 1.06);                           // the eye sockets' shadow under the brow
        box(M, tuff, sx * 1.42 - 0.22, 0.6, 0.3, sx * 1.42 + 0.02, 2.9, 0.9);                            // the arms
      }
      box(M, tuff, -0.9, 0.7, 0.95, 0.9, 0.95, 1.12);                                                    // the hands' long fingers on the belly
    }
    // the pukao (the one with its red topknot)
    if (i === 7) lathe(M, pukao, [[0, 8.0], [1.0, 8.05], [1.05, 9.3], [0.75, 9.45], [0, 9.5]], { segs: M.seg(10, 6) });
    M.colBox(-1.5, 0, -1.0, 1.5, 8.0, 1.0, { topKind: 'roof' });
  }));
  M.footprint(rect(-L, -3, L, 3));
  M.solid(rect(-L, -3, L, 3));
  M.proxy(rect(-L, -3, L, 3), 8);
  M.spot('view', [0, 1.7, 45]);
  void polyFill; void prism;
}
