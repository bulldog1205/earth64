// Burj Khalifa, Dubai (2010, Adrian Smith / SOM): 828 m. A Y-shaped plan (three wings around a hexagonal core,
// the desert flower Hymenocallis), each wing stepping back in turn so the setbacks spiral upwards clockwise; above
// the wings a cluster of shrinking lobes, then the 200 m steel spire. Silver-blue reflective glass with bright
// vertical stainless fins; the 15 m podium with its three long arms. Setback heights and radii from the OSM
// building:parts (way 446646206 and its 37 parts); the wings point to compass 66 / 186 / 306 (bearing 6: model
// directions 60 / 180 / 300 clockwise from model north).
import { prism, lathe, polyFill, extrude } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'burj_khalifa', name: 'Burj Khalifa', wikidata: 'Q12495',
  lat: 25.19722, lon: 55.274155, bearing: 6, heightM: 828,
  osm: ['way/446646206'], refRadius: 150,
  posPerM: 32, // (828 m: Int16 at 1/32 m holds +-1024 m)
  lodM: { near: 80, mid: 220, far: 600 },
  budget: { near: 4000, mid: 1800, far: 700 },
  aoDist: 16,
  maxEdge: { near: 70, mid: 120 },
  fit: { maxShiftM: 4, maxTurnDeg: 3 },
};

const GLASS = hex('#9fb0bd'), STEEL = hex('#c9cfd3'), SHADOW = hex('#5f6c76'), SPIRE = hex('#d4d8db');
// the lobes: [model direction (deg clockwise from north), tip radius, top height, half width at the core]
const WINGS = [
  ...[[300, [[63.4, 35], [52.2, 70], [43, 160], [34.7, 270], [25.5, 405]]], [60, [[63.4, 35], [53, 105], [43.8, 200], [35.4, 315], [26.2, 460]]], [180, [[63.4, 35], [51.9, 130], [42.8, 235], [34.5, 360], [25.3, 520]]]]
    .flatMap(([phi, steps]) => steps.map(([R, top]) => ({ phi, R, top, hw0: 13.6, taper: 0.09 }))),
  ...[[0, 545], [120, 560], [240, 580]].map(([phi, top]) => ({ phi, R: 18.6, top, hw0: 12.8, taper: 0.05 })),
  ...[[60, 605], [180, 625], [300, 645]].map(([phi, top]) => ({ phi, R: 15.8, top, hw0: 10, taper: 0.05 })),
  ...[[0, 660], [120, 680], [240, 700]].map(([phi, top]) => ({ phi, R: 11.6, top, hw0: 8, taper: 0.03 })),
  { phi: 0, R: 9.2, top: 710, hw0: 9.2, taper: 0 },
];
const PODIUM = [[-15.6,20.2],[-12,71.6],[1.2,94.6],[13.3,71.2],[15.3,18.9],[16.2,19.2],[18.7,28.7],[22.9,27.2],[29.9,21.9],[32.4,18.2],[35,9.8],[34.1,1.1],[25,4.1],[24.5,3.4],[66,-21.2],[81,-43.1],[54.5,-43.5],[9.2,-23.4],[9,-24.3],[15.5,-31.2],[11.5,-34.2],[6.9,-36.2],[2,-37.2],[-3,-37.1],[-7.9,-36],[-12.5,-33.8],[-16.4,-30.7],[-8.7,-23.8],[-9,-23],[-51.8,-44.4],[-78.5,-45.4],[-64.9,-22.8],[-24.5,4.4],[-25.3,5.2],[-34.1,2.3],[-34.9,11.4],[-33.8,15.8],[-29.3,23.5],[-26,26.6],[-17.9,30.4],[-16.5,20.9]]; // (OSM way 446646206)

// the radial extent at angle th (deg clockwise from north) of the lobes standing at height y
function radius(th, y) {
  let best = 0;
  for (const w of WINGS) {
    if (w.top <= y + 1e-6) continue;
    const d = ((th - w.phi) * Math.PI) / 180, ca = Math.cos(d), sa = Math.abs(Math.sin(d));
    if (ca <= 0) continue;
    const hw = (t) => w.hw0 - w.taper * t;
    const hR = hw(w.R), cap = w.R - hR;
    // march out along the ray: inside the slab (|perp| <= hw(along), along <= cap) or the round end
    let lo = 0, hi = w.R + 1;
    const inside = (t) => { const a = t * ca, p = t * sa; if (a <= cap) return p <= hw(a); return Math.hypot(a - cap, p) <= hR; };
    if (!inside(0.01)) continue;
    for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (inside(m)) lo = m; else hi = m; }
    best = Math.max(best, lo);
  }
  return best;
}
const BANDS = [15, ...[...new Set(WINGS.map((w) => w.top))].sort((a, b) => a - b)];

