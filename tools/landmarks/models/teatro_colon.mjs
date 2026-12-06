// Teatro Colon, Buenos Aires (1908, Tamburini / Meano / Dormal): the opera house filling its block beside Avenida
// 9 de Julio -- cream stucco over a rusticated base, tall arched windows between paired columns, the corner
// pavilions with their slate mansard roofs and pediments, the long mansard roof, the copper-green dome over the
// horseshoe auditorium, the columned portico on Plaza Lavalle (west, -x here). Outline OSM way 23633911.
import { box, extrude, polyFill, lathe, prism, rect, column } from '../lib/shapes.mjs';
import { band, ccwRing, ringOffset } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'teatro_colon', name: 'Teatro Colon', wikidata: 'Q827401',
  lat: -34.601083, lon: -58.383083, bearing: 0, heightM: 30,
  osm: ['way/23633911'], refRadius: 100,
  lodM: { near: 55, mid: 160, far: 320 },
};
const STUCCO = hex('#e6dcc6'), SHADOW = hex('#c9bea7'), ROOF = hex('#5f6a6f'), COPPER = hex('#7fa69a'), WIN = hex('#2c2f33');
const OUT = ccwRing([[-28.1, -25.7], [-28, -24], [-46.1, -23.3], [-46.1, -21.2], [-60.3, -20.6], [-59.7, -4.5], [-67.1, -4.2], [-66.5, 10.8], [-59.2, 10.5], [-59, 26.6], [-28, 25], [-27.6, 30.5], [47.6, 27.3], [49.4, 24.5], [46.5, -28.8], [44, -31]]);
const H = 22;

export function build(M) {
  M.tex('facade', () => {
    const c = new Canvas(32, 64, STUCCO), py = (m) => 64 - (m / H) * 64;
    for (let y = py(6); y < 64; y += 2.5) c.rect(0, y, 32, 0.6, SHADOW);
    c.rect(0, py(6.3), 32, 1.5, SHADOW);
    c.arch(9, 23, py(1), py(4.6), WIN);
    c.arch(10, 22, py(7.5), py(15.5), WIN); c.rect(15.6, py(15.5) - 3, 0.8, py(7.5) - py(15.5) + 3, STUCCO);
    for (const x of [3, 27]) c.rect(x - 1.4, py(19), 2.8, py(6.3) - py(19), scale(STUCCO, 1.05));
    c.rect(12, py(18.5), 8, py(16.8) - py(18.5), WIN);
    c.rect(0, py(19.5), 32, 2, SHADOW); c.rect(0, py(21.5), 32, 1, scale(STUCCO, 1.05));
    c.fmt = 'ci8'; return c;
  });
  const facade = M.far ? M.mat('stucco_far', { color: STUCCO }) : M.mat('facade', { tex: 'facade', texM: [6, H], cmt: 2 });
  const roof = M.mat('roof', { color: ROOF });
  const stucco = M.mat('stucco', { color: STUCCO });
  const copper = M.mat('copper', { color: COPPER });
  extrude(M, facade, OUT, -2, H);
  if (!M.far) band(M, stucco, OUT, H - 1, H, 0.4);
  // the long mansard (set back 2 m, rising to 28 m), its flat top
  const inner = ringOffset(OUT, -2), top = ringOffset(OUT, -6);
  for (let i = 0; i < inner.length; i++) { const a = inner[i], b = inner[(i + 1) % inner.length], c = top[(i + 1) % top.length], d = top[i]; M.quad(roof, [a[0], H, a[1]], [b[0], H, b[1]], [c[0], 27, c[1]], [d[0], 27, d[1]]); }
  polyFill(M, roof, top, 27);
  polyFill(M, roof, OUT, H - 0.05);
  M.colPrism(OUT, -2, H, { topKind: 'roof' });
  // the corner pavilions: taller mansard caps with a crest
  for (const [x, z] of [[-60, -20.6], [-59, 26.6], [47.6, 27.3], [46.5, -28.8]]) M.with(() => { M.translate(x * 0.94, 0, z * 0.9); box(M, facade, -6, H, -6, 6, H + 3, 6, { skip: { bottom: true, top: true } }); prism(M, roof, 4, 8.5, H + 3, H + 9, { r1: 3, a0: 45, top: roof }); });
  // the dome over the auditorium
  M.with(() => { M.translate(8, 0, 0); prism(M, stucco, M.seg(16, 8), 13, 27, 29, { smooth: true }); lathe(M, copper, [[13, 29], [12, 31.5], [9, 34], [5, 35.6], [1.5, 36.2]], { segs: M.seg(16, 8) }); lathe(M, copper, [[1.5, 36.2], [1.4, 38.4], [0.3, 39.4]], { segs: 6 }); });
  // the portico on Plaza Lavalle: columns and a balcony over the three arched doors
  M.with(() => { M.translate(-66.8, 0, 3.3); box(M, stucco, -4.5, 9.5, -8, 0, 11, 8); if (!M.far) for (const z of [-7, -3.5, 0, 3.5, 7]) M.with(() => { M.translate(-3.6, 0, z); column(M, stucco, 0.55, 0, 9.5, { segs: M.seg(8, 5) }); }); M.colBox(-4.5, 9.5, -8, 0, 11, 8, { topKind: 'floor' }); });
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(OUT, H);
  M.spot('view', [-110, 1.7, 3]);
}
