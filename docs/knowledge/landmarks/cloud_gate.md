# Cloud Gate (The Bean)

Tier 3 · statue · Chicago, US (North America) · local name: Cloud Gate (en)

## Location and orientation

- Centre: 41.8827, -87.6233 (OSM outline centre is 3 m away)
- Main axis bearing: 90° (curated)
- OSM outline, minimum-area rectangle: 19.5 m x 14.8 m, long side at 179.4°
- Main facade faces: n/a
- Wikidata: [Q589099](https://www.wikidata.org/wiki/Q589099) · Wikipedia: https://en.wikipedia.org/wiki/Cloud_Gate · Commons: https://commons.wikimedia.org/wiki/Category:Cloud_Gate
- OSM: [way 137060274](https://www.openstreetmap.org/way/137060274) (area)

## Dimensions

- Height: 10 m · footprint: 13 x 20 m
- omphalos height: 3.7 m
- length: 20 m
- width: 13 m
- plates: 168 m
- Wikidata says: height [10.0], width [20.0] (m)

## Materials and colours

- polished stainless steel plates, seamless
- mirror base: `#c6cbd0`
- sky reflection: `#9cc0de`
- city reflection: `#5c6066`

## Defining features (most recognisable first)

1. bean-shaped seamless mirror sculpture
2. arched navel (omphalos) underneath you can walk through
3. reflects the skyline and sky, distorted
4. on a granite plaza (AT&T Plaza) in Millennium Park

- From far away: Small mirrored blob.
- At street level: Distorted reflections of people and towers.

## Surroundings

- Millennium Park
- Michigan Avenue skyline to the W
- Pritzker Pavilion NE

## How OSM maps it

- way 137060274: tourism=artwork, height=10
- building:part ways within 250 m of the Wikidata point: 18 (10 with height, max 278.0 m), colours #536992, #E7E7EF
- Notes: Small way (tourism=artwork).

## Reference views

- From the plaza with the skyline reflected.
- Photos: https://commons.wikimedia.org/wiki/Category:Cloud_Gate

## SM64 modelling notes

- Budget: near ~1200 tris, far ~100 tris
- Near LOD: smooth blob 1200
- Far LOD: low poly
- Geometry vs texture: Geometry + env mapping (like SM64's metal Mario).
- Textures:
  - `bean_envmap` 64x64: sky + skyline env map (G_TEXTURE_GEN)
- Scale and gameplay: Use SM64's environment mapping (metal cap style). Walk under the arch.

## Sources

- https://en.wikipedia.org/wiki/Cloud_Gate
- https://www.wikidata.org/wiki/Q589099
- https://www.openstreetmap.org/way/137060274
- Fame: 303469 English Wikipedia page views in 2025, 30 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/cloud_gate.mjs` -> `web/assets/landmarks/cloud_gate.e64lm` (15 KB); triangles near 528 / mid 188 / far 122, collision 32.
- One loft along the long axis with the omphalos arch; a painted sky / skyline reflection texture (no environment mapping on the N64).
- Sheets: out/look/landmarks/cloud_gate_model.png; in game: out/look/landmarks/ingame_chicago_cloud_gate.jpg (world places chicago_cloud_gate).
