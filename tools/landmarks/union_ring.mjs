#!/usr/bin/env node
// The union of several OSM reference outlines (tools/landmarks/osm_ref.mjs) as one ring in a model's frame -- for a
// landmark made of several OSM buildings (towers + links, a hall + its terraces) whose footprint must be one ring.
// Rasterised at --cell metres (0.25), the boundary traced (the largest component) and simplified (--tol, 0.4 m).
//   node tools/landmarks/union_ring.mjs <id> <way/1> <way/2> ... [--cell 0.25] [--tol 0.4] [--grow 0]
// (ODbL data: credit OSM.)
import fs from 'node:fs';
import { simplifyRing, signedArea, pointInPolygon } from '../../web/js/n64/geom.js';

const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? Number(args[i + 1]) : d; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const [id, ...els] = pos;
const cell = opt('--cell', 0.25), tol = opt('--tol', 0.4), grow = opt('--grow', 0);
const { SPEC } = await import(new URL(`./models/${id}.mjs`, import.meta.url));
const ref = JSON.parse(fs.readFileSync(`out/landmarks/ref/${id}.json`, 'utf8'));
const ox = (ref.lon - SPEC.lon) * ref.kx, oz = -(ref.lat - SPEC.lat) * ref.kz;
const b = ((SPEC.bearing || 0) * Math.PI) / 180;
const rings = els.map((el) => {
  const o = ref.items.find((i) => i.osm === el);
  if (!o) { console.error(`${el}: not in the reference`); process.exit(1); }
  return o.rings[0].map(([x, z]) => [x + ox, z + oz]).map(([x, z]) => [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)]);
});
let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
for (const r of rings) for (const [x, z] of r) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
x0 -= 2 + grow; z0 -= 2 + grow; x1 += 2 + grow; z1 += 2 + grow;
const nx = Math.ceil((x1 - x0) / cell), nz = Math.ceil((z1 - z0) / cell);
const m = new Uint8Array(nx * nz);
for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell; if (rings.some((r) => pointInPolygon(x, z, r))) m[j * nx + i] = 1; }
if (grow > 0) { // dilate (closes hairline gaps between parts that only touch)
  const g = Math.ceil(grow / cell), c = m.slice();
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) if (c[j * nx + i]) for (let dj = -g; dj <= g; dj++) for (let di = -g; di <= g; di++) { const a = i + di, bb = j + dj; if (a >= 0 && bb >= 0 && a < nx && bb < nz && di * di + dj * dj <= g * g) m[bb * nx + a] = 1; }
}
// trace the outer boundary of the component containing the first filled cell: walk the cell edges (square tracing)
const at = (i, j) => (i >= 0 && j >= 0 && i < nx && j < nz ? m[j * nx + i] : 0);
let si = -1, sj = -1;
for (let j = 0; j < nz && si < 0; j++) for (let i = 0; i < nx; i++) if (at(i, j)) { si = i; sj = j; break; }
// edges between filled and empty cells as directed segments (filled on the left), chained into a loop
const next = new Map();
const key = (i, j) => `${i},${j}`;
for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
  if (at(i, j) && !at(i, j - 1)) next.set(key(i + 1, j), [i, j]);     // top edge, walking -x
  if (at(i, j) && !at(i, j + 1)) next.set(key(i, j + 1), [i + 1, j + 1]); // bottom edge, walking +x
  if (at(i, j) && !at(i - 1, j)) next.set(key(i, j), [i, j + 1]);     // left edge, walking +z
  if (at(i, j) && !at(i + 1, j)) next.set(key(i + 1, j + 1), [i + 1, j]); // right edge, walking -z
}
const loop = [];
let cur = [si, sj];
for (let guard = 0; guard < 4 * nx * nz; guard++) {
  loop.push(cur);
  const n = next.get(key(...cur));
  if (!n) break;
  cur = n;
  if (cur[0] === si && cur[1] === sj) break;
}
let r = loop.map(([i, j]) => [x0 + i * cell, z0 + j * cell]);
r = simplifyRing(r, tol);
if (signedArea(r) > 0) r.reverse();
console.log(JSON.stringify(r.map((p) => p.map((v) => Math.round(v * 10) / 10))));
console.error(`${r.length} points, area ${Math.abs(signedArea(r)).toFixed(0)} m2`);
