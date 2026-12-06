// Statue of Liberty, Liberty Island, New York (1886, Bartholdi / Eiffel / Hunt). A robed woman of hammered copper
// (verdigris), right arm raised with the gilded torch, the tablet in her left arm, the seven-rayed crown; on Hunt's
// granite pedestal (rusticated base, Doric loggias, cornice and balcony), on the stepped foundation inside the
// 11-pointed star walls of Fort Wood. Dimensions: NPS statistics (ground to torch 93 m, pedestal top 47 m, heel to
// head 33.9 m, chin to cranium 5.26 m, arm 12.8 m, tablet 7.19 x 4.14 m) and the OSM parts (pedestal squares
// 39.6 / 25.4 / 18 / 16.3 / 15 m, way 229651143-7); the fort ring = OSM way 32965412. Front (+z) faces the
// pedestal side at compass 146 (SE, towards the Narrows).
import { prism, box, extrude, polyFill, stairs, rect, around, lathe } from '../lib/shapes.mjs';
import { loft, tube } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'statue_of_liberty', name: 'Statue of Liberty', wikidata: 'Q9202',
  lat: 40.689253, lon: -74.044532, bearing: -33.6, heightM: 93,
  osm: ['way/32965412', 'way/229651143', 'way/229651144', 'way/229651145', 'way/229651146', 'way/229651147'], refRadius: 90,
  lodM: { near: 70, mid: 170, far: 340 },
  budget: { near: 5200, far: 800 },
};

const PATINA = hex('#6fa89b'), PAT_D = hex('#3f6d63'), PAT_H = hex('#a9cfc2');
const GRANITE = hex('#b9ad9c'), FORT = hex('#a49a8a'), GOLD = hex('#d4a84a');
const FORT_RING = [[-49, -13.2], [-37.7, -1], [-49.1, 9.6], [-35.6, 16.5], [-35.7, 35.8], [-19.3, 33], [-1, 52], [17.2, 33.7], [32.9, 37.2], [32.7, 17.5], [46.4, 10.4], [34.6, -0.6], [45.3, -12], [32.6, -17.7], [33.1, -33.9], [16.4, -34.4], [9.7, -47.8], [1.8, -39.3], [-4, -39.2], [-12.2, -47.5], [-18.1, -34.3], [-34.8, -35.4], [-35.1, -19.1]]; // (OSM way 32965412)

