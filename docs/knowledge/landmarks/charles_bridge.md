# Charles Bridge

Tier 2 · bridge · Prague, CZ (Europe) · local name: Karlův most (cs)

## Location and orientation

- Centre: 50.08647, 14.4114 (OSM outline centre is 57 m away)
- Main axis bearing: 102.6° (osm way/119016167 min-area rectangle)
- OSM outline, minimum-area rectangle: 502.4 m x 32.1 m, long side at 102.6°
- Main facade faces: n/a
- Wikidata: [Q204871](https://www.wikidata.org/wiki/Q204871) · Wikipedia: https://en.wikipedia.org/wiki/Charles_Bridge · Commons: https://commons.wikimedia.org/wiki/Category:Charles_Bridge
- OSM: [way 119016167](https://www.openstreetmap.org/way/119016167) (outline), [relation 1951784](https://www.openstreetmap.org/relation/1951784) (area); plus 5 road/path ways tagged with the same wikidata id (the deck lanes)

## Dimensions

- Height: 47 m · footprint: 9.5 x 516 m · **does not fit 1:1** (see SM64 notes)
- deck above water: 13 m
- old town bridge tower: 47 m
- lesser town towers: [30, 44] m
- length: 515.76 m
- width: 9.5 m
- arches: 16 m
- statues: 30 m
- Wikidata says: height [13.0], width [9.5], length [515.76] (m)

## Materials and colours

- Bohemian sandstone (darkened)
- sandstone: `#77705f`
- sandstone light: `#a49a83`
- tower roof slate: `#3f4448`
- statues dark: `#3a3833`
- cobbles: `#7f786c`
- water: `#55665e`

## Defining features (most recognisable first)

1. long low stone arch bridge with 16 arches on massive piers with icebreakers
2. row of 30 dark Baroque statues on the parapets (15 per side)
3. Old Town Bridge Tower at the east end: Gothic tower with a steep dark slate roof and corner turrets
4. two Lesser Town towers (one tall, one short) linked by a gate at the west end
5. pedestrian deck with cobbles and street lamps, crowded

- From far away: A long dark bridge with statue bumps and gothic towers at both ends, Prague Castle on the hill behind.
- At street level: Walking between darkened statues, gothic gate towers ahead.

## Surroundings

- Vltava river (~300 m wide here)
- Kampa island under the western arches
- Prague Castle on the hill to the NW

## How OSM maps it

- 5 highway/railway ways carry the wikidata tag (deck lanes; not listed)
- way 119016167: man_made=bridge, bridge:structure=arch, historic=yes, tourism=attraction, layer=1
- relation 1951784: historic=yes, tourism=attraction, type=bridge
- building:part ways within 250 m of the Wikidata point: 43 (24 with height, max 53.0 m), colours copper, goldenrod, gray, sand

## Reference views

- From the Old Town bank (Smetanovo nabrezi) looking NW with the castle behind.
- Photos: https://commons.wikimedia.org/wiki/Category:Charles_Bridge

## SM64 modelling notes

- Budget: near ~4000 tris, far ~300 tris
- Near LOD: deck + 16 arch spans, piers with cutwaters, 30 statue meshes (~60 tris) or billboards, two tower hero models
- Far LOD: deck strip + towers
- Geometry vs texture: Arches, deck, towers geometry; statues billboards in far, meshes near.
- Textures:
  - `charles_stone` 64x64: dark sandstone blocks
  - `baroque_statue` 32x64: statue billboard, alpha
  - `gothic_tower_front` 64x64: bridge tower facade with sculpture
- Scale and gameplay: 516 m long: longer than a 300 m level; model the whole but let the level clip it, keep towers if they fall inside.

## Uncertain

- Axis left to OSM (bridge way).

## Model notes

`tools/landmarks/models/charles_bridge.mjs` -> `web/assets/landmarks/charles_bridge.e64lm` (78 KB): near 4718 / mid 1942 / far 938 triangles, 44 collision triangles.

- Modelled: the 500 m deck on 16 arches with vaults and pier icebreakers, the cobbled deck with parapets 13 m above the water, 30 dark statues on pedestals, the Old Town Bridge Tower with its gate, steep roof and turrets, the two Lesser Town towers with the gate between.
- Simplified / left out: the slight bend of the bridge is straightened; the deck is level; flatten: false. Longer than most levels: the rectangle clips it (long bridges are one model).
- Frame and fit: x along the bridge (east, compass 102.6 deg), bearing 12.6, the research point at the middle.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/Charles_Bridge
- https://www.wikidata.org/wiki/Q204871
- https://www.openstreetmap.org/way/4053134
- https://www.openstreetmap.org/way/93480380
- https://www.openstreetmap.org/way/93480389
- Fame: 159130 English Wikipedia page views in 2025, 62 Wikipedia language editions
