# Burj Khalifa

Tier 1 · skyscraper · Dubai, AE (Asia) · local name: برج خليفة (ar)

## Location and orientation

- Centre: 25.1972, 55.2744 (OSM outline centre is 25 m away)
- Main axis bearing: 36.1° (osm way/446646206 min-area rectangle)
- OSM outline, minimum-area rectangle: 159.0 m x 139.1 m, long side at 36.1°
- Main facade faces: n/a
- Wikidata: [Q12495](https://www.wikidata.org/wiki/Q12495) · Wikipedia: https://en.wikipedia.org/wiki/Burj_Khalifa · Commons: https://commons.wikimedia.org/wiki/Category:Burj_Khalifa
- OSM: [way 446646206](https://www.openstreetmap.org/way/446646206) (outline)

## Dimensions

- Height: 828 m · footprint: 150 x 150 m · **does not fit 1:1** (see SM64 notes)
- highest occupied floor: 585.7 m
- at the top 148: 555 m
- at the top 124: 452 m
- spire start: 585 m
- roof architectural: 828 m
- floors: 163 m
- setbacks: 27 m
- spire length: 242.6 m
- wing count: 3 m
- podium height: 3-6 storeys
- Wikidata says: height [828.0, 829.8, 584.5] (m)

## Materials and colours

- reflective glazing
- aluminium and textured stainless steel spandrels
- vertical tubular fins
- glass: `#9fb0bd`
- steel: `#c9cfd3`
- shadow: `#5f6c76`
- spire: `#d4d8db`
- fountain lake: `#2f5d77`

## Defining features (most recognisable first)

1. Y-shaped (tri-lobed) plan: three wings around a central hexagonal core, inspired by the Hymenocallis flower
2. 27 setbacks spiralling upward clockwise: each wing steps back in turn, so the tower tapers like a stepped needle
3. very long steel spire (~240 m) forming the top third of the silhouette
4. vertical silver fins giving strong vertical stripes
5. reflective silver-blue glass that changes colour with the sky
6. Dubai Fountain lake at the foot

- From far away: Impossibly thin stepped silver needle, far taller than everything around.
- At street level: Three rounded wings of silver glass with vertical fins, stepping up endlessly.

## Surroundings

- Burj Lake with the Dubai Fountain to the south and east
- Dubai Mall to the south-east
- Sheikh Zayed Road skyline to the north-west
- Downtown Dubai towers and Souk Al Bahar

## How OSM maps it

- way 446646206: building=yes, tourism=attraction, building:levels=163, roof:shape=flat, building:material=glass, layer=1
- building:part ways within 250 m of the Wikidata point: 39 (37 with height, max 828.0 m), colours #6E7F8D, white

## Reference views

- From the Dubai Fountain promenade looking north: tower above the lake
- Aerial from the south-east: Y plan visible from above
- Photos: https://commons.wikimedia.org/wiki/Category:Burj_Khalifa

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: loft the Y plan per setback (27 rings, ~12 verts per wing), spire as stepped cylinders; at small scale merge setbacks to ~14
- Far LOD: Y prism tiers merged to 8, spire as 4-sided needle
- Geometry vs texture: Geometry: Y plan, setbacks, spire. Texture: fins and glass.
- Textures:
  - `bk_fins_glass` 64x64: silver-blue glass with bright vertical fins every 2 px columns
  - `bk_spandrel` 32x32: stainless steel band
- Scale and gameplay: 828 m does not fit at 1:1 (vertical room ~260 m, s16 models ±327 m): needs uniform scale-down (e.g. 0.3) or treat as a far backdrop object; never squash vertically. In levels near Downtown it is the skyline anchor -- render it even outside the level as a background model.

## Uncertain

- footprint across the wings at the base is approximate (~150 m incl. podium)

## Sources

- https://www.burjkhalifa.ae/en/the-tower/facts-figures/
- https://en.wikipedia.org/wiki/Burj_Khalifa
- https://www.som.com/projects/burj-khalifa/
- https://www.wikidata.org/wiki/Q12495
- https://www.openstreetmap.org/way/446646206
- Fame: 2139393 English Wikipedia page views in 2025, 140 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/burj_khalifa.mjs` (Dec 2026). Burj Khalifa, Dubai (2010, Adrian Smith / SOM): 828 m. A Y-shaped plan (three wings around a hexagonal core, the desert flower Hymenocallis), each wing stepping back in turn so the setbacks spiral upwards clockwise; above the wings a cluster of shrinking lobes, then the 200 m steel spire. Silver-blue reflective glass with bright vertical stainless fins; the 15 m podium with its three long arms. Setback heights and radii from the OSM building:parts (way 446646206 and its 37 parts); the wings point to compass 66 / 186 / 306 (bearing 6: model directions 60 / 180 / 300 clockwise from model north).

- Triangles near / mid / far: 3439 / 1676 / 592; collision 191; asset 76.4 KB.
- LOD switch distances: 80 / 220 / 600 m.
- Uses `posPerM` (see engineering/landmarks.md, "The Asian set").
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `dubai_burj`, fit IoU 0.62, outline distance 5.18 m, ares worst RSP 21.8 ms at the four landmark cameras (30 fps).
- Full height since Dec 2026: lmplace.js gives a model `LM_ROOM` = 32500 units of vertical room (was 25500, which left it at 79 % in the 800 m place). See engineering/landmarks.md, "800 m+ rectangles".
- World suite, Dec 2 2026 (`dubai_burj`, 800 m):
  - The whole 828 m tower is in: top 31032 units at 37.5 units/m, nothing clamped (`yClamped` 0).
  - Generation took 244 s.
  - ares at the four views: 29.9-30.0 fps, worst RSP 20.4 ms.
  - The overview stays hazy: the fog is complete at ~16800 units, closer than the tower is tall.
