# Sheikh Zayed Grand Mosque

Tier 2 · mosque · Abu Dhabi, AE (Asia) · local name: جامع الشيخ زايد الكبير (ar)

## Location and orientation

- Centre: 24.4128, 54.475 (OSM outline centre is 44 m away)
- Main axis bearing: 77.4° (osm relation/1635169 min-area rectangle)
- OSM outline, minimum-area rectangle: 241.9 m x 182.8 m, long side at 77.4°
- Main facade faces: n/a
- Wikidata: [Q695604](https://www.wikidata.org/wiki/Q695604) · Wikipedia: https://en.wikipedia.org/wiki/Sheikh_Zayed_Grand_Mosque · Commons: https://commons.wikimedia.org/wiki/Category:Sheikh_Zayed_Mosque
- OSM: [relation 1635169](https://www.openstreetmap.org/relation/1635169) (outline)

## Dimensions

- Height: 107 m · footprint: 290 x 420 m · **does not fit 1:1** (see SM64 notes)
- minarets: 107 m
- main dome outer: 85 m
- courtyard level: 0 m
- domes: 82 m
- minarets: 4 m
- main dome diameter: 32.8 m
- courtyard m2: 17000 m
- columns: > 1000

## Materials and colours

- white Macedonian marble
- gold-leaf finials and crescents
- semi-precious inlay
- reflecting pools
- marble: `#f5f4ef`
- marble shadow: `#c8cac9`
- gold: `#d4a43a`
- inlay green: `#5b8f3f`
- inlay yellow: `#e0b84c`
- pool: `#3e6e8c`
- courtyard flower: `#8fb07a`

## Defining features (most recognisable first)

1. 82 white marble domes of several sizes, the main dome 85 m high
2. 4 tall white minarets (107 m) at the corners, combining Mamluk/Ottoman/Fatimid styles
3. huge courtyard with a giant floral marble mosaic
4. arcades of white columns inlaid with mother-of-pearl vines and gold palm capitals
5. reflecting pools along the arcades, lit blue at night
6. gold crescent finials on all domes

- From far away: A field of white domes with four tall white minarets.
- At street level: Endless white arcades with gold-topped columns reflected in blue pools.

## Surroundings

- Abu Dhabi mainland near Maqta bridge
- large parking and gardens around
- highway to the south

## How OSM maps it

- relation 1635169: building=mosque, amenity=place_of_worship, religion=muslim, tourism=attraction, height=33, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 42 (42 with height, max 85.0 m), colours white

## Reference views

- From the reflecting pools along the arcade toward the main dome
- Courtyard with the floral marble mosaic and a minaret
- Photos: https://commons.wikimedia.org/wiki/Category:Sheikh_Zayed_Mosque

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Domes as lathes (shared), minarets as stacked prisms, arcades as alpha strips.
- Textures:
  - `white_marble_inlay` 64x64: white marble with green/yellow floral inlay
  - `arcade_columns` 64x32: white arcade with gold capitals (alpha)
- Scale and gameplay: 107 m: 1:1. Sacred site: keep it a respectful set piece without enemies.

## Uncertain

- main axis follows the qibla (~WSW); take from OSM

## Sources

- https://www.szgmc.gov.ae/en/
- https://en.wikipedia.org/wiki/Sheikh_Zayed_Grand_Mosque
- https://www.wikidata.org/wiki/Q695604
- https://www.openstreetmap.org/relation/1635169
- Fame: 222053 English Wikipedia page views in 2025, 56 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/sheikh_zayed_mosque.mjs` (Dec 2026). Sheikh Zayed Grand Mosque, Abu Dhabi (2007): white Macedonian marble. The prayer hall in the west under the main dome (32.8 m across, 85 m) flanked by two 65 m domes and crowded with smaller domes; the vast courtyard with its floral marble floor, enclosed by colonnades whose roofs carry rows of small domes; the four 107 m minarets at the courtyard's corners (square base, octagonal middle, round top, gilded finials); the east entrance dome. Gilded crescent finials. Positions from the OSM building:parts (domes 85 / 65 / 50 m, minarets 104 m): the axis runs to compass 77 (bearing -13), the qibla (prayer hall) at the model's -x.

- Triangles near / mid / far: 4744 / 2226 / 996; collision 126; asset 81.3 KB.
- LOD switch distances: 70 / 180 / 400 m.
- In game: world place `abudhabi_sheikh_zayed`, fit IoU 0.76, outline distance 12.37 m, ares worst RSP 25.5 ms at the four landmark cameras (30 fps).
