// Names for the signs (web/js/geo/pois.js): POIs, street names, house numbers.   node --test tests/geo/
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeFrame } from '../../web/js/geo/proj.js';
import { namesOf, poiOf, nameRoads, buildNames } from '../../web/js/geo/pois.js';
import { parseOverpass } from '../../web/js/geo/osm.js';

const bbox = { south: 48.2, west: 16.37, north: 48.2036, east: 16.3754 };
const frame = makeFrame(bbox);
const rect = { x0: -frame.width / 2, z0: -frame.height / 2, x1: frame.width / 2, z1: frame.height / 2 };
const mid = { lon: (bbox.west + bbox.east) / 2, lat: (bbox.south + bbox.north) / 2 };

test('namesOf keeps the local name, a Latin form and the sign languages, cleaned', () => {
  const n = namesOf({ name: '‎薬局;Pharmacy', 'name:latin': 'Yakkyoku', 'name:en': 'Pharmacy', 'name:xx-weird': 'no', 'name:ar': 'صيدلية' });
  assert.equal(n.name, '薬局');
  assert.equal(n.latin, 'Yakkyoku');
  assert.deepEqual(n.names, { en: 'Pharmacy', ar: 'صيدلية' });
  assert.equal(namesOf({ name: '   ' }), null);
});

test('poiOf: street-level businesses only, in the frame', () => {
  const p = poiOf({ ...mid, tags: { name: 'Café Central', class: 'cafe', subclass: 'cafe', rank: 3 } }, frame, rect);
  assert.equal(p.type, 'cafe'); assert.equal(p.name, 'Café Central'); assert.equal(p.src, 'osm');
  assert.ok(Math.abs(p.x) < 1 && Math.abs(p.z) < 1);
  assert.equal(poiOf({ ...mid, tags: { name: 'Upstairs', subclass: 'cafe', level: '2' } }, frame, rect), null);
  assert.equal(poiOf({ ...mid, tags: { name: 'Mall shop', subclass: 'clothes', indoor: 1 } }, frame, rect), null);
  assert.equal(poiOf({ ...mid, tags: { subclass: 'bench' } }, frame, rect), null);
  assert.equal(poiOf({ lon: 0, lat: 0, tags: { name: 'Far', subclass: 'cafe' } }, frame, rect), null);
  assert.equal(poiOf({ ...mid, tags: { shop: 'bakery', name: 'Anker' } }, frame, rect).type, 'bakery'); // Overpass tags
});

test('nameRoads: a road takes the name of the name line along it', () => {
  const roads = [{ points: [[-50, 0], [50, 0]], width: 8 }, { points: [[0, -50], [0, 50]], width: 6 }, { points: [[-50, 40], [50, 40]], width: 6 }];
  const lines = [{ pts: [[-60, 1], [60, 1.5]], name: 'Hauptstraße' }, { pts: [[1, -60], [0.5, 60]], name: 'Ringgasse', latin: 'Ringgasse' }];
  assert.equal(nameRoads(roads, lines), 2);
  assert.equal(roads[0].name, 'Hauptstraße');
  assert.equal(roads[1].name, 'Ringgasse');
  assert.equal(roads[2].name, undefined); // nothing near it
});

test('buildNames: POIs de-duplicated, Overture only where OSM has none, house numbers, worship buildings', () => {
  const p = { ...mid, tags: { name: 'Apotheke', subclass: 'pharmacy', class: 'pharmacy' } };
  const osm = {
    pois: [p, { ...p }, { lon: mid.lon + 0.0001, lat: mid.lat, tags: { name: 'Kirche', subclass: 'place_of_worship', religion: 'christian' } }],
    places: [{ ...mid, tags: { name: 'Apotheke (Overture)', subclass: 'pharmacy' }, src: 'overture' }, { lon: mid.lon - 0.0015, lat: mid.lat, tags: { name: 'Bäckerei', subclass: 'bakery' }, src: 'overture' }],
    nameLines: [], housenumbers: [{ ...mid, n: '12a' }, { ...mid, n: '12a' }],
  };
  const [kx, kz] = frame.toLocal(mid.lon + 0.0001, mid.lat);
  const church = { kind: 'yes', outline: [[kx - 5, kz - 5], [kx + 5, kz - 5], [kx + 5, kz + 5], [kx - 5, kz + 5]] };
  const r = buildNames(frame, osm, [], rect, [church]);
  assert.equal(r.pois.filter((q) => q.name === 'Apotheke').length, 1);
  assert.equal(r.pois.filter((q) => q.src === 'overture').length, 1); // the one far from any OSM POI
  assert.equal(r.addresses.length, 1);
  assert.equal(church.kind, 'place_of_worship');
});

test('Overpass answers carry POIs, house numbers and named streets', () => {
  const json = { elements: [
    { type: 'node', id: 1, lon: mid.lon, lat: mid.lat, tags: { shop: 'bakery', name: 'Anker' } },
    { type: 'node', id: 2, lon: mid.lon, lat: mid.lat, tags: { 'addr:housenumber': '5' } },
    { type: 'node', id: 3, lon: mid.lon, lat: mid.lat }, { type: 'node', id: 4, lon: mid.lon + 0.001, lat: mid.lat },
    { type: 'way', id: 9, nodes: [3, 4], tags: { highway: 'residential', name: 'Gasse' } },
  ] };
  const o = parseOverpass(json);
  assert.equal(o.pois.length, 1); assert.equal(o.housenumbers.length, 1); assert.equal(o.nameLines.length, 1);
});
