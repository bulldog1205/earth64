# Signs in the level

Real shop signs, street-name signs, house numbers and STOP signs in the right language and script for the exact
place. Code: `web/js/geo/pois.js` (the names), `web/js/n64/culture.js` (languages), `web/js/n64/text.js` (lettering,
see text-engine.md), `web/js/n64/signs.js` (placement, geometry, lint). Contract: FORMAT_NOTES.md S1-S5.

## Data flow

1. **Names** (geo, at fetch time): OpenMapTiles `poi` (5000+ points in a Tokyo z14 tile: name, name:xx, class,
   subclass, level, indoor, rank), `transportation_name` (street names as lines, matched onto the scene's roads),
   `housenumber`; Overpass shop / amenity / tourism / craft nodes and `addr:housenumber` when Overpass is the source;
   Overture places (names + taxonomy + confidence) where OSM has < 25 named POIs (Cairo: 61 of 88 POIs from Overture).
   Only street-level POIs (`level` 0 or none, not indoor); upper floors get no fascia.
2. **Languages** (`resolveLanguages`): the culture file's languages, a region whose bbox holds the place first (Mumbai
   -> Marathi), then reordered by the scripts of the real names around (Arabic names in an Israeli Arab town put Arabic
   first; Latin never displaces the primary: brands are Latin everywhere). No culture file: the names' scripts decide.
   `bilingual` (stacked ...) comes from the region or the country.
3. **Texts** per sign: the OSM name as it is (if every glyph exists), split into its two halves when it already holds two
   languages ("亞皆老街 Argyle Street" -> two stacked lines) and the place is bilingual, else + `name:<second language>`;
   no drawable name -> `name:latin`; nothing -> the culture's vocab word for the POI type (`signKeyOf`: OSM value ->
   vocab key), one word per language in sign order. A long single line that would be under 11 px is wrapped onto two.
4. **Fonts**: only the scripts the place needs (text-engine.md).

## Placement (per building, from buildings.js' own walls)

buildings.js reports every drawn ground-floor wall of a building's outer ring (`ctx.signEdge`: the edge, its ground
floor top `yGF`, storeys, the street flag = open ground 4-14 m out, awnings drawn on it, corners) and calls
`ctx.signEmit(b, E)` when the building's walls are done, so signs sit on the walls exactly as drawn:

- **Slots**: boards along each wall, ~5.5 m apart, 0.4 m (0.75 m at a corner with quoins) from the ends, 0.4-0.75 m
  tall, top 0.14 m under the ground floor's top (0.38 m under it where a string course runs), bottom >= 2.35 m over the
  highest ground in front (doors). Walls with awnings (fdetail.js) get the board above every other awning, where its
  letterless boards were (stood 0.3 m proud when a string course is there too).
- **POIs** go to the nearest free slot of their building (inside it, or the nearest building within 6 m: POIs are
  often mapped at the door), street walls first, <= 30 m away, <= 8 per building.
- **Fill-ins** where OSM is thin: remaining street slots of urban / narrow / tower / slab / tiny buildings with < 3
  real POIs, with probability `shops.density x 0.75` on busy streets (real POIs or a main road within ~50 m) and
  `x 0.18` on quiet ones (housing estates keep mostly plain walls). Text: a `shopNames` entry (65 %) or a vocab word.
- **Blade text never clipped**: the whole name (CJK: vertical, <= 6 characters), else two columns (7-12), else a
  horizontal name on one or two lines, else the shop type's vocab word, else no blade.
- **Regional fill-ins**: in a region with its own sign language (Maharashtra: Marathi first) the country's shop names in
  another language of the same script (Hindi) are not used; fill-ins are the vocab words stacked in the region's order
  (औषधालय / Medical), 30 % English shop names.
- **Blade signs** (`shops.blade`): next to a board, from 0.25 m over it up to 3.4 m (CJK countries: vertical text, one
  column, 32x128 texels, <= 8 characters) or a small hanging board (elsewhere, 64x32), both faces readable, only where
  the tip is in the open. **Lit** (`shops.neon`, blades at least 30 %): vertex colours at full white and a lightbox
  gradient, so they glow in shade.
