// node tests/knowledge/check_culture.cjs [ISO2 ...]  -- validates culture JSON files (all if no args)
const fs = require('fs'), path = require('path');
const dir = path.join(__dirname, '../../web/js/n64/data/culture');
const want = process.argv.slice(2);
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json') && (!want.length || want.includes(f.slice(0, -5))));
let bad = 0;
const req = ['v', 'iso2', 'name', 'languages', 'bilingual', 'streetSign', 'traffic', 'shops', 'vocab', 'shopNames', 'streetNames', 'props', 'vehicles', 'lively', 'groundFloor', 'palette', 'flag', 'sources'];
const hex = /^#[0-9a-fA-F]{6}$/;
for (const f of files) {
  let j; const errs = [];
  try { j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); } catch (e) { console.log('BAD JSON', f, e.message); bad++; continue; }
  for (const k of req) if (!(k in j)) errs.push('missing ' + k);
  if (j.iso2 + '.json' !== f) errs.push('iso2 mismatch');
  if (j.v !== 1) errs.push('v != 1');
  for (const c of [...(j.palette || []), ...(j.flag || [])]) if (!hex.test(c)) errs.push('bad hex ' + c);
  for (const p of j.props || []) {
    if (!p.id || !p.desc) errs.push('prop w/o id/desc');
    if (p.size && p.size.length !== 3) errs.push('size len ' + p.id);
    for (const c of p.colors || []) if (!hex.test(c)) errs.push('bad prop hex ' + p.id + ' ' + c);
  }
  for (const r of j.regions || []) if (r.bbox && (r.bbox.length !== 4 || r.bbox[1] > r.bbox[3])) errs.push('bbox ' + r.name);
  for (const [k, v] of Object.entries(j.vocab || {})) if (!Array.isArray(v)) errs.push('vocab not array ' + k);
  if (!(j.sources || []).length) errs.push('no sources');
  const md = path.join(dir, '../../../../../docs/knowledge/countries', f.replace('.json', '.md'));
  if (!fs.existsSync(md)) errs.push('no country page');
  if (errs.length) { bad++; console.log(f, errs.join('; ')); }
}
console.log(files.length, 'files,', bad, 'with problems');
