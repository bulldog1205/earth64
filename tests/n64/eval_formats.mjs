// Ground texture formats at the same memory budget: how close does the level's ground (rendered
// from the blob's display lists) get to the orthophoto? Prints PSNR per format and writes crops.
//   node tests/n64/eval_formats.mjs out/scenes/stephansplatz [budgetBytes]
import fs from 'node:fs';
import { readScene } from '../../tools/scene_io.mjs';
import { compileLevel, detailFor } from '../../web/js/n64/level.js';
import { encodeBlob } from '../../web/js/n64/blob.js';
import { validateBlob } from '../../web/js/n64/dlsim.js';
import { makeCanvas, renderTris, topCamera, toPng } from './preview.mjs';
import { makeSampler } from '../../web/js/n64/texture.js';

const [dir = 'out/scenes/stephansplatz', budgetArg] = process.argv.slice(2);
const scene = await readScene(dir);
scene.buildings = []; scene.trees = []; // ground only
const budget = Number(budgetArg || 2.5e6);
const N = 1024;
const src = makeSampler(scene.ground.image);
fs.mkdirSync('out/eval', { recursive: true });
for (const fmt of ['ci8', 'rgba16']) {
  const model = compileLevel(scene, { detail: { ...detailFor(0), tileFmt: fmt, grade: { saturation: 1, contrast: 1, gamma: 1 } }, texBudget: budget });
  const blob = encodeBlob(model, { fog: false });
  const v = validateBlob(blob.bytes, { collect: true });
  const W = model.P.W, H = model.P.H;
  const cv = makeCanvas(N, Math.round((N * H) / W));
  renderTris(cv, topCamera(-W / 2, -H / 2, W / 2, H / 2), v.tris.filter((t) => t.tex));
  // compare with the photo sampled at the same pixels; the ground is lit by vertex colours, so
  // normalise each image's mean brightness first
  let se = 0, n = 0;
  const a = [], b = [];
  for (let y = 0; y < cv.h; y++) for (let x = 0; x < cv.w; x++) {
    const i = y * cv.w + x;
    const p = src.sample(((x + 0.5) / cv.w) * scene.ground.image.width, ((y + 0.5) / cv.h) * scene.ground.image.height, scene.ground.image.width / cv.w);
    a.push(cv.color[i * 3], cv.color[i * 3 + 1], cv.color[i * 3 + 2]); b.push(...p);
  }
  const ma = a.reduce((s, x) => s + x, 0) / a.length, mb = b.reduce((s, x) => s + x, 0) / b.length;
  for (let k = 0; k < a.length; k++) { const d = a[k] * (mb / ma) - b[k]; se += d * d; n++; }
  const psnr = 10 * Math.log10((255 * 255) / (se / n));
  console.log(`${fmt.padEnd(7)} tiles ${model.stats.tiles}, ${model.stats.texelMeters.toFixed(3)} m/texel, texture ${(blob.stats.textureBytes / 1024).toFixed(0)} KB -> PSNR ${psnr.toFixed(2)} dB`);
  fs.writeFileSync(`out/eval/ground_${fmt}.png`, toPng(cv));
}
