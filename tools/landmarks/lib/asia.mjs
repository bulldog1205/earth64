// Helpers for the Asian / Middle-Eastern landmarks (onion domes, chhatris, curved East Asian roofs, tiered towers).
// Additive: nothing here changes lib/shapes.mjs; every helper works through the Model's transform stack (metres).
import { lathe, prism, box, around } from './shapes.mjs';
import { v3, norm } from './mesh.mjs';

// a lathe whose profile comes from a function: f(t) -> [r, y] for t in 0..1, n steps (bottom to top)
export function latheFn(M, mat, f, n, opts = {}) {
  const prof = [];
  for (let k = 0; k <= n; k++) prof.push(f(k / n));
  lathe(M, mat, prof, opts);
}

// the Mughal / Persian onion dome profile: from radius r0 at y0, bulging to rMax at ~bulgeT of its height h, then
// drawing in to a neck radius rTop at y0 + h (the lotus crown / finial sit there). Returns f(t) -> [r, y].
export function onionFn(r0, rMax, y0, h, { bulgeT = 0.25, rTop = 0.08 * r0, pow = 0.85 } = {}) {
  return (t) => {
    let r;
    if (t <= bulgeT) r = r0 + (rMax - r0) * Math.sin((t / bulgeT) * (Math.PI / 2));
    else { const s = (t - bulgeT) / (1 - bulgeT); r = rTop + (rMax - rTop) * Math.pow(Math.max(0, Math.cos(s * (Math.PI / 2))), pow); }
    return [Math.max(0, r), y0 + h * t];
  };
}

// a gilded finial (stacked bulbs) from y0, height h, base radius r; simple: a 3-ring spike (small or far finials)
export function finial(M, mat, y0, h, r, { segs = 6, crescent = false, simple = false } = {}) {
  const P = simple || M.far ? [[0.8, 0], [1, 0.3], [0.35, 0.55], [0.02, 1]]
    : [[0.6, 0], [1, 0.07], [0.45, 0.15], [1.05, 0.27], [0.4, 0.38], [0.8, 0.48], [0.28, 0.58], [0.55, 0.68], [0.12, 0.8], [0.02, crescent ? 0.82 : 1]];
  lathe(M, mat, P.map(([a, b]) => [a * r, y0 + b * h]), { segs: M.far ? Math.min(segs, 4) : segs });
  if (crescent && M.near) {
    // an upright crescent (a U of short beams) and a thin tip
    const yc = y0 + 0.82 * h, R = 0.09 * h, w = Math.max(0.05, r * 0.22);
    for (let k = 0; k < 5; k++) {
      const a0 = Math.PI * (1 + k / 5), a1 = Math.PI * (1 + (k + 1) / 5);
      const p0 = [Math.cos(a0) * R, yc + R + Math.sin(a0) * R, 0], p1 = [Math.cos(a1) * R, yc + R + Math.sin(a1) * R, 0];
      beamQuad(M, mat, p0, p1, w);
    }
    beamQuad(M, mat, [0, yc - 0.02 * h, 0], [0, y0 + h, 0], w * 0.7);
  }
}
// a thin square bar between two points (4 faces)
export function beamQuad(M, mat, p0, p1, w) {
  const d = norm(v3.sub(p1, p0));
  let u = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
  const s = norm(v3.cross(d, u)); u = norm(v3.cross(s, d));
  const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  const cn = (p, a, b) => v3.add(p, v3.add(v3.mul(s, a * w), v3.mul(u, b * w)));
  for (let k = 0; k < 4; k++) {
    const [a, b] = C[k], [a2, b2] = C[(k + 1) % 4];
    M.quad(mat, cn(p0, a2, b2), cn(p0, a, b), cn(p1, a, b), cn(p1, a2, b2));
  }
}

