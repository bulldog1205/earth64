# World suite speed: profiles, design, measurements, gotchas

The world suite (tests/world/world.py, docs/WORLD_QA.md) builds, photographs, play-tests and fps-measures 41
places. In Nov 2026 it took ~2 h (3 jobs). This is what the time went to, what changed, and what was measured.
Numbers marked "loaded" were taken while two other full suites ran (load 12-23 on 12 threads): use the
ratios, not the absolute seconds.

## Where the time went (one place, Tokyo Shinjuku, before)

| step | per place | what it is |
|---|---|---|
| gen | 24 s (generate.mjs) + ~10 s (probes 0.4, views 2.6, preview 7-10) | node, one core |
| shots | 7 s | 7 cameras in mupen + GLideN64: 756 VIs at ~110 VI/s |
| play | 131 s (max 220) | play_test.py: 33 261 VIs (boot 281, border runs ~28 500 of them) at ~320 VI/s |
| fps | ~160 s | mupen_fps.py (8 views, GLideN64) + ares_prof.py (7 cameras; ~21 s of fixed sleeps to boot) |

Inside the play test (loaded, Tokyo, 190 border runs), measured with a wrapper that times the frame callback:

| setup | wall | VI/s | Python callback | result.json |
|---|---|---|---|---|
| Glide64mk2 (harness default) | 106.6 s | 322 | 2.5 s (2 %) | - |
| null video plugin | 49.9 s | 699 | 1.6 s | byte-identical |
| + audio lists skipped (Rsp-HLE AudioListToAudioPlugin, no audio plugin) | 42.7 s | 817 | 1.2 s | byte-identical |

So: the Python side is not the cost (2-3 %); the emulated N64 CPU is (~1.2 ms of host time per VI, the dynarec on
SM64's game logic, collision against 20-60k surfaces), and before that the video plugin was half of it. The boot
to the level is only 281 VIs (0.7 s) + 0.8 s of startup: a savestate "before level entry" would save ~1 s a process
and was not worth it.

Generation (Tokyo, `node --cpu-prof`, loaded, 31.8 s): ground sampling / composing ~9.8 s (ground.js), PVS 3.8 s,
texture quantize ~3 s, **createBps 3.2 s** (the suite writes the patch to /dev/null), pattern sampling 2 s,
encodeBlob 4.9 s incl. texture packing, validateBlob 0.7 s. The preview's top view: 7.1 s, 5 s of it the
rasteriser's per-pixel closure and arrays.

## What changed

1. **Null video plugin** (`tests/n64/emu/nullvideo.c`, built by `build_nullvideo.sh`, loaded with `E64_HEADLESS=1`):
   a mupen64plus video plugin that acknowledges every display list (raises MI_INTR_DP, as the real plugins do at
   the RDP full sync) and draws nothing. The game runs exactly as with GLideN64 (the video plugin has no say in
   the emulated timing): play results byte-identical, the mupen game fps per view identical (shots: 30.0 30.0 30.0
   30.4 30.4 29.6 29.8 with GLideN64 on NVIDIA, on AMD, without copies and with the null plugin). 2.1x.
2. **Own emulator config** (`E64_FAST=1`: `tests/n64/emu/e64_mupen.cfg` copied into `out/m64work_fast`): the audio
   lists go to the absent audio plugin (skipped), GLideN64 does not copy colour / depth back to RDRAM (SM64 never
   reads them; pixel-identical shots, 7.5 -> 6.2 s). The shared harness and its config are untouched.
3. **The play test in parts** (`play_test.py --part main | --part border --runs s/S`, `--merge`): the ground /
   roof / wall / kick / car / star / fps checks in one process, the border runs in 6 shards (run i in shard i % 6),
   all side by side. Each border run starts from the state saved after the boot (`loadstate` per run: ~45 ms,
   about what the old 30-frame `wait_calm` cost), so a death or a star grab in one run no longer leaks into the
   next. The merged `result.json` has the old format. Without `--part` the whole run is the old one: its
   result.json is byte-identical to the old script's.
4. **Play pictures from savestates** (full tier): the headless main part saves a state where each screenshot was
   (`--shot-states`; one frame later, always, so quick and full play the same frames); `tests/world/state_shots.py`
   renders them in GLideN64 afterwards (~3 s) and deletes the states.
5. **Static fps model** instead of ares at every camera: `tests/world/fps_model.mjs` reads what each camera makes
   the RSP do from the blob's own display lists the way the base draws (PVS cell lookup, sphere-frustum, lodFar /
   lodNear, G_CULLDL box tests, the test camera's wall pull-in emulated with the base's ray test): chunks, triangles
   sent / drawn (front-facing, not trivially rejected) / near-clipped, vertices, G_VTX commands, texture loads,
   DL commands. `tests/world/fps_fit.py` fits RSP ms and CPU ms as non-negative linear sums (NNLS) and
   fps = min(30, k / (max(rsp, cpu) + overhead)); `--write` stores `tests/world/fps_model.json` with the
   leave-one-place-out error. The fitted RSP weights match the A/B costs in perf.md without being told:
   4.0 us per drawn triangle, 0.6 us per vertex, 4.1 us per G_VTX, 12 us per texture load.
   ares then measures street0 + overview (the sheet's ares pictures and a running check of the model) and every
   camera whose predicted RSP or CPU ms comes within 2 errors of 31.5 ms or predicted fps < 29.5.
6. **ares boot by the game's clock** (ares_prof.py): no fixed 8 s + 4 s per START try + 3 s; it waits for
   gGlobalTimer and for the level (~20 s less per place when idle).
7. **Scheduler** (world.py): every place x step is a job in one graph (gen -> preview / shots / play parts /
   fps_mupen / fps_model -> ares -> merge -> sheet). CPU slots (default: the core count), RAM: a job starts only
   when MemAvailable minus the running jobs' expected growth (their measured peak RSS, `out/world/_jobstats.json`,
   minus their RSS now) leaves 600 MB beside its own peak; GL slots (4), ares slots (4, one port range each);
   the job with the longest chain of work behind it first (estimates from the last run). A place's sheet is
   written as soon as its jobs end. Every job runs with its own empty EEPROM directory.
