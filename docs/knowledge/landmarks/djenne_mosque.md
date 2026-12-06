# Great Mosque of Djenné

Tier 2 · mosque · Djenné, ML (Africa) · local name: Grande Mosquée de Djenné (fr)

## Location and orientation

- Centre: 13.90528, -4.55556 (OSM outline centre is 30 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 59.8 m x 58.3 m, long side at 91.0°
- Main facade faces: 90°
- Wikidata: [Q683632](https://www.wikidata.org/wiki/Q683632) · Wikipedia: https://en.wikipedia.org/wiki/Great_Mosque_of_Djenn%C3%A9 · Commons: https://commons.wikimedia.org/wiki/Category:Great_Mosque_of_Djenn%C3%A9
- OSM: [relation 11916275](https://www.openstreetmap.org/relation/11916275) (outline)

## Dimensions

- Height: 16 m · footprint: 75 x 75 m
- platform: 3 m
- walls: 11 m
- towers: 16 m
- platform: [75, 75]
- wall thickness: 0.6 m
- toron spacing: 0.9 m
- Wikidata says: height [16.0], width [75.0], length [75.0] (m)

## Materials and colours

- sun-baked mud brick (ferey) with mud plaster
- rodier palm wood sticks (toron)
- mud: `#b48a5e`
- mud shadow: `#7e5d3c`
- sand square: `#cda979`
- ostrich eggs: `#f0ebe0`

## Defining features (most recognisable first)

1. largest mud-brick building: monumental adobe walls on a raised platform 3 m high
2. qibla (east) facade with three tall square tower minarets, each tapering and topped by a cone pinnacle with an ostrich egg
3. regular pilasters/buttresses with rounded cone tips along all walls
4. hundreds of protruding palm-wood toron sticks in a grid (scaffold for the annual re-plastering)
5. soft, hand-moulded edges everywhere, no sharp corners
6. ramp/stair access to the platform, inner courtyard on the west

- From far away: A rounded sand-coloured castle with three spiky towers and pointed pinnacles.
- At street level: Mud walls with a dense grid of sticks, rounded buttresses and the market square in front.

## Surroundings

- market square on the east side (Monday market)
- mud-brick town around
- river/flood plain during the wet season

## How OSM maps it

- relation 11916275: building=mosque, historic=mosque, amenity=place_of_worship, religion=muslim, tourism=attraction, height=10, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Wikidata OSM relation 11916275. Likely one building outline; generic generator would make a box.

## Reference views

- From the market square facing W: the three towers.
- Corner view showing buttress rhythm and toron grid.
- Photos: https://commons.wikimedia.org/wiki/Category:Great_Mosque_of_Djenn%C3%A9

## SM64 modelling notes

- Budget: near ~4000 tris, far ~300 tris
- Near LOD: buttresses as rounded prisms, cone pinnacles, toron as tiny 2-tri sticks (instanced) or texture
- Far LOD: block + 3 towers + spikes
- Geometry vs texture: Towers, pilasters, pinnacles as geometry; toron sticks as geometry near, texture far.
- Textures:
  - `djenne_mud` 64x64: smooth mud render with hand marks
  - `toron_wall` 32x32: mud wall with stick ends, for far/mid
- Scale and gameplay: Fits 1:1. Toron sticks are perfect climbing pegs (pole-jump gameplay).

## Uncertain

- tower height ~16 m (Wikidata) - some sources say 11 m walls, towers higher

## Sources

- https://en.wikipedia.org/wiki/Great_Mosque_of_Djenn%C3%A9
- https://www.wikidata.org/wiki/Q683632
- https://www.openstreetmap.org/relation/11916275
- Fame: 78190 English Wikipedia page views in 2025, 57 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/djenne_mosque.mjs` -> `web/assets/landmarks/djenne_mosque.e64lm` (22 KB); triangles near 3056 / mid 2476 / far 678, collision 162.
- OSM ring walls on a 3 m platform, buttress pinnacles round all walls, the three east tower minarets with ostrich eggs, toron texture (+ real sticks on the towers, near).
- Sheets: out/look/landmarks/djenne_mosque_model.png; in game: out/look/landmarks/ingame_djenne_mosque.jpg (world places djenne_mosque).
