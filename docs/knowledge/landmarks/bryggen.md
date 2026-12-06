# Bryggen

Tier 3 · district · Bergen, NO (Europe) · local name: Bryggen (no)

## Location and orientation

- Centre: 60.3975, 5.3233 (OSM outline centre is 183 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 756.8 m x 394.0 m, long side at 134.3°
- Main facade faces: 250°
- Wikidata: [Q153430](https://www.wikidata.org/wiki/Q153430) · Wikipedia: https://en.wikipedia.org/wiki/Bryggen · Commons: https://commons.wikimedia.org/wiki/Category:Bryggen%2C_Bergen
- OSM: [node 32669193](https://www.openstreetmap.org/node/32669193) (node), [relation 6492162](https://www.openstreetmap.org/relation/6492162) (area)

## Dimensions

- Height: 15 m · footprint: 60 x 170 m
- eaves: 10 m
- ridge: 15 m
- front row houses: ~10 gabled fronts on the quay (62 buildings in the whole site)
- gable width: 6-10 m each
- passages: narrow wooden passages run back from the quay between the house rows

## Materials and colours

- timber clad in painted weatherboard
- timber shingle / tile roofs
- wooden galleries
- red: `#9b2c22`
- ochre: `#d7a54a`
- white: `#efeae0`
- brown: `#6a4a33`
- orange: `#c56a2c`
- cream: `#e5d6ae`
- roof: `#3d3836`
- quay stone: `#7f7c76`
- water: `#3e5a66`

## Defining features (most recognisable first)

1. row of tall narrow wooden houses with steep gables facing the harbour, each a different colour (red, ochre, white, brown, orange)
2. gables slightly leaning, white window frames, small-paned windows
3. projecting hoisting beams/winches in the gable tops
4. narrow wooden alleys with galleries running back between house rows
5. quay (Bryggen street) and harbour Vågen directly in front

- From far away: Colourful sawtooth of steep gables along the harbour, hills behind.
- At street level: Leaning painted wooden gables, white windows, a creaky wooden passage disappearing between them.

## Surroundings

- Vågen harbour to the west-south-west
- Mount Fløyen behind (funicular)
- Bergenhus fortress / Rosenkrantz tower to the north-west
- Fish market across the harbour end

## How OSM maps it

- node 32669193: historic=heritage, tourism=attraction
- relation 6492162: type=multipolygon
- building:part ways within 250 m of the Wikidata point: 7 (7 with height, max 33.0 m), colours white

## Reference views

- From the fish market / across Vågen looking north-east: the row of coloured gables with Mount Fløyen behind
- Inside a passage: wooden galleries and stairs between two house rows
- Photos: https://commons.wikimedia.org/wiki/Category:Bryggen%2C_Bergen

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Each house: box + steep gable, slight lean, beam stub; colours as vertex tint over one board texture.
- Textures:
  - `bryggen_weatherboard` 32x32: vertical painted boards (tint per house)
  - `bryggen_window_white` 32x32: small-paned white window
- Scale and gameplay: This is a row of OSM buildings: rather than one model, restyle each building way in the Bryggen polygon (steep gable to the harbour, colour list in order). The bergen_bryggen test place covers it.

## Uncertain

- exact colour order of the front row changes with repainting; use the list as a palette

## Model notes

`tools/landmarks/models/bryggen.mjs` -> `web/assets/landmarks/bryggen.e64lm` (13 KB): near 410 / mid 362 / far 206 triangles, 130 collision triangles.

- Modelled: the thirteen front houses on the quay, each on its OSM outline with its OSM colour (tools/landmarks/data/bryggen.json): weatherboard walls, the gable front with white small-paned windows and the loading door, leaning a little towards the harbour, the steep dark roof, the hoisting beam; the quay planks in front.
- Simplified / left out: the rows behind the front houses and the passages stay generic OSM buildings; the footprint is a band along the row so only the front houses are replaced.
- Frame and fit: x east, z south (bearing 0), the research point at the origin; each house's ridge runs back from the quay (compass 250 deg).
- Measured: not measured yet

## Sources

- https://whc.unesco.org/en/list/59/
- https://en.wikipedia.org/wiki/Bryggen
- https://www.wikidata.org/wiki/Q153430
- https://www.openstreetmap.org/node/32669193
- https://www.openstreetmap.org/relation/6492162
- Fame: 24213 English Wikipedia page views in 2025, 47 Wikipedia language editions
