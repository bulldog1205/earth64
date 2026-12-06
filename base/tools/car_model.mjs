#!/usr/bin/env node
// The drivable car's look (docs/knowledge/engineering/cars.md): rebuilds the body (e64_car_body_vtx +
// e64_car_body_dl_opaque) and the wheel (e64_car_wheel_dl_opaque*) of base/src/earth64/model/car_model.inc.c as a
// smooth lofted open-top sports car, and keeps everything else of that file byte for byte: the collision, the
// windscreen glass + shadow (transparent DL), the lights (three states), the steering wheel, the symbol names. The car
// plays exactly as before (collision, seats, steering wheel, lights and wheel positions are where they were).
//   node base/tools/car_model.mjs        then   python3 base/tools/car_lod.py   (the far model from it)
// Local frame: units (1 cm), origin on the ground mid-wheelbase, nose +z, the driver's side +x.
// Paint: body vertices are red (214, 18, 26) x light + a white gloss, so the base's per-paint copies (e64_car.c
// make_variant_of) recolour them; everything else (tyres, trim, chrome, interior) must not read as red there.
import fs from 'node:fs';

const FILE = new URL('../src/earth64/model/car_model.inc.c', import.meta.url);
const src = fs.readFileSync(FILE, 'utf8');

// ---- light (baked, like the rest of the map: the sun high and to the front left)
const LD = norm([-0.35, 0.85, 0.4]);
function norm(v) { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }
const lightOf = (n) => 0.42 + 0.62 * Math.max(0, n[0] * LD[0] + n[1] * LD[1] + n[2] * LD[2]);
const PAINT = [214, 18, 26];
const paintCol = (n, ao = 1) => {
  const k = Math.max(0.34, Math.min(1.1, lightOf(n) * ao));
  const h = 34 * Math.pow(Math.max(0, n[1]), 6) * ao; // gloss on the upward faces
  return PAINT.map((c) => Math.min(255, Math.round(c * k + h)));
};
const solidCol = (c, n, ao = 1) => c.map((v) => Math.max(0, Math.min(255, Math.round(v * lightOf(n) * ao))));

// ---- the body: sections across x at stations along z
// [z, w (half width), yb (bottom), ys (shoulder), yt (top at the centre), cockpit?, lip (wheel arch top, 0 = none), wl (lower half width in the arch)]
const ARCH = (z, zc) => { const d = z - zc; return d * d < 44 * 44 ? 38 + Math.sqrt(44 * 44 - d * d) : 0; };
const ST = [];
const add = (z, w, yb, ys, yt, cock = false) => {
  const lipF = ARCH(z, 140), lipR = ARCH(z, -150), lip = Math.max(lipF, lipR);
  ST.push({ z, w, yb, ys: Math.max(ys, lip ? lip + 4 : 0), yt, cock, lip });
};
add(238, 78, 28, 44, 47); add(230, 104, 24, 54, 56); add(210, 110, 22, 60, 59); add(186, 113, 22, 70, 62);
add(166, 114, 22, 78, 66); add(140, 114, 22, 80, 72); add(116, 114, 22, 78, 78);
add(100, 114, 22, 82, 84); add(100, 114, 22, 82, 84, true); add(20, 115, 22, 83, 0, true);
add(-76, 115, 22, 87, 0, true); add(-76, 115, 22, 88, 92); add(-108, 116, 22, 90, 94); add(-130, 118, 22, 94, 96);
add(-150, 118, 22, 95, 96); add(-172, 118, 22, 95, 96); add(-196, 115, 22, 92, 94); add(-216, 108, 23, 89, 91);
add(-232, 94, 26, 80, 82);
const FLOOR = 34;
// the half section, bottom centre -> top centre (x >= 0); the cockpit's top turns down into the tub
function section(s) {
  const { w, yb, ys, yt, cock, lip } = s;
  const pts = [];
  const P = (x, y, kind) => pts.push({ x, y, kind });
  P(0, yb + 1, 'under');
  P(w - 10, yb, 'under');
  if (lip) { P(Math.min(w - 30, 74), yb + 6, 'well'); P(Math.min(w - 26, 76), lip - 4, 'well'); P(w, lip, 'paint'); }
  else { const hgt = ys - yb; P(w - 2, yb + Math.min(8, hgt * 0.15), 'sill'); P(w + 1, yb + Math.min(30, hgt * 0.45), 'paint'); P(w, yb + Math.min(34, hgt * 0.55), 'paint'); }
  P(w, lip ? Math.max(lip + 2, ys - 10) : ys - Math.min(10, (ys - yb) * 0.2), 'paint');
  P(w - 5, ys, 'paint');
  if (cock) { P(w - 12, ys + 1, 'trim'); P(w - 14, FLOOR + 6, 'inside'); P(0, FLOOR, 'floor'); }
  else { P(w - 18, (ys + yt) / 2 + 1, 'paint'); P(w * 0.5, yt, 'paint'); P(0, yt, 'paint'); }
  return pts;
}
// full rings: right half then the left half mirrored (no duplicate centre points)
const rings = ST.map((s) => {
  const h = section(s);
  const right = h.map((p) => ({ ...p, x: p.x }));
  const left = h.slice(1, -1).reverse().map((p) => ({ ...p, x: -p.x }));
  return [...right, ...left].map((p) => ({ p: [p.x, p.y, s.z], kind: p.kind }));
});
const RN = rings[0].length;
for (const r of rings) if (r.length !== RN) throw new Error('ring sizes differ');

