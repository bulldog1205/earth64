# The Shard

Tier 2 · skyscraper · London, GB (Europe) · local name: The Shard (en)

## Location and orientation

- Centre: 51.5045, -0.0865 (OSM outline centre is 15 m away)
- Main axis bearing: 127.1° (osm way/31110737 min-area rectangle)
- OSM outline, minimum-area rectangle: 86.4 m x 60.9 m, long side at 127.1°
- Main facade faces: n/a
- Wikidata: [Q18536](https://www.wikidata.org/wiki/Q18536) · Wikipedia: https://en.wikipedia.org/wiki/The_Shard · Commons: https://commons.wikimedia.org/wiki/Category:The_Shard
- OSM: [way 31110737](https://www.openstreetmap.org/way/31110737) (outline)

## Dimensions

- Height: 310 m · footprint: 58 x 58 m · **does not fit 1:1** (see SM64 notes)
- roof occupied: 244 m
- top of spire: 309.6 m
- viewing gallery: 244 m
- floors: 95 m
- facets: 8 m
- Wikidata says: height [244.3, 306.0] (m)

## Materials and colours

- extra-white glass panes, roller blinds
- glass: `#b5c6d3`
- glass sky: `#d9e4ec`
- glass shadow: `#6f8293`
- frame: `#9ba4aa`

## Defining features (most recognisable first)

1. slender irregular glass pyramid made of 8 sloping glass shards (facets) that do not meet
2. fractured, open, splintered top where the shards separate (the spire)
3. facets lean inward at different angles, with vertical "fractures" between them
4. very pale, sky-reflecting glass, almost no visible frames

- From far away: A crystalline needle, tallest in London, with a jagged split tip.
- At street level: Leaning glass planes rising from London Bridge station.

## Surroundings

- London Bridge station to the south/east
- Borough Market to the west, Thames to the north

## How OSM maps it

- way 31110737: building=commercial, building:part=no, tourism=attraction, height=310, building:levels=95, building:material=glass
- building:part ways within 250 m of the Wikidata point: 76 (60 with height, max 310.0 m), colours #303030, #8db2b9, #b8a088, #bbaa99, #bbbbbb, #c0c0c0, lightgrey, white
- Notes: Tagged with the wikidata id: way 31110737 (building=commercial, height=310). 76 building:part ways within 250 m (60 with height).

## Reference views

- From the Thames / Tower Bridge looking SW.
- Photos: https://commons.wikimedia.org/wiki/Category:The_Shard

## SM64 modelling notes

- Budget: near ~1500 tris, far ~150 tris
- Near LOD: 8 tapering glass planes with small offsets, open top with protruding slivers
- Far LOD: pyramid with 8 faces
- Geometry vs texture: All geometry is the shards; glass texture with vertical gradient.
- Textures:
  - `shard_glass` 64x64: sky-reflecting glass with faint floor lines
- Scale and gameplay: 310 m: too tall for 1:1 (vertical room ~260 m). Scale to fit keeping the 1:5.3 base:height ratio, or place as a far backdrop.

## Model notes

`tools/landmarks/models/the_shard.mjs` -> `web/assets/landmarks/the_shard.e64lm` (28 KB): near 1220 / mid 908 / far 74 triangles, 20 collision triangles.

- Modelled: eight tilted glass facets on a 54 x 38 m base, each ending at its own height so the crown stays open and splintered (to 309 m), storey mullions in the glass texture, the dark interior seen through the crown, the podium.
- Simplified / left out: the facets are planar quads (the real ones are slightly fritted and stepped); taller than the level's room: modelled at full size and scaled uniformly by applyLandmarks.
- Frame and fit: the tower's centre (OSM way 31110737, recentred 15 m), x along the long side (compass 128 deg), bearing 38.1.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/The_Shard
- https://www.wikidata.org/wiki/Q18536
- https://www.openstreetmap.org/way/31110737
- Fame: 366870 English Wikipedia page views in 2025, 61 Wikipedia language editions
