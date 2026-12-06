// The computed skies of several scenes, for the quick look loop of sky.js / skyland.js: per place its panorama as
// the ROM stores it (CI8 tiles decoded) and, with --views, three camera views drawn from the tiles with the game's
// field of view (away from the sun, towards it, looking up), one PNG per place in OUT_DIR + OUT_DIR/skies.json
// (place, climate, sun, generation ms, fog, zenith); tests/n64/sky_montage.py lays them out with captions.
//   node tests/n64/sky_sheet.mjs OUT_DIR SCENE_DIR... [--views]
import fs from 'node:fs';
import path from 'node:path';
import { readScene, encodePng } from '../../tools/scene_io.mjs';
import { makeLight } from '../../web/js/n64/light.js';
import { regionOf } from '../../web/js/n64/ground.js';
import { makeSky, PANO_W, PANO_H, SKY_COLS, SKY_ROWS, SKY_TW, SKY_TH } from '../../web/js/n64/sky.js';

const args = process.argv.slice(2);
const outDir = args[0], dirs = args.slice(1).filter((a) => !a.startsWith('--'));
const views = args.includes('--views');
const VW = 256, VH = 192;
const W = PANO_W + (views ? VW * 3 : 0), H = Math.max(PANO_H, views ? VH : 0);
fs.mkdirSync(outDir, { recursive: true });
const info = [];

// a texel of the ROM's sky at (compass, elevation) degrees, bilinear like the RDP
export function skyLookup(S) {
  const pal = S.tiles.get(S.sky2.tlut).bytes;
  const pc = (i) => { const v = (pal[i * 2] << 8) | pal[i * 2 + 1]; return [((v >> 11) & 31) * 8.226, ((v >> 6) & 31) * 8.226, ((v >> 1) & 31) * 8.226]; };
  return (az, el) => {
    az = ((az % 360) + 360) % 360;
    const c = Math.min(SKY_COLS - 1, Math.floor(az / 45)), r = Math.max(0, Math.min(SKY_ROWS - 1, Math.floor((120 - el) / 30)));
    const fx = ((az - c * 45) / 45) * (SKY_TW - 1), fy = Math.max(0, Math.min(SKY_TH - 1, ((120 - el - r * 30) / 30) * (SKY_TH - 1)));
    const t = S.tiles.get(S.sky2.list[r * SKY_COLS + c]).bytes;
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(SKY_TW - 1, x0 + 1), y1 = Math.min(SKY_TH - 1, y0 + 1), u = fx - x0, v = fy - y0;
    const a = pc(t[y0 * SKY_TW + x0]), b = pc(t[y0 * SKY_TW + x1]), cc = pc(t[y1 * SKY_TW + x0]), d = pc(t[y1 * SKY_TW + x1]);
    return [0, 1, 2].map((k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (cc[k] * (1 - u) + d[k] * u) * v);
  };
}

for (const dir of dirs) {
  const px = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < px.length; i += 4) { px[i] = 24; px[i + 1] = 24; px[i + 2] = 28; px[i + 3] = 255; }
  const scene = await readScene(dir);
  const region = regionOf(scene);
  const light = makeLight(scene, { climate: region.climate });
  const S = makeSky(scene, light);
  const tileAt = skyLookup(S);
  for (let y = 0; y < PANO_H; y++) for (let x = 0; x < PANO_W; x++) {
    const c = tileAt((x * 360) / PANO_W + 0.01, (128 - y) * 0.9375);
    px.set([c[0], c[1], c[2], 255], (y * W + x) * 4);
  }
  if (views) {
    const f = (VH / 2) / Math.tan((45 / 2) * Math.PI / 180);
    [[light.azimuth + 150, 4], [light.azimuth - 30, 6], [light.azimuth + 200, 55]].forEach(([yaw, pitch], i) => {
      const ox = PANO_W + i * VW;
      const cp = Math.cos(pitch * Math.PI / 180), sp = Math.sin(pitch * Math.PI / 180);
      for (let y = 0; y < VH; y++) for (let x = 0; x < VW; x++) {
        const cx = (x - VW / 2) / f, cy = (VH / 2 - y) / f;
        const fy = cy * cp + sp, fz = cp - cy * sp;
        const c = tileAt(yaw + Math.atan2(cx, fz) * 180 / Math.PI, Math.atan2(fy, Math.hypot(cx, fz)) * 180 / Math.PI);
        px.set([c[0], c[1], c[2], 255], (y * W + ox + x) * 4);
      }
    });
  }
  fs.writeFileSync(path.join(outDir, path.basename(dir) + '.png'), encodePng(W, H, px));
  info.push({ place: path.basename(dir), biome: region.climate.biome, sun: [Math.round(light.azimuth), Math.round(light.elevation)], ms: S.ms, fog: S.fog, zenith: S.zenith, source: S.source, tiles: new Set(S.sky2.list).size });
  console.log(path.basename(dir), region.climate.biome, S.source, `${S.ms} ms`, 'fog', S.fog.join(','), 'zenith', S.zenith.join(','));
}
fs.writeFileSync(path.join(outDir, 'skies.json'), JSON.stringify(info, null, 1));
