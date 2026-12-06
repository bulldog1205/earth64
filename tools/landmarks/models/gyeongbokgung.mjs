// Gyeongbokgung, Seoul (1395, rebuilt 1867): Geunjeongjeon, the throne hall -- a double-eaved hip-and-gable roof
// of grey tiles with gently curved ridges and upturned corners, dancheong painting (green, blue, red) under the
// eaves, red columns -- on its two-tier granite terrace (woldae) with balustrades and stairs, in the stone-paved
// courtyard with the two rows of rank markers, enclosed by the roofed cloister (haenggak) with the Geunjeongmun
// gate in the south. Faces south (+z). OSM way 170199428 (the hall).
import { box, prism, polyFill, extrude, rect, ngon } from '../lib/shapes.mjs';
import { hall, eastAsiaMats, balustrade, curvedHipRoof } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'gyeongbokgung', name: 'Gyeongbokgung (Geunjeongjeon)', wikidata: 'Q482870',
  lat: 37.578542, lon: 126.976989, bearing: 2.3, heightM: 26,
  osm: ['way/170199428'], refRadius: 300,
  lodM: { near: 60, mid: 150, far: 320 },
  budget: { near: 3600, mid: 1500, far: 600 },
  fit: { maxShiftM: 4, maxTurnDeg: 4 },
};

const TILE = hex('#5e6266'), RED = hex('#9a3a2c'), GREEN = hex('#2f7d5f'), BLUE = hex('#2c5c8c'), GRANITE = hex('#c9c5bc');
const CX = 46, CZ0 = -40, CZ1 = 82; // the cloister: half width, north and south ends (model z)

export function build(M) {
  const m = eastAsiaMats(M, { Canvas, tile: TILE, tileD: scale(TILE, 0.75), ridge: hex('#e8e6e0'), wall: RED, door: RED, bracketA: GREEN, bracketB: BLUE, marble: GRANITE, pave: hex('#b9b4aa'), prefix: 'gb', bay: 4.6, wallH: 9 });
  const granite = m.marble;
  // ---- the courtyard paving with the rank stone rows, the terrace (woldae, two tiers), its stairs
  polyFill(M, m.pave, rect(-CX + 5, CZ0 + 5, CX - 5, CZ1 - 5), 0.1);
  if (M.near) for (let k = 0; k < 12; k++) for (const s of [-1, 1]) box(M, granite, s * 8 - 0.4, 0, 24 + k * 4.5, s * 8 + 0.4, 1.0, 24.6 + k * 4.5, { skip: { bottom: true } });
  for (const [hx, hz, y0, y1] of [[33, 26, -0.5, 1.6], [28, 21, 1.6, 3.4]]) {
    box(M, m.face, -hx, y0, -hz, hx, y1, hz, { skip: { bottom: true }, top: m.pave });
    if (!M.far) balustrade(M, m.balus, rect(-hx + 0.3, -hz + 0.3, hx - 0.3, hz - 0.3), y1, 0.9, { gaps: [1] });
    M.colBox(-hx, y0, -hz, hx, y1, hz, { topKind: 'floor' });
  }
  for (const [z, y0, y1] of [[26, 0, 1.6], [21, 1.6, 3.4]]) { M.quad(granite, [-3, y0, z + 3], [3, y0, z + 3], [3, y1, z], [-3, y1, z]); M.colQuad('stair', [-3, y0, z + 3], [3, y0, z + 3], [3, y1, z], [-3, y1, z]); }
  // ---- Geunjeongjeon: 5 x 5 bays, two storeys outside, the double-eaved hip-and-gable roof
  const r = hall(M, m, { hx: 15.5, hz: 11, y0: 3.6, h: 8.4, out: 3.6, double: true, kind: 'xieshan', skirtRise: 2.6, clerestory: 3.0, rise: 7.4, ridge: 9, lift: 1.3, sag: 0.2 });
  box(M, granite, -17.5, 3.4, -13, 17.5, 3.6, 13, { skip: { bottom: true } });
  M.colBox(-15.5, 3.6, -11, 15.5, r.eave, 11, { topKind: 'roof' });
  // ---- the cloister (a covered corridor round the courtyard) with Geunjeongmun in the south
  if (!M.far) for (const [a, b, c, d] of [[-CX, CZ0, CX, CZ0 + 5], [-CX, CZ1 - 5, -8, CZ1], [8, CZ1 - 5, CX, CZ1], [-CX, CZ0, -CX + 5, CZ1], [CX - 5, CZ0, CX, CZ1]]) {
    box(M, m.wall, a, 0, b, c, 4.2, d, { skip: { bottom: true, top: true } });
    M.with(() => { M.translate((a + c) / 2, 0, (b + d) / 2); const hx = (c - a) / 2 + 1, hz = (d - b) / 2 + 1; if (hx > hz) curvedHipRoof(M, m.tile, hx, hz, 4.2, 2.4, { rx: hx - hz, nSlope: 1, nEave: 2 }); else M.with(() => { M.rotateY(90); curvedHipRoof(M, m.tile, hz, hx, 4.2, 2.4, { rx: hz - hx, nSlope: 1, nEave: 2 }); }); });
    M.colBox(a, 0, b, c, 4.2, d, { topKind: 'roof' });
  }
  M.with(() => { M.translate(0, 0, CZ1 - 2.5); hall(M, m, { hx: 8, hz: 4, y0: 0.6, h: 5.6, out: 2.2, kind: 'xieshan', rise: 3.6, ridge: 5 }); });

  // ---- placement
  M.footprint([[-19.4, 13.2], [18.6, 14.7], [19.7, -13.8], [-18.3, -15.3]].map(([x, z]) => [x * 0.9994 + z * 0.04, z * 0.9994 - x * 0.04])); // (OSM way 170199428, turned into the model frame)
  M.solid(rect(-33, -26, 33, 26));
  M.proxy(rect(-15.5, -11, 15.5, 11), 26); M.proxy(rect(-33, -26, 33, 26), 3.4, { roofed: false });
  M.spot('star', [0, 3.6, 18]);
  M.spot('view', [0, 1.7, 70]);
  void prism; void extrude; void ngon; void mix;
}
