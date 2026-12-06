import { triangulate } from '../../../web/js/n64/geom.js';
// The landmark builder's model: materials, textures, triangles with per-vertex normal / uv (metres) / colour, a
// transform stack, the collision mesh, footprints and spots. A model module's build(M) runs once per LOD
// (M.lod = 'near' | 'mid' | 'far'); M.seg(n) scales segment counts with the LOD, M.near / M.mid / M.far are booleans.
// Frame: metres, x east, y up, z south (bearing 0), origin = the anchor on the ground (right-handed). Front face =
// the side cross(b - a, c - a) points to, i.e. counter-clockwise seen from the front (SM64's convention for floors
// and walls, and the renderer's culling). Rings (footprints) are CCW seen from above with z pointing down the
// screen (signedArea < 0, like the SCENE's outlines): walking a -> b, the outside is on the right.
export const LAYERS = { opaque: 1, alpha: 4, xlu: 5 };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export const v3 = { sub, cross, dot, norm, add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t] };

const I = () => [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]; // 3x3 (row-major) + translation
const mulM = (A, B) => { // A * B (apply B first)
  const r = new Array(12);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  for (let i = 0; i < 3; i++) r[9 + i] = A[i * 3] * B[9] + A[i * 3 + 1] * B[10] + A[i * 3 + 2] * B[11] + A[9 + i];
  return r;
};

