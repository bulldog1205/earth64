# Forbidden City

Tier 1 · palace · Beijing, CN (Asia) · local name: 紫禁城 / 故宫 (zh)

## Location and orientation

- Centre: 39.9169, 116.3907 (OSM outline centre is 317 m away)
- Main axis bearing: 0° (curated)
- OSM outline, minimum-area rectangle: 1043.3 m x 752.1 m, long side at 177.8°
- Main facade faces: 180°
- Wikidata: [Q80290](https://www.wikidata.org/wiki/Q80290) · Wikipedia: https://en.wikipedia.org/wiki/Forbidden_City · Commons: https://commons.wikimedia.org/wiki/Category:Forbidden_City
- OSM: [relation 9511883](https://www.openstreetmap.org/relation/9511883) (area)

## Dimensions

- Height: 35.05 m · footprint: 753 x 961 m · **does not fit 1:1** (see SM64 notes)
- hall of supreme harmony ridge above ground: 35.05 m
- hall of supreme harmony body: 26.92 m
- marble terrace: 8.13 m
- outer wall: 7.9 m
- meridian gate: 37.95 m
- corner towers: 27.5 m
- hall of supreme harmony: [64, 37]
- meridian gate U width: 126 m
- moat width: 52 m
- wall base thickness: 8.62 m
- wall top thickness: 6.66 m
- outer court taihemen to hall: [200, 130]

## Materials and colours

- vermilion-painted timber columns and walls
- yellow glazed roof tiles
- white marble (Han baiyu) balustrades and terraces
- grey paving brick
- walls red: `#9c2f22`
- column red: `#a8321f`
- roof yellow: `#e2a92b`
- roof shadow: `#a6741d`
- marble: `#e9e6dc`
- paving: `#a49d90`
- bracket green blue: `#2f6b6a`
- bracket blue: `#2d4f8a`
- moat: `#4d6a5a`

## Defining features (most recognisable first)

1. Hall of Supreme Harmony: 11-bay hall with double-eaved hip roof (wudian) in yellow tiles, ridge beasts, on a 3-tier white marble terrace with carved balustrades and a central dragon ramp
2. strict N-S axis of courtyards and gates, everything symmetric
3. Meridian Gate (Wumen): U-shaped red wall with a 9-bay double-eaved main tower and 4 square pavilions on the arms
4. outer red walls 7.9 m with yellow tile coping, crenellated top, moat outside
5. 4 corner towers with intricate multi-gable roofs (72 ridges)
6. vast paved courtyards with a curving Golden Water river crossed by 5 white marble bridges
7. painted green/blue dougong brackets under the eaves, red columns, gold door studs (9x9)
8. gilded bronze lions and incense burners

- From far away: A grid of long yellow hip roofs on red bodies inside a red wall rectangle, the biggest roof on a white stepped terrace at the centre.
- At street level: Giant grey-paved courtyard, red walls, white marble railings, yellow roofs with upturned eaves and rows of little ridge beasts.

## Surroundings

- Tiananmen and Tiananmen Square to the south (outside Wumen, via Duanmen)
- moat (Tongzi He) all around
- Jingshan Park hill to the north
- Zhongshan Park and Imperial Ancestral Temple flanking Tiananmen

## How OSM maps it

- relation 9511883: historic=castle, tourism=attraction, type=boundary, layer=-4, boundary=historic
- building:part ways within 250 m of the Wikidata point: 469 (469 with height, max 41.0 m), colours IndianRed, firebrick, lightcoral

## Reference views

- From Jingshan hill looking south: sea of yellow roofs along the axis
- Inside the outer court looking north at the Hall of Supreme Harmony on its terrace
- Corner tower reflected in the moat (NW corner)
- Photos: https://commons.wikimedia.org/wiki/Category:Forbidden_City

## SM64 modelling notes

- Budget: near ~6000 tris, far ~600 tris
- Near LOD: build as modules placed on OSM outlines: hall_supreme_harmony (2500), wumen (1500), corner_tower (800), generic palace hall (400) for the hundreds of other halls, walls as extruded strips
- Far LOD: roof hip prisms only, wall rectangle
- Geometry vs texture: Geometry: hip roofs with curved eaves (2 eave tiers), terraces, balustrade strip, columns implied by facade texture. Texture: tiles, brackets, doors, balustrade holes.
- Textures:
  - `cn_yellow_roof_tile` 64x64: yellow glazed barrel tiles with dark gaps, rows along slope
  - `cn_dougong` 64x32: blue/green painted brackets frieze under eaves
  - `cn_red_lattice_door` 32x64: red lattice door panel with gold
  - `cn_marble_balustrade` 64x32: white balustrade with posts (alpha)
- Scale and gameplay: 961 x 753 m: no 300 m level holds it all; a level at the centre gets the outer court with Taihe hall. Use OSM building outlines (each hall is its own way) and replace them with the right module. Heights all < 40 m so 1:1 works. Terraces are stepped: walkable.

## Uncertain

- corner tower height ~27.5 m from secondary sources

## Sources

- https://whc.unesco.org/en/list/439/
- https://en.wikipedia.org/wiki/Hall_of_Supreme_Harmony
- https://en.wikipedia.org/wiki/Meridian_Gate
- https://en.wikipedia.org/wiki/Forbidden_City
- https://www.wikidata.org/wiki/Q80290
- https://www.openstreetmap.org/relation/9511883
- Fame: 717299 English Wikipedia page views in 2025, 107 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/forbidden_city.mjs` (Dec 2026). The Forbidden City, Beijing (1420): its heart, the three great halls of the Outer Court on the three-tiered white marble terrace (the 工-shaped Dragon Terrace, 8.13 m): the Hall of Supreme Harmony (Taihedian, 11 bays, double-eaved hip roof in imperial yellow, 35.05 m), the square Hall of Central Harmony (pyramidal roof, gilded finial) and the Hall of Preserving Harmony (double-eaved hip-and-gable). Red columns and lattice doors, painted blue-green dougong brackets, carved balustrades with dragon-head spouts, the central stair with its carved dragon ramp. The axis runs 1.7 degrees west of north (bearing -1.7); the Taihedian faces south (+z). Layout from OSM (the halls' ways and the terrace's tiers 3 / 6 / 9 m, relation 8854306 and its neighbours).

- Triangles near / mid / far: 3783 / 1621 / 537; collision 302; asset 82.2 KB.
- LOD switch distances: 70 / 170 / 380 m.
- In game: world place `beijing_taihedian`, fit IoU 0.94, outline distance 2.70 m, ares worst RSP 27.2 ms at the four landmark cameras (30 fps).
- The three great halls on the Dragon Terrace; the rest of the palace stays generic OSM buildings (which render in the generator's default style).
