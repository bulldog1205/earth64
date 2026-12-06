#!/usr/bin/env node
// The "EARTH 64" title logo (docs/knowledge/engineering/boot-and-logo.md): chunky, rounded, extruded toy
// letters, designed here from scratch (no font): every glyph is a few hand-placed shapes (polygons, rounded
// boxes, discs, arcs) rasterised, rounded with exact distance transforms (convex corners opened, concave corners
// filleted), traced back into smooth outlines, then extruded with a rounded bevel and baked vertex lighting.
// "EARTH" sits on a gentle arch, each letter its own toy colour; the big "64" below is painted as a little
// planet (an ocean-and-continents CI4 texture on its faces).
//
//   node base/tools/logo_model.mjs                 writes base/src/earth64/model/logo_model.inc.c
//   node base/tools/logo_model.mjs --preview DIR   + software renders (several angles, the zoom curve) as PNGs
//
// Logo space: x right, y up, z towards the camera (the intro camera stands at z 3200, fov 45). Units as SM64's.
// Every glyph's vertices are relative to its pivot (bottom centre), so the base can hop / squash each letter.
import fs from 'node:fs';
import path from 'node:path';
import { triangulate, simplifyRing, signedArea } from '../../web/js/n64/geom.js';
import { encodePng } from '../../tools/scene_io.mjs';

const OUT = new URL('../src/earth64/model/logo_model.inc.c', import.meta.url);

// ------------------------------------------------------------------------------------------ the glyphs
// Design units: cap height 100, baseline y 0. Shapes are added ('+') or cut ('-') in order.
const P = (...pts) => ({ k: 'poly', pts });
const RB = (x0, y0, x1, y1, r = 0) => ({ k: 'rbox', x0, y0, x1, y1, r });
const C = (cx, cy, r) => ({ k: 'disc', cx, cy, r });
const ARC = (cx, cy, r0, r1, a0, a1) => ({ k: 'arc', cx, cy, r0, r1, a0, a1 }); // annulus r0..r1, angles in degrees (ccw from +x)

const GLYPHS = {
  E: { w: 70, ops: [['+', RB(0, 0, 34, 100)], ['+', RB(0, 0, 70, 27)], ['+', RB(0, 38, 62, 62)], ['+', RB(0, 73, 68, 100)]] },
  A: { w: 96, ops: [['+', P([0, 0], [32, 0], [48, 60], [64, 0], [96, 0], [64, 100], [32, 100])], ['+', RB(20, 15, 76, 37)],
    ['-', P([36, 37], [60, 37], [48, 80])]] },
  R: { w: 88, ops: [['+', RB(0, 0, 34, 100)], ['+', RB(0, 40, 80, 100, 30)], ['-', RB(34, 60, 54, 81, 8)],
    ['+', P([30, 48], [54, 0], [88, 0], [64, 52])]] },
  T: { w: 84, ops: [['+', RB(0, 71, 84, 100)], ['+', RB(26, 0, 59, 100)]] },
  H: { w: 88, ops: [['+', RB(0, 0, 34, 100)], ['+', RB(54, 0, 88, 100)], ['+', RB(0, 37, 88, 63)]] },
  6: { w: 90, ops: [['+', C(45, 36, 37)], ['-', C(45, 36, 13)],
    ['+', ARC(72, 48, 40, 64, 92, 205)], ['+', RB(8, 30, 36, 58)]] },
  4: { w: 94, ops: [['+', P([0, 24], [58, 24], [58, 0], [90, 0], [90, 100], [52, 100], [0, 44])], ['+', RB(56, 22, 94, 48)],
    ['-', P([30, 48], [58, 48], [58, 80])]] },
};

// rounding (design units): convex corners, concave fillets
const ROUND_CONVEX = 9, ROUND_CONCAVE = 5;
const RES = 6; // raster px per design unit

// ------------------------------------------------------------------------------------------ the layout
// colours: the front's base colour per letter (the sides are a darker, more saturated version of it)
const COL = { red: [238, 36, 40], yellow: [255, 196, 22], green: [40, 186, 72], blue: [34, 120, 236], orange: [255, 128, 20],
  purple: [150, 70, 220], ocean: [40, 110, 230] };
const WORD = [
  { ch: 'E', col: COL.red }, { ch: 'A', col: COL.yellow }, { ch: 'R', col: COL.green },
  { ch: 'T', col: COL.blue }, { ch: 'H', col: COL.red },
];
const WORD_SCALE = 5.8, WORD_GAP = 1.5, ARCH_R = 3600, WORD_BASE_Y = 130, WORD_DEPTH = 120, WORD_BEVEL = 22;
const NUM_SCALE = 8.0, NUM_GAP = -1, NUM_BASE_Y = -840, NUM_DEPTH = 160, NUM_BEVEL = 30;
// little per-letter tilts / hops (degrees, design units) for a hand-made, bouncy look
const TILT = { E: 1, A: -2, R: 2, T: -3, H: 3, 6: -4, 4: 3 };
const HOP = { E: 0, A: 4, R: -2, T: 3, H: 0, 6: 0, 4: 3 };

// light (baked): from the upper left, in front
const L = norm([-0.45, 0.72, 0.53]);
function norm(v) { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); }
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const clamp8 = (v) => Math.max(0, Math.min(255, Math.round(v)));

