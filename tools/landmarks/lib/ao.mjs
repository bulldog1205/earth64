// Ambient occlusion baked per vertex: the near model voxelised (cut-out lattice materials let some light through),
// a cosine-weighted hemisphere of rays per vertex marched through the voxels; the ground plane (y < 0) blocks too.
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];

export function makeVoxels(tris, { solidOf = () => 1, voxel = null } = {}) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const t of tris) for (const v of t.v) { x0 = Math.min(x0, v.p[0]); y0 = Math.min(y0, v.p[1]); z0 = Math.min(z0, v.p[2]); x1 = Math.max(x1, v.p[0]); y1 = Math.max(y1, v.p[1]); z1 = Math.max(z1, v.p[2]); }
  const size = Math.max(x1 - x0, y1 - y0, z1 - z0);
  const vs = voxel || Math.max(0.3, size / 260);
  const pad = 2;
  const nx = Math.ceil((x1 - x0) / vs) + 2 * pad, ny = Math.ceil((y1 - y0) / vs) + 2 * pad, nz = Math.ceil((z1 - z0) / vs) + 2 * pad;
  const ox = x0 - pad * vs, oy = y0 - pad * vs, oz = z0 - pad * vs;
  const g = new Uint8Array(nx * ny * nz); // 0 empty, 1 partial (lattice), 2 solid
  const mark = (p, s) => {
    const i = Math.floor((p[0] - ox) / vs), j = Math.floor((p[1] - oy) / vs), k = Math.floor((p[2] - oz) / vs);
    if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) return;
    const o = (k * ny + j) * nx + i;
    if (g[o] < s) g[o] = s;
  };
  for (const t of tris) {
    const s = solidOf(t.mat);
    if (!s) continue;
    const [a, b, c] = t.v.map((v) => v.p);
    const e1 = sub(b, a), e2 = sub(c, a);
    const n1 = Math.ceil(Math.hypot(...e1) / (vs * 0.5)) + 1, n2 = Math.ceil(Math.hypot(...e2) / (vs * 0.5)) + 1;
    for (let u = 0; u <= n1; u++) for (let w = 0; w <= n2 - (u * n2) / n1; w++) {
      const fu = u / n1, fw = w / n2;
      if (fu + fw > 1.0001) continue;
      mark([a[0] + e1[0] * fu + e2[0] * fw, a[1] + e1[1] * fu + e2[1] * fw, a[2] + e1[2] * fu + e2[2] * fw], s);
    }
  }
  const at = (p) => {
    const i = Math.floor((p[0] - ox) / vs), j = Math.floor((p[1] - oy) / vs), k = Math.floor((p[2] - oz) / vs);
    if (i < 0 || j < 0 || k < 0 || i >= nx || j >= ny || k >= nz) return 0;
    return g[(k * ny + j) * nx + i];
  };
  return { vs, at, box: [x0, y0, z0, x1, y1, z1] };
}

// directions: a fixed cosine-weighted set around +y, rotated onto the normal
const DIRS = (() => {
  const out = [], n = 24;
  for (let k = 0; k < n; k++) {
    const u = (k + 0.5) / n, phi = k * 2.399963;
    const r = Math.sqrt(u), y = Math.sqrt(1 - u);
    out.push([r * Math.cos(phi), y, r * Math.sin(phi)]);
  }
  return out;
})();
function basis(n) {
  const t = Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const a = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]];
  const la = Math.hypot(...a); a[0] /= la; a[1] /= la; a[2] /= la;
  const b = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
  return [a, n, b];
}
// -> occlusion-free fraction 0..1 for a point p with normal n
export function aoAt(V, p, n, { maxDist = 10, groundY = 0 } = {}) {
  const [A, N, B] = basis(n);
  const step = V.vs * 0.7, start = V.vs * 1.6;
  const maxD = Math.min(maxDist, V.vs * 60);
  let open = 0;
  for (const d of DIRS) {
    const dir = [A[0] * d[0] + N[0] * d[1] + B[0] * d[2], A[1] * d[0] + N[1] * d[1] + B[1] * d[2], A[2] * d[0] + N[2] * d[1] + B[2] * d[2]];
    let T = 1;
    let last = -1;
    for (let s = start; s < maxD && T > 0.05; s += step) {
      const q = [p[0] + dir[0] * s, p[1] + dir[1] * s, p[2] + dir[2] * s];
      if (q[1] < groundY - 0.05) { T = 0; break; }
      const g = V.at(q);
      const key = Math.floor(s / V.vs);
      if (g && key !== last) { T *= g === 2 ? 0 : 0.75; last = key; }
    }
    // distance falloff: hits far away darken less (applied as a soft blend)
    open += T;
  }
  return open / DIRS.length;
}
