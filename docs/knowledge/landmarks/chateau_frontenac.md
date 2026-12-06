# Château Frontenac

Tier 3 · palace · Quebec City, CA (North America) · local name: Château Frontenac (fr)

## Location and orientation

- Centre: 46.81182, -71.20538 (OSM outline centre is 5 m away)
- Main axis bearing: 64.1° (osm relation/32580 min-area rectangle)
- OSM outline, minimum-area rectangle: 158.5 m x 82.8 m, long side at 64.1°
- Main facade faces: 135°
- Wikidata: [Q745964](https://www.wikidata.org/wiki/Q745964) · Wikipedia: https://en.wikipedia.org/wiki/Ch%C3%A2teau_Frontenac · Commons: https://commons.wikimedia.org/wiki/Category:Ch%C3%A2teau_Frontenac
- OSM: [relation 32580](https://www.openstreetmap.org/relation/32580) (outline)

## Dimensions

- Height: 79.9 m · footprint: 100 x 120 m
- central tower: 79.9 m
- main wings: 45 m
- floors: 18 m

## Materials and colours

- orange-red brick
- grey stone trim
- copper roofs (green patina)
- brick: `#a8553a`
- stone: `#9b958a`
- copper roof: `#5d8f7a`
- windows: `#2f3437`
- terrace boards: `#7a6248`

## Defining features (most recognisable first)

1. château-style hotel with a tall central tower (1924) topped by a steep green copper hip roof
2. steep verdigris copper roofs with many dormers, chimneys and pointed turrets
3. orange-red brick with stone trim
4. multiple wings stepping down the cliff
5. Dufferin Terrace wooden boardwalk with gazebos below on the cliff edge

- From far away: A green-roofed castle with a central tower on a cliff above the St. Lawrence.
- At street level: Brick walls, arched gateway courtyard, Dufferin Terrace.

## Surroundings

- St. Lawrence River below to the E/S
- Old Quebec
- Place d'Armes

## How OSM maps it

- relation 32580: building=hotel, tourism=hotel, building:levels=5, roof:shape=gabled, roof:colour=#6C7965, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 20 (0 with height), colours white
- Notes: Several building parts likely; generic generator makes boxes with flat roofs.

## Reference views

- From Lévis ferry: château above the cliff.
- From Dufferin Terrace looking N.
- Photos: https://commons.wikimedia.org/wiki/Category:Ch%C3%A2teau_Frontenac

## SM64 modelling notes

- Budget: near ~4000 tris, far ~300 tris
- Near LOD: wings, steep roofs, 8 turrets, dormers
- Far LOD: tower + roofs
- Geometry vs texture: Roofs/turrets geometry, dormers part texture.
- Textures:
  - `frontenac_brick` 64x64: red brick with windows
  - `copper_roof` 32x32: green patina seams
- Scale and gameplay: Fits 1:1.

## Uncertain

- front_deg ~135 (river facing SE)
- footprint approximate

## Sources

- https://en.wikipedia.org/wiki/Ch%C3%A2teau_Frontenac
- https://www.wikidata.org/wiki/Q745964
- https://www.openstreetmap.org/relation/32580
- Fame: 154283 English Wikipedia page views in 2025, 36 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/chateau_frontenac.mjs` -> `web/assets/landmarks/chateau_frontenac.e64lm` (28 KB); triangles near 1013 / mid 614 / far 346, collision 151.
- The OSM outline in brick with windows, steep copper roofs with dormers (texture), the central tower with its tall hipped roof and finials, five conical turrets (the big one on the river side from OSM way 396293665).
- Sheets: out/look/landmarks/chateau_frontenac_model.png; in game: out/look/landmarks/ingame_quebec_frontenac.jpg (world places quebec_frontenac).
