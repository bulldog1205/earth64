# Canton Tower

Tier 3 · tower · Guangzhou, CN (Asia) · local name: 广州塔 (zh)

## Location and orientation

- Centre: 23.1092, 113.31915 (OSM outline centre is 23 m away)
- Main axis bearing: 130.9° (osm way/584204634 min-area rectangle)
- OSM outline, minimum-area rectangle: 77.2 m x 58.6 m, long side at 130.9°
- Main facade faces: n/a
- Wikidata: [Q168400](https://www.wikidata.org/wiki/Q168400) · Wikipedia: https://en.wikipedia.org/wiki/Canton_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Canton_Tower
- OSM: [way 584204634](https://www.openstreetmap.org/way/584204634) (outline), [relation 12833842](https://www.openstreetmap.org/relation/12833842) (area)

## Dimensions

- Height: 600 m · footprint: 60 x 80 m · **does not fit 1:1** (see SM64 notes)
- main tower top: 454 m
- waist: 280 m
- antenna top: 600 m
- outdoor deck: 488 m
- base ellipse: [60, 80]
- waist ellipse: [20.65, 27.5]
- top ellipse: [40.5, 54]
- antenna length: 146 m
- columns: 24 m
- Wikidata says: height [600.0] (m)

## Materials and colours

- white steel hyperboloid lattice (24 inclined columns, rings, braces)
- concrete elliptical core
- lattice: `#e5e8ea`
- core: `#b9bdc1`
- glass: `#6c7d8a`
- night led red: `#e0306a`

## Defining features (most recognisable first)

1. twisted hyperboloid: an open lattice of 24 inclined white columns rotating between a base ellipse and a top ellipse, pinched waist at 280 m
2. visible concrete core inside the lattice
3. horizontal rings every few storeys
4. tall antenna mast on top
5. famous multicolour LED lighting at night

- From far away: A slender twisted hourglass of white lattice with a needle.
- At street level: Inclined white steel columns crossing overhead like a woven basket.

## Surroundings

- Pearl River (north bank Zhujiang New Town skyline across)
- Haixinsha island and plazas

## How OSM maps it

- way 584204634: building=yes, man_made=tower, tower:type=communication, tower:construction=freestanding, building:levels=37, roof:shape=many, layer=1
- relation 12833842: type=building
- building:part ways within 250 m of the Wikidata point: 35 (35 with height, max 600.0 m), colours red, white

## Reference views

- From Huacheng Square across the Pearl River at night (LED colours)
- From the base looking up through the lattice
- Photos: https://commons.wikimedia.org/wiki/Category:Canton_Tower

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Geometry: core, ring stack, columns as thin quads; or lattice alpha on a hyperboloid shell for far LOD.
- Textures:
  - `canton_lattice` 64x64: white diagonal lattice with alpha holes
- Scale and gameplay: 600 m: scale to fit; the waist pinch is the identity.

## Sources

- https://en.wikipedia.org/wiki/Canton_Tower
- https://www.wikidata.org/wiki/Q168400
- https://www.openstreetmap.org/way/584204634
- https://www.openstreetmap.org/relation/12833842
- Fame: 157193 English Wikipedia page views in 2025, 53 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/canton_tower.mjs` (Dec 2026). Canton Tower, Guangzhou (2010, IBA): 600 m. A twisted hyperboloid: an open lattice of white inclined columns rotating between the base ellipse (60 x 80 m) and the top ellipse (40.5 x 54 m), pinched to a waist at 280 m (20.65 x 27.5 m), horizontal rings every few storeys, the concrete core visible inside; the 146 m antenna mast on top (454 -> 600 m). Base from OSM (way 584204634); the ellipse's long axis at compass 130.9 (bearing 40.9).

- Triangles near / mid / far: 1158 / 566 / 210; collision 98; asset 25.8 KB.
- LOD switch distances: 80 / 220 / 600 m.
- Uses `posPerM` (see engineering/landmarks.md, "The Asian set").
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
