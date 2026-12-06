# El Castillo (Temple of Kukulcán), Chichén Itzá

Tier 1 · pyramid · Chichén Itzá, Yucatán, MX (North America) · local name: El Castillo (es), Templo de Kukulkán (yua)

## Location and orientation

- Centre: 20.68288, -88.56861 (OSM outline centre is 30 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 71.0 m x 70.8 m, long side at 6.3°
- Main facade faces: 22°
- Wikidata: [Q1128327](https://www.wikidata.org/wiki/Q1128327) · Wikipedia: https://en.wikipedia.org/wiki/El_Castillo%2C_Chichen_Itza · Commons: https://commons.wikimedia.org/wiki/Category:Chichen_Itza_-_Castillo
- OSM: [relation 3370923](https://www.openstreetmap.org/relation/3370923) (outline)

## Dimensions

- Height: 30 m · footprint: 55.3 x 55.3 m
- platforms top: 24 m
- temple top: 30 m
- terrace height each: 2.6 m
- base side: 55.3 m
- terraces: 9 m
- stairways: 4 m
- steps per stair: 91 m
- temple side: 13 m
- stair width: 8.9 m
- Wikidata says: height [24.0], width [55.5] (m)

## Materials and colours

- limestone blocks
- limestone: `#cdbfa6`
- weathered grey: `#9e9789`
- shadow: `#6f6a60`
- grass: `#7a9a52`
- sky: `#a0c8e8`

## Defining features (most recognisable first)

1. stepped pyramid of 9 sloped terraces with recessed panels on each
2. four steep central stairways (one per side, 91 steps each, 365 with the top)
3. feathered-serpent heads at the foot of the north stair balustrades
4. square temple on top with doorways framed by serpent columns (north) and a frieze
5. equinox shadow: triangles of light along the north balustrade forming a serpent body
6. flat grassy plaza around

- From far away: A stepped square pyramid with a box temple on top in flat jungle.
- At street level: Steep stair, serpent heads at the base, stone terraces.

## Surroundings

- Great Plaza lawns
- Temple of the Warriors to the E
- Great Ball Court to the NW
- Sacred Cenote to the N via a sacbe

## How OSM maps it

- relation 3370923: building=pyramid, historic=ruins, tourism=attraction, height=30, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: One way (historic=archaeological_site / building).

## Reference views

- Frontal from the north (Great Plaza).
- Corner view showing two stairs and terraces.
- Photos: https://commons.wikimedia.org/wiki/Category:Chichen_Itza_-_Castillo

## SM64 modelling notes

- Budget: near ~3000 tris, far ~150 tris
- Near LOD: 9 terraces with panel insets, 4 stairs as real steps (near)
- Far LOD: stepped pyramid 9 tiers
- Geometry vs texture: Terraces and stairs geometry.
- Textures:
  - `maya_limestone` 64x64: terrace panel blocks
  - `stair_steps` 32x32: stair
- Scale and gameplay: Fits 1:1. Classic climbable summit.

## Uncertain

- height 24 m to the platform, 30 m to temple top (Wikidata 24)
- front_deg 22: pyramid rotated ~17-22 deg east of north; main stair faces N-NE

## Sources

- https://en.wikipedia.org/wiki/El_Castillo%2C_Chichen_Itza
- https://www.wikidata.org/wiki/Q1128327
- https://www.openstreetmap.org/relation/3370923
- Fame: 174653 English Wikipedia page views in 2025, 40 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/chichen_itza.mjs` -> `web/assets/landmarks/chichen_itza.e64lm` (41 KB); triangles near 2138 / mid 584 / far 300, collision 460.
- Nine talud terraces (textured panels), four 91-step stairs (near: real steps; collision treads every second step, Mario climbs them), balustrades, serpent heads (boxes), temple with doorways and merlons.
- Sheets: out/look/landmarks/chichen_itza_model.png; in game: out/look/landmarks/ingame_yucatan_chichen_itza.jpg (world places yucatan_chichen_itza).
