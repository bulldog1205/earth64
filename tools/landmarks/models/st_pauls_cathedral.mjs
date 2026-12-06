// St Paul's Cathedral, London (1675-1710, Wren): the great lead dome on its drum ringed by a peristyle of 32
// columns, the Stone Gallery balustrade, the inner attic, the Golden Gallery and the stone lantern with the gilt
// ball and cross (111 m); the west front's two-storey portico of paired Corinthian columns under its pediment,
// flanked by the two Baroque clock towers (67 m); the nave and choir with their two-storey screen walls, the
// transept, the apse. Model frame: x along the nave (east), the west front at -x, the dome at x 8, bearing 3.1;
// footprint = OSM way 369161987.
import { box, prism, lathe, spire, rect, ngon, around } from '../lib/shapes.mjs';
import { cylinder, band, quadN, orb } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'st_pauls_cathedral', name: "St Paul's Cathedral", wikidata: 'Q173882',
  lat: 51.513789, lon: -0.098441, bearing: 3.1, heightM: 111,
  osm: ['way/369161987'], refRadius: 100,
  lodM: { near: 60, mid: 170, far: 380 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { far: 980 }, // (the dome's peristyle and the two towers)
};

const STONE = hex('#d6d0c2'), SH = hex('#a8a193'), LEAD = hex('#7c8488'), GILT = hex('#c9a24a');

