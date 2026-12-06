# Spotify Camp Nou

Tier 2 · stadium · Barcelona, ES (Europe) · local name: Camp Nou (ca), Camp Nou (es)

## Location and orientation

- Centre: 41.380896, 2.12282 (OSM outline centre is 6 m away)
- Main axis bearing: 158.3° (osm relation/5503051 min-area rectangle)
- OSM outline, minimum-area rectangle: 208.1 m x 162.3 m, long side at 158.3°
- Main facade faces: n/a
- Wikidata: [Q159848](https://www.wikidata.org/wiki/Q159848) · Wikipedia: https://en.wikipedia.org/wiki/Camp_Nou · Commons: https://commons.wikimedia.org/wiki/Category:Camp_Nou
- OSM: [way 34607291](https://www.openstreetmap.org/way/34607291) (area), [relation 5503051](https://www.openstreetmap.org/relation/5503051) (outline)

## Dimensions

- Height: 60 m · footprint: 250 x 288 m · **does not fit 1:1** (see SM64 notes)
- third tier top new: 48 m
- roof ring new: 60 m
- pitch: 105 x 68
- capacity new: 105000 m
- old height: 48 m

## Materials and colours

- reinforced concrete three-tier bowl (1957)
- new (Nou Camp Nou, Nikken Sekkei 2023-2026) third tier, cantilever roof on a cable ring covering all seats
- facade of horizontal terraced balconies with LED screen ribbon
- concrete: `#c7c3b9`
- seats blaugrana blue: `#004d98`
- seats garnet: `#a50044`
- seats yellow: `#edbb00`
- roof: `#e6e6e3`
- led band: `#2a2a3a`
- pitch: `#4f8f3a`

## Defining features (most recognisable first)

1. vast near-elliptical bowl, Europe's largest stadium: three stacked tiers of seats (the third rebuilt and enlarged)
2. seats spell MES QUE UN CLUB across the main stand in yellow letters on blaugrana (blue/garnet) seating
3. new full-cover roof: thin cantilevered ring on a tensioned cable structure with a perimeter 360-degree LED screen band
4. outer facade of stacked open terraces/walkways that wrap round (new design), giving horizontal stripes
5. stands sunk partly below ground level: the pitch is ~8 m below the street
6. club crest / FC BARCELONA lettering at the main entrance

- From far away: A very wide, low elliptical bowl with horizontal banded terraces and a flat white roof rim.
- At street level: Layered horizontal terraces with people walking round, concrete ramps from the 1957 stadium, blaugrana colours at the gates.

## Surroundings

- Les Corts district, Avinguda Aristides Maillol to the north
- Palau Blaugrana arena and club offices to the north-west
- Avinguda Diagonal and university campus to the north
- plazas and car parks around the bowl

## How OSM maps it

- way 34607291: tourism=attraction, leisure=stadium
- relation 5503051: building=construction, building:material=concrete, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 15 (0 with height)
- Notes: Expected leisure=stadium/building=stadium outline of the bowl, pitch inside; heights may be outdated during the rebuild. Replace the bowl outline.

## Reference views

- Aerial: huge oval bowl, pitch with MES QUE UN CLUB seat lettering visible.
- From Travessera de les Corts: banded terrace facade with the roof ring above.
- Photos: https://commons.wikimedia.org/wiki/Category:Camp_Nou

## SM64 modelling notes

- Budget: near ~4000 tris, far ~350 tris
- Near LOD: 3 stepped seating rings, outer terrace facade as 4-5 horizontal rings with slab overhangs, roof as thin sloping ring
- Far LOD: 20-segment elliptical drum with stripes in vertex colour
- Geometry vs texture: Tiers and roof as geometry, seat lettering and terrace rails as textures.
- Textures:
  - `campnou_terraces` 64x32: horizontal terrace slab edges with dark recessed glazing
  - `campnou_lettering` 64x32: yellow seat letters on blue/garnet seat field
  - `campnou_seats` 64x32: seat rows in the club colour with aisle stripes, tiled along each tier
  - `pitch_grass` 64x64: mown stripes in two greens (#4f8f3a / #5c9e44), white lines as separate thin quads
- Scale and gameplay: Fits 1:1 (~250 x 288 m footprint, ~50-60 m high) but fills a 300 m level; sunken pitch needs the terrain cut ~8 m below street.

## Uncertain

- Under reconstruction 2023-2026 (reopened partially Nov 2025); final roof and third-tier heights are from the design (Nikken Sekkei/Pascual-Ausió), not as-built.
- Pitch axis bearing not verified; use the OSM pitch.
- Seat lettering text may change with the rebuild.

## Sources

- https://en.wikipedia.org/wiki/Camp_Nou
- https://www.wikidata.org/wiki/Q159848
- https://www.fcbarcelona.com/en/club/facilities/spotify-camp-nou
- https://www.openstreetmap.org/way/34607291
- https://www.openstreetmap.org/relation/5503051
- Fame: 784742 English Wikipedia page views in 2025, 89 Wikipedia language editions
