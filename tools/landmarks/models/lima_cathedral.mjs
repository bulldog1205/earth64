// Cathedral of Lima, Plaza Mayor (1535-1797): the sand-yellow church with white trim facing the Plaza Mayor
// (front_deg 300, +z here) -- the twin neoclassical bell towers with their arcaded belfries and dark slate spire caps,
// the carved stone portal between them like a retablo, the long nave under its vaults, the Sagrario beside it.
// Outline OSM relation 8531715 (the cathedral with the Sagrario's wing).
import { box, extrude, polyFill, prism, lathe, rect } from '../lib/shapes.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'lima_cathedral', name: 'Cathedral of Lima', wikidata: 'Q2446793',
  lat: -12.04647, lon: -77.03004, bearing: 120, heightM: 50,
  osm: ['relation/8531715'], refRadius: 120,
  lodM: { near: 55, mid: 160, far: 320 },
};
const SAND = hex('#d9c4a0'), TRIM = hex('#efe8d8'), CAP = hex('#4a4f55'), WOOD = hex('#5b3a25'), WIN = hex('#2f2a24');
const OUT = ccwRing([[34.3, 1.6], [35.3, -11.2], [39.1, -11], [44.3, -101.9], [-14.2, -107.3], [-17.8, -48.1], [-35.8, -48.6], [-35.7, -2.8], [-14.3, -2.1]]);
const H = 18;

export function build(M) {
  M.tex('wall', () => { const c = new Canvas(32, 32, SAND); c.rect(0, 0, 32, 2, TRIM); c.rect(0, 30, 32, 2, TRIM); for (const x of [8, 24]) { c.arch(x - 3, x + 3, 22, 10, WIN); c.rect(x - 3.5, 22, 7, 1, TRIM); } c.grain(0.04, 2, 3); c.fmt = 'ci8'; return c; });
  M.tex('portal', () => { const c = new Canvas(32, 64, TRIM); for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) c.rect(2 + k * 8, 4 + r * 15, 1.5, 12, scale(TRIM, 0.8)); for (let r = 0; r < 3; r++) c.arch(11, 21, 16 + r * 15, 8 + r * 15, scale(SAND, 0.75)); c.arch(10, 22, 64, 48, WIN); c.fmt = 'ci8'; return c; });
  M.tex('belfry', () => { const c = new Canvas(16, 16, TRIM); c.arch(4, 12, 14, 6, WIN); c.rect(0, 0, 16, 1.5, scale(TRIM, 0.85)); c.fmt = 'ci4'; return c; });
  const wall = M.far ? M.mat('sand_far', { color: SAND }) : M.mat('wall', { tex: 'wall', texM: [8, 8] });
  const portal = M.mat('portal', { tex: 'portal', texM: [14, 28], cms: 2, cmt: 2 });
  const belfry = M.far ? M.mat('trim_far', { color: TRIM }) : M.mat('belfry', { tex: 'belfry', texM: [5, 6], cmt: 2 });
  const trim = M.mat('trim', { color: TRIM });
  const cap = M.mat('cap', { color: CAP });
  const roof = M.mat('roof', { color: scale(SAND, 0.85) });
  extrude(M, wall, OUT, -2, H);
  polyFill(M, roof, OUT, H - 0.05);
  M.colPrism(OUT, -2, H, { topKind: 'roof' });
  // the vaults' low domes along the nave roof, the crossing dome
  if (!M.far) for (const z of [-30, -50, -70, -90]) M.with(() => { M.translate(12, 0, z); lathe(M, roof, [[7, H], [6, H + 2.4], [3, H + 3.6], [0.2, H + 4]], { segs: M.seg(12, 6) }); });
  // the portal between the towers (the retablo facade), its gable
  M.quad(portal, [-2, 0, 0.9], [26, 0, 1.7], [26, 28, 1.7], [-2, 28, 0.9], { uv: [[0, 28], [14, 28], [14, 0], [0, 0]] });
  // the twin towers: square shafts, the two arcaded belfry storeys, the slate caps with their lanterns
  for (const [x, z] of [[-8.5, -5], [31, -4]]) M.with(() => {
    M.translate(x, 0, z);
    box(M, wall, -5.5, -2, -5.5, 5.5, 26, 5.5, { skip: { bottom: true, top: true } });
    box(M, trim, -6, 26, -6, 6, 27, 6);
    for (const [y0, y1, s] of [[27, 34, 5], [35, 41, 4.2]]) { box(M, belfry, -s, y0, -s, s, y1, s, { skip: { bottom: true, top: true } }); box(M, trim, -s - 0.5, y1, -s - 0.5, s + 0.5, y1 + 1, s + 0.5); }
    lathe(M, cap, [[4.5, 42], [4, 44], [2.6, 46.5], [1.2, 48], [0.3, 50]], { segs: M.seg(8, 4) });
    prism(M, trim, 4, 0.15, 50, 52, { r1: 0.05 });
    M.colBox(-5.5, -2, -5.5, 5.5, 42, 5.5, { topKind: 'roof' });
  });
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(OUT, H);
  M.spot('view', [12, 1.7, 70]);
  void rect; void WOOD; void mix;
}
