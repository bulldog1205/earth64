// Modelling helpers for landmarks (all through the Model's transform stack, metres). Curved surfaces carry smooth
// normals (their winding follows the normals); flat pieces are flat-shaded. uv in metres (the material's texM
// turns them into texels). Every helper returns nothing; collision is separate (M.col*), except stairs() which
// adds its own steps.
import { v3, norm } from './mesh.mjs';
import { triangulate, signedArea } from '../../../web/js/n64/geom.js';

const TAU = Math.PI * 2;
const { sub, cross, add, mul, lerp } = v3;

// ---- parametric surfaces ----------------------------------------------------------------------------------------
// fn(u, v) -> { p, n?, uv?, c? } for u, v in [0, 1]; nu x nv quads; normals from the surface when fn gives none.
// outward: the side the normals point to (a function of the point or a fixed vector) when fn gives none.
export function grid(M, mat, fn, nu, nv, { outward = null, flip = false } = {}) {
  const P = [];
  for (let j = 0; j <= nv; j++) { const row = []; for (let i = 0; i <= nu; i++) row.push(fn(i / nu, j / nv)); P.push(row); }
  // finite-difference normals where missing
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const q = P[j][i];
    if (q.n) continue;
    const du = sub(P[j][Math.min(nu, i + 1)].p, P[j][Math.max(0, i - 1)].p), dv = sub(P[Math.min(nv, j + 1)][i].p, P[Math.max(0, j - 1)][i].p);
    let n = norm(cross(du, dv));
    if (outward) {
      const o = typeof outward === 'function' ? outward(q.p) : outward;
      if (v3.dot(n, o) < 0) n = mul(n, -1);
    }
    q.n = n;
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i];
    M.tri(mat, a, b, c, { flip }); M.tri(mat, a, c, d, { flip });
  }
}

// a surface of revolution about the y axis: profile [[r, y], ...] (bottom to top), angles a0..a1 (degrees,
// clockwise from +x seen from above); outward normals. uv: u = arc length at the profile's widest radius, v =
// distance along the profile from its top. opts.c: a colour or (t along profile 0..1) => colour.
export function lathe(M, mat, profile, { segs = 24, a0 = 0, a1 = 360, c = null, uvU = null, inward = false } = {}) {
  const n = profile.length;
  const len = [0];
  for (let k = 1; k < n; k++) len.push(len[k - 1] + Math.hypot(profile[k][0] - profile[k - 1][0], profile[k][1] - profile[k - 1][1]));
  const total = len[n - 1] || 1;
  const rMax = Math.max(...profile.map((q) => q[0]));
  // profile normals (2D: (dy, -dr) of the tangent, averaged at the joints), pointing away from the axis
  const pn = profile.map((q, k) => {
    const a = profile[Math.max(0, k - 1)], b = profile[Math.min(n - 1, k + 1)];
    const dr = b[0] - a[0], dy = b[1] - a[1];
    const l = Math.hypot(dr, dy) || 1;
    return [dy / l, -dr / l];
  });
  const A0 = (a0 * Math.PI) / 180, A1 = (a1 * Math.PI) / 180;
  const col = (t) => (typeof c === 'function' ? c(t) : c);
  grid(M, mat, (u, v) => {
    const k = Math.round(v * (n - 1));
    const [r, y] = profile[k];
    const a = A0 + (A1 - A0) * u, ca = Math.cos(a), sa = Math.sin(a);
    let nr = pn[k][0], ny = pn[k][1];
    if (r < 1e-6 && Math.abs(ny) < 0.5) ny = Math.sign(ny || 1); // (a point on the axis: straight up / down)
    const nn = norm([nr * ca, ny, nr * sa]);
    return { p: [r * ca, y, r * sa], n: inward ? mul(nn, -1) : nn, uv: [(uvU ?? rMax * Math.abs(A1 - A0)) * u, total - len[k]], c: col(len[k] / total) };
  }, segs, n - 1);
}

