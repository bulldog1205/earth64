# Empire State Building

Tier 1 · skyscraper · New York, US (North America) · local name: Empire State Building (en)

## Location and orientation

- Centre: 40.74844, -73.98566 (OSM outline centre is 33 m away)
- Main axis bearing: 118.9° (osm way/34633854 min-area rectangle)
- OSM outline, minimum-area rectangle: 129.6 m x 59.3 m, long side at 118.9°
- Main facade faces: 119°
- Wikidata: [Q9188](https://www.wikidata.org/wiki/Q9188) · Wikipedia: https://en.wikipedia.org/wiki/Empire_State_Building · Commons: https://commons.wikimedia.org/wiki/Category:Empire_State_Building
- OSM: [way 34633854](https://www.openstreetmap.org/way/34633854) (outline)

## Dimensions

- Height: 443.2 m · footprint: 57 x 129 m · **does not fit 1:1** (see SM64 notes)
- setback 5th floor: 25 m
- setback 21st: 90 m
- setback 30th: 125 m
- main shaft top 86th: 320 m
- observatory 86: 320 m
- roof 102: 373 m
- mast top: 381 m
- antenna tip: 443.2 m
- lot: [57, 129]
- shaft width: [42, 57]
- floors: 102 m
- mast height: 61 m
- antenna height: 62 m
- Wikidata says: height [453.0, 457.2] (m)

## Materials and colours

- Indiana limestone and granite facade
- aluminium spandrels
- chrome-nickel steel mullions
- limestone: `#d6cfc1`
- mullions: `#b4b6b2`
- spandrels: `#8b8e8e`
- windows: `#3e4752`
- night crown: `#f0e6c8`

## Defining features (most recognisable first)

1. art-deco setback massing: wide 5-storey base filling the lot, then a broad shaft with setbacks at floors 21, 25, 30, then a clean slender tower to floor 86
2. strong vertical stripes: limestone piers alternating with recessed window columns and steel mullions
3. 86th-floor observation deck with a parapet, then a stepped 16-storey mooring-mast crown with vertical fins
4. slim antenna spire on top (total 443 m)
5. crown lit in colours at night
6. Fifth Avenue entrance with a deco marquee

- From far away: The classic stepped spire: wide shaft, ziggurat crown, needle antenna; tallest in Midtown.
- At street level: Limestone base, deco entrance on Fifth Avenue, vertical piers soaring upward.

## Surroundings

- Fifth Avenue (E side front), W 33rd/34th Streets
- Midtown towers around
- Herald Square 1 block W

## How OSM maps it

- way 34633854: building=office, tourism=attraction, height=443.2, building:levels=102, building:colour=beige, ele=15
- building:part ways within 250 m of the Wikidata point: 107 (101 with height, max 443.2 m), colours #6B706A, #72686A, #7E7868, #827B6B, #91765F, #977B63, #9B9B83, #A07F5C
- Notes: Mapped with building:part ways carrying heights (setbacks) under one outline; the generic generator gets the tiers but not the crown/mast. Manhattan's street grid is rotated ~29 deg clockwise from true north: avenues run 29/209 deg, streets 119/299 deg.

## Reference views

- From the Top of the Rock (N) looking S.
- From Fifth Avenue at 33rd St looking up.
- Distant from Brooklyn/New Jersey: the needle above the skyline.
- Photos: https://commons.wikimedia.org/wiki/Category:Empire_State_Building

## SM64 modelling notes

- Budget: near ~5000 tris, far ~400 tris
- Near LOD: tiers as boxes with inset window columns, crown fins and mast 1500
- Far LOD: stacked boxes + spike
- Geometry vs texture: Setbacks, piers on the upper shaft, crown and mast geometry; windows texture.
- Textures:
  - `esb_facade` 64x64: limestone piers + window/spandrel stack
  - `esb_crown` 64x64: deco fins and lit windows
- Scale and gameplay: 443 m does not fit 1:1 (vertical room ~260 m): scale uniformly to fit (e.g. 0.55) keeping ratios (86th floor at 0.72 of total). Observation deck is a fine star.

## Sources

- https://www.esbnyc.com/about/facts-figures
- https://en.wikipedia.org/wiki/Empire_State_Building
- https://www.wikidata.org/wiki/Q9188
- https://www.openstreetmap.org/way/34633854
- Fame: 1072205 English Wikipedia page views in 2025, 125 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/empire_state_building.mjs` -> `web/assets/landmarks/empire_state_building.e64lm` (74 KB); triangles near 3525 / mid 1544 / far 352, collision 294.
- Every setback is its OSM building:part ring (stack()); mast as an octagonal drum with four limestone fins, the antenna to 443 m. Mid / far use a coarse 16x16 facade (no mipmaps). Place manhattan_empire is 540 m to hold 443 m 1:1. Open: the fog hides the mast from street cameras (level view distance).
- Sheets: out/look/landmarks/empire_state_building_model.png; in game: out/look/landmarks/ingame_manhattan_empire.jpg (world places manhattan_empire).
