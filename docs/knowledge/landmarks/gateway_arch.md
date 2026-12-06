# Gateway Arch

Tier 2 · monument · St. Louis, US (North America) · local name: Gateway Arch (en)

## Location and orientation

- Centre: 38.62461, -90.18497
- Main axis bearing: 0° (curated)
- Main facade faces: 90°
- Wikidata: [Q2027162](https://www.wikidata.org/wiki/Q2027162) · Wikipedia: https://en.wikipedia.org/wiki/Gateway_Arch · Commons: https://commons.wikimedia.org/wiki/Category:Gateway_Arch
- OSM: [node 4004558403](https://www.openstreetmap.org/node/4004558403) (node)

## Dimensions

- Height: 192 m · footprint: 192 x 16.5 m
- apex: 192 m
- observation windows: 190 m
- span: 192 m
- leg section side base: 16.5 m
- leg section side top: 5.2 m
- Wikidata says: height [192.02], width [192.02] (m)

## Materials and colours

- stainless steel skin over concrete and carbon steel
- steel: `#c4c7ca`
- steel shadow: `#7e8388`
- sky reflection: `#a9c3d6`
- park lawn: `#6c9a4a`
- river: `#6a6450`

## Defining features (most recognisable first)

1. single weighted catenary arch, as tall as it is wide (192 m)
2. equilateral-triangle cross-section shrinking from 16.5 m at the feet to 5.2 m at the apex
3. polished stainless steel reflecting the sky
4. tiny observation windows at the top
5. on a park lawn by the Mississippi riverfront

- From far away: A huge silver arch over the river.
- At street level: Triangular steel leg rising straight from the lawn.

## Surroundings

- Mississippi to the E
- Gateway Arch park, Old Courthouse to the W

## How OSM maps it

- node 4004558403: historic=monument, height=192
- building:part ways within 250 m of the Wikidata point: 34 (34 with height, max 192.0 m), colours grey, tan
- Notes: Mapped as man_made/tourism with ways for the two leg footprints; generic generator would make two small boxes.

## Reference views

- From the Illinois riverbank (E) looking W.
- Below between the legs looking up.
- Photos: https://commons.wikimedia.org/wiki/Category:Gateway_Arch

## SM64 modelling notes

- Budget: near ~1200 tris, far ~120 tris
- Near LOD: 64 segments x 3 sides
- Far LOD: 16 segments
- Geometry vs texture: Pure geometry + env texture.
- Textures:
  - `arch_steel` 32x32: brushed steel panels with env gradient
- Scale and gameplay: Fits 1:1. Slide down the arch!

## Sources

- https://en.wikipedia.org/wiki/Gateway_Arch
- https://www.wikidata.org/wiki/Q2027162
- https://www.openstreetmap.org/node/4004558403
- Fame: 415101 English Wikipedia page views in 2025, 40 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/gateway_arch.mjs` -> `web/assets/landmarks/gateway_arch.e64lm` (14 KB); triangles near 482 / mid 290 / far 72, collision 264.
- The official weighted catenary (feet formula) with the equilateral section shrinking from 16.5 to 5.2 m; faces carry walls / steep roof collision. Placed by its anchor (no OSM building).
- Sheets: out/look/landmarks/gateway_arch_model.png; in game: out/look/landmarks/ingame_stlouis_gateway_arch.jpg (world places stlouis_gateway_arch).