// a dome: radius r, rise (height above y0), segs around, rings up; onion: bulge 1.15 + a pointed tip
export function dome(M, mat, r, rise, y0, { segs = 24, rings = 8, onion = false, c = null, tip = 0, base = 0 } = {}) {
  const prof = [];
  if (base > 0) prof.push([r, y0 - base]);
  for (let k = 0; k <= rings; k++) {
    const t = k / rings, a = (t * Math.PI) / 2;
    let rr = r * Math.cos(a), yy = y0 + rise * Math.sin(a);
    if (onion) { const b = Math.sin(Math.min(1, t * 1.6) * Math.PI) * 0.18; rr = r * (Math.cos(a) * (1 + b)) * (1 - t * t * 0.35); yy = y0 + rise * (t < 0.999 ? Math.sin(a) * 0.86 : 0.86); }
    prof.push([Math.max(0, rr), yy]);
  }
  if (onion || tip) prof.push([0, y0 + rise * (onion ? 0.86 : 1) + (tip || rise * 0.35)]);
  lathe(M, mat, prof, { segs, c });
}

// regular n-gon prism (r = circumradius), from y0 to y1, optional top radius (tapered), caps
export function prism(M, mat, n, r, y0, y1, { r1 = r, top = null, bottom = null, a0 = 0, c = null, smooth = false, uvU = null } = {}) {
  const A = (k) => ((a0 + (360 * k) / n) * Math.PI) / 180;
  const per = 2 * Math.PI * r;
  for (let k = 0; k < n; k++) {
    const a = A(k), b = A(k + 1);
    const p0 = [r * Math.cos(a), y0, r * Math.sin(a)], p1 = [r * Math.cos(b), y0, r * Math.sin(b)];
    const p2 = [r1 * Math.cos(b), y1, r1 * Math.sin(b)], p3 = [r1 * Math.cos(a), y1, r1 * Math.sin(a)];
    const u0 = ((uvU ?? per) * k) / n, u1 = ((uvU ?? per) * (k + 1)) / n, h = Math.hypot(y1 - y0, r - r1);
    const nf = smooth ? null : norm([Math.cos((a + b) / 2) * (y1 - y0), r - r1, Math.sin((a + b) / 2) * (y1 - y0)]);
    const na = norm([Math.cos(a) * (y1 - y0), r - r1, Math.sin(a) * (y1 - y0)]), nb = norm([Math.cos(b) * (y1 - y0), r - r1, Math.sin(b) * (y1 - y0)]);
    // (clockwise angles from above: p0 -> p1 runs clockwise, so the outward quad is p1 p0 p3 p2)
    M.quad(mat, p1, p0, p3, p2, { uv: [[u1, h], [u0, h], [u0, 0], [u1, 0]], c, n: smooth ? [nb, na, na, nb] : [nf, nf, nf, nf] });
  }
  if (top && r1 > 0) for (let k = 0; k < n; k++) { const a = A(k), b = A(k + 1); M.tri(top, { p: [0, y1, 0], uv: [0, 0], n: [0, 1, 0] }, { p: [r1 * Math.cos(b), y1, r1 * Math.sin(b)], uv: [r1 * Math.cos(b), r1 * Math.sin(b)], n: [0, 1, 0] }, { p: [r1 * Math.cos(a), y1, r1 * Math.sin(a)], uv: [r1 * Math.cos(a), r1 * Math.sin(a)], n: [0, 1, 0] }); }
  if (bottom) for (let k = 0; k < n; k++) { const a = A(k), b = A(k + 1); M.tri(bottom, { p: [0, y0, 0], n: [0, -1, 0] }, { p: [r * Math.cos(a), y0, r * Math.sin(a)], n: [0, -1, 0] }, { p: [r * Math.cos(b), y0, r * Math.sin(b)], n: [0, -1, 0] }); }
}

// a cone / pyramid spire: n sides, base radius r at y0, apex at y0 + h; ribs: false
export function spire(M, mat, n, r, y0, h, { a0 = 0, c = null, smooth = false } = {}) { prism(M, mat, n, r, y0, y0 + h, { r1: 0, a0, c, smooth }); }

