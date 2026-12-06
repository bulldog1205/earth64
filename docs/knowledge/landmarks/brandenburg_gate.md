# Brandenburg Gate

Tier 1 · gate · Berlin, DE (Europe) · local name: Brandenburger Tor (de)

## Location and orientation

- Centre: 52.51628, 13.3777 (OSM outline centre is 1 m away)
- Main axis bearing: 173.4° (osm way/518071791 min-area rectangle)
- OSM outline, minimum-area rectangle: 33.7 m x 12.9 m, long side at 173.4°
- Main facade faces: 90°
- Wikidata: [Q82425](https://www.wikidata.org/wiki/Q82425) · Wikipedia: https://en.wikipedia.org/wiki/Brandenburg_Gate · Commons: https://commons.wikimedia.org/wiki/Category:Brandenburg_Gate
- OSM: [way 206159289](https://www.openstreetmap.org/way/206159289) (outline), [way 518071779](https://www.openstreetmap.org/way/518071779) (outline), [way 518071791](https://www.openstreetmap.org/way/518071791) (outline), [relation 7288267](https://www.openstreetmap.org/relation/7288267) (site)

## Dimensions

- Height: 26 m · footprint: 11 x 65.5 m
- columns: 15 m
- entablature top: 20 m
- attic top: 20 m
- quadriga top: 26 m
- width: 65.5 m
- depth: 11 m
- columns: 12 m
- passages: 5 m
- central passage width: 5.65 m
- side wings wachhaeuser: 2 m
- Wikidata says: height [26.0] (m)

## Materials and colours

- Elbe sandstone
- copper quadriga
- sandstone: `#d6ccb4`
- sandstone shadow: `#a79c86`
- quadriga copper: `#5d8e7b`
- pariser platz: `#a9a49a`

## Defining features (most recognisable first)

1. neoclassical gate of 12 Doric columns: two rows of six forming five passages (the central one wider)
2. massive entablature with triglyph frieze and a stepped attic with a relief
3. Quadriga on top: chariot with four horses driven by Victoria, facing EAST toward Unter den Linden
4. two small temple-like side buildings (guardhouses) with porticos at both ends
5. stands in the open between Pariser Platz (E) and the Tiergarten/Strasse des 17. Juni (W)

- From far away: A wide pale colonnade with a small dark-green chariot statue on top.
- At street level: Walking through the passages between thick fluted columns.

## Surroundings

- Pariser Platz paved square to the east (embassies, Hotel Adlon)
- Platz des 18. Maerz and the Tiergarten to the west
- Reichstag 300 m north

## How OSM maps it

- way 206159289: building=yes
- way 518071779: building=yes
- way 518071791: building=gate, historic=monument, tourism=attraction, height=26
- relation 7288267: building=gate, tourism=attraction, type=site
- building:part ways within 250 m of the Wikidata point: 114 (99 with height, max 42.0 m), colours #cfccb9, tan

## Reference views

- From Pariser Platz looking W: Quadriga front.
- From the Strasse des 17. Juni looking E.
- Photos: https://commons.wikimedia.org/wiki/Category:Brandenburg_Gate

## SM64 modelling notes

- Budget: near ~3000 tris, far ~200 tris
- Near LOD: 12 fluted columns (12-sided), entablature and attic, quadriga as a 400-tri mesh, side buildings
- Far LOD: box with column texture + quadriga block
- Geometry vs texture: Columns, passages and entablature geometry; frieze and reliefs textures.
- Textures:
  - `doric_column` 32x64: fluted Doric column
  - `triglyph_frieze` 64x32: frieze
  - `sandstone` 32x32: pale sandstone
- Scale and gameplay: Fits 1:1. Top (attic and quadriga) is a walkable star spot; passages are the obvious gate.

## Model notes

`tools/landmarks/models/brandenburg_gate.mjs` -> `web/assets/landmarks/brandenburg_gate.e64lm` (85 KB): near 3808 / mid 1742 / far 850 triangles, 768 collision triangles.

- Modelled: the six pylon walls with relief panels in the passages, the twelve fluted Doric columns with Ionic bases, the architrave, the triglyph frieze, the cornice, the attic with the procession relief and the stepped pedestal, the copper Quadriga (four horses of beams, the chariot with wheels, Victoria with the staff, iron cross and wings) facing east, the open Doric colonnade wings and the two temple-fronted gatehouses reaching east, paving through the passages.
- Simplified / left out: the horses are stylised; the gatehouses' column count follows OSM (every column is a building:part).
- Frame and fit: x along the gate (north), +z east to Pariser Platz, bearing -96.6; footprint = the union of ways 518071791, 206159289, 518071779, 518071762, 375247938.
- Measured: fit IoU 0.98 vs the scene's OSM buildings, outline distance 0.17 m, 19 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.0 (33.0), close 29.9 (26.7), mid 30.1 (27.5), overview 30.2 (29.6); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 125/125, kicks 6/6, swim_ok 2/2 (world suite place `berlin_brandenburg`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Brandenburg_Gate
- https://www.wikidata.org/wiki/Q82425
- https://www.openstreetmap.org/way/206159289
- https://www.openstreetmap.org/way/518071779
- https://www.openstreetmap.org/way/518071791
- Fame: 420190 English Wikipedia page views in 2025, 86 Wikipedia language editions
