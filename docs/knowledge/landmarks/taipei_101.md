# Taipei 101

Tier 1 · skyscraper · Taipei, TW (Asia) · local name: 台北101 (zh)

## Location and orientation

- Centre: 25.0336, 121.565 (OSM outline centre is 55 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 145.9 m x 138.3 m, long side at 1.2°
- Main facade faces: n/a
- Wikidata: [Q83101](https://www.wikidata.org/wiki/Q83101) · Wikipedia: https://en.wikipedia.org/wiki/Taipei_101 · Commons: https://commons.wikimedia.org/wiki/Category:Taipei_101
- OSM: [way 615183621](https://www.openstreetmap.org/way/615183621) (outline), [way 1159328965](https://www.openstreetmap.org/way/1159328965) (outline)

## Dimensions

- Height: 508 m · footprint: 50 x 50 m · **does not fit 1:1** (see SM64 notes)
- roof: 449.2 m
- top floor: 438 m
- observatory 89f: 382 m
- spire tip: 508 m
- podium: 60 m
- base section top: floor 26 m
- floors: 101 m
- modules: 8 m
- floors per module: 8 m
- spire length: 60 m
- mall podium: [150, 150]
- Wikidata says: height [508.0, 2.0] (m)

## Materials and colours

- double-glazed blue-green glass
- steel and concrete megacolumns
- glass: `#3d7d78`
- glass light: `#7fb3a8`
- frame: `#8fa39f`
- ruyi: `#4e8f86`
- spire: `#c9ccce`
- podium: `#c8c2b6`

## Defining features (most recognisable first)

1. 8 stacked modules of 8 floors each, every module flaring outward like an inverted trapezoid (pagoda / bamboo joints)
2. tapered base section (floors 1-26) like a truncated pyramid
3. large ruyi (cloud/coin) symbols on all 4 faces just above the base section
4. blue-green glass curtain wall with dark mullions
5. corner sawtooth notches (double notched corners) on each face
6. tapering crown and a 60 m pinnacle
7. wide low mall podium with a curving roof

- From far away: Tall green bamboo stalk of 8 identical flaring segments with a needle on top.
- At street level: Massive green glass base sloping inward above a stone-clad mall podium; ruyi coin shapes high above.

## Surroundings

- Xinyi district towers to the west
- Elephant Mountain hill to the south-east
- Taipei City Hall to the north-west
- pedestrian skybridges around the podium

## How OSM maps it

- way 615183621: building:part=yes, height=390.6, min_height=386, building:levels=90, layer=11
- way 1159328965: building=yes, tourism=attraction, height=508, building:levels=101, building:material=mirror
- building:part ways within 250 m of the Wikidata point: 153 (8 with height, max 508.0 m), colours #f5deb3

## Reference views

- From Elephant Mountain trail looking north-west: tower above the Xinyi skyline
- New Year fireworks off the modules
- Photos: https://commons.wikimedia.org/wiki/Category:Taipei_101

## SM64 modelling notes

- Budget: near ~5000 tris, far ~400 tris
- Near LOD: base frustum + 8 flared modules with notched corners (each 16 verts top/bottom), ruyi as extruded discs, crown + spire
- Far LOD: 8 flared boxes + needle
- Geometry vs texture: Geometry: module flare is essential; corner notches as geometry on near LOD. Texture: windows, ruyi decal on far LOD.
- Textures:
  - `t101_glass` 64x64: blue-green glass with dark mullion grid
  - `t101_ruyi` 32x32: ruyi symbol decal (alpha)
- Scale and gameplay: 508 m: scale uniformly (~0.5) to fit vertical room; keep 8 equal modules. Podium roof is walkable.

## Uncertain

- tower plan width at base (~50 m tower, larger podium)

## Sources

- https://www.taipei-101.com.tw/en/
- https://en.wikipedia.org/wiki/Taipei_101
- https://www.wikidata.org/wiki/Q83101
- https://www.openstreetmap.org/way/615183621
- https://www.openstreetmap.org/way/1159328965
- Fame: 594428 English Wikipedia page views in 2025, 85 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/taipei_101.mjs` (Dec 2026). Taipei 101 (2004, C.Y. Lee & partners): 508 m with the pinnacle. A tapering base section (floors 1-26, a truncated pyramid from 54 m to 40 m) under eight stacked modules of eight floors each, every module flaring outwards like an inverted trapezoid (a bamboo stalk / a pagoda: "8" the lucky number), a horizontal ledge between them; blue-green glass, double-notched corners; the giant ruyi (cloud / coin) emblems on all four faces above the base; the narrower crown (floors 91-101), its cap and the 60 m spire. At the foot the 25 m podium ring and the mall to the north-west. Faces to the compass points (bearing 1.2). Layout and heights from OSM (way 1159328965 the complex, 198637969 the tower base 53.8 m, 615183621 the 386 m deck 49.3 m, 615183622 the crown 21.6 m).

- Triangles near / mid / far: 2093 / 1467 / 273; collision 163; asset 44.9 KB.
- LOD switch distances: 70 / 190 / 460 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `taipei_101`, fit IoU 0.99, outline distance 1.07 m, ares worst RSP 14.1 ms at the four landmark cameras (30 fps).
