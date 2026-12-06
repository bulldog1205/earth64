// The Registan, Samarkand: three madrasas framing the square. Ulugh Beg (1420, west), Sher-Dor (1636, east, its
// pishtaq with the tiger-and-sun mosaic, two ribbed turquoise domes) and Tilya-Kori (1660, north, the wide
// two-storey facade and its turquoise dome). Each a buff-brick block faced with blue, turquoise and ochre tile
// mosaic, a towering pishtaq (iwan portal, 35 m) at the centre, slender minarets at the front corners. Positions
// and turns from the OSM building:parts (the minarets 31-33 m, the pishtaqs, the domes).
import { box, prism, lathe, polyFill, extrude, rect, ngon, archWall } from '../lib/shapes.mjs';
import { latheFn, onionFn } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'registan', name: 'Registan', wikidata: 'Q194235',
  lat: 39.65472, lon: 66.97556, bearing: 0, heightM: 35,
  osm: ['way/1296464127', 'way/1296464139', 'way/1296476628', 'way/1296455126', 'way/1296455129', 'way/1296455130', 'way/1296455132', 'way/1296464135', 'way/1296464136', 'way/1296464137', 'way/1296464138', 'way/1296455133', 'way/1296455135', 'way/1296455136', 'way/1296476629', 'way/1296476633', 'way/1296476634', 'way/1296476618'], refRadius: 150,
  lodM: { near: 60, mid: 150, far: 320 },
  budget: { near: 4600, mid: 2000, far: 700 },
  fit: { enabled: false }, // (three separate madrasas round an open square: placed by their OSM positions)
};

const BRICK = hex('#c9a77a'), BLUE = hex('#1f4f8f'), TURQ = hex('#2f9fb0'), OCHRE = hex('#d9a441'), WHITE = hex('#ece6d6');
// the madrasas: [front centre x, z, turn (rotateY), facade width, depth, wall height, pishtaq width, height, minaret height, domes [x, z (local), r, kind]]
const MAD = [
  { id: 'ub', p: [-17, 1], turn: -100.5, w: 56, d: 82, h: 17, pw: 24, ph: 35, mh: 33, domes: [[-18, -14, 6.5], [18, -14, 6.5]] },
  { id: 'sd', p: [50, -16], turn: 78, w: 57, d: 64, h: 17, pw: 24, ph: 33, mh: 31, domes: [[-18, -9, 7.5], [18, -9, 7.5]], tiger: true },
  { id: 'tk', p: [3, -53], turn: -11, w: 75, d: 66, h: 14, pw: 26, ph: 30, mh: 0, domes: [[-30, -18, 8.5]] },
];

