// Software preview of a level blob: runs the blob's display lists through dlsim.js (so it shows
// exactly what the data encodes: vertices, colours, texture loads via emulated TMEM) and rasterises
// them into PNGs: a top-down orthographic view and perspective views.
//   node tests/n64/preview.mjs out/tmp/synth.blob out/preview [--top 1024] [--views] [--top-only]
//   (--top-only: just top.png, what the world suite's contact sheets show)
import fs from 'node:fs';
import path from 'node:path';
import { validateBlob } from '../../web/js/n64/dlsim.js';
import { encodePng } from '../../tools/scene_io.mjs';

export function makeCanvas(w, h, sky = [140, 186, 236]) {
  const color = new Float32Array(w * h * 3);
  const depth = new Float32Array(w * h).fill(Infinity);
  for (let i = 0; i < w * h; i++) color.set(sky, i * 3);
  return { w, h, color, depth };
}

export function toPng(cv) {
  const out = new Uint8ClampedArray(cv.w * cv.h * 4);
  for (let i = 0; i < cv.w * cv.h; i++) { out[i * 4] = cv.color[i * 3]; out[i * 4 + 1] = cv.color[i * 3 + 1]; out[i * 4 + 2] = cv.color[i * 3 + 2]; out[i * 4 + 3] = 255; }
  return encodePng(cv.w, cv.h, out);
}

// project: v -> [sx, sy, depth, invw] or null (behind)
function drawTri(cv, P, tri, pass) {
  const { combine } = tri;
  const xlu = tri.layer === 5;
  if ((pass === 'opaque' && (xlu || combine === 'texA')) || (pass === 'alpha' && combine !== 'texA') || (pass === 'xlu' && !xlu)) return;
  let pts = tri.v.map((v) => ({ ...v, c: P.toClip(v) }));
  // clip against the near plane (w > near)
  const near = P.near;
  const clip = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const ain = a.c[3] > near, bin = b.c[3] > near;
    if (ain) clip.push(a);
    if (ain !== bin) {
      const t = (near - a.c[3]) / (b.c[3] - a.c[3]);
      const L = (p, q) => p + (q - p) * t;
      clip.push({ s: L(a.s, b.s), t: L(a.t, b.t), r: L(a.r, b.r), g: L(a.g, b.g), b: L(a.b, b.b), a: L(a.a, b.a), c: a.c.map((v, k) => L(v, b.c[k])) });
    }
  }
  if (clip.length < 3) return;
  const scr = clip.map((p) => { const iw = 1 / p.c[3]; return { x: (p.c[0] * iw * 0.5 + 0.5) * cv.w, y: (0.5 - p.c[1] * iw * 0.5) * cv.h, z: p.c[2] * iw, iw, p }; });
  for (let k = 1; k + 1 < scr.length; k++) raster(cv, scr[0], scr[k], scr[k + 1], tri, pass);
}

function raster(cv, A, B, C, tri, pass) {
  const area = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x);
  if (Math.abs(area) < 1e-9) return;
  // back-face culling: F3DEX2 culls clockwise-on-screen triangles with G_CULL_BACK... we cull by sign
  if (tri.cull && area > 0) return;
  const x0 = Math.max(0, Math.floor(Math.min(A.x, B.x, C.x))), x1 = Math.min(cv.w - 1, Math.ceil(Math.max(A.x, B.x, C.x)));
  const y0 = Math.max(0, Math.floor(Math.min(A.y, B.y, C.y))), y1 = Math.min(cv.h - 1, Math.ceil(Math.max(A.y, B.y, C.y)));
  // (the same arithmetic in the same order as the first version -- the PNGs are byte-identical -- without a
  // closure and arrays per pixel: ~2x faster)
  const Ap = A.p, Bp = B.p, Cp = C.p, Aiw = A.iw, Biw = B.iw, Ciw = C.iw;
  const color = cv.color, depth = cv.depth, W = cv.w;
  const tex = tri.tex, texA = tri.combine === 'texA', texPrim = tri.combine === 'texPrim', shadePrim = tri.combine === 'shadePrim';
  const xlu = pass === 'xlu';
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const px = x + 0.5, py = y + 0.5;
    const w0 = ((B.x - px) * (C.y - py) - (B.y - py) * (C.x - px)) / area;
    const w1 = ((C.x - px) * (A.y - py) - (C.y - py) * (A.x - px)) / area;
    const w2 = 1 - w0 - w1;
    if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
    const z = w0 * A.z + w1 * B.z + w2 * C.z;
    const i = y * W + x;
    if (z >= depth[i]) continue;
    const iw = w0 * Aiw + w1 * Biw + w2 * Ciw;
    let r = (w0 * Ap.r * Aiw + w1 * Bp.r * Biw + w2 * Cp.r * Ciw) / iw;
    let g = (w0 * Ap.g * Aiw + w1 * Bp.g * Biw + w2 * Cp.g * Ciw) / iw;
    let b = (w0 * Ap.b * Aiw + w1 * Bp.b * Biw + w2 * Cp.b * Ciw) / iw;
    let alpha = 255;
    if (tex) {
      const tx = tex.sample((w0 * Ap.s * Aiw + w1 * Bp.s * Biw + w2 * Cp.s * Ciw) / iw, (w0 * Ap.t * Aiw + w1 * Bp.t * Biw + w2 * Cp.t * Ciw) / iw);
      if (texA && tx[3] < 128) continue;
      r = (r * tx[0]) / 255; g = (g * tx[1]) / 255; b = (b * tx[2]) / 255;
      if (texPrim) alpha = tri.prim[3];
      if (tri.combine === 'texPrimA') alpha = (tri.prim[3] * tx[3]) / 255;
    } else if (shadePrim) alpha = tri.prim[3];
    if (xlu) {
      const a = alpha / 255;
      color[i * 3] = color[i * 3] * (1 - a) + r * a;
      color[i * 3 + 1] = color[i * 3 + 1] * (1 - a) + g * a;
      color[i * 3 + 2] = color[i * 3 + 2] * (1 - a) + b * a;
    } else {
      color[i * 3] = r; color[i * 3 + 1] = g; color[i * 3 + 2] = b;
      depth[i] = z;
    }
  }
}

