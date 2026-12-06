# St Mark's Campanile

Tier 2 · tower · Venice, IT (Europe) · local name: Campanile di San Marco (it)

## Location and orientation

- Centre: 45.43394, 12.33903 (OSM outline centre is 14 m away)
- Main axis bearing: 160.2° (osm way/252637693 min-area rectangle)
- OSM outline, minimum-area rectangle: 13.4 m x 12.4 m, long side at 160.2°
- Main facade faces: n/a
- Wikidata: [Q754194](https://www.wikidata.org/wiki/Q754194) · Wikipedia: https://en.wikipedia.org/wiki/St_Mark%27s_Campanile · Commons: https://commons.wikimedia.org/wiki/Category:Campanile_of_St._Mark%27s_Basilica_%28Venice%29
- OSM: [node 7578687313](https://www.openstreetmap.org/node/7578687313) (node), [way 252637693](https://www.openstreetmap.org/way/252637693) (outline)

## Dimensions

- Height: 98.6 m · footprint: 12 x 12 m
- brick shaft top: 50 m
- belfry top: 58 m
- attic top: 66 m
- spire base: 70 m
- angel top: 98.6 m
- shaft side: 12 m
- belfry arches per side: 4 m
- Wikidata says: height [98.6] (m)

## Materials and colours

- red brick shaft
- Istrian stone belfry
- copper-green spire
- gilded angel
- brick: `#a9573f`
- brick shadow: `#7c3f2e`
- istrian stone: `#ece6d8`
- spire green: `#6f9887`
- angel gold: `#d4af37`
- loggetta marble: `#d9c7b0`

## Defining features (most recognisable first)

1. tall plain square red-brick shaft with shallow vertical pilaster strips (5 per side)
2. white stone belfry with four arched openings per side
3. attic cube above with relief lions of St Mark and the figure of Venice
4. green pyramidal spire topped by a golden weathervane angel (Gabriel)
5. small marble Loggetta at the base facing the basilica

- From far away: A red-brick shaft with a white belfry and green pointed cap, the tallest thing in Venice, by the lagoon.
- At street level: Plain brick rising from the piazza paving, the Loggetta bronze gates.

## Surroundings

- Piazza San Marco (W), Piazzetta (S) opening to the lagoon
- St Mark's Basilica to the NE
- Doge's Palace SE

## How OSM maps it

- node 7578687313: tourism=viewpoint, height=98.6
- way 252637693: building=yes, man_made=tower, tower:type=bell_tower, tower:construction=brick, historic=yes, tourism=attraction, height=98.6
- building:part ways within 250 m of the Wikidata point: 230 (153 with height, max 74.6 m), colours #B87A6D, #F0E0C9, black, white
- Notes: Tagged with the wikidata id: node 7578687313 (height=98.6); way 252637693 (building=yes, man_made=tower, historic=yes, height=98.6). 230 building:part ways within 250 m (153 with height).

## Reference views

- From the lagoon/San Giorgio Maggiore looking N: campanile with the Doge's Palace.
- From the piazza west end looking E.
- Photos: https://commons.wikimedia.org/wiki/Category:Campanile_of_St._Mark%27s_Basilica_%28Venice%29

## SM64 modelling notes

- Budget: near ~2000 tris, far ~150 tris
- Near LOD: shaft with pilaster strips, belfry with open arches, attic, spire pyramid, angel quad
- Far LOD: box + pyramid
- Geometry vs texture: Shaft, belfry openings and spire geometry; lion reliefs texture.
- Textures:
  - `venice_brick` 32x32: red brick
  - `campanile_belfry` 64x32: white arched belfry, alpha
- Scale and gameplay: Fits 1:1; a simple tall climb with a belfry viewing deck.

## Model notes

`tools/landmarks/models/st_marks_campanile.mjs` -> `web/assets/landmarks/st_marks_campanile.e64lm` (7 KB): near 358 / mid 244 / far 188 triangles, 20 collision triangles.

- Modelled: the 12 m brick shaft with five pilaster strips per face to 50 m, the white belfry with four arches per side, the attic with the lion relief, the green pyramidal spire and the golden angel at 98.6 m, the Loggetta at the foot.
- Simplified / left out: the belfry is closed (dark arches); the lion and Venice figure are painted.
- Frame and fit: the shaft's centre (OSM way 252637693, recentred 11 m), faces along x / z, bearing 70.2.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/St_Mark%27s_Campanile
- https://www.wikidata.org/wiki/Q754194
- https://www.openstreetmap.org/node/7578687313
- https://www.openstreetmap.org/way/252637693
- Fame: 68815 English Wikipedia page views in 2025, 36 Wikipedia language editions
