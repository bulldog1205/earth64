// Petronas Towers, Kuala Lumpur (1998, César Pelli): two identical 88-storey towers (451.9 m with the pinnacles),
// their plan an eight-pointed star (two squares turned 45 degrees, the inner corners filled with round lobes: 16
// lobes, the Islamic Rub el Hizb), clad in ribbed stainless steel with horizontal sunshades over blue-grey glass.
// Six setbacks above floor 60; a crown of rings and vertical fins; the 73.5 m pinnacle with its sphere; the
// double-deck skybridge at floors 41-42 (170 m) on its inverted-V legs; a smaller round "bustle" tower (44
// floors) on the north-west side of each. Towers along the model x axis (bearing -40.4: T1 south-west, T2
// north-east), the bustles at -z. Layout from OSM (way 279944536, the tower and bustle parts with heights).
import { box, prism, lathe, rect, ngon, polyFill, extrude } from '../lib/shapes.mjs';
import { beamQuad } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'petronas_towers', name: 'Petronas Twin Towers', wikidata: 'Q83063',
  lat: 3.157896, lon: 101.711804, bearing: -40.4, heightM: 451.9,
  osm: ['way/279944536'], refRadius: 150,
  lodM: { near: 60, mid: 170, far: 420 },
  budget: { near: 5000, mid: 2100, far: 850 }, // (two towers: each one an 88-storey hero)
  aoDist: 14,
  maxEdge: { near: 60, mid: 90 },
  fit: { maxShiftM: 4, maxTurnDeg: 3 },
};

const STEEL = hex('#c8ccd0'), STEEL_D = hex('#7b8189'), GLASS = hex('#5d6e7e'), GLASS_L = hex('#9aa9b5'), PIN = hex('#d6d8da');
const TX = 54.6, TZ = -2;                      // tower centres (+-TX, TZ)
const BX = 6.5, BZ = -38.3, BR = 11.9;         // the bustles (tower centre + (-+BX, BZ)), radius
// the tiers (radius of the star points): from the OSM parts (240 / 295 / 325 / 355 / 370 m)
const TIERS = [[0, 240, 27.9], [240, 295, 26.0], [295, 325, 23.4], [325, 355, 18.6], [355, 370, 12.4]];
const OSM = [[52.1,-56],[45.1,-56.5],[39.1,-52.8],[37.3,-49.8],[36.8,-42.8],[40,-37.5],[38.6,-35.8],[40,-26.5],[38.1,-24.2],[37.8,-21.6],[31,-20.7],[32,-13.6],[28.6,-11.9],[27.5,-9.2],[29.6,-4.9],[-28.5,-5.2],[-26.3,-9.2],[-27.3,-12.1],[-31,-14],[-30.2,-20.9],[-37.5,-21.7],[-37.6,-24.3],[-40.1,-27.1],[-39.1,-36],[-40.8,-37.6],[-37.9,-42.1],[-37.3,-45.6],[-39.6,-52.2],[-45.3,-56.4],[-48.8,-56.9],[-55.5,-54.8],[-59.5,-49.1],[-60.1,-45.6],[-58.2,-39.6],[-60,-38.4],[-60.9,-29],[-63.3,-27.2],[-64.2,-24.7],[-71,-25.5],[-71.8,-18.4],[-74.1,-18.3],[-76.5,-16.5],[-77.4,-13.7],[-76.2,-10.5],[-81.8,-6.1],[-77.2,-0.3],[-79.5,3.9],[-78.5,6.7],[-74.6,8.7],[-75.4,15.4],[-68.3,16.2],[-68.2,18.5],[-66.4,20.9],[-63.6,21.8],[-60.3,20.7],[-56.1,26],[-50.4,21.5],[-46.3,23.8],[-43.5,22.8],[-41.6,19.2],[-34.6,19.9],[-33.8,13.1],[-30.3,12.3],[-28.6,9.9],[-28.6,6.9],[-29.8,5],[31.1,5.3],[29.9,9.9],[32.7,13.2],[35.7,13.4],[36.6,20.1],[43.6,19.2],[44.3,21.5],[46.6,23.4],[49.5,23.6],[52.4,21.7],[57.8,25.9],[62.2,20.2],[65.2,21.5],[68.1,20.8],[70,18.5],[70.2,15.8],[77.2,14.8],[76.3,8],[79.5,6.4],[80.6,3.7],[79.9,0.8],[78.3,-0.9],[82.8,-6.7],[77.1,-11],[78.2,-15.5],[76.6,-18],[72.6,-19],[71.6,-25.9],[64.4,-25],[63.7,-27.5],[60.7,-29.6],[59.5,-38.4],[57.5,-39.7],[59.2,-44.7],[58.9,-48.2],[55.1,-54.2]]; // (OSM way 279944536)

