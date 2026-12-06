# Taj Mahal

Tier 1 · monument · Agra, IN (Asia) · local name: ताज महल (hi), تاج محل (ur)

## Location and orientation

- Centre: 27.17502, 78.04216 (OSM outline centre is 9 m away)
- Main axis bearing: 0° (curated)
- OSM outline, minimum-area rectangle: 105.1 m x 104.5 m, long side at 89.9°
- Main facade faces: 180°
- Wikidata: [Q9141](https://www.wikidata.org/wiki/Q9141) · Wikipedia: https://en.wikipedia.org/wiki/Taj_Mahal · Commons: https://commons.wikimedia.org/wiki/Category:Taj_Mahal
- OSM: [way 375257537](https://www.openstreetmap.org/way/375257537) (outline)

## Dimensions

- Height: 73 m · footprint: 95 x 95 m
- plinth top: 6.7 m
- main dome finial: 73 m
- outer dome base drum: 35 m
- central iwan arch: 33 m
- minarets: 41.6 m
- corner chhatris: 52 m
- mausoleum side: 55 m
- mausoleum chamfer: irregular octagon, 4 chamfered corners
- outer dome diameter: 18 m
- onion dome height: 24 m
- minaret shaft diameter: 6 m
- garden charbagh: [300, 300]
- whole complex: [300, 560]
- reflecting pool length: 290 m
- Wikidata says: height [73.0] (m)

## Materials and colours

- white Makrana marble with pietra dura inlay
- red sandstone (mosque, jawab, gate, outer walls)
- gilt bronze finial
- marble: `#f1ece2`
- marble shade: `#d9d0c2`
- sandstone: `#9a4a33`
- inlay black: `#2a2522`
- finial gold: `#c9a24a`
- garden grass: `#4f7f3a`
- cypress: `#2f4f2a`
- pool water: `#6f8f9a`

## Defining features (most recognisable first)

1. bulbous white onion dome on a tall drum, crowned by a lotus top and gilt finial
2. 4 detached white minarets at the plinth corners, each with 2 balconies and a small chhatri cap, leaning slightly outward
3. square marble plinth 95 m x 95 m, 6.7 m high, the mausoleum centred on it
4. mausoleum: 55 m chamfered square, each face with one tall central pishtaq (iwan arch, 33 m) flanked by 2 stacked smaller arched niches on each side and on the chamfers
5. 4 small domed chhatris on octagonal drums around the main dome
6. black calligraphy bands framing the pishtaq arches, slender pinnacle guldastas on the corners
7. long reflecting pool on the N-S axis with a raised marble tank midway, flanked by rows of cypress
8. red sandstone mosque (west) and identical jawab (east) with 3 white marble domes each, framing the tomb
9. Yamuna river directly behind (north) of the plinth

- From far away: White bulb dome rising above 4 thin minarets on a wide white podium, symmetric, with two red buildings left and right.
- At street level: Standing at the garden: the long pool leading to a tall white wall of arches; at the base the plinth stairs and inlaid marble facets.

## Surroundings

- charbagh garden 300x300 m south of the tomb, quartered by water channels and paths
- Darwaza-i Rauza (Great Gate) red sandstone gateway at the south end of the garden
- Yamuna river to the north
- mosque west, jawab (guest house) east on the same terrace
- forecourt (jilaukhana) beyond the gate

## How OSM maps it

- way 375257537: building=yes, historic=tomb, tourism=attraction, roof:colour=white
- building:part ways within 250 m of the Wikidata point: 22 (13 with height, max 68.0 m), colours white

## Reference views

- Classic axis view from the Great Gate / Diana bench looking north: dome reflected in the pool, cypress rows, minarets framing
- From across the Yamuna (Mehtab Bagh) looking south: tomb on the riverside terrace with mosque and jawab
- Oblique from the SE garden corner: minarets in perspective, chhatris visible
- Photos: https://commons.wikimedia.org/wiki/Category:Taj_Mahal

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: tomb body with recessed iwans as real recesses (2 levels of niches), dome as 24-segment lathe, 4 chhatris, 4 minarets (12-sided, 3 drums + caps), plinth with corner bases; garden as flat textured ground with pool quad
- Far LOD: octagonal block + 12-segment dome + 4 cylinders + plinth box; mosque/jawab boxes with 3 bumps
- Geometry vs texture: Geometry: dome, drum, chhatris, minarets, plinth, central iwan recesses, pool. Texture: inlay, calligraphy, small arched niches on the facets, guldastas as thin prisms.
- Textures:
  - `taj_marble_inlay` 64x64: white marble with faint floral pietra dura scroll, used on wall panels
  - `taj_calligraphy_band` 64x32: black-on-white calligraphy strip for iwan frames (IA)
  - `taj_arch_niche` 32x64: pointed arch niche with shading, for small stacked niches
  - `red_sandstone_inlay` 64x64: red sandstone with white marble geometric outlines (mosque, gate)
- Scale and gameplay: 73 m fits 1:1 (7300 units). Complex is 560 m long: at 1:1 only the tomb terrace + garden fit a 300 m level; keep the pool axis exact N-S. Plinth is a great walkable podium (stairs on the south side are hidden inside; give Mario ramps or steps at the south centre). Minaret balconies make good star spots.

## Uncertain

- minaret height quoted 40-42 m
- outer dome diameter quoted 17.7-18 m

## Sources

- https://whc.unesco.org/en/list/252/
- https://en.wikipedia.org/wiki/Taj_Mahal
- https://www.wikidata.org/wiki/Q9141
- https://www.openstreetmap.org/way/375257537
- Fame: 2153476 English Wikipedia page views in 2025, 186 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/taj_mahal.mjs` (Dec 2026). Taj Mahal, Agra (1632-1653, Ustad Ahmad Lahauri): the white Makrana-marble mausoleum on its 95 m square plinth (6.7 m). A chamfered 55 m cube; on each face a great pishtaq (iwan frame, 35.5 m) with a pointed arch recess, framed in black calligraphy, flanked by two storeys of arched niches, the chamfers the same; slender guldasta pinnacles at the edges. On the roof the onion dome (drum 31-40.6 m, dome to 62 m, lotus crown, gilt finial with crescent to 73 m) and four chhatris; four detached minarets (41.6 m) on the plinth corners, each with two balconies, a top gallery and a chhatri. Front (the garden side, south) faces +z: bearing 0. Layout from OSM (way 375257537: the plinth with the minaret bases; building:parts for the dome / drum).

- Triangles near / mid / far: 4959 / 2178 / 948; collision 600; asset 97 KB.
- LOD switch distances: 60 / 150 / 320 m.
- In game: world place `agra_taj`, fit IoU 0.99, outline distance 0.15 m, ares worst RSP 28.2 ms at the four landmark cameras (30 fps).
- Dec 2026 polish, marble that reads white: the walls got `lum: 1.3` (engineering/landmarks.md, "Luminous stone") on all 18 marble materials, so the lit sides are warm white and the shadowed sides a soft blue-grey. The recesses are lighter (#ddd5c7). The black inlay frames are mixed 60 % toward the marble. The pietra-dura flowers are small jasper (#a8483a) and jade (#55806a) touches, and the minaret courses are mixed 55 %. Before, the mausoleum read as grey concrete next to the generic white houses.
- World suite, Dec 2 2026 (`agra_taj`):
  - Measured model share: street 38 %, close 44 %, mid 26 %, overview 16 %.
  - ares: 29.9 fps, worst RSP 24.4 ms.