// ------------------------------------------------------------------------------------------ raster + SDF
function rasterGlyph(g) {
  const pad = 24;
  const W = Math.ceil((g.w + 2 * pad) * RES), H = Math.ceil((100 + 2 * pad) * RES);
  const m = new Uint8Array(W * H);
  const ox = -pad, oy = -pad; // design coords of pixel (0,0)'s corner
  const inside = (s, x, y) => {
    switch (s.k) {
      case 'rbox': {
        const r = s.r; const cx = Math.max(s.x0 + r, Math.min(s.x1 - r, x)), cy = Math.max(s.y0 + r, Math.min(s.y1 - r, y));
        return x >= s.x0 && x <= s.x1 && y >= s.y0 && y <= s.y1 && (r <= 0 || Math.hypot(x - cx, y - cy) <= r);
      }
      case 'disc': return Math.hypot(x - s.cx, y - s.cy) <= s.r;
      case 'arc': {
        const d = Math.hypot(x - s.cx, y - s.cy); if (d < s.r0 || d > s.r1) return false;
        let a = Math.atan2(y - s.cy, x - s.cx) * 180 / Math.PI; if (a < 0) a += 360;
        return a >= s.a0 && a <= s.a1;
      }
      case 'poly': {
        let c = false; const p = s.pts;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
        }
        return c;
      }
    }
    return false;
  };
  for (let py = 0; py < H; py++) {
    for (let px = 0; px < W; px++) {
      const x = ox + (px + 0.5) / RES, y = oy + (py + 0.5) / RES;
      let v = 0;
      for (const [op, s] of g.ops) if (inside(s, x, y)) v = op === '+' ? 1 : 0;
      m[py * W + px] = v;
    }
  }
  return { W, H, m, ox, oy };
}

// exact squared Euclidean distance transform (Felzenszwalb & Huttenlocher) to the set where f == 0
function edt(W, H, isSite) {
  const INF = 1e20, f = new Float64Array(Math.max(W, H)), d = new Float64Array(Math.max(W, H));
  const v = new Int32Array(Math.max(W, H)), z = new Float64Array(Math.max(W, H) + 1);
  const out = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) out[i] = isSite(i) ? 0 : INF;
  const pass = (n, get, set) => {
    for (let q = 0; q < n; q++) f[q] = get(q);
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s;
      for (;;) { const r = v[k]; s = ((f[q] + q * q) - (f[r] + r * r)) / (2 * q - 2 * r); if (s <= z[k]) { k--; if (k < 0) { k = 0; break; } } else break; }
      if (k === 0 && s <= z[0]) { v[0] = q; z[0] = -INF; z[1] = INF; continue; }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + f[r]; }
    for (let q = 0; q < n; q++) set(q, d[q]);
  };
  for (let x = 0; x < W; x++) pass(H, (q) => out[q * W + x], (q, val) => { out[q * W + x] = val; });
  for (let y = 0; y < H; y++) pass(W, (q) => out[y * W + q], (q, val) => { out[y * W + q] = val; });
  return out;
}

// signed distance (design units, negative inside) of a mask
function sdf(W, H, m) {
  const dIn = edt(W, H, (i) => m[i] === 0); // inside pixels: distance to the nearest outside one
  const dOut = edt(W, H, (i) => m[i] === 1);
  const s = new Float64Array(W * H);
  for (let i = 0; i < W * H; i++) s[i] = (m[i] ? -(Math.sqrt(dIn[i]) - 0.5) : Math.sqrt(dOut[i]) - 0.5) / RES;
  return s;
}

function roundMask(r) {
  let { W, H, m } = r;
  const thr = (s, f) => { const o = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) o[i] = f(s[i]) ? 1 : 0; return o; };
  // fillet concave corners: close (dilate, erode)
  m = thr(sdf(W, H, m), (d) => d <= ROUND_CONCAVE);
  m = thr(sdf(W, H, m), (d) => d <= -ROUND_CONCAVE);
  // round convex corners: open (erode, dilate)
  m = thr(sdf(W, H, m), (d) => d <= -ROUND_CONVEX);
  m = thr(sdf(W, H, m), (d) => d <= ROUND_CONVEX);
  return { ...r, m, s: sdf(W, H, m) };
}

// marching squares on the SDF at level `iso` -> closed rings in design coordinates
function contours(r, iso = 0) {
  const { W, H, s, ox, oy } = r;
  const val = (x, y) => s[y * W + x] - iso;
  const P2 = (px, py) => [ox + (px + 0.5) / RES, oy + (py + 0.5) / RES];
  // edges: id = horizontal (x,y)-(x+1,y): 2*(y*W+x); vertical (x,y)-(x,y+1): 2*(y*W+x)+1
  const pt = new Map();
  const edgePt = (id) => {
    if (pt.has(id)) return pt.get(id);
    const k = id >> 1, x = k % W, y = (k / W) | 0, vert = id & 1;
    const a = val(x, y), b = vert ? val(x, y + 1) : val(x + 1, y);
    const t = a / (a - b);
    const p0 = P2(x, y), p1 = vert ? P2(x, y + 1) : P2(x + 1, y);
    const p = [p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t];
    pt.set(id, p); return p;
  };
  const next = new Map(); // directed segments: inside on the right (the rings are reversed below)
  for (let y = 0; y < H - 1; y++) {
    for (let x = 0; x < W - 1; x++) {
      const a = val(x, y) < 0, b = val(x + 1, y) < 0, c = val(x + 1, y + 1) < 0, d = val(x, y + 1) < 0;
      const code = (a ? 1 : 0) | (b ? 2 : 0) | (c ? 4 : 0) | (d ? 8 : 0);
      if (code === 0 || code === 15) continue;
      const eB = 2 * (y * W + x), eR = 2 * (y * W + x + 1) + 1, eT = 2 * ((y + 1) * W + x), eL = 2 * (y * W + x) + 1;
      // corners: a (x,y) b (x+1,y) c (x+1,y+1) d (x,y+1); y grows upwards in design space
      const segs = {
        1: [[eL, eB]], 2: [[eB, eR]], 3: [[eL, eR]], 4: [[eR, eT]], 5: [[eL, eT], [eR, eB]], 6: [[eB, eT]], 7: [[eL, eT]],
        8: [[eT, eL]], 9: [[eT, eB]], 10: [[eT, eR], [eB, eL]], 11: [[eT, eR]], 12: [[eR, eL]], 13: [[eR, eB]], 14: [[eB, eL]],
      }[code];
      for (const [p, q] of segs) next.set(p, q);
    }
  }
  const rings = [];
  const seen = new Set();
  for (const start of next.keys()) {
    if (seen.has(start)) continue;
    const ring = [];
    let e = start;
    while (!seen.has(e) && next.has(e)) { seen.add(e); ring.push(edgePt(e)); e = next.get(e); }
    if (ring.length >= 8) rings.push(ring.reverse()); // inside on the left: outer rings counter-clockwise
  }
  return rings;
}