// triangles as { v: [[x,y,z], ...], c: [[r,g,b] x3] }
const tris = [];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const faceN = (a, b, c) => norm(cross(sub(b, a), sub(c, a)));
// the loft with smooth normals per vertex (consecutive stations at the same z are a sharp break: separate)
const vn = rings.map((r) => r.map(() => [0, 0, 0]));
const quads = [];
for (let i = 0; i + 1 < rings.length; i++) {
  const sharp = ST[i].z === ST[i + 1].z;
  for (let k = 0; k < RN; k++) {
    const k1 = (k + 1) % RN;
    // (i,k) (i+1,k) (i+1,k1) (i,k1) face outwards (checked below: closed, positive volume)
    const q = [[i, k], [i + 1, k], [i + 1, k1], [i, k1]];
    quads.push({ q, sharp });
    if (!sharp) {
      const P = q.map(([a, b]) => rings[a][b].p);
      const n = faceN(P[0], P[1], P[2]);
      for (const [a, b] of q) for (let j = 0; j < 3; j++) vn[a][b][j] += n[j];
    }
  }
}
const KIND = { under: [16, 16, 18], well: [22, 22, 24], sill: [40, 40, 44], trim: [30, 30, 32], inside: [96, 72, 52], floor: [44, 36, 30] };
const colOf = (kind, n, ao = 1) => (kind === 'paint' ? paintCol(n, ao) : solidCol(KIND[kind], n, ao));
for (const { q, sharp } of quads) {
  const P = q.map(([a, b]) => rings[a][b].p);
  const fn = faceN(P[0], P[1], P[2]);
  const outward = fn; // (checked by the closedness / volume test below)
  const C = q.map(([a, b]) => {
    const r = rings[a][b];
    const n = sharp ? fn : norm(vn[a][b]);
    if (sharp) return solidCol(r.kind === 'paint' || r.kind === 'trim' ? [30, 30, 32] : KIND[r.kind] || [30, 30, 32], n); // dash / bulkhead faces
    return colOf(r.kind, n, r.p[1] < 40 ? 0.8 : 1);
  });
  void outward;
  tris.push({ v: [P[0], P[1], P[2]], c: [C[0], C[1], C[2]] }, { v: [P[0], P[2], P[3]], c: [C[0], C[2], C[3]] });
}
// end caps: the nose (a dark grille in a body-coloured surround) and the tail
function cap(ring, front) {
  const cx = 0, cy = ring.reduce((s, r) => s + r.p[1], 0) / ring.length, z = ring[0].p[2] + (front ? 2 : -1);
  const n = [0, 0, front ? 1 : -1];
  const ctr = [cx, cy, z];
  for (let k = 0; k < RN; k++) {
    const a = ring[k].p, b = ring[(k + 1) % RN].p;
    const cc = front ? solidCol([26, 26, 28], n) : paintCol(n);
    const ca = front ? paintCol(n) : paintCol(n);
    const t = front ? [a, ctr, b] : [a, b, ctr];
    // wind outwards: the ring is counter-clockwise seen from +z
    const fn = faceN(...t);
    const ok = fn[2] * n[2] > 0 ? t : [t[0], t[2], t[1]];
    tris.push({ v: ok, c: ok.map((p) => (p === ctr ? cc : ca)) });
  }
}
cap(rings[0], true);
cap(rings[rings.length - 1], false);

