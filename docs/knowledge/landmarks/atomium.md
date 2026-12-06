# Atomium

Tier 2 · monument · Brussels, BE (Europe) · local name: Atomium (fr), Atomium (nl)

## Location and orientation

- Centre: 50.89495, 4.34151 (OSM outline centre is 4 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 100.0 m x 95.8 m, long side at 82.7°
- Main facade faces: n/a
- Wikidata: [Q180901](https://www.wikidata.org/wiki/Q180901) · Wikipedia: https://en.wikipedia.org/wiki/Atomium · Commons: https://commons.wikimedia.org/wiki/Category:Atomium
- OSM: [relation 19189218](https://www.openstreetmap.org/relation/19189218) (outline)

## Dimensions

- Height: 102 m · footprint: 60 x 60 m
- top sphere centre: 93 m
- centre sphere: 51 m
- bottom sphere centre: 9 m
- spheres: 9 m
- sphere diameter: 18 m
- tube diameter: 3 m
- tube length: [18, 23]
- support bipods: 3 m
- Wikidata says: height [102.0] (m)

## Materials and colours

- stainless steel cladding (triangular panels)
- steel: `#c9ced2`
- steel dark: `#7c858c`
- window band: `#2b3136`
- lights: `#f5f2dc`

## Defining features (most recognisable first)

1. nine shiny stainless-steel spheres (18 m) arranged as an iron crystal unit cell (body-centred cube) standing on one corner
2. one vertical body diagonal: bottom sphere, centre sphere, top sphere in a line
3. tubes (3 m) connecting the spheres along the cube edges and diagonals
4. three bipod legs under the lower spheres
5. sphere surfaces made of triangular steel panels with small portholes

- From far away: A giant molecule: silver balls joined by rods, cube on a corner.
- At street level: Spheres hanging overhead on tubes, escalator tubes inside.

## Surroundings

- Heysel park, Boulevard du Centenaire lawn axis
- Mini-Europe and King Baudouin Stadium nearby

## How OSM maps it

- relation 19189218: building=yes, tourism=attraction, height=102, type=multipolygon, layer=2
- building:part ways within 250 m of the Wikidata point: 476 (476 with height, max 110.0 m), colours #C0c0c0, #f9f6f5, #fbf8f7

## Reference views

- From the boulevard axis looking at the cube corner.
- Photos: https://commons.wikimedia.org/wiki/Category:Atomium

## SM64 modelling notes

- Budget: near ~3000 tris, far ~250 tris
- Near LOD: 9 spheres (16x12 each), 20 tubes (8-sided), 3 bipods
- Far LOD: 9 spheres 8x6 + lines
- Geometry vs texture: All geometry; panels texture with a shiny vertex colour gradient.
- Textures:
  - `atomium_panels` 64x64: triangular stainless panels, env-map look
- Scale and gameplay: Fits 1:1; the tubes are walkable ramps between spheres (a great tightrope course).

## Uncertain

- Exact orientation of the cube about the vertical axis not set.

## Model notes

`tools/landmarks/models/atomium.mjs` -> `web/assets/landmarks/atomium.e64lm` (49 KB): near 1930 / mid 1130 / far 540 triangles, 214 collision triangles.

- Modelled: nine 18 m stainless spheres (panelled texture) on the corners and the centre of a cube standing on its corner (top sphere centre 93 m, centre 51 m, bottom 9 m), the twelve edge tubes and the eight tubes to the centre (3 m), the window band of the top sphere, the three bipods under the lower spheres, the central support and the entrance pavilion.
- Simplified / left out: tubes are square beams; the escalators inside are not modelled.
- Frame and fit: the vertical body diagonal on the y axis, bearing 0; open: true (the OSM relation is the site).
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/Atomium
- https://www.wikidata.org/wiki/Q180901
- https://www.openstreetmap.org/relation/19189218
- Fame: 148587 English Wikipedia page views in 2025, 53 Wikipedia language editions
