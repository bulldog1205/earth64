// Abraj Al-Bait (the Makkah Royal Clock Tower), Mecca (2012): 601 m. The central clock tower -- a square stone
// shaft, the clock stage with four 43 m faces (white dials, green surround, gold script above), the stepped crown
// and the gilded spire with its 23 m crescent -- rising over six hotel towers (~240 m) on a 70 m shopping podium.
// Beige stone with vertical window strips and arched tops. Treated with respect: no gameplay spots on or near it.
// Podium and the clock tower's base from OSM (relation 12896421, way 958867174); the six towers' positions are
// approximate (OSM has no parts for them).
import { box, prism, lathe, polyFill, extrude, ngon, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'abraj_al_bait', name: 'Abraj Al-Bait (Makkah Clock Tower)', wikidata: 'Q41427',
  lat: 21.418804, lon: 39.82549, bearing: 0, heightM: 601,
  osm: ['relation/12896421', 'way/958867174'], refRadius: 150,
  posPerM: 32,
  lodM: { near: 80, mid: 220, far: 600 },
  budget: { near: 3000, mid: 1300, far: 500 },
  aoDist: 14,
  maxEdge: { near: 60, mid: 120 },
  fit: { maxShiftM: 4, maxTurnDeg: 4 },
};

const STONE = hex('#d8c8a6'), GLASS = hex('#5c6b6e'), DIAL = hex('#f2efe6'), GREEN = hex('#1f6b45'), GOLD = hex('#c9a24a');
const POD = [[24.5,-89.6],[24.7,-94.5],[-8,-95.5],[-8.2,-90.7],[-43.5,-91.8],[-71.8,-114.5],[-126.9,-20.5],[-116.6,-15],[-118.2,-11.6],[-84.3,-0.3],[-87.5,62.6],[-85,63],[-85.7,78.2],[-80.3,77.7],[-55.3,94.7],[-35.8,98.7],[-28.3,106.9],[38.7,106.9],[46.2,98.6],[88.1,82.8],[94,83.4],[110.6,78.4],[84.6,15.2],[76.9,-13.1],[86.8,-16.6],[84.5,-29.1],[58.4,-102.3],[42,-89.1]]; // (OSM relation 12896421)
const CT = [5, 75];                                                  // the clock tower's centre
const TOWERS = [[-62, -55, 235], [5, -62, 250], [62, -50, 235], [-78, 25, 225], [72, 22, 225], [5, 10, 245]];