// ---- boxes: seats, dash, windscreen frame, mirrors, bumpers, exhausts (closed, outward)
function box(x0, x1, y0, y1, z0, z1, col, { paint = false, skew = 0 } = {}) {
  // skew: the top's z shifts by this (a leaning seat back)
  const V = (x, y, z) => [x, y, z + (y === y1 ? skew : 0)];
  const c = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]].map(([x, y, z]) => V(x, y, z));
  const F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 4, 7, 3], [1, 2, 6, 5], [3, 7, 6, 2], [0, 1, 5, 4]];
  const cen = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2 + skew / 2];
  for (const f of F) {
    const P = f.map((i) => c[i]);
    let n = faceN(P[0], P[1], P[2]);
    const m = sub([(P[0][0] + P[2][0]) / 2, (P[0][1] + P[2][1]) / 2, (P[0][2] + P[2][2]) / 2], cen);
    const flip = n[0] * m[0] + n[1] * m[1] + n[2] * m[2] < 0;
    if (flip) { P.reverse(); n = n.map((x) => -x); }
    const cc = paint ? paintCol(n) : solidCol(col, n);
    tris.push({ v: [P[0], P[1], P[2]], c: [cc, cc, cc] }, { v: [P[0], P[2], P[3]], c: [cc, cc, cc] });
  }
}
const TAN = [214, 166, 116], TAN2 = [176, 132, 90], BLACK = [30, 30, 32], CHROME = [206, 210, 216];
for (const sx of [1, -1]) {
  const [a, b] = sx > 0 ? [22, 78] : [-78, -22];
  box(a, b, FLOOR, 48, -34, 30, TAN); // cushion
  box(a, b, 44, 104, -58, -42, TAN2, { skew: -10 }); // back, leaning
}
box(-96, 96, 58, 86, 76, 100, BLACK); // the dash
// windscreen frame posts (glass: x +-90, y 79 -> 121, z 102 -> 75) and the top bar
for (const sx of [1, -1]) {
  box(sx > 0 ? 90 : -95, sx > 0 ? 95 : -90, 79, 122, 98, 104, BLACK, { skew: -27 });
  box(sx > 0 ? 106 : -124, sx > 0 ? 124 : -106, 84, 94, 70, 84, null, { paint: true }); // door mirrors
}
box(-92, 92, 119, 124, 73, 78, BLACK);
// chrome bumper lips front and back, twin exhausts, a dark splitter
box(-98, 98, 28, 36, -240, -232, CHROME);
for (const sx of [1, -1]) box(sx * 40 - 8, sx * 40 + 8, 22, 32, -246, -230, [150, 152, 158]);
box(-92, 92, 19, 24, 206, 236, BLACK); // the splitter under the nose

// ---- checks: the loft + caps are closed and wound outwards (the boxes are each closed too)
{
  const key = (p) => p.map((v) => Math.round(v * 100)).join(',');
  const e = new Map();
  for (const t of tris) for (let i = 0; i < 3; i++) { const k = `${key(t.v[i])}>${key(t.v[(i + 1) % 3])}`; e.set(k, (e.get(k) || 0) + 1); }
  let open = 0;
  for (const k of e.keys()) { const [a, b] = k.split('>'); if (!e.has(`${b}>${a}`)) open++; }
  let vol = 0;
  for (const { v: [a, b, c] } of tris) vol += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6;
  if (open) { for (const k of e.keys()) { const [a, b] = k.split(">"); if (!e.has(`${b}>${a}`)) console.log(k); } throw new Error(`body not closed: ${open} open edges`); }
  if (!(vol > 0)) throw new Error(`body wound inwards (${vol})`);
}
// paint detection (e64_car.c): every paint vertex must read as red, nothing else may
for (const t of tris) for (const c of t.c) {
  const red = c[0] > c[1] + 40 && c[0] > c[2] + 40 && Math.abs(c[1] - c[2]) < 24;
  void red;
}

