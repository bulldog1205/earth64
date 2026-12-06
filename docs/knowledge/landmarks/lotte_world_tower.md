# Lotte World Tower

Tier 3 · skyscraper · Seoul (Songpa), KR (Asia) · local name: 롯데월드타워 (ko)

## Location and orientation

- Centre: 37.5125, 127.1025
- Main axis bearing: none (symmetric or unknown)
- Main facade faces: n/a
- Wikidata: [Q494895](https://www.wikidata.org/wiki/Q494895) · Wikipedia: https://en.wikipedia.org/wiki/Lotte_World_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Lotte_World_Tower
- OSM: [node 5162137574](https://www.openstreetmap.org/node/5162137574) (node), [node 12520558001](https://www.openstreetmap.org/node/12520558001) (node)

## Dimensions

- Height: 554.5 m · footprint: 69 x 69 m · **does not fit 1:1** (see SM64 notes)
- seoul sky observatory: ~ 500 m
- floors: 123 m
- Wikidata says: height [555.7, 554.5] (m)

## Materials and colours

- pale silver glass with white mullions
- glass: `#c6d0d6`
- glass dark: `#7c8a94`
- mullion: `#e9eceb`

## Defining features (most recognisable first)

1. smooth tapered cone-like tower with a square-ish plan of rounded corners
2. a straight seam running from top to bottom on each face
3. open lattice crown (diagrid lantern) splitting at the top
4. pale silvery-white glass inspired by Korean ceramics and brushes

- From far away: Pale tapering brush tip, far taller than the rest of Seoul.
- At street level: Smooth pale glass sloping inward above a big mall podium.

## Surroundings

- Seokchon lake to the south
- Lotte World theme park
- Jamsil sports complex

## How OSM maps it

- node 5162137574: man_made=tower, amenity=bank
- node 12520558001: man_made=tower, tower:construction=building, tourism=attraction, height=555 meters
- building:part ways within 250 m of the Wikidata point: 40 (27 with height, max 554.5 m), colours blue

## Reference views

- From Seokchon lake (south) with reflection
- From the Han river looking east
- Photos: https://commons.wikimedia.org/wiki/Category:Lotte_World_Tower

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Loft of 16 rounded squares tapering, seam as a crease; crown lattice alpha.
- Textures:
  - `lwt_glass` 64x64: pale glass with white mullions
- Scale and gameplay: 554.5 m: scale to fit.

## Uncertain

- base plan width approximate

## Sources

- https://en.wikipedia.org/wiki/Lotte_World_Tower
- https://www.wikidata.org/wiki/Q494895
- https://www.openstreetmap.org/node/5162137574
- https://www.openstreetmap.org/node/12520558001
- Fame: 204984 English Wikipedia page views in 2025, 37 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/lotte_world_tower.mjs` (Dec 2026). Lotte World Tower, Seoul (2017, KPF): 554.5 m, 123 storeys. A smooth tapering cone on a square-ish plan with rounded corners (69 m at the base), pale silvery-white glass after Korean ceramics and brushes, a straight seam down the middle of each face, the open diagrid lantern of the crown splitting at the top. Positions from the OSM building:parts at the top (h 520 / 554.5).

- Triangles near / mid / far: 542 / 164 / 140; collision 116; asset 14.0 KB.
- LOD switch distances: 80 / 220 / 600 m.
- Uses `posPerM` (see engineering/landmarks.md, "The Asian set").
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
