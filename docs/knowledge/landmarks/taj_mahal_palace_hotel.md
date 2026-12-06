# Taj Mahal Palace Hotel

Tier 3 · palace · Mumbai (Colaba), IN (Asia) · local name: ताज महल पैलेस (hi)

## Location and orientation

- Centre: 18.9217, 72.8332 (OSM outline centre is 40 m away)
- Main axis bearing: 23.6° (osm way/28846517 min-area rectangle)
- OSM outline, minimum-area rectangle: 153.6 m x 75.3 m, long side at 23.6°
- Main facade faces: 70°
- Wikidata: [Q19104](https://www.wikidata.org/wiki/Q19104) · Wikipedia: https://en.wikipedia.org/wiki/Taj_Mahal_Palace_Hotel · Commons: https://commons.wikimedia.org/wiki/Category:Taj_Mahal_Palace_Hotel
- OSM: [way 28846517](https://www.openstreetmap.org/way/28846517) (outline)

## Dimensions

- Height: 73 m · footprint: 60 x 120 m
- palace wing roof: 30 m
- central dome top: ~ 45 m
- tower wing: 73 m
- palace floors: 6 m
- tower floors: 20 m

## Materials and colours

- grey basalt with white/cream trim
- red terracotta-coloured dome tiles
- basalt grey: `#6d6a66`
- trim cream: `#e6dcc4`
- dome red: `#a8442f`
- window dark: `#2e2b2a`
- tower cream: `#d8cdb6`

## Defining features (most recognisable first)

1. Indo-Saracenic palace wing with a large central red onion dome
2. smaller domed corner turrets and arched balconies
3. grey stone facade striped with cream arches and cornices
4. modern Tower wing (1973) next to it

- From far away: Grey palace with a big red dome beside the Gateway of India.
- At street level: Arched balconies and turrets above the waterfront road.

## Surroundings

- Gateway of India in front (east)
- Apollo Bunder
- Colaba streets behind

## How OSM maps it

- way 28846517: building=yes, tourism=hotel, building:levels=6
- building:part ways within 250 m of the Wikidata point: 37 (36 with height, max 76.0 m), colours #d4ab88

## Reference views

- From the Gateway of India looking west at the domed palace wing
- Photos: https://commons.wikimedia.org/wiki/Category:Taj_Mahal_Palace_Hotel

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Restyle OSM building: replace roof with the dome module and turrets.
- Textures:
  - `basalt_cream_arches` 64x64: grey stone with cream arch trims
  - `red_dome_tiles` 32x32: red tiles
- Scale and gameplay: Heights fit 1:1; inside/at the edge of the mumbai_colaba test place.

## Uncertain

- dome height approximate

## Sources

- https://en.wikipedia.org/wiki/Taj_Mahal_Palace_Hotel
- https://www.wikidata.org/wiki/Q19104
- https://www.openstreetmap.org/way/28846517
- Fame: 198385 English Wikipedia page views in 2025, 47 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/taj_mahal_palace_hotel.mjs` (Dec 2026). The Taj Mahal Palace hotel, Mumbai (1903): the Indo-Saracenic palace wing beside the Gateway of India -- grey basalt facades striped with cream arches, cornices and arched balconies, six storeys, the great red-tiled onion dome over the centre and the smaller domed turrets at the corners. Plan from OSM (way 28846517; the long axis to compass 23.6: bearing -66.4, the harbour side at the model's +z).

- Triangles near / mid / far: 1292 / 583 / 390; collision 46; asset 24.9 KB.
- LOD switch distances: 50 / 140 / 300 m.