export function build(M) {
  M.tex('wall', () => {
    // a bay of the two-storey screen wall (7 x 27 m): paired pilasters, round-arched window below, niche above
    const c = new Canvas(32, 64, STONE);
    c.ashlar(4, 14, 0.93, { seed: 3, vary: 0.04 });
    c.rect(0, 0, 3, 64, scale(STONE, 1.05)).rect(29, 0, 3, 64, scale(STONE, 1.05)).rect(0, 30, 32, 3, SH);
    c.arch(10, 22, 58, 42, SH); c.arch(11.5, 20.5, 57, 43, hex('#33363a'));
    c.arch(11, 21, 24, 12, SH); c.arch(12.5, 19.5, 23, 13, scale(STONE, 0.8));
    c.rect(0, 0, 32, 4, SH);
    c.fmt = 'ci4'; return c;
  });
  M.tex('peri', () => { const c = new Canvas(16, 32, STONE); c.rect(0, 0, 16, 4, SH); c.cut((x, y) => y > 5 && y < 30 && (x % 8) > 2.5 && (x % 8) < 7.5); c.fmt = 'ci4'; return c; });
  M.tex('lead', () => { const c = new Canvas(16, 32, LEAD); c.rect(0, 0, 2, 32, scale(LEAD, 1.25)); c.map((x, y, col) => (y % 8 === 0 ? scale(col, 0.9) : col)); c.fmt = 'ci4'; return c; });
  const wall = M.mat('wall', { tex: 'wall', texM: [7, 27] });
  const peri = M.mat('peri', { tex: 'peri', texM: [3.4, 20], layer: 'alpha', cull: false, cmt: 2 });
  const lead = M.mat('lead', { tex: 'lead', texM: [3.3, 12] });
  const stone = M.mat('stone', { color: STONE });
  const sh = M.mat('sh', { color: SH });
  const gilt = M.mat('gilt', { color: GILT });
  const DX = 8, NW = 15, H = 27;
  // the cross: nave and choir (x -65 .. 62, z +-15), transept (x -4 .. 20, z +-37), the apse
  const body = [[-65, -NW], [-4, -NW], [-4, -37], [20, -37], [20, -NW], [62, -NW], [62, NW], [20, NW], [20, 37], [-4, 37], [-4, NW], [-65, NW]].reverse();
  let u = 0;
  for (let i = 0; i < body.length; i++) { const a = body[i], b = body[(i + 1) % body.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); const P = [[a[0], -2, a[1]], [b[0], -2, b[1]], [b[0], H, b[1]], [a[0], H, a[1]]], uv = [[u, H + 2], [u + l, H + 2], [u + l, 0], [u, 0]]; if (M.near) quadN(M, wall, ...P, { uv, cell: 9 }); else M.quad(wall, ...P, { uv }); u += Math.round(l / 7) * 7; }
  band(M, sh, body, H - 0.6, H + 0.8, 0.5, { slope: true, under: false });
  // the roofs behind the screen walls (lower, lead) and the apse
  for (const [x0, x1] of [[-65, -4], [20, 62]]) { M.quad(lead, [x0, H, 10], [x1, H, 10], [x1, H + 7, 0], [x0, H + 7, 0]); M.quad(lead, [x1, H, -10], [x0, H, -10], [x0, H + 7, 0], [x1, H + 7, 0]); }
  box(M, lead, -4, H, -36, 20, H + 0.5, 36, { skip: { bottom: true } });
  M.with(() => { M.translate(62, 0, 0); cylinder(M, wall, 12, -2, H, M.near ? 12 : 8, { reps: 6 }); lathe(M, lead, [[12, H], [9, H + 5], [0.1, H + 7]], { segs: 8 }); });
  M.colPrism(body, -2, H + 0.5, { topKind: 'roof' });
  // the west front: the two-storey portico (paired columns), the pediment, the two Baroque towers (67 m)
  const WX = -65;
  M.with(() => {
    for (const y0 of [0, 14]) for (let k = 0; k < 6; k++) for (const d of [-0.9, 0.9]) M.with(() => { const z = -12 + k * 4.8 + d; M.translate(WX - 3.5, 0, z); prism(M, stone, M.near ? 8 : 5, 0.6, y0, y0 + 12.5, { smooth: true }); });
    box(M, stone, WX - 5, 12.5, -15, WX, 14, 15, {}); box(M, stone, WX - 5, 26.5, -15, WX, 28.5, 15, {});
    M.tri(stone, { p: [WX - 5, 28.5, -15] }, { p: [WX - 5, 28.5, 15] }, { p: [WX - 5, 36, 0] }, { flip: true });
    for (const s of [1, -1]) M.quad(lead, ...(s > 0 ? [[WX - 5, 28.5, 15], [WX, 28.5, 15], [WX, 36, 0], [WX - 5, 36, 0]] : [[WX, 28.5, -15], [WX - 5, 28.5, -15], [WX - 5, 36, 0], [WX, 36, 0]]));
    box(M, stone, WX - 5, -2, -15, WX, 0, 15, { skip: { bottom: true } });
    M.colBox(WX - 5, -2, -15, WX, 0, 15, { topKind: 'floor' });
    for (const s of [1, -1]) M.with(() => {
      M.translate(WX - 2, 0, s * 20);
      box(M, wall, -6, -2, -6, 6, H, 6, { skip: { bottom: true } });
      prism(M, stone, 8, 4.6, H, 44, { a0: 22.5 }); if (!M.far) around(8, (a) => M.with(() => { M.rotateY(a + 22.5); M.translate(5.2, 0, 0); prism(M, stone, 4, 0.4, H, 42, { a0: 45 }); }));
      band(M, sh, ngon(8, 4.6, 22.5), 43.4, 44.4, 0.5, { slope: true, under: false });
      prism(M, stone, 8, 3.2, 44.4, 54, { a0: 22.5 }); lathe(M, lead, [[3.6, 54], [2.6, 57], [0.8, 59.5], [0.3, 62]], { segs: 8 });
      prism(M, gilt, 4, 0.5, 62, 66, { r1: 0.1, a0: 45 });
      M.colBox(-6, -2, -6, 6, H, 6, { topKind: 'roof' });
    });
  });
  // the dome: the drum with the peristyle (cut-out colonnade) and its balustrade, the Stone Gallery, the inner
  // attic, the ribbed lead dome, the Golden Gallery, the lantern, the gilt ball and cross
  M.with(() => {
    M.translate(DX, 0, 0);
    const segs = M.near ? 24 : M.mid ? 16 : 10;
    cylinder(M, wall, 15.5, H, 52, segs, { reps: 12 });
    cylinder(M, peri, 18.5, H + 4, 49.5, segs, { reps: 32 });
    if (!M.far) { prism(M, stone, segs, 18.9, H + 3, H + 4.2, { smooth: true, top: stone }); prism(M, stone, segs, 19, 49.5, 51, { smooth: true, top: stone }); }
    prism(M, stone, segs, 15.4, 52, 58, { smooth: true });
    const prof = [[16.5, 58], [16, 66], [14, 73], [10.6, 79], [6.4, 83.5], [3.6, 85]];
    lathe(M, lead, prof, { segs, uvU: 104 });
    prism(M, stone, 12, 3.8, 85, 86.2, { top: stone });
    prism(M, stone, 8, 3.2, 86.2, 97, { a0: 22.5, r1: 2.6 });
    lathe(M, lead, [[2.8, 97], [1.6, 100], [0.5, 103]], { segs: 8 });
    orb(M, gilt, 1.1, 105, { segs: M.near ? 8 : 4 });
    prism(M, gilt, 4, 0.12, 106, 111, { a0: 45 }); if (!M.far) box(M, gilt, -1, 109.3, -0.12, 1, 109.6, 0.12);
    M.colPrism(ngon(12, 18.5, 0), H, 51, { topKind: 'floor' });
  });
  M.footprint([[-40.5,26.7],[-13.1,22.6],[-11.4,29.1],[-5.3,28.1],[-2.8,39.6],[6,37.9],[12.1,41.9],[17.6,42],[24.2,34.9],[32.9,34.1],[31.1,22.2],[37.8,20.4],[36.9,14.3],[74.2,9],[72.5,-0.7],[77.5,-4.4],[77.6,-14.2],[69.6,-19.7],[67.9,-28.6],[31.1,-22],[30,-28.3],[22.8,-27.8],[20.6,-40],[12,-37.9],[2.2,-42.5],[-6.2,-34.8],[-15.8,-32.5],[-13.6,-22.3],[-20.3,-20.5],[-19.4,-14.1],[-46.6,-10.2],[-48.7,-18],[-78.8,-13.4],[-73.2,30.3],[-70.7,29.9],[-69.7,40.1],[-39.9,35.3]]); // (OSM way 369161987, model frame)
  M.solid(rect(-72, -37, 74, 37));
  M.proxy(rect(-65, -NW, 62, NW), H); M.proxy(ngon(12, 18.5, 0, DX, 0), 58);
  M.spot('view', [-150, 1.7, 30]);
  M.spot('star', [DX, 51.2, 17.5]);
  void spire;
}
