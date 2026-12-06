# Stonehenge

Tier 1 · monument · Amesbury, Wiltshire, GB (Europe) · local name: Stonehenge (en)

## Location and orientation

- Centre: 51.17886, -1.82619 (OSM outline centre is 3 m away)
- Main axis bearing: 50° (curated)
- OSM outline, minimum-area rectangle: 130.4 m x 123.7 m, long side at 15.2°
- Main facade faces: 50°
- Wikidata: [Q39671](https://www.wikidata.org/wiki/Q39671) · Wikipedia: https://en.wikipedia.org/wiki/Stonehenge · Commons: https://commons.wikimedia.org/wiki/Category:Stonehenge
- OSM: [way 37118074](https://www.openstreetmap.org/way/37118074) (area)

## Dimensions

- Height: 7.3 m · footprint: 33 x 33 m
- sarsen upright: 4.1 m
- sarsen lintel top: 4.9 m
- great trilithon top: 7.3 m
- bluestones: 2 m
- heel stone: 4.7 m
- sarsen circle diameter: 33 m
- sarsen uprights original: 30 m
- standing sarsens today: 17 m
- lintels in place: 6 m
- trilithons: 5 m
- henge ditch diameter: 110 m
- upright width: 2.1 m
- upright thickness: 1.1 m

## Materials and colours

- sarsen sandstone
- bluestones (dolerite, rhyolite)
- sarsen: `#8f8c7f`
- sarsen lichen: `#a7a68a`
- sarsen dark: `#5f5d54`
- bluestone: `#6a6f72`
- grass: `#7a9a50`
- chalk path: `#d9d6c8`

## Defining features (most recognisable first)

1. outer circle of rectangular grey sarsen uprights (33 m diameter) capped by horizontal lintels; partly ruined: some fallen, gaps on the SW
2. inner horseshoe of five huge trilithons (two uprights + lintel), rising toward the open NE; the tallest 7.3 m
3. smaller bluestones in a circle and a horseshoe inside
4. fallen stones lying in the grass
5. horseshoe opens NE along the midsummer-sunrise axis (~50 deg) toward the Heel Stone ~80 m away
6. circular earthwork ditch and bank (110 m) and the Avenue

- From far away: A small ring of grey blocks with horizontal caps, alone in an open grassy plain.
- At street level: Massive rough stones 2 m wide, lintels overhead, the gaps of the ruined circle.

## Surroundings

- open chalk grassland (Salisbury Plain) in every direction
- visitor rope path circling at ~20-30 m
- A344 removed; A303 road 200 m south

## How OSM maps it

- way 37118074: historic=archaeological_site, religion=iron_age_druidic, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Tagged with the wikidata id: way 37118074 (historic=archaeological_site). 0 building:part ways within 250 m (0 with height).

## Reference views

- From the visitor path SW of the stones looking NE toward sunrise.
- Aerial: ring, horseshoe and the henge ditch.
- Photos: https://commons.wikimedia.org/wiki/Category:Stonehenge

## SM64 modelling notes

- Budget: near ~2500 tris, far ~200 tris
- Near LOD: each stone a slightly irregular box (12-20 tris) with chamfers, ~80 stones in their surveyed positions including fallen ones
- Far LOD: fewer boxes for sarsens only
- Geometry vs texture: All stones geometry (they are the whole look); one rock texture with vertex colour variation.
- Textures:
  - `sarsen` 64x64: grey weathered sandstone with lichen patches
- Scale and gameplay: Fits 1:1 easily; stones are climbable platforms (lintels at 4.9 m are double-jump/wall-kick height). Place by surveyed plan; the current ruined state matters for recognisability.

## Model notes

`tools/landmarks/models/stonehenge.mjs` -> `web/assets/landmarks/stonehenge.e64lm` (50 KB): near 1510 / mid 860 / far 356 triangles, 654 collision triangles.

- Modelled: the sarsen circle (30 positions, 17 standing, curved lintels on the north-east arc and on 21-22, fallen stones), the five trilithons of the horseshoe opening on the solstice axis (the Great Trilithon with one upright standing), the bluestone circle and horseshoe, the Altar Stone, the Heel and Slaughter Stones, the henge bank with its entrance, the visitors' chalk path; lintels are walkable.
- Simplified / left out: stone shapes are jittered prisms, not surveyed stones.
- Frame and fit: +x along the midsummer sunrise axis (compass 50 deg), bearing -40, open: true (no OSM building to replace).
- Measured: fit IoU 0.00 vs the scene's OSM buildings, outline distance - m, 0 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.0 (22.0), close 29.9 (16.3), mid 30.1 (20.7), overview 30.0 (11.6); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 2/2, border_ok 12/12, kicks 2/2, swim_ok 0/0 (world suite place `stonehenge`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Stonehenge
- https://www.wikidata.org/wiki/Q39671
- https://www.openstreetmap.org/way/37118074
- Fame: 1275465 English Wikipedia page views in 2025, 136 Wikipedia language editions
