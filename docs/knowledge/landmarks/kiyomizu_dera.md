# Kiyomizu-dera

Tier 2 · temple · Kyoto (Higashiyama), JP (Asia) · local name: 清水寺 (ja)

## Location and orientation

- Centre: 34.99483, 135.785 (OSM outline centre is 88 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 414.8 m x 325.7 m, long side at 175.6°
- Main facade faces: 200°
- Wikidata: [Q221716](https://www.wikidata.org/wiki/Q221716) · Wikipedia: https://en.wikipedia.org/wiki/Kiyomizu-dera · Commons: https://commons.wikimedia.org/wiki/Category:Kiyomizu-dera
- OSM: [way 336641107](https://www.openstreetmap.org/way/336641107) (area)

## Dimensions

- Height: 31 m · footprint: 60 x 200 m
- stage above ground: 13 m
- three storey pagoda: 31 m
- main hall ridge: 18 m
- stage area m2: 190 m
- stage pillars: 18 m
- main hall: [36, 30]

## Materials and colours

- keyaki (zelkova) timber scaffold
- hinoki-bark roofs
- vermilion painted gates and pagoda
- timber: `#6f5133`
- timber dark: `#4a3624`
- roof bark: `#4a3a30`
- vermilion: `#d0412c`
- plaster: `#efe9dc`
- maples: `#c4482a`
- forest: `#3d5b31`

## Defining features (most recognisable first)

1. main hall stage (butai) cantilevered over the hillside on a grid of tall wooden pillars, 13 m high, no nails
2. huge hip-and-gable hinoki-bark roof over the main hall
3. vermilion three-storey pagoda (31 m) and Niōmon gate at the top of the approach
4. wooded steep valley full of maple trees below the stage
5. Otowa waterfall: three streams under the hall

- From far away: A wooden balcony on stilts sticking out of a forested hillside, red pagoda nearby.
- At street level: Looking up from the valley: forest of wooden pillars holding the stage; from the stage: view over Kyoto.

## Surroundings

- Kiyomizu-zaka / Sannenzaka shopping lanes to the west
- Mt Otowa forest
- Kyoto city view west

## How OSM maps it

- way 336641107: historic=yes, amenity=place_of_worship, religion=buddhist, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From the Okunoin viewpoint looking north-west at the stage on stilts (autumn maples)
- From below in the valley up the pillar grid
- Photos: https://commons.wikimedia.org/wiki/Category:Kiyomizu-dera

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Geometry: pillar grid (boxes, merged), stage deck, roofs. Texture: wood.
- Textures:
  - `jp_timber_post` 32x64: weathered zelkova pillars and beams
  - `hinoki_bark_roof` 64x64: brown bark shingles
  - `jp_vermilion_wood` 32x32: shared
- Scale and gameplay: Built on steep terrain: model sits on the DEM; the pillar grid must reach the ground. Stage is walkable and an iconic jump-off point.

## Uncertain

- front direction ~SW over the valley (approx.)

## Sources

- https://www.kiyomizudera.or.jp/en/
- https://en.wikipedia.org/wiki/Kiyomizu-dera
- https://www.wikidata.org/wiki/Q221716
- https://www.openstreetmap.org/way/336641107
- Fame: 161864 English Wikipedia page views in 2025, 77 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/kiyomizu_dera.mjs` (Dec 2026). Kiyomizu-dera, Kyoto (1633): the main hall under its huge hip-and-gable roof of hinoki bark, its wings, and the famous stage (butai) cantilevered over the wooded valley on a grid of tall wooden pillars (13 m, joined by tie beams, no nails); the vermilion three-storey pagoda up the approach. The terrain is kept (the stage hangs over the slope; the pillars reach down into the hillside); the level is the hall's floor (groundRing at its back). Plan from OSM (本堂 way 102164590, 舞台 way 340294693, 三重塔 way 102164638); bearing -9, the stage to the south.

- Triangles near / mid / far: 1302 / 626 / 236; collision 250; asset 25.6 KB.
- LOD switch distances: 55 / 140 / 300 m.
- Uses `flatten` (see engineering/landmarks.md, "The Asian set").
- Uses `groundRing` (see engineering/landmarks.md, "The Asian set").
- In game: world place `kyoto_kiyomizu`, fit IoU 0.99, outline distance 0.09 m, ares worst RSP 23.9 ms at the four landmark cameras (30 fps).
