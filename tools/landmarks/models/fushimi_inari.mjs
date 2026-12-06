// Fushimi Inari-taisha, Kyoto: the vermilion two-storey Rōmon tower gate (1589), the outer worship hall (Gaihaiden),
// the inner hall and the main sanctuary behind, and the start of the Senbon Torii: twin tunnels of closely spaced
// vermilion torii (black feet, black top beams) climbing towards Mount Inari. The axis runs east from the gate
// (the gate faces west, the model's -x). Plan from OSM (楼門 way 105449733, 外拝殿 105449674, 内拝殿 105449716,
// 本殿 899425893).
import { box, prism, polyFill, rect } from '../lib/shapes.mjs';
import { hall, eastAsiaMats } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'fushimi_inari', name: 'Fushimi Inari-taisha', wikidata: 'Q1000034',
  lat: 34.96714, lon: 135.77267, bearing: 0, heightM: 15,
  osm: ['way/105449733', 'way/105449674', 'way/105449716', 'way/899425893'], refRadius: 300,
  lodM: { near: 50, mid: 130, far: 280 },
  budget: { near: 3000, mid: 1200, far: 400 },
  fit: { enabled: false }, // (separate halls and the torii tunnels: placed by the OSM anchor)
};

const VERM = hex('#d4452b'), BLACK = hex('#1e1c1b'), WHITE = hex('#efe9dc'), ROOF = hex('#3f4446');
const TUN = [[72, -4.5], [72, 2.0]]; // the two torii tunnels' starts (they run east 46 m)

export function build(M) {
  const m = eastAsiaMats(M, { Canvas, tile: ROOF, tileD: scale(ROOF, 0.75), ridge: scale(ROOF, 0.8), wall: VERM, door: WHITE, bracketA: VERM, bracketB: hex('#e8d07a'), marble: hex('#aaa397'), pave: hex('#b5ad9e'), prefix: 'fi', bay: 3.2, wallH: 6 });
  // the tunnel's side: torii posts (vermilion, black feet) close together, gaps between (cut-out); its roof: the
  // kasagi beams side by side (black tops)
  M.tex('posts', () => { const c = new Canvas(16, 32, VERM); c.cut((x, y) => x % 4 > 2.6 && y > 4); c.map((x, y, col) => (y > 27 ? BLACK : y < 4 ? scale(VERM, 0.85) : null)); c.fmt = 'ci4'; return c; });
  M.tex('beams', () => { const c = new Canvas(16, 16, BLACK); c.cut((x, y) => x % 4 > 2.6); c.map((x, y, col) => (y > 8 ? VERM : null)); c.fmt = 'ci4'; return c; });
  const posts = M.mat('posts', { tex: 'posts', texM: [2.4, 3.0], layer: 'alpha', cull: false, cmt: 2 });
  const beams = M.mat('beams', { tex: 'beams', texM: [2.4, 2.4], layer: 'alpha', cull: false });
  const verm = M.mat('verm', { color: VERM });
  const black = M.mat('black', { color: BLACK });
  const gate = (hx, hz, y0, h, kind, double, rise) => hall(M, m, { hx, hz, y0, h, out: 1.8, kind, double, skirtRise: 1.6, clerestory: 2.4, rise, lift: 0.8, sag: 0.2 });
  // ---- the Rōmon (two storeys, the long side north-south: built turned), the halls along the axis
  M.with(() => { M.translate(-1.6, 0, 1.2); M.rotateY(90); box(M, m.marble, -9.5, -0.5, -5.2, 9.5, 0.6, 5.2, { skip: { bottom: true } }); const r = gate(7.6, 3.6, 0.6, 5.8, 'xieshan', true, 15 - 10.4); M.colBox(-7.6, 0, -3.6, -2.4, r.eave, 3.6, { topKind: 'roof' }); M.colBox(2.4, 0, -3.6, 7.6, r.eave, 3.6, { topKind: 'roof' }); });
  M.with(() => { M.translate(17.6, 0, -0.5); M.rotateY(90); gate(7.8, 5.6, 0.8, 4.8, 'xieshan', false, 4.2); M.colBox(-8, 0, -5.8, 8, 5.6, 5.8, { topKind: 'roof' }); });
  M.with(() => { M.translate(48.5, 0, -2.4); M.rotateY(90); gate(9.6, 6.6, 0.8, 5.4, 'xieshan', false, 5.0); M.colBox(-9.6, 0, -6.6, 9.6, 6.2, 6.6, { topKind: 'roof' }); });
  M.with(() => { M.translate(62.4, 0, -3.8); M.rotateY(90); gate(7.0, 5.6, 1.4, 5.2, 'hip', false, 4.6); M.colBox(-7, 0, -5.6, 7, 6.6, 5.6, { topKind: 'roof' }); });
  // ---- the Senbon Torii: two tunnels heading east (their first torii as real gates, then the textured tunnel)
  for (const [x0, z0] of TUN) {
    const L = 46, w = 0.9, h = 2.7;
    for (let i = 0; i < (M.near ? 3 : 1); i++) M.with(() => {
      M.translate(x0 + i * 0.7, 0, z0 + w);
      for (const s of [-1, 1]) { box(M, verm, -0.12, 0.3, s * (w + 0.1) - 0.12 - w, 0.12, h, s * (w + 0.1) + 0.12 - w, {}); box(M, black, -0.15, 0, s * (w + 0.1) - 0.15 - w, 0.15, 0.3, s * (w + 0.1) + 0.15 - w, {}); }
      box(M, black, -0.18, h, -w - 0.5 - w, 0.18, h + 0.25, w + 0.5 - w, {});
      box(M, verm, -0.1, h - 0.5, -w - 0.2 - w, 0.1, h - 0.3, w + 0.2 - w, {});
    });
    for (const s of [-1, 1]) M.quad(posts, [x0, 0, z0 + w + s * w], [x0 + L, 0, z0 + w + s * w], [x0 + L, h + 0.3, z0 + w + s * w], [x0, h + 0.3, z0 + w + s * w], { uv: [[0, 3], [L, 3], [L, 0], [0, 0]] });
    M.quad(beams, [x0, h + 0.3, z0 - 0.4], [x0 + L, h + 0.3, z0 - 0.4], [x0 + L, h + 0.3, z0 + 2 * w + 0.4], [x0, h + 0.3, z0 + 2 * w + 0.4], { uv: [[0, 0], [L, 0], [L, 2.6], [0, 2.6]] });
    for (const s of [-1, 1]) M.colQuad('wall', ...(s > 0 ? [[x0 + L, 0, z0 + 2 * w], [x0, 0, z0 + 2 * w], [x0, h, z0 + 2 * w], [x0 + L, h, z0 + 2 * w]] : [[x0, 0, z0], [x0 + L, 0, z0], [x0 + L, h, z0], [x0, h, z0]]));
  }
  polyFill(M, m.pave, rect(-12, -10, 70, 10), 0.05);

  // ---- placement
  M.footprint(rect(-8, -14, 69, 15.6));
  M.solid(rect(-8, -14, 4.5, 15.6)); M.solid(rect(10.9, -9.3, 24.4, 8.3)); M.solid(rect(39.4, -13.4, 69.5, 8.7)); M.solid(rect(72, -5, 118, 4));
  M.proxy(rect(-8, -14, 4.5, 15.6), 15); M.proxy(rect(10.9, -9.3, 24.4, 8.3), 10); M.proxy(rect(39.4, -13.4, 69.5, 8.7), 12);
  M.spot('view', [-45, 1.7, 0]);
  void prism; void mix;
}
