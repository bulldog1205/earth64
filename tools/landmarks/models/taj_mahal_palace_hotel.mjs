// The Taj Mahal Palace hotel, Mumbai (1903): the Indo-Saracenic palace wing beside the Gateway of India -- grey
// basalt facades striped with cream arches, cornices and arched balconies, six storeys, the great red-tiled onion
// dome over the centre and the smaller domed turrets at the corners. Plan from OSM (way 28846517; the long axis to
// compass 23.6: bearing -66.4, the harbour side at the model's +z).
import { box, prism, lathe, polyFill, extrude, rect } from '../lib/shapes.mjs';
import { latheFn, onionFn, finial } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'taj_mahal_palace_hotel', name: 'Taj Mahal Palace Hotel', wikidata: 'Q1061039',
  lat: 18.921903, lon: 72.833086, bearing: -66.4, heightM: 50,
  osm: ['way/28846517'], refRadius: 120,
  lodM: { near: 50, mid: 140, far: 300 },
  budget: { near: 2400, mid: 1000, far: 400 },
  fit: { maxShiftM: 3, maxTurnDeg: 4 },
};

const GREY = hex('#7d786f'), CREAM = hex('#e6d9bc'), RED = hex('#a9432f'), WHITE = hex('#efe9dc');
const OSM = [[-76.4,37.6],[34.7,37.6],[34.7,20],[44.6,20],[44.7,34.3],[66,34.3],[65.9,2.1],[76.8,2.1],[76.7,-36.3],[65.4,-36.3],[65.4,-26.2],[8.2,-26.2],[8.4,11.8],[-49.6,11.8],[-49.8,-37.7],[-76.8,-37.7]]; // (OSM way 28846517)
const H = 30;

export function build(M) {
  M.tex('facade', () => { const c = new Canvas(16, 32, GREY); c.ashlar(4, 8, 0.9, { seed: 3, vary: 0.06 }); for (const y of [2, 12, 22]) { c.arch(3, 13, y + 9, y + 3, CREAM); c.arch(4.5, 11.5, y + 9, y + 4, hex('#2d2a26')); } c.rect(0, 0, 16, 1.5, CREAM).rect(0, 10.5, 16, 1, CREAM).rect(0, 20.5, 16, 1, CREAM); c.fmt = 'ci4'; return c; });
  M.tex('dome', () => { const c = new Canvas(16, 32, RED); c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.8) : y % 4 === 0 ? scale(col, 0.9) : null)); c.fmt = 'ci4'; return c; });
  const facade = M.mat('facade', { tex: 'facade', texM: [4, 15] });
  const dome = M.mat('dome', { tex: 'dome', texM: [3, 6] });
  const cream = M.mat('cream', { color: CREAM });
  const white = M.mat('white', { color: WHITE });
  const ring = signedArea(OSM) < 0 ? OSM : OSM.slice().reverse();
  extrude(M, facade, ring, -1, H);
  polyFill(M, M.mat('roof', { color: mix(GREY, CREAM, 0.3) }), ring, H);
  if (!M.far) extrude(M, cream, ring, H, H + 1.2);
  M.colPrism(ring, -1, H, { topKind: 'roof' });
  // ---- the central dome (red tiles, a white drum with arched windows, a lantern) and the corner turrets
  M.with(() => {
    M.translate(-20, 0, 24.5);
    prism(M, white, M.near ? 16 : 8, 9.5, H, H + 6, { smooth: true });
    latheFn(M, dome, onionFn(9.2, 10.2, H + 6, 12.5, { bulgeT: 0.3, rTop: 1, pow: 0.85 }), M.near ? 7 : 4, { segs: M.near ? 20 : 10 });
    prism(M, white, 8, 1.4, H + 18.5, H + 21, { top: white });
    finial(M, M.mat('gold', { color: hex('#c9a24a') }), H + 21, 2.5, 0.5, { segs: 5, simple: true });
  });
  for (const [x, z] of [[-74, 35], [32, 35], [-74, -35], [74, -34], [63, 31]]) M.with(() => {
    M.translate(x, 0, z);
    prism(M, facade, 8, 3.6, H, H + 4.5, { a0: 22.5 });
    latheFn(M, dome, onionFn(3.4, 3.8, H + 4.5, 5, { rTop: 0.3 }), M.near ? 4 : 2, { segs: M.near ? 10 : 6 });
  });
  // ---- placement
  M.footprint(ring);
  M.solid(ring);
  M.proxy(ring, H);
  M.spot('view', [-20, 1.7, 110]);
  void box; void lathe; void rect;
}
