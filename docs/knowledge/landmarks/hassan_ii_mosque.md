# Hassan II Mosque

Tier 2 · mosque · Casablanca, MA (Africa) · local name: مسجد الحسن الثاني (ar), Mosquée Hassan II (fr)

## Location and orientation

- Centre: 33.60734, -7.63256 (OSM outline centre is 102 m away)
- Main axis bearing: 92.4° (osm relation/12679400 min-area rectangle)
- OSM outline, minimum-area rectangle: 268.0 m x 179.9 m, long side at 92.4°
- Main facade faces: n/a
- Wikidata: [Q41346](https://www.wikidata.org/wiki/Q41346) · Wikipedia: https://en.wikipedia.org/wiki/Hassan_II_Mosque · Commons: https://commons.wikimedia.org/wiki/Category:Hassan_II_Mosque
- OSM: [way 118173667](https://www.openstreetmap.org/way/118173667) (outline), [relation 6002963](https://www.openstreetmap.org/relation/6002963) (outline), [relation 12679400](https://www.openstreetmap.org/relation/12679400) (outline)

## Dimensions

- Height: 210 m · footprint: 100 x 200 m
- minaret: 210 m
- prayer hall roof: 60 m
- minaret lantern: 30 m
- minaret side: 25 m
- prayer hall: [200, 100]
- esplanade m2: 30000 m

## Materials and colours

- concrete clad in marble, travertine and granite
- zellij tile mosaic
- green glazed roof tiles
- carved cedar wood
- titanium-bronze doors
- stone: `#e7dcc4`
- green tile: `#2e7d4f`
- zellij blue: `#1b5f8c`
- zellij green: `#26845a`
- ocean: `#2d6e8c`
- esplanade: `#d8cdb8`
- brass: `#b58b3d`

## Defining features (most recognisable first)

1. square minaret 210 m, 25 m wide, faced with green and blue zellij panels and carved stone, a lantern with a gold-ball finial on top
2. prayer hall with low pyramid roofs of emerald-green glazed tiles (retractable central roof)
3. built partly on reclaimed land over the Atlantic: waves at the seaward side
4. long arcades around a huge esplanade, horseshoe arches, marble columns
5. laser beam from the minaret top pointing toward Mecca at night

- From far away: A single giant square tower with a lantern, rising at the ocean's edge.
- At street level: Vast marble esplanade, fountains, green-roofed arcades and the minaret base covered in tile panels.

## Surroundings

- Atlantic ocean on the N and W sides
- esplanade and gardens to the S/E
- Casablanca corniche

## How OSM maps it

- way 118173667: building:part=yes, height=15
- relation 6002963: building=yes, amenity=place_of_worship, religion=muslim, tourism=attraction, type=building, layer=1
- relation 12679400: building=yes, amenity=place_of_worship, religion=muslim, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 17 (15 with height, max 210.0 m), colours #FFFFFF
- Notes: Mosque building way(s) plus the minaret; probably building:part with heights.

## Reference views

- From the esplanade looking toward the minaret.
- From the ocean side: mosque over the water.
- Photos: https://commons.wikimedia.org/wiki/Category:Hassan_II_Mosque

## SM64 modelling notes

- Budget: near ~4500 tris, far ~300 tris
- Near LOD: minaret box with panel insets + lantern; hall with tiled pyramid roofs; arcades
- Far LOD: tall box + low hall
- Geometry vs texture: Volumes and arches geometry; zellij and carving texture.
- Textures:
  - `zellij_green` 32x32: star zellij in green/blue
  - `green_roof_tile` 32x32: glazed green tile rows
  - `carved_stone_panel` 64x64: cream carved arabesque
- Scale and gameplay: 210 m fits within the 260 m room. Ocean side: water level and waves.

## Uncertain

- front/axis left null: the hall faces qibla (east); minaret is at the NW corner by the sea -- confirm from OSM
- prayer hall dimensions quoted 200 x 100 m

## Sources

- https://en.wikipedia.org/wiki/Hassan_II_Mosque
- https://www.wikidata.org/wiki/Q41346
- https://www.openstreetmap.org/way/118173667
- https://www.openstreetmap.org/relation/6002963
- https://www.openstreetmap.org/relation/12679400
- Fame: 120801 English Wikipedia page views in 2025, 54 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/hassan_ii_mosque.mjs` -> `web/assets/landmarks/hassan_ii_mosque.e64lm` (42 KB); triangles near 2018 / mid 1260 / far 246, collision 63.
- Minaret (zellij face texture, gallery merlons, lantern, finial) turned 45 deg as in OSM, the hall as the OSM tiers with green tile roofs.
- Sheets: out/look/landmarks/hassan_ii_mosque_model.png; in game: out/look/landmarks/ingame_casablanca_hassan_ii.jpg (world places casablanca_hassan_ii).
