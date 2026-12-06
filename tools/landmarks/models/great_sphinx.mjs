// The Great Sphinx of Giza (~2500 BC): a recumbent lion with a pharaoh's head, carved in place from the layered
// limestone of the plateau, facing due east: 73.5 m long, 19 m wide, 20.2 m to the head; the nemes headdress with
// its lappets on the shoulders, the eroded face without nose or beard, the long outstretched front paws with the
// Dream Stela between them, the horizontal erosion bands of the body and the paler restoration blocks round its
// base. Outline and parts: OSM ways 540058405 (all), 24585237 (body), 540058406 (paws), 540058407 (head); the paws
// point to +z (front_deg 90).
import { box, extrude, polyFill, rect } from '../lib/shapes.mjs';
import { loft } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'great_sphinx', name: 'Great Sphinx of Giza', wikidata: 'Q131013',
  lat: 29.97527, lon: 31.13768, bearing: -90, heightM: 20.2,
  osm: ['way/540058405', 'relation/7728526', 'way/24585237', 'way/540058406', 'way/540058407'], refRadius: 90,
  lodM: { near: 60, mid: 160, far: 320 },
};

const HEAD = hex('#c9a57a'), BODY = hex('#b89065'), RESTO = hex('#d6bf98'), SHADOW = hex('#7d6447');
const OUT = [[10.6, -19.3], [10.7, -37.3], [8.5, -41.2], [5.9, -43.8], [3.7, -45.2], [1.1, -45.8], [-1.4, -45.6], [-4.2, -44], [-6.8, -41.8], [-8.2, -37.7], [-8.2, -19.2], [-3.9, -18.5], [-4.2, 0.5], [-4.8, 2], [-7.7, 3.2], [-7, 10.5], [-6.7, 27.8], [-5.9, 29], [-4.5, 29.3], [-2.6, 28.8], [-1.8, 27.9], [-1.5, 14.2], [-0.2, 13.4], [2.8, 13.4], [3.8, 14.2], [3.7, 27.7], [4.7, 29.1], [5.9, 29.3], [7.2, 29.1], [8, 28], [8.8, 10.9], [10.1, 2.7], [8.4, 1.9], [7, -0.6], [7.2, -18.3]]; // (OSM way 540058405)
const BODYR = [[10.1, 2.7], [8.4, 1.9], [7, -0.6], [7.2, -18.3], [10.6, -19.3], [10.7, -37.3], [8.5, -41.2], [5.9, -43.8], [3.7, -45.2], [1.1, -45.8], [-1.4, -45.6], [-4.2, -44], [-6.8, -41.8], [-8.2, -37.7], [-8.2, -19.2], [-3.9, -18.5], [-4.2, 0.5], [-4.8, 2], [-7.7, 3.2], [-7, 10.5], [8.8, 10.9]];
const CX = 1.2; // (the body's axis)

