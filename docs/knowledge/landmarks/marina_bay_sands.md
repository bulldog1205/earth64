# Marina Bay Sands

Tier 1 · skyscraper · Singapore, SG (Asia) · local name: Marina Bay Sands (en), 滨海湾金沙 (zh)

## Location and orientation

- Centre: 1.2834, 103.8607
- Main axis bearing: none (symmetric or unknown)
- Main facade faces: 290°
- Wikidata: [Q548679](https://www.wikidata.org/wiki/Q548679) · Wikipedia: https://en.wikipedia.org/wiki/Marina_Bay_Sands · Commons: https://commons.wikimedia.org/wiki/Category:Marina_Bay_Sands
- OSM: [node 4302905987](https://www.openstreetmap.org/node/4302905987) (node)

## Dimensions

- Height: 194 m · footprint: 340 x 40 m · **does not fit 1:1** (see SM64 notes)
- towers: 194 m
- skypark deck: 191 m
- podium: 30 m
- skypark length: 340 m
- skypark width: 38 m
- cantilever: 67 m
- tower count: 3 m
- floors: 55 m
- infinity pool length: 150 m
- tower spacing centre: 95 m

## Materials and colours

- glass curtain wall
- white/grey painted concrete and steel
- teak on the SkyPark
- glass: `#8ea2ad`
- glass dark: `#4f6370`
- frame: `#d8dcdd`
- skypark underside: `#bfc5c8`
- trees: `#3e6b3a`
- pool: `#3fa7c4`

## Defining features (most recognisable first)

1. three identical 55-storey towers in a row, each made of two splayed legs (an A-frame / playing-card shape) that join at level 23
2. SkyPark: a 340 m long boat-shaped deck lying across all three tower tops, cantilevering 67 m beyond the north tower
3. infinity pool and palm trees on the SkyPark
4. west faces mostly glass grid, east legs curved
5. low wavy podium (casino, shoppes) toward the bay
6. ArtScience Museum lotus-flower building at the north-west end

- From far away: Three tall slabs with a long surfboard lying on top, sticking out on one side.
- At street level: Huge glass walls of the leaning tower legs over a curving podium canopy; the bay promenade in front.

## Surroundings

- Marina Bay water to the west/north-west
- Gardens by the Bay with Supertrees to the east/south-east
- ArtScience Museum and Helix Bridge to the north
- event plaza and promenade

## How OSM maps it

- node 4302905987: tourism=hotel
- building:part ways within 250 m of the Wikidata point: 37 (37 with height, max 36.0 m), colours #506674

## Reference views

- From the Merlion / Fullerton across the bay looking south-east: three towers with the ship on top
- From Gardens by the Bay looking west: curved backs of the towers with Supertrees
- Photos: https://commons.wikimedia.org/wiki/Category:Marina_Bay_Sands

## SM64 modelling notes

- Budget: near ~5000 tris, far ~400 tris
- Near LOD: 6 legs as tapered slabs, SkyPark as a lofted hull with pool + 20 low palms, podium as wave strips
- Far LOD: 3 boxes + a flat beam on top
- Geometry vs texture: All big forms geometry; windows as texture.
- Textures:
  - `mbs_glass_grid` 64x64: blue-grey glass with fine white grid
  - `skypark_side` 64x16: white hull side with light slit
  - `pool_water` 32x32: cyan pool
- Scale and gameplay: 194 m fits 1:1. SkyPark top is a fantastic walkable deck (needs collision); cantilever end makes a star location. Towers are the OSM building ways; replace them and add the deck.

## Uncertain

- front_deg toward the bay is approximate

## Sources

- https://en.wikipedia.org/wiki/Marina_Bay_Sands
- https://www.wikidata.org/wiki/Q548679
- https://www.openstreetmap.org/node/4302905987
- Fame: 367425 English Wikipedia page views in 2025, 42 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/marina_bay_sands.mjs` (Dec 2026). Marina Bay Sands, Singapore (2010, Moshe Safdie): three 55-storey hotel towers (194 m) in a gentle arc, each two splayed legs (the west one almost straight, the east one curving) that lean together like a pair of playing cards and join at level 23 over a glazed atrium; across their tops the SkyPark, a 340 m long boat-shaped deck with the infinity pool and palms, cantilevering beyond the north tower; low glazed links between the towers. Model axes: the row runs along z (north = -z: bearing 23.5), the bay (west) side at -x. Layout from OSM (the three tower ways, the SkyPark way 116800998, the two links).

- Triangles near / mid / far: 1294 / 582 / 181; collision 81; asset 27.8 KB.
- LOD switch distances: 70 / 190 / 420 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `singapore_mbs`, fit IoU 0.95, outline distance 0.99 m, ares worst RSP 23.4 ms at the four landmark cameras (30 fps).
