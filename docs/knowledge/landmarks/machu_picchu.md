# Machu Picchu

Tier 1 · ruin · Cusco Region, PE (South America) · local name: Machu Picchu (es), Machu Pikchu (qu)

## Location and orientation

- Centre: -13.16333, -72.54556 (OSM outline centre is 85 m away)
- Main axis bearing: 150° (curated)
- OSM outline, minimum-area rectangle: 540.2 m x 445.1 m, long side at 22.2°
- Main facade faces: n/a
- Wikidata: [Q676203](https://www.wikidata.org/wiki/Q676203) · Wikipedia: https://en.wikipedia.org/wiki/Machu_Picchu · Commons: https://commons.wikimedia.org/wiki/Category:Machu_Picchu
- OSM: [way 157376572](https://www.openstreetmap.org/way/157376572) (area)

## Dimensions

- Height: 10 m · footprint: 200 x 530 m · **does not fit 1:1** (see SM64 notes)
- site elevation: 2430 m
- huayna picchu above site: 360 m
- urubamba below: 450 m
- site: [200, 530]
- terrace step: 2.5 m

## Materials and colours

- granite dry-stone walls (ashlar for temples)
- thatched roofs on reconstructed huts
- granite: `#8f8a7d`
- granite light: `#b5afa1`
- terrace grass: `#6f9a4a`
- thatch: `#b39557`
- cloud forest: `#2f5a36`
- mountain rock: `#5a5a52`

## Defining features (most recognisable first)

1. ruined stone city on a saddle ridge, with Huayna Picchu's steep sugarloaf peak rising behind to the north
2. cascading agricultural terraces with green grass on the ridge flanks
3. roofless granite houses with trapezoidal doors/windows, some with steep thatched roofs
4. central green plaza dividing the city
5. Temple of the Sun: curved tower (torreón) on a rock
6. sheer drops on both sides to the Urubamba gorge, misty cloud forest mountains

- From far away: Huayna Picchu's green fang above the terraced ridge.
- At street level: Narrow stone lanes, stairs, trapezoid doorways, llamas on terraces.

## Surroundings

- Huayna Picchu peak N
- Urubamba river 450 m below
- Machu Picchu mountain S
- Hiram Bingham road switchbacks

## How OSM maps it

- way 157376572: historic=archaeological_site, tourism=attraction, ele=2350
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Site area plus many ruin ways (building=ruins); the generic generator would extrude walls with roofs - should be roofless ruins.

## Reference views

- Classic postcard from the Guardhouse (Hut of the Caretaker) at the SE looking NW across the city to Huayna Picchu.
- Photos: https://commons.wikimedia.org/wiki/Category:Machu_Picchu

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: walls low-poly, terraces as stepped terrain, a few thatched huts
- Far LOD: terrain + texture
- Geometry vs texture: Terraces carved into the DEM; walls geometry.
- Textures:
  - `inca_wall` 64x64: granite dry-stone
  - `thatch` 32x32: straw roof
- Scale and gameplay: Mostly terrain-driven: DEM + terraces + ruins. Huayna Picchu is a natural summit challenge.

## Uncertain

- height_m given as typical wall height; landmark is the site

## Sources

- https://en.wikipedia.org/wiki/Machu_Picchu
- https://www.wikidata.org/wiki/Q676203
- https://www.openstreetmap.org/way/157376572
- Fame: 1600378 English Wikipedia page views in 2025, 151 Wikipedia language editions
