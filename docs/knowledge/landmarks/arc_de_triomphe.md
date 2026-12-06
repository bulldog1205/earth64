# Arc de Triomphe

Tier 1 · monument · Paris, FR (Europe) · local name: Arc de triomphe de l'Étoile (fr)

## Location and orientation

- Centre: 48.87378, 2.29504 (OSM outline centre is 4 m away)
- Main axis bearing: 25.2° (osm way/226413508 min-area rectangle)
- OSM outline, minimum-area rectangle: 50.1 m x 28.1 m, long side at 25.2°
- Main facade faces: 116°
- Wikidata: [Q64436](https://www.wikidata.org/wiki/Q64436) · Wikipedia: https://en.wikipedia.org/wiki/Arc_de_Triomphe · Commons: https://commons.wikimedia.org/wiki/Category:Arc_de_Triomphe_de_l%27%C3%89toile
- OSM: [way 226413508](https://www.openstreetmap.org/way/226413508) (outline)

## Dimensions

- Height: 50 m · footprint: 22 x 45 m
- main arch crown: 29.19 m
- side arch crown: 18.68 m
- attic base: 37 m
- cornice: 43 m
- main arch width: 14.62 m
- side arch width: 8.44 m
- width facade: 44.82 m
- depth: 22.21 m
- Wikidata says: height [49.54], width [22.21], length [44.82] (m)

## Materials and colours

- Château-Landon limestone
- bronze shields
- granite paving
- stone: `#d9ccb0`
- stone shadow: `#a89c84`
- attic relief: `#cbbd9f`
- roof flag: `#0055a4`
- paving: `#8f8a80`

## Defining features (most recognisable first)

1. massive rectangular block 45 x 22 x 50 m with ONE tall round arch through the long faces
2. smaller round arches through the short (side) faces at 18.7 m
3. four colossal sculpture groups on the pillar fronts of the main faces (La Marseillaise on the right side facing the Champs-Elysees)
4. heavy cornice and an attic storey with a row of 30 round shields carrying battle names
5. relief panels above the sculpture groups and a frieze below the cornice
6. flat roof with a balustrade (visitor terrace)
7. Tomb of the Unknown Soldier with the eternal flame under the main arch
8. a huge tricolour flag sometimes hung inside the main arch on national days

- From far away: A pale, chunky cube with one tall arch, centred at the end of a long straight avenue, alone in a huge round plaza.
- At street level: Massive pale stone, the sculpture groups at eye level on 6 m pedestals, the coffered vault of the arch overhead.

## Surroundings

- Place Charles de Gaulle (Etoile): a ~240 m diameter cobbled roundabout with 12 radiating avenues
- Champs-Elysees running ESE (bearing ~116)
- Avenue de la Grande Armee running WNW toward La Defense

## How OSM maps it

- way 226413508: building=triumphal_arch, historic=monument, tourism=attraction, height=50, building:levels=13, roof:shape=many
- building:part ways within 250 m of the Wikidata point: 28 (25 with height, max 50.0 m)
- Notes: Tagged with the wikidata id: way 226413508 (building=triumphal_arch, historic=monument, height=50, roof:shape=many). 28 building:part ways within 250 m (25 with height). Mapped as building=triumphal_arch with roof:shape=many, height 50, plus parts for the arches; generic extrusion leaves the arches closed or wrong.

## Reference views

- From the middle of the Champs-Elysees looking WNW: arch head-on at the top of the avenue.
- From the roundabout at an angle: shows both the main arch and the side arch.
- Under the arch: coffered ceiling with rosettes, names engraved on the inner walls.
- Photos: https://commons.wikimedia.org/wiki/Category:Arc_de_Triomphe_de_l%27%C3%89toile

## SM64 modelling notes

- Budget: near ~3000 tris, far ~250 tris
- Near LOD: block with real arch openings (16-segment semicircles), cornice and attic as stepped boxes, sculpture groups as low-poly reliefs (~150 tris each) or textured slabs
- Far LOD: box with the main arch cut through (8 segments), single stone texture
- Geometry vs texture: Arch openings, cornice, attic step and pedestals are geometry; sculpture, shields, frieze and coffers are textures.
- Textures:
  - `arc_stone` 64x64: dressed limestone courses
  - `arc_relief` 64x64: sculpture group relief, shaded
  - `arc_attic_shields` 64x32: row of round shields with frieze
  - `arc_coffers` 32x32: vault coffer with rosette
- Scale and gameplay: Fits 1:1 (50 m). Flat roof terrace is a nice walkable star spot; the roundabout should be a big open plaza.

## Model notes

`tools/landmarks/models/arc_de_triomphe.mjs` -> `web/assets/landmarks/arc_de_triomphe.e64lm` (72 KB): near 3798 / mid 1348 / far 272 triangles, 124 collision triangles.

- Modelled: the 44.8 x 22.2 x 49.5 m block with the 14.6 m main arch (crown 29.2 m) and the 8.4 m side arches (crown 18.7 m) as real openings, the coffered crossing vaults, the passages' walls with engraved names, impost bands and archivolts, the winged Fames in the main spandrels (wallPoly), relief panels above the groups and over the side arches, the four sculpture groups as cut-out high reliefs on pedestals with free-standing figures and the genius's wings, the frieze, the projecting cornice, the attic with 30 shields, the roof terrace with its parapet (walkable, a star spot), the Tomb of the Unknown Soldier with the eternal flame, the granite platform filling the OSM outline.
- Simplified / left out: sculpture as painted relief + primitive figures; no flag; the platform's steps are a 0.2 m edge.
- Frame and fit: x along the facade (compass 26 deg), +z the Champs-Elysees front (116 deg), bearing -64; footprint = OSM way 226413508 (50 x 28 m incl. the pedestals and base).
- Measured: fit IoU 0.99 vs the scene's OSM buildings, outline distance 0.14 m, 15 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 29.9 (24.4), close 30.0 (18.9), mid 30.0 (24.2), overview 30.1 (22.3); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 199/199, kicks 5/6, swim_ok 0/0 (world suite place `paris_arc`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Arc_de_Triomphe
- https://www.wikidata.org/wiki/Q64436
- https://www.paris-arc-de-triomphe.fr/en
- https://www.openstreetmap.org/way/226413508
- Fame: 691119 English Wikipedia page views in 2025, 86 Wikipedia language editions
