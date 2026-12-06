# Mont-Saint-Michel

Tier 2 · fortress · Le Mont-Saint-Michel, FR (Europe) · local name: Le Mont-Saint-Michel (fr)

## Location and orientation

- Centre: 48.63607, -1.51146 (OSM outline centre is 642 m away)
- Main axis bearing: 90° (curated)
- OSM outline, minimum-area rectangle: 2976.9 m x 2678.4 m, long side at 87.2°
- Main facade faces: 180°
- Wikidata: [Q20892](https://www.wikidata.org/wiki/Q20892) · Wikipedia: https://en.wikipedia.org/wiki/Mont-Saint-Michel · Commons: https://commons.wikimedia.org/wiki/Category:Le_Mont-Saint-Michel
- OSM: [node 1768991182](https://www.openstreetmap.org/node/1768991182) (node), [relation 376823](https://www.openstreetmap.org/relation/376823) (area)

## Dimensions

- Height: 157 m · footprint: 300 x 330 m · **does not fit 1:1** (see SM64 notes)
- rock summit asl: 80 m
- abbey church floor asl: 80 m
- spire tip with statue asl: 157 m
- island circumference: 960 m
- island diameter approx: 300 m
- causeway bridge length: 760 m

## Materials and colours

- granite (Chausey and local)
- slate roofs
- gilded copper statue
- granite: `#8a8174`
- granite light: `#a89f90`
- slate roof: `#4a535c`
- statue gold: `#d4af37`
- sand low tide: `#b9ab8a`
- sea: `#6f8790`
- salt meadow: `#7f9467`

## Defining features (most recognisable first)

1. steep granite rock island rising out of tidal sand flats, crowned by the abbey
2. Gothic abbey church on the summit with a slender neo-Gothic spire topped by a gilded statue of St Michael
3. the Merveille: a sheer three-storey Gothic monastery block on the north face with huge buttresses
4. ring of medieval ramparts with round towers at the base on the south and east
5. village of tall narrow houses with grey slate roofs climbing the SE slope (Grande Rue)
6. pyramid-like overall silhouette: wide village at the bottom, abbey and spire at the apex
7. raised walkway/bridge on piles arriving from the south

- From far away: A perfect pyramidal island: rock, buildings and a needle spire with a gold dot, alone on a flat bay.
- At street level: Gateway in the ramparts, steep narrow street of stone houses, stairs up to the abbey.

## Surroundings

- tidal flats/sea all around (tide range up to 14 m)
- salt meadows and the Couesnon river to the west and south
- pile bridge/causeway from the mainland south

## How OSM maps it

- node 1768991182: 
- relation 376823: type=boundary, boundary=administrative
- building:part ways within 250 m of the Wikidata point: 37 (23 with height, max 79.0 m)
- Notes: Tagged with the wikidata id: node 1768991182 (); relation 376823 (). 37 building:part ways within 250 m (23 with height). The relation is the island/commune area; individual buildings exist as separate ways.

## Reference views

- From the causeway looking N: classic pyramid view.
- From the north bay at low tide: the Merveille cliffs.
- Photos: https://commons.wikimedia.org/wiki/Category:Le_Mont-Saint-Michel

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: rock as a terrain mesh (precomputed, not from DEM if DEM is coarse), ramparts as wall strip with towers, abbey church, Merveille and spire; village as 30-40 small houses
- Far LOD: pyramidal rock + abbey block + spire
- Geometry vs texture: The rock should be geometry (DEM is too coarse); buildings are geometry with stone textures.
- Textures:
  - `msm_granite_wall` 64x64: granite ashlar
  - `msm_rock` 64x64: granite cliff
  - `slate_roof` 32x32: grey slate
  - `gothic_window` 32x64: lancet window
- Scale and gameplay: The whole island is ~300 m wide and the spire tip is ~157 m above sea: fits in a 400 m level at 1:1. A natural SM64 course: walk the ramparts and spiral up to the spire. Water should be a big tidal plane.

## Uncertain

- Spire-tip elevation quoted as ~157 m (some sources 170 m); rock summit about 80 m.

## Sources

- https://en.wikipedia.org/wiki/Mont-Saint-Michel
- https://www.wikidata.org/wiki/Q20892
- https://www.openstreetmap.org/node/1768991182
- https://www.openstreetmap.org/relation/376823
- Fame: 925481 English Wikipedia page views in 2025, 97 Wikipedia language editions
