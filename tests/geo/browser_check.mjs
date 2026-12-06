// Headless Chrome check of the page: load, draw a rectangle, drop the ROM, generate (stub or real),
// 3D preview, phone layout. Network requests to the map/terrain/Overpass servers are answered from
// out/cache when present (same keys as platform_node.js), so the run is repeatable.
//
//   PLAYWRIGHT=/path/to/node_modules/playwright EARTH64_ROM=/path/to/sm64.z64 node tests/geo/browser_check.mjs [--real]
// Run Chrome inside a memory-limited scope on shared machines.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CACHE = process.env.EARTH64_CACHE || path.join(ROOT, 'out', 'cache');
const ROM = process.env.EARTH64_ROM || path.resolve(ROOT, '..', 'Super Mario 64 (USA).z64');
const PW = process.env.PLAYWRIGHT || path.resolve(ROOT, 'node_modules', 'playwright', 'index.js');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome-stable';
const REAL = process.argv.includes('--real');
const OUT = path.join(ROOT, 'out', REAL ? 'page_test_real' : 'page_test');
const PORT = 8000 + Math.floor(Math.random() * 900) + 100;
mkdirSync(OUT, { recursive: true });

const { chromium } = (await import(pathToFileURL(PW).href)).default || await import(pathToFileURL(PW).href);
const server = spawn(process.execPath, [path.join(ROOT, 'serve.mjs'), String(PORT)], { stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 600));

