#!/usr/bin/env node
// Camera spots for the water close-ups (tests/world/water_shots.py): over the water, from the bank, at the quay wall,
// Mario swimming, under the surface, along the streams, at the waterfalls. Computed from the scene alone (prep.js +
// the scene's waterways), so the same spots serve a before / after comparison of two generator versions.
//   node tests/world/water_spots.mjs SCENE_DIR OUT_JSON [--max-lakes 3] [--max-streams 3]
import fs from 'fs';
import { loadScene } from '../../web/js/platform_node.js';
import { prepScene } from '../../web/js/n64/prep.js';

const [dir, out] = process.argv.slice(2);
const argOf = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; };
const scene = await loadScene(dir);
const P = prepScene(scene);
const U = P.U, W2 = P.W / 2 - 150, H2 = P.H / 2 - 150;
const inside = (x, z) => Math.abs(x) < W2 && Math.abs(z) < H2;
const g = (x, z) => P.height(x, z);
const spots = [];
const r = (v) => Math.round(v);
const add = (s) => spots.push({ ...s, pos: s.pos.map(r), focus: s.focus.map(r), ...(s.mario ? { mario: s.mario.map(r) } : {}) });

const lakes = [...P.lakes].filter((L) => !L.sea || L.ring.length).sort((a, b) => area(b) - area(a)).slice(0, argOf('--max-lakes', 3));
function area(L) { const [x0, z0, x1, z1] = L.bbox; return (x1 - x0) * (z1 - z0); }
const wet = (x, z) => P.lakes.some((L) => L.mask(x, z));
const levelAt = (x, z) => { let lv = -Infinity; for (const L of P.lakes) if (L.mask(x, z)) lv = Math.max(lv, L.level); return lv; };
lakes.forEach((L, li) => {
  // the deepest point and the lake's long axis (principal axis of its outline)
  let c = null, bd = -1;
  const [x0, z0, x1, z1] = L.bbox;
  for (let j = 1; j < 24; j++) for (let i = 1; i < 24; i++) {
    const x = x0 + ((x1 - x0) * i) / 24, z = z0 + ((z1 - z0) * j) / 24;
    if (!inside(x, z) || !L.mask(x, z)) continue;
    // (deep, but within ~35 m of a shore, and towards the level's centre: a sea's deepest point is far out)
    const d = Math.min(L.sampleDist(x, z), 35 * U) - Math.hypot(x, z) * 0.02;
    if (d > bd) { bd = d; c = [x, z]; }
  }
  if (!c) return;
  const pts = L.ring.filter(([x, z]) => inside(x, z));
  const mx = pts.reduce((a, p) => a + p[0], 0) / Math.max(1, pts.length), mz = pts.reduce((a, p) => a + p[1], 0) / Math.max(1, pts.length);
  let sxx = 0, szz = 0, sxz = 0;
  for (const [x, z] of pts) { sxx += (x - mx) ** 2; szz += (z - mz) ** 2; sxz += (x - mx) * (z - mz); }
  const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz);
  const d = [Math.cos(ang), Math.sin(ang)];
  const Lv = L.level;
  const tag = `${L.kind}${li}`;
  // over the water along its axis
  add({ kind: 'over', tag, pos: [c[0] - d[0] * 16 * U, Lv + 5 * U, c[1] - d[1] * 16 * U], focus: [c[0] + d[0] * 12 * U, Lv, c[1] + d[1] * 12 * U], mario: [c[0], Lv - 90, c[1]], showMario: true });
  // the nearest shore: march out in 16 directions
  let best = null;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2, ux = Math.cos(a), uz = Math.sin(a);
    for (let t = 0; t < 220 * U; t += 30) {
      const x = c[0] + ux * t, z = c[1] + uz * t;
      if (!inside(x, z)) break;
      if (!wet(x, z)) { if (!best || t < best.t) best = { t, s: [x, z], n: [ux, uz] }; break; }
    }
  }
  if (best) {
    const { s, n } = best;
    const land = [s[0] + n[0] * 6 * U, s[1] + n[1] * 6 * U];
    if (inside(...land) && !wet(...land)) {
      const gy = Math.max(g(...land), Lv);
      add({ kind: 'bank', tag, pos: [land[0] + n[0] * 3 * U, gy + 2.8 * U, land[1] + n[1] * 3 * U], focus: [s[0] - n[0] * 10 * U, Lv, s[1] - n[1] * 10 * U], mario: [s[0] + n[0] * 2.5 * U, gy + 60, s[1] + n[1] * 2.5 * U] });
    }
    // the bank / quay wall seen from the water, a little to the side
    const side = [-n[1], n[0]];
    add({ kind: 'quay', tag, pos: [s[0] - n[0] * 7 * U + side[0] * 4 * U, Lv + 1.7 * U, s[1] - n[1] * 7 * U + side[1] * 4 * U], focus: [s[0] + n[0] * 0.5 * U, Lv + 0.6 * U, s[1] + n[1] * 0.5 * U], mario: [s[0] - n[0] * 2.5 * U, Lv - 90, s[1] - n[1] * 2.5 * U], showMario: true });
    // Mario swimming towards the bank, the camera behind him
    const m = [s[0] - n[0] * 5 * U, s[1] - n[1] * 5 * U];
    add({ kind: 'swim', tag, pos: [m[0] - n[0] * 6 * U, Lv + 1.4 * U, m[1] - n[1] * 6 * U], focus: [m[0] + n[0] * 3 * U, Lv - 40, m[1] + n[1] * 3 * U], mario: [m[0], Lv - 90, m[1]], showMario: true });
  }
  // under the surface, looking along the bed
  const bed = g(c[0], c[1]);
  if (Lv - bed > 250) add({ kind: 'under', tag, pos: [c[0] - d[0] * 6 * U, Math.max(bed + 120, Lv - 2.2 * U), c[1] - d[1] * 6 * U], focus: [c[0] + d[0] * 8 * U, bed, c[1] + d[1] * 8 * U] });
});

