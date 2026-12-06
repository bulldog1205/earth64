# The radar (minimap) and the pause screen's big map

Code: `web/js/n64/minimap.js` (the map painted at generation time), `base/src/earth64/e64_map.c` (the radar every frame,
the pause map), hooks in `base/patches/src__game__hud.c.patch` (`e64_map_hud()` after the car's HUD) and
`src__game__ingame_menu.c.patch` (the pause screen), the page-cache loan in `e64_level.c` (`e64_cache_borrow`). Tools:
`tools/mapimage.mjs` (the map of a scene as PNGs, no level build: ~5 s, for the look loop), `tests/world/map_shots.py`
(in-game shots, mupen GLideN64 / Glide64; the world suite's optional step `map`), `tests/world/ares_map.py` (ares
pictures + costs), `tests/base/test_map.py` (emulator test).

## What the player gets

- **Radar**, bottom left (centre 65,185, 84 x 64 px inside a 3 px frame, corners rounded): the map turns with the camera
  (the camera's view is up, like GTA) or stays north up (R on the pause map toggles it); Mario a white arrow in the
  middle pointing where he (or his car) faces; an "N" badge on the frame where north is; blips: power stars (gold,
  collected ones grey; a pointer past the star when it is beyond the range, clamped to the edge along its true direction;
  a small up / down chevron when it is > 450 units above / below Mario), red coins, the drivable cars near by, the
  marker. The range is 4600 units half-width standing, easing out to 9800 at car speed (Mario's speed over ~0.5 s).
- **Pause map**: START opens it (instead of the old panel): full screen, header with the map's name and "★ n of m"
  (collected / stars in the map), footer with the controls, a legend, a scale bar (a round length in m / km), a compass, a
  cursor in the middle. Stick pans, C up / C down zoom (whole map x1, x2, x4, x8; it opens at x2 on Mario), A places a
  marker at the cursor (A on it removes it), B back to Mario, R radar mode, **Z the game's own pause panel** (CONTINUE /
  EXIT COURSE / camera, over the dimmed map; Z back), START back to the game. The marker shows on the radar and clears
  (with a chime) when Mario gets within 350 units. Street names (the biggest named streets, local script, text.js) from x2.

## The map image (minimap.js)

Painted from the scene and ground.js's material raster (`model.ground`, `model.scene` -- level.js exposes both), never the
photo: a dark slate theme (the blips and the light roads pop, it reads over the bright 3D world).
- ground: a class per texel (the most common material of its 4x4 / 3x3 samples), specks below ~6 of 25 texels taken by
  their neighbours (5 x 5 majority), class colours bilinear between texel centres -- calm areas, no photo noise. In towns
  (`region.urban`) dirt / scrub / rock / field patches become plain ground (they are leftovers between buildings).
- hill shading from the scene's own heights (`scene.ground.heights`, not `P.height`: that one has the lake beds dug in and
  shaded a ring round every pond), light from the north-west, only where the slope is > 6 % (DEM bumps in a flat city
  are noise), x0.7..1.18.
- water: deep blue, a lighter band within ~2 texels of the shore and a bright shore line (chamfer distance at the
  supersampled resolution).
- trees (`G.trees`) as soft dark dots; roads as ribbons: all casings first, then all fills (junctions merge), bridges
  after with a drop shadow; class colours and minimum widths in texels (motorway amber 3.0, primary cream 2.7, secondary
  2.4, tertiary 2.1, residential 1.8, service 1.3, pedestrian 1.5 with a thin casing, paths a dashed light line <= 1.1);
  railways (if any) a light line on a dark one.
- buildings: a drop shadow to the south-east (offset grows with the height), the block lighter when taller (worship
  buildings warm), a dark 0.3-texel edge; the level's border a thin light line; outside it a void colour.
- painted supersampled (level 0 at 4x4, level 1 at 3x3) and box-filtered; one palette for both levels: RGB555 histogram ->
  median cut to 256 + 3 k-means passes (a 300 m place has 180-400 distinct RGB555 colours).

Formats (FORMAT_NOTES M1): CI8 tiles of 32 x 32 texels, 31 new texels per tile (the shared edge texel means bilinear
filtering never sees a seam, the tiles clamp), 1 KB each. Level 0: the longer side in 8 tiles (248 texels: 1.21 m per
texel on a 300 m place, 121 units at 1:1 scale) in the RAM part, <= 64 KB + the 512-byte TLUT; level 1: twice the
texels, <= 256 KB, in the ROM. Labels: IA8 strips (white letters on a dark halo, 12 px em), <= 18, the most important
roads first (class, then length), anchored at the middle of the longest stretch. Generation: ~0.6-1 s per place.

## The radar (e64_map.c)

- Drawn in the HUD's orthographic view with a 1/4 scale in the modelview: vertices in quarter pixels (the RDP's own
  precision), so the turning map never jitters. Textured quads (one per tile, CI8 + TLUT, bilinear, `G_CC_DECALRGB`,
  `G_RM_OPA_SURF`), cut to the radar's rectangle by **the RDP scissor** (`gDPSetScissor`, restored to SM64's after);
  the frame drawn over it is what rounds the corners (its inner rounded rectangle covers the scissor's square corners: the
  frame must be at least 0.414 x the corner radius wide).
- The fixed parts (soft shadow, void, inner darkening, frame, its light outer line) are recorded once into static display
  lists (b_flush writes into static vertex arrays while recording; `osWritebackDCache` after).
- Blips are texture rectangles from one 64 x 16 RGBA32 icon atlas painted once in C (4x4 supersampled vector shapes),
  one texture load for all, whole-pixel positions: crisp in every emulator. The arrow (it turns) is 2 triangles + outline.
