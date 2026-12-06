// The Colosseum (Flavian Amphitheatre), Rome (70-80 AD): an elliptical ring of travertine 48 m high, three storeys
// of 80 round arches framed by engaged half-columns (Tuscan, Ionic, Corinthian) and the solid attic with its
// pilasters, small windows and velarium corbels. The famous broken outline: the full outer wall survives on the
// north side between two brick buttress wedges; on the south the outer ring is gone and the lower, ruined second
// ring stands exposed. Inside: the cavea as ruined brick ramps, the podium wall, the arena with the exposed
// hypogeum maze and the partial wooden floor at the east end. Model frame: x along the major axis (east), z
// south. The OSM outline (relation 1834818) is ~10 % smaller than the published 189 x 156 m: the outer wall here
// is 180 x 155 m, the second ring sits on the OSM outline on the south (see the page's Model notes).
import { box, prism, lathe, rect } from '../lib/shapes.mjs';
import { polyFill } from '../lib/shapes.mjs';
import { Canvas, hex, mix, scale, rng, noise2 } from '../lib/tex.mjs';

export const SPEC = {
  id: 'colosseum', name: 'Colosseum', wikidata: 'Q10285',
  lat: 41.890266, lon: 12.492387, bearing: -7.3, heightM: 48,
  osm: ['relation/1834818'], refRadius: 130,
  lodM: { near: 70, mid: 190, far: 600 }, // (far: crossed impostor cards cannot show a ring: keep the far mesh)
  fit: { maxShiftM: 6, maxTurnDeg: 4 },
  budget: { near: 5600, mid: 2200, far: 900 }, // (a 180 m ring of 80 bays x 4 storeys, the cavea, the arena)
  aoDist: 8,
};

const TRAV = hex('#e8d4aa'), TRAV_W = hex('#c9ad82'), BRICK = hex('#c9a27c'), TUFF = hex('#9c8468');
// (warm, sunlit travertine: the art review found the first greys too dark and flat in game)
const WOOD = hex('#8a6a45'), HYPO = hex('#4d4135');
const A1 = 90, B1 = 77.5, A2 = 84, B2 = 71.5;      // outer wall, second ring (semi-axes)
const AP = 44, BP = 28;                            // the podium round the arena (87 x 55 m arena)
const Y = [0, 10.5, 22.4, 34, 48];                 // storey tops
const INTACT = [212, 392];                         // the surviving outer wall (degrees of the ellipse angle)
const OSM = [[-78.8,-29.9],[-83.5,-17],[-84.9,-3.2],[-83.5,7.3],[-79.1,20.1],[-69.8,36],[-63.5,42.8],[-51.9,52.9],[-35,63.3],[-20.7,69.1],[-3.6,72.9],[7.9,73.8],[21.3,73],[39.9,67.8],[55.2,58],[62.9,49.1],[67.7,39.1],[70.2,28.7],[82.4,32.1],[79.4,44.1],[81.2,44.6],[84.3,32.4],[85,20.5],[82,1.4],[75.6,-16.3],[70.1,-25.5],[53.5,-44.6],[38.9,-56.4],[24.7,-64.2],[7.3,-70.1],[-11.5,-73.4],[-30.3,-73.3],[-48.7,-69.5],[-69.1,-59.8],[-84.9,-46.2],[-77.3,-40.5],[-82.3,-32.3]];

const E = (a, b, t) => [a * Math.cos(t), b * Math.sin(t)];
const deg = (t) => ((((t * 180) / Math.PI) % 360) + 360) % 360;
const intact = (t) => ((deg(t) - INTACT[0] + 720) % 360) <= INTACT[1] - INTACT[0];

