# Koutoubia Mosque

Tier 2 · mosque · Marrakech, MA (Africa) · local name: جامع الكتبية (ar), ⵜⵉⵎⵣⴳⵉⴷⴰ ⵏ ⴽⵓⵜⵓⴱⵢⴰ (zgh)

## Location and orientation

- Centre: 31.62412, -7.99354 (OSM outline centre is 56 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 94.2 m x 65.3 m, long side at 68.5°
- Main facade faces: n/a
- Wikidata: [Q1137533](https://www.wikidata.org/wiki/Q1137533) · Wikipedia: https://en.wikipedia.org/wiki/Kutubiyya_Mosque · Commons: https://commons.wikimedia.org/wiki/Category:Koutoubia_Mosque
- OSM: [relation 12255861](https://www.openstreetmap.org/relation/12255861) (outline)

## Dimensions

- Height: 77 m · footprint: 12.5 x 12.5 m
- tower top: 69 m
- lantern top with finial: 77 m
- tile band: 60 m
- minaret side: 12.5 m
- prayer hall: [90, 60]
- lantern side: 6 m
- Wikidata says: height [68.0], width [12.5] (m)

## Materials and colours

- rubble stone and sandstone
- brick decorative panels
- turquoise/white ceramic band
- gilded copper balls
- stone: `#c08a62`
- merlons: `#b47a52`
- tile band: `#2a8f8a`
- copper balls: `#c9a040`
- garden green: `#5f8f4a`
- sky: `#9fc6e6`

## Defining features (most recognisable first)

1. square Almohad minaret, 1:5 width:height, nearly blank warm-ochre walls
2. each face different: tiers of blind arches and sebka (interlaced lozenge) panels and small windows
3. a band of turquoise/white glazed tiles just below the crenellated top
4. stepped merlons crown the shaft
5. small square lantern on top with its own dome and a finial of 3 gilded copper balls
6. low prayer hall to the south-west with green-tiled roofs, ruined first mosque foundations beside it

- From far away: A single square stone tower with a small lantern, the tallest thing in the medina.
- At street level: Blank ochre stone walls with arched window panels above, palm garden around.

## Surroundings

- Koutoubia gardens with palms and orange trees
- Jemaa el-Fnaa ~ 300 m east
- medina walls and ramparts beyond
- horse carriages on Avenue Mohammed V

## How OSM maps it

- relation 12255861: building=mosque, amenity=place_of_worship, religion=muslim, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 44 (44 with height, max 71.0 m), colours #975d51, #C0A699
- Notes: Mosque building plus a separate minaret way; minaret ought to carry height/building:part.

## Reference views

- From Jemaa el-Fnaa looking W at sunset.
- From the gardens: minaret framed by palms.
- Photos: https://commons.wikimedia.org/wiki/Category:Koutoubia_Mosque

## SM64 modelling notes

- Budget: near ~2200 tris, far ~150 tris
- Near LOD: shaft box with recessed panels (inset quads), merlons, lantern + dome + balls
- Far LOD: box + lantern
- Geometry vs texture: Shaft and panel insets geometry, sebka patterns texture.
- Textures:
  - `almohad_sebka` 64x64: lozenge net panels on ochre stone
  - `koutoubia_tiles` 32x32: turquoise tile band
- Scale and gameplay: Fits 1:1. Rooftop of the minaret is a natural summit star.

## Uncertain

- height: 69 m to the top of the shaft, 77 m incl. lantern+finial (Wikidata says 68 m)
- front/axis null: square minaret roughly aligned to qibla (SE), check OSM

## Sources

- https://en.wikipedia.org/wiki/Kutubiyya_Mosque
- https://www.wikidata.org/wiki/Q1137533
- https://www.openstreetmap.org/relation/12255861
- Fame: 55833 English Wikipedia page views in 2025, 42 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/koutoubia.mjs` -> `web/assets/landmarks/koutoubia.e64lm` (22 KB); triangles near 916 / mid 494 / far 166, collision 20.
- Minaret only (the prayer hall stays OSM parts): four different face textures (windows, lobed arches, sebka, tile band), merlons, lantern, three gilded balls. The research outline (the whole mosque relation) is deliberately not in SPEC.osm.
- Sheets: out/look/landmarks/koutoubia_model.png; in game: out/look/landmarks/ingame_marrakech_koutoubia.jpg (world places marrakech_koutoubia).
