// The Moscow Kremlin (walls 1485-1495): the triangular red-brick fortress on the Borovitsky hill. Its walls with the
// swallowtail (Ghibelline) merlons and walkway, the towers with their stepped stages, white trim and green tent
// roofs -- the Spasskaya Tower on Red Square with its clock and ruby star, the Nikolskaya, Troitskaya and Senate
// towers --, inside the Senate with its green dome, the Cathedral Square (the Dormition, Archangel and
// Annunciation cathedrals with their gold and silver onion domes, the white Ivan the Great Bell Tower, 81 m), the
// Grand Kremlin Palace, the Arsenal, and Lenin's Mausoleum on Red Square. An area landmark: walls, towers and the
// named buildings come from OSM (tools/landmarks/data/moscow_kremlin.json, extracted from the OSM reference);
// the footprint is a band along the walls so the other OSM buildings inside stay as generic buildings.
import fs from 'node:fs';
import { box, prism, spire, lathe, extrude, polyFill, around, rect, ngon } from '../lib/shapes.mjs';
import { band, quadN, orb, offsetRing } from '../lib/facade.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea, simplifyRing } from '../../../web/js/n64/geom.js';

const D = JSON.parse(fs.readFileSync(new URL('../data/moscow_kremlin.json', import.meta.url), 'utf8'));
D.towers = D.towers.filter((t) => t.osm !== 'relation/1359250');   // (that ring is the Senate's dome drum)
// (simplified for the N64: the buildings' outlines to 1.5 m, towers to 0.8 m, walls to 1 m)
const simp = (r, tol) => { const o = simplifyRing(r, tol); return signedArea(o) > 0 ? o.reverse() : o; };
for (const t of D.towers) t.ring = simp(t.ring, 0.8);
for (const w of D.walls) w.ring = simp(w.ring, 1.0);
for (const [k, b] of Object.entries(D.buildings)) b.ring = simp(b.ring, k === 'mausoleum' ? 0.8 : 1.6);

export const SPEC = {
  id: 'moscow_kremlin', name: 'Moscow Kremlin', wikidata: 'Q133274',
  lat: 55.752, lon: 37.6175, bearing: 0, heightM: 81,
  osm: ['relation/1360641', ...D.towers.map((t) => t.osm), ...D.walls.map((w) => w.osm), ...Object.values(D.buildings).map((b) => b.osm)], refRadius: 420,
  lodM: { near: 60, mid: 200, far: 700 },
  area: true, // (the footprint is a band along the walls: the other OSM buildings inside stay generic)
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
  budget: { near: 9600, mid: 6400, far: 2500, collision: 2000 }, // (an area landmark: 2 km of walls, 17 towers, 9 buildings spread over 700 m: blocks cull what is off screen)
};

const BRICK = hex('#a6352a'), WHITE = hex('#efe9dc'), GREEN = hex('#4f7a5e'), GOLD = hex('#d6aa3c');
const RUBY = hex('#b0122d'), YELLOW = hex('#e3b546'), CLOCK = hex('#20304f'), GRANITE = hex('#5a2a26');
const centroid = (r) => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; };
const scaleRing = (r, s) => { const c = centroid(r); return r.map(([x, z]) => [c[0] + (x - c[0]) * s, c[1] + (z - c[1]) * s]); };
const size = (r) => { const xs = r.map((p) => p[0]), zs = r.map((p) => p[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)); };
const STARS = new Set(['Спасская башня', 'Никольская башня', 'Троицкая башня']);

