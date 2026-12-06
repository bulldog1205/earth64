# Cayan Tower

Tier 3 · skyscraper · Dubai Marina, AE (Asia) · local name: برج كيان (ar)

## Location and orientation

- Centre: 25.0869, 55.1452 (OSM outline centre is 3 m away)
- Main axis bearing: 39.6° (osm way/195527255 min-area rectangle)
- OSM outline, minimum-area rectangle: 40.0 m x 36.9 m, long side at 39.6°
- Main facade faces: n/a
- Wikidata: [Q391648](https://www.wikidata.org/wiki/Q391648) · Wikipedia: https://en.wikipedia.org/wiki/Cayan_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Cayan_Tower%2C_Dubai
- OSM: [way 195527255](https://www.openstreetmap.org/way/195527255) (outline)

## Dimensions

- Height: 306.4 m · footprint: 40 x 40 m · **does not fit 1:1** (see SM64 notes)
- floors: 75 m
- twist deg: 90 m
- rotation per floor deg: 1.2 m
- Wikidata says: height [306.4] (m)

## Materials and colours

- glass
- light aluminium/precast panels with recessed vertical window slots
- cladding: `#dedcd5`
- glass: `#6f8794`
- shadow: `#9a9a95`
- marina: `#3e7d8c`

## Defining features (most recognisable first)

1. square-ish tower twisting 90 degrees from bottom to top (1.2 deg per floor)
2. facade of pale panels with vertical recessed window strips that spiral with the twist
3. smooth corners, no setbacks
4. stands on the marina waterfront

- From far away: A cream helix: a square tower wrung like a towel.
- At street level: Spiralling pale ribs rising from the marina promenade.

## Surroundings

- Dubai Marina canal (east side)
- Marina Walk promenade
- Princess Tower and other Marina supertalls

## How OSM maps it

- way 195527255: building=apartments, height=306.4, building:levels=73
- building:part ways within 250 m of the Wikidata point: 10 (10 with height, max 414.0 m), colours #A69992, #f0f0f0, blue

## Reference views

- From the Marina canal looking at the twist
- From a boat in the marina at night
- Photos: https://commons.wikimedia.org/wiki/Category:Cayan_Tower%2C_Dubai

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Loft of rotating squares (20 rings) with the panel texture.
- Textures:
  - `cayan_panel` 32x64: pale panel with recessed vertical window slot
- Scale and gameplay: 306 m: scale to fit. ~800 m from the dubai_marina test place centre: a skyline object there.

## Uncertain

- plan size approximate

## Sources

- https://en.wikipedia.org/wiki/Cayan_Tower
- https://www.wikidata.org/wiki/Q391648
- https://www.openstreetmap.org/way/195527255
- Fame: 33213 English Wikipedia page views in 2025, 33 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/cayan_tower.mjs` (Dec 2026). Cayan Tower, Dubai Marina (2013, SOM): 306 m, 75 storeys, a square tower with softened corners twisting 90 degrees from the bottom to the top (1.2 degrees a floor); pale panels with recessed vertical window strips that spiral with the twist; no setbacks. Plan from OSM (way 195527255; bearing 39.6).

- Triangles near / mid / far: 462 / 134 / 34; collision 46; asset 15.9 KB.
- LOD switch distances: 70 / 180 / 420 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
