// Taj Mahal, Agra (1632-1653, Ustad Ahmad Lahauri): the white Makrana-marble mausoleum on its 95 m square plinth
// (6.7 m). A chamfered 55 m cube; on each face a great pishtaq (iwan frame, 35.5 m) with a pointed arch recess,
// framed in black calligraphy, flanked by two storeys of arched niches, the chamfers the same; slender guldasta
// pinnacles at the edges. On the roof the onion dome (drum 31-40.6 m, dome to 62 m, lotus crown, gilt finial with
// crescent to 73 m) and four chhatris; four detached minarets (41.6 m) on the plinth corners, each with two
// balconies, a top gallery and a chhatri. Front (the garden side, south) faces +z: bearing 0.
// Layout from OSM (way 375257537: the plinth with the minaret bases; building:parts for the dome / drum).
import { box, prism, lathe, rect, ngon, around, archWall, polyFill, stairs, extrude } from '../lib/shapes.mjs';
import { latheFn, onionFn, finial, chhatri } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'taj_mahal', name: 'Taj Mahal', wikidata: 'Q9141',
  lat: 27.175009, lon: 78.042099, bearing: 0, heightM: 73,
  osm: ['way/375257537', 'way/695684926'], refRadius: 150,
  lodM: { near: 60, mid: 150, far: 320 },
  budget: { near: 5000, mid: 2200, far: 1000 }, // (tier 1 hero: the dome, four chhatris, four minarets, 24 niches)
  fit: { maxShiftM: 5, maxTurnDeg: 3 },
};

const MARBLE = hex('#f1ece2'), SHADE = hex('#d9d0c2'), INLAY = hex('#2a2522'), GOLD = hex('#c9a24a');
const RECESS = hex('#ddd5c7'), DARK = hex('#4a4038');
// white Makrana marble scatters light and is lit again by the white terrace and courtyard: every marble material
// takes the level's light x LUM (lmplace.js), so the sunlit side reads white, the shade a soft blue-grey
const LUM = 1.3, FRAME = mix(MARBLE, INLAY, 0.6), JASPER = hex('#a8483a'), JADE = hex('#55806a');
const OSM = [[50.8,-45.4],[50.8,-49.8],[48.4,-52.3],[43.9,-52.2],[40.7,-49.3],[-43,-48.7],[-46,-52.2],[-51.1,-52.2],[-53.4,-49.1],[-53.3,-44.8],[-47.2,-40.9],[-47.4,43.1],[-51.5,44.1],[-53.4,48.5],[-50.8,52.3],[-45.9,52.3],[-43.5,49],[-8.3,48.8],[-8.3,51.9],[10.4,51.7],[10.4,48.6],[42.6,48.4],[47.4,50.8],[51.4,49.2],[51.7,44.8],[48.2,41.2],[47.2,-42.8]]; // (OSM way 375257537)
const PH = 6.7, PL = 47.4;            // plinth top, half size
const S = 27.6, C = 8.6;              // mausoleum half size, chamfer cut (chamfer faces 12.2 m)
const ROOF = 31.2, PAR = 32.2;        // roof, parapet top
const PW = 9.6, PT = 35.5, PF = 0.8;  // pishtaq half width, top, projection
const MIN = 47.4;                     // minaret centres (+-x, +-z)

