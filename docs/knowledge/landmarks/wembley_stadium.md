# Wembley Stadium

Tier 2 · stadium · London, GB (Europe) · local name: Wembley Stadium (en)

## Location and orientation

- Centre: 51.555833, -0.279722 (OSM outline centre is 36 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 292.3 m x 282.6 m, long side at 96.8°
- Main facade faces: n/a
- Wikidata: [Q128468](https://www.wikidata.org/wiki/Q128468) · Wikipedia: https://en.wikipedia.org/wiki/Wembley_Stadium · Commons: https://commons.wikimedia.org/wiki/Category:Wembley_Stadium
- OSM: [relation 12942436](https://www.openstreetmap.org/relation/12942436) (area)

## Dimensions

- Height: 133 m · footprint: 270 x 300 m · **does not fit 1:1** (see SM64 notes)
- arch top: 133 m
- roof ridge: 52 m
- bowl top: 40 m
- arch span: 315 m
- arch tube diameter: 7.4 m
- bowl circumference: 1000 m
- capacity: 90000 m
- pitch: 105 x 68

## Materials and colours

- white tubular steel lattice arch
- grey steel and polycarbonate retractable roof panels
- glass and silver-grey cladding facade
- arch: `#f4f4f2`
- roof: `#c9cdd0`
- facade glass: `#7e9cb0`
- facade metal: `#a8adb2`
- seats: `#c8102e`
- pitch: `#4f8f3a`

## Defining features (most recognisable first)

1. the 133 m white lattice arch spanning 315 m over the north stand, leaning ~22 deg from vertical - the single defining feature
2. bowl-shaped three-tier stadium, roughly circular-rectangular, red seats
3. roof hung from the arch (north) and a frame (south); partly retractable panels over the stands, opening over the pitch
4. silver-grey and glass curtain-wall facade with ribbed panels; big WEMBLEY STADIUM lettering on the outside
5. Bobby Moore statue and the long Olympic Way approach from Wembley Park station to the NE
6. giant screens in the corners under the roof

- From far away: A huge thin white arch rising above a low grey bowl; the arch is visible across north-west London.
- At street level: From Olympic Way: steps up to the glass facade, the arch soaring overhead and diving into its two concrete feet at the bowl's ends.

## Surroundings

- Olympic Way pedestrian boulevard to the north-east towards Wembley Park station
- OVO Arena and the Wembley Park development around
- large car parks and railway lines (Chiltern, Wembley Stadium station) to the south

## How OSM maps it

- relation 12942436: tourism=attraction, leisure=stadium, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Expected leisure=stadium area plus building=stadium outline; the arch is not mapped as a 3D part (perhaps man_made or nothing). The generator would give a 40-50 m box and no arch: the arch must come from the hero model.

## Reference views

- From Olympic Way looking SW: facade straight ahead, arch rising behind it.
- Aerial: oval bowl with the arch crossing its north side diagonally to the bowl.
- Inside: red three-tier bowl, arch visible over the north roof.
- Photos: https://commons.wikimedia.org/wiki/Category:Wembley_Stadium

## SM64 modelling notes

- Budget: near ~4500 tris, far ~400 tris
- Near LOD: arch as a 24-segment triangular-section tube (3 sides) with lattice alpha texture, bowl as 3 stepped seating rings, roof slope ring, facade ring
- Far LOD: arch as a flat-shaded 12-segment tube of 4 sides, bowl as one 20-segment drum
- Geometry vs texture: Arch is geometry (key), with lattice texture; bowl, roof, seating as geometry rings; windows/panels textured.
- Textures:
  - `wembley_arch_lattice` 32x64: white tubular lattice, alpha cutout
  - `wembley_facade` 64x64: silver ribbed panels with glass bands
  - `wembley_seats` 64x32: seat rows in the club colour with aisle stripes, tiled along each tier
  - `pitch_grass` 64x64: mown stripes in two greens (#4f8f3a / #5c9e44), white lines as separate thin quads
- Scale and gameplay: Footprint fits 1:1 (bowl ~270-300 m) and the 133 m arch fits vertically. The arch is a great climb/star target; collision on the arch top as a narrow walkway.

## Uncertain

- Exact bearing of the arch (it spans roughly W-E over the north stand; pitch axis roughly N-S?) - take from OSM pitch.
- Seat colour red; outer footprint values approximate.

## Sources

- https://en.wikipedia.org/wiki/Wembley_Stadium
- https://www.wikidata.org/wiki/Q128468
- https://www.openstreetmap.org/relation/12942436
- Fame: 737060 English Wikipedia page views in 2025, 78 Wikipedia language editions