function sampleSdf(r, x, y) {
  const fx = (x - r.ox) * RES - 0.5, fy = (y - r.oy) * RES - 0.5;
  const x0 = Math.max(0, Math.min(r.W - 2, Math.floor(fx))), y0 = Math.max(0, Math.min(r.H - 2, Math.floor(fy)));
  const tx = fx - x0, ty = fy - y0, s = r.s, W = r.W;
  const a = s[y0 * W + x0], b = s[y0 * W + x0 + 1], c = s[(y0 + 1) * W + x0], d = s[(y0 + 1) * W + x0 + 1];
  return a * (1 - tx) * (1 - ty) + b * tx * (1 - ty) + c * (1 - tx) * ty + d * tx * ty;
}
function gradSdf(r, x, y) {
  const h = 1.5 / RES;
  const gx = sampleSdf(r, x + h, y) - sampleSdf(r, x - h, y), gy = sampleSdf(r, x, y + h) - sampleSdf(r, x, y - h);
  const l = Math.hypot(gx, gy) || 1;
  return [gx / l, gy / l];
}

// ------------------------------------------------------------------------------------------ the earth texture
// 64 x 64 CI4: ocean shades, coast, land shades, ice; smooth value noise continents (deterministic)
const TEX_W = 64, TEX_H = 64;
const PAL = [
  [16, 58, 150], [22, 74, 176], [30, 94, 204], [44, 118, 226], [70, 150, 240], [120, 196, 250], // 0-5 ocean deep -> shallow
  [232, 216, 150], // 6 beach
  [92, 190, 64], [64, 168, 52], [44, 140, 46], [30, 112, 44], [140, 170, 70], [170, 140, 80], // 7-12 land
  [236, 244, 255], [200, 220, 240], [255, 255, 255], // 13-15 ice / cloud
];
function hash(ix, iy, seed) { let h = (ix * 374761393 + iy * 668265263 + seed * 2246822519) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, per, seed) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const s = (t) => t * t * (3 - 2 * t);
  const h = (a, b) => hash(((a % per) + per) % per, ((b % per) + per) % per, seed);
  const a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1);
  return a + (b - a) * s(fx) + (c - a) * s(fy) + (a - b - c + d) * s(fx) * s(fy);
}
function fbm(u, v, seed) { // periodic over [0,1)
  let t = 0, amp = 0.5, f = 2;
  for (let o = 0; o < 4; o++) { t += amp * vnoise(u * f, v * f, f, seed + o); amp *= 0.5; f *= 2; }
  return t;
}
function earthTexture() {
  const idx = new Uint8Array(TEX_W * TEX_H);
  const land = new Float64Array(TEX_W * TEX_H), shade = new Float64Array(TEX_W * TEX_H);
  for (let y = 0; y < TEX_H; y++) {
    for (let x = 0; x < TEX_W; x++) {
      const u = x / TEX_W, v = y / TEX_H;
      land[y * TEX_W + x] = fbm(u, v, 11);
      shade[y * TEX_W + x] = fbm(u, v, 23);
    }
  }
  // ~44 % land
  const thr = [...land].sort((a, b) => a - b)[Math.floor(land.length * 0.56)];
  for (let i = 0; i < idx.length; i++) {
    const d = land[i] - thr;
    let c;
    if (d < 0) c = d > -0.018 ? 5 : d > -0.045 ? 4 : d > -0.09 ? 3 : d > -0.14 ? 2 : 1;
    else if (d < 0.014) c = 6;
    else if (d > 0.13) c = 12;
    else c = [7, 8, 9, 10, 11][Math.min(4, Math.floor(shade[i] * 5.5 - 0.6 + d * 4))] ?? 8;
    idx[i] = c;
  }
  return idx;
}

// ------------------------------------------------------------------------------------------ mesh building
// a vertex: { p: [x,y,z] (pivot-relative), c: [r,g,b], uv: [s,t] | null }
function shadeCol(base, n, kind) {
  const nl = Math.max(0, dot(n, L));
  if (kind === 'side') {
    // the extruded sides: darker and a little more saturated, lit by the same light
    const k = 0.34 + 0.38 * nl;
    return base.map((v, i) => clamp8(v * k * (i === 0 && base[0] > 200 ? 1 : 0.95)));
  }
  // bevel / front: bright, a soft highlight where the bevel faces the light
  const H = norm([L[0], L[1], L[2] + 1]);
  const spec = Math.pow(Math.max(0, dot(n, H)), 24) * 120;
  const k = 0.62 + 0.48 * nl;
  return base.map((v) => clamp8(v * k + spec));
}

