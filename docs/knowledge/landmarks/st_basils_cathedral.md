# Saint Basil's Cathedral

Tier 1 · church · Moscow, RU (Europe) · local name: Храм Василия Блаженного (ru)

## Location and orientation

- Centre: 55.75253, 37.62308 (OSM outline centre is 7 m away)
- Main axis bearing: 146.2° (osm relation/3030568 min-area rectangle)
- OSM outline, minimum-area rectangle: 51.7 m x 46.5 m, long side at 146.2°
- Main facade faces: n/a
- Wikidata: [Q129846](https://www.wikidata.org/wiki/Q129846) · Wikipedia: https://en.wikipedia.org/wiki/Saint_Basil%27s_Cathedral · Commons: https://commons.wikimedia.org/wiki/Category:Saint_Basil%27s_Cathedral
- OSM: [relation 3030568](https://www.openstreetmap.org/relation/3030568) (outline), [relation 3224486](https://www.openstreetmap.org/relation/3224486) (outline)

## Dimensions

- Height: 65 m · footprint: 50 x 60 m
- central tent spire: 47.5 m
- cross top: 65 m
- onion domes: [30, 40] m
- chapels: 9 m
- onion domes: 8 m
- central tent: 1 m
- bell tower: 1 m
- Wikidata says: height [47.5] (m)

## Materials and colours

- red brick
- painted iron domes
- brick red: `#a63a2e`
- white trim: `#efe7d8`
- dome green: `#2f7a52`
- dome gold: `#d6a93a`
- dome red: `#c0392b`
- dome blue: `#2d6aa5`
- dome white: `#f0ede4`
- tent green: `#4e7f5b`

## Defining features (most recognisable first)

1. eight colourful onion domes around a central tall tent-roofed tower (shatyor)
2. each onion dome different: spiral stripes (red/green, yellow/green), zigzag chevrons, faceted, studded
3. red brick body with white stone trim, kokoshnik gables stacked under each dome
4. domes sit on drums of different heights, the four main axis chapels taller than the four diagonal ones
5. small separate bell tower with a tent roof (SE)
6. raised platform with arcaded galleries and stairs

- From far away: A bouquet of striped candy-coloured onions around one pointed tent, at the end of Red Square.
- At street level: Red brick, painted galleries, every dome a different pattern above you.

## Surroundings

- Red Square to the north
- Kremlin wall and Spasskaya Tower to the west
- Moskva river and the Bolshoy Moskvoretsky bridge to the south

## How OSM maps it

- relation 3030568: building=cathedral, amenity=place_of_worship, religion=christian, tourism=attraction, height=67, type=multipolygon
- relation 3224486: building=cathedral, amenity=place_of_worship, religion=christian, type=building
- building:part ways within 250 m of the Wikidata point: 594 (593 with height, max 71.0 m), colours #FFD700, #a8a8a8, #c1786c, #d78660, #ec8859, #ffd700, white, yellow

## Reference views

- From Red Square looking S toward the cathedral with the Spasskaya Tower to the right.
- Photos: https://commons.wikimedia.org/wiki/Category:Saint_Basil%27s_Cathedral

## SM64 modelling notes

- Budget: near ~6000 tris, far ~450 tris
- Near LOD: 9 chapels as octagonal drums, 8 onion domes (16x10 each with pattern UVs), central tent spire, kokoshnik tiers, base gallery
- Far LOD: tent + 8 balls
- Geometry vs texture: Domes and drums geometry, all patterns textures (one per dome).
- Textures:
  - `basil_dome_spiral_rg` 64x64: red/green spiral stripes
  - `basil_dome_zigzag` 64x64: yellow/green chevrons
  - `basil_dome_facet` 64x64: studded faceted dome
  - `basil_brick` 64x64: red brick with white trim
- Scale and gameplay: Fits 1:1 (65 m). Basically a Bowser-castle-friendly stage: domes as round platforms.

## Uncertain

- Wikidata height 47.5 m refers to the central tent; the cross tip is about 65 m.

## Model notes

`tools/landmarks/models/st_basils_cathedral.mjs` -> `web/assets/landmarks/st_basils_cathedral.e64lm` (94 KB): near 4075 / mid 2090 / far 734 triangles, 462 collision triangles.

- Modelled: the central tent tower (octagon, three tiers of kokoshniki, tent with ribs and stars, gilded onion and cross at 66 m), the four axial and four diagonal chapels on the gallery platform with ten differently painted onion domes (spirals red/green and yellow/green, blue chevrons, studded green, red ribs, diamonds), the arcaded gallery, the west stair, the small St Basil chapel, the tent-roofed bell tower.
- Simplified / left out: kokoshniki as flat gables; the gallery is an open terrace on the platform.
- Frame and fit: axes along the chapels' cross (compass 64 deg), bearing -26, the central tower at the origin; positions and heights from the 520 OSM building:parts; footprint = relation 3030568.
- Measured: fit IoU 0.98 vs the scene's OSM buildings, outline distance 0.23 m, 260 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 29.6 (34.5), close 29.9 (21.3), mid 30.0 (29.0), overview 30.1 (21.4); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 168/168, kicks 6/6, swim_ok 0/0 (world suite place `moscow_redsquare`, Nov 30 2026)
- Dec 2026 art review: the dark smeared halos round the domes in the close / overview shots were the far tier and the impostor's cards drawn together with the near tier (the shared LOD stand-in bug, blob.js `landmarkAltPages`), not the model.

## Sources

- https://en.wikipedia.org/wiki/Saint_Basil%27s_Cathedral
- https://www.wikidata.org/wiki/Q129846
- https://www.openstreetmap.org/relation/3030568
- https://www.openstreetmap.org/relation/3224486
- Fame: 317302 English Wikipedia page views in 2025, 79 Wikipedia language editions
