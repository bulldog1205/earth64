# Shwedagon Pagoda

Tier 2 · pagoda · Yangon, MM (Asia) · local name: ရွှေတိဂုံစေတီ (my)

## Location and orientation

- Centre: 16.79833, 96.14944 (OSM outline centre is 16 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 111.4 m x 109.3 m, long side at 162.9°
- Main facade faces: n/a
- Wikidata: [Q464535](https://www.wikidata.org/wiki/Q464535) · Wikipedia: https://en.wikipedia.org/wiki/Shwedagon_Pagoda · Commons: https://commons.wikimedia.org/wiki/Category:Shwedagon_pagoda
- OSM: [way 117379705](https://www.openstreetmap.org/way/117379705) (outline), [way 117388457](https://www.openstreetmap.org/way/117388457) (area)

## Dimensions

- Height: 99 m · footprint: 130 x 130 m
- stupa top above platform: 99 m
- platform above city: 58 m
- hti umbrella: ~ 13 m
- base circumference: 433 m
- platform: [275, 215]
- stairways: 4 m
- Wikidata says: height [112.0] (m)

## Materials and colours

- brick stupa covered in gold plates and gold leaf
- diamonds and gems in the hti
- marble platform
- gold: `#d9a62e`
- gold shadow: `#9a6e1c`
- platform marble: `#e7e2d6`
- shrine white: `#f0ece2`
- shrine red: `#a8332a`
- sky: `#7fa9d6`

## Defining features (most recognisable first)

1. huge golden bell-shaped stupa on terraced octagonal base
2. tiered profile: octagonal terraces, bell, inverted bowl, moldings, lotus petals, banana-bud spire
3. hti: jewelled umbrella crown and diamond orb at the top
4. ring of many small golden stupas and shrines around the base
5. 4 covered stairways with chinthe (lion) guardians at each cardinal point
6. stands on Singuttara hill, visible across Yangon

- From far away: Glowing golden bell-and-spire on a hill.
- At street level: On the marble platform: forest of small gilded shrines and a gold wall curving up.

## Surroundings

- Singuttara hill
- Kandawgyi lake to the east
- People's Park to the west

## How OSM maps it

- way 117379705: building=yes, man_made=stupa, historic=monument, amenity=place_of_worship, religion=buddhist, tourism=attraction
- way 117388457: amenity=place_of_worship, religion=buddhist
- building:part ways within 250 m of the Wikidata point: 131 (128 with height, max 105.0 m), colours #CFB53B, gold

## Reference views

- From the platform looking up at the gold stupa among shrines
- From Kandawgyi lake at dusk
- Photos: https://commons.wikimedia.org/wiki/Category:Shwedagon_pagoda

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Lathe stupa (~32 segments), octagonal terraces; small shrines as instances.
- Textures:
  - `burmese_gold` 32x32: gold plates with seams
  - `burmese_shrine_eaves` 64x32: tiered pyatthat eaves
- Scale and gameplay: 99 m above platform: 1:1 on the hill.

## Uncertain

- height 99 m (official) vs 112 m (Wikidata)

## Sources

- https://en.wikipedia.org/wiki/Shwedagon_Pagoda
- https://www.wikidata.org/wiki/Q464535
- https://www.openstreetmap.org/way/117379705
- https://www.openstreetmap.org/way/117388457
- Fame: 111596 English Wikipedia page views in 2025, 54 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/shwedagon_pagoda.mjs` (Dec 2026). Shwedagon Pagoda, Yangon: the 99 m golden stupa on Singuttara hill. Octagonal terraces ringed by small golden stupas, the round mouldings, the great bell (anda), the turban band, the inverted alms bowl, the lotus petals, the banana bud and the jewelled hti umbrella with its vane and diamond orb; four shrines (tazaung) with tiered pyatthat roofs before the stairways at the cardinal points. All gilded. Base from OSM (way 117379705: the stair shrines' projections at 73 / 163 / 253 / 343 degrees: bearing -17).

- Triangles near / mid / far: 4052 / 1768 / 456; collision 140; asset 72.6 KB.
- LOD switch distances: 60 / 160 / 340 m.
- In game: world place `yangon_shwedagon`.
- Dec 2026 in-game review: the gold read as ochre. The base gold is now #e3ae34, and the gold, the gold plate and the marble terrace use `lum: 1.2`.
- World suite, Dec 2 2026 (`yangon_shwedagon`):
  - Measured model share: street 43 %, close 48 %, mid 38 %, overview 42 %.
  - ares: 30 fps, worst RSP 27.0 ms.
