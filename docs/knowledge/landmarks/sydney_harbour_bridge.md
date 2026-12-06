# Sydney Harbour Bridge

Tier 1 · bridge · Sydney, AU (Oceania) · local name: Sydney Harbour Bridge (en)

## Location and orientation

- Centre: -33.85223, 151.21068 (OSM outline centre is 58 m away)
- Main axis bearing: 22.4° (osm relation/3178788 min-area rectangle)
- OSM outline, minimum-area rectangle: 1484.3 m x 170.5 m, long side at 22.4°
- Main facade faces: n/a
- Wikidata: [Q54495](https://www.wikidata.org/wiki/Q54495) · Wikipedia: https://en.wikipedia.org/wiki/Sydney_Harbour_Bridge · Commons: https://commons.wikimedia.org/wiki/Category:Sydney_Harbour_Bridge
- OSM: [relation 3178788](https://www.openstreetmap.org/relation/3178788) (outline)

## Dimensions

- Height: 134 m · footprint: 48.8 x 1149 m · **does not fit 1:1** (see SM64 notes)
- arch top above water: 134 m
- deck above water: 49 m
- pylons: 89 m
- arch span: 503 m
- total length: 1149 m
- deck width: 48.8 m
- pylons: 4 m
- Wikidata says: height [134.0], width [48.8], length [1149.0] (m)

## Materials and colours

- silicon steel through-arch, painted grey
- granite-faced concrete pylons
- steel grey: `#6e7175`
- steel shadow: `#44474a`
- pylon granite: `#b8ab95`
- road: `#4a4a4a`
- water: `#2f6a8a`

## Defining features (most recognisable first)

1. huge steel through-arch (the 'Coathanger'): two parallel arches with top and bottom chords and dense diagonal truss bracing
2. deck hung from the arch by vertical hangers, carrying 8 lanes + 2 rail lines
3. four granite-faced pylons (two at each end), 89 m, purely decorative
4. grey colour, rivets
5. flags on the arch summit

- From far away: A massive grey arch spanning the harbour with stone pylons at each end.
- At street level: Granite pylons, truss beams overhead, busy deck.

## Surroundings

- Sydney Harbour
- The Rocks (S end)
- Milsons Point / Luna Park (N end)
- Opera House 1 km SE

## How OSM maps it

- relation 3178788: man_made=bridge, bridge:structure=arch, tourism=attraction, type=multipolygon, layer=1
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Bridge relation (Wikidata OSM relation 3178788) with road/rail ways; pylons separate ways. The generic generator draws only the deck.

## Reference views

- From the Opera House forecourt looking NW.
- From Milsons Point under the arch.
- Photos: https://commons.wikimedia.org/wiki/Category:Sydney_Harbour_Bridge

## SM64 modelling notes

- Budget: near ~5000 tris, far ~400 tris
- Near LOD: arch chords as boxes, truss as alpha, pylons 4 x 300
- Far LOD: arch strip + pylons
- Geometry vs texture: Chords geometry, bracing alpha texture.
- Textures:
  - `shb_truss` 64x64: diagonal truss alpha in grey steel
  - `shb_granite` 32x32: granite blocks
- Scale and gameplay: 1149 m long; at 1:1 the arch (503 m) does not fit a 300 m level: show from the Sydney Opera test place as distant geometry (it is ~1 km away), or scale.

## Uncertain

- axis ~ N-S (bearing from OSM)

## Sources

- https://en.wikipedia.org/wiki/Sydney_Harbour_Bridge
- https://www.wikidata.org/wiki/Q54495
- https://www.openstreetmap.org/relation/3178788
- Fame: 246007 English Wikipedia page views in 2025, 69 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/sydney_harbour_bridge.mjs` -> `web/assets/landmarks/sydney_harbour_bridge.e64lm` (99 KB); triangles near 5772 / mid 2762 / far 672, collision 304.
- Whole 1.13 km: two arch trusses (chords as tubes, cut-out web strips), hangers, lateral bracing, granite pylon pairs, approach trusses and piers. Axis from the OSM pylon pairs (27.7 deg; the road ways skew to 23.4).
- Sheets: out/look/landmarks/sydney_harbour_bridge_model.png; in game: out/look/landmarks/ingame_sydney_harbour_bridge.jpg (world places sydney_harbour_bridge).
