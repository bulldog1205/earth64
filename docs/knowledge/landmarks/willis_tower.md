# Willis Tower

Tier 2 · skyscraper · Chicago, US (North America) · local name: Willis Tower (Sears Tower) (en)

## Location and orientation

- Centre: 41.87886, -87.63592 (OSM outline centre is 19 m away)
- Main axis bearing: 179° (osm way/380868216 min-area rectangle)
- OSM outline, minimum-area rectangle: 118.4 m x 92.1 m, long side at 179.0°
- Main facade faces: n/a
- Wikidata: [Q29294](https://www.wikidata.org/wiki/Q29294) · Wikipedia: https://en.wikipedia.org/wiki/Willis_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Willis_Tower
- OSM: [way 380868216](https://www.openstreetmap.org/way/380868216) (outline)

## Dimensions

- Height: 527 m · footprint: 68.7 x 68.7 m · **does not fit 1:1** (see SM64 notes)
- tubes end 50th: 205 m
- tubes end 66th: 270 m
- tubes end 90th: 368 m
- roof 108: 442.1 m
- skydeck: 412 m
- antenna tips: 527 m
- tube grid: 3x3
- tube side: 22.9 m
- floors: 108 m
- antennas: 2 m
- Wikidata says: height [442.1] (m)

## Materials and colours

- black anodised aluminium
- bronze-tinted glass
- aluminium: `#1e1e1e`
- glass: `#2b2a28`
- antennas: `#d8d8d8`
- skydeck ledge: `#9fb6c4`

## Defining features (most recognisable first)

1. bundled-tube massing: nine square tubes in a 3x3 grid; 2 end at floor 50, 2 at 66, 3 at 90, 2 rise to the roof at 108
2. black aluminium and dark bronze glass with fine vertical mullions
3. two white antennas on the roof
4. white horizontal belt-truss bands at the mechanical floors
5. glass Skydeck Ledge boxes on the west face at 412 m

- From far away: A black stepped cluster of towers with two antennas, Chicago's tallest.
- At street level: Dark plain base on Wacker Drive.

## Surroundings

- Chicago Loop (test place 0.5 km E)
- Chicago River 1 block W
- Union Station

## How OSM maps it

- way 380868216: building=commercial, height=442
- building:part ways within 250 m of the Wikidata point: 81 (60 with height, max 527.0 m), colours #2e3745, #3D3C4C, #53747e, #89888E, #B6A794, #BBC7C7, black, white
- Notes: Tagged building:parts with heights for the tubes (likely), so the generic generator gets the steps; it does not add antennas or belt bands.

## Reference views

- From the Chicago river (W) at dusk.
- From Grant Park looking W over the Loop.
- Photos: https://commons.wikimedia.org/wiki/Category:Willis_Tower

## SM64 modelling notes

- Budget: near ~2500 tris, far ~200 tris
- Near LOD: 9 boxes, belts, antennas
- Far LOD: stepped boxes
- Geometry vs texture: Boxes geometry; facade texture.
- Textures:
  - `willis_facade` 64x64: black mullions on bronze glass
- Scale and gameplay: 527 m incl. antennas: scale (~0.5) to fit; keep tube steps at 50/66/90/108 of 108 floors.

## Uncertain

- which corner tubes end at which floor: 50th = NW & SE? 66th = NE & SW, 90th = N, E, S... top two = W-middle and centre (verify)

## Sources

- https://en.wikipedia.org/wiki/Willis_Tower
- https://www.wikidata.org/wiki/Q29294
- https://www.openstreetmap.org/way/380868216
- Fame: 714749 English Wikipedia page views in 2025, 97 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/willis_tower.mjs` -> `web/assets/landmarks/willis_tower.e64lm` (41 KB); triangles near 2725 / mid 1292 / far 178, collision 122.
- Nine tubes as four stacked union rings (no internal walls), louvred belts, two antennas; unitsPerM 32.
- Sheets: out/look/landmarks/willis_tower_model.png; in game: out/look/landmarks/ingame_chicago_willis.jpg (world places chicago_willis).
