#!/usr/bin/env node
// Reference geometry for modelling a landmark: everything OSM has around it (buildings, building:parts with
// heights / roof shapes, the named outline), from the OSM API's map call (no Overpass needed), in metres around
// the anchor (x east, z south). Cached in out/landmarks/ref/<id>.json; prints a summary table and writes an SVG
// top view (out/landmarks/ref/<id>.svg) to compare the model's footprint against.
//   node tools/landmarks/osm_ref.mjs <id> [--radius 120] [--force]
// The landmark's spec (anchor lat/lon) comes from tools/landmarks/models/<id>.mjs (export const SPEC).
// OSM data (c) OpenStreetMap contributors, ODbL: only used to check and place the models.
import fs from 'node:fs';
import path from 'node:path';
import { orientedRect } from '../../web/js/n64/geom.js';

const args = process.argv.slice(2);
const id = args.find((a) => !a.startsWith('--'));
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
if (!id) { console.error('usage: node tools/landmarks/osm_ref.mjs <id> [--radius m]'); process.exit(2); }
const { SPEC } = await import(new URL(`./models/${id}.mjs`, import.meta.url));
const R = Number(opt('--radius', SPEC.refRadius || 120));
const dir = 'out/landmarks/ref';
fs.mkdirSync(dir, { recursive: true });
const raw = path.join(dir, `${id}.osm.json`);
const kx = 111320 * Math.cos((SPEC.lat * Math.PI) / 180), kz = 110540;
if (!fs.existsSync(raw) || args.includes('--force')) {
  const dLat = R / kz, dLon = R / kx;
  const bbox = [SPEC.lon - dLon, SPEC.lat - dLat, SPEC.lon + dLon, SPEC.lat + dLat].map((v) => v.toFixed(6)).join(',');
  const res = await fetch(`https://api.openstreetmap.org/api/0.6/map.json?bbox=${bbox}`, { headers: { 'User-Agent': 'earth64-landmarks/1.0' } });
  if (!res.ok) throw new Error(`OSM API ${res.status}`);
  fs.writeFileSync(raw, await res.text());
}
const d = JSON.parse(fs.readFileSync(raw, 'utf8'));
const nodes = new Map(), ways = new Map();
for (const e of d.elements) if (e.type === 'node') nodes.set(e.id, e); else if (e.type === 'way') ways.set(e.id, e);
const loc = (n) => [+(((n.lon - SPEC.lon) * kx).toFixed(2)), +((-(n.lat - SPEC.lat) * kz).toFixed(2))];
const ring = (w) => w.nodes.map((k) => nodes.get(k)).filter(Boolean).map(loc);
// multipolygon members -> closed rings (ways joined end to end, reversed where needed)
function joinRings(list) {
  const rings = [];
  while (list.length) {
    let cur = list.shift();
    for (let guard = 0; cur[0] !== cur[cur.length - 1] && guard < 1000; guard++) {
      const end = cur[cur.length - 1];
      const k = list.findIndex((w) => w[0] === end || w[w.length - 1] === end);
      if (k < 0) break;
      const w = list.splice(k, 1)[0];
      cur = cur.concat((w[0] === end ? w : w.slice().reverse()).slice(1));
    }
    rings.push(cur);
  }
  return rings;
}
const out = [];
for (const e of d.elements) {
  const t = e.tags || {};
  if (!(t.building || t['building:part'] || t.man_made === 'tower' || t.historic === 'monument' || t.amenity === 'place_of_worship')) continue;
  let rings = [];
  if (e.type === 'way') rings = [ring(e)];
  else if (e.type === 'relation') rings = joinRings((e.members || []).filter((m) => m.type === 'way' && m.role !== 'inner' && ways.has(m.ref)).map((m) => ways.get(m.ref).nodes.slice())).map((ns) => ns.map((k) => nodes.get(k)).filter(Boolean).map(loc));
  else continue;
  if (!rings.length || !rings[0].length) continue;
  const all = rings.flat();
  const c = all.reduce((a, p) => [a[0] + p[0] / all.length, a[1] + p[1] / all.length], [0, 0]);
  if (Math.hypot(c[0], c[1]) > R) continue;
  out.push({ osm: `${e.type}/${e.id}`, name: t.name || '', part: !!t['building:part'], building: t.building || t['building:part'] || '', height: t.height ? parseFloat(t.height) : null, minHeight: t.min_height ? parseFloat(t.min_height) : null, levels: t['building:levels'] || null, roof: t['roof:shape'] || null, roofHeight: t['roof:height'] || null, colour: t['building:colour'] || null, roofColour: t['roof:colour'] || null, material: t['building:material'] || null, centre: c.map((v) => +v.toFixed(1)), rings });
}
fs.writeFileSync(path.join(dir, `${id}.json`), JSON.stringify({ id, lat: SPEC.lat, lon: SPEC.lon, kx, kz, items: out }, null, 1));
// summary + SVG
out.sort((a, b) => Math.hypot(...a.centre) - Math.hypot(...b.centre));
for (const o of out.slice(0, 60)) console.log(o.osm.padEnd(20), (o.part ? 'part ' : 'bldg ') + String(o.name).slice(0, 26).padEnd(27), 'h', String(o.height).padEnd(6), 'min', String(o.minHeight).padEnd(5), 'roof', String(o.roof).padEnd(9), String(o.roofHeight).padEnd(5), 'c', o.centre.join(','), 'n', o.rings[0].length);
const S = 3, W = R * 2 * S;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${W}" viewBox="${-R} ${-R} ${2 * R} ${2 * R}"><rect x="${-R}" y="${-R}" width="${2 * R}" height="${2 * R}" fill="#fff"/>`;
for (const o of out) for (const r of o.rings) svg += `<polygon points="${r.map((p) => p.join(',')).join(' ')}" fill="${o.part ? 'rgba(200,80,40,0.15)' : 'rgba(40,80,200,0.15)'}" stroke="${o.part ? '#c50' : '#25c'}" stroke-width="0.3"/>`;
for (let g = -R; g <= R; g += 10) svg += `<line x1="${g}" y1="${-R}" x2="${g}" y2="${R}" stroke="#ddd" stroke-width="0.1"/><line y1="${g}" x1="${-R}" y2="${g}" x2="${R}" stroke="#ddd" stroke-width="0.1"/>`;
svg += `<circle cx="0" cy="0" r="1" fill="red"/></svg>`;
fs.writeFileSync(path.join(dir, `${id}.svg`), svg);
// the main element's oriented rectangle: centre (m from the anchor), length / width, the long axis's compass bearing
for (const o of out.filter((o) => SPEC.osm.includes(o.osm))) {
  const r = orientedRect(o.rings[0]);
  const brg = ((Math.atan2(r.ux, -r.uz) * 180) / Math.PI + 360) % 180;
  console.log(`main ${o.osm}: centre ${r.cx.toFixed(2)},${r.cz.toFixed(2)} m, ${(2 * r.hl).toFixed(1)} x ${(2 * r.hw).toFixed(1)} m, long axis bearing ${brg.toFixed(1)} (or +180)`);
}
console.log(`${out.length} items -> ${dir}/${id}.json, .svg`);
