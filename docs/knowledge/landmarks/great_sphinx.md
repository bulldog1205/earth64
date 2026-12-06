# Great Sphinx of Giza

Tier 1 · statue · Giza, EG (Africa) · local name: أبو الهول (ar)

## Location and orientation

- Centre: 29.97527, 31.13768 (OSM outline centre is 3 m away)
- Main axis bearing: 90.3° (osm way/540058405 min-area rectangle)
- OSM outline, minimum-area rectangle: 75.1 m x 18.9 m, long side at 90.3°
- Main facade faces: 90°
- Wikidata: [Q130958](https://www.wikidata.org/wiki/Q130958) · Wikipedia: https://en.wikipedia.org/wiki/Great_Sphinx_of_Giza · Commons: https://commons.wikimedia.org/wiki/Category:Great_Sphinx_of_Giza
- OSM: [way 540058405](https://www.openstreetmap.org/way/540058405) (outline)

## Dimensions

- Height: 20.2 m · footprint: 19 x 73.5 m
- head top: 20.2 m
- back line: 12 m
- length: 73.5 m
- width: 19 m
- face width: 4.1 m
- paw length: 15 m
- enclosure depth: 8 m
- Wikidata says: height [20.2], width [19.0], length [73.5] (m)

## Materials and colours

- carved in place from the limestone bedrock (layers of hard and soft limestone)
- restoration blocks on the body
- head: `#c9a57a`
- body layers: `#b89065`
- restoration blocks: `#d6bf98`
- enclosure floor: `#c7ab82`
- shadow: `#7d6447`

## Defining features (most recognisable first)

1. recumbent lion body with a human head, facing due east
2. nemes headdress with lappets falling behind the ears onto the shoulders, horizontal stripes faintly visible
3. missing nose and beard, eroded face
4. long outstretched front paws (~15 m) with a granite stela (Dream Stela) between them
5. horizontal erosion bands on the body (layered limestone)
6. sits in a rectangular quarry pit ~ 8 m below the plateau, with the Sphinx Temple and Valley Temple in front (east)

- From far away: Small next to the pyramids: a head and a long back line rising out of a pit.
- At street level: A giant weathered face 20 m above, paws at eye level across the enclosure.

## Surroundings

- Khafre's causeway and pyramid behind (W)
- Sphinx Temple and Khafre Valley Temple (E/SE)
- visitor terrace and Giza city to the east

## How OSM maps it

- way 540058405: building=sphinx, historic=monument, tourism=artwork, building:colour=#F69B3C
- building:part ways within 250 m of the Wikidata point: 3 (3 with height, max 20.0 m), colours #F69B3C
- Notes: Probably one way (historic=monument / tourism=attraction) outlining the statue; the pit is not a building.

## Reference views

- Three-quarter from the SE with Khafre pyramid behind the head.
- Profile from the south showing the long body.
- Photos: https://commons.wikimedia.org/wiki/Category:Great_Sphinx_of_Giza

## SM64 modelling notes

- Budget: near ~3500 tris, far ~200 tris
- Near LOD: head and nemes 1500 tris, body/paws 1500, pit walls
- Far LOD: blob with head
- Geometry vs texture: Sculpted form as geometry; erosion layers and nemes stripes in texture.
- Textures:
  - `sphinx_layers` 64x64: banded limestone
  - `sphinx_face` 64x64: eroded face detail
- Scale and gameplay: Fits 1:1 (20 m). Back and head reachable from the enclosure walls by jumps: fine star spot. Pit edges must have collision.

## Uncertain

- face width figure approximate

## Sources

- https://en.wikipedia.org/wiki/Great_Sphinx_of_Giza
- https://www.wikidata.org/wiki/Q130958
- https://www.openstreetmap.org/way/540058405
- Fame: 529030 English Wikipedia page views in 2025, 85 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/great_sphinx.mjs` -> `web/assets/landmarks/great_sphinx.e64lm` (33 KB); triangles near 1116 / mid 651 / far 184, collision 91.
- Rock-cut body as boxy superellipse loft sections (back ~12 m), nemes headdress loft, face as a half loft with eye / mouth shading, box paws with toes, Dream Stela; layered-limestone texture. Placed 0.09 m from the OSM outline.
- Sheets: out/look/landmarks/great_sphinx_model.png; in game: out/look/landmarks/ingame_giza_sphinx.jpg (world places giza_sphinx).
