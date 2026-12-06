# Chrysler Building

Tier 1 · skyscraper · New York, US (North America) · local name: Chrysler Building (en)

## Location and orientation

- Centre: 40.75162, -73.97551 (OSM outline centre is 20 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 63.8 m x 62.9 m, long side at 119.1°
- Main facade faces: 119°
- Wikidata: [Q11274](https://www.wikidata.org/wiki/Q11274) · Wikipedia: https://en.wikipedia.org/wiki/Chrysler_Building · Commons: https://commons.wikimedia.org/wiki/Category:Chrysler_Building
- OSM: [way 42500770](https://www.openstreetmap.org/way/42500770) (outline)

## Dimensions

- Height: 318.9 m · footprint: 61 x 61 m · **does not fit 1:1** (see SM64 notes)
- base setback: 66 m
- radiator cap ornaments 31st: 125 m
- eagles 61st: 234 m
- crown base: 250 m
- spire base: 263 m
- spire tip: 318.9 m
- floors: 77 m
- crown arches: 7 m
- spire length: 56 m
- shaft width: 30 m
- Wikidata says: height [318.9, 252.3, 282.0] (m)

## Materials and colours

- white and grey brick
- Nirosta stainless steel crown and spire
- stainless ornaments
- white brick: `#e8e6e1`
- grey brick bands: `#4a4a4a`
- steel crown: `#c9ccd0`
- triangular windows: `#2c3036`
- night lights: `#f5f1e0`

## Defining features (most recognisable first)

1. stainless-steel terraced crown: 7 diminishing radial arches (sunbursts) on each side, studded with triangular windows
2. needle spire on top
3. eagle-head gargoyles projecting from the 61st-floor corners (8)
4. winged radiator-cap ornaments at the 31st-floor setback corners
5. white brick with dark grey bands and hubcap frieze stripes
6. lower setbacks into a square slender tower; corner windows
7. crown lit with chevron lights at night

- From far away: The shining stepped sunburst crown and needle; nothing else in New York looks like it.
- At street level: Deco black granite entrance on Lexington Avenue; lobby triangle.

## Surroundings

- Lexington Ave & E 42nd St
- Grand Central Terminal 1 block W
- Midtown towers

## How OSM maps it

- way 42500770: building=tower, building:part=no, tourism=yes
- building:part ways within 250 m of the Wikidata point: 515 (513 with height, max 319.0 m), colours #181B20, #1F1B1A, #333237, #415367, #465556, #4F4F48, #53666A, #555F56
- Notes: Several building:parts with heights; the crown is probably a single tall part. Manhattan's street grid is rotated ~29 deg clockwise from true north: avenues run 29/209 deg, streets 119/299 deg.

## Reference views

- From 42nd St & 3rd Ave looking up at the crown.
- From the Empire State observatory looking NE.
- Photos: https://commons.wikimedia.org/wiki/Category:Chrysler_Building

## SM64 modelling notes

- Budget: near ~5000 tris, far ~350 tris
- Near LOD: crown arches as 7 stepped half-rings per side (4 sides), triangular windows texture, gargoyles 8 x 60 tris
- Far LOD: shaft + stepped cone + needle
- Geometry vs texture: Crown arches and spire geometry; window triangles texture.
- Textures:
  - `chrysler_crown` 64x64: steel arch scales with triangular windows (env-map style)
  - `chrysler_brick` 64x64: white brick with grey bands
- Scale and gameplay: 318.9 m: scale to fit (~0.8) or let the crown exceed the room only if the engine allows; keep crown/tower ratio.

## Uncertain

- shaft width ~30 m approximate; footprint is the lot

## Sources

- https://en.wikipedia.org/wiki/Chrysler_Building
- https://www.wikidata.org/wiki/Q11274
- https://www.openstreetmap.org/way/42500770
- Fame: 520609 English Wikipedia page views in 2025, 77 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/chrysler_building.mjs` -> `web/assets/landmarks/chrysler_building.e64lm` (83 KB); triangles near 4042 / mid 2106 / far 468, collision 312.
- Crown = ten tiers of crossed barrel vaults (OSM "round" parts 200-272 m) whose semicircular ends carry the painted sunburst; brick shaft with dark stripes; eagles (61st) and the 31st floor caps near only. Open: the crown sits in the fog from the street cameras.
- Sheets: out/look/landmarks/chrysler_building_model.png; in game: out/look/landmarks/ingame_manhattan_chrysler.jpg (world places manhattan_chrysler).
