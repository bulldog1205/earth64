#!/usr/bin/env node
// Elevations of a built landmark (web/assets/landmarks/<id>.e64lm) for checking proportions against drawings and
// photos: front (+z), back, east (+x) and west from far away with a narrow lens (near to orthographic), the
// model's top, and a 3/4 view from street height -- same software renderer and light as gallery.mjs.
//   node tools/landmarks/views.mjs <id> [--lod near|mid|far] [--eye x,y,z --at x,y,z (metres, model frame)] [out.png]
import fs from 'node:fs';
import zlib from 'node:zlib';
import { makeCanvas, renderTris, perspCamera } from '../../tests/n64/preview.mjs';
import { encodePng } from '../scene_io.mjs';
import { decodeLandmark } from '../../web/js/n64/lmasset.js';
import { makeLight } from '../../web/js/n64/light.js';
import { previewTris } from './lib/render.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const id = args.find((a) => !a.startsWith('--') && !a.endsWith('.png') && !/^[-\d]/.test(a));
const out = args.find((a) => a.endsWith('.png')) || `out/look/landmarks/${id}_views.png`;
const A = decodeLandmark(zlib.inflateSync(fs.readFileSync(`web/assets/landmarks/${id}.e64lm`)));
const lod = opt('--lod', 'near');
const CW = 480, CH = 360, U = 100;
const light = makeLight({ bbox: { south: A.anchor.lat, north: A.anchor.lat } }, {});
const tris0 = previewTris(A, { bearing: 0, light, U, lods: [lod] }).tris;
const bb = A.bbox, cx = ((bb[0] + bb[3]) / 2) * U, cz = ((bb[2] + bb[5]) / 2) * U, H = bb[4] * U;
const ext = Math.max(bb[3] - bb[0], bb[5] - bb[2], bb[4]) * U;
const cells = [];
const shot = (label, eye, at, fov) => {
  const cv = makeCanvas(CW, CH, [150, 190, 232]);
  renderTris(cv, perspCamera(eye, at, fov, CW / CH, 10), tris0.slice());
  cells.push({ cv, label });
};
const D = ext * 4, fov = 2 * Math.atan((ext * 0.62) / D) * (180 / Math.PI);
shot('front (+z)', [cx, H / 2, cz + D], [cx, H / 2, cz], fov);
shot('back (-z)', [cx, H / 2, cz - D], [cx, H / 2, cz], fov);
shot('east (+x)', [cx + D, H / 2, cz], [cx, H / 2, cz], fov);
shot('west (-x)', [cx - D, H / 2, cz], [cx, H / 2, cz], fov);
shot('top', [cx, H + D, cz + 1], [cx, 0, cz], fov);
const e = opt('--eye'), a = opt('--at');
if (e && a) shot('custom', e.split(',').map((v) => Number(v) * U), a.split(',').map((v) => Number(v) * U), Number(opt('--fov', 60)));
else shot('3/4 street', [cx + ext * 0.55, 170, cz + ext * 0.9], [cx, H * 0.45, cz], 62);
const cols = 3, rows = Math.ceil(cells.length / cols), W = cols * CW, HH = rows * CH;
const img = new Uint8ClampedArray(W * HH * 4);
cells.forEach(({ cv }, k) => {
  const ox = (k % cols) * CW, oy = Math.floor(k / cols) * CH;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const s = (y * CW + x) * 3, d = ((oy + y) * W + ox + x) * 4; img[d] = cv.color[s]; img[d + 1] = cv.color[s + 1]; img[d + 2] = cv.color[s + 2]; img[d + 3] = 255; }
});
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(out, encodePng(W, HH, img));
console.log(`${out}: ${cells.map((c) => c.label).join(' | ')} (${lod}, ${tris0.length} triangles)`);
