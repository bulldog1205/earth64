# Casa Rosada

Tier 2 · government · Buenos Aires, AR (South America) · local name: Casa Rosada (Casa de Gobierno) (es)

## Location and orientation

- Centre: -34.608056, -58.370278 (OSM outline centre is 8 m away)
- Main axis bearing: 178° (osm way/185738988 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 107.6 m x 80.4 m, long side at 178.0°
- Main facade faces: 270°
- Wikidata: [Q478926](https://www.wikidata.org/wiki/Q478926) · Wikipedia: https://en.wikipedia.org/wiki/Casa_Rosada · Commons: https://commons.wikimedia.org/wiki/Category:Casa_Rosada%2C_Buenos_Aires
- OSM: [way 185738988](https://www.openstreetmap.org/way/185738988) (area)

## Dimensions

- Height: 28 m · footprint: 100 x 140 m
- central arch height: approx. 15

## Materials and colours

- stucco painted pink
- Italianate/French Second Empire ornament
- pink: `#e3a5a0`
- pink shadow: `#c98a86`
- trim white: `#f1e9e1`
- roof: `#6c6e6f`
- flag blue: `#75aadb`

## Defining features (most recognisable first)

1. pink-painted palace facing Plaza de Mayo (west)
2. asymmetric facade: a big central arched entrance (the famous arch) joining two different wings
3. balconies from which presidents address the crowd (north wing)
4. mansard and turret corner roofs, flagpole with the Argentine flag
5. ornate Italianate windows, balustrades, columns
6. grenadier guards at the gates

- From far away: A pink palace at the east end of a plaza with a grand central arch.
- At street level: Pink walls, white trim, the big arch with iron gates, guards.

## Surroundings

- Plaza de Mayo with the Pirámide de Mayo obelisk and palms to the west
- Avenida Paseo Colón and Puerto Madero to the east
- Cabildo and Metropolitan Cathedral across the plaza

## How OSM maps it

- way 185738988: tourism=yes
- building:part ways within 250 m of the Wikidata point: 6 (6 with height, max 30.0 m)
- Notes: Expected one building outline (government office). Generator would make a flat beige block; colour must be pink, arch and mansards from the hero model.

## Reference views

- From Plaza de Mayo looking east: pink facade with central arch.
- From Puerto Madero: rear facade.
- Photos: https://commons.wikimedia.org/wiki/Category:Casa_Rosada%2C_Buenos_Aires

## SM64 modelling notes

- Budget: near ~2500 tris, far ~250 tris
- Near LOD: two wings + central arch block, mansards, balconies
- Far LOD: pink block with arch notch
- Geometry vs texture: Arch, wings, roofs geometry; windows texture.
- Textures:
  - `rosada_facade` 64x64: pink stucco with white-framed arched windows
- Scale and gameplay: Fits 1:1. Plaza de Mayo in front is ideal open ground.

## Uncertain

- front_deg 270 (faces Plaza de Mayo to the west) is approximate.
- Dimensions approximate.

## Sources

- https://en.wikipedia.org/wiki/Casa_Rosada
- https://www.wikidata.org/wiki/Q478926
- https://www.openstreetmap.org/way/185738988
- Fame: 57640 English Wikipedia page views in 2025, 37 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/casa_rosada.mjs` -> `web/assets/landmarks/casa_rosada.e64lm` (18 KB); triangles near 995 / mid 614 / far 137, collision 60.
- OSM outline with a pink facade texture, the great arch block on the west front (protrudes 3 m), corner mansards, flag, balcony.
- Sheets: out/look/landmarks/casa_rosada_model.png; in game: out/look/landmarks/ingame_buenosaires_casa_rosada.jpg (world places buenosaires_casa_rosada).
