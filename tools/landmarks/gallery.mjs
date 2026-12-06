#!/usr/bin/env node
// Landmark model sheet: the built asset (web/assets/landmarks/<id>.e64lm) rendered in software through the game's
// emission path (lmplace.js: transform, light, LOD tiers): near from four sides (street level and elevated), mid,
// far and impostor at their switch distances, and a top view with the OSM reference outline (tools/landmarks/
// osm_ref.mjs, red) over the model. A 1.6 m Mario-sized red post stands at the model's south-west corner.
//   node tools/landmarks/gallery.mjs <id> [out.png] [--bearing deg] [--size 400x300]
import fs from 'node:fs';
import zlib from 'node:zlib';
import { makeCanvas, renderTris, perspCamera, topCamera } from '../../tests/n64/preview.mjs';
import { encodePng } from '../scene_io.mjs';
import { decodeLandmark } from '../../web/js/n64/lmasset.js';
import { makeLight } from '../../web/js/n64/light.js';
import { previewTris } from './lib/render.mjs';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const id = args.find((a) => !a.startsWith('--') && !a.endsWith('.png') && !/^\d/.test(a));
const out = args.find((a) => a.endsWith('.png')) || `out/look/landmarks/${id}_model.png`;
const A = decodeLandmark(zlib.inflateSync(fs.readFileSync(`web/assets/landmarks/${id}.e64lm`)));
const bearing = Number(opt('--bearing', 0));
const [CW, CH] = opt('--size', '480x360').split('x').map(Number);
const U = Math.min(100, 30000 / Math.max(1, A.bbox[4])); // (1:1, or smaller for the supertall: the emission clamps vertices above 32000 units)
const lat = A.anchor.lat;
const light = makeLight({ bbox: { south: lat, north: lat } }, {});
const bb = A.bbox, R = A.radius, Hm = bb[4];
const cx = ((bb[0] + bb[3]) / 2) * U, cz = ((bb[2] + bb[5]) / 2) * U;
const ground = (tris, ext) => {
  const S = { sample: (s, t) => { const c = ((Math.floor(s / 400) + Math.floor(t / 400)) & 1) ? 168 : 156; return [c, c - 2, c - 6, 255]; } };
  const v = [[-ext, -ext], [ext, -ext], [ext, ext], [-ext, ext]].map(([x, z]) => ({ x: x + cx, y: -3, z: z + cz, s: x + cx, t: z + cz, r: 255, g: 250, b: 240, a: 255 }));
  tris.push({ v: [v[0], v[2], v[1]], tex: S, combine: 'tex' }, { v: [v[0], v[3], v[2]], tex: S, combine: 'tex' });
};
const mario = (tris, x, z) => {
  const r = 25, h = 160, c = [220, 30, 30];
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2, b = ((k + 1) / 6) * Math.PI * 2;
    const p = (ang, y) => ({ x: x + Math.cos(ang) * r, y, z: z + Math.sin(ang) * r, s: 0, t: 0, r: c[0], g: c[1], b: c[2], a: 255 });
    tris.push({ v: [p(a, 0), p(b, h), p(b, 0)] }, { v: [p(a, 0), p(a, h), p(b, h)] });
  }
};
const tiers = {};
for (const lod of ['near', 'mid', 'far', 'impostor']) tiers[lod] = previewTris(A, { bearing, light, U, lods: [lod] }).tris;
const topTris = previewTris(A, { bearing: A.anchor.bearing, light, U, lods: ['near'] }).tris; // (the top view: as placed, north up)
const cells = [];
const shot = (label, lod, eye, at, fov = 55) => {
  const cv = makeCanvas(CW, CH, [150, 190, 232]);
  const tris = tiers[lod].slice();
  ground(tris, Math.max(20000, R * U * 4));
  mario(tris, (bb[0] - 2) * U, (bb[5] + 2) * U);
  renderTris(cv, perspCamera(eye, at, fov, CW / CH, 10), tris);
  cells.push({ cv, label });
};
const dirs = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; // SW, SE, NE, NW (z south)
const dNear = Math.max(R * 1.9, 30);
dirs.forEach(([sx, sz], k) => {
  const el = k % 2 ? 0.55 : 0.08;
  const d = dNear * U;
  shot(`near ${['SW', 'SE', 'NE', 'NW'][k]}${k % 2 ? ' high' : ' street'}`, 'near', [cx + sx * d * 0.7, (k % 2 ? Hm * 0.9 + d * el : 170), cz + sz * d * 0.7], [cx, Hm * (k % 2 ? 0.3 : 0.42) * U, cz], k % 2 ? 50 : 62);
});
// street-level close-up at the south side, looking up
shot('near close (south)', 'near', [cx + 0.15 * R * U, 170, (bb[5] + Math.max(8, R * 0.25)) * U], [cx, Hm * 0.5 * U, cz], 70);
for (const [lod, dm] of [['mid', A.lodM.near * 1.3], ['far', A.lodM.mid * 1.15], ['impostor', A.lodM.far * 1.1]]) {
  const d = Math.max(dm, R * 1.2) * U;
  shot(`${lod} @ ${Math.round(d / U)} m`, lod, [cx - d * 0.62, Hm * 0.5 * U + d * 0.25, cz + d * 0.78], [cx, Hm * 0.4 * U, cz], 45);
}
// top view with the OSM reference
{
  const cv = makeCanvas(CW, CH, [210, 210, 205]);
  const ext = R * 1.1 * U, ar = CW / CH;
  const P = topCamera(cx - ext * ar, cz - ext, cx + ext * ar, cz + ext);
  renderTris(cv, P, topTris);
  const refPath = `out/landmarks/ref/${id}.json`;
  const line = (a, b, col) => {
    const pa = P.toClip({ x: a[0] * U, y: 0, z: a[1] * U }), pb = P.toClip({ x: b[0] * U, y: 0, z: b[1] * U });
    const ax = (pa[0] * 0.5 + 0.5) * CW, ay = (0.5 - pa[1] * 0.5) * CH, bx = (pb[0] * 0.5 + 0.5) * CW, by = (0.5 - pb[1] * 0.5) * CH;
    const n = Math.ceil(Math.hypot(bx - ax, by - ay)) + 1;
    for (let k = 0; k <= n; k++) { const x = Math.round(ax + ((bx - ax) * k) / n), y = Math.round(ay + ((by - ay) * k) / n); if (x >= 0 && y >= 0 && x < CW && y < CH) cv.color.set(col, (y * CW + x) * 3); }
  };
  if (fs.existsSync(refPath)) {
    const ref = JSON.parse(fs.readFileSync(refPath, 'utf8'));
    const ids = new Set(A.anchor.osm);
    // (the reference was fetched around its own anchor: shift it to the model's)
    const ox = (ref.lon - A.anchor.lon) * ref.kx, oz = -(ref.lat - A.anchor.lat) * ref.kz;
    const sh = (p) => [p[0] + ox, p[1] + oz];
    for (const o of ref.items) for (const r of o.rings) for (let i = 0; i + 1 < r.length; i++) line(sh(r[i]), sh(r[i + 1]), ids.has(o.osm) ? [255, 0, 0] : o.part ? [230, 120, 40] : [60, 90, 230]);
  }
  const b = A.anchor.bearing * Math.PI / 180, rotp = (p) => [p[0] * Math.cos(b) - p[1] * Math.sin(b), p[0] * Math.sin(b) + p[1] * Math.cos(b)];
  for (let i = 0; i < A.footprint.length; i++) line(rotp(A.footprint[i]), rotp(A.footprint[(i + 1) % A.footprint.length]), [0, 200, 0]);
  cells.push({ cv, label: 'top: model, footprint (green), OSM (red / orange)' });
}
// sheet
const cols = 3, rows = Math.ceil(cells.length / cols);
const W = cols * CW, H = rows * CH;
const img = new Uint8ClampedArray(W * H * 4);
cells.forEach(({ cv }, k) => {
  const ox = (k % cols) * CW, oy = Math.floor(k / cols) * CH;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const s = (y * CW + x) * 3, d = ((oy + y) * W + ox + x) * 4; img[d] = cv.color[s]; img[d + 1] = cv.color[s + 1]; img[d + 2] = cv.color[s + 2]; img[d + 3] = 255; }
});
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(out, encodePng(W, H, img));
console.log(`${out}: ${cells.map((c) => c.label).join(' | ')}; near ${tiers.near.length}, mid ${tiers.mid.length}, far ${tiers.far.length}, impostor ${tiers.impostor.length} triangles`);