8. **gen**: `--bps none` (no patch: -3.2 s, the ROM is byte-identical), the preview's top view only
   (`--top-only`) and a rasteriser without per-pixel closures (7.1 -> 3.3 s, byte-identical PNG).
9. **Tiers**: `--tier quick` = gen + lint + play + mupen fps + the model's fps on the places marked `quick` in
   places.json (11 that span dense cities, towers, slums, mountains, canyon, water, open ocean, farmland and the
   two fps-heavy ones), no shots / ares / sheets; `--tier full` = everything.

## The GPU

- What the offscreen SDL emulator renders with: SDL_VIDEODRIVER=offscreen makes an EGL context, and glvnd tries
  `10_nvidia.json` before `50_mesa.json`, so GLideN64 already ran on the **GTX 1650** ("NVIDIA GeForce GTX
  1650/PCIe/SSE2", GL 3.3 core) -- glxinfo's AMD iGPU is only GLX's default. Checked with a small SDL program
  (`SDL_VIDEODRIVER=offscreen`, print GL_RENDERER) and the plugin's mapped libraries (libnvidia-eglcore).
  `__EGL_VENDOR_LIBRARY_FILENAMES=/usr/share/glvnd/egl_vendor.d/50_mesa.json` gives "AMD Radeon Graphics
  (radeonsi, renoir)".
- Speed: the shot set takes the same time on both (7.1 s emulated part each, 756 VIs) and the PNGs are
  pixel-identical. GLideN64's cost is on the CPU (HLE vertex processing, the GL driver), ~5.5 ms per frame; the
  GPU's raster work is tiny at 640x480. PRIME offload variables change nothing (it is already NVIDIA).
- So the GPU helps nowhere measurable; what helped was not drawing at all where no picture is needed (the null
  plugin) and not copying frames back (the config). Emulation (CPU, RSP) is not GPU work.

## Gotchas

- **mupen's savestate load does not restore the CP0 Count exactly.** After `loadstate`, RDRAM differs from the saved
  state only in time values (__osBaseCounter, the profiler's timestamps, a thread's saved registers), and that
  shifts which VI a game frame lands on: the same border run loaded three times in one process ends at three
  slightly different spots (a few units). Loading twice does not help. Within one process it is deterministic, so
  the shard split is fixed (`--play-shards 6`, run i in shard i % 6) and never taken from the machine. Verdicts did
  not change in any test (Tokyo 190/190 every way).
- mupen writes savestates on a thread of its own and takes them at the next VI: whatever the script writes before
  yielding a frame is in the state (the first state shots showed Mario already teleported to the next probe).
  `shot()` yields one frame after asking; `wait_state` checks the gzip stream is complete before the first load.
- The null plugin's `ReadScreen2` must not write: the core passes its caller's buffer without its size (a memset of
  640x480 crashed in CoreDoCommand). Screenshots are skipped when headless.
- A shared EEPROM directory leaks between runs of the same ROM (the harness names save files by CRC): a star saved
  by one run makes the next boot different (gNumVblanks at the level 767 instead of 833). Every suite job gets a
  fresh empty one (`E64_SAVE_DIR`).
- ares under load: ares runs at default priority and gets ~30 % of a core when the machine is full (22-46 VI/s
  instead of 60+); its per-view settle waits game frames, so results stay valid, only slower.
- ares_prof sometimes measures a camera that never got where it was put (iowa_farm street2:
  camAt 29 000 units off, logic 70 ms -> 10 fps): fps_fit.py leaves out cameras > 300 units from where the model
  puts them; it was the forced ACT_FREEFALL, since removed.
- CHUNK_KINDS has 35 entries after the perf and signs merges; the base's skip mask is 32 bits (flags & 31): kinds
  32+ alias in `--skip` only (drawing is unaffected).

## Measurements (29 Nov 2026, master 507671f + props, 41 places, the machine otherwise idle)

The laptop: 12 threads = 6 Zen 2 cores with SMT, 18 GB (6 GB free). With every slot busy a job runs at about half
its alone speed (generate.mjs 24-30 s alone, 63 s in the full run): the suite is bound by the 6 cores.

| run | wall | notes |
|---|---|---|
| old suite, 3 jobs (the last full run before) | ~2 h | ~5 min per place |
| **new full** (`tests/world/run.sh --lean`), from nothing | **960 s (16.0 min)** | 9 243 CPU-s, 962 % CPU; 68 of 287 cameras by ares |
| new full, ares broken (merge typo) = without ares | 749 s | ares sample costs ~3.5 min of wall |
| **new quick**, 11 places, generator changed (gen included) | **160 s** | |
| **new quick**, ROMs current (play + fps model + mupen fps) | **94 s** | |

Per job kind in the full run (seconds, under full load): gen 41 x 62.8, play_border 246 x 14.8 (6 per place),
play_main 41 x 15.9, fps_ares 41 x 63.2 (street0 + overview + near-budget cameras, boot included), shots 41 x 8.7,
fps_mupen 41 x 8.3, preview 41 x 7.5, playshots 41 x 3.8. Total by kind: border runs 3 640 s, gen 2 573 s, ares
2 590 s (4 slots), play_main 651 s, shots 356 s, fps_mupen 339 s, preview 308 s.

What is left to make it faster, in order of size: the border runs (~150 runs x 120 VIs a place at ~1.2 ms a VI of
emulated N64 CPU; the check is defined that way), generation (single-threaded node, ~1 GB RSS each: RAM limits
how many run at once on this laptop; PVS and ground sampling could use worker threads, but in the suite the cores
are already full -- it would only help a single place), ares (cycle-accurate, ~1 core each, ~10 s of boot).

## Old vs new: the same verdicts? (tests/world/compare_runs.py)

Both suites on the same generator code; every probe compared (ground, roof, wall, wall kick, border run, car, star,
signs' lint, the play step's failures, the ROM's sha1) and every fps camera (under 29.5 fps; place min under 25).

- Pre-props code: old suite (6 jobs) vs the new suite's first full run: 33 places with play results on both
  sides, 5 934 checks, 3 differ; 196 fps cameras (old: ares at all 7; new: ares sample + model), 0 verdicts differ.
- Current code (master + props): old suite on 11 places (it was stopped by a session crash) vs the final new run:
  2 490 checks, 2 differ (the same Shanghai pair); 42 fps cameras, 0 verdicts differ. All ROMs byte-identical
  (`--bps none` changes nothing in the ROM).

The differences:
- **shanghai border[104]: old fail, new pass** -- a cross-run leak in the old suite: run 103 falls onto the death
  plane (a real failure, both suites report it) and the death animation only starts in run 104 (`cutscene
  0x192a` at frame 0). Run 104 now starts from the clean saved state and passes. Shanghai is 127/129, not 126/129.
- **lima kicks[0]: old kicked, new missed** -- the wall kick is timing-sensitive (world.py already counts a missed
  kick only as a warning unless none of the 6 works); the old suite ran the kicks after ~190 border runs (another
  game state: coins collected, Mario's state), the new one right after the roofs. Place verdict unchanged (5/6 is ok).

## The fps model's error

Leave-one-place-out (each place predicted by a fit that never saw it), on the suite's ares data:

| data | cameras | RSP ms RMS (max) | CPU ms RMS (max) | fps RMS (max) | < 29.5 agree | place min < 25 agree |
|---|---|---|---|---|---|---|
| perf-branch blobs (fps_model.json is fitted on these) | 156 | 1.23 (4.6) | 2.00 (7.5) | 0.25 (2.0) | 153/156 | 23/23 |
| old-suite runs on the signs/props code | 248 | 1.21 (4.0) | 2.02 (7.4) | 0.62 (6.5) | 240/248 | 28/30 |

The model alone misses a few cameras right at the budget (fps falls steeply past ~33 ms), which is why the suite
lets ares measure every camera whose prediction comes within 2 RMS of the budget; with that, the combined verdicts
matched ares-at-every-camera on all 238 cameras compared above. Refit after big changes:
`python3 tests/world/fps_fit.py --write` on a run with `--ares all`.
