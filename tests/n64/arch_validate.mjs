// Compile a scene with the art library and print the blob validator's errors (debugging aid).
//   node tests/n64/arch_validate.mjs <scene dir>
import { loadScene } from '../../web/js/platform_node.js';
import { compileLevel, detailFor } from '../../web/js/n64/level.js';
import { encodeBlob } from '../../web/js/n64/blob.js';
import { validateBlob } from '../../web/js/n64/dlsim.js';
import { loadLibrary } from '../../web/js/n64/index.js';

const library = await loadLibrary();
const scene = await loadScene(process.argv[2]);
const model = compileLevel(scene, { detail: detailFor(0), texBudget: 1.6e6, library });
const blob = encodeBlob(model, { name: 'test' });
const v = validateBlob(blob.bytes);
console.log(v.errors.length, 'errors');
for (const e of v.errors.slice(0, 12)) console.log(' ', e);
