# London Eye

Tier 2 · wheel · London, GB (Europe) · local name: London Eye (en)

## Location and orientation

- Centre: 51.50329, -0.11954 (OSM outline centre is 20 m away)
- Main axis bearing: 7.3° (osm way/204068874 min-area rectangle)
- OSM outline, minimum-area rectangle: 134.1 m x 8.5 m, long side at 7.3°
- Main facade faces: n/a
- Wikidata: [Q160659](https://www.wikidata.org/wiki/Q160659) · Wikipedia: https://en.wikipedia.org/wiki/London_Eye · Commons: https://commons.wikimedia.org/wiki/Category:London_Eye
- OSM: [way 204068874](https://www.openstreetmap.org/way/204068874) (outline)

## Dimensions

- Height: 135 m · footprint: 60 x 120 m
- hub: 69 m
- boarding platform: 1.5 m
- wheel diameter: 120 m
- capsules: 32 m
- capsule length: 8 m
- capsule width: 4 m
- spokes: 64 m
- a frame leg length: 58 m
- Wikidata says: height [135.0] (m)

## Materials and colours

- white-painted steel tube rim, cable spokes
- glass capsules
- steel: `#eeeeec`
- cables: `#bfc3c6`
- capsule glass: `#a9c4d0`
- capsule frame: `#d9dcdc`
- night blue: `#1f6fd0`
- water: `#5f6b5e`

## Defining features (most recognisable first)

1. giant white bicycle-like wheel, 120 m diameter, with thin cable spokes (no solid spokes)
2. 32 ovoid glass capsules mounted on the OUTSIDE of the rim (they stay level)
3. cantilevered: supported only from one side by a big A-frame of two white raking legs and back-tie cables
4. triangular-section tubular rim truss
5. boarding pier on the river edge where the wheel nearly touches the water
6. lit blue/red at night

- From far away: A huge thin white ring with tiny pods around it, on the riverbank opposite Parliament.
- At street level: Capsules sliding past at the boarding pier, rim and A-frame towering above.

## Surroundings

- South Bank (Jubilee Gardens) promenade, Thames on the west side
- County Hall to the south, Palace of Westminster across the river

## How OSM maps it

- way 204068874: building=yes, building:part=no, tourism=attraction, height=136.5, min_height=1.5, roof:shape=round, roof:height=67.5, layer=2
- building:part ways within 250 m of the Wikidata point: 455 (455 with height, max 136.4 m), colours #cccccc, #dddddd, #eeaa22, grey, white
- Notes: Tagged with the wikidata id: way 204068874 (building=yes, height=136.5, roof:shape=round). 455 building:part ways within 250 m (455 with height).

## Reference views

- From Westminster Bridge looking NE: the wheel almost edge-on to face-on with Parliament behind you.
- From Jubilee Gardens looking up.
- Photos: https://commons.wikimedia.org/wiki/Category:London_Eye

## SM64 modelling notes

- Budget: near ~3000 tris, far ~200 tris
- Near LOD: rim as a 48-segment triangular truss tube, 32 capsule meshes (instanced, ~30 tris each), spokes as alpha quads or 32 thin lines, A-frame legs as tubes
- Far LOD: ring as 24-segment flat band + A-frame, capsules as dots texture
- Geometry vs texture: Rim, legs, hub, capsules geometry; cable spokes as alpha texture on one disc quad pair.
- Textures:
  - `eye_capsule` 32x32: glass pod with frame
  - `eye_spokes` 64x64: fan of thin cables, alpha
- Scale and gameplay: Fits 1:1. Perfect SM64 rotating object: capsules as platforms that stay level while the wheel turns (like the ferris wheel platforms in Tick Tock Clock / the rotating wheel in BitS).

## Uncertain

- Orientation of the wheel plane relative to the river not verified; take it from OSM (often mapped as a way along the wheel).

## Model notes

`tools/landmarks/models/london_eye.mjs` -> `web/assets/landmarks/london_eye.e64lm` (81 KB): near 4010 / mid 1950 / far 674 triangles, 30 collision triangles.

- Modelled: the 120 m rim (two truss chords, inner chord and bracing), 64 spoke cables, the hub and spindle at 69 m, 32 egg-shaped capsules across the rim (8 m long), the leaning A-frame legs, the backstays, the boarding pier.
- Simplified / left out: the capsules sit on the rim without their rotation rings; flatten: false (on the Thames bank).
- Frame and fit: the wheel's plane along x (compass 7.3 deg), bearing -82.7; footprint = OSM way 204068874 (the wheel's line).
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/London_Eye
- https://www.wikidata.org/wiki/Q160659
- https://www.openstreetmap.org/way/204068874
- Fame: 335937 English Wikipedia page views in 2025, 78 Wikipedia language editions
