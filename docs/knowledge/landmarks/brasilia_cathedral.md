# Cathedral of Brasília

Tier 3 · church · Brasília, BR (South America) · local name: Catedral Metropolitana de Brasília (pt)

## Location and orientation

- Centre: -15.79833, -47.87556 (OSM outline centre is 0 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 57.5 m x 57.2 m, long side at 107.7°
- Main facade faces: n/a
- Wikidata: [Q201720](https://www.wikidata.org/wiki/Q201720) · Wikipedia: https://en.wikipedia.org/wiki/Cathedral_of_Bras%C3%ADlia · Commons: https://commons.wikimedia.org/wiki/Category:Catedral_Metropolitana_de_Bras%C3%ADlia
- OSM: [way 66379902](https://www.openstreetmap.org/way/66379902) (outline)

## Dimensions

- Height: 40 m · footprint: 60 x 60 m
- columns top: 40 m
- bell tower: 20 m
- diameter: 60 m
- columns: 16 m

## Materials and colours

- white concrete hyperboloid columns
- fibreglass/stained glass panels (blue, green, white)
- concrete: `#f1f1ee`
- glass blue: `#3b7fc0`
- glass green: `#5fae8a`
- glass white: `#e3eef2`
- pool: `#5d8fa8`
- bronze: `#4a4436`

## Defining features (most recognisable first)

1. 16 curved white concrete columns forming a hyperboloid crown (like hands reaching up)
2. glass between the columns, stained in blue/green/white waves
3. circular reflecting pool around
4. four 3 m bronze evangelist statues at the entrance
5. separate slim bell tower; entrance by a dark ramp underground

- From far away: A white crown of curved ribs.
- At street level: Ribs curving overhead, statues, pool.

## Surroundings

- Esplanada dos Ministérios
- National Congress 1 km E
- National Museum

## How OSM maps it

- way 66379902: building=cathedral, amenity=place_of_worship, religion=christian
- building:part ways within 250 m of the Wikidata point: 17 (17 with height, max 33.0 m)
- Notes: Round building way.

## Reference views

- From the Esplanada at dusk.
- Inside looking up at the glass.
- Photos: https://commons.wikimedia.org/wiki/Category:Catedral_Metropolitana_de_Bras%C3%ADlia

## SM64 modelling notes

- Budget: near ~2500 tris, far ~200 tris
- Near LOD: 16 ribs x 16 segments + glass
- Far LOD: crown
- Geometry vs texture: Ribs geometry; glass texture.
- Textures:
  - `brasilia_glass` 32x32: blue/green wavy glass
- Scale and gameplay: Fits 1:1.

## Uncertain

- height 40 m vs 42 m in some sources

## Sources

- https://en.wikipedia.org/wiki/Cathedral_of_Bras%C3%ADlia
- https://www.wikidata.org/wiki/Q201720
- https://www.openstreetmap.org/way/66379902
- Fame: 35632 English Wikipedia page views in 2025, 33 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/brasilia_cathedral.mjs` -> `web/assets/landmarks/brasilia_cathedral.e64lm` (55 KB); triangles near 1580 / mid 1377 / far 618, collision 46.
- Sixteen boomerang columns as tubes through the hyperboloid profile, stained glass revolution surface, reflecting pool, bell tower.
- Sheets: out/look/landmarks/brasilia_cathedral_model.png; in game: out/look/landmarks/ingame_brasilia_cathedral.jpg (world places brasilia_cathedral).
