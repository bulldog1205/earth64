// geo/horizon.js: the polar raster's rings and its files round trip (scene.json meta + horizon.bin)
import test from 'node:test';
import assert from 'node:assert/strict';
import { horizonRings, horizonToFiles, horizonFromFiles, HZ_AZ } from '../../web/js/geo/horizon.js';
import { sceneToFiles, sceneFromFiles } from '../../web/js/geo/scene_io.js';

const fake = () => {
  const dist = horizonRings(), R = dist.length;
  const elev = new Float32Array(HZ_AZ * R).map((_, i) => (i % 97) * 3.5);
  elev[5] = NaN;
  const color = new Uint8Array(HZ_AZ * R * 3).map((_, i) => i % 251);
  return { v: 1, az: HZ_AZ, rings: R, dist, elev, color, base: 12.3, zooms: { dem: [12], color: [12] } };
};

test('horizon rings: 40 m .. 60 km, geometric', () => {
  const d = horizonRings();
  assert.equal(d[0], 40);
  assert.equal(d[d.length - 1], 60000);
  for (let i = 1; i < d.length - 1; i++) assert.ok(Math.abs(d[i] / d[i - 1] - 1.035) < 1e-3);
});

test('horizon files round trip, also through the scene files', () => {
  const H = fake();
  const { json, bytes } = horizonToFiles(H);
  const B = horizonFromFiles(JSON.parse(JSON.stringify(json)), bytes);
  assert.equal(B.rings, H.rings);
  assert.ok(Number.isNaN(B.elev[5]));
  assert.equal(B.elev[100], H.elev[100]);
  assert.deepEqual(B.color.subarray(0, 50), H.color.subarray(0, 50));
  const scene = { version: 1, name: 't', bbox: { south: 0, west: 0, north: 0.001, east: 0.001 }, sizeMeters: { w: 100, h: 100 }, metersPerUnit: 0.01, meta: {}, horizon: H, ground: { gw: 1, gh: 1, heights: new Float32Array(4), image: { width: 1, height: 1, data: new Uint8ClampedArray(4) } } };
  const f = sceneToFiles(scene);
  assert.ok(f.json.horizon && !f.json.horizon.elev, 'scene.json carries only the meta');
  const s2 = sceneFromFiles(JSON.parse(JSON.stringify(f.json)), f.heights, scene.ground.image, f.horizon);
  assert.equal(s2.horizon.elev[200], H.elev[200]);
  const s3 = sceneFromFiles(JSON.parse(JSON.stringify(f.json)), f.heights, scene.ground.image, null);
  assert.equal(s3.horizon, undefined, 'no horizon.bin: no horizon');
});
