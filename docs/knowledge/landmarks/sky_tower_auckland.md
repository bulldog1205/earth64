# Sky Tower

Tier 3 · tower · Auckland, NZ (Oceania) · local name: Sky Tower (en)

## Location and orientation

- Centre: -36.84847, 174.76231 (OSM outline centre is 13 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 40.1 m x 39.9 m, long side at 76.7°
- Main facade faces: n/a
- Wikidata: [Q722125](https://www.wikidata.org/wiki/Q722125) · Wikipedia: https://en.wikipedia.org/wiki/Sky_Tower_%28Auckland%29 · Commons: https://commons.wikimedia.org/wiki/Category:Sky_Tower_%28Auckland%29
- OSM: [relation 9692605](https://www.openstreetmap.org/relation/9692605) (area), [relation 19745928](https://www.openstreetmap.org/relation/19745928) (outline)

## Dimensions

- Height: 328 m · footprint: 30 x 30 m · **does not fit 1:1** (see SM64 notes)
- main observation: 186 m
- sky deck: 220 m
- mast top: 328 m
- shaft diameter: 12 m
- legs: 8 m
- Wikidata says: height [328.0] (m)

## Materials and colours

- reinforced concrete
- steel mast
- concrete: `#d8d8d4`
- pod glass: `#4f6170`
- mast: `#cfcfcf`
- night lights: `#4fa0e0`

## Defining features (most recognisable first)

1. slim concrete shaft (12 m) supported at the base by 8 legs
2. multi-level pod at 167-220 m with ring decks and protruding fins
3. tall steel mast above the pod
4. lit in colours at night

- From far away: Needle with a pod, tallest in the southern hemisphere's skylines.
- At street level: Legs splaying into the casino complex.

## Surroundings

- SkyCity casino complex
- Auckland CBD
- Waitematā Harbour

## How OSM maps it

- relation 9692605: type=building
- relation 19745928: building=yes, man_made=tower, tower:type=communication, tourism=attraction, height=328, type=multipolygon, layer=10
- building:part ways within 250 m of the Wikidata point: 75 (60 with height, max 328.0 m), colours #9BA9A9, #AAB0AC, black
- Notes: Small round outline.

## Reference views

- From the harbour (N).
- Photos: https://commons.wikimedia.org/wiki/Category:Sky_Tower_%28Auckland%29

## SM64 modelling notes

- Budget: near ~2000 tris, far ~150 tris
- Near LOD: shaft, pod rings
- Far LOD: stick + pod
- Geometry vs texture: All geometry.
- Textures:
  - `sky_pod_glass` 32x32: pod glass band
- Scale and gameplay: 328 m: scale (~0.75).

## Uncertain

- leg count and pod details approximate

## Sources

- https://en.wikipedia.org/wiki/Sky_Tower_%28Auckland%29
- https://www.wikidata.org/wiki/Q722125
- https://www.openstreetmap.org/relation/9692605
- https://www.openstreetmap.org/relation/19745928
- Fame: 75270 English Wikipedia page views in 2025, 38 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/sky_tower_auckland.mjs` -> `web/assets/landmarks/sky_tower_auckland.e64lm` (26 KB); triangles near 1056 / mid 654 / far 348, collision 56.
- Eight splayed legs, shaft, pod with glass bands, staged mast to 328 m; unitsPerM 32.
- Sheets: out/look/landmarks/sky_tower_auckland_model.png; in game: out/look/landmarks/ingame_auckland_sky_tower.jpg (world places auckland_sky_tower).
