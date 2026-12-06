# Osaka Castle

Tier 3 · castle · Osaka, JP (Asia) · local name: 大阪城 (ja)

## Location and orientation

- Centre: 34.68726, 135.52583 (OSM outline centre is 6 m away)
- Main axis bearing: 5.3° (osm way/34619038 min-area rectangle)
- OSM outline, minimum-area rectangle: 41.5 m x 37.4 m, long side at 5.3°
- Main facade faces: 180°
- Wikidata: [Q321242](https://www.wikidata.org/wiki/Q321242) · Wikipedia: https://en.wikipedia.org/wiki/Osaka_Castle · Commons: https://commons.wikimedia.org/wiki/Category:Osaka_Castle
- OSM: [node 3127015507](https://www.openstreetmap.org/node/3127015507) (node), [way 34619038](https://www.openstreetmap.org/way/34619038) (outline), [way 1550234049](https://www.openstreetmap.org/way/1550234049) (area)

## Dimensions

- Height: 55 m · footprint: 30 x 35 m
- stone base: 13.5 m
- keep above base: 41.5 m
- total: 55 m
- floors: 8 m
- outer roofs: 5 m
- inner moat width: ~70 m

## Materials and colours

- reinforced concrete reconstruction (1931) with white plaster finish
- green copper roof tiles
- gold leaf ornaments
- plaster: `#f2f1ec`
- roof green: `#5a8f79`
- roof green dark: `#3f6b5b`
- gold: `#d6a736`
- stone: `#9b948a`
- moat: `#4d6b62`

## Defining features (most recognisable first)

1. white keep with green (verdigris copper) roofs in 5 tiers
2. gold ornaments: golden tigers on the top tier walls, golden shachihoko on the roof ridge
3. gold-trimmed gables (kara-hafu, chidori-hafu)
4. top storey walls painted black with gold tigers and cranes
5. enormous dry-stone walls and wide water moats around

- From far away: White and green castle with gold glints above stone walls and a park.
- At street level: Huge stone wall with a moat; tiered green roofs above.

## Surroundings

- Osaka Castle Park (106 ha)
- inner and outer moats
- OBP business towers to the east

## How OSM maps it

- node 3127015507: historic=memorial
- way 34619038: building=yes, historic=castle, height=58, building:levels=8
- way 1550234049: historic=castle
- building:part ways within 250 m of the Wikidata point: 6 (0 with height)

## Reference views

- From the inner moat looking up at the keep above stone walls
- Photos: https://commons.wikimedia.org/wiki/Category:Osaka_Castle

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Same kit as himeji_castle with green roofs and gold accents.
- Textures:
  - `jp_castle_plaster` 32x32: shared
  - `copper_roof_green` 64x64: green copper tiles
  - `gold_tiger_panel` 32x32: black panel with gold tiger
- Scale and gameplay: 55 m: 1:1.

## Sources

- https://www.osakacastle.net/english/
- https://en.wikipedia.org/wiki/Osaka_Castle
- https://www.wikidata.org/wiki/Q321242
- https://www.openstreetmap.org/node/3127015507
- https://www.openstreetmap.org/way/34619038
- https://www.openstreetmap.org/way/1550234049
- Fame: 279508 English Wikipedia page views in 2025, 52 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/osaka_castle.mjs` (Dec 2026). Osaka Castle, the main keep (1931 reconstruction): 55 m on its 13.5 m stone base -- white walls, five tiers of green (verdigris copper) roofs with gold-trimmed chidori and kara gables, the top storey painted black with gold tigers and cranes, the golden shachihoko on the ridge. OSM way 34619038 (41.5 x 37.4 m; bearing 5.3).

- Triangles near / mid / far: 1128 / 550 / 286; collision 38; asset 29.6 KB.
- LOD switch distances: 50 / 130 / 280 m.
