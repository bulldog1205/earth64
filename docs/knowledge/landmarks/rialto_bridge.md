# Rialto Bridge

Tier 3 · bridge · Venice, IT (Europe) · local name: Ponte di Rialto (it)

## Location and orientation

- Centre: 45.43803, 12.33586 (OSM outline centre is 6 m away)
- Main axis bearing: 124.4° (osm relation/2289364 min-area rectangle)
- OSM outline, minimum-area rectangle: 69.1 m x 32.0 m, long side at 124.4°
- Main facade faces: n/a
- Wikidata: [Q52505](https://www.wikidata.org/wiki/Q52505) · Wikipedia: https://en.wikipedia.org/wiki/Rialto_Bridge · Commons: https://commons.wikimedia.org/wiki/Category:Ponte_di_Rialto
- OSM: [relation 2289364](https://www.openstreetmap.org/relation/2289364) (outline)

## Dimensions

- Height: 7.5 m · footprint: 22.9 x 48 m
- arch crown above water: 7.5 m
- central portico top: 13 m
- span: 28.8 m
- width: 22.9 m
- shop rows: 2 m
- walkways: 3 m
- Wikidata says: height [6.7], width [29.6], length [48.0] (m)

## Materials and colours

- Istrian stone
- stone: `#e6dfd0`
- stone shadow: `#b5ad9c`
- shop roof: `#8f4b36`
- water: `#3f6e66`
- shop shutters: `#5a4b3a`

## Defining features (most recognisable first)

1. single segmental stone arch over the Grand Canal (28.8 m span)
2. two inclined ramps of steps meeting at a central portico with a big arch
3. two rows of small arched shops covered by lead/tile roofs on the bridge
4. three walkways: a central one between the shops and two outer ones along the balustrades
5. white Istrian stone with balustrades

- From far away: A stone hump with a roofed arcade on top over the Grand Canal.
- At street level: Climbing steps between shop arches; balustrade views up and down the canal.

## Surroundings

- Grand Canal (~50 m wide) with vaporetto stops
- palazzi lining both banks, Fondaco dei Tedeschi on the NE bank

## How OSM maps it

- relation 2289364: man_made=bridge, bridge:structure=humpback, tourism=attraction, type=building, layer=1
- building:part ways within 250 m of the Wikidata point: 293 (142 with height, max 40.0 m), colours #825E4E, #867065, #8C6058, #B19E98, black, white
- Notes: Tagged with the wikidata id: relation 2289364 (man_made=bridge). 293 building:part ways within 250 m (142 with height).

## Reference views

- From a gondola or the Riva del Vin looking along the canal at the arch.
- Photos: https://commons.wikimedia.org/wiki/Category:Ponte_di_Rialto

## SM64 modelling notes

- Budget: near ~2000 tris, far ~120 tris
- Near LOD: arch as a 12-segment curved slab, stepped decks, shop rows as arched boxes with roofs, central portico arch
- Far LOD: arch slab + roof prisms
- Geometry vs texture: Arch, steps (walkable), roofs geometry; shop fronts texture.
- Textures:
  - `rialto_arcade` 64x32: shop arches
  - `istrian_stone` 32x32: white stone
- Scale and gameplay: Fits 1:1; steps must be real collision (Mario walks over), canal below swimmable.

## Uncertain

- Axis not set: take the OSM bridge way bearing.

## Sources

- https://en.wikipedia.org/wiki/Rialto_Bridge
- https://www.wikidata.org/wiki/Q52505
- https://www.openstreetmap.org/relation/2289364
- Fame: 90029 English Wikipedia page views in 2025, 52 Wikipedia language editions
