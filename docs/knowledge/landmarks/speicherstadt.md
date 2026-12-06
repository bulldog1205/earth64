# Speicherstadt

Tier 3 · district · Hamburg, DE (Europe) · local name: Speicherstadt (de)

## Location and orientation

- Centre: 53.5434, 9.9913
- Main axis bearing: none (symmetric or unknown)
- Main facade faces: n/a
- Wikidata: [Q661881](https://www.wikidata.org/wiki/Q661881) · Wikipedia: https://en.wikipedia.org/wiki/Speicherstadt · Commons: https://commons.wikimedia.org/wiki/Category:Speicherstadt
- OSM: [node 4417808181](https://www.openstreetmap.org/node/4417808181) (node)

## Dimensions

- Height: 30 m · footprint: 250 x 1500 m · **does not fit 1:1** (see SM64 notes)
- warehouse eaves: [22, 28] m
- turrets: 35 m
- district length: 1500 m
- warehouse storeys: [6, 8]
- canal width: [15, 25]

## Materials and colours

- red-brown brick with glazed brick bands
- green copper roofs and turrets
- oak-pile foundations
- brick: `#9a4a34`
- brick dark: `#6f3324`
- glazed band: `#3e4d3c`
- copper green: `#5f8f7b`
- windows frames: `#e8e3d8`
- canal water: `#4a5a55`
- bridge iron: `#3c4c46`

## Defining features (most recognisable first)

1. canyons of tall (6-8 storey) neo-Gothic red-brick warehouses rising straight out of narrow canals (Fleete)
2. stepped gables, pointed-arch windows, small turrets and oriels with green copper roofs
3. loading bays stacked up the facades with winch hoods (cranes) on the canal side
4. arched iron footbridges across the canals
5. Wasserschloss: a small turreted building on a narrow island between two canals (the postcard view)
6. dark glazed-brick decorative bands and terracotta ornament

- From far away: A long dense band of red brick blocks with green turrets along the canals.
- At street level: Cobbled streets on one side, water with loading doors on the other; bridges.

## Surroundings

- Zollkanal (N) toward the Altstadt, HafenCity (S)
- Elbphilharmonie 700 m west

## How OSM maps it

- node 4417808181: tourism=attraction
- building:part ways within 250 m of the Wikidata point: 47 (42 with height, max 40.0 m), colours #960018, #C41E3A, grey

## Reference views

- From the Poggenmuehlenbruecke looking at the Wasserschloss.
- Photos: https://commons.wikimedia.org/wiki/Category:Speicherstadt

## SM64 modelling notes

- Budget: near ~5000 tris, far ~500 tris
- Near LOD: warehouse blocks from OSM footprints with a dedicated facade kit (gables, turrets, hoist hoods), Wasserschloss hero model
- Far LOD: OSM blocks with brick texture
- Geometry vs texture: A district: style kit applied to OSM buildings (facade textures, gable/turret roof add-ons) plus one hero model; not one precomputed mesh.
- Textures:
  - `speicher_facade` 64x64: brick bay with pointed windows and loading doors
  - `speicher_gable` 64x64: stepped gable top with turret, alpha
  - `copper_green` 32x32: patina
- Scale and gameplay: Fits; mostly a style rule for OSM buildings inside the district polygon plus canals as water. The placement system should treat it as an area landmark.

## Uncertain

- District is an area; the hero view coordinate (Wasserschloss) is used as the centre.

## Sources

- https://en.wikipedia.org/wiki/Speicherstadt
- https://www.wikidata.org/wiki/Q661881
- https://www.openstreetmap.org/node/4417808181
- Fame: 41215 English Wikipedia page views in 2025, 41 Wikipedia language editions
