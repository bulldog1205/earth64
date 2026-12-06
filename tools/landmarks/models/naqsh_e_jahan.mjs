// The Shah (Imam) Mosque on Naqsh-e Jahan Square, Isfahan (1629): the entrance portal on the square -- a tall
// pishtaq with a deep pointed recess flanked by two slim blue minarets -- and behind it the mosque turned 45 degrees
// to face Mecca: the courtyard with its two-storey tiled arcades, the sanctuary iwan with its own pair of minarets,
// and the great bulbous turquoise dome (52 m) on its tall drum, the two smaller domes of the side halls; every
// surface in blue haft-rangi tile with arabesques and white calligraphy bands. Positions and heights from the OSM
// building:parts (dome 52 m, minarets 48 m, portal 27 m, the courtyard and prayer hall blocks).
import { box, prism, polyFill, extrude, rect, ngon, archWall } from '../lib/shapes.mjs';
import { latheFn, onionFn, finial } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'naqsh_e_jahan', name: 'Shah Mosque (Naqsh-e Jahan Square)', wikidata: 'Q1065986',
  lat: 32.65481, lon: 51.67778, bearing: 0, heightM: 54,
  osm: ['relation/1627974', 'way/462926957', 'way/599146023', 'way/599146025', 'way/602161615', 'way/602161616', 'way/805110479', 'way/805110480', 'way/805110481', 'way/805110482', 'way/805110483', 'way/805110484', 'way/804961910', 'way/804961911'], refRadius: 150,
  lodM: { near: 55, mid: 140, far: 300 },
  budget: { near: 3200, mid: 1300, far: 500 },
  fit: { enabled: false }, // (the parts of a large complex: placed by their OSM positions)
};

const BLUE = hex('#1e5aa8'), TURQ = hex('#3aa7c2'), YELLOW = hex('#d6b04a'), WHITE = hex('#efeadd'), BRICK = hex('#b08a5c');
const TURN = 31.5; // (the mosque's axis to the qibla, in the model frame: the blocks are turned against the square)
const rot = (x, z, cx, cz, deg) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [cx + x * c - z * s, cz + x * s + z * c]; };

