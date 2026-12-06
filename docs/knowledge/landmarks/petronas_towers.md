# Petronas Twin Towers

Tier 1 · skyscraper · Kuala Lumpur, MY (Asia) · local name: Menara Berkembar Petronas (ms)

## Location and orientation

- Centre: 3.15785, 101.71165 (OSM outline centre is 17 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 164.6 m x 82.9 m, long side at 49.5°
- Main facade faces: n/a
- Wikidata: [Q83063](https://www.wikidata.org/wiki/Q83063) · Wikipedia: https://en.wikipedia.org/wiki/Petronas_Towers · Commons: https://commons.wikimedia.org/wiki/Category:Petronas_Towers
- OSM: [way 279944536](https://www.openstreetmap.org/way/279944536) (outline)

## Dimensions

- Height: 451.9 m · footprint: 46 x 46 m · **does not fit 1:1** (see SM64 notes)
- roof 88f: 375 m
- skybridge: 170 m
- spire tip: 451.9 m
- pinnacle length: 73.5 m
- tower plan diameter: 46.2 m
- tower centre spacing: 102 m
- skybridge length: 58.4 m
- skybridge floors: 41-42
- floors: 88 m
- setbacks: 6 m
- annex bustle height: 44 floors
- Wikidata says: height [452.02] (m)

## Materials and colours

- stainless steel cladding
- laminated glass
- high-strength concrete
- steel: `#c8ccd0`
- steel shadow: `#7b8189`
- glass: `#5d6e7e`
- glass light: `#9aa9b5`
- pinnacle: `#d6d8da`
- bridge: `#a6adb4`

## Defining features (most recognisable first)

1. two identical towers, plan = 8-pointed star (two rotated squares) with arcs between the points: 16 lobes, Islamic motif
2. skybridge between them at floors 41-42 (170 m) with a two-legged inverted V support
3. telescoping profile: 6 setbacks, each tier with ribbed stainless bands and horizontal sunshades
4. long pinnacle spire with stacked rings and a sphere, 73.5 m
5. horizontal strip windows with bright steel sun-shade fins giving a ribbed look
6. smaller round "bustle" annex tower attached to each main tower (44 floors)
7. Suria KLCC mall podium at the base

- From far away: Two silver ribbed rockets side by side, joined by a small bridge below half height, needle tops.
- At street level: Shining steel fluted columns rising straight up from a mall podium; the bridge seen far overhead.

## Surroundings

- KLCC Park with lake and fountains to the south-east
- Suria KLCC mall podium
- Jalan Ampang to the north

## How OSM maps it

- way 279944536: building=office, tourism=attraction, layer=1
- building:part ways within 250 m of the Wikidata point: 37 (36 with height, max 452.0 m)

## Reference views

- From KLCC park lake looking north-west: both towers with the bridge, fountains in front
- Night view lit silver
- Photos: https://commons.wikimedia.org/wiki/Category:Petronas_Towers

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: each tower a 32-vertex star-lobed lathe per tier (6 tiers + crown rings) ~2000 tris, pinnacle 300, bridge 200, bustles
- Far LOD: 16-sided prisms per tier, needle as 4-sided
- Geometry vs texture: Geometry: lobed plan, setbacks, crown rings, pinnacle, bridge+V legs. Texture: window bands.
- Textures:
  - `petronas_ribbed_steel` 64x64: horizontal steel sunshade bands over dark blue glass
  - `steel_ring` 32x32: bright stainless highlight
- Scale and gameplay: 452 m: scale uniformly to fit the vertical room (factor ~0.55 at 1:1), keep bridge at 0.376 of height. Spacing between towers must stay to scale relative to their width.

## Uncertain

- tower orientation: the two towers stand roughly NW-SE; take the axis from OSM outlines

## Sources

- https://en.wikipedia.org/wiki/Petronas_Towers
- https://www.petronastwintowers.com.my/
- https://www.wikidata.org/wiki/Q83063
- https://www.openstreetmap.org/way/279944536
- Fame: 587535 English Wikipedia page views in 2025, 90 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/petronas_towers.mjs` (Dec 2026). Petronas Towers, Kuala Lumpur (1998, César Pelli): two identical 88-storey towers (451.9 m with the pinnacles), their plan an eight-pointed star (two squares turned 45 degrees, the inner corners filled with round lobes: 16 lobes, the Islamic Rub el Hizb), clad in ribbed stainless steel with horizontal sunshades over blue-grey glass. Six setbacks above floor 60; a crown of rings and vertical fins; the 73.5 m pinnacle with its sphere; the double-deck skybridge at floors 41-42 (170 m) on its inverted-V legs; a smaller round "bustle" tower (44 floors) on the north-west side of each. Towers along the model x axis (bearing -40.4: T1 south-west, T2 north-east), the bustles at -z. Layout from OSM (way 279944536, the tower and bustle parts with heights).

- Triangles near / mid / far: 4220 / 1976 / 830; collision 170; asset 91.8 KB.
- LOD switch distances: 60 / 170 / 420 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `kl_petronas`, fit IoU 0.89, outline distance 1.32 m, ares worst RSP 22.6 ms at the four landmark cameras (30 fps).
