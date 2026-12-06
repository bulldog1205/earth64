// El Castillo (Temple of Kukulcan), Chichen Itza, Yucatan (Maya-Toltec, ~1000 AD): a square pyramid of nine
// sloping terraces (each a talud with recessed panels), four central stairways of 91 steps between their
// balustrades, the feathered-serpent heads at the foot of the north stair, and the temple on the top platform
// (three doorways between serpent columns to the north, a frieze, a crenellated roof edge). 55.3 m base, platform
// 24 m, temple top 30 m. Outline OSM relation 3370923 (the base and the four stair projections); the north stair is
// the model's +z (front_deg 22).
import { prism, box, extrude, polyFill, rect } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale } from '../lib/tex.mjs';

export const SPEC = {
  id: 'chichen_itza', name: 'Chichen Itza', wikidata: 'Q1414745',
  lat: 20.683001, lon: -88.568639, bearing: -156.1, heightM: 30,
  osm: ['relation/3370923'], refRadius: 80,
  lodM: { near: 60, mid: 170, far: 340 },
  budget: { collision: 1500 },
};

const LIME = hex('#cdbfa6'), GREY = hex('#9e9789'), SHADOW = hex('#6f6a60');
const OUT = [[-4.9, -29], [-28.3, -29], [-28.4, -5.7], [-36, -5.7], [-36, -4.7], [-35.6, -4.7], [-36, 3.1], [-28.5, 3.1], [-28.6, 26.4], [-5.2, 26.4], [-5.2, 34], [-4.8, 35.3], [-4.2, 33.6], [3.3, 33.6], [3.9, 35.3], [4.3, 34], [4.3, 26.4], [27.7, 26.5], [27.9, 3.2], [35.4, 3.1], [35.4, 2.1], [35.1, 2.2], [35.5, -5.6], [27.9, -5.6], [28.1, -28.9], [4.6, -29], [4.7, -36.5], [3.7, -36.5], [3.7, -36.2], [-3.8, -36.1], [-3.8, -36.5], [-4.8, -36.5]]; // (OSM relation 3370923)
const CX = -0.25, CZ = -1.3, B = 27.9, TOP = 24, NT = 9, TB = 9.8; // (the base's centre, half side, platform, terraces, the top's half side)

