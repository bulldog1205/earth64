// St. Peter's Basilica, Vatican (1506-1626): Michelangelo's great ribbed dome (136.6 m to the cross) on its drum
// with sixteen paired-column buttresses, the tall lantern with ball and cross, the satellite domes, Maderno's
// wide travertine facade with its giant Corinthian columns, central pediment, Benediction Loggia, the attic with
// thirteen statues and the clocks; in front Bernini's piazza: the straight wings, the two curved four-row
// colonnades crowned by saints, the Egyptian obelisk and the two fountains. Model frame: x along the nave
// (the facade at +x facing east), the dome's centre at the origin. Basilica outline from OSM (way 244159210 +
// building:parts: drum 54-60 m, dome 60-110 m, lantern to 134 m, facade 0-54 m).
import { box, prism, spire, lathe, around, rect, ngon, statue, polyFill, extrude } from '../lib/shapes.mjs';
import { band, quadN, cylinder, orb } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'st_peters_basilica', name: "St. Peter's Basilica", wikidata: 'Q12512',
  lat: 41.902161, lon: 12.453373, bearing: -0.6, heightM: 136.6,
  osm: ['way/244159210'], refRadius: 260,
  lodM: { near: 70, mid: 200, far: 600 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 6900, mid: 3800, far: 1500 }, // (the dome, the facade and Bernini's colonnades over 450 m)
};

const TRAV = hex('#e0d6bf'), TRAV_S = hex('#b1a68e'), LEAD = hex('#8f979b'), RIB = hex('#d9d4c7'), PAVE = hex('#b5ad9e');
const OSM = [[76.6,-37.3],[33.8,-37.9],[33.5,-48.8],[10.8,-48.8],[10.4,-53.4],[1.5,-53.5],[-0.3,-50.4],[-8.9,-50.7],[-10.5,-54.7],[-22.4,-61.7],[-31.1,-74.9],[-36.9,-78],[-43.8,-78.5],[-54,-73.7],[-61.4,-63.7],[-71.7,-58.2],[-75.7,-53.6],[-99.5,-55.4],[-99.9,-42.2],[-96.6,-42.3],[-96.9,-34.9],[-101.6,-32.2],[-108.4,-23.1],[-107.6,-20],[-118.4,-13.3],[-121.8,-6.5],[-122.3,0.9],[-116,12.5],[-107.8,16.8],[-107.9,19.3],[-100.1,29.4],[-97.3,29.5],[-95.3,40.2],[-96.6,52.7],[-75.5,51.8],[-74,55.9],[-59.5,62.5],[-54.8,72],[-45.4,77],[-35.8,76.5],[-30.5,73.6],[-23.9,62.6],[-18.3,60],[-18.6,71.9],[-13.5,71.8],[-13.5,57.2],[-8.4,51.5],[8.7,52.9],[9.2,72.8],[13.7,72.7],[13.4,51.8],[20.4,51.5],[22.2,48.8],[37.1,48.4],[37.3,37.9],[71.5,38.2],[71.4,55.5],[76.5,58.9],[94.2,58.2],[94.3,-56.2],[78.2,-56.1]].map(([x, z]) => [x + 42, z + 0.5]);
const FX = 136.3, H = 45.5, ATT = 52, SX = 44;   // (SX: the steps' foot, x FX + SX)   // the facade's plane, the cornice, the attic's top