export function build(M) {
  // ---- textures
  M.tex('brick', () => {
    const c = new Canvas(32, 32, BRICK);
    c.map((x, y, col) => (y % 4 === 0 ? scale(col, 0.85) : ((x + (Math.floor(y / 4) % 2) * 4) % 8 === 0 ? scale(col, 0.9) : scale(col, 0.96 + ((x * 7 + y * 13) % 9) * 0.01))));
    c.fmt = 'ci4'; return c;
  });
  M.tex('merlon', () => {
    // the swallowtail merlons with their loopholes, cut out against the sky (one merlon + gap = 3 m)
    const c = new Canvas(32, 32, BRICK);
    c.map((x, y, col) => (y % 4 === 0 ? scale(col, 0.85) : col));
    c.rect(13, 14, 2, 6, hex('#2a1a16'));
    c.cut((x, y) => x > 26 || (y < 8 && x > 9 && x < 17 && y < 8 - Math.abs(x - 13) * 0.0) && (y < 8 - (4 - Math.abs(x - 13)) * 1.6));
    c.fmt = 'ci4'; return c;
  });
  M.tex('tent', () => { const c = new Canvas(16, 32, GREEN); c.map((x, y, col) => (x % 8 < 1 ? scale(col, 1.3) : y % 6 === 0 ? scale(col, 0.85) : col)); c.fmt = 'ci4'; return c; });
  M.tex('white', () => { const c = new Canvas(32, 32, WHITE); c.ashlar(6, 16, 0.94, { seed: 3, vary: 0.03 }); for (let k = 0; k < 2; k++) { c.arch(3 + k * 16, 13 + k * 16, 26, 12, scale(WHITE, 0.8)); c.arch(5 + k * 16, 11 + k * 16, 25, 13, hex('#3d3a36')); } c.fmt = 'ci4'; return c; });
  M.tex('palace', () => {
    // a yellow palace bay with white pilasters, white window surrounds and a cornice (4 m x 8 m)
    const c = new Canvas(16, 32, YELLOW);
    // (strong ochre, thin white trim: the first pale version read as a grey office block from Red Square)
    c.rect(0, 0, 1, 32, WHITE).rect(15, 0, 1, 32, WHITE).rect(0, 0, 16, 1, WHITE).rect(0, 30, 16, 2, scale(YELLOW, 0.85));
    for (const y of [6, 19]) { c.rect(5, y, 6, 8, WHITE); c.rect(6, y + 1, 4, 6, hex('#2e3640')); }
    c.fmt = 'ci4'; return c;
  });
  M.tex('clock', () => {
    // the Spasskaya clock: a black-blue dial with gold numerals and hands in a white frame
    const c = new Canvas(32, 32, WHITE);
    c.ellipse(16, 16, 14, 14, GOLD); c.ellipse(16, 16, 12.5, 12.5, CLOCK);
    for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6; c.ellipse(16 + Math.cos(a) * 10, 16 + Math.sin(a) * 10, 1, 1, GOLD); }
    c.line(16, 16, 16, 7, 1.2, GOLD); c.line(16, 16, 22, 16, 1.6, GOLD);
    c.fmt = 'ci4'; return c;
  });
  const brick = M.mat('brick', { tex: 'brick', texM: [3, 3] });
  const merlon = M.mat('merlon', { tex: 'merlon', texM: [3, 2.4], layer: 'alpha', cull: false, cmt: 2 });
  const tent = M.mat('tent', { tex: 'tent', texM: [2, 4] });
  const whiteT = M.mat('whiteT', { tex: 'white', texM: [5, 5] });
  const palace = M.mat('palace', { tex: 'palace', texM: [4, 8] });
  const clock = M.mat('clock', { tex: 'clock', texM: [1, 1], cms: 2, cmt: 2 });
  const white = M.mat('white', { color: WHITE });
  const green = M.mat('green', { color: GREEN });
  const gold = M.mat('gold', { color: GOLD });
  const ruby = M.mat('ruby', { color: RUBY, emissive: 1 });
  const silver = M.mat('silver', { color: hex('#b9bcbd') });
  const granite = M.mat('granite', { color: GRANITE });
  const graniteD = M.mat('graniteD', { color: hex('#2a2422') });

  // ---- gaps: where OSM has no wall polygon between two neighbouring towers, a generic wall (4 m thick, 10 m)
  {
    const cs = D.towers.map((t) => ({ c: centroid(t.ring), s: size(t.ring) })), cc = centroid(cs.map((q) => q.c));
    cs.sort((a, b) => Math.atan2(a.c[1] - cc[1], a.c[0] - cc[0]) - Math.atan2(b.c[1] - cc[1], b.c[0] - cc[0]));
    const near = (p) => D.walls.some((w) => { const c = centroid(w.ring); return Math.hypot(c[0] - p[0], c[1] - p[1]) < size(w.ring) * 0.6 + 6; });
    for (let i = 0; i < cs.length; i++) {
      const a = cs[i], b = cs[(i + 1) % cs.length], L = Math.hypot(b.c[0] - a.c[0], b.c[1] - a.c[1]);
      if (L > 260 || near([(a.c[0] + b.c[0]) / 2, (a.c[1] + b.c[1]) / 2])) continue;
      const d = [(b.c[0] - a.c[0]) / L, (b.c[1] - a.c[1]) / L], n = [-d[1] * 2, d[0] * 2];
      const p0 = [a.c[0] + d[0] * a.s * 0.45, a.c[1] + d[1] * a.s * 0.45], p1 = [b.c[0] - d[0] * b.s * 0.45, b.c[1] - d[1] * b.s * 0.45];
      const ring = [[p0[0] + n[0], p0[1] + n[1]], [p1[0] + n[0], p1[1] + n[1]], [p1[0] - n[0], p1[1] - n[1]], [p0[0] - n[0], p0[1] - n[1]]];
      D.walls.push({ osm: null, h: 10, ring: signedArea(ring) > 0 ? ring.reverse() : ring });
    }
  }

  // ---- the walls: each OSM wall polygon extruded to its height, the walkway on top, merlons along its long sides
  for (const w of D.walls) {
    extrude(M, brick, w.ring, -2, w.h, { top: brick });
    M.colPrism(w.ring, -2, w.h, { topKind: 'floor' });
    if (M.far) continue;
    for (let i = 0; i < w.ring.length; i++) {
      const a = w.ring[i], b = w.ring[(i + 1) % w.ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l < 4) continue;
      M.quad(merlon, [a[0], w.h, a[1]], [b[0], w.h, b[1]], [b[0], w.h + 2.4, b[1]], [a[0], w.h + 2.4, a[1]], { uv: [[0, 2.4], [l, 2.4], [l, 0], [0, 0]] });
    }
  }

  // ---- the towers: stages scaled from the OSM ring, white trim, a green tent roof, a ruby star or a gilt vane
  for (const t of D.towers) {
    const r = t.ring, c = centroid(r), s = size(r), h = t.h, big = h >= 55;
    const y1 = big ? h * 0.4 : Math.max(h * 0.52, 8), y2 = big ? h * 0.56 : y1 + h * 0.1, y3 = big ? h * 0.68 : y2, yT = h * (STARS.has(t.name) ? 0.93 : 0.96);
    extrude(M, brick, r, -2, y1, { top: brick });
    if (M.near) band(M, white, r, y1 - 0.8, y1, 0.3, { under: false });
    if (!M.far && s > 8) for (let i = 0; i < r.length; i++) {
      const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (l > 3) M.quad(merlon, [a[0], y1, a[1]], [b[0], y1, b[1]], [b[0], y1 + 2.2, b[1]], [a[0], y1 + 2.2, a[1]], { uv: [[0, 2.4], [l, 2.4], [l, 0], [0, 0]] });
    }
    M.colPrism(r, -2, y1, { topKind: 'floor' });
    const r2 = scaleRing(r.length > 8 ? ngon(8, s * 0.5, 22.5, c[0], c[1]) : r, big ? 0.66 : 0.7);
    extrude(M, big ? brick : brick, r2, y1, y2, { top: white });
    if (M.near) band(M, white, r2, y2 - 0.6, y2, 0.25, { under: false });
    if (t.name === 'Спасская башня') {
      // the clock on all four faces of the second stage
      const half = (s * 0.66) / 2 + 0.12, cy = (y1 + y2) / 2 + 1.5, cr = 3.2;
      around(4, (a) => M.with(() => { M.translate(c[0], 0, c[1]); M.rotateY(a); M.quad(clock, [-cr, cy - cr, half], [cr, cy - cr, half], [cr, cy + cr, half], [-cr, cy + cr, half], { uv: [[0, 1], [1, 1], [1, 0], [0, 0]] }); }));
    }
    if (big && !M.far) for (const [rr, yy, hh] of [[r, y1, 5], [r2, y2, 4]]) for (const q of rr.length <= 8 ? rr : []) M.with(() => { M.translate(q[0], 0, q[1]); prism(M, white, 4, 0.5, yy, yy + hh * 0.4, { a0: 45 }); spire(M, white, 4, 0.5, yy + hh * 0.4, hh * 0.6, { a0: 45 }); if (M.near) spire(M, gold, 4, 0.12, yy + hh, 0.8, { a0: 45 }); });
    let rt = r2, yb = y2;
    if (big) {
      // the octagonal white arcaded stage
      const ro = s * 0.28;
      M.with(() => { M.translate(c[0], 0, c[1]); prism(M, M.far ? white : whiteT, 8, ro, y2, y3, { a0: 22.5, uvU: 10 }); });
      rt = ngon(8, ro, 22.5, c[0], c[1]); yb = y3;
      if (M.near) band(M, white, rt, y3 - 0.5, y3, 0.3, { under: false });
    }
    // the tent roof (8 sides on the big towers, 4 on the others), its apex finial
    M.with(() => {
      M.translate(c[0], 0, c[1]);
      const rr = big ? s * 0.26 : (size(rt) * 0.5) * Math.SQRT2 * 0.98;
      const ang = big ? 22.5 : (Math.atan2(rt[1][1] - rt[0][1], rt[1][0] - rt[0][0]) * 180) / Math.PI + 45;
      spire(M, tent, big ? 8 : 4, rr, yb, yT - yb, { a0: big ? 22.5 : -ang });
      if (STARS.has(t.name)) {
        // the ruby star: two crossed five-pointed stars (3.5 m), gilt edges
        for (const rot of [0, 90]) M.with(() => {
          M.rotateY(rot);
          const R = 1.8, yc = yT + 2.6, P = (k, rr2) => { const a = Math.PI / 2 + (k * Math.PI) / 5; return [Math.cos(a) * rr2, yc + Math.sin(a) * rr2, 0]; };
          for (let k = 0; k < 10; k++) M.tri(ruby, { p: [0, yc, 0] }, { p: P(k, k % 2 ? R * 0.42 : R) }, { p: P(k + 1, (k + 1) % 2 ? R * 0.42 : R) }, {});
          if (!M.far) for (let k = 0; k < 10; k++) M.tri(ruby, { p: [0, yc, 0] }, { p: P(k + 1, (k + 1) % 2 ? R * 0.42 : R) }, { p: P(k, k % 2 ? R * 0.42 : R) }, {});
        });
        prism(M, gold, 4, 0.15, yT, yT + 1, { a0: 45 });
      } else if (!M.far) { prism(M, gold, 4, 0.1, yT, yT + 2.2, { a0: 45 }); orb(M, gold, 0.3, yT + 1.2, { segs: 4 }); }
      M.colPrism(rt.map(([x, z]) => [x - c[0], z - c[1]]), yb, yb + 0.1, { topKind: 'roof' });
    });
  }

  // ---- buildings: the Senate (yellow, the green dome), the cathedrals, Ivan the Great, the palace, the arsenal
  const B = D.buildings;
  const yellowBlock = (b, h, roofH) => {
    let u = 0; const r = b.ring;
    for (let i = 0; i < r.length; i++) { const a = r[i], q = r[(i + 1) % r.length], l = Math.hypot(q[0] - a[0], q[1] - a[1]); (M.near ? (A, Bq, C, Dq, uv) => quadN(M, palace, A, Bq, C, Dq, { uv, cell: 20 }) : (A, Bq, C, Dq, uv) => M.quad(palace, A, Bq, C, Dq, { uv }))([a[0], -2, a[1]], [q[0], -2, q[1]], [q[0], h, q[1]], [a[0], h, a[1]], [[u, h + 2], [u + l, h + 2], [u + l, 0], [u, 0]]); u += l; }
    if (M.near) band(M, white, r, h - 0.6, h + 0.3, 0.35, { under: false });
    // the green sheet-metal roof: a hipped slope 4 m in, then flat (the Senate's, the Arsenal's)
    const rs = simp(r, 3), inner = offsetRing(rs, -roofH);
    for (let i = 0; i < rs.length; i++) { const a = rs[i], b = rs[(i + 1) % rs.length], A = inner[i], B = inner[(i + 1) % rs.length]; M.quad(green, [a[0], h + 0.3, a[1]], [A[0], h + 3, A[1]], [B[0], h + 3, B[1]], [b[0], h + 0.3, b[1]], { flip: true }); }
    polyFill(M, green, inner, h + 3);
    M.colPrism(r, -2, h + 0.3, { topKind: 'roof' });
  };
  if (B.senate) {
    yellowBlock(B.senate, 21, 4);
    const [x, z] = [105, -136];   // the dome drum over the corner rotunda (OSM: 26.8 m across, 25 m)
    M.with(() => { M.translate(x, 0, z); prism(M, palace, M.near ? 16 : 10, 12.4, 18, 25, { uvU: 78 }); lathe(M, green, [[12.6, 25], [11, 29], [7, 32.5], [2, 34], [0.01, 34.3]], { segs: M.near ? 16 : 10 }); prism(M, white, 8, 1.6, 34, 37.5, { a0: 22.5 }); lathe(M, green, [[1.7, 37.5], [0.01, 39]], { segs: 8 }); if (!M.far) prism(M, gold, 4, 0.08, 39, 45, { a0: 45 }); M.colPrism(ngon(10, 12.4, 0), 18, 25, { topKind: 'roof' }); });
  }
  const onion = (x, z, y, r, mat, h = r * 2) => M.with(() => { M.translate(x, 0, z); const segs = M.near ? 8 : M.mid ? 6 : 4; prism(M, white, segs, r * 0.72, y - r * 1.8, y, { smooth: !M.far }); lathe(M, mat, !M.near ? [[r * 0.8, y], [r, y + h * 0.3], [r * 0.5, y + h * 0.68], [0.05, y + h]] : [[r * 0.75, y], [r * 1.0, y + h * 0.3], [r * 0.7, y + h * 0.6], [r * 0.15, y + h * 0.88], [0.05, y + h]], { segs }); if (!M.far) { prism(M, gold, 4, 0.08, y + h, y + h + 2, { a0: 45 }); box(M, gold, -0.5, y + h + 1.2, -0.05, 0.5, y + h + 1.35, 0.05); } });
  const cathedral = (b, h, domes) => {
    extrude(M, whiteT, b.ring, -2, h, {});
    polyFill(M, M.far ? white : gold, simp(b.ring, 3), h);
    M.colPrism(b.ring, -2, h, { topKind: 'roof' });
    const c = centroid(b.ring);
    for (const [dx, dz, y, r, mat] of domes(c)) onion(c[0] + dx, c[1] + dz, y, r, mat);
  };
  if (B.dormition) cathedral(B.dormition, 21, () => [[0, 0, 31, 3.8, gold], [-7, -7, 28, 2.8, gold], [7, -7, 28, 2.8, gold], [-7, 7, 28, 2.8, gold], [7, 7, 28, 2.8, gold]]);
  if (B.archangel) cathedral(B.archangel, 20, () => [[0, -3, 30, 3.6, gold], [-6, -9, 27, 2.6, silver], [6, -9, 27, 2.6, silver], [-6, 3, 27, 2.6, silver], [6, 3, 27, 2.6, silver]]);
  if (B.annunciation) cathedral(B.annunciation, 15, () => [[0, 0, 24, 2.6, gold], [-4.5, -4.5, 21, 1.8, gold], [4.5, -4.5, 21, 1.8, gold], [-4.5, 4.5, 21, 1.8, gold], [4.5, 4.5, 21, 1.8, gold]]);
  // Ivan the Great Bell Tower (81 m): white octagonal tiers, arcaded belfries, the gold dome; its belfry annex
  M.with(() => {
    M.translate(44, 0, 142);
    prism(M, whiteT, 8, 8.2, -2, 25, { a0: 22.5, uvU: 40 }); prism(M, whiteT, 8, 6.8, 25, 46, { a0: 22.5, uvU: 34 }); prism(M, whiteT, 8, 5.6, 46, 51.5, { a0: 22.5, uvU: 28 });
    prism(M, white, M.near ? 12 : 8, 4.4, 51.5, 66, { smooth: true });
    if (!M.far) for (const [y, r] of [[25, 8.2], [46, 6.8], [51.5, 5.6]]) band(M, white, ngon(8, r, 22.5), y - 0.5, y + 0.3, 0.4, { under: false });
    lathe(M, gold, [[4.5, 66], [4.8, 68.5], [3.6, 72], [1.4, 74.5], [0.3, 75.5]], { segs: M.near ? 12 : 8 });
    prism(M, gold, 4, 0.12, 75.5, 81, { a0: 45 }); if (!M.far) box(M, gold, -1.1, 79.2, -0.08, 1.1, 79.4, 0.08);
    M.colPrism(ngon(8, 8.2, 22.5), -2, 25, { topKind: 'roof' }); M.colPrism(ngon(8, 6.8, 22.5), 25, 46, { topKind: 'roof' });
  });
  if (B.belfry) { const c = centroid(B.belfry.ring); extrude(M, whiteT, B.belfry.ring, -2, 41, {}); M.with(() => { M.translate(c[0], 0, c[1]); spire(M, green, 4, size(B.belfry.ring) * 0.55, 41, 9, { a0: 45 }); onion(0, 0, 50, 1.6, gold); }); M.colPrism(B.belfry.ring, -2, 41, { topKind: 'roof' }); }
  if (B.palace) yellowBlock(B.palace, 24, 6);
  if (B.arsenal) yellowBlock(B.arsenal, 16, 4);
  // Lenin's Mausoleum on Red Square: stepped dark red / black granite
  if (B.mausoleum) {
    const r = B.mausoleum.ring;
    for (const [s, y0, y1, mat] of [[1, -1, 3.5, granite], [0.86, 3.5, 4.2, graniteD], [0.72, 4.2, 7, granite], [0.56, 7, 7.6, graniteD], [0.42, 7.6, 10, granite], [0.3, 10, 12, graniteD]]) {
      const rr = scaleRing(r, s); extrude(M, mat, rr, y0, y1, { top: mat });
    }
    M.colPrism(r, -1, 3.5, { topKind: 'floor' });
  }

  // ---- placement: the footprint is a band along the walls (the other buildings inside stay generic)
  const cs = D.towers.map((t) => centroid(t.ring)), cc = centroid(cs);
  cs.sort((a, b) => Math.atan2(a[1] - cc[1], a[0] - cc[0]) - Math.atan2(b[1] - cc[1], b[0] - cc[0]));
  const outer = cs.map(([x, z]) => { const d = Math.hypot(x - cc[0], z - cc[1]); return [cc[0] + ((x - cc[0]) * (d + 9)) / d, cc[1] + ((z - cc[1]) * (d + 9)) / d]; });
  const inner = cs.map(([x, z]) => { const d = Math.hypot(x - cc[0], z - cc[1]); return [cc[0] + ((x - cc[0]) * (d - 9)) / d, cc[1] + ((z - cc[1]) * (d - 9)) / d]; });
  // (one ring: round the outside, a slit, back round the inside)
  const bandRing = [...outer, outer[0], [inner[0][0], inner[0][1] + 0.01], ...inner.slice().reverse()];
  M.footprint(signedArea(bandRing) > 0 ? bandRing.slice().reverse() : bandRing);
  for (const w of D.walls) M.solid(w.ring);
  for (const t of D.towers) M.solid(t.ring);
  for (const b of Object.values(B)) M.solid(b.ring);
  for (const t of D.towers) M.proxy(t.ring, t.h * 0.6);
  for (const w of D.walls) M.proxy(w.ring, w.h, { roofed: false });

  M.spot('view', [300, 1.7, -160]);
  void lathe; void rect; void mix;
}
