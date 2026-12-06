# Melbourne Cricket Ground

Tier 3 · stadium · Melbourne, AU (Oceania) · local name: Melbourne Cricket Ground (MCG) (en)

## Location and orientation

- Centre: -37.819967, 144.983449 (OSM outline centre is 11 m away)
- Main axis bearing: 132° (osm way/210337258 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 342.1 m x 316.0 m, long side at 132.0°
- Main facade faces: n/a
- Wikidata: [Q330136](https://www.wikidata.org/wiki/Q330136) · Wikipedia: https://en.wikipedia.org/wiki/Melbourne_Cricket_Ground · Commons: https://commons.wikimedia.org/wiki/Category:Melbourne_Cricket_Ground
- OSM: [way 210337258](https://www.openstreetmap.org/way/210337258) (area)

## Dimensions

- Height: 75 m · footprint: 260 x 290 m · **does not fit 1:1** (see SM64 notes)
- light towers: 75 m
- stand roofs: 45 m
- capacity: 100024 m
- oval playing field: 171 x 146

## Materials and colours

- concrete and steel stands of different eras (Great Southern Stand, Olympic stands, Members' Reserve)
- white steel roofs
- six tall light towers
- roof: `#eef0f0`
- concrete: `#cfccc5`
- seats mixed: `#3a5f8a`
- grass: `#5c9e44`
- light towers: `#d9d9d6`

## Defining features (most recognisable first)

1. oval (not rectangular) playing field with cricket pitch in the middle - field oval 171 x 146 m
2. continuous ring of tall stands, 3-5 tiers, with white sloping roofs that vary between the stands
3. six very tall lighting towers with banks of floodlights leaning over the roof
4. Members' Reserve stand with heritage elements on the west
5. Yarra Park lawns and trees around

- From far away: A big round ring of white roofs with six thin light towers sticking up.
- At street level: Ramped concourses, glass and concrete stand backs among Yarra Park gum trees.

## Surroundings

- Yarra Park parkland and trees around
- Melbourne Park tennis (Rod Laver Arena) to the south across rail lines
- Richmond rail yards and Jolimont station to the north-west
- Melbourne CBD skyline to the west

## How OSM maps it

- way 210337258: leisure=stadium
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Expected leisure=stadium plus building outlines for stands. Replace with hero model; keep oval as grass.

## Reference views

- From Yarra Park: stand backs and light towers.
- Aerial: oval field, ring of white roofs.
- Photos: https://commons.wikimedia.org/wiki/Category:Melbourne_Cricket_Ground

## SM64 modelling notes

- Budget: near ~3500 tris, far ~300 tris
- Near LOD: ring of stand segments with stepped tiers, roof ring, 6 light towers with head panels
- Far LOD: ring drum + 6 thin quads
- Geometry vs texture: Stands, roofs, towers geometry; light banks and seats textured.
- Textures:
  - `mcg_stand_back` 64x64: glass and concrete concourse levels
  - `mcg_floodlight` 32x32: light bank grid
  - `mcg_seats` 64x32: seat rows in the club colour with aisle stripes, tiled along each tier
  - `pitch_grass` 64x64: mown stripes in two greens (#4f8f3a / #5c9e44), white lines as separate thin quads
- Scale and gameplay: Fits 1:1 (light towers 75 m).

## Uncertain

- Footprint approximate; light tower count six (verify).

## Sources

- https://en.wikipedia.org/wiki/Melbourne_Cricket_Ground
- https://www.wikidata.org/wiki/Q330136
- https://www.openstreetmap.org/way/210337258
- Fame: 316983 English Wikipedia page views in 2025, 48 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/mcg.mjs` -> `web/assets/landmarks/mcg.e64lm` (55 KB); triangles near 2755 / mid 1355 / far 360, collision 418.
- lib/stadium.mjs bowl (facade ring, stands in sections, roof ring, oval field) with the cricket pitch and the six leaning light towers; placed by its anchor. A generic bowl: the stands do not vary per stand yet.
- Sheets: out/look/landmarks/mcg_model.png; in game: out/look/landmarks/ingame_melbourne_mcg.jpg (world places melbourne_mcg).
