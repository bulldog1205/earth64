# Sensō-ji and Kaminarimon

Tier 2 · temple · Tokyo (Asakusa), JP (Asia) · local name: 浅草寺 / 雷門 (ja)

## Location and orientation

- Centre: 35.71456, 139.79664 (OSM outline centre is 46 m away)
- Main axis bearing: 0° (curated)
- OSM outline, minimum-area rectangle: 510.1 m x 324.1 m, long side at 23.2°
- Main facade faces: 180°
- Wikidata: [Q615183](https://www.wikidata.org/wiki/Q615183) · Wikipedia: https://en.wikipedia.org/wiki/Sens%C5%8D-ji · Commons: https://commons.wikimedia.org/wiki/Category:Sensoji
- OSM: [way 173154847](https://www.openstreetmap.org/way/173154847) (area)

## Dimensions

- Height: 53.3 m · footprint: 100 x 350 m · **does not fit 1:1** (see SM64 notes)
- five storey pagoda: 53.3 m
- main hall: 29.4 m
- hozomon: 22.7 m
- kaminarimon: 11.7 m
- kaminarimon lantern: 3.9 m
- nakamise street length: 250 m
- kaminarimon width: 11.4 m

## Materials and colours

- vermilion-painted reinforced concrete (post-war rebuild) styled as timber
- dark grey / titanium roof tiles
- vermilion: `#c23a2b`
- roof: `#3f4246`
- roof titanium: `#5b6065`
- lantern red: `#c3261f`
- lantern text: `#1d1a1a`
- plaster white: `#efece6`
- gold: `#c9a03c`

## Defining features (most recognisable first)

1. Kaminarimon (Thunder Gate): vermilion gate with a giant red paper lantern (3.9 m) marked 雷門 in black
2. Nakamise-dōri: 250 m shopping street of small red-roofed stalls leading north
3. Hōzōmon: two-storey vermilion gate with three more giant lanterns
4. main hall (Hondō) with a huge steep hip-and-gable roof
5. five-storey vermilion pagoda (53 m) west of the axis
6. incense burner (jōkōro) in front of the main hall

- From far away: Big steep dark roof of the main hall next to a red five-storey pagoda; Skytree behind.
- At street level: Red gate with an enormous red lantern, a street of shops leading to a second red gate.

## Surroundings

- Asakusa district, Kaminarimon-dōri to the south
- Sumida river ~300 m east
- Tokyo Skytree visible 1.5 km east

## How OSM maps it

- way 173154847: amenity=place_of_worship, religion=buddhist, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- Kaminarimon from Kaminarimon-dōri looking north at the lantern
- Down Nakamise towards Hōzōmon with the pagoda left
- Photos: https://commons.wikimedia.org/wiki/Category:Sensoji

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Geometry: gates, roofs with curved eaves, pagoda tiers, lanterns as 8-sided barrels. Texture: tiles, lattice, text.
- Textures:
  - `jp_vermilion_wood` 32x32: vermilion painted timber with dark grain
  - `jp_roof_tile_grey` 64x64: dark grey kawara tiles
  - `kaminarimon_lantern` 32x64: red lantern with 雷門 (bake text, CI4)
- Scale and gameplay: All < 60 m: 1:1. Nakamise is a perfect linear run; lanterns are great star props.

## Sources

- https://www.senso-ji.jp/
- https://en.wikipedia.org/wiki/Sens%C5%8D-ji
- https://www.wikidata.org/wiki/Q615183
- https://www.openstreetmap.org/way/173154847
- Fame: 136213 English Wikipedia page views in 2025, 32 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/sensoji.mjs` (Dec 2026). Sensō-ji, Asakusa, Tokyo (rebuilt 1958-73): the main hall (Hondō) under its huge steep hip-and-gable roof of grey tiles over the vermilion body, the two-storey Hōzōmon gate with its three giant red lanterns, the vermilion five-storey pagoda (53 m) west of the axis with its bronze sōrin spire, the incense burner before the hall. (Kaminarimon, 250 m south at the end of Nakamise, is not part of this model.) Positions from OSM (本殿 way 91008673, 宝蔵門 way 573271561, 五重塔 way 173154770). Faces south (+z).

- Triangles near / mid / far: 1916 / 904 / 234; collision 60; asset 40.7 KB.
- LOD switch distances: 60 / 150 / 320 m.
- In game: world place `tokyo_sensoji`, ares worst RSP 21.5 ms at the four landmark cameras (30 fps).
- Kaminarimon (250 m south) is not part of the model. The suite's street / close / mid cameras are blocked by the neighbouring buildings; the overview shows it.
