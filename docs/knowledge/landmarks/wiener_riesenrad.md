# Wiener Riesenrad

Tier 3 · wheel · Vienna, AT (Europe) · local name: Wiener Riesenrad (de)

## Location and orientation

- Centre: 48.21667, 16.39592 (OSM outline centre is 8 m away)
- Main axis bearing: 7° (osm way/97979333 min-area rectangle)
- OSM outline, minimum-area rectangle: 74.1 m x 42.2 m, long side at 7.0°
- Main facade faces: n/a
- Wikidata: [Q697578](https://www.wikidata.org/wiki/Q697578) · Wikipedia: https://en.wikipedia.org/wiki/Wiener_Riesenrad · Commons: https://commons.wikimedia.org/wiki/Category:Riesenrad%2C_Vienna
- OSM: [way 97979331](https://www.openstreetmap.org/way/97979331) (area), [way 97979333](https://www.openstreetmap.org/way/97979333) (outline)

## Dimensions

- Height: 64.75 m · footprint: 20 x 61 m
- axle: 34 m
- wheel diameter: 61 m
- gondolas: 15 m
- spokes cables: 120 m
- Wikidata says: height [64.75] (m)

## Materials and colours

- riveted steel
- wooden gondolas
- steel: `#6d2c27`
- gondola red: `#b23a2e`
- gondola trim: `#e8dcc5`
- base building: `#d9cfb8`

## Defining features (most recognisable first)

1. giant Ferris wheel 61 m across with a riveted steel lattice rim and thin tension spokes
2. 15 red wooden cabin wagons (like small tram cars) hanging from the rim
3. two massive lattice pylons on each side holding the axle
4. entrance building at the base

- From far away: Big old-fashioned spoked wheel above the Prater trees.
- At street level: Red wagons boarding at a platform, lattice legs.

## Surroundings

- Wurstelprater amusement park around
- Prater park (trees)

## How OSM maps it

- way 97979331: tourism=attraction, height=64.8, layer=2
- way 97979333: building=retail, building:levels=1, roof:shape=flat, layer=1
- building:part ways within 250 m of the Wikidata point: 226 (222 with height, max 62.5 m)

## Reference views

- From the Prater main avenue.
- Photos: https://commons.wikimedia.org/wiki/Category:Riesenrad%2C_Vienna

## SM64 modelling notes

- Budget: near ~2000 tris, far ~150 tris
- Near LOD: rim lattice, spokes alpha, 15 wagon boxes, A-frame lattice legs
- Far LOD: ring + legs
- Geometry vs texture: Rim/legs geometry with lattice alpha; wagons geometry.
- Textures:
  - `riesenrad_lattice` 64x32: riveted lattice, alpha
  - `riesenrad_wagon` 32x32: red cabin with windows
- Scale and gameplay: Fits 1:1; rotating platform object like the London Eye.

## Uncertain

- Steel paint shade approximate (dark red-brown).

## Model notes

`tools/landmarks/models/wiener_riesenrad.mjs` -> `web/assets/landmarks/wiener_riesenrad.e64lm` (53 KB): near 2354 / mid 1302 / far 566 triangles, 50 collision triangles.

- Modelled: the 61 m wheel: two oxide-red lattice rims (outer and inner chords, bracing), 60 spoke cables, the axle at 34 m on two A-frame lattice pylons, the fifteen red gondolas with white trim and roofs, the entrance building.
- Simplified / left out: rims as square girders; the gondolas hang plumb at fixed positions.
- Frame and fit: the wheel's plane along x (compass 7 deg), bearing -83; footprint = OSM way 97979333.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/Wiener_Riesenrad
- https://www.wikidata.org/wiki/Q697578
- https://www.openstreetmap.org/way/97979331
- https://www.openstreetmap.org/way/97979333
- Fame: 33919 English Wikipedia page views in 2025, 22 Wikipedia language editions