export class Model {
  constructor(spec, lod = 'near') {
    this.spec = spec; this.lod = lod;
    this.near = lod === 'near'; this.mid = lod === 'mid'; this.far = lod === 'far';
    this.mats = new Map();      // name -> def
    this.textures = new Map();  // name -> painted { w, h, fmt, rgb, alpha }
    this.tris = [];             // { mat, v: [{ p, n, uv, c }] x3 }
    this.col = [];              // { kind, p: [p, p, p] }
    this.M = I(); this.stack = [];
    this.footprintRing = null; this.solidRings = []; this.proxyList = []; this.spotList = [];
    this.lodScale = { near: 1, mid: 0.5, far: 0.25 }[lod];
    // (SPEC.maxEdge { near, mid, far } overrides: a supertall tower's 240 m shaft does not need a vertex every 20 m)
    this.maxEdge = { near: 20, mid: 32, far: 0, ...(spec.maxEdge || {}) }[lod];
  }
  // segment count for curved things: n near, about half mid, a quarter far (at least min)
  seg(n, min = 3) { return Math.max(min, Math.round(n * this.lodScale)); }
  // ---- transforms (applied to everything emitted, collision included)
  push() { this.stack.push(this.M); return this; }
  pop() { this.M = this.stack.pop(); return this; }
  translate(x, y, z) { this.M = mulM(this.M, [1, 0, 0, 0, 1, 0, 0, 0, 1, x, y, z]); return this; }
  // rotation about y, degrees clockwise seen from above (x east -> z south)
  rotateY(deg) { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); this.M = mulM(this.M, [c, 0, -s, 0, 1, 0, s, 0, c, 0, 0, 0]); return this; }
  scale(sx, sy = sx, sz = sx) { this.M = mulM(this.M, [sx, 0, 0, 0, sy, 0, 0, 0, sz, 0, 0, 0]); return this; }
  // mirror in x (for symmetric halves): flips the winding, which tri() corrects
  mirrorX() { this.M = mulM(this.M, [-1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]); return this; }
  mirrorZ() { this.M = mulM(this.M, [1, 0, 0, 0, 1, 0, 0, 0, -1, 0, 0, 0]); return this; }
  with(fn) { this.push(); try { fn(this); } finally { this.pop(); } return this; }
  P(p) { const m = this.M; return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[9], m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + m[10], m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + m[11]]; }
  N(n) { // normals: the inverse transpose (scales are axis-aligned here, so: divide by the scale)
    const m = this.M;
    const r = [m[0] * n[0] + m[1] * n[1] + m[2] * n[2], m[3] * n[0] + m[4] * n[1] + m[5] * n[2], m[6] * n[0] + m[7] * n[1] + m[8] * n[2]];
    const sx = Math.hypot(m[0], m[3], m[6]) ** 2, sy = Math.hypot(m[1], m[4], m[7]) ** 2, sz = Math.hypot(m[2], m[5], m[8]) ** 2;
    if (Math.abs(sx - 1) + Math.abs(sy - 1) + Math.abs(sz - 1) > 1e-6) {
      // (n_world = R S^-1 n_local for M = R S): undo via the columns' lengths
      const q = [n[0] / sx, n[1] / sy, n[2] / sz];
      return norm([m[0] * q[0] + m[1] * q[1] + m[2] * q[2], m[3] * q[0] + m[4] * q[1] + m[5] * q[2], m[6] * q[0] + m[7] * q[1] + m[8] * q[2]]);
    }
    return norm(r);
  }
  det() { const m = this.M; return m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]); }

  // ---- materials and textures
  // def: { tex: name | null, texM: [metres per repeat in u, v], layer: 'opaque' | 'alpha' | 'xlu', cull (true),
  //        cms / cmt (0 wrap, 1 mirror, 2 clamp), color: [r, g, b] (albedo for vertices that give none),
  //        prim: [r, g, b, a] (xlu alpha), shadow (casts sun shadows at placement, default true), gloss (0..1),
  //        lum: light gain for luminous high-albedo stone (white marble: ~1.3; the level's light x lum, capped at 1,
  //        so the sunlit side reaches white and the shade keeps the sky's blue-grey; default 1) }
  mat(name, def = {}) { if (!this.mats.has(name)) this.mats.set(name, { name, layer: 'opaque', cull: true, cms: 0, cmt: 0, texM: [1, 1], color: [255, 255, 255], shadow: true, ...def }); return name; }
  // painter: () => { w, h, fmt: 'ci4' | 'ci8' | 'rgba16', rgb: Float32Array(w*h*3), alpha?: Uint8Array } (lib/tex.mjs)
  tex(name, painter) { if (!this.textures.has(name)) this.textures.set(name, painter()); return name; }

  // ---- geometry. A vertex: { p: [x, y, z], n?: [..], uv?: [u, v] (metres; / texM -> texels), c?: [r, g, b] (0..255) }
  tri(mat, a, b, c, { flip = false } = {}) {
    if (!this.mats.has(mat)) throw new Error(`unknown material ${mat}`);
    let vs = [a, b, c].map((v) => ({ p: this.P(v.p), n: v.n ? this.N(v.n) : null, uv: v.uv || null, c: v.c || null }));
    if ((this.det() < 0) !== flip) vs = [vs[0], vs[2], vs[1]];
    let fn = cross(sub(vs[1].p, vs[0].p), sub(vs[2].p, vs[0].p));
    const area = Math.hypot(...fn);
    if (area < 1e-7) return;
    // with normals on all three vertices the winding follows them (curved surfaces need not care about order)
    if (vs[0].n && vs[1].n && vs[2].n) {
      const s = [0, 1, 2].map((k) => vs[0].n[k] + vs[1].n[k] + vs[2].n[k]);
      if (dot(s, fn) * (flip ? -1 : 1) < 0) { vs = [vs[0], vs[2], vs[1]]; fn = [-fn[0], -fn[1], -fn[2]]; }
    }
    const n = norm(fn);
    for (const v of vs) if (!v.n) v.n = n;
    this.split(mat, vs);
  }
  // big triangles are split at their longest edge until every edge is <= maxEdge (near 20 m; opaque faces of > 60 m2 only: long thin steps / girders stay whole):
  // the baked light / AO / fog live in the vertices, a 50 m wall needs some inside
  split(mat, vs, depth = 0) {
    const L = (a, b) => Math.hypot(a.p[0] - b.p[0], a.p[1] - b.p[1], a.p[2] - b.p[2]);
    const e = [L(vs[0], vs[1]), L(vs[1], vs[2]), L(vs[2], vs[0])];
    const k = e.indexOf(Math.max(...e));
    const area = Math.hypot(...cross(sub(vs[1].p, vs[0].p), sub(vs[2].p, vs[0].p))) / 2;
    // (and any triangle whose texture span passes ~900 texels: s10.5 coordinates hold +-1024)
    const md = this.mats.get(mat), tx = md.tex && this.textures.get(md.tex);
    let span = 0;
    if (tx && vs.every((v) => v.uv)) for (const [i, n] of [[0, tx.w / md.texM[0]], [1, tx.h / md.texM[1]]]) span = Math.max(span, (Math.max(...vs.map((v) => v.uv[i])) - Math.min(...vs.map((v) => v.uv[i]))) * n);
    const big = this.maxEdge && e[k] > this.maxEdge && area >= 60 && md.layer === 'opaque';
    if ((!big && span <= 900) || depth > 10) { this.tris.push({ mat, v: vs }); return; }
    const a = vs[k], b = vs[(k + 1) % 3], c = vs[(k + 2) % 3];
    const mid = (p, q) => (p && q ? p.map((x, i) => (x + q[i]) / 2) : p || q);
    const m = { p: mid(a.p, b.p), n: a.n && b.n ? norm(mid(a.n, b.n)) : a.n, uv: a.uv && b.uv ? mid(a.uv, b.uv) : null, c: a.c && b.c ? mid(a.c, b.c) : a.c };
    this.split(mat, [a, m, c], depth + 1);
    this.split(mat, [m, b, c], depth + 1);
  }
  // a planar quad p0 p1 p2 p3 (counter-clockwise seen from the front); uv: four [u, v] (metres) or auto
  // (u along p0 -> p1, v down from p3 -> p0 ... i.e. v = 0 at the top edge p3-p2); c: one colour or four
  quad(mat, p0, p1, p2, p3, { uv = null, c = null, n = null, flip = false } = {}) {
    if (!uv) {
      const w = Math.hypot(...sub(p1, p0)), h = Math.hypot(...sub(p3, p0));
      uv = [[0, h], [w, h], [w, 0], [0, 0]];
    }
    const cs = Array.isArray(c?.[0]) ? c : [c, c, c, c];
    const ns = Array.isArray(n?.[0]) ? n : [n, n, n, n];
    const V = (k, p) => ({ p, uv: uv[k], c: cs[k], n: ns[k] });
    this.tri(mat, V(0, p0), V(1, p1), V(2, p2), { flip });
    this.tri(mat, V(0, p0), V(2, p2), V(3, p3), { flip });
  }

  // ---- collision (model frame after the transform): kinds 'wall', 'floor', 'roof', 'stair', 'rail' ...
  // The triangle's front side is cross(b - a, c - a), like the visual ones; floors must face up, walls out.
  colTri(kind, a, b, c) {
    let ps = [this.P(a), this.P(b), this.P(c)];
    if (this.det() < 0) ps = [ps[0], ps[2], ps[1]];
    const fn = cross(sub(ps[1], ps[0]), sub(ps[2], ps[0]));
    if (Math.hypot(...fn) < 1e-6) return;
    this.col.push({ kind, p: ps });
  }
  colQuad(kind, p0, p1, p2, p3) { this.colTri(kind, p0, p1, p2); this.colTri(kind, p0, p2, p3); }
  // a closed prism: walls of the ring (CCW seen from above = outward walls) from y0 to y1, a floor on top
  colPrism(ring, y0, y1, { top = true, kind = 'wall', topKind = 'roof' } = {}) {
    if (!this.near) return;
    const n = ring.length;
    for (let i = 0; i < n; i++) {
      const a = ring[i], b = ring[(i + 1) % n];
      // (outward for a CCW-from-above ring in x east / z south: walking a -> b the outside is on the right)
      this.colQuad(kind, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]]);
    }
    if (top) this.colFloor(ring, y1, topKind);
  }
  // a floor polygon at height y (ring CCW from above, convex or star-shaped around its first corner)
  colFloor(ring, y, kind = 'floor') {
    if (!this.near) return;
    // (triangulated: concave outlines too; triangulate's triangles have a positive area = face down, so reversed)
    const { pts, tris } = triangulate(ring);
    for (const [i, j, k] of tris) this.colTri(kind, [pts[i][0], y, pts[i][1]], [pts[k][0], y, pts[k][1]], [pts[j][0], y, pts[j][1]]);
  }
  colBox(x0, y0, z0, x1, y1, z1, opts) { this.colPrism([[x0, z0], [x0, z1], [x1, z1], [x1, z0]], y0, y1, opts); }

  // ---- placement data (model frame, transform applied)
  footprint(ring) { this.footprintRing = ring.map((p) => { const q = this.P([p[0], 0, p[1]]); return [q[0], q[2]]; }); }
  solid(ring) { this.solidRings.push(ring.map((p) => { const q = this.P([p[0], 0, p[1]]); return [q[0], q[2]]; })); }
  // a block for the ground's shadows and the map (outline, top height, roofed: the ground under it is roof)
  proxy(ring, height, { roofed = true } = {}) { this.proxyList.push({ outline: ring.map((p) => { const q = this.P([p[0], 0, p[1]]); return [q[0], q[2]]; }), height, roofed }); }
  // a gameplay spot (a coin / the star on a walkable platform): kind 'star' | 'coin' | 'view'
  spot(kind, p) { this.spotList.push({ kind, p: this.P(p) }); }
}

// a convex-ish ring's top as a fan (CCW from above -> faces up); for concave rings use triangulate()
export function fanTop(ring, emit) {
  for (let i = 1; i + 1 < ring.length; i++) emit(ring[0], ring[i], ring[i + 1]);
}
