# Fushimi Inari-taisha

Tier 2 · shrine · Kyoto (Fushimi), JP (Asia) · local name: 伏見稲荷大社 (ja)

## Location and orientation

- Centre: 34.96714, 135.77267 (OSM outline centre is 390 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 1481.6 m x 850.7 m, long side at 103.6°
- Main facade faces: 270°
- Wikidata: [Q714828](https://www.wikidata.org/wiki/Q714828) · Wikipedia: https://en.wikipedia.org/wiki/Fushimi_Inari-taisha · Commons: https://commons.wikimedia.org/wiki/Category:Fushimi_Inari-taisha
- OSM: [node 2656063038](https://www.openstreetmap.org/node/2656063038) (node), [way 96291583](https://www.openstreetmap.org/way/96291583) (area)

## Dimensions

- Height: 15 m · footprint: 150 x 250 m
- romon gate: 15 m
- senbon torii: 2.7 m
- mount inari summit elevation: 233 m
- torii count: about 10000 along 4 km of paths
- tunnel torii spacing: 0.2-0.5 m gaps
- tunnel torii width: 2 m

## Materials and colours

- vermilion-lacquered wood torii with black-painted bases and top beams
- romon gate timber
- vermilion: `#e0512a`
- vermilion shadow: `#9c3018`
- black: `#1f1d1c`
- inscription: `#262220`
- forest: `#3b5530`
- stone fox: `#8c8a85`

## Defining features (most recognisable first)

1. Senbon torii: endless tunnels of closely spaced vermilion torii gates winding up the mountain
2. torii with black bases and black kasagi top beam, donor inscriptions in black on the back sides
3. Rōmon tower gate (two-storey vermilion) at the entrance, flanked by stone fox (kitsune) statues
4. main honden hall with vermilion columns and white walls
5. stone lanterns and fox statues holding keys

- From far away: Red stripes snaking through a forested hill.
- At street level: Walking inside an orange tunnel of gates with light striping through the gaps.

## Surroundings

- Mount Inari forest
- JR Inari station and the approach road to the west

## How OSM maps it

- node 2656063038: tourism=information
- way 96291583: religion=shinto, tourism=yes
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- Inside the double Senbon torii tunnel
- Rōmon gate from the approach with fox statues
- Photos: https://commons.wikimedia.org/wiki/Category:Fushimi_Inari-taisha

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: A torii is 2 posts + 2 beams (~28 tris): instance hundreds along OSM footway lines (paths up the mountain); tunnel needs ~4 per 2 m. Draw distance via LOD culling.
- Textures:
  - `torii_vermilion` 32x32: vermilion lacquer
  - `torii_inscription` 32x64: vermilion with black vertical kanji (decorative, not readable)
- Scale and gameplay: Generate tunnels along the OSM paths tagged with the torii (or the main path from the Rōmon east up the hill) on the DEM. Triangle budget dominated by count: cap at ~300 torii near the camera.

## Sources

- http://inari.jp/en/
- https://en.wikipedia.org/wiki/Fushimi_Inari-taisha
- https://www.wikidata.org/wiki/Q714828
- https://www.openstreetmap.org/node/2656063038
- https://www.openstreetmap.org/way/96291583
- Fame: 199165 English Wikipedia page views in 2025, 41 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/fushimi_inari.mjs` (Dec 2026). Fushimi Inari-taisha, Kyoto: the vermilion two-storey Rōmon tower gate (1589), the outer worship hall (Gaihaiden), the inner hall and the main sanctuary behind, and the start of the Senbon Torii: twin tunnels of closely spaced vermilion torii (black feet, black top beams) climbing towards Mount Inari. The axis runs east from the gate (the gate faces west, the model's -x). Plan from OSM (楼門 way 105449733, 外拝殿 105449674, 内拝殿 105449716, 本殿 899425893).

- Triangles near / mid / far: 2052 / 646 / 352; collision 58; asset 45.2 KB.
- LOD switch distances: 50 / 130 / 280 m.
- In game: world place `kyoto_fushimi_inari`, ares worst RSP 30.4 ms at the four landmark cameras (30 fps).
