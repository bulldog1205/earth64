// The sky of a scene, for looking at it without a ROM: the panorama (x = compass from north, row 128 = horizon) as
// the ROM stores it (CI8 tiles + palette, decoded back) and four camera views drawn from those tiles with the
// game's field of view (sun side, away from the sun, looking up, an overview pitch).
//   node tests/n64/sky_debug.mjs out/scenes/<name> OUT.png [--lib --sky clear_day] [--views] [--raw]
import fs from 'node:fs';
import { readScene, encodePng } from '../../tools/scene_io.mjs';
import { makeLight } from '../../web/js/n64/light.js';
import { regionOf } from '../../web/js/n64/ground.js';
import { makeSky, PANO_W, PANO_H, SKY_COLS, SKY_ROWS, SKY_TW, SKY_TH } from '../../web/js/n64/sky.js';
import { loadLibrary } from '../../web/js/n64/library.js';

const [scenePath, out] = process.argv.slice(2);
const scene = await readScene(scenePath);
const lib = process.argv.includes('--lib') ? await loadLibrary() : null;
const light = makeLight(scene, { climate: regionOf(scene).climate });
const S = makeSky(scene, light, { lib, name: process.argv.includes('--sky') ? process.argv[process.argv.indexOf('--sky') + 1] : null });

// decode the tiles back into a panorama (what the ROM shows), or the raw image (--raw)
const pal = S.tiles.get(S.sky2.tlut).bytes;
const pc = (i) => { const v = (pal[i * 2] << 8) | pal[i * 2 + 1]; return [((v >> 11) & 31) * 255 / 31, ((v >> 6) & 31) * 255 / 31, ((v >> 1) & 31) * 255 / 31]; };
// tile texel lookup at (compass deg, elevation deg)
function tileAt(az, el) {
  az = ((az % 360) + 360) % 360;
  const c = Math.min(SKY_COLS - 1, Math.floor(az / 45)), r = Math.max(0, Math.min(SKY_ROWS - 1, Math.floor((120 - el) / 30)));
  const fx = ((az - c * 45) / 45) * (SKY_TW - 1), fy = Math.max(0, Math.min(SKY_TH - 1, ((120 - el - r * 30) / 30) * (SKY_TH - 1)));
  const t = S.tiles.get(S.sky2.list[r * SKY_COLS + c]).bytes;
  const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(SKY_TW - 1, x0 + 1), y1 = Math.min(SKY_TH - 1, y0 + 1), u = fx - x0, v = fy - y0;
  const a = pc(t[y0 * SKY_TW + x0]), b = pc(t[y0 * SKY_TW + x1]), cc = pc(t[y1 * SKY_TW + x0]), d = pc(t[y1 * SKY_TW + x1]);
  return [0, 1, 2].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (cc[k] * (1 - u) + d[k] * u) * v);
}
const raw = process.argv.includes('--raw');
const PW = PANO_W, PH = PANO_H;
const views = process.argv.includes('--views');
const VW = 320, VH = 240;
const W = Math.max(PW, views ? VW * 2 : 0), H = PH + (views ? VH * 2 : 0);
const px = new Uint8ClampedArray(W * H * 4).fill(255);
for (let y = 0; y < PH; y++) for (let x = 0; x < PW; x++) {
  const c = raw ? [0, 1, 2].map((k) => S.image[(y * PW + x) * 3 + k]) : tileAt((x * 360) / PW + 0.01, (128 - y) * 0.9375);
  px.set([c[0], c[1], c[2], 255], (y * W + x) * 4);
}
if (views) {
  const f = (VH / 2) / Math.tan((45 / 2) * Math.PI / 180);
  const cams = [[light.azimuth - 25, -6], [light.azimuth + 180, -8], [light.azimuth + 120, 50], [light.azimuth + 200, -30]];
  cams.forEach(([yaw, pitch], i) => {
    const ox = (i % 2) * VW, oy = PH + Math.floor(i / 2) * VH;
    const cp = Math.cos(pitch * Math.PI / 180), sp = Math.sin(pitch * Math.PI / 180);
    for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
      // camera ray: forward (0,0,1) pitched, x right, y up
      const cx = (x - VW / 2) / f, cy = (VH / 2 - y) / f;
      const fy = cy * cp + sp, fz = cp - cy * sp; // rotate about x
      const el = Math.atan2(fy, Math.hypot(cx, fz)) * 180 / Math.PI;
      const az = yaw + Math.atan2(cx, fz) * 180 / Math.PI;
      const c = tileAt(az, el);
      px.set([c[0], c[1], c[2], 255], ((oy + y) * W + ox + x) * 4);
    }
  });
}
fs.writeFileSync(out, encodePng(W, H, px));
console.log(S.source, `${S.ms} ms`, JSON.stringify(S.timing), 'fog', S.fog, 'zenith', S.zenith, 'tiles', new Set(S.sky2.list).size, 'sun', light.azimuth.toFixed(0), light.elevation.toFixed(0), regionOf(scene).climate.biome);
