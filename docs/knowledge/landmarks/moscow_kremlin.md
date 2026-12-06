# Moscow Kremlin

Tier 1 · fortress · Moscow, RU (Europe) · local name: Московский Кремль (ru)

## Location and orientation

- Centre: 55.752, 37.6175 (OSM outline centre is 310 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 706.2 m x 679.1 m, long side at 163.0°
- Main facade faces: n/a
- Wikidata: [Q133274](https://www.wikidata.org/wiki/Q133274) · Wikipedia: https://en.wikipedia.org/wiki/Kremlin · Commons: https://commons.wikimedia.org/wiki/Category:Moscow_Kremlin
- OSM: [relation 1360641](https://www.openstreetmap.org/relation/1360641) (area)

## Dimensions

- Height: 81 m · footprint: 500 x 700 m · **does not fit 1:1** (see SM64 notes)
- spasskaya tower: 71 m
- ivan the great bell tower: 81 m
- walls: [5, 19] m
- troitskaya tower: 80 m
- wall length: 2235 m
- towers: 20 m
- area ha: 27.5 m

## Materials and colours

- red brick walls and towers
- white stone
- gilded domes
- brick red: `#a6352a`
- white stone: `#efe9dc`
- tower roof green: `#4f7a5e`
- gold: `#d6aa3c`
- ruby star: `#b0122d`
- palace yellow: `#e6cf9b`
- clock blue: `#20304f`

## Defining features (most recognisable first)

1. triangular red brick fortress with crenellated swallowtail (Ghibelline) merlons on all walls
2. 20 towers with stepped green tent roofs, five crowned with ruby-red stars
3. Spasskaya Tower on Red Square: tiered tower with a big clock and a tall green tent and ruby star
4. inside: white cathedrals with gold onion domes and the tall white Ivan the Great bell tower with a gold dome
5. Grand Kremlin Palace (yellow-white) facing the river
6. Lenin mausoleum (dark red granite) in front of the east wall on Red Square

- From far away: Red crenellated walls with green-tented towers and red stars, gold domes peeking over.
- At street level: From Red Square: the wall with swallowtail merlons and Spasskaya Tower clock.

## Surroundings

- Red Square (E)
- Moskva river (S)
- Alexander Garden (W/NW)

## How OSM maps it

- relation 1360641: historic=castle, tourism=attraction, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 612 (586 with height, max 84.0 m), colours #2E8B57, #FFD700, #ec8859, #f9f17b, DarkGreen, gold, white, yellow

## Reference views

- From Red Square looking SW at the Spasskaya Tower and St Basil's.
- From the Bolshoy Kamenny bridge looking NE at the river front.
- Photos: https://commons.wikimedia.org/wiki/Category:Moscow_Kremlin

## SM64 modelling notes

- Budget: near ~6000 tris, far ~600 tris
- Near LOD: wall ribbon with merlon alpha, 20 tower models (3 types), Spasskaya hero, cathedrals cluster with gold domes, Ivan bell tower
- Far LOD: walls ribbon + tower boxes
- Geometry vs texture: Walls, towers, domes geometry; merlons alpha texture strip; clock texture.
- Textures:
  - `kremlin_wall` 64x64: red brick with white trim, swallowtail merlons alpha
  - `tent_roof_green` 32x32: green tiled tent roof
  - `gold_dome` 32x32: gilded
  - `spasskaya_clock` 64x64: clock face
- Scale and gameplay: 700 m across: too big for one 300 m level; the placement should use OSM wall/tower ways and only hero-model the Spasskaya Tower and the cathedral cluster when they fall inside.

## Uncertain

- Wall heights vary; Troitskaya is the tallest wall tower (80 m with star).

## Model notes

`tools/landmarks/models/moscow_kremlin.mjs` -> `web/assets/landmarks/moscow_kremlin.e64lm` (260 KB): near 9360 / mid 6182 / far 2413 triangles, 1167 collision triangles.

- Modelled: an area landmark generated from OSM data (tools/landmarks/data/moscow_kremlin.json): the 16 wall polygons extruded with walkways and cut-out swallowtail merlons, generic walls where OSM has none between neighbouring towers, 17 towers from their rings and heights (stages, white trim, octagonal arcaded stage and pinnacles on the big ones, green tents, the ruby stars on Spasskaya, Nikolskaya and Troitskaya, the Spasskaya clock), the Senate with its green dome, the Dormition, Archangel and Annunciation cathedrals with gold and silver onions, Ivan the Great (81 m) and its belfry, the Grand Kremlin Palace, the Arsenal, Lenin's Mausoleum.
- Simplified / left out: Borovitskaya, Vodovzvodnaya and Beklemishevskaya towers are missing from the OSM extract; other buildings inside stay generic (the footprint is a band along the walls).
- Frame and fit: the Kremlin's centre (research point), bearing 0, area: true; 700 m across, so its near / mid tiers are effectively always drawn (blocks cull).
- Measured: fit IoU 0.05 vs the scene's OSM buildings, outline distance 130.55 m, 88 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 29.9 (19.0), close 30.1 (17.8), mid 30.1 (17.8), overview 30.1 (9.9); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 168/168, kicks 6/6, swim_ok 0/0 (world suite place `moscow_redsquare`, Nov 30 2026)
- Dec 2026 art review: a grey generic office block stood in the wall line from Red Square: the scene's OSM parts of the Senate (and of Ivan the Great), left standing round the modelled ones because an area landmark's footprint is only the band along the walls. lmplace.js now also removes buildings standing mostly in a model's solid rings (266 instead of 88 replaced at moscow_redsquare). The overview camera was blank: 290 m from the Kremlin's centre in a 200 m view; level.js keeps the overview within half the view distance of its focus.

## Sources

- https://en.wikipedia.org/wiki/Kremlin
- https://www.wikidata.org/wiki/Q133274
- https://www.openstreetmap.org/relation/1360641
- Fame: 473107 English Wikipedia page views in 2025, 99 Wikipedia language editions
