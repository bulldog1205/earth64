#!/usr/bin/env node
// Car gallery: every body type a country parks (cars.js makeCarModels with the culture file), built with the real
// builder and textures and rendered in software (tests/n64/preview.mjs, back faces culled like the game), front
// three-quarter and rear three-quarter, next to a 1.6 m Mario-sized marker. For judging cars without building a ROM.
//   node tools/cargallery.mjs AT [out/look/cars/gallery_AT.png] [--all] [--mid] [--lat 48.2 --lon 16.37]
//   (--all: every body type; --mid: the far tier)
import fs from 'node:fs';
import { makeCanvas, renderTris, perspCamera } from '../tests/n64/preview.mjs';
import { encodePng } from './scene_io.mjs';
import { makeCarModels, CAR_TYPES } from '../web/js/n64/cars.js';
import { makeLight } from '../web/js/n64/light.js';
import { countryOf } from '../web/js/n64/climate.js';

const args = process.argv.slice(2);
const arg = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const iso = (args.find((a) => /^[A-Z]{2}$/.test(a)) || 'AT');
const out = args.find((a) => a.endsWith('.png')) || `out/look/cars/gallery_${iso}${args.includes('--mid') ? '_mid' : ''}.png`;
const tier = args.includes('--mid') ? 'mid' : 'near';
let C = null;
try { C = JSON.parse(fs.readFileSync(new URL(`../web/js/n64/data/culture/${iso}.json`, import.meta.url))); } catch { /* none */ }
const CAP = { AT: [48.2, 16.37], GB: [51.51, -0.12], US: [40.75, -73.98], JP: [35.68, 139.7], IN: [18.96, 72.82], PH: [14.6, 121.0], KE: [-1.29, 36.82], TR: [41.0, 28.97], CU: [23.13, -82.38], MX: [19.43, -99.13], TH: [13.75, 100.5], HK: [22.32, 114.17], DE: [52.52, 13.4], FR: [48.86, 2.35], NG: [6.45, 3.4], EG: [30.04, 31.24], BR: [-22.9, -43.2], CN: [31.23, 121.47], RU: [55.75, 37.62], VN: [21.03, 105.85], NL: [52.37, 4.9], IT: [41.9, 12.5], AU: [-33.87, 151.2], KR: [37.57, 126.98] };
const lat = +arg('--lat', (CAP[iso] || [0, 0])[0]), lon = +arg('--lon', (CAP[iso] || [0, 0])[1]);
const c0 = countryOf(lat, lon);
const region = { country: c0.key, lat, lon, driveLeft: c0.driveLeft };
const light = makeLight(null, {});
const CM = makeCarModels(region, light, { iso, vehicles: C && C.vehicles, lat, lon });
// the types: the country's mix, each with the paint pick() gives most, + its taxi; or every type
let list = [];
if (args.includes('--all')) list = Object.keys(CAR_TYPES).filter((k) => !k.endsWith('_taxi')).map((type) => ({ type, paint: 'red' }));
else {
  const seen = new Set();
  for (let i = 0; i < 400 && list.length < 15; i++) {
    const h = (k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
    const p = CM.pick(h(1), h(2), h(3));
    if (seen.has(p.type)) continue;
    seen.add(p.type); list.push(p);
  }
}
const sampler = (t) => ({ sample: (s, tt) => { const x = Math.max(0, Math.min(t.w - 1, Math.floor(s))), y = Math.max(0, Math.min(t.h - 1, Math.floor(tt))); const v = (t.bytes[(y * t.w + x) * 2] << 8) | t.bytes[(y * t.w + x) * 2 + 1]; return [((v >> 11) & 31) * 8.2, ((v >> 6) & 31) * 8.2, ((v >> 1) & 31) * 8.2, (v & 1) ? 255 : 0]; } });
const U = 100, CW = 320, CH = 240, cols = 4, rows = Math.ceil(list.length / 2);
const sheet = { width: CW * cols, height: CH * rows, data: new Uint8ClampedArray(CW * cols * CH * rows * 4) };
const ground = (tris, ext) => { const S = { sample: () => [150, 148, 144, 255] }; const v = [[-ext, -ext], [ext, -ext], [ext, ext], [-ext, ext]].map(([x, z]) => ({ x, y: -2, z, s: 0, t: 0, r: 255, g: 255, b: 255, a: 255 })); tris.push({ v: [v[0], v[2], v[1]], tex: S, combine: 'tex' }, { v: [v[0], v[3], v[2]], tex: S, combine: 'tex' }); };
list.forEach((p, k) => {
  const tris = [];
  CM.build({ x: 0, z: 0, u: [1, 0], type: p.type, paint: p.paint }, 0, U, (key, def, tri, tr) => { if (tr === tier) tris.push({ v: tri, tex: sampler(CM.textures.get(def.tex)), combine: 'tex', cull: true }); });
  const n = tris.length;
  const B = CAR_TYPES[p.type];
  ground(tris, 2000);
  // the Mario-sized marker beside the car
  const mz = -(B.W / 2 + 0.9) * U, mx = 0;
  const box = (x0, x1, y0, y1, z0, z1, c) => { for (const [a, b, cc, d] of [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]]) { const V = (q) => ({ x: q[0], y: q[1], z: q[2], s: 0, t: 0, r: c[0], g: c[1], b: c[2], a: 255 }); const S = { sample: () => [255, 255, 255, 255] }; tris.push({ v: [V(a), V(b), V(cc)], tex: S, combine: 'tex' }, { v: [V(a), V(cc), V(d)], tex: S, combine: 'tex' }); } };
  box(mx - 25, mx + 25, 0, 80, mz - 20, mz + 20, [40, 60, 200]); box(mx - 25, mx + 25, 80, 130, mz - 20, mz + 20, [220, 30, 30]); box(mx - 18, mx + 18, 130, 160, mz - 18, mz + 18, [240, 200, 160]);
  const L = B.L * U, ext = Math.max(L, 380);
  for (const [j, eye] of [[0, [ext * 0.95, 190 + ext * 0.12, -ext * 0.75]], [1, [-ext * 0.95, 230 + ext * 0.12, ext * 0.8]]]) {
    const cv = makeCanvas(CW, CH, [150, 190, 230]);
    renderTris(cv, perspCamera(eye, [0, B.prof.reduce((m, q) => Math.max(m, q[1]), 0) * 0.45 * U, 0], 45, CW / CH, 10), tris);
    const col = (k % 2) * 2 + j, row = Math.floor(k / 2);
    const ox = col * CW, oy = row * CH;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const i = y * CW + x, o = ((oy + y) * sheet.width + ox + x) * 4; sheet.data[o] = cv.color[i * 3]; sheet.data[o + 1] = cv.color[i * 3 + 1]; sheet.data[o + 2] = cv.color[i * 3 + 2]; sheet.data[o + 3] = 255; }
  }
  console.log(`${k} ${p.type} ${p.paint}: ${n} triangles`);
});
fs.mkdirSync(out.replace(/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(out, encodePng(sheet.width, sheet.height, sheet.data));
console.log(`wrote ${out} (${iso}, mix ${JSON.stringify(CM.mix.map(([t, w]) => `${t}:${w}`))})`);