export function build(M) {
  // ---- textures
  M.tex('wall', () => {
    // a travertine bay of the body (8 x 16 m): giant pilasters, a tall window with a pediment, a niche
    const c = new Canvas(32, 64, TRAV);
    c.ashlar(4, 16, 0.93, { seed: 4, vary: 0.04 });
    c.rect(0, 0, 4, 64, scale(TRAV, 1.05)).rect(28, 0, 4, 64, scale(TRAV, 1.05)).rect(4, 0, 1, 64, TRAV_S);
    c.rect(11, 22, 10, 22, TRAV_S).rect(12, 23, 8, 20, hex('#3c3833')); c.poly([[10, 22], [16, 17], [22, 22]], scale(TRAV, 0.9));
    c.arch(12, 20, 60, 50, scale(TRAV_S, 0.9)); c.rect(0, 0, 32, 3, scale(TRAV, 1.08));
    c.grain(0.05, 2, 3); c.fmt = 'ci4'; return c;
  });
  M.tex('facade', () => {
    // a facade bay between the giant columns (6.5 x 27 m): two storeys of windows and balconies (the loggia
    // arch in the middle bays), the pilaster strips
    const c = new Canvas(32, 64, TRAV);
    c.ashlar(3, 16, 0.94, { seed: 9, vary: 0.03 });
    c.rect(8, 8, 16, 20, TRAV_S).arch(9, 23, 28, 14, hex('#3a3530')); c.poly([[7, 9], [16, 4], [25, 9]], scale(TRAV, 0.88));
    c.rect(9, 38, 14, 20, TRAV_S).arch(10, 22, 58, 44, hex('#3a3530')); c.rect(7, 34, 18, 2, scale(TRAV, 0.9));
    c.grain(0.05, 2, 6); c.fmt = 'ci4'; return c;
  });
  M.tex('lead', () => {
    // the dome's lead between the ribs, with the rows of small lucarnes (dormers)
    const c = new Canvas(32, 64, LEAD);
    c.map((x, y, col) => (y % 6 === 0 ? scale(col, 0.9) : col));
    for (const y of [18, 34, 48]) c.rect(13, y, 6, 5, hex('#3a3e42')).rect(12, y - 1, 8, 1, RIB);
    c.rect(0, 0, 3, 64, RIB).rect(29, 0, 3, 64, RIB);
    c.fmt = 'ci4'; return c;
  });
  M.tex('drum', () => {
    // a drum bay: the window with an alternating triangular / segmental pediment between paired columns
    const c = new Canvas(32, 32, TRAV);
    c.rect(10, 9, 12, 17, hex('#3c3833')); c.poly([[8, 9], [16, 4], [24, 9]], scale(TRAV, 0.88)); c.rect(9, 25, 14, 2, TRAV_S);
    c.rect(0, 0, 32, 3, scale(TRAV, 1.06)).rect(0, 29, 32, 3, TRAV_S);
    c.fmt = 'ci4'; return c;
  });
  M.tex('colonnade', () => {
    // Bernini's colonnade: Tuscan columns (cut out between), the entablature and the balustrade above
    const c = new Canvas(32, 32, TRAV);
    c.rect(0, 0, 32, 7, TRAV).rect(0, 6, 32, 1, TRAV_S);
    c.cut((x, y) => y > 8 && y < 31 && (x % 8) > 2.6 && (x % 8) < 7.4);
    c.map((x, y, col) => (y > 7 ? scale(col, 0.95 + 0.1 * Math.sin(((x % 8) / 2.6) * Math.PI)) : col));
    c.fmt = 'ci4'; return c;
  });
  M.tex('pave', () => { const c = new Canvas(32, 32, PAVE); c.map((x, y, col) => ((x % 4 === 0 || y % 4 === 0) ? scale(col, 0.85) : scale(col, 0.95 + ((x * 3 + y * 7) % 5) * 0.02))); c.fmt = 'ci4'; return c; });
  // the steps down to the piazza: light treads, shaded risers (16 px = 1 m of slope, two steps)
  M.tex('steps', () => { const c = new Canvas(16, 16, hex('#d8cfbd')); c.map((x, y, col) => ((y % 8) >= 6 ? scale(col, 0.62) : (y % 8) === 5 ? scale(col, 0.85) : scale(col, 0.97 + ((x * 5 + y) % 3) * 0.02))); c.fmt = 'ci4'; return c; });
  const wall = M.mat('wall', { tex: 'wall', texM: [8, 16] });
  const facade = M.mat('facade', { tex: 'facade', texM: [6.6, 27], cmt: 2 });
  const leadM = M.mat('lead', { tex: 'lead', texM: [1, 46] });
  const drum = M.mat('drum', { tex: 'drum', texM: [1, 18], cmt: 2 });
  const colon = M.mat('colonnade', { tex: 'colonnade', texM: [6, 18], layer: 'alpha', cull: false, cmt: 2 });
  const pave = M.mat('pave', { tex: 'pave', texM: [3, 3], emissive: 0.25 });
  const steps = M.mat('steps', { tex: 'steps', texM: [1, 1], emissive: 0.2 });
  const trav = M.mat('trav', { color: TRAV });
  const travS = M.mat('travS', { color: TRAV_S });
  const lead = M.mat('leadC', { color: LEAD });
  const rib = M.mat('rib', { color: RIB });
  const gilt = M.mat('gilt', { color: hex('#c9a24a') });
  // (the facade faces east, away from the level's south-west afternoon sun: lit only by the sky and darkened by
  // its own columns' AO it read dark grey in game -- its materials carry a little of the travertine's own glow)
  const facadeL = M.mat('facadeL', { tex: 'facade', texM: [6.6, 27], cmt: 2, emissive: 0.32 });
  const wallF = M.mat('wallF', { tex: 'wall', texM: [8, 16], emissive: 0.32 });
  const travF = M.mat('travF', { color: TRAV, emissive: 0.32 }), travSF = M.mat('travSF', { color: TRAV_S, emissive: 0.32 });
  const CELL = M.near ? 10 : 0;
  // a cheap statue for the rooflines (16 triangles): a robed body and a head, square in section
  const figure = (h) => { prism(M, trav, 4, h * 0.13, 0, h * 0.8, { r1: h * 0.09, a0: 45 }); prism(M, trav, 4, h * 0.07, h * 0.8, h, { r1: h * 0.04, a0: 45 }); };

  // ---- the body: the OSM outline's walls to the cornice, the attic, the flat roofs and the nave's gabled roof
  {
    let u = 0;
    for (let i = 0; i < OSM.length; i++) {
      const a = OSM[i], b = OSM[(i + 1) % OSM.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (a[0] > FX - 1 && b[0] > FX - 1) { u += l; continue; }   // (the facade is built below)
      const P = [[a[0], -14, a[1]], [b[0], -14, b[1]], [b[0], H, b[1]], [a[0], H, a[1]]], uv = [[u, H + 14 + 3], [u + l, H + 14 + 3], [u + l, 3], [u, 3]];
      if (CELL) quadN(M, wall, ...P, { uv, cell: CELL }); else M.quad(wall, ...P, { uv });
      u += Math.round(l / 8) * 8;
    }
    if (M.near) band(M, trav, OSM, H - 0.5, H + 1.6, 0.8, { slope: true, under: false });
    extrude(M, trav, OSM, M.near ? H + 1.6 : H, ATT - 1, {});
    polyFill(M, travS, OSM, ATT - 1);
    // the nave's lead roof (x 37 .. FX - 18), the transept / apse vaults are lower and flat
    const R0 = 37, R1 = FX - 17, hw = 18;
    M.quad(lead, [R0, ATT - 1, hw], [R1, ATT - 1, hw], [R1, ATT + 7, 0], [R0, ATT + 7, 0]);
    M.quad(lead, [R1, ATT - 1, -hw], [R0, ATT - 1, -hw], [R0, ATT + 7, 0], [R1, ATT + 7, 0]);
    M.tri(trav, { p: [R0, ATT - 1, -hw] }, { p: [R0, ATT - 1, hw] }, { p: [R0, ATT + 7, 0] }, { flip: true });
    M.colPrism(OSM, -3, ATT - 1, { topKind: 'floor' });
  }

  // ---- the facade (x = FX, z -57 .. 58): giant columns and pilasters, the central pediment, the attic with
  // its statues and the two clocks, the steps
  {
    const z0 = -57, z1 = 58, W = z1 - z0;
    const fq = (mat, y0, y1, uv) => { const P = [[FX, y0, z1], [FX, y0, z0], [FX, y1, z0], [FX, y1, z1]]; if (CELL) quadN(M, mat, ...P, { uv, cell: CELL }); else M.quad(mat, ...P, { uv }); };
    fq(facadeL, -3, 27.5, [[0, 30.5], [W, 30.5], [W, 0], [0, 0]]);
    fq(wallF, -14, -3, [[0, 11], [W, 11], [W, 0], [0, 0]]);
    fq(travF, 27.5, H, null);
    fq(wallF, H + 1.6, ATT, [[0, 8], [W, 8], [W, 1.5], [0, 1.5]]);
    for (const [y0, y1, d] of [[27.5, 31.5, 0.6], [H - 0.6, H + 1.6, 1.2]]) box(M, travF, FX - 1, y0, z0 - 0.6, FX + d, y1, z1 + 0.6, { skip: { w: true } });
    // the giant Corinthian columns (8 in front of the centre, 27 m) and the pilasters at the ends
    for (let k = 0; k < 8; k++) {
      const z = -21 + k * 6.1;
      M.with(() => { M.translate(FX + 2, 0, z); prism(M, travF, M.near ? 10 : 6, 1.45, -3, 25.5, { smooth: true, r1: 1.3 }); box(M, travF, -1.9, -14, -1.9, 1.9, -3, 1.9, { skip: { bottom: true, top: true } }); if (!M.far) { lathe(M, travSF, [[1.3, 25.5], [1.9, 27.5]], { segs: M.near ? 10 : 6 }); box(M, travF, -1.8, -3, -1.8, 1.8, 0, 1.8, { skip: { bottom: true } }); } M.colPrism(ngon(8, 1.5, 22.5), -3, 27.5, { top: false }); });
    }
    if (!M.far) for (const z of [-54, -47, -40, -33, 34, 41, 48, 55]) box(M, travF, FX, -3, z - 1.2, FX + 0.9, 27.5, z + 1.2, { skip: { w: true } });
    // the central pediment over the four middle columns, and the attic over it
    M.tri(travF, { p: [FX + 2.2, 31.5, -11] }, { p: [FX + 2.2, 31.5, 12] }, { p: [FX + 2.2, 37.5, 0.5] }, { flip: true });
    M.quad(travSF, [FX + 2.4, 31.5, 12.6], [FX + 2.4, 37.8, 0.5], [FX, 37.8, 0.5], [FX, 31.5, 12.6].slice(), { flip: false });
    M.quad(travSF, [FX + 2.4, 37.8, 0.5], [FX + 2.4, 31.5, -11.6], [FX, 31.5, -11.6], [FX, 37.8, 0.5]);
    // the thirteen statues on the attic (Christ, John the Baptist and the apostles), 5.7 m
    if (!M.far) for (let k = 0; k < 13; k++) M.with(() => { M.translate(FX - 0.5, ATT, -36 + k * 6); M.rotateY(-90); figure(5.7); });
    // the clocks at the attic's ends (the corner pavilions), with their small domed tops
    for (const z of [z0 + 5, z1 - 5]) M.with(() => {
      M.translate(FX - 4, 0, z);
      box(M, travF, -5, ATT - 1, -5, 5, ATT + 8, 5, { skip: { bottom: true } });
      if (!M.far) { lathe(M, gilt, [[2.2, 0], [0.01, 0.01]].map(([r]) => [r, ATT + 4]).concat([[0.01, ATT + 4.05]]), { segs: 8 }); }
      lathe(M, lead, [[4.4, ATT + 8], [3.6, ATT + 10.5], [1.6, ATT + 12], [0.01, ATT + 12.4]], { segs: M.near ? 10 : 6 });
      if (!M.far) M.quad(rib, [5.05, ATT + 2, -2.2], [5.05, ATT + 2, 2.2], [5.05, ATT + 6.4, 2.2], [5.05, ATT + 6.4, -2.2], { flip: false });
    });
    // the steps up from the piazza (3 m), the sagrato
    // (the sagrato and the steps fall towards the piazza, which lies lower than the basilica's floor)
    box(M, pave, FX, -14, -40, FX + 12, 0.3, 40, { skip: { bottom: true } });
    // (one broad flight from the sagrato down to the piazza 14 m lower: the first version's 3 m of steps left an
    // 11 m dark wall standing in front of the facade in game)
    const SL = Math.hypot(SX - 12, 14.3);
    M.quad(steps, [FX + 12, 0.3, 40], [FX + 12, 0.3, -40], [FX + SX, -14, -40], [FX + SX, -14, 40], { uv: [[0, 0], [80, 0], [80, SL], [0, SL]], flip: true });
    for (const z of [-40, 40]) M.tri(pave, ...(z > 0 ? [{ p: [FX + 12, -14, z] }, { p: [FX + SX, -14, z] }, { p: [FX + 12, 0.3, z] }] : [{ p: [FX + SX, -14, z] }, { p: [FX + 12, -14, z] }, { p: [FX + 12, 0.3, z] }]), {});
    M.colQuad('stair', [FX + SX, -14, 40], [FX + SX, -14, -40], [FX + 12, 0.3, -40], [FX + 12, 0.3, 40]);
    M.colBox(FX, -14, -40, FX + 12, 0.3, 40, { topKind: 'floor' });
  }

  // ---- the dome: the drum with sixteen paired-column buttresses, the ribbed lead dome, the lantern, the cross
  const RD = 30.5, Y0 = ATT, YD = 74;
  cylinder(M, drum, RD, Y0, YD - 4, M.near ? 32 : M.mid ? 16 : 12, { reps: 16 });
  cylinder(M, trav, RD + 0.8, YD - 4, YD, M.near ? 32 : 16, { reps: 1 });
  if (!M.far) around(16, (a) => M.with(() => { M.rotateY(a + 11.25); M.translate(RD + 1.6, 0, 0); for (const s of [-1, 1]) M.with(() => { M.translate(0, 0, s * 1.6); prism(M, trav, M.near ? 6 : 4, 0.9, Y0, YD - 4, { smooth: M.near }); }); box(M, trav, -1.2, YD - 5, -2.8, 1.4, YD - 3.4, 2.8, {}); }));
  // the dome's profile (slightly pointed), the 16 ribs standing out, lead between them
  const prof = [[RD, YD], [RD - 1.2, 86], [RD - 4.5, 98], [RD - 10, 107.5], [RD - 17.5, 114.5], [RD - 23.8, 118]];
  lathe(M, leadM, prof, { segs: M.near ? 32 : M.mid ? 16 : 12, uvU: 16 });
  if (!M.far) around(16, (a) => M.with(() => {
    M.rotateY(a);
    for (let k = 0; k + 1 < prof.length; k++) { const [r0, y0] = prof[k], [r1, y1] = prof[k + 1]; M.quad(rib, [r0 + 0.35, y0, -0.7], [r0 + 0.35, y0, 0.7], [r1 + 0.35, y1, 0.5], [r1 + 0.35, y1, -0.5], { flip: false }); }
  }));
  // the lantern: a drum of paired columns, its small ribbed cupola, the spire, the gilded ball and cross
  cylinder(M, drum, 6.2, 118, 127.5, M.near ? 16 : 8, { reps: 16 });
  if (!M.far) around(16, (a) => M.with(() => { M.rotateY(a + 11.25); M.translate(6.7, 0, 0); prism(M, trav, 4, 0.35, 118, 127.5, { a0: 45 }); }));
  lathe(M, lead, [[6.8, 127.5], [6.2, 129.5], [3.4, 131.5], [1.2, 132.5]], { segs: M.near ? 16 : 8 });
  prism(M, trav, 8, 1.1, 132.5, 133.6, { r1: 0.5, a0: 22.5 });
  orb(M, gilt, 1.0, 134.4, { segs: M.near ? 8 : 4 });
  prism(M, gilt, 4, 0.12, 135.3, 136.6, { a0: 45 }); if (!M.far) box(M, gilt, -0.7, 135.8, -0.1, 0.7, 136.0, 0.1);
  M.colPrism(ngon(16, RD + 0.8, 0), Y0, YD, { topKind: 'floor' });
  // the four satellite domes (two flanking the nave, two at the back)
  for (const [x, z] of [[37, -36], [37, 36], [-36, -37], [-36, 37]]) M.with(() => {
    M.translate(x, 0, z);
    cylinder(M, drum, 8, ATT - 1, 60, M.near ? 12 : 8, { reps: 8 });
    lathe(M, leadM, [[8.2, 60], [7.4, 64], [5, 67.5], [2, 69.5]], { segs: M.near ? 12 : 8, uvU: 8 });
    prism(M, trav, M.far ? 4 : 8, 1.8, 69.5, 73, { a0: 22.5 }); spire(M, lead, M.far ? 4 : 8, 2, 73, 3, { a0: 22.5 }); if (!M.far) spire(M, gilt, 4, 0.3, 76, 1.2, { a0: 45 });
    M.colPrism(ngon(10, 8, 0), ATT - 1, 60, { topKind: 'roof' });
  });

  // (Bernini's colonnades, the obelisk and the fountains stand 10-18 m lower than the basilica's floor -- the hill falls
  // towards the piazza: a rigid model cannot hold both, they stay as the scene's OSM buildings)
  // ---- placement
  M.footprint(OSM);
  M.solid(OSM); M.solid(rect(FX, -40, FX + SX, 40));
  M.proxy(OSM, ATT);
  M.spot('view', [FX + 120, 1.7, 0]);
  M.spot('star', [0, YD + 0.1, RD - 1]);
  void spire; void mix;
}