export function build(M) {
  // ---- textures
  M.tex('patina', () => {
    const c = new Canvas(64, 64, PATINA), N = noise2(4), N2 = noise2(9);
    // streaky verdigris: vertical runs (rain), copper plates' seams, lighter crests
    c.map((x, y) => { const s = N(x / 2.5, y / 26) * 0.55 + N2(x / 11, y / 11) * 0.45; return mix(mix(PAT_D, PATINA, 0.35), PAT_H, Math.min(1, Math.max(0, s * 1.15 - 0.12))); });
    for (let k = 0; k < 2; k++) c.rect(k * 32 + 9, 0, 1, 64, scale(PATINA, 0.93));
    c.fmt = 'ci8'; return c;
  });
  M.tex('granite', () => {
    const c = new Canvas(32, 32, GRANITE);
    c.ashlar(8, 16, 0.78, { seed: 3, vary: 0.06 }).grain(0.08, 1.5, 5); c.fmt = 'ci8'; return c;
  });
  // a pedestal face (15 x 18.5 m): rusticated corner piers, the loggia (four Doric columns before a dark gallery)
  // over a balustrade, the frieze of discs, a tall panel with an arched niche below
  M.tex('pedface', () => {
    const c = new Canvas(64, 64, GRANITE), G = (s) => scale(GRANITE, s);
    c.ashlar(4, 11, 0.8, { seed: 8, vary: 0.05 });
    c.rect(11, 6, 42, 56, G(1.04));                                  // the central bay, smooth dressed
    c.rect(14, 10, 36, 20, G(0.3));                                  // the loggia's dark gallery
    for (let k = 0; k < 4; k++) c.rect(15.5 + k * 10, 10, 3.6, 20, G(1.08)), c.rect(15 + k * 10, 10, 4.6, 1.5, G(0.95)); // columns + capitals
    c.rect(12, 30, 40, 1.5, G(0.85)); for (let k = 0; k < 13; k++) c.rect(13 + k * 3, 31.5, 1.4, 3, G(1.1)); c.rect(12, 34.5, 40, 1.4, G(0.8)); // balustrade
    for (let k = 0; k < 5; k++) c.ellipse(18 + k * 7, 4, 2, 2, G(0.75));     // the frieze's discs
    c.rect(0, 0, 64, 1.5, G(0.7)); c.rect(0, 7.5, 64, 1, G(0.8));
    c.arch(26, 38, 58, 44, G(0.62)); c.arch(27.5, 36.5, 58, 45, G(0.48));    // the arched niche
    c.rect(11, 38, 42, 1, G(0.85));
    c.grain(0.05, 2, 6); c.fmt = 'ci8'; return c;
  });
  M.tex('fortwall', () => {
    const c = new Canvas(32, 32, FORT);
    c.ashlar(6, 13, 0.76, { seed: 12, vary: 0.09 }).grain(0.1, 2, 2); c.rect(0, 0, 32, 2, scale(FORT, 1.1)); c.fmt = 'ci8'; return c;
  });
  M.tex('paving', () => { const c = new Canvas(32, 32, hex('#b8b2a6')); c.ashlar(8, 8, 0.85, { seed: 4, vary: 0.05 }).grain(0.05, 2, 3); c.fmt = 'ci8'; return c; });
  M.tex('crown', () => {
    // the diadem: 25 windows (dark, glazed) between copper mullions; one repeat = 1/5 of the band
    const c = new Canvas(32, 16, PATINA);
    for (let k = 0; k < 5; k++) c.rect(k * 6.4 + 1.2, 5, 4, 7, hex('#1d2c30'));
    c.rect(0, 0, 32, 3, PAT_H); c.rect(0, 14, 32, 2, PAT_D); c.fmt = 'ci8'; return c;
  });
  M.tex('tablet', () => {
    const c = new Canvas(32, 64, PATINA);
    c.map((x, y) => mix(PATINA, PAT_H, (y / 64) * 0.3));
    c.rect(1, 1, 30, 62, scale(PATINA, 0.95)); c.rect(3, 3, 26, 58, PATINA);
    // JULY IV MDCCLXXVI: incised strokes (three short lines of Roman-like glyph strokes)
    const glyph = (x, y, w) => { for (let k = 0; k < w; k++) c.rect(x + k * 2.2, y, 1, 5, PAT_D); };
    glyph(8, 18, 7); glyph(11, 27, 4); glyph(5, 36, 10);
    c.fmt = 'ci8'; return c;
  });
  M.tex('rail', () => {
    const c = new Canvas(16, 16, GOLD);
    c.cut((x, y) => y > 3 && y < 14 && (x % 4) > 1.2); c.fmt = 'ci4'; return c;
  });
  const copper = M.mat('copper', { tex: 'patina', texM: [6, 8] });
  const copperP = M.mat('copper_plain', { color: PATINA });
  const granite = M.mat('granite', { tex: 'granite', texM: [4, 4] });
  const pedface = M.mat('pedface', { tex: 'pedface', texM: [15, 18.5], cms: 2, cmt: 2 });
  const fort = M.mat('fort', { tex: 'fortwall', texM: [5, 5] });
  const pave = M.mat('pave', { tex: 'paving', texM: [3, 3] });
  const crown = M.mat('crown', { tex: 'crown', texM: [2.3, 1.1], cmt: 2 });
  const tablet = M.mat('tablet', { tex: 'tablet', texM: [4.14, 7.19], cms: 2, cmt: 2 });
  const gold = M.mat('gold', { color: GOLD });
  const rail = M.mat('rail', { tex: 'rail', texM: [1, 1], layer: 'alpha', cull: false, cmt: 2 });
  const lawn = M.mat('lawn', { color: hex('#6f9a4e') });

  // ---- Fort Wood: the star walls (7 m), their top a promenade; the parade inside raised to the terrace
  const FH = 7;
  extrude(M, fort, M.far ? FORT_RING.filter((_, i) => i % 1 === 0) : FORT_RING, -2, FH, { top: M.near ? pave : fort });
  if (!M.far) {
    // the parapet lip around the walls
    const inner = FORT_RING.map(([x, z]) => { const l = Math.hypot(x, z); return [x * (1 - 0.9 / l), z * (1 - 0.9 / l)]; });
    extrude(M, fort, FORT_RING, FH, FH + 0.9);
    extrude(M, fort, inner.slice().reverse(), FH, FH + 0.9);
  }
  M.colPrism(FORT_RING, -2, FH, { topKind: 'floor' });
  // the stairs up to the promenade (between the two rear star points)
  if (M.near) stairs(M, pave, -1, -54, 6, 14.8, 0, FH, { sides: fort });
  else M.quad(pave, [-4, 0, -54], [2, 0, -54], [2, FH, -39.2], [-4, FH, -39.2]);
  // a lawn ring on the parade (a strip of grass inside the walls, around the terrace)
  if (M.near) polyFill(M, lawn, rect(-27, -27, 27, 27), FH + 0.03, { holes: [rect(-20.2, -20.2, 20.2, 20.2).slice().reverse()] });

  // ---- the stepped foundation: terrace 40 m (to 10.5), the frustum 25 -> 21 m (to 18)
  box(M, granite, -20.2, FH - 0.5, -20.2, 20.2, 10.5, 20.2, { skip: { bottom: true }, top: pave });
  M.colBox(-20.2, FH - 0.5, -20.2, 20.2, 10.5, 20.2, { topKind: 'floor' });
  for (const r of [0, 180]) M.with(() => { M.rotateY(r); if (M.near) stairs(M, pave, 0, -20.2 - 6, 9, 6, FH, 10.5 - FH, { sides: granite }); else if (M.mid) M.quad(pave, [-4.5, FH, -26.2], [4.5, FH, -26.2], [4.5, 10.5, -20.2], [-4.5, 10.5, -20.2]); });
  // (the frustum: four sloped faces in courses)
  const frust = (y0, y1, h0, h1, mat) => {
    for (let k = 0; k < 4; k++) M.with(() => {
      M.rotateY(k * 90);
      M.quad(mat, [-h0, y0, h0], [h0, y0, h0], [h1, y1, h1], [-h1, y1, h1], { uv: [[0, y1 - y0], [2 * h0, y1 - y0], [2 * h0 - (h0 - h1), 0], [h0 - h1, 0]] });
    });
  };
  frust(10.5, 13.5, 12.7, 12.4, granite);
  polyFill(M, pave, rect(-12.4, -12.4, 12.4, 12.4), 13.5);
  frust(13.5, 18, 11.2, 9.6, granite);
  M.colBox(-12.7, 10, -12.7, 12.7, 13.5, 12.7, { topKind: 'floor' });
  M.colBox(-11.2, 13, -11.2, 11.2, 18, 11.2, { topKind: 'floor' });

  // ---- the pedestal: rusticated plinth (18 m, to 26), the shaft (15 m, to 44.5) with the loggia faces, cornice
  box(M, granite, -9.0, 18, -9.0, 9.0, 26, 9.0, { skip: { bottom: true }, top: granite });
  if (!M.far) box(M, granite, -9.4, 25.4, -9.4, 9.4, 26.4, 9.4, { skip: { bottom: true } });
  // the shaft: the textured faces, corner piers standing out 0.4 m
  for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    M.quad(M.far ? granite : pedface, [-7.5, 26, 7.5], [7.5, 26, 7.5], [7.5, 44.5, 7.5], [-7.5, 44.5, 7.5], { uv: [[0, 18.5], [15, 18.5], [15, 0], [0, 0]] });
    if (!M.far) for (const sx of [-1, 1]) box(M, granite, sx < 0 ? -7.9 : 5.6, 26, 5.6, sx < 0 ? -5.6 : 7.9, 44.5, 7.9, { skip: { bottom: true, top: true } });
  });
  // the cornice (16.3 m) and the balcony parapet on top (the statue's terrace)
  box(M, granite, -8.15, 44.5, -8.15, 8.15, 46.9, 8.15, { skip: { bottom: false }, top: pave });
  if (!M.far) {
    box(M, granite, -8.5, 45.9, -8.5, 8.5, 46.5, 8.5, { skip: { bottom: false, top: true } });
    for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); box(M, granite, -8.15, 46.9, 7.6, 8.15, 48.0, 8.15, { skip: { bottom: true } }); });
  }
  M.colBox(-9.0, 18, -9.0, 9.0, 46.9, 9.0, { topKind: 'floor' });

  // ---- the statue (figure frame: y from the statue base, facing +z; her right = -x)
  const Y0 = 46.9;
  M.with(() => {
    M.translate(0, Y0, 0);
    // the small plinth under the robe
    box(M, granite, -5.2, 0, -5.2, 5.2, 1.0, 5.2, { skip: { bottom: true } });
    const segs = M.seg(20, 7);
    // the robe (stola): a fold field -- broad deep folds falling from the waist to the hem, finer ones on the
    // bodice; the right leg steps back (the robe swells behind on her right), the left hip carries the weight
    const fold = (a, y) => {
      const lo = Math.max(0, Math.min(1, (17 - y) / 16)), hi = Math.max(0, Math.min(1, (y - 17) / 8)) * (y < 25 ? 1 : 0);
      return lo * (0.075 * Math.sin(7 * a + 0.5 + y * 0.05) + 0.04 * Math.sin(13 * a + 1.7 - y * 0.08)) + hi * 0.025 * Math.sin(15 * a + 0.3);
    };
    const RB = [ // y, cx, cz, rx, rz
      [1.0, 0, 0.2, 4.9, 4.5], [3.5, 0, 0.1, 4.7, 4.25], [8, 0.1, 0, 4.4, 3.85], [13, 0.25, -0.1, 4.1, 3.4], [16.6, 0.3, -0.1, 3.8, 3.05],
      [20.5, 0.2, 0, 4.2, 3.15], [23.8, 0, -0.1, 4.75, 2.95], [25.4, 0, -0.1, 4.4, 2.6], [26.5, 0, -0.1, 2.5, 2.0], [27.3, 0, 0, 1.25, 1.3],
    ];
    const back = (a, y) => (y < 12 && Math.sin(a) < 0 && Math.cos(a) < 0 ? 0.06 * (1 - y / 12) * Math.sin(a) * Math.cos(a) * 4 : 0);
    const robe = RB.map(([y, cx, cz, rx, rz]) => ({ c: [cx, y, cz], r: [rx, rz], rf: (a) => 1 + fold(a, y) + back(a, y) }));
    loft(M, copper, M.far ? [robe[0], robe[2], robe[4], robe[6], robe[8], robe[9]] : robe, { segs: M.far ? 7 : M.seg(26, 10) });
    // the mantle (palla) over the stola: from the left shoulder diagonally across the front to the right hip, its
    // hem a heavy roll; it stands 0.25 m proud of the robe
    if (!M.far) {
      const rAt = (y) => { let k = 0; while (k + 2 < RB.length && RB[k + 1][0] < y) k++; const A = RB[k], B = RB[k + 1], t = Math.max(0, Math.min(1, (y - A[0]) / (B[0] - A[0]))); return A.map((v, i) => v + (B[i] - v) * t); };
      const nu = M.seg(14, 6), nv = M.seg(6, 3), P = [];
      for (let j = 0; j <= nv; j++) {
        const row = [];
        for (let i = 0; i <= nu; i++) {
          const a = (-25 + (205 * i) / nu) * Math.PI / 180;                     // her left side round the front to the right
          const yb = 11.5 + 6.5 * (i / nu), yt = 24.4 - 2.2 * Math.max(0, (i / nu) - 0.5) * 2; // (the diagonal hem)
          const y = yb + (yt - yb) * (j / nv);
          const [, cx, cz, rx, rz] = rAt(y), k = 1 + fold(a, y) * 0.6 + 0.07 + (j === 0 ? 0.03 : 0);
          row.push({ p: [cx + Math.cos(a) * rx * k, y, cz + Math.sin(a) * rz * k], n: [Math.cos(a) / rx, 0.15, Math.sin(a) / rz].map((v, q, arr) => v / Math.hypot(...arr)), uv: [i * 1.4, (nv - j) * 2] });
        }
        P.push(row);
      }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { M.tri(copper, P[j][i], P[j][i + 1], P[j + 1][i + 1]); M.tri(copper, P[j][i], P[j + 1][i + 1], P[j + 1][i]); }
      // (the hem: a ledge from the mantle's edge back into the robe)
      for (let i = 0; i < nu; i++) { const a = P[0][i], b = P[0][i + 1], In = (q) => ({ p: [q.p[0] * 0.93 + 0.0, q.p[1] + 0.35, q.p[2] * 0.93], n: [0, -1, 0] }); M.quad(copper, In(a).p, In(b).p, b.p, a.p, { flip: false }); }
    }
    // the head: chin 28.0, cranium 33.3. The face is relief in the radius (brow, nose, lips, chin) and shadow in the
    // colour (eye sockets under the brow, the mouth line)
    const FR = (a) => a - Math.PI / 2; // 0 = straight ahead
    const g = (x, w) => Math.exp(-((x / w) ** 2));
    const faceF = (a, y) => {
      const d = FR(a), front = g(d, 0.6);
      const nose = 0.34 * g(d, 0.12) * g(y - 29.55, 0.55);
      const brow = 0.08 * front * g(y - 30.65, 0.25);
      const eyes = -0.1 * g(Math.abs(d) - 0.34, 0.15) * g(y - 30.1, 0.3);
      const chin = 0.06 * g(d, 0.3) * g(y - 28.0, 0.25) - 0.04 * g(d, 0.3) * g(y - 28.45, 0.15);
      return 1 + nose + brow + eyes + chin;
    };
    const faceC = (a, y) => {
      const d = FR(a);
      const eye = g(Math.abs(d) - 0.34, 0.13) * g(y - 30.1, 0.25);
      const mouth = g(d, 0.2) * g(y - 28.4, 0.12);
      const cheek = 0.18 * g(d, 0.5);
      return mix(mix(PATINA, PAT_H, cheek), mix(PAT_D, hex('#24433d'), 0.4), Math.min(1, eye * 0.95 + mouth * 0.75));
    };
    const HD = [[27.6, 0.05, 1.2, 1.3], [28.0, 0.3, 1.15, 1.48], [28.4, 0.35, 1.25, 1.62], [28.9, 0.35, 1.38, 1.72], [29.5, 0.35, 1.47, 1.8], [30.1, 0.3, 1.52, 1.84], [30.6, 0.25, 1.54, 1.86], [31.3, 0.15, 1.55, 1.86], [32.1, 0.0, 1.5, 1.75], [32.8, -0.05, 1.2, 1.4], [33.3, -0.1, 0.35, 0.4]];
    const head = HD.map(([y, cz, rx, rz]) => ({ c: [0, y, cz], r: [rx, rz], rf: M.far ? null : (a) => faceF(a, y) }));
    const headC = (a, t) => faceC(a, HD[Math.round(t * (HD.length - 1))][0]);
    const HA = M.near ? [0, 30, 50, 62, 70, 76, 81, 85, 88, 90, 92, 95, 99, 104, 110, 118, 130, 150, 180, 220, 260, 300, 330, 360] : M.mid ? [0, 45, 65, 78, 90, 102, 115, 135, 180, 240, 300, 360] : null;
    loft(M, copperP, M.far ? [head[0], head[4], head[8], head[10]] : head, { segs: 6, angles: HA, c: M.far ? null : headC });
    // the hair: waves at the temples and a knot at the nape under the crown
    if (M.near) {
      tube(M, copper, [[0, 29.4, -1.2], [0, 30.6, -1.75], [0, 32.0, -1.5]], [0.85, 1.05, 0.7], { segs: 6 });
      for (const sx of [-1, 1]) tube(M, copper, [[sx * 1.35, 31.6, 0.9], [sx * 1.55, 30.6, 0.2], [sx * 1.35, 29.4, -0.6]], [0.3, 0.38, 0.3], { segs: 5 });
    }
    // the crown: the diadem with its 25 windows and the seven rays
    M.with(() => {
      M.translate(0, 0, -0.05);
      prism(M, crown, M.seg(16, 6), 1.95, 31.8, 32.6, { r1: 2.05, smooth: true, uvU: 11.5 });
      prism(M, copperP, M.seg(16, 6), 2.05, 32.6, 32.9, { r1: 1.6, top: copperP, smooth: true });
      for (const a of [-72, -48, -24, 0, 24, 48, 72]) M.with(() => {
        M.rotateY(-90 + a); // (0 = the front, +z)
        const L = 3.6, base = [1.9, 32.6, 0], tip = [1.9 + L * 0.9, 32.6 + L * 0.45, 0];
        const w = 0.42, th = 0.18;
        const p = [[base[0], base[1] - w, 0], [base[0], base[1], -w], [base[0], base[1] + w, 0], [base[0], base[1], w]];
        for (let k = 0; k < 4; k++) M.tri(copperP, { p: p[k] }, { p: p[(k + 1) % 4] }, { p: tip });
        void th;
      });
    });
    // the right arm raised with the torch (shoulder -> elbow -> wrist -> fist), the sleeve falling off it
    const arm = [[-4.2, 24.6, 0.0], [-4.9, 28.5, 0.25], [-5.4, 31.8, 0.4], [-5.85, 35.2, 0.55], [-6.05, 38.2, 0.6]];
    tube(M, copper, M.far ? [arm[0], arm[2], arm[4]] : arm, M.far ? [1.9, 1.1, 0.85] : [2.0, 1.45, 1.1, 0.88, 0.95], { segs: M.seg(10, 5) });
    if (!M.far) tube(M, copper, [[-3.9, 23.4, 0.0], [-4.7, 26.2, 0.1], [-5.3, 27.6, 0.25]], [2.3, 1.9, 1.5], { segs: M.seg(10, 5) }); // (the sleeve)
    M.with(() => {
      M.translate(-6.05, 0, 0.6);
      lathe(M, gold, [[0.55, 38.2], [0.62, 39.6], [0.85, 40.8], [1.4, 41.2]], { segs: M.seg(10, 5) }); // the handle + cup
      prism(M, gold, M.seg(14, 6), 2.0, 41.2, 41.55, { top: gold, bottom: gold, smooth: true });       // the balcony
      if (!M.far) prism(M, rail, M.seg(14, 6), 2.0, 41.55, 42.45, { smooth: true, uvU: 12 });
      lathe(M, gold, [[1.05, 41.55], [1.25, 42.4], [1.15, 43.4], [0.7, 44.6], [0.25, 45.6], [0, 46.1]], { segs: M.seg(12, 5), c: (t) => mix(GOLD, hex('#f2d27a'), t) }); // the flame
    });
    // the left arm bent down to the tablet
    const larm = [[4.2, 24.4, 0.0], [5.0, 21.5, -0.1], [5.3, 18.6, 0.1], [5.0, 18.9, 1.6], [4.4, 19.4, 2.7]];
    tube(M, copper, M.far ? [larm[0], larm[2], larm[4]] : larm, M.far ? [1.5, 1.0, 0.8] : [1.6, 1.25, 1.0, 0.85, 0.85], { segs: M.seg(9, 5) });
    // the tablet (7.19 x 4.14 x 0.6), its foot in her left hand, leaning back against the arm
    M.with(() => {
      M.translate(5.7, 19.6, 1.3); M.rotateY(-35);
      M.with(() => {
        // (tilt back ~20 degrees about the local x axis: built by hand)
        const t = (20 * Math.PI) / 180, ct = Math.cos(t), st = Math.sin(t);
        const P = (x, y, z) => [x, y * ct - z * st, y * st + z * ct];
        const w = 2.07, h = 3.6, d = 0.3;
        M.quad(tablet, P(-w, -h, d), P(w, -h, d), P(w, h, d), P(-w, h, d), { uv: [[0, 7.19], [4.14, 7.19], [4.14, 0], [0, 0]] });
        M.quad(copperP, P(w, -h, -d), P(-w, -h, -d), P(-w, h, -d), P(w, h, -d));
        M.quad(copperP, P(-w, h, d), P(w, h, d), P(w, h, -d), P(-w, h, -d));
        M.quad(copperP, P(w, -h, d), P(w, -h, -d), P(w, h, -d), P(w, h, d));
        M.quad(copperP, P(-w, -h, -d), P(-w, -h, d), P(-w, h, d), P(-w, h, -d));
      });
    });
    // the right foot stepping back (the heel raised) and the broken shackle at the left foot
    if (!M.far) {
      tube(M, copper, [[-1.9, 1.0, 3.6], [-1.9, 1.6, 4.9]], [1.0, 0.55], { segs: M.seg(8, 4), capTop: copperP });
      if (M.near) tube(M, copperP, [[1.0, 1.15, 4.7], [3.6, 1.15, 5.3]], [0.3, 0.3], { segs: 4 });
    }
  });

  // ---- placement data
  M.footprint(FORT_RING);
  M.solid(FORT_RING);
  M.proxy(FORT_RING, FH, { roofed: true });
  M.proxy(rect(-9, -9, 9, 9), 47, { roofed: true });
  M.spot('star', [0, 48, 6]);
  M.spot('coin', [0, FH + 0.2, 30]);
  M.spot('view', [20, 1.7, 75]);
  void around;
}
