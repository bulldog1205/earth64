# Sydney Opera House

Tier 1 · theatre · Sydney, AU (Oceania) · local name: Sydney Opera House (en)

## Location and orientation

- Centre: -33.85706, 151.2149 (OSM outline centre is 22 m away)
- Main axis bearing: 13.2° (osm relation/9596872 min-area rectangle)
- OSM outline, minimum-area rectangle: 169.0 m x 114.2 m, long side at 13.2°
- Main facade faces: n/a
- Wikidata: [Q45178](https://www.wikidata.org/wiki/Q45178) · Wikipedia: https://en.wikipedia.org/wiki/Sydney_Opera_House · Commons: https://commons.wikimedia.org/wiki/Category:Sydney_Opera_House
- OSM: [relation 9596872](https://www.openstreetmap.org/relation/9596872) (outline)

## Dimensions

- Height: 67 m · footprint: 120 x 183 m
- tallest shell above sea: 67 m
- podium: 15 m
- site: [120, 183]
- shell sphere radius: 75 m
- roof tiles: 1056006 m
- shell groups: 3 m
- monumental steps width: 90 m
- Wikidata says: height [67.0] (m)

## Materials and colours

- precast concrete ribbed shells clad in white and cream glazed ceramic tiles (chevron pattern)
- podium clad in pink granite aggregate panels
- bronze-tinted glass walls
- tiles white: `#f3efe6`
- tiles cream: `#e5dccb`
- shell shadow: `#b9b4a8`
- podium granite: `#c79c7f`
- glass: `#5a4a3a`
- harbour: `#2f6a8a`
- forecourt: `#d8cfc0`

## Defining features (most recognisable first)

1. sail-like shell roofs: the Concert Hall (west) and Joan Sutherland Theatre (east) each a row of interlocking pointed shells, plus the small Bennelong restaurant shells at the south
2. shells are sections of one sphere (75 m radius): curved triangular spherical segments with sharp ridges
3. white/cream tiles in chevron pattern giving a soft sheen
4. massive pink-granite podium with the broad Monumental Steps on the land (south) side
5. glazed bronze-tinted glass walls filling the shell mouths toward the harbour
6. sits on Bennelong Point surrounded by water on three sides

- From far away: A cluster of white sails on a peninsula in the harbour.
- At street level: The Monumental Steps rising to the podium, shells towering above, harbour promenade around.

## Surroundings

- Sydney Harbour on three sides
- Harbour Bridge 1 km NW
- Royal Botanic Garden to the SE
- Circular Quay to the W

## How OSM maps it

- relation 9596872: building=civic, amenity=arts_centre, tourism=attraction, building:levels=5, roof:shape=many, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 2 (0 with height)
- Notes: Wikidata OSM relation 9596872 plus building:parts with heights for the shells (likely); the generic generator turns shells into flat boxes - must be replaced. This is the Sydney test place centre.

## Reference views

- From Mrs Macquarie's Chair (E) with the Harbour Bridge behind.
- From Circular Quay/Overseas Passenger Terminal (W).
- From the Harbour Bridge walkway (NW) looking down.
- Photos: https://commons.wikimedia.org/wiki/Category:Sydney_Opera_House

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: 10 large shells as curved spherical triangles (~300 tris each), podium + steps 1200, glass walls
- Far LOD: shells as 6-10 tri fans each
- Geometry vs texture: Shells must be geometry (smooth vertex normals for the sheen); tile chevrons texture.
- Textures:
  - `opera_tiles` 64x64: chevron white/cream tile pattern with rib lines
  - `opera_podium` 64x64: pink granite panels
- Scale and gameplay: Fits 1:1 (67 m, 183 m long). Slidey shell ridges are perfect SM64 slopes; steps walkable.

## Uncertain

- exact shell count and order; use OSM parts heights to place each shell

## Sources

- https://www.sydneyoperahouse.com/our-story/sydney-opera-house-history
- https://en.wikipedia.org/wiki/Sydney_Opera_House
- https://www.wikidata.org/wiki/Q45178
- https://www.openstreetmap.org/relation/9596872
- Fame: 455900 English Wikipedia page views in 2025, 99 Wikipedia language editions
