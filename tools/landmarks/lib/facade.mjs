// Facade helpers (added for the European landmarks, Nov 2026): wall faces with arch openings but no thickness,
// vaults through them, decal polygons on a wall plane, raised archivolt rings, moulded bands, balustrades and
// crenellations. Everything goes through the Model's transform stack (metres); a "wall" is built in the x/y plane
// facing +z (front side at z), so rotate / translate the frame to put it on any face. uv are metres unless said.
import { archCurve, box, prism, lathe } from './shapes.mjs';
import { triangulate } from '../../../web/js/n64/geom.js';

// the front face only (no back, no soffit) of a wall x0..x1, y0..y1 at depth z, facing +z, with arch openings
// holes [{ x, w, y, h, rise?, pointed? }] (as archWall). uv: world (x, y1 - y) metres, plus uvOff [du, dv].
// cell: cut the pieces into cells of at most that many metres (quadN; 0 = whole pieces)
export function face(M, mat, x0, x1, y0, y1, holes = [], { z = 0, segs = 8, c = null, uvOff = [0, 0], cell = 0 } = {}) {
  const hs = holes.slice().sort((a, b) => a.x - b.x);
  const Q = (a, b, cc, dd) => {
    const P = [[a[0], a[1], z], [b[0], b[1], z], [cc[0], cc[1], z], [dd[0], dd[1], z]], uv = [a, b, cc, dd].map((p) => [p[0] + uvOff[0], y1 - p[1] + uvOff[1]]);
    if (cell > 0) quadN(M, mat, ...P, { uv, cell, c }); else M.quad(mat, ...P, { c, uv });
  };
  let x = x0;
  for (const h of hs) {
    const hx0 = h.x - h.w / 2, hx1 = h.x + h.w / 2;
    if (hx0 > x) Q([x, y0], [hx0, y0], [hx0, y1], [x, y1]);
    if (h.y > y0) Q([hx0, y0], [hx1, y0], [hx1, h.y], [hx0, h.y]);
    const curve = archCurve(h, segs);
    for (let k = 0; k + 1 < curve.length; k++) {
      const a = curve[k], b = curve[k + 1];
      if (Math.max(a[1], b[1]) < y1) Q([a[0], a[1]], [b[0], b[1]], [b[0], y1], [a[0], y1]);
    }
    x = hx1;
  }
  if (x < x1) Q([x, y0], [x1, y0], [x1, y1], [x, y1]);
}

// the soffit of an arch opening h (as in face) from z0 (back) to z1 (front), facing into the opening: the jambs
// (from h.y to the spring line, unless jambs: false) and the curved vault. uv: u along the curve (metres), v = z.
export function vault(M, mat, h, z0, z1, { segs = 8, c = null, jambs = true, vaultMat = mat } = {}) {
  const x0 = h.x - h.w / 2, x1 = h.x + h.w / 2, ys = h.y + h.h;
  const curve = archCurve(h, segs);
  let u = 0;
  const strip = (m, a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // (facing the opening's axis: winding as archWall's soffit)
    M.quad(m, [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], { c, uv: [[u, z0], [u + l, z0], [u + l, z1], [u, z1]] });
    u += l;
  };
  if (jambs && ys > h.y) strip(mat, [x0, h.y], [x0, ys]);
  for (let k = 0; k + 1 < curve.length; k++) strip(vaultMat, curve[k], curve[k + 1]);
  if (jambs && ys > h.y) strip(mat, [x1, ys], [x1, h.y]);
}

