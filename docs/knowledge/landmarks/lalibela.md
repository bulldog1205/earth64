# Church of Saint George (Bete Giyorgis), Lalibela

Tier 3 · church · Lalibela, ET (Africa) · local name: ቤተ ጊዮርጊስ (am)

## Location and orientation

- Centre: 12.03163, 39.04115 (OSM outline centre is 2 m away)
- Main axis bearing: 9.5° (osm way/266054164 square-ish outline: edge bearing, 90-degree symmetric)
- OSM outline, minimum-area rectangle: 11.9 m x 11.8 m, long side at 9.5°
- Main facade faces: 270°
- Wikidata: [Q7971367](https://www.wikidata.org/wiki/Q7971367) · Wikipedia: https://en.wikipedia.org/wiki/Church_of_Saint_George%2C_Lalibela · Commons: https://commons.wikimedia.org/wiki/Category:Biete_Ghiorgis
- OSM: [way 266054164](https://www.openstreetmap.org/way/266054164) (outline)

## Dimensions

- Height: 12 m · footprint: 12 x 12 m
- pit depth: 12 m
- roof level: 0 m
- cross arm width: 4 m
- pit: [25, 25]

## Materials and colours

- carved monolithically from red volcanic tuff
- tuff: `#9c5a3c`
- lichen: `#8a8f5a`
- pit floor: `#7a4a32`
- grass: `#7f8a4a`

## Defining features (most recognisable first)

1. Greek-cross church cut down into the rock: its flat roof is level with the surrounding ground
2. three nested relief crosses (Maltese-style) carved on the roof
3. stands free in a 12 m deep square trench, reached through a tunnel/trench
4. two rows of windows: lower blind, upper with ogee/floral tops
5. stepped plinth base, simple vertical walls
6. lichen staining on the reddish rock

- From far away: Seen from above: a cross shape sunken in the ground.
- At street level: Looking down from the pit edge onto the roof cross, or up from the trench bottom at the walls.

## Surroundings

- rocky plateau with eucalyptus
- other rock-hewn churches nearby
- pilgrims in white shawls

## How OSM maps it

- way 266054164: building=church, historic=church, amenity=place_of_worship, religion=christian, tourism=attraction, height=12, building:material=stone
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: A building way of the cross outline (amenity=place_of_worship) inside a larger site; the pit is not mapped as such: the terrain must be cut.

## Reference views

- Top-down from the rim, the cross roof.
- Low-angle from the trench floor at the entrance.
- Photos: https://commons.wikimedia.org/wiki/Category:Biete_Ghiorgis

## SM64 modelling notes

- Budget: near ~2000 tris, far ~100 tris
- Near LOD: cross prism + pit walls + window insets
- Far LOD: cross card in the ground
- Geometry vs texture: Church and pit walls geometry; windows inset geometry.
- Textures:
  - `lalibela_tuff` 64x64: reddish tuff with lichen patches
- Scale and gameplay: Fits 1:1. Requires a terrain cut (negative space): a great pit to jump into.

## Uncertain

- front_deg 270 assumed (entrance west); pit dimensions approximate

## Sources

- https://en.wikipedia.org/wiki/Church_of_Saint_George%2C_Lalibela
- https://www.wikidata.org/wiki/Q7971367
- https://www.openstreetmap.org/way/266054164
- Fame: 50407 English Wikipedia page views in 2025, 34 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/lalibela.mjs` -> `web/assets/landmarks/lalibela.e64lm` (7 KB); triangles near 264 / mid 240 / far 168, collision 50.
- The cross church (OSM ring) with plinth steps, window texture and the nested roof crosses, standing 12 m deep: SPEC.sink lowers the origin and the flattened ground in its 25 m pit; the model lines the pit walls and lays a rock lip over the feather.
- Sheets: out/look/landmarks/lalibela_model.png.
