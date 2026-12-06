# Wat Pho

Tier 3 · temple · Bangkok (Rattanakosin), TH (Asia) · local name: วัดโพธิ์ (th)

## Location and orientation

- Centre: 13.7464, 100.4928 (OSM outline centre is 50 m away)
- Main axis bearing: 71.5° (osm relation/11169995 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 323.8 m x 294.7 m, long side at 71.5°
- Main facade faces: 90°
- Wikidata: [Q1059910](https://www.wikidata.org/wiki/Q1059910) · Wikipedia: https://en.wikipedia.org/wiki/Wat_Pho · Commons: https://commons.wikimedia.org/wiki/Category:Wat_Pho
- OSM: [relation 11169995](https://www.openstreetmap.org/relation/11169995) (area)

## Dimensions

- Height: 42 m · footprint: 300 x 250 m · **does not fit 1:1** (see SM64 notes)
- great chedis: 42 m
- reclining buddha height: 15 m
- reclining buddha length: 46 m
- great chedis: 4 m
- small chedis: 91 m
- area m2: 80000 m

## Materials and colours

- stucco with glazed ceramic tile mosaics
- gold leaf (Reclining Buddha)
- Thai glazed roof tiles
- chedi green: `#4f8f5c`
- chedi white: `#ece8de`
- chedi yellow: `#d9b34a`
- chedi blue: `#3d6aa8`
- gold: `#d6a72c`
- roof orange: `#d4602a`
- roof green: `#2f7a4b`
- wall white: `#f3efe4`

## Defining features (most recognisable first)

1. 4 tall pointed chedis (42 m) covered in coloured ceramic mosaic: green, white, yellow and blue, standing together
2. Reclining Buddha hall: long Thai-roofed vihara housing the 46 m gold Buddha
3. 91 smaller chedis around the courtyards
4. cloisters with gilded Buddha rows and Thai tiered roofs
5. Chinese stone guardian statues at the gates

- From far away: Four slender mosaic chedis (four colours) among layered orange roofs.
- At street level: White walls, giant stone Chinese guardians, glittering chedis and the long golden Buddha indoors.

## Surroundings

- Grand Palace to the north
- Chao Phraya river to the west (Wat Arun across)
- Tha Tien pier

## How OSM maps it

- relation 11169995: amenity=place_of_worship, religion=buddhist, tourism=attraction, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 20 (0 with height)

## Reference views

- The four great chedis in their walled courtyard
- Reclining Buddha hall exterior with Thai roofs
- Photos: https://commons.wikimedia.org/wiki/Category:Wat_Pho

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Chedis as lathes; halls from OSM with Thai roof kit; Buddha only if interiors.
- Textures:
  - `thai_ceramic_mosaic_green` 32x32: tile mosaic (tint per chedi)
  - `thai_roof_orange_green` 64x64: shared
- Scale and gameplay: Heights < 50 m: 1:1. Shares the Thai kit with grand_palace_bangkok.

## Sources

- https://en.wikipedia.org/wiki/Wat_Pho
- https://www.wikidata.org/wiki/Q1059910
- https://www.openstreetmap.org/relation/11169995
- Fame: 142435 English Wikipedia page views in 2025, 28 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/wat_pho.mjs` (Dec 2026). Wat Pho, Bangkok: the four great chedis (Phra Maha Chedi Si Rajakarn, 42 m) standing together, each clad in ceramic mosaic of its own colour (green, white, yellow, blue) -- indented-corner square bases, the bell, the tall ringed spire -- and the long Thai-roofed vihara of the Reclining Buddha (orange and green tiers, gold gables). Positions from OSM (the four พระมหาเจดีย์ ways, พระวิหารพระพุทธไสยาส way 23630142).

- Triangles near / mid / far: 2628 / 1067 / 248; collision 108; asset 49.5 KB.
- LOD switch distances: 55 / 140 / 300 m.