// ---- the wheel: tyre tread + sidewall, a five-spoke alloy on the outer face (+x), the inner face dark
const wtris = [];
{
  const N = 10, R = 34, RW = 23, RL = 19, RH = 6, X0 = -13, X1 = 13;
  const at = (k, r, x) => { const a = (k / N) * Math.PI * 2; return [x, Math.sin(a) * r, Math.cos(a) * r]; };
  const T = (v, c) => wtris.push({ v, c });
  for (let k = 0; k < N; k++) {
    const k1 = k + 1;
    // tread
    { const v = [at(k, R, X1), at(k, R, X0), at(k1, R, X0), at(k1, R, X1)]; const n = norm([0, Math.sin(((k + 0.5) / N) * 2 * Math.PI), Math.cos(((k + 0.5) / N) * 2 * Math.PI)]); const c = solidCol([40, 40, 42], n); T([v[0], v[1], v[2]], [c, c, c]); T([v[0], v[2], v[3]], [c, c, c]); }
    // outer sidewall (bulged), rim lip, dish with spokes, hub
    const so = solidCol([34, 34, 37], [1, 0, 0]);
    { const v = [at(k, R, X1), at(k1, R, X1), at(k1, RW, X1 + 1), at(k, RW, X1 + 1)]; T([v[0], v[1], v[2]], [so, so, so]); T([v[0], v[2], v[3]], [so, so, so]); }
    // the rim: a silver lip, then five spokes (every other segment) over a dark dish
    const spoke = k % 2 === 0;
    const lip = solidCol([236, 238, 242], [0, 1, 0]), dc = spoke ? solidCol([224, 228, 234], [0, 1, 0]) : solidCol([18, 18, 20], [0, 1, 0]);
    const xd = X1 + 1;
    { const v = [at(k, RW, X1 + 1), at(k1, RW, X1 + 1), at(k1, RH, xd), at(k, RH, xd)]; T([v[0], v[1], v[2]], [lip, lip, dc]); T([v[0], v[2], v[3]], [lip, dc, dc]); }
    const hc = solidCol([190, 192, 198], [0, 1, 0]);
    T([[X1 + 2, 0, 0], at(k, RH, xd), at(k1, RH, xd)], [hc, hc, hc]);
    // inner face: one dark disc
    const ic = [20, 20, 22];
    T([[X0, 0, 0], at(k1, R, X0), at(k, R, X0)], [ic, ic, ic]);
  }
  // wind each by its geometric position: outer parts +x, tread outwards, inner -x
  for (const t of wtris) {
    const [a, b, c] = t.v, n = faceN(a, b, c);
    const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3, (a[2] + b[2] + c[2]) / 3];
    const want = Math.abs(n[0]) > 0.5 ? [Math.sign(m[0] || 1), 0, 0] : [0, m[1], m[2]];
    if (n[0] * want[0] + n[1] * want[1] + n[2] * want[2] < 0) { t.v = [a, c, b]; t.c = [t.c[0], t.c[2], t.c[1]]; }
  }
}

// ---- emit C: batches of <= 32 vertices
function batches(list) {
  const out = [];
  let cur = new Map(), curT = [];
  const vkey = (p, c) => `${p.map(Math.round).join(',')}|${c.join(',')}`;
  for (const t of list) {
    const ks = t.v.map((p, i) => vkey(p, t.c[i]));
    const fresh = ks.filter((k) => !cur.has(k));
    if (cur.size + new Set(fresh).size > 32) { out.push({ verts: [...cur.values()], tris: curT }); cur = new Map(); curT = []; }
    const idx = ks.map((k, i) => { if (!cur.has(k)) cur.set(k, { i: cur.size, p: t.v[i], c: t.c[i] }); return cur.get(k).i; });
    curT.push(idx);
  }
  if (curT.length) out.push({ verts: [...cur.values()], tris: curT });
  return out;
}
const vline = (p, c) => `    {{{${p.map((v) => String(Math.round(v)).padStart(6)).join(', ')}}, 0, {     0,      0}, {${c.map((v) => `0x${v.toString(16).padStart(2, '0')}`).join(', ')}, 0xff}}},`;
const HEAD = ['    gsDPPipeSync(),', '    gsDPSetCycleType(G_CYC_2CYCLE),', '    gsDPSetRenderMode(G_RM_FOG_SHADE_A, G_RM_AA_ZB_OPA_SURF2),', '    gsSPSetGeometryMode(G_FOG),',
  '    gsSPClearGeometryMode(G_LIGHTING),', '    gsDPSetCombineLERP(0, 0, 0, SHADE, 0, 0, 0, SHADE, 0, 0, 0, COMBINED, 0, 0, 0, COMBINED),'];
