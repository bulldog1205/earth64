#!/usr/bin/env node
// Prints an OSM reference outline (tools/landmarks/osm_ref.mjs) in a model's frame: rotated by -bearing about the
// model's anchor, simplified -- to paste into a model as its footprint / podium (ODbL data: credit OSM).
//   node tools/landmarks/ref_ring.mjs <id> <osm element, e.g. way/123> [--tol 0.5]
import fs from 'node:fs';
import { simplifyRing, signedArea } from '../../web/js/n64/geom.js';

const [id, el] = process.argv.slice(2);
const tol = Number(process.argv.includes('--tol') ? process.argv[process.argv.indexOf('--tol') + 1] : 0.5);
const { SPEC } = await import(new URL(`./models/${id}.mjs`, import.meta.url));
const ref = JSON.parse(fs.readFileSync(`out/landmarks/ref/${id}.json`, 'utf8'));
const o = ref.items.find((i) => i.osm === el);
if (!o) { console.error('not in the reference'); process.exit(1); }
const ox = (ref.lon - SPEC.lon) * ref.kx, oz = -(ref.lat - SPEC.lat) * ref.kz;
const b = ((SPEC.bearing || 0) * Math.PI) / 180;
let r = o.rings[0].map(([x, z]) => [x + ox, z + oz]).map(([x, z]) => [x * Math.cos(b) + z * Math.sin(b), -x * Math.sin(b) + z * Math.cos(b)]);
if (r.length > 2 && r[0][0] === r[r.length - 1][0] && r[0][1] === r[r.length - 1][1]) r.pop();
r = simplifyRing(r, tol);
if (signedArea(r) > 0) r.reverse();
console.log(JSON.stringify(r.map((p) => p.map((v) => Math.round(v * 10) / 10))));
