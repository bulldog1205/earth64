# Golden Gate Bridge

Tier 1 · bridge · San Francisco, US (North America) · local name: Golden Gate Bridge (en)

## Location and orientation

- Centre: 37.81972, -122.47861 (OSM outline centre is 151 m away)
- south tower: 37.81051, -122.4771
- north tower: 37.8257, -122.47904
- Main axis bearing: 174.7° (osm relation/21407754 min-area rectangle)
- OSM outline, minimum-area rectangle: 1948.7 m x 28.9 m, long side at 174.7°
- Main facade faces: n/a
- Wikidata: [Q44440](https://www.wikidata.org/wiki/Q44440) · Wikipedia: https://en.wikipedia.org/wiki/Golden_Gate_Bridge · Commons: https://commons.wikimedia.org/wiki/Category:Golden_Gate_Bridge
- OSM: [relation 451971](https://www.openstreetmap.org/relation/451971) (area), [relation 21407754](https://www.openstreetmap.org/relation/21407754) (outline); plus 11 road/path ways tagged with the same wikidata id (the deck lanes)

## Dimensions

- Height: 227 m · footprint: 27 x 2737 m · **does not fit 1:1** (see SM64 notes)
- tower above water: 227 m
- deck above water: 67 m
- tower above deck: 152 m
- portal struts above deck: 4 m
- main span: 1280 m
- total length: 2737 m
- side spans: 343 m
- deck width: 27 m
- main cable diameter: 0.92 m
- tower leg base: [10, 16]
- Wikidata says: height [227.38], width [27.43], length [2737.41] (m)

## Materials and colours

- steel, painted International Orange
- concrete approach anchorages
- international orange: `#c0362c`
- orange shadow: `#7a2219`
- road: `#4a4a4a`
- water: `#3e6b85`
- fog: `#e4e6e8`
- marin hills: `#8f9a6a`

## Defining features (most recognisable first)

1. two art-deco towers: twin legs joined by 4 horizontal portal struts above the deck, with recessed stepped vertical ribs and diminishing tiers
2. deep catenary main cables sweeping from tower tops to near deck level mid-span
3. dense vertical suspender cables
4. warren-truss deck stiffening girder underneath the road
5. International Orange colour against blue water and fog
6. art-deco lamp posts along the sidewalks

- From far away: Two tall orange towers with sagging cables spanning a strait, often emerging from fog.
- At street level: Orange tower legs with riveted plates, rows of suspenders, traffic and sidewalk.

## Surroundings

- Golden Gate strait
- Fort Point under the south end
- Marin Headlands to the north
- Presidio to the south

## How OSM maps it

- 11 highway/railway ways carry the wikidata tag (deck lanes; not listed)
- relation 451971: ele=75, type=bridge
- relation 21407754: man_made=bridge, bridge=suspension_bridge, bridge:structure=suspension, tourism=attraction, type=multipolygon, layer=1
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Road ways with bridge=yes and the bridge outline relation (Wikidata OSM relation 451971); towers may be separate man_made=tower ways.

## Reference views

- From Battery Spencer (NE of north end) looking S across the bridge to the city.
- From Fort Point looking up under the deck.
- Side-on from Crissy Field.
- Photos: https://commons.wikimedia.org/wiki/Category:Golden_Gate_Bridge

## SM64 modelling notes

- Budget: near ~5000 tris, far ~400 tris
- Near LOD: towers 2 x 1200 (ribs, struts), deck truss as alpha texture, cables as thin quads, suspenders texture or line quads
- Far LOD: 2 tower prisms + cable strips
- Geometry vs texture: Towers and cables geometry; truss and suspenders alpha texture.
- Textures:
  - `gg_tower_ribs` 32x32: orange riveted panels
  - `gg_truss` 64x64: warren truss alpha
  - `gg_suspenders` 32x32: vertical cable alpha strip
- Scale and gameplay: Length 2.7 km does not fit a 300 m level: show one tower and part of the deck at 1:1, or scale the whole bridge to the level (keep the 1280:227 span/height ratio). Tower top as a summit star.

## Uncertain

- corner coordinates of the towers approximate; axis ~165 deg (roughly NNW-SSE) - use OSM bearing

## Sources

- https://www.goldengate.org/bridge/history-research/statistics-data/
- https://en.wikipedia.org/wiki/Golden_Gate_Bridge
- https://www.wikidata.org/wiki/Q44440
- https://www.openstreetmap.org/way/537838948
- https://www.openstreetmap.org/way/595194543
- https://www.openstreetmap.org/way/1321812310
- Fame: 783964 English Wikipedia page views in 2025, 111 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/golden_gate_bridge.mjs` -> `web/assets/landmarks/golden_gate_bridge.e64lm` (74 KB); triangles near 6236 / mid 3192 / far 620, collision 400.
- Whole 2.1 km bridge (SPEC.bridge, unitsPerM 16): towers with tiers, struts and X-bracing, parabolic main cables, suspender curtains, Warren truss, deck with walkable floors and railing walls, Fort Point arch. Axis from the OSM deck way; origin at the water level (8th percentile of the ground along the axis). Research anchor 332 m away (it is not the mid-span).
- Sheets: out/look/landmarks/golden_gate_bridge_model.png; in game: out/look/landmarks/ingame_sf_golden_gate.jpg (world places sf_golden_gate).