function buildGlyph(ch, base, opts) {
  const g = GLYPHS[ch];
  const r = roundMask(rasterGlyph(g));
  let rings = contours(r, 0).map((ring) => simplifyRing(ring, opts.tol));
  rings = rings.filter((ring) => Math.abs(signedArea(ring)) > 4);
  const outer = rings.filter((ring) => signedArea(ring) > 0), holes = rings.filter((ring) => signedArea(ring) < 0);
  const S = opts.scale, depth = opts.depth, bev = opts.bevel, B = bev / S; // bevel in design units
  const piv = [g.w / 2, 0];
  const tris = [];
  const toLocal = (x, y) => [(x - piv[0]) * S, (y - piv[1]) * S];
  const uvOf = opts.uv ? (x, y) => opts.uv(x, y) : () => null;
  const STEPS = opts.steps; // bevel segments
  for (const ring of rings) {
    const n = ring.length;
    const nrm = ring.map(([x, y]) => gradSdf(r, x, y));
    // ring k = 0..STEPS: phi from 0 (side) to 90 deg (front)
    const ringPts = [];
    for (let k = 0; k <= STEPS; k++) {
      const phi = (k / STEPS) * Math.PI / 2;
      const inset = B * (1 - Math.cos(phi)), z = bev * Math.sin(phi);
      ringPts.push(ring.map(([x, y], i) => {
        const [nx, ny] = nrm[i];
        const dx = x - nx * inset, dy = y - ny * inset;
        const nn = norm([nx * Math.cos(phi), ny * Math.cos(phi), Math.sin(phi)]);
        const [lx, ly] = toLocal(dx, dy);
        return { p: [lx, ly, z], c: shadeCol(opts.bevelCol || base, nn, 'bevel'), uv: opts.bevelCol ? null : uvOf(dx, dy), n: nn };
      }));
    }
    // the sides: z = -depth .. 0, outward normals
    const sideTop = ring.map(([x, y], i) => { const [nx, ny] = nrm[i]; const [lx, ly] = toLocal(x, y); return { p: [lx, ly, 0], c: shadeCol(opts.sideCol, [nx, ny, 0], 'side'), uv: null }; });
    const sideBot = ring.map(([x, y], i) => { const [nx, ny] = nrm[i]; const [lx, ly] = toLocal(x, y); return { p: [lx, ly, -depth], c: shadeCol(opts.sideCol, [nx, ny, -0.3], 'side').map((v) => clamp8(v * 0.7)), uv: null }; });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      quad(tris, sideBot[i], sideBot[j], sideTop[j], sideTop[i], 'side');
      for (let k = 0; k < STEPS; k++) quad(tris, ringPts[k][i], ringPts[k][j], ringPts[k + 1][j], ringPts[k + 1][i], 'bevel');
    }
  }
  // the front face: the innermost rings, triangulated; a linear gradient (lighter at the top)
  const fr = (ring) => ring.map(([x, y]) => { const [nx, ny] = gradSdf(r, x, y); return [x - nx * B, y - ny * B]; });
  for (const o of outer) {
    const hs = holes.filter((h) => pointIn(h[0], o));
    const { pts, tris: ft } = triangulate(fr(o), hs.map(fr));
    const vs = pts.map(([x, y]) => {
      const [lx, ly] = toLocal(x, y);
      const t = y / 100; // 0 bottom .. 1 top
      const k = 0.86 + 0.26 * t;
      return { p: [lx, ly, bev], c: base.map((v) => clamp8(v * k + 26 * t)), uv: uvOf(x, y) };
    });
    for (const [a, b, c] of ft) tris.push({ v: [vs[a], vs[b], vs[c]], part: 'front' });
  }
  return { ch, tris, w: g.w, rings, r };
}

function pointIn(p, ring) {
  let c = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    if ((ring[i][1] > p[1]) !== (ring[j][1] > p[1]) && p[0] < (ring[j][0] - ring[i][0]) * (p[1] - ring[i][1]) / (ring[j][1] - ring[i][1]) + ring[i][0]) c = !c;
  }
  return c;
}

// two triangles, wound so that their normal points the way the surface faces (outwards / towards +z)
function quad(tris, a, b, c, d, part) {
  tris.push(orient({ v: [a, b, c], part }));
  tris.push(orient({ v: [a, c, d], part }));
}
function orient(t) {
  // the ring order (inside on the left, y up) makes a, b, c counter-clockwise seen from outside already;
  // keep a check: flip when the geometric normal disagrees with the vertices' mean outward direction
  const [a, b, c] = t.v.map((v) => v.p);
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const want = t.v.reduce((s, v) => (v.n ? [s[0] + v.n[0], s[1] + v.n[1], s[2] + v.n[2]] : s), [0, 0, 0]);
  if (Math.hypot(...want) > 0 && dot(n, want) < 0) t.v = [t.v[0], t.v[2], t.v[1]];
  return t;
}

