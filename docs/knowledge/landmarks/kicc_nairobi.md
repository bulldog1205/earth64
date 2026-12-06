# Kenyatta International Convention Centre

Tier 3 · government · Nairobi, KE (Africa) · local name: Kituo cha Kimataifa cha Mikutano cha Kenyatta (sw)

## Location and orientation

- Centre: -1.28861, 36.82306 (OSM outline centre is 22 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 136.8 m x 99.5 m, long side at 63.6°
- Main facade faces: n/a
- Wikidata: [Q3272625](https://www.wikidata.org/wiki/Q3272625) · Wikipedia: https://en.wikipedia.org/wiki/Kenyatta_International_Convention_Centre · Commons: https://commons.wikimedia.org/wiki/Category:Kenyatta_International_Conference_Centre
- OSM: [relation 21279654](https://www.openstreetmap.org/relation/21279654) (area)

## Dimensions

- Height: 105 m · footprint: 30 x 30 m
- tower: 105 m
- helipad crown: 100 m
- amphitheatre cone: 25 m
- floors: 28 m
- tower diameter: 30 m
- Wikidata says: height [105.0] (m)

## Materials and colours

- concrete cylinder with terracotta-coloured vertical fins
- amphitheatre with conical terracotta-red roof
- tower fins: `#a5583c`
- tower glass: `#3d3a36`
- cone roof: `#9c4a35`
- plaza paving: `#cfc5b0`
- grass: `#6b8f45`

## Defining features (most recognisable first)

1. cylindrical 28-storey tower with dense vertical red-brown fins
2. mushroom/disc crown with a revolving restaurant and rooftop helipad
3. next to it a conical amphitheatre roof shaped like a traditional African hut
4. courtyard with the Jomo Kenyatta statue facing the city square

- From far away: A round finned tower with a flat disc top beside a red cone.
- At street level: Terracotta fins, the cone hall, flag poles.

## Surroundings

- City Square, Parliament and Law Courts nearby
- Nairobi CBD towers

## How OSM maps it

- relation 21279654: type=building
- building:part ways within 250 m of the Wikidata point: 20 (20 with height, max 140.0 m), colours #474F5C, #665656, #7f8287, #824d49, #DFE1E6, #b50202
- Notes: Probably separate ways for the tower and the amphitheatre; Kibera test place is 6 km SW (far view only).

## Reference views

- From City Hall Way: tower and cone together.
- Rooftop helipad view of the city.
- Photos: https://commons.wikimedia.org/wiki/Category:Kenyatta_International_Conference_Centre

## SM64 modelling notes

- Budget: near ~2000 tris, far ~150 tris
- Near LOD: 24-sided cylinder, crown disc, 16-sided cone
- Far LOD: cylinder+disc+cone
- Geometry vs texture: Fins as texture except near crown.
- Textures:
  - `kicc_fins` 32x32: red vertical fins with dark slots
- Scale and gameplay: Fits 1:1.

## Uncertain

- tower diameter and crown height approximate

## Sources

- https://en.wikipedia.org/wiki/Kenyatta_International_Convention_Centre
- https://www.wikidata.org/wiki/Q3272625
- https://www.openstreetmap.org/relation/21279654
- Fame: 14078 English Wikipedia page views in 2025, 19 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/kicc_nairobi.mjs` -> `web/assets/landmarks/kicc_nairobi.e64lm` (20 KB); triangles near 792 / mid 472 / far 230, collision 78.
- Finned cylindrical tower with the saucer crown, the amphitheatre cone, podium.
- Sheets: out/look/landmarks/kicc_nairobi_model.png; in game: out/look/landmarks/ingame_nairobi_kicc.jpg (world places nairobi_kicc).
