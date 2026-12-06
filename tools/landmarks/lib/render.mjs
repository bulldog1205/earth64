// Software previews of landmark assets (tests/n64/preview.mjs rasteriser): the game's own emission path
// (lmplace.js emitLandmark: transform, light, LOD tiers) collected into preview triangles.
import { unpack } from '../../../web/js/n64/texture.js';
import { emitLandmark } from '../../../web/js/n64/lmplace.js';

// a packed texture -> a sampler with the material's wrap modes (0 wrap, 1 mirror, 2 clamp)
export function samplerOf(t, cms = 0, cmt = 0) {
  const rgba = unpack(t);
  const wrap = (v, n, m) => {
    let i = Math.floor(v);
    if (m === 2) return Math.max(0, Math.min(n - 1, i));
    if (m === 1) { const p = ((i % (2 * n)) + 2 * n) % (2 * n); return p < n ? p : 2 * n - 1 - p; }
    return ((i % n) + n) % n;
  };
  return { sample: (s, tt) => { const x = wrap(s, t.w, cms), y = wrap(tt, t.h, cmt), o = (y * t.w + x) * 4; return [rgba[o], rgba[o + 1], rgba[o + 2], rgba[o + 3]]; } };
}

// -> { tris (preview), stats } for a placement at the origin (x = z = 0, ground 0), U units per metre
export function previewTris(A, { bearing = 0, light, U = 100, lods = ['near'], y0 = 0 } = {}) {
  const mats = new Map(), texs = new Map(), tris = [];
  const samplers = new Map();
  const stats = emitLandmark({ asset: A, id: A.id, x: 0, z: 0, y0, bearing, s: 1 }, {
    U, light, toY: (m) => m * U,
    texture: (label, t) => texs.set(label, t),
    material: (key, def) => { mats.set(key, def); return key; },
    addTri: (name, layer, lodFar, lodNear, mk, tri) => {
      const lod = /^lmi/.test(name) ? 'impostor' : /^lmf/.test(name) ? 'far' : /^lmm/.test(name) ? 'mid' : 'near';
      if (!lods.includes(lod)) return;
      const m = mats.get(mk);
      let tex = null;
      if (m.tex) { const k = `${m.tex}|${m.cms}|${m.cmt}`; if (!samplers.has(k)) samplers.set(k, samplerOf(texs.get(m.tex), m.cms, m.cmt)); tex = samplers.get(k); }
      tris.push({ v: tri, tex, combine: m.tex ? (layer === 4 ? 'texA' : layer === 5 ? 'texPrim' : 'tex') : (layer === 5 ? 'shadePrim' : undefined), prim: m.prim, layer, cull: m.cull !== false });
    },
    collide: () => {},
  });
  return { tris, stats };
}
