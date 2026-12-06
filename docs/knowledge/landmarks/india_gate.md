# India Gate

Tier 3 · monument · New Delhi, IN (Asia) · local name: इंडिया गेट (hi)

## Location and orientation

- Centre: 28.6129, 77.2293 (OSM outline centre is 19 m away)
- Main axis bearing: 2.3° (osm way/361709652 min-area rectangle)
- OSM outline, minimum-area rectangle: 27.3 m x 17.7 m, long side at 2.3°
- Main facade faces: 90°
- Wikidata: [Q245347](https://www.wikidata.org/wiki/Q245347) · Wikipedia: https://en.wikipedia.org/wiki/India_Gate · Commons: https://commons.wikimedia.org/wiki/Category:India_Gate
- OSM: [way 361709652](https://www.openstreetmap.org/way/361709652) (outline)

## Dimensions

- Height: 42 m · footprint: 30 x 10 m
- arch opening: ~ 27 m
- arch width: 9.1 m
- Wikidata says: height [42.0] (m)

## Materials and colours

- red and pale buff sandstone (Bharatpur)
- granite
- sandstone buff: `#d3b991`
- sandstone red: `#a2553b`
- shadow: `#8a7258`
- lawns: `#5f8a3d`

## Defining features (most recognisable first)

1. tall single triumphal arch in buff sandstone on a red sandstone base
2. "INDIA" inscription on the attic and names of soldiers on the walls
3. shallow domed bowl on the top
4. stepped attic
5. Amar Jawan Jyoti flame under the arch
6. on the Kartavya Path axis between lawns, with the chhatri canopy to the east

- From far away: Huge pale arch at the end of a long avenue.
- At street level: Arch with inscriptions, lawns and canopy.

## Surroundings

- Kartavya Path (Rajpath) to the west
- National War Memorial
- canopy with Netaji statue to the east

## How OSM maps it

- way 361709652: building:part=government, historic=monument, tourism=attraction, memorial=war_memorial, roof:shape=gabled
- building:part ways within 250 m of the Wikidata point: 7 (7 with height, max 45.0 m)

## Reference views

- Looking east along Kartavya Path at the arch
- At night lit with the flame
- Photos: https://commons.wikimedia.org/wiki/Category:India_Gate

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Simple geometry ~800 tris.
- Textures:
  - `buff_sandstone` 64x64: pale sandstone blocks with inscription bands
- Scale and gameplay: 42 m: 1:1.

## Uncertain

- footprint approximate
- curated axis 90.0 deg differs by 88 deg from the OSM outline's 2.3 deg; the OSM value is used

## Sources

- https://en.wikipedia.org/wiki/India_Gate
- https://www.wikidata.org/wiki/Q245347
- https://www.openstreetmap.org/way/361709652
- Fame: 292970 English Wikipedia page views in 2025, 51 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/india_gate.mjs` (Dec 2026). India Gate, New Delhi (1931, Edwin Lutyens): a 42 m triumphal arch of buff Bharatpur sandstone on a red sandstone base; the great round arch (9.1 m wide) opening east-west, smaller arches north-south, the inscribed cornice and the stepped attic with INDIA on it, the shallow domed bowl on top. Outline from OSM (way 361709652).

- Triangles near / mid / far: 398 / 206 / 184; collision 30; asset 8.6 KB.
- LOD switch distances: 45 / 120 / 260 m.
