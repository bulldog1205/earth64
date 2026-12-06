# Shah Mosque on Naqsh-e Jahan Square

Tier 2 · mosque · Isfahan, IR (Asia) · local name: مسجد شاه / میدان نقش جهان (fa)

## Location and orientation

- Centre: 32.65481, 51.67778 (OSM outline centre is 38 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 147.5 m x 145.9 m, long side at 32.2°
- Main facade faces: 340°
- Wikidata: [Q643098](https://www.wikidata.org/wiki/Q643098) · Wikipedia: https://en.wikipedia.org/wiki/Shah_Mosque_%28Isfahan%29 · Commons: https://commons.wikimedia.org/wiki/Category:Shah_Mosque_%28Isfahan%29
- OSM: [relation 1627974](https://www.openstreetmap.org/relation/1627974) (outline)

## Dimensions

- Height: 52 m · footprint: 100 x 130 m
- main dome outer: 52 m
- entrance portal minarets: 42 m
- sanctuary minarets: 48 m
- entrance portal: 30 m
- square: [560, 160]
- main dome diameter: 25 m
- Wikidata says: height [54.0, 52.0] (m)

## Materials and colours

- brick
- haft-rangi and mosaic faience tile (blue dominant)
- marble dado
- blue tile: `#1e5aa8`
- turquoise dome: `#3aa7c2`
- yellow accent: `#d6b04a`
- brick: `#b08a5c`
- white script: `#efeadd`
- square lawn: `#6e9a4a`
- arcade brick: `#c9a77a`

## Defining features (most recognisable first)

1. huge onion-shaped bulbous turquoise-blue tiled dome on a tall drum (52 m)
2. entrance portal on the square: tall pishtaq with a stalactite (muqarnas) half-dome, flanked by two slim blue minarets with balconies
3. the mosque body rotated ~45 deg from the square to face Mecca, so dome and portal are not aligned
4. two further minarets flanking the sanctuary iwan in the courtyard
5. everything covered in blue tilework with floral arabesques and white calligraphy bands
6. square: 560 x 160 m with a central pool, lawns, two-storey continuous brick arcades all round

- From far away: A big blue onion dome with four slim minarets at the south end of a long arcaded square.
- At street level: Blue muqarnas portal and a 2-storey brick arcade enclosing a huge square with fountains.

## Surroundings

- Ali Qapu palace on the west side of the square
- Sheikh Lotfollah mosque (cream dome) on the east side
- Qeysarie bazaar gate at the north end
- horse carriages on the square

## How OSM maps it

- relation 1627974: building=mosque, amenity=place_of_worship, religion=muslim, height=6, type=multipolygon, layer=1
- building:part ways within 250 m of the Wikidata point: 17 (17 with height, max 52.0 m)
- Notes: Mosque as one or more building ways (Wikidata OSM relation 1627974); the square is a separate pedestrian area/park.

## Reference views

- From the middle of Naqsh-e Jahan looking south: portal with minarets and the dome offset behind.
- Courtyard view of the sanctuary iwan with dome above.
- Photos: https://commons.wikimedia.org/wiki/Category:Shah_Mosque_%28Isfahan%29

## SM64 modelling notes

- Budget: near ~4000 tris, far ~400 tris
- Near LOD: dome 24 segments x 10 rings, minarets 12-sided with balconies, portal half-dome stepped
- Far LOD: dome + 4 sticks + box
- Geometry vs texture: Dome, drum, minarets, portal frame as geometry; muqarnas suggested with stepped geometry + texture.
- Textures:
  - `safavid_blue_tile` 64x64: blue arabesque tile
  - `dome_arabesque` 64x64: turquoise dome with yellow-white tendrils
  - `muqarnas` 32x32: stalactite niche pattern
- Scale and gameplay: Fits 1:1. The square is far bigger than the mosque: a 300 m level centred on the square shows the whole ensemble.

## Uncertain

- id refers to the Shah (Imam) Mosque; the square itself is a separate Wikidata item (Naqsh-e Jahan Square)
- front_deg: the entrance portal faces north onto the square (~340-350 deg given the square's tilt)

## Sources

- https://whc.unesco.org/en/list/115
- https://en.wikipedia.org/wiki/Shah_Mosque_%28Isfahan%29
- https://www.wikidata.org/wiki/Q643098
- https://www.openstreetmap.org/relation/1627974
- Fame: 47317 English Wikipedia page views in 2025, 49 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/naqsh_e_jahan.mjs` (Dec 2026). The Shah (Imam) Mosque on Naqsh-e Jahan Square, Isfahan (1629): the entrance portal on the square -- a tall pishtaq with a deep pointed recess flanked by two slim blue minarets -- and behind it the mosque turned 45 degrees to face Mecca: the courtyard with its two-storey tiled arcades, the sanctuary iwan with its own pair of minarets, and the great bulbous turquoise dome (52 m) on its tall drum, the two smaller domes of the side halls; every surface in blue haft-rangi tile with arabesques and white calligraphy bands. Positions and heights from the OSM building:parts (dome 52 m, minarets 48 m, portal 27 m, the courtyard and prayer hall blocks).

- Triangles near / mid / far: 1853 / 871 / 462; collision 156; asset 43.0 KB.
- LOD switch distances: 55 / 140 / 300 m.
- In game: world place `isfahan_shah_mosque`, ares worst RSP 22.7 ms at the four landmark cameras (30 fps).
- The Shah Mosque only (the square, Ali Qapu and the Sheikh Lotfollah Mosque stay generic); the blocks follow the OSM courtyard / prayer hall / winter hall parts, the muqarnas and the courtyard pool are not modelled.
