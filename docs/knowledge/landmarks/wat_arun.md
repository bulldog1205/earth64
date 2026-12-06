# Wat Arun

Tier 2 · temple · Bangkok (Thonburi), TH (Asia) · local name: วัดอรุณราชวราราม (th)

## Location and orientation

- Centre: 13.74369, 100.48892 (OSM outline centre is 49 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 253.8 m x 185.0 m, long side at 66.1°
- Main facade faces: 90°
- Wikidata: [Q724970](https://www.wikidata.org/wiki/Q724970) · Wikipedia: https://en.wikipedia.org/wiki/Wat_Arun · Commons: https://commons.wikimedia.org/wiki/Category:Wat_Arun
- OSM: [way 23481741](https://www.openstreetmap.org/way/23481741) (area)

## Dimensions

- Height: 70 m · footprint: 90 x 90 m
- central prang: 70 m
- corner prangs: ~ 30 m
- first terrace: ~ 10 m
- upper terrace: ~ 30 m
- satellite prangs: 4 m
- terraces: 4 m

## Materials and colours

- brick core covered in stucco with Chinese porcelain shards and seashells
- white: `#ece9e1`
- porcelain blue: `#6b8fb8`
- porcelain pink: `#d79aa0`
- porcelain green: `#88a98a`
- porcelain yellow: `#d9c27a`
- stone grey: `#a9a69e`
- river: `#7a7356`

## Defining features (most recognisable first)

1. central Khmer-style prang (corn-cob tower) ~70 m, steeply tapered with stacked tiers
2. 4 smaller corner prangs on the same terraces
3. surfaces covered in mosaics of coloured porcelain flowers on white stucco
4. very steep stairs to upper terraces, guarded by demon and monkey figures
5. trident (Indra's vajra) finial at the top
6. riverside with a small pier facing east

- From far away: Tall pale corn-cob spire with four smaller ones, on the west bank of the river.
- At street level: Close up: porcelain flowers, steep stone stairs, carved giants supporting the tiers.

## Surroundings

- Chao Phraya river to the east (Wat Pho across)
- ordination hall with Thai roofs and two giant yaksha guardians at its gate
- gardens

## How OSM maps it

- way 23481741: amenity=place_of_worship, religion=buddhist, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 2 (0 with height)

## Reference views

- From Tha Tien pier across the Chao Phraya at sunset (west)
- From the terrace stairs looking up the prang
- Photos: https://commons.wikimedia.org/wiki/Category:Wat_Arun

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Prangs as 12-sided stacked lathes with tiers; terrace stairs as ramps.
- Textures:
  - `thai_porcelain_mosaic` 64x64: white stucco with coloured porcelain flower mosaic
- Scale and gameplay: 70 m: 1:1. Next to the bangkok_river test place (13.7458, 100.4915), ~340 m away: place it if inside, otherwise as a backdrop over the river.

## Uncertain

- height quoted 66.8-81.85 m depending on source

## Sources

- https://en.wikipedia.org/wiki/Wat_Arun
- https://www.wikidata.org/wiki/Q724970
- https://www.openstreetmap.org/way/23481741
- Fame: 146350 English Wikipedia page views in 2025, 45 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/wat_arun.mjs` (Dec 2026). Wat Arun (the Temple of Dawn), Bangkok (19th century): the central Khmer-style prang (~70 m) on its stepped redented terraces with very steep stairs, the four satellite prangs at the corners of the lowest terrace and four mondops at the cardinal points; every surface white stucco encrusted with pastel porcelain flowers (blue, pink, green, yellow); the trident of Indra at the top. Faces east to the Chao Phraya. OSM way 23482275 (the central prang's base).

- Triangles near / mid / far: 1964 / 782 / 348; collision 192; asset 44.4 KB.
- LOD switch distances: 50 / 130 / 280 m.
- In game: world place `bangkok_wat_arun`.
- Dec 2026 in-game review:
  - The porcelain texture (dense saturated flowers) averaged into dark blue-grey on the N64. It now has fewer, smaller, pastel flowers mixed 60 % toward white, and the porcelain and white stucco use `lum: 1.15`.
  - The stair cheek walls were single quads, paper-thin from the side. They are now solid 0.5 m balustrades.
- World suite, Dec 2 2026 (`bangkok_wat_arun`):
  - Measured model share of the suite pictures: street 38 %, close 36 %, mid 33 %, overview 25 %.
  - ares at the four views: 30.0 fps, worst RSP 24.2 ms.