// ------------------------------------------------------------------------------------------ the whole logo
export function buildLogo() {
  const glyphs = [];
  // EARTH on an arch: letters' bottom centres on a circle of radius ARCH_R whose top is at WORD_BASE_Y
  const widths = WORD.map((l) => GLYPHS[l.ch].w * WORD_SCALE);
  const total = widths.reduce((a, b) => a + b, 0) + WORD_GAP * WORD_SCALE * (WORD.length - 1);
  let x = -total / 2;
  WORD.forEach((l, i) => {
    const cx = x + widths[i] / 2;
    x += widths[i] + WORD_GAP * WORD_SCALE;
    const ang = Math.asin(cx / ARCH_R);
    const px = ARCH_R * Math.sin(ang), py = WORD_BASE_Y - ARCH_R * (1 - Math.cos(ang)) + HOP[l.ch] * WORD_SCALE;
    const side = l.col.map((v) => v * 0.9);
    const gl = buildGlyph(l.ch, l.col, { scale: WORD_SCALE, depth: WORD_DEPTH, bevel: WORD_BEVEL, tol: 0.35, steps: 2, sideCol: side });
    glyphs.push({ ...gl, pivot: [px, py, (i % 2) * 40], rot: -ang * 180 / Math.PI + TILT[l.ch], name: l.ch });
  });
  // 64: one planar texture across both digits
  const nw = [GLYPHS[6].w, GLYPHS[4].w].map((w) => w * NUM_SCALE);
  const ntot = nw[0] + nw[1] + NUM_GAP * NUM_SCALE;
  let nx = -ntot / 2;
  ['6', '4'].forEach((ch, i) => {
    const cx = nx + nw[i] / 2;
    nx += nw[i] + NUM_GAP * NUM_SCALE;
    const left = cx - nw[i] / 2;
    // uv: texels across the pair (design x -> logo x), 64 texels over the whole "64"
    const uv = (dx, dy) => {
      const lx = left + dx * NUM_SCALE + ntot / 2, ly = dy * NUM_SCALE;
      return [lx / ntot * TEX_W, (1 - ly / (100 * NUM_SCALE)) * TEX_H * 0.8 + 6];
    };
    const gl = buildGlyph(ch, [255, 255, 255], { scale: NUM_SCALE, depth: NUM_DEPTH, bevel: NUM_BEVEL, tol: 0.3, steps: 2, sideCol: [50, 120, 235], bevelCol: [150, 214, 255], uv });
    glyphs.push({ ...gl, pivot: [cx, NUM_BASE_Y + HOP[ch] * NUM_SCALE, 0], rot: TILT[ch], name: ch, textured: true });
  });
  return { glyphs, tex: earthTexture() };
}

// ------------------------------------------------------------------------------------------ display lists
// greedy batches of <= 32 distinct vertices, triangles in order
function pack(tris) {
  const batches = [];
  let cur = null;
  const key = (v) => v.p.map(Math.round).join(',') + '|' + v.c.join(',') + '|' + (v.uv ? v.uv.map((x) => Math.round(x * 32)).join(',') : '');
  for (const t of tris) {
    const ks = t.v.map(key);
    if (!cur || ks.filter((k) => !cur.map.has(k)).length + cur.verts.length > 32) { cur = { verts: [], map: new Map(), tris: [] }; batches.push(cur); }
    const ids = t.v.map((v, i) => { if (!cur.map.has(ks[i])) { cur.map.set(ks[i], cur.verts.length); cur.verts.push(v); } return cur.map.get(ks[i]); });
    // drop degenerate triangles (after rounding to integer units)
    const pr = ids.map((i) => cur.verts[i].p.map(Math.round));
    const u = [pr[1][0] - pr[0][0], pr[1][1] - pr[0][1], pr[1][2] - pr[0][2]], w = [pr[2][0] - pr[0][0], pr[2][1] - pr[0][1], pr[2][2] - pr[0][2]];
    if (Math.hypot(u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]) < 0.5) continue;
    cur.tris.push(ids);
  }
  return batches.filter((b) => b.tris.length);
}

