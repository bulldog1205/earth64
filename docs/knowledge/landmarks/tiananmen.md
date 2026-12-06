# Tiananmen (Gate of Heavenly Peace)

Tier 2 · gate · Beijing, CN (Asia) · local name: 天安门 (zh)

## Location and orientation

- Centre: 39.90735, 116.39122 (OSM outline centre is 7 m away)
- Main axis bearing: 88.2° (osm relation/8847697 min-area rectangle)
- OSM outline, minimum-area rectangle: 117.9 m x 38.5 m, long side at 88.2°
- Main facade faces: 180°
- Wikidata: [Q83973](https://www.wikidata.org/wiki/Q83973) · Wikipedia: https://en.wikipedia.org/wiki/Tiananmen · Commons: https://commons.wikimedia.org/wiki/Category:Tiananmen
- OSM: [relation 8847697](https://www.openstreetmap.org/relation/8847697) (outline)

## Dimensions

- Height: 34.7 m · footprint: 37 x 66 m
- red platform: 13 m
- hall ridge: 34.7 m
- hall bays: 9 m
- hall depth bays: 5 m
- archways: 5 m
- central arch width: 5.25 m
- golden water bridges: 7 m
- mao portrait: [4.6, 6.4]
- Wikidata says: height [32.0], length [66.0] (m)

## Materials and colours

- red-painted brick platform
- timber hall with yellow glazed tiles
- white marble bridges and huabiao
- platform red: `#9e2f23`
- roof yellow: `#e2a92b`
- column red: `#a8321f`
- marble: `#ece9e0`
- bracket blue: `#2d5a8a`
- slogan white: `#f4f2ec`
- lantern red: `#c7261c`

## Defining features (most recognisable first)

1. massive red brick platform pierced by 5 arched tunnels, the centre one largest
2. portrait of Mao Zedong above the central arch with two large slogan boards to its sides
3. 9-bay timber gate tower on top with double-eaved hip-and-gable (xieshan) yellow roof
4. red columns, painted brackets and 8 big red lanterns hung under the eaves
5. 7 white marble Golden Water bridges in front, 2 huabiao columns and 2 stone lions
6. national emblem in the gable

- From far away: Long red wall block with a yellow double roof on top, bridges in front.
- At street level: Red wall with arches and the portrait, white marble bridges over a narrow moat, Chang'an Avenue in front.

## Surroundings

- Tiananmen Square (880 x 500 m) to the south across Chang'an Avenue
- Forbidden City axis to the north (Duanmen, Wumen)
- Zhongshan Park (west) and Workers' Cultural Palace (east)

## How OSM maps it

- relation 8847697: building=gatehouse, historic=city_gate, building:levels=2, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 55 (55 with height, max 35.0 m), colours firebrick

## Reference views

- From Tiananmen Square looking north across Chang'an Avenue
- Photos: https://commons.wikimedia.org/wiki/Category:Tiananmen

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Geometry: platform with arch tunnels, hall roof, bridges. Texture: portrait, slogans, brackets.
- Textures:
  - `cn_yellow_roof_tile` 64x64: shared with forbidden_city
  - `red_platform_plaster` 64x64: red plaster with arch shading
  - `portrait_board` 32x64: generic portrait frame decal
- Scale and gameplay: All heights < 40 m: 1:1. The platform top is a walkable balcony.

## Uncertain

- height quoted 32 m (Wikidata) to 34.7 m

## Sources

- https://en.wikipedia.org/wiki/Tiananmen
- https://www.wikidata.org/wiki/Q83973
- https://www.openstreetmap.org/relation/8847697
- Fame: 91018 English Wikipedia page views in 2025, 44 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/tiananmen.mjs` (Dec 2026). Tiananmen, the Gate of Heavenly Peace, Beijing (1420 / 1651): the massive red platform (118 x 38.5 m, 13 m) pierced by five arched tunnels (the middle one the largest), the portrait over the central arch with the two slogan boards, a white marble balustrade along the top; on it the 9 x 5 bay gate tower with red columns, painted brackets, big red lanterns and the double-eaved hip-and-gable roof of yellow tiles (34.7 m). Faces south (+z). Outline from OSM (relation 8847697; the tower parts 21-35 m).

- Triangles near / mid / far: 1762 / 586 / 288; collision 80; asset 30.8 KB.
- LOD switch distances: 55 / 140 / 300 m.
- In game: world place `beijing_tiananmen`, fit IoU 0.99, outline distance 0.13 m, ares worst RSP 26.4 ms at the four landmark cameras (30 fps).
