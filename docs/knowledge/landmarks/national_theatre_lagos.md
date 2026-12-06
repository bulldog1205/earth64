# National Theatre, Lagos

Tier 3 · theatre · Lagos (Iganmu), NG (Africa) · local name: National Arts Theatre (en)

## Location and orientation

- Centre: 6.47639, 3.36944 (OSM outline centre is 12 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 177.4 m x 170.9 m, long side at 157.9°
- Main facade faces: n/a
- Wikidata: [Q6970499](https://www.wikidata.org/wiki/Q6970499) · Wikipedia: https://en.wikipedia.org/wiki/National_Theatre%2C_Nigeria · Commons: https://commons.wikimedia.org/wiki/Category:National_Arts_Theatre_%28Lagos%29
- OSM: [way 217574079](https://www.openstreetmap.org/way/217574079) (outline)

## Dimensions

- Height: 31 m · footprint: 110 x 110 m
- roof top: 31 m
- diameter approx: 110 m

## Materials and colours

- reinforced concrete
- folded-plate roof clad in metal
- roof: `#d7d8d6`
- concrete: `#bfb8aa`
- glass: `#3c4448`
- grass: `#6f9a48`

## Defining features (most recognisable first)

1. round building shaped like a military cap: a drum with a radially folded, peaked roof
2. ring of pointed roof plates rising toward the centre like a crown
3. deep projecting brim/eave all around
4. ramps and stair approaches, set in open grounds near motorway interchanges

- From far away: A huge white crown/cap shape in open ground.
- At street level: Concrete drum with a ribbed overhanging roof.

## Surroundings

- Iganmu motorway interchanges
- open lawns and car parks
- Lagos Island ~ 4 km NE (test place far view)

## How OSM maps it

- way 217574079: building=yes, amenity=theatre
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: One round building way; the generic generator would extrude a flat drum.

## Reference views

- Aerial-ish from the expressway showing the radial roof.
- Photos: https://commons.wikimedia.org/wiki/Category:National_Arts_Theatre_%28Lagos%29

## SM64 modelling notes

- Budget: near ~2500 tris, far ~200 tris
- Near LOD: 24-48 radial folds
- Far LOD: drum + cone crown
- Geometry vs texture: Folds as geometry.
- Textures:
  - `lagos_roof_fold` 32x32: pale metal roof plate
- Scale and gameplay: Fits 1:1.

## Uncertain

- height and diameter approximate; building restored/renamed Wole Soyinka Centre (2023)

## Sources

- https://en.wikipedia.org/wiki/National_Theatre%2C_Nigeria
- https://www.wikidata.org/wiki/Q6970499
- https://www.openstreetmap.org/way/217574079
- Fame: 10226 English Wikipedia page views in 2025, 8 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/national_theatre_lagos.mjs` -> `web/assets/landmarks/national_theatre_lagos.e64lm` (26 KB); triangles near 1088 / mid 640 / far 336, collision 86.
- Drum with windows, the projecting brim, the cap roof as a pleated loft (16 folds) rising to the crown, four entrance ramps; placed by its anchor (the OSM way is the site).
- Sheets: out/look/landmarks/national_theatre_lagos_model.png; in game: out/look/landmarks/ingame_lagos_national_theatre.jpg (world places lagos_national_theatre).