export function build(M) {
  // ---- textures
  // the layered limestone: horizontal beds of harder (proud, lighter) and softer (eroded, shadowed) rock
  M.tex('layers', () => {
    const c = new Canvas(32, 32, BODY), N = noise2(5);
    c.map((x, y) => { const bed = Math.sin((x / 32) * Math.PI * 2 * 4 + N(y / 6, x / 9) * 1.4); return mix(scale(BODY, 0.78), scale(BODY, 1.12), 0.5 + 0.5 * bed); });
    c.grain(0.08, 2, 3); c.fmt = 'ci8'; return c;
  });
  // the nemes headdress: horizontal stripes (bands of the cloth), pale weathered stone
  M.tex('nemes', () => {
    const c = new Canvas(32, 32, HEAD);
    for (let k = 0; k < 8; k++) c.rect(0, k * 4, 32, 1.6, scale(HEAD, 0.86));
    c.grain(0.07, 2, 4); c.fmt = 'ci8'; return c;
  });
  M.tex('blocks', () => { const c = new Canvas(32, 32, RESTO); c.ashlar(8, 12, 0.82, { seed: 3, vary: 0.07 }).grain(0.06, 2, 2); c.fmt = 'ci8'; return c; });
  const body = M.mat('layers', { tex: 'layers', texM: [8, 8] });
  const nemes = M.mat('nemes', { tex: 'nemes', texM: [6, 3.2] });
  const head = M.mat('head', { color: HEAD });
  const resto = M.mat('blocks', { tex: 'blocks', texM: [3, 3] });
  const dark = M.mat('shadow', { color: SHADOW });
  const granite = M.mat('granite', { color: hex('#8a5a4a') });

  // a rounded box section: superellipse radius factor (n = 3.2: flat back and sides, rounded edges)
  const sq = (n) => (a) => 1 / Math.pow(Math.abs(Math.cos(a)) ** n + Math.abs(Math.sin(a)) ** n, 1 / n);
  const segs = M.far ? 8 : M.seg(18, 8);
  // ---- the lion's body: sections along z (z, cx, cy, half width, half height); back line ~12.3 m
  const BS = [ // (a rock-cut mass: boxy sections, flat back at ~12 m, the chest's vertical front)
    [-45.8, CX, 4.2, 2.6, 4.2], [-44.6, CX, 5.0, 6.6, 5.0], [-42, CX, 5.6, 8.8, 5.6], [-36, CX, 5.9, 9.3, 5.9], [-26, CX, 6.0, 9.2, 6.0], [-20, CX, 6.0, 8.4, 6.0],
    [-17.5, CX, 6.0, 5.7, 6.0], [-4, CX, 6.1, 5.8, 6.1], [0.5, CX, 6.3, 8.0, 6.3], [7.5, CX, 6.1, 8.2, 6.1], [10.9, CX, 5.8, 8.0, 5.8],
  ];
  const BSx = M.far ? [BS[0], BS[2], BS[4], BS[6], BS[7], BS[8], BS[10]] : BS;
  loft(M, body, BSx.map(([z, cx, cy, rx, ry]) => ({ c: [cx, cy, z], r: [rx, ry], rf: sq(6) })), { segs, side: [1, 0, 0], capTop: M.mat('chest', { color: mix(BODY, HEAD, 0.4) }) });
  // the haunch muscles and the folded hind legs (a lower bulge along each flank)
  if (!M.far) for (const s of [-1, 1]) loft(M, body, [[-44.5, 1.2, 1.2], [-42, 2.4, 2.6], [-36, 2.5, 2.8], [-30, 1.8, 2.0], [-27, 0.6, 0.6]].map(([z, rx, ry]) => ({ c: [CX + s * 7.9, 2.8, z], r: [rx, ry], rf: sq(2.6) })), { segs: M.seg(10, 5), side: [1, 0, 0] });
  // ---- the front paws (15 m, outstretched), the stela between them
  for (const px of [-4.2, 6.3]) {
    // (a paw: a long block with a rounded top edge and the toes at its end)
    box(M, body, px - 2.5, -0.5, 9.5, px + 2.5, 2.6, 28.4, { skip: { bottom: true } });
    loft(M, body, [{ c: [px, 2.6, 9.5], r: [2.5, 0.7] }, { c: [px, 2.6, 28.4], r: [2.5, 0.7] }], { a0: 0, a1: 180, segs: M.seg(6, 3), side: [1, 0, 0] });
    if (!M.far) for (let k = 0; k < 4; k++) box(M, body, px - 2.4 + k * 1.22, -0.5, 28.4, px - 2.4 + k * 1.22 + 1.1, 2.0, 29.3, { skip: { bottom: true } });
  }
  if (!M.far) {
    box(M, granite, CX - 1.1, 0, 13.4, CX + 1.1, 3.6, 14.1, { skip: { bottom: true } });             // the Dream Stela
    box(M, resto, CX - 2.2, -0.5, 11.2, CX + 2.2, 1.2, 15.5, { skip: { bottom: true } });            // the little shrine floor
  }
  // ---- the head: the neck rising from the chest, the nemes headdress (lappets spread on the shoulders), the face
  const HZ = 4.4, HX = 1.4;
  const NS = [[10.6, 5.4, 3.0], [12.2, 5.0, 3.1], [13.2, 4.0, 3.25], [14.4, 3.4, 3.3], [16.2, 3.05, 3.35], [18.2, 2.85, 3.15], [19.6, 2.2, 2.6], [20.2, 0.6, 0.9]];
  loft(M, nemes, (M.far ? [NS[0], NS[2], NS[4], NS[6]] : NS).map(([y, rx, rz]) => ({ c: [HX, y, HZ - 0.6], r: [rx, rz] })), { segs: M.far ? 6 : M.seg(16, 8) });
  // the face: a flattened oval in front of the headdress (4.1 m wide), the brow, the eyes, the broken nose, the
  // mouth -- relief by radius, shadows by colour
  const g = (x, w) => Math.exp(-((x / w) ** 2));
  const fc = (a, y) => { const d = a - Math.PI / 2; const eye = g(Math.abs(d) - 0.45, 0.16) * g(y - 16.3, 0.4), mouth = g(d, 0.3) * g(y - 14.3, 0.18), nose = g(d, 0.14) * g(y - 15.3, 0.35); return mix(HEAD, SHADOW, Math.min(0.9, eye * 0.9 + mouth * 0.7 + nose * 0.5)); };
  const FS = [[13.2, 1.3, 0.9], [13.9, 1.75, 1.25], [14.8, 1.95, 1.45], [15.8, 2.05, 1.55], [16.7, 2.05, 1.55], [17.6, 1.95, 1.4], [18.4, 1.6, 0.9]];
  if (!M.far) loft(M, head, FS.map(([y, rx, rz]) => ({ c: [HX, y, HZ + 2.0], r: [rx, rz * 0.72], rf: (a) => 1 + 0.08 * g(a - Math.PI / 2, 0.5) * g(y - 16.8, 0.3) })), { a0: 0, a1: 180, segs: M.near ? 14 : 8, c: (a, t) => fc(a, FS[Math.round(t * (FS.length - 1))][0]) });
  else box(M, head, HX - 2, 13.2, HZ + 1.5, HX + 2, 18.4, HZ + 3);
  // ---- restoration blocks round the foot of the body (paler courses) and the bedrock skirt
  if (!M.far) extrude(M, resto, BODYR.map(([x, z]) => [x, z]), -1.5, 1.4);
  // ---- collision: the body (walkable back), the paws, the head
  M.colPrism(BODYR, -1.5, 11.5, { topKind: 'floor' });
  for (const px of [-4.2, 6.3]) M.colBox(px - 2.6, -1, 10.5, px + 2.6, 4.6, 29.2, { topKind: 'floor' });
  M.colBox(HX - 4.2, 11.5, HZ - 3.6, HX + 4.2, 20.2, HZ + 3.2, { topKind: 'roof' });
  // ---- placement data
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(BODYR, 12);
  M.spot('star', [HX, 20.4, HZ]);
  M.spot('coin', [CX, 12.5, -25]);
  M.spot('view', [CX + 8, 1.7, 60]);
  void polyFill; void rect; void dark;
}
