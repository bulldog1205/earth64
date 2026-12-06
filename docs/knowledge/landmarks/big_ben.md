# Big Ben (Elizabeth Tower)

Tier 1 · tower · London, GB (Europe) · local name: Elizabeth Tower (en)

## Location and orientation

- Centre: 51.50073, -0.12463 (OSM outline centre is 6 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 13.9 m x 13.9 m, long side at 6.3°
- Main facade faces: n/a
- Wikidata: [Q41225](https://www.wikidata.org/wiki/Q41225) · Wikipedia: https://en.wikipedia.org/wiki/Big_Ben · Commons: https://commons.wikimedia.org/wiki/Category:Elizabeth_Tower
- OSM: [way 123557148](https://www.openstreetmap.org/way/123557148) (outline)

## Dimensions

- Height: 96 m · footprint: 12 x 12 m
- clock dial centre: 55 m
- belfry top: 61 m
- spire base: 65 m
- finial: 96 m
- shaft side: 12 m
- clock dial diameter: 7 m
- minute hand length: 4.2 m
- Wikidata says: height [96.0] (m)

## Materials and colours

- Anston limestone cladding on brick
- cast-iron spire roof, gilded
- opal glass clock dials
- stone: `#c8b48a`
- stone shadow: `#9c8964`
- dial glass: `#efe9d8`
- dial frame blue: `#1f3b63`
- gilt: `#c9a24a`
- spire iron: `#3d4b5f`
- hands: `#14161a`

## Defining features (most recognisable first)

1. tall square Gothic Revival tower, uniform 12 m shaft with vertical tracery panels
2. four huge round clock faces (7 m) on all four sides, set in square gilded frames with Prussian-blue surrounds
3. belfry stage with tall pointed openings above the clocks
4. steep pyramidal cast-iron spire with lucarnes/dormers, flanked by small pinnacles
5. gilded orb-and-cross finial; the ayrton light lantern below the spire
6. Perpendicular Gothic detailing throughout (shields, crests, "DOMINE SALVAM FAC REGINAM" under the dials)

- From far away: Slim square tower with a bright clock disc near the top and a pointed dark spire, at the north end of the long parliament building.
- At street level: From Westminster Bridge: the clock faces readable, gilded tracery, lamp posts on the bridge.

## Surroundings

- Palace of Westminster to the S (attached)
- Westminster Bridge (green) and the Thames to the E
- Parliament Square to the W

## How OSM maps it

- way 123557148: building=yes, building:part=no, tourism=attraction, height=96, roof:shape=pyramidal, roof:height=35
- building:part ways within 250 m of the Wikidata point: 822 (773 with height, max 96.0 m), colours #063893, #666666, #91856b, #9c9688, #aaaaaa, #ccb38f, #dacaa8, #ddbb55
- Notes: Tagged with the wikidata id: way 123557148 (building=yes, height=96, roof:shape=pyramidal). 822 building:part ways within 250 m (773 with height).

## Reference views

- From Westminster Bridge looking W: tower with clock face and the river facade.
- From Parliament Square looking E.
- Photos: https://commons.wikimedia.org/wiki/Category:Elizabeth_Tower

## SM64 modelling notes

- Budget: near ~3500 tris, far ~250 tris
- Near LOD: shaft with recessed panels, 4 dial discs (16 segments) slightly proud, belfry with real openings, spire pyramid with dormers and corner pinnacles
- Far LOD: box + 4 dial quads + pyramid
- Geometry vs texture: Tower body, dial frames, belfry openings and spire are geometry; tracery and the clock are textures. Hands can be separate animated quads (show real time optional).
- Textures:
  - `bigben_dial` 64x64: clock face with Roman numerals and tracery, opal white
  - `perp_gothic_panel` 32x64: Perpendicular Gothic tracery panel in honey stone
  - `gilt_iron` 32x32: blue/gold ornament for the spire
- Scale and gameplay: Fits 1:1. The clock is an obvious gameplay hook (Tick Tock Clock nod). Collision: box shaft, walkable belfry ledge.

## Uncertain

- Dial frame blue tone after the 2017-2022 restoration (Prussian blue) vs older black.

## Model notes

`tools/landmarks/models/big_ben.mjs` -> `web/assets/landmarks/big_ben.e64lm` (30 KB): near 1392 / mid 784 / far 216 triangles, 62 collision triangles.

- Modelled: the 12.2 m panelled shaft with diagonal corner buttresses, the projecting clock stage (48.5-60.5 m) with the four 7 m opal dials (cut-out disc, gilt bezel, hands at ten past ten) in gilt frames on Prussian blue with the inscription band, corner turrets with pinnacles, the belfry stage with louvred lancets, the iron roof with two rows of gabled lucarnes, the Ayrton Light lantern, the spire with gilt bands and the orb-and-cross finial at 96 m; the gallery round the belfry is walkable.
- Simplified / left out: tracery and shields as textures; one clock time.
- Frame and fit: the shaft's centre (OSM way 123557148, recentred 6 m), bearing 6.3 (the palace grid).
- Measured: fit IoU 0.66 vs the scene's OSM buildings, outline distance 1.20 m, 10 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.0 (19.0), close 29.9 (12.8), mid 29.9 (24.8), overview 30.1 (17.8); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 116/116, kicks 6/6, swim_ok 3/3 (world suite place `london_westminster`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Big_Ben
- https://www.wikidata.org/wiki/Q41225
- https://www.openstreetmap.org/way/123557148
- Fame: 803164 English Wikipedia page views in 2025, 88 Wikipedia language editions
