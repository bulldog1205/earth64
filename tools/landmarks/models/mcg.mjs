// Melbourne Cricket Ground (1853; the stands of 1992-2006): the oval bowl round the cricket field (171 x 146 m) with
// the pitch in its middle, the continuous ring of tall multi-tier stands under white sloping roofs, and the six very
// tall light towers leaning their banks of floodlights over the roof. On the stadium's OSM area (way 210337258),
// placed by its anchor; the long axis along the model's x (bearing 42).
import { prism, box, polyFill, around } from '../lib/shapes.mjs';
import { bowl } from '../lib/stadium.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'mcg', name: 'Melbourne Cricket Ground', wikidata: 'Q330136',
  lat: -37.819967, lon: 144.983449, bearing: 42, heightM: 75,
  osm: ['way/210337258'], refRadius: 220, fit: { enabled: false },
  lodM: { near: 60, mid: 240, far: 520 },
};
const ROOF = hex('#eef0f0'), CONC = hex('#cfccc5'), SEATS = hex('#3a5f8a'), GRASS = hex('#5c9e44'), TOWER = hex('#d9d9d6');

export function build(M) {
  M.tex('facade', () => { const c = new Canvas(32, 32, CONC); for (let k = 0; k < 4; k++) c.rect(k * 8 + 1, 0, 2, 32, scale(CONC, 0.8)); for (const y of [8, 18, 27]) c.rect(0, y, 32, 3, mix(hex('#2d3438'), CONC, 0.3)); c.fmt = 'ci4'; return c; });
  M.tex('seats', () => { const c = new Canvas(16, 16, SEATS); for (let r = 0; r < 8; r++) c.rect(0, r * 2 + 1, 16, 0.6, scale(SEATS, 0.6)); c.rect(0, 0, 16, 4, mix(SEATS, hex('#c8a84a'), 0.5)); c.fmt = 'ci4'; return c; });
  M.tex('field', () => { const c = new Canvas(32, 32, GRASS); for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 4, 32, scale(GRASS, 1.1)); c.fmt = 'ci4'; return c; });
  const facade = M.far ? M.mat('conc_far', { color: CONC }) : M.mat('facade', { tex: 'facade', texM: [10, 40], cmt: 2 });
  const seats = M.far ? M.mat('seats_far', { color: SEATS }) : M.mat('seats', { tex: 'seats', texM: [8, 8] });
  const roof = M.mat('roof', { color: ROOF });
  const under = M.mat('under', { color: scale(CONC, 0.8) });
  const field = M.mat('field', { tex: 'field', texM: [20, 20] });
  const { outline } = bowl(M, { rx: 150, rz: 130, facade, stands: seats, roof, under, field, h: 38, roofH: 45, roofIn: 0.78, sections: [[0.6, 1], [0.64, 3], [0.8, 18], [0.93, 36]] });
  // the cricket pitch in the middle
  polyFill(M, M.mat('pitch', { color: hex('#c9b98a') }), ccwRing([[-10, -1.5], [10, -1.5], [10, 1.5], [-10, 1.5]]), 1.03);
  // the six light towers: lattice-like masts leaning in, the floodlight banks at the top
  around(6, (a) => M.with(() => {
    M.rotateY(a + 30);
    M.translate(148, 0, 0);
    prism(M, M.mat('tower', { color: TOWER }), 4, 1.8, -2, 75, { r1: 0.9, a0: 45 });
    box(M, M.mat('lights', { color: mix(TOWER, hex('#f6f2d6'), 0.5) }), -7, 72, -4.5, -1, 80, 4.5);
    M.colBox(-1.8, -2, -1.8, 1.8, 75, 1.8, { topKind: 'roof' });
  }));
  M.footprint(outline);
  M.solid(outline);
  M.proxy(outline, 40, { roofed: false });
  M.spot('view', [0, 1.7, 175]);
}
