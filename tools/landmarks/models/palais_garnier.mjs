// Palais Garnier (Opéra Garnier), Paris (1875, Charles Garnier). Neo-baroque: the main front on the Place de
// l'Opéra with seven arches up a flight of steps, the loggia of paired monolithic columns, the attic with the
// composers' busts and the gilded groups of Harmony and Poetry; the green copper dome of the auditorium on its drum
// with the crown lantern; the stage house behind with its pediment, Apollo raising his lyre on the apex and the
// Pegasus horsemen on the rear corners; the round pavilions (the Emperor's to the west, the subscribers' to the
// east). Layout from OSM (way 54667456 + building:parts; heights 26 / 35 / 44 / 51 / 58 m).
import { box, prism, extrude, lathe, dome, rect, ngon, around, column, stairs, statue, polyFill, beam } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'palais_garnier', name: 'Palais Garnier', wikidata: 'Q191185',
  lat: 48.87203, lon: 2.33179, bearing: -16, heightM: 58,
  osm: ['way/54667456', 'way/822291001', 'way/822290992'], refRadius: 110,
  lodM: { near: 55, mid: 140, far: 300 },
  budget: { near: 4400, mid: 1900, far: 800 },
  fit: { maxShiftM: 6, maxTurnDeg: 4 },
};

const STONE = hex('#dccfb3'), STONE_D = hex('#b3a585'), COPPER = hex('#6f9f88'), GOLD = hex('#e2b84a'), ZINC = hex('#8d939a'), MARBLE = hex('#7c8c6a');
const CX = -5.5;                 // the building's axis (x)
const B = { x0: -39, x1: 28, z0: -57, z1: 62, h: 26 };
const BACK = { x0: -33, x1: 22.5, z0: -76 }; // the narrower administration wing at the back
// the outline from OSM (way 54667456 in the model frame): the footprint to fit
const OSM = [[22.6,61.8],[28.1,62.2],[28.2,17.3],[31.2,17.2],[31.3,18.9],[37.6,18.2],[37.9,19.2],[40.5,19.1],[40.5,15.9],[38.4,15.5],[38.4,11.9],[40.5,10.8],[40,9.6],[42.2,7.4],[43.5,8.1],[44.8,5.1],[43.5,4.7],[43.5,1.4],[44.7,1],[44.1,-0.8],[42.3,-1.2],[38.4,-5.4],[38.4,-9.1],[40.2,-9.9],[40.2,-12.7],[38.1,-11.9],[31.4,-12.7],[31.5,-11.1],[28.1,-10.9],[28.5,-57.1],[22.7,-57.2],[22.3,-65.7],[15.4,-76.2],[3.9,-76.5],[4.3,-66.9],[-14.6,-66.9],[-14.3,-76.5],[-25.5,-76.6],[-32.8,-65.6],[-33.2,-57.7],[-39.1,-57.7],[-38.8,-11.4],[-42.7,-11.4],[-42.6,-12.8],[-44,-13.2],[-51.5,-12.6],[-50.5,-4.7],[-53.8,-2.7],[-56,2.3],[-54.7,7.2],[-52.7,9.8],[-50.6,10.3],[-51.6,18.3],[-44,18.8],[-42.5,18.4],[-42.4,16.9],[-38.9,16.9],[-39,61.9],[-34.1,61.8],[-33.3,71.2],[-22.9,71.1],[-22,69],[-18,68.9],[-17.7,69.8],[10.7,69.2],[11.7,71.3],[22,71.3],[22.7,69.7]];
const F = { x0: -33.5, x1: 22.5, z: 71, h: 32 }; // the main front

function backRingOf() { return [[BACK.x0, BACK.z0], [BACK.x0, B.z0], [BACK.x1, B.z0], [BACK.x1, BACK.z0]]; }