function cLogo(logo) {
  const L = [];
  L.push('// Earth 64: the "EARTH 64" title logo. Generated by base/tools/logo_model.mjs -- do not edit.');
  L.push('// Original design (hand-made letter shapes, no font); lives in the intro\'s segment 7 (levels/intro/leveldata.c).');
  L.push('');
  // the texture + palette
  const tex = logo.tex;
  L.push('ALIGNED8 static const Texture e64_logo_earth_ci4[] = {');
  const bytes = [];
  for (let i = 0; i < tex.length; i += 2) bytes.push((tex[i] << 4) | tex[i + 1]);
  for (let i = 0; i < bytes.length; i += 16) L.push('    ' + bytes.slice(i, i + 16).map((b) => '0x' + b.toString(16).padStart(2, '0')).join(', ') + ',');
  L.push('};');
  L.push('ALIGNED8 static const Texture e64_logo_earth_pal[] = {');
  const pal = PAL.map(([r, g, b]) => ((r >> 3) << 11) | ((g >> 3) << 6) | ((b >> 3) << 1) | 1);
  L.push('    ' + pal.map((v) => `0x${(v >> 8).toString(16).padStart(2, '0')}, 0x${(v & 255).toString(16).padStart(2, '0')}`).join(', ') + ',');
  L.push('};');
  L.push('');
  let nTris = 0, nVtx = 0;
  const glyphInfo = [];
  logo.glyphs.forEach((g, gi) => {
    const name = `e64_logo_g${gi}`;
    const parts = g.textured ? [['tex', g.tris.filter((t) => t.part === 'front')], ['col', g.tris.filter((t) => t.part !== 'front')]] : [['col', g.tris]];
    const vtxLines = [];
    const dl = [];
    let vi = 0;
    for (const [kind, tris] of parts) {
      if (kind === 'tex') {
        dl.push('    gsDPSetTextureLUT(G_TT_RGBA16),');
        dl.push('    gsDPLoadTLUT_pal16(0, e64_logo_earth_pal),');
        dl.push('    gsDPLoadTextureBlock_4b(e64_logo_earth_ci4, G_IM_FMT_CI, 64, 64, 0, G_TX_WRAP | G_TX_NOMIRROR, G_TX_WRAP | G_TX_NOMIRROR, 6, 6, G_TX_NOLOD, G_TX_NOLOD),');
        dl.push('    gsSPTexture(0xFFFF, 0xFFFF, 0, G_TX_RENDERTILE, G_ON),');
        dl.push('    gsDPSetCombineMode(G_CC_MODULATERGB, G_CC_MODULATERGB),');
      } else if (g.textured) {
        dl.push('    gsDPPipeSync(),');
        dl.push('    gsSPTexture(0xFFFF, 0xFFFF, 0, G_TX_RENDERTILE, G_OFF),');
        dl.push('    gsDPSetTextureLUT(G_TT_NONE),');
        dl.push('    gsDPSetCombineMode(G_CC_SHADE, G_CC_SHADE),');
      }
      for (const b of pack(tris)) {
        const start = vi;
        for (const v of b.verts) {
          const [x, y, z] = v.p.map(Math.round);
          const [s, t] = v.uv ? v.uv.map((q) => Math.max(-32768, Math.min(32767, Math.round(q * 32)))) : [0, 0];
          vtxLines.push(`    {{{ ${x}, ${y}, ${z} }, 0, { ${s}, ${t} }, { ${v.c[0]}, ${v.c[1]}, ${v.c[2]}, 0xFF }}},`);
          vi++;
        }
        dl.push(`    gsSPVertex(${name}_vtx + ${start}, ${b.verts.length}, 0),`);
        for (let i = 0; i < b.tris.length; i += 2) {
          const a = b.tris[i], c = b.tris[i + 1];
          dl.push(c ? `    gsSP2Triangles(${a.join(', ')}, 0x0, ${c.join(', ')}, 0x0),` : `    gsSP1Triangle(${a.join(', ')}, 0x0),`);
        }
        nTris += b.tris.length;
      }
    }
    if (g.textured) {
      dl.push('    gsDPPipeSync(),');
      dl.push('    gsSPTexture(0xFFFF, 0xFFFF, 0, G_TX_RENDERTILE, G_OFF),');
      dl.push('    gsDPSetTextureLUT(G_TT_NONE),');
      dl.push('    gsDPSetCombineMode(G_CC_SHADE, G_CC_SHADE),');
    }
    nVtx += vi;
    L.push(`// '${g.name}': pivot (${g.pivot.map(Math.round).join(', ')}), tilt ${g.rot.toFixed(1)} deg`);
    L.push(`static const Vtx ${name}_vtx[] = {`, ...vtxLines, '};');
    L.push(`const Gfx ${name}_dl[] = {`, ...dl, '    gsSPEndDisplayList(),', '};');
    L.push('');
    glyphInfo.push(g);
  });
  // setup / teardown
  L.push('const Gfx e64_logo_dl_begin[] = {');
  L.push('    gsDPPipeSync(),');
  L.push('    gsSPClearGeometryMode(G_LIGHTING | G_TEXTURE_GEN | G_FOG),');
  L.push('    gsSPSetGeometryMode(G_SHADE | G_SHADING_SMOOTH | G_ZBUFFER | G_CULL_BACK),');
  L.push('    gsDPSetCombineMode(G_CC_SHADE, G_CC_SHADE),');
  L.push('    gsDPSetTextureFilter(G_TF_BILERP),');
  L.push('    gsSPEndDisplayList(),');
  L.push('};');
  L.push('const Gfx e64_logo_dl_end[] = {');
  L.push('    gsDPPipeSync(),');
  L.push('    gsSPSetGeometryMode(G_LIGHTING),');
  L.push('    gsDPSetCombineMode(G_CC_SHADE, G_CC_SHADE),');
  L.push('    gsSPEndDisplayList(),');
  L.push('};');
  L.push('');
  L.push(`// ${logo.glyphs.length} glyphs, ${nTris} triangles, ${nVtx} vertices`);
  L.push('const Gfx *const e64_logo_glyph_dls[] = { ' + logo.glyphs.map((_, i) => `e64_logo_g${i}_dl`).join(', ') + ' };');
  // the glyphs' pivots and tilts, for the base's animation (x, y, tilt*10)
  L.push('const s16 e64_logo_glyph_pose[][4] = { // x, y, z, tilt (0.1 deg)');
  for (const g of logo.glyphs) L.push(`    { ${Math.round(g.pivot[0])}, ${Math.round(g.pivot[1])}, ${Math.round(g.pivot[2])}, ${Math.round(g.rot * 10)} }, // ${g.name}`);
  L.push('};');
  L.push('');
  return { text: L.join('\n'), nTris, nVtx };
}

