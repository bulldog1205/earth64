# Palacio de Bellas Artes

Tier 3 · theatre · Mexico City, MX (North America) · local name: Palacio de Bellas Artes (es)

## Location and orientation

- Centre: 19.43528, -99.14139 (OSM outline centre is 16 m away)
- Main axis bearing: 2.3° (osm way/157051087 min-area rectangle)
- OSM outline, minimum-area rectangle: 112.1 m x 76.2 m, long side at 2.3°
- Main facade faces: 270°
- Wikidata: [Q1139081](https://www.wikidata.org/wiki/Q1139081) · Wikipedia: https://en.wikipedia.org/wiki/Palacio_de_Bellas_Artes · Commons: https://commons.wikimedia.org/wiki/Category:Palacio_de_Bellas_Artes
- OSM: [way 157051087](https://www.openstreetmap.org/way/157051087) (outline)

## Dimensions

- Height: 53 m · footprint: 80 x 120 m
- main dome top: 53 m
- facade top: 25 m
- Wikidata says: height [53.0] (m)

## Materials and colours

- white Carrara marble facade
- domes covered with orange and yellow glazed ceramic tiles
- marble: `#ece7dd`
- dome orange: `#d98a2b`
- dome yellow: `#e3b23c`
- dome ribs: `#3f6a8a`
- bronze figures: `#4c4335`
- plaza: `#c9c2b3`

## Defining features (most recognisable first)

1. Art Nouveau marble palace with a large central dome clad in orange/yellow tiles and a Mexican eagle on the crown
2. two smaller tiled domes on each side
3. richly sculpted facade with arches, columns and figures
4. Pegasus statues on the forecourt
5. Alameda Central park in front

- From far away: An orange-gold dome over a white marble block.
- At street level: Marble steps and sculpted entrance arch facing the Alameda.

## Surroundings

- Alameda Central (W)
- Torre Latinoamericana (SE)
- Avenida Juárez

## How OSM maps it

- way 157051087: building=theatre, height=53
- building:part ways within 250 m of the Wikidata point: 27 (15 with height, max 204.0 m), colours brown, cornsilk, dimgrey, gainsboro, grey, indianred, silver, whitesmoke
- Notes: Building way, maybe with dome building:parts.

## Reference views

- From the Torre Latinoamericana's observatory looking down at the domes.
- Photos: https://commons.wikimedia.org/wiki/Category:Palacio_de_Bellas_Artes

## SM64 modelling notes

- Budget: near ~4000 tris, far ~300 tris
- Near LOD: domes, facade arches
- Far LOD: box + dome
- Geometry vs texture: Domes geometry, ornament texture.
- Textures:
  - `bellas_artes_dome` 32x32: orange tile scales
  - `marble_ornament` 64x64: art nouveau facade
- Scale and gameplay: Fits 1:1. Test place Mexico City Roma is ~4 km away (far LOD).

## Uncertain

- height/footprint approximate; front faces W onto Alameda Central

## Sources

- https://en.wikipedia.org/wiki/Palacio_de_Bellas_Artes
- https://www.wikidata.org/wiki/Q1139081
- https://www.openstreetmap.org/way/157051087
- Fame: 75635 English Wikipedia page views in 2025, 34 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/palacio_bellas_artes.mjs` -> `web/assets/landmarks/palacio_bellas_artes.e64lm` (53 KB); triangles near 1908 / mid 1166 / far 669, collision 151.
- The OSM outline in white marble (arched windows, pilasters, cornice), the great orange / yellow tiled dome with blue ribs on its drum, lantern and bronze group, five smaller tiled domes, the portal sculptures.
- Sheets: out/look/landmarks/palacio_bellas_artes_model.png; in game: out/look/landmarks/ingame_mexicocity_bellas_artes.jpg (world places mexicocity_bellas_artes).
