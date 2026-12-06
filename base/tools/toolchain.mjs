// The toolchain base/build.sh builds with (the mips64-elf-* on PATH), as JSON for base.json: versions + sha256 of
// the compiler driver, cc1, the assembler, the linker, objcopy; the host cpp and python (the decomp uses them too).
//   node base/tools/toolchain.mjs                       -> prints the JSON
//   node base/tools/toolchain.mjs --compare base.json   -> prints one line per tool that differs (nothing: same)
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';

const run = (cmd, args) => { try { return execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim(); } catch { return ''; } };
const which = (name) => run('sh', ['-c', `command -v ${name}`]);
const sha = (p) => { try { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); } catch { return null; } };
const first = (s) => s.split('\n')[0];

const gcc = which('mips64-elf-gcc');
const tc = {};
if (gcc) {
  tc.gcc = { version: first(run(gcc, ['--version'])), sha256: sha(gcc) };
  const cc1 = run(gcc, ['-print-prog-name=cc1']);
  tc.cc1 = { version: run(gcc, ['-dumpversion']), sha256: sha(cc1) };
  for (const [k, n] of [['as', 'mips64-elf-as'], ['ld', 'mips64-elf-ld'], ['objcopy', 'mips64-elf-objcopy']]) {
    const p = which(n);
    tc[k] = { version: p ? first(run(p, ['--version'])) : null, sha256: p ? sha(p) : null };
  }
}
tc.hostCpp = first(run('cpp', ['--version']));
tc.python = first(run('python3', ['--version']));

const i = process.argv.indexOf('--compare');
if (i < 0) {
  console.log(JSON.stringify(tc));
} else {
  let want = null;
  try { want = JSON.parse(fs.readFileSync(process.argv[i + 1], 'utf8')).toolchain || null; } catch { /* none */ }
  if (!want) console.log('the committed base.json records no toolchain');
  else {
    for (const k of ['gcc', 'cc1', 'as', 'ld']) {
      if (!tc[k] || !want[k] || tc[k].sha256 !== want[k].sha256) console.log(`${k}: ${tc[k] ? tc[k].version : '?'} here, ${want[k] ? want[k].version : '?'} in the committed base.json`);
    }
  }
}
