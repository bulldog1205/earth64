# Galata Tower

Tier 3 · tower · Istanbul, TR (Europe) · local name: Galata Kulesi (tr)

## Location and orientation

- Centre: 41.02562, 28.97418 (OSM outline centre is 3 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 17.2 m x 17.1 m, long side at 135.4°
- Main facade faces: n/a
- Wikidata: [Q91274](https://www.wikidata.org/wiki/Q91274) · Wikipedia: https://en.wikipedia.org/wiki/Galata_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Galata_Tower
- OSM: [way 23236783](https://www.openstreetmap.org/way/23236783) (outline)

## Dimensions

- Height: 62.6 m · footprint: 16.5 x 16.5 m
- viewing gallery: 51.65 m
- cone base: 53 m
- outer diameter: 16.45 m
- storeys: 9 m
- Wikidata says: height [62.59] (m)

## Materials and colours

- rubble stone masonry
- lead/grey conical roof
- stone: `#a49b88`
- stone dark: `#6d665a`
- cone: `#5f6870`
- gallery: `#d8d3c8`

## Defining features (most recognisable first)

1. stout round medieval stone tower
2. circular viewing balcony ring near the top with arched windows
3. pointed grey conical roof
4. small arched slit windows

- From far away: A fat stone cylinder with a witch-hat cone above the Golden Horn.
- At street level: Rough stone from the small square at its base.

## Surroundings

- Galata district streets around
- Golden Horn and Galata Bridge below to the south

## How OSM maps it

- way 23236783: building=yes, man_made=tower, tower:type=observation;museum_and_observation, tower:construction=stone;tower, historic=tower, tourism=attraction, height=62.59 m, building:levels=9, roof:shape=pyramidal, roof:height=10.94, building:material=stone
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From the Galata Bridge looking N.
- Photos: https://commons.wikimedia.org/wiki/Category:Galata_Tower

## SM64 modelling notes

- Budget: near ~1500 tris, far ~100 tris
- Near LOD: 24-segment cylinder, gallery ring, cone
- Far LOD: cylinder + cone
- Geometry vs texture: Geometry simple; windows texture.
- Textures:
  - `galata_stone` 64x64: rubble masonry
  - `galata_gallery` 64x32: arched gallery windows
- Scale and gameplay: Fits 1:1; balcony ring walkable.

## Model notes

`tools/landmarks/models/galata_tower.mjs` -> `web/assets/landmarks/galata_tower.e64lm` (13 KB): near 308 / mid 232 / far 120 triangles, 68 collision triangles.

- Modelled: the tapering rubble-stone cylinder (16.45 m) with rows of small arched windows, the corbelled gallery at 48.5-53 m with its arcade and railing, the grey conical cap to 62 m and the finial; the gallery is walkable (a star spot).
- Simplified / left out: windows on a regular grid.
- Frame and fit: the axis at the origin (OSM way 23236783, recentred 3 m), bearing 0.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/Galata_Tower
- https://www.wikidata.org/wiki/Q91274
- https://www.openstreetmap.org/way/23236783
- Fame: 154365 English Wikipedia page views in 2025, 59 Wikipedia language editions