// streams (scene.waterways outside the water areas): along the channel at its middle
const ways = (scene.waterways || []).map((w) => ({ ...w, pts: w.points.map(([x, z]) => [x * U, z * U]) }))
  .map((w) => ({ ...w, len: w.pts.reduce((a, p, i) => i ? a + Math.hypot(p[0] - w.pts[i - 1][0], p[1] - w.pts[i - 1][1]) : 0, 0) }))
  .filter((w) => w.len > 15 * U).sort((a, b) => b.len - a.len);
let ns = 0;
for (const w of ways) {
  if (ns >= argOf('--max-streams', 3)) break;
  // the point half way along, outside the water areas
  let acc = 0, mid = null, dir = null;
  for (let i = 1; i < w.pts.length && !mid; i++) {
    const a = w.pts[i - 1], b = w.pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (acc + l >= w.len / 2) { const f = (w.len / 2 - acc) / l; mid = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; dir = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
    acc += l;
  }
  if (!mid || !inside(...mid) || wet(...mid)) continue;
  if (spots.some((s) => s.kind === 'stream' && Math.hypot(s.focus[0] - mid[0], s.focus[2] - mid[1]) < 30 * U)) continue;
  const perp = [-dir[1], dir[0]];
  const cam = [mid[0] - dir[0] * 9 * U + perp[0] * (w.width / 2 + 3) * U, mid[1] - dir[1] * 9 * U + perp[1] * (w.width / 2 + 3) * U];
  const gy = g(mid[0], mid[1]);
  add({ kind: 'stream', tag: `${w.kind}${ns}`, pos: [cam[0], Math.max(g(...cam), gy) + 2.6 * U, cam[1]], focus: [mid[0] + dir[0] * 5 * U, gy, mid[1] + dir[1] * 5 * U], mario: [mid[0] + perp[0] * (w.width / 2 + 1.2) * U, Math.max(g(mid[0] + perp[0] * (w.width / 2 + 1.2) * U, mid[1] + perp[1] * (w.width / 2 + 1.2) * U), gy) + 60, mid[1] + perp[1] * (w.width / 2 + 1.2) * U], showMario: true });
  ns++;
}
// waterfalls / weirs mapped as points
for (const p of (scene.waterPoints || []).slice(0, 3)) {
  const x = p.x * U, z = p.z * U;
  if (!inside(x, z)) continue;
  const gy = g(x, z);
  // look from the lower side: probe the ground around for the lowest direction
  let low = null;
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2, q = [x + Math.cos(a) * 12 * U, z + Math.sin(a) * 12 * U]; if (!inside(...q)) continue; const h = g(...q); if (!low || h < low.h) low = { h, q }; }
  if (!low) continue;
  add({ kind: p.kind || 'fall', tag: p.kind, pos: [low.q[0], low.h + 3 * U, low.q[1]], focus: [x, (gy + low.h) / 2, z] });
}
// the whole water from above (the largest lake, or the longest stream)
if (lakes.length) {
  const L = lakes[0], [x0, z0, x1, z1] = L.bbox, c = [(Math.max(x0, -W2) + Math.min(x1, W2)) / 2, (Math.max(z0, -H2) + Math.min(z1, H2)) / 2];
  add({ kind: 'aerial', tag: L.kind, pos: [c[0] - 30 * U, L.level + 28 * U, c[1] - 30 * U], focus: [c[0], L.level, c[1]] });
}
fs.writeFileSync(out, JSON.stringify({ U, spots }, null, 1));
console.log(`${spots.length} spots: ${spots.map((s) => s.kind).join(' ')}`);