// a chhatri (domed kiosk): an octagonal plinth, an open arcade (cut-out material, both sides), a chhajja (thin
// projecting eave), a drum, an onion dome and a finial. r = the arcade's radius. Returns the top height.
export function chhatri(M, { stone, arcade, dome: domeMat, gold }, r, y0, { plinthH = 0.6, arcH = r * 1.15, domeH = r * 1.25, finialH = r * 0.6, segs = 8, arcU = null } = {}) {
  const a0 = 22.5, n = M.far ? 6 : 8, ao = M.far ? 0 : a0;
  if (M.far) { // (far: one prism and the dome)
    prism(M, stone, 6, r * 1.1, y0, y0 + plinthH + arcH + r * 0.4);
    const yd = y0 + plinthH + arcH + r * 0.4;
    latheFn(M, domeMat, onionFn(r * 0.88, r * 1.0, yd, domeH, { bulgeT: 0.3, rTop: r * 0.12 }), 2, { segs: 4 });
    return yd + domeH;
  }
  if (plinthH > 0.15) prism(M, stone, n, r * 1.08, y0, y0 + plinthH, { a0: ao, top: M.far ? null : stone });
  const y1 = y0 + plinthH, y2 = y1 + arcH;
  if (M.far) prism(M, stone, n, r, y1, y2, { a0: ao });
  else prism(M, arcade, 8, r, y1, y2, { a0, uvU: arcU ?? 8 * 2 * r * Math.sin(Math.PI / 8) });
  // the chhajja: a flared thin eave
  if (M.near) {
    prism(M, stone, 8, r * 1.02, y2, y2 + r * 0.12, { r1: r * 1.22, a0 });
    prism(M, stone, 8, r * 1.22, y2 + r * 0.12, y2 + r * 0.17, { a0, top: stone });
  } else if (M.mid) prism(M, stone, 8, r * 1.02, y2, y2 + r * 0.17, { r1: r * 1.22, a0, top: stone });
  const y3 = y2 + r * 0.17;
  if (M.near) prism(M, stone, 8, r * 0.9, y3, y3 + r * 0.25, { a0 });
  const y4 = y3 + r * 0.25;
  latheFn(M, domeMat, onionFn(r * 0.88, r * 1.0, y4, domeH, { bulgeT: 0.3, rTop: r * 0.12 }), M.near ? 3 : 2, { segs: M.near ? segs : M.mid ? Math.max(5, segs - 3) : 4 });
  if (M.near && gold && finialH > 0) finial(M, gold, y4 + domeH, finialH, r * 0.12, { segs: 4, simple: true });
  return y4 + domeH + finialH;
}

// ---- East Asian roofs --------------------------------------------------------------------------------------------
// A hipped (or hip-and-gable) roof with curved, upturned eaves over the rectangle |x| <= hx, |z| <= hz (the eave
// line, at y0), ridge along x at y0 + h with half length rx (rx = hx - hz for a pure hip). The slope sags (concave
// profile, `sag`) and the eave corners turn up by `lift`. One material for the tiles (uv along the slope), one for the
// eave edge band (fascia, optional). Seg: subdivisions along the slope and along the eave.
export function curvedHipRoof(M, mat, hx, hz, y0, h, { rx = Math.max(0, hx - hz), sag = 0.18, lift = 0.6, nSlope = 4, nEave = 6, fascia = null, fasciaH = 0.35, ridge = null, ridgeW = 0.3, under = null } = {}) {
  // a point on the roof: side (0 = +z front, 1 = +x, 2 = -z, 3 = -x), s along the eave (-1..1), t up the slope (0..1)
  const P = (eaveA, eaveB, ridgeA, ridgeB, s, t, corner) => {
    // eave point (with the corner lift) and ridge point, blended along t with a concave sag
    const e = v3.lerp(eaveA, eaveB, s), r = v3.lerp(ridgeA, ridgeB, s);
    const cl = corner(s);
    e[1] += lift * cl;
    const p = v3.lerp(e, r, t);
    p[1] -= sag * h * Math.sin(Math.PI * t) * (1 - 0.5 * cl);
    return p;
  };
  const sides = [
    // front (+z): eave from (-hx, hz) to (hx, hz), ridge from (-rx, 0) to (rx, 0)
    [[-hx, y0, hz], [hx, y0, hz], [-rx, y0 + h, 0], [rx, y0 + h, 0]],
    [[hx, y0, hz], [hx, y0, -hz], [rx, y0 + h, 0], [rx, y0 + h, 0]],
    [[hx, y0, -hz], [-hx, y0, -hz], [rx, y0 + h, 0], [-rx, y0 + h, 0]],
    [[-hx, y0, -hz], [-hx, y0, hz], [-rx, y0 + h, 0], [-rx, y0 + h, 0]],
  ];
  const corner = (s) => Math.pow(Math.abs(2 * s - 1), 3);
  for (const [eA, eB, rA, rB] of sides) {
    const len = Math.hypot(eB[0] - eA[0], eB[2] - eA[2]);
    const slopeLen = Math.hypot(h, Math.hypot(...v3.sub(v3.lerp(eA, eB, 0.5), v3.lerp(rA, rB, 0.5)).filter((_, i) => i !== 1)));
    const ne = Math.max(2, nEave), ns = Math.max(1, nSlope);
    for (let i = 0; i < ne; i++) for (let j = 0; j < ns; j++) {
      const s0 = i / ne, s1 = (i + 1) / ne, t0 = j / ns, t1 = (j + 1) / ns;
      const q = (s, t) => ({ p: P(eA, eB, rA, rB, s, t, corner), uv: [s * len, (1 - t) * slopeLen] });
      const a = q(s0, t0), b = q(s1, t0), c = q(s1, t1), d = q(s0, t1);
      M.tri(mat, a, b, c); M.tri(mat, a, c, d);
      if (under) { M.tri(under, a, c, b); M.tri(under, a, d, c); }
    }
    if (fascia) for (let i = 0; i < ne; i++) {
      const s0 = i / ne, s1 = (i + 1) / ne;
      const a = P(eA, eB, rA, rB, s0, 0, corner), b = P(eA, eB, rA, rB, s1, 0, corner);
      M.quad(fascia, [a[0], a[1] - fasciaH, a[2]], [b[0], b[1] - fasciaH, b[2]], b, a, { uv: [[s0 * len, fasciaH], [s1 * len, fasciaH], [s1 * len, 0], [s0 * len, 0]] });
    }
  }
  if (ridge && rx > 0) box(M, ridge, -rx - ridgeW, y0 + h - ridgeW * 0.5, -ridgeW, rx + ridgeW, y0 + h + ridgeW * 1.5, ridgeW, { skip: { bottom: true } });
}

