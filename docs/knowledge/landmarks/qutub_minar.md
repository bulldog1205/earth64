# Qutub Minar

Tier 2 · tower · New Delhi (Mehrauli), IN (Asia) · local name: क़ुतुब मीनार (hi)

## Location and orientation

- Centre: 28.5244, 77.1855 (OSM outline centre is 6 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 14.1 m x 14.0 m, long side at 130.9°
- Main facade faces: n/a
- Wikidata: [Q187635](https://www.wikidata.org/wiki/Q187635) · Wikipedia: https://en.wikipedia.org/wiki/Qutb_Minar · Commons: https://commons.wikimedia.org/wiki/Category:Qutb_Minar
- OSM: [way 369140381](https://www.openstreetmap.org/way/369140381) (outline)

## Dimensions

- Height: 72.5 m · footprint: 14.3 x 14.3 m
- storeys: 5 m
- balconies: 4 m
- base diameter: 14.32 m
- top diameter: 2.75 m
- steps: 379 m
- Wikidata says: height [72.5], width [14.0] (m)

## Materials and colours

- red and buff sandstone (lower 3 storeys)
- marble and sandstone (top 2 storeys)
- red sandstone: `#a0533a`
- buff sandstone: `#c89c6e`
- marble: `#e8e2d6`
- shadow: `#6e3a2a`

## Defining features (most recognisable first)

1. tapering 5-storey minaret, each storey separated by a projecting muqarnas balcony
2. fluted shafts: 1st storey alternating round and angular flutes, 2nd round, 3rd angular
3. bands of carved Quranic inscriptions
4. top 2 storeys faced in white marble
5. ruins of the Quwwat-ul-Islam mosque and iron pillar next to it

- From far away: Red fluted tapering tower with balcony rings.
- At street level: Fluted red sandstone with carved bands and honeycomb balconies.

## Surroundings

- Qutb complex ruins and gardens
- Alai Darwaza gate
- iron pillar of Delhi

## How OSM maps it

- way 369140381: building=yes, historic=monument, height=72.5
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From the mosque ruins looking up the fluted shaft
- Photos: https://commons.wikimedia.org/wiki/Category:Qutb_Minar

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Fluted lathe (24 segments with alternating radius), balcony rings.
- Textures:
  - `qutub_fluted` 32x64: red sandstone flutes with inscription band
- Scale and gameplay: 72.5 m: 1:1.

## Sources

- https://whc.unesco.org/en/list/233/
- https://en.wikipedia.org/wiki/Qutb_Minar
- https://www.wikidata.org/wiki/Q187635
- https://www.openstreetmap.org/way/369140381
- Fame: 393880 English Wikipedia page views in 2025, 73 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/qutub_minar.mjs` (Dec 2026). Qutub Minar, Delhi (1199-1220, Qutb ud-Din Aibak / Iltutmish, top storeys rebuilt 1369): the 72.5 m tapering minaret of red and buff sandstone, base 14.3 m, top 2.75 m. Five storeys, each ending in a projecting balcony on muqarnas corbels: the first storey fluted alternately round and angular (24 flutes), the second round, the third angular, the fourth and fifth faced in white marble banded with sandstone; bands of carved Quranic inscriptions. Outline from OSM (way 369140381).

- Triangles near / mid / far: 2064 / 760 / 304; collision 92; asset 44.6 KB.
- LOD switch distances: 45 / 120 / 260 m.
- In game: world place `delhi_qutub`, fit IoU 0.95, outline distance 0.19 m, ares worst RSP 19.1 ms at the four landmark cameras (30 fps).