// the storeys' facade bays (one bay wide, one storey high; arches cut out)
function bay(kind) {
  const c = new Canvas(32, 64, TRAV);
  c.ashlar(4, 11, 0.86, { seed: 3 + kind, vary: 0.07 });
  // the pock marks of the removed iron clamps, weathering streaks
  const r = rng(11 + kind);
  for (let k = 0; k < 18; k++) c.ellipse(r() * 32, r() * 64, 0.7, 0.6, scale(TRAV_W, 0.7));
  c.map((x, y, col) => scale(col, 0.92 + 0.1 * Math.sin(x * 0.9 + kind)));
  const D = scale(TRAV_W, 0.85), L = scale(TRAV, 1.06);
  if (kind < 3) {
    // the arch: 4.2 m of the bay's 6.6 m (20 px), springing above a pedestal on the upper storeys
    const yB = 64, top = kind === 0 ? 14 : 12, ped = kind === 0 ? 0 : 9;
    c.arch(3, 29, yB - ped, top + 9, L);
    c.arch(4, 28, yB - ped, top + 10, D);
    c.arch(6, 26, yB - ped, top + 10, scale(TRAV_W, 0.5));
    c.rect(0, top - 2, 32, 3, L).rect(0, top + 1, 32, 1, D);                     // impost / entablature
    c.rect(0, 0, 32, 5, L).rect(0, 5, 32, 1, D);                                  // the cornice line above
    if (ped) { c.rect(0, 64 - ped, 32, 1, D); c.rect(0, 64 - ped + 1, 32, ped - 1, scale(TRAV, 0.96)); }
    c.cut((x, y) => { const cx = 16, hw = 9.6, ys = top + 10 + 9.6; return x > cx - hw && x < cx + hw && y < 64 - ped && (y > ys || Math.hypot(x - cx, y - ys) < hw); });
  } else {
    // the attic: pilasters at the bay's edges (Corinthian), a small square window, the corbel for the velarium
    c.rect(0, 0, 4, 64, L).rect(28, 0, 4, 64, L).rect(4, 0, 1, 64, D).rect(27, 0, 1, 64, D);
    c.rect(13, 34, 6, 7, hex('#3b342b'));
    c.rect(14, 10, 4, 3, L).rect(14, 13, 4, 1, D);
    c.rect(0, 0, 32, 4, L).rect(0, 4, 32, 1, D).rect(0, 58, 32, 6, scale(TRAV, 0.97));
  }
  c.fmt = 'ci4'; return c;
}

