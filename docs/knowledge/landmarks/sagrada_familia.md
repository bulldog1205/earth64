# Sagrada Família

Tier 1 · church · Barcelona, ES (Europe) · local name: Basílica de la Sagrada Família (ca), Basílica de la Sagrada Familia (es)

## Location and orientation

- Centre: 41.40363, 2.17436 (OSM outline centre is 21 m away)
- Main axis bearing: 134° (curated)
- OSM outline, minimum-area rectangle: 103.4 m x 95.6 m, long side at 148.8°
- Main facade faces: 134°
- Wikidata: [Q48435](https://www.wikidata.org/wiki/Q48435) · Wikipedia: https://en.wikipedia.org/wiki/Sagrada_Fam%C3%ADlia · Commons: https://commons.wikimedia.org/wiki/Category:Sagrada_Fam%C3%ADlia
- OSM: [relation 9194723](https://www.openstreetmap.org/relation/9194723) (outline)

## Dimensions

- Height: 172.5 m · footprint: 60 x 90 m
- tower of jesus: 172.5 m
- tower of mary: 138 m
- evangelist towers: 135 m
- apostle towers: [98, 112] m
- nave vault: 45 m
- nativity facade towers: [98, 107] m
- planned towers: 18 m
- apostle towers: 12 m
- evangelist towers: 4 m
- Wikidata says: height [172.5, 138.0, 162.91], width [60.0], length [90.0] (m)

## Materials and colours

- sandstone and granite (Montjuic, later varied stone)
- concrete core
- Venetian glass mosaic finials
- old stone: `#a08a6c`
- new stone: `#d4c2a2`
- dark stone: `#6e5f4c`
- finial red: `#c8342b`
- finial yellow: `#e5b931`
- finial white: `#f2efe8`
- mary star glass: `#dfe8f0`
- cranes: `#e2b13a`

## Defining features (most recognisable first)

1. cluster of very tall perforated spindle-shaped towers like honeycombed bottles, the four on each facade in a row with spiral-stair openings
2. central Tower of Jesus Christ (172.5 m) topped by a four-armed glass cross, surrounded by the 4 evangelist towers and the Tower of Mary with its 12-point glass star
3. tower tips (finials) clad in bright Venetian glass mosaic: crosses, mitres and rings in red, yellow, white
4. Nativity facade (NE): dripping organic sculpted portals, darker older stone, cypress tree in green
5. Passion facade (SW): angular bone-like slanted columns and stark sculptures
6. Glory facade (SE) under construction; cranes are part of the current look
7. tree-like branching columns and stained glass inside (not needed outside)

- From far away: A spiky cluster of tapering honeycombed spires, a tall central one with a cross, unlike anything else in Barcelona.
- At street level: Walls dripping with sculpture; spires porous and rough, colourful mosaic tips high up.

## Surroundings

- Placa de Gaudi with a pond to the NE (Nativity side)
- Placa de la Sagrada Familia park to the SW
- Eixample grid blocks with chamfered corners all around

## How OSM maps it

- relation 9194723: building=church, historic=church, amenity=place_of_worship, religion=christian, tourism=attraction, building:colour=tan, roof:colour=tan, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 1059 (19 with height, max 185.0 m)
- Notes: Tagged with the wikidata id: relation 9194723 (building=church, historic=church). 1059 building:part ways within 250 m (19 with height).

## Reference views

- From the pond in Placa de Gaudi looking SW: Nativity facade reflected.
- From Avinguda de Gaudi looking SW.
- Photos: https://commons.wikimedia.org/wiki/Category:Sagrada_Fam%C3%ADlia

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: 18 towers as tapering 8-12 sided spindles (current state: all but some apostle towers of the Glory facade), facades as sculpted slabs, nave roof, central tower with cross
- Far LOD: spindles as 6-sided cones, body block
- Geometry vs texture: Tower silhouettes and the facade gables geometry; porosity and sculpture texture.
- Textures:
  - `sagrada_tower` 32x64: porous tower skin with spiral openings, alpha holes
  - `sagrada_nativity` 64x64: organic sculpted facade
  - `venetian_mosaic` 32x32: bright glass tesserae
- Scale and gameplay: Fits 1:1 only up to ~170 m with the ground: Jesus tower 172.5 m is at the edge of the vertical room; scale 0.9 if needed, keep tower proportions. Represent the 2026 state (Jesus tower complete).

## Uncertain

- Construction state changes yearly; Glory facade towers not yet built. Tower heights per the official plan.

## Model notes

`tools/landmarks/models/sagrada_familia.mjs` -> `web/assets/landmarks/sagrada_familia.e64lm` (127 KB): near 5385 / mid 3094 / far 913 triangles, 375 collision triangles.

- Modelled: all 18 towers at their OSM positions and heights as parabolic spindles (r (1 - 0.9 t)^0.75: tapering all the way, not cylinders) with a ribbed lattice skin (short slanted slats rising in a helix, cut out above 45 %, fluted shafts with long louvre slits below) and the big trencadís pinnacles (a fifth of the tower: mosaic stem swelling into the mitre, crossed arms with white Hosanna balls, a crown of balls, the top cross; balls are 8-triangle octahedra): the Passion and Nativity bell towers, the four Evangelists, Mary with her twelve-pointed glass star, the Tower of Jesus (172.5 m) with its four-armed cross; the nave and transept with dark stained-glass windows (mullions, a rosette of roundels, coloured glints), upright transept gables, the Nativity facade's three steep portal peaks with the green cypress, the Passion facade's portico of six slanted bone columns under a heavy lintel and its frieze of eighteen bone columns with the cross, the apse with pinnacles, the plain Glory front.
- Dec 2026 art review: the first version's towers read as apartment cylinders with windows, the window ovals as blue blobs, and the slanted transept gables (apex pulled back to the nave) as broken wing planes; reworked as above. The big flat quads in the 'overview' shot were the impostor's cards drawn with the near tier (the shared LOD stand-in bug, blob.js `landmarkAltPages`).
- Simplified / left out: the Glory facade's future towers and the cranes are left out; the sculpture is painted.
- Frame and fit: +x along the nave to the Glory front (compass 134 deg), bearing 44, the Tower of Jesus at the origin; footprint = relation 9194723.
- Measured: fit IoU 0.98 vs the scene's OSM buildings, outline distance 0.24 m, 25 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.0 (32.2), close 30.0 (32.2), mid 29.9 (22.5), overview 30.1 (28.6); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 207/207, kicks 6/6, swim_ok 3/3 (world suite place `barcelona_sagrada`, Nov 30 2026)

- Dec 2026 fixes:
  - Floating white finials in 'mid': the four Evangelists' and Mary's towers had an apostle-style mosaic finial up to 0.8 h, with their own crowns (the white orb with its yellow point, Mary's star) floating 3-5 m above it. bellTower's `finial: false` now runs the shaft to the top (Evangelists 129.6 m, Mary 128 m), with a white stem under Mary's star.
  - Bare roof planes in the overview: the clerestory ridge got a row of stone pinnacles with white tips, and the aisle eaves got small pinnacles.

- World suite, Dec 2 2026:
  - Measured model share: street 45 %, close 51 %, mid 25 %, overview 47 %.
  - ares: 29.9 fps, worst RSP 32.2 ms (the same as before the fixes).
  - The overview still cuts off the tower tops. The 172 m model does not fit the frame inside the fog distance from a free spot in the dense Eixample blocks.

## Sources

- https://en.wikipedia.org/wiki/Sagrada_Fam%C3%ADlia
- https://www.wikidata.org/wiki/Q48435
- https://sagradafamilia.org/en/
- https://www.openstreetmap.org/relation/9194723
- Fame: 1753260 English Wikipedia page views in 2025, 110 Wikipedia language editions
