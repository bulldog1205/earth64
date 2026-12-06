// The Yasaka Pagoda (Hōkan-ji), Kyoto (1440): the five-storey wooden pagoda, 46 m, rising over the sloping lanes of
// Higashiyama: deep dark tile eaves on each storey, each tier a little smaller, white plaster between dark posts,
// the bronze sōrin with nine rings from 36 m. OSM way 371717416 (八坂の塔).
import { box, prism, lathe, rect } from '../lib/shapes.mjs';
import { curvedPyramidRoof } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'yasaka_pagoda', name: 'Yasaka Pagoda', wikidata: 'Q1146431',
  lat: 34.998559, lon: 135.779251, bearing: 0, heightM: 46,
  osm: ['way/371717416'], refRadius: 80,
  lodM: { near: 45, mid: 120, far: 260 },
  budget: { near: 1000, mid: 450, far: 200 },
  fit: { maxShiftM: 3, maxTurnDeg: 6 },
};

const WOOD = hex('#4a3a30'), PLASTER = hex('#ece6d8'), TILE = hex('#3f4246'), BRONZE = hex('#5c5f4e');

export function build(M) {
  M.tex('storey', () => { const c = new Canvas(16, 16, PLASTER); for (const x of [0, 5, 10, 15]) c.rect(x, 0, 1.5, 16, WOOD); c.rect(0, 0, 16, 2, WOOD).rect(0, 14, 16, 2, WOOD); c.rect(6.5, 4, 3.5, 10, scale(WOOD, 1.2)); c.fmt = 'ci4'; return c; });
  M.tex('tile', () => { const c = new Canvas(16, 16, TILE); c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.8) : null)); c.fmt = 'ci4'; return c; });
  const storey = M.mat('storey', { tex: 'storey', texM: [6.4, 3.2], cmt: 2 });
  const tile = M.mat('tile', { tex: 'tile', texM: [1.4, 1.4] });
  const wood = M.mat('wood', { color: WOOD });
  const bronze = M.mat('bronze', { color: BRONZE });
  box(M, M.mat('stone', { color: hex('#9c968a') }), -5, -1, -5, 5, 1.0, 5, { skip: { bottom: true } });
  M.colBox(-5, -1, -5, 5, 1.0, 5, { topKind: 'floor' });
  let y = 1.0;
  for (let k = 0; k < 5; k++) {
    const w = 3.2 - k * 0.22, sh = k ? 4.6 : 5.6;
    box(M, storey, -w, y, -w, w, y + sh, w, { skip: { bottom: true, top: true } });
    y += sh;
    curvedPyramidRoof(M, tile, w + 2.9, y - 0.4, 2.1, { sag: 0.22, lift: 0.55, nSlope: M.near ? 2 : 1, nEave: M.near ? 4 : 2, fascia: M.far ? null : wood });
    y += 1.6;
  }
  // the sōrin from 36 m: the base, nine rings, the water flame and the jewel
  lathe(M, bronze, [[1.1, y - 0.2], [0.8, y + 0.8]], { segs: 6 });
  prism(M, bronze, M.near ? 6 : 4, 0.3, y + 0.8, 46, { r1: 0.12 });
  if (!M.far) for (let i = 0; i < 9; i++) prism(M, bronze, 6, 0.95 - i * 0.04, y + 1.6 + i * 0.85, y + 1.85 + i * 0.85, { top: bronze, bottom: bronze });
  M.colBox(-3.2, 1, -3.2, 3.2, 4.6, 3.2, { topKind: 'roof' });
  M.footprint(rect(-6.5, -6.5, 6.5, 6.5));
  M.solid(rect(-5, -5, 5, 5));
  M.proxy(rect(-3.2, -3.2, 3.2, 3.2), 46);
  M.spot('view', [0, 1.7, 40]);
  void mix;
}
