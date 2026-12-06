# Earth 64 - the world suite (QA tooling)

The yardstick for "looks good anywhere on the globe" (docs/WORLD.md): every place of `tests/world/places.json`
(the WORLD.md table + the 6 regression fixtures) is built into a ROM, photographed in-game from a fixed set of
views, played (gameplay + border checks) and timed (mupen64plus + ares), and lands on one contact sheet beside
its satellite crop.

```sh
export SM64_ROM="<your Super Mario 64 (USA).z64>"
tests/world/run.sh --lean                            # the full tier: everything, ~16 min for 41 places (fetches missing scenes first)
tests/world/run.sh --tier quick                      # gen + lint + play + fps model / mupen fps on the 11 "quick" places:
                                                     #   ~1.5 min (ROMs current), ~2.7 min after a generator change
tests/world/run.sh --tier quick --all                # ... on every place
tests/world/run.sh --steps gen,shots                 # the fast look loop: ROMs + shots + sheets, no tests / fps
tests/world/run.sh --steps gen,shots tokyo_shinjuku zermatt     # some places only
tests/world/run.sh --steps gen,cars                  # car close-ups: parked types + drivable cars from 4 sides (out/world/<id>/carshots/cars_sheet.jpg)
tests/world/run.sh --steps gen,map                   # the radar + pause map in-game (out/world/<id>/mapshots/map_sheet.jpg; minimap.md)
E64_HUD=1 tests/world/run.sh ...                     # ares timing with the HUD and the radar on at every camera (E64_RADAR=0: radar off)
tests/world/run.sh --no-ares                         # fps from mupen + the model only
tests/world/run.sh --ares all                        # ares at every camera (the old way; ~1 min more per place)
tests/world/run.sh --force shots                     # redo a step although its inputs did not change
tests/world/run.sh --report-only                     # just rebuild sheets + report from what is there
tests/world/fetch.sh [--force] [ids...]              # (re)fetch scenes only
```

