# Mosque of Muhammad Ali (Alabaster Mosque)

Tier 3 · mosque · Cairo, EG (Africa) · local name: مسجد محمد علي (ar)

## Location and orientation

- Centre: 30.02861, 31.25972 (OSM outline centre is 33 m away)
- Main axis bearing: 132.7° (osm relation/446128 min-area rectangle)
- OSM outline, minimum-area rectangle: 111.6 m x 56.0 m, long side at 132.7°
- Main facade faces: 315°
- Wikidata: [Q652046](https://www.wikidata.org/wiki/Q652046) · Wikipedia: https://en.wikipedia.org/wiki/Muhammad_Ali_Mosque · Commons: https://commons.wikimedia.org/wiki/Category:Muhammad_Ali_Mosque
- OSM: [relation 446128](https://www.openstreetmap.org/relation/446128) (outline)

## Dimensions

- Height: 82 m · footprint: 41 x 98 m
- minarets: 82 m
- central dome: 52 m
- semi domes: 37 m
- central dome diameter: 21 m
- prayer hall: [41, 41]
- courtyard: [54, 53]
- Wikidata says: height [82.0] (m)

## Materials and colours

- alabaster (marble) cladding on the lower walls
- limestone
- lead-sheathed domes
- alabaster: `#e9e2d3`
- stone upper: `#d3c7b0`
- lead domes: `#7a7f86`
- clock tower: `#c9b48a`
- dusty sky: `#d9cdb6`

## Defining features (most recognisable first)

1. two extremely slim Ottoman pencil minarets (82 m) with two balconies and lead conical caps
2. central dome on a cubic hall surrounded by four semi-domes and four corner domes (Istanbul style cascade)
3. pale alabaster lower walls, grey lead roofs
4. arcaded courtyard (NW of the prayer hall) with domed porticoes, an ablution kiosk and a clock tower
5. perched on the Citadel's high ground, dominating Cairo's skyline

- From far away: A domed cascade with two needle minarets on a hilltop fortress.
- At street level: Alabaster walls, domed arcades in the courtyard.

## Surroundings

- Saladin Citadel walls around
- Sultan Hassan and Al-Rifa'i mosques below to the NW
- city panorama from the terrace

## How OSM maps it

- relation 446128: building=mosque, historic=mosque, amenity=place_of_worship, religion=muslim, height=8, building:material=stone, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 20 (20 with height, max 64.0 m)
- Notes: One building way (amenity=place_of_worship) plus the courtyard; minarets may be separate building:parts.

## Reference views

- From the Sultan Hassan area below: minarets above the citadel walls.
- Courtyard view with clock tower and domes.
- Photos: https://commons.wikimedia.org/wiki/Category:Muhammad_Ali_Mosque

## SM64 modelling notes

- Budget: near ~3500 tris, far ~300 tris
- Near LOD: dome cascade 1500, minarets 2x300, courtyard arcade 1000
- Far LOD: dome + two needles
- Geometry vs texture: Domes, minarets, arcades geometry.
- Textures:
  - `alabaster` 32x32: white veined stone
  - `lead_dome` 32x32: lead sheet seams
- Scale and gameplay: Fits 1:1. Not in the Cairo downtown test level (3 km away) but visible on the skyline: worth a far LOD.

## Uncertain

- footprint numbers approximate; front_deg: the courtyard (main entrance) is on the NW, qibla to the SE

## Sources

- https://en.wikipedia.org/wiki/Muhammad_Ali_Mosque
- https://www.wikidata.org/wiki/Q652046
- https://www.openstreetmap.org/relation/446128
- Fame: 30587 English Wikipedia page views in 2025, 35 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/muhammad_ali_mosque.mjs` -> `web/assets/landmarks/muhammad_ali_mosque.e64lm` (50 KB); triangles near 2370 / mid 1130 / far 404, collision 38.
- Prayer hall with the drum and central dome, four semi-domes, corner domes; the arcaded courtyard with its little domes and the clock tower; two Ottoman pencil minarets (shapes.mjs minaret).
- Sheets: out/look/landmarks/muhammad_ali_mosque_model.png.
