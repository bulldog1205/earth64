// Beijing National Stadium, "the Bird's Nest" (2008, Herzog & de Meuron with Ai Weiwei): an elliptical saddle
// (333 x 296 m) of chaotically interwoven grey steel members -- the nest -- wrapping the red concrete bowl that
// glows through the gaps; the roof saddle high on the long sides (69 m) and low at the ends (40 m), the big
// elliptical opening over the pitch edged with the same weave. On the Olympic Green's north axis. Outline from OSM
// (relation 563404: 303 x 329 m, the long axis north-south).
import { lathe, polyFill, extrude, ngon, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, rng } from '../lib/tex.mjs';

export const SPEC = {
  id: 'birds_nest', name: 'Beijing National Stadium (Bird\'s Nest)', wikidata: 'Q285574',
  lat: 39.991413, lon: 116.390285, bearing: 0, heightM: 69,
  osm: ['relation/563404', 'way/1459376705', 'way/1459376706', 'way/1459376708', 'way/1459376709'], refRadius: 220,
  lodM: { near: 70, mid: 180, far: 400 },
  budget: { near: 3400, mid: 1500, far: 600 },
  aoDist: 14,
  fit: { enabled: false }, // (a smooth ellipse: the 1 m fit raster cannot improve on the OSM anchor)
};

const STEEL = hex('#9ea3a8'), STEEL_D = hex('#5e6368'), BOWL = hex('#b22222'), SEATS = hex('#c0392b'), PITCH = hex('#3f7a3a');
const AX = 151.5, AZ = 164.5;                // the ellipse's semi axes (x, z)
const H = (th) => 40 + 29 * Math.cos(th) ** 2; // the saddle (high at +-x)

export function build(M) {
  // the weave: random crossing beams (cut-out), denser for the distance
  const weave = (dense) => () => {
    const c = new Canvas(64, 64, STEEL); c.cut(() => true); const r = rng(dense ? 5 : 3);
    for (let k = 0; k < (dense ? 34 : 24); k++) { const x0 = r() * 64, y0 = r() * 64, a = (r() - 0.5) * 1.6 + (k % 2 ? 0.9 : -0.9), L = 40 + r() * 40; c.line(x0, y0, x0 + Math.cos(a) * L, y0 + Math.sin(a) * L, dense ? 3.2 : 2.4, scale(STEEL, 0.85 + r() * 0.3)); c.line(x0 - 64, y0, x0 - 64 + Math.cos(a) * L, y0 + Math.sin(a) * L, dense ? 3.2 : 2.4, STEEL); }
    c.fmt = 'ci4'; return c;
  };
  M.tex('weave', weave(false)); M.tex('weaveF', weave(true));
  M.tex('bowl', () => { const c = new Canvas(16, 16, BOWL); c.map((x, y, col) => (y % 4 === 0 ? scale(SEATS, 0.8) : y % 4 === 1 ? SEATS : null)); c.fmt = 'ci4'; return c; });
  const wv = M.mat('weave', { tex: M.far ? 'weaveF' : 'weave', texM: [20, 20], layer: 'alpha', cull: false });
  const bowl = M.mat('bowl', { tex: 'bowl', texM: [4, 4] });
  const red = M.mat('red', { color: BOWL });
  const pitch = M.mat('pitch', { color: PITCH });
  const dark = M.mat('dark', { color: STEEL_D });
  const N = M.near ? 48 : M.mid ? 32 : 20;
  const E = (th, f) => [Math.cos(th) * AX * f, Math.sin(th) * AZ * f];
  // ---- the shell: rows (f = fraction of the ellipse, y), quads round the ellipse; the roof down to the opening
  const rows = (th) => { const h = H(th); return [[1.0, -1], [1.025, h * 0.45], [0.99, h * 0.85], [0.95, h], [0.78, h - 2], [0.6, h - 6]]; };
  const nr = M.near ? 6 : M.mid ? 5 : 4;
  for (let i = 0; i < N; i++) {
    const t0 = (i / N) * Math.PI * 2, t1 = ((i + 1) / N) * Math.PI * 2;
    const r0 = rows(t0), r1 = rows(t1);
    const idx = M.near ? [0, 1, 2, 3, 4, 5] : M.mid ? [0, 1, 3, 4, 5] : [0, 2, 3, 5];
    for (let k = 0; k + 1 < idx.length; k++) {
      const a = r0[idx[k]], b = r0[idx[k + 1]], c = r1[idx[k + 1]], d = r1[idx[k]];
      const P = (th, [f, y]) => { const [x, z] = E(th, f); return [x, y, z]; };
      M.quad(wv, P(t0, a), P(t1, d), P(t1, c), P(t0, b), { uv: [[(i * 2 * Math.PI * 158) / N, 80 - a[1] - (a[0] < 0.9 ? 60 : 0)], [((i + 1) * 2 * Math.PI * 158) / N, 80 - d[1]], [((i + 1) * 2 * Math.PI * 158) / N, 80 - c[1]], [(i * 2 * Math.PI * 158) / N, 80 - b[1]]] });
    }
    void nr;
  }
  // ---- the red bowl inside (a stepped cone from the pitch edge up to the upper tier), the pitch
  M.with(() => { M.scale(AX / 150, 1, AZ / 150); lathe(M, M.near ? bowl : red, [[0.5, 0], [0.58, 6], [0.76, 24], [0.9, 38]].map(([f, y]) => [f * 150, y]), { segs: N, inward: true }); });
  // (the bowl is elliptical: a lathe scaled in z)
  polyFill(M, pitch, Array.from({ length: 24 }, (_, i) => E(-(i / 24) * Math.PI * 2, 0.34)), 0.1);
  if (!M.far) polyFill(M, M.mat('track', { color: hex('#a8442e') }), Array.from({ length: 24 }, (_, i) => E(-(i / 24) * Math.PI * 2, 0.5)), 0.05);
  // the outer facade behind the weave (the concourse walls, dark) so the nest reads against it
  extrude(M, dark, Array.from({ length: N }, (_, i) => E(-(i / N) * Math.PI * 2, 0.93)), -1, 30);
  M.colPrism(Array.from({ length: 24 }, (_, i) => E(-(i / 24) * Math.PI * 2, 1.0)), -1, 38, { topKind: 'roof' });

  // ---- placement
  const fp = Array.from({ length: 32 }, (_, i) => E(-(i / 32) * Math.PI * 2, 1.0));
  M.footprint(fp);
  M.solid(fp);
  M.proxy(fp, 55);
  M.spot('view', [0, 1.7, 260]);
  void ngon; void rect; void mix;
}
