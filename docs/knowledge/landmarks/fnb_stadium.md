# FNB Stadium (Soccer City)

Tier 3 · stadium · Johannesburg, ZA (Africa) · local name: FNB Stadium (en), Soccer City (zu)

## Location and orientation

- Centre: -26.234806, 27.982378 (OSM outline centre is 30 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 300.3 m x 299.6 m, long side at 44.3°
- Main facade faces: n/a
- Wikidata: [Q163521](https://www.wikidata.org/wiki/Q163521) · Wikipedia: https://en.wikipedia.org/wiki/FNB_Stadium · Commons: https://commons.wikimedia.org/wiki/Category:Soccer_City
- OSM: [way 48848017](https://www.openstreetmap.org/way/48848017) (area)

## Dimensions

- Height: 60 m · footprint: 270 x 320 m · **does not fit 1:1** (see SM64 notes)
- capacity: 94736 m

## Materials and colours

- facade of fibre-cement panels in earth tones (the 'calabash')
- steel roof with translucent band
- panel terracotta: `#a5522f`
- panel ochre: `#c58a3e`
- panel brown: `#6e3d26`
- panel orange: `#d26c2a`
- panel dark: `#3b2a20`
- fire ring: `#3a2f2a`
- roof: `#c7c4bd`
- seats: `#7a3a1f`

## Defining features (most recognisable first)

1. shape of an African pot (calabash): a rounded bowl wider at the middle, narrower at top and base
2. facade mosaic of fibre-cement panels in a patchwork of fire-earth colours (terracotta, ochre, brown) with random openings
3. dark 'fire pit' ring around the base where it meets the ground (the pot sitting on a fire) with lights
4. roof ring with translucent band, oval opening over the pitch
5. panel openings light up at night like a lantern

- From far away: A big rounded earth-coloured pot shape on the flat highveld, mine dumps nearby.
- At street level: Patchwork of angled brown/orange panels, the dark lit plinth ring at eye height.

## Surroundings

- Nasrec area, near Soweto; mine dumps (yellow-grey hills) around
- highways and large parking fields
- Nasrec Expo Centre to the north-west

## How OSM maps it

- way 48848017: leisure=stadium
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Expected building=stadium outline. Replace with hero model.

## Reference views

- From the approach: patchwork pot facade over the dark ring.
- Aerial: oval bowl with earth-tone skin.
- Photos: https://commons.wikimedia.org/wiki/Category:Soccer_City

## SM64 modelling notes

- Budget: near ~3000 tris, far ~300 tris
- Near LOD: bulging lofted ellipse 40x6, base ring, roof ring, 2-3 tiers
- Far LOD: 16x3 lofted pot
- Geometry vs texture: Pot silhouette is geometry; patchwork texture carries the look.
- Textures:
  - `fnb_patchwork` 64x64: angled fibre-cement panels in terracotta/ochre/brown with some openings (dark)
  - `fnb_seats` 64x32: seat rows in the club colour with aisle stripes, tiled along each tier
  - `pitch_grass` 64x64: mown stripes in two greens (#4f8f3a / #5c9e44), white lines as separate thin quads
- Scale and gameplay: Fits 1:1.

## Uncertain

- Dimensions approximate; pitch axis unknown (OSM).

## Sources

- https://en.wikipedia.org/wiki/FNB_Stadium
- https://www.wikidata.org/wiki/Q163521
- https://www.openstreetmap.org/way/48848017
- Fame: 131413 English Wikipedia page views in 2025, 61 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/fnb_stadium.mjs` -> `web/assets/landmarks/fnb_stadium.e64lm` (67 KB); triangles near 3204 / mid 1514 / far 430, collision 134.
- The calabash as an elliptical loft (bulging middle, drawn-in rim and base), the patchwork panel texture, the dark fire-pit ring, roof ring, seat bowl and pitch; placed by its anchor (the OSM way is the area). Near / mid tiers are cut into 120 m chunks (radius > 110 m).
- Sheets: out/look/landmarks/fnb_stadium_model.png; in game: out/look/landmarks/ingame_johannesburg_fnb.jpg (world places johannesburg_fnb).
