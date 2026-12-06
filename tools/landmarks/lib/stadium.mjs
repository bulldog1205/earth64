// A stadium bowl (elliptical): the outer facade ring, the stands as sloped rings from the field edge to the rim, a
// roof ring sloping in from the rim, the field (oval or a rectangle on grass), walkable stands and field, the facade
// as walls. Radii in metres (rx along x, rz along z); sections: [[fraction of the radii, height], ...] field edge
// first. Used by the stadium landmarks (MCG, Estadio Azteca, ...).
import { polyFill, rect } from './shapes.mjs';
import { ccwRing } from './tower.mjs';

export function bowl(M, { rx, rz, facade, stands, roof = null, under = null, field, h, sections, roofIn = 0.7, roofH = h + 3, n = null, facadeU = 8 }) {
  const N = n || (M.near ? 40 : M.mid ? 28 : 16);
  const E = (f, a, y) => [Math.cos(a) * rx * f, y, Math.sin(a) * rz * f];
  for (let k = 0; k < N; k++) {
    const a0 = (k / N) * Math.PI * 2, a1 = ((k + 1) / N) * Math.PI * 2;
    const L = Math.hypot(rx, rz) * 0.71 * (a1 - a0);
    M.quad(facade, E(1, a1, -2), E(1, a0, -2), E(1, a0, h), E(1, a1, h), { uv: [[0, h + 2], [L, h + 2], [L, 0], [0, 0]] });
    for (let s = 0; s + 1 < sections.length; s++) { const [f0, y0] = sections[s], [f1, y1] = sections[s + 1]; M.quad(stands, E(f0, a0, y0), E(f0, a1, y0), E(f1, a1, y1), E(f1, a0, y1)); }
    const [fl, yl] = sections[sections.length - 1];
    if (fl < 1) M.quad(under || stands, E(fl, a0, yl), E(fl, a1, yl), E(1, a1, h), E(1, a0, h));
    if (roof) { M.quad(roof, E(1.01, a1, roofH), E(1.01, a0, roofH), E(roofIn, a0, roofH - 2), E(roofIn, a1, roofH - 2)); M.quad(under || roof, E(roofIn, a1, roofH - 2.4), E(roofIn, a0, roofH - 2.4), E(1, a0, roofH - 0.6), E(1, a1, roofH - 0.6)); }
    if (M.near) {
      M.colQuad('wall', E(1, a1, -2), E(1, a0, -2), E(1, a0, h), E(1, a1, h));
      for (let s = 0; s + 1 < sections.length; s++) { const [f0, y0] = sections[s], [f1, y1] = sections[s + 1]; M.colQuad('floor', E(f0, a0, y0), E(f0, a1, y0), E(f1, a1, y1), E(f1, a0, y1)); }
    }
  }
  const [f0, y0] = sections[0];
  const inner = []; for (let k = 0; k < N; k++) { const a = (k / N) * Math.PI * 2; inner.push([Math.cos(a) * rx * f0, Math.sin(a) * rz * f0]); }
  polyFill(M, field, ccwRing(inner), y0);
  M.colFloor(ccwRing(inner), y0, 'floor');
  const out = []; for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; out.push([Math.cos(a) * rx, Math.sin(a) * rz]); }
  return { outline: ccwRing(out), inner: ccwRing(inner) };
}
export { rect };