- Objects are scanned every 4th frame from `gObjectPool` (bhvStar / bhvStarSpawnCoordinates (a transparent-star model =
  collected), bhvHiddenRedCoinStar counts towards the total, bhvRedCoin, bhvE64Car minus the one Mario drives).
- `gE64Map` (e64.h) is the state the tests read: radar frames, mode, range, the first star's blip on screen, the pause page,
  view, zoom, the marker, `hudTicks` / `pauseTicks` (CPU time, osGetCount), `hidden` (bit 0 off; bits 1.. leave parts out
  for cost attribution), `testPress` / `testStick` (ares has no pad over GDB: buttons pressed through the game's own
  controllers; the game never sets them).

## The pause map

- `ingame_menu.c` `render_pause_screen`: OPENING calls `e64_pause_open()`; the COURSE state calls `e64_pause_map()`
  first: `E64_PAUSE_MAP` = only the map (break), `E64_PAUSE_MENU` = the vanilla panel drawn over it (the vanilla
  `shade_screen()` dims the map), `E64_PAUSE_RESUME` = START. The vanilla close path calls `e64_pause_close()`.
- While paused the world's chunks are not drawn (`e64_geo_chunks` returns nothing: the map covers the screen); after 5
  frames nothing in flight reads the page cache, so level 1 + the labels are DMA'd (one `dma_read`, ~256 KB) into the top
  of the cache: `e64_cache_borrow` drains the stream thread, drops the pages in that range and shrinks the cache;
  `e64_cache_return` on unpause (and the level's (re)load resets it). Zoomed in (> 1.25 px per level-0 texel) the big map
  draws level 1. Tiles are clipped to the screen on the CPU (axis-aligned: s / t adjusted), labels are 1:1 texrects
  (point sampled), greedy without overlaps.
- Text is SM64's menu font (`print_generic_string`), with the dialog charset's own symbols: ★ 0xFA, [A] 0x54, [B] 0x55,
  [C] 0x56, [Z] 0x57, [R] 0x58, ▲ 0x50, ▼ 0x51 (the slash 0xD0 draws nothing in the US font: "0 of 2").

## Costs (ares, Tokyo, the spawn's street view, measured 2026-11-30)

| | RSP ms | CPU ms (game thread) |
|---|---|---|
| radar off | 24.2 | 25.1 |
| radar on | 25.4 (+1.2) | 26.0 (+0.8; `hudTicks` 0.83 ms: tiles 0.42, the rest blips / arrow / scan) |
| pause map (x2, level 1) | 15.2 | 21.2 (`pauseTicks` ~8-10 ms: no world drawn) |

World suite (full tier, `E64_HUD=1`: tests/world/ares_prof.py keeps the HUD and the radar on at every camera; `E64_RADAR=0`
turns the radar off for A/B): Tokyo, Paris Opéra, Manhattan, Amsterdam, Zermatt, Mumbai, Rio Rocinha, Iowa -- all 7 cameras
30.0 fps in ares (min 29.9), mupen 30/30. Before the rounded rectangle the round CPU-clipped radar dropped Tokyo's street1,
roof and overview to 20 fps (CPU 35-37 ms).

After merging sky v2 + water (2026-11-30): the same 8 places 29.1-30.5 fps per camera in ares (sub-30 readings are the
measurement under load: RSP <= 29.5, CPU <= 31 ms); Manhattan A/B (radar on / off): street2 RSP 29.2 / 28.5, CPU 27.8 /
27.0; overview RSP 25.4 / 24.4, CPU 30.6 / 29.8 (29.9 / 30.1 fps). One Tokyo play_test part segfaulted (mupen, rc -11)
once; the rerun passed.

RAM: the RAM part +~66 KB (struct + TLUT + level 0), static: atlas 4 KB, frame display lists ~6 KB, code ~14 KB. While
paused the page cache lends ~256-300 KB. ROM: + ~260-300 KB per level (level 1 + labels).

## Gotchas met

- **A round radar clipped on the CPU was too slow in ares**: Sutherland-Hodgman of each edge tile against a 48-gon cost
  ~11 ms (!) a frame at first (libm sqrtf per plane, `%` in the loop), 0.7 ms after a 20-gon with precomputed normals and
  only the planes near each outside corner -- still ~1.5 ms in all with the vertex-drawn rings and blips. The VR4300 in
  ares is slow at float-heavy C: per-frame float work must be tiny. The rounded rectangle + scissor + static frame +
  icon texrects brought the radar to ~0.8 ms.
- `disc()` once wrote 49 vertices into the 32-vertex batch: the game hung in GLideN64 on the first map frame (memory
  overwritten). Every primitive must fit a batch (fans of <= 24 segments).
- Bright palette in the radar looked like an IA16 TLUT at first: it was just Tokyo's skyscrapers (light = tall).
- Python: `x & 0x1FF == 0x178` is `x & (0x1FF == 0x178)`; `e64lib.play_mode` reads `sCurrPlayMode` (an s16) as a u8:
  always 0 (use `h.s16("sCurrPlayMode")`: 2 = paused).
- The menus' scissor starts at y 8 (BORDER_HEIGHT), and TVs crop more: the big map's words sit inside the title-safe area (x 20 .. 300, y 20 .. 216; header band to y 36, footer from y 200).
- The test blob (make_test_blob.py) is version 3 now (24-byte chunks, the 0x100 header) so the base tests have a map.

## Emulators

GLideN64, Glide64mk2 (mupen64plus) and ares all draw the radar and the pause map the same (out/look/minimap/: tokyo_gliden64,
tokyo_glide64, tokyo_ares). Nothing relies on framebuffer reads, depth tricks, LOD or unusual combiners: CI8 + TLUT
bilinear triangles, RGBA32 / IA8 texrects at 1:1, shaded XLU triangles and the scissor.
