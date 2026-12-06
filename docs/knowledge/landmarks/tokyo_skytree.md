# Tokyo Skytree

Tier 2 · tower · Tokyo (Sumida), JP (Asia) · local name: 東京スカイツリー (ja)

## Location and orientation

- Centre: 35.71006, 139.8107 (OSM outline centre is 2 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 56.5 m x 56.3 m, long side at 66.4°
- Main facade faces: n/a
- Wikidata: [Q57965](https://www.wikidata.org/wiki/Q57965) · Wikipedia: https://en.wikipedia.org/wiki/Tokyo_Skytree · Commons: https://commons.wikimedia.org/wiki/Category:Tokyo_Skytree
- OSM: [way 288269147](https://www.openstreetmap.org/way/288269147) (outline)

## Dimensions

- Height: 634 m · footprint: 68 x 68 m · **does not fit 1:1** (see SM64 notes)
- tembo deck: 350 m
- tembo galleria: 450 m
- antenna gain tower base: 497 m
- top: 634 m
- base triangle side: 68 m
- circular from: 300 m
- tembo deck diameter: 40 m
- Wikidata says: height [634.0] (m)

## Materials and colours

- steel tube lattice painted "Skytree white" (pale blue-white)
- lattice: `#e6edf1`
- shadow: `#9aa6ae`
- deck glass: `#55626c`
- night blue: `#4f8fd8`

## Defining features (most recognisable first)

1. white steel tube lattice on a triangular base that morphs into a circle by ~300 m (slight concave/convex sag, sword-like)
2. Tembo Deck at 350 m: wide 3-level ring of dark glass
3. Tembo Galleria at 450 m: thinner glass ring
4. antenna gain tower (narrow lattice) to 634 m
5. central concrete shinbashira core inside

- From far away: Very thin white needle with two dark glass rings near the top.
- At street level: Triangular lattice base with three giant legs over the Solamachi mall.

## Surroundings

- Tokyo Solamachi mall at the base
- Kitajukken river canal south
- Sumida river 1 km west, Asakusa/Sensō-ji 1.5 km west

## How OSM maps it

- way 288269147: building=yes, man_made=communications_tower, tower:type=communication, tourism=attraction, height=634, roof:shape=cone, roof:height=634, layer=5
- building:part ways within 250 m of the Wikidata point: 7 (3 with height, max 634.0 m)

## Reference views

- From the Sumida river / Azuma bridge with Asahi building in front
- From Oshiage street level looking up at the triangular base
- Photos: https://commons.wikimedia.org/wiki/Category:Tokyo_Skytree

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Lathe/loft with triangle-to-circle rings, lattice as alpha texture, decks as solid rings.
- Textures:
  - `skytree_lattice` 64x64: pale white diamond lattice (alpha)
  - `deck_glass_ring` 64x32: dark glass with white bands
- Scale and gameplay: 634 m: scale to fit; decks at 0.55 and 0.71.

## Sources

- https://www.tokyo-skytree.jp/en/
- https://en.wikipedia.org/wiki/Tokyo_Skytree
- https://www.wikidata.org/wiki/Q57965
- https://www.openstreetmap.org/way/288269147
- Fame: 409289 English Wikipedia page views in 2025, 72 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/tokyo_skytree.mjs` (Dec 2026). Tokyo Skytree (2012, Nikken Sekkei): 634 m. A white steel-tube lattice (the "Skytree White", a faint blue) on a triangular tripod base (68 m sides) whose section turns into a circle by 300 m; the slender concave taper (sori) with the slight convex swell above (mukuri); the three-storey Tembo Deck drum at 340-356 m, the Tembo Galleria ring at 445-452 m, the gain tower (lattice, then the mast) to 634 m; the central concrete shaft visible through the lattice. Base triangle from OSM (way 557938593: corners at -7 / 113 / 233 degrees).

- Triangles near / mid / far: 1751 / 915 / 415; collision 125; asset 46.2 KB.
- LOD switch distances: 80 / 220 / 600 m.
- Uses `posPerM` (see engineering/landmarks.md, "The Asian set").
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `tokyo_skytree`, fit IoU 0.64, outline distance 5.44 m, ares worst RSP 19.7 ms at the four landmark cameras (30 fps).
