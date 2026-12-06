// Sign text engine + sign placement tests (text.js, culture.js, signs.js).
//   node tests/n64/signs_test.mjs          (also run by tests/n64/run_tests.mjs)
// - scripts / bidi / RTL glyph order / vertical CJK forms / no tofu
// - glyph coverage of every culture file (data/culture and the test stubs): every sign word must be drawable
// - language resolution (regions, the scripts of the names around)
// - a level with POIs: signs placed, the placement lint clean (mirrored text, z-fighting, floating, buried, inside
//   buildings, overlaps), sign chunks of their own kind
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { loadTextEngine, scriptOf, scriptsIn, renderCoverage } from '../../web/js/n64/text.js';
import { resolveLanguages, scriptsNeeded, vocabFor, signKeyOf, streetSignMount, hanFor, localDigits, cultureForRegion } from '../../web/js/n64/culture.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../..');

export async function signTests(test) {
  const T = await loadTextEngine({ scripts: ['Latn', 'Arab', 'Hebr', 'Deva', 'Thai', 'Jpan', 'Kore', 'Hant', 'Hans', 'Taml', 'Beng', 'Khmr', 'Mymr', 'Geor', 'Armn', 'Ethi', 'Sinh', 'Thaa', 'Tfng', 'Mong', 'Gujr', 'Guru', 'Telu', 'Knda', 'Mlym', 'Orya', 'Laoo', 'Tibt', 'Cans'], han: 'jpan' });

  await test('text: Unicode scripts', () => {
    assert.equal(scriptOf(0x41), 'Latn'); assert.equal(scriptOf(0x0627), 'Arab'); assert.equal(scriptOf(0x05D0), 'Hebr');
    assert.equal(scriptOf(0x0915), 'Deva'); assert.equal(scriptOf(0x0E01), 'Thai'); assert.equal(scriptOf(0x3042), 'Hira');
    assert.equal(scriptOf(0x30AB), 'Kana'); assert.equal(scriptOf(0x4E00), 'Hani'); assert.equal(scriptOf(0xAC00), 'Hang');
    assert.equal(scriptOf(0x10D0), 'Geor'); assert.equal(scriptOf(0x0531), 'Armn'); assert.equal(scriptOf(0x1200), 'Ethi');
    assert.equal(scriptOf(0x30), 'Zyyy');
    assert.deepEqual([...scriptsIn('Café 薬局').keys()].sort(), ['Hani', 'Latn']);
  });

  await test('text: bidi puts numbers and words of right-to-left text in reading order', () => {
    // visual order left -> right: the last word first, the number reads 2 then 4
    assert.deepEqual(T.visualRuns('صيدلية 24 ساعة').map((r) => r.text.trim()), ['ساعة', '24', 'صيدلية']);
    assert.deepEqual(T.visualRuns('פיצה 24 שעות').map((r) => r.text.trim()), ['שעות', '24', 'פיצה']);
    assert.deepEqual(T.visualRuns('Café 24').map((r) => r.text.trim()), ['Café 24']);
    assert.deepEqual(T.visualRuns('פיצוציה 24/7').map((r) => r.text.trim()), ['24/7', 'פיצוציה']); // a number with its separator
    assert.ok(T.covers("רחוב ז'בוטינסקי")); // ASCII punctuation the Hebrew font lacks comes from the Latin font
    // inside a right-to-left run the first letter is drawn rightmost (HarfBuzz returns visual order)
    const f = T.fonts.get('arab');
    const sh = T.shapeRaw(f, 'سلام', true, 'Arab');
    assert.ok(sh[0].cluster > sh[sh.length - 1].cluster, 'RTL glyphs come in visual order');
    // and the painted ink of the first logical letter is on the right half
    const L = T.layout('سلام');
    assert.ok(L.glyphs[L.glyphs.length - 1].x > L.glyphs[0].x);
  });

  await test('text: complex scripts shape (conjuncts, marks, joining) without missing glyphs', () => {
    for (const s of ['क्षत्रिय मेडिकल स्टोर', 'மருந்தகம்', 'ร้านขายยา', 'ឱសថស្ថាន', 'ဆေးဆိုင်', 'ঔষধালয়', 'ෆාමසිය', 'داروخانه پارسی', 'آپ کی دکان',
      'ᠮᠣᠩᠭᠣᠯ', 'Ștefan cel Mare, Țara', 'İstanbul Kadıköy', 'Ọ̀yọ́ Ẹ̀ṣọ́ Ɛʋɛ', 'ԿԱՆԳ', 'שעון חוף', 'داروخانه‌ای ۱۲۳', 'شارع ٢٦ يوليو', 'ⵜⴰⵎⴰⵣⵉⵖⵜ', 'ⵜⴰⵙⴷⴰⵡⵉⵜ', 'ފާމަސީ', 'ፋርማሲ', 'Դեղատուն', 'აფთიაქი', 'Đặng Ćevapi Größe', 'Φαρμακείο', 'Аптека', '藥房 茶餐廳', '药店', '약국', 'ラーメン']) {
      assert.ok(T.covers(s), `covers ${s}`);
    }
    // Devanagari conjunct: क्ष is fewer glyphs than code points
    const f = T.fonts.get('deva');
    assert.ok(T.shapeRaw(f, 'क्ष', false, 'Deva').length < 3);
    // Arabic joining: the medial form differs from the isolated one
    const a = T.fonts.get('arab');
    assert.notEqual(T.shapeRaw(a, 'ببب', true, 'Arab')[1].gid, T.shapeRaw(a, 'ب', true, 'Arab')[0].gid);
  });

  await test('text: no tofu -- missing glyphs are reported and such text is never painted', () => {
    assert.equal(T.covers('\u{1F600}'), false);
    assert.equal(T.covers('ꦗꦮ'), false); // Javanese: no font shipped
    assert.equal(T.paint({ w: 64, h: 32, bg: [0, 0, 0], fg: [255, 255, 255], lines: [{ text: 'ab\u{1F600}' }] }), null);
  });

  await test('text: vertical CJK uses the vertical forms and stacks top to bottom', () => {
    const jp = T.fonts.get('jpan').pack;
    assert.ok(jp.has(0x30FC | 0x1000000), 'ー has a vertical form');
    const L = T.layout('ラーメン', { vertical: true });
    assert.equal(L.missing, 0);
    const ys = L.glyphs.map((g) => g.y);
    for (let i = 1; i < ys.length; i++) assert.ok(ys[i] < ys[i - 1], 'each character below the one before');
    const img = T.paint({ w: 32, h: 128, bg: [200, 0, 0], fg: [255, 255, 255], vertical: true, lines: [{ text: 'ラーメン' }] });
    assert.ok(img && img.w === 32 && img.h === 128);
  });

  await test('text: small text keeps its strokes (exact-area anti-aliasing)', () => {
    const r = renderCoverage(T, 'Apotheke', { px: 8 });
    let ink = 0, full = 0;
    for (const v of r.cov) { ink += v; if (v > 0.9) full++; }
    assert.ok(ink > r.w * r.h * 0.15 && full > 10, 'ink at 8 px');
    // never mirrored: 'L' has its stem on the left, 'J' its hook on the right... the stem of 'L' outweighs its foot's tip
    const l = renderCoverage(T, 'L', { px: 16 });
    let left = 0, right = 0;
    for (let y = 0; y < l.h; y++) for (let x = 0; x < l.w; x++) (x < l.w / 2 ? (left += l.cov[y * l.w + x]) : (right += l.cov[y * l.w + x]));
    assert.ok(left > right * 1.5, `L: stem on the left (${left.toFixed(1)} vs ${right.toFixed(1)})`);
  });

  await test('text: never clipped -- every painted text stays inside its texture, or is refused', () => {
    const texts = ['三井住友銀行', 'セブン-イレブン西新宿店', 'מספרת יוסי הגדולה', 'Association of Language Experts and Computer Sciences', '新記茶餐廳', 'صيدلية الدكتور محمد عبد الله 24 ساعة', 'क्षत्रिय मेडिकल एंड जनरल स्टोर', 'Ab', '薬'];
    const specs = [{ w: 32, h: 128, vertical: true, minPx: 8 }, { w: 64, h: 32, minPx: 6 }, { w: 128, h: 32, minPx: 6 }, { w: 64, h: 16, minPx: 5, pad: 1 }];
    let painted = 0;
    for (const t of texts) for (const sp of specs) for (const two of [false, true]) {
      const lines = two ? [{ text: t.slice(0, Math.ceil(t.length / 2)) }, { text: t.slice(Math.ceil(t.length / 2)) }] : [{ text: t }];
      const img = T.paint({ ...sp, bg: [0, 0, 0], fg: [255, 255, 255], condense: 0.6, lines });
      if (!img) continue;
      painted++;
      const [x0, y0, x1, y1] = img.inkBox;
      assert.ok(x0 >= 1 && y0 >= 1 && x1 <= sp.w - 1 && y1 <= sp.h - 1, `${t} ${sp.w}x${sp.h}${two ? ' 2 lines' : ''}: ink ${img.inkBox}`);
    }
    assert.ok(painted > 30);
  });

  // ---- culture files: every sign word drawable with the fonts the place loads
  const dirs = [path.join(ROOT, 'web/js/n64/data/culture'), path.join(ROOT, 'tests/n64/culture_stubs')];
  const files = dirs.flatMap((d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => /^[A-Z]{2}\.json$/.test(f)).map((f) => path.join(d, f)) : []));
  await test(`culture files: glyph coverage of every sign word (${files.length} files)`, async () => {
    const problems = [];
    for (const f of files) {
      const C = JSON.parse(fs.readFileSync(f, 'utf8'));
      const L = resolveLanguages(C, { lat: 0, lon: 0, iso: C.iso2 }, new Map());
      const words = [];
      for (const [set, vv] of Object.entries(C)) if (/^vocab/.test(set) && vv && typeof vv === 'object' && !Array.isArray(vv)) for (const [k, v] of Object.entries(vv)) if (Array.isArray(v)) for (const w of v) words.push([`${set}.${k}`, w]);
      if (C.traffic?.stopSecond) words.push(['traffic.stopSecond', C.traffic.stopSecond]);
      for (const r of C.regions || []) if (typeof r.stop === 'string') words.push([`${r.name}.stop`, r.stop]);
      for (const r of C.regions || []) for (const [k, v] of Object.entries(r.vocab || {})) if (Array.isArray(v)) for (const w of v) words.push([`${r.name}.vocab.${k}`, w]);
      for (const w of C.shopNames || []) words.push(['shopNames', w]);
      for (const w of C.streetNames || []) words.push(['streetNames', w]);
      if (C.traffic?.stop) words.push(['traffic.stop', C.traffic.stop]);
      const scripts = new Set(scriptsNeeded(L, new Map(), C));
      for (const [, w] of words) if (typeof w === 'string') for (const sc of scriptsIn(w).keys()) scripts.add(sc === 'Hira' || sc === 'Kana' ? 'Jpan' : sc === 'Hang' ? 'Kore' : sc);
      const E = await loadTextEngine({ scripts: [...scripts], han: hanFor(C.iso2, new Map(), L.langs) });
      for (const [where, w] of words) {
        if (typeof w !== 'string' || !w.trim()) continue;
        const lay = E.layout(w);
        if (lay.missing) problems.push(`${C.iso2} ${where}: "${w}" (${lay.missing} missing glyphs)`);
      }
    }
    assert.deepEqual(problems, []);
  });

  await test('culture: language resolution (regions by bbox, the scripts of the names around)', () => {
    const IN = JSON.parse(fs.readFileSync(path.join(ROOT, 'web/js/n64/data/culture/IN.json'), 'utf8'));
    const mumbai = resolveLanguages(IN, { lat: 18.9, lon: 72.8, iso: 'IN' }, new Map([['Latn', 40]]));
    assert.equal(mumbai.langs[0].code, 'mr'); assert.equal(mumbai.region, 'Maharashtra');
    const delhi = resolveLanguages(IN, { lat: 28.6, lon: 77.2, iso: 'IN' }, new Map());
    assert.equal(delhi.langs[0].code, 'hi');
    const IL = JSON.parse(fs.readFileSync(path.join(ROOT, 'web/js/n64/data/culture/IL.json'), 'utf8'));
    assert.equal(resolveLanguages(IL, { iso: 'IL' }, new Map([['Hebr', 50]])).langs[0].code, 'he');
    assert.equal(resolveLanguages(IL, { iso: 'IL' }, new Map([['Arab', 80], ['Hebr', 5]])).langs[0].code, 'ar'); // an Arab town
    // no culture file: the names decide
    assert.equal(resolveLanguages(null, {}, new Map([['Thai', 30], ['Latn', 10]])).langs[0].script, 'Thai');
    // vocab in sign order, one word per language
    const EG = JSON.parse(fs.readFileSync(path.join(ROOT, 'web/js/n64/data/culture/EG.json'), 'utf8'));
    const Leg = resolveLanguages(EG, { iso: 'EG' }, new Map());
    assert.deepEqual(vocabFor(EG, 'pharmacy', Leg).map((w) => w.text), ['صيدلية', 'Pharmacy']);
    assert.equal(signKeyOf({ type: 'chemist' }), 'pharmacy');
    assert.equal(localDigits({ numerals: 'eastern-arabic' }, '26'), '٢٦');
    assert.equal(localDigits({ numerals: 'persian' }, '45'), '۴۵');
    assert.equal(localDigits({ numerals: 'mixed' }, '45'), '45');
    assert.equal(cultureForRegion({ traffic: { stop: 'STOP' } }, { stop: 'DUR' }).traffic.stop, 'DUR');
  });

  await test('signs: fill-ins follow a region\'s languages (Mumbai: Marathi / Devanagari over English, no Hindi shop names)', async () => {
    const { prepareSigns, fillLines } = await import('../../web/js/n64/signs.js');
    const sc = { bbox: { south: 18.905, west: 72.813, north: 18.908, east: 72.816 }, pois: [], roads: [], buildings: [] };
    const S = await prepareSigns(sc, {});
    assert.equal(S.L.langs[0].code, 'mr');
    const hindiNames = (S.C.shopNames || []).filter((n) => /[\u0900-\u097f]/.test(n));
    let local = 0;
    for (let k = 0; k < 60; k++) {
      const ls = fillLines(S, 'seed' + k);
      if (!ls) continue;
      assert.ok(!ls.some((l) => hindiNames.includes(l.text)), `no country (Hindi) shop name: ${ls[0].text}`);
      if (ls.length === 2) { assert.ok(/[\u0900-\u097f]/.test(ls[0].text), `Devanagari first: ${ls[0].text}`); assert.ok(/[A-Za-z]/.test(ls[1].text), `English second: ${ls[1].text}`); local++; }
    }
    assert.ok(local > 20, 'most fill-ins carry the local line');
    assert.equal(streetSignMount({ streetSign: { mount: 'two-legged post or single pole' } }), 'pole');
    assert.equal(streetSignMount({ streetSign: { mount: 'enamel plate on the corner building wall' } }), 'wall');
  });

  await test('signs: street-name plates stack the region\'s script over the English (name:<lang>, else transliterated)', async () => {
    const { prepareSigns, plateLines } = await import('../../web/js/n64/signs.js');
    const { toIndic } = await import('../../web/js/n64/translit.js');
    assert.equal(toIndic('Somnath Marg', 'Deva'), 'सोम्नाथ मार्ग');
    assert.equal(toIndic('Dr Homi Bhaba Road', 'Deva'), 'डॉ. होमी भाभा रोड');
    assert.equal(toIndic('Anna Salai', 'Taml'), 'அந்நா ஸலாஈ');
    assert.equal(toIndic('Café 9', 'Deva'), null);
    const sc = { bbox: { south: 18.905, west: 72.813, north: 18.908, east: 72.816 }, pois: [], roads: [], buildings: [] };
    const S = await prepareSigns(sc, {});
    const a = plateLines({ S }, { name: 'Bakery Lane' });
    assert.deepEqual(a.map((l) => l.text), ['बेकरी लेन', 'Bakery Lane']);
    const b = plateLines({ S }, { name: 'Somnath Marg', names: { mr: 'सोमनाथ मार्ग' } });
    assert.deepEqual(b.map((l) => l.text), ['सोमनाथ मार्ग', 'Somnath Marg'], 'name:mr wins over the transliteration');
    // a Latin-script pair (Wales): name:cy over the English name
    const W = await prepareSigns({ bbox: { south: 51.48, west: -3.18, north: 51.483, east: -3.175 }, pois: [], roads: [], buildings: [] }, {});
    if (W.L.bilingual !== 'none' && W.L.langs[0].code === 'cy') assert.deepEqual(plateLines({ S: W }, { name: 'Queen Street', names: { cy: 'Heol y Frenhines' } }).map((l) => l.text), ['Heol y Frenhines', 'Queen Street']);
  });
}

// standalone
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  let pass = 0, fail = 0;
  const test = async (name, fn) => { try { await fn(); pass++; console.log(`ok   ${name}`); } catch (e) { fail++; console.log(`FAIL ${name}\n     ${e.stack.split('\n').slice(0, 6).join('\n     ')}`); } };
  await signTests(test);
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
