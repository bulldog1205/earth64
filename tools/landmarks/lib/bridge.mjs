// Helpers for long bridges (docs/knowledge/engineering/landmarks.md "Long bridges"): a bridge is modelled whole
// along its model z axis (the deck's centre line x = 0), deck heights from a profile function, and placed by
// lmplace.js along the scene's bridge roads (SPEC.bridge = { axis, deckW, deck? }). Everything segment-wise so the
// emission's border clip cuts it cleanly and the near / mid / far tiers share the same stations.
//   deck(M, opts): the roadway slab (top, edges, underside), sidewalks, railings, walkable collision + rail walls
//   truss(M, mat, opts): a cut-out stiffening truss (two vertical side planes under the deck edges)
//   curtain(M, mat, opts): the suspenders between a cable curve and the deck as cut-out strips
//   cable(M, mat, pts, r): a main cable (a tube through the points)
//   parabola(p0, p1, sagY, n): points of a hanging cable from p0 to p1 whose lowest point is at sagY
import { tube } from './loft.mjs';

// stations along z every `step` metres from z0 to z1 (both included)
export function stations(z0, z1, step) {
  const n = Math.max(1, Math.round(Math.abs(z1 - z0) / step)), out = [];
  for (let k = 0; k <= n; k++) out.push(z0 + ((z1 - z0) * k) / n);
  return out;
}

// the roadway: from z0 to z1, half width hw, top at yAt(z); edge girder depth `depth` (the slab's sides, down to
// yAt - depth); top material (road texture: u across, v along), side / bottom materials; sidewalks (sw metres each
// side, kerb 0.25 m) and a railing (rail material, alpha) of railH; collision: the top as walkable floors, the
// railings as walls (Mario stays on the deck), the deck's underside not collidable
export function deck(M, { z0, z1, hw, yAt, step = 40, top, side, bottom = side, depth = 2, sw = 0, swMat = null, rail = null, railH = 1.2, collide = true }) {
  const zs = stations(z0, z1, M.near ? step : M.mid ? step * 3 : step * 4);
  for (let k = 0; k + 1 < zs.length; k++) {
    const a = zs[k], b = zs[k + 1], ya = yAt(a), yb = yAt(b);
    const L = Math.abs(b - a);
    // (the top: the roadway between the kerbs, the sidewalks raised 0.25 m)
    const rx = hw - sw;
    const UP = [0, 1, 0], DN = [0, -1, 0];
    M.quad(top, [-rx, ya, a], [rx, ya, a], [rx, yb, b], [-rx, yb, b], { uv: [[0, 0], [2 * rx, 0], [2 * rx, L], [0, L]].map(([u, v]) => [u, v + k * L]), n: UP });
    if (sw > 0 && M.near) for (const s of [-1, 1]) {
      const xi = s * rx, xo = s * hw, h = 0.25;
      M.quad(swMat || side, [Math.min(xi, xo), ya + h, a], [Math.max(xi, xo), ya + h, a], [Math.max(xi, xo), yb + h, b], [Math.min(xi, xo), yb + h, b], { n: UP });
      M.quad(side, [xi, ya, a], [xi, yb, b], [xi, yb + h, b], [xi, ya + h, a], { n: [-s, 0, 0] });
    }
    // the edges (fascia girders) and the underside
    for (const s of [-1, 1]) M.quad(side, [s * hw, ya - depth, a], [s * hw, yb - depth, b], [s * hw, yb + (sw > 0 ? 0.25 : 0), b], [s * hw, ya + (sw > 0 ? 0.25 : 0), a], { n: [s, 0, 0], uv: [[0, depth], [L, depth], [L, 0], [0, 0]] });
    M.quad(bottom, [-hw, ya - depth, a], [-hw, yb - depth, b], [hw, yb - depth, b], [hw, ya - depth, a], { n: DN });
    // the railings (cut-out), both edges
    if (rail && M.near) for (const s of [-1, 1]) M.quad(rail, [s * hw, ya + 0.25, a], [s * hw, yb + 0.25, b], [s * hw, yb + 0.25 + railH, b], [s * hw, ya + 0.25 + railH, a], { uv: [[0, railH], [L, railH], [L, 0], [0, 0]] });
    if (collide && M.near) {
      const lo = Math.min(a, b), hi = Math.max(a, b), ylo = a < b ? ya : yb, yhi = a < b ? yb : ya;
      M.colQuad('floor', [-hw, ylo, lo], [-hw, yhi, hi], [hw, yhi, hi], [hw, ylo, lo]);
      // (the railings: walls facing in, 1.6 m)
      M.colQuad('wall', [hw, ylo, lo], [hw, yhi, hi], [hw, yhi + 1.6, hi], [hw, ylo + 1.6, lo]);
      M.colQuad('wall', [-hw, yhi, hi], [-hw, ylo, lo], [-hw, ylo + 1.6, lo], [-hw, yhi + 1.6, hi]);
    }
  }
}

