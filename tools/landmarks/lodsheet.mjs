#!/usr/bin/env node
// LOD comparison sheet: the four tiers of a built landmark (near / mid / far / impostor) rendered side by side from
// the same camera, at a distance where the whole model fills the frame, plus a front elevation (orthographic-ish
// long lens) of the near tier -- to check that the tiers look like the same building and the proportions.
//   node tools/landmarks/lodsheet.mjs <id> [out.png] [--az deg] [--el deg]
import fs from 'node:fs';
import zlib from 'node:zlib';
import { makeCanvas, renderTris, perspCamera } from '../../tests/n64/preview.mjs';
import { encodePng } from '../scene_io.mjs';
import { decodeLandmark } from '../../web/js/n64/lmasset.js';
import { makeLight } from '../../web/js/n64/light.js';
import { previewTris } from './lib/render.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const id = args.find((a) => !a.startsWith('--') && !a.endsWith('.png') && !/^-?\d/.test(a));
const out = args.find((a) => a.endsWith('.png')) || `out/look/landmarks/${id}_lods.png`;
const A = decodeLandmark(zlib.inflateSync(fs.readFileSync(`web/assets/landmarks/${id}.e64lm`)));
const az = (Number(opt('--az', 35)) * Math.PI) / 180, el = (Number(opt('--el', 12)) * Math.PI) / 180;
const CW = 360, CH = 480, U = Math.min(100, 30000 / Math.max(1, A.bbox[4]));
const light = makeLight({ bbox: { south: A.anchor.lat, north: A.anchor.lat } }, {});
const bb = A.bbox, Hm = bb[4];
const cx = ((bb[0] + bb[3]) / 2) * U, cz = ((bb[2] + bb[5]) / 2) * U, cy = (Hm / 2) * U;
const size = Math.max(Hm, bb[3] - bb[0], bb[5] - bb[2]);
const cells = [];
const shot = (lod, fov) => {
  const cv = makeCanvas(CW, CH, [150, 190, 232]);
  const tris = previewTris(A, { bearing: 0, light, U, lods: [lod] }).tris;
  const d = ((size * 0.62) / Math.tan(((fov / 2) * Math.PI) / 180)) * U;
  const eye = [cx + Math.sin(az) * Math.cos(el) * d, cy + Math.sin(el) * d, cz + Math.cos(az) * Math.cos(el) * d];
  renderTris(cv, perspCamera(eye, [cx, cy, cz], fov, CW / CH, 10), tris);
  cells.push(cv);
};
for (const lod of ['near', 'mid', 'far', 'impostor']) shot(lod, 40);
const W = CW * cells.length, H = CH;
const img = new Uint8ClampedArray(W * H * 4);
cells.forEach((cv, k) => { for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const s = (y * CW + x) * 3, d = (y * W + k * CW + x) * 4; img[d] = cv.color[s]; img[d + 1] = cv.color[s + 1]; img[d + 2] = cv.color[s + 2]; img[d + 3] = 255; } });
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(out, encodePng(W, H, img));
console.log(`${out}: near | mid | far | impostor (az ${opt('--az', 35)}, el ${opt('--el', 12)})`);
