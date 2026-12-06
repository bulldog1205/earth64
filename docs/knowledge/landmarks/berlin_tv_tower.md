# Berlin TV Tower

Tier 2 · tower · Berlin, DE (Europe) · local name: Berliner Fernsehturm (de)

## Location and orientation

- Centre: 52.52082, 13.40945 (OSM outline centre is 2 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 30.3 m x 30.0 m, long side at 94.9°
- Main facade faces: n/a
- Wikidata: [Q151356](https://www.wikidata.org/wiki/Q151356) · Wikipedia: https://en.wikipedia.org/wiki/Fernsehturm_Berlin · Commons: https://commons.wikimedia.org/wiki/Category:Berliner_Fernsehturm
- OSM: [way 556435241](https://www.openstreetmap.org/way/556435241) (outline)

## Dimensions

- Height: 368 m · footprint: 32 x 32 m · **does not fit 1:1** (see SM64 notes)
- shaft top: 198 m
- observation deck: 203 m
- restaurant: 207 m
- sphere centre: 213 m
- sphere top: 229 m
- antenna tip: 368 m
- sphere diameter: 32 m
- shaft base diameter: 32 m
- shaft top diameter: 9.5 m
- Wikidata says: height [368.0] (m)

## Materials and colours

- concrete shaft
- steel sphere clad in stainless steel segments
- steel antenna
- shaft: `#d9d9d5`
- sphere: `#b9bec2`
- sphere dark: `#7f868b`
- windows band: `#3a4146`
- antenna red: `#c8312b`
- antenna white: `#f0f0ec`
- pavilion roof: `#cfd0cc`

## Defining features (most recognisable first)

1. tall thin white concrete shaft tapering slightly upward
2. silver steel sphere (32 m) near the top made of triangular/pentagonal panels, with a dark window band (observation + rotating restaurant)
3. red-and-white striped antenna mast above the sphere
4. sun reflection on the sphere forms a cross ("Rache des Papstes")
5. zig-zag folded-roof pavilion around the base

- From far away: A pin with a silver ball near the top, visible from all of Berlin.
- At street level: Concrete trunk rising out of the folded pavilion roofs, Alexanderplatz bustle.

## Surroundings

- Alexanderplatz to the NE
- Marienkirche and Neptune fountain/park to the SW
- Rotes Rathaus to the south

## How OSM maps it

- way 556435241: building=tower, man_made=communications_tower, tower:type=communication, tourism=attraction, height=368, ele=40, layer=2
- building:part ways within 250 m of the Wikidata point: 110 (78 with height, max 374.0 m), colours #aa6957, #b7734c, #b77d57, #c0ebc0, #c6beb2, #cfc6b5, #d9d4d1, #e4b871

## Reference views

- From the Spree/Museum Island looking E.
- Photos: https://commons.wikimedia.org/wiki/Category:Berliner_Fernsehturm

## SM64 modelling notes

- Budget: near ~2500 tris, far ~200 tris
- Near LOD: shaft 16-sided tapering, sphere 16x12 with window band, antenna with stripe bands, pavilion folded roof
- Far LOD: shaft + sphere + mast
- Geometry vs texture: Everything geometry; sphere panels texture.
- Textures:
  - `tvtower_sphere` 64x64: stainless panels with window band
  - `concrete_white` 32x32: smooth concrete
- Scale and gameplay: 368 m: too tall for 1:1. Scale to fit (e.g. 0.65) keeping the sphere at 58 % of the height and the sphere diameter = 8.7 % of the height; or keep 1:1 and treat it as a backdrop beyond the level edge.

## Model notes

`tools/landmarks/models/berlin_tv_tower.mjs` -> `web/assets/landmarks/berlin_tv_tower.e64lm` (24 KB): near 912 / mid 676 / far 184 triangles, 34 collision triangles.

- Modelled: the tapering concrete shaft (32 m to 9.5 m at 198 m), the panelled steel sphere (centre 213 m, 32 m) with the deck and restaurant window bands, the antenna stub and the red-and-white mast to 368 m, the folded roofs of the pavilion.
- Simplified / left out: modelled at full size: taller than the level's room, applyLandmarks scales it uniformly (the documented too-tall policy).
- Frame and fit: the shaft's axis at the origin (OSM way 556435241, recentred 2 m), bearing 0.
- Measured: not measured yet

## Sources

- https://en.wikipedia.org/wiki/Fernsehturm_Berlin
- https://www.wikidata.org/wiki/Q151356
- https://www.openstreetmap.org/way/556435241
- Fame: 112058 English Wikipedia page views in 2025, 58 Wikipedia language editions
