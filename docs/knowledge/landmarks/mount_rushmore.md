# Mount Rushmore National Memorial

Tier 2 · monument · Keystone, South Dakota, US (North America) · local name: Mount Rushmore (en)

## Location and orientation

- Centre: 43.8791, -103.4591 (OSM outline centre is 22 m away)
- Main axis bearing: 19° (osm way/550692883 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 82.5 m x 31.6 m, long side at 19.0°
- Main facade faces: 135°
- Wikidata: [Q83497](https://www.wikidata.org/wiki/Q83497) · Wikipedia: https://en.wikipedia.org/wiki/Mount_Rushmore · Commons: https://commons.wikimedia.org/wiki/Category:Mount_Rushmore
- OSM: [node 357100300](https://www.openstreetmap.org/node/357100300) (node), [way 550692883](https://www.openstreetmap.org/way/550692883) (area), [relation 3508600](https://www.openstreetmap.org/relation/3508600) (area)

## Dimensions

- Height: 18 m · footprint: 56 x 30 m
- face height: 18 m
- summit elevation: 1745 m
- faces elevation: 1700 m
- carving width: 56 m
- nose length: 6 m

## Materials and colours

- granite cliff (carved)
- carved granite: `#c8c2b8`
- weathered granite: `#9a948a`
- pine forest: `#2f4a32`
- talus: `#b0aaa0`

## Defining features (most recognisable first)

1. four 18 m faces carved in a granite cliff, left to right: Washington, Jefferson, Roosevelt, Lincoln
2. carved faces lighter than the surrounding grey rock
3. talus/rubble slope below the faces
4. pine forest around
5. Avenue of Flags and Grand View Terrace viewing platform below to the SE

- From far away: Pale faces in a granite mountain above dark pines.
- At street level: From the terrace: faces high on the cliff.

## Surroundings

- Black Hills forest
- Avenue of Flags
- amphitheatre

## How OSM maps it

- node 357100300: tourism=attraction, natural=peak, ele=1725
- way 550692883: historic=monument, tourism=attraction
- relation 3508600: ele=1541, type=boundary, boundary=national_park
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Memorial area (Wikidata OSM relation 3508600) - the faces are terrain, not buildings.

## Reference views

- From the Grand View Terrace looking NW.
- Photos: https://commons.wikimedia.org/wiki/Category:Mount_Rushmore

## SM64 modelling notes

- Budget: near ~4000 tris, far ~200 tris
- Near LOD: 4 faces 800 each blended into a terrain cliff
- Far LOD: textured cliff card
- Geometry vs texture: Faces as geometry glued to the DEM cliff.
- Textures:
  - `rushmore_faces` 64x64: faces baked for far
  - `granite` 64x64: grey granite
- Scale and gameplay: Terrain-driven: carve faces into the DEM cliff at 1:1.

## Uncertain

- front_deg ~135 (faces SE)

## Sources

- https://en.wikipedia.org/wiki/Mount_Rushmore
- https://www.wikidata.org/wiki/Q83497
- https://www.openstreetmap.org/node/357100300
- https://www.openstreetmap.org/way/550692883
- https://www.openstreetmap.org/relation/3508600
- Fame: 1708181 English Wikipedia page views in 2025, 96 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/mount_rushmore.mjs` -> `web/assets/landmarks/mount_rushmore.e64lm` (37 KB); triangles near 1450 / mid 920 / far 310, collision 30.
- Four heads (lofted ovals with nose / brow / eye relief and shading) in a granite cliff block with talus and pines; flatten false. A coarse first model: the faces read only from near.
- Sheets: out/look/landmarks/mount_rushmore_model.png; in game: out/look/landmarks/ingame_sd_mount_rushmore.jpg (world places sd_mount_rushmore).
