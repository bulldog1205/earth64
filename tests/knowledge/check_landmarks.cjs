// node tests/knowledge/check_landmarks.cjs  -- validates docs/knowledge/landmarks/landmarks.json and its pages
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../../docs/knowledge/landmarks');
const list = JSON.parse(fs.readFileSync(path.join(dir, 'landmarks.json'), 'utf8'));
const req = ['id', 'name', 'names_local', 'country', 'continent', 'tier', 'category', 'lat', 'lon', 'bearing_deg', 'front_deg',
  'height_m', 'footprint_m', 'osm', 'wikidata', 'colors', 'features', 'lod', 'textures', 'notes'];
const CATS = new Set(['tower', 'skyscraper', 'bridge', 'statue', 'church', 'mosque', 'temple', 'shrine', 'pagoda', 'palace', 'castle',
  'fortress', 'monument', 'gate', 'museum', 'theatre', 'ruin', 'pyramid', 'district', 'wheel', 'fountain', 'sign', 'natural', 'government', 'stadium']);
const CONT = new Set(['Europe', 'Asia', 'Africa', 'North America', 'South America', 'Oceania']);
const hex = /^#[0-9a-fA-F]{6}$/;
const ids = new Set(), qids = new Set();
let bad = 0;
if (!Array.isArray(list) || !list.length) { console.log('landmarks.json is not a non-empty array'); process.exit(1); }
for (const l of list) {
  const e = [];
  for (const k of req) if (!(k in l)) e.push('missing ' + k);
  if (!/^[a-z0-9]+(_[a-z0-9]+)*$/.test(l.id || '')) e.push('id not snake_case');
  if (ids.has(l.id)) e.push('duplicate id'); ids.add(l.id);
  if (qids.has(l.wikidata)) e.push('duplicate wikidata ' + l.wikidata); qids.add(l.wikidata);
  if (!/^Q\d+$/.test(l.wikidata || '')) e.push('bad wikidata');
  if (!/^[A-Z]{2}$/.test(l.country || '')) e.push('bad country');
  if (![1, 2, 3].includes(l.tier)) e.push('bad tier');
  if (!CATS.has(l.category)) e.push('bad category ' + l.category);
  if (!CONT.has(l.continent)) e.push('bad continent ' + l.continent);
  if (!(typeof l.lat === 'number' && Math.abs(l.lat) <= 90)) e.push('lat out of range');
  if (!(typeof l.lon === 'number' && Math.abs(l.lon) <= 180)) e.push('lon out of range');
  if (l.bearing_deg !== null && !(l.bearing_deg >= 0 && l.bearing_deg < 180.0001)) e.push('bearing_deg not in [0,180]');
  if (l.front_deg !== null && !(l.front_deg >= 0 && l.front_deg < 360)) e.push('front_deg not in [0,360)');
  if (!(l.height_m > 0)) e.push('height_m');
  if (!Array.isArray(l.footprint_m) || l.footprint_m.length !== 2 || !l.footprint_m.every((x) => x > 0)) e.push('footprint_m');
  for (const o of l.osm || []) if (!['node', 'way', 'relation'].includes(o.type) || !Number.isInteger(o.id)) e.push('bad osm ref');
  for (const [k, c] of Object.entries(l.colors || {})) if (!hex.test(c)) e.push(`bad hex ${k}=${c}`);
  if (!Array.isArray(l.features) || l.features.length < 3) e.push('fewer than 3 features');
  if (!(l.lod && l.lod.near_tris > 0 && l.lod.far_tris > 0 && l.lod.far_tris < l.lod.near_tris)) e.push('lod budget');
  // a site/area polygon (an island, a temple precinct) may be far off-centre; the structure's own outline may not
  if (l.osm_centre_ref && l.osm_centre_ref.role === 'outline' && l.osm_centre_offset_m > 300) e.push('centre is ' + l.osm_centre_offset_m + ' m from the OSM outline');
  if (!fs.existsSync(path.join(dir, l.id + '.md'))) e.push('no page');
  if (e.length) { bad++; console.log(l.id, e.join('; ')); }
}
for (const f of fs.readdirSync(dir)) if (f.endsWith('.md') && f !== 'README.md' && !ids.has(f.slice(0, -3))) { bad++; console.log('orphan page', f); }
const tiers = [1, 2, 3].map((t) => list.filter((l) => l.tier === t).length);
console.log(list.length, 'landmarks (tiers', tiers.join('/') + '),', bad, 'with problems');
process.exit(bad ? 1 : 0);