// an axis-aligned box (all six faces, outward); skip: { top, bottom, n, s, e, w } to leave faces out; uv metres
export function box(M, mat, x0, y0, z0, x1, y1, z1, { skip = {}, c = null, top = null } = {}) {
  const P = (x, y, z) => [x, y, z];
  // south (+z), north (-z), east (+x), west (-x) walls, CCW from outside
  if (!skip.s) M.quad(mat, P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), { c });
  if (!skip.n) M.quad(mat, P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), { c });
  if (!skip.e) M.quad(mat, P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), { c });
  if (!skip.w) M.quad(mat, P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0), { c });
  if (!skip.top) M.quad(top || mat, P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0), { c, uv: [[x0, z1], [x1, z1], [x1, z0], [x0, z0]] });
  if (!skip.bottom) M.quad(mat, P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), { c });
}

// walls of a footprint ring (CCW from above, outward) from y0 to y1; uv u = perimeter metres (from u0), v = 0 at y1
export function extrude(M, mat, ring, y0, y1, { c = null, u0 = 0, top = null, bottom = null, vTop = 0 } = {}) {
  let u = u0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (l < 1e-6) continue;
    M.quad(mat, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], { uv: [[u, vTop + y1 - y0], [u + l, vTop + y1 - y0], [u + l, vTop], [u, vTop]], c });
    u += l;
  }
  if (top) polyFill(M, top, ring, y1, { c });
  if (bottom) polyFill(M, bottom, ring, y0, { c, down: true });
}

// a flat polygon (ring + holes) at height y, facing up (down: true faces down); uv = (x, z) metres
export function polyFill(M, mat, ring, y, { holes = [], c = null, down = false } = {}) {
  const { pts, tris } = triangulate(ring, holes);
  for (const [i, j, k] of tris) {
    const V = (q) => ({ p: [q[0], y, q[1]], uv: [q[0], q[1]], c });
    // (triangulate's triangles have a positive signed area: they face down)
    if (down) M.tri(mat, V(pts[i]), V(pts[j]), V(pts[k]));
    else M.tri(mat, V(pts[i]), V(pts[k]), V(pts[j]));
  }
}

