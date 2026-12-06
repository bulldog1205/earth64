# Neuschwanstein Castle

Tier 1 · castle · Schwangau, DE (Europe) · local name: Schloss Neuschwanstein (de)

## Location and orientation

- Centre: 47.5576, 10.7498 (OSM outline centre is 13 m away)
- Main axis bearing: 68.3° (osm way/221601969 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 159.1 m x 65.9 m, long side at 68.3°
- Main facade faces: n/a
- Wikidata: [Q4152](https://www.wikidata.org/wiki/Q4152) · Wikipedia: https://en.wikipedia.org/wiki/Neuschwanstein_Castle · Commons: https://commons.wikimedia.org/wiki/Category:Neuschwanstein_Castle
- OSM: [way 221601969](https://www.openstreetmap.org/way/221601969) (area)

## Dimensions

- Height: 65 m · footprint: 40 x 150 m
- highest tower: 65 m
- palas roof ridge: 50 m
- gatehouse: 25 m
- length: 150 m
- ridge elevation asl: 965 m
- Wikidata says: height [65.0] (m)

## Materials and colours

- brick clad in white limestone
- red brick gatehouse
- slate roofs
- limestone: `#eceae2`
- limestone shadow: `#bdb9ad`
- gatehouse brick: `#b5604a`
- slate roof: `#5c6b78`
- roof finials gold: `#c9a24a`
- forest: `#2f4a2f`
- rock: `#8e8a80`

## Defining features (most recognisable first)

1. fairy-tale white castle on a steep rocky ridge above a gorge, forest all around
2. tall slender round towers with pointed blue-grey conical roofs and gilded finials
3. the Palas: a tall block with stepped gables and many arched windows, with balconies over the cliff
4. red-brick gatehouse (Torbau) with corner turrets at the entrance
5. a tall square tower and a stair tower with a spire on the courtyard side
6. Romanesque Revival round-arched windows in groups

- From far away: White walls and needle turrets on a cliff, lake plain and Alps behind (the Disney model).
- At street level: Approach road to the red gatehouse; walls rising sheer above.

## Surroundings

- Poellat gorge with Marienbruecke (steel footbridge) and waterfall to the south
- Alpsee and Hohenschwangau castle (yellow) below
- forested mountainside and the Forggensee plain

## How OSM maps it

- way 221601969: historic=castle, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 33 (32 with height, max 65.0 m), colours #f2ebc0, #f44e25, white

## Reference views

- From the Marienbruecke: the classic three-quarter view from above with the plain behind.
- From the plain/Hohenschwangau looking up.
- Photos: https://commons.wikimedia.org/wiki/Category:Neuschwanstein_Castle

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: Palas and towers with conical roofs (16-segment cones), gatehouse, walls following the rock; rock as a sculpted mesh
- Far LOD: white blocks + cones on the ridge
- Geometry vs texture: Towers, roofs, gables, balconies geometry; windows textures.
- Textures:
  - `neuschwanstein_wall` 64x64: white limestone with round-arch windows
  - `slate_blue` 32x32: blue-grey slate
  - `gatehouse_brick` 32x32: red brick
- Scale and gameplay: Fits 1:1 and is basically Peach's Castle: the best SM64 landmark. Needs its rock ridge (DEM is too coarse for the gorge: add a precomputed rock mesh).

## Uncertain

- Orientation left to OSM; tower heights other than the main 65 m are estimates.

## Model notes

`tools/landmarks/models/neuschwanstein.mjs` -> `web/assets/landmarks/neuschwanstein.e64lm` (58 KB): near 2652 / mid 1521 / far 392 triangles, 326 collision triangles.

- Modelled: the Palas with Romanesque arcade windows, steep slate roof, stepped gables and dormers, the stair tower (octagonal, cone to 65 m), the slim north tower and the corner turrets with gilded finials, the knights' house, the bower, the connecting wing, the square tower with its octagonal top, the red brick gatehouse with corner turrets, a rock plinth to -28 m covering the ridge's slopes.
- Simplified / left out: the Sängersaal's interior and the balconies over the cliff are not modelled; one window texture.
- Frame and fit: x along the ridge (compass 68 deg), bearing -21.7, flatten: false; footprint = the castle's buildings' outline (the site way is not a building).
- Measured: fit IoU 0.59 vs the scene's OSM buildings, outline distance 5.70 m, 34 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.0 (29.1), close 30.1 (22.0), mid 29.9 (23.8), overview 30.0 (13.7); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 24/24, kicks 6/6, swim_ok 1/1 (world suite place `neuschwanstein`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Neuschwanstein_Castle
- https://www.wikidata.org/wiki/Q4152
- https://www.openstreetmap.org/way/221601969
- Fame: 852513 English Wikipedia page views in 2025, 93 Wikipedia language editions
