# Dome of the Rock

Tier 1 · shrine · Jerusalem (Old City), PS (Asia) · local name: قبة الصخرة (ar), כיפת הסלע (he)

## Location and orientation

- Centre: 31.778, 35.2354 (OSM outline centre is 10 m away)
- Main axis bearing: 81.7° (osm way/4709536 square-ish outline: edge bearing, 90-degree symmetric)
- OSM outline, minimum-area rectangle: 49.3 m x 48.9 m, long side at 81.7°
- Main facade faces: 180°
- Wikidata: [Q172077](https://www.wikidata.org/wiki/Q172077) · Wikipedia: https://en.wikipedia.org/wiki/Dome_of_the_Rock · Commons: https://commons.wikimedia.org/wiki/Category:Dome_of_the_Rock
- OSM: [way 4709536](https://www.openstreetmap.org/way/4709536) (outline)

## Dimensions

- Height: 35.3 m · footprint: 54 x 54 m
- outer walls: 11 m
- drum top: 22 m
- dome top: 35.3 m
- crescent finial: 37 m
- octagon side: 20.6 m
- octagon across: 54 m
- dome diameter: 20.2 m
- drum windows: 16 m
- outer wall windows per side: 5 m
- doors: 4 m

## Materials and colours

- gilded dome (gold-leaf / anodised aluminium-bronze since 1965, re-gilded 1993)
- Ottoman blue tiles on the upper outer walls
- marble panels on the lower walls
- gold: `#d8a93a`
- gold shade: `#9b7425`
- tile blue: `#2c5fa4`
- tile turquoise: `#3b97b0`
- tile white: `#e9ece6`
- marble: `#e3ddd0`
- platform stone: `#cfc3a8`
- calligraphy band: `#1f3d7a`

## Defining features (most recognisable first)

1. golden hemispherical dome on a cylindrical drum, the drum ringed by 16 windows and blue tiling
2. regular octagonal base, each side 20.6 m, walls clad in blue-and-white Ottoman tiles above and marble below
3. calligraphy band (blue with white script) around the top of the octagon
4. 5 pointed-arch windows per side (with 7 blind arches), crenellated parapet line
5. 4 entrance porches at the cardinal points
6. stands on the raised stone platform of the Haram al-Sharif / Temple Mount with arcades (qanatir) at the top of the stairs
7. small Dome of the Chain just east

- From far away: Gold half-ball on a blue octagonal drum, dominating the Old City skyline.
- At street level: Blue tile walls with patterned panels and arches, golden dome overhead, wide paved platform with arcades.

## Surroundings

- Temple Mount / Haram al-Sharif platform (~140 x 480 m esplanade of the compound)
- Al-Aqsa Mosque to the south
- Western Wall below the platform to the south-west
- Mount of Olives to the east

## How OSM maps it

- way 4709536: building=mosque, amenity=place_of_worship, religion=muslim, tourism=attraction, height=17, roof:shape=pyramidal, roof:height=6, building:colour=blue, roof:colour=#707090
- building:part ways within 250 m of the Wikidata point: 20 (18 with height, max 35.0 m), colours #b6cab2, blue

## Reference views

- From the Mount of Olives looking west: gold dome over the Old City walls
- From the platform south arcade looking north
- Photos: https://commons.wikimedia.org/wiki/Category:Dome_of_the_Rock

## SM64 modelling notes

- Budget: near ~3000 tris, far ~300 tris
- Near LOD: octagon walls with window recesses, drum 32-segment, dome 32x8 hemisphere, 4 porches, platform arcades separate
- Far LOD: octagon + cylinder + hemisphere
- Geometry vs texture: Geometry: octagon, drum, dome, porches, parapet. Texture: tiles, windows, calligraphy.
- Textures:
  - `ottoman_tile_blue` 64x64: blue/turquoise/white geometric tile panel
  - `arabic_calligraphy_band` 64x16: white script on deep blue band
  - `dome_gold` 32x32: gold with ribbing (or vertex-coloured gold with env map look)
- Scale and gameplay: Small (35 m): fits 1:1. Sacred site: no gameplay on/inside the dome, no coins on it; keep it a respectful backdrop and avoid placing enemies on the platform.

## Uncertain

- country: Wikidata lists it under the State of Palestine; East Jerusalem is Israeli-administered and its status is disputed. Street culture there follows the trilingual Hebrew/Arabic/English signage of the IL page
- dome is gilded aluminium-bronze sheeting with gold leaf (1993 restoration)

## Sources

- https://en.wikipedia.org/wiki/Dome_of_the_Rock
- https://whc.unesco.org/en/list/148/
- https://www.wikidata.org/wiki/Q172077
- https://www.openstreetmap.org/way/4709536
- Fame: 578479 English Wikipedia page views in 2025, 87 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/dome_of_the_rock.mjs` (Dec 2026). Dome of the Rock (Qubbat as-Sakhra), Jerusalem (691/692, re-tiled under Suleiman, gilded 1965 / 1993): a regular octagon (sides 20.6 m, walls 12 m) clad in marble below and blue-turquoise-white Ottoman tiles above, a blue calligraphy band round the top, five pointed windows on each side; a low lead roof up to the drum (16 windows, tiles, a calligraphy band) and the gilded dome (20 m across, 35.3 m) with its crescent finial (37 m); four entrance porches with arcades at the doors. Octagon from OSM (way 4709536): its flats face 81.7 / 171.7 ... (bearing -8.3: the model's +z door is the south one, the Qibla side).

- Triangles near / mid / far: 2000 / 630 / 318; collision 148; asset 39.9 KB.
- LOD switch distances: 50 / 130 / 280 m.
- In game: world place `jerusalem_dome`, fit IoU 0.95, outline distance 0.56 m, ares worst RSP 22.2 ms at the four landmark cameras (30 fps).
