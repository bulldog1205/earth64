# Hollywood Sign

Tier 2 · sign · Los Angeles, US (North America) · local name: Hollywood Sign (en)

## Location and orientation

- Centre: 34.1341, -118.32169
- Main axis bearing: none (symmetric or unknown)
- Main facade faces: 200°
- Wikidata: [Q180376](https://www.wikidata.org/wiki/Q180376) · Wikipedia: https://en.wikipedia.org/wiki/Hollywood_Sign · Commons: https://commons.wikimedia.org/wiki/Category:Hollywood_Sign
- OSM: [node 3204926589](https://www.openstreetmap.org/node/3204926589) (node), [relation 1706337](https://www.openstreetmap.org/relation/1706337) (site)

## Dimensions

- Height: 13.7 m · footprint: 5 x 107 m
- letters: 13.7 m
- total length: 107 m
- letter width avg: 10 m
- elevation: 480 m
- Wikidata says: height [13.41], length [107.29] (m)

## Materials and colours

- painted sheet metal on steel scaffolding
- letters: `#f3f3f0`
- scaffold: `#6a6a66`
- chaparral: `#8a8458`
- dry grass: `#b9a473`

## Defining features (most recognisable first)

1. the word HOLLYWOOD in 9 white capital letters, 13.7 m tall, spaced along a steep slope
2. letters set at slightly different heights following the ridge
3. steel scaffolding visible behind the letters
4. chaparral-covered south slope of Mount Lee

- From far away: White letters on a brown hillside.
- At street level: Not reachable: seen from the city or trails.

## Surroundings

- Mount Lee summit with antennas above
- Griffith Park
- Lake Hollywood below

## How OSM maps it

- node 3204926589: tourism=attraction
- relation 1706337: man_made=sign, historic=monument, tourism=attraction, type=site
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Probably a way along the letters (tourism=attraction).

## Reference views

- From Lake Hollywood Park.
- From Griffith Observatory.
- Photos: https://commons.wikimedia.org/wiki/Category:Hollywood_Sign

## SM64 modelling notes

- Budget: near ~800 tris, far ~60 tris
- Near LOD: 9 extruded letters + scaffold
- Far LOD: one textured card per letter
- Geometry vs texture: Letters geometry near.
- Textures:
  - `hollywood_letters` 64x64: letters baked for far LOD
- Scale and gameplay: Fits 1:1.

## Uncertain

- front_deg ~200 (faces SSW to the city)

## Sources

- https://en.wikipedia.org/wiki/Hollywood_Sign
- https://www.wikidata.org/wiki/Q180376
- https://www.openstreetmap.org/node/3204926589
- https://www.openstreetmap.org/relation/1706337
- Fame: 415219 English Wikipedia page views in 2025, 43 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/hollywood_sign.mjs` -> `web/assets/landmarks/hollywood_sign.e64lm` (30 KB); triangles near 1160 / mid 968 / far 452, collision 90.
- Block letters from bars and slanted strokes (beam), O / D as stroke chains, scaffolds and posts reaching 20 m down the slope; flatten false.
- Sheets: out/look/landmarks/hollywood_sign_model.png; in game: out/look/landmarks/ingame_la_hollywood_sign.jpg (world places la_hollywood_sign).
