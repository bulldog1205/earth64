# Abu Simbel temples

Tier 2 · temple · Abu Simbel, EG (Africa) · local name: أبو سمبل (ar)

## Location and orientation

- Centre: 22.33694, 31.62556 (OSM outline centre is 34 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 428.3 m x 317.0 m, long side at 54.3°
- Main facade faces: 105°
- Wikidata: [Q134140](https://www.wikidata.org/wiki/Q134140) · Wikipedia: https://en.wikipedia.org/wiki/Abu_Simbel · Commons: https://commons.wikimedia.org/wiki/Category:Abu_Simbel_temples
- OSM: [way 594065767](https://www.openstreetmap.org/way/594065767) (area)

## Dimensions

- Height: 30 m · footprint: 38 x 60 m
- colossi: 20 m
- facade top: 30 m
- baboon frieze: 30 m
- great temple facade width: 35 m
- small temple facade width: 28 m
- small temple statues: 10 m
- distance between temples: 150 m

## Materials and colours

- sandstone cut from the original cliff and reassembled on an artificial concrete-domed hill (1964-68)
- sandstone: `#d4a373`
- shadow: `#94653e`
- lake: `#2f6f8f`
- desert: `#e0c08b`

## Defining features (most recognisable first)

1. four seated colossi of Ramesses II (20 m) along the facade, the second from the left broken with head and torso lying at its feet
2. flat trapezoidal facade (pylon-like, slightly sloping) cut into the hill with a dark central doorway
3. a niche above the door with the falcon-headed Ra-Horakhty
4. row of 22 seated baboons along the cornice at the top
5. small figures of family members standing between the colossi legs
6. Small Temple (Hathor/Nefertari) ~ 150 m north: six 10 m standing statues between buttresses
7. both set into a rocky hillside facing Lake Nasser

- From far away: Four seated giants carved into a sandy hill by a lake.
- At street level: Feet and knees of 20 m statues, hieroglyph-covered thrones.

## Surroundings

- Lake Nasser in front (E)
- open forecourt
- artificial hill behind (the temples were moved 65 m up)

## How OSM maps it

- way 594065767: historic=archaeological_site, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 2 (0 with height)
- Notes: Likely two ways (historic=archaeological_site/building) for the two temples; Wikidata item covers both.

## Reference views

- Frontal from the forecourt at sunrise.
- Oblique from the lake shore showing both temples.
- Photos: https://commons.wikimedia.org/wiki/Category:Abu_Simbel_temples

## SM64 modelling notes

- Budget: near ~5000 tris, far ~300 tris
- Near LOD: each colossus ~900 tris
- Far LOD: facade card + hill
- Geometry vs texture: Colossi as geometry (fused into the facade), hieroglyphs and baboons in texture.
- Textures:
  - `abu_simbel_stone` 64x64: sandstone with hieroglyph panels
  - `baboon_frieze` 32x32: row of seated baboons, IA alpha
- Scale and gameplay: Fits 1:1. Colossi laps are platforms; the broken head on the ground makes a natural obstacle.

## Uncertain

- front_deg ~105 (faces E-SE over the lake; aligned so the sun reaches the sanctuary on 22 Feb/22 Oct)
- exact facade height quoted 30-33 m

## Sources

- https://whc.unesco.org/en/list/88
- https://en.wikipedia.org/wiki/Abu_Simbel
- https://www.wikidata.org/wiki/Q134140
- https://www.openstreetmap.org/way/594065767
- Fame: 263515 English Wikipedia page views in 2025, 94 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/abu_simbel.mjs` -> `web/assets/landmarks/abu_simbel.e64lm` (41 KB); triangles near 1386 / mid 903 / far 756, collision 50.
- Facade with four seated colossi (one broken, torso on the ground), frieze, Ra-Horakhty niche, the relocation mound as a dome; placed by its anchor.
- Sheets: out/look/landmarks/abu_simbel_model.png; in game: out/look/landmarks/ingame_egypt_abu_simbel.jpg (world places egypt_abu_simbel).
