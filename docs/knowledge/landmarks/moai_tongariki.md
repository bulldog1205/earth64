# Ahu Tongariki

Tier 2 · monument · Easter Island (Rapa Nui), CL (Oceania) · local name: Ahu Tongariki (rap), Ahu Tongariki (es)

## Location and orientation

- Centre: -27.12583, -109.27694 (OSM outline centre is 6 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 218.0 m x 17.9 m, long side at 31.1°
- Main facade faces: 300°
- Wikidata: [Q3448354](https://www.wikidata.org/wiki/Q3448354) · Wikipedia: https://en.wikipedia.org/wiki/Ahu_Tongariki · Commons: https://commons.wikimedia.org/wiki/Category:Ahu_Tongariki
- OSM: [way 221696391](https://www.openstreetmap.org/way/221696391) (area)

## Dimensions

- Height: 8.7 m · footprint: 10 x 100 m
- tallest moai: 8.7 m
- platform: 2 m
- moai count: 15 m
- platform length: 100 m
- pukao count: 1 m

## Materials and colours

- volcanic tuff (moai)
- basalt (ahu platform)
- red scoria (pukao topknot)
- tuff: `#6e665a`
- tuff light: `#8c8272`
- basalt: `#3f3d3a`
- pukao red: `#8f4a35`
- grass: `#7a9a50`
- ocean: `#2d5f8a`

## Defining features (most recognisable first)

1. row of 15 moai of different sizes on a long stone platform (ahu)
2. large heads with heavy brows, long noses, elongated ears, thin pursed lips, arms carved along the sides
3. backs to the sea, faces looking inland
4. one moai wears a red pukao (topknot)
5. Rano Raraku volcano quarry rising behind/inland

- From far away: A line of stone heads on a platform by the sea.
- At street level: Weathered grey-brown figures towering over grass.

## Surroundings

- Pacific ocean behind (SE)
- grass plain
- Rano Raraku crater 1 km W

## How OSM maps it

- way 221696391: historic=monument, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Way along the ahu; moai may be nodes.

## Reference views

- From the front (inland) at sunrise with the sun behind the row.
- Photos: https://commons.wikimedia.org/wiki/Category:Ahu_Tongariki

## SM64 modelling notes

- Budget: near ~4000 tris, far ~200 tris
- Near LOD: 15 moai ~250 tris each + platform
- Far LOD: row of blocks
- Geometry vs texture: Faces geometry.
- Textures:
  - `moai_tuff` 64x64: pitted volcanic tuff with lichen
- Scale and gameplay: Fits 1:1; head tops are a jumping chain.

## Uncertain

- front_deg ~300 (faces inland NW); platform length ~100 m

## Sources

- https://en.wikipedia.org/wiki/Ahu_Tongariki
- https://www.wikidata.org/wiki/Q3448354
- https://www.openstreetmap.org/way/221696391
- Fame: 25020 English Wikipedia page views in 2025, 19 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/moai_tongariki.mjs` -> `web/assets/landmarks/moai_tongariki.e64lm` (86 KB); triangles near 4596 / mid 2308 / far 324, collision 162.
- Fifteen moai (heights 5.6-8.7 m) with face relief via loft angles, one pukao, on the ahu with its ramp; placed by the anchor (the OSM way is the site area).
- Sheets: out/look/landmarks/moai_tongariki_model.png; in game: out/look/landmarks/ingame_rapanui_tongariki.jpg (world places rapanui_tongariki).
