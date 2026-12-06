// Lotte World Tower, Seoul (2017, KPF): 554.5 m, 123 storeys. A smooth tapering cone on a square-ish plan with
// rounded corners (69 m at the base), pale silvery-white glass after Korean ceramics and brushes, a straight seam
// down the middle of each face, the open diagrid lantern of the crown splitting at the top. Positions from the OSM
// building:parts at the top (h 520 / 554.5).
import { lathe, prism, polyFill, extrude, ngon } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'lotte_world_tower', name: 'Lotte World Tower', wikidata: 'Q489045',
  lat: 37.512545, lon: 127.102659, bearing: 0, heightM: 554.5,
  osm: ['way/635073462', 'way/635073469', 'way/635073470'], refRadius: 150,
  posPerM: 32,
  lodM: { near: 80, mid: 220, far: 600 },
  budget: { near: 2000, mid: 900, far: 350 },
  aoDist: 14,
  maxEdge: { near: 80, mid: 160 },
  fit: { enabled: false },
};

const GLASS = hex('#c9d2d8'), SEAM = hex('#7d8a93'), FRAME = hex('#e8ecee');
const H = 554.5, ROOF = 497;
const R = (y) => 36 * Math.pow(1 - (0.72 * y) / H, 1.15); // (the half width: a gentle curve)

export function build(M) {
  M.tex('glass', () => { const c = new Canvas(16, 32, GLASS); c.map((x, y) => mix(GLASS, hex('#eef3f6'), 0.3 * (1 - y / 32))); for (let y = 0; y < 32; y += 4) c.rect(0, y, 16, 1, scale(GLASS, 0.92)); c.rect(7, 0, 2, 32, SEAM); c.fmt = 'ci4'; return c; });
  M.tex('diagrid', () => { const c = new Canvas(32, 32, FRAME); c.cut(() => true); c.line(0, 32, 32, 0, 2.4, FRAME); c.line(0, 0, 32, 32, 2.4, FRAME); c.rect(0, 0, 32, 1.4, FRAME); c.fmt = 'ci4'; return c; });
  const glass = M.mat('glass', { tex: 'glass', texM: [2 * 36 / 4, 8] });
  const grid = M.mat('diagrid', { tex: 'diagrid', texM: [12, 12], layer: 'alpha', cull: false });
  const frame = M.mat('frame', { color: FRAME });
  // the plan: a rounded square (corners rounded with radius 0.35 of the half width), the seam at each face's middle
  const per = M.near ? 4 : M.mid ? 2 : 1;
  const plan = (h) => { const out = []; const rc = h * 0.35; for (let q = 0; q < 4; q++) { const cx = (q === 0 || q === 3 ? 1 : -1) * (h - rc), cz = (q < 2 ? 1 : -1) * (h - rc); const a0 = [0, 90, 180, 270][q]; for (let i = 0; i <= per; i++) { const a = ((a0 + (90 * i) / per) * Math.PI) / 180; out.push([cx + Math.cos(a) * rc, cz + Math.sin(a) * rc]); } } return signedArea(out) < 0 ? out : out.reverse(); };
  const ys = M.near ? [0, 60, 130, 200, 270, 340, 410, ROOF] : M.mid ? [0, 130, 270, 410, ROOF] : [0, 250, ROOF];
  for (let k = 0; k + 1 < ys.length; k++) {
    const a = plan(R(ys[k])), b = plan(R(ys[k + 1]));
    for (let i = 0; i < a.length; i++) { const p0 = a[i], p1 = a[(i + 1) % a.length], q0 = b[i], q1 = b[(i + 1) % a.length]; const l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); M.quad(glass, [p0[0], ys[k], p0[1]], [p1[0], ys[k], p1[1]], [q1[0], ys[k + 1], q1[1]], [q0[0], ys[k + 1], q0[1]], { uv: [[i * l, H - ys[k]], [(i + 1) * l, H - ys[k]], [(i + 1) * l, H - ys[k + 1]], [i * l, H - ys[k + 1]]] }); }
  }
  // the crown: the diagrid lantern (497 -> 554.5) splitting in two halves at the top, the roof inside
  polyFill(M, M.mat('roof', { color: SEAM }), plan(R(ROOF)), ROOF);
  const c0 = plan(R(ROOF)), nC = M.near ? 3 : 1;
  for (let k = 0; k < nC; k++) {
    const y0 = ROOF + ((H - ROOF) * k) / nC, y1 = ROOF + ((H - ROOF) * (k + 1)) / nC;
    const a = plan(R(y0) * (1 - 0.25 * (k / nC))), b = plan(R(y1) * (1 - 0.25 * ((k + 1) / nC)));
    for (let i = 0; i < a.length; i++) { const p0 = a[i], p1 = a[(i + 1) % a.length], q0 = b[i], q1 = b[(i + 1) % a.length]; const split = Math.abs(p0[0]) < 2 && y1 > H - 25; if (!split) M.quad(grid, [p0[0], y0, p0[1]], [p1[0], y0, p1[1]], [q1[0], y1, q1[1]], [q0[0], y1, q0[1]]); }
  }
  void c0;
  // the podium link (a low base) and collision
  const base = plan(40);
  extrude(M, frame, base, -1, 10, { top: frame });
  M.colPrism(base, -1, 10, { topKind: 'roof' });
  M.colPrism(plan(34), 10, 150, { topKind: 'roof' });
  // ---- placement
  M.footprint(plan(36));
  M.solid(base);
  M.proxy(plan(36), ROOF); M.proxy(base, 10);
  M.spot('view', [0, 1.7, 200]);
  void lathe; void prism; void ngon;
}
