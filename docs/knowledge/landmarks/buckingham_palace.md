# Buckingham Palace

Tier 2 · palace · London, GB (Europe) · local name: Buckingham Palace (en)

## Location and orientation

- Centre: 51.5014, -0.14189 (OSM outline centre is 71 m away)
- Main axis bearing: 146.9° (osm relation/5208404 min-area rectangle)
- OSM outline, minimum-area rectangle: 215.2 m x 143.3 m, long side at 146.9°
- Main facade faces: 58°
- Wikidata: [Q42182](https://www.wikidata.org/wiki/Q42182) · Wikipedia: https://en.wikipedia.org/wiki/Buckingham_Palace · Commons: https://commons.wikimedia.org/wiki/Category:Buckingham_Palace
- OSM: [relation 5208404](https://www.openstreetmap.org/relation/5208404) (outline)

## Dimensions

- Height: 24 m · footprint: 108 x 120 m
- east front parapet: 24 m
- flagpole top: 38 m
- east front length: 108 m
- central balcony width: 10 m

## Materials and colours

- Portland stone (east front 1913)
- Bath stone (other fronts)
- black and gilt iron railings
- stone: `#d8d2c2`
- stone shadow: `#a9a395`
- railings: `#1b1b1b`
- gilt: `#c9a24a`
- memorial white: `#efeee8`
- memorial gold: `#d4af37`
- guard red: `#c8102e`
- gravel: `#c9b892`

## Defining features (most recognisable first)

1. wide, flat, symmetrical neoclassical east front, 108 m, three storeys + attic, pale grey stone
2. central pavilion with a triangular pediment over paired pilasters and the famous balcony
3. end pavilions slightly projecting with pediments
4. flagpole on the central roof (Royal Standard or Union Flag)
5. gravel forecourt behind tall black railings with gilded gates and crests
6. Victoria Memorial in front: white marble pedestal with a gilded winged Victory on top
7. red-coated guards in black bearskins at sentry boxes

- From far away: Long, low, pale, symmetric block at the end of a red-paved tree-lined avenue.
- At street level: Black and gold railings, the forecourt, guards, the gold Victory statue behind you.

## Surroundings

- The Mall (red tarmac) running NE to Admiralty Arch
- Victoria Memorial roundabout
- Green Park (N) and St James's Park (E); large private garden behind (W)

## How OSM maps it

- relation 5208404: building=palace, historic=castle, tourism=attraction, height=23.4, building:levels=3, building:colour=#e7e3d9, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 19 (18 with height, max 24.0 m)
- Notes: Tagged with the wikidata id: relation 5208404 (building=palace, historic=castle, height=23.4). 19 building:part ways within 250 m (18 with height).

## Reference views

- From the Victoria Memorial steps looking SW: full east front with the balcony.
- From The Mall looking SW.
- Photos: https://commons.wikimedia.org/wiki/Category:Buckingham_Palace

## SM64 modelling notes

- Budget: near ~3500 tris, far ~250 tris
- Near LOD: facade block with projecting pavilions and pediments, balustrade, railings as alpha strip, Victoria Memorial as a separate model (~800 tris)
- Far LOD: block + gold dot statue
- Geometry vs texture: Pavilions, pediments, balcony, railings line and memorial geometry; windows textures.
- Textures:
  - `palace_bay` 32x64: sash window bay with stone surrounds
  - `railings_gilt` 64x32: black railings with gilt finials, alpha
  - `pilaster_order` 32x64: giant pilaster
- Scale and gameplay: Fits 1:1. Good level centre-piece: forecourt as plaza, gate as entry, memorial gold statue as a star spot. Model the east front only in detail (the rest is hidden by trees/garden walls).

## Uncertain

- Facing direction ~ENE derived from The Mall alignment; check the OSM outline.

## Model notes

`tools/landmarks/models/buckingham_palace.mjs` -> `web/assets/landmarks/buckingham_palace.e64lm` (15 KB): near 871 / mid 481 / far 163 triangles, 10 collision triangles.

- Modelled: the quadrangle's four ranges round the inner court with the east front's bays (rusticated ground floor, pedimented windows, pilasters), cornice and balustrade, the central pavilion with paired columns, pediment and balcony, the end pavilions with pediments, the flagpole with the Royal Standard, the forecourt's black-and-gold railings (cut-out) and gate piers.
- Simplified / left out: the west garden front and the wings beyond the quadrangle are not modelled (the OSM relation covers the whole complex); the footprint is the quadrangle only.
- Frame and fit: the east front at +z (compass 58 deg, towards the Mall), bearing -122, the court's centre at the research point.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/Buckingham_Palace
- https://www.wikidata.org/wiki/Q42182
- https://www.openstreetmap.org/relation/5208404
- Fame: 708433 English Wikipedia page views in 2025, 95 Wikipedia language editions