export function build(M) {
  // ---- textures
  // a terrace face (one tier, 2.6 m): the sloping talud below, the vertical band with its recessed panels above
  M.tex('terrace', () => {
    const c = new Canvas(32, 16, LIME);
    c.map((x, y) => mix(LIME, GREY, 0.25 + 0.35 * Math.max(0, (y - 9) / 7)));
    c.rect(0, 0, 32, 1.2, scale(LIME, 1.08));                    // the top course
    for (let k = 0; k < 2; k++) c.rect(k * 16 + 2, 2.5, 12, 5, scale(GREY, 0.78)), c.rect(k * 16 + 3, 3.3, 10, 3.4, scale(SHADOW, 1.0)); // the recessed panels
    c.rect(0, 8.5, 32, 0.8, scale(GREY, 0.75));                  // the moulding over the talud
    c.ashlar(3, 6, 0.9, { seed: 4, vary: 0.06 }).grain(0.08, 1.5, 6); c.fmt = 'ci8'; return c;
  });
  M.tex('steps', () => {
    // 4 steps per repeat: light treads, shaded risers
    const c = new Canvas(16, 16, LIME);
    for (let k = 0; k < 4; k++) c.rect(0, k * 4 + 2.6, 16, 1.4, scale(GREY, 0.82));
    c.grain(0.07, 1.5, 9); c.fmt = 'ci4'; return c;
  });
  M.tex('temple', () => {
    // the temple's walls: plain ashlar below, the frieze of stepped frets and masks above
    const c = new Canvas(32, 32, LIME);
    c.ashlar(4, 8, 0.86, { seed: 2, vary: 0.06 });
    c.rect(0, 0, 32, 12, mix(LIME, GREY, 0.3));
    for (let k = 0; k < 4; k++) { const x = k * 8; c.rect(x + 1, 2, 6, 1.5, SHADOW); c.rect(x + 1, 2, 1.5, 6, SHADOW); c.rect(x + 1, 6.5, 4, 1.5, SHADOW); c.rect(x + 3.5, 4.5, 1.5, 3.5, SHADOW); }
    c.rect(0, 12, 32, 1.5, scale(GREY, 0.8)); c.grain(0.08, 1.5, 3); c.fmt = 'ci8'; return c;
  });
  M.tex('stone', () => { const c = new Canvas(32, 32, mix(LIME, GREY, 0.4)); c.ashlar(5, 9, 0.84, { seed: 7, vary: 0.08 }).grain(0.09, 2, 4); c.fmt = 'ci8'; return c; });
  const terr = M.mat('terrace', { tex: 'terrace', texM: [6, 2.62], cmt: 2 });
  const steps = M.mat('steps', { tex: 'steps', texM: [3, 1.05] });
  const temple = M.mat('temple', { tex: 'temple', texM: [6, 6] });
  const stone = M.mat('stone', { tex: 'stone', texM: [4, 4] });
  const lime = M.mat('lime', { color: mix(LIME, GREY, 0.25) });
  const dark = M.mat('dark', { color: hex('#2a2722') });
  const riser = M.mat('riser', { color: mix(LIME, GREY, 0.55) });

  M.with(() => {
    M.translate(CX, 0, CZ);
    // ---- the nine terraces: each a frustum ring (the talud sloping in by 0.35 m), stepping in by `st`
    const th = TOP / NT, st = (B - TB) / NT;
    for (let k = 0; k < NT; k++) {
      const h0 = B - k * st, h1 = h0 - 0.45, y0 = k * th - (k === 0 ? 2 : 0), y1 = (k + 1) * th;
      for (let s = 0; s < 4; s++) M.with(() => {
        M.rotateY(s * 90);
        // (the face facing +z, in four pieces around the stair's gap of 10.6 m: left / right of the stair)
        const g = 5.3;
        for (const [a, b] of [[-h0, -g], [g, h0]]) {
          const a1 = a < 0 ? -h1 : g, b1 = b > 0 ? h1 : -g;
          M.quad(terr, [a, y0, h0], [b, y0, h0], [b1, y1, h1], [a1, y1, h1], { uv: [[a, 2.62], [b, 2.62], [b1, 0], [a1, 0]] });
        }
        // the terrace's top (the ledge)
        M.quad(lime, [-h1, y1, h1], [h1, y1, h1], [h1 - st + 0.45, y1, h1 - st + 0.45], [-h1 + st - 0.45, y1, h1 - st + 0.45]);
      });
      // collision: the tier's block (walls + its ledge as a floor)
      M.colPrism(rect(-h0, -h0, h0, h0), y0, y1, { topKind: 'floor' });
    }
    // the platform
    polyFill(M, stone, rect(-TB, -TB, TB, TB), TOP);
    // ---- the four stairways: 91 steps from the plaza to the platform between the balustrades (alfardas)
    const run = 35.5 - TB, sw = 4.4;
    for (let s = 0; s < 4; s++) M.with(() => {
      M.rotateY(s * 90);
      const zb = TB + run;                                          // (the stair's foot, out on the plaza)
      if (M.near) {
        // (near: the 91 real steps, riser + tread)
        const n = 91, dz = run / n, dy = (TOP + 0.5) / n;
        for (let k = 0; k < n; k++) {
          const z = zb - k * dz, y = -0.5 + k * dy;
          M.quad(riser, [-sw, y, z], [sw, y, z], [sw, y + dy, z], [-sw, y + dy, z]);
          M.quad(lime, [-sw, y + dy, z], [sw, y + dy, z], [sw, y + dy, z - dz], [-sw, y + dy, z - dz]);
        }
      } else M.quad(steps, [-sw, -0.5, zb], [sw, -0.5, zb], [sw, TOP, TB], [-sw, TOP, TB], { uv: [[0, 91 * 0.26], [8.8, 91 * 0.26], [8.8, 0], [0, 0]] });
      // the balustrades: sloped stone blocks 1 m wide, 1 m proud of the steps
      for (const sx of [-1, 1]) {
        const xi = sx * sw, xo = sx * (sw + 1.0), up = 1.0;
        const P = (x, y, z) => [x, y, z];
        M.quad(stone, P(xo, -0.5, zb), P(xo, TOP, TB), P(xo, TOP + up, TB), P(xo, up - 0.5, zb), { flip: sx > 0 });
        M.quad(stone, P(xi, -0.5 + up, zb), P(xi, TOP + up, TB), P(xi, TOP, TB), P(xi, -0.5, zb), { flip: sx > 0 });
        M.quad(lime, P(xi, up - 0.5, zb), P(xo, up - 0.5, zb), P(xo, TOP + up, TB), P(xi, TOP + up, TB), { flip: sx > 0 });
        M.quad(stone, P(xo, -0.5, zb), P(xi, -0.5, zb), P(xi, up - 0.5, zb), P(xo, up - 0.5, zb), { flip: sx > 0 });
      }
      // collision: treads (every second step: 0.53 m, Mario steps up < 0.78 m without a wall), the balustrades
      if (M.near) {
        const n = 45;
        for (let k = 0; k < n; k++) {
          const z0 = zb - (k * run) / n, z1 = zb - ((k + 1) * run) / n, y = ((k + 1) * TOP) / n;
          M.colQuad('stair', [-sw, y, z0], [sw, y, z0], [sw, y, z1], [-sw, y, z1]);
        }
      }
      // the north stair: the feathered serpents' heads at the foot of its balustrades (open jaws, fangs)
      if (s === 0 && !M.far) for (const sx of [-1, 1]) M.with(() => {
        M.translate(sx * (sw + 0.5), 0, zb + 0.2);
        box(M, stone, -0.9, -0.5, -0.4, 0.9, 1.2, 1.4, { skip: { bottom: true } });   // the lower jaw
        box(M, stone, -1.0, 1.2, -0.6, 1.0, 2.4, 1.1, { skip: { bottom: false } });   // the upper jaw / snout
        box(M, dark, -0.7, 0.9, 1.1, 0.7, 1.3, 1.42, { skip: { bottom: true } });     // the open mouth
      });
    });
    // ---- the temple on the platform (13 m square, 6 m): walls with the frieze, the doorways, the roof crest
    const T = 6.5, TH = 6.0;
    extrude(M, temple, rect(-T, -T, T, T), TOP, TOP + TH, { top: stone });
    M.colPrism(rect(-T, -T, T, T), TOP, TOP + TH, { topKind: 'roof' });
    if (!M.far) {
      // the cornice and the merlons along the roof edge
      extrude(M, lime, rect(-T - 0.3, -T - 0.3, T + 0.3, T + 0.3), TOP + TH - 0.5, TOP + TH, { top: lime, bottom: lime });
      for (let s = 0; s < 4; s++) M.with(() => { M.rotateY(s * 90); for (let k = 0; k < (M.near ? 7 : 4); k++) { const x = -T + 0.8 + (k * (2 * T - 1.6)) / ((M.near ? 7 : 4) - 1); box(M, lime, x - 0.35, TOP + TH, T - 0.6, x + 0.35, TOP + TH + 0.9, T, { skip: { bottom: true } }); } });
      // the doorways: three to the north between the serpent columns, one on each other side
      for (let s = 0; s < 4; s++) M.with(() => {
        M.rotateY(s * 90);
        const doors = s === 0 ? [-3.2, 0, 3.2] : [0];
        for (const x of doors) M.quad(dark, [x - 1.0, TOP, T + 0.02], [x + 1.0, TOP, T + 0.02], [x + 1.0, TOP + 3.4, T + 0.02], [x - 1.0, TOP + 3.4, T + 0.02]);
        if (s === 0) for (const x of [-1.6, 1.6]) box(M, lime, x - 0.45, TOP, T - 0.2, x + 0.45, TOP + 3.6, T + 0.6, { skip: { bottom: true } }); // (the serpent columns)
      });
    }
  });
  // ---- placement data
  M.footprint(OUT);
  M.solid(rect(CX - B, CZ - B, CX + B, CZ + B));
  M.proxy(rect(CX - B, CZ - B, CX + B, CZ + B), 12);
  M.proxy(rect(CX - TB, CZ - TB, CX + TB, CZ + TB), 30);
  M.spot('star', [CX, TOP + 6.2, CZ]);
  M.spot('coin', [CX, TOP + 0.3, CZ + 8]);
  M.spot('view', [CX + 15, 1.7, CZ + 70]);
}
