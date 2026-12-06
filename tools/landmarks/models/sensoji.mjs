// Sensō-ji, Asakusa, Tokyo (rebuilt 1958-73): the main hall (Hondō) under its huge steep hip-and-gable roof of grey
// tiles over the vermilion body, the two-storey Hōzōmon gate with its three giant red lanterns, the vermilion
// five-storey pagoda (53 m) west of the axis with its bronze sōrin spire, the incense burner before the hall.
// (Kaminarimon, 250 m south at the end of Nakamise, is not part of this model.) Positions from OSM (本殿 way
// 91008673, 宝蔵門 way 573271561, 五重塔 way 173154770). Faces south (+z).
import { box, prism, lathe, polyFill, rect, ngon } from '../lib/shapes.mjs';
import { hall, eastAsiaMats, curvedPyramidRoof } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'sensoji', name: 'Sensō-ji', wikidata: 'Q1061006',
  lat: 35.714732, lon: 139.79675, bearing: 0, heightM: 53.3,
  osm: ['way/91008673', 'way/573271561', 'way/173154770'], refRadius: 300,
  lodM: { near: 60, mid: 150, far: 320 },
  budget: { near: 3400, mid: 1400, far: 500 },
  fit: { enabled: false }, // (three separate buildings: placed by their OSM positions)
};

const VERM = hex('#c8402c'), TILE = hex('#5d6266'), WHITE = hex('#efe9dc'), LANTERN = hex('#c21f1a'), BRONZE = hex('#5c5f4e');
const GATE = [-9, 88], PAG = [-65, 70];

export function build(M) {
  const m = eastAsiaMats(M, { Canvas, tile: TILE, tileD: scale(TILE, 0.75), ridge: hex('#4a4e52'), wall: VERM, door: WHITE, bracketA: VERM, bracketB: hex('#e2c070'), marble: hex('#bdb8ae'), pave: hex('#b2ada2'), prefix: 'sj', bay: 4.2, wallH: 9 });
  const verm = M.mat('verm', { color: VERM });
  const lantern = M.mat('lantern', { color: LANTERN });
  const bronze = M.mat('bronze', { color: BRONZE });
  // ---- the Hondō: a stone base, the vermilion body, the huge steep roof
  box(M, m.marble, -20, -0.5, -18, 20, 2.0, 18, { skip: { bottom: true }, top: m.pave });
  M.colBox(-20, -0.5, -18, 20, 2.0, 18, { topKind: 'floor' });
  const r = hall(M, m, { hx: 17, hz: 14.5, y0: 2.0, h: 8.6, out: 5.2, kind: 'xieshan', rise: 29.4 - 10.6, ridge: 10, lift: 1.4, sag: 0.24 });
  M.colBox(-17, 2, -14.5, 17, r.eave, 14.5, { topKind: 'roof' });
  M.quad(verm, [-6, 2.0, 18], [6, 2.0, 18], [6, 2.0, 24], [-6, 2.0, 24]); // (the front steps' landing)
  if (!M.far) M.with(() => { M.translate(0, 0, 34); lathe(M, bronze, [[1.6, 0], [2.2, 1.2], [1.8, 1.6]], { segs: 8 }); box(M, bronze, -1.4, 1.6, -1.4, 1.4, 3.2, 1.4, {}); prism(M, bronze, 4, 2.4, 3.2, 4.4, { a0: 45, r1: 0.4 }); });
  // ---- the Hōzōmon: two storeys, double roof, three giant lanterns in the passage
  M.with(() => {
    M.translate(GATE[0], 0, GATE[1]);
    const g = hall(M, m, { hx: 11.5, hz: 5.5, y0: 0, h: 8.5, out: 2.8, double: true, kind: 'xieshan', skirtRise: 2.0, clerestory: 4.2, rise: 21.7 - 15.3, ridge: 8 });
    if (!M.far) for (const x of [-4.5, 0, 4.5]) M.with(() => { M.translate(x, 0, 5.6); lathe(M, lantern, [[0.4, 3.2], [1.5, 3.6], [1.7, 4.8], [1.5, 6.0], [0.4, 6.4]], { segs: M.near ? 10 : 6 }); });
    M.colBox(-11.5, 0, -5.5, -3, g.eave, 5.5, { topKind: 'roof' }); M.colBox(3, 0, -5.5, 11.5, g.eave, 5.5, { topKind: 'roof' });
  });
  // ---- the five-storey pagoda (53.3 m): receding storeys with wide eaves, the bronze sōrin with nine rings
  M.with(() => {
    M.translate(PAG[0], 0, PAG[1]);
    box(M, m.marble, -7, -0.5, -7, 7, 1.2, 7, { skip: { bottom: true } });
    let y = 1.2;
    for (let k = 0; k < 5; k++) {
      const w = 5.2 - k * 0.45, sh = k ? 3.2 : 4.6;
      box(M, m.wall, -w, y, -w, w, y + sh, w, { skip: { bottom: true, top: true } });
      y += sh;
      curvedPyramidRoof(M, m.tile, w + 3.0, y - 0.3, 2.2, { sag: 0.2, lift: 0.6, nSlope: M.near ? 2 : 1, nEave: M.near ? 4 : 2, fascia: M.far ? null : verm });
      y += 1.2;
    }
    lathe(M, bronze, [[0.9, y], [0.5, y + 0.8]], { segs: 6 });
    prism(M, bronze, M.near ? 6 : 4, 0.45, y + 0.8, 53.3, { r1: 0.15 });
    if (!M.far) for (let i = 0; i < 9; i++) prism(M, bronze, 6, 1.3 - i * 0.05, y + 2 + i * 1.3, y + 2.3 + i * 1.3, { top: bronze, bottom: bronze });
    M.colBox(-7, -0.5, -7, 7, 1.2, 7, { topKind: 'floor' }); M.colBox(-5.2, 1.2, -5.2, 5.2, 5.8, 5.2, { topKind: 'roof' });
  });

  // ---- placement
  M.footprint(rect(-26.5, -26, 26.5, 26));
  M.solid(rect(-20, -18, 20, 18)); M.solid(rect(GATE[0] - 12, GATE[1] - 6, GATE[0] + 12, GATE[1] + 6)); M.solid(rect(PAG[0] - 7, PAG[1] - 7, PAG[0] + 7, PAG[1] + 7));
  M.proxy(rect(-17, -14.5, 17, 14.5), 29); M.proxy(rect(GATE[0] - 11.5, GATE[1] - 5.5, GATE[0] + 11.5, GATE[1] + 5.5), 21.7); M.proxy(rect(PAG[0] - 5, PAG[1] - 5, PAG[0] + 5, PAG[1] + 5), 53);
  M.spot('view', [0, 1.7, 130]);
  void polyFill; void ngon; void mix;
}
