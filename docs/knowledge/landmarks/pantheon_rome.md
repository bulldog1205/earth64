# Pantheon

Tier 2 · church · Rome, IT (Europe) · local name: Pantheon (it), Pantheum (la)

## Location and orientation

- Centre: 41.89861, 12.47687 (OSM outline centre is 7 m away)
- Main axis bearing: 176.1° (osm relation/3374342 min-area rectangle)
- OSM outline, minimum-area rectangle: 82.4 m x 58.1 m, long side at 176.1°
- Main facade faces: 355°
- Wikidata: [Q99309](https://www.wikidata.org/wiki/Q99309) · Wikipedia: https://en.wikipedia.org/wiki/Pantheon%2C_Rome · Commons: https://commons.wikimedia.org/wiki/Category:Pantheon_%28Rome%29
- OSM: [relation 3374342](https://www.openstreetmap.org/relation/3374342) (outline)

## Dimensions

- Height: 43.3 m · footprint: 58 x 84 m
- portico column: 11.8 m
- portico pediment top: 25 m
- rotunda cornice: 30 m
- dome top: 43.3 m
- dome diameter: 43.3 m
- oculus diameter: 8.2 m
- portico columns: 16 m
- front columns: 8 m
- portico width: 34 m
- portico depth: 15.5 m
- Wikidata says: height [43.3], width [54.5], length [35.0] (m)

## Materials and colours

- brick-faced concrete rotunda
- granite columns
- lead-covered dome (stepped rings)
- rotunda brick: `#b49a7f`
- stucco: `#c9b89e`
- granite grey: `#8c8984`
- granite pink: `#a98a80`
- dome lead: `#8a9095`
- pediment: `#c8bba3`

## Defining features (most recognisable first)

1. huge low cylindrical rotunda with a shallow stepped dome (lead, stepped rings at the bottom)
2. deep rectangular portico of 16 monolithic granite columns (8 across the front) under a triangular pediment
3. inscription M·AGRIPPA·L·F·COS·TERTIVM·FECIT on the frieze
4. intermediate block linking portico and rotunda (a taller gable visible behind the pediment)
5. open oculus at the top of the dome (8.2 m)
6. faces the Piazza della Rotonda with an obelisk fountain

- From far away: Flat grey dome barely rising above the Roman rooftops.
- At street level: Giant columns and pediment filling the end of the piazza, bronze doors.

## Surroundings

- Piazza della Rotonda (N) with an obelisk fountain
- narrow streets on the other sides

## How OSM maps it

- relation 3374342: building=temple, amenity=place_of_worship, religion=christian, tourism=attraction, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 35 (13 with height, max 43.0 m)
- Notes: Tagged with the wikidata id: relation 3374342 (building=temple). 35 building:part ways within 250 m (13 with height).

## Reference views

- From the piazza fountain looking S: portico and the dome's edge.
- Interior: coffered dome and the oculus beam.
- Photos: https://commons.wikimedia.org/wiki/Category:Pantheon_%28Rome%29

## SM64 modelling notes

- Budget: near ~3500 tris, far ~200 tris
- Near LOD: rotunda 32-segment cylinder, stepped dome rings + cap with oculus hole, 16 columns (8-sided), pediment, optional coffered interior
- Far LOD: cylinder + dome + portico box
- Geometry vs texture: All volumes geometry; inscription and coffering textures.
- Textures:
  - `pantheon_brick` 64x64: weathered brick/stucco
  - `pantheon_inscription` 64x32: frieze lettering
  - `coffers` 32x32: interior coffers
- Scale and gameplay: Fits 1:1. A walkable interior with the oculus as the exit/star spot would be iconic.

## Uncertain

- front_deg approx (portico faces nearly due north).

## Model notes

`tools/landmarks/models/pantheon_rome.mjs` -> `web/assets/landmarks/pantheon_rome.e64lm` (37 KB): near 1346 / mid 890 / far 457 triangles, 342 collision triangles.

- Modelled: the brick rotunda (58 m) with its cornice bands and stepped rings, the shallow lead dome with the open oculus, the intermediate block, the portico of sixteen grey and pink granite columns (eight in front) on its podium, the entablature with the M AGRIPPA inscription, the pediment and roof, the back annex.
- Simplified / left out: Corinthian capitals as blocks; the second pediment on the intermediate block is left out.
- Frame and fit: the portico at +z facing north (compass 355 deg), bearing 175, the rotunda's centre at z -6; footprint = OSM relation 3374342.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/Pantheon%2C_Rome
- https://www.wikidata.org/wiki/Q99309
- https://www.openstreetmap.org/relation/3374342
- Fame: 1200185 English Wikipedia page views in 2025, 81 Wikipedia language editions