// a flat polygon on the wall plane z (points [x, y], any winding, concave ok), facing +z; uv = (x - bx0, by1 - y)
// relative to a box [bx0, by0, bx1, by1] so a clamped texture of texM = box size maps onto that box
export function wallPoly(M, mat, pts, { z = 0, box: bb = null, c = null } = {}) {
  const b = bb || [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
  const { pts: P, tris } = triangulate(pts.map(([x, y]) => [x, -y]));
  for (const [i, j, k] of tris) {
    const V = (q) => ({ p: [q[0], -q[1], z], uv: [q[0] - b[0], b[3] + q[1]], c });
    const A = V(P[i]), B = V(P[j]), C = V(P[k]);
    // (face +z: the xy cross product must be positive)
    const cz = (B.p[0] - A.p[0]) * (C.p[1] - A.p[1]) - (B.p[1] - A.p[1]) * (C.p[0] - A.p[0]);
    if (cz >= 0) M.tri(mat, A, B, C); else M.tri(mat, A, C, B);
  }
}

// a front-facing rectangle decal at depth z (x0..x1, y0..y1), uv 0..w / 0..h metres from the top-left
export function decal(M, mat, x0, y0, x1, y1, { z = 0, c = null } = {}) {
  M.quad(mat, [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z], { c, uv: [[0, y1 - y0], [x1 - x0, y1 - y0], [x1 - x0, 0], [0, 0]] });
}

// a raised archivolt: a band of width wd around the arch h's curve, standing out d from the wall plane z
export function archRing(M, mat, h, wd, d, { z = 0, segs = 8, c = null, sides = true } = {}) {
  const inner = archCurve(h, segs);
  const g = { ...h, w: h.w + 2 * wd, h: h.h, rise: (h.rise ?? h.w / 2) + wd };
  const outer = archCurve(g, segs);
  let u = 0;
  for (let k = 0; k + 1 < inner.length; k++) {
    const a = inner[k], b = inner[k + 1], A = outer[k], B = outer[k + 1];
    const l = Math.hypot(B[0] - A[0], B[1] - A[1]);
    M.quad(mat, [a[0], a[1], z + d], [A[0], A[1], z + d], [B[0], B[1], z + d], [b[0], b[1], z + d], { c, uv: [[u, wd], [u, 0], [u + l, 0], [u + l, wd]], flip: true });
    if (sides) {
      M.quad(mat, [A[0], A[1], z], [B[0], B[1], z], [B[0], B[1], z + d], [A[0], A[1], z + d], { c, flip: true });
      M.quad(mat, [a[0], a[1], z + d], [b[0], b[1], z + d], [b[0], b[1], z], [a[0], a[1], z], { c, flip: true });
    }
    u += l;
  }
}

// a horizontal moulded band along a ring (CCW from above) from y0 to y1, standing out d (sloped top when
// slope: true, like a cornice's weathering), its underside visible from below
export function band(M, mat, ring, y0, y1, d, { c = null, top = true, under = true, slope = false } = {}) {
  const n = ring.length;
  const off = offsetRing(ring, d);
  let u = 0;
  for (let i = 0; i < n; i++) {
    const a = off[i], b = off[(i + 1) % n], A = ring[i], B = ring[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    M.quad(mat, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], { c, uv: [[u, y1 - y0], [u + l, y1 - y0], [u + l, 0], [u, 0]] });
    if (top) M.quad(mat, [a[0], y1, a[1]], [A[0], slope ? y1 + d * 0.6 : y1, A[1]], [B[0], slope ? y1 + d * 0.6 : y1, B[1]], [b[0], y1, b[1]], { c, flip: true });
    if (under) M.quad(mat, [A[0], y0, A[1]], [a[0], y0, a[1]], [b[0], y0, b[1]], [B[0], y0, B[1]], { c, flip: true });
    u += l;
  }
}

// a ring grown outwards by d (mitred corners; ring CCW from above as the footprints)
export function offsetRing(ring, d) {
  const n = ring.length;
  return ring.map((p, i) => {
    const a = ring[(i + n - 1) % n], b = ring[(i + 1) % n];
    const e1 = norm2([p[0] - a[0], p[1] - a[1]]), e2 = norm2([b[0] - p[0], b[1] - p[1]]);
    // outward normals: walking a -> b the outside is on the right: right of (dx, dz) in x east / z south = (-dz, dx)
    const n1 = [-e1[1], e1[0]], n2 = [-e2[1], e2[0]];
    const m = norm2([n1[0] + n2[0], n1[1] + n2[1]]);
    const k = d / Math.max(0.3, m[0] * n2[0] + m[1] * n2[1]);
    return [p[0] + m[0] * k, p[1] + m[1] * k];
  });
}
const norm2 = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

// a balustrade / parapet along a polyline (not closed unless closed: true) on y0, height h, thickness t: a solid
// low wall (cut-out balusters come from the texture: pass an alpha material for an open one)
export function parapet(M, mat, pts, y0, h, t, { closed = false, c = null, cap = null } = {}) {
  const n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * t / 2, nz = (dx / l) * t / 2;
    // outer face, inner face, top
    M.quad(mat, [a[0] + nx, y0, a[1] + nz], [b[0] + nx, y0, b[1] + nz], [b[0] + nx, y0 + h, b[1] + nz], [a[0] + nx, y0 + h, a[1] + nz], { c, uv: [[0, h], [l, h], [l, 0], [0, 0]] });
    M.quad(mat, [b[0] - nx, y0, b[1] - nz], [a[0] - nx, y0, a[1] - nz], [a[0] - nx, y0 + h, a[1] - nz], [b[0] - nx, y0 + h, b[1] - nz], { c, uv: [[0, h], [l, h], [l, 0], [0, 0]] });
    M.quad(cap || mat, [a[0] + nx, y0 + h, a[1] + nz], [b[0] + nx, y0 + h, b[1] + nz], [b[0] - nx, y0 + h, b[1] - nz], [a[0] - nx, y0 + h, a[1] - nz], { c });
  }
}

