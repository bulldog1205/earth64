# Leaning Tower of Pisa

Tier 1 · tower · Pisa, IT (Europe) · local name: Torre di Pisa (it)

## Location and orientation

- Centre: 43.72297, 10.39659 (OSM outline centre is 5 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 16.5 m x 16.3 m, long side at 126.0°
- Main facade faces: n/a
- Wikidata: [Q39054](https://www.wikidata.org/wiki/Q39054) · Wikipedia: https://en.wikipedia.org/wiki/Leaning_Tower_of_Pisa · Commons: https://commons.wikimedia.org/wiki/Category:Leaning_Tower_%28Pisa%29
- OSM: [relation 12982355](https://www.openstreetmap.org/relation/12982355) (outline)

## Dimensions

- Height: 56.7 m · footprint: 15.5 x 15.5 m
- low side: 55.86 m
- high side: 56.67 m
- ground arcade top: 11 m
- gallery storey height: 4.5 m
- base outer diameter: 15.48 m
- lean deg: 3.97 m
- top offset: 3.9 m
- storeys: 8 m
- gallery arches per storey: 30 m
- ground blind arches: 15 m
- Wikidata says: height [58.36] (m)

## Materials and colours

- white and grey marble
- marble: `#ebe5d8`
- marble shadow: `#b9b1a2`
- grey band: `#9a958b`
- lawn: `#7fa152`
- belfry roof: `#8b8a84`

## Defining features (most recognisable first)

1. round cylindrical white marble tower LEANING ~4 deg to the south (top displaced ~3.9 m)
2. ground storey: tall blind arcade of 15 arches on engaged columns
3. six identical storeys of open arcaded galleries, 30 small round arches on slim columns each
4. smaller, narrower belfry storey on top, set back, with its own arches and a slight correction curve (banana shape)
5. thin grey horizontal bands and cornices between the storeys
6. stands beside the cathedral apse on a green lawn

- From far away: A short white cylinder visibly tilted, next to a white cathedral and a domed baptistery on green grass.
- At street level: Stacked delicate arcades curving out over your head on the south side.

## Surroundings

- Piazza dei Miracoli lawn
- Pisa Cathedral directly WNW, Baptistery further W
- Camposanto to the north, city wall to the north

## How OSM maps it

- relation 12982355: building=yes, man_made=tower, tower:type=bell_tower, historic=yes, tourism=attraction, height=56, building:colour=white, roof:colour=white, building:material=stone, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 52 (49 with height, max 56.0 m), colours lightgrey
- Notes: Tagged with the wikidata id: relation 12982355 (building=yes, man_made=tower, historic=yes, height=56). 52 building:part ways within 250 m (49 with height). Usually one round building way with height ~56; the lean is not modelled in OSM.

## Reference views

- From the lawn west of it: cathedral apse and the leaning tower (the classic "holding it up" photo).
- From the south looking N: maximum lean visible.
- Photos: https://commons.wikimedia.org/wiki/Category:Leaning_Tower_%28Pisa%29

## SM64 modelling notes

- Budget: near ~4000 tris, far ~250 tris
- Near LOD: cylinder of 24 segments per storey, gallery columns as thin prisms or alpha ring (30 arches), inner wall cylinder, belfry; apply the lean as a rotation about the base, slight curvature in the upper storeys
- Far LOD: 8-step stacked cylinder with arch texture
- Geometry vs texture: Cylinders and the lean as geometry; arcades as textures on an outer shell with alpha cut-out for the gallery openings near LOD.
- Textures:
  - `pisa_gallery` 64x64: open arcade with colonnettes and dark gallery interior, alpha optional
  - `pisa_blind_arcade` 64x64: tall blind arch
  - `white_marble` 32x32: marble with grey veins
- Scale and gameplay: Fits 1:1. The lean is THE feature: never straighten. Spiral gallery climb is a natural SM64 tower (like Whomp's Fortress tower). Collision: tilted cylinder shell with walkable galleries.

## Model notes

`tools/landmarks/models/leaning_tower_pisa.mjs` -> `web/assets/landmarks/leaning_tower_pisa.e64lm` (55 KB): near 2170 / mid 1294 / far 342 triangles, 434 collision triangles.

- Modelled: the 3.97 deg lean to the south (rotateX) and the belfry's correction (-0.9 deg: the banana), the ground storey's blind arcade of 15 arches, six gallery storeys (cut-out colonnade of 30 arches round the inner wall, floors, cornices, a walkable gallery on each), the belfry with its openings and low cone roof, the base ring.
- Simplified / left out: columns are painted on the cut-out band (silhouettes, not geometry).
- Frame and fit: the base's centre at the origin (OSM relation 12982355, a circle of 8.2 m), bearing 0, lean towards +z.
- Measured: fit IoU 0.97 vs the scene's OSM buildings, outline distance 0.12 m, 5 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.0 (20.9), close 29.9 (16.0), mid 30.0 (23.5), overview 29.9 (21.0); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 218/218, kicks 6/6, swim_ok 0/0 (world suite place `pisa_miracoli`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Leaning_Tower_of_Pisa
- https://www.wikidata.org/wiki/Q39054
- https://www.openstreetmap.org/relation/12982355
- Fame: 819970 English Wikipedia page views in 2025, 119 Wikipedia language editions
