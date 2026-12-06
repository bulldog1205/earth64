// The world architecture model at a glance: for each scene, the place (country, culture, climate, density)
// and how its buildings were classified (role -> style counts, pitched roofs, roof materials, details).
//   node tests/n64/arch_classify.mjs [scene dirs ...]     (default: every out/scenes/world/* + the fixtures)
import fs from 'node:fs';
import path from 'node:path';
import { loadScene } from '../../web/js/platform_node.js';
import { prepScene } from '../../web/js/n64/prep.js';
import { prepareBuildings } from '../../web/js/n64/buildings.js';
import { detailFor } from '../../web/js/n64/level.js';
import { loadLibrary } from '../../web/js/n64/index.js';
import { wrapLibrary } from '../../web/js/n64/texlib.js';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
let dirs = process.argv.slice(2);
if (!dirs.length) {
  const W = path.join(root, 'out/scenes/world');
  dirs = (fs.existsSync(W) ? fs.readdirSync(W).map((d) => path.join(W, d)) : []).filter((d) => fs.existsSync(path.join(d, 'scene.json')));
}
const library = wrapLibrary(await loadLibrary());
for (const d of dirs) {
  const scene = await loadScene(d);
  const P = prepScene(scene);
  const det = detailFor(0);
  const blds = prepareBuildings(scene, P, { simplifyM: det.buildingSimplifyM, minAreaM2: det.minBuildingM2, maxCount: det.maxBuildings, lib: library });
  const pl = blds[0]?.place;
  const by = {};
  let pitched = 0;
  const mats = {}, lms = {}, arch = {};
  for (const b of blds) {
    const k = `${b.role}:${b.style}`;
    by[k] = (by[k] || 0) + 1;
    if (b.roofKind !== 'flat') pitched++;
    mats[b.roofMat] = (mats[b.roofMat] || 0) + 1;
    if (b.lm) lms[b.lm.type] = (lms[b.lm.type] || 0) + 1;
    for (const [a, v] of Object.entries(b.arch || {})) if (v) arch[a] = (arch[a] || 0) + 1;
  }
  console.log(`${path.basename(d)}: ${pl ? `${pl.iso} ${pl.culture} ${pl.climate} ${pl.urban}` : ''} ${blds.length} bldgs, ${pitched} pitched`);
  console.log('   ', Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', '));
  console.log('    roofs', JSON.stringify(mats), 'lm', JSON.stringify(lms), 'arch', JSON.stringify(arch));
}
