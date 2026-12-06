# Himeji Castle

Tier 2 · castle · Himeji, JP (Asia) · local name: 姫路城 (ja)

## Location and orientation

- Centre: 34.83944, 134.69389 (OSM outline centre is 13 m away)
- Main axis bearing: 95.4° (osm way/23707900 min-area rectangle)
- OSM outline, minimum-area rectangle: 30.1 m x 25.2 m, long side at 95.4°
- Main facade faces: 180°
- Wikidata: [Q188754](https://www.wikidata.org/wiki/Q188754) · Wikipedia: https://en.wikipedia.org/wiki/Himeji_Castle · Commons: https://commons.wikimedia.org/wiki/Category:Himeji_Castle
- OSM: [way 23707900](https://www.openstreetmap.org/way/23707900) (outline)

## Dimensions

- Height: 46.4 m · footprint: 20 x 26 m
- stone base: 14.85 m
- keep above base: 31.5 m
- total above ground: 46.4 m
- hill elevation: 45.6 m
- keep floors: 6 + basement
- outer roofs: 5 m
- small keeps: 3 m

## Materials and colours

- white plaster (shikkui) on timber
- grey kawara tiles with white plaster joints
- granite stone base
- plaster: `#f3f2ee`
- roof: `#5a5e62`
- roof joint: `#d9d9d5`
- stone: `#9a958b`
- window dark: `#2b2b2b`
- pines: `#2f4b2c`

## Defining features (most recognisable first)

1. main keep (tenshu) with stacked white walls and grey tile roofs, 5 visible roof tiers
2. many gables: triangular chidori-hafu and curved kara-hafu on different tiers
3. tall curving granite stone base (ishigaki) with a fan-shaped slope
4. three smaller keeps linked by covered corridors (connected keep complex)
5. white plaster roof joints make the grey roofs look striped; shachihoko finials
6. layers of white walls and gates spiralling up the hill

- From far away: Bright white multi-tiered castle like a heron with spread wings on a hill.
- At street level: Massive curved stone walls topped by white walls with gun ports and tiled roofs.

## Surroundings

- Himeyama hill with inner baileys
- moats and Sannomaru plaza with cherry trees to the south
- Otemae-dōri boulevard south to Himeji station

## How OSM maps it

- way 23707900: building=castle, historic=castle, height=46.4, building:levels=6
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From Otemae-dōri / Sannomaru plaza looking north at the white keep cluster
- Photos: https://commons.wikimedia.org/wiki/Category:Himeji_Castle

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Geometry: tiers, eave flares, gables, stone base curve. Texture: tiles, windows.
- Textures:
  - `jp_castle_plaster` 32x32: white plaster with dark window slit
  - `jp_roof_tile_striped` 64x64: grey tiles with white mortar joints
  - `ishigaki_stone` 64x64: granite blocks
- Scale and gameplay: 46 m: 1:1. Castles are natural SM64 levels: walls and gables invite climbing.

## Sources

- https://whc.unesco.org/en/list/661/
- https://en.wikipedia.org/wiki/Himeji_Castle
- https://www.wikidata.org/wiki/Q188754
- https://www.openstreetmap.org/way/23707900
- Fame: 288575 English Wikipedia page views in 2025, 78 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/himeji_castle.mjs` (Dec 2026). Himeji Castle (the White Heron Castle), Himeji (1609): the main keep (tenshu), 46.4 m above its hill: the fan-shaped granite base (ishigaki, 14.85 m, curving steeper towards the top), six storeys of brilliant white plaster with five tiers of grey-tiled roofs whose white plaster joints make them look striped, triangular chidori-hafu and curved kara-hafu gables on the tiers, the hip-and-gable top roof with its shachihoko. The keep's long side runs east-west (bearing 5.4), the front to the south. OSM way 23707900 (30 x 25.2 m).

- Triangles near / mid / far: 1174 / 480 / 254; collision 38; asset 28.2 KB.
- LOD switch distances: 50 / 130 / 280 m.
- In game: world place `himeji`, fit IoU 0.98, outline distance 0.13 m, ares worst RSP 19.6 ms at the four landmark cameras (30 fps).
