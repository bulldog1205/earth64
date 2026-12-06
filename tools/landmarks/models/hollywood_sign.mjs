// Hollywood Sign, Mount Lee, Los Angeles (1923 / rebuilt 1978): nine white sheet-metal letters, 13.7 m tall, 107 m
// in all, on steel scaffolds and posts set into the steep south face of Mount Lee, the letters facing the city
// (front_deg 200). The terrain is kept (flatten: false): the posts reach 20 m down the slope behind and under each
// letter. Anchor: OSM node 3204926589 (the sign's middle).
import { box, rect } from '../lib/shapes.mjs';
import { beam } from '../lib/shapes.mjs';
import { Canvas, hex } from '../lib/tex.mjs';

export const SPEC = {
  id: 'hollywood_sign', name: 'Hollywood Sign', wikidata: 'Q180376',
  lat: 34.1341, lon: -118.32169, bearing: 20, heightM: 13.7,
  osm: ['node/3204926589'], refRadius: 80,
  flatten: false, fit: { enabled: false },
  lodM: { near: 70, mid: 220, far: 500 },
};
const WHITE = hex('#f4f4f0'), STEEL = hex('#6b6d70');
const H = 13.7, T = 0.45;
// the letters' strokes in a 10 x 13.7 cell (x from the cell's left, y up): bars [x0, y0, x1, y1] and slanted
// strokes [[x0, y0], [x1, y1], width]
const W = 1.9;
const GLYPHS = {
  H: { w: 9.6, bars: [[0, 0, W, H], [9.6 - W, 0, 9.6, H], [W, H * 0.44, 9.6 - W, H * 0.44 + W]] },
  O: { w: 10.4, ring: true },
  L: { w: 8.2, bars: [[0, 0, W, H], [W, 0, 8.2, W]] },
  Y: { w: 10.6, bars: [[5.3 - W / 2, 0, 5.3 + W / 2, H * 0.5]], slants: [[[5.3, H * 0.5], [0.9, H], W], [[5.3, H * 0.5], [9.7, H], W]] },
  W: { w: 13.6, slants: [[[1.0, H], [3.6, 0], W], [[3.6, 0], [6.8, H * 0.8], W], [[6.8, H * 0.8], [10.0, 0], W], [[10.0, 0], [12.6, H], W]] },
  D: { w: 10.0, d: true },
};
const WORD = 'HOLLYWOOD', GAP = 2.4;

export function build(M) {
  const white = M.mat('white', { color: WHITE });
  const back = M.mat('back', { color: hex('#d9d9d4') });
  const steel = M.mat('steel', { color: STEEL });
  // a flat stroke: a box T deep (front at z = 0, facing +z)
  const bar = (x0, y0, x1, y1) => box(M, white, x0, y0, -T, x1, y1, 0, { skip: { bottom: y0 > 0.1 ? false : true } });
  const slant = (a, b, w) => beam(M, white, [a[0], a[1], -T / 2], [b[0], b[1], -T / 2], w / 2, w / 2, { up: [0, 0, 1], ends: true });
  const total = [...WORD].reduce((s, ch) => s + GLYPHS[ch].w, 0) + GAP * (WORD.length - 1);
  let x = -total / 2;
  const n = M.near ? 14 : M.mid ? 10 : 6;
  for (const ch of WORD) {
    const g = GLYPHS[ch], cx = x + g.w / 2;
    // (the letters stand a little out of line, each tilted back with the slope as on the hill)
    M.with(() => {
      M.translate(x, 0, 0);
      if (g.bars) for (const b of g.bars) bar(...b);
      if (g.slants) for (const [a, b, w] of g.slants) slant(a, b, w);
      if (g.ring || g.d) {
        // a round letter as a chain of short bars round an ellipse (O), or a half-ellipse closed by a stem (D)
        const rx = g.w / 2 - W / 2, ry = H / 2 - W / 2, c = [g.w / 2, H / 2];
        const pts = [];
        for (let k = 0; k <= n; k++) { const a = g.d ? -Math.PI / 2 + (k / n) * Math.PI : (k / n) * Math.PI * 2; pts.push([g.d ? W / 2 + Math.cos(a) * (g.w - W) : c[0] + Math.cos(a) * rx, c[1] + Math.sin(a) * ry]); }
        for (let k = 0; k < n; k++) slant(pts[k], pts[k + 1], W);
        if (g.d) bar(0, 0, W, H);
      }
      // the scaffold behind and the posts down the slope
      if (!M.far) for (const px of [g.w * 0.25, g.w * 0.75]) {
        box(M, steel, px - 0.15, -20, -T - 2.6, px + 0.15, H * 0.9, -T - 2.3, { skip: { bottom: true } });
        beam(M, steel, [px, -20, -T - 0.2], [px, H * 0.9, -T - 2.45], 0.12, 0.12);
      }
      M.colBox(0, -20, -T, g.w, H, 0, { topKind: 'roof' });
    });
    void cx;
    x += g.w + GAP;
  }
  void back;
  M.footprint(rect(-total / 2, -3.5, total / 2, 0.5));
  M.solid(rect(-total / 2, -3.5, total / 2, 0.5));
  M.spot('view', [0, 1.7, 80]);
}
