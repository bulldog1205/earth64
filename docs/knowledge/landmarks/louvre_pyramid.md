# Louvre Pyramid

Tier 2 · museum · Paris, FR (Europe) · local name: Pyramide du Louvre (fr)

## Location and orientation

- Centre: 48.86098, 2.33583 (OSM outline centre is 10 m away)
- Main axis bearing: 20.7° (osm way/375076234 square-ish outline: edge bearing, 90-degree symmetric)
- OSM outline, minimum-area rectangle: 37.1 m x 36.5 m, long side at 110.7°
- Main facade faces: n/a
- Wikidata: [Q13397](https://www.wikidata.org/wiki/Q13397) · Wikipedia: https://en.wikipedia.org/wiki/Louvre_Pyramid · Commons: https://commons.wikimedia.org/wiki/Category:Louvre_Pyramid
- OSM: [way 375076234](https://www.openstreetmap.org/way/375076234) (outline)

## Dimensions

- Height: 21.6 m · footprint: 35.4 x 35.4 m
- small pyramids: 5 m
- base side: 35.42 m
- glass panes: 673 m
- rhombus panes: 603 m
- triangle panes: 70 m
- slope deg: 51.7 m
- Wikidata says: width [35.42], length [35.42] (m)

## Materials and colours

- laminated low-iron glass
- stainless steel and aluminium frame with cable net
- glass: `#a7bfc4`
- glass reflect: `#d5e3ea`
- frame: `#6f7579`
- basin water: `#7c96a0`
- stone court: `#c9c0ae`
- louvre facade: `#d3c7ad`
- louvre roof: `#4f5862`

## Defining features (most recognisable first)

1. square glass pyramid, 35.4 m base, 21.6 m high, slope like Giza (~51.7 deg)
2. fine diamond (rhombus) grid of mullions over all four faces
3. three small glass pyramids (~5 m) beside it and the inverted pyramid underground
4. seven triangular reflecting basins with fountains around it
5. set in the Cour Napoleon, framed by three French Renaissance/Second Empire palace wings with steep grey mansard roofs and pavilion domes
6. equestrian statue of Louis XIV (lead copy) on the axis to the west

- From far away: Little from afar: a bright glass triangle in front of long pale palace wings.
- At street level: Shiny transparent faceted triangle reflecting sky and the palace; water basins around.

## Surroundings

- Cour Napoleon of the Louvre, palace wings ~25 m tall to the N, E, S
- Arc de Triomphe du Carrousel and Tuileries Garden to the west on the historic axis

## How OSM maps it

- way 375076234: building=yes, tourism=attraction, height=21.65, building:levels=4, roof:shape=pyramidal, roof:height=21.65, building:material=glass, layer=1
- building:part ways within 250 m of the Wikidata point: 92 (56 with height, max 17.5 m)
- Notes: Tagged with the wikidata id: way 375076234 (building=yes, height=21.65, roof:shape=pyramidal). 92 building:part ways within 250 m (56 with height).

## Reference views

- From the Cour Napoleon west end looking E: pyramid in front of the Pavillon Sully.
- Night view lit from inside.
- Photos: https://commons.wikimedia.org/wiki/Category:Louvre_Pyramid

## SM64 modelling notes

- Budget: near ~2000 tris, far ~120 tris
- Near LOD: 4 faces split into the rhombus grid as geometry is too much: 4 triangles with a grid texture, mullions as thin raised strips optional; basins as recessed polys; the palace wings come from OSM
- Far LOD: 4 triangles
- Geometry vs texture: Pyramid and basins geometry; the grid is a texture. Optionally env-mapped glass.
- Textures:
  - `louvre_glass_grid` 64x64: rhombus mullion grid on light sky-blue glass, semi-transparent (RGBA16 with alpha)
  - `louvre_basin` 32x32: fountain water
- Scale and gameplay: Fits 1:1. Faces are steep (51.7 deg) - slippery slope; the apex is a fun target. Make the glass semi-transparent with the lobby below suggested by a dark floor.

## Uncertain

- Pane count (673) is the official figure; urban myth says 666.

## Model notes

`tools/landmarks/models/louvre_pyramid.mjs` -> `web/assets/landmarks/louvre_pyramid.e64lm` (5 KB): near 252 / mid 164 / far 30 triangles, 48 collision triangles.

- Modelled: the 35.4 m glass pyramid (21.6 m, rhombus panes in dark frames), the three small pyramids, four triangular basins with their curbs, the granite court plate.
- Simplified / left out: seven basins reduced to four; the court is a 96 m plate.
- Frame and fit: the pyramid's centre (OSM way 375076234, recentred), bearing 20.7.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/Louvre_Pyramid
- https://www.wikidata.org/wiki/Q13397
- https://www.openstreetmap.org/way/375076234
- Fame: 157386 English Wikipedia page views in 2025, 43 Wikipedia language editions
