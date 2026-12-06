# Great Wall of China at Badaling

Tier 1 · fortress · Yanqing, Beijing, CN (Asia) · local name: 八达岭长城 (zh)

## Location and orientation

- Centre: 40.35428, 116.00649
- Main axis bearing: none (symmetric or unknown)
- Main facade faces: n/a
- Wikidata: [Q798826](https://www.wikidata.org/wiki/Q798826) · Wikipedia: https://en.wikipedia.org/wiki/Badaling · Commons: https://commons.wikimedia.org/wiki/Category:Badaling
- OSM: [node 11607156872](https://www.openstreetmap.org/node/11607156872) (node)

## Dimensions

- Height: 7.8 m · footprint: 6.5 x 3740 m · **does not fit 1:1** (see SM64 notes)
- wall avg: 7.8 m
- battlement top above walkway: 1.7 m
- watchtower: 12 m
- walkway width: 5.8 m
- base width: 6.5 m
- top width: 5.8 m
- restored length m: 3740 m
- watchtower plan: [10, 13]
- crenel spacing: 2 m

## Materials and colours

- granite block lower courses
- grey fired brick upper wall, parapets and towers
- brick paving / steps on walkway
- brick: `#8b857a`
- granite: `#9a9488`
- mortar: `#bfb8aa`
- walkway: `#7d776c`
- hills summer: `#4c6b36`
- hills autumn: `#9a6a34`

## Defining features (most recognisable first)

1. wall snaking along ridge crests, climbing and dropping steeply with stepped walkway
2. outer (north) parapet crenellated: merlons ~1.7 m with square loopholes; inner parapet low and plain
3. two-storey square brick watchtowers every 300-500 m on high points, arched windows (3 per side), flat roof with crenellations
4. walkway 5-6 m wide paved in brick, ramps and stairs following the slope
5. battered (sloping) outer faces, granite base courses
6. drain spouts on the inner side

- From far away: Thin grey ribbon on mountain crests with square tower bumps at every summit.
- At street level: On the wall: brick walkway between a crenellated parapet and a low wall, steep stairs up to the next tower.

## Surroundings

- forested Yanshan mountains on both sides
- Juyong pass valley and the Badaling Pass gatehouse (Juyongwai) on the valley floor
- cable car and visitor centre near the pass

## How OSM maps it

- node 11607156872: 
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From the North 8 tower looking back south-west along the wall descending to the pass
- Distant view from a valley showing the wall over three ridges
- Photos: https://commons.wikimedia.org/wiki/Category:Badaling

## SM64 modelling notes

- Budget: near ~3000 tris, far ~300 tris
- Near LOD: wall as a ribbon mesh following a polyline over the terrain, merlons as boxes on the outer edge, towers as boxes with arched-window texture; repeat a 20 m segment module
- Far LOD: single extruded ribbon with tower boxes
- Geometry vs texture: Geometry: wall profile, walkway steps, merlons, towers. Texture: brick/granite, loopholes, arched windows on towers.
- Textures:
  - `wall_brick_grey` 64x64: large grey bricks with pale mortar, weathered
  - `wall_granite` 64x64: rough grey granite blocks for lower courses
  - `merlon_loophole` 32x32: merlon face with square loophole (can be alpha on a strip)
- Scale and gameplay: Real course follows the terrain: the wall must be draped on the DEM ridge line (polyline from OSM barrier=city_wall / historic=citywalls ways) not placed as one rigid model. 7.8 m wall = 780 units; walkway 580 units wide is ideal for running. Steep stairs: make them slopes with step texture for Mario.

## Uncertain

- wall dimensions vary along the section; values are the commonly cited averages for Badaling
- the Wikidata item is the Badaling site, not a single OSM wall way: check barrier=city_wall ways nearby

## Sources

- https://whc.unesco.org/en/list/438/
- https://en.wikipedia.org/wiki/Badaling
- https://www.wikidata.org/wiki/Q798826
- https://www.openstreetmap.org/node/11607156872
- Fame: 47061 English Wikipedia page views in 2025, 35 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/great_wall_badaling.mjs` (Dec 2026). The Great Wall at Badaling (Ming, 1505; restored 1957): the North section from the Badaling pass fortress up the ridge -- a 6.5 m brick-and-granite wall (walkway 5.8 m, its outer parapet crenellated with loopholes, the inner one low) snaking along the crest, climbing and dropping with the terrain, two-storey square watchtowers on the high points (three arched windows a side, a crenellated roof), the pass's gate towers with their tiled pavilion roofs. The wall is draped on the terrain: its course (OSM ways 89351141 north, 52440889 south, 185535001 the pass walls) resampled every 6 m with the ground heights of the place's DEM relative to the North 1 tower (the anchor: the model's level comes from its groundRing). flatten: false keeps the mountain.

- Triangles near / mid / far: 2542 / 1222 / 420; collision 1470; asset 80.0 KB.
- LOD switch distances: 60 / 160 / 360 m.
- Uses `flatten` (see engineering/landmarks.md, "The Asian set").
- Uses `groundRing` (see engineering/landmarks.md, "The Asian set").
- Uses `replaceInSolids` (see engineering/landmarks.md, "The Asian set").
- In game: world place `badaling`, ares worst RSP 26.6 ms at the four landmark cameras (30 fps).
- Draped on the DEM course baked from the badaling place's scene (the heights are data in the model file); outside that rectangle the course would need re-baking.