// a wall panel in the x/y plane facing +z (front) from x0..x1, y0..y1 at z = 0, thickness d (back at z = -d), with
// arch openings: holes [{ x, w, y, h (spring height above y), rise (of the round / pointed top) , pointed }]
// The panel is cut into vertical strips around each opening; the soffit (intrados) lines the opening.
export function archWall(M, mat, x0, x1, y0, y1, d, holes = [], { c = null, soffit = null, back = true, segs = 8, sides = true } = {}) {
  const hs = holes.slice().sort((a, b) => a.x - b.x);
  const faces = (z, front) => {
    const Q = (a, b, cc, dd) => (front ? M.quad(mat, a, b, cc, dd, { c, uv: [a, b, cc, dd].map((p) => [p[0], y1 - p[1]]) }) : M.quad(mat, b, a, dd, cc, { c, uv: [b, a, dd, cc].map((p) => [-p[0], y1 - p[1]]) }));
    let x = x0;
    for (const h of hs) {
      const hx0 = h.x - h.w / 2, hx1 = h.x + h.w / 2, top = h.y + h.h + (h.rise ?? h.w / 2);
      if (hx0 > x) Q([x, y0, z], [hx0, y0, z], [hx0, y1, z], [x, y1, z]);
      // below the opening (a sill) and above the arch: the spandrel, as a fan from the arch curve to the top edge
      if (h.y > y0) Q([hx0, y0, z], [hx1, y0, z], [hx1, h.y, z], [hx0, h.y, z]);
      const curve = archCurve(h, segs);
      for (let k = 0; k + 1 < curve.length; k++) {
        const a = curve[k], b = curve[k + 1];
        Q([a[0], a[1], z], [b[0], b[1], z], [b[0], y1, z], [a[0], y1, z]);
      }
      x = hx1;
    }
    if (x < x1) Q([x, y0, z], [x1, y0, z], [x1, y1, z], [x, y1, z]);
  };
  faces(0, true);
  if (back) faces(-d, false);
  // the soffit of each opening (facing into the opening)
  for (const h of hs) {
    const curve = [[h.x - h.w / 2, h.y], ...archCurve(h, segs), [h.x + h.w / 2, h.y]];
    let u = 0;
    for (let k = 0; k + 1 < curve.length; k++) {
      const a = curve[k], b = curve[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      M.quad(soffit || mat, [a[0], a[1], -d], [b[0], b[1], -d], [b[0], b[1], 0], [a[0], a[1], 0], { c, uv: [[u, d], [u + l, d], [u + l, 0], [u, 0]], flip: true });
      u += l;
    }
    if (h.y > y0) M.quad(soffit || mat, [h.x - h.w / 2, h.y, 0], [h.x + h.w / 2, h.y, 0], [h.x + h.w / 2, h.y, -d], [h.x - h.w / 2, h.y, -d], { c });
  }
  if (sides) {
    M.quad(mat, [x0, y0, -d], [x0, y0, 0], [x0, y1, 0], [x0, y1, -d], { c });
    M.quad(mat, [x1, y0, 0], [x1, y0, -d], [x1, y1, -d], [x1, y1, 0], { c });
    M.quad(mat, [x0, y1, 0], [x1, y1, 0], [x1, y1, -d], [x0, y1, -d], { c });
  }
}
// the arch's top curve from the left spring point to the right one: round (rise = w/2), segmental, or pointed
export function archCurve(h, segs = 8) {
  const x0 = h.x - h.w / 2, x1 = h.x + h.w / 2, ys = h.y + h.h, rise = h.rise ?? h.w / 2;
  const out = [];
  for (let k = 0; k <= segs; k++) {
    const t = k / segs;
    if (h.pointed) {
      // two circle arcs meeting at the apex (gothic): centres on the spring line, radius through spring + apex
      const hw = h.w / 2, R = (hw * hw + rise * rise) / (2 * hw);
      const aApex = Math.acos(Math.max(-1, Math.min(1, (hw - R) / R)));
      if (t <= 0.5) { const a = Math.PI + (aApex - Math.PI) * (t * 2); out.push([x0 + R + R * Math.cos(a), ys + R * Math.sin(a)]); }
      else { const b = (Math.PI - aApex) * (1 - (t - 0.5) * 2); out.push([x1 - R + R * Math.cos(b), ys + R * Math.sin(b)]); }
    } else {
      const a = Math.PI * (1 - t);
      out.push([h.x + (h.w / 2) * Math.cos(a), ys + rise * Math.sin(a)]);
    }
  }
  return out;
}

// a column: shaft radius r from y0 to y1 (entasis), a round base and a capital (square abacus); fluted: 0
export function column(M, mat, r, y0, y1, { segs = 10, capital = mat, base = mat, abacus = 1.35, entasis = 0.12, c = null } = {}) {
  const h = y1 - y0, hb = Math.min(r * 0.8, h * 0.06), hc = Math.min(r * 1.1, h * 0.09);
  // base: a torus-ish step + plinth
  box(M, base, -r * 1.35, y0, -r * 1.35, r * 1.35, y0 + hb * 0.5, r * 1.35, { skip: { bottom: true }, c });
  lathe(M, base, [[r * 1.3, y0 + hb * 0.5], [r * 1.2, y0 + hb], [r, y0 + hb * 1.1]], { segs, c });
  lathe(M, mat, [[r, y0 + hb], [r * (1 - entasis * 0.2), y0 + hb + (h - hb - hc) * 0.4], [r * (1 - entasis), y1 - hc]], { segs, c });
  // capital: echinus flare + abacus slab
  lathe(M, capital, [[r * (1 - entasis), y1 - hc], [r * 1.25, y1 - hc * 0.35]], { segs, c });
  box(M, capital, -r * abacus, y1 - hc * 0.35, -r * abacus, r * abacus, y1, r * abacus, { skip: { bottom: false }, c });
}

// straight stairs: from (x, z) along +z for `run` metres, width w (x from x - w/2 to x + w/2), rising `rise` from y0;
// steps of ~0.17 m. Visual steps + collision floors / risers (SM64 steps up 0.3 m at 1:1, so every flight walks).
export function stairs(M, mat, x, z, w, run, y0, rise, { c = null, sides = mat, collide = true } = {}) {
  const n = Math.max(1, Math.round(rise / 0.17)), dr = run / n, dh = rise / n;
  for (let k = 0; k < n; k++) {
    const zz = z + k * dr, yy = y0 + k * dh;
    // riser facing -z, tread facing up
    M.quad(mat, [x + w / 2, yy, zz], [x - w / 2, yy, zz], [x - w / 2, yy + dh, zz], [x + w / 2, yy + dh, zz], { c });
    M.quad(mat, [x - w / 2, yy + dh, zz], [x - w / 2, yy + dh, zz + dr], [x + w / 2, yy + dh, zz + dr], [x + w / 2, yy + dh, zz], { c, uv: [[0, 0], [0, dr], [w, dr], [w, 0]] });
  }
  if (sides) {
    // the side cheeks (a sawtooth profile filled down to y0)
    for (const s of [-1, 1]) {
      const xx = x + (s * w) / 2;
      for (let k = 0; k < n; k++) {
        const zz = z + k * dr, yy = y0 + (k + 1) * dh;
        if (s > 0) M.quad(sides, [xx, y0, zz + dr], [xx, y0, zz], [xx, yy, zz], [xx, yy, zz + dr], { c });
        else M.quad(sides, [xx, y0, zz], [xx, y0, zz + dr], [xx, yy, zz + dr], [xx, yy, zz], { c });
      }
    }
  }
  if (collide && M.near) {
    // a ramp of floors (SM64 walks a 0.17 m stair as a slope just fine; fewer surfaces than steps)
    const x0 = x - w / 2, x1 = x + w / 2;
    M.colQuad('stair', [x0, y0, z], [x0, y0 + rise, z + run], [x1, y0 + rise, z + run], [x1, y0, z]);
  }
}

// a tapered square beam between two points (centre line p0 -> p1), half widths w0 at p0 and w1 at p1, faces with
// the (alpha lattice) material; `up` picks the face orientation (default: world y, or x for vertical beams)
export function beam(M, mat, p0, p1, w0, w1 = w0, { up = null, c = null, ends = false, texLen = null } = {}) {
  const d = norm(sub(p1, p0));
  let u = up || (Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]);
  const s = norm(cross(d, u)); u = norm(cross(s, d));
  const L = Math.hypot(...sub(p1, p0));
  const corner = (p, w, a, b) => add(p, add(mul(s, a * w), mul(u, b * w)));
  const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let k = 0; k < 4; k++) {
    const [a, b] = C[k], [a2, b2] = C[(k + 1) % 4];
    const q0 = corner(p0, w0, a, b), q1 = corner(p0, w0, a2, b2), q2 = corner(p1, w1, a2, b2), q3 = corner(p1, w1, a, b);
    const fw = 2 * Math.max(w0, w1);
    M.quad(mat, q1, q0, q3, q2, { c, uv: [[0, texLen ?? L], [fw, texLen ?? L], [fw, 0], [0, 0]] });
  }
  if (ends) {
    const e0 = C.map(([a, b]) => corner(p0, w0, a, b)), e1 = C.map(([a, b]) => corner(p1, w1, a, b));
    M.quad(mat, e0[0], e0[1], e0[2], e0[3], { c }); M.quad(mat, e1[3], e1[2], e1[1], e1[0], { c });
  }
}