export function build(M) {
  const facadeTex = (soft) => () => { const c = new Canvas(16, 32, STONE); for (const x of [2, 9]) { c.rect(x, 4, 5, 26, GLASS); c.ellipse(x + 2.5, 4, 2.5, 2.2, GLASS); } c.rect(0, 0, 16, 1, scale(STONE, 0.9)); if (soft) c.blur(1); c.fmt = 'ci4'; return c; };
  M.tex('facade', facadeTex(false)); M.tex('facadeF', facadeTex(true));
  M.tex('dial', () => {
    const c = new Canvas(32, 32, GREEN);
    c.rect(0, 0, 32, 6, GOLD); for (let x = 2; x < 30; x += 3) c.rect(x, 1.5, 1.6, 3, GREEN);
    c.ellipse(16, 19, 12.5, 12.5, DIAL); c.ring(16, 19, 11.5, 12.5, GOLD);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; c.rect(16 + Math.cos(a) * 10 - 0.6, 19 + Math.sin(a) * 10 - 0.6, 1.2, 1.2, hex('#222222')); }
    c.line(16, 19, 16, 11, 1.4, hex('#222222')); c.line(16, 19, 21, 21, 1.2, hex('#222222'));
    c.fmt = 'ci4'; return c;
  });
  const facade = M.near ? M.mat('facade', { tex: 'facade', texM: [4, 8] }) : M.mat('facadeF', { tex: 'facadeF', texM: [4, 8] });
  const dial = M.mat('dial', { tex: 'dial', texM: [46, 52], cms: 2, cmt: 2 });
  const stone = M.mat('stone', { color: STONE });
  const gold = M.mat('gold', { color: GOLD });
  const green = M.mat('green', { color: GREEN });
  // ---- the podium (70 m) on the OSM outline
  const pod = signedArea(POD) < 0 ? POD : POD.slice().reverse();
  extrude(M, facade, pod, -1, 70);
  polyFill(M, stone, pod, 70);
  M.colPrism(pod, -1, 70, { topKind: 'roof' });
  // ---- the six hotel towers: square shafts with a setback and a small stepped crown
  for (const [x, z, h] of TOWERS) M.with(() => {
    M.translate(x, 0, z);
    box(M, facade, -18, 70, -18, 18, h - 30, 18, { skip: { bottom: true, top: true } });
    box(M, facade, -14, h - 30, -14, 14, h - 8, 14, { skip: { bottom: true } });
    if (!M.far) box(M, stone, -15, h - 31, -15, 15, h - 29.5, 15, { top: stone });
    prism(M, stone, 4, 9 * Math.SQRT2, h - 8, h, { a0: 45, r1: 2 });
  });
  // ---- the clock tower: the shaft (70 -> 378), the clock stage (378 -> 425), the crown tiers, spire, crescent
  M.with(() => {
    M.translate(CT[0], 0, CT[1]);
    box(M, facade, -28, 70, -24, 28, 150, 24, { skip: { bottom: true, top: true } });
    box(M, facade, -24, 150, -24, 24, 378, 24, { skip: { bottom: true } });
    // the clock stage: four faces (dial texture), green corner piers, gold cornice
    box(M, green, -26, 376, -26, 26, 378, 26, { skip: { bottom: false } });
    for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); M.quad(dial, [-23, 378, 26], [23, 378, 26], [23, 430, 26], [-23, 430, 26]); });
    for (const [sx, sz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) box(M, green, sx * 26 - 3, 378, sz * 26 - 3, sx * 26 + 3, 430, sz * 26 + 3, { skip: { bottom: true } });
    box(M, gold, -27, 430, -27, 27, 433, 27, {});
    // the crown: receding tiers (stone with gold edges), the gilded spire, the crescent
    const tiers = [[22, 433, 455], [17, 455, 480], [12.5, 480, 505], [8.5, 505, 530]];
    for (const [w, a, b] of tiers) { box(M, stone, -w, a, -w, w, b - 2, w, { skip: { bottom: true } }); box(M, gold, -w - 0.6, b - 2, -w - 0.6, w + 0.6, b, w + 0.6, { skip: { bottom: true } }); }
    prism(M, gold, M.near ? 8 : 4, 5.5, 530, 572, { r1: 1.6 });
    lathe(M, gold, [[1.6, 572], [3.2, 574], [1.0, 577]], { segs: M.near ? 8 : 4 });
    // the crescent (an upright half ring, 23 m), facing the axis
    const segs = M.near ? 10 : 5;
    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI * (-0.35 + 1.7 * (i / segs)), a1 = Math.PI * (-0.35 + 1.7 * ((i + 1) / segs)), R = 11.5, r = 9, yc = 589.5;
      const P = (a, rr, zz) => [Math.cos(a) * rr, yc - Math.sin(a) * rr, zz];
      for (const zz of [0.8, -0.8]) M.quad(gold, ...(zz > 0 ? [P(a0, r, zz), P(a1, r, zz), P(a1, R, zz), P(a0, R, zz)] : [P(a1, r, zz), P(a0, r, zz), P(a0, R, zz), P(a1, R, zz)]));
    }
    M.colBox(-28, 70, -24, 28, 150, 24, { topKind: 'roof' });
  });

  // ---- placement (no star or coins: a place of worship)
  M.footprint(pod);
  M.solid(pod);
  M.proxy(pod, 70); M.proxy(rect(CT[0] - 24, CT[1] - 24, CT[0] + 24, CT[1] + 24), 530);
  for (const [x, z, h] of TOWERS) M.proxy(rect(x - 18, z - 18, x + 18, z + 18), h);
  M.spot('view', [0, 1.7, 260]);
  void ngon; void mix;
}
