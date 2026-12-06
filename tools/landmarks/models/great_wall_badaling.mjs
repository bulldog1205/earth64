// The Great Wall at Badaling (Ming, 1505; restored 1957): the North section from the Badaling pass fortress up the
// ridge -- a 6.5 m brick-and-granite wall (walkway 5.8 m, its outer parapet crenellated with loopholes, the inner
// one low) snaking along the crest, climbing and dropping with the terrain, two-storey square watchtowers on the
// high points (three arched windows a side, a crenellated roof), the pass's gate towers with their tiled pavilion
// roofs. The wall is draped on the terrain: its course (OSM ways 89351141 north, 52440889 south, 185535001 the pass
// walls) resampled every 6 m with the ground heights of the place's DEM relative to the North 1 tower (the anchor:
// the model's level comes from its groundRing). flatten: false keeps the mountain.
import { box, prism, polyFill, rect, ngon } from '../lib/shapes.mjs';
import { hall, eastAsiaMats } from '../lib/asia.mjs';
import { Canvas, hex, mix, scale, noise2 } from '../lib/tex.mjs';
import { signedArea } from '../../../web/js/n64/geom.js';

export const SPEC = {
  id: 'great_wall_badaling', name: 'Great Wall (Badaling)', wikidata: 'Q798826',
  lat: 40.354794, lon: 116.006858, bearing: 0, heightM: 14,
  osm: ['way/89351141', 'way/52440889', 'way/185535001', 'way/89351131', 'way/89351144', 'way/89351166', 'way/89351184', 'way/89369816', 'way/1248733427', 'way/1248982616'],
  refRadius: 250,
  lodM: { near: 60, mid: 160, far: 360 },
  budget: { near: 4600, mid: 1900, far: 800 },
  flatten: false,
  fit: { enabled: false },
  groundRing: [[-6, -6], [-6, 6], [6, 6], [6, -6]],
  replaceInSolids: true, // (the vector-tile blocks of the towers and the pass buildings on the course go)
};
// (the course: [x, z, ground height relative to the anchor] every 6 m, from OSM + the place's DEM; ODbL / SRTM)
const WALLS = [[[-29.9,41.4,-4.5],[-27.8,36.7,-4.1],[-25.3,32.4,-3.7],[-22.9,28,-3.2],[-17.8,21.7,-2.3],[-12.5,15.8,-1.5],[-9.3,11.6,-1],[-6.2,7.5,-0.6],[-3,3.3,-0.1],[-0.1,1.5,0],[3.6,-0.7,0.2],[8.9,-3.3,0.7],[14.2,-6,1.1],[19.4,-8.5,1.5],[24.6,-11,1.9],[29.8,-13.6,2.2],[35,-16.1,2.5],[40.2,-18.6,2.9],[45,-21.1,3.3],[49.8,-23.6,3.8],[53.1,-27.4,4.3],[56.4,-31.3,4.8],[60.7,-34.6,5.3],[64.9,-37.9,5.8],[69.1,-41.3,6.4],[73.5,-44.3,7],[77.9,-47.4,7.8],[82.5,-49.9,8.7],[87.1,-52.3,9.7],[90.9,-55.4,10.7],[94.6,-58.5,11.9],[98.1,-61.7,12.5],[101.6,-64.9,13.5],[105.2,-66.5,14.2],[107.5,-67.5,14.5],[109.4,-68.3,14.7],[114.2,-69.6,15.3],[120.5,-70.3,16.1],[126.9,-71,16.9],[132.7,-72.4,17.8],[138.5,-73.8,19],[145.6,-75.3,20.2],[152.7,-76.8,21.6],[158.2,-78.3,22.8],[163.7,-79.9,23.9],[170.9,-81.8,25.7],[178.4,-85.4,28.1],[184.2,-89.3,30.2],[189.9,-93,32.1],[195.6,-96.6,33.9],[199.1,-99.9,35],[202.6,-103.2,35.9],[206.7,-106.7,36.9],[210.8,-110.1,37.9],[215.2,-113.3,38.3],[219.7,-116.5,38.6],[221.9,-117.8,39.1],[227.8,-121.5,39.4],[233.6,-125.2,39.6],[239.4,-129.7,39.6],[245.2,-133,39.6],[253.3,-136.7,39.7],[260.2,-138,40.2],[266.7,-138.9,41.1],[274.3,-139.9,42.6],[279.3,-140.9,43.9],[286.9,-142,46.1],[292.4,-144,48],[297.9,-146.1,50],[303.4,-148.1,52],[310.8,-152.1,54.8],[314.7,-154.3,56.4],[318.5,-156.6,57.9],[324.1,-159.5,60.2],[328.3,-161.7,62],[335.9,-165.8,65],[340.7,-167.7,66.8],[344.1,-168.3,68.2],[351.4,-168.5,71.2],[357.2,-168.5,73.8],[361.5,-168.2,75.8],[366.6,-167.8,78.2],[372,-167,80.9],[377.4,-166.3,83.3],[385.6,-165.4,86.5],[390,-165.3,87.8]],[[-67.9,113.2,1.2],[-65.1,107.3,0.2],[-62.3,101.5,-0.8],[-59.2,97.6,-1.6],[-56.1,93.7,-2.2],[-54.8,91.8,-2.7],[-51.1,86.1,-3],[-47.5,80.4,-3.9],[-42.1,74.1,-4.5],[-39.4,70,-4.8],[-36.8,65.8,-5],[-34.5,59.4,-5],[-33.2,54.3,-5],[-31.9,49.2,-5],[-29.9,41.4,-4.5]],[[-0.1,1.5,0],[2.9,3.8,0],[8.3,5.5,-0.1],[13.6,7.2,-0.1],[19,8.8,-0.1],[25,10.7,-0.5],[31,12.6,-1],[37,14.5,-1.7],[43.1,16.4,-2.6],[49.1,18.2,-3.7],[55.1,20.1,-4.6],[61.1,22,-5.7],[59.5,27,-6.1],[57.8,32.7,-6.7],[56,38.4,-7.2],[54.2,44.1,-7.5],[52.4,49.8,-7.7],[50.6,55.5,-7.7],[48.8,61.2,-7.7],[46.8,67.1,-7.7],[44.8,72.9,-7.7],[42.9,78.7,-7.7],[40.9,84.6,-7.8],[38.9,90.4,-7.9],[36.9,96.3,-8],[34.9,102.1,-8.1],[33.3,106.7,-8.1],[31.7,111.3,-8.1],[25.7,110.4,-8],[19.7,109.5,-7.9],[15.1,108.8,-7.8],[9.3,107.6,-7.5],[3.6,106.4,-7.1],[-2.1,105.2,-6.9],[-7.8,104.1,-6.1],[-13.5,102.9,-5.6],[-19.3,101.7,-5.2],[-25,100.5,-4.6],[-30.7,99.3,-4.1],[-36.4,98.1,-3.6],[-42.1,96.9,-3.1],[-47.9,95.7,-2.7]]];
const TOWERS = [{"name":"The First Tower of the North Side","p":[0,0,0],"gate":false},{"name":"3. Tower North","p":[216.5,-113.3,38.3],"gate":false},{"name":"The Second Tower of the North Side","p":[97.8,-63,12.5],"gate":false},{"name":"Key to the Northern Gate","p":[-30.6,50.5,-5],"gate":true},{"name":"Pinghu Beacon Tower","p":[149.6,-162.6,27.2],"gate":false},{"name":"Juyong Outer Garrison","p":[48.9,57.3,-7.7],"gate":true},{"name":"The First Tower of the South Side","p":[-54.2,86.2,-2.9],"gate":false}];

