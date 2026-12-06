// Wat Arun (the Temple of Dawn), Bangkok (19th century): the central Khmer-style prang (~70 m) on its stepped
// redented terraces with very steep stairs, the four satellite prangs at the corners of the lowest terrace and
// four mondops at the cardinal points; every surface white stucco encrusted with pastel porcelain flowers (blue,
// pink, green, yellow); the trident of Indra at the top. Faces east to the Chao Phraya. OSM way 23482275 (the
// central prang's base).
import { box, prism, lathe, polyFill, extrude, rect, ngon } from '../lib/shapes.mjs';
import { prang } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'wat_arun', name: 'Wat Arun', wikidata: 'Q1060026',
  lat: 13.743698, lon: 100.488905, bearing: 0, heightM: 70,
  osm: ['way/23482275'], refRadius: 120,
  lodM: { near: 50, mid: 130, far: 280 },
  budget: { near: 3000, mid: 1300, far: 500 },
  fit: { enabled: false }, // (the terraces and five prangs: placed by the OSM anchor)
};

const WHITE = hex('#ece9e1'), BLUE = hex('#6b8fb8'), PINK = hex('#d79aa0'), GREEN = hex('#88a98a'), YELLOW = hex('#d9c27a'), STONE = hex('#a9a69e');
// a redented (indented-corner) square ring of half size h, indent i
const redent = (h, i) => [[-h + i, -h], [-h + i, -h + i], [-h, -h + i], [-h, h - i], [-h + i, h - i], [-h + i, h], [h - i, h], [h - i, h - i], [h, h - i], [h, -h + i], [h - i, -h + i], [h - i, -h]];

export function build(M) {
  M.tex('porcelain', () => {
    // (white stucco with small pastel porcelain flowers: from the street the temple reads white with a fine speckle
    // of colour -- big saturated flowers turned the whole prang a dark blue-grey in game)
    const c = new Canvas(32, 32, WHITE); const r = rng(7);
    for (let k = 0; k < 16; k++) { const x = r() * 32, y = r() * 32, col = mix(WHITE, [BLUE, PINK, GREEN, YELLOW][k % 4], 0.6); for (let p = 0; p < 5; p++) { const a = (p / 5) * Math.PI * 2; c.ellipse(x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9, 0.6, 0.6, col); } c.ellipse(x, y, 0.45, 0.45, YELLOW); }
    c.map((x, y, col) => (y % 16 === 0 ? scale(col, 0.9) : null));
    c.fmt = 'ci4'; return c;
  });
  M.tex('stairs', () => { const c = new Canvas(16, 16, WHITE); c.map((x, y, col) => (y % 3 === 0 ? scale(STONE, 0.8) : null)); c.fmt = 'ci4'; return c; });
  const porc = M.mat('porcelain', { tex: 'porcelain', texM: [3, 3], lum: 1.15 });
  const steps = M.mat('steps', { tex: 'stairs', texM: [2, 1] });
  const stone = M.mat('stone', { color: STONE });
  const white = M.mat('white', { color: WHITE, lum: 1.15 });
  const tint = (t) => mix(WHITE, [BLUE, PINK, GREEN, YELLOW][Math.floor(t * 8) % 4], 0.25);

  // ---- the lowest terrace (square, 64 m) with its parapet, the corner prangs
  const T0 = 32;
  extrude(M, stone, rect(-T0, -T0, T0, T0), -1.5, 2.2, { top: stone });
  M.colPrism(rect(-T0, -T0, T0, T0), -1.5, 2.2, { topKind: 'floor' });
  for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) M.with(() => { M.translate(sx * 25, 2.2, sz * 25); prang(M, porc, 4.6, 0, 30, { tiers: 7, segs: 8, base: 0.25, bud: 1.7 }); M.colPrism(ngon(4, 6.5, 45), 0, 7, { topKind: 'roof' }); });
  // ---- the central prang's stepped redented terraces, the steep stairs on the four sides, the mondops
  const TER = [[19, 2.2, 8], [15.5, 8, 15], [12.6, 15, 22.5]];
  for (const [h, y0, y1] of TER) {
    extrude(M, porc, redent(h, h * 0.22), y0, y1, { top: stone });
    M.colPrism(redent(h, h * 0.22), y0, y1, { topKind: 'floor' });
  }
  for (let k = 0; k < 4; k++) M.with(() => {
    M.rotateY(k * 90);
    // the steep stair up the faces (decorative, the walls collide), with a little mondop on the first terrace
    M.quad(steps, [-2.2, 2.2, 23], [2.2, 2.2, 23], [2.2, 22.5, 12.6], [-2.2, 22.5, 12.6], { uv: [[0, 23], [4.4, 23], [4.4, 0], [0, 0]] });
    // (the cheek walls: solid 0.5 m balustrades -- both faces and the sloping coping; single quads read as loose
    // white shards from below)
    if (!M.far) for (const sx of [-1, 1]) {
      const xi = sx * 2.25, xo = sx * 2.75, P = (x) => [[x, 2.2, 23], [x, 2.2, 12.6], [x, 23.2, 12.6], [x, 3, 23]];
      const [a, b, c, d] = P(xo), [e, f, g, h] = P(xi);
      if (sx > 0) { M.quad(white, a, b, c, d); M.quad(white, f, e, h, g); M.quad(white, d, c, g, h); M.quad(white, e, a, d, h); }
      else { M.quad(white, b, a, d, c); M.quad(white, e, f, g, h); M.quad(white, c, d, h, g); M.quad(white, a, e, h, d); }
    }
    if (!M.far) M.with(() => { M.translate(0, 0, 26.5); box(M, porc, -3, 2.2, -3, 3, 7.5, 3, { skip: { bottom: true, top: true } }); prism(M, porc, 4, 3.6 * Math.SQRT2, 7.5, 13, { a0: 45, r1: 0.4 }); M.colBox(-3, 2.2, -3, 3, 7.5, 3, { topKind: 'roof' }); });
  });
  // ---- the central prang (22.5 -> 67 m) and the trident (to 70 m)
  prang(M, porc, 11.2, 22.5, 45, { tiers: 10, segs: M.near ? 12 : 8, base: 0.16, bud: 1.6, c: tint });
  prism(M, white, 4, 0.4, 67, 70, { a0: 45, r1: 0.06 });
  if (!M.far) for (const s of [-1, 1]) M.quad(white, [0, 68.2, 0], [s * 0.9, 68.6, 0], [s * 0.9, 69.6, 0], [s * 0.6, 69.6, 0], { flip: s < 0 });

  // ---- placement
  const fp = ngon(8, 19, 22.5);
  M.footprint(fp);
  M.solid(rect(-T0, -T0, T0, T0));
  M.proxy(rect(-T0, -T0, T0, T0), 2.2, { roofed: false }); M.proxy(redent(19, 4), 70);
  M.spot('star', [0, 22.7, 0]);
  M.spot('view', [80, 1.7, 0]);
  void lathe; void polyFill; void scale;
}
