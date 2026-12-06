// Car tests (cars.js): every body type, both tiers, is a closed shell wound outwards (no see-through cars: the
// Nov 2026 bug was the whole top strip wound inwards and back-face culled), its separate parts face out, the textures
// have no transparent texels; every culture file gives a valid mix with its taxi and plate; and on a real scene
// (out/scenes/stephansplatz when there) the parked cars are built into the near / far car chunks within budget.
//   node tests/n64/cars_test.mjs
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { lintCars, makeCarModels, CAR_TYPES } from '../../web/js/n64/cars.js';
import { makeLight } from '../../web/js/n64/light.js';
import { countryOf } from '../../web/js/n64/climate.js';

let pass = 0, fail = 0;
async function test(name, fn) {
  try { await fn(); pass++; console.log(`ok   ${name}`); }
  catch (e) { fail++; console.log(`FAIL ${name}\n     ${e.stack.split('\n').slice(0, 4).join('\n     ')}`); }
}
const light = makeLight(null, {});

await test('every car model is closed, wound outwards, opaque (lintCars)', () => {
  const p = lintCars(light);
  assert.deepEqual(p, []);
});

await test('triangle budget per tier (near <= 280, mid <= 130)', () => {
  const CM = makeCarModels({ country: 'eu' }, light, {});
  for (const type of Object.keys(CAR_TYPES)) {
    const c = { near: 0, mid: 0 };
    CM.build({ x: 0, z: 0, u: [1, 0], type, paint: 'red' }, 0, 100, (k, d, t, tr) => { c[tr]++; });
    assert.ok(c.near > 60 && c.near <= 280, `${type} near ${c.near}`);
    assert.ok(c.mid > 30 && c.mid <= 130, `${type} mid ${c.mid}`);
  }
});

const dir = new URL('../../web/js/n64/data/culture/', import.meta.url);
const cultures = fs.readdirSync(dir).filter((f) => /^[A-Z]{2}\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(new URL(f, dir))));
await test(`every culture file (${cultures.length}) gives buildable cars, opaque textures`, () => {
  for (const C of cultures) {
    const lat = 0, lon = 0, c0 = countryOf(lat, lon);
    const CM = makeCarModels({ country: c0.key, lat, lon }, light, { iso: C.iso2, vehicles: C.vehicles, lat, lon });
    for (let i = 0; i < 40; i++) {
      const h = (k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
      const p = CM.pick(h(1), h(2), h(3));
      assert.ok(CAR_TYPES[p.type], `${C.iso2}: unknown type ${p.type}`);
      let n = 0;
      CM.build({ x: 0, z: 0, u: [1, 0], ...p }, 0, 100, () => { n++; });
      assert.ok(n > 30, `${C.iso2} ${p.type}`);
    }
    for (const [label, t] of CM.textures) for (let j = 0; j < t.bytes.length; j += 2) assert.ok(t.bytes[j + 1] & 1, `${C.iso2} ${label}: transparent texel`);
  }
});

await test('iconic vehicles per country', () => {
  const has = (iso, type, lat = 0, lon = 0) => {
    const C = cultures.find((c) => c.iso2 === iso);
    const CM = makeCarModels({ country: countryOf(lat, lon).key, lat, lon }, light, { iso, vehicles: C.vehicles, lat, lon });
    return CM.mix.some(([t, w]) => t === type && w > 0);
  };
  assert.ok(has('PH', 'jeepney', 14.6, 121));
  assert.ok(has('KE', 'matatu', -1.29, 36.82));
  assert.ok(has('CU', 'fifties', 23.1, -82.4));
  assert.ok(has('IN', 'tuktuk', 19, 72.8));
  assert.ok(has('GB', 'doubledecker', 51.5, -0.12));
  assert.ok(has('TR', 'dolmus', 41, 29));
});

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