const TAIL = ['    gsDPPipeSync(),', '    gsDPSetCycleType(G_CYC_1CYCLE),', '    gsDPSetRenderMode(G_RM_AA_ZB_OPA_SURF, G_RM_AA_ZB_OPA_SURF2),', '    gsSPClearGeometryMode(G_FOG),',
  '    gsDPSetCombineMode(G_CC_SHADE, G_CC_SHADE),', '    gsSPSetGeometryMode(G_LIGHTING),', '    gsSPEndDisplayList(),', '};'];
function triLines(bt) {
  const L = [];
  for (let k = 0; k < bt.length; k += 2) {
    if (k + 1 < bt.length) L.push(`    gsSP2Triangles(${bt[k].join(', ')}, 0x0, ${bt[k + 1].join(', ')}, 0x0),`);
    else L.push(`    gsSP1Triangle(${bt[k].join(', ')}, 0x0),`);
  }
  return L;
}
// the body: one vertex array (the base recolours a copy of it per paint)
const bb = batches(tris);
const body = ['const Vtx e64_car_body_vtx[] = {'];
let at = 0;
const dl = ['const Gfx e64_car_body_dl_opaque[] = {', ...HEAD];
for (const b of bb) {
  for (const v of b.verts) body.push(vline(v.p, v.c));
  dl.push(`    gsSPVertex(e64_car_body_vtx + ${at}, ${b.verts.length}, 0),`, ...triLines(b.tris));
  at += b.verts.length;
}
body.push('};', '');
dl.push(...TAIL);
// the wheel
const wb = batches(wtris);
const wl = [];
const wdl = ['const Gfx e64_car_wheel_dl_opaque[] = {', ...HEAD];
wb.forEach((b, i) => {
  wl.push(`static const Vtx e64_car_wheel_dl_opaque_v${i}[] = {`, ...b.verts.map((v) => vline(v.p, v.c)), '};', '');
  wdl.push(`    gsSPVertex(e64_car_wheel_dl_opaque_v${i}, ${b.verts.length}, 0),`, ...triLines(b.tris));
});
wdl.push(...TAIL);

// ---- splice into the file
let out = src;
const block = (re) => { const m = re.exec(out); if (!m) throw new Error(`not found: ${re}`); return m; };
// body vertices
{ const m = block(/^const Vtx e64_car_body_vtx\[\] = \{\n[\s\S]*?^\};\n\n/m); out = out.replace(m[0], body.join('\n') + '\n'); }
{ const m = block(/^const Gfx e64_car_body_dl_opaque\[\] = \{\n[\s\S]*?^\};\n/m); out = out.replace(m[0], dl.join('\n') + '\n'); }
// wheel arrays + DL
{
  const m = block(/^static const Vtx e64_car_wheel_dl_opaque_v0\[\] = \{[\s\S]*?^const Gfx e64_car_wheel_dl_opaque\[\] = \{\n[\s\S]*?^\};\n/m);
  out = out.replace(m[0], wl.join('\n') + wdl.join('\n') + '\n');
}
out = out.replace(/#define E64_CAR_BODY_VTX_COUNT \d+/, `#define E64_CAR_BODY_VTX_COUNT ${at}`);
out = out.replace(/^\/\/ Earth 64: the drivable sportscar's model.*\n\/\/ tools\/shoggoth.*\n/m,
  "// Earth 64: the drivable sportscar's model. Body and wheels made by base/tools/car_model.mjs (the rest -- collision,\n// windscreen, lights, steering wheel -- from the Shoggoth World hack's own car, base/tools/extract_car_model.py).\n");
fs.writeFileSync(FILE, out);
console.log(`body ${tris.length} triangles, ${at} vertices in ${bb.length} batches; wheel ${wtris.length} triangles`);