How it runs (details, profiles and measurements: docs/knowledge/engineering/suite-speed.md): all places x steps
are one job graph under a resource-aware scheduler (`--jobs` CPU slots, default the core count; the RAM actually
free against each job's measured peak RSS, `out/world/_jobstats.json`; `--gl-jobs` GLideN64 emulators, `--ares-jobs`
ares instances; the longest chain of work first; a place's sheet as soon as its jobs are done). The play test runs
headless (`tests/n64/emu/nullvideo.so`, a null video plugin: same game, ~2x faster) in parts side by side: one
part for ground / roofs / walls / kicks / car / star / fps, the border runs in `--play-shards` shards (default 6,
run i in shard i % 6), each run from the same state saved after the boot; `play/result.json` is the merge, in the
same format as before. ares measures street0 + overview (the sheet's pictures, the model's running check) and every
camera the static fps model (`tests/world/fps_model.mjs`, fitted by `tests/world/fps_fit.py` on ares data:
`tests/world/fps_model.json`) puts within twice its error of the frame budget; the other cameras' fps come from the
model (marked `*` on the sheet, `src: model` in status.json `fps.combined`). Last run's timing: `out/world/last_run.json`.

Outputs (all under `out/`, gitignored):

| path | what |
|---|---|
| `out/scenes/world/<id>/` | the fetched SCENE (downloads cached in `out/cache`, `EARTH64_CACHE` overrides) |
| `out/world/<id>/rom.z64, rom.blob, rom.elf` | the ROM, its level blob, the base ELF it was built with |
| `out/world/<id>/gen.log` | generator output (stats: triangles, chunks, surfaces, ramUse, imageBytes ...) |
| `out/world/<id>/preview/top.png` | the software preview from straight above (the SM64 camera can't look down) |
| `out/world/<id>/shots/*.png, shots.json` | the in-game shot set (below), fps + chunks per shot |
| `out/world/<id>/play/result.json` | tests/n64/emu/play_test.py (ground, roofs, walls, kicks, border, car, star); `part_*.json` its parts; `play/*.png` the play test's pictures (full tier, rendered from savestates by tests/world/state_shots.py) |
| `out/world/<id>/fps_mupen.log` | mupen64plus (HLE RSP) game fps at 8 views (spawn x4 + ground probes), headless |
| `out/world/<id>/cams.json, fps_model.json` | the suite's cameras and the fps model's features + prediction (RSP ms, CPU ms, fps) per camera |
| `out/world/<id>/ares_prof.json, ares/<view>.png` | ares (cycle-accurate CPU + RSP) at street0, overview and the cameras near the budget: fps, RSP ms, CPU ms per view, ares' pictures |
| `out/world/<id>/status.json` | every step's result + its cache key |
| `out/world/sheets/<id>.jpg` | the place's contact sheet |
| `out/world/index.jpg` | all places, one row each: satellite, top, two streets, overview, fps, test state |
| `out/world/report.md, report.json` | per place: build ok, generation time, sizes, tests, fps, notes |

## The shot set (tests/world/shots.py)

mupen64plus + GLideN64 (the plugin most players have; Glide64 when GLideN64 isn't built), the camera placed by the
base's test camera `gE64DebugCam` (base/src/earth64/e64_car.c; the game never sets it): `on` bit 0 = use pos/focus,
bit 1 = hide Mario, bit 2 = hide the HUD, bit 3 = pull the camera out of walls (towards Mario's head, like the
car camera). Spots come from the ROM's own collision (tests/world/views.mjs, a copy of tests/n64/look_views.mjs that
prefers typical roofs over tower tops):

- `street0..3` - Mario on a street (long open direction, walls on both sides; the spawn looking 4 ways when there
  are no streets), the camera 7.5 m behind, 3.3 m up - like the game's camera
- `up` - from the pavement at street0, looking up the facades into the sky (Mario hidden)
- `roof` - Mario on a typical roof (the highest less than 35 m above the spawn), camera behind looking at the centre
- `overview` - from the south-west, about 45 degrees down onto the centre (shows fog as the game does)
- plus `preview/top.png` (dlsim software render of the blob from straight above) and ares' view 0 / view 5 shots
  (cycle-accurate RDP) when the fps step ran.

## Performance tools

- `tests/world/ares_prof.py ROM VIEWS_JSON [OUT] [--views a,b] [--skip g,b,...|all] [--clip N]` -- per suite camera:
  game fps, RSP time of the frame's graphics task (SM64's own profiler: tasks queued -> RSP done), the game thread's
  CPU work (logic, render), chunks drawn / missing. `--skip` measures every view again with each chunk kind left out
  (gE64DebugCam.skipKinds; `all` = only Mario, objects, sky, HUD): what a kind costs. `--clip` overrides the guard
  band. Rule of thumb from it: F3DEX2 needs ~4-6 us of RSP per triangle, so a 30 fps frame holds ~5000 in all.
- `tests/world/cam_cost.mjs BLOB CAMS_JSON --table` -- what the base's culling sends to the RSP from each camera
  (triangles, vertices, texture loads, DL commands, per chunk kind); `python3 tests/world/cams.py VIEWS ROM` writes
  the camera list.

- A/B shots: `E64_SKIP=0x80000000 python3 tests/world/shots.py ...` takes the same shots with the PVS off (any
  skipKinds mask works); compare the PNGs pixel by pixel (only Mario's idle animation may differ).
- Budget: ~5000-6000 triangles in view in all (Mario and objects included) for 30 fps in ares; mupen64plus (HLE)
  is at 30 everywhere in the suite.

## Caching

Each step reruns only when its inputs changed: `gen` = the scene + `web/js/n64`, `web/js/geo`, `web/assets`,
`tools/generate.mjs` and the base snapshot (`out/world/_base`, copied from `web/base` + `out/base/earth64-base.elf`
under the build lock at the start of every run); `shots` / `play` / `fps` = the ROM + their own script. A new
`gen` drops the later steps' results. So after a change to the look code, `tests/world/run.sh --steps gen,shots`
rebuilds and re-shoots everything (~30 s of CPU per place, all cores busy). The fps step's key includes the model
(`fps_model.mjs`, `fps_model.json`): refit with `python3 tests/world/fps_fit.py --write` after a full run with
`--ares all` when the base or the display lists change a lot (it prints the model's cross-validated error).

Comparing two runs check by check (ground / roof / wall / kick / border probes, car, star, lint, fps verdicts):
`python3 tests/world/compare_runs.py OLD/out/world NEW/out/world`.

**Rebuild the base after merging master** (`base/build.sh`): the ELF must match the base patch or every probe
reads the wrong addresses.

## Rules

Heavy steps run inside `earth64.slice` (systemd-run, 3-4 GB each). ares listens on `E64_ARES_PORT` (default 9371,
+20 per parallel ares job; a port in use is skipped). Be polite to the tile servers: `fetch.sh` runs 3 fetches at a time (JOBS) and skips scenes
that exist.

## Water close-ups (tests/world/water_look.py)

`python3 tests/world/water_look.py TAG [ids]` builds each place (default: the places marked `water` in places.json + Hamburg,
Bergen, Zermatt, Hallstatt, Kyoto), shoots the water spots of `tests/world/water_spots.mjs` (over the water, the bank, the
quay, Mario swimming, under the surface, the streams, waterfalls, from above; computed once per place into
`out/look/water/spots/<id>.json`, so two tags show the same views) and writes `out/look/water/TAG/<id>/water_sheet.jpg`
+ `out/look/water/TAG.jpg` (a row per place). `--sheet-only` remakes the overview from existing shots.
The play test's check 8 (swim out of deep water) runs in `--part main` and alone with `--part swim`.
