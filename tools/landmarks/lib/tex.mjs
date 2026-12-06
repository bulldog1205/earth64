// Procedural texture painting for landmarks (our own work: no photos). A Canvas holds float RGB + 1-bit alpha;
// painters return canvases, pack() reduces them to the N64 formats the compiler loads (CI4 / CI8 with a palette,
// RGBA16; cut-outs: the last palette entry transparent, like texlib.js).
import { quantize, u16be, packTexels, rgba5551 } from '../../../web/js/n64/texture.js';

export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
// smooth value noise in [0, 1]
export function noise2(seed = 1) {
  const h = (x, y) => { let n = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const sm = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = sm(x - xi), fy = sm(y - yi);
    const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}
export const hex = (s) => { const v = parseInt(s.replace('#', ''), 16); return [(v >> 16) & 255, (v >> 8) & 255, v & 255]; };
export const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const scale = (a, s) => [a[0] * s, a[1] * s, a[2] * s];

export class Canvas {
  constructor(w, h, c = [255, 255, 255]) {
    this.w = w; this.h = h;
    this.rgb = new Float32Array(w * h * 3);
    this.alpha = new Uint8Array(w * h).fill(255);
    this.fill(c);
  }
  set(x, y, c, a = 1) {
    x = ((x % this.w) + this.w) % this.w; y = ((y % this.h) + this.h) % this.h;
    const k = (y * this.w + x) * 3;
    if (a >= 1) { this.rgb[k] = c[0]; this.rgb[k + 1] = c[1]; this.rgb[k + 2] = c[2]; }
    else { this.rgb[k] += (c[0] - this.rgb[k]) * a; this.rgb[k + 1] += (c[1] - this.rgb[k + 1]) * a; this.rgb[k + 2] += (c[2] - this.rgb[k + 2]) * a; }
    this.alpha[y * this.w + x] = 255;
  }
  get(x, y) { x = ((x % this.w) + this.w) % this.w; y = ((y % this.h) + this.h) % this.h; const k = (y * this.w + x) * 3; return [this.rgb[k], this.rgb[k + 1], this.rgb[k + 2]]; }
  fill(c) { for (let i = 0; i < this.w * this.h; i++) { this.rgb[i * 3] = c[0]; this.rgb[i * 3 + 1] = c[1]; this.rgb[i * 3 + 2] = c[2]; } this.alpha.fill(255); return this; }
  // per-pixel: fn(x, y, [r, g, b]) -> [r, g, b] | null (unchanged)
  // (keeps the alpha: cut-outs stay cut)
  map(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = fn(x, y, this.get(x, y)); if (c) { const k = (y * this.w + x) * 3; this.rgb[k] = c[0]; this.rgb[k + 1] = c[1]; this.rgb[k + 2] = c[2]; } } return this; }
  // a shape by coverage: inside(x, y) with x, y in pixel units (centre of pixel = +0.5), 4x4 supersampled
  shape(inside, c, { ss = 4, wrap = true } = {}) {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      let n = 0;
      for (let j = 0; j < ss; j++) for (let i = 0; i < ss; i++) if (inside(x + (i + 0.5) / ss, y + (j + 0.5) / ss)) n++;
      if (n) this.set(x, y, typeof c === 'function' ? c(x, y) : c, n / (ss * ss));
    }
    void wrap;
    return this;
  }
  rect(x0, y0, w, h, c) { return this.shape((x, y) => x >= x0 && x < x0 + w && y >= y0 && y < y0 + h, c); }
  ellipse(cx, cy, rx, ry, c) { return this.shape((x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1, c); }
  ring(cx, cy, r0, r1, c) { return this.shape((x, y) => { const d = Math.hypot(x - cx, y - cy); return d >= r0 && d <= r1; }, c); }
  line(x0, y0, x1, y1, wd, c) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    return this.shape((x, y) => { const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2)); return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= wd / 2; }, c);
  }
  poly(pts, c) {
    return this.shape((x, y) => { let inn = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inn = !inn; } return inn; }, c);
  }
  // an arched opening: x0..x1, from yBottom up to the spring line ySpring, round (or pointed) top
  archShape(x0, x1, yBottom, ySpring, pointed = false) {
    const cx = (x0 + x1) / 2, hw = (x1 - x0) / 2;
    return (x, y) => {
      if (x < x0 || x > x1 || y > yBottom) return false;
      if (y >= ySpring) return true;
      if (!pointed) return Math.hypot(x - cx, (y - ySpring) / 1) <= hw;
      const R = hw * 1.6; // (equilateral-ish)
      return Math.hypot(x - (x0 + R), y - ySpring) <= R && Math.hypot(x - (x1 - R), y - ySpring) <= R;
    };
  }
  arch(x0, x1, yBottom, ySpring, c, pointed = false) { return this.shape(this.archShape(x0, x1, yBottom, ySpring, pointed), c); }
  // multiply by noise: amount 0..1, feature size in pixels
  grain(amount = 0.1, size = 3, seed = 7) {
    const N = noise2(seed), r = rng(seed);
    return this.map((x, y, c) => { const v = 1 + amount * ((N(x / size, y / size) - 0.5) * 1.4 + (r() - 0.5) * 0.6); return [c[0] * v, c[1] * v, c[2] * v]; });
  }
  // vertical gradient multiply: top factor -> bottom factor
  shadeV(top = 1, bottom = 1) { return this.map((x, y, c) => { const t = this.h > 1 ? y / (this.h - 1) : 0; const s = top + (bottom - top) * t; return [c[0] * s, c[1] * s, c[2] * s]; }); }
  // ashlar: courses of height ch px, blocks bw px, joints darker by `joint`
  ashlar(ch, bw, joint = 0.78, { seed = 3, vary = 0.08, offset = 0.5 } = {}) {
    const r = rng(seed);
    const tone = new Map();
    return this.map((x, y, c) => {
      const row = Math.floor(y / ch), off = (row % 2) * bw * offset, col = Math.floor((x + off) / bw);
      const key = row * 1000 + col;
      if (!tone.has(key)) tone.set(key, 1 + (r() - 0.5) * 2 * vary);
      const t = tone.get(key);
      const jy = y % ch === ch - 1, jx = Math.floor(x + off) % bw === bw - 1;
      const k = jy || jx ? joint : t;
      return [c[0] * k, c[1] * k, c[2] * k];
    });
  }
  // cut out (transparent) where fn(x, y) is true
  cut(fn) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (fn(x + 0.5, y + 0.5)) this.alpha[y * this.w + x] = 0; return this; }
  // tileable box blur (soften painted detail before quantising)
  blur(r = 1) {
    const out = new Float32Array(this.rgb.length);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      let s = [0, 0, 0], n = 0;
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const c = this.get(x + i, y + j); s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; n++; }
      const k = (y * this.w + x) * 3; out[k] = s[0] / n; out[k + 1] = s[1] / n; out[k + 2] = s[2] / n;
    }
    this.rgb = out; return this;
  }
  toRGBA() { const o = new Uint8ClampedArray(this.w * this.h * 4); for (let i = 0; i < this.w * this.h; i++) { o[i * 4] = this.rgb[i * 3]; o[i * 4 + 1] = this.rgb[i * 3 + 1]; o[i * 4 + 2] = this.rgb[i * 3 + 2]; o[i * 4 + 3] = this.alpha[i]; } return o; }
}

