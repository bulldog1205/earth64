# One World Trade Center

Tier 2 · skyscraper · New York, US (North America) · local name: One World Trade Center (en)

## Location and orientation

- Centre: 40.713, -74.0132 (OSM outline centre is 5 m away)
- Main axis bearing: 27.2° (osm way/713565776 square-ish outline: edge bearing, 90-degree symmetric)
- OSM outline, minimum-area rectangle: 65.6 m x 64.7 m, long side at 117.2°
- Main facade faces: n/a
- Wikidata: [Q11245](https://www.wikidata.org/wiki/Q11245) · Wikipedia: https://en.wikipedia.org/wiki/One_World_Trade_Center · Commons: https://commons.wikimedia.org/wiki/Category:One_World_Trade_Center
- OSM: [node 4097207416](https://www.openstreetmap.org/node/4097207416) (node), [way 713565776](https://www.openstreetmap.org/way/713565776) (outline)

## Dimensions

- Height: 541.3 m · footprint: 61 x 61 m · **does not fit 1:1** (see SM64 notes)
- podium: 57 m
- roof: 417 m
- parapet: 417 m
- spire tip: 541.3 m
- base side: 61 m
- top side rotated: 45 m
- spire length: 124 m
- floors: 94 m
- Wikidata says: height [546.2, 541.3, 386.5] (m)

## Materials and colours

- reflective glass curtain wall
- stainless steel and glass prismatic fins on the podium
- glass: `#8fa6b8`
- glass dark: `#4f6070`
- podium fins: `#c9ced2`
- spire: `#d0d3d6`

## Defining features (most recognisable first)

1. square 61 m base that chamfers into 8 tall isosceles triangles, ending as a square rotated 45 deg at the top
2. octagonal cross-section at mid-height
3. plain reflective glass, sky-blue
4. 186-ft windowless podium wrapped in glass prismatic fins
5. parapet with a thin ring and 124 m spire with a circular maintenance ring

- From far away: A tapering glass obelisk with a needle, highest in Lower Manhattan.
- At street level: Glimmering fin-clad podium, 9/11 memorial pools next door.

## Surroundings

- 9/11 Memorial pools to the S
- Oculus to the E
- Hudson River 1 block W

## How OSM maps it

- node 4097207416: tourism=viewpoint
- way 713565776: building=commercial, tourism=attraction, height=417, roof:shape=flat, building:material=glass
- building:part ways within 250 m of the Wikidata point: 104 (104 with height, max 541.0 m), colours #5A5A5A, #5d8bd5, #6C4A43, #7A96A5, #8085a2, #858585, #97AE9E, #9F9281
- Notes: Wikidata OSM relation 3599882 with parts.

## Reference views

- From the Hudson (NJ side) at sunset.
- From the memorial plaza looking up the edges.
- Photos: https://commons.wikimedia.org/wiki/Category:One_World_Trade_Center

## SM64 modelling notes

- Budget: near ~2500 tris, far ~150 tris
- Near LOD: antiprism-like twisted geometry, podium, spire
- Far LOD: 8 triangles + spike
- Geometry vs texture: Simple geometry carries it; reflective sky texture.
- Textures:
  - `owtc_glass` 64x64: reflective glass grid with sky gradient
- Scale and gameplay: 541 m: scale (~0.45) to fit.

## Uncertain

- orientation: aligned to the WTC site grid; verify with OSM

## Sources

- https://en.wikipedia.org/wiki/One_World_Trade_Center
- https://www.wikidata.org/wiki/Q11245
- https://www.openstreetmap.org/node/4097207416
- https://www.openstreetmap.org/way/713565776
- Fame: 1021776 English Wikipedia page views in 2025, 74 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/one_world_trade_center.mjs` -> `web/assets/landmarks/one_world_trade_center.e64lm` (32 KB); triangles near 2276 / mid 1034 / far 102, collision 18.
- Podium with fins, the eight-triangle taper from the 65 m square to the turned top square, spire ring and mast; unitsPerM 32.
- Sheets: out/look/landmarks/one_world_trade_center_model.png; in game: out/look/landmarks/ingame_manhattan_wtc.jpg (world places manhattan_wtc).
