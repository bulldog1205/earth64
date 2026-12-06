// Debug overlay: ground image + building outlines (red), roads (yellow), water (blue), trees (green),
// spawn (magenta), car spots (cyan), plus a heightmap strip on the right.
//   node tests/geo/render_debug.mjs out/scenes/X [out.png]
import { loadScene, encodePng } from '../../web/js/platform_node.js';
import { writeFile } from 'node:fs/promises';

const dir = process.argv[2];
const outFile = process.argv[3] || dir + '/debug.png';
const scene = await loadScene(dir);
const img = scene.ground.image;
const S = Math.min(1, 1400 / Math.max(img.width, img.height));
const W = Math.round(img.width * S), H = Math.round(img.height * S);
const HW = Math.round(W * 0.4);
const TW = W + HW;
const out = new Uint8ClampedArray(TW * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const si = (Math.floor(y / S) * img.width + Math.floor(x / S)) * 4, di = (y * TW + x) * 4;
  out[di] = img.data[si]; out[di + 1] = img.data[si + 1]; out[di + 2] = img.data[si + 2]; out[di + 3] = 255;
}
const { w: mw, h: mh } = scene.sizeMeters;
const toPx = (x, z) => [(x / mw + 0.5) * W, (z / mh + 0.5) * H];
const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * TW + x) * 4; out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; };
const line = (a, b, c) => { const [x0, y0] = toPx(...a), [x1, y1] = toPx(...b); const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) + 1; for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c); };
const ring = (r, c) => r.forEach((p, i) => line(p, r[(i + 1) % r.length], c));
const dot = (x, z, rad, c) => { const [px, py] = toPx(x, z); for (let dy = -rad; dy <= rad; dy++) for (let dx = -rad; dx <= rad; dx++) if (dx * dx + dy * dy <= rad * rad) put(px + dx, py + dy, c); };
for (const w of scene.water) { ring(w.outline, [40, 120, 255]); for (const h of w.holes || []) ring(h, [40, 120, 255]); }
for (const r of scene.roads) for (let i = 0; i + 1 < r.points.length; i++) line(r.points[i], r.points[i + 1], r.drivable ? [255, 220, 0] : [255, 160, 60]);
for (const b of scene.buildings) { ring(b.outline, [255, 40, 40]); for (const h of b.holes || []) ring(h, [255, 120, 120]); }
for (const t of scene.trees) dot(t.x, t.z, 2, [40, 255, 60]);
for (const c of scene.carSpots) dot(c.x, c.z, 5, [0, 255, 255]);
dot(scene.spawn.x, scene.spawn.z, 7, [255, 0, 255]);
// heightmap
const { gw, gh, heights } = scene.ground;
let mn = Infinity, mx = -Infinity; for (const v of heights) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
for (let y = 0; y < H; y++) for (let x = 0; x < HW; x++) {
  const c = Math.min(gw, Math.round(x / HW * gw)), r = Math.min(gh, Math.round(y / H * gh));
  const v = (heights[r * (gw + 1) + c] - mn) / Math.max(1e-6, mx - mn) * 255;
  const i = (y * TW + W + x) * 4; out[i] = v; out[i + 1] = v; out[i + 2] = v; out[i + 3] = 255;
}
await writeFile(outFile, encodePng({ width: TW, height: H, data: out }));
console.log(`${outFile}: relief ${(mx - mn).toFixed(1)} m, ${scene.buildings.length} buildings`);
