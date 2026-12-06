# Kinkaku-ji (Golden Pavilion)

Tier 2 · temple · Kyoto, JP (Asia) · local name: 金閣寺 / 鹿苑寺 (ja)

## Location and orientation

- Centre: 35.03937, 135.72924 (OSM outline centre is 87 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 455.9 m x 350.8 m, long side at 80.7°
- Main facade faces: 180°
- Wikidata: [Q270983](https://www.wikidata.org/wiki/Q270983) · Wikipedia: https://en.wikipedia.org/wiki/Kinkaku-ji · Commons: https://commons.wikimedia.org/wiki/Category:Kinkaku-ji
- OSM: [way 98115917](https://www.openstreetmap.org/way/98115917) (area)

## Dimensions

- Height: 12.5 m · footprint: 10.4 x 12.7 m
- storey 1: 4.5 m
- storey 2: 8.5 m
- phoenix top: 12.5 m
- storeys: 3 m
- pond: Kyōko-chi mirror pond ~ 100 x 70 m

## Materials and colours

- timber with gold leaf (upper two storeys)
- natural wood and white plaster ground floor
- cypress-bark (hinoki) shingle roofs
- bronze phoenix
- gold: `#d6a73a`
- gold shadow: `#8e6a22`
- wood natural: `#7b5a3c`
- plaster: `#ece6d8`
- roof bark: `#3c3029`
- pond: `#4c6b5b`
- pines: `#2f4a2c`

## Defining features (most recognisable first)

1. three-storey pavilion: upper two storeys entirely covered in gold leaf
2. ground floor in natural wood with white panels (Shinden style), open veranda
3. thin dark shingle roofs with gently upturned eaves between floors
4. golden phoenix on the pyramidal top roof
5. stands at the edge of a mirror pond with small pine-covered islets and rocks

- From far away: Small gold box pagoda reflected in a pond, pine trees around.
- At street level: Seen across the pond from the path: gold walls, dark roofs, reflection.

## Surroundings

- Kyōko-chi pond to the south with islets
- pine and maple garden
- Mount Kinugasa behind

## How OSM maps it

- way 98115917: historic=heritage, amenity=place_of_worship, religion=buddhist
- building:part ways within 250 m of the Wikidata point: 90 (90 with height, max 13.0 m), colours #690F3C, brown, white, yellow

## Reference views

- Classic view across Kyōko-chi pond from the south-east shore with reflection
- Photos: https://commons.wikimedia.org/wiki/Category:Kinkaku-ji

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: All geometry simple: 3 boxes with roofs; textures for panels.
- Textures:
  - `kinkaku_gold` 32x32: gold leaf with panel lines
  - `bark_shingle` 32x32: dark brown thin shingles
- Scale and gameplay: Tiny (12.5 m): 1:1 is fine; the pond is part of the look (water body from OSM).

## Sources

- https://www.shokoku-ji.jp/en/kinkakuji/
- https://en.wikipedia.org/wiki/Kinkaku-ji
- https://www.wikidata.org/wiki/Q270983
- https://www.openstreetmap.org/way/98115917
- Fame: 159465 English Wikipedia page views in 2025, 60 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/kinkakuji.mjs` (Dec 2026). Kinkaku-ji (the Golden Pavilion, Rokuon-ji), Kyoto (1397, rebuilt 1955): a three-storey pavilion at the edge of the Kyōko-chi mirror pond. The ground floor in natural wood with white panels and an open veranda (Shinden style), the second (samurai style) and third (Zen style, cusped windows) storeys covered in gold leaf; thin dark shingle roofs with gently upturned eaves between the storeys; the pyramidal top roof with the golden phoenix. The OSM position is a node (6199656003 "金閣"); faces south over the pond (the model's +z).

- Triangles near / mid / far: 356 / 202 / 124; collision 30; asset 9.4 KB.
- LOD switch distances: 40 / 100 / 220 m.
- In game: world place `kyoto_kinkakuji`, ares worst RSP 26.6 ms at the four landmark cameras (30 fps).
- Positioned on OSM node 6199656003 (no building way for the pavilion).
