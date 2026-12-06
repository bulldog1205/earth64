# Great Zimbabwe (Great Enclosure)

Tier 2 · ruin · Masvingo, ZW (Africa) · local name: Dzimba dza mabwe (sn)

## Location and orientation

- Centre: -20.27, 30.933 (OSM outline centre is 182 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 832.7 m x 796.4 m, long side at 0.9°
- Main facade faces: n/a
- Wikidata: [Q209217](https://www.wikidata.org/wiki/Q209217) · Wikipedia: https://en.wikipedia.org/wiki/Great_Zimbabwe · Commons: https://commons.wikimedia.org/wiki/Category:Great_Zimbabwe
- OSM: [node 2492683868](https://www.openstreetmap.org/node/2492683868) (node), [way 1566895497](https://www.openstreetmap.org/way/1566895497) (area)

## Dimensions

- Height: 11 m · footprint: 90 x 100 m
- outer wall max: 11 m
- conical tower: 10 m
- outer wall length: 250 m
- outer wall thickness base: 6 m
- conical tower base diameter: 5.5 m

## Materials and colours

- dry-stone granite blocks laid without mortar in regular courses
- chevron (zigzag) decorative band on top of the outer wall
- granite: `#9c9483`
- granite light: `#b7ae9b`
- lichen: `#7c7a5a`
- grass: `#a9a061`
- trees: `#4e6a35`

## Defining features (most recognisable first)

1. Great Enclosure: an elliptical dry-stone wall up to 11 m high, 250 m long, the largest ancient structure south of the Sahara
2. conical tower (10 m, solid) inside the enclosure, next to a narrow parallel passage
3. chevron/zigzag pattern band along the top of the outer wall on the south-east
4. rounded wall ends at entrances, no corners
5. Hill Complex ruins on the granite hill 700 m north (walls merged with boulders)
6. Valley ruins between them

- From far away: A low grey stone oval in savanna, a granite kopje with ruins behind.
- At street level: Towering curved grey walls of neat stone courses, narrow passages, the conical tower.

## Surroundings

- savanna grassland and msasa trees
- granite hill (Hill Complex) to the north
- Lake Mutirikwi to the east

## How OSM maps it

- node 2492683868: historic=archaeological_site
- way 1566895497: historic=archaeological_site
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Expected historic=archaeological_site area; walls possibly as barrier=wall ways. No building heights. Hero model needed.

## Reference views

- Aerial: oval enclosure with the conical tower inside.
- Inside the parallel passage: two high curving walls.
- Photos: https://commons.wikimedia.org/wiki/Category:Great_Zimbabwe

## SM64 modelling notes

- Budget: near ~2000 tris, far ~200 tris
- Near LOD: oval wall as 48-segment thick band with varying height, inner walls, cone tower
- Far LOD: low oval band
- Geometry vs texture: Walls geometry; courses and chevron texture.
- Textures:
  - `zim_drystone` 64x32: granite block courses
  - `zim_chevron` 64x16: zigzag pattern band
- Scale and gameplay: Fits 1:1. Walls 11 m high make a nice maze; tower top for a star.

## Uncertain

- Coordinate is the site point; Great Enclosure is around -20.274, 30.934 and Hill Complex north of it: take from OSM.
- Dimensions approximate.

## Sources

- https://en.wikipedia.org/wiki/Great_Zimbabwe
- https://www.wikidata.org/wiki/Q209217
- https://www.openstreetmap.org/node/2492683868
- https://www.openstreetmap.org/way/1566895497
- Fame: 228927 English Wikipedia page views in 2025, 75 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/great_zimbabwe.mjs` -> `web/assets/landmarks/great_zimbabwe.e64lm` (22 KB); triangles near 608 / mid 363 / far 188, collision 328.
- Elliptical dry-stone wall with battered faces, chevron frieze on the high stretch, parallel passage, conical tower. Anchored on the wall way 335665013 (the research point is the site node 360 m away).
- Sheets: out/look/landmarks/great_zimbabwe_model.png; in game: out/look/landmarks/ingame_zimbabwe_great_enclosure.jpg (world places zimbabwe_great_enclosure).
