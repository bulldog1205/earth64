// Lofted surfaces for organic landmark parts (statues, robes, arms, the Sphinx, Christ's figure ...) and swept
// profiles (bridge cables, arches). Everything goes through the Model's transform stack, metres, smooth normals.
//   loft(M, mat, sections, opts): a tube through cross-sections { c: [x, y, z], r: [rx, rz] | r, rf?(a, t) }
//   tube(M, mat, path, radii, opts): the same along a polyline with one radius per point (arms, cables, ribs)
//   sweep(M, mat, path, shape, opts): a 2D cross-section (closed or open polyline in the plane's [side, up])
//     carried along a path (girders, chords, deck edges)
// Section frames: the tangent of the centre path; `side` (default world x, or z when the path runs along x) is
// projected into the section plane, so a vertical robe has rx along x and rz along z.
import { v3, norm } from './mesh.mjs';

const { sub, cross, add, mul, dot } = v3;

function frames(cs, sideHint) {
  const n = cs.length;
  return cs.map((c, i) => {
    const a = cs[Math.max(0, i - 1)], b = cs[Math.min(n - 1, i + 1)];
    let t = norm(sub(b, a));
    if (!Number.isFinite(t[0]) || Math.hypot(...t) < 0.5) t = [0, 1, 0];
    let hint = sideHint || (Math.abs(t[0]) > 0.8 ? [0, 0, 1] : [1, 0, 0]);
    let s = sub(hint, mul(t, dot(hint, t)));
    if (Math.hypot(...s) < 1e-3) s = Math.abs(t[1]) < 0.9 ? cross([0, 1, 0], t) : cross([0, 0, 1], t);
    s = norm(s);
    const bvec = norm(cross(t, s)); // (s, b, t) right-handed: b = t x s
    return { t, s, b: mul(bvec, -1) };
  });
}

// sections: [{ c, r: number | [rx, rz], rf?: (angle rad, tSection 0..1) => radius factor, a0?: angle offset }]
// opts: segs (around), a0 / a1 (degrees: a partial loft, open), capTop / capBottom (material names: fans),
// c: colour | (angle, t) => colour, side: the frame hint, uvU (metres around), inward
export function loft(M, mat, sections, { segs = 12, a0 = 0, a1 = 360, angles = null, capTop = null, capBottom = null, c = null, side = null, inward = false } = {}) {
  // (angles: an explicit list of degrees, e.g. dense where a face needs vertices; replaces segs / a0 / a1)
  if (angles) { segs = angles.length - 1; a0 = angles[0]; a1 = angles[angles.length - 1]; }
  const cs = sections.map((s) => s.c);
  const F = frames(cs, side);
  const closed = Math.abs(a1 - a0) >= 359.9;
  const nu = segs, nv = sections.length - 1;
  const len = [0];
  for (let k = 1; k < cs.length; k++) len.push(len[k - 1] + Math.hypot(...sub(cs[k], cs[k - 1])));
  const P = [];
  for (let j = 0; j <= nv; j++) {
    const S = sections[j], f = F[j], row = [];
    const [rx, rz] = Array.isArray(S.r) ? S.r : [S.r, S.r];
    for (let i = 0; i <= nu; i++) {
      const ang = ((angles ? angles[i] : a0 + ((a1 - a0) * i) / nu) * Math.PI) / 180;
      const k = S.rf ? S.rf(ang, j / Math.max(1, nv)) : 1;
      const p = add(S.c, add(mul(f.s, Math.cos(ang) * rx * k), mul(f.b, Math.sin(ang) * rz * k)));
      row.push({ p, ang, ctr: S.c });
    }
    P.push(row);
  }
  // normals: finite differences, oriented away from the section centre
  const per = 2 * Math.PI * Math.max(...sections.map((s) => (Array.isArray(s.r) ? Math.max(...s.r) : s.r)));
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const q = P[j][i];
    const im = closed ? (i === 0 ? nu - 1 : i - 1) : Math.max(0, i - 1), ip = closed ? (i === nu ? 1 : i + 1) : Math.min(nu, i + 1);
    const du = sub(P[j][ip].p, P[j][im].p), dv = sub(P[Math.min(nv, j + 1)][i].p, P[Math.max(0, j - 1)][i].p);
    let n = norm(cross(du, dv));
    const o = sub(q.p, q.ctr);
    if (Math.hypot(...o) > 1e-6 && dot(n, o) < 0) n = mul(n, -1);
    if (!Number.isFinite(n[0])) n = norm(o);
    q.n = inward ? mul(n, -1) : n;
    q.uv = [(per * i) / nu, len[nv] - len[j]];
    const cc = typeof c === 'function' ? c(q.ang, j / Math.max(1, nv)) : c;
    q.c = cc;
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = P[j][i], b = P[j][i + 1], cc = P[j + 1][i + 1], d = P[j + 1][i];
    M.tri(mat, a, b, cc); M.tri(mat, a, cc, d);
  }
  const cap = (row, ctr, t, m) => {
    const nrm = t;
    for (let i = 0; i < nu; i++) M.tri(m, { p: ctr, n: nrm, uv: [0, 0], c: row[i].c }, { p: row[i].p, n: nrm, uv: [1, 0], c: row[i].c }, { p: row[i + 1].p, n: nrm, uv: [0, 1], c: row[i].c });
  };
  if (capTop) cap(P[nv], cs[nv], F[nv].t, capTop);
  if (capBottom) cap(P[0], cs[0], mul(F[0].t, -1), capBottom);
}

// a round tube along a polyline: radii per point (or one number); segs around
export function tube(M, mat, path, radii, opts = {}) {
  const r = Array.isArray(radii) ? radii : path.map(() => radii);
  loft(M, mat, path.map((c, i) => ({ c, r: r[i] })), opts);
}

// a 2D shape (polyline [[side, up], ...], closed: true joins the ends) carried along a path (points), frames as
// loft's with `up` as the hint for the shape's up axis (default world y; for vertical paths world z)
export function sweep(M, mat, path, shape, { closed = true, up = null, c = null } = {}) {
  const n = path.length;
  for (let i = 0; i + 1 < n; i++) {
    const fr = (k) => {
      const a = path[Math.max(0, k - 1)], b = path[Math.min(n - 1, k + 1)];
      const t = norm(sub(b, a));
      let u = up || (Math.abs(t[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]);
      u = norm(sub(u, mul(t, dot(u, t))));
      const s = norm(cross(t, u));
      return { s, u };
    };
    const f0 = fr(i), f1 = fr(i + 1), p0 = path[i], p1 = path[i + 1];
    const m = shape.length, L = Math.hypot(...sub(p1, p0));
    for (let k = 0; k < (closed ? m : m - 1); k++) {
      const A = shape[k], B = shape[(k + 1) % m];
      const W = (p, f, q) => add(p, add(mul(f.s, q[0]), mul(f.u, q[1])));
      const e = Math.hypot(B[0] - A[0], B[1] - A[1]);
      M.quad(mat, W(p0, f0, A), W(p0, f0, B), W(p1, f1, B), W(p1, f1, A), { c, uv: [[0, 0], [e, 0], [e, L], [0, L]] });
    }
  }
}

// a catenary-ish sag between two points: n + 1 points, sag metres at mid-span (parabola)
export function sag(p0, p1, sagM, n = 8) {
  const out = [];
  for (let k = 0; k <= n; k++) { const t = k / n; const p = v3.lerp(p0, p1, t); p[1] -= 4 * sagM * t * (1 - t); out.push(p); }
  return out;
}