export function renderTris(cv, P, tris) {
  for (const pass of ['opaque', 'alpha', 'xlu']) for (const t of tris) drawTri(cv, P, t, pass);
  return cv;
}

// orthographic top-down: x right, z down (north up)
export function topCamera(x0, z0, x1, z1) {
  return { near: -1e9, toClip: (v) => [((v.x - x0) / (x1 - x0)) * 2 - 1, -(((v.z - z0) / (z1 - z0)) * 2 - 1), -v.y / 100000, 1] };
}

export function perspCamera(eye, at, fovDeg = 50, aspect = 4 / 3, near = 20) {
  const f = norm(sub(at, eye));
  const r = norm(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const t = 1 / Math.tan((fovDeg * Math.PI) / 360);
  return {
    near,
    toClip: (v) => {
      const d = [v.x - eye[0], v.y - eye[1], v.z - eye[2]];
      const cx = dot(d, r), cy = dot(d, u), cz = dot(d, f);
      return [(cx * t) / aspect, cy * t, (cz * cz) / 100000, cz];
    },
  };
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };

// markers for objects in the top view
export function drawObjects(cv, P, objs) {
  const colors = { 1: [255, 40, 200], 2: [255, 220, 0], 3: [255, 0, 0], 4: [255, 255, 255], 6: [0, 255, 0] };
  for (const o of objs) {
    const c = P.toClip({ x: o.x, y: o.y, z: o.z });
    const sx = Math.round((c[0] * 0.5 + 0.5) * cv.w), sy = Math.round((0.5 - c[1] * 0.5) * cv.h);
    const r = o.type === 4 ? 5 : 3;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (Math.abs(x) + Math.abs(y) > r) continue;
      const px = sx + x, py = sy + y;
      if (px < 0 || py < 0 || px >= cv.w || py >= cv.h) continue;
      cv.color.set(Math.abs(x) + Math.abs(y) === r ? [0, 0, 0] : colors[o.type] || [0, 255, 255], (py * cv.w + px) * 3);
    }
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [blobPath, outDir = 'out/preview'] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const blob = new Uint8Array(fs.readFileSync(blobPath));
  fs.mkdirSync(outDir, { recursive: true });
  const v = validateBlob(blob, { collect: true });
  console.log(`errors: ${v.errors.length}`, v.errors.slice(0, 5), `warnings: ${v.warnings.length}`, v.warnings.slice(0, 5));
  const h = v.header;
  const e = h.extent;
  const topN = 1024;
  const cv = makeCanvas(topN, topN, h.sky.slice(0, 3));
  const P = topCamera(-e, -e, e, e);
  renderTris(cv, P, v.tris);
  drawObjects(cv, P, h.objectList);
  fs.writeFileSync(path.join(outDir, 'top.png'), toPng(cv));
  if (process.argv.includes('--top-only')) { console.log('wrote', outDir); process.exit(0); }
  const [sx, sy, sz] = h.spawn;
  const yaw = (h.spawnYaw / 65536) * Math.PI * 2;
  const fx = Math.sin(yaw), fz = Math.cos(yaw);
  const top = Math.max(...h.chunks.map((c) => c.maxY));
  const views = {
    street: [[sx - fx * 300, sy + 220, sz - fz * 300], [sx + fx * 2000, sy + 150, sz + fz * 2000]],
    aerial: [[sx - fx * 4500, sy + 3200, sz - fz * 4500], [sx, sy, sz]],
    overview: [[-e * 0.95, Math.max(top, sy) + e * 0.35, e * 0.95], [0, sy, 0]],
  };
  for (const [name, [eye, at]] of Object.entries(views)) {
    const c2 = makeCanvas(640, 480, h.sky.slice(0, 3));
    renderTris(c2, perspCamera(eye, at), v.tris);
    fs.writeFileSync(path.join(outDir, `${name}.png`), toPng(c2));
  }
  console.log('wrote', outDir);
}
