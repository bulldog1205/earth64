# Pyramid of the Sun, Teotihuacan

Tier 3 · pyramid · Teotihuacan, MX (North America) · local name: Pirámide del Sol (es)

## Location and orientation

- Centre: 19.6925, -98.8438 (OSM outline centre is 66 m away)
- Main axis bearing: 15.5° (curated)
- OSM outline, minimum-area rectangle: 236.4 m x 220.5 m, long side at 105.4°
- Main facade faces: 285°
- Wikidata: [Q29238](https://www.wikidata.org/wiki/Q29238) · Wikipedia: https://en.wikipedia.org/wiki/Pyramid_of_the_Sun · Commons: https://commons.wikimedia.org/wiki/Category:Pir%C3%A1mide_del_Sol
- OSM: [relation 3373254](https://www.openstreetmap.org/relation/3373254) (outline)

## Dimensions

- Height: 65 m · footprint: 222 x 225 m
- tiers: 5 m
- base: [225, 222]
- tiers: 5 m
- stair: west face, double stair
- Wikidata says: height [65.0] (m)

## Materials and colours

- rubble and adobe core faced with volcanic stone
- stone: `#8a7e6e`
- stone light: `#a99d8b`
- dry grass: `#b8a77a`
- sky: `#9fc3e0`

## Defining features (most recognisable first)

1. huge stepped pyramid of 5 tiers with talud (sloping) walls
2. a single broad stairway climbing the west face, with landings at each tier
3. flat summit platform (temple gone)
4. rough dark volcanic stone texture with small pebbles set in mortar
5. faces the Avenue of the Dead to the west

- From far away: A broad, stepped grey-brown pyramid with a stair up one face, echoing the mountains behind.
- At street level: Steep stair and talud walls of rough stone.

## Surroundings

- Avenue of the Dead to the W
- Pyramid of the Moon 750 m N
- Cerro Gordo mountain behind

## How OSM maps it

- relation 3373254: building=pyramid, historic=ruins, tourism=attraction, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 1 (1 with height, max 65.0 m)
- Notes: One way (historic=archaeological_site/building).

## Reference views

- From the Pyramid of the Moon looking S down the Avenue of the Dead.
- From the avenue looking E at the stair.
- Photos: https://commons.wikimedia.org/wiki/Category:Pir%C3%A1mide_del_Sol

## SM64 modelling notes

- Budget: near ~2000 tris, far ~100 tris
- Near LOD: 5 tiers + stair steps
- Far LOD: stepped pyramid
- Geometry vs texture: Tiers and stairs geometry.
- Textures:
  - `teotihuacan_stone` 64x64: rough volcanic stone with pebbles
- Scale and gameplay: Fits 1:1 (65 m); 225 m wide fills most of a 300 m level.

## Uncertain

- tier count often given as 5; axis 15.5 deg E of N is the city grid

## Sources

- https://en.wikipedia.org/wiki/Pyramid_of_the_Sun
- https://www.wikidata.org/wiki/Q29238
- https://www.openstreetmap.org/relation/3373254
- Fame: 140832 English Wikipedia page views in 2025, 50 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/teotihuacan_sun.mjs` -> `web/assets/landmarks/teotihuacan_sun.e64lm` (31 KB); triangles near 2084 / mid 1144 / far 58, collision 52.
- Five talud tiers with ledges, the west stair (walkable, 36 deg), foot platform; OSM outline incl. the stair platform.
- Sheets: out/look/landmarks/teotihuacan_sun_model.png; in game: out/look/landmarks/ingame_teotihuacan_sun.jpg (world places teotihuacan_sun).
