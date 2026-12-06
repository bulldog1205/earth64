// Cloud Gate ("the Bean"), Millennium Park, Chicago (2006, Anish Kapoor): a seamless mirror-polished stainless steel
// form 20 x 13 x 10 m on two feet, the 3.7 m omphalos arch underneath one walks through; it reflects the sky and
// the skyline. On the AT&T Plaza (OSM way 137060274 the plaza); the long axis east-west.
import { polyFill, rect } from '../lib/shapes.mjs';
import { loft } from '../lib/loft.mjs';
import { Canvas, hex, mix } from '../lib/tex.mjs';

export const SPEC = {
  id: 'cloud_gate', name: 'Cloud Gate', wikidata: 'Q589099',
  lat: 41.8827, lon: -87.6233, bearing: 0, heightM: 10,
  osm: ['way/137060274'], refRadius: 60, fit: { enabled: false },
  lodM: { near: 45, mid: 120, far: 260 },
};

export function build(M) {
  // the mirror: a sky-and-skyline reflection (light sky above, the dark band of the city, the plaza below)
  M.tex('mirror', () => {
    const c = new Canvas(32, 32, hex('#c8d4de'));
    c.map((x, y) => (y < 12 ? mix(hex('#e8eef4'), hex('#a9bccb'), y / 12) : y < 20 ? mix(hex('#5d6670'), hex('#8a949c'), ((x * 7) % 11) / 11) : mix(hex('#b9b6ae'), hex('#8d8a84'), (y - 20) / 12)));
    for (let k = 0; k < 6; k++) c.rect(k * 5 + 1, 12 - (k % 3) * 2, 2.4, 8 + (k % 3) * 2, hex('#4c545c'));
    c.fmt = 'ci8'; return c;
  });
  const mirror = M.mat('mirror', { tex: 'mirror', texM: [24, 10], cmt: 2 });
  const pave = M.mat('plaza', { color: hex('#b7b3aa') });
  // the bean: sections along x; the underside arches up into the omphalos between the two feet
  const n = M.near ? 14 : M.mid ? 9 : 6;
  const S = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = -10 + 20 * t, w = Math.sin(Math.PI * t) ** 0.55;
    const arch = Math.max(0, 1 - Math.abs(x) / 5.2) * 3.4;
    S.push({ c: [x, 5 + arch * 0.5, 0], r: [Math.max(0.3, 5 * w - arch * 0.5), Math.max(0.3, 6.5 * w)] });
  }
  loft(M, mirror, S, { segs: M.near ? 18 : 10, side: [0, 1, 0] });
  polyFill(M, pave, rect(-24, -20, 24, 20), 0.03);
  M.colBox(-9.5, 0, -5.5, -4.5, 9.8, 5.5, { topKind: 'roof' });
  M.colBox(4.5, 0, -5.5, 9.5, 9.8, 5.5, { topKind: 'roof' });
  M.colBox(-4.5, 4.2, -5.5, 4.5, 9.8, 5.5, { topKind: 'roof' });
  M.colFloor(rect(-24, -20, 24, 20), 0.03, 'floor');
  M.footprint(rect(-10, -6.5, 10, 6.5));
  M.solid(rect(-10, -6.5, 10, 6.5));
  M.spot('view', [0, 1.7, 26]);
}
