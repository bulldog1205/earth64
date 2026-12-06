#!/usr/bin/env node
// Add the sign names (POIs, street names, house numbers: web/js/geo/pois.js) to a scene fetched before they existed,
// without touching anything else in it (buildings, ground and roads stay exactly as they are).
//   node tools/scene_names.mjs --scene out/scenes/world/<id> [--out DIR] [--no-places] [--offline]
// --out writes scene.json there and links ground.png / heights.bin to the original (default: in place).
import fs from 'node:fs';
import path from 'node:path';
import { nodePlatform } from '../web/js/platform_node.js';
import { makeFrame } from '../web/js/geo/proj.js';
import { fetchVectorFeatures } from '../web/js/geo/vectortiles.js';
import { fetchOverturePlaces } from '../web/js/geo/overture.js';
import { buildNames } from '../web/js/geo/pois.js';

const args = process.argv.slice(2);
const opt = (n, d = null) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const dir = opt('--scene');
if (!dir) { console.error('usage: node tools/scene_names.mjs --scene DIR [--out DIR]'); process.exit(2); }
const out = opt('--out') || dir;
const json = JSON.parse(fs.readFileSync(path.join(dir, 'scene.json'), 'utf8'));
const platform = nodePlatform({ offline: args.includes('--offline') });
const frame = makeFrame(json.bbox);
const rect = { x0: -frame.width / 2, z0: -frame.height / 2, x1: frame.width / 2, z1: frame.height / 2 };
const t0 = Date.now();
const osm = await fetchVectorFeatures(json.bbox, platform);
const b = json.bbox;
const named = osm.pois.filter((p) => p.tags && p.tags.name && p.lon >= b.west && p.lon <= b.east && p.lat >= b.south && p.lat <= b.north).length;
if (named < 25 && !args.includes('--no-places')) {
  try { osm.places = (await fetchOverturePlaces(json.bbox, platform)).places; } catch (e) { console.log('places unavailable: ' + e.message); }
}
for (const r of json.roads) { delete r.name; delete r.nameLatin; delete r.names; }
const nm = buildNames(frame, osm, json.roads, rect, json.buildings);
json.pois = nm.pois;
json.addresses = nm.addresses;
json.meta = json.meta || {};
json.meta.osm = { ...(json.meta.osm || {}), pois: nm.stats.pois, poisOverture: nm.stats.overture, roadsNamed: nm.stats.roadsNamed, addresses: nm.stats.addresses };
fs.mkdirSync(out, { recursive: true });
if (path.resolve(out) !== path.resolve(dir)) {
  for (const f of [json.ground.imageFile || 'ground.png', json.ground.heightsFile || 'heights.bin']) {
    const dst = path.join(out, f);
    if (!fs.existsSync(dst)) fs.symlinkSync(path.resolve(dir, f), dst);
  }
}
fs.writeFileSync(path.join(out, 'scene.json'), JSON.stringify(json, null, 1));
console.log(`${out}: ${nm.stats.pois} POIs (${nm.stats.overture} Overture), ${nm.stats.roadsNamed}/${json.roads.length} roads named, ${nm.stats.addresses} house numbers, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
