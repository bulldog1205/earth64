// Saint Basil's Cathedral (Pokrovsky Cathedral), Red Square, Moscow (1555-1561): nine churches on one raised
// gallery platform. The central church's tall tent roof (shatyor) on its octagon ringed by tiers of kokoshnik
// gables, a small gilded onion and cross at 66 m; four big axial chapels on tall octagonal drums with large onion
// domes, four smaller diagonal chapels, every dome painted differently (spiral stripes, chevrons, studded
// facets); red brick with white stone trim, the arcaded galleries and stairs, the tent-roofed bell tower to the
// south-east. Model frame: axes along the chapels' cross (compass 64 deg for +x), the central tower at the origin.
// Positions and heights from OSM (relation 3030568 + 520 building:parts: tent 40-55 m, axial domes 29-36.5 m).
import { box, prism, spire, lathe, around, rect, ngon } from '../lib/shapes.mjs';
import { cylinder, band, orb } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'st_basils_cathedral', name: "Saint Basil's Cathedral", wikidata: 'Q129846',
  lat: 55.752487, lon: 37.623062, bearing: -26, heightM: 66,
  osm: ['relation/3030568', 'relation/3224486'], refRadius: 60,
  lodM: { near: 55, mid: 140, far: 300 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { mid: 2200, far: 760 }, // (ten onion domes and a tent: the silhouette is the landmark)
};

const BRICK = hex('#a63a2e'), WHITE = hex('#efe7d8'), GREEN = hex('#2f7a52'), GOLD = hex('#d6a93a');
const RED = hex('#c0392b'), BLUE = hex('#2d6aa5'), DWHITE = hex('#f0ede4'), TENT = hex('#4e7f5b');
const YP = 6.5;                                 // the gallery platform's top
const OSM = [[-11.1,19.2],[-11.2,16.8],[-4.3,16.2],[-1.5,19],[2.5,19],[5.3,16.1],[17.9,17.6],[17.7,18.3],[26.5,20.1],[28.1,11.7],[20.3,10.2],[20.8,4.6],[17.9,3.2],[19.2,1.9],[18.7,-2.3],[19.4,-4],[22.3,-4.2],[23.9,-8.1],[23.8,-9.7],[21.9,-11.6],[22.6,-15.1],[21.2,-16.6],[16.9,-16.5],[16.8,-20.9],[9,-20.8],[9.1,-15.7],[4.2,-15.6],[2,-17.8],[-1.8,-17.8],[-4.4,-15],[-12.2,-15.7],[-11.8,-26],[-18.8,-25.8],[-17.1,-4.7],[-20.1,-1.4],[-20.1,3],[-16.6,6],[-16.4,25.5],[-10.2,25.1],[-10.5,19.2]];

// the onion domes' paintings (one repeat round the dome; the lathe's u runs round, v down from the top)
const DOMES = {
  spiralRG: (c) => c.map((x, y) => (((x + y * 0.9) % 16) < 8 ? RED : GREEN)),
  spiralYG: (c) => c.map((x, y) => (((x - y * 0.9 + 64) % 16) < 7 ? GOLD : scale(GREEN, 1.1))),
  chevron: (c) => c.map((x, y) => ((Math.floor((y + Math.abs((x % 8) - 4) * 1.6) / 4) % 2) ? BLUE : DWHITE)),
  studs: (c) => c.map((x, y) => { const u = (x % 8) - 4, v = (y % 8) - 4; return Math.abs(u) + Math.abs(v) < 3 ? GOLD : (Math.abs(u) + Math.abs(v) < 4 ? scale(GREEN, 0.7) : GREEN); }),
  ribsRW: (c) => c.map((x) => (x % 8 < 3 ? DWHITE : RED)),
  diamondsRY: (c) => c.map((x, y) => { const u = (x % 8) - 4, v = (y % 6) - 3; return Math.abs(u) / 4 + Math.abs(v) / 3 < 0.8 ? RED : GOLD; }),
  gold: (c) => c.map((x, y) => scale(GOLD, 0.9 + 0.15 * Math.sin(x * 0.8))),
  green: (c) => c.map((x) => scale(GREEN, x % 8 < 2 ? 0.8 : 1.05)),
};

