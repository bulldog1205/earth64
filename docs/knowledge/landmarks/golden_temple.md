# Golden Temple (Harmandir Sahib)

Tier 2 · temple · Amritsar, IN (Asia) · local name: ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ (pa)

## Location and orientation

- Centre: 31.62, 74.8765 (OSM outline centre is 7 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 20.7 m x 13.9 m, long side at 123.2°
- Main facade faces: 270°
- Wikidata: [Q180422](https://www.wikidata.org/wiki/Q180422) · Wikipedia: https://en.wikipedia.org/wiki/Golden_Temple · Commons: https://commons.wikimedia.org/wiki/Category:Golden_Temple_%28Harmandir_Sahib%29
- OSM: [way 705233057](https://www.openstreetmap.org/way/705233057) (outline)

## Dimensions

- Height: 26 m · footprint: 150 x 150 m
- storeys: 2 m
- dome top: 26 m
- sanctum side: ~ 12 m
- sarovar pool: [150, 150]
- causeway length: 60 m

## Materials and colours

- gold-plated copper on the upper storeys and dome
- white marble lower storey and parikrama walkway
- gold: `#d9a531`
- gold shadow: `#9b7021`
- marble: `#f2efe8`
- pool: `#5f7d7a`
- clock tower white: `#ece8de`
- flag saffron: `#ef8a17`

## Defining features (most recognisable first)

1. two-storey square sanctum covered in gold, standing in the middle of a large square pool
2. gilded inverted-lotus dome with smaller domed chhatris at the corners
3. marble causeway (Guru's bridge) from the Darshani Deori gateway on the west
4. white marble parikrama walkway around the pool with white buildings
5. tall Nishan Sahib flagpoles with saffron flags and the clock tower entrance on the north

- From far away: Gold shrine floating in a square lake, framed by a white rim of buildings.
- At street level: White marble walkway, reflecting pool, gold shrine at the end of the causeway.

## Surroundings

- Amrit Sarovar pool
- Akal Takht facing the causeway (west)
- old city lanes around

## How OSM maps it

- way 705233057: building=gurdwara, amenity=place_of_worship, religion=sikh, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From the north entrance looking across the sarovar to the gold sanctum
- On the causeway from Darshani Deori
- Photos: https://commons.wikimedia.org/wiki/Category:Golden_Temple_%28Harmandir_Sahib%29

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Sanctum boxes + dome lathes; pool as water body from OSM.
- Textures:
  - `sikh_gold_relief` 64x64: gold embossed panels
  - `white_marble` 32x32: white marble with inlay
- Scale and gameplay: Small: 1:1; the pool and causeway are the gameplay space. Sacred site: no enemies.

## Uncertain

- sanctum dimensions and height approximate

## Sources

- https://en.wikipedia.org/wiki/Golden_Temple
- https://www.wikidata.org/wiki/Q180422
- https://www.openstreetmap.org/way/705233057
- Fame: 594036 English Wikipedia page views in 2025, 87 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/golden_temple.mjs` (Dec 2026). Harmandir Sahib (the Golden Temple), Amritsar (1604, gilded 1830): the two-storey square sanctum covered in gilded copper over white marble inlay, standing in the middle of the Amrit Sarovar; the fluted inverted-lotus gold dome with its finial, small domed chhatris at the corners and a row of cupolas along the parapet; the marble causeway (Guru's bridge) with gilded lamps from the Darshani Deori gateway in the west. It stands in the water: flatten off, the platform reaches into the pool's bed. Front to the west (the model's -x). OSM way 705233057.

- Triangles near / mid / far: 3118 / 1790 / 484; collision 54; asset 59.0 KB.
- LOD switch distances: 50 / 130 / 280 m.
- Uses `flatten` (see engineering/landmarks.md, "The Asian set").
- In game: world place `amritsar_golden`, fit IoU 0.69, outline distance 1.68 m, ares worst RSP 23.1 ms at the four landmark cameras (30 fps).
