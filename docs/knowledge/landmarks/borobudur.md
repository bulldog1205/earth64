# Borobudur

Tier 2 · temple · Magelang, ID (Asia) · local name: Candi Borobudur (id), Candhi Barabudhur (jv)

## Location and orientation

- Centre: -7.60788, 110.20367 (OSM outline centre is 21 m away)
- Main axis bearing: 0° (curated)
- OSM outline, minimum-area rectangle: 125.7 m x 125.5 m, long side at 172.4°
- Main facade faces: 90°
- Wikidata: [Q42798](https://www.wikidata.org/wiki/Q42798) · Wikipedia: https://en.wikipedia.org/wiki/Borobudur · Commons: https://commons.wikimedia.org/wiki/Category:Borobudur
- OSM: [way 1382306669](https://www.openstreetmap.org/way/1382306669) (area), [relation 22176009](https://www.openstreetmap.org/relation/22176009) (outline)

## Dimensions

- Height: 35 m · footprint: 123 x 123 m
- top of central stupa: 35 m
- original height: 42 m
- base side: 123 m
- square terraces: 6 m
- circular terraces: 3 m
- perforated stupas: 72 m
- buddha statues: 504 m
- relief panels: 2672 m

## Materials and colours

- grey andesite stone blocks
- andesite: `#6f6a61`
- andesite light: `#938c80`
- moss: `#4d5a3b`
- sky: `#9fbfd6`
- jungle: `#355a2c`

## Defining features (most recognisable first)

1. huge stepped pyramid-mandala: 6 square terraces with indented (zigzag) corners, then 3 circular terraces
2. 72 bell-shaped perforated stupas (latticed, each with a Buddha inside) on the circular terraces
3. big closed central stupa crowning the top
4. galleries with continuous relief walls and niches with seated Buddhas on the square levels
5. 4 axial staircases with gateways (kala heads) on all sides
6. grey-black volcanic stone with moss

- From far away: Grey stepped mound with a bump on top, surrounded by green hills and volcanoes.
- At street level: Narrow galleries between carved relief walls; on top, rows of latticed bell stupas.

## Surroundings

- green park on a hill
- Merapi and Merbabu volcanoes to the east
- Menoreh hills

## How OSM maps it

- way 1382306669: 
- relation 22176009: building=temple, amenity=place_of_worship, religion=buddhist, tourism=attraction, building:material=stone, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- Aerial from the east: concentric square and circular terraces
- Top terrace with latticed stupas and Merapi behind at sunrise
- Photos: https://commons.wikimedia.org/wiki/Category:Borobudur

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Geometry: terraces, stairs, balustrade niches, 72 stupas (instanced, ~40 tris each). Texture: reliefs, lattice.
- Textures:
  - `andesite_relief` 64x64: carved grey stone relief panel
  - `stupa_lattice` 32x32: diamond lattice holes (alpha)
- Scale and gameplay: 35 m: 1:1. A ready-made SM64 climb: terraces spiral up.

## Sources

- https://whc.unesco.org/en/list/592/
- https://en.wikipedia.org/wiki/Borobudur
- https://www.wikidata.org/wiki/Q42798
- https://www.openstreetmap.org/way/1382306669
- https://www.openstreetmap.org/relation/22176009
- Fame: 277674 English Wikipedia page views in 2025, 103 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/borobudur.mjs` (Dec 2026). Borobudur, Central Java (9th century): the stepped mandala of grey-black andesite, 123 m square. Six square terraces with indented (redented) corners, their balustrades lined with niches and little stupas; three circular terraces with 72 perforated bell stupas (32 / 24 / 16), the great closed central stupa crowning the top (35 m); the four axial staircases climbing straight through the gateways. Mossy grey stone. OSM relation 22176009.

- Triangles near / mid / far: 4064 / 1168 / 672; collision 350; asset 73.4 KB.
- LOD switch distances: 60 / 150 / 300 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `borobudur`, fit IoU 0.88, outline distance 3.85 m, ares worst RSP 17.8 ms at the four landmark cameras (30 fps).
