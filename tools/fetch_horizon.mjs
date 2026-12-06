// Adds the world around an existing scene (geo/horizon.js: terrain + satellite colour out to 60 km) to its
// folder: horizon.bin + scene.json's `horizon`. Scenes fetched before the horizon existed get it this way.
//   node tools/fetch_horizon.mjs out/scenes/world/zermatt [more scene dirs...] [--force]
import fs from 'node:fs';
import path from 'node:path';
import { nodePlatform } from '../web/js/platform_node.js';
import { fetchHorizon, horizonToFiles } from '../web/js/geo/horizon.js';

const args = process.argv.slice(2);
const force = args.includes('--force');
const platform = await nodePlatform();
for (const dir of args.filter((a) => !a.startsWith('--'))) {
  const jf = path.join(dir, 'scene.json');
  const json = JSON.parse(fs.readFileSync(jf, 'utf8'));
  if (json.horizon && fs.existsSync(path.join(dir, 'horizon.bin')) && !force) { console.log(dir, 'has a horizon'); continue; }
  const t0 = Date.now();
  try {
    const H = await fetchHorizon(json.bbox, platform);
    const { json: hj, bytes } = horizonToFiles(H);
    fs.writeFileSync(path.join(dir, 'horizon.bin'), bytes);
    json.horizon = hj;
    fs.writeFileSync(jf, JSON.stringify(json, null, 1));
    console.log(dir, `horizon: base ${H.base.toFixed(0)} m, zooms ${JSON.stringify(H.zooms)}, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  } catch (e) {
    console.log(dir, 'no horizon:', e.message);
  }
}