// ------------------------------------------------------------------------------------------ software preview
// the scene as the base draws it: per glyph: R = logo rotation, then translate(pivot + hop) * rotZ(tilt) * scale(squash)
export function logoTriangles(logo, pose = {}) {
  const out = [];
  logo.glyphs.forEach((g, i) => {
    const gp = (pose.glyph && pose.glyph[i]) || { hop: 0, sx: 1, sy: 1 };
    const a = g.rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    for (const t of g.tris) {
      out.push({ ...t, tex: g.textured, v: t.v.map((v) => {
        const x = v.p[0] * gp.sx, y = v.p[1] * gp.sy, z = v.p[2];
        return { ...v, w: [g.pivot[0] + x * ca - y * sa, g.pivot[1] + gp.hop + x * sa + y * ca, g.pivot[2] + z] };
      }) });
    }
  });
  return out;
}

// the background, exactly as e64_logo.c draws it: a night-blue gradient (FILL rectangles) and 70 stars from a
// tiny LCG (positions in 320 x 240)
export const BG_TOP = [6, 10, 34], BG_BOTTOM = [18, 52, 120];
export function stars() {
  let seed = 0x2545F491;
  const rnd = () => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 16) & 0x7FFF; };
  const out = [];
  for (let i = 0; i < 70; i++) { const x = 4 + rnd() % 312, y = 10 + rnd() % 200, r = rnd(); out.push({ x, y, size: r % 7 === 0 ? 2 : 1, b: 110 + (r >> 3) % 146 }); }
  return out;
}
export function background(W, H) {
  const img = new Float32Array(W * H * 3);
  for (let y = 0; y < H; y++) {
    const t = Math.floor(y * 32 / H) / 31; // 32 bands, as the base draws them
    for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) img[(y * W + x) * 3 + c] = BG_TOP[c] + (BG_BOTTOM[c] - BG_TOP[c]) * t;
  }
  const k = W / 320;
  for (const st of stars()) {
    for (let y = Math.round(st.y * k); y < Math.round((st.y + st.size) * k); y++) for (let x = Math.round(st.x * k); x < Math.round((st.x + st.size) * k); x++) img.set([st.b, st.b, Math.min(255, st.b + 20)], (y * W + x) * 3);
  }
  return img;
}

export function render(logo, { W = 640, H = 480, yaw = 0, pitch = 0, scale = 1, camZ = 3200, fov = 45, ss = 2, pose = {}, fade = 1 } = {}) {
  const w = W * ss, h = H * ss;
  const col = background(w, h), zb = new Float32Array(w * h).fill(Infinity);
  const f = 1 / Math.tan(fov * Math.PI / 360);
  const cy = Math.cos(yaw * Math.PI / 180), sy = Math.sin(yaw * Math.PI / 180), cp = Math.cos(pitch * Math.PI / 180), sp = Math.sin(pitch * Math.PI / 180);
  const xf = ([x, y, z]) => {
    x *= scale; y *= scale; z *= scale;
    let X = x * cy + z * sy, Z = -x * sy + z * cy; let Y = y * cp - Z * sp; Z = y * sp + Z * cp;
    const dz = camZ - Z;
    return [w / 2 + (X / dz) * f * (h / 2), h / 2 - (Y / dz) * f * (h / 2), dz];
  };
  const tex = logo.tex;
  const texel = (s, t) => {
    // bilinear, wrap, like the RDP (texel centres at integer + 0.5 in 10.5 coords minus half)
    s -= 0.5; t -= 0.5;
    const s0 = Math.floor(s), t0 = Math.floor(t), fs = s - s0, ft = t - t0;
    const at = (a, b) => PAL[tex[(((b % TEX_H) + TEX_H) % TEX_H) * TEX_W + (((a % TEX_W) + TEX_W) % TEX_W)]];
    const c00 = at(s0, t0), c10 = at(s0 + 1, t0), c01 = at(s0, t0 + 1), c11 = at(s0 + 1, t0 + 1);
    return [0, 1, 2].map((k) => c00[k] * (1 - fs) * (1 - ft) + c10[k] * fs * (1 - ft) + c01[k] * (1 - fs) * ft + c11[k] * fs * ft);
  };
  for (const t of logoTriangles(logo, pose)) {
    const q = t.v.map((v) => xf(v.w));
    const area = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
    if (area >= 0) continue; // back face (screen y down: counter-clockwise on screen = negative here)
    const x0 = Math.max(0, Math.floor(Math.min(q[0][0], q[1][0], q[2][0]))), x1 = Math.min(w - 1, Math.ceil(Math.max(q[0][0], q[1][0], q[2][0])));
    const y0 = Math.max(0, Math.floor(Math.min(q[0][1], q[1][1], q[2][1]))), y1 = Math.min(h - 1, Math.ceil(Math.max(q[0][1], q[1][1], q[2][1])));
    const iz = q.map((p) => 1 / p[2]);
    for (let py = y0; py <= y1; py++) {
      for (let px = x0; px <= x1; px++) {
        const X = px + 0.5, Y = py + 0.5;
        const w0 = ((q[1][0] - X) * (q[2][1] - Y) - (q[2][0] - X) * (q[1][1] - Y)) / area;
        const w1 = ((q[2][0] - X) * (q[0][1] - Y) - (q[0][0] - X) * (q[2][1] - Y)) / area;
        const w2 = 1 - w0 - w1;
        if (w0 < 0 || w1 < 0 || w2 < 0) continue;
        const pz = 1 / (w0 * iz[0] + w1 * iz[1] + w2 * iz[2]);
        const i = py * w + px;
        if (pz >= zb[i]) continue;
        zb[i] = pz;
        const pw = [w0 * iz[0] * pz, w1 * iz[1] * pz, w2 * iz[2] * pz];
        let c = [0, 1, 2].map((k) => pw[0] * t.v[0].c[k] + pw[1] * t.v[1].c[k] + pw[2] * t.v[2].c[k]);
        if (t.tex && t.part === 'front' && t.v[0].uv) {
          const s = pw[0] * t.v[0].uv[0] + pw[1] * t.v[1].uv[0] + pw[2] * t.v[2].uv[0];
          const tt = pw[0] * t.v[0].uv[1] + pw[1] * t.v[1].uv[1] + pw[2] * t.v[2].uv[1];
          const tc = texel(s, tt);
          c = c.map((v, k) => v * tc[k] / 255);
        }
        col.set(c, i * 3);
      }
    }
  }
  // downsample
  const out = new Uint8ClampedArray(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    for (let k = 0; k < 3; k++) {
      let s = 0;
      for (let a = 0; a < ss; a++) for (let b = 0; b < ss; b++) s += col[((y * ss + a) * w + x * ss + b) * 3 + k];
      out[(y * W + x) * 4 + k] = s / (ss * ss) * fade;
    }
    out[(y * W + x) * 4 + 3] = 255;
  }
  return { W, H, data: out };
}

