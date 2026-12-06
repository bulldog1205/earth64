# Water: rivers, canals, streams, their beds and banks

What the generator does with water, how it looks per place, what it costs in ares, and the traps found on the way.
Code: `web/js/n64/water.js` (surfaces, colours, textures, bed tint), `rivers.js` (OSM waterway lines -> streams and
channels), `prep.js` (lake beds, the stream carve, town water), `quays.js` (walls, steps, furniture), `boats.js`,
`ground.js` (bed / bank materials), `web/js/geo/features.js` `buildWaterways` (the lines), base
`e64_level.c update_scrolls` (moving textures). Look tooling: `tests/world/water_spots.mjs`, `water_shots.py`,
`water_look.py` (sheets in `out/look/water/`).

## Data (B -> C)

- `scene.water`: water areas (natural=water, riverbank, docks, basins), as before.
- `scene.waterways` (new): OSM `waterway=river|stream|canal|ditch|drain|brook` lines, **drawn downstream**, clipped to the
  rectangle, `{ id, points, kind, width (m: the width tag, else river 9, canal 6, stream 2.2, brook 1.6, ditch 1.2,
  drain 1.4), name?, intermittent? }`. Culverts (tunnel) are left out. Vector tiles have them (`waterway` layer, no width);
  the small Overpass query that runs beside the tiles (single trees) now also asks for them and wins when it answers
  (width tags).
