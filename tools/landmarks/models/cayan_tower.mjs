// Cayan Tower, Dubai Marina (2013, SOM): 306 m, 75 storeys, a square tower with softened corners twisting 90
// degrees from the bottom to the top (1.2 degrees a floor); pale panels with recessed vertical window strips that
// spiral with the twist; no setbacks. Plan from OSM (way 195527255; bearing 39.6).
import { polyFill, extrude, rect, ngon } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'cayan_tower', name: 'Cayan Tower', wikidata: 'Q1053524',
  lat: 25.086846, lon: 55.145171, bearing: 39.6, heightM: 306.4,
  osm: ['way/195527255'], refRadius: 100,
  lodM: { near: 70, mid: 180, far: 420 },
  budget: { near: 2200, mid: 900, far: 300 },
  aoDist: 14,
  maxEdge: { near: 60, mid: 120 },
  fit: { maxShiftM: 3, maxTurnDeg: 5 },
};

const PANEL = hex('#d9d6cc'), GLASS = hex('#4c5a63');
const H = 306.4, R = 19.6;

export function build(M) {
  M.tex('skin', () => { const c = new Canvas(16, 32, PANEL); for (const x of [2, 9]) c.rect(x, 0, 4, 32, GLASS); c.map((x, y, col) => (y % 8 === 0 ? scale(col, 0.9) : null)); c.blur(1); c.fmt = 'ci4'; return c; });
  const skin = M.mat('skin', { tex: 'skin', texM: [4, 8] });
  const top = M.mat('top', { color: PANEL });
  // the plan: a square with rounded corners (4 points per corner near)
  const per = M.near ? 4 : M.mid ? 2 : 1;
  const plan = (rot) => { const out = []; for (let q = 0; q < 4; q++) for (let i = 0; i < per; i++) { const a = ((q * 90 + 45 - 22 + (44 * (i + 0.5)) / per + rot) * Math.PI) / 180; const rr = R / Math.max(Math.abs(Math.cos(a - (rot * Math.PI) / 180)), Math.abs(Math.sin(a - (rot * Math.PI) / 180))) * 0.97; out.push([Math.cos(a) * Math.min(rr, R * 1.28), Math.sin(a) * Math.min(rr, R * 1.28)]); } return signedArea(out) < 0 ? out : out.reverse(); };
  const nY = M.near ? 14 : M.mid ? 8 : 4;
  let prev = null;
  for (let k = 0; k <= nY; k++) {
    const y = (H * k) / nY, ring = plan((90 * y) / H);
    if (prev) for (let i = 0; i < ring.length; i++) {
      const a0 = prev.r[i], a1 = prev.r[(i + 1) % ring.length], b0 = ring[i], b1 = ring[(i + 1) % ring.length];
      const l = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]);
      M.quad(skin, [a0[0], prev.y, a0[1]], [a1[0], prev.y, a1[1]], [b1[0], y, b1[1]], [b0[0], y, b0[1]], { uv: [[i * l, H - prev.y], [(i + 1) * l, H - prev.y], [(i + 1) * l, H - y], [i * l, H - y]] });
    }
    prev = { r: ring, y };
  }
  polyFill(M, top, prev.r, H);
  M.colPrism(plan(0), -1, 80, { topKind: 'roof' });
  // ---- placement
  M.footprint(plan(0));
  M.solid(plan(0));
  M.proxy(plan(0), H);
  M.spot('view', [0, 1.7, 120]);
  void extrude; void rect; void ngon; void mix;
}
