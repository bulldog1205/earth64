#!/usr/bin/env node
// Prop kit gallery: every model family + variant a country's culture asks for (propkit.js kitOf), built with the
// real mesher and atlases (propmesh.js, propmodels.js, propatlas.js) and rendered in software (tests/n64/preview.mjs)
// with bilinear texture filtering like the N64, the contact shadow, each framed to its size next to a 1.6 m
// Mario-sized marker on a pavement tile, labelled. For judging the models without building a ROM.
//   node tools/propgallery.mjs JP [out.png] [--all]           (--all: every family, not just the kit's)
//   node tools/propgallery.mjs --family postbox [out.png]     (one family: its variant in every country that has it)
import fs from 'node:fs';
import { makeCanvas, renderTris, perspCamera } from '../tests/n64/preview.mjs';
import { encodePng } from './scene_io.mjs';
import { kitOf } from '../web/js/n64/propkit.js';
import { makePropAtlas } from '../web/js/n64/propatlas.js';
import { makeMesher, BUILD, buildSpan } from '../web/js/n64/propmodels.js';
import { makeLight } from '../web/js/n64/light.js';
import { LAMPS, utilityPole, busShelter } from '../web/js/n64/streetmodels.js';
const STREETF = { lamp: (M, w) => LAMPS[w.v](M, { reach: 1.6, cols: [] }), pole: (M, w) => utilityPole(M, { kind: w.v.replace('jp', 'concrete'), jp: w.v === 'jp', tr: true }), shelter: (M) => busShelter(M, {}) };

const args = process.argv.slice(2);
const famArg = args.includes('--family') ? args[args.indexOf('--family') + 1] : null;
const iso = (args.find((a) => /^[A-Z]{2}$/.test(a)) || 'JP');
// (--street: the lamps, utility poles and the bus shelter of streetmodels.js)
const out = args.find((a) => /\.(png)$/.test(a)) || (famArg ? `out/look/props2/gallery_${famArg}.png` : `out/look/props2/gallery_${iso}.png`);
const dir = new URL('../web/js/n64/data/culture/', import.meta.url);
const culture = (c) => JSON.parse(fs.readFileSync(new URL(`${c}.json`, dir)));

const ALLV = { postbox: ['pillar', 'post', 'wall', 'pedestal', 'usbox', 'rural'], phonebox: ['k6', 'booth', 'hood'], kiosk: ['box', 'hex', 'pavilion', 'booth', 'shack', 'container', 'money'], shrine: ['spirit', 'jizo', 'hokora', 'torii', 'orthodox', 'hindu', 'earthgod', 'mound', 'stupa', 'niche', 'cross', 'roofcross'], fountain: ['wallace', 'nasone', 'sabil', 'pump', 'tap', 'basin', 'trough'], animal: ['dog', 'cat', 'goat', 'cow', 'chicken', 'pigeon', 'crow', 'donkey', 'monkey'], chairs: ['', 'stools', 'shisha'], bench: ['back', 'plain', 'concrete', 'charpai', 'platform'], bin: ['round', 'wheelie', 'hoop', 'post'], cafe: ['', 'bistro', 'terrace'], goods: ['', 'rack', 'sacks', 'cylinders', 'jugs'], rooftank: ['', 'blue', 'nyc', 'solar'], vending: ['', 'row'], tabac: ['', 'it'], bikes: ['', 'rack'], bollard: ['plain', 'ball', 'cannon', 'meter'], flagpole: ['free', 'bracket'], hydrant: ['post', 'sign'], pots: ['', 'jars'] };
const ALLF = ['column', 'bandstand', 'policebox', 'mirror', 'umbrella', 'stall', 'foodstall', 'cart', 'moto', 'generator', 'watertank', 'dish', 'speaker', 'playground', 'carpetrack', 'shadesail', 'belisha', 'memorial', 'hoop', 'lanterns', 'barberpole', 'carpets', 'newsbox', 'pharmacy', 'recycling', 'dumpster', 'gaspipe', 'railing', 'speedbump', 'acunit', 'nobori', 'noren', 'busstop', 'milestone', 'steamstack', 'posters', 'stonelantern', 'meterbox', 'garland', 'manhole'];

