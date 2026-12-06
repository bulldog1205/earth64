// FNB Stadium (Soccer City), Johannesburg (1989; rebuilt 2009, Boogertman + Partners): the calabash -- an African pot
// shape, the rounded facade bulging out at its middle and drawn in at the rim and the base, clad in a patchwork of
// fibre-cement panels in fire-earth colours (terracotta, ochre, brown, orange) with openings; the dark "fire pit"
// ring at the foot where the pot sits on its fire; the roof ring with its translucent band round the oval opening;
// the red seat bowl and the pitch. On the stadium's OSM area (way 48848017, ~300 m); placed by its anchor.
import { polyFill, ngon } from '../lib/shapes.mjs';
import { loft } from '../lib/loft.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'fnb_stadium', name: 'FNB Stadium', wikidata: 'Q163521',
  lat: -26.234806, lon: 27.982378, bearing: 0, heightM: 60,
  osm: ['way/48848017'], refRadius: 220, fit: { enabled: false },
  lodM: { near: 60, mid: 240, far: 520 },
};
const COLS = ['#a5522f', '#c58a3e', '#6e3d26', '#d26c2a', '#8a4a2a'].map(hex), DARK = hex('#3b2a20'), ROOF = hex('#c7c4bd'), SEAT = hex('#7a3a1f'), GRASS = hex('#4f8a3a');
const RX = 135, RZ = 160;

export function build(M) {
  // the patchwork: panels of the five colours at random, a few dark openings, the joints
  M.tex('panels', () => {
    const c = new Canvas(32, 32, COLS[0]);
    let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let y = 0; y < 32; y += 4) for (let x = 0; x < 32; x += 4) { const k = Math.floor(r() * 5); c.rect(x, y, 4, 4, r() < 0.08 ? DARK : COLS[k]); }
    for (let k = 0; k < 8; k++) { c.rect(0, k * 4, 32, 0.5, scale(DARK, 1.2)); c.rect(k * 4, 0, 0.5, 32, scale(DARK, 1.2)); }
    c.fmt = 'ci4'; return c;
  });
  const panels = M.far ? M.mat('panels_far', { color: mix(COLS[0], COLS[1], 0.4) }) : M.mat('panels', { tex: 'panels', texM: [24, 24] });
  const dark = M.mat('firepit', { color: DARK });
  const roof = M.mat('roof', { color: ROOF });
  const seats = M.mat('seats', { color: SEAT });
  const pitch = M.mat('pitch', { color: GRASS });
  const segs = M.near ? 40 : M.mid ? 28 : 16;
  // the pot: elliptical sections (radius factor of RX / RZ, height): the fire-pit ring, the bulge, the rim
  const S = (f, y) => ({ c: [0, y, 0], r: [RX * f, RZ * f] });
  loft(M, dark, [S(0.86, -2), S(0.88, 6)], { segs });
  loft(M, panels, [S(0.88, 6), S(0.97, 18), S(1.0, 30), S(0.97, 42), S(0.9, 50), S(0.84, 54)], { segs });
  // the roof ring sloping in from the rim to the oval opening, its translucent band
  loft(M, roof, [S(0.84, 54), S(0.7, 58), S(0.58, 60)], { segs });
  loft(M, roof, [S(0.58, 59.4), S(0.7, 57.4), S(0.84, 53.4)], { segs });
  // the bowl: seats falling from the rim to the pitch edge, the pitch
  loft(M, seats, [S(0.83, 48), S(0.62, 28), S(0.42, 4), S(0.4, 1)].map((s) => s), { segs, inward: true });
  const inner = []; for (let k = 0; k < segs; k++) { const a = (k / segs) * Math.PI * 2; inner.push([Math.cos(a) * RX * 0.4, Math.sin(a) * RZ * 0.4]); }
  polyFill(M, pitch, ccwRing(inner), 1);
  // collision: the pot's wall, the pitch, the seat slopes
  if (M.near) {
    const n = 24;
    for (let k = 0; k < n; k++) {
      const a0 = (k / n) * Math.PI * 2, a1 = ((k + 1) / n) * Math.PI * 2, P = (f, a, y) => [Math.cos(a) * RX * f, y, Math.sin(a) * RZ * f];
      M.colQuad('wall', P(0.9, a1, -2), P(0.9, a0, -2), P(0.9, a0, 54), P(0.9, a1, 54));
      M.colQuad('floor', P(0.42, a0, 4), P(0.42, a1, 4), P(0.83, a1, 48), P(0.83, a0, 48));
    }
    M.colFloor(ccwRing(inner), 1, 'floor');
  }
  const out = []; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; out.push([Math.cos(a) * RX, Math.sin(a) * RZ]); }
  M.footprint(ccwRing(out));
  M.solid(ccwRing(out));
  M.proxy(ccwRing(out), 54, { roofed: false });
  M.spot('view', [0, 1.7, RZ + 60]);
  void ngon;
}
