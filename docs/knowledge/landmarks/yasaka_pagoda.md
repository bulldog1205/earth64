# Yasaka Pagoda (Hōkan-ji)

Tier 3 · pagoda · Kyoto (Higashiyama), JP (Asia) · local name: 八坂の塔 / 法観寺 (ja)

## Location and orientation

- Centre: 34.99855, 135.77924 (OSM outline centre is 14 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 43.1 m x 35.1 m, long side at 87.8°
- Main facade faces: n/a
- Wikidata: [Q11555353](https://www.wikidata.org/wiki/Q11555353) · Wikipedia: https://en.wikipedia.org/wiki/Yasaka_Pagoda · Commons: https://commons.wikimedia.org/wiki/Category:H%C5%8Dkanji
- OSM: [way 371717423](https://www.openstreetmap.org/way/371717423) (area)

## Dimensions

- Height: 46 m · footprint: 6.4 x 6.4 m
- sorin finial base: 36 m
- storeys: 5 m
- sorin length: 10 m
- base side: 6.4 m

## Materials and colours

- unpainted dark timber
- white plaster panels
- dark tile roofs
- bronze sōrin finial
- timber: `#4d3a2a`
- plaster: `#eee9de`
- roof: `#3d3d3f`
- finial: `#5d6157`
- street stone: `#8e8a83`

## Defining features (most recognisable first)

1. five-storey wooden pagoda with deep dark tile eaves, each tier slightly smaller
2. bronze sōrin spire with 9 rings on top
3. white plaster between dark posts on each storey
4. rising at the end of narrow sloping stone-paved Yasaka-dōri lane lined with wooden machiya

- From far away: Dark five-tier pagoda over low tiled roofs of old Kyoto.
- At street level: Narrow stone-paved slope between wooden townhouses with the pagoda filling the end of the street.

## Surroundings

- Yasaka-dōri, Ninenzaka/Sannenzaka lanes
- Kōdai-ji to the north-east
- Gion (test place kyoto_gion ~600 m north)

## How OSM maps it

- way 371717423: amenity=place_of_worship, religion=buddhist
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- Looking up Yasaka-dōri (east) with the pagoda framed by machiya, ideally at dusk
- Photos: https://commons.wikimedia.org/wiki/Category:H%C5%8Dkanji

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Geometry: 5 boxes + 5 flared eave roofs + finial. Texture: posts, brackets.
- Textures:
  - `jp_roof_tile_grey` 64x64: shared
  - `jp_timber_plaster` 32x32: dark posts with white plaster
- Scale and gameplay: 46 m: 1:1. A compact high-value model reused for generic Japanese pagodas.

## Sources

- https://en.wikipedia.org/wiki/H%C5%8Dkan-ji
- https://en.wikipedia.org/wiki/Yasaka_Pagoda
- https://www.wikidata.org/wiki/Q11555353
- https://www.openstreetmap.org/way/371717423
- Fame: 32342 English Wikipedia page views in 2025, 10 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/yasaka_pagoda.mjs` (Dec 2026). The Yasaka Pagoda (Hōkan-ji), Kyoto (1440): the five-storey wooden pagoda, 46 m, rising over the sloping lanes of Higashiyama: deep dark tile eaves on each storey, each tier a little smaller, white plaster between dark posts, the bronze sōrin with nine rings from 36 m. OSM way 371717416 (八坂の塔).

- Triangles near / mid / far: 690 / 406 / 110; collision 20; asset 12.9 KB.
- LOD switch distances: 45 / 120 / 260 m.
