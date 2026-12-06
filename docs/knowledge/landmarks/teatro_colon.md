# Teatro Colón

Tier 3 · theatre · Buenos Aires, AR (South America) · local name: Teatro Colón (es)

## Location and orientation

- Centre: -34.601083, -58.383083 (OSM outline centre is 20 m away)
- Main axis bearing: 86.9° (osm way/23633911 min-area rectangle)
- OSM outline, minimum-area rectangle: 115.0 m x 58.5 m, long side at 86.9°
- Main facade faces: n/a
- Wikidata: [Q827401](https://www.wikidata.org/wiki/Q827401) · Wikipedia: https://en.wikipedia.org/wiki/Teatro_Col%C3%B3n · Commons: https://commons.wikimedia.org/wiki/Category:Teatro_Col%C3%B3n
- OSM: [way 23633911](https://www.openstreetmap.org/way/23633911) (outline)

## Dimensions

- Height: 30 m · footprint: 70 x 128 m
- auditorium horseshoe: 75 m deep, 7 tiers
- main dome: over the auditorium

## Materials and colours

- stuccoed masonry in eclectic Italian Renaissance / French style
- slate/zinc mansard roofs
- pale stone colour
- stucco: `#e6dcc6`
- stucco shadow: `#c9bea7`
- roof: `#5f6a6f`
- copper dome: `#7fa69a`
- windows: `#2c2f33`

## Defining features (most recognisable first)

1. full city-block palace facade on Plaza Lavalle / Calle Libertad side with arched entrance loggia and columns
2. main facade on Calle Libertad: central portico with three large arched doors under a balcony, paired columns, attic with mansard
3. corner pavilions with mansard roofs and pediments
4. cream stucco with rusticated base
5. dome over the auditorium visible from above
6. opposite Avenida 9 de Julio side (Cerrito) facing the wide avenue and the Obelisco 400 m south

- From far away: A long pale palace with dark mansard roofs and a low dome, beside Avenida 9 de Julio.
- At street level: Columned arched entrance on Libertad, carriage porch, rusticated base, ornate cornices.

## Surroundings

- Plaza Lavalle to the north-west
- Avenida 9 de Julio to the south-east (Cerrito side)
- Obelisco about 400 m south

## How OSM maps it

- way 23633911: building=yes, amenity=theatre, tourism=attraction, height=18.5
- building:part ways within 250 m of the Wikidata point: 5 (5 with height, max 45.5 m)
- Notes: Expected one building outline (amenity=theatre) filling the block. Generic generator gives a flat-topped block; hero model adds mansards and dome.

## Reference views

- From Plaza Lavalle / Calle Libertad: main facade with portico.
- From 9 de Julio: long side facade.
- Photos: https://commons.wikimedia.org/wiki/Category:Teatro_Col%C3%B3n

## SM64 modelling notes

- Budget: near ~2800 tris, far ~250 tris
- Near LOD: block with mansard roofs, portico columns, dome
- Far LOD: block + roof masses
- Geometry vs texture: Massing, mansards, portico columns geometry; windows and ornament texture.
- Textures:
  - `colon_facade` 64x64: cream stucco arched windows with pilasters
  - `mansard_slate` 32x32: grey slate with dormer
- Scale and gameplay: Fits 1:1.

## Uncertain

- Front bearing: main facade faces Calle Libertad (roughly NW); not verified numerically.
- Height approximate.

## Sources

- https://en.wikipedia.org/wiki/Teatro_Col%C3%B3n
- https://www.wikidata.org/wiki/Q827401
- https://www.openstreetmap.org/way/23633911
- Fame: 36507 English Wikipedia page views in 2025, 37 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/teatro_colon.mjs` -> `web/assets/landmarks/teatro_colon.e64lm` (32 KB); triangles near 1425 / mid 985 / far 286, collision 56.
- The OSM block outline with the arched-window facade texture over a rusticated base, the long mansard, four corner pavilion caps, the copper dome over the auditorium, the columned portico on Plaza Lavalle.
- Sheets: out/look/landmarks/teatro_colon_model.png; in game: out/look/landmarks/ingame_buenosaires_teatro_colon.jpg (world places buenosaires_teatro_colon).
