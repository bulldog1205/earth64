// Dome of the Rock (Qubbat as-Sakhra), Jerusalem (691/692, re-tiled under Suleiman, gilded 1965 / 1993): a regular
// octagon (sides 20.6 m, walls 12 m) clad in marble below and blue-turquoise-white Ottoman tiles above, a blue
// calligraphy band round the top, five pointed windows on each side; a low lead roof up to the drum (16 windows,
// tiles, a calligraphy band) and the gilded dome (20 m across, 35.3 m) with its crescent finial (37 m); four
// entrance porches with arcades at the doors. Octagon from OSM (way 4709536): its flats face 81.7 / 171.7 ...
// (bearing -8.3: the model's +z door is the south one, the Qibla side).
import { prism, lathe, polyFill, extrude, ngon, rect, box, archWall } from '../lib/shapes.mjs';
import { latheFn, finial } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'dome_of_the_rock', name: 'Dome of the Rock', wikidata: 'Q172077',
  lat: 31.778018, lon: 35.235296, bearing: -8.3, heightM: 37,
  osm: ['way/4709536', 'way/291836699'], refRadius: 90,
  lodM: { near: 50, mid: 130, far: 280 },
  budget: { near: 3200, mid: 1300, far: 450 },
  fit: { maxShiftM: 3, maxTurnDeg: 3 },
};

const GOLD = hex('#d8a93a'), GOLD_D = hex('#9b7425'), BLUE = hex('#2c5fa4'), TURQ = hex('#3b97b0'), TWHITE = hex('#e9ece6');
const MARBLE = hex('#e3ddd0'), STONE = hex('#cfc3a8'), CALLI = hex('#1f3d7a'), LEAD = hex('#7a8088');
const R = 26.0, WALL = 11.6, PAR = 12.6;     // the octagon's circumradius, wall top, parapet
const DR = 11.9, D0 = 13.6, D1 = 22.4;       // the drum
const side = 2 * R * Math.sin(Math.PI / 8);  // 19.9 m
const apo = R * Math.cos(Math.PI / 8);       // 24.0 m