// canvas -> the compiler's texture object { fmt, w, h, bytes, palette? } (fmt 'ci4' | 'ci8' | 'rgba16')
export function pack(cv, fmt = 'ci8') {
  const n = cv.w * cv.h;
  const rgb = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) rgb[i] = Math.max(0, Math.min(255, cv.rgb[i]));
  const cut = cv.alpha.some((a) => a < 128);
  if (!cut) return packTexels(rgb, cv.w, cv.h, fmt);
  if (fmt === 'rgba16') {
    const v = new Uint16Array(n);
    for (let i = 0; i < n; i++) v[i] = rgba5551(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2], cv.alpha[i]);
    return { fmt, w: cv.w, h: cv.h, bytes: u16be(v) };
  }
  const ncol = fmt === 'ci4' ? 16 : 256;
  const op = [], idx = [];
  for (let i = 0; i < n; i++) if (cv.alpha[i] >= 128) { op.push(rgb[i * 3], rgb[i * 3 + 1], rgb[i * 3 + 2]); idx.push(i); }
  const q = quantize(new Float32Array(op), idx.length, ncol - 1);
  const index = new Uint8Array(n).fill(ncol - 1);
  idx.forEach((i, k) => { index[i] = q.index[k]; });
  const pal = new Uint16Array(ncol);
  for (let k = 0; k < ncol - 1; k++) pal[k] = (q.palette[k] ?? 0) | 1;
  pal[ncol - 1] = 0;
  const bytes = fmt === 'ci4' ? new Uint8Array((n + 1) >> 1) : index;
  if (fmt === 'ci4') for (let i = 0; i < n; i++) bytes[i >> 1] |= (index[i] & 15) << ((i & 1) ? 0 : 4);
  return { fmt, w: cv.w, h: cv.h, bytes, palette: u16be(pal) };
}
