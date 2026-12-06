# Flatiron Building

Tier 2 · skyscraper · New York, US (North America) · local name: Flatiron Building (en)

## Location and orientation

- Centre: 40.74111, -73.98972 (OSM outline centre is 14 m away)
- Main axis bearing: 29.2° (osm way/264768896 min-area rectangle)
- OSM outline, minimum-area rectangle: 55.2 m x 28.8 m, long side at 29.2°
- Main facade faces: 15°
- Wikidata: [Q220728](https://www.wikidata.org/wiki/Q220728) · Wikipedia: https://en.wikipedia.org/wiki/Flatiron_Building · Commons: https://commons.wikimedia.org/wiki/Category:Flatiron_Building_%28New_York_City%29
- OSM: [way 264768896](https://www.openstreetmap.org/way/264768896) (outline)

## Dimensions

- Height: 87 m · footprint: 26 x 52 m
- roof: 87 m
- cornice top: 85 m
- floors: 22 m
- prow width: 2 m
- Wikidata says: height [94.0] (m)

## Materials and colours

- limestone base
- glazed terracotta above
- copper cornice
- terracotta: `#d8c9a8`
- limestone: `#cfc3a8`
- windows: `#3b3f44`
- cornice: `#a99a7c`

## Defining features (most recognisable first)

1. triangular footprint: a sharp prow only 2 m wide pointing north at Madison Square
2. Beaux-Arts tripartite facade: rusticated limestone base, terracotta shaft with gently undulating oriel bays, heavy decorated top
3. deep projecting cornice
4. single-storey glass 'cowcatcher' shop at the prow
5. squeezed between Fifth Avenue (west face) and Broadway (east face), E 22nd St at the back

- From far away: A thin wedge like an iron, pointing up the avenue.
- At street level: The prow seen head-on from Madison Square.

## Surroundings

- Madison Square Park to the NE
- Fifth Avenue and Broadway
- 23rd Street

## How OSM maps it

- way 264768896: building=office, tourism=attraction, height=86, building:levels=21, roof:shape=flat, building:colour=#CBC7AC, roof:colour=light_gray
- building:part ways within 250 m of the Wikidata point: 70 (68 with height, max 237.0 m), colours #4F5565, #717773, #818181, #92A39B, #9C786D, #9F9F93, #B2AFAD, #C2B38A
- Notes: One triangular building way; generic generator handles mass, not the cornice/prow detail. Manhattan's street grid is rotated ~29 deg clockwise from true north: avenues run 29/209 deg, streets 119/299 deg.

## Reference views

- From Madison Square looking S at the prow.
- Photos: https://commons.wikimedia.org/wiki/Category:Flatiron_Building_%28New_York_City%29

## SM64 modelling notes

- Budget: near ~2000 tris, far ~100 tris
- Near LOD: triangle prism with oriels and cornice
- Far LOD: wedge
- Geometry vs texture: Prism + cornice geometry, bays texture.
- Textures:
  - `flatiron_facade` 64x64: terracotta bays with windows
- Scale and gameplay: Fits 1:1.

## Uncertain

- front_deg ~15 (prow points roughly N-NE up Broadway/Fifth)

## Sources

- https://en.wikipedia.org/wiki/Flatiron_Building
- https://www.wikidata.org/wiki/Q220728
- https://www.openstreetmap.org/way/264768896
- Fame: 349900 English Wikipedia page views in 2025, 51 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/flatiron_building.mjs` -> `web/assets/landmarks/flatiron_building.e64lm` (13 KB); triangles near 485 / mid 318 / far 189, collision 43.
- OSM ring extruded in three textured zones (base / shaft / top), deep cornice band, cowcatcher shop at the prow.
- Sheets: out/look/landmarks/flatiron_building_model.png; in game: out/look/landmarks/ingame_manhattan_flatiron.jpg (world places manhattan_flatiron).