export function build(M) {
  M.tex('tile', () => {
    // girih tile mosaic on brick: a lattice of blue stars with turquoise and ochre, brick between
    const c = new Canvas(32, 32, BRICK);
    c.map((x, y) => { const u = Math.abs(((x + 8) % 16) - 8), v = Math.abs(((y + 8) % 16) - 8); return u + v < 5 ? BLUE : Math.abs(u - v) < 1.2 ? TURQ : (u < 1 || v < 1) ? OCHRE : null; });
    c.rect(0, 30, 32, 2, scale(BRICK, 0.8));
    c.fmt = 'ci4'; return c;
  });
  M.tex('niche', () => { const c = new Canvas(16, 32, BRICK); c.shape(c.archShape(2, 14, 30, 10, true), BLUE); c.arch(4, 12, 30, 12, hex('#21304a'), true); c.rect(0, 0, 16, 4, TURQ); c.fmt = 'ci4'; return c; });
  const pish = (tiger) => () => {
    const c = new Canvas(32, 64, BLUE);
    c.map((x, y) => ((x + y) % 6 === 0 ? TURQ : (x - y + 64) % 6 === 0 ? OCHRE : null));
    c.rect(2, 2, 28, 60, scale(BLUE, 1.1));
    c.shape(c.archShape(6, 26, 64, 22, true), hex('#1c2b45'));
    c.shape((x, y) => c.archShape(6, 26, 64, 22, true)(x, y) && !c.archShape(8, 24, 64, 24, true)(x, y), TURQ);
    for (let x = 3; x < 30; x += 2) c.rect(x, 4, 1, 4, WHITE); // (the calligraphy band)
    if (tiger) for (const s of [-1, 1]) { const x = 16 + s * 11; c.ellipse(x, 15, 2.6, 1.4, OCHRE); c.ellipse(x + s * 2.2, 13.5, 1.4, 1.4, OCHRE); c.ellipse(x + s * 3.8, 11, 1.6, 1.6, hex('#f2d27a')); }
    c.fmt = 'ci4'; return c;
  };
  M.tex('pish', pish(false)); M.tex('pishT', pish(true));
  M.tex('dome', () => { const c = new Canvas(16, 32, TURQ); c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.75) : y < 8 && (x + y) % 3 === 0 ? BLUE : null)); c.fmt = 'ci4'; return c; });
  const tile = M.mat('tile', { tex: 'tile', texM: [6, 6] });
  const niche = M.mat('niche', { tex: 'niche', texM: [5, 9], cmt: 2 });
  const domeM = M.mat('dome', { tex: 'dome', texM: [2.5, 6] });
  const brick = M.mat('brick', { color: BRICK });
  const blue = M.mat('blue', { color: BLUE });
  const turq = M.mat('turq', { color: TURQ });

  for (const m of MAD) M.with(() => {
    M.translate(m.p[0], 0, m.p[1]); M.rotateY(m.turn);
    const hw = m.w / 2;
    // the block: the front with niches, the sides and back tiled brick, the flat roof
    M.quad(niche, [-hw, 0, 0], [hw, 0, 0], [hw, m.h, 0], [-hw, m.h, 0], { uv: [[0, 9], [m.w, 9], [m.w, 9 - m.h * 9 / 9], [0, 0]].map(([u, v], k) => [u, k < 2 ? m.h : 0]) });
    for (const [a, b] of [[[hw, 0], [hw, -m.d]], [[hw, -m.d], [-hw, -m.d]], [[-hw, -m.d], [-hw, 0]]]) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); M.quad(tile, [a[0], -1, a[1]], [b[0], -1, b[1]], [b[0], m.h, b[1]], [a[0], m.h, a[1]], { uv: [[0, m.h + 1], [l, m.h + 1], [l, 0], [0, 0]] }); }
    polyFill(M, brick, rect(-hw, -m.d, hw, 0), m.h);
    M.colBox(-hw, -1, -m.d, hw, m.h, 0, { topKind: 'roof' });
    // the pishtaq (a deep iwan arch) in front of the centre
    const pw = m.pw / 2;
    M.with(() => {
      M.translate(-pw, 0, 2.2);
      if (M.far) M.quad(M.mat(m.tiger ? 'pishT' : 'pish', { tex: m.tiger ? 'pishT' : 'pish', texM: [m.pw, m.ph], cms: 2, cmt: 2 }), [0, 0, 0], [m.pw, 0, 0], [m.pw, m.ph, 0], [0, m.ph, 0]);
      else archWall(M, M.mat(m.tiger ? 'pishT' : 'pish', { tex: m.tiger ? 'pishT' : 'pish', texM: [m.pw, m.ph], cms: 2, cmt: 2 }), 0, m.pw, 0, m.ph, 7, [{ x: pw, w: m.pw * 0.55, y: 0, h: m.ph * 0.42, rise: m.pw * 0.32, pointed: true }], { soffit: blue, segs: M.seg(8, 4), back: false, sides: true });
    });
    M.colBox(-pw, -1, -4.8, -pw * 0.55, m.ph, 2.2, { topKind: 'roof' }); M.colBox(pw * 0.55, -1, -4.8, pw, m.ph, 2.2, { topKind: 'roof' });
    // the minarets at the front corners
    if (m.mh) for (const s of [-1, 1]) M.with(() => {
      M.translate(s * (hw + 1), 0, -1.5);
      prism(M, tile, M.near ? 12 : 6, 2.6, -1, m.mh - 3, { r1: 2.2, uvU: 14 });
      prism(M, turq, M.near ? 12 : 6, 3.0, m.mh - 3, m.mh - 1.2, { r1: 3.3, top: brick });
      if (!M.far) prism(M, brick, 8, 2.2, m.mh - 1.2, m.mh, { r1: 1.2 });
      M.colPrism(ngon(8, 2.6), -1, m.mh - 3, { topKind: 'roof' });
    });
    // the ribbed turquoise domes on their drums
    for (const [dx, dz, r] of m.domes) M.with(() => {
      M.translate(dx, 0, dz);
      prism(M, tile, M.near ? 16 : 8, r * 0.95, m.h, m.h + r * 0.8, { smooth: true });
      latheFn(M, domeM, onionFn(r, r * 1.12, m.h + r * 0.8, r * 1.7, { bulgeT: 0.35, rTop: r * 0.06, pow: 0.85 }), M.near ? 6 : 3, { segs: M.near ? 20 : M.mid ? 12 : 8 });
    });
  });
  // the square's paving between them
  polyFill(M, M.mat('pave', { color: hex('#b8a98c') }), rect(-14, -50, 40, 50), 0.15);

  // ---- placement
  M.footprint(rect(-105, -95, 75, 60));
  for (const m of MAD) M.solid((() => { const a = (m.turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return rect(-m.w / 2, -m.d, m.w / 2, 3).map(([x, z]) => [m.p[0] + x * c - z * s, m.p[1] + x * s + z * c]); })());
  for (const m of MAD) M.proxy((() => { const a = (m.turn * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return rect(-m.w / 2, -m.d, m.w / 2, 0).map(([x, z]) => [m.p[0] + x * c - z * s, m.p[1] + x * s + z * c]); })(), m.h);
  M.spot('star', [13, 0.4, 0]);
  M.spot('view', [13, 1.7, 45]);
  void box; void lathe; void mix; void rng;
}