const results = [];
const lmFetched = [];
const check = (name, ok, extra = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${extra ? ' - ' + extra : ''}`); };

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
let cacheHits = 0, netMisses = 0;
async function setupRoutes(page) {
  await page.route(/google\.com\/vt|arcgisonline|elevation-tiles-prod|overpass|kumi\.systems|private\.coffee|mail\.ru|nominatim|tile\.openstreetmap/, async (route) => {
    const req = route.request();
    const body = req.postData() || '';
    const key = createHash('sha1').update(req.url() + '\n' + body).digest('hex');
    const file = path.join(CACHE, key.slice(0, 2), key);
    if (existsSync(file)) {
      cacheHits++;
      const buf = readFileSync(file);
      const ct = buf[0] === 0x89 ? 'image/png' : buf[0] === 0xff ? 'image/jpeg' : 'application/json';
      return route.fulfill({ status: 200, body: buf, headers: { 'Content-Type': ct, 'Access-Control-Allow-Origin': '*' } });
    }
    if (existsSync(file + '.404')) return route.fulfill({ status: 404, body: '', headers: { 'Access-Control-Allow-Origin': '*' } });
    netMisses++;
    return route.continue();
  });
}

try {
  // ---------------- desktop
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  // (the landmark models fetched: only the ones inside the rectangle may load -- lmasset.js)
  page.on('request', (r) => { const m = /assets\/landmarks\/([^/?]+\.e64lm)/.exec(r.url()); if (m) lmFetched.push(m[1]); });
  page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  await setupRoutes(page);
  await page.goto(`http://localhost:${PORT}/${REAL ? '' : '?stub=1'}`);
  await page.waitForFunction(() => window.earth64 && document.querySelector('#rect-label')?.textContent.includes('×'), null, { timeout: 15000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, '01_loaded.png') });
  check('page loads with default area', true, await page.textContent('#area-size'));

  // draw a rectangle
  await page.click('#btn-draw');
  const box = await page.locator('#map').boundingBox();
  const x0 = box.x + box.width * 0.35, y0 = box.y + box.height * 0.35;
  await page.mouse.move(x0, y0); await page.mouse.down();
  await page.mouse.move(x0 + 120, y0 + 60, { steps: 5 }); await page.mouse.move(x0 + 240, y0 + 170, { steps: 5 });
  await page.mouse.up();
  const drawn = await page.textContent('#area-size');
  check('rectangle drawn by dragging', /m/.test(drawn) && !(await page.isVisible('#draw-hint')), drawn);
  // resize via a corner handle
  const before = await page.evaluate(() => window.earth64.bbox());
  const se = page.locator('.e64-handle.corner').nth(3);
  const sb = await se.boundingBox();
  await page.mouse.move(sb.x + sb.width / 2, sb.y + sb.height / 2); await page.mouse.down();
  await page.mouse.move(sb.x + 60, sb.y + 40, { steps: 6 }); await page.mouse.up();
  const after = await page.evaluate(() => window.earth64.bbox());
  check('corner handle resizes', JSON.stringify(before) !== JSON.stringify(after));
  await page.screenshot({ path: path.join(OUT, '02_drawn.png') });

  // the fixture area so all downloads are cached
  await page.evaluate(() => window.earth64.setBounds([[48.2073, 16.3700], [48.2096, 16.3743]]));
  await page.evaluate(() => window.earth64.map.fitBounds([[48.2073, 16.3700], [48.2096, 16.3743]]));

  // ROM
  if (existsSync(ROM)) {
    await page.setInputFiles('#rom-file', ROM);
    await page.waitForSelector('#rom-ok:not([hidden])', { timeout: 15000 });
    check('ROM accepted (sha1)', true, await page.textContent('#rom-ok-text'));
    // remembered after reload
    await page.reload();
    await page.waitForFunction(() => window.earth64 && !document.querySelector('#rom-ok').hidden, null, { timeout: 15000 }).then(
      () => check('ROM remembered in IndexedDB', true), () => check('ROM remembered in IndexedDB', false));
    await page.evaluate(() => window.earth64.setBounds([[48.2073, 16.3700], [48.2096, 16.3743]]));
  } else check('ROM file present for the test', false, ROM);

  // a wrong file is rejected
  await page.evaluate(() => { document.querySelector('#rom-ok').hidden = true; document.querySelector('#rom-drop').hidden = false; });
  await page.setInputFiles('#rom-file', { name: 'bad.z64', mimeType: 'application/octet-stream', buffer: Buffer.from([0x80, 0x37, 0x12, 0x40, 1, 2, 3, 4, 5, 6, 7, 8]) });
  await page.waitForSelector('#rom-error:not([hidden])', { timeout: 5000 }).then(() => check('wrong ROM rejected', true), () => check('wrong ROM rejected', false));
  await page.evaluate(() => { document.querySelector('#rom-ok').hidden = false; document.querySelector('#rom-drop').hidden = true; document.querySelector('#rom-error').hidden = true; });

  // generate
  const t0 = Date.now();
  await page.click('#btn-generate');
  await page.waitForSelector('#result:not([hidden]), #error:not([hidden])', { timeout: 300000 });
  const ok = await page.isVisible('#result');
  check('generation finished', ok, ok ? `${((Date.now() - t0) / 1000).toFixed(1)} s, ${await page.textContent('#result-stats')}` : await page.textContent('#error'));
  await page.screenshot({ path: path.join(OUT, '03_generated.png') });
  if (ok) {
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl-rom')]);
    const f = path.join(OUT, dl.suggestedFilename());
    await dl.saveAs(f);
    const size = readFileSync(f).length;
    check('download .z64', size >= 8 * 1024 * 1024, `${dl.suggestedFilename()} ${size} bytes`);
    const steps = await page.$$eval('#steps li', (els) => els.map((e) => e.className + ':' + e.querySelector('.t').textContent + ' (' + e.querySelector('small').textContent + ')'));
    console.log('   steps: ' + steps.join(' | '));
    if (REAL) check('landmarks: only Stephansdom fetched for Stephansplatz', lmFetched.length === 1 && lmFetched[0] === 'stephansdom.e64lm', lmFetched.join(', '));
  }

  // 3D preview (scene is cached from the generation)
  await page.click('#btn-preview');
  await page.waitForSelector('#preview:not([hidden])', { timeout: 60000 }).then(() => check('3D preview opens', true), () => check('3D preview opens', false));
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(OUT, '04_preview.png') });
  await page.click('#preview-close');
  check('no page errors', errors.length === 0, errors.slice(0, 3).join(' / '));

  // ---------------- phone
  const ph = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  const pp = await ph.newPage();
  await setupRoutes(pp);
  await pp.goto(`http://localhost:${PORT}/?stub=1`);
  await pp.waitForFunction(() => window.earth64, null, { timeout: 15000 });
  await pp.waitForTimeout(2000);
  await pp.screenshot({ path: path.join(OUT, '05_phone.png') });
  await pp.click('#panel-handle');
  await pp.waitForTimeout(400);
  await pp.screenshot({ path: path.join(OUT, '06_phone_panel.png') });
  const overflow = await pp.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  check('phone layout has no horizontal overflow', !overflow);
} catch (e) {
  check('test run', false, e.stack);
} finally {
  await browser.close();
  server.kill();
}
console.log(`cache hits ${cacheHits}, network ${netMisses}; screenshots in ${path.relative(process.cwd(), OUT)}`);
const failed = results.filter((r) => !r.ok).length;
console.log(failed ? `${failed} FAILED` : `all ${results.length} passed`);
process.exit(failed ? 1 : 0);