// a square pyramidal (pavilion) roof with curved eaves: curvedHipRoof with rx = 0
export function curvedPyramidRoof(M, mat, hw, y0, h, opts = {}) { curvedHipRoof(M, mat, hw, hw, y0, h, { ...opts, rx: 0 }); }

// a round (n-gon) tiered roof cone with a concave profile and an upturned rim: radius r at y0 to rTop at y0 + h
export function curvedConeRoof(M, mat, n, r, y0, h, { rTop = 0, sag = 0.2, lift = 0.3, steps = 3, a0 = 0 } = {}) {
  const prof = [];
  for (let k = 0; k <= steps; k++) { const t = k / steps; prof.push([r + (rTop - r) * t, y0 + h * t - sag * h * Math.sin(Math.PI * t) + (k === 0 ? lift : 0)]); }
  lathe(M, mat, prof, { segs: n, a0 });
}

export { around };

// ---- towers ------------------------------------------------------------------------------------------------------
// a band of quads between two rings of the same length (ring a at height ya, ring b at yb; CCW from above as
// footprints): the walls of a tapering / flaring section. uv: u = perimeter metres along ring a, v = metres down
// from the top edge (vTop at yb). Flat-shaded unless smooth.
export function loft(M, mat, ra, ya, rb, yb, { vTop = 0, c = null, smooth = false } = {}) {
  const n = ra.length;
  let u = 0;
  for (let i = 0; i < n; i++) {
    const a0 = ra[i], a1 = ra[(i + 1) % n], b0 = rb[i], b1 = rb[(i + 1) % n];
    const l = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
    const h = Math.hypot(yb - ya, Math.hypot(b0[0] - a0[0], b0[1] - a0[1]));
    if (l < 1e-6 && Math.hypot(b1[0] - b0[0], b1[1] - b0[1]) < 1e-6) continue;
    M.quad(mat, [a0[0], ya, a0[1]], [a1[0], ya, a1[1]], [b1[0], yb, b1[1]], [b0[0], yb, b0[1]], { uv: [[u, vTop + h], [u + l, vTop + h], [u + l, vTop], [u, vTop]], c });
    u += l;
  }
}
// a ring scaled about the origin
export const scaleRing = (r, s, sz = s) => r.map(([x, z]) => [x * s, z * sz]);

