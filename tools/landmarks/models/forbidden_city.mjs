// The Forbidden City, Beijing (1420): its heart, the three great halls of the Outer Court on the three-tiered
// white marble terrace (the 工-shaped Dragon Terrace, 8.13 m): the Hall of Supreme Harmony (Taihedian, 11 bays,
// double-eaved hip roof in imperial yellow, 35.05 m), the square Hall of Central Harmony (pyramidal roof, gilded
// finial) and the Hall of Preserving Harmony (double-eaved hip-and-gable). Red columns and lattice doors, painted
// blue-green dougong brackets, carved balustrades with dragon-head spouts, the central stair with its carved
// dragon ramp. The axis runs 1.7 degrees west of north (bearing -1.7); the Taihedian faces south (+z).
// Layout from OSM (the halls' ways and the terrace's tiers 3 / 6 / 9 m, relation 8854306 and its neighbours).
import { box, prism, lathe, polyFill, extrude, stairs, rect } from '../lib/shapes.mjs';
import { hall, eastAsiaMats, balustrade } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'forbidden_city', name: 'Forbidden City (Hall of Supreme Harmony)', wikidata: 'Q80290',
  lat: 39.91626, lon: 116.3908, bearing: -1.7, heightM: 35.05,
  osm: ['way/638449353', 'relation/9511883', 'way/638449354', 'way/638449347', 'way/638449447', 'way/638449349', 'relation/8854351', 'way/638463064', 'way/638473398', 'way/638473411', 'way/638473465',
    'relation/8854306', 'relation/8854307', 'relation/8854308', 'relation/8854309', 'way/638449433', 'way/638449443', 'way/638449444', 'way/638449448', 'way/638467894', 'way/638467898', 'way/638467899', 'way/638467900'],
  refRadius: 200,
  lodM: { near: 70, mid: 170, far: 380 },
  budget: { near: 5000, mid: 2000, far: 800 },
  aoDist: 12,
  fit: { maxShiftM: 4, maxTurnDeg: 4 },
};

const ROOF = hex('#e2a92b'), ROOF_D = hex('#a6741d'), RED = hex('#9c2f22'), COL = hex('#a8321f'), MARBLE = hex('#e9e6dc');
const BRK_A = hex('#2f6b6a'), BRK_B = hex('#2d4f8a'), PAVE = hex('#c4bdb0'), GOLD = hex('#d6a640');
const T = [2.71, 5.42, 8.13]; // the terrace tiers
// the tiers' outlines (half widths over z intervals, symmetric about the axis; from the OSM tier parts)
const tier = (spans) => {
  const right = [], left = [];
  for (const [z0, z1, w] of spans) { right.push([w, z0], [w, z1]); left.push([-w, z0], [-w, z1]); }
  return [...right.reverse(), ...left]; // (east side walking north, then the west side walking south)
};
const T1 = tier([[-112.5, -90, 66], [-90, -81, 63.5], [-81, -72, 64], [-72, -31, 66], [-31, -3, 36], [-3, 43, 66], [43, 61, 65.5], [61, 80, 66.5], [80, 116, 44]]);
const T2 = tier([[-106.5, -86, 60.5], [-86, -36, 60], [-36, 3, 29.5], [3, 75, 60], [75, 109, 38.5]]);
const T3 = tier([[-100, -82, 54], [-82, -42, 53.5], [-42, 8.5, 22], [8.5, 68, 53.5], [68, 99.5, 33]]);

