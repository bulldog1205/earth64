# Cathedral of Lima

Tier 3 · church · Lima, PE (South America) · local name: Catedral Basílica Metropolitana de Lima (es)

## Location and orientation

- Centre: -12.04647, -77.03004 (OSM outline centre is 33 m away)
- Main axis bearing: 123.6° (osm relation/8531715 min-area rectangle)
- OSM outline, minimum-area rectangle: 105.6 m x 77.1 m, long side at 123.6°
- Main facade faces: 300°
- Wikidata: [Q2446793](https://www.wikidata.org/wiki/Q2446793) · Wikipedia: https://en.wikipedia.org/wiki/Metropolitan_Cathedral_of_Lima · Commons: https://commons.wikimedia.org/wiki/Category:Cathedral_of_Lima
- OSM: [relation 8531715](https://www.openstreetmap.org/relation/8531715) (outline)

## Dimensions

- Height: 50 m · footprint: 50 x 100 m
- towers: 50 m
- facade: 25 m

## Materials and colours

- stone portal and brick/quincha (wood-mud) towers rendered and painted
- facade: `#d9c4a0`
- trim: `#efe8d8`
- tower caps: `#4a4f55`
- balconies wood: `#5b3a25`
- plaza: `#bfb7a6`

## Defining features (most recognisable first)

1. twin neoclassical bell towers with dark slate-coloured spire caps
2. central Renaissance/Baroque stone portal with a carved retablo-like facade
3. sand-yellow body with white trim
4. adjacent Archbishop's Palace with elaborate dark wooden Lima balconies
5. on the east side of Plaza Mayor (Plaza de Armas) with its bronze fountain

- From far away: Twin towers over a colonial square.
- At street level: Stone portal, steps, the palace balconies.

## Surroundings

- Plaza Mayor (fountain, gardens)
- Government Palace N
- Municipal Palace W

## How OSM maps it

- relation 8531715: building=cathedral, amenity=place_of_worship, religion=christian, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 153 (32 with height, max 25.0 m), colours #827F6E, whitesmoke
- Notes: Wikidata OSM relation 8531715. Generic generator gives flat boxes; towers need parts.

## Reference views

- From Plaza Mayor looking SE/E at the facade.
- Photos: https://commons.wikimedia.org/wiki/Category:Cathedral_of_Lima

## SM64 modelling notes

- Budget: near ~3000 tris, far ~200 tris
- Near LOD: towers with belfry openings, portal relief
- Far LOD: block + 2 towers
- Geometry vs texture: Towers geometry; portal texture.
- Textures:
  - `lima_portal` 64x64: carved stone portal
  - `lima_balcony` 32x32: wooden balcony lattice
- Scale and gameplay: Fits 1:1. Lima test place (Miraflores) is 8 km away: own level.

## Uncertain

- heights approximate; front_deg ~300 (facade faces the plaza to the W-NW)

## Sources

- https://en.wikipedia.org/wiki/Metropolitan_Cathedral_of_Lima
- https://www.wikidata.org/wiki/Q2446793
- https://www.openstreetmap.org/relation/8531715
- Fame: 15302 English Wikipedia page views in 2025, 19 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/lima_cathedral.mjs` -> `web/assets/landmarks/lima_cathedral.e64lm` (16 KB); triangles near 840 / mid 446 / far 227, collision 45.
- The OSM outline (cathedral + Sagrario) in sand-yellow with white trim and arched windows, the retablo portal between the twin towers with their two arcaded belfry storeys and slate caps, low vault domes on the roof.
- Sheets: out/look/landmarks/lima_cathedral_model.png; in game: out/look/landmarks/ingame_lima_plaza_mayor.jpg (world places lima_plaza_mayor).