// a skirt roof (the lower eave of a double-eaved hall): a ring of four sloping strips from the eave rectangle
// (|x| <= ox, |z| <= oz at y0, corners lifted by `lift`) up to the body (|x| <= ix, |z| <= iz at y1); concave sag
export function skirtRoof(M, mat, ox, oz, ix, iz, y0, y1, { lift = 0.5, sag = 0.12, n = 6, fascia = null, fasciaH = 0.35, under = null } = {}) {
  const sides = [
    [[-ox, oz], [ox, oz], [-ix, iz], [ix, iz]], [[ox, oz], [ox, -oz], [ix, iz], [ix, -iz]],
    [[ox, -oz], [-ox, -oz], [ix, -iz], [-ix, -iz]], [[-ox, -oz], [-ox, oz], [-ix, -iz], [-ix, iz]],
  ];
  const corner = (s) => Math.pow(Math.abs(2 * s - 1), 3);
  for (const [eA, eB, iA, iB] of sides) {
    const len = Math.hypot(eB[0] - eA[0], eB[1] - eA[1]);
    const P = (s, t) => {
      const e = [eA[0] + (eB[0] - eA[0]) * s, eA[1] + (eB[1] - eA[1]) * s], i = [iA[0] + (iB[0] - iA[0]) * s, iA[1] + (iB[1] - iA[1]) * s];
      const ye = y0 + lift * corner(s);
      return [e[0] + (i[0] - e[0]) * t, ye + (y1 - ye) * t - sag * (y1 - y0) * Math.sin(Math.PI * t), e[1] + (i[1] - e[1]) * t];
    };
    const sl = Math.hypot(y1 - y0, Math.hypot(iA[0] - eA[0], iA[1] - eA[1]));
    for (let k = 0; k < n; k++) {
      const s0 = k / n, s1 = (k + 1) / n;
      const a = P(s0, 0), b = P(s1, 0), c = P(s1, 0.5), d = P(s0, 0.5), c2 = P(s1, 1), d2 = P(s0, 1);
      const uv = (s, t) => [s * len, (1 - t) * sl];
      M.quad(mat, a, b, c, d, { uv: [uv(s0, 0), uv(s1, 0), uv(s1, 0.5), uv(s0, 0.5)] });
      M.quad(mat, d, c, c2, d2, { uv: [uv(s0, 0.5), uv(s1, 0.5), uv(s1, 1), uv(s0, 1)] });
      if (under) M.quad(under, b, a, [a[0] + (d2[0] - a[0]) * 0.35, a[1] - 0.3 + (d2[1] - a[1]) * 0.35, a[2] + (d2[2] - a[2]) * 0.35], [b[0] + (c2[0] - b[0]) * 0.35, b[1] - 0.3 + (c2[1] - b[1]) * 0.35, b[2] + (c2[2] - b[2]) * 0.35]);
      if (fascia) M.quad(fascia, [a[0], a[1] - fasciaH, a[2]], [b[0], b[1] - fasciaH, b[2]], b, a, { uv: [[s0 * len, fasciaH], [s1 * len, fasciaH], [s1 * len, 0], [s0 * len, 0]] });
    }
  }
}

