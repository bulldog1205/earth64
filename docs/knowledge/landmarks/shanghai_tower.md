# Shanghai Tower

Tier 2 · skyscraper · Shanghai (Lujiazui), CN (Asia) · local name: 上海中心大厦 (zh)

## Location and orientation

- Centre: 31.2355, 121.501 (OSM outline centre is 30 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 92.7 m x 90.7 m, long side at 151.2°
- Main facade faces: n/a
- Wikidata: [Q18547](https://www.wikidata.org/wiki/Q18547) · Wikipedia: https://en.wikipedia.org/wiki/Shanghai_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Shanghai_Tower
- OSM: [way 165792123](https://www.openstreetmap.org/way/165792123) (outline)

## Dimensions

- Height: 632 m · footprint: 83 x 83 m · **does not fit 1:1** (see SM64 notes)
- top floor: 583 m
- observation 118f: 546 m
- floors: 128 m
- zones: 9 m
- twist deg: 120 m
- base plan width: 83 m
- top plan width: 42 m
- Wikidata says: height [632.0] (m)

## Materials and colours

- double-skin glass curtain wall
- glass: `#a9bac6`
- glass dark: `#5e7280`
- frame: `#d1d6da`

## Defining features (most recognisable first)

1. twisting tower: rounded-triangle plan rotating ~120 degrees from bottom to top while tapering
2. vertical V-notch running the whole height on one side (a spiral groove)
3. 9 stacked zones visible as faint horizontal sky-lobby bands
4. open crown at the top where the outer skin continues past the roof
5. silvery blue-grey glass, very smooth

- From far away: Tallest of the Lujiazui trio: a smooth twisting tapered glass spike with an asymmetric notch.
- At street level: Curving glass skin sweeping up, a podium with the notch reaching the ground.

## Surroundings

- Jin Mao Tower and Shanghai World Financial Center (bottle-opener) immediately north
- Oriental Pearl Tower ~600 m north-west
- Huangpu river west

## How OSM maps it

- way 165792123: building=commercial, tourism=attraction, height=632, building:levels=128, building:material=glass
- building:part ways within 250 m of the Wikidata point: 32 (32 with height, max 630.0 m), colours #CC6600

## Reference views

- From the Bund: trio of supertalls, Shanghai Tower right/tallest
- Photos: https://commons.wikimedia.org/wiki/Category:Shanghai_Tower

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Geometry: loft 12-16 rotated rounded-triangle rings with the notch; texture glass.
- Textures:
  - `sht_glass` 64x64: blue-grey glass with fine horizontal mullions
- Scale and gameplay: 632 m: scale to fit, or a background object; keep the twist. Next to the Lujiazui test place.

## Sources

- https://en.wikipedia.org/wiki/Shanghai_Tower
- https://www.wikidata.org/wiki/Q18547
- https://www.openstreetmap.org/way/165792123
- Fame: 333378 English Wikipedia page views in 2025, 58 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/shanghai_tower.mjs` (Dec 2026). Shanghai Tower (2015, Gensler): 632 m, the second tallest building in the world. The outer glass skin: a rounded triangle in plan (83 m at the base, 42 m at the top) twisting 120 degrees as it rises and tapering, with the V-shaped notch at one corner spiralling up the tower; nine zones marked by the bright bands of the refuge floors; the crown where the skin rises past the roof (583 m) on one side to 632 m. Plan and twist from OSM (way 165792123 at the base; the 495-587 m parts higher up).

- Triangles near / mid / far: 1843 / 623 / 236; collision 92; asset 52.2 KB.
- LOD switch distances: 80 / 220 / 600 m.
- Uses `posPerM` (see engineering/landmarks.md, "The Asian set").
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `shanghai_tower`, fit IoU 0.99, outline distance 0.18 m, ares worst RSP 20.9 ms at the four landmark cameras (30 fps).
