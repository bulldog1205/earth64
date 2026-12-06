// Marina Bay Sands, Singapore (2010, Moshe Safdie): three 55-storey hotel towers (194 m) in a gentle arc, each two
// splayed legs (the west one almost straight, the east one curving) that lean together like a pair of playing
// cards and join at level 23 over a glazed atrium; across their tops the SkyPark, a 340 m long boat-shaped deck
// with the infinity pool and palms, cantilevering beyond the north tower; low glazed links between the towers.
// Model axes: the row runs along z (north = -z: bearing 23.5), the bay (west) side at -x. Layout from OSM
// (the three tower ways, the SkyPark way 116800998, the two links).
import { box, polyFill, extrude, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { triangulate, signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'marina_bay_sands', name: 'Marina Bay Sands', wikidata: 'Q548679',
  lat: 1.283589, lon: 103.860692, bearing: 23.5, heightM: 200,
  osm: ['way/116801004', 'way/172307472', 'way/172307471', 'way/116800998', 'way/827847308', 'way/827847309'], refRadius: 230,
  lodM: { near: 70, mid: 190, far: 420 },
  budget: { near: 3600, mid: 1500, far: 600 },
  aoDist: 14,
  maxEdge: { near: 40, mid: 60 },
  fit: { maxShiftM: 5, maxTurnDeg: 3 },
};

const GLASS = hex('#8ea2ad'), GLASS_D = hex('#4f6370'), FRAME = hex('#d8dcdd'), UNDER = hex('#bfc5c8'), TREE = hex('#3e6b3a'), POOL = hex('#3fa7c4');
const TOWERS = [[-11.4, 115.6, 11.5], [0, 0, 0], [-10.5, -104, -7.6]]; // centre x, z, turn (deg)
const TW = 28, TOP = 191;                                            // tower half length along the row, top
const SKY = [[-26.3,-122.7],[-21.9,-93.3],[-18.1,-56.7],[-16.6,-18.9],[-17.1,15.1],[-20.4,53.9],[-23.5,76],[-34,123.4],[-40.8,148.4],[-31.2,156.4],[-19.2,160.3],[-4,158.5],[10.6,104.4],[20.4,34.2],[22,-0.5],[22.1,-35.1],[19.8,-64.7],[16.7,-88.3],[13.3,-110.2],[1.9,-153.4],[-9,-171.5],[-12.8,-175.8],[-16.5,-178.1],[-20.7,-179.2],[-23.8,-178.7],[-26.3,-177.2],[-28.5,-174],[-30.3,-167.9],[-30.6,-161.1],[-28.1,-145.7]]; // (OSM way 116800998)
const FOOT = [[0.2,-133.7],[-15.3,-131.4],[-15.8,-129.4],[-15.1,-122.9],[-27.8,-121.4],[-29.3,-120.7],[-23.3,-75.7],[-26.8,28.1],[-26.8,41.3],[-25.8,57.6],[-31.8,82.1],[-43.3,139.1],[-42.6,139.8],[8.4,149.6],[20.4,92.6],[19.7,91.3],[14.4,90.6],[14.4,89.3],[24.9,30.1],[26.7,-29.7],[24.4,-30.4],[11.7,-30.7],[8.4,-80.2],[1.4,-132.9]]; // (union of the towers and links)
const LINKS = [[[-26.3,29.8],[-25.3,56.8],[-31.2,82],[13.8,90.8],[24.3,30.8]], [[-22.8,-74.9],[-24.3,-30.8],[11.2,-30.1],[8,-79.1]]];
// the tower's section across the legs (x, y): west face leaning in a little, east face curving; the atrium
const west = (y) => -26 + (7 * y) / TOP;
const east = (y) => 19 + 7 * Math.pow(1 - y / TOP, 1.7);
const ATR = 80;
const ccw = (r) => (signedArea(r) < 0 ? r : r.slice().reverse());

export function build(M) {
  // ---- textures
  const glassTex = (soft) => () => {
    const c = new Canvas(32, 32, GLASS);
    c.map((x, y) => mix(GLASS, hex('#c9d6de'), 0.35 + 0.3 * (1 - y / 32)));
    for (let y = 0; y < 32; y += 8) c.rect(0, y, 32, 1, FRAME);   // a floor every 3.5 m: bright slab edges
    for (let x = 0; x < 32; x += 4) c.rect(x, 0, 1, 32, mix(FRAME, GLASS, 0.5));
    if (soft) c.blur(1);
    c.fmt = 'ci4'; return c;
  };
  M.tex('glass', glassTex(false));
  M.tex('glassF', glassTex(true));
  // the ends of the towers: concrete frame with balcony slots
  M.tex('end', () => { const c = new Canvas(16, 32, FRAME); for (let y = 2; y < 32; y += 8) c.rect(2, y, 12, 4, GLASS_D); c.fmt = 'ci4'; return c; });
  // the SkyPark's white hull with its light slit
  M.tex('hull', () => { const c = new Canvas(32, 16, UNDER); c.rect(0, 0, 32, 3, hex('#eef0f0')).rect(0, 6, 32, 2, hex('#7d8a92')).rect(0, 13, 32, 3, scale(UNDER, 0.85)); c.fmt = 'ci4'; return c; });
  // the deck: teak boards, planters (green), white pavilions
  M.tex('deck', () => {
    const c = new Canvas(32, 32, hex('#a77b52'));
    c.map((x, y, col) => (y % 4 === 0 ? scale(col, 0.85) : null));
    c.rect(2, 3, 10, 9, TREE).rect(20, 18, 9, 10, TREE).rect(4, 20, 8, 6, hex('#e8e8e4')).rect(18, 4, 10, 5, hex('#e8e8e4'));
    c.ellipse(7, 7, 3, 3, scale(TREE, 1.3)); c.ellipse(24, 23, 3, 3, scale(TREE, 1.3));
    c.fmt = 'ci4'; return c;
  });
  M.tex('pool', () => { const c = new Canvas(16, 16, POOL); c.map((x, y, col) => ((x + y * 3) % 7 === 0 ? mix(col, hex('#ffffff'), 0.35) : null)); c.fmt = 'ci4'; return c; });
  // a palm (cut-out card)
  M.tex('palm', () => {
    const c = new Canvas(16, 32, TREE);
    c.cut(() => true);
    c.line(8, 31, 8, 12, 1.4, hex('#7a6248'));
    for (let k = 0; k < 7; k++) { const a = Math.PI * (0.1 + (0.8 * k) / 6); c.line(8, 12, 8 - Math.cos(a) * 8, 12 - Math.sin(a) * 6 + 4, 1.6, scale(TREE, 1 + 0.1 * (k % 2))); }
    c.fmt = 'ci4'; return c;
  });
  const glass = M.near ? M.mat('glass', { tex: 'glass', texM: [8, 14] }) : M.mat('glassF', { tex: 'glassF', texM: [8, 14] });
  const endM = M.mat('end', { tex: 'end', texM: [6, 14] });
  const atrium = M.mat('atrium', { color: GLASS_D });
  const hull = M.mat('hull', { tex: 'hull', texM: [16, 9], cmt: 2 });
  const under = M.mat('under', { color: UNDER });
  const deck = M.mat('deck', { tex: 'deck', texM: [14, 14] });
  const pool = M.mat('pool', { tex: 'pool', texM: [6, 6] });
  const palm = M.mat('palm', { tex: 'palm', texM: [3, 6], layer: 'alpha', cull: false, cms: 2, cmt: 2, shadow: false });
  const frame = M.mat('frame', { color: FRAME });

  // ---- the three towers
  const ys = M.near ? [0, 30, 60, 90, 120, 150, 175, TOP] : M.mid ? [0, 50, 100, 150, TOP] : [0, 95, TOP];
  for (const [tx, tz, turn] of TOWERS) M.with(() => {
    M.translate(tx, 0, tz); M.rotateY(turn);
    // the west (bay) face and the curved east face
    for (let k = 0; k + 1 < ys.length; k++) {
      const y0 = ys[k], y1 = ys[k + 1];
      M.quad(glass, [west(y0), y0, TW], [west(y0), y0, -TW], [west(y1), y1, -TW], [west(y1), y1, TW], { uv: [[0, TOP - y0], [2 * TW, TOP - y0], [2 * TW, TOP - y1], [0, TOP - y1]] });
      M.quad(glass, [east(y0), y0, -TW], [east(y0), y0, TW], [east(y1), y1, TW], [east(y1), y1, -TW], { uv: [[0, TOP - y0], [2 * TW, TOP - y0], [2 * TW, TOP - y1], [0, TOP - y1]] });
    }
    // the two ends (the playing-card section), the atrium glazing in them
    const sec = [...ys.map((y) => [west(y), y]), ...ys.slice().reverse().map((y) => [east(y), y])];
    for (const s of [1, -1]) {
      const { pts, tris } = triangulate(sec);
      for (const [i, j, k] of tris) {
        const P = (q) => ({ p: [q[0], q[1], s * TW], uv: [q[0], TOP - q[1]] });
        if (s > 0) M.tri(endM, P(pts[i]), P(pts[k]), P(pts[j])); else M.tri(endM, P(pts[i]), P(pts[j]), P(pts[k]));
      }
      if (!M.far) {
        const A = [[-12, 0], [12, 0], [0, ATR]].map(([x, y]) => [x, y, s * (TW + 0.1)]);
        if (s > 0) M.tri(atrium, { p: A[0] }, { p: A[1] }, { p: A[2] }); else M.tri(atrium, { p: A[0] }, { p: A[2] }, { p: A[1] });
      }
    }
    M.colBox(west(0), -1, -TW, east(0), 30, TW, { topKind: 'roof' });
  });
  // ---- the low glazed links between the towers (13 - 18 m)
  for (const [ring, h] of [[LINKS[0], 18], [LINKS[1], 13]]) { const r = ccw(ring); extrude(M, glass, r, -1, h, { top: frame }); M.colPrism(r, -1, h, { topKind: 'roof' }); }

  // ---- the SkyPark: the hull (191 - 200 m), the deck with the pool and palms, the white underside
  const sky = ccw(SKY);
  extrude(M, hull, sky, TOP, 200);
  polyFill(M, deck, sky, 200);
  polyFill(M, under, sky, TOP, { down: true });
  if (!M.far) {
    // the infinity pool along the bay (west) edge over the north and middle towers, its glass edge
    const pz0 = -112, pz1 = 34, px = (z) => -19.2 + 0.0006 * z * z * 0 + (z < 0 ? (z * z) / 9000 * -1 : 0);
    const PQ = [[px(pz0) + 1.2, pz0], [px(pz0) + 9, pz0], [px(pz1) + 9, pz1], [px(pz1) + 1.2, pz1]];
    polyFill(M, pool, ccw(PQ), 200.15);
    // the pavilions on the deck (white roofs) and the palms
    for (const z of [-60, 10, 80]) box(M, frame, -4, 200, z - 8, 12, 203.5, z + 8, { skip: { bottom: true } });
    if (M.near) for (let k = 0; k < 14; k++) M.with(() => {
      const z = -150 + k * 21, x = 8 + ((k * 7) % 5) * 2 - (Math.abs(z) > 90 ? 12 : 0);
      M.translate(x, 200, z);
      for (const r of [0, 90]) M.with(() => { M.rotateY(r + k * 17); M.quad(palm, [-1.5, 0, 0], [1.5, 0, 0], [1.5, 6, 0], [-1.5, 6, 0], { uv: [[0, 6], [3, 6], [3, 0], [0, 0]] }); });
    });
  }
  M.colFloor(sky, 200, 'roof');

  // ---- placement
  // (the footprint for the fit: the towers, links and the SkyPark's outline, as OSM maps them; solid: the towers)
  M.footprint([[-21.1,-179.8],[-26.1,-178],[-28.8,-174.5],[-30.8,-168],[-31.1,-163.8],[-28.6,-146.5],[-26.6,-121.8],[-28.8,-121.3],[-29.3,-119],[-23.3,-75.8],[-26.8,28],[-25.8,57.5],[-32.3,84.5],[-43.3,139.2],[-39.1,140.2],[-41.3,147.7],[-40.3,149.5],[-31.3,157],[-17.6,160.7],[-3.8,159],[-0.6,148],[7.9,149.7],[8.9,149.2],[20.4,92.5],[19.9,91.5],[14.4,90.5],[24.9,30],[26.7,-29.8],[22.7,-30.3],[20.4,-64.5],[14.2,-109],[2.7,-152.8],[-8.1,-171],[-11.8,-175.5],[-16.6,-178.8]]);
  M.solid(FOOT);
  for (const [tx, tz] of TOWERS) M.proxy(rect(tx - 24, tz - TW, tx + 24, tz + TW), TOP);
  M.spot('star', [-25, 200.3, -170]);
  M.spot('view', [-160, 1.7, 0]);
}