export function build(M) {
  M.tex('facade', () => {
    // two storeys of a bay: rusticated ground floor with an arched window, a piano nobile window with a pediment,
    // paired pilasters, cornices
    const c = new Canvas(32, 64, STONE);
    c.map((x, y, col) => (y > 36 && y % 6 === 0 ? scale(col, 0.82) : col));
    c.arch(9, 23, 60, 46, hex('#4a4640')); c.rect(8, 60, 16, 2, STONE_D);
    c.rect(10, 12, 12, 18, hex('#4e4a44')); c.poly([[8, 12], [24, 12], [16, 7]], STONE_D); c.rect(9, 30, 14, 2, STONE_D);
    c.rect(0, 0, 3, 36, scale(STONE, 1.04)); c.rect(29, 0, 3, 36, scale(STONE, 1.04));
    c.rect(0, 34, 32, 3, STONE_D); c.rect(0, 0, 32, 3, STONE_D);
    c.grain(0.04, 1.5, 3); c.fmt = 'ci4'; return c;
  });
  M.tex('front', () => {
    // the main front's west half at twice the resolution (the front is symmetric: drawn mirrored, cms 1): the end
    // pavilion, the arches, the loggia with paired columns, the attic with the oculi
    const c = new Canvas(64, 32, STONE), X = (x) => x * 2;
    for (let k = 0; k < 4; k++) { const x = 8 + k * 7; c.arch(X(x - 2.4), X(x + 2.4), 31, 25, hex('#3a3530')); c.arch(X(x - 2.0), X(x + 2.0), 31, 25.6, hex('#2b2723')); }
    c.rect(0, 24, 64, 1, STONE_D);
    c.rect(X(6), 10, 64, 13, hex('#57524a'));
    for (let k = 0; k < 5; k++) { const x = 7.5 + k * 7; c.rect(X(x), 10, 2.2, 13, MARBLE); c.rect(X(x + 1.8), 10, 2.2, 13, MARBLE); c.rect(X(x) - 0.5, 9.4, 3.2, 1, GOLD); c.rect(X(x + 1.8) - 0.5, 9.4, 3.2, 1, GOLD); }
    for (let k = 0; k < 4; k++) { const x = 11.2 + k * 7; c.arch(X(x - 1.6), X(x + 1.6), 22, 14, hex('#2e2a26')); c.ellipse(X(x), 11.6, 1.6, 1.1, GOLD); }
    c.rect(0, 8.6, 64, 1.2, STONE_D); c.rect(0, 0, 64, 3, scale(STONE, 1.05));
    for (let k = 0; k < 4; k++) { const x = 11.2 + k * 7; c.ellipse(X(x), 5.5, 2.6, 2.2, hex('#5d5040')); c.ellipse(X(x), 5.2, 1.4, 1.5, GOLD); }
    c.rect(0, 3, X(6), 29, scale(STONE, 0.96)); c.arch(X(1.5), X(4.5), 22, 15, hex('#3e3934')); c.rect(X(1), 6, X(4), 2, STONE_D);
    c.grain(0.03, 1.5, 4); c.fmt = 'ci8'; return c;
  });
  M.tex('copper', () => {
    // the green copper of the dome / roofs with gilded ribs
    const c = new Canvas(32, 32, COPPER);
    c.map((x, y, col) => (x % 16 === 0 ? GOLD : x % 4 === 0 ? scale(col, 0.88) : col)).grain(0.07, 2, 5);
    c.fmt = 'ci4'; return c;
  });
  M.tex('copperplain', () => { const c = new Canvas(16, 16, COPPER); c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.88) : col)).grain(0.07, 2, 6); c.fmt = 'ci4'; return c; });
  M.tex('drum', () => {
    // the auditorium drum: oculi between pilasters, a gilded garland band
    const c = new Canvas(32, 32, STONE);
    c.ellipse(16, 15, 5, 5, hex('#45403a')); c.ring(16, 15, 5, 6.2, STONE_D);
    c.rect(0, 0, 3, 32, scale(STONE, 1.05)); c.rect(29, 0, 3, 32, scale(STONE, 1.05));
    c.rect(0, 26, 32, 2, GOLD); c.rect(0, 0, 32, 2, STONE_D);
    c.fmt = 'ci4'; return c;
  });
  M.tex('pediment', () => {
    // the stage house's pediment: a tympanum with relief, a cornice
    const c = new Canvas(64, 32, STONE);
    c.poly([[2, 30], [62, 30], [32, 3]], STONE_D); c.poly([[7, 28], [57, 28], [32, 6]], scale(STONE, 0.95));
    c.ellipse(32, 20, 8, 5, scale(STONE_D, 0.9)); c.rect(0, 29, 64, 3, STONE_D);
    c.fmt = 'ci4'; return c;
  });
  const facade = M.mat('facade', { tex: 'facade', texM: [6, 13] });
  const front = M.mat('front', { tex: 'front', texM: [1, 1], cms: 1, cmt: 2 });
  const copper = M.mat('copper', { tex: 'copper', texM: [6, 6] });
  const copperP = M.mat('copperP', { tex: 'copperplain', texM: [3, 3] });
  const drum = M.mat('drum', { tex: 'drum', texM: [7, 7], cmt: 2 });
  const ped = M.mat('pediment', { tex: 'pediment', texM: [1, 1], cms: 2, cmt: 2 });
  const stone = M.mat('stone', { color: STONE });
  const stoneD = M.mat('stoneD', { color: STONE_D });
  const gold = M.mat('gold', { color: GOLD });
  const zinc = M.mat('zinc', { color: ZINC });
  const marble = M.mat('marble', { color: MARBLE });

  // ---- the base block (all four sides: bays), its flat zinc roof
  const baseRing = [[B.x0, B.z0], [B.x0, B.z1], [B.x1, B.z1], [B.x1, B.z0]];
  extrude(M, facade, baseRing, -1, B.h);
  box(M, zinc, B.x0, B.h - 0.01, B.z0, B.x1, B.h + 0.01, B.z1, { skip: { n: true, s: true, e: true, w: true, bottom: true } });
  if (!M.far) extrude(M, stoneD, baseRing.map(([x, z]) => [x + Math.sign(x - CX) * 0.5, z + Math.sign(z) * 0.5]), B.h - 1.6, B.h); // the cornice
  M.colPrism(baseRing, -1, B.h, { topKind: 'roof' });
  const backRing = [[BACK.x0, BACK.z0], [BACK.x0, B.z0], [BACK.x1, B.z0], [BACK.x1, BACK.z0]];
  extrude(M, facade, backRing, -1, 22);
  box(M, zinc, BACK.x0, 21.99, BACK.z0, BACK.x1, 22.01, B.z0, { skip: { n: true, s: true, e: true, w: true, bottom: true } });
  M.colPrism(backRing, -1, 22, { topKind: 'roof' });

  // ---- the main front: a deeper block z 65..71, 32 m, the facade texture; real columns in front of the loggia
  M.quad(front, [F.x0, -1, F.z], [F.x1, -1, F.z], [F.x1, F.h, F.z], [F.x0, F.h, F.z], { uv: [[0, 1], [2, 1], [2, 0], [0, 0]] });
  for (const [x, s] of [[F.x0, -1], [F.x1, 1]]) M.quad(facade, s < 0 ? [x, -1, B.z1] : [x, -1, F.z], s < 0 ? [x, -1, F.z] : [x, -1, B.z1], s < 0 ? [x, F.h, F.z] : [x, F.h, B.z1], s < 0 ? [x, F.h, B.z1] : [x, F.h, F.z]);
  box(M, zinc, F.x0, F.h - 0.01, B.z1 - 15, F.x1, F.h + 0.01, F.z, { skip: { n: true, s: true, e: true, w: true, bottom: true } });
  box(M, facade, F.x0 + 0.5, B.h, B.z1 - 15, F.x1 - 0.5, F.h, B.z1, { skip: { bottom: true, top: true, s: true } });
  M.colBox(F.x0, -1, B.z1 - 15, F.x1, F.h, F.z, { topKind: 'roof' });
  if (!M.far) {
    // the attic's crowning balustrade and the loggia's paired columns (near: round, mid: square)
    box(M, stoneD, F.x0, F.h, F.z - 1, F.x1, F.h + 1.2, F.z + 0.3, { skip: { bottom: true } });
    const W = F.x1 - F.x0;
    for (let k = 0; k < 8; k++) {
      const x = F.x0 + (W * (7.5 + k * 7)) / 64;
      for (const dx of [0, (W * 1.8) / 64]) M.with(() => {
        M.translate(x + dx + 0.3, 0, F.z + 0.9);
        if (M.near) column(M, marble, 0.42, 9.5, 22, { segs: 6, capital: gold, base: stone });
        else box(M, marble, -0.4, 9.5, -0.4, 0.4, 22, 0.4, { skip: { bottom: true, n: true } });
      });
    }
    box(M, stone, F.x0 + 4, 21.8, F.z, F.x1 - 4, 23.2, F.z + 1.6, { skip: { n: true } }); // (the entablature over the columns)
    box(M, stone, F.x0 + 4, 9.0, F.z, F.x1 - 4, 9.6, F.z + 1.6, { skip: { n: true } });
  }
  // the gilded groups: Harmony and Poetry (winged figures) on the attic's ends; the busts are in the texture
  for (const x of [F.x0 + 3, F.x1 - 3]) M.with(() => {
    M.translate(x, F.h + 1.2, F.z - 1.5);
    if (!M.far) { statue(M, gold, 4.2, { segs: M.near ? 6 : 4, pose: 1 }); M.with(() => { M.translate(1.4, 0, 0); M.scale(-1, 1, 1); statue(M, gold, 3.6, { segs: M.near ? 6 : 4, pose: 1 }); }); }
    else box(M, gold, -1.2, 0, -0.6, 1.2, 4, 0.6);
    // the wings: two thin golden fans
    if (M.near) for (const s of [1, -1]) M.tri(gold, { p: [0.7 * s, 3.0, 0] }, { p: [2.4 * s, 5.4, -0.2] }, { p: [2.0 * s, 2.4, -0.2] });
  });
  // the steps up to the arcade (2 m)
  M.with(() => { M.rotateY(180); stairs(M, stone, -(F.x0 + F.x1) / 2, -(F.z + 8), F.x1 - F.x0 - 6, 6, 0, 2.1, { sides: stone }); });
  box(M, stone, F.x0 + 3, -1, F.z, F.x1 - 3, 2.1, F.z + 2, { skip: { bottom: true } });
  M.colBox(F.x0 + 3, -1, F.z, F.x1 - 3, 2.1, F.z + 2, { topKind: 'floor' });

  // ---- the grand foyer's roof between the front and the dome: a copper mansard
  M.quad(copperP, [F.x0 + 2, B.h, 50], [F.x1 - 2, B.h, 50], [F.x1 - 6, 33, 54], [F.x0 + 6, 33, 54]);
  M.quad(copperP, [F.x0 + 6, 33, 54], [F.x1 - 6, 33, 54], [F.x1 - 6, 33, 60], [F.x0 + 6, 33, 60], { flip: true });
  // ---- the auditorium: the drum (r 18, 26 -> 44 m), the dome (to 51), the crown lantern (to 56.5) with gilt
  M.with(() => {
    M.translate(CX + 0.5, 0, 8.5);
    prism(M, drum, M.seg(24, 10), 18.4, B.h, 44, { uvU: 18.4 * Math.PI * 2, smooth: true });
    if (!M.far) prism(M, stoneD, M.seg(24, 10), 19.2, 43.2, 44.4, { top: null, smooth: true });
    dome(M, copper, 18.2, 7.4, 44, { segs: M.seg(24, 10), rings: M.seg(5, 2) });
    // the gilded ribs (eight) and the crown
    if (M.near) around(8, (a) => M.with(() => { M.rotateY(a); for (let k = 0; k < 5; k++) { const t0 = k / 5, t1 = (k + 1) / 5; const P = (t) => [18.3 * Math.cos((t * Math.PI) / 2), 44 + 7.45 * Math.sin((t * Math.PI) / 2), 0]; beam(M, gold, P(t0), P(t1), 0.25, 0.25); } }));
    prism(M, copperP, 8, 4.4, 50.6, 54, { a0: 22.5, r1: 3.6, smooth: false });
    dome(M, copper, 3.8, 2.4, 54, { segs: M.seg(10, 6), rings: 2 });
    lathe(M, gold, [[1.4, 56.2], [0.8, 57.2], [0.2, 58.2]], { segs: M.seg(8, 4) });
    if (M.near) around(8, (a) => M.with(() => { M.rotateY(a); M.translate(4.6, 0, 0); box(M, gold, -0.25, 50.6, -0.25, 0.25, 53, 0.25); }));
    M.colPrism(ngon(12, 18.4), B.h, 44, { topKind: 'roof' });
  });
  // ---- the stage house: x -35 .. 24, z -43 .. -5, walls to 38 m, a gabled copper roof (ridge along z) to 58 m,
  // the pediment to the south with Apollo on the apex, Pegasus at the rear corners
  {
    const x0 = -35, x1 = 24, z0 = -43, z1 = -5, wh = 38, rh = 58, cx = (x0 + x1) / 2;
    extrude(M, facade, [[x0, z0], [x0, z1], [x1, z1], [x1, z0]], B.h, wh);
    M.quad(copperP, [x1, wh, z1], [x1, wh, z0], [cx, rh, z0], [cx, rh, z1]);
    M.quad(copperP, [x0, wh, z0], [x0, wh, z1], [cx, rh, z1], [cx, rh, z0]);
    M.tri(ped, { p: [x0, wh, z1], uv: [0, 1] }, { p: [x1, wh, z1], uv: [1, 1] }, { p: [cx, rh, z1], uv: [0.5, 0] });
    M.tri(ped, { p: [x1, wh, z0], uv: [0, 1] }, { p: [x0, wh, z0], uv: [1, 1] }, { p: [cx, rh, z0], uv: [0.5, 0] });
    M.with(() => { M.translate(cx, rh, z1 - 0.5); if (!M.far) statue(M, gold, 6.5, { segs: M.near ? 6 : 4, pose: 1 }); else box(M, gold, -0.8, 0, -0.5, 0.8, 6, 0.5); if (M.near) { box(M, gold, 1.3, 5.6, -0.2, 2.6, 7.6, 0.2); } });
    for (const x of [x0 + 2, x1 - 2]) M.with(() => { M.translate(x, wh, z0 + 1.5); if (!M.far) { box(M, gold, -0.6, 0, -1.6, 0.6, 2.2, 1.6); statue(M, gold, 3.2, { segs: 4 }); } });
    M.colPrism([[x0, z0], [x0, z1], [x1, z1], [x1, z0]], B.h, wh, { top: false });
    M.colQuad('roof', [x1, wh, z1], [x1, wh, z0], [cx, rh, z0], [cx, rh, z1]);
    M.colQuad('roof', [x0, wh, z0], [x0, wh, z1], [cx, rh, z1], [cx, rh, z0]);
  }
  // ---- the round pavilions: rotundas (r 7.8) on the sides with copper domes and lanterns
  for (const x of [37, -47.5]) M.with(() => {
    M.translate(x, 0, 3);
    prism(M, facade, M.seg(16, 8), 8.4, -1, 29, { uvU: 48, smooth: true });
    if (!M.far) prism(M, stoneD, M.seg(16, 8), 8.9, 28, 29.6, { smooth: true });
    dome(M, copper, 8.0, 7.5, 29.6, { segs: M.seg(16, 8), rings: M.seg(4, 2) });
    lathe(M, gold, [[0.9, 37], [0.5, 38.2], [0.1, 39]], { segs: M.seg(6, 4) });
    M.colPrism(ngon(10, 8.4), -1, 29, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid([[B.x0, B.z0], [B.x0, B.z1], [F.x0, B.z1], [F.x0, F.z + 2], [F.x1, F.z + 2], [F.x1, B.z1], [B.x1, B.z1], [B.x1, B.z0]]);
  M.solid(ngon(10, 8.6, 0, 37, 3)); M.solid(ngon(10, 8.6, 0, -47.5, 3)); M.solid(backRingOf());
  M.proxy(baseRing, 30);
  M.proxy(ngon(12, 18, 0, CX, 8.5), 50);
  M.proxy(rect(-35, -43, 24, -5), 50);
  M.spot('view', [CX, 1.7, 120]);
  void polyFill; void mix;
}
