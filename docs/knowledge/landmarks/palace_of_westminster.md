# Palace of Westminster (Houses of Parliament)

Tier 1 · government · London, GB (Europe) · local name: Palace of Westminster (en)

## Location and orientation

- Centre: 51.49929, -0.12461 (OSM outline centre is 7 m away)
- Main axis bearing: 7.1° (osm relation/1567699 min-area rectangle)
- OSM outline, minimum-area rectangle: 271.4 m x 102.2 m, long side at 7.1°
- Main facade faces: 102°
- Wikidata: [Q62408](https://www.wikidata.org/wiki/Q62408) · Wikipedia: https://en.wikipedia.org/wiki/Palace_of_Westminster · Commons: https://commons.wikimedia.org/wiki/Category:Palace_of_Westminster
- OSM: [relation 1567699](https://www.openstreetmap.org/relation/1567699) (outline)

## Dimensions

- Height: 98.5 m · footprint: 90 x 266 m
- victoria tower: 98.5 m
- elizabeth tower: 96 m
- central tower: 91 m
- river facade roofline: 25 m
- roof ridge: 30 m
- river frontage: 266 m

## Materials and colours

- Anston magnesian limestone
- cast-iron roof tiles
- gilding
- stone: `#c8b48a`
- stone dark: `#8e7c5a`
- roof iron: `#45505a`
- gilt: `#c9a24a`
- flag: `#c8102e`

## Defining features (most recognisable first)

1. very long Perpendicular Gothic river facade, ~266 m, with a rhythm of narrow vertical bays and pinnacles
2. Elizabeth Tower (Big Ben) at the north end
3. massive square Victoria Tower at the south end, 98.5 m, with corner turrets and a flagpole
4. slender octagonal Central Tower (spire, 91 m) in the middle
5. many small pinnacles, turrets and pointed lantern spires along the roofline
6. steep dark cast-iron roofs with iron cresting
7. terrace along the river at water level
8. Westminster Hall (medieval, big pitched roof) on the west side

- From far away: A long honey-coloured wall along the river with a forest of pinnacles, two big towers at the ends and a thin spire in the middle.
- At street level: Endless gothic tracery panels; from Parliament Square the Westminster Hall gable and Big Ben.

## Surroundings

- Thames directly east, Westminster Bridge to the north
- Victoria Tower Gardens to the south
- Parliament Square and Westminster Abbey to the west

## How OSM maps it

- relation 1567699: building=government, historic=castle, tourism=attraction, building:levels=4, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 911 (904 with height, max 120.0 m), colours #063893, #666666, #91856b, #9c9688, #aaaaaa, #ccb38f, #dacaa8, #ddbb55
- Notes: Tagged with the wikidata id: relation 1567699 (building=government, historic=castle). 911 building:part ways within 250 m (904 with height). Large complex, typically many building ways/parts; Elizabeth Tower is its own feature (big_ben).

## Reference views

- From Lambeth / South Bank across the Thames looking W: full river facade.
- From Westminster Bridge looking SW.
- Photos: https://commons.wikimedia.org/wiki/Category:Palace_of_Westminster

## SM64 modelling notes

- Budget: near ~6000 tris, far ~600 tris
- Near LOD: courtyard block as extruded masses with bay fins, Victoria Tower, Central Tower octagon + spire, rows of pinnacles as instanced cones, Westminster Hall roof
- Far LOD: long block + 3 towers, gothic facade texture
- Geometry vs texture: Towers, roofs, pinnacles (instanced) and the bay rhythm as geometry fins; tracery and windows as tiling textures.
- Textures:
  - `perp_gothic_bay` 32x64: one Perpendicular bay with windows and tracery
  - `perp_gothic_parapet` 64x32: parapet with pinnacles
  - `cast_iron_roof` 32x32: dark diamond tiles
- Scale and gameplay: Fits 1:1. Very long: if the level is 300 m the palace dominates the river. Victoria Tower flat roof with corner turrets is walkable.

## Uncertain

- axis/front from memory; prefer the OSM outline bearing.

## Model notes

`tools/landmarks/models/palace_of_westminster.mjs` -> `web/assets/landmarks/palace_of_westminster.e64lm` (82 KB): near 3341 / mid 1495 / far 818 triangles, 342 collision triangles.

- Modelled: the whole OSM outline (relation 1567699) extruded to the 24 m parapet with Perpendicular bays, the river front with buttress fins and pinnacles, pitched cast-iron roofs over the ranges, the two mansard pavilions with octagonal turrets, the steep end pavilions, the Central Tower (octagon, pinnacles, spire to 91 m), the Victoria Tower (23 m square, 73 m, panelled stages, the Sovereign's Entrance, octagonal corner turrets to 96 m, the flagpole with the Union Flag).
- Simplified / left out: the inner courts are under one roof deck; Westminster Hall is outside this OSM outline and stays generic; Elizabeth Tower is its own model (big_ben). Near tier only within 45 m (the 270 m palace's near tier is drawn whole).
- Frame and fit: x across the river front (compass 97 deg), z north-south along the river, bearing 7.1; footprint = the relation's outline (85 points).
- Measured: fit IoU 0.78 vs the scene's OSM buildings, outline distance 5.66 m, 165 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.0 (34.0), close 30.1 (31.5), mid 29.9 (33.8), overview 30.0 (17.2); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 116/116, kicks 6/6, swim_ok 3/3 (world suite place `london_westminster`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Palace_of_Westminster
- https://www.wikidata.org/wiki/Q62408
- https://www.openstreetmap.org/relation/1567699
- Fame: 509369 English Wikipedia page views in 2025, 86 Wikipedia language editions
