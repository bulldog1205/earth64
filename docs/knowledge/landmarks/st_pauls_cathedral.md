# St Paul's Cathedral

Tier 2 · church · London, GB (Europe) · local name: St Paul's Cathedral (en)

## Location and orientation

- Centre: 51.51381, -0.09841 (OSM outline centre is 7 m away)
- Main axis bearing: 73.2° (osm way/369161987 min-area rectangle)
- OSM outline, minimum-area rectangle: 157.0 m x 84.8 m, long side at 73.2°
- Main facade faces: 264°
- Wikidata: [Q173882](https://www.wikidata.org/wiki/Q173882) · Wikipedia: https://en.wikipedia.org/wiki/St_Paul%27s_Cathedral · Commons: https://commons.wikimedia.org/wiki/Category:St._Paul%27s_Cathedral
- OSM: [way 369161987](https://www.openstreetmap.org/way/369161987) (outline)

## Dimensions

- Height: 111 m · footprint: 75 x 158 m
- cross top: 111 m
- golden gallery: 85 m
- stone gallery: 53 m
- west towers: 67 m
- nave parapet: 27 m
- dome outer diameter: 34 m
- drum peristyle columns: 32 m
- west portico columns: 12 m
- Wikidata says: height [111.0, 67.0], width [75.0, 37.0], length [158.0] (m)

## Materials and colours

- Portland stone
- lead dome on timber with brick cone inside
- gilt ball and cross
- stone: `#ddd6c6`
- stone soot: `#9e978a`
- dome lead: `#7c8488`
- gilt: `#c9a24a`
- steps: `#c8c2b5`

## Defining features (most recognisable first)

1. huge grey lead dome with ribs on a tall drum ringed by a colonnade (peristyle) of 32 columns
2. Stone Gallery balustrade at the top of the drum, small Golden Gallery and a stone lantern with a gilt ball and cross
3. west front: two-storey portico of paired Corinthian columns with a triangular pediment
4. two Baroque clock/bell towers flanking the west front (67 m)
5. cruciform plan with long nave and apse; two-storey facade with a screen wall hiding the aisles
6. broad west steps

- From far away: A dome like the US Capitol, grey with a gold cross, rising above the City between glass towers.
- At street level: Ludgate Hill approach: west steps, paired columns and the two towers framing the portico.

## Surroundings

- St Paul's Churchyard gardens around, Paternoster Square to the north
- Millennium Bridge/Thames south

## How OSM maps it

- way 369161987: building=cathedral, historic=building, amenity=place_of_worship, religion=christian, tourism=attraction, height=35
- building:part ways within 250 m of the Wikidata point: 259 (137 with height, max 111.0 m), colours #999999, #adc0cc, #b0b0b0, #bbbbbb, #ccb387, #cccccc, #e0e0e0, #eeeeee
- Notes: Tagged with the wikidata id: way 369161987 (building=cathedral, historic=building, height=35). 259 building:part ways within 250 m (137 with height).

## Reference views

- From Ludgate Hill looking E: west front with towers and dome.
- From the Millennium Bridge looking N: dome on axis.
- Photos: https://commons.wikimedia.org/wiki/Category:St._Paul%27s_Cathedral

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: dome revolved 24 segments with ribs, drum colonnade as 32 cylinders or alpha ring, lantern, towers with open stages, cruciform body with screen walls
- Far LOD: dome + drum + cross body
- Geometry vs texture: Dome, drum, galleries, towers and portico geometry; window surrounds and carvings textures.
- Textures:
  - `portland_stone` 64x64: clean pale ashlar with soot streaks
  - `colonnade_ring` 64x64: column rhythm for the drum, alpha between
  - `dome_lead_rib` 32x64: lead with rib line
- Scale and gameplay: Fits 1:1. The galleries are natural tiers for a climb (Whispering Gallery inside).

## Uncertain

- Axis/front from memory: the cathedral is oriented roughly W-E, the facade faces west.

## Model notes

`tools/landmarks/models/st_pauls_cathedral.mjs` -> `web/assets/landmarks/st_pauls_cathedral.e64lm` (61 KB): near 2166 / mid 1373 / far 961 triangles, 98 collision triangles.

- Modelled: the dome (drum, the cut-out peristyle of columns with its balustrades, the Stone Gallery, the inner attic, the ribbed lead dome, the Golden Gallery, the lantern, the gilt ball and cross at 111 m), the cross plan with two-storey screen walls, lead roofs behind them and the apse, the west front's two-storey portico of paired columns with its pediment, the two Baroque west towers with their octagonal stages and lead caps.
- Simplified / left out: paired columns are slender prisms; the west towers are generic Baroque stages.
- Frame and fit: x along the nave (east), the west front at -x, the dome at x 8, bearing 3.1; footprint = OSM way 369161987.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/St_Paul%27s_Cathedral
- https://www.wikidata.org/wiki/Q173882
- https://www.openstreetmap.org/way/369161987
- Fame: 537988 English Wikipedia page views in 2025, 74 Wikipedia language editions
