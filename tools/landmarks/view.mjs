#!/usr/bin/env node
// Free camera views of a built landmark asset (the gallery's renderer): for close looks at details the gallery's
// fixed cameras do not show (a statue's face, a crown, a bridge's tower top).
//   node tools/landmarks/view.mjs <id> [out.png] --view "ex,ey,ez:ax,ay,az[:fov[:lod]]" [--view ...] [--size 480x360]
//   (metres in the model frame: x east, y up, z south at bearing 0; lod near | mid | far | impostor)
import fs from 'node:fs';
import zlib from 'node:zlib';
import { makeCanvas, renderTris, perspCamera } from '../../tests/n64/preview.mjs';
import { encodePng } from '../scene_io.mjs';
import { decodeLandmark } from '../../web/js/n64/lmasset.js';
import { makeLight } from '../../web/js/n64/light.js';
import { previewTris } from './lib/render.mjs';

const args = process.argv.slice(2);
const id = args[0];
const out = args.find((a) => a.endsWith('.png')) || `out/look/landmarks/${id}_view.png`;
const views = []; args.forEach((a, i) => { if (a === '--view') views.push(args[i + 1]); });
const A0 = decodeLandmark(zlib.inflateSync(fs.readFileSync(`web/assets/landmarks/${id}.e64lm`)));
if (args.includes('--tall')) {
  // (a tall landmark: street views looking up at the near / mid tiers, whole views at the mid / far / impostor
  // switch distances, the top close)
  const H = A0.bbox[4], cx = (A0.bbox[0] + A0.bbox[3]) / 2, cz = (A0.bbox[2] + A0.bbox[5]) / 2, r = A0.radius, L = A0.lodM;
  const V = (e, a, f, lod) => views.push(`${e.join(',')}:${a.join(',')}:${f}:${lod}`);
  V([cx + r * 0.3, 1.7, cz + r * 1.2], [cx, H * 0.35, cz], 70, 'near');
  V([cx - r * 1.1, 30, cz + r * 1.1], [cx, H * 0.6, cz], 60, 'near');
  V([cx + H * 0.12, H * 0.85, cz + H * 0.18], [cx, H * 0.82, cz], 50, 'near');
  for (const [lod, d] of [['mid', Math.max(L.near * 1.3, H * 1.25)], ['far', Math.max(L.mid * 1.1, H * 1.5)], ['impostor', Math.max(L.far * 1.1, H * 1.8)]]) V([cx - d * 0.6, H * 0.25, cz + d * 0.8], [cx, H * 0.5, cz], 45, lod);
}
const [CW, CH] = (args.includes('--size') ? args[args.indexOf('--size') + 1] : '480x360').split('x').map(Number);
const A = A0;
const light = makeLight({ bbox: { south: A.anchor.lat, north: A.anchor.lat } }, {});
const U = 100 * Math.min(1, 300 / Math.max(1, A.bbox[4])), cache = {}; // (the emission clamps y above 32000 units: tall models preview at a smaller U)
const cells = views.map((v) => {
  const [e, a, fov = '50', lod = 'near'] = v.split(':');
  if (!cache[lod]) cache[lod] = previewTris(A, { bearing: 0, light, U, lods: [lod] }).tris;
  const P = (s) => s.split(',').map((x) => Number(x) * U);
  const cv = makeCanvas(CW, CH, [150, 190, 232]);
  const tris = cache[lod].slice();
  const S = { sample: (s, t) => { const c = ((Math.floor(s / 400) + Math.floor(t / 400)) & 1) ? 168 : 156; return [c, c - 2, c - 6, 255]; } };
  const ext = 200000, g = [[-ext, -ext], [ext, -ext], [ext, ext], [-ext, ext]].map(([x, z]) => ({ x, y: -3, z, s: x, t: z, r: 255, g: 250, b: 240, a: 255 }));
  tris.push({ v: [g[0], g[2], g[1]], tex: S, combine: 'tex' }, { v: [g[0], g[3], g[2]], tex: S, combine: 'tex' });
  renderTris(cv, perspCamera(P(e), P(a), Number(fov), CW / CH, 10), tris);
  return cv;
});
const cols = Math.min(3, cells.length), rows = Math.ceil(cells.length / cols), W = cols * CW, H = rows * CH;
const img = new Uint8ClampedArray(W * H * 4);
cells.forEach((cv, k) => {
  const ox = (k % cols) * CW, oy = Math.floor(k / cols) * CH;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const s = (y * CW + x) * 3, d = ((oy + y) * W + ox + x) * 4; img[d] = cv.color[s]; img[d + 1] = cv.color[s + 1]; img[d + 2] = cv.color[s + 2]; img[d + 3] = 255; }
});
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(out, encodePng(W, H, img));
console.log(out);