// the animation, exactly as e64_logo.c's e64_logo_geo_logo plays it (game frames, 30 a second)
export function animPose(fr) {
  const S = (deg) => Math.sin(deg * Math.PI / 180);
  let scale, yaw, pitch;
  if (fr < 24) {
    const t = (fr + 1) / 24, u = t - 1, c = 1.9;
    scale = 1 + (c + 1) * u * u * u + c * u * u; yaw = -50 * (1 - t) ** 2; pitch = 18 * (1 - t) ** 2;
  } else if (fr < 84) {
    const t = fr - 24; scale = 1; yaw = 8 * S(t * 360 / 72); pitch = 3 * S(t * 360 / 48);
  } else {
    const t = Math.min(1, (fr - 84) / 16); scale = 1 - t * t; yaw = 8 * S(60 * 360 / 72) + 70 * t * t; pitch = -10 * t;
  }
  const glyph = [];
  for (let i = 0; i < 7; i++) {
    const w = fr - 34 - i * 4;
    let hop = 0, sx = 1, sy = 1;
    if (w >= 0 && w < 12) { const u = w / 12; hop = 600 * u * (1 - u); sx = 0.94; sy = 1.08; }
    else if (w >= 12 && w < 18) { const k = Math.sin((w - 12) / 6 * Math.PI); sx = 1 + 0.12 * k; sy = 1 - 0.14 * k; }
    glyph.push({ hop, sx, sy });
  }
  // the script fades to black over 16 frames from frame 90
  const fade = fr < 90 ? 1 : Math.max(0, 1 - (fr - 90) / 16);
  return { scale, yaw, pitch, glyph, fade };
}

function savePng(file, img) { fs.writeFileSync(file, encodePng(img.W, img.H, img.data)); }

// ------------------------------------------------------------------------------------------ main
if (import.meta.url === `file://${process.argv[1]}`) {
  const logo = buildLogo();
  const { text, nTris, nVtx } = cLogo(logo);
  fs.writeFileSync(OUT, text);
  console.log(`logo_model.inc.c: ${logo.glyphs.length} glyphs, ${nTris} triangles, ${nVtx} vertices, ${(text.length / 1024).toFixed(0)} KB of C`);
  const pi = process.argv.indexOf('--preview');
  if (pi > 0) {
    const dir = process.argv[pi + 1];
    fs.mkdirSync(dir, { recursive: true });
    const views = [['front', {}], ['yaw20', { yaw: 20 }], ['yawm25', { yaw: -25, pitch: 8 }], ['pitch20', { pitch: -20 }], ['side60', { yaw: 60 }]];
    for (const [n, o] of views) savePng(path.join(dir, `sw_${n}.png`), render(logo, o));
    savePng(path.join(dir, 'sw_front_320.png'), render(logo, { W: 320, H: 240, ss: 3 }));
    // the animation: a strip of frames (zoom-in, wobble + the letters' hop wave, zoom-out + fade)
    const FR = [2, 6, 10, 16, 24, 38, 44, 50, 58, 84, 92, 98];
    const tw = 320, th = 240, strip = { W: tw * 4, H: th * 3, data: new Uint8ClampedArray(tw * 4 * th * 3 * 4) };
    FR.forEach((fr, k) => {
      const a = animPose(fr);
      const img = render(logo, { W: tw, H: th, ss: 2, yaw: a.yaw, pitch: a.pitch, scale: a.scale, pose: a, fade: a.fade });
      const ox = (k % 4) * tw, oy = Math.floor(k / 4) * th;
      for (let y = 0; y < th; y++) strip.data.set(img.data.subarray(y * tw * 4, (y + 1) * tw * 4), ((oy + y) * strip.W + ox) * 4);
    });
    savePng(path.join(dir, 'sw_strip.png'), strip);
    // the texture, 4x
    const T = { W: TEX_W * 4, H: TEX_H * 4, data: new Uint8ClampedArray(TEX_W * TEX_H * 64) };
    for (let y = 0; y < T.H; y++) for (let x = 0; x < T.W; x++) { const c = PAL[logo.tex[(y >> 2) * TEX_W + (x >> 2)]]; T.data.set([...c, 255], (y * T.W + x) * 4); }
    savePng(path.join(dir, 'sw_texture.png'), T);
    console.log('previews in', dir);
  }
}
