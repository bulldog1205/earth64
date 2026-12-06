# Tokyo Metropolitan Government Building No. 1

Tier 3 · government · Tokyo (Nishi-Shinjuku), JP (Asia) · local name: 東京都庁第一本庁舎 (ja)

## Location and orientation

- Centre: 35.68951, 139.69171 (OSM outline centre is 2 m away)
- Main axis bearing: 169.3° (osm way/89877471 min-area rectangle)
- OSM outline, minimum-area rectangle: 109.6 m x 46.5 m, long side at 169.3°
- Main facade faces: 90°
- Wikidata: [Q111973](https://www.wikidata.org/wiki/Q111973) · Wikipedia: https://en.wikipedia.org/wiki/Tokyo_Metropolitan_Government_Building · Commons: https://commons.wikimedia.org/wiki/Category:Tokyo_Metropolitan_Government_Buildings_%281991%29
- OSM: [way 89877471](https://www.openstreetmap.org/way/89877471) (outline)

## Dimensions

- Height: 243.4 m · footprint: 50 x 110 m
- split floor 33: 150 m
- top: 243.4 m
- observatories 45f: 202 m
- floors: 48 m
- twin towers above: floor 33
- tower tops: rotated squares (45 deg) on each tower
- citizens plaza colonnade: semi-ellipse ~200 m
- Wikidata says: height [243.3] (m)

## Materials and colours

- two tones of granite (grey and light)
- glass in a fine grid
- granite dark: `#7f817f`
- granite light: `#c6c5bf`
- glass: `#4c5862`
- plaza: `#a8a49c`

## Defining features (most recognisable first)

1. single slab that splits into two towers at floor 33, cathedral-like (Notre-Dame comparison)
2. each tower top turns into a smaller square rotated 45 degrees
3. facade patterned with a dense grid of small windows in two granite tones (circuit-board / kasuri pattern)
4. free observatories at the top of both towers
5. semi-elliptical colonnaded Citizens' Plaza to the east linked to the Assembly building

- From far away: Grey twin-towered gothic cathedral of a skyscraper.
- At street level: Grey granite grid wall rising sheer above the sunken colonnaded plaza.

## Surroundings

- Citizens' Plaza and Metropolitan Assembly building (east)
- Building No. 2 (south-west, stepped)
- Shinjuku Central Park to the west
- Nishi-Shinjuku skyscraper district

## How OSM maps it

- way 89877471: building=public, height=133, building:levels=48, roof:shape=flat, building:colour=#CCCFDB, roof:colour=#CCCFDB, ele=39
- building:part ways within 250 m of the Wikidata point: 23 (23 with height, max 243.0 m)

## Reference views

- From the Citizens' Plaza looking west at the twin tops
- From Shinjuku Central Park (west)
- Photos: https://commons.wikimedia.org/wiki/Category:Tokyo_Metropolitan_Government_Buildings_%281991%29

## SM64 modelling notes

- Budget: near ~2200 tris, far ~250 tris
- Geometry vs texture: Geometry: slab, split, twin towers, rotated caps. Texture: window grid.
- Textures:
  - `tmg_granite_grid` 64x64: two-tone grey granite with small windows grid pattern
- Scale and gameplay: 243 m fits 1:1 (barely within 260 m vertical room on flat ground). ~450 m south of the tokyo_shinjuku test place centre: outside a 300 m box but should appear as a skyline object.

## Uncertain

- footprint dimensions approximate

## Sources

- https://en.wikipedia.org/wiki/Tokyo_Metropolitan_Government_Building
- https://www.wikidata.org/wiki/Q111973
- https://www.openstreetmap.org/way/89877471
- Fame: 52324 English Wikipedia page views in 2025, 30 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/tokyo_metropolitan_govt.mjs` (Dec 2026). Tokyo Metropolitan Government Building No. 1, Shinjuku (1991, Kenzo Tange): 243 m, 48 storeys. One stepped slab that splits at floor 33 (150 m) into twin towers -- the cathedral front -- each tower's top turning into a smaller square rotated 45 degrees (the observatories at 202 m); facades of a dense grid of small windows in two granite tones (a circuit-board / kasuri pattern). Plan from OSM (way 89877471).

- Triangles near / mid / far: 623 / 277 / 158; collision 102; asset 13.2 KB.
- LOD switch distances: 70 / 180 / 400 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