export function build(M) {
  // ---- textures: the curtain wall with the bright vertical fins; a softer one for the distance
  const wallTex = (soft) => () => {
    const c = new Canvas(32, 32, GLASS);
    c.map((x, y) => mix(GLASS, hex('#d5e0e8'), 0.35 + 0.25 * (1 - y / 32)));
    for (let x = 0; x < 32; x += 4) c.rect(x, 0, 1, 32, mix(STEEL, hex('#ffffff'), 0.55));
    for (const y of [0, 16]) c.rect(0, y, 32, 1, mix(GLASS, SHADOW, 0.25));
    if (soft) c.blur(1);
    c.fmt = 'ci4'; return c;
  };
  M.tex('wall', wallTex(false));
  M.tex('wallF', wallTex(true));
  M.tex('podium', () => { const c = new Canvas(32, 32, mix(GLASS, SHADOW, 0.3)); for (let x = 0; x < 32; x += 8) c.rect(x, 0, 2, 32, STEEL); c.rect(0, 0, 32, 4, STEEL).rect(0, 28, 32, 4, mix(STEEL, SHADOW, 0.4)); c.fmt = 'ci4'; return c; });
  const wall = M.near ? M.mat('wall', { tex: 'wall', texM: [4, 8] }) : M.mat('wallF', { tex: 'wallF', texM: [4, 8] });
  const terr = M.mat('terrace', { color: mix(STEEL, SHADOW, 0.35) });
  const steel = M.mat('steel', { color: STEEL });
  const spire = M.mat('spire', { color: SPIRE });
  const podium = M.mat('podium', { tex: 'podium', texM: [8, 15], cmt: 2 });

  // ---- the stepped tower: angle samples, the radius per band; walls merged over the bands where the
  // segment does not change, terraces where it steps back
  const N = M.near ? 72 : M.mid ? 36 : 24;
  const TH = Array.from({ length: N }, (_, i) => (i * 360) / N);
  const P = (th, r) => [Math.sin((th * Math.PI) / 180) * r, -Math.cos((th * Math.PI) / 180) * r];
  const R = BANDS.slice(0, -1).map((y) => TH.map((th) => radius(th, y + 0.01)));
  let u = 0;
  for (let i = 0; i < N; i++) {
    const j = (i + 1) % N;
    // (walking clockwise from above = th increasing: with z south that keeps the outside on the left; quads are
    // given right-to-left as seen from outside so they face out)
    let b0 = 0;
    for (let b = 1; b <= R.length; b++) {
      const same = b < R.length && R[b][i] === R[b0][i] && R[b][j] === R[b0][j];
      if (same) continue;
      const ra = R[b0][i], rb = R[b0][j], y0 = BANDS[b0], y1 = BANDS[b];
      if (ra > 0.5 || rb > 0.5) {
        const a = P(TH[i], ra), c = P(TH[j], rb), l = Math.hypot(c[0] - a[0], c[1] - a[1]);
        M.quad(wall, [c[0], y0, c[1]], [a[0], y0, a[1]], [a[0], y1, a[1]], [c[0], y1, c[1]], { uv: [[u, y1 - y0], [u + l, y1 - y0], [u + l, 0], [u, 0]].map(([uu, v]) => [uu, v + (828 - y1)]) });
        // the terrace where this segment steps back (or the roof of the last band)
        const na = b < R.length ? R[b][i] : 0, nb = b < R.length ? R[b][j] : 0;
        const A2 = P(TH[i], na), C2 = P(TH[j], nb);
        if (M.far && b < R.length) { /* (far: terraces skipped, seen edge-on) */ }
        else M.quad(terr, [a[0], y1, a[1]], [c[0], y1, c[1]], [C2[0], y1, C2[1]], [A2[0], y1, A2[1]]);
      }
      b0 = b;
    }
    u += Math.hypot(...P(TH[j], R[0][j]).map((v, k) => v - P(TH[i], R[0][i])[k]));
  }
  // ---- the spire base and the spire (710 - 828): a lobed then round steel needle with rings
  const ns = M.near ? 12 : M.mid ? 8 : 6;
  prism(M, steel, 6, 7.4, 708, 722, { r1: 5.6, a0: 0 });
  prism(M, steel, ns, 5.4, 722, 760, { r1: 3.4 });
  prism(M, spire, ns, 3.4, 760, 828, { r1: 0.35 });
  if (!M.far) for (const y of [730, 742, 754, 770, 786]) prism(M, spire, ns, 6.4 - (y - 722) * 0.065, y, y + 1.2, { top: spire, bottom: spire });

  // ---- the podium (15 m) on the OSM outline, its roof
  const pod = signedArea(PODIUM) < 0 ? PODIUM : PODIUM.slice().reverse();
  extrude(M, podium, pod, -1, 15);
  polyFill(M, terr, pod, 15);
  M.colPrism(pod, -1, 15, { topKind: 'roof' });
  // collision: the tower's lowest band (15 - 35 m)
  const low = TH.filter((_, k) => k % (N / 24) === 0).map((th) => P(th, radius(th, 16)));
  const lowRing = signedArea(low) < 0 ? low : low.slice().reverse();
  M.colPrism(lowRing, 15, 35, { topKind: 'roof' });

  // ---- placement
  M.footprint(pod);
  M.solid(pod);
  M.proxy(pod, 15); M.proxy(lowRing, 160);
  M.spot('star', [0, 15.2, 75]);
  M.spot('view', [0, 1.7, 220]);
  void lathe; void scale;
}