export function build(M) {
  // ---- textures
  // the octagon's side (one window bay 4 m x 12.6 m): marble dado with panels, the tiled upper wall with a pointed
  // window (grille), turquoise-blue tile pattern, the calligraphy band at the top
  M.tex('bay', () => {
    const c = new Canvas(16, 64, BLUE);
    const r = rng(3);
    c.map((x, y) => { const u = x % 4, v = y % 4; return (u + v) % 4 === 0 ? TWHITE : (u === 2 || v === 2) ? TURQ : BLUE; });
    c.rect(0, 40, 16, 24, MARBLE).rect(1, 42, 14, 20, scale(MARBLE, 0.92)).rect(2, 43, 12, 18, mix(MARBLE, hex('#c9b99a'), 0.4));
    c.rect(0, 39, 16, 1, TWHITE);
    // the window: pointed arch, a frame of white tile, the dark grille
    c.arch(3, 13, 34, 14, TWHITE, true); c.arch(4, 12, 34, 15, hex('#1d2a3a'), true);
    c.map((x, y, col) => (y > 15 && y < 34 && x > 4 && x < 12 && (x + y) % 3 === 0 ? mix(col, TURQ, 0.5) : null));
    // the calligraphy band
    c.rect(0, 0, 16, 7, CALLI).rect(0, 7, 16, 1, TWHITE);
    for (let x = 0.5; x < 16; x += 1.6) c.rect(x, 1.5 + r() * 1.5, 0.7, 2 + r() * 2.5, TWHITE);
    c.fmt = 'ci4'; return c;
  });
  // the drum: 16 windows with tile panels between, the calligraphy band
  M.tex('drum', () => {
    const c = new Canvas(32, 32, BLUE);
    c.map((x, y) => ((x + y) % 4 === 0 ? TWHITE : (x % 4 === 2 || y % 4 === 2) ? TURQ : BLUE));
    c.arch(9, 23, 27, 12, TWHITE, true); c.arch(10, 22, 27, 13, hex('#1d2a3a'), true);
    c.rect(0, 0, 32, 6, CALLI).rect(0, 6, 32, 1, TWHITE).rect(0, 28, 32, 4, TWHITE);
    for (let x = 0.5; x < 32; x += 1.7) c.rect(x, 1.5, 0.8, 3, TWHITE);
    c.fmt = 'ci4'; return c;
  });
  // the gold dome: gilded with faint ribs and a sheen gradient
  M.tex('gold', () => { const c = new Canvas(16, 32, GOLD); c.map((x, y) => mix(scale(GOLD, 1.12), GOLD_D, 0.15 + 0.4 * (y / 32))); c.map((x, y, col) => (x % 8 === 0 ? scale(col, 0.88) : null)); c.fmt = 'ci4'; return c; });
  M.tex('lead', () => { const c = new Canvas(16, 16, LEAD); c.map((x, y, col) => (x % 4 === 0 ? scale(col, 1.12) : null)); c.fmt = 'ci4'; return c; });
  M.tex('paving', () => { const c = new Canvas(32, 32, STONE); c.ashlar(8, 16, 0.86, { seed: 6, vary: 0.06 }).grain(0.05, 2, 3); c.fmt = 'ci4'; return c; });
  // the porch arcade (pointed arches on columns, open: cut-out)
  M.tex('porch', () => { const c = new Canvas(32, 32, MARBLE); c.cut((x, y) => { const k = x % 16; return y > 8 && k > 2 && k < 14 && c.archShape(2, 14, 33, 14, true)(k, y); }); c.rect(0, 0, 32, 6, BLUE).rect(0, 0, 32, 1.5, TWHITE); c.fmt = 'ci4'; return c; });

  const bay = M.mat('bay', { tex: 'bay', texM: [side / 5, PAR], cmt: 2 });
  const drum = M.mat('drum', { tex: 'drum', texM: [(2 * Math.PI * DR) / 16, D1 - D0], cmt: 2 });
  const gold = M.mat('gold', { tex: 'gold', texM: [8, 16] });
  const goldP = M.mat('goldP', { color: GOLD });
  const lead = M.mat('lead', { tex: 'lead', texM: [3, 3] });
  const pave = M.mat('paving', { tex: 'paving', texM: [4, 4] });
  const marble = M.mat('marble', { color: MARBLE });
  const blue = M.mat('blue', { color: BLUE });
  const porch = M.mat('porch', { tex: 'porch', texM: [6, 5], layer: 'alpha', cull: false, cmt: 2 });
  const white = M.mat('white', { color: TWHITE });

  // ---- the platform's paving around it (a raised step, 0.4 m) and the octagon
  const oct = ngon(8, R, 22.5);
  polyFill(M, pave, ngon(8, R + 9, 22.5), 0.4);
  extrude(M, pave, ngon(8, R + 9, 22.5), -1.5, 0.4);
  extrude(M, bay, oct, 0.4, PAR);
  if (!M.far) {
    // the parapet: a crenellated band (merlons as a stepped top) - a thin cornice and small merlons near
    extrude(M, white, ngon(8, R + 0.25, 22.5), PAR - 0.3, PAR);
    if (M.near) for (let k = 0; k < 8; k++) M.with(() => {
      M.rotateY(22.5 + k * 45 + 22.5);
      for (let i = 0; i < 9; i++) { const x = -side / 2 + (side * (i + 0.5)) / 9; box(M, white, x - 0.45, PAR, apo - 0.35, x + 0.45, PAR + 0.7, apo + 0.05, { skip: { bottom: true } }); }
    });
  }
  // ---- the lead roof from the parapet up to the drum
  const roofRing = ngon(8, R - 0.4, 22.5);
  const n = M.near ? 32 : M.mid ? 20 : 12;
  // (a cone from the octagon to the drum's circle: one band of quads, each octagon side meeting n/8 drum segments)
  for (let k = 0; k < 8; k++) {
    const a = roofRing[k], b = roofRing[(k + 1) % 8];
    const per = n / 8;
    for (let i = 0; i < per; i++) {
      const t0 = i / per, t1 = (i + 1) / per;
      const p0 = [a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], p1 = [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1];
      const ang = (p) => Math.atan2(p[1], p[0]);
      const q0 = [Math.cos(ang(p0)) * DR, Math.sin(ang(p0)) * DR], q1 = [Math.cos(ang(p1)) * DR, Math.sin(ang(p1)) * DR];
      M.quad(lead, [p1[0], WALL + 0.6, p1[1]], [p0[0], WALL + 0.6, p0[1]], [q0[0], D0, q0[1]], [q1[0], D0, q1[1]], { flip: true });
    }
  }
  // ---- the drum, its cornice, the gilded dome and the finial with its crescent
  lathe(M, drum, [[DR, D0], [DR, D1]], { segs: n, uvU: 2 * Math.PI * DR });
  lathe(M, white, [[DR, D1], [DR + 0.5, D1 + 0.4], [DR - 0.6, D1 + 0.7]], { segs: n });
  latheFn(M, gold, (t) => { const a = t * (Math.PI / 2); const r = (DR - 0.7) * (Math.cos(a) + 0.12 * Math.sin(2 * a)) * (1 - 0.06 * t * t); return [Math.max(0.35, r), D1 + 0.7 + 12.2 * Math.sin(a) + (t > 0.97 ? 0.3 : 0)]; }, M.near ? 10 : M.mid ? 7 : 5, { segs: n, uvU: 2 * Math.PI * DR });
  finial(M, goldP, 35.3, 2.4, 0.45, { segs: M.near ? 8 : 5, crescent: true, simple: !M.near });
  M.colPrism(oct, 0, PAR, { topKind: 'roof' });
  M.colPrism(ngon(16, DR), PAR, D1, { topKind: 'roof' });
  M.colPrism(ngon(12, DR - 1.5), D1, 30, { topKind: 'roof' });

  // ---- the four porches at the doors (+-x, +-z): a projecting block with an open arcade, its tiled cornice
  if (!M.far) for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    M.translate(0, 0, apo);
    const pw = 4.6, pd = 4.2, ph = 7.2;
    box(M, blue, -pw, ph, 0, pw, ph + 1.2, pd, { skip: { n: true } });
    M.quad(porch, [-pw, 0.4, pd], [pw, 0.4, pd], [pw, ph, pd], [-pw, ph, pd], { uv: [[0, ph], [2 * pw, ph], [2 * pw, 0], [0, 0]] });
    for (const s of [-1, 1]) M.quad(porch, [s * pw, 0.4, 0], [s * pw, 0.4, pd], [s * pw, ph, pd], [s * pw, ph, 0], { uv: [[0, ph], [pd, ph], [pd, 0], [0, 0]] });
    // the door in the wall behind
    M.quad(M.mat('door', { color: hex('#4a3520') }), [-1.6, 0.4, 0.05], [1.6, 0.4, 0.05], [1.6, 5, 0.05], [-1.6, 5, 0.05]);
    M.colBox(-pw, ph, 0, pw, ph + 1.2, pd, { topKind: 'roof' });
  });
  else for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); box(M, blue, -4.6, 7.2, apo, 4.6, 8.4, apo + 4.2, { skip: { n: true, bottom: true } }); });

  // ---- placement
  M.footprint(oct);
  M.solid(oct);
  M.proxy(oct, PAR); M.proxy(ngon(12, DR), 35);
  M.colFloor(ngon(8, R + 9, 22.5), 0.4, 'floor');
  M.spot('view', [0, 1.7, 70]);
  void rect; void archWall; void prism;
}
