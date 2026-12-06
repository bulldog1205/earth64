# Azadi Tower

Tier 3 · monument · Tehran, IR (Asia) · local name: برج آزادی (fa)

## Location and orientation

- Centre: 35.69972, 51.33806 (OSM outline centre is 2 m away)
- Main axis bearing: 178.1° (osm relation/7814369 min-area rectangle)
- OSM outline, minimum-area rectangle: 68.5 m x 40.0 m, long side at 178.1°
- Main facade faces: 90°
- Wikidata: [Q1140026](https://www.wikidata.org/wiki/Q1140026) · Wikipedia: https://en.wikipedia.org/wiki/Azadi_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Azadi_Tower
- OSM: [node 12949824719](https://www.openstreetmap.org/node/12949824719) (node), [relation 7814369](https://www.openstreetmap.org/relation/7814369) (outline)

## Dimensions

- Height: 45 m · footprint: 42 x 63 m
- main arch apex: 21 m
- observation level: 40 m
- base length: 63 m
- base width: 42 m
- square area m2: 50000 m
- Wikidata says: height [45.0], length [63.0] (m)

## Materials and colours

- 8,000 blocks of white Isfahan marble
- turquoise tiles in the arch vault
- marble: `#e8e4da`
- marble shadow: `#bdb7aa`
- turquoise: `#3aa0a8`
- lawn: `#6b9a4e`

## Defining features (most recognisable first)

1. inverted-Y silhouette: four splayed legs rising into a single tower that narrows to a flat top
2. large central pointed arch (Sassanid-style) spanning the axis, with a smaller pointed arch above it on the narrow sides
3. smooth white marble skin with faceted diagonal folds
4. lattice of ribbed concave ribs under the arch (blue tiles inside the vault)
5. set in an oval park with fountains in the middle of a huge roundabout

- From far away: A white upside-down Y / flared tower with a big arch through it.
- At street level: White marble facets, the vault overhead with blue-tiled rib web.

## Surroundings

- Azadi Square (oval park with pools and lawn)
- Azadi Street running east toward the city centre
- traffic roundabout all around

## How OSM maps it

- node 12949824719: historic=monument
- relation 7814369: building:part=no, historic=monument, tourism=attraction, building:levels=7, ele=1183, type=multipolygon, layer=1
- building:part ways within 250 m of the Wikidata point: 1 (1 with height, max 63.0 m)
- Notes: Wikidata OSM relation 7814369 (multipolygon of the tower footprint, 4 leg feet + hollow).

## Reference views

- From Azadi Street looking west through the main arch.
- Night view with the tower lit and fountains.
- Photos: https://commons.wikimedia.org/wiki/Category:Azadi_Tower

## SM64 modelling notes

- Budget: near ~2500 tris, far ~250 tris
- Near LOD: faceted shell as ~40 quads + arch cut-outs
- Far LOD: flared silhouette
- Geometry vs texture: All folds as geometry; block joints and tiles as texture.
- Textures:
  - `azadi_marble` 32x32: white marble with block joints
  - `azadi_vault` 64x64: rib web with turquoise tiles
- Scale and gameplay: Fits 1:1. Hollow arch walkable underneath; the faceted legs are good slide/jump surfaces.

## Uncertain

- exact base width; long axis is E-W along Azadi Street (verify with OSM bearing)
- curated axis 90 deg differs by 88 deg from the OSM outline's 178.1 deg; the OSM value is used

## Sources

- https://en.wikipedia.org/wiki/Azadi_Tower
- https://www.wikidata.org/wiki/Q1140026
- https://www.openstreetmap.org/node/12949824719
- https://www.openstreetmap.org/relation/7814369
- Fame: 68362 English Wikipedia page views in 2025, 47 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/azadi_tower.mjs` (Dec 2026). Azadi Tower, Tehran (1971, Hossein Amanat): 45 m of white marble in an inverted-Y silhouette -- four splayed legs rising into one tower that narrows to its flat top, the great pointed (Sassanid) arch opening between the legs on the long sides, smaller arches on the narrow sides, the faceted folds of the skin, the blue-tiled ribbed vault under the arch. Legs from OSM (relation 7814369: the four feet at +-19 / +-34 m).

- Triangles near / mid / far: 196 / 98 / 72; collision 40; asset 7.3 KB.
- LOD switch distances: 45 / 120 / 260 m.