// a Chinese / Korean / Japanese timber hall: the body (walls with the column-and-door texture, |x| <= hx,
// |z| <= hz from y0 to y0 + h), the bracket band under the eaves, and its roof: { kind: 'hip' | 'xieshan' |
// 'pyramid', double: true (a skirt roof and a clerestory below the main roof), out: eave overhang, rise, ridge
// (ridge half length for hip roofs; default hx - hz) }. mats: { wall, bracket, tile, ridge, under, gable }.
// Returns { eave, top, ex, ez } of the top roof. LOD: M.far drops the brackets, the fascia and the ridge.
export function hall(M, mats, { hx, hz, y0, h, out = 3, rise = null, kind = 'hip', double = false, skirtRise = 3, clerestory = 2.6, ridge = null, nE = null, lift = null, sag = 0.16 } = {}) {
  const wallU = (a, b, y1) => M.quad(mats.wall, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], { uv: [[0, y1 - y0], [Math.hypot(b[0] - a[0], b[1] - a[1]), y1 - y0], [Math.hypot(b[0] - a[0], b[1] - a[1]), 0], [0, 0]] });
  const ring = (x, z) => [[-x, z], [x, z], [x, -z], [-x, -z]];
  const R = ring(hx, hz);
  let y = y0 + h;
  for (let i = 0; i < 4; i++) wallU(R[i], R[(i + 1) % 4], y);
  const band = (x, z, ya, yb) => { if (M.far || !mats.bracket) return; const r = ring(x, z); for (let i = 0; i < 4; i++) { const a = r[i], b = r[(i + 1) % 4], l = Math.hypot(b[0] - a[0], b[1] - a[1]); M.quad(mats.bracket, [a[0], ya, a[1]], [b[0], ya, b[1]], [b[0], yb, b[1]], [a[0], yb, a[1]], { uv: [[0, yb - ya], [l, yb - ya], [l, 0], [0, 0]] }); } };
  const segs = nE ?? (M.near ? 6 : M.mid ? 3 : 2);
  const lf = lift ?? Math.min(1.4, out * 0.35);
  if (double) {
    band(hx, hz, y, y + 0.9);
    const ox = hx + out, oz = hz + out, ix = hx - out * 0.25, iz = hz - out * 0.25;
    skirtRoof(M, mats.tile, ox, oz, ix, iz, y + 0.6, y + 0.6 + skirtRise, { lift: lf, n: segs, fascia: M.far ? null : mats.ridge, under: M.near ? mats.under : null });
    y = y + 0.6 + skirtRise;
    // the clerestory (the upper body) with its own brackets
    const r2 = ring(ix, iz);
    for (let i = 0; i < 4; i++) { const a = r2[i], b = r2[(i + 1) % 4]; M.quad(mats.wall, [a[0], y - 0.5, a[1]], [b[0], y - 0.5, b[1]], [b[0], y + clerestory, b[1]], [a[0], y + clerestory, a[1]]); }
    y += clerestory;
    band(ix, iz, y - 0.9, y);
    hx = ix; hz = iz;
  } else band(hx, hz, y - 0.9, y);
  const ex = hx + out, ez = hz + out, rr = rise ?? (hz + out) * 0.85;
  const rx = kind === 'pyramid' ? 0 : ridge ?? Math.max(0, ex - ez);
  curvedHipRoof(M, mats.tile, ex, ez, y, rr, { rx, sag, lift: lf, nSlope: M.near ? 3 : 2, nEave: segs, fascia: M.far ? null : mats.ridge, ridge: kind === 'pyramid' || M.far ? null : mats.ridge, ridgeW: 0.45, under: M.near ? mats.under : null });
  if (kind === 'xieshan' && !M.far) {
    // the gable triangles in the upper part of the end slopes
    for (const s of [-1, 1]) {
      const gx = s * (rx + 0.2), gz = ez * 0.5, yg = y + rr * 0.55;
      const t = [[gx, yg, -gz], [gx, yg, gz], [gx, y + rr, 0]];
      if (s > 0) M.tri(mats.gable || mats.wall, { p: t[0] }, { p: t[2] }, { p: t[1] }); else M.tri(mats.gable || mats.wall, { p: t[0] }, { p: t[1] }, { p: t[2] });
    }
  }
  return { eave: y, top: y + rr, ex, ez };
}