export function build(M) {
  M.tex('tile', () => { const c = new Canvas(32, 32, BLUE); const r = rng(3); c.map((x, y) => { const u = Math.abs(((x + 8) % 16) - 8), v = Math.abs(((y + 8) % 16) - 8); return u * u + v * v < 20 ? TURQ : (u + v === 9) ? YELLOW : null; }); for (let k = 0; k < 12; k++) c.ellipse(r() * 32, r() * 32, 0.8, 0.8, WHITE); c.fmt = 'ci4'; return c; });
  M.tex('arcade', () => { const c = new Canvas(16, 32, BLUE); for (const y of [2, 18]) { c.shape(c.archShape(2, 14, y + 13, y + 5, true), hex('#1b2f52')); c.rect(0, y - 2, 16, 1.5, WHITE); } c.fmt = 'ci4'; return c; });
  M.tex('dome', () => { const c = new Canvas(32, 32, TURQ); c.map((x, y, col) => { const t = (x + y * 0.6) % 8; return t < 1.2 ? YELLOW : t > 6.5 ? WHITE : null; }); c.fmt = 'ci4'; return c; });
  M.tex('portal', () => { const c = new Canvas(32, 64, BLUE); c.map((x, y) => ((x + y) % 5 === 0 ? TURQ : null)); c.shape(c.archShape(6, 26, 64, 24, true), hex('#22406a')); c.shape((x, y) => c.archShape(6, 26, 64, 24, true)(x, y) && (Math.floor(x / 2) + Math.floor(y / 2)) % 3 === 0, YELLOW); for (let x = 3; x < 30; x += 2) c.rect(x, 4, 1, 4, WHITE); c.fmt = 'ci4'; return c; });
  const tile = M.mat('tile', { tex: 'tile', texM: [5, 5] });
  const arcade = M.mat('arcade', { tex: 'arcade', texM: [5, 9], cmt: 2 });
  const domeM = M.mat('dome', { tex: 'dome', texM: [8, 8] });
  const portal = M.mat('portal', { tex: 'portal', texM: [19, 27], cms: 2, cmt: 2 });
  const brick = M.mat('brick', { color: BRICK });
  const turq = M.mat('turq', { color: TURQ });
  const gold = M.mat('gold', { color: YELLOW });
  const minaret = (x, z, h) => M.with(() => { M.translate(x, 0, z); prism(M, tile, M.near ? 12 : 6, 2.4, 0, h - 6, { r1: 2.0, uvU: 14 }); prism(M, turq, M.near ? 12 : 6, 3.0, h - 6, h - 4.6, { r1: 3.3, top: brick }); if (!M.far) prism(M, tile, M.near ? 10 : 6, 2.0, h - 4.6, h - 1.5, {}); latheFn(M, turq, onionFn(2.0, 2.2, h - 1.5, 2.2, { rTop: 0.1 }), 2, { segs: 6 }); M.colPrism(ngon(8, 2.4), 0, h - 6, { topKind: 'roof' }); });
  // the mosque's own frame (u along the courtyard's short axis, v towards the prayer hall), from the OSM courtyard
  // ring (way 599146023: 79 x 98 m, turned 31.5 degrees against the square)
  const L = (u, v) => rot(u, v, -8.5, 11.6, TURN);
  const box4 = (u0, v0, u1, v1) => { const r = [L(u0, v0), L(u1, v0), L(u1, v1), L(u0, v1)]; return signedArea(r) < 0 ? r : r.reverse(); };
  // ---- the courtyard enclosure (two-storey arcades, 9 m) and the winter halls on both sides
  const ring = box4(-39.5, -49, 39.5, 49);
  const iring = box4(-30.5, -40, 30.5, 8.4).reverse();
  extrude(M, brick, ring, -1, 9);
  extrude(M, arcade, iring, 0, 9);
  polyFill(M, tile, ring, 9, { holes: [iring.slice().reverse()] });
  polyFill(M, M.mat('pave', { color: hex('#c9bca4') }), iring.slice().reverse(), 0.1);
  M.colPrism(ring, -1, 9, { topKind: 'roof', top: false });
  for (const s of [-1, 1]) { const w = box4(s < 0 ? -66 : 39.5, -36, s < 0 ? -39.5 : 66, -4); extrude(M, brick, w, -1, 9, { top: tile }); M.colPrism(w, -1, 9, { topKind: 'roof' }); }
  // the domed vestibule behind the entrance portal (the entrance is turned against the mosque)
  const vest = box4(-31, -72, -11, -49);
  extrude(M, tile, vest, -1, 12, { top: brick }); M.colPrism(vest, -1, 12, { topKind: 'roof' });
  // ---- the prayer hall block (12 m), the great dome on its drum, the side domes
  const hall = box4(-23.7, 8.4, 16.3, 48.4);
  extrude(M, tile, hall, -1, 12, { top: brick });
  M.colPrism(hall, -1, 12, { topKind: 'roof' });
  M.with(() => {
    M.translate(-27, 0, 35);
    prism(M, tile, M.near ? 24 : 12, 14.2, 12, 28, { smooth: true });
    latheFn(M, domeM, onionFn(14.0, 16.6, 28, 22, { bulgeT: 0.32, rTop: 1.0, pow: 0.85 }), M.near ? 9 : M.mid ? 6 : 4, { segs: M.near ? 26 : M.mid ? 14 : 9 });
    if (!M.far) finial(M, gold, 50, 4, 0.8, { segs: 5, simple: !M.near });
  });
  for (const [x, z] of [[51, 23], [-50, -36]]) M.with(() => { M.translate(x, 0, z); prism(M, tile, M.near ? 12 : 8, 8.6, 9, 14, { smooth: true }); latheFn(M, domeM, onionFn(8.4, 9.0, 14, 8, { rTop: 0.5 }), M.near ? 4 : 2, { segs: M.near ? 14 : M.mid ? 8 : 6 }); });
  // ---- the sanctuary iwan (pishtaq, 27 m) facing the courtyard, between its two minarets (OSM: 48 m)
  M.with(() => { const [x, z] = L(-3.7, 8.4); M.translate(x, 0, z); M.rotateY(180 + TURN); M.translate(-15, 0, 0); if (M.far) M.quad(portal, [0, 0, 0], [30, 0, 0], [30, 27, 0], [0, 27, 0]); else archWall(M, portal, 0, 30, 0, 27, 6, [{ x: 15, w: 15, y: 0, h: 11, rise: 8, pointed: true }], { soffit: turq, segs: M.seg(8, 4), back: false, sides: true }); });
  minaret(0, 28, 48); minaret(-32, 8, 48);
  // ---- the entrance portal on the square (facing it, north-north-west) and its two minarets (42 m)
  M.with(() => { M.translate(13, 0, -64); M.rotateY(166); M.translate(-9.5, 0, 0); if (M.far) M.quad(portal, [0, 0, 0], [19, 0, 0], [19, 27, 0], [0, 27, 0]); else archWall(M, portal, 0, 19, 0, 27, 6, [{ x: 9.5, w: 10, y: 0, h: 11, rise: 6.5, pointed: true }], { soffit: turq, segs: M.seg(8, 4), back: false, sides: true }); });
  M.with(() => { M.translate(13, 0, -64); M.rotateY(166); M.colBox(-9.5, -1, -6, -4.5, 27, 0, { topKind: 'roof' }); M.colBox(4.5, -1, -6, 9.5, 27, 0, { topKind: 'roof' }); });
  minaret(21, -66, 42); minaret(5, -62, 42);

  // ---- placement
  M.footprint(ring);
  M.solid(ring); M.solid(vest); for (const s of [-1, 1]) M.solid(box4(s < 0 ? -66 : 39.5, -36, s < 0 ? -39.5 : 66, -4));
  M.proxy(ring, 9); M.proxy(ngon(12, 14, 0, -27, 35), 52);
  M.spot('view', [13, 1.7, -130]);
  void box;
}
