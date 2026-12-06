# Milan Cathedral (Duomo di Milano)

Tier 2 · church · Milan, IT (Europe) · local name: Duomo di Milano (it)

## Location and orientation

- Centre: 45.46409, 9.19192 (OSM outline centre is 34 m away)
- Main axis bearing: 90.5° (osm relation/18017026 min-area rectangle)
- OSM outline, minimum-area rectangle: 156.4 m x 88.6 m, long side at 90.5°
- Main facade faces: n/a
- Wikidata: [Q18068](https://www.wikidata.org/wiki/Q18068) · Wikipedia: https://en.wikipedia.org/wiki/Milan_Cathedral · Commons: https://commons.wikimedia.org/wiki/Category:Duomo_%28Milan%29
- OSM: [relation 18017026](https://www.openstreetmap.org/relation/18017026) (outline)

## Dimensions

- Height: 108.5 m · footprint: 92 x 158 m
- madonnina top: 108.5 m
- main spire base: 65 m
- roof terraces: 45 m
- facade top: 56 m
- spires: 135 m
- statues exterior: 3400 m
- madonnina height: 4.16 m
- Wikidata says: height [108.5] (m)

## Materials and colours

- Candoglia marble (pink-veined white)
- marble: `#eee5dc`
- marble pink: `#e2cdc4`
- marble shadow: `#b9ada6`
- madonnina gold: `#d4af37`
- roof marble: `#d8d0c7`
- piazza: `#b9b0a2`

## Defining features (most recognisable first)

1. bristling forest of 135 slender white marble spires (pinnacles) each topped by a statue
2. central tall openwork spire with the gilded Madonnina statue at the very top
3. wide five-aisled facade with Gothic pinnacles but Baroque/Neoclassical windows and portals
4. rows of flying buttresses and tracery along the sides
5. walkable marble roof terraces among the spires
6. pinkish-white marble everywhere

- From far away: A pale lace of needles over a wide body with one higher golden-tipped spire.
- At street level: The facade across the vast Piazza del Duomo, carved portals and statues.

## Surroundings

- Piazza del Duomo (large paved square to the W with the Vittorio Emanuele II equestrian statue)
- Galleria Vittorio Emanuele II to the north

## How OSM maps it

- relation 18017026: building=cathedral, historic=yes, amenity=place_of_worship, religion=christian, tourism=attraction, building:colour=lightgrey, building:material=marble, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 47 (43 with height, max 108.5 m), colours #417967, #cfcac6, #dcdbd8

## Reference views

- From the middle of the piazza looking E at the facade.
- On the roof terraces among the spires.
- Photos: https://commons.wikimedia.org/wiki/Category:Duomo_%28Milan%29

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: body with buttress fins, 135 spires instanced (low-poly pinnacle ~20 tris each), central spire, facade with portals
- Far LOD: body prism + spire comb texture strip
- Geometry vs texture: Instanced spires are geometry near; far uses an alpha comb strip.
- Textures:
  - `milan_spire_row` 64x64: row of white pinnacles, alpha
  - `milan_tracery` 64x64: gothic tracery window
  - `candoglia_marble` 32x32: pink-white marble
- Scale and gameplay: Fits 1:1 (108.5 m). The roof terraces among the spires are a superb platforming area.

## Uncertain

- Axis/front not set: the facade faces roughly WNW onto the piazza; use the OSM outline.

## Model notes

`tools/landmarks/models/milan_cathedral.mjs` -> `web/assets/landmarks/milan_cathedral.e64lm` (75 KB): near 3121 / mid 1625 / far 685 triangles, 284 collision triangles.

- Modelled: the outline's walls to 24 m with traceried bays, the stepped marble terraces (outer and inner aisles, clerestory, nave roof; walkable), about a hundred pinnacles on the buttress rows each with a statue, the flying buttresses, the transept and the apse, the facade's five parts with six pinnacled buttresses and Baroque portals, the tiburio with its pinnacles, the openwork main spire and the gilded Madonnina (108.5 m).
- Simplified / left out: pinnacles in mid / far are thinned to every other bay; the facade's sculpture is painted.
- Frame and fit: x along the nave (east), the facade at -x, bearing 0.5; footprint = OSM relation 18017026 (tools/landmarks/data/milan_cathedral_outline.json).
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/Milan_Cathedral
- https://www.wikidata.org/wiki/Q18068
- https://www.openstreetmap.org/relation/18017026
- Fame: 390726 English Wikipedia page views in 2025, 78 Wikipedia language editions
