# Alhambra

Tier 2 · palace · Granada, ES (Europe) · local name: Alhambra (es), الحمراء (ar)

## Location and orientation

- Centre: 37.17605, -3.58814 (OSM outline centre is 72 m away)
- Main axis bearing: 115.9° (osm way/92528618 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 742.6 m x 261.1 m, long side at 115.9°
- Main facade faces: n/a
- Wikidata: [Q47476](https://www.wikidata.org/wiki/Q47476) · Wikipedia: https://en.wikipedia.org/wiki/Alhambra · Commons: https://commons.wikimedia.org/wiki/Category:Alhambra
- OSM: [way 92528618](https://www.openstreetmap.org/way/92528618) (area)

## Dimensions

- Height: 45 m · footprint: 205 x 740 m · **does not fit 1:1** (see SM64 notes)
- torre de comares: 45 m
- torre de la vela: 27 m
- charles v palace: 17 m
- complex length: 740 m
- complex width: 205 m
- court of lions length: 35 m
- charles v court diameter: 30 m

## Materials and colours

- rammed earth (tapial) with red clay, brick
- carved stucco
- glazed tiles (azulejos)
- walls red: `#b4654b`
- walls ochre: `#c99a72`
- roof tiles: `#b0614a`
- charles v stone: `#d8c9a7`
- cypress: `#2f4a2b`
- stucco: `#e4d8c2`
- tile green: `#2c6a52`

## Defining features (most recognisable first)

1. long irregular fortress-palace of reddish rammed-earth walls and square towers along the crest of the Sabika hill
2. Alcazaba at the west tip with the Torre de la Vela (flag tower)
3. tall square Torre de Comares crowning the Nasrid palaces
4. Renaissance Palace of Charles V: a square block with a circular colonnaded courtyard
5. Court of the Lions: arcade of slender columns around a fountain with 12 stone lions
6. Court of the Myrtles: long pool reflecting the Comares tower
7. gardens of the Generalife with cypress rows to the east

- From far away: A long red fortress on a wooded ridge with square towers, the Sierra Nevada behind (classic view from the Albaicin).
- At street level: Plain red walls outside, intricate stucco arcades and pools inside.

## Surroundings

- wooded Sabika hill slopes (elm woods)
- Albaicin quarter across the Darro valley to the north
- Generalife gardens east

## How OSM maps it

- way 92528618: historic=castle, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 39 (1 with height, max 12.0 m)

## Reference views

- From Mirador de San Nicolas (Albaicin) looking SE.
- Photos: https://commons.wikimedia.org/wiki/Category:Alhambra

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: walls and towers along the ridge from OSM outline, Comares tower, Charles V palace with round court, Court of Lions arcade as instanced columns
- Far LOD: wall strip with tower boxes on the terrain
- Geometry vs texture: Walls/towers geometry following the hill; courtyard arcades geometry near, stucco detail texture.
- Textures:
  - `alhambra_wall` 64x64: red rammed earth with brick courses
  - `nasrid_arcade` 64x64: stucco arch with muqarnas, alpha
  - `azulejo` 32x32: geometric tile
- Scale and gameplay: 740 m long: larger than a 300 m level. Center on the Nasrid palaces + Comares tower and leave the rest to OSM extrusion with the red wall texture.

## Uncertain

- Axis (roughly ESE-WNW along the ridge) left to OSM.

## Sources

- https://en.wikipedia.org/wiki/Alhambra
- https://www.wikidata.org/wiki/Q47476
- https://www.openstreetmap.org/way/92528618
- Fame: 699514 English Wikipedia page views in 2025, 96 Wikipedia language editions