// a sculpted figure from primitives (a saint / statue / finial figure), standing at the origin facing +z, height h
export function statue(M, mat, h, { c = null, segs = 6, pose = 0 } = {}) {
  const s = h / 1.8;
  M.with(() => {
    M.scale(s);
    lathe(M, mat, [[0.32, 0], [0.3, 0.1], [0.24, 0.7], [0.2, 1.05], [0.22, 1.3], [0.2, 1.42], [0.08, 1.5]], { segs, c }); // robe + torso
    lathe(M, mat, [[0.0, 1.48], [0.1, 1.52], [0.12, 1.62], [0.1, 1.73], [0.0, 1.78]], { segs, c });                   // head
    for (const sd of [-1, 1]) {
      const a = pose && sd > 0 ? 1 : 0;
      beam(M, mat, [sd * 0.24, 1.36, 0], [sd * 0.3, a ? 1.75 : 0.95, a ? 0.05 : 0.12], 0.06, 0.05, { c });
    }
  });
}

// regular polygon ring (n corners, circumradius r, first corner at angle a0 degrees), CCW from above (outline)
export function ngon(n, r, a0 = 0, cx = 0, cz = 0) {
  const out = [];
  for (let k = 0; k < n; k++) { const a = ((a0 - (360 * k) / n) * Math.PI) / 180; out.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); }
  return signedArea(out) < 0 ? out : out.reverse();
}
export function rect(x0, z0, x1, z1) { return [[x0, z0], [x0, z1], [x1, z1], [x1, z0]]; }
export function around(n, fn) { for (let k = 0; k < n; k++) fn((360 * k) / n, k); }
export { TAU, lerp };

