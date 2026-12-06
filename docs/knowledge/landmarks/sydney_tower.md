# Sydney Tower

Tier 3 · tower · Sydney, AU (Oceania) · local name: Sydney Tower (Sydney Tower Eye, Centrepoint Tower) (en)

## Location and orientation

- Centre: -33.870278, 151.208889 (OSM outline centre is 24 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 29.3 m x 29.0 m, long side at 91.9°
- Main facade faces: n/a
- Wikidata: [Q827268](https://www.wikidata.org/wiki/Q827268) · Wikipedia: https://en.wikipedia.org/wiki/Sydney_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Sydney_Tower
- OSM: [way 197801072](https://www.openstreetmap.org/way/197801072) (outline)

## Dimensions

- Height: 309 m · footprint: 30 x 30 m · **does not fit 1:1** (see SM64 notes)
- turret base: 250 m
- observation deck: 250 m
- turret top: 270 m
- spire top: 309 m
- podium top: 45 m
- shaft diameter: approx. 7
- turret diameter: approx. 30
- cables: 56 m
- Wikidata says: height [306.0] (m)

## Materials and colours

- steel shaft surrounded by 56 steel cables
- gold-anodized turret glazing
- shaft: `#b9babb`
- cables: `#8d8f91`
- turret gold: `#c8a24a`
- turret glass: `#6b5c3a`
- spire: `#d8d8d8`

## Defining features (most recognisable first)

1. slim cylindrical shaft rising from the Westfield/Centrepoint podium
2. golden 4-storey turret (like a basket/wheat sheaf) high up at ~250-270 m
3. 56 steel cables wrapping the shaft from podium to turret (hyperboloid cable net)
4. spire/antenna above the turret to 309 m
5. Skywalk platform around the turret roof

- From far away: Needle with a gold drum near the top, Sydney's tallest structure in the CBD skyline.
- At street level: Seen from Pitt Street Mall: shaft coming out of the shopping centre roof, cable net converging upward.

## Surroundings

- Pitt Street Mall and Market Street
- Hyde Park to the east
- CBD towers around

## How OSM maps it

- way 197801072: building:part=yes, man_made=tower, tower:type=observation, tourism=attraction, height=270, min_height=240, building:levels=4, building:colour=gold, building:material=glass, layer=2
- building:part ways within 250 m of the Wikidata point: 57 (7 with height, max 309.0 m), colours SaddleBrown, peru
- Notes: Expected man_made=tower/building outline on the podium. Generator would draw a thin extruded block; hero model needed.

## Reference views

- From Hyde Park: the gold turret above the treeline.
- From Circular Quay: on the skyline.
- Photos: https://commons.wikimedia.org/wiki/Category:Sydney_Tower

## SM64 modelling notes

- Budget: near ~2500 tris, far ~200 tris
- Near LOD: shaft cylinder 12 sides, cable net as alpha hyperboloid quads, turret 16-sided stacked rings, spire
- Far LOD: cylinder + gold drum + spire
- Geometry vs texture: Shaft, turret, spire geometry; cable net alpha texture.
- Textures:
  - `sydneytower_turret` 64x32: gold glazed bands
  - `cable_net` 32x64: crossing cables alpha
- Scale and gameplay: 309 m exceeds the vertical room (~260 m): scale uniformly; keep the turret at 81-87 % of the height.

## Uncertain

- Turret dimensions and exact deck heights approximate.

## Sources

- https://en.wikipedia.org/wiki/Sydney_Tower
- https://www.wikidata.org/wiki/Q827268
- https://www.openstreetmap.org/way/197801072
- Fame: 61936 English Wikipedia page views in 2025, 32 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/sydney_tower.mjs` -> `web/assets/landmarks/sydney_tower.e64lm` (19 KB); triangles near 812 / mid 428 / far 198, collision 32.
- Podium block, shaft in a cut-out cable hyperboloid, gold turret, spire; unitsPerM 32.
- Sheets: out/look/landmarks/sydney_tower_model.png; in game: out/look/landmarks/ingame_sydney_tower.jpg (world places sydney_tower).
