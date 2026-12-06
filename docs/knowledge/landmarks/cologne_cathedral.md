# Cologne Cathedral

Tier 1 · church · Cologne, DE (Europe) · local name: Kölner Dom (de)

## Location and orientation

- Centre: 50.9413, 6.9581 (OSM outline centre is 10 m away)
- Main axis bearing: 88.2° (osm way/4532022 min-area rectangle)
- OSM outline, minimum-area rectangle: 145.1 m x 85.8 m, long side at 88.2°
- Main facade faces: 260°
- Wikidata: [Q4176](https://www.wikidata.org/wiki/Q4176) · Wikipedia: https://en.wikipedia.org/wiki/Cologne_Cathedral · Commons: https://commons.wikimedia.org/wiki/Category:Cologne_Cathedral
- OSM: [way 4532022](https://www.openstreetmap.org/way/4532022) (outline)

## Dimensions

- Height: 157.2 m · footprint: 86.5 x 144.5 m
- west spires: 157.2 m
- nave roof ridge: 61 m
- crossing spire: 109 m
- nave vault: 43.35 m
- west facade width: 61.5 m
- tower base side: 30 m
- Wikidata says: height [157.0], width [86.25], length [144.5] (m)

## Materials and colours

- Drachenfels trachyte and sandstone, blackened by pollution
- lead roof
- stone black: `#4f4b46`
- stone grey: `#7c776e`
- stone clean: `#a39b8b`
- roof lead: `#5b636a`
- plaza: `#b7b2a7`

## Defining features (most recognisable first)

1. twin openwork stone spires 157 m on a huge west front, almost black with grime
2. spires are tapering octagonal tracery with crockets and a big finial
3. twin square towers below the spires covered in vertical gothic tracery, pinnacles and gables
4. long high nave and choir with a forest of flying buttresses and pinnacles
5. slender crossing spire (dachreiter) on the roof
6. enormous height-to-width ratio: everything vertical

- From far away: Two giant dark needles side by side next to the Rhine bridge and main station.
- At street level: Soaring dark lace stone wall with three portals and steps from the Domplatte.

## Surroundings

- Domplatte (raised plaza) to the west and south
- Cologne Hauptbahnhof directly north
- Hohenzollern rail bridge and the Rhine to the east

## How OSM maps it

- way 4532022: building=cathedral, amenity=place_of_worship, religion=christian, tourism=attraction, height=157.38, building:colour=#726555, building:material=stone, layer=1
- building:part ways within 250 m of the Wikidata point: 124 (121 with height, max 157.38 m), colours #eaedf4

## Reference views

- From the Deutz bank across the Rhine with the Hohenzollern Bridge.
- From the Domplatte looking E up the west front.
- Photos: https://commons.wikimedia.org/wiki/Category:Cologne_Cathedral

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: twin towers with tracery fins and octagonal openwork spires (alpha), nave/choir with buttress fins, crossing spire
- Far LOD: two tall tapering prisms + nave
- Geometry vs texture: Massing, buttresses, spire silhouettes geometry; tracery textures (alpha on spires).
- Textures:
  - `koeln_tracery` 64x64: dark gothic tracery panel
  - `koeln_spire_openwork` 32x64: openwork spire tracery, alpha
  - `roof_lead` 32x32: lead
- Scale and gameplay: Fits 1:1 (157 m). The dark stone colour is essential; do not render it beige.

## Uncertain

- Axis approx (west front faces W).

## Model notes

`tools/landmarks/models/cologne_cathedral.mjs` -> `web/assets/landmarks/cologne_cathedral.e64lm` (106 KB): near 4284 / mid 2358 / far 758 triangles, 312 collision triangles.

- Modelled: the twin west towers (square to 71 m with lace skin, corner buttresses and pinnacles), the octagonal belfries ringed by eight pinnacle shafts to 110 m, the openwork tracery spires (cut-out) with ribs, galleries and the cross-flower finials at 157 m, the west front with the portals and the great window, the five-aisled nave with lean-to aisle roofs, the clerestory, the transept with its fronts, the chevet with the chapel ring, ~30 flying buttresses with pinnacles, the gilded crossing spire (105 m).
- Simplified / left out: aisle roofs as lean-tos; one window type; the blackened stone is a single tone with grain.
- Frame and fit: x along the nave (east), the west front at -x, bearing -1.8; footprint = OSM way 4532022 (250 points).
- Measured: fit IoU 0.97 vs the scene's OSM buildings, outline distance 0.34 m, 70 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 29.9 (32.5), close 30.1 (24.6), mid 30.1 (32.9), overview 30.0 (23.7); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 225/225, kicks 6/6, swim_ok 1/1 (world suite place `cologne_dom`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Cologne_Cathedral
- https://www.wikidata.org/wiki/Q4176
- https://www.openstreetmap.org/way/4532022
- Fame: 1068157 English Wikipedia page views in 2025, 86 Wikipedia language editions