// ---- East Asian timber architecture: textures and materials ----------------------------------------------------
// Registers the procedural textures of a Chinese (Korean, Japanese) hall in a palette and returns the materials:
// tile (glazed barrel tiles in rows down the slope), ridge (the ridge / fascia colour), bracket (painted dougong
// band), wall (red columns with lattice doors and windows), under (the painted eave soffit), balus (a white marble
// balustrade, cut-out), face (a marble terrace face with the dragon-head drain spouts), pave (grey brick).
// pal: { tile, tileD, ridge, wall, door, bracketA, bracketB, marble, pave, prefix }
export function eastAsiaMats(M, pal) {
  const { hex: _h } = { hex: null };
  const p = pal.prefix || 'ea';
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const sc = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  M.tex(`${p}_tile`, () => {
    const c = new pal.Canvas(16, 32, pal.tile);
    // barrel tiles: a column of convex rolls every 4 px (light crest, dark gutter), courses every 8 px
    c.map((x, y) => { const u = x % 4; const roll = u === 1 ? 1.1 : u === 2 ? 1.04 : u === 3 ? 0.84 : 0.93; return sc(mixc(pal.tile, pal.tileD, (y % 8) / 20), roll); });
    c.fmt = 'ci4'; return c;
  });
  M.tex(`${p}_bracket`, () => {
    const c = new pal.Canvas(32, 16, pal.bracketA);
    for (let k = 0; k < 4; k++) { const x = k * 8; c.rect(x + 1, 2, 6, 3, pal.bracketB).rect(x + 2, 6, 4, 3, pal.bracketB).rect(x + 3, 10, 2, 5, pal.bracketB); c.rect(x + 2, 2, 4, 1, mixc(pal.bracketB, [255, 255, 255], 0.4)); }
    c.rect(0, 0, 32, 1, pal.ridge).rect(0, 15, 32, 1, pal.wall);
    c.fmt = 'ci4'; return c;
  });
  M.tex(`${p}_wall`, () => {
    // one bay (4 m x 10 m): a red column at each side, lattice doors (gold studs) below, a lattice window band above
    const c = new pal.Canvas(32, 64, pal.wall);
    c.rect(0, 0, 3, 64, sc(pal.wall, 1.12)).rect(29, 0, 3, 64, sc(pal.wall, 1.12));
    c.rect(4, 22, 24, 40, sc(pal.door, 0.95));
    c.map((x, y, col) => (x >= 5 && x < 27 && y >= 24 && y < 44 && ((x + y) % 4 === 0 || (x - y + 64) % 4 === 0) ? sc(pal.door, 0.6) : null));
    c.rect(15, 22, 2, 40, sc(pal.door, 0.7));
    c.rect(4, 6, 24, 12, sc(pal.door, 0.9));
    c.map((x, y, col) => (x >= 5 && x < 27 && y >= 7 && y < 17 && (x % 3 === 0 || y % 3 === 0) ? sc(pal.door, 0.55) : null));
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) c.rect(7 + i * 8, 47 + j * 4, 1, 1, [214, 176, 70]);
    c.rect(0, 62, 32, 2, sc(pal.wall, 0.7));
    c.fmt = 'ci4'; return c;
  });
  M.tex(`${p}_balus`, () => {
    const c = new pal.Canvas(32, 16, pal.marble);
    c.cut((x, y) => y > 4 && y < 12 && (x % 16) > 3 && (x % 16) < 15);
    c.rect(0, 0, 32, 2, sc(pal.marble, 1.05)).rect(0, 12, 32, 4, sc(pal.marble, 0.92));
    for (const x of [1, 17]) { c.rect(x, 0, 2.5, 16, sc(pal.marble, 1.06)); c.ellipse(x + 1.25, 1, 1.6, 1.4, sc(pal.marble, 0.98)); }
    c.fmt = 'ci4'; return c;
  });
  M.tex(`${p}_face`, () => {
    const c = new pal.Canvas(32, 16, pal.marble);
    c.rect(0, 0, 32, 3, sc(pal.marble, 1.04)).rect(0, 3, 32, 1, sc(pal.marble, 0.82)).rect(0, 13, 32, 3, sc(pal.marble, 0.88));
    for (const x of [8, 24]) { c.ellipse(x, 5, 1.6, 1.3, sc(pal.marble, 0.7)); c.rect(x - 0.5, 6, 1, 1, sc(pal.marble, 0.5)); }
    c.map((x, y, col) => (y > 6 && y < 13 && (x % 16 === 0) ? sc(col, 0.9) : null));
    c.fmt = 'ci4'; return c;
  });
  M.tex(`${p}_pave`, () => { const c = new pal.Canvas(32, 32, pal.pave); c.ashlar(8, 16, 0.93, { seed: 5, vary: 0.04 }); c.fmt = 'ci4'; return c; });
  M.tex(`${p}_under`, () => { const c = new pal.Canvas(16, 16, pal.bracketA); c.map((x, y) => (x % 4 < 2 ? pal.bracketA : pal.bracketB)); c.rect(0, 0, 16, 2, pal.wall); c.fmt = 'ci4'; return c; });
  return {
    tile: M.mat(`${p}_tile`, { tex: `${p}_tile`, texM: [1.6, 3.2] }),
    ridge: M.mat(`${p}_ridge`, { color: pal.ridge }),
    bracket: M.mat(`${p}_bracket`, { tex: `${p}_bracket`, texM: [3.2, 1.0], cmt: 2 }),
    wall: M.mat(`${p}_wall`, { tex: `${p}_wall`, texM: [pal.bay || 4.4, pal.wallH || 10], cmt: 2 }),
    under: M.mat(`${p}_under`, { tex: `${p}_under`, texM: [1.2, 1.2] }),
    gable: M.mat(`${p}_gable`, { color: pal.wall }),
    balus: M.mat(`${p}_balus`, { tex: `${p}_balus`, texM: [3.6, 1.1], layer: 'alpha', cull: false, cmt: 2 }),
    face: M.mat(`${p}_face`, { tex: `${p}_face`, texM: [3.6, 1.8], cmt: 2 }),
    pave: M.mat(`${p}_pave`, { tex: `${p}_pave`, texM: [4, 4] }),
    marble: M.mat(`${p}_marble`, { color: pal.marble }),
  };
}
// a balustrade along a ring (cut-out band, both sides), height h at y; skip edges whose index is in `gaps`
export function balustrade(M, mat, ring, y, h = 1.1, { gaps = [] } = {}) {
  let u = 0;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i], b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (!gaps.includes(i)) M.quad(mat, [a[0], y, a[1]], [b[0], y, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], { uv: [[u, h], [u + l, h], [u + l, 0], [u, 0]] });
    u += l;
  }
}

