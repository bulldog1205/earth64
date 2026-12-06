# Gyeongbokgung

Tier 2 · palace · Seoul, KR (Asia) · local name: 경복궁 (ko)

## Location and orientation

- Centre: 37.5796, 126.977 (OSM outline centre is 106 m away)
- Main axis bearing: 0° (curated)
- OSM outline, minimum-area rectangle: 862.7 m x 553.0 m, long side at 178.2°
- Main facade faces: 180°
- Wikidata: [Q482485](https://www.wikidata.org/wiki/Q482485) · Wikipedia: https://en.wikipedia.org/wiki/Gyeongbokgung · Commons: https://commons.wikimedia.org/wiki/Category:Gyeongbokgung
- OSM: [relation 5501517](https://www.openstreetmap.org/relation/5501517) (area)

## Dimensions

- Height: 20 m · footprint: 500 x 700 m · **does not fit 1:1** (see SM64 notes)
- geunjeongjeon: ~ 20 m
- gwanghwamun: ~ 19.8 m
- area m2: 432703 m
- gwanghwamun arches: 3 m

## Materials and colours

- painted timber (dancheong)
- grey clay roof tiles
- granite platforms and walls
- column red: `#9c3a2e`
- dancheong green: `#2f7d6d`
- dancheong blue: `#2f5aa0`
- dancheong red: `#b8402f`
- roof grey: `#4b4e52`
- granite: `#b9b5ac`
- wall plaster: `#d8cfbe`
- mountain: `#4c6b3e`

## Defining features (most recognisable first)

1. Gwanghwamun: stone gatehouse base with 3 arched openings and a double-roofed timber pavilion
2. Geunjeongjeon throne hall: double-eaved hip-and-gable roof in grey tiles on a 2-tier granite terrace with stone rank markers in the courtyard
3. dancheong: bright green/blue/red patterned painting under all eaves
4. grey tile roofs with gently curved ridges and upturned corners, japsang figurines on hips
5. Gyeonghoeru pavilion standing on 48 stone pillars in a square pond
6. Bugaksan mountain rising directly behind (north)

- From far away: Layered grey Korean roofs inside walls under a green mountain, Gwanghwamun facing a wide boulevard.
- At street level: Stone gate with three arches, guards in costume, then a vast granite courtyard.

## Surroundings

- Gwanghwamun Square / Sejong-daero boulevard to the south
- Bugaksan and Blue House to the north
- National Folk Museum inside

## How OSM maps it

- relation 5501517: historic=castle, tourism=attraction, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 62 (60 with height, max 32.0 m), colours #466443, #63976d, #83b48d, #ba5e5e, #f2f1e3, #f6f4e5

## Reference views

- From Gwanghwamun Square looking north at the gate with Bugaksan behind
- Geunjeongjeon throne hall across the stone courtyard
- Photos: https://commons.wikimedia.org/wiki/Category:Gyeongbokgung

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Modules: gate (1200), throne hall (2000), pavilion (1000), generic hall (400).
- Textures:
  - `kr_roof_tile` 64x64: grey Korean tiles
  - `dancheong` 64x32: green/blue/red eave painting
- Scale and gameplay: All low: 1:1. Big complex: a 300 m level fits the gate + throne hall axis.

## Sources

- https://www.royalpalace.go.kr/
- https://en.wikipedia.org/wiki/Gyeongbokgung
- https://www.wikidata.org/wiki/Q482485
- https://www.openstreetmap.org/relation/5501517
- Fame: 202785 English Wikipedia page views in 2025, 47 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/gyeongbokgung.mjs` (Dec 2026). Gyeongbokgung, Seoul (1395, rebuilt 1867): Geunjeongjeon, the throne hall -- a double-eaved hip-and-gable roof of grey tiles with gently curved ridges and upturned corners, dancheong painting (green, blue, red) under the eaves, red columns -- on its two-tier granite terrace (woldae) with balustrades and stairs, in the stone-paved courtyard with the two rows of rank markers, enclosed by the roofed cloister (haenggak) with the Geunjeongmun gate in the south. Faces south (+z). OSM way 170199428 (the hall).

- Triangles near / mid / far: 1648 / 638 / 148; collision 84; asset 33.2 KB.
- LOD switch distances: 60 / 150 / 320 m.
- In game: world place `seoul_gyeongbokgung`, fit IoU 0.99, outline distance 0.12 m, ares worst RSP 16.6 ms at the four landmark cameras (30 fps).
