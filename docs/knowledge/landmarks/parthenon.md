# Parthenon

Tier 1 · ruin · Athens, GR (Europe) · local name: Παρθενώνας (el)

## Location and orientation

- Centre: 37.97153, 23.72658 (OSM outline centre is 10 m away)
- Main axis bearing: 77.1° (osm way/910010406 min-area rectangle)
- OSM outline, minimum-area rectangle: 72.7 m x 33.6 m, long side at 77.1°
- Main facade faces: 77°
- Wikidata: [Q10288](https://www.wikidata.org/wiki/Q10288) · Wikipedia: https://en.wikipedia.org/wiki/Parthenon · Commons: https://commons.wikimedia.org/wiki/Category:Parthenon
- OSM: [way 910010406](https://www.openstreetmap.org/way/910010406) (outline)

## Dimensions

- Height: 13.72 m · footprint: 30.9 x 69.5 m
- stylobate: 1.6 m
- column top: 12 m
- entablature top: 13.72 m
- pediment peak: 18 m
- stylobate length: 69.5 m
- stylobate width: 30.9 m
- columns ends: 8 m
- columns sides: 17 m
- outer columns: 46 m
- column diameter base: 1.9 m
- column height: 10.4 m
- acropolis height above city: 70 m
- Wikidata says: height [13.72], width [30.8], length [69.61, 69.5] (m)

## Materials and colours

- Pentelic marble
- marble: `#e5d9c2`
- marble honey: `#d2bc93`
- marble shadow: `#9f927b`
- rock: `#b9a98a`
- sky scaffold: `#c4c4c0`

## Defining features (most recognisable first)

1. rectangular Doric temple ruin: peristyle of 46 fluted marble columns (8 at each end, 17 along each side)
2. NO roof: the interior is open and largely empty
3. surviving entablature and triangular pediment remnants at the east and west ends; long sides have gaps where the entablature/columns are missing
4. three-step stylobate platform with subtle upward curvature
5. warm honey-white marble glowing in the sun
6. stands on the flat top of the Acropolis rock, visible from all Athens

- From far away: A low rectangle of pale columns on top of a sheer rock hill.
- At street level: Massive fluted columns with weathered drums, marble debris and blocks lying around.

## Surroundings

- Acropolis plateau: Erechtheion with the Caryatids to the north, Propylaea gateway to the west
- limestone cliffs dropping ~70 m to the city
- Theatre of Dionysus and Herodes Atticus odeon on the south slope

## How OSM maps it

- way 910010406: building=yes, building:part=no, historic=temple, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 306 (306 with height, max 19.96 m), colours #FFFFFF, #e0c7a7

## Reference views

- From Filopappou Hill looking NE.
- From the Propylaea looking E at the west front.
- Photos: https://commons.wikimedia.org/wiki/Category:Parthenon

## SM64 modelling notes

- Budget: near ~4000 tris, far ~250 tris
- Near LOD: 46 columns (12-sided fluted), stylobate steps, ruined entablature segments, pediment ends, inner cella wall stubs; plus the Acropolis rock mesh if DEM is coarse
- Far LOD: box ring with column texture
- Geometry vs texture: Columns must be geometry (it is a ruin you see through); frieze texture.
- Textures:
  - `doric_fluted` 32x64: fluted marble column
  - `parthenon_frieze` 64x32: metopes and triglyphs
  - `marble_honey` 32x32: marble
- Scale and gameplay: Fits 1:1. On the Acropolis rock (DEM gives the hill roughly); entablature tops are walkable.

## Uncertain

- The ruin state (which columns/entablature parts stand) should be checked against current photos; restoration work changes it.

## Model notes

`tools/landmarks/models/parthenon.mjs` -> `web/assets/landmarks/parthenon.e64lm` (91 KB): near 4930 / mid 1400 / far 618 triangles, 638 collision triangles.

- Modelled: the three-step krepis, 46 fluted columns with entasis, echinus and abacus, the broken middle of the south colonnade (drum stumps), the entablature (architrave, triglyph frieze, cornice) complete over both fronts and four bays of each long side, the pediments with the remaining west figures, the inner west porch, the west cella wall and low cella walls, scattered blocks.
- Simplified / left out: the stylobate's curvature and the restoration scaffolding are left out.
- Frame and fit: x along the temple (east), bearing -12.9; footprint = OSM way 910010406 (the bottom step).
- Measured: fit IoU 0.99 vs the scene's OSM buildings, outline distance 0.14 m, 41 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.1 (30.0), close 29.9 (27.9), mid 29.9 (31.8), overview 30.0 (29.3); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 102/102, kicks 6/6, swim_ok 0/0 (world suite place `athens_acropolis`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Parthenon
- https://www.wikidata.org/wiki/Q10288
- https://www.openstreetmap.org/way/910010406
- Fame: 773623 English Wikipedia page views in 2025, 139 Wikipedia language editions
