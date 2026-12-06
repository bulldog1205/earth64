# Grand Palace and Wat Phra Kaew

Tier 1 · palace · Bangkok, TH (Asia) · local name: พระบรมมหาราชวัง / วัดพระศรีรัตนศาสดาราม (th)

## Location and orientation

- Centre: 13.75, 100.4913 (OSM outline centre is 44 m away)
- Main axis bearing: 171.3° (osm way/23482754 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 620.4 m x 440.8 m, long side at 171.3°
- Main facade faces: 0°
- Wikidata: [Q873769](https://www.wikidata.org/wiki/Q873769) · Wikipedia: https://en.wikipedia.org/wiki/Grand_Palace · Commons: https://commons.wikimedia.org/wiki/Category:Grand_Palace%2C_Bangkok
- OSM: [way 23482754](https://www.openstreetmap.org/way/23482754) (area)

## Dimensions

- Height: 40 m · footprint: 410 x 550 m · **does not fit 1:1** (see SM64 notes)
- phra si rattana chedi: 40 m
- chakri maha prasat spire: 40 m
- prasat phra thep bidon: 32 m
- palace wall: 5 m
- site area m2: 218400 m
- wall length: 1900 m
- chakri hall length: 100 m

## Materials and colours

- whitewashed brick walls
- multi-coloured glazed roof tiles
- gold leaf and gilded stucco
- glass mosaic
- porcelain inlay
- wall white: `#f3efe4`
- roof orange: `#d4602a`
- roof green: `#2f7a4b`
- roof edge blue: `#2e4d8c`
- gold: `#d6a72c`
- gold dark: `#9a7420`
- mosaic blue: `#2c62a8`
- chakri body: `#ece8dc`
- paving: `#c9c2b2`

## Defining features (most recognisable first)

1. Phra Si Rattana Chedi: a gold bell-shaped (Sri Lankan style) chedi with a tall ringed spire, covered in gold tiles
2. tiered Thai roofs: 3-4 overlapping gables in orange tiles with green borders, chofa horn finials and naga-scale bargeboards
3. Chakri Maha Prasat throne hall: white Italianate body with three Thai prasat spires (mondop-style, gilded tiers)
4. Prasat Phra Thep Bidon: cruciform hall with a gilded prang tower
5. Phra Mondop: square library with a tall multi-tiered gilded spire
6. ubosot (Emerald Buddha chapel) with gilded columns and mosaic walls
7. yaksha (demon guardian) statues 6 m tall, gold and coloured
8. crenellated white outer wall with gates

- From far away: Cluster of golden spires and a gold bell chedi above layered orange-green roofs inside a white wall.
- At street level: Glittering gold and mosaic everywhere, white walls, roofs stacking up in steep layers, giant guardian statues.

## Surroundings

- Sanam Luang field to the north
- Chao Phraya river to the west
- Wat Pho to the south
- Na Phra Lan road along the north wall

## How OSM maps it

- way 23482754: historic=castle, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From Sanam Luang looking south: white wall with gold spires behind
- Inside Wat Phra Kaew: chedi, mondop and prasat in a row (east-west)
- Front of Chakri Maha Prasat from its lawn
- Photos: https://commons.wikimedia.org/wiki/Category:Grand_Palace%2C_Bangkok

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: modules: gold chedi (lathe 600), mondop spire (500), ubosot (1200), Chakri hall (1500), wall; other halls get a generic Thai-roof module
- Far LOD: roof prisms + 4 needles + bell
- Geometry vs texture: Geometry: tiered roofs, spires as stacked lathes, chedi, chofa horns as thin prisms. Texture: mosaic, tiles, gable carving.
- Textures:
  - `thai_roof_orange_green` 64x64: orange glazed tiles with green border rows
  - `thai_gold_mosaic` 64x64: gold with glass mosaic glints
  - `thai_gable_naga` 64x32: gilded gable end with naga bargeboard (alpha)
  - `thai_white_wall` 32x32: whitewash with crenellation shadow
- Scale and gameplay: Site is ~410 x 550 m: a 300 m level centred on Wat Phra Kaew fits the temple core. Heights < 50 m fit 1:1. Bangkok old-town test place (13.7563, 100.5018) is ~1 km north-east; the palace is outside its 300 m box but visible as a backdrop.

## Uncertain

- front_deg: the palace complex opens north to Sanam Luang; individual halls face east (Wat Phra Kaew ubosot faces east)
- chedi height ~40 m from secondary sources

## Sources

- https://en.wikipedia.org/wiki/Grand_Palace
- https://en.wikipedia.org/wiki/Wat_Phra_Kaew
- https://www.wikidata.org/wiki/Q873769
- https://www.openstreetmap.org/way/23482754
- Fame: 133515 English Wikipedia page views in 2025, 48 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/grand_palace_bangkok.mjs` (Dec 2026). The Grand Palace, Bangkok: its golden heart, Wat Phra Kaew (1782). On the upper terrace in a row from the west: Phra Si Rattana Chedi (the gold-tiled Sri Lankan bell chedi with its ringed spire, 40 m), Phra Mondop (the library: a cube of green-blue glass mosaic with gilded columns under a tall tiered spire) and Prasat Phra Thep Bidon (the cruciform pantheon: tiered orange-green roofs and the central prang); south of the terrace the ubosot of the Emerald Buddha (a long hall under three stepped tiers of orange-and-green roofs, gold gables, chofa horns, the gilded colonnade); the two golden chedis on their demons; the row of eight porcelain prangs (Phra Atthamaha Chedi) along the east. Model x = east (bearing -2.9). Positions from OSM (the named ways).

- Triangles near / mid / far: 4470 / 2136 / 900; collision 198; asset 99.0 KB.
- LOD switch distances: 60 / 150 / 320 m.
- In game: world place `bangkok_watphrakaew`, ares worst RSP 27.0 ms at the four landmark cameras (30 fps).
- Wat Phra Kaew only; Chakri Maha Prasat (220 m away) is not modelled.