// ---- Thai temple architecture ------------------------------------------------------------------------------------
// A Thai multi-tiered gable roof over a hall whose long axis is x: sections stepping down from the middle to the
// ends (tiers), each a steep gable roof with its gable triangle facing the end, gold bargeboards and the chofa
// horn at each apex. hx: half length of the whole roof at the eave, hz: half width at the eave, y0: eave height
// of the top tier, pitch: rise per metre of half width, tiers: number of sections per side, dy: the step down.
// mats: { tile, gable, gold }. Returns the ridge height.
export function thaiRoof(M, mats, { hx, hz, y0, pitch = 1.15, tiers = 3, dy = 1.4, step = null, chofa = true } = {}) {
  const st = step ?? (hx * 0.45) / tiers;
  const H = hz * pitch;
  // the sections: k = 0 the middle one (|x| <= x0), then the stepped ones outwards on both sides
  const x0 = hx - st * (tiers - 1);
  const secs = [[-x0, x0, 0]];
  for (let k = 1; k < tiers; k++) { secs.push([x0 + st * (k - 1), x0 + st * k, k]); secs.push([-(x0 + st * k), -(x0 + st * (k - 1)), k]); }
  for (const [a, b, k] of secs) {
    const ye = y0 - k * dy, yr = ye + H - k * dy * 0.3, w = hz + k * 0.35;
    const sl = Math.hypot(w, yr - ye);
    // the two slopes (front +z, back -z)
    M.quad(mats.tile, [a, ye, w], [b, ye, w], [b, yr, 0], [a, yr, 0], { uv: [[a, sl], [b, sl], [b, 0], [a, 0]] });
    M.quad(mats.tile, [b, ye, -w], [a, ye, -w], [a, yr, 0], [b, yr, 0], { uv: [[b, sl], [a, sl], [a, 0], [b, 0]] });
    // the gable triangles at both ends of the section (the outer one is the visible gable; inner ones peek above)
    for (const [x, s] of [[a, -1], [b, 1]]) {
      const g = [[x, ye, -w * 0.92], [x, ye, w * 0.92], [x, yr - 0.1, 0]];
      if (s > 0) M.tri(mats.gable, { p: g[0] }, { p: g[2] }, { p: g[1] }); else M.tri(mats.gable, { p: g[0] }, { p: g[1] }, { p: g[2] });
      const outer = (s > 0 && b === Math.max(...secs.filter((q) => q[0] >= 0).map((q) => q[1]))) || (s < 0 && a === Math.min(...secs.map((q) => q[0])));
      if (!M.far && outer) {
        // gold bargeboards along the gable's two raking edges, the chofa horn at the apex, hang hong at the feet
        for (const sz of [-1, 1]) beamQuadL(M, mats.gold, [x + s * 0.15, ye - 0.1, sz * w], [x + s * 0.15, yr + 0.1, 0], 0.18);
        if (chofa) { beamQuadL(M, mats.gold, [x + s * 0.15, yr, 0], [x + s * 0.7, yr + 1.3, 0], 0.14); beamQuadL(M, mats.gold, [x + s * 0.7, yr + 1.3, 0], [x + s * 0.25, yr + 2.0, 0], 0.1); }
        for (const sz of [-1, 1]) beamQuadL(M, mats.gold, [x + s * 0.15, ye - 0.1, sz * w], [x + s * 0.45, ye + 0.5, sz * (w + 0.45)], 0.1);
      }
    }
    if (!M.far) M.quad(mats.gold, [a, yr - 0.05, 0.12], [b, yr - 0.05, 0.12], [b, yr + 0.25, 0], [a, yr + 0.25, 0]);
  }
  return y0 + H;
}
function beamQuadL(M, mat, p0, p1, w) { beamQuad(M, mat, p0, p1, w); }