export function build(M) {
  // ---------------------------------------------------------------- textures (all our own procedural painting)
  const veins = (c, seed, amt = 0.05) => c.grain(amt, 3, seed).map((x, y, col) => { const v = Math.sin((x * 0.35 + y * 0.9 + Math.sin(y * 0.21 + seed) * 3)) > 0.985 ? 0.93 : 1; return scale(col, v); });
  M.tex('marble', () => { const c = new Canvas(32, 32, MARBLE); veins(c, 3); c.fmt = 'ci4'; return c; });
  // one cell of the flanking bays / chamfers: a pointed niche (recess lit grey) inside a rectangular black-inlay frame,
  // floral spandrels; the mid / far tiers use it as a flat picture, the near tier cuts the niche as geometry
  const cell = (deep) => () => {
    const c = new Canvas(32, 32, MARBLE);
    c.rect(1, 1, 30, 30, scale(MARBLE, 0.97));
    c.shape((x, y) => (x >= 2 && x < 30 && y >= 2 && y < 31) && !(x >= 3 && x < 29 && y >= 3 && y < 31), FRAME);
    if (deep) {
      c.arch(7, 25, 31, 15, RECESS, true);
      c.arch(9, 23, 31, 17, scale(RECESS, 0.86), true);
      c.arch(12, 20, 31, 22, scale(DARK, 1.3), true);
    }
    // the spandrels' floral inlay dots
    // (pietra dura: a jasper flower on jade leaves in each spandrel, a thin inlaid scroll under the frame's top)
    for (const x of [5, 27]) { c.ellipse(x - 1.2, 6.6, 0.9, 0.55, JADE); c.ellipse(x + 1.2, 6.6, 0.9, 0.55, JADE); c.ellipse(x, 6, 0.8, 0.8, JASPER); }
    c.rect(4, 3, 24, 0.6, mix(MARBLE, hex('#8a7a6a'), 0.6));
    c.fmt = 'ci4'; return c;
  };
  M.tex('cell', cell(true));
  M.tex('cellflat', cell(false));
  // the pishtaq: the panel around the great arch (19.2 x 28.8 m), the rectangular calligraphy frame and the spandrels
  const pishtaqTex = (far) => () => {
    const c = new Canvas(64, 64, MARBLE);
    const ax0 = 32 - 20, ax1 = 32 + 20; // the arch opening 12 m of 19.2 -> 40 px
    const band = (x0, y0, x1, y1) => {
      c.rect(x0, y0, x1 - x0, y1 - y0, scale(MARBLE, 1.02));
      // calligraphy: short black strokes in a row (or a column)
      const r = rng(5);
      if (x1 - x0 > y1 - y0) for (let x = x0 + 0.5; x < x1 - 0.5; x += 1.1) c.rect(x, y0 + 0.4 + r() * 0.5, 0.6, (y1 - y0) * (0.4 + r() * 0.4), INLAY);
      else for (let y = y0 + 0.5; y < y1 - 0.5; y += 1.1) c.rect(x0 + 0.4 + r() * 0.5, y, (x1 - x0) * (0.4 + r() * 0.4), 0.6, INLAY);
    };
    // outer edge mouldings
    c.rect(0, 0, 2, 64, SHADE).rect(62, 0, 2, 64, SHADE).rect(0, 0, 64, 2, SHADE);
    band(ax0 - 6, 4, ax1 + 6, 8); band(ax0 - 6, 4, ax0 - 3, 64); band(ax1 + 3, 4, ax1 + 6, 64);
    c.shape((x, y) => (x > ax0 - 7 && x < ax1 + 7 && y > 3 && y < 64) && !(x > ax0 - 6.5 && x < ax1 + 6.5 && y > 3.5), INLAY);
    // spandrels with floral arabesques
    for (const [x, s] of [[ax0 + 2, 1], [ax1 - 2, -1]]) {
      for (let k = 0; k < 5; k++) c.ellipse(x + s * (k * 1.3 - 1), 11 + k * 2.4, 1.1, 0.8, k % 2 ? JADE : mix(MARBLE, hex('#8c6f58'), 0.7));
      c.ellipse(x + s * 3, 12, 1.4, 1.4, mix(MARBLE, hex('#7d5a3c'), 0.6)); c.ellipse(x + s * 3, 12, 0.6, 0.6, JASPER);
    }
    // the arch's own carved border (white on the edge of the opening)
    c.shape(c.archShape(ax0 - 1.5, ax1 + 1.5, 64, 34, true), SHADE);
    c.shape(c.archShape(ax0, ax1, 64, 34, true), far ? hex('#8d8476') : RECESS);
    if (far) { c.arch(ax0 + 9, ax1 - 9, 64, 50, hex('#3a3229'), true); c.rect(ax0 + 8, 40, 24, 6, hex('#6d655a')); }
    c.fmt = 'ci4'; return c;
  };
  M.tex('pishtaq', pishtaqTex(false));
  M.tex('pishtaqF', pishtaqTex(true));
  // the iwan's back wall: the great door below, a jali window above, the muqarnas-like hood
  M.tex('iwanback', () => {
    const c = new Canvas(32, 64, RECESS);
    c.ashlar(8, 32, 0.95, { seed: 2, vary: 0.02 });
    c.arch(9, 23, 63, 46, hex('#2b2620'), true); c.arch(10, 22, 63, 47, hex('#3b3229'), true);
    c.rect(7, 43, 18, 1, INLAY).rect(7, 43, 1, 21, INLAY).rect(24, 43, 1, 21, INLAY);
    // the jali window: a lattice in a pointed arch
    const win = c.archShape(9, 23, 38, 26, true);
    c.shape(win, (x, y) => (((x | 0) + (y | 0)) % 2 ? hex('#5a5048') : hex('#b9ad9a')));
    c.rect(7, 22, 18, 1, INLAY);
    // the hood: radiating lines (a half-dome of muqarnas) at the top
    for (let k = 0; k < 9; k++) c.line(16, 20, 16 + Math.cos(Math.PI * (k / 8)) * 15, 20 - Math.sin(Math.PI * (k / 8)) * 18, 0.7, scale(RECESS, 0.8));
    c.fmt = 'ci4'; return c;
  });
  // the plinth's face: a blind arcade (one bay 3.3 m x 8.2 m incl. 1.5 m below ground)
  M.tex('plinth', () => {
    const c = new Canvas(16, 32, MARBLE);
    c.rect(0, 26, 16, 6, SHADE).rect(0, 25, 16, 1, scale(SHADE, 0.85));
    c.arch(2, 14, 25, 9, scale(MARBLE, 0.86), true); c.arch(3, 13, 25, 10, scale(MARBLE, 0.8), true);
    c.rect(0, 0, 16, 2, SHADE).rect(0, 2, 16, 0.6, FRAME);
    c.rect(0, 2, 1, 23, scale(MARBLE, 0.93));
    c.fmt = 'ci4'; return c;
  });
  // the terrace paving: white marble with a black-inlay star-and-cross pattern (2.4 m repeat)
  M.tex('terrace', () => {
    const c = new Canvas(32, 32, scale(MARBLE, 0.98));
    c.shape((x, y) => { const u = Math.abs(((x + 16) % 32) - 16), v = Math.abs(((y + 16) % 32) - 16); return Math.abs(u + v - 12) < 0.55 || (u < 0.5 && v > 12) || (v < 0.5 && u > 12); }, mix(MARBLE, INLAY, 0.35));
    c.grain(0.02, 2, 4); c.fmt = 'ci4'; return c;
  });
  // the minaret shaft: marble blocks outlined in black inlay (1.2 m courses)
  M.tex('minaret', () => {
    const c = new Canvas(16, 32, MARBLE);
    c.map((x, y, col) => (y % 16 === 0 || (x % 8 === 0 && ((y / 16) | 0) % 2 === 0) || (x % 8 === 4 && ((y / 16) | 0) % 2 === 1) ? mix(col, INLAY, 0.55) : col));
    veins(c, 9, 0.03); c.fmt = 'ci4'; return c;
  });
  // the drum: a blind arcade band under a cornice
  M.tex('drum', () => {
    const c = new Canvas(32, 32, MARBLE);
    c.arch(3, 13, 28, 12, scale(MARBLE, 0.86), true); c.arch(19, 29, 28, 12, scale(MARBLE, 0.86), true);
    c.rect(0, 0, 32, 3, SHADE).rect(0, 3, 32, 0.6, FRAME).rect(0, 29, 32, 3, SHADE);
    veins(c, 5, 0.03); c.fmt = 'ci4'; return c;
  });
  // the chhatri / minaret kiosk arcade (cut-out: an open pavilion of pointed arches on slender columns)
  M.tex('arcade', () => {
    const c = new Canvas(32, 32, MARBLE);
    c.cut((x, y) => { const k = x % 16; return y > 9 && y < 30 && k > 2.5 && k < 13.5 && c.archShape(2.5, 13.5, 30, 15, true)(k, y); });
    c.rect(0, 30, 32, 2, SHADE); c.rect(0, 0, 32, 2, SHADE);
    c.fmt = 'ci4'; return c;
  });

  const marble = M.mat('marble', { tex: 'marble', texM: [6, 6], lum: LUM });
  const plain = M.mat('plain', { color: MARBLE, lum: LUM });
  const shade = M.mat('shade', { color: SHADE, lum: LUM });
  const cellN = M.mat('cellN', { tex: 'cellflat', texM: [9.4, 12.25], cms: 2, cmt: 2, lum: LUM });
  const cellNC = M.mat('cellNC', { tex: 'cellflat', texM: [12.2, 12.25], cms: 2, cmt: 2, lum: LUM });
  const cellF = M.mat('cellF', { tex: 'cell', texM: [9.4, 12.25], cmt: 0, lum: LUM });
  const cellFC = M.mat('cellFC', { tex: 'cell', texM: [12.2, 12.25], cmt: 0, lum: LUM });
  const pish = M.mat('pishtaq', { tex: 'pishtaq', texM: [2 * PW, PT - PH], cms: 2, cmt: 2, lum: LUM });
  const pishF = M.mat('pishtaqF', { tex: 'pishtaqF', texM: [2 * PW, PT - PH], cms: 2, cmt: 2, lum: LUM });
  const iwanB = M.mat('iwanback', { tex: 'iwanback', texM: [12, PT - PH - 5.8], cms: 2, cmt: 2, lum: LUM });
  const recess = M.mat('recess', { color: RECESS, lum: LUM });
  const plinthM = M.mat('plinth', { tex: 'plinth', texM: [3.3, 8.2], cmt: 2, lum: LUM });
  const terrace = M.mat('terrace', { tex: 'terrace', texM: [2.4, 2.4], lum: LUM });
  const minM = M.mat('minaret', { tex: 'minaret', texM: [2.4, 2.4], lum: LUM });
  const drumM = M.mat('drum', { tex: 'drum', texM: [5, 8.4], cmt: 2, lum: LUM });
  const arcade = M.mat('arcade', { tex: 'arcade', texM: [4, 4.6], layer: 'alpha', cull: false, cmt: 2, lum: LUM });
  const arcadeS = M.mat('arcadeS', { tex: 'arcade', texM: [4, 3.2], layer: 'alpha', cull: false, cmt: 2, lum: LUM });
  const gold = M.mat('gold', { color: GOLD });
  const domeM = M.mat('dome', { color: hex('#f4efe6'), lum: LUM });

  // ---------------------------------------------------------------- the plinth (walkable terrace) and its corners
  for (let q = 0; q < 4; q++) M.with(() => {
    M.rotateY(q * 90);
    M.quad(plinthM, [-PL, -1.5, PL], [PL, -1.5, PL], [PL, PH, PL], [-PL, PH, PL], { uv: [[0, 8.2], [2 * PL, 8.2], [2 * PL, 0], [0, 0]] });
    // the octagonal corner tower under each minaret (the plinth's corner bastion)
    M.with(() => { M.translate(MIN, 0, MIN); prism(M, plinthM, 8, 4.6, -1.5, PH, { a0: 22.5, uvU: 26.4, top: terrace }); });
  });
  polyFill(M, terrace, rect(-PL, -PL, PL, PL), PH);
  M.colBox(-PL, -2, -PL, PL, PH, PL, { topKind: 'floor' });
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.colPrism(ngon(8, 4.6, 22.5, sx * MIN, sz * MIN), -2, PH, { topKind: 'floor' });
  // a stair down to the garden at the south centre (the real stairs run inside the plinth: Mario gets a flight)
  M.with(() => {
    M.rotateY(180);
    if (M.near) stairs(M, marble, 0, -(PL + 13), 9, 13, 0, PH, { sides: null });
    else M.quad(marble, [-4.5, 0, -(PL + 13)], [-4.5, PH, -PL], [4.5, PH, -PL], [4.5, 0, -(PL + 13)]);
    // (the flight runs up towards the plinth: built along +z from z = -(PL+13) in the turned frame)
  });
  // the flight's sloped marble cheeks (parapets)
  for (const s of [-1, 1]) M.with(() => {
    M.translate(s * 5.1, 0, PL);
    const P = (x, y, z) => [x, y, z], L = 13.3;
    for (const x of [-0.6, 0.6]) {
      const o = [P(x, -1.5, 0), P(x, -1.5, L), P(x, 0.9, L), P(x, PH + 0.9, 0)];
      if (x > 0) M.quad(plain, o[0], o[1], o[2], o[3], { flip: true }); else M.quad(plain, o[0], o[1], o[2], o[3]);
    }
    M.quad(shade, P(-0.6, PH + 0.9, 0), P(-0.6, 0.9, L), P(0.6, 0.9, L), P(0.6, PH + 0.9, 0));
    M.quad(plain, P(-0.6, -1.5, L), P(0.6, -1.5, L), P(0.6, 0.9, L), P(-0.6, 0.9, L));
  });

  // ---------------------------------------------------------------- the mausoleum: walls, niches, pishtaqs
  // a slender pinnacle (guldasta): a shaft to y1, a little onion, a gilt spike
  const guldasta = (y0, y1, r, tip = true) => {
    prism(M, plain, M.near ? 6 : 4, r, y0, y1, { r1: r * 0.8, a0: M.near ? 0 : 45 });
    if (M.near) { latheFn(M, plain, onionFn(r * 0.85, r * 1.1, y1, 1.8, { rTop: 0.05 }), 2, { segs: 6 });  }
    else prism(M, plain, 4, r * 1.05, y1, y1 + 2.2, { r1: 0.02, a0: 45 });
  };
  const bayNear = (x0, x1, mat) => {
    // one bay of two stacked niches as real recesses (archWall), the niche backs, at z = 0 facing +z
    const w = x1 - x0, cx = (x0 + x1) / 2, nw = Math.min(5.6, w * 0.6);
    const lo = [PH, PH + 12.25], hi = [PH + 12.25, ROOF];
    for (const [y0, y1] of [lo, hi]) M.with(() => {
      M.translate(x0, 0, 0);
      const h = { x: w / 2, w: nw, y: y0 + 1.1, h: (y1 - y0) * 0.44, rise: nw * 0.62, pointed: true };
      archWall(M, mat, 0, w, y0, y1, 1.3, [h], { soffit: recess, segs: 4, back: false, sides: false });
      M.quad(recess, [w / 2 - nw / 2, h.y, -1.3], [w / 2 + nw / 2, h.y, -1.3], [w / 2 + nw / 2, h.y + h.h + h.rise, -1.3], [w / 2 - nw / 2, h.y + h.h + h.rise, -1.3], { c: scale(RECESS, 0.9) });
    });
    void cx;
  };
  const bayFlat = (x0, x1, mat) => {
    const w = x1 - x0;
    for (const [y0, y1] of [[PH, PH + 12.25], [PH + 12.25, ROOF]]) M.quad(mat, [x0, y0, 0], [x1, y0, 0], [x1, y1, 0], [x0, y1, 0], { uv: [[0, y1 - y0], [w, y1 - y0], [w, 0], [0, 0]] });
  };
  const bay = (x0, x1, chamfer) => (M.near ? bayNear(x0, x1, chamfer ? cellNC : cellN) : bayFlat(x0, x1, chamfer ? cellFC : cellF));
  const corners = [];
  for (let q = 0; q < 4; q++) M.with(() => {
    M.rotateY(q * 90);
    // ---- the face at z = S: flanking bays x in [PW, S - C] (and mirrored)
    for (const sx of [1, -1]) M.with(() => {
      if (sx < 0) M.mirrorX();
      M.translate(0, 0, S);
      bay(PW, S - C, false);
      // the dado band at the foot and the parapet above
      M.quad(plain, [PW, ROOF, 0], [S - C, ROOF, 0], [S - C, PAR, 0], [PW, PAR, 0]);
    });
    // ---- the chamfer from (S - C, S) to (S, S - C)
    M.with(() => {
      M.translate(S - C / 2, 0, S - C / 2); M.rotateY(-45);
      const L = C * Math.SQRT2;
      bay(-L / 2, L / 2, true);
      M.quad(plain, [-L / 2, ROOF, 0], [L / 2, ROOF, 0], [L / 2, PAR, 0], [-L / 2, PAR, 0]);
      // the guldasta pinnacles on the chamfer's edges (one per corner, the other comes from the next face)
      if (M.near) for (const e of [1, -1]) M.with(() => { M.translate((e * L) / 2, 0, 0); prism(M, plain, 6, 0.7, PH, PAR + 2.6, { r1: 0.55 }); prism(M, plain, 6, 0.62, PAR + 2.6, PAR + 4.4, { r1: 0.02 }); });
    });
    // ---- the pishtaq: the great arch recess (near / mid: a real recess; far: the picture)
    M.with(() => {
      M.translate(0, 0, S + PF);
      const archH = { x: PW, w: 12, y: PH, h: 14.6, rise: 8.4, pointed: true };
      if (!M.far) {
        M.with(() => {
          M.translate(-PW, 0, 0);
          archWall(M, pish, 0, 2 * PW, PH, PT, 6.8, [archH], { soffit: recess, segs: M.seg(12, 6), back: false, sides: false });
          // the recess's back wall (the door and the jali window), its floor
          M.quad(iwanB, [PW - 6, PH, -6.8], [PW + 6, PH, -6.8], [PW + 6, PH + 23, -6.8], [PW - 6, PH + 23, -6.8], { uv: [[0, 23], [12, 23], [12, 0], [0, 0]] });
        });
      } else {
        // (the picture in four strips: vertices inside the face for the light and the AO)
        for (let k = 0; k < 4; k++) { const ya = PH + ((PT - PH) * k) / 4, yb = PH + ((PT - PH) * (k + 1)) / 4; M.quad(pishF, [-PW, ya, 0], [PW, ya, 0], [PW, yb, 0], [-PW, yb, 0], { uv: [[0, PT - ya], [2 * PW, PT - ya], [2 * PW, PT - yb], [0, PT - yb]] }); }
      }
      // the frame's sides (projection), its top, its back above the roof
      for (const sx of [-1, 1]) M.with(() => { if (sx < 0) M.mirrorX(); M.quad(plain, [PW, PH, 0], [PW, PH, -PF], [PW, ROOF, -PF], [PW, ROOF, 0]); M.quad(plain, [PW, ROOF, 0], [PW, ROOF, -PF - 1.2], [PW, PT, -PF - 1.2], [PW, PT, 0]); });
      M.quad(plain, [-PW, PT, 0], [PW, PT, 0], [PW, PT, -PF - 1.2], [-PW, PT, -PF - 1.2]);
      M.quad(plain, [PW, ROOF, -PF - 1.2], [-PW, ROOF, -PF - 1.2], [-PW, PT, -PF - 1.2], [PW, PT, -PF - 1.2]);
      // the corner turrets (engaged slender shafts) rising above the frame with little domes
      for (const sx of [-1, 1]) M.with(() => {
        M.translate(sx * PW, 0, 0);
        if (M.far) prism(M, plain, 4, 0.8, PT - 2, PT + 3.5, { r1: 0.1, a0: 45 });
        else guldasta(PH, PT + 2.2, 0.75);
      });
    });
    corners.push([S - C, S], [S, S - C]);
  });
  // the roof inside the parapet, the parapet's inner face
  const octo = [[-S + C, S], [S - C, S], [S, S - C], [S, -S + C], [S - C, -S], [-S + C, -S], [-S, -S + C], [-S, S - C]];
  polyFill(M, marble, octo, ROOF);
  if (!M.far) for (let i = 0; i < 8; i++) {
    const a = octo[i], b = octo[(i + 1) % 8];
    const k = 0.5, ai = [a[0] * (1 - k / S), a[1] * (1 - k / S)], bi = [b[0] * (1 - k / S), b[1] * (1 - k / S)];
    M.quad(plain, [bi[0], ROOF, bi[1]], [ai[0], ROOF, ai[1]], [ai[0], PAR, ai[1]], [bi[0], PAR, bi[1]]);
    M.quad(shade, [a[0], PAR, a[1]], [b[0], PAR, b[1]], [bi[0], PAR, bi[1]], [ai[0], PAR, ai[1]]);
  }
  // collision: the octagon with the four iwan recesses cut in (12 m wide, 6 m deep), the roof
  const colRing = [];
  for (let q = 0; q < 4; q++) {
    const R = (x, z) => { const a = (-q * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a); return [x * c - z * s, x * s + z * c]; };
    colRing.push(R(-S + C, S), R(-6, S), R(-6, S - 6), R(6, S - 6), R(6, S), R(S - C, S));
  }
  M.colPrism(colRing, PH - 0.5, ROOF, { topKind: 'roof' });

  // ---------------------------------------------------------------- the drum and the onion dome
  const dS = M.near ? 24 : M.mid ? 14 : 10;
  if (!M.far) lathe(M, shade, [[13.6, ROOF], [12.9, ROOF + 1.2]], { segs: dS });
  lathe(M, drumM, [[12.9, M.far ? ROOF : ROOF + 1.2], [12.9, 39.8]], { segs: dS, uvU: 81 });
  lathe(M, plain, M.near ? [[12.9, 39.8], [13.5, 40.3], [13.2, 40.9]] : [[12.9, 39.8], [13.4, 40.9]], { segs: dS });
  latheFn(M, domeM, onionFn(13.2, 15.1, 40.9, 21.3, { bulgeT: 0.27, rTop: 1.5, pow: 0.82 }), M.near ? 10 : M.mid ? 6 : 5, { segs: dS });
  // the lotus crown (petals) and the gilt finial with its crescent
  lathe(M, plain, M.far ? [[1.5, 62.2], [2.9, 62.9], [1.1, 64.0]] : [[1.5, 62.2], [3.1, 62.7], [2.6, 63.4], [1.1, 64.0]], { segs: M.near ? 10 : 6 });
  if (M.near) around(12, (a) => M.with(() => { M.rotateY(a); M.translate(2.3, 0, 0); M.rotateY(90); M.quad(plain, [-0.45, 62.3, 0.6], [0.45, 62.3, 0.6], [0, 63.6, 1.1], [0, 63.6, 1.1]); }));
  finial(M, gold, 64.0, 9.0, 1.05, { segs: M.near ? 8 : 5, crescent: true });
  M.colPrism(ngon(16, 13.6), ROOF, 40.9, { topKind: 'roof' });
  M.colPrism(ngon(12, 14.6), 40.9, 47.5, { topKind: 'roof' });
  M.colPrism(ngon(12, 12.4), 47.5, 52.5, { topKind: 'roof' });
  M.colPrism(ngon(10, 8.2), 52.5, 57, { topKind: 'roof' });

  // ---------------------------------------------------------------- the four chhatris on the roof corners
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => {
    M.translate(sx * 15.6, 0, sz * 15.6);
    chhatri(M, { stone: plain, arcade, dome: domeM, gold }, 3.9, ROOF, { arcU: 16, plinthH: 1.6, arcH: 4.6, domeH: 5.6, finialH: 2.4, segs: 9 });
    M.colPrism(ngon(8, 4.2, 22.5), ROOF, ROOF + 6.2, { topKind: 'roof' });
  });

  // ---------------------------------------------------------------- the four minarets
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => {
    M.translate(sx * MIN, 0, sz * MIN);
    const n = M.near ? 10 : 6;
    prism(M, shade, 8, 3.9, PH, PH + 1.6, { a0: 22.5, r1: 3.5, top: M.far ? null : shade });
    const top = PH + 26.2, rs = (y) => 3.05 - (0.65 * (y - PH)) / 26.2;
    const balc = M.far ? [top] : [PH + 10.0, PH + 18.4, top];
    let y = PH + 1.6;
    for (const yb of balc) {
      if (M.far) { prism(M, minM, n, rs(y), y, yb, { r1: rs(yb) }); prism(M, plain, n, rs(yb) + 1.0, yb - 0.6, yb + 0.6, { top: plain }); y = yb; continue; }
      prism(M, minM, n, rs(y), y, yb - 1.1, { r1: rs(yb - 1.1), smooth: true });
      // the corbelled balcony (muqarnas cone), the floor, the parapet
      prism(M, shade, n, rs(yb - 1.1), yb - 1.1, yb, { r1: rs(yb) + 1.0, smooth: true });
      prism(M, plain, n, rs(yb) + 1.0, yb, yb + 0.95, { smooth: true });
      y = yb;
    }
    chhatri(M, { stone: plain, arcade: arcadeS, dome: domeM, gold }, 2.25, top + 0.95, { arcU: 16, plinthH: 0.1, arcH: 3.2, domeH: 3.2, finialH: 0, segs: 7 });
    M.colPrism(ngon(8, 3.9, 22.5), PH, PH + 1.6, { topKind: 'roof' });
    M.colPrism(ngon(10, 3.0), PH + 1.6, top + 0.2, { topKind: 'roof' });
  });

  // ---------------------------------------------------------------- placement
  M.footprint(OSM);
  M.solid(rect(-PL, -PL, PL, PL + 13.3));
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.solid(ngon(8, 4.8, 22.5, sx * MIN, sz * MIN));
  M.proxy(rect(-PL, -PL, PL, PL), PH, { roofed: false });
  M.proxy(octo, ROOF);
  M.proxy(ngon(12, 14), 62);
  M.spot('star', [S - C - 1, ROOF + 0.2, S - 3]);
  M.spot('coin', [0, PH + 0.2, S + 8]);
  M.spot('view', [0, 1.7, PL + 60]);
  void mix; void extrude;
}
