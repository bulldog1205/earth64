# Estadio Azteca

Tier 3 · stadium · Mexico City, MX (North America) · local name: Estadio Azteca (Estadio Banorte) (es)

## Location and orientation

- Centre: 19.302861, -99.150528 (OSM outline centre is 8 m away)
- Main axis bearing: 6.4° (osm way/4758704 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 261.1 m x 228.2 m, long side at 6.4°
- Main facade faces: n/a
- Wikidata: [Q320454](https://www.wikidata.org/wiki/Q320454) · Wikipedia: https://en.wikipedia.org/wiki/Estadio_Azteca · Commons: https://commons.wikimedia.org/wiki/Category:Estadio_Azteca
- OSM: [way 4758704](https://www.openstreetmap.org/way/4758704) (area)

## Dimensions

- Height: 48 m · footprint: 240 x 290 m · **does not fit 1:1** (see SM64 notes)
- capacity: 87523 m
- pitch: 105 x 68

## Materials and colours

- reinforced concrete bowl with exposed vertical piers
- steel cantilever roof (renovated for the 2026 World Cup)
- white and grey concrete
- concrete: `#cfcac0`
- piers: `#bdb7ab`
- roof: `#e5e5e2`
- seats blue: `#21409a`
- seats orange: `#e06b20`
- pitch: `#4f8f3a`

## Defining features (most recognisable first)

1. huge concrete bowl ringed by tall exposed vertical concrete piers/frames on the outside
2. spiral access ramps and stair towers on the exterior
3. thin cantilever roof ring (partial cover)
4. two main tiers of seats, steep
5. set on volcanic rock (El Pedregal), pitch sunk below the surrounding plaza

- From far away: A wide grey concrete ring with a fringe of vertical piers.
- At street level: Colonnade of tall concrete piers, ramps winding up between them.

## Surroundings

- Santa Úrsula/Coyoacán area, Calzada de Tlalpan to the east
- large parking areas all around
- El Pedregal volcanic terrain

## How OSM maps it

- way 4758704: tourism=attraction, leisure=stadium
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Expected building=stadium outline. Replace with hero model.

## Reference views

- From Calzada de Tlalpan: the pier ring and ramps.
- Aerial: bowl with roof ring and pitch.
- Photos: https://commons.wikimedia.org/wiki/Category:Estadio_Azteca

## SM64 modelling notes

- Budget: near ~3000 tris, far ~300 tris
- Near LOD: bowl rings + 48 pier quads + roof ring
- Far LOD: 16-segment ring with pier texture
- Geometry vs texture: Bowl and roof geometry, pier rhythm by texture plus every 4th pier in geometry.
- Textures:
  - `azteca_piers` 64x64: vertical concrete piers with dark gaps
  - `azteca_seats` 64x32: seat rows in the club colour with aisle stripes, tiled along each tier
  - `pitch_grass` 64x64: mown stripes in two greens (#4f8f3a / #5c9e44), white lines as separate thin quads
- Scale and gameplay: Fits 1:1.

## Uncertain

- Renovation for the 2026 World Cup changed facade/roof details; colours approximate.
- Pitch axis from OSM.

## Sources

- https://en.wikipedia.org/wiki/Estadio_Azteca
- https://www.wikidata.org/wiki/Q320454
- https://www.openstreetmap.org/way/4758704
- Fame: 318220 English Wikipedia page views in 2025, 59 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/estadio_azteca.mjs` -> `web/assets/landmarks/estadio_azteca.e64lm` (60 KB); triangles near 2870 / mid 1471 / far 270, collision 438.
- lib/stadium.mjs bowl with the exposed concrete frame facade, two steep tiers (blue / orange), the thin roof ring, four spiral ramps; placed by its anchor.
- Sheets: out/look/landmarks/estadio_azteca_model.png; in game: out/look/landmarks/ingame_mexicocity_azteca.jpg (world places mexicocity_azteca).