// the star plan: 8 points (radius R), between them a round lobe (0.93 R) flanked by notches (0.86 R); detail 2 near
// (48 corners), 1 mid (32), 0 far (16: points and lobes)
function starRing(R, detail, a0 = 4) {
  const pts = [];
  for (let k = 0; k < 8; k++) {
    const a = a0 + k * 45;
    const add = (da, f) => pts.push([da + a, f * R]);
    add(0, 1);
    if (detail >= 1) add(11.25, 0.86);
    if (detail >= 2) add(16.0, 0.915);
    add(22.5, 0.935);
    if (detail >= 2) add(29.0, 0.915);
    if (detail >= 1) add(33.75, 0.86);
  }
  const ring = pts.map(([a, r]) => [r * Math.cos((a * Math.PI) / 180), r * Math.sin((a * Math.PI) / 180)]);
  return signedArea(ring) < 0 ? ring : ring.reverse();
}

export function build(M) {
  // ---- textures
  // the facade: per floor (4 m = 16 px) a bright stainless sunshade, a dark blue-grey glass band with a lighter
  // reflection, a ribbed steel spandrel; vertical mullion ribs
  const facadeTex = (soft) => () => {
    const c = new Canvas(16, 32, mix(GLASS, GLASS_L, 0.42));
    for (const y0 of [0, 16]) {
      c.rect(0, y0, 16, 3, scale(STEEL, 1.08)).rect(0, y0 + 3, 16, 1, STEEL_D);
      c.rect(0, y0 + 5, 16, 2, mix(GLASS, GLASS_L, 0.7));
      c.rect(0, y0 + 10, 16, 6, STEEL).rect(0, y0 + 10, 16, 1, scale(STEEL, 1.1)).rect(0, y0 + 15, 16, 1, mix(STEEL, STEEL_D, 0.5));
    }
    for (let x = 0; x < 16; x += 4) c.map((xx, y, col) => (xx === x ? scale(col, 1.1) : null));
    if (soft) c.blur(1).map((x, y, col) => mix(col, mix(STEEL, GLASS_L, 0.4), 0.35));
    c.fmt = 'ci4'; return c;
  };
  M.tex('facade', facadeTex(false));
  M.tex('facadeF', facadeTex(true));
  // the crown's vertical fins (cut-out: the sky shows between them)
  M.tex('fins', () => {
    const c = new Canvas(32, 32, STEEL);
    c.cut((x, y) => (x % 4) > 1.5 && y > 3 && y < 29);
    c.rect(0, 0, 32, 3, PIN).rect(0, 29, 32, 3, STEEL_D);
    c.fmt = 'ci4'; return c;
  });
  // the base: a two-storey glazed lobby with steel columns
  M.tex('lobby', () => {
    const c = new Canvas(16, 32, hex('#3d4852'));
    c.rect(0, 0, 16, 4, STEEL).rect(0, 14, 16, 2, STEEL);
    for (let x = 0; x < 16; x += 8) c.rect(x, 4, 2, 28, STEEL_D);
    c.rect(0, 30, 16, 2, hex('#8a8a86'));
    c.fmt = 'ci4'; return c;
  });
  const facade = M.near ? M.mat('facade', { tex: 'facade', texM: [4, 8] }) : M.mat('facadeF', { tex: 'facadeF', texM: [4, 8] });
  const fins = M.mat('fins', { tex: 'fins', texM: [3, 6], layer: 'alpha', cull: false, cmt: 2 });
  const lobby = M.mat('lobby', { tex: 'lobby', texM: [8, 12], cmt: 2 });
  const steel = M.mat('steel', { color: STEEL });
  const steelD = M.mat('steelD', { color: STEEL_D });
  const pin = M.mat('pin', { color: PIN });
  const detail = M.near ? 1 : 0;

  for (const sx of [-1, 1]) M.with(() => {
    M.translate(sx * TX, 0, TZ);
    // ---- the tiers: star prisms with the facade, a bright setback ring (and fins near) at each step
    for (const [y0, y1, R] of TIERS) {
      const ring = starRing(R, y0 === 0 ? detail : Math.min(detail, 1));
      if (y0 === 0) { extrude(M, lobby, ring, -1, 11); extrude(M, facade, ring, 11, y1, { vTop: 0 }); }
      else extrude(M, facade, ring, y0, y1);
      // the setback's terrace and the ring of fins / parapet on it
      if (M.near || y1 === 370) polyFill(M, steelD, starRing(R, 0), y1);
      if (M.near) extrude(M, fins, starRing(R * 0.985, 0), y1, y1 + 4.5);
    }
    // ---- the crown: rings of fins narrowing (370 - 410 m), the cone and the pinnacle with its sphere
    const crown = [[370, 380, 8.8], [380, 390, 6.4], [390, 400, 4.1], [400, 410, 2.9]];
    const nC = M.near ? 12 : 6;
    if (M.far) prism(M, steelD, 6, 9.2, 370, 410, { r1: 2.6 });
    else for (const [y0, y1, r] of crown) {
      prism(M, steel, nC, r, y0, y0 + 1.5, { r1: r * 0.95, top: steelD });
      prism(M, fins, nC, r * 0.92, y0 + 1.5, y1, { r1: r * 0.85 }); prism(M, steelD, nC, r * 0.55, y0 + 1.5, y1, { r1: r * 0.5 });
    }
    lathe(M, pin, [[2.6, 410], [1.4, 414], [1.2, 418]], { segs: nC });
    // the sphere (with its ring) and the mast
    lathe(M, pin, M.far ? [[0.9, 418], [2.5, 421], [0.8, 424]] : [[0.9, 418], [2.0, 419], [2.5, 421], [2.0, 423], [0.8, 424]], { segs: M.near ? 10 : 6 });
    if (!M.far) prism(M, steel, nC, 3.2, 420.7, 421.3, { top: steel, bottom: steel });
    prism(M, pin, M.near ? 8 : 4, 0.8, 424, 451.9, { r1: 0.12 });
    if (!M.far) for (const y of [430, 437, 443]) prism(M, pin, 6, 1.1 - (y - 430) * 0.03, y, y + 0.8, { r1: 0.8 - (y - 430) * 0.03 });
    // the inner core above the last tier (it carries the crown rings)
    if (!M.far) prism(M, steelD, nC, 6, 370, 410, { r1: 2.6 });
    // ---- the bustle: a round 44-storey tower (175 / 185 m) on the north side, leaning towards the other tower
    M.with(() => {
      M.translate(-sx * BX, 0, BZ);
      const nb = M.near ? 16 : M.mid ? 12 : 8;
      const bring = ngon(nb, BR);
      extrude(M, lobby, bring, -1, 11);
      extrude(M, facade, bring, 11, 175);
      polyFill(M, steelD, bring, 175);
      const b2 = ngon(nb, BR * 0.78);
      extrude(M, facade, b2, 175, 185, { top: steelD });
      if (!M.far) extrude(M, M.near ? fins : steel, ngon(nb, BR * 0.77), 185, 188.5);
      M.colPrism(ngon(12, BR), -1, 175, { topKind: 'roof' });
    });
    // collision: the star (16 corners) up to the first setback
    M.colPrism(starRing(TIERS[0][2], 0), -1, 240, { topKind: 'roof' });
  });

  // ---- the skybridge (floors 41-42, 170-177 m): a double-deck glass box between the towers, its V legs
  const gx = TX - TIERS[0][2] * 0.9, bz = 2.6;
  box(M, facade, -gx, 170, TZ - bz, gx, 177.5, TZ + bz, { skip: { e: true, w: true } });
  if (!M.far) {
    box(M, steel, -gx, 169.2, TZ - bz - 0.4, gx, 170, TZ + bz + 0.4, {});
    box(M, steel, -gx, 177.5, TZ - bz - 0.3, gx, 178.3, TZ + bz + 0.3, { skip: { bottom: true } });
    // the arched truss under the deck and the two inverted-V legs (from floor 29 on each tower to the centre)
    for (const s of [-1, 1]) for (const dz of [-1.6, 1.6]) beamQuad(M, steel, [s * gx, 120, TZ + dz], [s * 3.5, 169.2, TZ + dz], M.near ? 0.55 : 0.8);
    box(M, steelD, -4, 165, TZ - 2.2, 4, 169.2, TZ + 2.2, {});
  } else for (const s of [-1, 1]) beamQuad(M, steel, [s * gx, 120, TZ], [s * 3.5, 169.2, TZ], 1.6);
  // ---- the podium link between the towers (the entrance hall), its canopy
  const PL = [[-31, 5.3], [31, 5.3], [31, -5.1], [-31, -5.1]].map(([x, z]) => [x, z]);
  const pRing = signedArea(PL) < 0 ? PL : PL.slice().reverse();
  extrude(M, lobby, pRing, -1, 9, { top: steelD });
  M.colPrism(pRing, -1, 9, { topKind: 'roof' });

  // ---- placement
  M.footprint(OSM);
  for (const sx of [-1, 1]) {
    M.solid(starRing(TIERS[0][2], 0).map(([x, z]) => [x + sx * TX, z + TZ]));
    M.solid(ngon(12, BR, 0, sx * TX - sx * BX, TZ + BZ));
    M.proxy(starRing(TIERS[0][2], 0).map(([x, z]) => [x + sx * TX, z + TZ]), 240);
    M.proxy(ngon(12, BR, 0, sx * TX - sx * BX, TZ + BZ), 175);
  }
  M.solid(pRing); M.proxy(pRing, 9);
  M.spot('star', [0, 9.2, 0]);
  M.spot('view', [0, 1.7, 120]);
  void rect; void mix;
}
