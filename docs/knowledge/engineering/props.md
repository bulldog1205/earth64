# Culture props (the prop kit)

Street objects that make a place read as *that* country: post boxes, kiosks, shrines, stalls, flags, laundry, bunting,
parked two-wheelers, café terraces, street animals. Code: `web/js/n64/propkit.js` (culture -> wanted objects,
placement, building, lint), `web/js/n64/propmesh.js` (the mesher and shared parts), `web/js/n64/propmodels.js` + `propmodels2.js` (the
model families), `web/js/n64/propatlas.js` (the four shared textures and the national flags). Tools: `tools/propgallery.mjs` (software-rendered gallery of a country's
models, or `--family X` across countries, next to a Mario-sized marker; `tools/propsheet.py` labels it),
`tools/propshots.sh` (generate places and shoot close-ups + street views: `prop_shots.py --street N`), `tests/world/prop_shots.py` (in-game close-ups, the suite's `props` step),
`tests/n64/propkit_test.mjs`.

## Data flow

1. `preparePropKit(scene)` (async, in `generateRom` next to `prepareSigns`): `placeOf(scene).iso` -> `data/culture/<ISO2>.json`;
   a culture region whose bbox holds the place replaces `props` / `lively` entries of the same id (and `palette`, `flag`).
2. `kitOf(K)`: every `props[]` and `lively[]` entry -> `classify(id, desc)` -> a model family + shape variant + slot kind,
   or nothing (buildings, vegetation, signs, people are drawn by other modules). The variant comes from the description:
   for post boxes the form named *first* wins ("post box on a black post ... older pillar boxes" = a box on a post);
   shrines from keywords (spirit house, jizō, earth-god doorstep shrine, Legba mound, Hindu niche with shikhara,
   Orthodox icon case, wayside cross, chapel niche, stupa, torii). Colours and sizes come from the entry (clamped to
   plausible ranges per family); bunting takes the flag's colours, prayer flags the five Tibetan colours.
   Coverage (2026-11-29): 202 of 230 countries get >= 3 families; the top families by country count are animals 171,
   kiosks 101, post boxes 85, chairs 75, food stalls 63, flags 62, café tables 55, laundry 53, shrines 53, stalls 51.
3. `planPropKit` (metres): slot pools from one walk over the streets (every 2 m, both sides):
   - `kerb` (pavement just behind the kerb, facing the house fronts), `wall` (the house front: the nearest building
     edge, its outward normal), `corner` (around junctions), `plaza` / `bigplaza` / `open` (grid samples with their
     free radius; open = soft ground within 20 m of buildings = courtyards and yards), `span` (house fronts on both
     sides 3-17 m apart, eaves > 4.6 m), `roof` (edges of flat roofs that face open space), `lot` (suburban kerb in front
     of a small house), `road` (mid-block carriageway, for speed bumps), `market` (kerbs of pedestrian streets under
     14 m, or within 35 m of a marketplace POI).
   - count = `per100m` x street length / 100, capped per family (`FAM.cap` per km); `per100m: 0` = special places
     only (bandstand / memorial on the biggest plaza, stalls in markets). Spread: the same family keeps `35 / per100m` m
     (at least `FAM.gap`) from itself; rows (bollards, railings) walk a kerb run.
   - every candidate: footprint (5 x 3 grid + the lint's points, 8 cm margin) not in a building, not on the
     carriageway / kerb / rail / water, inside the border, ground slope under it <= 0.22 m (solid) / 0.35 m; the
     pavement keeps >= 1.25 m (solid) / 0.9 m free next to it; no overlap with street.js / props.js objects, trees,
     sign poles, the spawn and car spots; wall-mounted things above the ground floor avoid the signs' boxes and the
     balcony-slab styles; spans hang >= 3 m over the street along their whole length.
4. `buildPropKit`: each item is built into a buffer and committed only if its chunk's tier stays under the cap
   (triangles per 2400-unit chunk: near 520, mid 400, cut-outs 260, shadows / decals 140; was 420 / 380 / 220
   before the art pass; a mid item's `M.fine` details count against the near cap). Items are built mid tier
   first, then round-robin over the families (every family's first item, then the second ...): before, the kit's
   first family took a chunk's whole budget (Amsterdam: 180 bollards, the bikes dropped). Spans first, then mid-tier props, then clutter.
   The model stands on the highest ground under its footprint minus up to 8 units, its base reaches down to the lowest
   point (no floating, no gaps on slopes).
5. `lintPropKit`: an independent recheck of every built item (border, buildings, carriageway, water, floating, sunk,
   slope, solid overlaps, span clearance). It must be empty: `tests/n64/propkit_test.mjs` fails otherwise, and gen.log
   prints it (`propkit: ... lint N`).

## Chunks, LOD, materials

| chunk | layer | lodFar | what |
|---|---|---|---|
| `pk_<chunk>` | opaque | 14 (3584 units) | mid tier: kiosks, stalls, shrines, flags, spans, dishes |
| `pk_n<chunk>` | opaque | 8 | near tier: clutter (chairs, pots, bins, animals, bollards) |
| `pka_<chunk>` | alpha (cut-out, two-sided) | 11 | flags, bunting, laundry, foliage, bikes, chair legs |
| `pka_s<chunk>` | translucent | 8 | contact shadows (material `pk_s`, 2 triangles a prop) |
| `pk_d<chunk>` | opaque decal | 8 | ground decals: manhole art (material `pk_d`) |

Kinds `pk` and `pka` (blob.js CHUNK_KINDS, appended). Three materials for all of it: `pk_o` (64x32 RGBA16 opaque atlas,
TEX_SHADE), `pk_a` (64x32 RGBA16 1-bit-alpha atlas: flag, pennant, papel picado, clothes, railing, foliage, flowers,
prayer flags, garland), `pk_w` (64x32 RGBA16 cut-outs at double resolution: bicycle and scooter side views, chair and
table legs, cart wheels). Plain faces sample the white block, so the vertex colour (culture colour x light.js shade)
carries the paint. Every chunk of props is at most 3 texture loads.

Painted kerbs (`kerb_paint`, `painted_kerb`): street.js draws a share (per100m / 12, 15-85 %) of the kerb runs with an
8x4 stripe texture (`pk_kerb`, wraps along the run, 1 m per colour) instead of the granite: zero extra triangles.

## Models (propmodels.js)

One builder per family in a local frame (a right, y up, c forward = towards the street), metres. The mesher lights
every face with `light.shade`, darkens the bottom vertices (AO), winds triangles towards their normal (SM64's rule).
Low poly like cars.js: 10-60 triangles typical, 120 for a bandstand. Cheap tricks that read well at N64 resolution:
- chair and table legs as two crossed cut-out cards (a chair is ~12 triangles and reads as a chair, not a box);
- bicycles (~45 triangles) and scooters (~50) as low poly: wheels are cut-out disc cards (a 16x16 ring / tyre), the
  frame thin double-sided strips, saddle and bars boxes. Side-view cut-out cards of a whole bike were noisy speckle in
  game (bilinear filtering of 1-texel frame lines): never draw thin lines into a cut-out texture, model them;
- cut-out textures get their colours dilated into the transparent texels (no dark fringes under bilinear filtering);
- glass booths: frame boxes + a cut-out glass frame on each side (clear centre), so the phone inside shows;
- painted panels (posters, press displays) are seen blurred at 5-20 cm per texel: big calm blocks, never fine detail;
- the Morris column's posters: one poster per face (8x8 texels: a glue-gap column, a dark title band, a picture block,
  a line of type, blocks of 2-3 texels) painted grey-white and tinted per face by the vertex colour (8 poster colours,
  the upper tier rotated). Two 3-texel posters per face with 1-texel type lines read as vertical stripes in game;
- flags: a two-segment waving card on a pole, painted per country (`FLAGS` in propatlas.js: a small op list per
  country - bands, Nordic cross, disc, hoist triangle, star, crescent, union, US; unknown countries: horizontal bands);
- umbrellas: 8-sided cones with alternating segment colours, a darker underside.
Collision only where it matters: kiosks, booths, phone boxes, stalls, dumpsters, recycling, bandstand (platform +
steps), memorials, water tanks, benches (seat), post boxes / bollards / poles (4 walls); none for clutter, flags, spans.

## Cost of the art pass (measured 2026-11-30)

| place | prop kit triangles before -> after | ares RSP ms street0 / overview before -> after | ares fps min | gen s (standalone) |
|---|---|---|---|---|
| tokyo_shinjuku | 22136 -> 36318 | 13.55 / 16.23 -> 14.10 / 16.30 | 29.8 | 20.6 -> 21.0 |
| paris_opera | 39542 -> 52192 | 18.00 / 17.96 -> 17.79 / 18.07 | 30.0 | 20.5 -> 22.5 |
| mumbai_colaba | 35112 -> 57207 | 11.57 / 13.30 -> 11.57 / 13.24 | 29.9 | 21.3 -> 22.2 |
| manhattan_midtown | | 20.43 / 25.43 -> 20.58 / 25.68 | 30.0 | |
| amsterdam, mexico, lagos, bangkok, moscow, marrakech | | within +-0.3 ms | 29.8-30.0 | |

The near tier (20 m) carries most of the new triangles, so elevated and overview views do not see them; the street
cameras gain 0-0.6 ms. The fps model's worst camera stays street0 at 30 fps everywhere. The prop kit's own time
(plan + build + lint) went from 90-490 ms to 280-450 ms; a whole generation is 2-10 % slower (more triangles to
pack). World suite (full tier, gen / play / fps, 10 places): play ok everywhere (ground, roof, wall, kick, border).

## Iconic per country (from the data, no fixture tuning)

JP police box (kōban), convex mirrors, jizō in a hut, red post box on a post, chōchin by doors, lantern strings,
racks of bikes; GB K6 phone box, pillar box, Belisha beacons, wheelie bins; FR colonne Morris, Wallace fountain,
potelet bollards, hexagonal kiosk, green cross; NL bikes everywhere, Amsterdammertjes; IN chai stall, cow, cable
tangles, hand pump, Hindu shrine, whitewashed trunks with a red band, charpai; TH spirit house, red-white kerbs; VN
low stools, scooters, flags on houses; MX bandstand on the plaza, puestos, papel picado; US kerb mailboxes, hydrants,
newspaper boxes, basketball hoops; RU kiosk pavilions, dumpsters, yellow gas pipes, playground frames, carpet racks,
babushka benches, whitewashed trunks; Gulf shade sails; West Africa umbrella stalls, generators, cable tangles;
Pacific / Caribbean rain tanks, rum-shop shacks; Andean / East African market tarps; TR simit carts, bunting in the
flag's red; MA hanging carpets, zellige wall fountains.

## Cost (measured 2026-11-29)

- Generation: plan + build + lint 100-650 ms per suite place, at most ~1.0 s (the big fixtures hallstatt / rome).
- RSP: `tests/world/cam_cost.mjs` on Tokyo: pk + pka = 160-500 triangles of 4000-8000 in the street views (~2 ms);
  ares_prof `--skip pk,pka` on Dubai: roof 1.1 ms, overview 0 ms. Roof / overview views get no props at all in most
  places (mid tier lodFar 14), so the roof-view slowdowns seen in the full suite after the round-5 merges are not theirs.
- Densities: the culture numbers are for town streets; in low-rise places (building cover < 25 %, median height < 12 m)
  street furniture is cut to 45 %, in the countryside to 15 %, parking meters to a third outside dense downtowns.
- Gotcha: the props sit on `meshY` (the collision mesh), never `P.height` (the DEM): they would float or sink by up
  to a tile's tolerance.
- Gotcha: an atlas region renamed to another texture must not keep its old `fill()`: it overwrote half the cut-out
  atlas (foliage vanished).
- Gotcha: wall items whose model is centred must be moved off the wall by their half depth (`anchored()` lists the
  ones built from the wall outwards).

## Art pass 2026-11-30 (beauty and diversity)

What changed and why (before / after sheets: `out/look/props2/`, made with `tools/propshots.sh` +
`tools/props_compare.py`; galleries with `tools/propgallery.mjs` + `tools/propsheet.py`):

- **Mesher (propmesh.js)**, shared by every family:
  - `M.rbox`: a cabinet with chamfered vertical edges and smoothed corner normals (8 more triangles than a box):
    post boxes, kiosks, wheelie bins, meters read as rounded cast or moulded objects instead of boxes.
  - `M.lathe(profile)`: solids of revolution with Gouraud normals (smooth where the profile turns < ~50 degrees,
    hard edges where it turns more): pillar boxes, bins, bollards, hydrants, pots, lanterns, tanks, domes.
    5-6 sides are enough with smooth normals; every extra profile point costs 2 x sides triangles.
  - `archTop`: rounded tops (post boxes, US mailboxes, recycling bins); `M.disc`: dials, signs, manhole decals.
  - Baked AO: the bottom 45 cm of every face darken smoothly to 0.68 (was a flat 0.8 on the bottom vertices).
  - `M.fine(() => ...)`: small details (slots, plates, eyes, brackets, valances, garlands) go to the **near**
    chunks (lodFar 8) even for a mid-tier item: a free LOD. A kiosk's silhouette stays to 36 m, its trim to 20 m.
  - `M.shadow(a0, a1, c0, c1, dark)`: the contact shadow's rectangle (or `null`); default = the footprint.
- **Contact shadows**: a quad on the drawn ground (each corner at `meshY` + 2 units) under every ground prop,
  textured with the cut-out atlas' `shadow` block: a 2 x 2 opaque core in a 4 x 4 window, mapped from texel
  centre 2.5 to 5.5, so bilinear filtering turns the 1-bit alpha into a soft rounded blob. Material `pk_s`:
  translucent layer, combiner `TEX_SHADE_TPA` (colour = texel x shade, alpha = texel alpha x prim alpha 130, added
  to gbi.js), in chunks `pka_s<cell>` (near LOD). The darkness per item goes into the shade colour (a lighter
  grey = a lighter shadow), because the shade alpha is the fog. Cap 140 triangles per chunk.
- **Detail atlas** `pk_atlas_p` (64 x 32 RGBA16, regions of 16 x 16): a vending machine front (16 x 32), an AC
  fan, posters, manhole art (Japan: a flower on blue), nobori banners, a kiosk window of goods, a kilim. One more
  texture load per prop chunk that uses it (material `pk_p`).
- **Ground decals**: manhole art on the decal layer (`pk_d<cell>`, `LAYER.OPAQUE_DECAL`, near LOD).
- **Gotcha: vertices are rounded to whole units (1 cm).** A plate 1-3 mm proud of a face z-fights (the slot and
  plates of the post boxes, the milestone's band). `plate()` puts them 1.2 cm out.
- **Gotcha: textured piles need every side textured.** A fruit pile box with only its top textured showed white
  sides in game (white vertex colour = plain white).
- **Gotcha: thin cut-out railings** (a 8 x 8 texture over 2.4 m: 30 cm per texel) read as white boards with
  holes. Railings are now modelled: posts every 1.2 m and two rails of two smooth-shaded faces each (~46 / panel).
- **Budgets**: rows of things must be cheap: bollards 15-35 triangles, pots ~30, a bike ~40, a bistro set ~110,
  a scooter ~50; landmarks may cost 150-260 (one or two per level). The test caps an item at 260.
- **Groups**: café tables come in runs along the house front (bistro sets 1.55 m apart, 2-5 more; terraces 2.6 m),
  stalls in runs of 1-3, chairs and shop goods 0-2 (propkit.js after the first of a group is placed).

New families (propmodels2.js) and ids they serve: `acunit` (ac_unit, aircon_unit), `rooftank` (rooftop_water_tank,
water_tank, water_tank_roof, water_tower = New York's wooden tower, solar_heater), `nobori`, `noren`, `tabac`
(tabac_sign: the French carotte, the Italian T), `busstop` (bus_stop_pole), `milestone`, `steamstack` (steam_stack),
`posters` (lively posters), `stonelantern` (stone_lantern), `meterbox`, `garland` (nimbu_mirchi, door garlands),
`manhole` (manhole_cover with art), `treeguard` (tree_guard: a cast-iron grate cut-out round street trees on paving).
New variants: cafe `bistro` (FR, BE: two rattan chairs side by side facing the street at a marble table) and
`terrace` (Mediterranean: four chairs, a square parasol), goods `cylinders` / `jugs`, fountain `basin` / `trough`
(the culture id `fountain`), bikes style `dutch` (omafiets) / `mamachari` (baskets), animals `pigeon`, `crow`,
`monkey`, string `lights` (festoon bulbs; was turned into bunting), vending `row` (Japan: 2-4 machines and the can
bins; street.js keeps its own JP vending too).

## 2026-11-30: street furniture, budgets, wall occupancy

- **Street furniture through the prop mesher**: `web/js/n64/streetmodels.js` builds lamps (props.js), utility poles
  and bus shelters (street.js) with propmesh.js but draws them in the plain `prop` material (`plainAtlas`: every
  vertex samples nothing, the colour is the vertex colour). Small parts (`M.fine`) go to `p_f<chunk>` (near LOD 8).
- **Lamps by country** (`lampStyleOf` in props.js, from the culture's `street_lamp` desc, else the region): `paris`
  (fluted dark-green post, hexagonal lantern, ladder bar), `lantern` (old-town cast iron), `acorn` (US downtown),
  `cobra` (the Americas), `sodium` (post-Soviet: slotted concrete pole, orange head), `jp` (slim pole, bell hood,
  an address plate), `tube` (South Asia: a fluorescent tube on a bracket, a cable), `twin` (Gulf), `modern`. A
  `heritage` share mixes the old-town style into the modern poles (more on narrow streets) when the desc mentions
  cast iron / lanterns / colonial. Catenary lamps (desc: catenary, hung on wires; Vienna, Scandinavia) are spans of
  the prop kit (`string/catenary`: two wires and a flat round luminaire in the middle).
- **Utility poles by kind** from the culture's `utility_pole` desc: `wood`, round `concrete`, `slotted` (India's
  rectangular pre-stressed poles with lightening holes), `steel`; Japan / Korea / Taiwan get the clutter (a yellow-
  and-black sleeve, step bolts, two cross-arms, transformer pairs, an address plate, a junction box). Wires come from
  every cross-arm (three each) and, where the desc says tangles (or Japan, South Asia), three telecom cables lower
  down. Budget: a JP pole ~250 triangles (was ~530 before trimming the step bolts and bands).
- **Bus shelters**: posts, a glazed back wall with a frit band, a curved roof with a fascia band in the culture's
  bus_shelter colour, a lit advertising box, a perforated bench, the stop flag; collision for the back wall, posts
  and the roof.
- **Sharing a chunk's budget** (buildPropKit): items are built first, then each chunk's items are committed
  round-robin by family in three groups: the street life that makes a place first (`SHARE` < 1: cafés, vending,
  bikes, stalls, kiosks, florists ...), the rest, then rows of filler (`SHARE` > 1: bollards, railings, pots, bins,
  AC units); the culture's priority 1 counts 0.7. Tried and rejected: priority-then-rank (Paris' priority-1
  bollards starved the cafés), a hard 40 % per-family share (a Morris column alone is more than 40 % of a mid
  chunk), water-filling by triangles (expensive cafés lose to cheap bollards). Caps now near 600, mid 420, cut-outs
  280, shadows / decals 240. Tokyo: 29 vending machines in 12 rows (was 7 machines), bikes 30 rows.
- **Long footprints as rows of circles**: the occupancy used one circle of the larger half size; a 4 m row of
  vending machines blocked a 2 m circle round it and almost never found a place.
- **Café runs** of 1-3 more (terraces 1-2): runs of 11 bistro sets were 900+ triangles in one chunk.
- **The house front's own occupancy** (`wallOcc`, `wallSpan`): each wall item takes a height band on the facade
  (noren 1.3-2.3 m, chochin 1.65-2.5, AC units from their bracket, tabac, pharmacy, posters, meter boxes, garlands
  ...); two items whose bands overlap never overlap along the wall (+12 cm), unless both stand on the pavement
  (then the circles judge). Items reaching over 1.6 m also check the shop signs' boxes.
- **Contact shadows are octagons** (the rectangle with its corners cut by 30 %, a fan of 8 triangles mapped on the
  same soft blob): the quads read square under boxy props.
- **POI props**: a florist's bucket stand at every florist POI, crates of produce at greengrocers (any country).
- Paris kiosk: the press display is geometry (two rows of two covers with a white masthead per face, near only); the
  16 x 16 texture over a 1.2 m face blurred into blocks.
- Market stalls: the awning is a slab with an underside, a 28 cm front valance and sides (a single sheet was a line
  at eye height); goods by variant: fruit pyramids (four-sided heaps in the produce texture), folded fabric stacks
  and bolts hung at the back, pottery.

## Trees (vegetation.js, forest.js; art pass 2026-11-29)

## Trees (vegetation.js, forest.js)

Moved to `vegetation.md` (2026-11-30 rewrite: card crowns from one leaf atlas, 60 species by country / climate,
near / mid / far tiers with rendered impostors). The town forest-blanket thresholds still hold: in towns a canopy
blanket needs 3500 m2 of connected canopy (450 outside), is at most 14 m high and rises over 11 m from its rim.
