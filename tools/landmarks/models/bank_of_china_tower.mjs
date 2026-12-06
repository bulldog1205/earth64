// Bank of China Tower, Hong Kong (1990, I. M. Pei): 367.4 m with the masts. A 52 m square divided along its
// diagonals into four triangular shafts that end at different heights, each topped by a sloping glass facet, so
// the tower climbs like a cut crystal; giant X braces outlined in white over blue glass; the two masts on the
// highest shaft. Square from OSM (way 25604760; bearing 15.8).
import { prism, polyFill, extrude, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'bank_of_china_tower', name: 'Bank of China Tower', wikidata: 'Q807906',
  lat: 22.279268, lon: 114.161569, bearing: 15.8, heightM: 367.4,
  osm: ['way/25604760'], refRadius: 120,
  lodM: { near: 70, mid: 180, far: 420 },
  budget: { near: 1400, mid: 700, far: 300 },
  aoDist: 14,
  maxEdge: { near: 60, mid: 120 },
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const GLASS = hex('#4f6f8f'), FRAME = hex('#dfe3e6'), GRANITE = hex('#8a8580');
const H = 26.5;
// the four shafts (the triangles centre -> corner a -> corner b) and their eave / apex heights: the north-east one
// climbs highest (315 m), then the others step down
const C = [[H, -H], [H, H], [-H, H], [-H, -H]];
const SH = [[0, 1, 300, 315], [1, 2, 225, 245], [2, 3, 150, 170], [3, 0, 262, 282]];

export function build(M) {
  // one face panel (52 m wide, 52 m tall): blue glass, the white frame and the big X brace
  M.tex('face', () => { const c = new Canvas(32, 32, GLASS); c.map((x, y, col) => (x % 4 === 0 || y % 2 === 0 ? scale(col, 1.12) : null)); c.line(0, 0, 32, 32, 2.2, FRAME); c.line(32, 0, 0, 32, 2.2, FRAME); c.rect(0, 0, 32, 1.5, FRAME).rect(0, 0, 1.5, 32, FRAME); c.fmt = 'ci4'; return c; });
  const face = M.mat('face', { tex: 'face', texM: [2 * H, 2 * H] });
  const frame = M.mat('frame', { color: FRAME });
  const granite = M.mat('granite', { color: GRANITE });
  for (const [ia, ib, eave, apex] of SH) {
    const a = C[ia], b = C[ib];
    // the outer face (a -> b) up to the eave, the slanted top facet up to the apex over the centre
    const n = M.near ? Math.ceil(eave / 52) : 2;
    for (let k = 0; k < n; k++) { const y0 = (eave * k) / n, y1 = (eave * (k + 1)) / n; M.quad(face, [b[0], y0, b[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [b[0], y1, b[1]], { uv: [[0, eave - y0], [2 * H, eave - y0], [2 * H, eave - y1], [0, eave - y1]] }); }
    M.tri(face, { p: [b[0], eave, b[1]], uv: [0, 2 * H] }, { p: [a[0], eave, a[1]], uv: [2 * H, 2 * H] }, { p: [0, apex, 0], uv: [H, 0] });
    // the inner (diagonal) walls where this shaft rises above its neighbour
    for (const [p, other] of [[a, SH.find((s) => s[1] === ia)], [b, SH.find((s) => s[0] === ib)]]) {
      const lo = other[2], hi = Math.min(apex, eave);
      if (hi > lo) M.quad(face, ...(p === a ? [[p[0], lo, p[1]], [0, lo, 0], [0, apex, 0], [p[0], hi, p[1]]] : [[0, lo, 0], [p[0], lo, p[1]], [p[0], hi, p[1]], [0, apex, 0]]));
    }
    // the white edges (the corner chords)
    if (!M.far) prism(M, frame, 4, 0.9, 0, eave, { a0: 45 }), M.with(() => { M.translate(a[0], 0, a[1]); prism(M, frame, 4, 0.9, 0, eave, { a0: 45 }); });
  }
  // the two masts on the top shaft
  for (const [x, z] of [[8, -3], [3, -8]]) M.with(() => { M.translate(x, 0, z); prism(M, frame, M.near ? 6 : 4, 0.9, 300, 367.4, { r1: 0.25 }); });
  // the granite podium
  extrude(M, granite, rect(-H - 8, -H - 8, H + 8, H + 8), -1, 12, { top: granite });
  M.colPrism(rect(-H - 8, -H - 8, H + 8, H + 8), -1, 12, { topKind: 'roof' });
  M.colPrism(rect(-H, -H, H, H), 12, 150, { topKind: 'roof' });

  // ---- placement
  M.footprint(rect(-H, -H, H, H));
  M.solid(rect(-H - 8, -H - 8, H + 8, H + 8));
  M.proxy(rect(-H, -H, H, H), 315); M.proxy(rect(-H - 8, -H - 8, H + 8, H + 8), 12);
  M.spot('view', [0, 1.7, 160]);
  void polyFill; void mix;
}
