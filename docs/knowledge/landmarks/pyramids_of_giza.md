# Pyramids of Giza

Tier 1 · pyramid · Giza, EG (Africa) · local name: أهرامات الجيزة (ar)

## Location and orientation

- Centre: 29.9761, 31.1313 (OSM outline centre is 436 m away)
- Khufu centre: 29.97917, 31.13417
- Khafre centre: 29.97611, 31.13083
- Menkaure centre: 29.9725, 31.12833
- Main axis bearing: 40° (curated)
- OSM outline, minimum-area rectangle: 3878.7 m x 2903.8 m, long side at 66.6°
- Main facade faces: n/a
- Wikidata: [Q12508](https://www.wikidata.org/wiki/Q12508) · Wikipedia: https://en.wikipedia.org/wiki/Giza_pyramid_complex · Commons: https://commons.wikimedia.org/wiki/Category:Giza_pyramid_complex
- OSM: [way 73227488](https://www.openstreetmap.org/way/73227488) (area)

## Dimensions

- Height: 138.5 m · footprint: 230.3 x 230.3 m
- khufu now: 138.5 m
- khufu original: 146.6 m
- khafre now: 136.4 m
- khafre original: 143.5 m
- menkaure: 61 m
- khafre casing cap: 40 m
- khufu base: 230.3 m
- khafre base: 215.3 m
- menkaure base: [102.2, 104.6]
- khufu slope deg: 51.84 m
- khafre slope deg: 53.13 m
- menkaure slope deg: 51.3 m

## Materials and colours

- limestone core blocks (stepped, rough)
- remnant Tura white limestone casing on Khafre's top
- granite lower courses on Menkaure
- core limestone: `#c8a878`
- casing cap: `#e3d6bb`
- shadow: `#8d7353`
- desert sand: `#d9bd8c`
- sky haze: `#d8d0bf`

## Defining features (most recognisable first)

1. three square pyramids aligned to the cardinal directions, set on a NE-SW diagonal
2. Khufu (NE) the largest; Khafre (middle) looks taller because it stands on higher ground and keeps its white casing cap on the top ~40 m
3. Menkaure (SW) much smaller with three small Queens' pyramids south of it
4. rough stepped surface of core blocks (each course ~1 m) visible from close up
5. Khufu's entrance hole on the north face ~17 m up
6. desert plateau with mastaba fields and the Sphinx below to the SE of Khafre

- From far away: Three triangles of decreasing size on a desert ridge, the middle one with a light tip.
- At street level: A wall of 1 m stone steps rising out of sand, tourists and camels at the base.

## Surroundings

- Great Sphinx ~ 350 m SE of Khafre
- Giza city right up to the plateau edge to the east
- open desert to the west and south
- Panoramic viewpoint SW of Menkaure

## How OSM maps it

- way 73227488: historic=archaeological_site, natural=sand
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Each pyramid is its own way (historic=pyramid / building); the complex has its own Wikidata item (Q12508). The integrator should pick the three pyramid ways.

## Reference views

- Panorama point SW: all three in a row (Menkaure nearest) with Cairo haze behind.
- From the Sphinx looking W: Sphinx head with Khafre behind.
- Close up at Khufu's base looking up the stepped face.
- Photos: https://commons.wikimedia.org/wiki/Category:Giza_pyramid_complex

## SM64 modelling notes

- Budget: near ~3000 tris, far ~60 tris
- Near LOD: each pyramid 4-6 tris body + stepped near band at the base (only the lowest 20 courses as real steps where Mario can climb)
- Far LOD: 3 x 4 triangles; geometry is trivial, the look is the texture
- Geometry vs texture: Main faces as large triangles with a course texture; the lowest courses as real steps; Khafre's cap as a separately textured top section.
- Textures:
  - `pyramid_courses` 64x64: horizontal rows of weathered blocks
  - `pyramid_casing` 32x32: smooth pale casing for Khafre's top
- Scale and gameplay: Khufu 138.5 m and 230 m wide fits 1:1 in height, but the three together span ~ 1 km: a 300 m level shows one pyramid fully; place the others as far geometry. A climbable stepped pyramid is perfect SM64 gameplay (BoB-style summit star).

## Uncertain

- axis_deg 40 is the bearing of the diagonal line through the three pyramid centres (computed from the centre coordinates)

## Sources

- https://en.wikipedia.org/wiki/Giza_pyramid_complex
- https://www.wikidata.org/wiki/Q12508
- https://www.openstreetmap.org/way/73227488
- Fame: 471976 English Wikipedia page views in 2025, 92 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/pyramids_of_giza.mjs` -> `web/assets/landmarks/pyramids_of_giza.e64lm` (67 KB); triangles near 4380 / mid 1920 / far 186, collision 140.
- One group asset (SPEC.group): Khufu (truncated top), Khafre (casing cap from 3/4 height), Menkaure (granite courses, the gash), queens, Khentkawes; every base on its OSM way. Mid tier uses a coarse course texture; impostor only past 1.5 km.
- Sheets: out/look/landmarks/pyramids_of_giza_model.png; in game: out/look/landmarks/ingame_giza_pyramids.jpg (world places giza_pyramids).
