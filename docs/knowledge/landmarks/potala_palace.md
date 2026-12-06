# Potala Palace

Tier 2 · palace · Lhasa, CN (Asia) · local name: པོ་ཏ་ལ། (bo), 布达拉宫 (zh)

## Location and orientation

- Centre: 29.6578, 91.1172 (OSM outline centre is 39 m away)
- Main axis bearing: 79.8° (osm way/31475419 min-area rectangle)
- OSM outline, minimum-area rectangle: 379.8 m x 102.7 m, long side at 79.8°
- Main facade faces: 180°
- Wikidata: [Q71229](https://www.wikidata.org/wiki/Q71229) · Wikipedia: https://en.wikipedia.org/wiki/Potala_Palace · Commons: https://commons.wikimedia.org/wiki/Category:Potala_Palace
- OSM: [way 31475419](https://www.openstreetmap.org/way/31475419) (outline), [way 176772035](https://www.openstreetmap.org/way/176772035) (area)

## Dimensions

- Height: 117 m · footprint: 350 x 400 m · **does not fit 1:1** (see SM64 notes)
- above valley: 117 m
- red palace top: 117 m
- storeys: 13 m
- east west: 400 m
- north south: 350 m
- wall base thickness: 5 m
- Wikidata says: height [117.0], width [350.0], length [400.0] (m)

## Materials and colours

- rammed earth and stone, whitewashed
- red-painted upper walls
- tamarisk-twig (penbey) frieze
- gilded copper roofs
- white palace: `#efece3`
- red palace: `#8e2a22`
- penbey frieze: `#5a2320`
- window black: `#1f1a18`
- gold roof: `#d2a23b`
- rock: `#8b7c66`

## Defining features (most recognisable first)

1. massive white palace wings climbing the Marpo Ri hill with a red central block (Red Palace) on top
2. battered (inward-sloping) walls with rows of small trapezoidal windows framed in black
3. dark maroon penbey band along the top of the walls
4. gilded Chinese-style roofs and gold victory banners on the Red Palace
5. zigzag staircases ramping up the south face
6. yellow-painted drying wall section (Yellow building) at one side

- From far away: Huge white fortress on a hill with a red block on top and little gold roofs.
- At street level: Towering white sloping wall with tiny black windows and zigzag stairs above Potala Square.

## Surroundings

- Potala Palace Square to the south
- Lhasa valley, Kyichu river south
- Chakpori hill to the south-west

## How OSM maps it

- way 31475419: building=palace, historic=building
- way 176772035: historic=castle, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From Potala Square looking north
- From Chakpori hill (50-yuan note view) looking north-east
- Photos: https://commons.wikimedia.org/wiki/Category:Potala_Palace

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Geometry: stepped battered blocks following the hill, stairs, gold roofs. Texture: windows, frieze.
- Textures:
  - `tibet_window_white` 64x64: whitewashed wall with black trapezoid window frames
  - `tibet_window_red` 64x64: same on red
  - `penbey_band` 64x16: dark maroon twig frieze with gold discs
- Scale and gameplay: 117 m including the hill: building sits on terrain; place on the DEM and let lower wings follow the slope. 400 m wide: the full facade needs a > 400 m level.

## Sources

- https://whc.unesco.org/en/list/707/
- https://en.wikipedia.org/wiki/Potala_Palace
- https://www.wikidata.org/wiki/Q71229
- https://www.openstreetmap.org/way/31475419
- https://www.openstreetmap.org/way/176772035
- Fame: 245587 English Wikipedia page views in 2025, 85 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/potala_palace.mjs` (Dec 2026). The Potala Palace, Lhasa (1645-1694): the fortress-palace climbing the Marpo Ri, 400 m wide, 117 m above the valley. Massive white battered walls (leaning inwards) with rows of small black-framed trapezoid windows and the dark maroon penbey band at their tops: the White Palace (east) and the western wings stepping down the hill, the Red Palace crowning the centre with its gilded Chinese-style roofs and victory banners, the yellow building in the west. The terrain is kept (flatten off): the base walls reach down into the hill; the model's level is the rock under the Red Palace (groundRing). Outline from OSM (way 31475419; bearing -10.2).

- Triangles near / mid / far: 2605 / 1344 / 255; collision 255; asset 46.4 KB.
- LOD switch distances: 70 / 180 / 420 m.
- Uses `flatten` (see engineering/landmarks.md, "The Asian set").
- Uses `groundRing` (see engineering/landmarks.md, "The Asian set").
- In game: world place `lhasa_potala`, fit IoU 0.99, outline distance 0.18 m, ares worst RSP 22.0 ms at the four landmark cameras (30 fps).
- A blocky interpretation; the walls reach 95 m into the hill and rely on the DEM to show the right part. The suite's cameras (street inside a wall, the hill in front) frame it badly; the overview shows it.