export function build(M) {
  const m = eastAsiaMats(M, { Canvas, tile: ROOF, tileD: ROOF_D, ridge: scale(ROOF, 0.92), wall: COL, door: RED, bracketA: BRK_A, bracketB: BRK_B, marble: MARBLE, pave: PAVE, prefix: 'fc', bay: 4.8, wallH: 10.5 });
  M.tex('dragon', () => { const c = new Canvas(16, 32, MARBLE); c.map((x, y, col) => { const d = Math.abs(x - 8 - Math.sin(y * 0.5) * 4); return d < 1.6 ? scale(MARBLE, 0.8) : d < 2.6 ? scale(MARBLE, 1.04) : null; }); for (let y = 2; y < 32; y += 7) c.ellipse(8 + Math.sin(y * 0.5) * 4, y, 2.4, 1.6, scale(MARBLE, 0.86)); c.rect(0, 0, 1, 32, scale(MARBLE, 0.85)).rect(15, 0, 1, 32, scale(MARBLE, 0.85)); c.fmt = 'ci4'; return c; });
  const dragon = M.mat('dragon', { tex: 'dragon', texM: [4, 8] });
  const gold = M.mat('gold', { color: GOLD });
  const bronze = M.mat('bronze', { color: hex('#4a4a3c') });

  // ---- the three-tier terrace: faces with the spout frieze, the paving on the top tier, balustrades
  const rings = [T1, T2, T3];
  for (let k = 0; k < 3; k++) {
    const r = rings[k], y0 = k ? T[k - 1] : -1.5, y1 = T[k];
    extrude(M, m.face, r, y0, y1, { vTop: 0 });
    polyFill(M, m.pave, r, y1);
    if (!M.far) {
      // (the balustrade on every edge except the south edge, where the stairs come up)
      const south = r.findIndex((p, i) => { const q = r[(i + 1) % r.length]; return Math.abs(p[1] - q[1]) < 0.01 && p[1] > 90; });
      balustrade(M, m.balus, r, y1, 1.1, { gaps: [south] });
    }
    M.colPrism(r, y0 - 0.5, y1, { topKind: 'floor' });
  }
  // ---- the south stairs: three flights with the carved dragon ramp in the middle
  const flights = [[99.5, 6.2, T[2], T[1]], [109, 5.4, T[1], T[0]], [116, 6.4, T[0], 0]];
  for (const [z, run, ya, yb] of flights) M.with(() => {
    // (stairs() climbs along +z: build it turned so it climbs towards the hall, i.e. along -z)
    M.rotateY(180);
    if (M.near) { stairs(M, m.marble, -5.5, -(z + run), 7, run, yb, ya - yb, { sides: null }); stairs(M, m.marble, 5.5, -(z + run), 7, run, yb, ya - yb, { sides: null }); }
    else for (const x of [-5.5, 5.5]) M.quad(m.marble, [x - 3.5, yb, -(z + run)], [x - 3.5, ya, -z], [x + 3.5, ya, -z], [x + 3.5, yb, -(z + run)]);
    M.quad(dragon, [-2, yb + 0.15, -(z + run)], [-2, ya + 0.15, -z], [2, ya + 0.15, -z], [2, yb + 0.15, -(z + run)], { uv: [[0, 8], [0, 0], [4, 0], [4, 8]] });
    if (!M.far) for (const x of [-9.2, 9.2]) M.quad(m.balus, [x, yb, -(z + run)], [x, ya, -z], [x, ya + 1.1, -z], [x, yb + 1.1, -(z + run)], { uv: [[0, 1.1], [run, 1.1], [run, 0], [0, 0]] });
  });

  // ---- the halls
  const stylobate = (hx, hz, y0, h) => { box(M, m.marble, -hx, y0, -hz, hx, y0 + h, hz, { skip: { bottom: true }, top: m.pave }); M.colBox(-hx, y0, -hz, hx, y0 + h, hz, { topKind: 'floor' }); };
  const hipCol = (r) => { // roof collision: the four planes of the hip roof (eave rectangle to the ridge)
    const { eave: y, top, ex, ez } = r, rx = Math.max(0, ex - ez) * 0.9;
    M.colQuad('roof', [-ex, y, ez], [ex, y, ez], [rx, top, 0], [-rx, top, 0]);
    M.colQuad('roof', [ex, y, -ez], [-ex, y, -ez], [-rx, top, 0], [rx, top, 0]);
    M.colTri('roof', [ex, y, ez], [ex, y, -ez], [rx, top, 0]);
    M.colTri('roof', [-ex, y, -ez], [-ex, y, ez], [-rx, top, 0]);
  };
  // Taihedian: 11 x 5 bays (body 52.8 x 25.5 m), double-eaved hip roof (the "pushed" long ridge), 35.05 m
  M.with(() => {
    M.translate(0, 0, 40.3);
    stylobate(30.2, 16.2, T[2], 1.5);
    const r = hall(M, m, { hx: 26.4, hz: 12.75, y0: T[2] + 1.5, h: 10.5, out: 3.6, double: true, skirtRise: 3.0, clerestory: 2.6, rise: 35.05 - (T[2] + 1.5 + 10.5 + 0.6 + 3.0 + 2.6), ridge: 16.5 });
    M.colBox(-26.4, T[2] + 1.5, -12.75, 26.4, r.eave, 12.75, { top: false });
    hipCol(r);
    // the ridge-end ornaments (chiwen) and the bronze vats / incense burners on the front platform
    if (!M.far) for (const s of [-1, 1]) M.with(() => { M.translate(s * 16.9, r.top - 0.2, 0); box(M, m.ridge, -0.6, 0, -0.5, 0.6, 3.0, 0.5, {}); box(M, m.ridge, s > 0 ? -1.4 : 0.6, 2.0, -0.45, s > 0 ? -0.6 : 1.4, 2.9, 0.45, {}); });
    if (M.near) for (const x of [-20, -12, 12, 20]) M.with(() => { M.translate(x, T[2], 22); lathe(M, bronze, [[0.9, 0], [1.2, 0.6], [1.3, 1.4], [0.6, 1.8], [0.2, 2.6]], { segs: 7 }); });
  });
  // Zhonghedian: a square hall (5 x 5 bays) with a pyramidal roof and the gilded finial
  M.with(() => {
    M.translate(0, 0, -23.8);
    stylobate(13.5, 13.5, T[2], 1.0);
    const r = hall(M, m, { hx: 11.2, hz: 11.2, y0: T[2] + 1.0, h: 8.2, out: 2.6, kind: 'pyramid', rise: 7.6 });
    M.colBox(-11.2, T[2] + 1, -11.2, 11.2, r.eave, 11.2, { topKind: 'roof' });
    lathe(M, gold, [[0.6, r.top - 0.3], [1.1, r.top + 0.5], [0.9, r.top + 1.4], [0.05, r.top + 2.2]], { segs: M.near ? 8 : 5 });
  });
  // Baohedian: double-eaved hip-and-gable (xieshan), 29.5 m
  M.with(() => {
    M.translate(0, 0, -82.35);
    stylobate(24.8, 12.3, T[2], 1.2);
    const r = hall(M, m, { hx: 21.8, hz: 9.15, y0: T[2] + 1.2, h: 8.5, out: 4.0, double: true, kind: 'xieshan', skirtRise: 2.8, clerestory: 2.4, rise: 29.5 - (T[2] + 1.2 + 8.5 + 0.6 + 2.8 + 2.4), ridge: 15.5 });
    M.colBox(-21.8, T[2] + 1.2, -9.15, 21.8, r.eave, 9.15, { top: false });
    hipCol(r);
  });

  // ---- placement
  M.footprint(T1);
  M.solid(T1);
  M.proxy(T1, T[2], { roofed: false });
  M.proxy(rect(-26.4, 27.55, 26.4, 53.05), 35); M.proxy(rect(-11.2, -35, 11.2, -12.6), 27); M.proxy(rect(-21.8, -91.5, 21.8, -73.2), 29.5);
  M.spot('star', [0, T[2] + 1.6, 18]);
  M.spot('coin', [0, T[2] + 0.2, 80]);
  M.spot('view', [0, 1.7, 175]);
  void prism; void mix;
}
