# Florence Cathedral (Il Duomo)

Tier 1 · church · Florence, IT (Europe) · local name: Cattedrale di Santa Maria del Fiore (it)

## Location and orientation

- Centre: 43.7731, 11.256 (OSM outline centre is 52 m away)
- Main axis bearing: 91.4° (osm way/43768260 min-area rectangle)
- OSM outline, minimum-area rectangle: 155.6 m x 96.4 m, long side at 91.4°
- Main facade faces: 285°
- Wikidata: [Q191739](https://www.wikidata.org/wiki/Q191739) · Wikipedia: https://en.wikipedia.org/wiki/Florence_Cathedral · Commons: https://commons.wikimedia.org/wiki/Category:Santa_Maria_del_Fiore_%28Florence%29
- OSM: [way 43768260](https://www.openstreetmap.org/way/43768260) (outline)

## Dimensions

- Height: 114.5 m · footprint: 90 x 153 m
- dome lantern top: 114.5 m
- dome base drum top: 55 m
- nave roof: 42 m
- campanile: 84.7 m
- facade top: 45 m
- dome outer diameter: 45.5 m
- dome ribs: 8 m
- campanile side: 14.45 m
- baptistery diameter: 25.6 m
- Wikidata says: height [114.5], width [90.0], length [153.0] (m)

## Materials and colours

- white Carrara, green Prato and red Maremma marble cladding
- red terracotta roof tiles
- brick dome
- marble white: `#ece7db`
- marble green: `#3f5f4b`
- marble pink: `#c88f86`
- dome tiles: `#b4553b`
- dome ribs: `#ece7db`
- lantern: `#ece7db`

## Defining features (most recognisable first)

1. huge octagonal red-tiled dome (Brunelleschi) with 8 white marble ribs and a white marble lantern on top
2. tall octagonal drum with a round oculus window on each face
3. whole exterior clad in geometric panels of white, green and pink marble
4. free-standing square campanile (Giotto, 84.7 m) beside the facade, same polychrome marble
5. ornate neo-Gothic facade with three portals, rose window and pinnacles
6. three half-domed apses (tribunes) with small domes around the base of the big dome
7. octagonal Baptistery in front of the facade (green/white marble, pyramidal roof)

- From far away: The red dome with white ribs towers over a sea of terracotta roofs, with the slim square campanile next to it.
- At street level: Dazzling striped marble walls, the campanile corner and the Baptistery doors.

## Surroundings

- Piazza del Duomo / Piazza San Giovanni: narrow pedestrian squares around
- Baptistery 40 m west of the facade
- dense medieval blocks with terracotta roofs

## How OSM maps it

- way 43768260: building=cathedral, amenity=place_of_worship, religion=christian, tourism=attraction, height=25, building:levels=6, roof:shape=flat, roof:colour=#a0744e
- building:part ways within 250 m of the Wikidata point: 17 (15 with height, max 114.5 m), colours #000000
- Notes: Tagged with the wikidata id: way 43768260 (building=cathedral, height=25, roof:shape=flat). 17 building:part ways within 250 m (15 with height).

## Reference views

- From Piazzale Michelangelo: dome over the roofs.
- From the Baptistery looking E: facade and campanile.
- From the campanile top: dome close up.
- Photos: https://commons.wikimedia.org/wiki/Category:Santa_Maria_del_Fiore_%28Florence%29

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: octagonal dome with 8 ribs (pointed profile, 8 segments per side), drum with oculi, lantern, apses with half-domes, nave and campanile with stage openings; baptistery separate (~600 tris)
- Far LOD: dome + drum + nave + campanile prism
- Geometry vs texture: Dome profile, ribs, drum, apses, campanile geometry; marble panelling purely texture (it is flat).
- Textures:
  - `duomo_marble_panels` 64x64: white/green/pink geometric panelling
  - `terracotta_tiles` 32x32: red roof tile courses
  - `duomo_facade` 64x64: neo-gothic facade detail
  - `campanile_stage` 32x64: campanile window stage
- Scale and gameplay: Fits 1:1. The dome climb between the shells (463 steps) and the lantern terrace are a natural course; the campanile is a separate climbable tower.

## Uncertain

- axis/front approximated (facade faces roughly west).
- curated axis 105 deg differs by 14 deg from the OSM outline's 91.4 deg; the OSM value is used

## Model notes

`tools/landmarks/models/florence_cathedral.mjs` -> `web/assets/landmarks/florence_cathedral.e64lm` (61 KB): near 2271 / mid 1551 / far 675 triangles, 245 collision triangles.

- Modelled: Brunelleschi's octagonal dome (eight faceted tiled faces on a pointed-fifth profile, eight white ribs), the lantern with buttress volutes, ball and cross (114.5 m), the drum with oculi, the three tribunes with half-pyramid roofs and lanterns, the four small exedras, the polychrome nave and clerestory, the neo-Gothic facade with portal, rose and gable, Giotto's campanile (five storeys, corner buttresses, cornice and terrace, a star spot) and the octagonal Baptistery with its scarsella.
- Simplified / left out: one polychrome pattern for all walls; the tribunes' chapels merged into a half-octagon.
- Frame and fit: x along the nave (east), the dome's centre at the origin (77 m east of the research point), bearing 1.4; footprint = OSM way 43768260; the campanile and the Baptistery are in SPEC.osm and replaced too.
- Measured: fit IoU 0.61 vs the scene's OSM buildings, outline distance 7.55 m, 12 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.1 (25.7), close 30.0 (13.4), mid 30.0 (17.5), overview 29.9 (17.0); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 264/264, kicks 6/6, swim_ok 0/0 (world suite place `florence_duomo`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Florence_Cathedral
- https://www.wikidata.org/wiki/Q191739
- https://www.openstreetmap.org/way/43768260
- Fame: 388419 English Wikipedia page views in 2025, 71 Wikipedia language editions