// a cut-out truss on both sides of the deck: vertical planes at x = +-hw from yAt(z) - depth to yAt(z) - top0
export function truss(M, mat, { z0, z1, hw, yAt, depth = 7.6, top0 = 0, step = 40, texM = 7.6 }) {
  const zs = stations(z0, z1, M.mid ? step * 2 : step);
  for (let k = 0; k + 1 < zs.length; k++) {
    const a = zs[k], b = zs[k + 1], ya = yAt(a) - top0, yb = yAt(b) - top0, L = Math.abs(b - a);
    for (const s of [-1, 1]) M.quad(mat, [s * hw, ya - depth, a], [s * hw, yb - depth, b], [s * hw, yb, b], [s * hw, ya, a], { uv: [[k * L, depth], [(k + 1) * L, depth], [(k + 1) * L, 0], [k * L, 0]].map(([u, v]) => [u * (texM / depth), v * (texM / depth)]) });
  }
}

// the suspenders: cut-out strips at x from the cable curve cy(z) down to the deck top yAt(z), from z0 to z1
export function curtain(M, mat, { x, z0, z1, cy, yAt, step = 20 }) {
  const zs = stations(z0, z1, M.mid ? step * 2 : step);
  for (let k = 0; k + 1 < zs.length; k++) {
    const a = zs[k], b = zs[k + 1], L = Math.abs(b - a);
    const ta = cy(a), tb = cy(b), ba = yAt(a) + 0.3, bb = yAt(b) + 0.3;
    if (ta - ba < 0.6 && tb - bb < 0.6) continue;
    M.quad(mat, [x, ba, a], [x, bb, b], [x, tb, b], [x, ta, a], { uv: [[k * L, ta - ba], [(k + 1) * L, tb - bb], [(k + 1) * L, 0], [k * L, 0]] });
  }
}

// a hanging cable between p0 and p1 ([x, y, z]) whose curve is a parabola through both ends and lowest at sagY
// (for a symmetric span: the mid point); n segments
export function parabola(p0, p1, sagY, n = 16) {
  const out = [];
  const ym = (p0[1] + p1[1]) / 2;
  for (let k = 0; k <= n; k++) {
    const t = k / n, lin = p0[1] + (p1[1] - p0[1]) * t;
    out.push([p0[0] + (p1[0] - p0[0]) * t, lin - 4 * (ym - sagY) * t * (1 - t), p0[2] + (p1[2] - p0[2]) * t]);
  }
  return out;
}
// y of such a cable at z (z between p0[2] and p1[2])
export function parabolaY(p0, p1, sagY, z) {
  const t = (z - p0[2]) / (p1[2] - p0[2]), ym = (p0[1] + p1[1]) / 2;
  return p0[1] + (p1[1] - p0[1]) * t - 4 * (ym - sagY) * t * (1 - t);
}

export function cable(M, mat, pts, r, segs = 5) { tube(M, mat, pts, r, { segs }); }