- **Street names** at junctions (named drivable roads; the culture's `streetNames` for unnamed ones; one sign per name
  within 40 m): `streetSign.mount` wall -> a plate on the corner building's street wall parallel to the road, 0.3 m
  above the ground floor, 0.55 m from the corner; pole (or no fitting wall) -> a 2.6 m pole on the pavement past the
  junction with a two-faced plate along the road. Colours from `streetSign` (bg, fg, border).
- **House numbers**: a 0.36 x 0.2 m plate at 2.0 m on the nearest wall of the address's building (<= 2 per building).
- **STOP**: where a minor road meets a bigger one and there are no traffic lights, on the driving side of the approach
  (left in left-hand traffic), <= 16 per level; `traffic.stop` text, octagon (Japan: the inverted triangle 止まれ,
  `traffic.stopShape`), cut-out CI4 in the alpha layer with a grey back.

### Collision (deliberate)

No sign board, blade or plate has collision: they are thin, mostly above Mario's head, and a 12 cm board would snag
wall kicks and ledge grabs along facades. Sign **poles** get four thin walls (0.2 m box) like lamp posts.

## Checks (no bugs)

`lintSigns(plan)` runs on every generated level (gen.log `signs: ... lint N`), and `tests/n64/run_tests.mjs` requires it
clean on the synthetic level:

| rule | how |
|---|---|
| no mirrored / upside-down text | s must grow towards the viewer's right `(n.z, 0, -n.x)`, t downwards |
| no z-fighting | every board corner 0.025-0.45 m in front of its wall plane (blades 0.05-1.3 m) |
| no floating / past the wall | corners within the wall's length, between its bottom and top |
| no buried / door-height boards | bottom >= 2.0 m over the ground in front (house numbers 1.6 m) |
| not inside another building | a point 2 units in front of the board's middle is open ground (and `openFront` refuses slots whose ends or middle 0.6 m out are inside another building) |
| no overlaps | boards on the same wall do not overlap |
| no tofu | `T.paint` returns null for any missing glyph; the caller falls back or drops the sign |
| never clipped text | `T.paint` measures the ink it painted (`inkBox`) and refuses text touching the texture's edge; the lint checks every placed sign's ink box (the board shows the whole texture, so inside the texture = inside the board) |
| no cut into facade details | boards and blades keep clear of worlddetail.js AC boxes (`b._wallBoxes`); a blade (seen along the wall) needs 1.5 m around it; AC boxes placed later avoid blades (`ctx.signNear`) |
| blades vs ledges / balconies | a blade ends under the first string course, balcony slab or balcony above its foot (`b._bands`) |
| not hidden by the ground | the board's bottom clears the highest ground within 3 m in front (a slope or terrace rising there) |
| a view | no other building within 1 m in front of a board |
| house numbers | never on a wall with awnings (the awning hides them) |

Plus tests/n64/signs_test.mjs (scripts, bidi order, RTL glyph order, conjuncts and joining, vertical forms, no tofu,
raster never mirrored, glyph coverage of every culture file incl. the stubs, language resolution), tests/geo/pois.test.mjs
(POI filtering, road naming, Overture merge, house numbers, Overpass parsing), and the close-up shots of the world suite's
optional `signs` step (tests/world/sign_shots.py) for the eye.

## Performance

Measured 2026-11-29 on the world suite (stub culture files, 300 x 300 m places):

| place | POI boards | fill-ins | blades | plates / poles | STOP | numbers | textures | sign ms (plan + emit + poles) |
|---|---|---|---|---|---|---|---|---|
| hongkong_mongkok | 105 | 135 | 80 | 16 / 6 | 2 | 112 | 424 | 346-382 |
| tokyo_shinjuku | 64 | 118 | 56 | 0 / 12 | 2 | 8 | 228 | ~280 |
| paris_opera | 107 | 113 | 18 | 20 / 6 | 2 | 20 | 232 | ~200 |
| telaviv_carmel | 34 | 118 | 6 | 12 / 3 | 0 | 121 | 155 | 171 |
| cairo_downtown | 40 | 76 | 3 | 10 / 10 | 5 | 15 | 121 | ~150 |

