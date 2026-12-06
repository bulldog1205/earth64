// Renders the composed semantic ground of a scene to PNGs (whole map, and a 1:1 crop around the spawn),
// next to the photo crop, for judging the ground by eye.
//   node tests/n64/ground_debug.mjs out/scenes/<name> out/look/ground/<name> [--res 0.15] [--at x,z]
import fs from 'node:fs';
import path from 'node:path';
import { readScene, encodePng } from '../../tools/scene_io.mjs';
import { composeGround, MAT } from '../../web/js/n64/ground.js';

const args = process.argv.slice(2);
const [scenePath, outDir] = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };
const res = Number(opt('--res')) || 0.15;
const scene = await readScene(scenePath);
fs.mkdirSync(outDir, { recursive: true });
const t0 = Date.now();
const G = composeGround(scene, { res, log: (m) => console.log(m) });
console.log(`compose ${Date.now() - t0} ms`);
const save = (name, W, H, fn) => {
  const px = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = fn(x, y); px.set([c[0], c[1], c[2], 255], (y * W + x) * 4); }
  fs.writeFileSync(path.join(outDir, name), encodePng(W, H, px));
};
const { w, h } = scene.sizeMeters;
const S = 1024 / Math.max(w, h);
const W = Math.round(w * S), H = Math.round(h * S);
save('ground_full.png', W, H, (x, y) => G.sample(-w / 2 + (x + 0.5) / S, -h / 2 + (y + 0.5) / S));
const img = scene.ground.image;
const photoAt = (xm, zm) => { const px = Math.max(0, Math.min(img.width - 1, Math.floor(((xm + w / 2) / w) * img.width))), pz = Math.max(0, Math.min(img.height - 1, Math.floor(((zm + h / 2) / h) * img.height))); const o = (pz * img.width + px) * 4; return [img.data[o], img.data[o + 1], img.data[o + 2]]; };
const at = opt('--at') ? opt('--at').split(',').map(Number) : [scene.spawn?.x || 0, scene.spawn?.z || 0];
const C = Number(opt('--crop')) || 60, CS = 1024 / C;
save('crop_ground.png', 1024, 1024, (x, y) => G.sample(at[0] - C / 2 + x / CS, at[1] - C / 2 + y / CS));
save('crop_photo.png', 1024, 1024, (x, y) => photoAt(at[0] - C / 2 + x / CS, at[1] - C / 2 + y / CS));
const full = new Uint8ClampedArray(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = photoAt(-w / 2 + (x + 0.5) / S, -h / 2 + (y + 0.5) / S); full.set([c[0], c[1], c[2], 255], (y * W + x) * 4); }
for (const t of G.trees) {
  const cx = (t.x + w / 2) * S, cy = (t.z + h / 2) * S, r = t.radius * S;
  for (let a = 0; a < 64; a++) { const x = Math.round(cx + Math.cos(a / 10) * r), y = Math.round(cy + Math.sin(a / 10) * r); if (x >= 0 && y >= 0 && x < W && y < H) full.set([255, 0, 255, 255], (y * W + x) * 4); }
}
fs.writeFileSync(path.join(outDir, 'trees_on_photo.png'), encodePng(W, H, full));
// the material map (legend in matlegend.txt)
const PAL = { PHOTO: [255, 0, 255], ROOF: [40, 40, 40], ASPHALT: [80, 80, 90], SIDEWALK: [190, 190, 200], PLAZA: [230, 220, 200], COBBLE: [150, 120, 100],
  GRASS: [60, 170, 60], LAWN: [120, 220, 90], DIRT: [150, 100, 60], GRAVEL: [170, 160, 140], WATER: [40, 90, 220], QUAY: [100, 100, 160], RAIL: [120, 60, 60],
  MARK: [255, 255, 255], MARK_Y: [255, 220, 0], KERB: [255, 150, 150], SOIL: [90, 60, 30], SAND: [240, 220, 150], MANHOLE: [0, 0, 0], ROCK: [130, 130, 140],
  SNOW: [250, 250, 255], FIELD: [200, 200, 60], SCRUB: [60, 110, 60], DRYGRASS: [210, 190, 110], WETLAND: [40, 140, 140], FOREST: [20, 90, 30], SCREE: [170, 170, 190],
  BEACH: [255, 240, 180], TACTILE: [255, 200, 0] };
const byId = []; for (const [k, v] of Object.entries(MAT)) byId[v] = PAL[k] || [255, 0, 0];
save('materials.png', W, H, (x, y) => byId[G.materialAt(-w / 2 + (x + 0.5) / S, -h / 2 + (y + 0.5) / S)]);
fs.writeFileSync(path.join(outDir, 'matlegend.txt'), Object.entries(PAL).map(([k, v]) => k + ' ' + v).join('\n'));
console.log('wrote', outDir);
