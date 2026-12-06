# Angel of Independence

Tier 3 · monument · Mexico City, MX (North America) · local name: Monumento a la Independencia (El Ángel) (es)

## Location and orientation

- Centre: 19.42694, -99.1675 (OSM outline centre is 18 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 31.0 m x 30.8 m, long side at 144.7°
- Main facade faces: n/a
- Wikidata: [Q928541](https://www.wikidata.org/wiki/Q928541) · Wikipedia: https://en.wikipedia.org/wiki/Angel_of_Independence · Commons: https://commons.wikimedia.org/wiki/Category:Monumento_a_la_Independencia_%28M%C3%A9xico%29
- OSM: [way 1420845680](https://www.openstreetmap.org/way/1420845680) (area)

## Dimensions

- Height: 45 m · footprint: 25 x 25 m
- column: 36 m
- statue: 6.7 m
- base diameter: 25 m

## Materials and colours

- quarry stone column
- gilded bronze statue
- marble sculpture groups
- column stone: `#a7a39a`
- gold: `#d4a645`
- marble: `#e6e1d6`
- roundabout lawn: `#6f9a4a`

## Defining features (most recognisable first)

1. slim Corinthian victory column with garlands
2. gilded winged Victory on top holding a laurel crown and a broken chain
3. square base with marble sculpture groups and a lion with a child
4. set in a traffic roundabout on Paseo de la Reforma

- From far away: A gold angel on a slender column at the end of the boulevard.
- At street level: Big base with sculptures and steps, traffic around.

## Surroundings

- Paseo de la Reforma skyscrapers
- Zona Rosa

## How OSM maps it

- way 1420845680: historic=monument, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 9 (4 with height, max 179.0 m)
- Notes: Node or small way in the roundabout.

## Reference views

- Along Reforma with towers behind.
- Photos: https://commons.wikimedia.org/wiki/Category:Monumento_a_la_Independencia_%28M%C3%A9xico%29

## SM64 modelling notes

- Budget: near ~2500 tris, far ~150 tris
- Near LOD: column 16-sided, statue 800
- Far LOD: stick + gold blob
- Geometry vs texture: Geometry; gold via vertex colour/env map.
- Textures:
  - `gold_leaf` 32x32: gold sheen
- Scale and gameplay: Fits 1:1; ~1.2 km from the Roma test place.

## Uncertain

- front_deg of the angel unknown

## Sources

- https://en.wikipedia.org/wiki/Angel_of_Independence
- https://www.wikidata.org/wiki/Q928541
- https://www.openstreetmap.org/way/1420845680
- Fame: 56306 English Wikipedia page views in 2025, 25 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/angel_of_independence.mjs` -> `web/assets/landmarks/angel_of_independence.e64lm` (27 KB); triangles near 962 / mid 628 / far 304, collision 78.
- Stepped round base, plinth with four bronze figures, column with rings, gilded Victory with wings and laurel.
- Sheets: out/look/landmarks/angel_of_independence_model.png; in game: out/look/landmarks/ingame_mexicocity_angel.jpg (world places mexicocity_angel).
