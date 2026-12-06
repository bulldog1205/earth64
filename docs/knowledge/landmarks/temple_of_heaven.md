# Temple of Heaven (Hall of Prayer for Good Harvests)

Tier 2 · temple · Beijing, CN (Asia) · local name: 天坛 祈年殿 (zh)

## Location and orientation

- Centre: 39.8822, 116.4066 (OSM outline centre is 130 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 1713.6 m x 1502.1 m, long side at 87.7°
- Main facade faces: 180°
- Wikidata: [Q125445](https://www.wikidata.org/wiki/Q125445) · Wikipedia: https://en.wikipedia.org/wiki/Temple_of_Heaven · Commons: https://commons.wikimedia.org/wiki/Category:Temple_of_Heaven
- OSM: [way 24824550](https://www.openstreetmap.org/way/24824550) (area)

## Dimensions

- Height: 38 m · footprint: 90 x 90 m
- altar terrace: 6 m
- hall ridge: 38 m
- hall above terrace: 32 m
- hall diameter: 32 m
- terrace tiers: 3 m
- terrace base diameter: 90 m
- roof tiers: 3 m
- inner columns: 4 m
- outer columns: 24 m
- danbi bridge length: 360 m

## Materials and colours

- timber hall
- blue glazed tiles
- white marble terrace
- roof blue: `#244f93`
- roof blue light: `#3e6fb5`
- column red: `#a5301f`
- bracket green: `#2b6b5e`
- gold finial: `#d4a637`
- marble: `#ece9e0`

## Defining features (most recognisable first)

1. round hall with 3 conical roof tiers of deep blue glazed tiles, crowned by a gilded ball finial
2. triple circular white marble terrace (Altar for Prayer) with carved balustrades and stair ramps on 4 sides
3. red columns and lattice doors, colourful bracket bands under each eave
4. square walled courtyard with gates around the round altar (heaven round, earth square)
5. Danbi bridge: raised 360 m walkway linking to the Imperial Vault of Heaven (smaller round blue hall)

- From far away: Blue triple umbrella on a white tiered wedding cake.
- At street level: White marble balustrades stepping up to a red-and-blue round pavilion with layered eaves.

## Surroundings

- huge park with cypress groves
- Imperial Vault of Heaven and Circular Mound Altar to the south on the axis
- long covered corridor to the east

## How OSM maps it

- way 24824550: historic=heritage, tourism=attraction, leisure=park, layer=1, boundary=protected_area
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From the south gate (Qinian gate) looking north: hall framed by the gate
- Photos: https://commons.wikimedia.org/wiki/Category:Temple_of_Heaven

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Geometry: 3 roof cones with upturned edges, drums between, terraces. Texture: tiles, brackets, doors.
- Textures:
  - `cn_blue_roof_tile` 64x64: deep blue glazed barrel tiles
  - `cn_dougong` 64x32: shared bracket frieze
  - `cn_marble_balustrade` 64x32: shared balustrade
- Scale and gameplay: 38 m: 1:1. Round terraces are fun walkable tiers; sits in a big park (open ground for a level).

## Sources

- https://whc.unesco.org/en/list/881/
- https://en.wikipedia.org/wiki/Temple_of_Heaven
- https://www.wikidata.org/wiki/Q125445
- https://www.openstreetmap.org/way/24824550
- Fame: 157170 English Wikipedia page views in 2025, 71 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/temple_of_heaven.mjs` (Dec 2026). The Temple of Heaven, Beijing (1420, the hall rebuilt 1889): the Hall of Prayer for Good Harvests (Qiniandian), a round timber hall 32 m across under three conical roofs of deep blue glazed tiles crowned by a gilded ball (38 m), red columns and lattice doors, painted bracket bands under each eave; on the three-tiered round white marble Altar for Prayer (90 m at the base, 6 m) with carved balustrades and stairs on the four sides, the carved stone ramp in the middle of the south stair. "Heaven round". OSM way 43921139 (the hall).

- Triangles near / mid / far: 2510 / 1318 / 424; collision 196; asset 60.2 KB.
- LOD switch distances: 55 / 140 / 300 m.
- In game: world place `beijing_temple_of_heaven`, fit IoU 0.95, outline distance 0.35 m, ares worst RSP 17.5 ms at the four landmark cameras (30 fps).
