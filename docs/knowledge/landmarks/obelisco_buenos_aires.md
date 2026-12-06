# Obelisco de Buenos Aires

Tier 2 · monument · Buenos Aires, AR (South America) · local name: Obelisco de Buenos Aires (es)

## Location and orientation

- Centre: -34.60376, -58.38162 (OSM outline centre is 5 m away)
- Main axis bearing: 89.5° (osm way/1332861812 square-ish outline: edge bearing, 90-degree symmetric)
- OSM outline, minimum-area rectangle: 7.3 m x 6.9 m, long side at 89.5°
- Main facade faces: n/a
- Wikidata: [Q831389](https://www.wikidata.org/wiki/Q831389) · Wikipedia: https://en.wikipedia.org/wiki/Obelisco_de_Buenos_Aires · Commons: https://commons.wikimedia.org/wiki/Category:Obelisk_of_Buenos_Aires
- OSM: [way 1332861812](https://www.openstreetmap.org/way/1332861812) (outline)

## Dimensions

- Height: 67.5 m · footprint: 6.8 x 6.8 m
- pyramidion height: 4 m
- base side: 6.8 m
- window top: 1 m
- Wikidata says: height [67.5] (m)

## Materials and colours

- reinforced concrete clad in white San Luis stone (now painted/cement)
- white: `#ece8df`
- shadow: `#c1bcb1`
- plaza lawn: `#6c9a4a`
- avenue: `#4a4a4a`

## Defining features (most recognisable first)

1. tall slender white obelisk with a small pyramidion and one tiny window near the top
2. inscriptions on four sides of the base
3. stands in Plaza de la República at the crossing of Avenida 9 de Julio and Avenida Corrientes
4. oval lawn island with the city's name sign

- From far away: A white needle in the middle of the world's widest avenue.
- At street level: Plain white shaft rising out of a lawn island, 9 de Julio traffic on all sides.

## Surroundings

- Avenida 9 de Julio (very wide, with Metrobus)
- Avenida Corrientes theatres
- Teatro Colón 300 m N

## How OSM maps it

- way 1332861812: building=obelisk, man_made=obelisk, historic=monument, tourism=attraction, building:colour=white
- building:part ways within 250 m of the Wikidata point: 34 (34 with height, max 67.5 m), colours #cbe7c5, #e2dbac, #e3dfc2, #eeebdf, #eeeec6, #f3ebd3, white
- Notes: Small square way or node with height; generic generator produces a flat-topped box: needs the taper + pyramidion.

## Reference views

- Down Avenida Corrientes at night.
- Aerial along 9 de Julio.
- Photos: https://commons.wikimedia.org/wiki/Category:Obelisk_of_Buenos_Aires

## SM64 modelling notes

- Budget: near ~150 tris, far ~20 tris
- Near LOD: tapered prism + pyramidion
- Far LOD: same
- Geometry vs texture: Pure geometry.
- Textures:
  - `obelisk_stone` 32x32: white stone
- Scale and gameplay: Fits 1:1. This is the Buenos Aires test place centre: must be placed exactly.

## Sources

- https://en.wikipedia.org/wiki/Obelisco_de_Buenos_Aires
- https://www.wikidata.org/wiki/Q831389
- https://www.openstreetmap.org/way/1332861812
- Fame: 30727 English Wikipedia page views in 2025, 26 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/obelisco_buenos_aires.mjs` -> `web/assets/landmarks/obelisco_buenos_aires.e64lm` (5 KB); triangles near 137 / mid 93 / far 34, collision 32.
- tower.mjs obelisk on the oval lawn island with kerb; inscription panels and the top window.
- Sheets: out/look/landmarks/obelisco_buenos_aires_model.png; in game: out/look/landmarks/ingame_buenosaires.jpg (world places buenosaires).
