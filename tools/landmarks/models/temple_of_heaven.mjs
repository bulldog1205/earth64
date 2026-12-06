// The Temple of Heaven, Beijing (1420, the hall rebuilt 1889): the Hall of Prayer for Good Harvests (Qiniandian), a
// round timber hall 32 m across under three conical roofs of deep blue glazed tiles crowned by a gilded ball
// (38 m), red columns and lattice doors, painted bracket bands under each eave; on the three-tiered round white
// marble Altar for Prayer (90 m at the base, 6 m) with carved balustrades and stairs on the four sides, the carved
// stone ramp in the middle of the south stair. "Heaven round". OSM way 43921139 (the hall).
import { box, prism, lathe, polyFill, extrude, ngon, rect, stairs } from '../lib/shapes.mjs';
import { curvedConeRoof, eastAsiaMats, balustrade } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'temple_of_heaven', name: 'Temple of Heaven (Qiniandian)', wikidata: 'Q244290',
  lat: 39.882251, lon: 116.406623, bearing: 0, heightM: 38,
  osm: ['way/43921139'], refRadius: 120,
  lodM: { near: 55, mid: 140, far: 300 },
  budget: { near: 3200, mid: 1400, far: 500 },
  fit: { maxShiftM: 3, maxTurnDeg: 6 },
};

const BLUE = hex('#244f93'), BLUE_L = hex('#3e6fb5'), RED = hex('#a5301f'), GREEN = hex('#2b6b5e'), GOLD = hex('#d4a637'), MARBLE = hex('#ece9e0');
const TR = [[45, 0, 2.0], [39, 2.0, 4.0], [33, 4.0, 6.0]]; // the terraces: radius, from, to

export function build(M) {
  const m = eastAsiaMats(M, { Canvas, tile: BLUE, tileD: scale(BLUE, 0.7), ridge: BLUE_L, wall: RED, door: RED, bracketA: GREEN, bracketB: hex('#2d4f8a'), marble: MARBLE, pave: hex('#bdb7ab'), prefix: 'th', bay: 3.2, wallH: 8 });
  const gold = M.mat('gold', { color: GOLD });
  const n = M.near ? 32 : M.mid ? 20 : 12;
  // ---- the three round terraces with their balustrades, the stairs on the four axes
  for (const [r, y0, y1] of TR) {
    const ring = ngon(n, r);
    extrude(M, m.face, ring, y0 - (y0 ? 0 : 1.5), y1);
    polyFill(M, m.pave, ring, y1);
    if (!M.far) balustrade(M, m.balus, ngon(n, r - 0.2), y1, 1.0);
    M.colPrism(ngon(16, r), y0 - 1.5, y1, { topKind: 'floor' });
  }
  for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    for (const [r, y0, y1] of TR) {
      const run = 3.2;
      if (M.near) stairs(M, m.marble, 0, r - 0.4, 6, run, y1, y0 - y1 < 0 ? 0.001 : 0, { sides: null, collide: false });
      // (a ramp of steps down from the terrace edge, outwards: built as a slope with a carved middle strip)
      M.quad(m.marble, [-3, y0, r + run], [3, y0, r + run], [3, y1, r - 0.2], [-3, y1, r - 0.2]);
      M.colQuad('stair', [-3, y0, r + run], [3, y0, r + run], [3, y1, r - 0.2], [-3, y1, r - 0.2]);
    }
  });
  // ---- the hall: round body, three tiers of blue conical roofs on bracket bands, the clerestories, the finial
  const Y = 6.0;
  lathe(M, m.marble, [[14.5, Y], [14.5, Y + 0.6]], { segs: n });
  polyFill(M, m.pave, ngon(n, 14.5), Y + 0.6);
  // the body (24 outer red columns, lattice doors), then each tier: a bracket band, the roof, the next drum
  const tiers = [[12.2, Y + 0.6, Y + 9.0, 16.2, 3.6], [10.6, Y + 12.4, Y + 16.6, 13.8, 3.4], [8.8, Y + 19.8, Y + 23.2, 11.4, 6.6]];
  for (const [r, y0, y1, rEave, rise] of tiers) {
    lathe(M, m.wall, [[r, y0], [r, y1]], { segs: n, uvU: 2 * Math.PI * r });
    if (!M.far) lathe(M, m.bracket, [[r + 0.05, y1], [r + 0.9, y1 + 0.8]], { segs: n, uvU: 2 * Math.PI * r });
    const yE = y1 + 0.8, top = rise;
    curvedConeRoof(M, m.tile, n, rEave, yE, top, { rTop: rEave === 11.4 ? 0.6 : r - 1.6 - (rEave - 16.2 < 0 ? 0 : 0), sag: 0.22, lift: 0.25, steps: M.near ? 4 : 2 });
    // (the roof's underside, a gold rim)
    if (!M.far) lathe(M, m.ridge, [[rEave, yE + 0.25], [rEave + 0.1, yE - 0.15], [r + 0.9, y1 + 0.8]], { segs: n });
  }
  // the gilded ball finial
  lathe(M, gold, [[0.9, Y + 30.4], [1.6, Y + 30.9], [1.75, Y + 31.6], [1.3, Y + 32.3], [0.2, Y + 32.6]], { segs: M.near ? 10 : 6 });
  M.colPrism(ngon(12, 12.2), Y, Y + 9, { topKind: 'roof' });

  // ---- placement
  M.footprint(ngon(16, 14.2));
  M.solid(ngon(16, 45));
  M.proxy(ngon(16, 45), 6, { roofed: false }); M.proxy(ngon(16, 14), 38);
  M.spot('star', [0, 4.2, 36]);
  M.spot('view', [0, 1.7, 80]);
  void box; void prism; void rect; void mix;
}
