// Helpers for towers and skyscrapers (stacked setback prisms from OSM building:part rings, facade textures with
// window grids, tapering masts, observation decks). Metres, through the Model's transform stack.
//   stack(M, tiers, opts): tiers [{ ring, y0, y1, mat, top?, roofMat?, col? }] -> walls + flat roofs + collision
//   windowGrid({...}): a facade texture (window columns / floor bands / piers), CI8-ready Canvas
//   ringOffset(ring, d): a ring grown (d > 0) or shrunk along its edge normals (parapets, cornices)
import { extrude, polyFill } from './shapes.mjs';
import { Canvas, mix, scale } from './tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

// a ring (CCW from above like the footprints) offset by d metres outwards (miter joins, clamped)
export function ringOffset(ring, d) {
  const n = ring.length, s = signedArea(ring) < 0 ? 1 : -1; // (outward normal side for the scene's winding)
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = ring[(i + n - 1) % n], q = ring[i], r = ring[(i + 1) % n];
    const e1 = [q[0] - p[0], q[1] - p[1]], e2 = [r[0] - q[0], r[1] - q[1]];
    const l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
    // walking a -> b the outside is on the right: right normal of (dx, dz) with z down is (-dz, dx)... sign by winding
    const n1 = [(-e1[1] / l1) * s, (e1[0] / l1) * s], n2 = [(-e2[1] / l2) * s, (e2[0] / l2) * s];
    let m = [n1[0] + n2[0], n1[1] + n2[1]];
    const ml = Math.hypot(...m) || 1; m = [m[0] / ml, m[1] / ml];
    const cosh = Math.max(0.35, m[0] * n1[0] + m[1] * n1[1]);
    out.push([q[0] + (m[0] * d) / cosh, q[1] + (m[1] * d) / cosh]);
  }
  // (check: an outward offset must grow the area)
  const a0 = Math.abs(signedArea(ring)), a1 = Math.abs(signedArea(out));
  if ((d > 0 && a1 < a0) || (d < 0 && a1 > a0)) return ringOffset(ring.map((p) => p).reverse(), d).reverse();
  return out;
}

// stacked prisms: walls (uv u = perimeter metres, v from each tier's top so window rows line up with floors when
// vTop is given), flat roofs, collision walls + walkable roofs (near only)
export function stack(M, tiers, { collide = true, roofKind = 'roof' } = {}) {
  for (const t0 of tiers) {
    const t = { ...t0, ring: ccwRing(t0.ring) };
    extrude(M, t.mat, t.ring, t.y0, t.y1, { top: t.top === false ? null : (t.roofMat || t.mat), c: t.c || null, vTop: t.vTop ?? 0 });
    if (collide && M.near && t.col !== false) M.colPrism(t.ring, t.y0, t.y1, { topKind: roofKind });
  }
}

// a cornice / parapet band around a ring: an outward lip (d metres proud) from y0 to y1, with its top and bottom
export function band(M, mat, ring, y0, y1, d = 0.4) {
  const o = ringOffset(ring, d);
  extrude(M, mat, o, y0, y1, { top: mat, bottom: mat });
}

// a facade texture: w x h texels, `cols` window columns and `rows` floors per repeat. Colours: pier (the wall
// between columns), spandrel (between floors), glass (with a sky reflection gradient), frame (mullions).
// opts.lit: share of windows lit warmer (0..1), opts.vstripe: continuous vertical stripes (spandrels = glass tone)
export function windowGrid({ w = 64, h = 64, cols = 4, rows = 4, pier, spandrel, glass, frame = null, winW = 0.6, winH = 0.62, vstripe = false, sill = null, seed = 5, lit = 0, reflect = 0.25, grain = 0.04 } = {}) {
  const c = new Canvas(w, h, pier);
  const cw = w / cols, rh = h / rows;
  let s = seed * 9301 + 49297;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const x0 = i * cw + (cw * (1 - winW)) / 2, y0 = j * rh + (rh * (1 - winH)) / 2;
    if (vstripe) c.rect(x0, j * rh, cw * winW, rh, spandrel);
    else if (spandrel) c.rect(x0, j * rh, cw * winW, rh, mix(pier, spandrel, 0.5));
    const g = rnd() < lit ? mix(glass, [255, 214, 150], 0.35) : glass;
    c.shape((x, y) => x >= x0 && x < x0 + cw * winW && y >= y0 && y < y0 + rh * winH, (x, y) => mix(g, scale(g, 1.6), reflect * (1 - (y - y0) / (rh * winH))));
    if (frame) { c.rect(x0 + (cw * winW) / 2 - 0.5, y0, 1, rh * winH, frame); }
    if (sill) c.rect(x0 - 0.5, y0 + rh * winH, cw * winW + 1, 1, sill);
  }
  if (grain) c.grain(grain, 2, seed);
  c.fmt = 'ci8';
  return c;
}

// helpers for rings
// the footprint winding (CCW seen from above with z down: signedArea < 0): extrude's walls then face out
export const ccwRing = (r) => (signedArea(r) > 0 ? r.slice().reverse() : r);
export const ringBox = (x0, z0, x1, z1) => [[x0, z0], [x0, z1], [x1, z1], [x1, z0]];
export const ringScale = (ring, sx, sz = sx, cx = 0, cz = 0) => ring.map(([x, z]) => [cx + (x - cx) * sx, cz + (z - cz) * sz]);
export { polyFill };

// an obelisk: a square shaft tapering from half side b0 (at y0) to b1 (at y1), the pyramidion to y1 + ph; the shaft's
// material changes at yc (lower / upper; the Washington Monument's two marbles), uv metres
export function obelisk(M, { b0, b1, y0 = 0, y1, ph, yc = null, lower, upper = lower, cap = upper }) {
  const at = (y) => b0 + (b1 - b0) * ((y - y0) / (y1 - y0));
  const seg = (ya, yb, mat) => {
    const a = at(ya), b = at(yb);
    for (let k = 0; k < 4; k++) M.with(() => {
      M.rotateY(k * 90);
      M.quad(mat, [-a, ya, a], [a, ya, a], [b, yb, b], [-b, yb, b], { uv: [[0, yb - ya], [2 * a, yb - ya], [a + b, 0], [a - b, 0]] });
    });
  };
  if (yc != null && yc > y0 && yc < y1) { seg(y0, yc, lower); seg(yc, y1, upper); } else seg(y0, y1, lower);
  for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); M.tri(cap, { p: [-b1, y1, b1], uv: [0, ph] }, { p: [b1, y1, b1], uv: [2 * b1, ph] }, { p: [0, y1 + ph, 0], uv: [b1, 0] }); });
}
