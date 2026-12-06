#!/usr/bin/env node
// Tree gallery: every species (or a place's mix) built with the real vegetation code (vegetation.js, leafatlas.js)
// and rendered in software (tests/n64/preview.mjs, bilinear atlas sampling like the RDP): the near model at eye
// height, the same tree from 35 m (near model) and its far impostor (crossed quads) side by side, next to a
// 1.6 m Mario-sized marker. For judging the trees without building a ROM.
//   node tools/treegallery.mjs [--scene out/scenes/world/mumbai_colaba] [--all | --species plane,linden] [out.png]
import fs from 'node:fs';
import { makeCanvas, renderTris, perspCamera } from '../tests/n64/preview.mjs';
import { encodePng, readScene } from './scene_io.mjs';
import { makeVegetation } from '../web/js/n64/vegetation.js';
import { SPECIES, SPECIES_NAME } from '../web/js/n64/species.js';
import { atlasSampler } from '../web/js/n64/leafatlas.js';
import { regionOf } from '../web/js/n64/ground.js';
import { makeLight } from '../web/js/n64/light.js';
import { LAYER } from '../web/js/n64/gbi.js';
import { unpack } from '../web/js/n64/texture.js';

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : null; };
const sceneDir = opt('--scene');
const out = args.find((a) => a.endsWith('.png') || a.endsWith('.jpg')) || 'out/look/vegetation/gallery.png';
let scene;
if (sceneDir) scene = await readScene(sceneDir);
else {
  // a neutral temperate place
  const W = 64;
  scene = { bbox: { south: 48.2, north: 48.21, west: 16.37, east: 16.38 }, sizeMeters: { w: 200, h: 200 }, buildings: [], roads: [], water: [], trees: [],
    ground: { image: { width: W, height: W, data: new Uint8ClampedArray(W * W * 4).map((_, i) => [90, 120, 60, 255][i % 4]) } } };
}
const region = regionOf(scene);
const light = makeLight(scene, { climate: region.climate });
const P = { U: 100, mpu: 0.01 };
const V = makeVegetation(scene, P, light, region);
let ids;
if (opt('--species')) ids = opt('--species').split(',');
else if (args.includes('--all') || !sceneDir) ids = Object.keys(SPECIES);
else ids = V.mix.map(([k]) => k);
const atlasS = atlasSampler(V.textures.get('vg_atlas'));
const texSampler = (t) => {
  const px = unpack(t);
  return { sample: (s, tt) => { const x = Math.max(0, Math.min(t.w - 1, Math.floor(s))), y = Math.max(0, Math.min(t.h - 1, Math.floor(tt))); const o = (y * t.w + x) * 4; return [px[o], px[o + 1], px[o + 2], px[o + 3]]; } };
};
const CW = 300, CH = 300, panels = 3;
const cols = Math.min(2, ids.length), rows = Math.ceil(ids.length / cols);
const sheet = { w: CW * panels * cols, h: (CH + 18) * rows, d: null };
sheet.d = new Uint8ClampedArray(sheet.w * sheet.h * 4).fill(30);
const font = (cv, x, y, s) => {}; // (labels are printed on the console)
ids.forEach((id, k) => {
  const sp = SPECIES[id];
  const V = makeVegetation(scene, P, light, region); // (one per species: a level keeps at most 3 impostors)
  const t = { x: 0, z: 0, height: sp.h, radius: sp.form === 'plant' ? 1.4 : sp.h * (sp.w || 0.3), kind: id };
  const near = [], far = [];
  const push = (arr) => (key, def, tri) => arr.push({ v: tri, tex: V.textures.get(def.tex).fmt === 'ci4' ? atlasSampler(V.textures.get(def.tex)) : texSampler(V.textures.get(def.tex)), combine: def.layer === LAYER.ALPHA ? 'texA' : 'tex', cull: def.cull });
  const b = V.build(t, 0, push(near), 'near');
  V.build(t, 0, push(far), 'far');
  // ground + Mario marker
  const ground = (arr) => {
    const g = (x0, z0, x1, z1, c) => { const v = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => ({ x, y: -2, z, s: 0, t: 0, r: c[0], g: c[1], b: c[2], a: 255 })); arr.push({ v: [v[0], v[1], v[2]], combine: 'shade' }, { v: [v[0], v[2], v[3]], combine: 'shade' }); };
    g(-4000, -4000, 4000, 4000, [110, 132, 80]);
    const box = (x0, x1, y0, y1, z0, z1, c) => { for (const q of [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]]) { const vv = q.map((p) => ({ x: p[0], y: p[1], z: p[2], s: 0, t: 0, r: c[0], g: c[1], b: c[2], a: 255 })); arr.push({ v: [vv[0], vv[1], vv[2]], combine: 'shade' }, { v: [vv[0], vv[2], vv[3]], combine: 'shade' }); } };
    const mx = -Math.max(250, (t.radius + 1.2) * 100);
    box(mx - 25, mx + 25, 0, 80, 30, 70, [40, 60, 200]); box(mx - 25, mx + 25, 80, 130, 30, 70, [220, 30, 30]); box(mx - 18, mx + 18, 130, 160, 32, 68, [240, 200, 160]);
  };
  ground(near); ground(far);
  const Hm = Math.max(sp.h, 3) * 100;
  const D = Math.max(Hm, (t.radius * 2 + 1) * 100);
  const views = [
    [near, [D * 0.3, 170, D * 1.25], [0, Hm * 0.5, 0], 55],
    [near, [D * 0.5, 500, D * 2.6], [0, Hm * 0.45, 0], 40],
    [far, [D * 0.5, 500, D * 2.6], [0, Hm * 0.45, 0], 40],
  ];
  views.forEach(([tris, eye, at, fov], p) => {
    const cv = makeCanvas(CW, CH, [150, 190, 230]);
    renderTris(cv, perspCamera(eye, at, fov, 1, 10), tris);
    const ox = ((k % cols) * panels + p) * CW, oy = Math.floor(k / cols) * (CH + 18) + 18;
    for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const i = y * CW + x, o = ((oy + y) * sheet.w + ox + x) * 4; sheet.d[o] = cv.color[i * 3]; sheet.d[o + 1] = cv.color[i * 3 + 1]; sheet.d[o + 2] = cv.color[i * 3 + 2]; sheet.d[o + 3] = 255; }
  });
  console.log(`${k} ${id} (${SPECIES_NAME[id] || id}): ${b.tris} triangles near, row ${Math.floor(k / cols)} col ${k % cols}`);
});
for (let i = 3; i < sheet.d.length; i += 4) sheet.d[i] = 255;
// --each DIR: one image per species too (DIR/gallery_<species>.png: its three panels)
if (opt('--each')) {
  fs.mkdirSync(opt('--each'), { recursive: true });
  ids.forEach((id, k) => {
    const w = CW * panels, h = CH, d = new Uint8ClampedArray(w * h * 4);
    const ox = (k % cols) * panels * CW, oy = Math.floor(k / cols) * (CH + 18) + 18;
    for (let y = 0; y < h; y++) d.set(sheet.d.subarray(((oy + y) * sheet.w + ox) * 4, ((oy + y) * sheet.w + ox + w) * 4), y * w * 4);
    fs.writeFileSync(`${opt('--each')}/gallery_${id}.png`, encodePng(w, h, d));
  });
}
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(out.replace(/\.jpg$/, '.png'), encodePng(sheet.w, sheet.h, sheet.d));
console.log(`wrote ${out.replace(/\.jpg$/, '.png')} (${ids.length} species)`);
