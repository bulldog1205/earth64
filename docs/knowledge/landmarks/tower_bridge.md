# Tower Bridge

Tier 1 · bridge · London, GB (Europe) · local name: Tower Bridge (en)

## Location and orientation

- Centre: 51.50546, -0.07536 (OSM outline centre is 15 m away)
- Main axis bearing: 22.7° (osm way/378541210 min-area rectangle)
- OSM outline, minimum-area rectangle: 319.2 m x 19.6 m, long side at 22.7°
- Main facade faces: n/a
- Wikidata: [Q83125](https://www.wikidata.org/wiki/Q83125) · Wikipedia: https://en.wikipedia.org/wiki/Tower_Bridge · Commons: https://commons.wikimedia.org/wiki/Category:Tower_Bridge
- OSM: [node 2079674503](https://www.openstreetmap.org/node/2079674503) (node), [way 378541210](https://www.openstreetmap.org/way/378541210) (outline), [relation 5641637](https://www.openstreetmap.org/relation/5641637) (area)

## Dimensions

- Height: 65 m · footprint: 30 x 244 m
- towers: 65 m
- high walkways: 42 m
- road deck above high water: 8.6 m
- tower pier top: 10 m
- total length: 244 m
- central span between towers: 61 m
- side suspension spans: 82 m
- bascule opening angle deg: 86 m
- Wikidata says: height [65.0], length [244.0] (m)

## Materials and colours

- steel frame clad in Cornish granite and Portland stone
- painted steel
- stone: `#c9c1ae`
- granite: `#9b968c`
- steel blue: `#5d8fc0`
- steel white: `#f0f0ec`
- roof slate: `#4b5560`
- water: `#5f6b5e`

## Defining features (most recognisable first)

1. two tall Victorian Gothic towers standing in the river, each with four corner turrets with pointed slate roofs
2. two high-level horizontal walkways linking the tower tops (42 m), with lattice girders
3. central bascule road deck that opens upward in two leaves
4. curved suspension chains on the side spans painted pale blue and white, running from the towers to smaller abutment towers
5. tall arched pointed windows in the towers
6. light blue + white colour scheme on all steelwork

- From far away: Two gothic towers with pointed turrets joined at the top by a bar, sagging blue chains to the shores.
- At street level: Driving/walking the deck between the stone tower piers, blue railing, bascule gaps.

## Surroundings

- the Thames (~250 m wide)
- Tower of London on the north bank west of the bridge
- City Hall / More London on the south bank

## How OSM maps it

- node 2079674503: historic=monument, tourism=attraction
- way 378541210: man_made=bridge, bridge:structure=suspension, layer=1
- relation 5641637: type=bridge
- building:part ways within 250 m of the Wikidata point: 249 (246 with height, max 65.0 m), colours #aaaaaa, #bbaaaa, #ccaa88, #cccccc, #dfd8bf, lightblue
- Notes: Tagged with the wikidata id: node 2079674503 (historic=monument); way 378541210 (man_made=bridge); relation 5641637 (). 249 building:part ways within 250 m (246 with height).

## Reference views

- From the Tower of London wharf looking E/SE.
- From the river looking along the axis with the bascules raised.
- Photos: https://commons.wikimedia.org/wiki/Category:Tower_Bridge

## SM64 modelling notes

- Budget: near ~5000 tris, far ~400 tris
- Near LOD: towers with turrets and windows, walkways with lattice alpha, chains as curved boxes (12 segments), deck and bascules
- Far LOD: 2 tower boxes + walkway bar + deck + chain strips
- Geometry vs texture: Towers, turrets, walkways, chains, deck geometry; window tracery and lattice as textures.
- Textures:
  - `tb_tower_stone` 64x64: granite/Portland stone with gothic windows
  - `tb_lattice_blue` 64x32: blue walkway lattice, alpha
  - `slate_roof` 32x32: grey slate
- Scale and gameplay: Fits 1:1. Ideal gameplay: bascules as moving platforms that open (SM64 rotating platforms), walkways as a high course; deck must sit over a water plane.

## Uncertain

- Bascule opening angle commonly given as 86 degrees.
- curated axis 2 deg differs by 21 deg from the OSM outline's 22.7 deg; the OSM value is used

## Model notes

`tools/landmarks/models/tower_bridge.mjs` -> `web/assets/landmarks/tower_bridge.e64lm` (54 KB): near 2216 / mid 1564 / far 708 triangles, 186 collision triangles.

- Modelled: the two Gothic towers on boat-shaped granite piers (faces with pointed windows, the road arch, corner turrets with slate cones, the steep central roof with lucarnes and finial), the two lattice walkways at 40-45 m (walkable), the road deck with railings through the bascule span and the side spans, the curved suspension chains with hangers, the abutment towers and the embankments.
- Simplified / left out: the bascules are closed; the deck ends at deck height (the approaches meet the scene's roads).
- Frame and fit: x along the bridge (north bank at +x, compass 22.7 deg), bearing -67.3, flatten: false; footprint = OSM way 378541210 (320 x 20 m).
- Measured: fit IoU 0.79 vs the scene's OSM buildings, outline distance 2.21 m, 28 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 29.9 (26.6), close 29.9 (26.9), mid 29.9 (19.1), overview 29.9 (25.9); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 101/101, kicks 6/6, swim_ok 2/2 (world suite place `london_towerbridge`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Tower_Bridge
- https://www.wikidata.org/wiki/Q83125
- https://www.openstreetmap.org/node/2079674503
- https://www.openstreetmap.org/way/378541210
- https://www.openstreetmap.org/relation/5641637
- Fame: 380998 English Wikipedia page views in 2025, 86 Wikipedia language editions
