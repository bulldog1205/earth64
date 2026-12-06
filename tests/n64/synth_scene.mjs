// A synthetic SCENE (docs/ARCHITECTURE.md) for testing the level compiler without geodata: hills,
// a lake, roads, buildings (flat, gabled, hipped, a tower, a block with a courtyard, two that share
// a wall), trees, and a generated "orthophoto" that shows all of it from above.
//   node tests/n64/synth_scene.mjs [out/scenes/synth] [--size 400]
import { writeScene } from '../../tools/scene_io.mjs';

function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

export function synthScene({ size = 400, seed = 7, imagePx = 2048, cell = 2 } = {}) {
  const r = rng(seed);
  const w = size, h = size;
  const metersPerUnit = Math.max(0.01, Math.max(w, h) / 30000);
  const gw = Math.round(w / cell), gh = Math.round(h / cell);
  const heights = new Float32Array((gw + 1) * (gh + 1));
  const hill = (x, z) => 6 * Math.exp(-((x - 0.25 * w) ** 2 + (z + 0.2 * h) ** 2) / (2 * (0.12 * w) ** 2))
    + 3 * Math.sin(x / (0.11 * w)) * Math.cos(z / (0.13 * h)) + 0.012 * x + 200;
  for (let j = 0; j <= gh; j++) for (let i = 0; i <= gw; i++) {
    const x = -w / 2 + (i * w) / gw, z = -h / 2 + (j * h) / gh;
    heights[j * (gw + 1) + i] = hill(x, z);
  }
  const groundAt = (x, z) => hill(x, z);
  const rect = (cx, cz, a, b, rot = 0) => {
    const c = Math.cos(rot), s = Math.sin(rot);
    // counter-clockwise seen from above with north up (x east, z south): signed area < 0 in x/z maths
    return [[-a, -b], [-a, b], [a, b], [a, -b]].map(([x, z]) => [cx + x * c - z * s, cz + x * s + z * c]);
  };
  const buildings = [];
  const add = (outline, height, roofShape = 'flat', extra = {}) => {
    const cx = outline.reduce((s, p) => s + p[0], 0) / outline.length, cz = outline.reduce((s, p) => s + p[1], 0) / outline.length;
    const base = Math.min(...outline.map(([x, z]) => groundAt(x, z)));
    buildings.push({ id: `b${buildings.length}`, outline, holes: [], base, height, roofShape,
      wallColor: [200 + r() * 40, 180 + r() * 50, 150 + r() * 60].map(Math.round), roofColor: [150 + r() * 60, 70 + r() * 40, 50 + r() * 30].map(Math.round), ...extra, cx, cz });
  };
  // a block with a courtyard
  add(rect(-60, -50, 35, 25), 18, 'flat', { holes: [rect(-60, -50, 15, 10).reverse()] });
  // the tower
  add(rect(40, -40, 12, 12, 0.3), 90, 'flat');
  // houses
  for (let k = 0; k < 6; k++) add(rect(-120 + k * 22, 60, 7, 5, 0.05), 8 + r() * 3, k % 2 ? 'gabled' : 'hipped');
  // two sharing a wall
  add(rect(70, 60, 10, 10), 14, 'flat');
  add(rect(90, 60, 10, 10), 22, 'flat');
  // an L-shaped one
  add([[100, -110], [100, -80], [130, -80], [130, -95], [115, -95], [115, -110]].reverse(), 12, 'flat');
  // a lake
  const lake = [];
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; const rr = 42 + 8 * Math.sin(a * 3); lake.push([120 + Math.cos(a) * rr, 120 + Math.sin(a) * rr * 0.7]); }
  lake.reverse();
  const lakeLevel = Math.min(...lake.map(([x, z]) => groundAt(x, z))) - 0.3;
  const water = [{ outline: lake, level: lakeLevel }];
  const roads = [
    { id: 'r0', points: [[-w / 2, 20], [w / 2, 20]], width: 10, kind: 'primary' },
    { id: 'r1', points: [[0, -h / 2], [0, h / 2]], width: 8, kind: 'secondary' },
    { id: 'r2', points: [[-150, 40], [-20, 40], [-20, 90]], width: 5, kind: 'residential' },
  ];
  const trees = [];
  const inBuilding = (x, z, pad) => buildings.some((b) => { const [x0, z0, x1, z1] = bb(b.outline); return x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad; });
  const nearRoad = (x, z, pad) => Math.abs(z - 20) < 5 + pad || Math.abs(x) < 4 + pad;
  while (trees.length < 120) {
    const x = (r() - 0.5) * w * 0.95, z = (r() - 0.5) * h * 0.95;
    if (inBuilding(x, z, 4) || nearRoad(x, z, 3) || Math.hypot(x - 120, (z - 120) / 0.7) < 55) continue;
    trees.push({ x, z, height: 8 + r() * 10, radius: 2.5 + r() * 2.5 });
  }
  // the photo
  const W = imagePx, H = imagePx;
  const data = new Uint8ClampedArray(W * H * 4);
  const toW = (px, py) => [-w / 2 + ((px + 0.5) * w) / W, -h / 2 + ((py + 0.5) * h) / H];
  const noise = rng(99);
  const polyIn = (x, z, poly) => { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, zi] = poly[i], [xj, zj] = poly[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) ins = !ins; } return ins; };
  const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1]; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const [x, z] = toW(px, py);
    const n = noise() * 18 - 9;
    let c = [92 + n + 12 * Math.sin(x * 0.3) , 128 + n + 10 * Math.cos(z * 0.21), 60 + n * 0.5];
    // field stripes
    if (x < -50 && z > 100) c = [150 + n, 140 + n, 80 + n * 0.5];
    for (const rd of roads) for (let k = 0; k + 1 < rd.points.length; k++) {
      const d = segD(x, z, rd.points[k], rd.points[k + 1]);
      if (d < rd.width / 2) { c = [118 + n * 0.4, 118 + n * 0.4, 122 + n * 0.4]; if (d < 0.25 && Math.floor((x + z) / 3) % 2 === 0) c = [235, 235, 230]; }
      else if (d < rd.width / 2 + 1.2) c = [175 + n * 0.3, 170 + n * 0.3, 160];
    }
    if (polyIn(x, z, lake)) c = [40 + n * 0.3, 80 + n * 0.3, 110 + n * 0.3];
    for (const t of trees) { const d = Math.hypot(x - t.x, z - t.z); if (d < t.radius) c = [36 + 30 * (1 - d / t.radius) + n, 70 + 40 * (1 - d / t.radius) + n, 30 + n * 0.5]; }
    for (const b of buildings) {
      if (polyIn(x, z, b.outline) && !(b.holes || []).some((hh) => polyIn(x, z, hh))) {
        const edge = b.outline.some((p, i) => segD(x, z, p, b.outline[(i + 1) % b.outline.length]) < 0.6);
        c = b.roofColor.map((v) => v + n * 0.4 - (edge ? 40 : 0));
        if (b.roofShape !== 'flat') { const side = Math.sign(z - b.cz); c = c.map((v) => v * (side > 0 ? 0.82 : 1.05)); }
        if (b.height > 50 && (Math.floor(x) + Math.floor(z)) % 7 === 0) c = [90, 90, 95];
      }
    }
    const o = (py * W + px) * 4;
    data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2]; data[o + 3] = 255;
  }
  for (const b of buildings) { delete b.cx; delete b.cz; }
  const carSpots = [{ x: -60, z: 20, yaw: 0 }, { x: 60, z: 20, yaw: 180 }, { x: 0, z: -100, yaw: 90 }];
  return {
    version: 1, name: 'Synthetic Town',
    bbox: { south: 48.2, west: 16.37, north: 48.2036, east: 16.3754 },
    sizeMeters: { w, h }, metersPerUnit,
    ground: { gw, gh, heights, image: { width: W, height: H, data } },
    buildings, roads, water, trees,
    spawn: { x: -20, z: 14, yaw: 0 }, carSpots,
  };
}

function bb(ring) {
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
  for (const [x, z] of ring) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
  return [x0, z0, x1, z1];
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith('--')) || 'out/scenes/synth';
  const si = args.indexOf('--size');
  const scene = synthScene({ size: si >= 0 ? Number(args[si + 1]) : 400 });
  await writeScene(dir, scene);
  console.log(`wrote ${dir}: ${scene.buildings.length} buildings, ${scene.trees.length} trees, mpu ${scene.metersPerUnit.toFixed(4)}`);
}
