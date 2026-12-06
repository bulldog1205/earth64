# The sky (sky v2, 2026-11-30)

Code: `web/js/n64/sky.js` (atmosphere, sun, clouds, tone, ROM tiles), `web/js/n64/skyland.js` (what lies beyond the
level's edge), `web/js/geo/horizon.js` (the world around the area, fetched with the scene), base
`base/patches/src__game__skybox.c.patch` (`e64_sky2_display_list`). Format: docs/FORMAT_NOTES.md G3 / G3b.
Look loop: `node tests/n64/sky_debug.mjs SCENE OUT.png --views` (one place, as the ROM stores it + 4 camera views),
`node tests/n64/sky_sheet.mjs DIR SCENES... --views` + `python3 tests/n64/sky_montage.py DIR SHEET.jpg`, in-game:
`python3 tests/world/sky_sheet.py out/world SHEET.jpg ids...`. Sheets of this round: `out/look/sky/` (before.jpg,
after.jpg, panoramas.jpg, climates.jpg).

## What it was

The library's `clear_day` image (painted cylinder, +70 .. -5 degrees, the top row stretched to the zenith: "looking
up" was a flat blue field), a painted far-city strip, drawn by SM64's own skybox code: 3 x 3 tiles of 32 x 32 RGBA16,
each a textured quad through the RSP (vertices, a matrix, clipping of screen-sized triangles), and the panorama moving
at a fixed 90 degrees per screen whatever the camera's field of view (SM64 uses 45): the painted horizon slid against
the world's horizon when the camera pitched. Each tile's 32 texels were stretched edge to edge, so neighbouring
tiles did not share an edge texel (a one-texel step at every seam).

## How it works now

**Panorama**: 512 x 256, x = compass (0.70 degrees), rows of 0.9375 degrees, row 128 the horizon, rows above row 32
are the sky behind the zenith (the same sky half way round; looking up past the zenith stays continuous).

**Sun**: light.js's azimuth / elevation (the baked scene light) -- the sky always agrees with the shadows.

**Atmosphere** (single scattering): Rayleigh (beta 5.8 / 13.5 / 33.1e-6 per m, scale height 8 km) + Mie (2e-5 x
turbidity / 2, 1.2 km, Henyey-Greenstein g 0.8), air mass by Kasten-Young, the sunlight reddened by its own air mass,
a small multiple-scattering term (the bright horizon band, a sky never black). A grade on the dome only (x 0.80 /
0.96 / 1.22, saturation 1.3: the N64 palette likes a vivid blue). Elevation-only terms are cached per row.
Exposure: the horizon away from the sun at ~0.8 (ACES-like filmic curve + sRGB, as a table), capped so a high sun
never washes the zenith out.

**Clouds** (per climate, `STYLES` in sky.js; coverage, scale, wind vary per place by a seed from lat / lon):
- *Low layer* = a height field ray-marched through its slab (earth curvature included, so far clouds converge on the
  horizon by themselves): the body (3 low octaves) sets the height, the fine billow octaves only the ragged edge.
  Cumulus: dome tops, flat bases at one height (bases line up and fall towards the horizon); towering cells in the
  humid tropics (`tower`); stratocumulus decks (flatter, greyer, wider) up north. Shading: Lambert on the height
  field's normal + 4 shadow samples towards the sun; bases lit by light through thin cloud (exp(-thickness)),
  mottled by the fine octaves, darker under thick middles; a silver lining (HG 0.8) at thin edges near the sun;
  aerial perspective (visibility per climate) towards the sky behind. Steps max(130 m, 2.8 % of t) + 4 bisections.
- *Altocumulus* (4.2 km): small puffs in patches, *cirrus* (9 km): warped streaks, both as planes.
- Octaves smaller than ~2 footprints of a texel fade to their mean (no aliasing far away); the coverage -> threshold
  map is measured once from the noise's own distribution.

**Beyond the edge** (skyland.js), per compass column, ring by ring outwards from the level's edge: the real terrain
(horizon.js polar raster) seen from 18 m above the centre with the earth's curvature and refraction (k 0.13); each ring
that rises above the ones before it is a visible span, coloured by the satellite photo (albedo x 1.45, a little more
saturated) lit by the sun on the raster's slope, or the sea (the sky reflected at the grazing angle with Fresnel, the
sun's glitter path under it) where the photo shows water low and flat; a far city where the photo looks like town in
an urban scene: buildings of the scene's own height mix (footprint-weighted; a landmark taller than 1.3 x the 85th
percentile is not repeated round the horizon, except in tower cities), seen corner-on with two lit faces. Then
aerial perspective (distance, per channel) and **the low haze**: the level's own fog colour, strongest along the
horizon (where the fogged far edge of the level meets the sky) and fading within ~2.4 degrees above it --
`F = (1 - exp(-d / layerVis)) * exp(-(el + 0.4) / 2.4)` -- so the edge melts into the fog and hills and mountains rise
out of the haze (a distance-only haze either left the city band too sharp next to the fogged level or drowned
Zermatt's valley walls). Below the lowest span: the photo's ground laid flat in perspective, blurred round the compass,
70 % fog (it only shows past the edge from high up, next to the level's own fogged ground).

**Without horizon data** (offline, old scenes): `syntheticHorizon` invents a raster from the scene + climate (sea where
the level ends in water, ridges by relief / climate) and the same renderer draws it.

**ROM tiles**: 8 x 8 tiles of 64 x 32 CI8 (45 x 30 degrees each) with ONE 256-colour TLUT for the whole sky (median cut
+ 4 Lloyd steps over the 15-bit colours in use, weighted G 4 : B 3 : R 2). Texel i of a tile lies at
c * 45 + i * 45 / 63 degrees: the last texel of a tile and the first of the next are the same direction, so bilinear
filtering joins the tiles without a seam. Ordered dither (8 x 8 Bayer, on the global texel lattice so shared edges get
the same value) with a small amplitude (3 / 255): the RDP filters between texels at full precision, so 5-bit steps
are smooth ramps on screen; the old +-4 dither showed as a grid once a texel was 3-4 pixels wide. 64 KB + 512 B in RAM
(the old sky: ~40 x 2 KB RGBA16 tiles). Identical tiles are stored once.

**Base renderer** (skybox.c): screen-aligned texture rectangles, no vertices, no matrix, no clipping -- the RSP only
passes them on. Horizontal: `f cos(pitch)` pixels per radian (f = 120 / tan(fov / 2), the camera's real fov), vertical:
each 30-degree tile row in 3 strips whose edges go through `tan(elevation - pitch)`, so the horizon is exactly where
the world's horizon is. 1-cycle, OPA_SURF (no z), DECALRGB, TLUT RGBA16, bilinear, persp off (restored after).
Clipped to the screen in software (texture rectangles take no negative corners).

## Costs (ares, `tests/world/ares_prof.py`, same base, sky vs `--no-sky`)

| | old sky (SM64 quads) | sky v2 (texrects) |
|---|---|---|
| RSP per frame | +0.28 .. 0.76 ms (Hamburg: street0 0.40, up 0.42, roof 0.76, overview 0.53) | +0.02 .. 0.25 ms (Hamburg street0 0.03, street1 0.02, up 0.04, overview 0.24; Zermatt -0.06 .. 0.23) |
| CPU (render) | +0.3 .. 0.6 ms | +0.3 .. 0.9 ms (overviews; within noise of the old) |
| RAM | ~80 KB (RGBA16, deduped) | 66 KB (64 x 2 KB CI8 + TLUT) |
| RDP | 3 x 3 quads, 9 x 2 KB loads | 6-12 rects (+ 3 strips each), 6-12 x 2 KB loads + 1 TLUT (fill not modelled by ares) |

Generation (Node, one place, cold JIT): 160-350 ms (noise 8, atmosphere 5, land 30-60, clouds 100-180, paint 10,
tiles 35); the clouds dominate (`S.timing`, printed by sky_debug). Speed-ups that mattered: octave early-out when the
footprint kills it (fbm), a two-octave bound before the third in the cloud field, every other column above 35
degrees (a column there is only 0.7 x cos(el) degrees wide), per-row atmosphere terms, a tone table, no per-pixel
allocations in the cloud loop (-30 % in V8). The horizon fetch: 0.4-3 s per place (~25 terrain + ~20 photo tiles).

## Fog

`model.view.fogNear` moved from 30 % to 45 % of the view distance (fogFar unchanged at 84 %, so the base's fog cull
culls the same chunks): roof and overview views had most of the level at >60 % fog (the factor rises like 1/d right
after fogNear), washed out to a pale band. The fog colour = the computed horizon away from the sun (sky.js `fog`).

## Each climate

- temperate (Paris, Hamburg, Tokyo, Iowa, Sydney): turbidity 2.3, fair-weather cumulus ~27 %, base 1.1 km, some
  altocumulus and cirrus; deep blue overhead.
- mediterranean (Cape Town): clear, few small cumulus at 1.5 km, more cirrus, saturated blue.
- savanna (Hong Kong, Rio): hazier (2.4), cumulus 25 % with towering cells, bases 1.2 km.
- rainforest (Leticia, open ocean): humid haze (vis 26 km), cumulus 32 % from 800 m, towering congestus.
- desert (Dubai, Siwa): dusty Mie (warm tint), almost no cumulus (1.5 %), cirrus streaks, pale horizon.
- steppe: drier cumulus, long visibility.
- boreal / tundra (Reykjavik, Longyearbyen): low sun (light.js), stratocumulus decks 48-55 % at 700-850 m, crisp air.
- alpine / ice (Zermatt): turbidity 1.6, vis 85 km, deep blue, cumulus building over the ridges.

## Gotchas

- Horizontal positions on the plane are `dir.xz * t` (dir already carries cos(el)); dividing by cos(el) blew clouds
  up into radial streaks near the zenith.
- AWS terrain tiles carry glitches over water at high latitudes (a 400 m "hill" in Reykjavik's harbour): a
  water-coloured cell far above the water just before it along the ray takes that water's level.
- Ocean bathymetry: a centre on the sea has the sea floor as its "base" (open ocean: -4307 m); the eye sits at 0.
- Water by photo colour alone takes Tokyo's blue-grey roofs for sea: it also has to lie low (< 3 m or below the
  centre) and flat along the ray.
- A huge landmark of the level (Reykjavik's church) repeated round the horizon reads as a skyscraper city: heights above
  1.3 x the 85th percentile are rare in the far city.
- `sFOVState` is not in camera.h: skybox.c declares it extern itself.

## Sources

- Hoffman & Preetham, "Rendering outdoor light scattering in real time" (GDC 2002) -- the single-scattering model.
- Kasten & Young (1989), air mass formula; Henyey & Greenstein (1941) phase function.
- Nishita et al. (1993) for the Rayleigh / Mie split; Schneider & Vos, "The real-time volumetric cloudscapes of
  Horizon Zero Dawn" (SIGGRAPH 2015) for height-dependent cloud shapes and the silver lining.
- AWS Terrain Tiles (terrarium encoding: (R * 256 + G + B / 256) - 32768 m).
- Nintendo 64 RDP: texture rectangles in 1-cycle mode filter bilinearly; CI textures read the TLUT from the upper half
  of TMEM (LoadTLUT replicates each entry 4 x for filtering) -- n64brew wiki, "Reality Display Processor".
