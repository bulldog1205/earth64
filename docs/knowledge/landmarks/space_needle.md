# Space Needle

Tier 2 · tower · Seattle, US (North America) · local name: Space Needle (en)

## Location and orientation

- Centre: 47.6204, -122.3491 (OSM outline centre is 19 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 37.7 m x 37.4 m, long side at 110.3°
- Main facade faces: n/a
- Wikidata: [Q5317](https://www.wikidata.org/wiki/Q5317) · Wikipedia: https://en.wikipedia.org/wiki/Space_Needle · Commons: https://commons.wikimedia.org/wiki/Category:Space_Needle
- OSM: [way 12903132](https://www.openstreetmap.org/way/12903132) (outline)

## Dimensions

- Height: 184 m · footprint: 30 x 30 m
- skyline level: 30 m
- restaurant rotating floor: 152 m
- observation deck: 158 m
- halo roof: 160 m
- spire top: 184 m
- halo diameter: 42 m
- waist height: 114 m
- legs: 6 m
- Wikidata says: height [184.0] (m)

## Materials and colours

- steel
- legs: `#f2f2ee`
- halo roof galaxy gold: `#d79a2a`
- glass: `#5f7d93`
- elevator cabs: `#d9a63a`

## Defining features (most recognisable first)

1. three pairs of slender white legs forming an hourglass with a narrow waist
2. flying-saucer top: halo ring with a domed roof, glass all round
3. short spire on top
4. gold elevator cabs running up the core
5. small Skyline Level disc at 30 m

- From far away: A saucer on an hourglass stick.
- At street level: Legs flaring out at the base, Seattle Center grounds.

## Surroundings

- Seattle Center (Monorail, MoPOP, International Fountain)
- Downtown Seattle 1.5 km SE

## How OSM maps it

- way 12903132: building=tower, man_made=tower, tower:type=observation, tourism=attraction, height=184, ele=40
- building:part ways within 250 m of the Wikidata point: 37 (35 with height, max 170.307 m), colours #6495ED, gold, maroon, red, silver
- Notes: Small round outline of the base; generic generator draws a short cylinder.

## Reference views

- From Kerry Park (Queen Anne) with downtown and Mt Rainier behind.
- Photos: https://commons.wikimedia.org/wiki/Category:Space_Needle

## SM64 modelling notes

- Budget: near ~2500 tris, far ~200 tris
- Near LOD: 6 legs as bent tubes, halo 32 segments
- Far LOD: stick + disc
- Geometry vs texture: All geometry.
- Textures:
  - `sn_glass` 32x32: deck glass bands
- Scale and gameplay: Fits 1:1.

## Uncertain

- halo roof often painted white today; Galaxy Gold was 1962 and the 2012 repaint

## Sources

- https://en.wikipedia.org/wiki/Space_Needle
- https://www.wikidata.org/wiki/Q5317
- https://www.openstreetmap.org/way/12903132
- Fame: 328926 English Wikipedia page views in 2025, 46 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/space_needle.mjs` -> `web/assets/landmarks/space_needle.e64lm` (50 KB); triangles near 2038 / mid 1184 / far 508, collision 80.
- Three leg pairs as tubes through the hourglass profile, Skyline ring, top house lathe (glass band, gold halo), spire, gold elevator cabs.
- Sheets: out/look/landmarks/space_needle_model.png; in game: out/look/landmarks/ingame_seattle_space_needle.jpg (world places seattle_space_needle).