// crenellations (merlons) along a polyline on y0: merlon width mw, gap gw, height h, thickness t; swallowtail:
// the Ghibelline "M" notch (Kremlin / Italian walls)
export function merlons(M, mat, pts, y0, h, t, { mw = 1, gw = 0.8, swallow = false, closed = false, c = null } = {}) {
  const n = pts.length, m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const a = pts[i], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const cnt = Math.max(1, Math.floor((l + gw) / (mw + gw)));
    const pad = (l - (cnt * mw + (cnt - 1) * gw)) / 2;
    const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    M.with(() => {
      M.translate(a[0], 0, a[1]); M.rotateY(ang);
      for (let k = 0; k < cnt; k++) {
        const x0 = pad + k * (mw + gw);
        box(M, mat, x0, y0, -t / 2, x0 + mw, y0 + h, t / 2, { skip: { bottom: true }, c });
        if (swallow && !M.far) {
          // the swallowtail horns: two small pyramids on the merlon's top corners
          for (const s of [0.25, 0.75]) M.with(() => { M.translate(x0 + mw * s, 0, 0); prism(M, mat, 4, Math.min(mw, t) * 0.36, y0 + h, y0 + h + h * 0.45, { r1: 0.02, a0: 45, c }); });
        }
      }
    });
  }
}

// a turned finial / pinnacle ball on a stalk (crosses, orbs): radius r, at y, segs
export function orb(M, mat, r, y, { segs = 6, c = null } = {}) {
  lathe(M, mat, [[0.001, y - r], [r * 0.7, y - r * 0.7], [r, y], [r * 0.7, y + r * 0.7], [0.001, y + r]], { segs, c });
}

// a planar quad (p0 p1 p2 p3 counter-clockwise from the front, uv four [u, v]) cut into a grid of cells of at most
// `cell` metres: big facade quads get vertices inside, so the baked AO / light do not smear in long wedges
export function quadN(M, mat, p0, p1, p2, p3, { uv = null, cell = 4, c = null } = {}) {
  const L = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  if (!uv) { const w = L(p0, p1), h = L(p0, p3); uv = [[0, h], [w, h], [w, 0], [0, 0]]; }
  const nu = Math.max(1, Math.ceil(Math.max(L(p0, p1), L(p3, p2)) / cell)), nv = Math.max(1, Math.ceil(Math.max(L(p0, p3), L(p1, p2)) / cell));
  const bl = (P, s, t) => P[0].map((_, k) => (1 - s) * (1 - t) * P[0][k] + s * (1 - t) * P[1][k] + s * t * P[2][k] + (1 - s) * t * P[3][k]);
  const PP = [p0, p1, p2, p3];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const s0 = i / nu, s1 = (i + 1) / nu, t0 = j / nv, t1 = (j + 1) / nv;
    M.quad(mat, bl(PP, s0, t0), bl(PP, s1, t0), bl(PP, s1, t1), bl(PP, s0, t1), { c, uv: [bl(uv, s0, t0), bl(uv, s1, t0), bl(uv, s1, t1), bl(uv, s0, t1)] });
  }
}

