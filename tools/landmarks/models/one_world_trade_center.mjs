// One World Trade Center, Manhattan (2014, David Childs / SOM): a 57 m cubic podium clad in prismatic glass fins,
// then the tower: its square plan's edges chamfered away into eight tall isosceles triangles of reflective glass --
// an octagon at mid height, a square turned 45 degrees at the 417 m parapet (the old towers' height) -- and the
// spire on its ring to 541.3 m (1776 ft). Base square OSM way 713565776 (65.5 m, turned 27.2 degrees), top square
// way 241029253, spire ring way 241029248.
import { prism, lathe, polyFill, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'one_world_trade_center', name: 'One World Trade Center', wikidata: 'Q11245',
  lat: 40.713003, lon: -74.013191, bearing: 27.2, heightM: 541.3,
  osm: ['way/713565776', 'way/1580024532', 'way/241029253', 'way/783285127', 'way/783285128', 'way/783285129', 'way/783285130', 'way/241029248'],
  refRadius: 90, unitsPerM: 32,
  lodM: { near: 90, mid: 330, far: 800 },
};
const GLASS = hex('#7f97ad'), GLASS_D = hex('#4d6275'), FIN = hex('#c9ced2');
const B = 32.75, CX = 0.75, CZ = -0.35, YP = 57, YT = 417;

export function build(M) {
  M.tex('glass', () => {
    // reflective blue-grey glass: sky gradient per floor, faint mullions (the sky's reflection does the rest)
    const c = new Canvas(32, 64, GLASS);
    c.map((x, y) => mix(GLASS_D, mix(GLASS, hex('#b8c9d8'), 0.4), 0.35 + 0.65 * ((y % 16) / 16)));
    for (let k = 0; k < 4; k++) c.rect(k * 8, 0, 0.8, 64, scale(GLASS, 1.15));
    for (let r = 0; r < 4; r++) c.rect(0, r * 16, 32, 1, scale(GLASS_D, 0.9));
    c.fmt = 'ci8'; return c;
  });
  M.tex('glass_far', () => { const c = new Canvas(16, 16, GLASS); c.map((x, y) => mix(GLASS_D, GLASS, 0.5 + 0.5 * Math.sin((y / 16) * Math.PI))); c.fmt = 'ci4'; return c; });
  M.tex('fins', () => { const c = new Canvas(16, 32, FIN); for (let k = 0; k < 8; k++) c.rect(k * 2, 0, 1, 32, scale(FIN, 0.78)); c.rect(0, 30, 16, 2, scale(FIN, 0.7)); c.fmt = 'ci4'; return c; });
  const glass = M.near ? M.mat('glass', { tex: 'glass', texM: [6, 16] }) : M.mat('glass_far', { tex: 'glass_far', texM: [12, 16] });
  const fins = M.mat('fins', { tex: 'fins', texM: [3, 6] });
  const roof = M.mat('roof', { color: hex('#6b6f72') });
  const white = M.mat('spire', { color: hex('#e4e4e0') });
  const steel = M.mat('steel', { color: hex('#9aa0a6') });

  M.with(() => {
    M.translate(CX, 0, CZ);
    // ---- the podium (prismatic fins), its entrances' dark recess on each face
    for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); M.quad(fins, [-B, -3, B], [B, -3, B], [B, YP, B], [-B, YP, B], { uv: [[0, YP + 3], [2 * B, YP + 3], [2 * B, 0], [0, 0]] }); });
    M.colBox(-B, -3, -B, B, YP, B, { top: false });
    // ---- the tower: eight triangles from the podium square to the turned top square
    const A = [[-B, B], [B, B], [B, -B], [-B, -B]];                  // base corners (CCW from above: S-W, S-E, N-E, N-W)
    const T = A.map((p, i) => { const q = A[(i + 1) % 4]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }); // top corners over the edges' midpoints
    const P3 = (p, y) => [p[0], y, p[1]];
    for (let i = 0; i < 4; i++) {
      const a = A[i], b = A[(i + 1) % 4], t = T[i], tp = T[(i + 3) % 4];
      // the upright triangle on the base edge a-b (apex t at the top) and the inverted one at corner a (top edge tp-t)
      const w = Math.hypot(b[0] - a[0], b[1] - a[1]), H = YT - YP;
      M.tri(glass, { p: P3(a, YP), uv: [0, H] }, { p: P3(b, YP), uv: [w, H] }, { p: P3(t, YT), uv: [w / 2, 0] });
      M.tri(glass, { p: P3(a, YP), uv: [w / 2, H] }, { p: P3(t, YT), uv: [w, 0] }, { p: P3(tp, YT), uv: [0, 0] });
      M.colTri('wall', P3(a, YP), P3(b, YP), P3(t, YT));
      M.colTri('wall', P3(a, YP), P3(t, YT), P3(tp, YT));
    }
    polyFill(M, roof, T, YT);
    M.colFloor(T, YT, 'roof');
    // the parapet round the top square
    if (!M.far) for (let i = 0; i < 4; i++) { const a = T[i], b = T[(i + 1) % 4]; M.quad(steel, P3(a, YT), P3(b, YT), P3(b, YT + 3), P3(a, YT + 3)); }
    // ---- the spire: its ring base, the mast with the white rings, the beacon
    lathe(M, steel, [[21.5, YT], [21.5, YT + 3], [12, YT + 6], [6, YT + 9], [4.5, YT + 15]], { segs: M.seg(20, 8) });
    prism(M, white, M.seg(10, 6), 2.6, YT + 15, 500, { r1: 1.6, smooth: true });
    prism(M, white, M.seg(8, 4), 1.6, 500, 541.3, { r1: 0.35, smooth: true });
    if (!M.far) for (const y of [450, 475, 500, 520]) prism(M, steel, M.seg(10, 6), 3.2 - (y - 450) * 0.025, y, y + 2, { top: steel, bottom: steel });
  });
  M.footprint([[-32, 32], [33.3, 32], [33.6, -32.7], [-31.6, -32.7]].reverse());
  M.solid(rect(-32, -32.7, 33.5, 32));
  M.proxy(rect(-32, -32.7, 33.5, 32), YP);
  M.spot('star', [CX, YT + 0.2, CZ]);
  M.spot('view', [0, 1.7, 110]);
}
