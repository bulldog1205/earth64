// Bryggen, Bergen (Hanseatic wharf; rebuilt after 1702): the row of tall, narrow wooden houses on the quay of
// Vågen, each gable a different colour (red, ochre, white, brown, beige), steep roofs, white small-paned windows,
// the hoisting beams in the gable tops, the wooden galleries. The thirteen front houses are modelled on their own
// OSM outlines and colours (the rows behind them stay generic buildings); each house's ridge runs back from the
// quay so its gable faces the harbour. Model frame: x east, z south (bearing 0), the research point at the origin.
import { box, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { orientedRect } from '../../../web/js/n64/geom.js';

// the front row from OSM (ring in metres round the anchor, colour tag, height)
const HOUSES = [
  ['way/488690084', '#6a4a33', 16], ['way/331274578', '#e5d6ae', 16], ['way/331274560', '#9b2c22', 13], ['way/331274567', '#6a4a33', 16],
  ['way/292320260', '#efeae0', 14], ['way/292320261', '#efeae0', 14], ['way/331274574', '#e5d6ae', 13], ['way/331274541', '#6a4a33', 12],
  ['way/331274582', '#d7a54a', 14], ['way/488690088', '#efeae0', 13], ['way/488690087', '#c56a2c', 13], ['way/292320275', '#9b2c22', 13],
  ['way/292320266', '#9b2c22', 14],
];
import fs from 'node:fs';
const REF = (() => { try { return JSON.parse(fs.readFileSync(new URL('../data/bryggen.json', import.meta.url), 'utf8')); } catch { return null; } })();

export const SPEC = {
  id: 'bryggen', name: 'Bryggen', wikidata: 'Q153430',
  lat: 60.3975, lon: 5.3233, bearing: 0, heightM: 16,
  osm: ['relation/6492162', ...HOUSES.map((h) => h[0])], refRadius: 120,
  lodM: { near: 45, mid: 120, far: 260 },
  fit: { maxShiftM: 3, maxTurnDeg: 2 },
};

const ROOF = hex('#3d3836'), QUAY_DIR = [Math.cos((250 - 90) * Math.PI / 180), Math.sin((250 - 90) * Math.PI / 180)]; // (towards the harbour: compass 250)

export function build(M) {
  M.tex('board', () => {
    // painted weatherboard: vertical boards with shadowed joints (tinted per house by the vertex colour)
    const c = new Canvas(16, 32, [235, 235, 235]);
    c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.72) : scale(col, 0.92 + ((x * 7 + Math.floor(y / 8) * 3) % 5) * 0.02)));
    c.fmt = 'ci4'; return c;
  });
  M.tex('gable', () => {
    // a gable front (8 x 15 m): three storeys of white small-paned windows, a loading door in the gable
    const c = new Canvas(32, 64, [235, 235, 235]);
    c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.75) : col));
    for (const y of [42, 28, 15]) for (const x of [4, 13, 22]) { if (y === 15 && x !== 13) continue; c.rect(x, y, 6, 8, hex('#f6f4ee')); c.rect(x + 1, y + 1, 4, 6, hex('#2c3038')); c.rect(x + 2.8, y + 1, 0.6, 6, hex('#f6f4ee')); c.rect(x + 1, y + 3.8, 4, 0.6, hex('#f6f4ee')); }
    c.rect(12, 54, 8, 10, hex('#4a3626'));
    c.fmt = 'ci4'; return c;
  });
  M.tex('roof', () => { const c = new Canvas(16, 16, ROOF); c.map((x, y, col) => (y % 4 === 0 ? scale(col, 0.75) : (x + (Math.floor(y / 4) % 2) * 2) % 4 === 0 ? scale(col, 0.88) : col)); c.fmt = 'ci4'; return c; });
  const board = M.mat('board', { tex: 'board', texM: [1.6, 3] });
  const gable = M.mat('gable', { tex: 'gable', texM: [1, 1], cms: 2, cmt: 2 });
  const roof = M.mat('roof', { tex: 'roof', texM: [2, 2] });
  const wood = M.mat('wood', { color: hex('#5a4230') });
  const quay = M.mat('quay', { color: hex('#7f7c76'), shadow: false });
  if (!REF) return;
  const band = [];
  for (const [id, colour, h] of HOUSES) {
    const ring = REF[id]; if (!ring) continue;
    const col = hex(colour), r = orientedRect(ring);
    // the house's axes: u along the ridge (the rectangle axis closest to the harbour direction), v across
    const ax = [r.ux, r.uz], ay = [-ax[1], ax[0]];
    const alongU = Math.abs(ax[0] * QUAY_DIR[0] + ax[1] * QUAY_DIR[1]) > Math.abs(ay[0] * QUAY_DIR[0] + ay[1] * QUAY_DIR[1]);
    let U = alongU ? ax : ay, V = alongU ? ay : ax, L = 2 * (alongU ? r.hl : r.hw), W = 2 * (alongU ? r.hw : r.hl);
    if (U[0] * QUAY_DIR[0] + U[1] * QUAY_DIR[1] < 0) U = [-U[0], -U[1]];   // (U points to the harbour: the front gable at +L/2)
    V = [U[1], -U[0]]; // (so that the faces below wind outwards)
    const c0 = [r.cx, r.cz], eave = h * 0.62, P = (u, v, y) => [c0[0] + U[0] * u + V[0] * v, y, c0[1] + U[1] * u + V[1] * v];
    const hl = L / 2, hw = W / 2, lean = 0.25;   // (the old gables lean a little towards the harbour)
    // side walls, back wall, the front gable wall (windows), roofs
    const C = (k) => scale(col, 1 - 0.04 * k);
    M.quad(board, P(-hl, -hw, -1), P(hl, -hw, -1), P(hl + lean, -hw, eave), P(-hl, -hw, eave), { c: C(1), uv: [[0, eave + 1], [L, eave + 1], [L, 0], [0, 0]] });
    M.quad(board, P(hl, hw, -1), P(-hl, hw, -1), P(-hl, hw, eave), P(hl + lean, hw, eave), { c: C(1), uv: [[0, eave + 1], [L, eave + 1], [L, 0], [0, 0]] });
    M.quad(board, P(-hl, hw, -1), P(-hl, -hw, -1), P(-hl, -hw, eave), P(-hl, hw, eave), { c: C(2), uv: [[0, eave + 1], [W, eave + 1], [W, 0], [0, 0]] });
    M.tri(board, { p: P(-hl, hw, eave), c: C(2), uv: [0, h - eave] }, { p: P(-hl, -hw, eave), c: C(2), uv: [W, h - eave] }, { p: P(-hl, 0, h), c: C(2), uv: [W / 2, 0] });
    const g = (u, v, y) => ({ p: P(u, v, y), c: col, uv: [(v + hw) / W, 1 - (y + 1) / (h + 1)] });
    M.tri(gable, g(hl, -hw, -1), g(hl, hw, -1), g(hl + lean, hw, eave)); M.tri(gable, g(hl, -hw, -1), g(hl + lean, hw, eave), g(hl + lean, -hw, eave));
    M.tri(gable, g(hl + lean, -hw, eave), g(hl + lean, hw, eave), g(hl + lean * 1.4, 0, h));
    M.quad(roof, P(-hl - 0.3, -hw - 0.4, eave - 0.2), P(hl + lean + 0.4, -hw - 0.4, eave - 0.2), P(hl + lean * 1.4 + 0.4, 0, h), P(-hl - 0.3, 0, h));
    M.quad(roof, P(hl + lean + 0.4, hw + 0.4, eave - 0.2), P(-hl - 0.3, hw + 0.4, eave - 0.2), P(-hl - 0.3, 0, h), P(hl + lean * 1.4 + 0.4, 0, h));
    // the hoisting beam at the gable top, with its little roof
    if (!M.far) M.with(() => { const p = P(hl + lean * 1.3, 0, h - 1.8); M.translate(p[0], 0, p[2]); M.rotateY((-Math.atan2(U[1], U[0]) * 180) / Math.PI); box(M, wood, 0, h - 2.1, -0.18, 1.6, h - 1.75, 0.18); });
    M.colPrism([[P(-hl, -hw, 0)[0], P(-hl, -hw, 0)[2]], [P(hl, -hw, 0)[0], P(hl, -hw, 0)[2]], [P(hl, hw, 0)[0], P(hl, hw, 0)[2]], [P(-hl, hw, 0)[0], P(-hl, hw, 0)[2]]].reverse(), -1, eave, { topKind: 'roof' });
    M.solid(ring);
    band.push(P(hl + 1.5, 0, 0));
  }
  // the quay planks in front of the row
  if (band.length > 1) {
    for (let i = 0; i + 1 < band.length; i++) { const a = band[i], b = band[i + 1], n = [QUAY_DIR[0] * 6, QUAY_DIR[1] * 6]; M.quad(quay, [a[0], 0.08, a[2]], [b[0], 0.08, b[2]], [b[0] + n[0], 0.08, b[2] + n[1]], [a[0] + n[0], 0.08, a[2] + n[1]], { flip: true }); }
  }
  // the footprint: the houses' union approximated by a band along the row
  const rows = HOUSES.map((h) => REF[h[0]]).filter(Boolean);
  const pts = rows.map((r) => { const o = orientedRect(r); return [o.cx, o.cz]; });
  const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  void d;
  const off = (s) => pts.map(([x, z]) => [x + QUAY_DIR[0] * s, z + QUAY_DIR[1] * s]);
  M.footprint([...off(9), ...off(-9).reverse()]);
  M.proxy([...off(8), ...off(-8).reverse()], 12);
  M.spot('view', [-60, 1.7, 30]);
  void rect; void mix;
}
