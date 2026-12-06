# Kinderdijk windmills

Tier 3 · monument · Kinderdijk, NL (Europe) · local name: Molens van Kinderdijk (nl)

## Location and orientation

- Centre: 51.8833, 4.6333 (OSM outline centre is 1232 m away)
- Main axis bearing: 94.5° (osm relation/2712091 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 3494.5 m x 1614.7 m, long side at 94.5°
- Main facade faces: n/a
- Wikidata: [Q740066](https://www.wikidata.org/wiki/Q740066) · Wikipedia: https://en.wikipedia.org/wiki/Kinderdijk · Commons: https://commons.wikimedia.org/wiki/Category:Kinderdijk
- OSM: [node 1198516303](https://www.openstreetmap.org/node/1198516303) (node), [relation 2712091](https://www.openstreetmap.org/relation/2712091) (area)

## Dimensions

- Height: 28 m · footprint: 300 x 2500 m · **does not fit 1:1** (see SM64 notes)
- mill body: 16 m
- sail tip max: 28 m
- mills: 19 m
- sail span: 28 m
- rows: 2 m

## Materials and colours

- brick (round stone mills)
- reed thatch (octagonal mills)
- wooden sails with canvas
- thatch: `#6b6249`
- brick: `#7c4a38`
- sail frame: `#3b2f27`
- sail cloth: `#e8e2d2`
- door green: `#3e5e3e`
- door red: `#9e2b25`
- water: `#4e6466`
- polder green: `#6f9a4a`

## Defining features (most recognisable first)

1. 19 windmills in two long rows along parallel canals, receding into the flat polder
2. octagonal thatched mills (grey-brown reed) with white-framed windows and green/red doors
3. round brick mills (stone ground-sailers) at the north end
4. large four-blade lattice sails (~28 m span) with rolled canvas
5. turning cap with tail pole and winding wheel at the back

- From far away: A row of mills with crossed sails silhouetted along a flat canal.
- At street level: Canal-side path, mill bases with tail poles, sails sweeping past.

## Surroundings

- flat polder meadows and reeds
- canals (boezems) beside the mills
- Lek river and the village to the north

## How OSM maps it

- node 1198516303: 
- relation 2712091: type=boundary, boundary=administrative
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From the path along the Nederwaard canal looking SE along the row.
- Photos: https://commons.wikimedia.org/wiki/Category:Kinderdijk

## SM64 modelling notes

- Budget: near ~1500 tris, far ~100 tris
- Near LOD: one windmill model (~1500 tris) instanced 19x along the canals; animated sails
- Far LOD: billboard mill
- Geometry vs texture: Mill body and sail frames geometry, lattice alpha; one model instanced.
- Textures:
  - `mill_thatch` 32x32: reed thatch
  - `mill_sail` 32x64: sail lattice with canvas, alpha
- Scale and gameplay: Fits; place the 19 mill nodes from OSM (man_made=windmill) rather than one model. Rotating sails as moving platforms.

## Uncertain

- Mill height/sail span approximate per mill type.

## Sources

- https://en.wikipedia.org/wiki/Kinderdijk
- https://www.wikidata.org/wiki/Q740066
- https://www.openstreetmap.org/node/1198516303
- https://www.openstreetmap.org/relation/2712091
- Fame: 33484 English Wikipedia page views in 2025, 46 Wikipedia language editions
