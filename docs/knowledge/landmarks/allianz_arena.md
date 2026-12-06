# Allianz Arena

Tier 3 · stadium · Munich, DE (Europe) · local name: Allianz Arena (de)

## Location and orientation

- Centre: 48.218775, 11.624753 (OSM outline centre is 3 m away)
- Main axis bearing: 163.9° (osm relation/22227981 min-area rectangle)
- OSM outline, minimum-area rectangle: 259.3 m x 226.9 m, long side at 163.9°
- Main facade faces: n/a
- Wikidata: [Q127429](https://www.wikidata.org/wiki/Q127429) · Wikipedia: https://en.wikipedia.org/wiki/Allianz_Arena · Commons: https://commons.wikimedia.org/wiki/Category:Allianz_Arena
- OSM: [relation 22227981](https://www.openstreetmap.org/relation/22227981) (outline)

## Dimensions

- Height: 50 m · footprint: 227 x 258 m
- etfe cushions: 2874 m
- capacity: 75024 m
- pitch: 105 x 68

## Materials and colours

- inflated ETFE diamond cushions over a steel frame (whole skin)
- concrete bowl inside
- etfe day: `#f1f3f4`
- etfe red night: `#dc052d`
- etfe blue night: `#0066b2`
- roof inner: `#d8dadb`
- seats: `#a5a8aa`
- pitch: `#4f8f3a`

## Defining features (most recognisable first)

1. inflatable rubber-boat shape: a smooth, rounded, pillowed ring with no visible structure
2. skin of ~2,800 diamond-shaped ETFE cushions in a rhombic grid, white by day
3. lit red (Bayern), blue or white at night - whole building glows
4. roof slopes inward to an oval opening over the pitch
5. approach via a long landscaped esplanade/car-park building from the north (Fröttmaning U-Bahn)
6. three steep seating tiers inside

- From far away: A white (or glowing red) smooth flattened donut in open fields.
- At street level: Wall of puffy white diamond cushions curving above, glass entrances at the base.

## Surroundings

- Fröttmaning heath and Fröttmaninger Berg landfill hill with wind turbine to the south
- A9 motorway to the east
- esplanade with car park and access from U6 Fröttmaning station to the south-west

## How OSM maps it

- relation 22227981: building=stadium, leisure=stadium, height=52, building:levels=7, roof:shape=flat, roof:height=17, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 182 (179 with height, max 38.0 m), colours #5D83B5, #ffffff
- Notes: Expected building=stadium outline. Generator would extrude a box. Replace with the rounded hero shell.

## Reference views

- From the esplanade: the white cushion shell bulging overhead.
- Night aerial: red glowing ring.
- Photos: https://commons.wikimedia.org/wiki/Category:Allianz_Arena

## SM64 modelling notes

- Budget: near ~3500 tris, far ~300 tris
- Near LOD: rounded shell as 40x8 lofted ellipse ring (bulging profile), inner roof slope, 3 stepped tiers
- Far LOD: 20x3 rounded drum
- Geometry vs texture: Bulging shell geometry; diamond pattern texture.
- Textures:
  - `allianz_cushions` 64x64: diamond ETFE cushions, soft highlights, tint via vertex colour (white/red/blue)
  - `allianz_seats` 64x32: seat rows in the club colour with aisle stripes, tiled along each tier
  - `pitch_grass` 64x64: mown stripes in two greens (#4f8f3a / #5c9e44), white lines as separate thin quads
- Scale and gameplay: Fits 1:1. Bouncy cushion collision could be fun (soft surface); vertex colour switch red/white for night.

## Uncertain

- Pitch axis bearing not verified; take from OSM.

## Sources

- https://en.wikipedia.org/wiki/Allianz_Arena
- https://www.wikidata.org/wiki/Q127429
- https://www.openstreetmap.org/relation/22227981
- Fame: 292174 English Wikipedia page views in 2025, 80 Wikipedia language editions
