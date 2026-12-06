# Oriental Pearl Tower

Tier 2 · tower · Shanghai (Lujiazui), CN (Asia) · local name: 东方明珠广播电视塔 (zh)

## Location and orientation

- Centre: 31.24167, 121.49472 (OSM outline centre is 58 m away)
- Main axis bearing: 109.7° (osm way/40778038 min-area rectangle)
- OSM outline, minimum-area rectangle: 103.6 m x 86.8 m, long side at 109.7°
- Main facade faces: n/a
- Wikidata: [Q223207](https://www.wikidata.org/wiki/Q223207) · Wikipedia: https://en.wikipedia.org/wiki/Oriental_Pearl_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Oriental_Pearl_Tower
- OSM: [way 40778038](https://www.openstreetmap.org/way/40778038) (outline)

## Dimensions

- Height: 468 m · footprint: 90 x 90 m · **does not fit 1:1** (see SM64 notes)
- lower sphere centre: 93 m
- upper sphere centre: 263 m
- space module: 350 m
- antenna base: 350 m
- top: 468 m
- lower sphere diameter: 50 m
- upper sphere diameter: 45 m
- space module diameter: 14 m
- main columns: 3 m
- column diameter: 9 m
- inclined struts: 3 m
- small spheres: 5 m
- Wikidata says: height [468.0] (m)

## Materials and colours

- reinforced concrete columns
- steel-framed spheres clad in coloured glass
- sphere pink: `#c03a6e`
- sphere pink light: `#e0739b`
- columns: `#c4c6c9`
- column shadow: `#80858b`
- antenna: `#d0d2d4`

## Defining features (most recognisable first)

1. two big pink-magenta glass spheres strung on three vertical columns ("pearls on a jade plate")
2. three inclined concrete struts at the base meeting the columns at the lower sphere
3. small top sphere (space module) at 350 m and a long antenna mast
4. five small spheres between the two big ones (hotel)
5. silver concrete columns, sphere glass as faceted bands

- From far away: Tall needle with two big pink balls and a small one, tripod legs at the bottom.
- At street level: Three angled concrete legs over a plaza, pink sphere looming above.

## Surroundings

- Huangpu river bend and the Bund across to the west
- Lujiazui towers: Jin Mao, SWFC, Shanghai Tower to the south-east
- Lujiazui ring pedestrian bridge

## How OSM maps it

- way 40778038: building=yes, man_made=communications_tower, tower:type=communication, layer=1
- building:part ways within 250 m of the Wikidata point: 66 (56 with height, max 468.0 m), colours #FF0033, silver

## Reference views

- From the Bund looking east across the river: tower left of the supertall trio
- Photos: https://commons.wikimedia.org/wiki/Category:Oriental_Pearl_Tower

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Geometry: spheres (16x10), columns, struts, antenna. Texture: glass facets.
- Textures:
  - `opt_pink_glass` 32x32: pink faceted glass panel
  - `concrete_white` 32x32: smooth light concrete
- Scale and gameplay: 468 m: scale to fit (keep sphere heights proportional: 0.2 / 0.56 / 0.75). The Lujiazui test place (31.2397, 121.4998) is ~500 m east of it, so it is a skyline object there (inside larger areas): the placement must replace the OSM building:parts.

## Uncertain

- sphere centre heights approximate (observation decks at 90 m and 263 m)

## Sources

- https://en.wikipedia.org/wiki/Oriental_Pearl_Tower
- https://www.wikidata.org/wiki/Q223207
- https://www.openstreetmap.org/way/40778038
- Fame: 114226 English Wikipedia page views in 2025, 52 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/oriental_pearl_tower.mjs` (Dec 2026). Oriental Pearl Tower, Shanghai (1994, Jiang Huan Chen): 468 m. Three 9 m columns rising from the base to the upper sphere, three inclined struts bracing them from the ground to the lower sphere; the pink-glazed spheres strung on them like pearls ("big and small pearls falling on a jade plate"): the lower sphere (50 m, centre 93 m), five small spheres between, the upper sphere (45 m, centre 263 m), the space module (14 m, 350 m), the antenna mast to 468 m; three small spheres at the struts' feet. Positions from OSM (way 40778038 and the column / strut parts); bearing 109.7 (the struts point to model +x and +-120 degrees).

- Triangles near / mid / far: 3984 / 1930 / 692; collision 166; asset 78.0 KB.
- LOD switch distances: 70 / 190 / 450 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `shanghai_pearl`, ares worst RSP 27.5 ms at the four landmark cameras (30 fps).
