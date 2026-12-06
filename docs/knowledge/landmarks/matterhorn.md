# Matterhorn

Tier 3 · natural · Zermatt, CH (Europe) · local name: Matterhorn (de), Cervino (it), Cervin (fr)

## Location and orientation

- Centre: 45.97639, 7.65861
- Main axis bearing: none (symmetric or unknown)
- Main facade faces: n/a
- Wikidata: [Q1374](https://www.wikidata.org/wiki/Q1374) · Wikipedia: https://en.wikipedia.org/wiki/Matterhorn · Commons: https://commons.wikimedia.org/wiki/Category:Matterhorn
- OSM: [node 26863664](https://www.openstreetmap.org/node/26863664) (node)

## Dimensions

- Height: 4478 m · footprint: 4000 x 4000 m · **does not fit 1:1** (see SM64 notes)
- summit elevation: 4478 m
- north face height: 1200 m
- zermatt elevation: 1608 m
- distance zermatt: ~ 9 km SW of Zermatt village

## Materials and colours

- gneiss rock
- snow and ice
- rock: `#5d554c`
- rock light: `#8a7f71`
- snow: `#f2f4f7`
- snow shadow: `#b8c4d4`
- sky: `#5e90c8`

## Defining features (most recognisable first)

1. near-perfect four-sided pyramid with four faces (N, E, S, W) and four ridges (Hörnli NE, Zmutt NW, Lion SW, Furggen SE)
2. hook-shaped summit that leans slightly east/north-east as seen from Zermatt
3. snow fields on the east and north faces, dark bare rock on the steep parts
4. glaciers at the foot (Matterhorn Glacier, Furgg)

- From far away: Seen from Zermatt (NE): the East face and North face meet at the Hörnli ridge in the middle, the summit hooks to the left.
- At street level: Not a model: from Zermatt the mountain fills the end of the valley above the village roofs.

## Surroundings

- Zermatt village to the north-east
- Gornergrat ridge to the east
- Swiss-Italian border runs over the summit

## How OSM maps it

- node 26863664: natural=peak, ele=4478
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From Zermatt village (Kirchbrücke) looking south-west: East and North faces, hook summit
- From the Riffelsee on the Gornergrat with reflection
- Photos: https://commons.wikimedia.org/wiki/Category:Matterhorn

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Natural: the DEM carries it. For the zermatt test place the summit is 9 km outside a 300 m level: use a skybox/backdrop impostor billboard or a low-poly far mesh (~300 tris) from the DEM placed at true bearing (~ 235 deg from Zermatt), scaled to the correct angular size.
- Textures:
  - `alpine_rock_snow` 64x64: rock with snow streaks
- Scale and gameplay: Never a placed model in the level: a backdrop. Angular height from Zermatt village: ~ 2870 m higher at ~ 9 km = ~ 17.7 degrees above the horizon.

## Uncertain

- backdrop approach depends on the sky system (docs/knowledge/engineering/sky.md)

## Sources

- https://en.wikipedia.org/wiki/Matterhorn
- https://www.wikidata.org/wiki/Q1374
- https://www.openstreetmap.org/node/26863664
- Fame: 605878 English Wikipedia page views in 2025, 92 Wikipedia language editions
