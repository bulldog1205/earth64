# Abraj Al-Bait (Makkah Royal Clock Tower)

Tier 2 · skyscraper · Mecca, SA (Asia) · local name: أبراج البيت (ar)

## Location and orientation

- Centre: 21.4189, 39.8264 (OSM outline centre is 88 m away)
- Main axis bearing: 109.8° (osm relation/12896421 min-area rectangle)
- OSM outline, minimum-area rectangle: 347.4 m x 226.2 m, long side at 109.8°
- Main facade faces: 0°
- Wikidata: [Q189476](https://www.wikidata.org/wiki/Q189476) · Wikipedia: https://en.wikipedia.org/wiki/The_Clock_Towers · Commons: https://commons.wikimedia.org/wiki/Category:Abraj_Al_Bait_Towers
- OSM: [way 958867174](https://www.openstreetmap.org/way/958867174) (outline), [relation 12896421](https://www.openstreetmap.org/relation/12896421) (outline)

## Dimensions

- Height: 601 m · footprint: 280 x 230 m · **does not fit 1:1** (see SM64 notes)
- podium top: 70 m
- clock centre: 400 m
- clock top: 450 m
- roof of tower: 530 m
- crescent top: 601 m
- side towers: 240 m
- clock face size: 43 m
- crescent height: 23 m
- tower count: 7 m
- Wikidata says: height [607.0] (m)

## Materials and colours

- concrete frame clad in beige stone and glass
- clock faces of composite with green and gold mosaic
- gold-coloured crescent finial
- stone: `#d8c8a6`
- glass: `#5c6b6e`
- clock face: `#f2efe6`
- clock trim green: `#1f6b45`
- gold: `#c9a24a`
- night green light: `#24d36a`

## Defining features (most recognisable first)

1. central clock tower much taller than the six surrounding hotel towers
2. four huge square clock faces (43 m) near the top, each with green surround and gold Arabic script above
3. tapering gilded spire above the clock with a giant golden crescent (23 m)
4. Big-Ben-like proportions: square shaft, clock stage, then a stepped crown and needle
5. six shorter towers (~240 m) in a cluster on a ~70 m shopping podium
6. beige stone facades with vertical window strips and Islamic arch tops

- From far away: A Big-Ben-shaped skyscraper with an enormous white clock and golden crescent towering over everything around.
- At street level: A podium wall of beige stone and arched glass facing the Masjid al-Haram plaza.

## Surroundings

- Masjid al-Haram directly north (the Kaaba ~ 300 m N)
- rocky hills around
- large plazas and pedestrian flows

## How OSM maps it

- way 958867174: building:part=residental, height=356, min_height=80, building:levels=120, roof:shape=flat, building:colour=#aca392, roof:colour=white, building:material=plaster
- relation 12896421: building=yes, height=601 meters, building:levels=120, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 210 (210 with height, max 601.0 m), colours #3d696b, #544c37, #5e454b, #786c57, #787d79, #897e62, #9b8278, #9e7c62
- Notes: Several building ways/relations (podium + towers); Wikidata has the OSM relation 12896421 for the complex.

## Reference views

- From the Masjid al-Haram courtyard looking south: clock tower above the mosque minarets.
- Distant city view at night: clock glowing green/white.
- Photos: https://commons.wikimedia.org/wiki/Category:Abraj_Al_Bait_Towers

## SM64 modelling notes

- Budget: near ~3500 tris, far ~400 tris
- Near LOD: 7 towers as tapered boxes with chamfers; clock stage with 4 recessed faces, crown tiers, needle and crescent
- Far LOD: cluster of boxes, clock faces as texture
- Geometry vs texture: Tower masses, clock stage setbacks and crescent as geometry; dials and windows as texture.
- Textures:
  - `abraj_clock_face` 64x64: white dial with green ring, black hands (IA or RGBA16)
  - `abraj_stone_windows` 64x64: beige stone with arched window strips
- Scale and gameplay: 601 m does not fit 1:1 (vertical room ~260 m): scale uniformly ~0.4 so it stays the tallest, keep ratio clock-centre/total = 0.67. Note: Mecca is closed to non-Muslims; treat respectfully, do not put gameplay objects on or around the Kaaba.

## Uncertain

- exact podium height and footprint of the complex
- clock centre height (~400 m) per sources

## Sources

- https://www.skyscrapercenter.com/building/makkah-royal-clock-tower/7
- https://en.wikipedia.org/wiki/The_Clock_Towers
- https://www.wikidata.org/wiki/Q189476
- https://www.openstreetmap.org/way/958867174
- https://www.openstreetmap.org/relation/12896421
- Fame: 426334 English Wikipedia page views in 2025, 60 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/abraj_al_bait.mjs` (Dec 2026). Abraj Al-Bait (the Makkah Royal Clock Tower), Mecca (2012): 601 m. The central clock tower -- a square stone shaft, the clock stage with four 43 m faces (white dials, green surround, gold script above), the stepped crown and the gilded spire with its 23 m crescent -- rising over six hotel towers (~240 m) on a 70 m shopping podium. Beige stone with vertical window strips and arched tops. Treated with respect: no gameplay spots on or near it. Podium and the clock tower's base from OSM (relation 12896421, way 958867174); the six towers' positions are approximate (OSM has no parts for them).

- Triangles near / mid / far: 1334 / 672 / 468; collision 92; asset 22.2 KB.
- LOD switch distances: 80 / 220 / 600 m.
- Uses `posPerM` (see engineering/landmarks.md, "The Asian set").
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `mecca_clock`, fit IoU 1.00, outline distance 0.98 m, ares worst RSP 20.0 ms at the four landmark cameras (30 fps).
- The six hotel towers are placed approximately (OSM maps no parts for them). No star or coins (a place of worship).
