# Bank of China Tower

Tier 3 · skyscraper · Hong Kong (Central), HK (Asia) · local name: 中銀大廈 (zh)

## Location and orientation

- Centre: 22.2792, 114.1614 (OSM outline centre is 20 m away)
- Main axis bearing: 15.8° (osm way/25604760 square-ish outline: edge bearing, 90-degree symmetric)
- OSM outline, minimum-area rectangle: 53.4 m x 53.1 m, long side at 105.8°
- Main facade faces: n/a
- Wikidata: [Q214855](https://www.wikidata.org/wiki/Q214855) · Wikipedia: https://en.wikipedia.org/wiki/Bank_of_China_Tower_%28Hong_Kong%29 · Commons: https://commons.wikimedia.org/wiki/Category:Bank_of_China_Tower
- OSM: [way 25604760](https://www.openstreetmap.org/way/25604760) (outline), [way 295407281](https://www.openstreetmap.org/way/295407281) (area)

## Dimensions

- Height: 367.4 m · footprint: 52 x 52 m · **does not fit 1:1** (see SM64 notes)
- roof: 315 m
- mast tops: 367.4 m
- floors: 72 m
- plan side: 52 m
- triangular shafts: 4 m
- masts: 2 m
- Wikidata says: height [367.4] (m)

## Materials and colours

- blue reflective glass
- aluminium cladding forming the exposed diagonal bracing
- glass: `#3f6787`
- glass light: `#7aa0bf`
- bracing: `#d5dadd`
- granite base: `#8a8782`

## Defining features (most recognisable first)

1. square plan divided diagonally into 4 triangular shafts that end at different heights, so the top is a sloping triangular prism
2. giant X-shaped diagonal braces outlined in white/silver on blue glass
3. sharp angled crystal-like faces
4. two tall masts on top
5. granite podium with terraced water gardens

- From far away: A sharp prism of stacked triangles with big X patterns and two antennas.
- At street level: Glass walls with huge diamond bracing above a granite base and gardens.

## Surroundings

- Central district: HSBC Building and Cheung Kong Center nearby
- Hong Kong Park to the south
- Victoria Harbour north

## How OSM maps it

- way 25604760: building=office
- way 295407281: 
- building:part ways within 250 m of the Wikidata point: 49 (44 with height, max 367.5 m)

## Reference views

- From the harbour (Tsim Sha Tsui) looking south at the Central skyline
- From Hong Kong Park looking up at the X braces
- Photos: https://commons.wikimedia.org/wiki/Category:Bank_of_China_Tower

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Geometry: 4 triangular prisms with sloped tops, masts. Bracing lines as texture or thin quads.
- Textures:
  - `boc_glass` 64x64: blue glass with grid
  - `boc_brace` 32x32: white brace strip
- Scale and gameplay: 367 m: scale to fit.

## Sources

- https://en.wikipedia.org/wiki/Bank_of_China_Tower_(Hong_Kong)
- https://en.wikipedia.org/wiki/Bank_of_China_Tower_%28Hong_Kong%29
- https://www.wikidata.org/wiki/Q214855
- https://www.openstreetmap.org/way/25604760
- https://www.openstreetmap.org/way/295407281
- Fame: 64198 English Wikipedia page views in 2025, 45 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/bank_of_china_tower.mjs` (Dec 2026). Bank of China Tower, Hong Kong (1990, I. M. Pei): 367.4 m with the masts. A 52 m square divided along its diagonals into four triangular shafts that end at different heights, each topped by a sloping glass facet, so the tower climbs like a cut crystal; giant X braces outlined in white over blue glass; the two masts on the highest shaft. Square from OSM (way 25604760; bearing 15.8).

- Triangles near / mid / far: 394 / 285 / 54; collision 20; asset 7.8 KB.
- LOD switch distances: 70 / 180 / 420 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