export function build(M) {
  // ---- textures
  for (let k = 0; k < 4; k++) M.tex(`st${k}`, () => bay(k));
  M.tex('ring2', () => {
    // the exposed second ring (south side): travertine piers and arches in tuff and brick, dark ambulatory behind
    const c = new Canvas(32, 64, mix(TRAV, TUFF, 0.25));
    c.ashlar(4, 10, 0.86, { seed: 21, vary: 0.1 });
    c.arch(6, 26, 62, 26, scale(TRAV_W, 0.8)); c.arch(7.5, 24.5, 62, 27, hex('#4a3d30'));
    c.rect(0, 12, 32, 3, scale(TRAV, 0.95)).rect(0, 0, 32, 3, scale(TRAV, 0.95));
    c.map((x, y, col) => (y > 40 && (x < 5 || x > 27) && ((x + y) % 7 < 2) ? mix(col, BRICK, 0.5) : col));
    c.grain(0.08, 2, 4); c.fmt = 'ci4'; return c;
  });
  M.tex('cavea', () => {
    // the ruined cavea: radial brick walls (the cunei), concrete vault stumps, terraces
    const c = new Canvas(32, 32, mix(BRICK, TUFF, 0.5));
    const N = noise2(5);
    c.map((x, y, col) => { const w = x % 16 < 3; const step = y % 8 < 1.5; return scale(w ? BRICK : step ? scale(TUFF, 1.15) : col, 0.85 + 0.3 * N(x / 5, y / 5)); });
    c.fmt = 'ci4'; return c;
  });
  M.tex('hypo', () => {
    // the hypogeum seen from above: parallel corridors, cross walls, dark cells
    const c = new Canvas(64, 64, HYPO);
    c.map((x, y, col) => { const wy = y % 8 < 2, wx = (x + (Math.floor(y / 8) % 2) * 8) % 16 < 2; return wy || wx ? mix(BRICK, TUFF, 0.4) : scale(col, 0.85 + ((x * 7 + y * 3) % 5) * 0.04); });
    c.fmt = 'ci4'; return c;
  });
  M.tex('wood', () => { const c = new Canvas(16, 32, WOOD); c.map((x, y, col) => (x % 4 === 0 ? scale(col, 0.8) : scale(col, 0.95 + ((y * 13 + x) % 7) * 0.015))); c.fmt = 'ci4'; return c; });
  M.tex('brick', () => { const c = new Canvas(16, 16, BRICK); c.ashlar(2, 6, 0.8, { seed: 4, vary: 0.1 }); c.fmt = 'ci4'; return c; });
  // (a little of the travertine's own glow: the north side faces away from the afternoon sun and read dark grey)
  const st = [0, 1, 2, 3].map((k) => M.mat(`st${k}`, { tex: `st${k}`, texM: [1, Y[k + 1] - Y[k]], layer: k < 3 ? 'alpha' : 'opaque', cull: false, cmt: 2, emissive: 0.22 }));
  const ring2 = M.mat('ring2', { tex: 'ring2', texM: [1, 11.4] });
  const cavea = M.mat('cavea', { tex: 'cavea', texM: [1, 8] });
  const hypo = M.mat('hypo', { tex: 'hypo', texM: [16, 16] });
  const wood = M.mat('wood', { tex: 'wood', texM: [2, 4] });
  const brick = M.mat('brick', { tex: 'brick', texM: [2, 2] });
  const trav = M.mat('trav', { color: TRAV });
  const travD = M.mat('travD', { color: TRAV_W });
  const vault = M.mat('vault', { color: scale(TUFF, 0.55) });

  const N = M.near ? 80 : M.mid ? 40 : 24, dt = (2 * Math.PI) / N;
  const rnd = rng(7);
  // per bay: the height the outer wall reaches (48 where intact, stepping down at the torn ends: the brick
  // buttresses), and the second ring's ruined top on the south
  const outerTop = [], ringTop = [];
  for (let k = 0; k < N; k++) {
    const t = (k + 0.5) * dt;
    if (intact(t)) {
      const d0 = ((deg(t) - INTACT[0] + 720) % 360), d1 = INTACT[1] - INTACT[0] - d0;
      const edge = Math.min(d0, d1) / (360 / N);
      outerTop.push(Y[4]); void edge; // (full height to the buttresses, which hold the torn ends)
    } else outerTop.push(0);
    ringTop.push(intact(t) ? Y[3] : Y[2] + 4 + Math.round(rnd() * 3) * 2.6);
  }

  // ---- the outer wall: four storeys of bays (cut-out arches), cornices, half-columns
  for (let k = 0; k < N; k++) {
    if (!outerTop[k]) continue;
    const t0 = k * dt, t1 = (k + 1) * dt, p0 = E(A1, B1, t0), p1 = E(A1, B1, t1);
    for (let s = 0; s < 4; s++) {
      const y0 = Y[s], y1 = Math.min(Y[s + 1], outerTop[k]);
      if (y1 <= y0) break;
      const h = Y[s + 1] - Y[s];
      M.quad(st[s], [p1[0], y0 - (s ? 0 : 2), p1[1]], [p0[0], y0 - (s ? 0 : 2), p0[1]], [p0[0], y1, p0[1]], [p1[0], y1, p1[1]], { uv: [[0, h + (s ? 0 : 2)], [1, h + (s ? 0 : 2)], [1, h - (y1 - y0)], [0, h - (y1 - y0)]] });
      // the cornice ledge at the storey's top (front + top)
      if (!M.far && y1 === Y[s + 1]) {
        const o = M.near ? 0.7 : 0.5, q0 = E(A1 + o, B1 + o, t0), q1 = E(A1 + o, B1 + o, t1);
        M.quad(trav, [q1[0], y1 - 0.7, q1[1]], [q0[0], y1 - 0.7, q0[1]], [q0[0], y1, q0[1]], [q1[0], y1, q1[1]]);
        M.quad(trav, [q1[0], y1, q1[1]], [q0[0], y1, q0[1]], [p0[0], y1, p0[1]], [p1[0], y1, p1[1]]);
        if (M.near) M.quad(travD, [p1[0], y1 - 0.7, p1[1]], [p0[0], y1 - 0.7, p0[1]], [q0[0], y1 - 0.7, q0[1]], [q1[0], y1 - 0.7, q1[1]]);
      }
      // engaged half-columns on the piers (bay edges) of the arcaded storeys
      if (M.near && s < 3 && y1 === Y[s + 1]) {
        const pc = E(A1 + 0.35, B1 + 0.35, t0), r = 0.55, yb = y0 + (s ? 1.4 : 0);
        M.with(() => { M.translate(pc[0], 0, pc[1]); prism(M, travD, 5, r, yb, y1 - 1.2, { a0: deg(t0) - 72 * 2 }); });
      }
    }
    // the wall's top (the attic's coping) and its inner face above the second ring's top
    if (outerTop[k] === Y[4] && !M.far) { const q0 = E(A1 - 1.6, B1 - 1.6, t0), q1 = E(A1 - 1.6, B1 - 1.6, t1); M.quad(travD, [p1[0], 48, p1[1]], [p0[0], 48, p0[1]], [q0[0], 48, q0[1]], [q1[0], 48, q1[1]]); }
  }
  // the brick buttresses at the torn ends of the outer wall: stepped wedges from the wall's top to the ground
  // (one sloped wedge each, falling from the attic to a few metres over the ground -- Stern's and Valadier's
  // buttresses; stepped blocks read as a separate brown tower in the art review)
  for (const td of [INTACT[0], INTACT[1]]) {
    const t = (td * Math.PI) / 180, dir = td === INTACT[0] ? -1 : 1, steps = M.far ? 1 : M.mid ? 2 : 4, W = 0.15;
    for (let j = 0; j < steps; j++) {
      const ta = t + dir * (j / steps) * W, tb = t + dir * ((j + 1) / steps) * W;
      const ha = 47 - (j / steps) * 40, hb = 47 - ((j + 1) / steps) * 40;
      const a0 = E(A1 + 0.2, B1 + 0.2, ta), a1 = E(A1 + 0.2, B1 + 0.2, tb), b0 = E(A2 - 1, B2 - 1, ta), b1 = E(A2 - 1, B2 - 1, tb);
      const H = (p) => (p === a0 || p === b0 ? ha : hb);
      const ring = dir > 0 ? [a0, a1, b1, b0] : [a1, a0, b0, b1];
      for (let i = 0; i < 4; i++) {
        const p = ring[i], q = ring[(i + 1) % 4];
        if (H(p) === ha && H(q) === ha) continue;                          // (against the wall / the step before)
        if (H(p) === hb && H(q) === hb && j < steps - 1) continue;         // (the next step goes on)
        M.quad(brick, [p[0], -1, p[1]], [q[0], -1, q[1]], [q[0], H(q), q[1]], [p[0], H(p), p[1]], { flip: true });
      }
      M.quad(brick, [ring[0][0], H(ring[0]), ring[0][1]], [ring[1][0], H(ring[1]), ring[1][1]], [ring[2][0], H(ring[2]), ring[2][1]], [ring[3][0], H(ring[3]), ring[3][1]]);
    }
  }

  // ---- the second ring: behind the outer wall (seen through its arches), exposed and ruined on the south
  for (let k = 0; k < N; k++) {
    const t0 = k * dt, t1 = (k + 1) * dt, p0 = E(A2, B2, t0), p1 = E(A2, B2, t1), top = ringTop[k];
    // (behind the intact outer wall the ring stands in the ambulatory's shade: the arches read deep from outside)
    M.quad(ring2, [p1[0], -2, p1[1]], [p0[0], -2, p0[1]], [p0[0], top, p0[1]], [p1[0], top, p1[1]], { uv: [[0, top + 2], [1, top + 2], [1, 0], [0, 0]], c: outerTop[k] ? [150, 132, 112] : null });
    // the ruined top: a broken wall head, and on the south the stumps of the lost outer ring's piers
    const q0 = E(A2 - 3, B2 - 3, t0), q1 = E(A2 - 3, B2 - 3, t1);
    M.quad(travD, [p1[0], top, p1[1]], [p0[0], top, p0[1]], [q0[0], top - 1.5, q0[1]], [q1[0], top - 1.5, q1[1]]);
    // the vaulted ambulatory ceilings between the rings (seen up through the arches) and the floor of the top gallery
    if (outerTop[k] && !M.far) {
      const o0 = E(A1, B1, t0), o1 = E(A1, B1, t1);
      for (const y of M.near ? [Y[1], Y[2], Y[3]] : [Y[3]]) {
        if (y > outerTop[k]) continue;
        M.quad(vault, [o1[0], y - 0.6, o1[1]], [o0[0], y - 0.6, o0[1]], [p0[0], y - 0.6, p0[1]], [p1[0], y - 0.6, p1[1]], { flip: true });
        M.quad(travD, [o1[0], y, o1[1]], [o0[0], y, o0[1]], [p0[0], y, p0[1]], [p1[0], y, p1[1]]);
      }
    }
  }

  // ---- the cavea: two ruined ramps from the podium up to the second ring
  const caveaBand = (a0, b0, y0, a1, b1, y1, v0) => {
    for (let k = 0; k < N; k++) {
      const t0 = k * dt, t1 = (k + 1) * dt, i0 = E(a0, b0, t0), i1 = E(a0, b0, t1), o0 = E(a1, b1, t0), o1 = E(a1, b1, t1);
      M.quad(cavea, [i0[0], y0, i0[1]], [i1[0], y0, i1[1]], [o1[0], y1, o1[1]], [o0[0], y1, o0[1]], { uv: [[0, v0 + 14], [1, v0 + 14], [1, v0], [0, v0]] });
      M.colQuad('floor', [i0[0], y0, i0[1]], [i1[0], y0, i1[1]], [o1[0], y1, o1[1]], [o0[0], y1, o0[1]]);
    }
  };
  caveaBand(AP + 2.5, BP + 2.5, 4.6, 66, 52, 18, 0);
  caveaBand(66, 52, 18, A2 - 3, B2 - 3, 28, 8);
  // the podium wall round the arena (facing in), its walkway
  for (let k = 0; k < N; k++) {
    const t0 = k * dt, t1 = (k + 1) * dt, p0 = E(AP, BP, t0), p1 = E(AP, BP, t1), w0 = E(AP + 2.5, BP + 2.5, t0), w1 = E(AP + 2.5, BP + 2.5, t1);
    const gate = Math.abs(Math.cos(t0 + dt / 2)) > 0.995;
    if (!gate) {
      M.quad(travD, [p0[0], -1, p0[1]], [p1[0], -1, p1[1]], [p1[0], 4.6, p1[1]], [p0[0], 4.6, p0[1]]);
      M.colQuad('wall', [p0[0], -1, p0[1]], [p1[0], -1, p1[1]], [p1[0], 4.6, p1[1]], [p0[0], 4.6, p0[1]]);
    }
    M.quad(trav, [p0[0], 4.6, p0[1]], [p1[0], 4.6, p1[1]], [w1[0], 4.6, w1[1]], [w0[0], 4.6, w0[1]]);
    M.colQuad('floor', [p0[0], 4.6, p0[1]], [p1[0], 4.6, p1[1]], [w1[0], 4.6, w1[1]], [w0[0], 4.6, w0[1]]);
  }

  // ---- the arena: the hypogeum maze (floor texture + low walls), the wooden floor at the east end
  {
    const ring = []; for (let k = 0; k < N; k++) ring.push(E(AP, BP, -k * dt));
    polyFill(M, hypo, ring, 0.05);
    if (M.near) for (let z = -18; z <= 18; z += 6) {
      const hx = AP * Math.sqrt(Math.max(0, 1 - (z / BP) ** 2)) - 3;
      for (const [x0, x1] of [[-hx, -2], [2, Math.min(hx, 18)]]) if (x1 > x0) box(M, brick, x0, 0, z - 0.4, x1, 1.1, z + 0.4, { skip: { bottom: true } });
    }
    // the reconstructed wooden arena floor over the east third
    const wr = ring.filter((p) => p[0] > 20), wpoly = [[20, -Math.sqrt(1 - (20 / AP) ** 2) * BP], ...wr.sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])), [20, Math.sqrt(1 - (20 / AP) ** 2) * BP]];
    polyFill(M, wood, wpoly, 1.2);
    if (!M.far) { const zz = Math.sqrt(1 - (20 / AP) ** 2) * BP; M.quad(wood, [20, -0.2, zz], [20, -0.2, -zz], [20, 1.2, -zz], [20, 1.2, zz]); }
    M.colFloor(wpoly.slice().reverse(), 1.2);
    M.colPrism(wpoly.slice().reverse(), -1, 1.2, { top: false });
  }

  // ---- collision: the outer wall and the exposed second ring (walls facing out), the gate passages
  for (let k = 0; k < N; k++) {
    const t0 = k * dt, t1 = (k + 1) * dt, gate = Math.abs(Math.cos(t0 + dt / 2)) > 0.995;
    const [a, b, top] = outerTop[k] ? [A1, B1, outerTop[k]] : [A2, B2, ringTop[k]];
    const p0 = E(a, b, t0), p1 = E(a, b, t1);
    M.colQuad('wall', [p1[0], gate ? Y[1] : -1, p1[1]], [p0[0], gate ? Y[1] : -1, p0[1]], [p0[0], top, p0[1]], [p1[0], top, p1[1]]);
    if (gate) for (const p of [p0, p1]) { const q = [p[0] * (AP / a), p[1] * (BP / b)]; const s = p === p0 ? 1 : -1; M.colQuad('wall', [q[0], -1, q[1]], [p[0], -1, p[1]], [p[0], Y[1], p[1]], [q[0], Y[1], q[1]]); void s; }
  }

  // ---- placement
  M.footprint(OSM);
  const outer = []; for (let k = 0; k < 48; k++) outer.push(E(A1 + 1, B1 + 1, -k * (Math.PI * 2) / 48));
  M.solid(outer);
  M.proxy(outer, 34, { roofed: false });
  M.spot('view', [0, 1.7, -170]);
  M.spot('star', [30, 1.3, 0]);
  void lathe; void rect;
}