// rotate the model frame about the x axis (deg > 0 tips +y towards +z) or the z axis (deg > 0 tips +y towards -x):
// the Model's transform stack has only rotateY; leaning towers and tilted statues need these
export function rotateX(M, deg) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  M.M = mulM12(M.M, [1, 0, 0, 0, c, -s, 0, s, c, 0, 0, 0]);
  return M;
}
export function rotateZ(M, deg) {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  M.M = mulM12(M.M, [c, -s, 0, s, c, 0, 0, 0, 1, 0, 0, 0]);
  return M;
}
// (as mesh.mjs's private mulM: 3x3 row-major + translation, A * B applies B first)
function mulM12(A, B) {
  const r = new Array(12);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) r[i * 3 + j] = A[i * 3] * B[j] + A[i * 3 + 1] * B[3 + j] + A[i * 3 + 2] * B[6 + j];
  for (let i = 0; i < 3; i++) r[9 + i] = A[i * 3] * B[9] + A[i * 3 + 1] * B[10] + A[i * 3 + 2] * B[11] + A[9 + i];
  return r;
}

// a cylinder band (radius r, y0 .. y1, n segments) facing out, uv: u = 0 .. reps over the circumference (one
// texture repeat per `n / reps` segments), v metres from the top; inward: true faces the axis
export function cylinder(M, mat, r, y0, y1, n, { reps = n, inward = false, c = null, a0 = 0, r1 = r } = {}) {
  for (let k = 0; k < n; k++) {
    const a = ((a0 + (360 * k) / n) * Math.PI) / 180, b = ((a0 + (360 * (k + 1)) / n) * Math.PI) / 180;
    const P = (t, rr, y) => [rr * Math.cos(t), y, rr * Math.sin(t)];
    const u0 = (reps * k) / n, u1 = (reps * (k + 1)) / n, h = y1 - y0;
    const na = [Math.cos(a), 0, Math.sin(a)], nb = [Math.cos(b), 0, Math.sin(b)];
    if (!inward) M.quad(mat, P(b, r, y0), P(a, r, y0), P(a, r1, y1), P(b, r1, y1), { uv: [[u1, h], [u0, h], [u0, 0], [u1, 0]], n: [nb, na, na, nb], c });
    else M.quad(mat, P(a, r, y0), P(b, r, y0), P(b, r1, y1), P(a, r1, y1), { uv: [[u0, h], [u1, h], [u1, 0], [u0, 0]], n: [na, nb, nb, na].map((v) => v.map((x) => -x)), c });
  }
}
// a flat annulus (ring) at height y between radii r0 < r1, facing up (down: true faces down)
export function annulus(M, mat, r0, r1, y, n, { down = false, c = null, a0 = 0 } = {}) {
  for (let k = 0; k < n; k++) {
    const a = ((a0 + (360 * k) / n) * Math.PI) / 180, b = ((a0 + (360 * (k + 1)) / n) * Math.PI) / 180;
    const P = (t, rr) => [rr * Math.cos(t), y, rr * Math.sin(t)];
    const q = [P(a, r1), P(b, r1), P(b, r0), P(a, r0)];
    M.quad(mat, ...(down ? q : q.slice().reverse()), { c, uv: (down ? q : q.slice().reverse()).map((p) => [p[0], p[2]]) });
  }
}
