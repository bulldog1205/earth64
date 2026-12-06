// Castle of Good Hope, Cape Town (1666-1679): the pentagonal star fort of the Dutch East India Company -- stone
// curtain walls about 10 m high with the five arrowhead bastions, the main gate with its bell tower on the seaward
// side, the ochre-yellow buildings inside (the Kat with its balcony) along the dividing wall, the moat sections.
// Outline OSM relation 57263 (the bastions' points); placed on the ring itself.
import { box, extrude, polyFill, prism, rect } from '../lib/shapes.mjs';
import { ccwRing } from '../lib/tower.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'castle_of_good_hope', name: 'Castle of Good Hope', wikidata: 'Q1049562',
  lat: -33.925908, lon: 18.427725, bearing: 0, heightM: 12,
  osm: ['relation/57263'], refRadius: 160, fit: { maxShiftM: 6, maxTurnDeg: 3 },
  lodM: { near: 70, mid: 200, far: 400 },
};
const STONE = hex('#8f8a7c'), OCHRE = hex('#e0b04a'), ROOF = hex('#5a5550'), GRASS = hex('#7e9a52');
const OUT = ccwRing([[-13.1, 87.1], [-16.3, 73.9], [47.8, 58.9], [50.9, 71.6], [92.5, 76.1], [81.8, 35.7], [68, 35.1], [72.9, -30.5], [86.6, -29.6], [103.8, -68.4], [61.5, -70.5], [55.7, -56.2], [-5.1, -81.3], [0.2, -94], [-30.1, -122.6], [-44.6, -83], [-34.1, -73.6], [-77.4, -24.7], [-87.8, -33.6], [-123.9, -12.2], [-90, 13.7], [-78.8, 6.8], [-44.2, 62.3], [-56.1, 69.4], [-47.6, 109.9]]);

export function build(M) {
  M.tex('stone', () => { const c = new Canvas(32, 32, STONE), N = noise2(3); c.ashlar(4, 9, 0.82, { seed: 6, vary: 0.1 }); c.map((x, y, col) => scale(col, 0.9 + 0.2 * N(x / 5, y / 4))); c.rect(0, 0, 32, 3, scale(STONE, 1.15)); c.fmt = 'ci8'; return c; });
  M.tex('ochre', () => { const c = new Canvas(32, 16, OCHRE); for (let k = 0; k < 4; k++) c.rect(k * 8 + 2.5, 4, 3, 7, hex('#3a3328')); c.rect(0, 0, 32, 1.5, hex('#f4efe4')); c.fmt = 'ci4'; return c; });
  const stone = M.far ? M.mat('stone_far', { color: STONE }) : M.mat('stone', { tex: 'stone', texM: [6, 6] });
  const ochre = M.far ? M.mat('ochre_far', { color: OCHRE }) : M.mat('ochre', { tex: 'ochre', texM: [12, 6], cmt: 2 });
  const roof = M.mat('roof', { color: ROOF });
  const grass = M.mat('grass', { color: GRASS });
  // the curtain walls and bastions (10 m), the rampart walk on top (walkable), the courtyard lawn inside
  extrude(M, stone, OUT, -2, 10, { top: M.mat('rampart', { color: scale(STONE, 1.12) }) });
  M.colPrism(OUT, -2, 10, { topKind: 'floor' });
  // the inner buildings along the dividing wall (ochre, 2 storeys, roofs), the Kat in the middle with its balcony
  box(M, ochre, -40, 10, -12, 40, 18, 0, { skip: { bottom: true } });
  box(M, roof, -40.5, 18, -12.5, 40.5, 19.5, 0.5, { skip: { bottom: true } });
  box(M, ochre, -10, 10, -14, 10, 21, 2, { skip: { bottom: true } });
  box(M, roof, -10.5, 21, -14.5, 10.5, 22.5, 2.5, { skip: { bottom: true } });
  if (!M.far) box(M, M.mat('balcony', { color: hex('#f4efe4') }), -3, 14, 2, 3, 14.6, 4);
  // the main gate with its bell tower on the seaward side
  M.with(() => { M.translate(-40, 0, 66); box(M, stone, -5, 10, -3, 5, 14, 3); box(M, stone, -2, 14, -2, 2, 19, 2); prism(M, roof, 4, 2.6, 19, 22, { r1: 0.2, a0: 45 }); });
  M.footprint(OUT);
  M.solid(OUT);
  M.proxy(OUT, 10);
  M.spot('view', [-40, 1.7, 140]);
  void polyFill; void rect; void grass; void mix;
}
