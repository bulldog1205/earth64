// Canton Tower, Guangzhou (2010, IBA): 600 m. A twisted hyperboloid: an open lattice of white inclined columns
// rotating between the base ellipse (60 x 80 m) and the top ellipse (40.5 x 54 m), pinched to a waist at 280 m
// (20.65 x 27.5 m), horizontal rings every few storeys, the concrete core visible inside; the 146 m antenna mast on
// top (454 -> 600 m). Base from OSM (way 584204634); the ellipse's long axis at compass 130.9 (bearing 40.9).
import { lathe, prism, polyFill, extrude, ngon } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'canton_tower', name: 'Canton Tower', wikidata: 'Q328855',
  lat: 23.109011, lon: 113.319143, bearing: 40.9, heightM: 600,
  osm: ['way/584204634'], refRadius: 120,
  posPerM: 32,
  lodM: { near: 80, mid: 220, far: 600 },
  budget: { near: 2200, mid: 1000, far: 400 },
  aoDist: 14,
  maxEdge: { near: 80, mid: 160 },
  fit: { maxShiftM: 4, maxTurnDeg: 6 },
};

const WHITE = hex('#eef1f3'), CORE = hex('#b9bec2'), GLASS = hex('#5a6a74');
const TOP = 454, WAIST = 280;
// the ellipse's semi axes by height (a along model x, b along z): base 40 x 30, waist 13.75 x 10.3, top 27 x 20.25
const AB = (y) => { const t = y <= WAIST ? y / WAIST : (y - WAIST) / (TOP - WAIST); const k = y <= WAIST ? 1 - (1 - 0.344) * Math.sin((t * Math.PI) / 2) : 0.344 + (0.675 - 0.344) * (1 - Math.cos((t * Math.PI) / 2)); return [40 * k, 30 * k]; };
const TW = (y) => (y / TOP) * 135; // the lattice's twist (degrees)

export function build(M) {
  // the lattice: inclined white columns (diagonal) and horizontal rings (cut-out)
  M.tex('lattice', () => { const c = new Canvas(32, 32, WHITE); c.cut(() => true); c.line(0, 32, 16, 0, 3.6, WHITE); c.line(16, 32, 32, 0, 3.6, WHITE); c.line(-16, 32, 0, 0, 3.6, WHITE); c.line(32, 32, 48, 0, 3.6, WHITE); c.rect(0, 0, 32, 1.6, WHITE).rect(0, 16, 32, 1.2, WHITE); c.fmt = 'ci4'; return c; });
  const lat = M.mat('lattice', { tex: 'lattice', texM: [10, 10], layer: 'alpha', cull: false });
  const core = M.mat('core', { color: CORE });
  const white = M.mat('white', { color: WHITE });
  const glass = M.mat('glass', { color: GLASS });
  const N = M.near ? 24 : M.mid ? 16 : 10;
  const ys = M.near ? [0, 40, 90, 150, 215, 280, 330, 380, 420, TOP] : M.mid ? [0, 90, 190, 280, 370, TOP] : [0, 140, 280, TOP];
  const P = (i, y) => { const [a, b] = AB(y), t = ((i / N) * 360 + TW(y)) * (Math.PI / 180); return [Math.cos(t) * a, y, Math.sin(t) * b]; };
  for (let k = 0; k + 1 < ys.length; k++) for (let i = 0; i < N; i++) {
    const y0 = ys[k], y1 = ys[k + 1];
    M.quad(lat, P(i + 1, y0), P(i, y0), P(i, y1), P(i + 1, y1), { uv: [[(i + 1) * 9, -y0], [i * 9, -y0], [i * 9, -y1], [(i + 1) * 9, -y1]] });
  }
  // the core (an ellipse inside), the glazed floors near the top, the deck rim
  M.with(() => { M.scale(1, 1, 0.78); lathe(M, core, [[9.5, -1], [8.5, TOP - 30]], { segs: M.near ? 12 : 8 }); lathe(M, glass, [[8.5, TOP - 30], [16, TOP - 26], [18, TOP - 4], [12, TOP]], { segs: M.near ? 16 : 8 }); });
  // the antenna (454 -> 600): a lattice-mast tapering, rings
  prism(M, white, M.near ? 8 : 4, 4.2, TOP, 520, { r1: 2.2 });
  prism(M, white, M.near ? 6 : 4, 2.2, 520, 600, { r1: 0.3 });
  if (!M.far) for (const y of [470, 490, 510, 540]) prism(M, white, 8, 5.6 - (y - 470) * 0.04, y, y + 1.2, { top: white, bottom: white });
  // the base: a podium ring
  const base = Array.from({ length: 24 }, (_, i) => { const t = (-i / 24) * Math.PI * 2; return [Math.cos(t) * 42, Math.sin(t) * 32]; });
  const ring = signedArea(base) < 0 ? base : base.slice().reverse();
  extrude(M, glass, ring, -1, 8, { top: white });
  M.colPrism(ring, -1, 8, { topKind: 'roof' });
  M.colPrism(ngon(10, 11), 8, 200, { topKind: 'roof' });
  // ---- placement
  M.footprint(ring);
  M.solid(ring);
  M.proxy(ring, 8); M.proxy(ngon(10, 12), 454, { roofed: false });
  M.spot('view', [0, 1.7, 200]);
  void polyFill; void mix; void scale;
}
