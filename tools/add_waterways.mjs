#!/usr/bin/env node
// Add the OSM waterways (stream / river / canal / ditch lines, waterfall / weir points) to scenes fetched before
// the scene carried them (scene.waterways, scene.waterPoints; geo/features.js buildWaterways). Only scene.json is
// rewritten: the ground image, the heights and every other feature stay as they are (the world suite's scenes keep
// their look; the generator carves the channels itself, n64/rivers.js).
//   node tools/add_waterways.mjs [--force] DIR...      (DIR = a scene folder with scene.json)
// Downloads go through the cache (out/cache); the Overpass query (lines with width tags + the points) has a deadline,
// the vector tiles' waterway layer is the fallback.
import fs from 'fs';
import path from 'path';
import { makeFrame, normBBox } from '../web/js/geo/proj.js';
import { fetchOverpass, parseOverpass } from '../web/js/geo/osm.js';
import { fetchVectorFeatures } from '../web/js/geo/vectortiles.js';
import { buildWaterways } from '../web/js/geo/features.js';
import { nodePlatform } from '../web/js/platform_node.js';

const args = process.argv.slice(2);
const force = args.includes('--force');
const dirs = args.filter((a) => !a.startsWith('--'));
const platform = nodePlatform({});

function query(b, pad = 0.0002) {
  const bb = `${(b.south - pad).toFixed(7)},${(b.west - pad).toFixed(7)},${(b.north + pad).toFixed(7)},${(b.east + pad).toFixed(7)}`;
  return `[out:json][timeout:25];
(
  way["waterway"~"^(river|stream|canal|ditch|drain|brook|weir|dam)$"](${bb});
  node["waterway"~"^(waterfall|weir|dam|lock_gate|rapids)$"](${bb});
  node["natural"="waterfall"](${bb});
);
out body;
>;
out skel qt;`;
}

for (const dir of dirs) {
  const file = path.join(dir, 'scene.json');
  const scene = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (scene.waterways && !force) { console.log(`${dir}: has waterways (${scene.waterways.length})`); continue; }
  const b = normBBox(scene.bbox);
  const frame = makeFrame(b);
  let osm = null, source = 'overpass';
  try {
    osm = parseOverpass(await fetchOverpass(platform, query(b), () => {}, { deadlineMs: 40000, staggerMs: 2000, timeoutMs: 30000 }));
  } catch (e) {
    console.log(`${dir}: overpass failed (${e.message}), vector tiles`);
  }
  if (!osm || !osm.lines.some((l) => l.tags.waterway)) {
    try {
      const t = await fetchVectorFeatures(b, platform);
      if (t.lines.some((l) => l.tags.waterway)) { osm = { ...t, waterPts: osm ? osm.waterPts : [] }; source = 'tiles'; }
    } catch (e) { console.log(`${dir}: tiles failed (${e.message})`); }
  }
  const { waterways, waterPoints } = osm ? buildWaterways(frame, osm) : { waterways: [], waterPoints: [] };
  scene.waterways = waterways;
  scene.waterPoints = waterPoints;
  fs.writeFileSync(file, JSON.stringify(scene, null, 1));
  console.log(`${dir}: ${waterways.length} waterways (${[...new Set(waterways.map((w) => w.kind))].join(', ')}), ${waterPoints.length} points, from ${source}`);
}