// half a dome over a half circle (an apse / exedra / Ottoman semi-dome): radius r at y0, rise (default r), opening
// towards -x (the half dome covers x >= 0); a0/a1 to turn it (degrees, clockwise from above)
export function semidome(M, mat, r, y0, { rise = r, segs = 12, rings = 6, a0 = -90, a1 = 90, c = null, wall = null, wallH = 0 } = {}) {
  const prof = [];
  for (let k = 0; k <= rings; k++) { const a = (k / rings) * (Math.PI / 2); prof.push([r * Math.cos(a), y0 + rise * Math.sin(a)]); }
  lathe(M, mat, prof, { segs, a0, a1, c });
  if (wall && wallH > 0) lathe(M, wall, [[r, y0 - wallH], [r, y0]], { segs, a0, a1, c });
}

// an Ottoman minaret: square base (to baseH), a polygonal shaft tapering from r, `balconies` serefe (galleries with
// a parapet, a muqarnas cone under each), a slender lead cone and a gilded finial; total height h
export function minaret(M, shaftMat, capMat, h, { r = 2.1, baseH = 9, balconies = 2, sides = 10, finial = null, trim = null } = {}) {
  const segsN = M.seg(sides, 6);
  if (M.far) { // (far: a shaft, one gallery ring, the cone)
    prism(M, shaftMat, 6, r * 1.2, -1, h * 0.8, { r1: r * 0.9 });
    prism(M, trim || shaftMat, 6, r * 1.6, h * 0.62, h * 0.65, { top: trim || shaftMat });
    spire(M, capMat, 6, r, h * 0.8, h * 0.2);
    return;
  }
  box(M, shaftMat, -r * 1.25, -1, -r * 1.25, r * 1.25, baseH, r * 1.25, { skip: { bottom: true } });
  prism(M, trim || shaftMat, 8, r * 1.35, baseH, baseH + 1.2, { r1: r, a0: 22.5 });
  const capH = h * 0.17, top = h - capH - 1.5;
  prism(M, shaftMat, segsN, r, baseH + 1.2, top, { r1: r * 0.82, smooth: true });
  for (let k = 0; k < balconies; k++) {
    const y = baseH + (top - baseH) * (0.55 + (0.38 * k) / Math.max(1, balconies - 1 || 1)) - (balconies === 1 ? 0 : 0);
    const yy = balconies === 1 ? top - 3 : Math.min(top - 2.5, y);
    const rr = r * (1 - 0.18 * ((yy - baseH) / (top - baseH)));
    prism(M, trim || shaftMat, segsN, rr, yy - 1.6, yy, { r1: rr + 0.9, smooth: true });            // the muqarnas cone
    prism(M, trim || shaftMat, segsN, rr + 0.9, yy, yy + 0.25, { smooth: true, top: trim || shaftMat }); // the floor
    if (!M.far) prism(M, trim || shaftMat, segsN, rr + 0.9, yy + 0.25, yy + 1.1, { smooth: true });     // the parapet
  }
  prism(M, trim || shaftMat, segsN, r * 0.82 + 0.2, top, top + 1.5, { smooth: true });
  spire(M, capMat, segsN, r * 0.82 + 0.15, top + 1.5, capH, { smooth: true });
  if (finial && !M.far) lathe(M, finial, [[0.25, h - 0.2], [0.45, h + 0.4], [0.2, h + 1.0], [0.05, h + 1.6]], { segs: 6 });
}
