// Node-only: scenes on disk and PNG files.
// A scene directory holds scene.json (the SCENE without its typed arrays), heights.f32 (little-endian
// float32, (gw+1)*(gh+1)) and image.png (or image.jpg, decoded through web/js/platform.js when B's
// Node platform is there, or image.rgba + width/height in scene.json).
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc = (b) => { let c = 0xFFFFFFFF; for (const x of b) c = CRC[(c ^ x) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

export function encodePng(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (width * 4 + 1)] = 0;
    Buffer.from(rgba.buffer, rgba.byteOffset + y * width * 4, width * 4).copy(raw, y * (width * 4 + 1) + 1);
  }
  const chunk = (type, data) => {
    const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const td = Buffer.concat([Buffer.from(type), data]);
    const c = Buffer.alloc(4); c.writeUInt32BE(crc(td));
    return Buffer.concat([len, td, c]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]);
}

export function decodePng(buf) {
  let p = 8, width = 0, height = 0, depth = 0, ctype = 0, palette = null, trns = null;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p), type = buf.toString('latin1', p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (type === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); depth = data[8]; ctype = data[9]; if (data[12]) throw new Error('interlaced PNG not supported'); }
    else if (type === 'PLTE') palette = data;
    else if (type === 'tRNS') trns = data;
    else if (type === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  if (depth !== 8) throw new Error('only 8-bit PNGs');
  const ch = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[ctype];
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = width * ch, out = new Uint8ClampedArray(width * height * 4);
  let prev = Buffer.alloc(stride), q = 0;
  for (let y = 0; y < height; y++) {
    const f = raw[q++], line = Buffer.from(raw.subarray(q, q + stride)); q += stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= ch ? line[i - ch] : 0, b = prev[i], c = i >= ch ? prev[i - ch] : 0;
      let v = line[i];
      if (f === 1) v += a; else if (f === 2) v += b; else if (f === 3) v += (a + b) >> 1;
      else if (f === 4) { const pp = a + b - c, pa = Math.abs(pp - a), pb = Math.abs(pp - b), pc = Math.abs(pp - c); v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
      line[i] = v & 0xFF;
    }
    for (let x = 0; x < width; x++) {
      const o = (y * width + x) * 4, s = x * ch;
      if (ctype === 6) { out[o] = line[s]; out[o + 1] = line[s + 1]; out[o + 2] = line[s + 2]; out[o + 3] = line[s + 3]; }
      else if (ctype === 2) { out[o] = line[s]; out[o + 1] = line[s + 1]; out[o + 2] = line[s + 2]; out[o + 3] = 255; }
      else if (ctype === 0) { out[o] = out[o + 1] = out[o + 2] = line[s]; out[o + 3] = 255; }
      else if (ctype === 4) { out[o] = out[o + 1] = out[o + 2] = line[s]; out[o + 3] = line[s + 1]; }
      else { const k = line[s]; out[o] = palette[k * 3]; out[o + 1] = palette[k * 3 + 1]; out[o + 2] = palette[k * 3 + 2]; out[o + 3] = trns && k < trns.length ? trns[k] : 255; }
    }
    prev = line;
  }
  return { width, height, data: out };
}

export async function writeScene(dir, scene) {
  // B's writer when present (scene.json + heights.bin + ground.png)
  const plat = new URL('../web/js/platform_node.js', import.meta.url);
  if (fs.existsSync(plat)) {
    const m = await import(plat.href);
    if (m.saveScene) return m.saveScene(scene, dir);
  }
  fs.mkdirSync(dir, { recursive: true });
  const { heights, image, ...ground } = scene.ground;
  const json = { ...scene, ground: { ...ground, heightsFile: 'heights.bin', imageFile: 'ground.png', imageWidth: image.width, imageHeight: image.height } };
  fs.writeFileSync(path.join(dir, 'scene.json'), JSON.stringify(json));
  fs.writeFileSync(path.join(dir, 'heights.bin'), Buffer.from(new Float32Array(heights).buffer));
  fs.writeFileSync(path.join(dir, 'ground.png'), encodePng(image.width, image.height, image.data));
}

export async function readScene(dir) {
  // B's own reader, when it exists
  const plat = new URL('../web/js/platform_node.js', import.meta.url);
  if (fs.existsSync(plat)) {
    const m = await import(plat.href);
    if (m.loadScene) return m.loadScene(dir);
  }
  const json = JSON.parse(fs.readFileSync(path.join(dir, 'scene.json'), 'utf8'));
  const g = json.ground;
  const hf = path.join(dir, g.heightsFile || (fs.existsSync(path.join(dir, 'heights.bin')) ? 'heights.bin' : 'heights.f32'));
  const hb = fs.readFileSync(hf);
  const heights = new Float32Array(hb.buffer.slice(hb.byteOffset, hb.byteOffset + hb.length));
  let image;
  const imgFile = g.imageFile || ['ground.png', 'image.png', 'image.jpg', 'image.rgba'].find((f) => fs.existsSync(path.join(dir, f)));
  const ip = path.join(dir, imgFile);
  if (imgFile.endsWith('.png')) image = decodePng(fs.readFileSync(ip));
  else if (imgFile.endsWith('.rgba')) image = { width: g.imageSize.width, height: g.imageSize.height, data: new Uint8ClampedArray(fs.readFileSync(ip)) };
  else {
    const plat = new URL('../web/js/platform.js', import.meta.url);
    if (!fs.existsSync(plat)) throw new Error(`cannot decode ${imgFile} without web/js/platform.js`);
    const m = await import(plat.href);
    const p = m.nodePlatform ? await m.nodePlatform() : m.default;
    image = await p.decodeImage(new Uint8Array(fs.readFileSync(ip)));
  }
  return { ...json, ground: { ...g, heights, image } };
}
