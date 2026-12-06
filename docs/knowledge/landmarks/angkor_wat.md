# Angkor Wat

Tier 1 · temple · Siem Reap, KH (Asia) · local name: អង្គរវត្ត (km)

## Location and orientation

- Centre: 13.4125, 103.867 (OSM outline centre is 323 m away)
- Main axis bearing: 90° (curated)
- OSM outline, minimum-area rectangle: 1116.8 m x 896.1 m, long side at 90.5°
- Main facade faces: 270°
- Wikidata: [Q43473](https://www.wikidata.org/wiki/Q43473) · Wikipedia: https://en.wikipedia.org/wiki/Angkor_Wat · Commons: https://commons.wikimedia.org/wiki/Category:Angkor_Wat
- OSM: [way 1113380295](https://www.openstreetmap.org/way/1113380295) (area)

## Dimensions

- Height: 65 m · footprint: 1300 x 1500 m · **does not fit 1:1** (see SM64 notes)
- central tower above ground: 65 m
- central tower above 3rd level: 42 m
- third level platform: 13 m
- outer gallery: 5 m
- moat outer: [1500, 1300]
- moat width: 190 m
- outer wall: [1024, 802]
- third gallery outer: [187, 215]
- second gallery: [100, 115]
- central terrace: [60, 60]
- west causeway length: 250 m
- causeway width: 9.5 m

## Materials and colours

- grey-ochre sandstone blocks
- laterite (outer wall, foundations)
- sandstone: `#8c8170`
- sandstone light: `#b2a68f`
- lichen dark: `#4f4a40`
- laterite: `#8a5a3c`
- moat: `#5e7258`
- grass: `#6f8a45`
- palms: `#3d5a2c`

## Defining features (most recognisable first)

1. quincunx of 5 lotus-bud towers (prasats) on the stepped central pyramid, the central one tallest (65 m)
2. three concentric rectangular galleries, each higher than the last, with corner towers
3. lotus-bud tower profile: stacked diminishing tiers with leaf-shaped antefixes, giving a pine-cone outline
4. very steep stairs up to the third level (~70 degrees)
5. long west causeway with naga (serpent) balustrades crossing the moat to the west gopura
6. two reflecting ponds in front of the temple on the causeway axis
7. galleries with colonnaded open sides and carved bas-relief walls
8. wide square moat, 190 m, surrounding everything

- From far away: Five pine-cone towers on a stepped grey pyramid, reflected in a pond, wide flat galleries around.
- At street level: Grey sandstone colonnades and steps everywhere, carved apsaras, a steep staircase rising to the five towers.

## Surroundings

- moat (190 m wide)
- west causeway and gopura entrance
- libraries (two small cruciform buildings) along the inner causeway
- sugar palms and forest around
- Angkor Thom 1.7 km north

## How OSM maps it

- way 1113380295: historic=ruins, religion=buddhist, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 55 (50 with height, max 62.0 m)

## Reference views

- Sunrise from the north reflecting pool looking east: 5 towers silhouetted (3 visible as 5 overlap)
- From the west causeway entrance looking east
- Aerial view showing the concentric galleries inside the moat
- Photos: https://commons.wikimedia.org/wiki/Category:Angkor_Wat

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: central pyramid: 3 stepped platforms with gallery roofs (half-cylinder vaults as 4-segment), 5 towers as 16-tier stacked lathe (~500 each), stairs as ramps; west gopura + causeway separate module
- Far LOD: stepped boxes + 5 cones
- Geometry vs texture: Geometry: platforms, galleries, tower tiers, stairs, causeway. Texture: reliefs, pillars, antefix rows.
- Textures:
  - `khmer_sandstone_relief` 64x64: carved sandstone with apsara relief, grey-ochre with dark lichen
  - `khmer_colonnade` 64x32: square pillars with dark gaps (alpha)
  - `khmer_tower_tier` 32x32: tier band with leaf antefixes
- Scale and gameplay: Main temple ~200 m square fits a 300 m level at 1:1; moat and causeway need a bigger level. 65 m fits. Stairs to the top are a natural climb challenge (make them steps not slopes). Faces west: the spawn should be on the causeway.

## Uncertain

- outer wall and moat dimensions vary between sources by ~5 %

## Sources

- https://whc.unesco.org/en/list/668/
- https://en.wikipedia.org/wiki/Angkor_Wat
- https://www.wikidata.org/wiki/Q43473
- https://www.openstreetmap.org/way/1113380295
- Fame: 1270357 English Wikipedia page views in 2025, 140 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/angkor_wat.mjs` (Dec 2026). Angkor Wat, Siem Reap (12th century, Suryavarman II): the temple-mountain. Three concentric rectangular galleries, each level higher than the last: the outer (first) gallery with its colonnade and bas-relief walls on a 4 m plinth, extended to the west; the second gallery on its 11 m platform; the third level (Bakan) rising steeply to 23 m, its square gallery and cross galleries crowned by the quincunx of five lotus-bud towers (the central one 65 m, the corner ones 45 m), pine-cone outlines of receding tiers. Grey-ochre sandstone, dark lichen, corbelled stone roofs. The temple faces west (the model's -x). Levels, galleries and tower tiers from the OSM building:parts (relation 1535019 / 12094941 / 1648455 and the towers' parts, heights 4 / 11 / 23 / 43 / 62 m).

- Triangles near / mid / far: 4450 / 1916 / 804; collision 206; asset 95.1 KB.
- LOD switch distances: 70 / 180 / 400 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `angkor`, fit IoU 0.99, outline distance 0.21 m, ares worst RSP 29.8 ms at the four landmark cameras (30 fps).
- The moat, the outer enclosure wall and the west causeway lie outside the model (a 420 m place shows the temple core). The steep ceremonial stairs are visual (their walls collide); the modern east stair (37 degrees) is walkable.
