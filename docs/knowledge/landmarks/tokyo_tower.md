# Tokyo Tower

Tier 1 · tower · Tokyo (Minato), JP (Asia) · local name: 東京タワー (ja)

## Location and orientation

- Centre: 35.65858, 139.74543 (OSM outline centre is 13 m away)
- Main axis bearing: 124.2° (osm relation/4247312 min-area rectangle)
- OSM outline, minimum-area rectangle: 76.5 m x 52.5 m, long side at 124.2°
- Main facade faces: n/a
- Wikidata: [Q183536](https://www.wikidata.org/wiki/Q183536) · Wikipedia: https://en.wikipedia.org/wiki/Tokyo_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Tokyo_Tower
- OSM: [relation 4247312](https://www.openstreetmap.org/relation/4247312) (outline)

## Dimensions

- Height: 332.9 m · footprint: 88 x 88 m · **does not fit 1:1** (see SM64 notes)
- main deck lower: 145 m
- main deck upper: 150 m
- top deck: 249.6 m
- antenna base: 253 m
- foottown roof: 22 m
- leg span base: 88 m
- main deck box width: 30 m
- top deck width: 12 m
- Wikidata says: height [332.6] (m)

## Materials and colours

- steel lattice painted in aviation colours
- orange: `#e8532b`
- white: `#f3f1ec`
- steel shadow: `#6d6a66`
- deck glass: `#6f7f8a`
- foottown: `#d9d6cf`

## Defining features (most recognisable first)

1. four-legged steel lattice tower, Eiffel-like but with straighter, stiffer legs
2. painted international orange with white bands (aviation regulation): bands alternate above the main deck, legs orange
3. two-storey square Main Deck box at 145-150 m with continuous windows
4. small Top Deck at ~250 m
5. thin antenna section on top (orange/white)
6. big X-braced lattice panels, legs joined by arch-like trusses at the base
7. 4-5 storey FootTown building filling the space between the legs

- From far away: Orange-and-white pointed lattice tower with a box observatory a little below half height.
- At street level: Orange lattice legs landing on a cream building block, arches between the legs, lots of X bracing overhead.

## Surroundings

- Shiba Park and Zojo-ji temple to the east
- Shiba-koen hills, mid-rise offices around
- approach road from the north-east

## How OSM maps it

- relation 4247312: building=yes, man_made=tower, tower:type=communication, tower:construction=lattice, tourism=attraction, height=21, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 4 (1 with height, max 150.0 m), colours beige

## Reference views

- From Zojo-ji temple gate looking west: temple roof in front of the orange tower
- From Roppongi Hills observation deck: tower against the bay at night (lit orange)
- Photos: https://commons.wikimedia.org/wiki/Category:Tokyo_Tower

## SM64 modelling notes

- Budget: near ~5000 tris, far ~400 tris
- Near LOD: legs as 4 tapered boxes with alpha-lattice texture on both faces, horizontal girders every 30-40 m, deck as an octagonal box, antenna as thin stacked prisms; FootTown box
- Far LOD: square pyramid frustum with lattice alpha + deck box + needle
- Geometry vs texture: Geometry: leg chords, deck boxes, antenna stages. Texture: all bracing as alpha lattice; bands by switching texture per height range.
- Textures:
  - `lattice_orange` 64x64: orange X-braced lattice with alpha cutouts (RGBA16 1-bit alpha)
  - `lattice_white` 64x64: same pattern in white for bands
  - `deck_windows` 64x32: dark glass window strip with white mullions
- Scale and gameplay: 332.9 m is above the ~260 m vertical room and the s16 model range at 1:1: scale the tower uniformly to fit (or mpu > 0.01 for the whole scene), keep deck at 0.45 and top deck at 0.75 of the height. Legs are climbable-looking but make them non-collidable lattice except leg bases.

## Uncertain

- exact band count (5 white bands is commonly reported) and leg span (80-95 m quoted)

## Sources

- https://www.tokyotower.co.jp/en/
- https://en.wikipedia.org/wiki/Tokyo_Tower
- https://www.wikidata.org/wiki/Q183536
- https://www.openstreetmap.org/relation/4247312
- Fame: 272536 English Wikipedia page views in 2025, 69 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/tokyo_tower.mjs` (Dec 2026). Tokyo Tower (1958, Tachū Naitō): a 332.9 m four-legged steel lattice tower painted in international orange and white (aviation bands). Four straight-ish legs (88 m apart at the base) joined by lattice arches, meeting at ~85 m; one tapering square shaft to the Top Deck (250 m); the two-storey Main Deck box at 140-156 m; the striped antenna mast to 333 m; the 4-5 storey FootTown block between the legs. Axes from OSM (the FootTown relation 4247312 and the legs: the faces are parallel to FootTown, bearing 34.2). Outline half-width W(y) = 4 + 40 e^(-y/80) m (44 at the base, 12.5 at the Main Deck, 5.8 at the Top Deck).

- Triangles near / mid / far: 2397 / 1515 / 793; collision 61; asset 75.4 KB.
- LOD switch distances: 70 / 180 / 450 m.
- In game: world place `tokyo_tower`, fit IoU 0.92, outline distance 1.50 m, ares worst RSP 22.8 ms at the four landmark cameras (30 fps).
