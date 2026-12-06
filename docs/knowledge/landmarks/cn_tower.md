# CN Tower

Tier 1 · tower · Toronto, CA (North America) · local name: CN Tower (en), Tour CN (fr)

## Location and orientation

- Centre: 43.64256, -79.3871 (OSM outline centre is 4 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 51.9 m x 51.0 m, long side at 91.1°
- Main facade faces: n/a
- Wikidata: [Q134883](https://www.wikidata.org/wiki/Q134883) · Wikipedia: https://en.wikipedia.org/wiki/CN_Tower · Commons: https://commons.wikimedia.org/wiki/Category:CN_Tower
- OSM: [node 368385388](https://www.openstreetmap.org/node/368385388) (node), [way 32742038](https://www.openstreetmap.org/way/32742038) (outline)

## Dimensions

- Height: 553.33 m · footprint: 67 x 67 m · **does not fit 1:1** (see SM64 notes)
- glass floor: 342 m
- lookout: 346 m
- restaurant 360: 351 m
- skypod: 447 m
- antenna base: 457 m
- antenna tip: 553.33 m
- main pod diameter: 46 m
- skypod diameter: 15 m
- antenna length: 102 m
- legs: 3 m
- Wikidata says: height [553.3, 447.0] (m)

## Materials and colours

- reinforced (post-tensioned) concrete
- steel antenna
- concrete: `#cfcac2`
- concrete shadow: `#8e8a82`
- pod glass: `#3e4a55`
- antenna: `#d8d8d8`
- antenna red white: `#c23b2e`

## Defining features (most recognisable first)

1. Y-shaped (three-lobed) hollow concrete shaft that narrows with height, the three buttresses ending at different heights
2. main pod at ~340-350 m: a 7-storey doughnut with dark windows and a white radome ring (top)
3. small SkyPod higher up the shaft at 447 m
4. long slender antenna mast above (102 m)
5. elevator glass-fronted cabs running up the shaft edges

- From far away: A needle with a donut two-thirds up: the tallest on Toronto's skyline by far.
- At street level: The three-lobed base, Rogers Centre next door.

## Surroundings

- Rogers Centre stadium W
- Ripley's Aquarium
- Lake Ontario waterfront S

## How OSM maps it

- node 368385388: tourism=attraction
- way 32742038: building=yes, building:part=no, man_made=tower, tower:type=communication, tourism=attraction, height=553, building:material=concrete
- building:part ways within 250 m of the Wikidata point: 54 (42 with height, max 553.0 m), colours #434D5B, #98fb98, #ADD8E6, black, gray, lightgrey, red, white
- Notes: Base outline way, perhaps with parts. The generic generator would draw a flat tube.

## Reference views

- From the Toronto Islands looking N across the harbour.
- From the base looking up the Y-shaft.
- Photos: https://commons.wikimedia.org/wiki/Category:CN_Tower

## SM64 modelling notes

- Budget: near ~3000 tris, far ~250 tris
- Near LOD: Y-section 3 lobes x 16 segments, pod 32 segments, antenna
- Far LOD: thin shaft + donut
- Geometry vs texture: All geometry.
- Textures:
  - `cn_pod_windows` 32x32: dark window band
- Scale and gameplay: 553 m does not fit: scale (~0.45); keep pod at 0.62 of total.

## Uncertain

- base dimensions approximate

## Sources

- https://en.wikipedia.org/wiki/CN_Tower
- https://www.wikidata.org/wiki/Q134883
- https://www.openstreetmap.org/node/368385388
- https://www.openstreetmap.org/way/32742038
- Fame: 536328 English Wikipedia page views in 2025, 80 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/cn_tower.mjs` -> `web/assets/landmarks/cn_tower.e64lm` (78 KB); triangles near 3132 / mid 1800 / far 706, collision 100.
- Three tapering fluted legs (wedges) round the hexagonal core, main pod as a lathe profile (glass bands, radomes), SkyPod, antenna; unitsPerM 32 (553 m). Place 700 m.
- Sheets: out/look/landmarks/cn_tower_model.png; in game: out/look/landmarks/ingame_toronto_cn_tower.jpg (world places toronto_cn_tower).
