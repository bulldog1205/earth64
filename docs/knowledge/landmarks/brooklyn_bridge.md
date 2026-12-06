# Brooklyn Bridge

Tier 2 · bridge · New York, US (North America) · local name: Brooklyn Bridge (en)

## Location and orientation

- Centre: 40.70567, -73.99633 (OSM outline centre is 237 m away)
- Main axis bearing: 136.1° (osm way/375157262 min-area rectangle)
- OSM outline, minimum-area rectangle: 1050.7 m x 28.5 m, long side at 136.1°
- Main facade faces: n/a
- Wikidata: [Q125006](https://www.wikidata.org/wiki/Q125006) · Wikipedia: https://en.wikipedia.org/wiki/Brooklyn_Bridge · Commons: https://commons.wikimedia.org/wiki/Category:Brooklyn_Bridge
- OSM: [way 375157262](https://www.openstreetmap.org/way/375157262) (outline), [relation 14075750](https://www.openstreetmap.org/relation/14075750) (area); plus 37 road/path ways tagged with the same wikidata id (the deck lanes)

## Dimensions

- Height: 84.3 m · footprint: 26 x 1834 m · **does not fit 1:1** (see SM64 notes)
- tower above water: 84.3 m
- deck above water: 41 m
- arch top above deck: 36 m
- main span: 486.3 m
- total length: 1834 m
- deck width: 26 m
- arch openings per tower: 2 m
- main cables: 4 m
- Wikidata says: height [84.0], width [25.9], length [1825.45] (m)

## Materials and colours

- limestone, granite and Rosendale cement towers
- steel wire cables
- wood plank promenade
- tower stone: `#b9a98e`
- tower shadow: `#7d705c`
- cables: `#6e6a62`
- steel grey brown: `#8a7d68`
- promenade wood: `#8c6a46`
- water: `#41606e`

## Defining features (most recognisable first)

1. two massive stone towers each pierced by two tall gothic pointed arches
2. web of cables: 4 main cables with vertical suspenders plus diagonal stays radiating from the towers (criss-cross mesh)
3. elevated central wooden pedestrian promenade above the traffic lanes
4. cornice and gothic panelling at tower tops
5. long masonry approach ramps with arches over Manhattan/Brooklyn streets

- From far away: Two grey stone gothic towers with a fan of cables.
- At street level: Walking the promenade through the pointed arches, cable web all around.

## Surroundings

- East River
- DUMBO / Brooklyn Bridge Park at the east end
- City Hall area at the west end
- Manhattan Bridge 600 m NE

## How OSM maps it

- 37 highway/railway ways carry the wikidata tag (deck lanes; not listed)
- way 375157262: man_made=bridge, bridge=suspension, tourism=attraction, height=41, layer=3
- relation 14075750: type=bridge
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Road and footway ways with bridge=yes; towers maybe separate building/man_made ways. The generic generator draws only the road deck.

## Reference views

- From the promenade looking toward a tower with the cable web.
- From Brooklyn Bridge Park (Pier 1): side view of the whole span with the Manhattan skyline behind.
- Photos: https://commons.wikimedia.org/wiki/Category:Brooklyn_Bridge

## SM64 modelling notes

- Budget: near ~4000 tris, far ~300 tris
- Near LOD: towers 2 x 900 (arch openings), cable web as alpha quads
- Far LOD: towers + cable strips
- Geometry vs texture: Towers geometry; cable web texture (alpha) on large quads.
- Textures:
  - `bb_stone` 64x64: granite block courses
  - `bb_cable_web` 64x64: diagonal + vertical cable alpha
- Scale and gameplay: 1.8 km long: show one tower and the promenade at 1:1. Towers 84 m fit.

## Uncertain

- axis from OSM (runs roughly NW-SE)

## Sources

- https://en.wikipedia.org/wiki/Brooklyn_Bridge
- https://www.wikidata.org/wiki/Q125006
- https://www.openstreetmap.org/way/46177152
- https://www.openstreetmap.org/way/122660450
- https://www.openstreetmap.org/way/298734351
- Fame: 692548 English Wikipedia page views in 2025, 84 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/brooklyn_bridge.mjs` -> `web/assets/landmarks/brooklyn_bridge.e64lm` (80 KB); triangles near 4744 / mid 1968 / far 568, collision 378.
- Whole 1.5 km: Gothic towers (texture + passage vaults), four parabolic cables, the stays web (cut-out) near the towers, suspenders, promenade above the deck. Towers from OSM ways 1255363983 / 317352708.
- Sheets: out/look/landmarks/brooklyn_bridge_model.png; in game: out/look/landmarks/ingame_nyc_brooklyn_bridge.jpg (world places nyc_brooklyn_bridge).
