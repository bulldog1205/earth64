# Hagia Sophia

Tier 1 · mosque · Istanbul, TR (Europe) · local name: Ayasofya (tr), Αγία Σοφία (el)

## Location and orientation

- Centre: 41.00845, 28.98004 (OSM outline centre is 24 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 134.0 m x 131.7 m, long side at 123.9°
- Main facade faces: n/a
- Wikidata: [Q12506](https://www.wikidata.org/wiki/Q12506) · Wikipedia: https://en.wikipedia.org/wiki/Hagia_Sophia · Commons: https://commons.wikimedia.org/wiki/Category:Hagia_Sophia
- OSM: [way 109862851](https://www.openstreetmap.org/way/109862851) (outline)

## Dimensions

- Height: 55.6 m · footprint: 73 x 82 m
- dome top: 55.6 m
- minarets: [60, 60] m
- semi domes: 38 m
- buttress tops: 30 m
- dome diameter: 31 m
- minarets: 4 m
- dome windows: 40 m
- Wikidata says: height [55.0], width [73.0], length [82.0] (m)

## Materials and colours

- brick and mortar, plastered and painted
- lead-covered domes
- stone minarets
- walls ochre: `#c98f6f`
- walls pink: `#d29a7c`
- buttress: `#b9785c`
- dome lead: `#8b9298`
- minaret white: `#ece7dd`
- minaret red brick: `#a2573f`
- garden: `#5f8f45`

## Defining features (most recognisable first)

1. massive low-slung central dome (31 m) ringed by 40 small windows at its base, flattened look
2. two large semi-domes and smaller exedra domes stepping down E and W
3. heavy, irregular buttresses all around painted ochre/pink
4. four minarets at the corners, mismatched (one red brick, three white stone, different styles)
5. grey lead roof surfaces
6. heavy, piled-up mass rather than elegant outline (contrast to the Blue Mosque)

- From far away: A flat grey dome on a pink-ochre mountain of buttresses with four pencil minarets.
- At street level: Massive ochre walls and buttresses, gardens and the old fountain house.

## Surroundings

- Sultanahmet Square/park between it and the Blue Mosque (SW)
- Topkapi Palace to the NE
- Basilica Cistern across the street west

## How OSM maps it

- way 109862851: building=church, historic=church, amenity=place_of_worship, religion=muslim, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 56 (43 with height, max 72.0 m)

## Reference views

- From Sultanahmet Park looking NE.
- Photos: https://commons.wikimedia.org/wiki/Category:Hagia_Sophia

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: dome 24 segments with window ring, semi-domes, buttress masses, 4 minarets (16 sided) with balconies and lead cones
- Far LOD: dome + mass + 4 needles
- Geometry vs texture: Masses and domes geometry; window bands texture.
- Textures:
  - `ayasofya_wall` 64x64: pinkish plaster over brick
  - `dome_lead` 32x32: lead
  - `dome_window_ring` 64x32: arched window band
- Scale and gameplay: Fits 1:1. The generic generator already makes domes; the precomputed one must get the stepped semi-dome cascade and the 4 different minarets right.

## Uncertain

- Axis left to OSM; minaret heights vary (about 55-60 m).

## Sources

- https://en.wikipedia.org/wiki/Hagia_Sophia
- https://www.wikidata.org/wiki/Q12506
- https://www.openstreetmap.org/way/109862851
- Fame: 1299604 English Wikipedia page views in 2025, 152 Wikipedia language editions
