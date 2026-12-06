# Castle of Good Hope

Tier 3 · fortress · Cape Town, ZA (Africa) · local name: Kasteel die Goeie Hoop (af), Kasteel de Goede Hoop (nl)

## Location and orientation

- Centre: -33.925908, 18.427725 (OSM outline centre is 17 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 233.7 m x 222.1 m, long side at 112.0°
- Main facade faces: n/a
- Wikidata: [Q1049562](https://www.wikidata.org/wiki/Q1049562) · Wikipedia: https://en.wikipedia.org/wiki/Castle_of_Good_Hope · Commons: https://commons.wikimedia.org/wiki/Category:Castle_of_Good_Hope
- OSM: [relation 57263](https://www.openstreetmap.org/relation/57263) (outline)

## Dimensions

- Height: 12 m · footprint: 160 x 160 m
- bastions: 5 m
- wall height: about 10
- moat: partly restored

## Materials and colours

- stone walls (Robben Island slate and local stone)
- yellow-ochre painted inner buildings
- flat roofs on the inner buildings
- walls: `#7c7a70`
- yellow inner: `#e3b343`
- bell tower white: `#efe9da`
- grass: `#7ea052`
- moat: `#4e6b6a`

## Defining features (most recognisable first)

1. pentagonal star fort with five arrowhead bastions
2. main gate with bell tower (1697) on the seaward side
3. inner buildings painted ochre-yellow behind the walls (De Kat balcony)
4. inner dividing wall across the courtyard
5. wet moat sections restored

- From far away: A low grey pentagon star of walls with yellow buildings inside.
- At street level: Sloping stone walls with the gate and its bell tower, yellow walls inside.

## Surroundings

- Grand Parade and Cape Town City Hall to the north-west
- Darling Street and Buitenkant Street
- Table Mountain to the south-west backdrop

## How OSM maps it

- relation 57263: building=castle, historic=castle, height=13.5, building:levels=4, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 122 (100 with height, max 13.0 m)
- Notes: Expected historic=castle area/building outline of the star; inner buildings as separate ways. Hero model replaces walls.

## Reference views

- Aerial: star pentagon.
- From Darling Street: gate and bell tower.
- Photos: https://commons.wikimedia.org/wiki/Category:Castle_of_Good_Hope

## SM64 modelling notes

- Budget: near ~2200 tris, far ~200 tris
- Near LOD: five bastion wall prism with slope, gate, bell tower, inner buildings
- Far LOD: star prism
- Geometry vs texture: Star walls and gate geometry; masonry texture.
- Textures:
  - `good_hope_wall` 64x32: grey stone masonry
  - `yellow_plaster` 32x32: ochre plaster with shutters
- Scale and gameplay: Fits 1:1; bastion tops walkable.

## Uncertain

- Gate faces roughly NE? verify; footprint approximate.

## Sources

- https://en.wikipedia.org/wiki/Castle_of_Good_Hope
- https://www.wikidata.org/wiki/Q1049562
- https://www.openstreetmap.org/relation/57263
- Fame: 39834 English Wikipedia page views in 2025, 28 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/castle_of_good_hope.mjs` -> `web/assets/landmarks/castle_of_good_hope.e64lm` (16 KB); triangles near 826 / mid 528 / far 145, collision 73.
- The OSM ring (bastions) extruded as 10 m stone walls with a walkable rampart, the ochre inner range with the Kat and balcony, the gate with its bell tower.
- Sheets: out/look/landmarks/castle_of_good_hope_model.png; in game: out/look/landmarks/ingame_capetown_castle.jpg (world places capetown_castle).