- `scene.waterPoints` (new): `waterway=waterfall|weir|dam|lock_gate|rapids` and `natural=waterfall` nodes.
- Old scenes: `node tools/add_waterways.mjs DIR...` adds both to an existing scene.json without touching anything else
  (the suite's scenes keep their look). Run it over `out/scenes/world/*` and the fixtures after merging.

## How a water becomes a level part

1. **Mapped areas** (prep.js lakes): level from the DEM (lowered under its shore / roads), bed dug down to 650 units
   (0.55 slope from the shore). New: a big river / canal / lake filling the level is **no longer "sea"** (the sea path
   is only for ocean / sea / bay / lagoon kinds): Paris' Seine, Bangkok's Chao Phraya and the Amazon at Leticia were
   drawn with the sea's turquoise before.
2. **Waterway lines** (rivers.js): resampled every 1-1.5 m, cut where they cross mapped water, buildings, non-bridge
   roads (unmapped culverts: the road stays whole) or the level edge. Per run: the ground profile (flipped when drawn
   uphill), the surface = running minimum of (ground - freeboard), smoothed, never rising downstream.
   - level (drop < 0.35 m), >= 3.5 m wide, canal / river / drain -> a **channel**: a polygon round the line joins the
     water areas (quays, water box, swimming, ground bed texture);
   - everything else -> a **stream**: a flat bed (55 % of the width) `depth` under the surface (stream 0.42 m, ditch
     0.28 m ...), banks at 0.7 rise/run (35 deg: Mario walks out anywhere), the ground lowered to that (P.height = min);
     a ribbon surface following the slope; where it drops > 0.55 per unit run: a **fall** (fast streaks, foam).
   Streams get no water box (SM64's boxes are flat: a box over a sloped stream would have Mario swimming in the air
   downstream); they are shallow, Mario wades.
3. **Town water** (prep.js `L.town`): canals, basins, harbours, docks, rivers, and any water less than 30 m from shore to
   middle (the tiles tag Amsterdam's grachten as "lake") in a place with > 25 buildings. Its shore gets **quay walls all
   along** (not only where the ground is paved) and the ground behind is lifted to >= 1.1 m over the water within 12 m
   (the DEM smooths canal banks down to the water line: walls were 15-20 units high in Amsterdam).

## Look

### The surface

- **Two ripple layers from one texture**: an I8 64 x 64 texture is loaded once; tile 0 uses it as is, tile 1 the same
  TMEM at twice the size (shift 1). 2-cycle combiner (fog needs 2-cycle anyway):
  cycle 1 = lerp(TEXEL0, TEXEL1, PRIM_LOD_FRAC = 128); cycle 2 = SHADE + (COMBINED - ENV) * PRIMITIVE, alpha = PRIM.
  The vertex colour is the water's colour; the ripples brighten / darken it around ENV grey 128, tinted by the PRIM
  colour = the sky's horizon colour x strength (the reflection). Shade alpha can't carry transparency: F3DEX2's fog
  writes the fog factor into it.
- **Ridged ripples**: the texture is 1 - |2t - 1| of a sum of integer-frequency (tileable) sines, cubed: thin bright
  lines on darker water. A plain sum (pow-sharpened) read as blotches / cobbles in every shot; the ridged one reads as
  wavelets. `wr_calm`: wavelets across a wind direction; `wr_flow`: long streaks along t (the current).
- **Moving textures** (base, header v3 `scrolls` at 0x84 / count 0x88, `struct E64Scroll`): the RAM part holds one small
  display list per scroll slot (gsDPSetTileSize for tile 0 and tile 1 + end); water DLs call it after their texture
  load. Every frame the base writes the first word of each SetTileSize (one aligned 32-bit store, so the RDP never sees
  half an update; the lower-right corner does not matter for a wrapping tile). Speeds in 1/256 texel per frame per
  slot: still (lakes: two directions), canal (slow), river, stream (fast), fall (very fast). The texture's t axis is
  turned downstream per water (the waterway lines inside it, length-weighted; else the long axis), so one "t" slot
  serves every direction. Texture coordinates are reduced by whole multiples of 256 texels per chunk (s10.5 range;
  256 is a period of both tiles) -- seamless across chunks.
- **Colour by character** (`waterCharacter`): murky (north-European town canals, harbours), olive (town rivers),
  muddy (tropical rivers, or strongly brown photo water: Amazon, Chao Phraya), glacial (milky turquoise: alpine rivers),
  alpine (clear lakes), jade (desert / canyon rivers), lake, stream, brownstream. The photo leans the colour (its hue,
  not its glare: brightness clamped to the character's). A brown photo means mud only in warm climates or when strongly
  brown: Hamburg's canals photograph brownish and came out as Amazon mud first.
- **Depth gradient**: shallow colour at the shore -> deep colour over ~60 % of the half width (2.5-14 m), a light rim
  right at natural shores; town water (quay walls, dredged) has almost no shallows (a lighter band against a wall
  looked like a patch). Slow large patches (the sky reflected unevenly). The sea keeps its own colourer (surf etc.).
- **Mesh**: a quadtree per 2400-unit chunk: open water in big quads, cells down to ~3-5 m only where the colour
  changes, the outline's triangles clipped only into cells the shore crosses. (Clipping every triangle of the polygon's
  triangulation into a grid made thousands of slivers: 12000 triangles for Hamburg's canals before the quadtree.)
- **Apron**: where water runs into the level's edge it continues 60 m outwards (Mario can't get there: border walls),
  overlapping the edge by 3 units (a seam line showed with abutting vertices) -- rivers ended in a cliff of sky before.
- **Far version** (`wf_`, beyond 30 x 256): untextured (no texture load), the chunk's shore cells at half the chunk size.
- **Under water**: the ground's vertex colour (ground tiles, near tiles) is dimmed by exp(-0.32 depth_m) (at least
  0.42) and tinted towards the water's deep colour (`bedShade`).

### Streams

Ribbon of two vertices per kept sample (every 3rd on calm stretches, all near falls and bends), half width = the
water's edge on the banks + 0.35 m (so it runs into the bank: the terrain mesh is decimated, an exact width floated).
t along the stream (wrapped by 256 per quad), the `stream` slot; falls use the `fall` material (streaks stretched,
brighter, more opaque) and the foam colour for ~5 samples below. Bed texels: gravel (cool climates) / mud, a band of
gravel / earth on the natural banks (ground.js). Far version: every 3rd quad, untextured.

### Banks and quays

- Natural shores of rivers and lakes: a 1.3 m band of wet earth (temperate), pebbles (alpine / boreal), sand (dry
  climates), soil (warm) on natural ground at the waterline.
- Quays (quays.js): masonry texture by country (`quayStyle`): brick in the Low Countries / northern Germany / Britain
  / Nordic, dressed limestone elsewhere in Europe, granite elsewhere; vertex colours carry the light and a wet band +
  dark algae foot; a lighter coping stone (6 units proud, overhanging, 1.5 m deep so it covers the mesh's slope behind
  the wall); steps every 28 m (lowest under water); harbour furniture in `qd_` chunks (lodFar 14, ~36 m): bollards
  every 20 m (collision boxes), an iron ring under each, a flat iron ladder every ~30 m.
- Boats (boats.js): moored along the quays every ~24 m where the hull fits in > 0.9 m of water clear of bridges:
  houseboats / cruisers in the Netherlands, barges / cruisers in the rest of Europe, long-tails in South-East Asia,
  launches elsewhere; ~30 triangles, deck and roof are floors (Mario can climb aboard from the water).

## Gameplay

- Water boxes: up to 40 (the base reads 40; was 20); the stock loader's `gEnvironmentLevels[20]` overruns with more
  than 20 in the collision's COL_WATER_BOX list (crash in `find_water_level` at boot), so the collision copy holds the
  first 20 and the base takes all from the header.
- `play_test.py` check 8 (`--part swim` alone): probes.mjs picks a deep spot (bed >= 250 under the surface) in each of
  the 3 biggest boxes and the nearest way out (a walkable floor from the water line up to 230 above it); Mario is
  dropped in, must swim (submerged action group), never sink below the bed, and stand on dry ground near the exit
  within 20 s. Swimming steers by turning / pitching, not by the camera: the test faces him at the exit, holds the
  stick back (pitch up: he stays at the surface; A with the stick back at the surface = SM64's water jump onto a ledge)
  and strokes with A every 8 frames. (Stick sign: the harness's -80 is "back"; +80 dived him under.)

## Cost (ares, Hamburg Speicherstadt, RSP ms; kind skips `--skip w,q,qd`)

Kinds 30+ alias kinds 0-4 in the test camera's skip mask (`wf` = 34 skips `h`, `qf` = 35 skips `gs`, `qd` = 39 skips
`gb`): only kinds below 30 measure themselves cleanly; `w` and `q` do. The skip runs are noisy by +-0.5 ms.

| view (Hamburg) | before: RSP (w / q) | after: RSP (w / q+qd) |
|---|---|---|
| street0 | 23.2 (0.36 / 1.34) | 23.8 (0.4 / 2.2) |
| street1 | 10.3 (0.0 / 0.83) | 11.2 (0.5 / 1.2) |
| street2 | 9.7 (0.38 / 0.86) | 10.7 (0.2 / 2.2) |
| street3 | 20.8 (0.17 / 1.07) | 21.4 (0.7 / 1.6) |
| roof | 24.5 (0.3 / 0.31) | 25.0 (0.2 / 1.8) |
| overview | 15.7 (-0.06 / -0.19) | 15.8 (0.5 / -0.6) |

The water surface itself stays under ~1 ms everywhere (two-layer combiner, one load per chunk, quadtree mesh); what
grew is the quays (walls along all town water, masonry texture, furniture): the worst views of the round are
Amsterdam street1 and Paris street1 at 27.5 ms RSP (quays ~5 ms there), still 30 fps. Measured first and cut on the way:
textured walls with 3 colour bands per 3 m piece + 3D ladders (27800 quay triangles in Hamburg, street0 27.2 ms) ->
6-8 m pieces, wet band and algae in one quad, flat ladders, one-quad rings, furniture and boats in near-only `qd_`
chunks (lodFar 10 / 14), steps on high walls every other time (8500 triangles, 23.8 ms).
A wrong hypothesis: "the far water should be opaque" -- the RDP's fill is not modelled in ares and translucency costs
the RSP nothing extra; the far water's saving is the texture load (untextured `wf_`).

Generation time: about the same as before (Hamburg 25 s -> 25 s; the quadtree is cheaper than clipping every
triangle into a grid; streams add ~1-2 s in Lauterbrunnen). Places whose blob RAM part got too big first (Amsterdam:
quays + boats collision) are retried with fewer resident textures (index.js), +15 s.

## Gotchas found on the way

- The quay lift (level.js liftQuays) is a bilinear raster: it bled ~1 m into the water and raised the bed in front of
  the walls (teal wedges sticking out of the Seine); the lift is now never applied inside a water outline.
- The terrain mesh's smallest cell (~1.6 m at 300 m levels) spans the step from the land down to the bed: a wall only
  0.7 m out in the water showed the mesh's slope in front of it. Walls now stand a mesh cell out (`wallOff`).
- "Is it the sea?" used "covers > 25 % of the level": the Seine at Pont Neuf, the Chao Phraya, the Amazon at Leticia
  and an Amsterdam canal ring polygon all got the sea's surf and turquoise. Only ocean / sea / bay / lagoon kinds, or a
  big area of no known water kind, are sea now.
- The OSM vector tiles call Amsterdam's grachten `lake`: town water is decided by width (< 30 m shore to middle) too.
- A brown photo is no proof of mud (Hamburg's canals photograph brown): mud only in warm climates or strongly brown;
  and tropical lowland rivers are mud whatever the photo's sun glare says.
- Material keys are cached by name in level.js (`mat(key)`): a character / flow class goes into the key.
- dlsim (software preview, validation) reads I8 now; its combineKind sees the water combiner as `shadePrim` (fine for
  the top view).

## Per-place looks (out/look/water/after.jpg)

| place | character / flow | banks |
|---|---|---|
| Hamburg Speicherstadt | murky canals, olive river, canal drift | brick quays, ladders, bollards, barges |
| Amsterdam Herengracht | murky canals (river flow from the lines) | brick quays all along, steps, houseboats / cruisers |
| Paris Pont Neuf | olive Seine, river flow | limestone quays 4-6 m high, ladders, steps |
| Bangkok Chao Phraya | muddy, river flow | granite quays, long-tail boats |
| Leticia | muddy Amazon | natural banks (soil band), rainforest |
| Grand Canyon Phantom Ranch | jade Colorado, Bright Angel Creek as a stream | sand banks |
| Zermatt | glacial Vispa | granite-style stone quays with steps (no boats: alpine) |
| Lauterbrunnen | glacial streams with falls (Staubbach's brook) | gravel / earth channels |
| Hallstatt | alpine lake, clear | village quays, natural shore |
| Kyoto Gion | clear streams (Shirakawa) | carved channels |

## Sources

- SM64 decomp: `surface_load.c` load_environmental_regions (20 levels), `mario_actions_submerged.c` check_water_jump
  (A at the surface with stickY < -60), F3DEX2 fog in shade alpha (gbi.h G_FOG).
- OpenMapTiles schema, `waterway` layer (class, brunnel, intermittent): https://openmaptiles.org/schema/#waterway
- OSM wiki: Key:waterway (lines drawn in the flow direction), Tag:waterway=weir / waterfall, Key:width.
- Water colours: Amazon "white water" (sediment-laden, cafe-au-lait) vs black water; glacial rock flour (milky
  turquoise); Colorado below Glen Canyon Dam runs clear and green.