const BRICK = hex('#8b857a'), GRANITE = hex('#9a9488'), MORTAR = hex('#bfb8aa'), WALK = hex('#7d776c');
const WALKH = 6.5, HALF = 2.95; // the walkway above the ground, half the walkway width

export function build(M) {
  const N = noise2(5);
  M.tex('brick', () => { const c = new Canvas(32, 32, BRICK); c.ashlar(4, 8, 0.82, { seed: 3, vary: 0.08 }); c.map((x, y, col) => (y > 22 ? mix(col, GRANITE, 0.6) : null)); c.map((x, y, col) => scale(col, 0.9 + 0.2 * N(x / 6, y / 6))); c.fmt = 'ci4'; return c; });
  M.tex('walk', () => { const c = new Canvas(16, 16, WALK); c.map((x, y, col) => (y % 8 === 7 ? scale(col, 0.7) : y % 8 === 0 ? scale(MORTAR, 0.95) : x % 8 === 0 ? scale(col, 0.85) : null)); c.fmt = 'ci4'; return c; });
  // the outer parapet: merlons (2 m) with a square loophole in each, the gaps cut out
  M.tex('merlon', () => { const c = new Canvas(32, 16, BRICK); c.ashlar(3, 6, 0.84, { seed: 6, vary: 0.06 }); c.cut((x, y) => y < 6 && (x % 16) > 10); c.cut((x, y) => y > 7 && y < 10.5 && (x % 16) > 3.5 && (x % 16) < 6.5); c.fmt = 'ci4'; return c; });
  M.tex('tower', () => {
    // a tower face above the walkway: three arched windows, brick
    const c = new Canvas(32, 32, BRICK); c.ashlar(3, 6, 0.85, { seed: 8, vary: 0.06 });
    for (const x of [4, 14, 24]) { c.arch(x, x + 5, 24, 14, hex('#2a2622')); c.rect(x - 1, 13, 7, 1, scale(BRICK, 1.15)); }
    c.rect(0, 30, 32, 2, scale(BRICK, 0.8)); c.rect(0, 0, 32, 2, scale(BRICK, 1.1));
    c.fmt = 'ci4'; return c;
  });
  const brick = M.mat('brick', { tex: 'brick', texM: [4, 8] });
  const walk = M.mat('walk', { tex: 'walk', texM: [2, 2] });
  const merlon = M.mat('merlon', { tex: 'merlon', texM: [4, 2], layer: 'alpha', cull: false, cmt: 2 });
  const towerM = M.mat('towerM', { tex: 'tower', texM: [10, 6], cms: 2, cmt: 2 });
  const plain = M.mat('plain', { color: BRICK });
  const m = eastAsiaMats(M, { Canvas, tile: hex('#6f7377'), tileD: hex('#4a4d50'), ridge: hex('#55585b'), wall: hex('#8c3a2c'), door: hex('#7a3226'), bracketA: hex('#3c6b66'), bracketB: hex('#2f4d78'), marble: MORTAR, pave: WALK, prefix: 'gw', bay: 3.5, wallH: 4 });

  // ---- the wall: per run of points a cross-section at each point (mitred), quads between them
  const every = M.near ? 1 : M.mid ? 2 : 4;
  const solids = [];
  for (const run0 of WALLS) {
    const run = run0.filter((_, i) => i % every === 0 || i === run0.length - 1);
    if (run.length < 2) continue;
    const S = run.map((p, i) => {
      const a = run[Math.max(0, i - 1)], b = run[Math.min(run.length - 1, i + 1)];
      let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      // (the outer side: away from the pass, towards the north-west)
      let nx = -dz, nz = dx; if (nx * -0.6 + nz * -0.8 < 0) { nx = -nx; nz = -nz; }
      const y = p[2] + WALKH;
      return { p, nx, nz, y, out: [p[0] + nx * HALF, p[1] + nz * HALF], inn: [p[0] - nx * HALF, p[1] - nz * HALF], g: p[2] };
    });
    let u = 0;
    for (let i = 0; i + 1 < S.length; i++) {
      const A = S[i], B = S[i + 1], L = Math.hypot(B.p[0] - A.p[0], B.p[1] - A.p[1]);
      const lo = (s, k) => [s[k][0], s.g - 3, s[k][1]], top = (s, k) => [s[k][0], s.y, s[k][1]];
      // the walkway (steps on the slopes), the outer face (battered), the inner face
      const o = (s, k, dx) => [s[k][0] + s.nx * dx, null, s[k][1] + s.nz * dx];
      const ob = (s) => { const q = o(s, 'out', 0.45); return [q[0], s.g - 3, q[2]]; };
      const ib = (s) => { const q = [s.inn[0] - s.nx * 0.3, null, s.inn[1] - s.nz * 0.3]; return [q[0], s.g - 3, q[2]]; };
      M.quad(walk, top(A, 'inn'), top(B, 'inn'), top(B, 'out'), top(A, 'out'), { uv: [[u, 0], [u + L, 0], [u + L, 5.9], [u, 5.9]] });
      M.quad(brick, ob(A), ob(B), top(B, 'out'), top(A, 'out'), { uv: [[u, WALKH + 3], [u + L, WALKH + 3], [u + L, 0], [u, 0]], flip: true });
      M.quad(brick, ib(B), ib(A), top(A, 'inn'), top(B, 'inn'), { uv: [[u + L, WALKH + 3], [u, WALKH + 3], [u, 0], [u + L, 0]], flip: true });
      // the parapets: the outer one crenellated (cut-out, 1.9 m), the inner one low and solid (0.9 m)
      if (!M.far) {
        M.quad(merlon, top(A, 'out'), top(B, 'out'), [B.out[0], B.y + 1.9, B.out[1]], [A.out[0], A.y + 1.9, A.out[1]], { uv: [[u, 2], [u + L, 2], [u + L, 0], [u, 0]] });
        M.quad(plain, top(B, 'inn'), top(A, 'inn'), [A.inn[0], A.y + 0.9, A.inn[1]], [B.inn[0], B.y + 0.9, B.inn[1]]);
        M.quad(plain, [A.inn[0], A.y + 0.9, A.inn[1]], [B.inn[0], B.y + 0.9, B.inn[1]], top(B, 'inn'), top(A, 'inn'));
      }
      // collision: the walkway (a stair where it climbs), the parapets as walls, the outer / inner faces
      const kind = Math.abs(B.y - A.y) / L > 0.25 ? 'stair' : 'floor';
      { // (each triangle turned to face up: at a sharp bend the mitred walkway quad can twist)
        const up = (a, b, c) => { const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); if (Math.abs(ny) > 1e-6) { if (ny > 0) M.colTri(kind, a, b, c); else M.colTri(kind, a, c, b); } };
        const q = [top(A, 'inn'), top(B, 'inn'), top(B, 'out'), top(A, 'out')]; up(q[0], q[1], q[2]); up(q[0], q[2], q[3]); }
      M.colQuad('wall', [B.out[0], B.y, B.out[1]], [A.out[0], A.y, A.out[1]], [A.out[0], A.y + 1.9, A.out[1]], [B.out[0], B.y + 1.9, B.out[1]]);
      M.colQuad('wall', [A.inn[0], A.y, A.inn[1]], [B.inn[0], B.y, B.inn[1]], [B.inn[0], B.y + 0.9, B.inn[1]], [A.inn[0], A.y + 0.9, A.inn[1]]);
      M.colQuad('wall', [A.out[0] + A.nx * 0.45, A.g - 3, A.out[1] + A.nz * 0.45], [B.out[0] + B.nx * 0.45, B.g - 3, B.out[1] + B.nz * 0.45], [B.out[0], B.y, B.out[1]], [A.out[0], A.y, A.out[1]]);
      M.colQuad('wall', [B.inn[0] - B.nx * 0.3, B.g - 3, B.inn[1] - B.nz * 0.3], [A.inn[0] - A.nx * 0.3, A.g - 3, A.inn[1] - A.nz * 0.3], [A.inn[0], A.y, A.inn[1]], [B.inn[0], B.y, B.inn[1]]);
      if (M.near) solids.push([[A.out[0] + A.nx, A.out[1] + A.nz], [B.out[0] + B.nx, B.out[1] + B.nz], [B.inn[0] - B.nx, B.inn[1] - B.nz], [A.inn[0] - A.nx, A.inn[1] - A.nz]]);
      u += L;
    }
  }
  // ---- the watchtowers and the pass's gate towers (OSM positions; aligned with the wall at that point)
  const nearestDir = (x, z) => {
    let best = null, bd = Infinity;
    for (const run of WALLS) for (let i = 0; i + 1 < run.length; i++) { const d = Math.hypot(run[i][0] - x, run[i][1] - z); if (d < bd) { bd = d; best = [run[i + 1][0] - run[i][0], run[i + 1][1] - run[i][1]]; } }
    return best ? (Math.atan2(best[1], best[0]) * 180) / Math.PI : 0;
  };
  for (const t of TOWERS) M.with(() => {
    const [x, z, g] = t.p;
    M.translate(x, 0, z); M.rotateY(nearestDir(x, z));
    const hw = t.gate ? 7 : 5.2, hd = t.gate ? 6 : 5.6, y1 = g + WALKH, y2 = y1 + 5.2;
    box(M, brick, -hw, g - 3, -hd, hw, y1, hd, { skip: { bottom: true, top: true } });
    for (let k = 0; k < 4; k++) M.with(() => { M.rotateY(k * 90); const w = k % 2 ? hd : hw, d = k % 2 ? hw : hd; M.quad(towerM, [-w, y1, d], [w, y1, d], [w, y2, d], [-w, y2, d], { uv: [[0, 6], [10, 6], [10, 0], [0, 0]] }); });
    polyFill(M, walk, rect(-hw, -hd, hw, hd), y2);
    if (!M.far) { const r = rect(-hw, -hd, hw, hd); for (let i = 0; i < 4; i++) { const a = r[i], b = r[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]); M.quad(merlon, [a[0], y2, a[1]], [b[0], y2, b[1]], [b[0], y2 + 1.7, b[1]], [a[0], y2 + 1.7, a[1]], { uv: [[0, 2], [L, 2], [L, 0], [0, 0]] }); } }
    if (t.gate) hall(M, m, { hx: hw - 1.2, hz: hd - 1.2, y0: y2, h: 3.8, out: 1.6, kind: 'xieshan', rise: 3.6 });
    M.colBox(-hw, g - 3, -hd, hw, y2, hd, { topKind: 'roof' });
    solids.push(rect(x - hw - 1, z - hd - 1, x + hw + 1, z + hd + 1));
    M.proxy(rect(-hw, -hd, hw, hd), Math.max(2, g + WALKH + 5.2));
  });

  // ---- placement: the footprint = the North 1 tower (the anchor); solids = the wall's corridor and the towers
  M.footprint([[-6, -6], [-6, 6], [6, 6], [6, -6]]);
  for (const s of solids) M.solid(signedArea(s) < 0 ? s : s.slice().reverse());
  M.spot('view', [-60, 1.7, 60]);
  void prism; void ngon;
}
