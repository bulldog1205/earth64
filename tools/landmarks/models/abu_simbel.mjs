// Abu Simbel, Nubia (Ramesses II, ~1264 BC; moved up the cliff 1964-68): the Great Temple's facade cut into the
// sandstone -- four seated colossi of the king, 20 m tall, in the nemes and the double crown, hands on their knees
// (the second from the south broken: its head and torso lie at its feet), the doorway between them with Ra-Horakhty
// in the niche above, the frieze of baboons along the top of the 35 x 30 m facade, all under the rounded artificial
// hill of the relocation; facing the sunrise over Lake Nasser (front_deg 105). The site: OSM way 594065767 (area).
import { box, extrude, polyFill, prism, rect, semidome, dome } from '../lib/shapes.mjs';
import { loft } from '../lib/loft.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'abu_simbel', name: 'Abu Simbel', wikidata: 'Q134140',
  lat: 22.33694, lon: 31.62556, bearing: -75, heightM: 33,
  osm: ['way/594065767'], refRadius: 120,
  flatten: false, fit: { enabled: false },
  lodM: { near: 70, mid: 180, far: 360 },
  budget: { far: 800 },
};
const SAND = hex('#c9955f'), SAND_D = hex('#8a5f38'), ROCK = hex('#b58456');

export function build(M) {
  M.tex('rock', () => { const c = new Canvas(32, 32, ROCK), N = noise2(7); c.map((x, y) => scale(ROCK, 0.82 + 0.3 * N(x / 6, y / 3))); for (let k = 0; k < 4; k++) c.rect(0, k * 8 + 7, 32, 0.6, scale(ROCK, 0.78)); c.fmt = 'ci8'; return c; });
  M.tex('frieze', () => { const c = new Canvas(32, 16, SAND); for (let k = 0; k < 8; k++) { c.ellipse(k * 4 + 2, 6, 1.4, 1.6, scale(SAND, 0.72)); c.rect(k * 4 + 1.2, 7.5, 1.6, 6, scale(SAND, 0.72)); } c.rect(0, 0, 32, 2, scale(SAND, 0.8)); c.rect(0, 14, 32, 2, scale(SAND, 0.85)); c.fmt = 'ci4'; return c; });
  M.tex('carved', () => { const c = new Canvas(32, 32, SAND); for (let r = 0; r < 6; r++) for (let k = 0; k < 6; k++) if ((r * 7 + k * 3) % 4) c.rect(2 + k * 5, 2 + r * 5, 2.5, 3, scale(SAND, 0.8)); c.grain(0.06, 2, 3); c.fmt = 'ci4'; return c; });
  const rock = M.far ? M.mat('rock_far', { color: ROCK }) : M.mat('rock', { tex: 'rock', texM: [8, 8] });
  const sand = M.mat('sand', { color: SAND });
  const sandD = M.mat('sand_d', { color: mix(SAND, SAND_D, 0.45) });
  const frieze = M.mat('frieze', { tex: 'frieze', texM: [4, 2], cmt: 2 });
  const carved = M.mat('carved', { tex: 'carved', texM: [5, 5] });
  const dark = M.mat('door', { color: hex('#2a1f16') });

  // ---- the hill: the relocation's dome-shaped rock behind the facade (a rounded mound), the cliff face's cut
  // (the relocation's mound: a half dome of rock behind the facade)
  M.with(() => { M.translate(0, 0, -40); M.scale(1.1, 1, 1); dome(M, rock, 40, 34, -3, { segs: M.seg(18, 8), rings: M.seg(6, 3) }); });
  // the facade: a flat cut 35 m wide, 31 m tall, set into the hill's front (z = 0), with the frieze on top
  box(M, M.far ? sand : carved, -21, -3, -12, 21, 31, 0.5, { skip: { bottom: true } });
  M.quad(frieze, [-17.5, 28.5, 0.55], [17.5, 28.5, 0.55], [17.5, 31, 0.55], [-17.5, 31, 0.55]);
  M.colBox(-21, -3, -12, 21, 31, 0.5, { topKind: 'roof' });
  // the doorway and the niche with Ra-Horakhty above it
  M.quad(dark, [-2.2, 0, 0.56], [2.2, 0, 0.56], [2.2, 7.5, 0.56], [-2.2, 7.5, 0.56]);
  box(M, sandD, -1.8, 13, 0.4, 1.8, 19, 1.4);
  if (!M.far) M.with(() => { M.translate(0, 13, 1.2); loft(M, sand, [{ c: [0, 0, 0], r: [1.2, 0.7] }, { c: [0, 3.2, 0], r: [1.0, 0.6] }, { c: [0, 4.6, 0.1], r: [0.55, 0.5] }, { c: [0, 5.6, 0], r: [0.6, 0.6] }, { c: [0, 6.0, 0], r: [0.1, 0.1] }], { segs: 6 }); });
  // ---- the four seated colossi (20 m), 8.6 m apart
  const g = (x, w) => Math.exp(-((x / w) ** 2));
  [-13, -4.4, 4.4, 13].forEach((x, i) => M.with(() => {
    M.translate(x, 0, 1);
    const broken = i === 1;
    // the throne, the shins and feet, the thighs
    box(M, sand, -3.8, -1, -1, 3.8, 9, 2.5, { skip: { bottom: true } });
    for (const s of [-1.6, 1.6]) {
      box(M, sand, s - 1.3, -1, 5.0, s + 1.3, 8.2, 7.3, { skip: { bottom: true } });            // the shin
      box(M, sand, s - 1.4, -1, 7.3, s + 1.4, 1.0, 9.6, { skip: { bottom: true } });            // the foot
      box(M, sand, s - 1.4, 8.2, 2.5, s + 1.4, 10.4, 7.3);                                      // the thigh
      box(M, sandD, s * 2.2 - 0.9, 10.4, 3.2, s * 2.2 + 0.9, 11.2, 7.1);                        // the hand on the knee
    }
    if (broken) {
      // the fallen upper body lying in front of the feet
      box(M, sand, -3.4, -1, 10.5, 3.2, 2.6, 16.8, { skip: { bottom: true } });
      return M.colBox(-3.8, -1, -1, 3.8, 10.4, 9.6, { topKind: 'floor' });
    }
    // the torso, the nemes and the face, the double crown
    loft(M, sand, [{ c: [0, 10, 1.6], r: [3.4, 1.9] }, { c: [0, 13, 1.5], r: [3.6, 1.8] }, { c: [0, 15.2, 1.4], r: [3.9, 1.7] }, { c: [0, 16.0, 1.4], r: [2.2, 1.6] }], { segs: M.far ? 6 : M.seg(12, 6) });
    const face = (a, y) => 1 + 0.18 * g(a - Math.PI / 2, 0.2) * g(y - 17.7, 0.6);
    loft(M, sand, [[16.0, 2.7, 1.8], [17.0, 2.3, 1.9], [18.0, 2.1, 1.95], [19.0, 1.9, 1.8], [19.6, 1.5, 1.5]].map(([y, rx, rz]) => ({ c: [0, y, 1.8], r: [rx, rz], rf: M.near ? (a) => face(a, y) : null })), { segs: M.far ? 6 : M.seg(14, 6) });
    prism(M, sand, M.seg(10, 6), 1.4, 19.6, 22.6, { r1: 0.7, smooth: true });                       // the double crown
    if (!M.far) box(M, sandD, -0.5, 14.6, 3.3, 0.5, 16.4, 3.7);                                      // the beard
    M.colBox(-3.8, -1, -1, 3.8, 16, 9.6, { topKind: 'floor' });
  }));
  M.footprint(rect(-21, -12, 21, 9.6));
  M.solid(rect(-48, -44, 48, 9.6));
  M.proxy(rect(-21, -12, 21, 1), 31);
  M.spot('view', [0, 1.7, 55]);
  void extrude; void polyFill;
}
