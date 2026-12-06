# Registan

Tier 2 · district · Samarkand, UZ (Asia) · local name: Registon (uz)

## Location and orientation

- Centre: 39.65472, 66.97556 (OSM outline centre is 15 m away)
- Main axis bearing: 0° (curated)
- OSM outline, minimum-area rectangle: 152.5 m x 120.9 m, long side at 79.1°
- Main facade faces: 180°
- Wikidata: [Q1373583](https://www.wikidata.org/wiki/Q1373583) · Wikipedia: https://en.wikipedia.org/wiki/Registan · Commons: https://commons.wikimedia.org/wiki/Category:Registan
- OSM: [relation 17141741](https://www.openstreetmap.org/relation/17141741) (area), [relation 17141748](https://www.openstreetmap.org/relation/17141748) (area)

## Dimensions

- Height: 35 m · footprint: 120 x 110 m
- pishtaq ulugh beg: 35 m
- minarets ulugh beg: 33 m
- sher dor domes: 31 m
- tilya kori dome: 28 m
- square inner: [70, 70]
- madrasa facade width: 56 m

## Materials and colours

- fired yellow brick
- glazed tile mosaic (blue, turquoise, white, yellow)
- ribbed glazed domes
- brick: `#c9a87a`
- deep blue tile: `#1f3f8f`
- turquoise tile: `#2fa5b8`
- white tile: `#eee9dc`
- yellow tile: `#d9a43a`
- plaza paving: `#bfb09a`

## Defining features (most recognisable first)

1. three madrasas framing three sides of a square: Ulugh Beg (west, 1420), Sher-Dor (east, 1636, mirror of Ulugh Beg), Tilya-Kori (north, 1660)
2. each facade has a giant central pishtaq (portal arch) in a rectangular frame covered in blue tilework
3. slender, slightly leaning minarets at the front corners of Ulugh Beg and Sher-Dor, tiled in diagonal lozenge patterns
4. two fluted (ribbed) turquoise domes on tall drums behind the Sher-Dor portal
5. Sher-Dor portal spandrels: tiger-lions chasing deer with human-faced suns (unique figurative tilework)
6. Tilya-Kori: long two-storey arcaded facade with a blue ribbed dome on the left and gilded interior
7. the open south side: steps down to a viewing terrace

- From far away: Three tiled portal facades with four minarets and turquoise ribbed domes around a sunken square.
- At street level: Huge blue pishtaq arches, tile patterns, arcaded two-storey cells around the facades, paved plaza.

## Surroundings

- open south side to Registan Street and gardens
- Bibi-Khanym mosque ~ 500 m NE
- trees and lawns around the ensemble

## How OSM maps it

- relation 17141741: tourism=historic, type=multipolygon, highway=pedestrian
- relation 17141748: historic=monument, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 56 (56 with height, max 33.0 m)
- Notes: Mapped as a square (place/pedestrian area) with three madrasa buildings, each a separate building way; minarets may be separate small ways.

## Reference views

- Classic frontal from the south terrace: Ulugh Beg left, Tilya-Kori centre, Sher-Dor right.
- Sher-Dor portal close-up with the tiger mosaics.
- Night illumination with all three facades lit.
- Photos: https://commons.wikimedia.org/wiki/Category:Registan

## SM64 modelling notes

- Budget: near ~4000 tris, far ~450 tris
- Near LOD: 3 madrasa blocks with pishtaq frames, 4 minarets (16-sided), 3 ribbed domes (12-16 ribs)
- Far LOD: blocks + minaret cylinders + dome caps
- Geometry vs texture: Portal frames, recessed arches, minarets, drums and domes as geometry; all tilework in texture.
- Textures:
  - `timurid_tile_lozenge` 32x32: blue/turquoise diamond lattice for minarets and walls
  - `pishtaq_arch` 64x64: portal arch frame with muqarnas hint
  - `ribbed_dome_turquoise` 32x32: fluted dome stripes
  - `sher_dor_tiger` 64x64: tiger + sun face spandrel
- Scale and gameplay: Fits 1:1. The square is slightly sunken with steps: good walkable space; minaret tops as star spots.

## Uncertain

- exact heights of minarets/pishtaqs (sources vary 33-35 m)

## Sources

- https://whc.unesco.org/en/list/603
- https://en.wikipedia.org/wiki/Registan
- https://www.wikidata.org/wiki/Q1373583
- https://www.openstreetmap.org/relation/17141741
- https://www.openstreetmap.org/relation/17141748
- Fame: 57243 English Wikipedia page views in 2025, 57 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/registan.mjs` (Dec 2026). The Registan, Samarkand: three madrasas framing the square. Ulugh Beg (1420, west), Sher-Dor (1636, east, its pishtaq with the tiger-and-sun mosaic, two ribbed turquoise domes) and Tilya-Kori (1660, north, the wide two-storey facade and its turquoise dome). Each a buff-brick block faced with blue, turquoise and ochre tile mosaic, a towering pishtaq (iwan portal, 35 m) at the centre, slender minarets at the front corners. Positions and turns from the OSM building:parts (the minarets 31-33 m, the pishtaqs, the domes).

- Triangles near / mid / far: 2408 / 990 / 478; collision 178; asset 54.2 KB.
- LOD switch distances: 60 / 150 / 320 m.
- In game: world place `samarkand_registan`, ares worst RSP 24.5 ms at the four landmark cameras (30 fps).
- The three madrasas are blocks with tiled fronts; their courtyards are not modelled.
