# Hallgrímskirkja

Tier 2 · church · Reykjavík, IS (Europe) · local name: Hallgrímskirkja (is)

## Location and orientation

- Centre: 64.14196, -21.92693 (OSM outline centre is 19 m away)
- Main axis bearing: 148.8° (osm relation/6184378 min-area rectangle)
- OSM outline, minimum-area rectangle: 67.2 m x 49.5 m, long side at 148.8°
- Main facade faces: 310°
- Wikidata: [Q271466](https://www.wikidata.org/wiki/Q271466) · Wikipedia: https://en.wikipedia.org/wiki/Hallgr%C3%ADmskirkja · Commons: https://commons.wikimedia.org/wiki/Category:Hallgr%C3%ADmskirkja
- OSM: [relation 6184378](https://www.openstreetmap.org/relation/6184378) (outline)

## Dimensions

- Height: 74.5 m · footprint: 50 x 70 m
- tower top shoulders: 55 m
- steeple top: 74.5 m
- observation: ~ 50 m (clock level) m
- nave length: ~ 45 m behind the tower
- wing steps: ~ 8 stepped columns each side of the tower
- Wikidata says: height [74.0] (m)

## Materials and colours

- white-grey concrete
- concrete: `#d9d9d5`
- concrete shadow: `#8f9192`
- window: `#3a4450`
- clock: `#ece8df`
- roof copper: `#6f8b80`
- sky: `#a9c2d6`

## Defining features (most recognisable first)

1. tall central concrete tower flanked by symmetric stepped wings that rise toward it like basalt lava columns
2. narrow vertical slots between the stepped columns
3. clock faces near the top of the tower, small steeple and cross
4. plain long nave behind with a steep roof and tall slit windows
5. statue of Leif Erikson on a plinth in front

- From far away: A pale stepped rocket / organ pipe church on the top of the hill, seen from all over Reykjavík.
- At street level: Concrete columns stepping up to a tall tower at the end of Skólavörðustígur street.

## Surroundings

- Skólavörðuholt hill
- Leif Erikson statue in front (north-west)
- Skólavörðustígur rainbow street leading down north-west

## How OSM maps it

- relation 6184378: building=church, amenity=place_of_worship, religion=christian, tourism=attraction, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 18 (14 with height, max 73.0 m), colours #CCCCCC, red, silver

## Reference views

- From the bottom of Skólavörðustígur looking south-east up the rainbow street to the tower
- Front with the Leif Erikson statue in the foreground
- Photos: https://commons.wikimedia.org/wiki/Category:Hallgr%C3%ADmskirkja

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: All geometry: stepped columns are boxes, keep slots as gaps.
- Textures:
  - `concrete_board` 32x32: light concrete with formwork lines
- Scale and gameplay: 74.5 m: 1:1. The stepped wings are a staircase-like climb for Mario. In the reykjavik test place.

## Uncertain

- footprint approximate; take OSM outline

## Model notes

`tools/landmarks/models/hallgrimskirkja.mjs` -> `web/assets/landmarks/hallgrimskirkja.e64lm` (11 KB): near 461 / mid 305 / far 211 triangles, 180 collision triangles.

- Modelled: the 74.5 m tower and the nine pairs of stepped column bundles (ribbed concrete with slit windows) falling away on both sides to the wings' ends, the clock and belfry openings, the copper steeple and cross, the nave with tall narrow windows under a steep copper roof, the apse.
- Simplified / left out: one rib texture; the column bundles are boxes of decreasing height (OSM-matched widths).
- Frame and fit: the nave along z, the tower front at +z (compass 329 deg), bearing 148.8; footprint = OSM relation 6184378.
- Measured: not measured yet

## Sources

- https://www.hallgrimskirkja.is/
- https://en.wikipedia.org/wiki/Hallgr%C3%ADmskirkja
- https://www.wikidata.org/wiki/Q271466
- https://www.openstreetmap.org/relation/6184378
- Fame: 173325 English Wikipedia page views in 2025, 43 Wikipedia language editions