export function build(M) {
  // ---- textures
  for (const [k, f] of Object.entries(DOMES)) M.tex(`dome_${k}`, () => { const c = new Canvas(32, 32, WHITE); f(c); c.fmt = 'ci4'; return c; });
  M.tex('brick', () => {
    // red brick with white stone trim: pilasters at the octagon's edges, a cornice of small arches, a window
    const c = new Canvas(32, 64, BRICK);
    c.map((x, y, col) => (y % 3 === 0 ? scale(col, 0.88) : ((x + (Math.floor(y / 3) % 2) * 3) % 6 === 0 ? scale(col, 0.92) : col)));
    c.rect(0, 0, 3, 64, WHITE).rect(29, 0, 3, 64, WHITE);
    c.rect(0, 0, 32, 4, WHITE); for (let k = 0; k < 4; k++) c.arch(3 + k * 7, 9 + k * 7, 9, 5, WHITE);
    c.arch(11, 21, 40, 22, WHITE); c.arch(13, 19, 39, 24, hex('#2b2522'));
    c.rect(0, 46, 32, 2, WHITE).rect(0, 60, 32, 4, WHITE);
    for (let k = 0; k < 5; k++) c.poly([[2 + k * 6.5, 54], [5 + k * 6.5, 50], [8 + k * 6.5, 54]], WHITE);
    c.fmt = 'ci4'; return c;
  });
  M.tex('gallery', () => {
    // the platform's arcaded gallery: white arches on red, painted flowers in the spandrels, the base
    const c = new Canvas(32, 32, BRICK);
    for (let k = 0; k < 2; k++) { c.arch(2 + k * 16, 14 + k * 16, 24, 10, WHITE); c.arch(4 + k * 16, 12 + k * 16, 24, 11, hex('#3a2a22')); c.ellipse(16 * k + 1, 6, 1.6, 1.6, hex('#e4b84a')); }
    c.rect(0, 0, 32, 3, WHITE).rect(0, 24, 32, 8, scale(BRICK, 0.85)).rect(0, 24, 32, 1, WHITE);
    c.fmt = 'ci4'; return c;
  });
  M.tex('tent', () => {
    // the tent roof: green-glazed tiles with white ribs and a diaper of small gold stars
    const c = new Canvas(16, 32, TENT);
    c.rect(0, 0, 2, 32, WHITE); for (let y = 4; y < 32; y += 8) for (let x = 6; x < 16; x += 6) c.rect(x, y, 2, 2, GOLD);
    c.map((x, y, col) => (y % 4 === 0 ? scale(col, 0.85) : col));
    c.fmt = 'ci4'; return c;
  });
  const dome = Object.fromEntries(Object.keys(DOMES).map((k) => [k, M.mat(`dome_${k}`, { tex: `dome_${k}`, texM: [4, 4] })]));
  const brick = M.mat('brick', { tex: 'brick', texM: [1, 14], cmt: 2 });
  const gallery = M.mat('gallery', { tex: 'gallery', texM: [6, YP] });
  const tent = M.mat('tent', { tex: 'tent', texM: [1, 4] });
  const white = M.mat('white', { color: WHITE });
  const red = M.mat('red', { color: BRICK });
  const gold = M.mat('gold', { color: GOLD });

  // an onion dome of radius r on a neck at y (the bulb widens, then pinches to a point); cross on top
  const onion = (mat, r, y, h = r * 1.9, cross = 1) => {
    const segs = M.near ? 12 : M.mid ? 8 : 6;
    const prof = M.near ? [[r * 0.6, y], [r * 0.95, y + h * 0.18], [r * 1.0, y + h * 0.32], [r * 0.85, y + h * 0.52], [r * 0.42, y + h * 0.74], [r * 0.12, y + h * 0.9], [0.05, y + h]]
      : M.mid ? [[r * 0.6, y], [r * 1.0, y + h * 0.28], [r * 0.7, y + h * 0.6], [r * 0.15, y + h * 0.88], [0.05, y + h]] : [[r * 0.7, y], [r * 0.95, y + h * 0.35], [0.05, y + h]];
    lathe(M, mat, prof, { segs, uvU: 4 * Math.max(2, Math.round(r * 1.5)) });
    if (!M.far) { prism(M, gold, 4, 0.12, y + h, y + h + 1.4 * cross, { a0: 45 }); box(M, gold, -0.6 * cross, y + h + 0.8 * cross, -0.06, 0.6 * cross, y + h + 0.95 * cross, 0.06); orb(M, gold, 0.18 * cross, y + h + 0.1, { segs: 4 }); }
  };
  // a ring of kokoshnik gables (pointed ogee arches) round an octagon of radius r at height y
  const kokoshniki = (r, y, s, n = 8, rows = 2) => {
    if (M.far) return;
    for (let row = 0; row < (M.near ? rows : 1); row++) around(n, (a) => M.with(() => {
      M.rotateY(a + row * (180 / n)); M.translate(r * Math.cos(Math.PI / n) - row * 0.8, 0, 0); M.rotateY(90);
      const w = s * (1 - row * 0.2), yy = y + row * s * 1.1;
      M.tri(white, { p: [-w, yy, 0.05] }, { p: [w, yy, 0.05] }, { p: [0, yy + w * 1.5, 0.05] });
      M.tri(red, { p: [-w * 0.7, yy + 0.1, 0.1] }, { p: [w * 0.7, yy + 0.1, 0.1] }, { p: [0, yy + w * 1.1, 0.1] });
      if (M.near) { M.quad(white, [-w, yy, -0.5], [-w, yy, 0.05], [0, yy + w * 1.5, 0.05], [0, yy + w * 1.5, -0.5]); M.quad(white, [w, yy, 0.05], [w, yy, -0.5], [0, yy + w * 1.5, -0.5], [0, yy + w * 1.5, 0.05]); }
    }));
  };
  // a chapel: an octagonal tower (brick) from the platform, a white cornice, kokoshniki, a drum, the onion
  const chapel = (x, z, { r, top, drumR, drumTop, domeR, domeMat, rows = 2 }) => M.with(() => {
    M.translate(x, 0, z);
    prism(M, brick, M.far ? 6 : 8, r, YP, top, { a0: 22.5, uvU: 8 });
    if (M.near) band(M, white, ngon(8, r, 22.5), top - 0.5, top, 0.3, { slope: true, under: false });
    kokoshniki(r - 0.2, top, r * 0.32, 8, rows);
    prism(M, brick, M.far ? 6 : 8, drumR, top, drumTop, { a0: 22.5, uvU: 8, top: M.far ? null : red });
    if (M.near) band(M, white, ngon(8, drumR, 22.5), drumTop - 0.4, drumTop, 0.25, { under: false });
    onion(domeMat, domeR, drumTop);
    M.colPrism(ngon(8, r, 22.5), YP, top, { topKind: 'roof' });
    M.colPrism(ngon(8, drumR, 22.5), top, drumTop, { topKind: 'roof' });
  });

  // ---- the platform with its arcaded gallery and the stairs (west and south)
  {
    const P = [[-17.5, -14], [-11.5, -19], [11.5, -19], [17.5, -14], [17.5, 14], [11.5, 19], [-11.5, 19], [-17.5, 14]];
    let u = 0;
    for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); M.quad(gallery, [b[0], -1, b[1]], [a[0], -1, a[1]], [a[0], YP, a[1]], [b[0], YP, b[1]], { uv: [[u + l, YP + 1], [u, YP + 1], [u, 0], [u + l, 0]] }); u += l; }
    // (rings run clockwise here: the quads above face out)
    const R = P.map(([x, z]) => [x, z]).reverse();
    if (!M.far) band(M, white, R, YP - 0.3, YP + 0.6, 0.25, { under: false });
    M.with(() => { const yy = YP; const pts = R; const { triangulate } = { triangulate: null }; void triangulate; void pts; void yy; });
    for (let i = 1; i + 1 < P.length; i++) M.tri(red, { p: [P[0][0], YP, P[0][1]] }, { p: [P[i + 1][0], YP, P[i + 1][1]] }, { p: [P[i][0], YP, P[i][1]] });
    M.colPrism(R, -1, YP, { topKind: 'floor' });
    // stairs: a covered flight up the west side (a ramp in collision)
    box(M, red, -24, -1, -3.5, -17.5, 0.6, 3.5, { skip: { bottom: true } });
    M.quad(white, [-24, 0.6, -3.5], [-24, 0.6, 3.5], [-17.5, YP, 3.5], [-17.5, YP, -3.5], { flip: true });
    M.colQuad('stair', [-24, 0.6, -3.5], [-24, 0.6, 3.5], [-17.5, YP, 3.5], [-17.5, YP, -3.5]);
  }

  // ---- the central church: the base octagon, kokoshnik tiers, the drum, the tent, the lantern and the onion
  prism(M, brick, 8, 6.9, YP, 22, { a0: 22.5, uvU: 8 });
  band(M, white, ngon(8, 6.9, 22.5), 21.5, 22.3, 0.35, { slope: true, under: false });
  prism(M, brick, 8, 6.4, 22, 29.5, { a0: 22.5, uvU: 8 });
  kokoshniki(6.2, 29.5, 1.9, 8, 3);
  prism(M, brick, 8, 4.6, 29.5, 40.2, { a0: 22.5, uvU: 8 });
  if (!M.far) band(M, white, ngon(8, 4.6, 22.5), 39.6, 40.4, 0.4, { slope: true, under: false });
  prism(M, tent, 8, 4.6, 40.4, 54.6, { r1: 1.0, a0: 22.5, uvU: 8 });
  prism(M, gold, 8, 1.0, 52.6, 55.8, { a0: 22.5 });
  onion(dome.gold, 1.8, 55.8, 3.8, 2.2);
  M.colPrism(ngon(8, 6.9, 22.5), YP, 29.5, { topKind: 'roof' });
  M.colPrism(ngon(8, 4.6, 22.5), 29.5, 40.4, { topKind: 'roof' });

  // ---- the eight chapels: four big axial ones, four smaller diagonal ones; every dome different
  chapel(-15, 0.5, { r: 4.6, top: 20, drumR: 2.9, drumTop: 28.5, domeR: 4.1, domeMat: dome.spiralRG });
  chapel(14, 0, { r: 4.4, top: 19.5, drumR: 2.8, drumTop: 27.8, domeR: 3.9, domeMat: dome.studs });
  chapel(0, -13.5, { r: 4.4, top: 19.5, drumR: 2.8, drumTop: 27.8, domeR: 3.9, domeMat: dome.chevron });
  chapel(0, 14, { r: 4.4, top: 19.5, drumR: 2.8, drumTop: 27.8, domeR: 3.9, domeMat: dome.spiralYG });
  chapel(-8.6, -7.2, { r: 3.1, top: 17, drumR: 2.2, drumTop: 22.5, domeR: 2.9, domeMat: dome.diamondsRY, rows: 1 });
  chapel(8.4, -7.4, { r: 3.1, top: 17, drumR: 2.2, drumTop: 22.5, domeR: 2.9, domeMat: dome.ribsRW, rows: 1 });
  chapel(-8.2, 7.8, { r: 3.1, top: 17, drumR: 2.2, drumTop: 22.5, domeR: 2.9, domeMat: dome.spiralYG, rows: 1 });
  chapel(8.8, 7.8, { r: 3.1, top: 17, drumR: 2.2, drumTop: 22.5, domeR: 2.9, domeMat: dome.studs, rows: 1 });
  // the small St Basil chapel at the north-east corner (green dome)
  M.with(() => { M.translate(-13.8, 0, 14.4); box(M, brick, -2.2, -1, -2.2, 2.2, 12, 2.2, { skip: { bottom: true }, top: red }); prism(M, brick, 8, 1.4, 12, 15, { a0: 22.5 }); onion(dome.green, 1.6, 15); M.colBox(-2.2, -1, -2.2, 2.2, 12, 2.2, { topKind: 'roof' }); });

  // ---- the bell tower (south-east): a square base, the open octagonal belfry, the tent roof, a small onion
  M.with(() => {
    M.translate(23, 0, 15);
    box(M, brick, -4, -1, -4, 4, 12, 4, { skip: { bottom: true } });
    band(M, white, rect(-4, -4, 4, 4), 11.6, 12.4, 0.3, { under: false });
    prism(M, brick, 8, 3.6, 12, 17, { a0: 22.5, uvU: 8 });
    prism(M, M.far ? brick : gallery, 8, 3.4, 17, 22, { a0: 22.5, uvU: 12 });
    band(M, white, ngon(8, 3.5, 22.5), 21.6, 22.4, 0.35, { slope: true, under: false });
    prism(M, tent, 8, 3.2, 22.4, 31, { r1: 0.7, a0: 22.5, uvU: 8 });
    onion(dome.green, 1.0, 31, 2.0, 1.2);
    M.colBox(-4, -1, -4, 4, 12, 4, { topKind: 'floor' });
    M.colPrism(ngon(8, 3.6, 22.5), 12, 22.4, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(OSM);
  M.solid(OSM);
  M.proxy(rect(-17.5, -19, 17.5, 19), 22);
  M.proxy(rect(19, 11, 27, 19), 22);
  M.spot('view', [-70, 1.7, -40]);
  M.spot('star', [-12, YP + 0.1, -12]);
  void spire; void cylinder; void mix;
}
