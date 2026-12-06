# Colosseum

Tier 1 · ruin · Rome, IT (Europe) · local name: Colosseo (it), Amphitheatrum Flavium (la)

## Location and orientation

- Centre: 41.89021, 12.49223 (OSM outline centre is 19 m away)
- Main axis bearing: 82.7° (osm relation/1834818 min-area rectangle)
- OSM outline, minimum-area rectangle: 170.0 m x 147.5 m, long side at 82.7°
- Main facade faces: n/a
- Wikidata: [Q10285](https://www.wikidata.org/wiki/Q10285) · Wikipedia: https://en.wikipedia.org/wiki/Colosseum · Commons: https://commons.wikimedia.org/wiki/Category:Colosseum
- OSM: [relation 1834818](https://www.openstreetmap.org/relation/1834818) (outline)

## Dimensions

- Height: 48 m · footprint: 156 x 189 m
- storey 1 top: 10.5 m
- storey 2 top: 22.4 m
- storey 3 top: 34 m
- attic top: 48 m
- inner ring south side: 37 m
- major axis: 189 m
- minor axis: 156 m
- arena major: 87 m
- arena minor: 55 m
- arches per tier: 80 m
- arch width ground: 4.2 m
- arch height ground: 7.05 m
- velarium corbels: 240 m
- Wikidata says: height [48.0], width [155.0], length [187.0] (m)

## Materials and colours

- travertine (outer ring)
- tuff and brick (inner walls)
- concrete
- travertine: `#d4c6a5`
- travertine weathered: `#b2a284`
- brick: `#a5684b`
- tuff: `#8e7d68`
- arena floor wood: `#8a6a45`
- hypogeum shadow: `#4d4135`
- grass: `#7e9a55`

## Defining features (most recognisable first)

1. huge ELLIPTICAL ring of travertine, 189 x 156 m, 48 m high
2. three storeys of 80 round arches each, framed by engaged half-columns (Tuscan, Ionic, Corinthian from the bottom up)
3. solid fourth storey (attic) with Corinthian pilasters, small square windows in every second bay and stone corbels for the velarium masts
4. BROKEN outline: the full-height outer wall survives only on the north side; on the south the outer ring is gone and the lower, stepped inner ring is exposed, giving the famous sloping torn edge
5. brick buttress wedges (19th c.) at both ends of the surviving outer wall
6. inside: exposed hypogeum maze of brick walls with a partial reconstructed wooden arena floor at the east end, cavea tiers as ruined brick ramps
7. holes everywhere in the stone (removed iron clamps) give a pock-marked texture

- From far away: An oval stone ring, tall and complete on one side, sloping down to a lower inner ring on the other.
- At street level: Rows of tall arches stacked three high with half-columns, the attic wall above; travertine blocks with clamp holes.

## Surroundings

- Piazza del Colosseo paved oval and roads around
- Arch of Constantine 100 m SW
- Via dei Fori Imperiali to the NW
- Colosseo metro station and the Oppian Hill park to the N/NE

## How OSM maps it

- relation 1834818: building=amphitheatre, building:part=no, historic=archaeological_site, tourism=attraction, building:colour=sand, roof:colour=sand, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 10 (0 with height)
- Notes: Tagged with the wikidata id: relation 1834818 (building=amphitheatre, historic=archaeological_site). 10 building:part ways within 250 m (0 with height). OSM has the Colosseum as a ring-shaped relation; the inner ring/arena are not 3D parts.

## Reference views

- From Via dei Fori Imperiali looking SE: the complete north side.
- From the south (Via di San Gregorio) showing the broken profile.
- Inside from the arena floor: hypogeum and tiers.
- Photos: https://commons.wikimedia.org/wiki/Category:Colosseum

## SM64 modelling notes

- Budget: near ~6000 tris, far ~600 tris
- Near LOD: outer wall as 80 bays x 3 tiers with real arch openings on the north half (collapsed section as stepped inner ring), half-columns as 3-sided prisms, attic slab, interior cavea as stepped ramps, hypogeum as grid of low walls
- Far LOD: ellipse ring with arch texture, cut-down south side
- Geometry vs texture: Arch openings must be real (see-through) on the north side near LOD; bays repeat as one textured module; collapsed edge silhouette as geometry.
- Textures:
  - `colosseum_arcade` 64x64: one bay with arch, half-column and weathered travertine (repeat x80)
  - `colosseum_attic` 64x64: attic pilaster bay with window and corbel
  - `roman_brick` 32x32: thin Roman brick
  - `travertine_pocked` 32x32: stone with clamp holes
- Scale and gameplay: Fits 1:1. An amazing SM64 arena: the inner cavea tiers as platforms, hypogeum as an underground maze, the arena floor as a boss stage. Existing generator has a generic amphitheatre form; this replaces it for the real one.

## Uncertain

- Storey heights are approximate splits of the 48 m.

## Model notes

`tools/landmarks/models/colosseum.mjs` -> `web/assets/landmarks/colosseum.e64lm` (100 KB): near 4578 / mid 1425 / far 451 triangles, 893 collision triangles.

- Modelled: the outer wall where it survives (north, 212..392 deg of the ellipse): three storeys of 80 cut-out arches with engaged half-columns, cornices and the solid attic with windows and corbels; the stepped torn ends with the brick buttresses; the second ring all round (seen through the arches, exposed and ruined on the south); vault ceilings between the rings; the cavea as two ruined brick ramps; the podium with its walkway; the arena with the hypogeum maze (texture + low walls) and the reconstructed wooden floor at the east end; gates on the major axis.
- Dec 2026 art review: warmer, brighter travertine (#e8d4aa / #c9ad82; the first greys read dark and flat in game), the arches' rims lighter outside and darker inside, and the second ring behind the intact outer wall darkened by vertex colour (the ambulatory's shade) so the arcades read deep. The 'brown slab tower' in the mid shot was the brick buttress built as five stacked full-height blocks next to a wall stepping down at its torn ends: the outer wall now keeps its full 48 m to the buttresses, which are single sloped wedges (47 m at the wall down to 7 m), as Stern's and Valadier's are.
- Simplified / left out: the OSM outline is ~10 % smaller than the published 189 x 156 m: the outer wall is modelled at 180 x 155 m, the second ring sits on the OSM outline on the south; the cavea is smooth.
- Frame and fit: x along the major axis (compass 83 deg), bearing -7.3, the ellipse's centre at the origin; footprint = relation 1834818.
- Measured: fit IoU 0.99 vs the scene's OSM buildings, outline distance 1.31 m, 45 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.0 (24.9), close 30.0 (28.1), mid 30.0 (32.2), overview 30.0 (25.3); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 100/100, kicks 6/6, swim_ok 0/0 (world suite place `rome_colosseum`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/Colosseum
- https://www.wikidata.org/wiki/Q10285
- https://www.openstreetmap.org/relation/1834818
- Fame: 1574962 English Wikipedia page views in 2025, 148 Wikipedia language editions