- **Generation**: + 0.25-0.5 s for the densest box (Mong Kok, 542 signs: compileLevel 12.2 s without signs, 12.45 s with)
  plus 20-65 ms of font loading. Painting is 0.4 ms a board; the rest is CI4 quantisation in texlib. Target (< 2 s) met.
- **RSP (tests/world/cam_cost.mjs)**: 16-76 sign triangles per suite camera (< 1 % of a view's 3500-11500), one texture
  load per sign (CI4 2 KB + its 16-colour TLUT).
- **ares (tests/world/ares_prof.py --skip sg+sn+sna)**, Mong Kok: street0 RSP 16.5 ms with signs / 14.3 without
  (-2.2 ms, ~65 us per visible board: the material switch + texture load dominate, not the 2 triangles), street1 -0.4 ms,
  up -0.45 ms, roof 0; 30 fps in every view. Signs are drawn within `detail.signLod` 14 (x 256 units = 36 m at 1:1);
  lower it (or `detail.maxSigns`, 320) if a place ever drops below 30.
- ROM: ~2.1 KB per sign texture in the pages (Mong Kok ~0.9 MB of 17 MB); nothing in RAM.

## Later rounds

- Prop kits per country from `culture.props` (post boxes, vending machines, shrines, utility poles with their colours and
  sizes) on the same slot / junction machinery; `lively` items (stalls, café tables, laundry lines) the same way.
- Signs on upper floors (POIs with `level` > 0: Tokyo's stacked tenant boards), A-frame pavement signs, banners.
- Rotated traditional Mongolian; Syriac, Javanese, Yi fonts when a culture needs them.

## Street-name plates in two scripts (2026-11-29)

`plateLines` (signs.js) builds one line per sign language of a bilingual place, in sign order, at most two:
`name:<lang>` from OSM first, else the name itself when it is in that language's script, else -- for the Indic scripts
(Deva, Beng, Guru, Gujr, Orya, Taml, Telu, Knda, Mlym) -- the romanised name transliterated (`translit.js`).
Mumbai: OSM has no `name:mr` on Colaba's roads (OpenMapTiles only carries the classic language list), so the plates
read `सोम्नाथ मार्ग` over `Somnath Marg`. Wales (cy, en), Brussels (fr, nl), Israel (he over ar or en), Sri Lanka
(si, ta) work through `name:<lang>`, no transliteration (the Latin, Hebrew, Arabic and Sinhala names are mapped well).

translit.js: Indian romanisations are a phonetic spelling of Indic words, so a reverse Hunterian pass gets most names
right; a dictionary covers street words and English loans as written on Mumbai plates (Marg मार्ग, Road रोड,
Lane लेन, Dr डॉ., Captain कॅप्टन ...); final a / i / u / ai are long in names (Colaba कुलाबा, Shivaji, Nehru, Bhai);
-nath, -kash, -ram, -das, -lal long a. Other Indic blocks by the ISCII-parallel layout (same offset), Tamil folds
aspirates / voiced stops to the plain letter and every southern script writes a final consonant with its virama.
Inner-a length is a guess (Nanabhai -> ननभाई, really नानाभाई): `name:<lang>` always wins when OSM has it.

## Lint fixes (2026-11-29)

- "hidden by the ground rising in front" (Rocinha): the slot's ground was sampled at 10/50/90 % of the wall, the
  lint at the board's own middle; a fascia now checks its own middle too before it is painted.
- "overlaps another sign" (Malé): street-name plates go up first (they take the corner) and a one-storey shop's board
  later landed on the plate at 2.6 m; a fascia now keeps off every plate / number already on its wall.