// cells: [{ C, iso, w }]
let cells = [];
if (args.includes('--street')) {
  const C = culture(iso);
  for (const v of Object.keys(LAMPS)) cells.push({ C, iso, w: { fam: 'lamp', v, id: 'lamp_' + v, cols: [] } });
  for (const v of ['jp', 'concrete', 'slotted', 'wood', 'steel']) cells.push({ C, iso, w: { fam: 'pole', v, id: 'pole_' + v, cols: [] } });
  cells.push({ C, iso, w: { fam: 'shelter', v: '', id: 'bus_shelter', cols: [] } });
} else if (famArg) {
  for (const f of fs.readdirSync(dir).filter((f) => /^[A-Z]{2}\.json$/.test(f))) {
    const C = JSON.parse(fs.readFileSync(new URL(f, dir)));
    for (const w of kitOf({ C, iso: C.iso2, place: { lat: 35, lon: 0, urban: 'urban' } })) if (w.fam === famArg) cells.push({ C, iso: C.iso2, w });
  }
  // one per variant + colour scheme
  const seen = new Set();
  cells = cells.filter((c) => { const k = `${c.w.v}|${JSON.stringify(c.w.cols.slice(0, 2))}|${c.w.style || ''}`; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 30);
  if (!cells.length) for (const v of ALLV[famArg] || ['']) cells.push({ C: culture(iso), iso, w: { fam: famArg, v, id: `${famArg}_${v}`, cols: [], sz: null } });
} else {
  const C = culture(iso);
  const K = { C, iso, place: { lat: 35, lon: 0, urban: 'urban' } };
  let kit = kitOf(K);
  if (args.includes('--all')) {
    const fams = new Set(kit.map((w) => `${w.fam}:${w.v}`));
    for (const [fam, vs] of Object.entries(ALLV)) for (const v of vs) if (!fams.has(`${fam}:${v}`)) kit.push({ fam, v, id: `${fam}_${v}`, cols: [], sz: null });
    for (const fam of ALLF) if (!kit.some((w) => w.fam === fam)) kit.push({ fam, v: '', id: fam, cols: [], sz: null });
    for (const k of ['bunting', 'lantern', 'lights', 'picado', 'laundry', 'cables', 'garland', 'prayer']) if (!kit.some((w) => (w.fam === 'string' ? w.v : w.fam) === k)) kit.push({ fam: ['laundry', 'cables'].includes(k) ? k : 'string', v: k, id: k, cols: [], sz: null });
  }
  cells = kit.filter((w) => BUILD[w.fam] || ['laundry', 'string', 'cables', 'treeguard', 'trunkpaint'].includes(w.fam)).filter((w) => !['treeguard', 'trunkpaint'].includes(w.fam)).map((w) => ({ C, iso, w }));
}

const light = makeLight(null, {});
const U = 100;
// bilinear samplers over an RGBA16 atlas (the N64's 3-point filter is close enough), clamped to the texture
const sampler = (t) => {
  const px = (x, y) => { x = Math.max(0, Math.min(63, x)); y = Math.max(0, Math.min(31, y)); const v = (t.bytes[(y * 64 + x) * 2] << 8) | t.bytes[(y * 64 + x) * 2 + 1]; return [((v >> 11) & 31) * 8.23, ((v >> 6) & 31) * 8.23, ((v >> 1) & 31) * 8.23, (v & 1) ? 255 : 0]; };
  return { sample: (s, tt) => { const x = s - 0.5, y = tt - 0.5, x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0; const a = px(x0, y0), b = px(x0 + 1, y0), c = px(x0, y0 + 1), d = px(x0 + 1, y0 + 1); return [0, 1, 2, 3].map((i) => (a[i] * (1 - fx) + b[i] * fx) * (1 - fy) + (c[i] * (1 - fx) + d[i] * fx) * fy); } };
};
const CW = famArg ? 360 : 320, CH = famArg ? 270 : 240, ncol = 5, rows = Math.ceil(cells.length / ncol);
const sheet = { width: CW * ncol, height: CH * rows, data: new Uint8ClampedArray(CW * ncol * CH * rows * 4) };
const atlases = new Map();
const labels = [];
cells.forEach(({ C, iso: ciso, w }, k) => {
  if (!atlases.has(ciso)) { const A = makePropAtlas(C, ciso); atlases.set(ciso, { A, SO: sampler(A.opaque), SA: sampler(A.alpha), SW: sampler(A.wheels), SP: sampler(A.detail) }); }
  const { A: atlas, SO, SA, SW, SP } = atlases.get(ciso);
  const tris = [];
  const texOf = (layer) => (layer === 'a' ? SA : layer === 'w' ? SW : layer === 'p' || layer === 'd' ? SP : SO);
  const M = makeMesher({ U, light, atlas, emit: (layer, tri) => tris.push({ v: tri, tex: texOf(layer), combine: layer === 'o' || layer === 'p' || layer === 'd' ? 'tex' : 'texA', cull: layer === 'o' || layer === 'p' }), collide: () => {} });
  const it = { fam: w.fam, v: w.v, id: w.id, style: w.style, cols: w.cols && w.cols.length ? w.cols : [], sz: w.sz, seed: 0.37, n: w.fam === 'moto' ? 3 : w.fam === 'bikes' ? 4 : w.fam === 'pots' ? 3 : w.fam === 'carpets' ? 2 : w.fam === 'vending' && w.v === 'row' ? 3 : w.fam === 'nobori' ? 3 : undefined, len: w.fam === 'gaspipe' ? 5 : w.fam === 'speedbump' ? 6 : w.fam === 'railing' ? 4.8 : undefined, wind: [1, 0], y0: w.y0 ?? (w.fam === 'flagpole' && w.v === 'bracket' ? 3.1 : undefined) };
  // the model's extent (for the framing)
  let ext = 1.2;
  if (['laundry', 'string', 'cables'].includes(w.fam)) {
    const A = [-350, 450, 0], B = [350, 480, 0];
    M.begin(it, A[0], A[2], A[1], [0, 1]);
    buildSpan(M, { A, B, kind: w.fam === 'string' ? w.v : w.fam, cols: w.cols, seed: 3, n: 4 });
    ext = 4.2;
  } else {
    M.begin(it, 0, 0, 0, [0.0, 1]);
    if (STREETF[w.fam]) STREETF[w.fam](M, w); else BUILD[w.fam](M, it);
    // the contact shadow (as propkit.js lays it)
    const rect = M.shadowRect === undefined ? [-0.4, 0.4, -0.4, 0.4, 1] : M.shadowRect;
    if (rect) {
      const R = atlas.rect('shadow'), sx0 = R[0] - 0.5, sy0 = R[1] - 0.5, e = 0.12, dk = Math.max(0.25, Math.min(1, rect[4] ?? 1));
      const col = [18 + (1 - dk) * 110, 20 + (1 - dk) * 110, 30 + (1 - dk) * 105];
      const P4 = [[rect[0] - e, rect[2] - e, 2.5, 5.5], [rect[1] + e, rect[2] - e, 5.5, 5.5], [rect[1] + e, rect[3] + e, 5.5, 2.5], [rect[0] - e, rect[3] + e, 2.5, 2.5]].map(([a, c, s, t]) => ({ x: -a * U, y: 1, z: c * U, s: sx0 + s, t: sy0 + t, r: col[0], g: col[1], b: col[2], a: 255 }));
      for (const t of [[P4[0], P4[1], P4[2]], [P4[0], P4[2], P4[3]]]) tris.push({ v: t, tex: SA, combine: 'texPrimA', prim: [0, 0, 0, 150], layer: 5 });
    }
  }
  // frame the model's bounding box
  const bb = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const t of tris) for (const p of t.v) { bb[0] = Math.min(bb[0], p.x / U); bb[1] = Math.min(bb[1], p.y / U); bb[2] = Math.min(bb[2], p.z / U); bb[3] = Math.max(bb[3], p.x / U); bb[4] = Math.max(bb[4], p.y / U); bb[5] = Math.max(bb[5], p.z / U); }
  const ctr = [(bb[0] + bb[3]) / 2, (Math.max(0, bb[1]) + bb[4]) / 2, (bb[2] + bb[5]) / 2];
  const rad = Math.max(0.5, Math.hypot(bb[3] - bb[0], bb[4] - Math.max(0, bb[1]), bb[5] - bb[2]) / 2);
  ext = Math.max(0.6, (bb[3] - bb[0]) / 2);
  // ground tile + a Mario-sized marker (1.6 m) to the left
  const g = (x0, z0, x1, z1, c) => { const v = [[x0, 0, z0], [x1, 0, z0], [x1, 0, z1], [x0, 0, z1]].map(([x, y, z]) => ({ x, y: y - 3, z, s: 4, t: 4, r: c[0], g: c[1], b: c[2], a: 255 })); tris.push({ v: [v[0], v[1], v[2]], tex: SO, combine: 'tex' }, { v: [v[0], v[2], v[3]], tex: SO, combine: 'tex' }); };
  g(-1200, -1200, 1200, 1200, [176, 172, 164]);
  const mx = (ctr[0] - ext - 0.5) * U;
  const box = (x0, x1, y0, y1, z0, z1, c) => { for (const [a, b, cc, d] of [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]]) { const V = (p) => ({ x: p[0], y: p[1], z: p[2], s: 4, t: 4, r: c[0], g: c[1], b: c[2], a: 255 }); tris.push({ v: [V(a), V(b), V(cc)], tex: SO, combine: 'tex' }, { v: [V(a), V(cc), V(d)], tex: SO, combine: 'tex' }); } };
  box(mx - 25, mx + 25, 0, 80, -20, 20, [40, 60, 200]); box(mx - 25, mx + 25, 80, 130, -20, 20, [220, 30, 30]); box(mx - 18, mx + 18, 130, 160, -18, 18, [240, 200, 160]);
  const cv = makeCanvas(CW, CH, [150, 190, 230]);
  const d = Math.max(2.6, rad * 2.9 + 0.8);
  const eye = [(ctr[0] + d * 0.42) * U, (ctr[1] + d * 0.36) * U, (ctr[2] + d * 0.85) * U];
  renderTris(cv, perspCamera(eye, [(ctr[0] - 0.25) * U, ctr[1] * U, ctr[2] * U], 42, CW / CH, 10), tris);
  const ox = (k % ncol) * CW, oy = Math.floor(k / ncol) * CH;
  for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++) { const i = y * CW + x, o = ((oy + y) * sheet.width + ox + x) * 4; sheet.data[o] = cv.color[i * 3]; sheet.data[o + 1] = cv.color[i * 3 + 1]; sheet.data[o + 2] = cv.color[i * 3 + 2]; sheet.data[o + 3] = 255; }
  const n = tris.filter((t) => t.combine !== 'texPrimA').length - 32;
  labels.push({ x: ox, y: oy, text: `${famArg ? ciso + ' ' : ''}${w.fam}/${w.v || '-'}${w.style ? '/' + w.style : ''} ${w.id} ${n}t` });
  console.log(`${k} ${ciso} ${w.fam}/${w.v} (${w.id}): ${n} triangles`);
});
fs.mkdirSync(out.replace(/\/[^/]*$/, ''), { recursive: true });
fs.writeFileSync(out, encodePng(sheet.width, sheet.height, sheet.data));
fs.writeFileSync(out.replace(/\.png$/, '.labels.json'), JSON.stringify(labels));
console.log('wrote', out);
