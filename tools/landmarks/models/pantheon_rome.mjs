// The Pantheon, Rome (c. 125 AD): the brick rotunda (outer diameter ~58 m) with its stepped rings and the shallow
// lead-covered dome (43.3 m inside) with the open oculus, the intermediate block with its pediment, and the deep
// portico of sixteen granite Corinthian columns (eight in front, 11.8 m) under the triangular pediment with the
// inscription M·AGRIPPA. Model frame: the portico at +z (facing north, compass 355 deg), bearing 175, the
// rotunda's centre at z -6; footprint = OSM relation 3374342.
import { box, prism, lathe, rect, ngon } from '../lib/shapes.mjs';
import { cylinder, band, quadN } from '../lib/facade.mjs';
import { Canvas, hex, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'pantheon_rome', name: 'Pantheon', wikidata: 'Q99309',
  lat: 41.898629, lon: 12.476827, bearing: 175, heightM: 43.3,
  osm: ['relation/3374342'], refRadius: 60,
  lodM: { near: 50, mid: 140, far: 300 },
  fit: { maxShiftM: 5, maxTurnDeg: 4 },
};

const BRICK = hex('#b49a7f'), STUCCO = hex('#c9b89e'), GREY = hex('#8c8984'), PINK = hex('#a98a80'), LEAD = hex('#8a9095'), PED = hex('#c8bba3');
const OSM = [[25.2,-23],[25.5,-40.7],[-23.3,-41.6],[-23.4,-25.2],[-28,-15.6],[-28.9,-7.7],[-27,2.2],[-18.7,14.1],[-19.4,40.6],[17.3,41.5],[17.8,14.7],[24.9,7],[29.1,-5.2],[28.4,-15.4]];

export function build(M) {
  M.tex('brick', () => { const c = new Canvas(32, 32, BRICK); c.ashlar(2, 6, 0.88, { seed: 4, vary: 0.08 }); c.arch(10, 22, 30, 18, scale(BRICK, 0.8)); c.rect(0, 0, 32, 2, STUCCO); c.fmt = 'ci4'; return c; });
  M.tex('inscr', () => { const c = new Canvas(64, 16, PED); for (let k = 0; k < 16; k++) c.rect(4 + k * 3.6, 5, 2.2, 6, hex('#5a5048')); c.fmt = 'ci4'; return c; });
  const brick = M.mat('brick', { tex: 'brick', texM: [6, 6] });
  const inscr = M.mat('inscr', { tex: 'inscr', texM: [34, 2.4], cms: 2, cmt: 2 });
  const stucco = M.mat('stucco', { color: STUCCO });
  const grey = M.mat('grey', { color: GREY });
  const pink = M.mat('pink', { color: PINK });
  const lead = M.mat('lead', { color: LEAD });
  const ped = M.mat('ped', { color: PED });
  const n = M.near ? 24 : M.mid ? 16 : 12, cz = -6;
  // the rotunda: three storeys of the drum, the stepped rings, the shallow dome and the oculus
  M.with(() => {
    M.translate(0, 0, cz);
    cylinder(M, brick, 29, -2, 30, n, { reps: 24 });
    band(M, stucco, ngon(n, 29, 0), 12.5, 13.3, 0.4, { under: false }); band(M, stucco, ngon(n, 29, 0), 21, 21.8, 0.4, { under: false });
    lathe(M, brick, [[29, 30], [27.6, 31.5], [26.2, 33], [25, 34.4]], { segs: n });
    lathe(M, lead, [[25, 34.4], [20, 38.8], [12, 42], [4.6, 43.3]], { segs: n });
    lathe(M, stucco, [[4.6, 43.3], [4.1, 43.8], [4.1, 43.0]], { segs: n });
    M.colPrism(ngon(16, 29, 0), -2, 30, { topKind: 'roof' });
  });
  // the intermediate block and its pediment, the portico (8 front columns, 16 in all), its pediment
  box(M, brick, -17, -2, 14, 17, 30, 24, { skip: { bottom: true } });
  M.colBox(-17, -2, 14, 17, 30, 24, { topKind: 'roof' });
  const PZ0 = 24, PZ1 = 39.5, TOP = 14.2;
  box(M, grey, -17.2, -2, PZ0, 17.2, 0.6, PZ1 + 1.5, { skip: { bottom: true } });
  M.colBox(-17.2, -2, PZ0, 17.2, 0.6, PZ1 + 1.5, { topKind: 'floor' });
  const cols = [];
  for (let k = 0; k < 8; k++) cols.push([-14.9 + (k * 29.8) / 7, PZ1 - 1, k % 7 ? GREY : GREY]);
  for (const x of [-14.9, -6.4, 6.4, 14.9]) cols.push([x, PZ1 - 6, PINK]);
  for (const x of [-14.9, -6.4, 6.4, 14.9]) cols.push([x, PZ1 - 11, PINK]);
  for (const [x, z, c] of cols) M.with(() => { M.translate(x, 0, z); if (M.far && z < PZ1 - 2) return; prism(M, c === PINK ? pink : grey, M.near ? 10 : 6, 0.75, 0.6, TOP - 1.4, { smooth: true, r1: 0.65 }); if (!M.far) box(M, ped, -1, TOP - 1.4, -1, 1, TOP - 0.2, 1, { skip: { bottom: true } }); M.colPrism(ngon(8, 0.78, 22.5), 0.6, TOP, { top: false }); });
  box(M, ped, -17, TOP - 0.2, PZ0, 17, TOP + 2.2, PZ1, { skip: { bottom: false } });
  M.quad(inscr, [-15, TOP + 0.1, PZ1 + 0.05], [15, TOP + 0.1, PZ1 + 0.05], [15, TOP + 2.1, PZ1 + 0.05], [-15, TOP + 2.1, PZ1 + 0.05], { uv: [[2, 2.4], [32, 2.4], [32, 0.2], [2, 0.2]] });
  M.tri(ped, { p: [-17.5, TOP + 2.2, PZ1 + 0.3] }, { p: [17.5, TOP + 2.2, PZ1 + 0.3] }, { p: [0, TOP + 9.2, PZ1 + 0.3] });
  for (const s of [1, -1]) M.quad(lead, ...(s > 0 ? [[17.5, TOP + 2.2, PZ1 + 0.3], [17.5, TOP + 2.2, PZ0], [0, TOP + 9.2, PZ0], [0, TOP + 9.2, PZ1 + 0.3]] : [[-17.5, TOP + 2.2, PZ0], [-17.5, TOP + 2.2, PZ1 + 0.3], [0, TOP + 9.2, PZ1 + 0.3], [0, TOP + 9.2, PZ0]]));
  M.colBox(-17.5, TOP - 0.2, PZ0, 17.5, TOP + 2.2, PZ1 + 0.3, { topKind: 'roof' });
  // the back annex (z -41 .. -23) as a plain brick block
  box(M, brick, -23.3, -2, -41.5, 25.3, 16, -27, { skip: { bottom: true }, top: stucco });
  M.colBox(-23.3, -2, -41.5, 25.3, 16, -27, { topKind: 'roof' });
  M.footprint(OSM);
  M.solid(OSM);
  M.proxy(ngon(16, 29, 0, 0, cz), 34); M.proxy(rect(-17, 14, 17, 40), 22);
  M.spot('view', [0, 1.7, 90]);
  void quadN;
}