// a Khmer / Thai prang (corn-cob tower) of radius r at y0, height h: a stepped square base, the tall body of
// receding tiers (each a short frustum with a bulge), the tip; colour per tier by `c` (a function of t)
export function prang(M, mat, r, y0, h, { tiers = 7, segs = 8, c = null, base = 0.25, bud = 1.25 } = {}) {
  const hb = h * base, n = M.far ? 4 : segs;
  prism(M, mat, 4, r * Math.SQRT2, y0, y0 + hb * 0.5, { a0: 45, r1: r * Math.SQRT2 * 0.92, c: c ? c(0) : null, top: mat });
  prism(M, mat, 4, r * 1.25, y0 + hb * 0.5, y0 + hb, { a0: 45, r1: r * 1.15, c: c ? c(0.1) : null });
  const nt = M.far ? 2 : M.mid ? Math.ceil(tiers * 0.6) : tiers;
  let y = y0 + hb, rr = r * 0.95;
  const th = (h - hb) * 0.86 / nt;
  for (let k = 0; k < nt; k++) {
    const t = k / nt, r1 = r * 0.95 * (1 - 0.82 * ((k + 1) / nt) ** bud);
    // (near: each tier's foot overhangs the one below by 6 %: a ledge closes the step)
    lathe(M, mat, M.near ? [[rr, y], [rr * 1.06, y + 0.01], [r1, y + th]] : [[rr, y], [r1, y + th]], { segs: M.mid ? Math.min(6, n) : n, a0: 45, a1: 405, c: c ? c(t) : null });
    y += th; rr = r1;
  }
  prism(M, mat, n, rr, y, y0 + h, { r1: 0.05, a0: 45, c: c ? c(1) : null });
}

// a Sri Lankan (bell) chedi: square stepped base, round mouldings, the bell, the harmika and the ringed spire
export function bellChedi(M, mat, r, y0, h, { segs = 16, c = null } = {}) {
  const n = M.far ? 6 : M.mid ? Math.max(8, segs / 2) : segs;
  const s = h / 40;
  prism(M, mat, 4, r * 1.35 * Math.SQRT2, y0, y0 + 1.6 * s, { a0: 45, top: mat, c });
  prism(M, mat, 4, r * 1.18 * Math.SQRT2, y0 + 1.6 * s, y0 + 3.0 * s, { a0: 45, top: mat, c });
  lathe(M, mat, M.far ? [[r * 1.05, y0 + 3.0 * s], [r * 0.9, y0 + 5.4 * s]] : [[r * 1.05, y0 + 3.0 * s], [r * 1.05, y0 + 3.8 * s], [r * 0.95, y0 + 4.2 * s], [r * 0.98, y0 + 5.0 * s], [r * 0.9, y0 + 5.4 * s]], { segs: n, c });
  // the bell (anda)
  lathe(M, mat, M.far ? [[r * 0.9, y0 + 5.4 * s], [r * 0.95, y0 + 10 * s], [r * 0.25, y0 + 15.8 * s]] : [[r * 0.9, y0 + 5.4 * s], [r * 0.98, y0 + 7.5 * s], [r * 0.95, y0 + 10 * s], [r * 0.82, y0 + 12.5 * s], [r * 0.55, y0 + 14.6 * s], [r * 0.25, y0 + 15.8 * s]], { segs: n, c });
  // the harmika (square box) and the ringed spire (stacked rings tapering), the tip
  const yh = y0 + 15.8 * s;
  prism(M, mat, 4, r * 0.36 * Math.SQRT2, yh, yh + 2.6 * s, { a0: 45, top: mat, c });
  const ys = yh + 2.6 * s, yt = y0 + h;
  const nr = M.far ? 2 : M.mid ? 4 : 7;
  for (let k = 0; k < nr; k++) {
    const a = ys + ((yt - ys) * 0.62 * k) / nr, b = ys + ((yt - ys) * 0.62 * (k + 1)) / nr;
    const ra = r * 0.24 * (1 - (0.75 * k) / nr), rb = r * 0.24 * (1 - (0.75 * (k + 1)) / nr);
    lathe(M, mat, M.near ? [[ra * 1.1, a], [rb, b]] : [[ra, a], [rb, b]], { segs: Math.max(6, n / 2), c });
  }
  prism(M, mat, Math.max(6, n / 2), r * 0.06, ys + (yt - ys) * 0.62, yt, { r1: 0.04, c });
}
