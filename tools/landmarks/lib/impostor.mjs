// The impostor: two crossed cut-out cards (x-y and z-y planes through the model's centre), textured with
// orthographic renders of the far model (front: seen from +z, side: seen from +x), lit by the default light.
// One 64 x 64 CI4 texture: the left half the front view, the right half the side view.
import { makeCanvas, renderTris } from '../../../tests/n64/preview.mjs';
import { makeLight } from '../../../web/js/n64/light.js';
import { assetTris } from '../../../web/js/n64/lmplace.js';
import { samplerOf } from './render.mjs';
import { Canvas, pack } from './tex.mjs';

export function renderImpostor(A, bb, { W = 32, Hh = 64 } = {}) {
  const L = makeLight(null, {});
  const S = 4; // supersampling
  const views = [];
  const [x0, y0, z0, x1, y1, z1] = bb;
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  for (const side of [false, true]) {
    const hw = side ? (z1 - z0) / 2 : (x1 - x0) / 2, hh = (y1 - y0) / 2, cy = (y0 + y1) / 2;
    const cv = makeCanvas(W * S, Hh * S, [0, 0, 0]);
    const P = {
      near: -1e9,
      toClip: side
        ? (v) => [(-(v.z - cz)) / hw, (v.y - cy) / hh, -v.x / 1e5, 1] // seen from +x: screen right = -z (north)
        : (v) => [(v.x - cx) / hw, (v.y - cy) / hh, -v.z / 1e5, 1],
    };
    const tris = [];
    const samplers = new Map();
    for (const t of assetTris(A, 'far')) {
      const m = t.m;
      let tex = null;
      if (m.tex) { if (!samplers.has(m.tex)) samplers.set(m.tex, samplerOf(A.textures[m.tex], m.cms, m.cmt)); tex = samplers.get(m.tex); }
      tris.push({
        v: t.v.map((v) => { const k = L.shade(v.n, { ao: 0.4 + 0.6 * v.ao }).map((x) => Math.min(1, x * (m.lum || 1))); return { x: v.p[0], y: v.p[1], z: v.p[2], s: v.uv[0], t: v.uv[1], r: v.c[0] * k[0], g: v.c[1] * k[1], b: v.c[2] * k[2], a: 255 }; }),
        tex, combine: m.tex ? (m.layer === 4 ? 'texA' : 'tex') : undefined, layer: m.layer === 5 ? 1 : m.layer, cull: false,
      });
    }
    renderTris(cv, P, tris);
    views.push(cv);
  }
  // downsample into the 128 x 128 texture (a texel is opaque when most of its samples hit the model)
  const out = new Canvas(W * 2, Hh, [128, 128, 128]);
  views.forEach((cv, vi) => {
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) {
      let r = 0, g = 0, b = 0, n = 0;
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        const k = (y * S + j) * cv.w + x * S + i;
        if (cv.depth[k] === Infinity) continue;
        r += cv.color[k * 3]; g += cv.color[k * 3 + 1]; b += cv.color[k * 3 + 2]; n++;
      }
      const o = y * out.w + vi * W + x;
      if (n * 2 >= S * S) { out.rgb.set([r / n, g / n, b / n], o * 3); out.alpha[o] = 255; } else out.alpha[o] = 0;
    }
  });
  const texture = pack(out, 'ci4'); // (64 x 64 CI4: 2 KB, fits TMEM with its palette)
  // the cards: front (x-y plane at z = cz) uses u 0..W, side (z-y plane at x = cx) uses u W..2W; double-sided
  const q = A.q, Q = 1 / q;
  const pos = [], uv = [], idx = [];
  const add = (p, s, t) => { pos.push(...p.map((v) => Math.round(v * Q))); uv.push(s, t); return pos.length / 3 - 1; };
  const quad = (a, b, c, d) => idx.push(a, b, c, a, c, d);
  {
    const a = add([x0, y0, cz], 0.5, Hh - 0.5), b = add([x1, y0, cz], W - 0.5, Hh - 0.5), c = add([x1, y1, cz], W - 0.5, 0.5), d = add([x0, y1, cz], 0.5, 0.5);
    quad(a, b, c, d);
    const e = add([cx, y0, z1], W + 0.5, Hh - 0.5), f = add([cx, y0, z0], 2 * W - 0.5, Hh - 0.5), g = add([cx, y1, z0], 2 * W - 0.5, 0.5), h = add([cx, y1, z1], W + 0.5, 0.5);
    quad(e, f, g, h);
  }
  const n = pos.length / 3;
  const nrm = new Int8Array(n * 3); for (let i = 0; i < n; i++) nrm[i * 3 + 1] = 127; // (lit as if facing up: the light is baked in)
  const col = new Uint8Array(n * 4).fill(255);
  return { texture: { fmt: texture.fmt, w: texture.w, h: texture.h, bytes: texture.bytes, palette: texture.palette }, group: { pos: Int16Array.from(pos), nrm, col, uv: Float32Array.from(uv), idx: Uint16Array.from(idx) } };
}
