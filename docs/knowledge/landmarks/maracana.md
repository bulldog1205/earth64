# Maracanã Stadium

Tier 2 · stadium · Rio de Janeiro, BR (South America) · local name: Estádio Jornalista Mário Filho (Maracanã) (pt)

## Location and orientation

- Centre: -22.912167, -43.230164 (OSM outline centre is 10 m away)
- Main axis bearing: 152.8° (osm relation/4587734 min-area rectangle)
- OSM outline, minimum-area rectangle: 480.6 m x 332.2 m, long side at 152.8°
- Main facade faces: n/a
- Wikidata: [Q155174](https://www.wikidata.org/wiki/Q155174) · Wikipedia: https://en.wikipedia.org/wiki/Maracan%C3%A3_Stadium · Commons: https://commons.wikimedia.org/wiki/Category:Est%C3%A1dio_do_Maracan%C3%A3
- OSM: [relation 4587734](https://www.openstreetmap.org/relation/4587734) (outline)

## Dimensions

- Height: 32 m · footprint: 279 x 317 m · **does not fit 1:1** (see SM64 notes)
- roof edge: 32 m
- upper ring top: 28 m
- pitch level: 0 m
- pitch: 105 x 68
- outer ellipse axes: approx. 317 x 279
- roof membrane depth: 68 m
- capacity: 78838 m

## Materials and colours

- reinforced concrete elliptical bowl with exposed radial frames
- white PTFE-coated glass-fibre tensile roof membrane (2013)
- blue/yellow/white seats
- concrete: `#b9b6ad`
- roof membrane: `#f2f1ec`
- seats blue: `#1f5aa6`
- seats yellow: `#f2c218`
- seats white: `#e9e9e4`
- pitch: `#4f8f3a`
- ramps: `#9c9990`

## Defining features (most recognisable first)

1. near-elliptical concrete bowl (the classic 1950 oval) with ~60 exposed radial concrete frames/pillars around the outside
2. white tensile membrane ring roof (2013) covering all seats, leaving a large elliptical opening over the pitch; its inner edge a thin compression ring
3. two big spiral pedestrian ramps on the outer facade (the famous helical ramps) plus straight ramps
4. single continuous lower+upper tier of seats in blue, yellow and white blocks (Brazilian colours mixed)
5. outer facade: open concrete grid of horizontal galleries between the radial frames
6. statue of Bellini (1958 captain) at the main entrance; Rio de Janeiro stadium name lettering
7. no running track: stands close to the pitch

- From far away: A low, wide white-rimmed oval ring sitting on a grey concrete drum; flat, not tall.
- At street level: Rhythmic concrete radial piers with gallery floors between them and curving access ramps; the white roof edge cantilevered high above.

## Surroundings

- Maracanãzinho indoor arena to the west/north-west
- Rio Maracanã river canal and rail line (Supervia, Maracanã station) to the north
- São Cristóvão/Tijuca neighbourhoods; Corcovado and Christ the Redeemer visible to the south
- large paved plazas and parking around the bowl

## How OSM maps it

- relation 4587734: building=stadium, leisure=stadium, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 3 (3 with height, max 19.0 m)
- Notes: Expected: a leisure=stadium area way plus a building=stadium outline of the bowl; the pitch as leisure=pitch inside. The generic generator would extrude a solid 30 m drum. Replace the bowl outline; keep the pitch as ground.

## Reference views

- Aerial looking down: white ring roof with the green pitch in the elliptical hole, Maracanãzinho dome next to it.
- From the plaza by the Bellini statue: concrete radial piers and the spiral ramp.
- Inside from the upper rows: blue/yellow seat blocks sweeping round, roof edge framing the sky.
- Photos: https://commons.wikimedia.org/wiki/Category:Est%C3%A1dio_do_Maracan%C3%A3

## SM64 modelling notes

- Budget: near ~4000 tris, far ~350 tris
- Near LOD: bowl as 48-64 segment ellipse rings (outer facade wall with pier pattern texture, raked seating as 3-4 stepped rings, roof as a sloping ring band); two helical ramps as geometry
- Far LOD: one elliptical drum (24 segments) with a white top band and dark interior opening
- Geometry vs texture: Bowl rings, roof band and ramps are geometry; piers/galleries and seat rows are textures. Roof membrane can be a single ring of quads with vertex-shaded underside.
- Textures:
  - `maracana_facade` 64x64: concrete radial pier + gallery slab grid, open (dark) between
  - `maracana_seats` 64x32: seat rows in the club colour with aisle stripes, tiled along each tier
  - `pitch_grass` 64x64: mown stripes in two greens (#4f8f3a / #5c9e44), white lines as separate thin quads
- Scale and gameplay: Fits 1:1 (317 x 279 x 32 m) but fills a 300 m level; for places at its edge draw it as a far LOD. Collision: pitch as floor, seat tiers as steps (Mario can climb the stands), roof as a walkable ring for a star.

## Uncertain

- Pitch axis bearing not verified (roughly NNE-SSW?); take from the OSM pitch outline.
- Outer dimensions are approximate (often quoted ~317 m x ~279 m).

## Sources

- https://en.wikipedia.org/wiki/Maracan%C3%A3_Stadium
- https://www.wikidata.org/wiki/Q155174
- https://www.openstreetmap.org/relation/4587734
- Fame: 276267 English Wikipedia page views in 2025, 89 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/maracana.mjs` -> `web/assets/landmarks/maracana.e64lm` (60 KB); triangles near 3312 / mid 1278 / far 238, collision 350.
- Pillar ring facade, membrane roof ring, seat bowl in three sections, pitch with lines; placed by its anchor on the grandstand ring.
- Sheets: out/look/landmarks/maracana_model.png; in game: out/look/landmarks/ingame_rio_maracana.jpg (world places rio_maracana).
