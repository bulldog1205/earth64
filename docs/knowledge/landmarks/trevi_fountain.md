# Trevi Fountain

Tier 2 · fountain · Rome, IT (Europe) · local name: Fontana di Trevi (it)

## Location and orientation

- Centre: 41.90093, 12.48331 (OSM outline centre is 3 m away)
- Main axis bearing: 70.6° (osm relation/13448560 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 47.0 m x 28.5 m, long side at 70.6°
- Main facade faces: 165°
- Wikidata: [Q185382](https://www.wikidata.org/wiki/Q185382) · Wikipedia: https://en.wikipedia.org/wiki/Trevi_Fountain · Commons: https://commons.wikimedia.org/wiki/Category:Trevi_fountain
- OSM: [relation 13448560](https://www.openstreetmap.org/relation/13448560) (area)

## Dimensions

- Height: 26.3 m · footprint: 49.15 x 40 m
- oceanus niche: 15 m
- attic top: 26.3 m
- facade width: 49.15 m
- basin width: 49 m
- basin depth: 20 m
- Wikidata says: height [26.3], width [49.15] (m)

## Materials and colours

- travertine
- Carrara marble statues
- travertine: `#e3dac6`
- marble statues: `#f1ede4`
- water: `#4fb1b7`
- water deep: `#2f8e98`
- rock: `#cbbfa5`
- steps: `#c9c1b0`

## Defining features (most recognisable first)

1. Baroque palace facade (Palazzo Poli) as a backdrop: a triumphal arch motif with giant Corinthian columns and an attic with a crest
2. central niche with Oceanus standing on a shell chariot
3. two winged sea horses (one wild, one calm) led by tritons
4. cascading artificial rocks (scogliera) across the whole base with water pouring over them
5. large turquoise basin in front with curved steps and seating where visitors throw coins
6. statues of Abundance and Health in side niches

- From far away: Not visible from afar: hidden in a small square; reads only up close.
- At street level: White statues and roaring turquoise water filling a tiny square, crowds on curved steps.

## Surroundings

- Piazza di Trevi, a small square (~50 x 30 m) enclosed by buildings
- narrow streets leading in

## How OSM maps it

- relation 13448560: amenity=fountain, tourism=attraction, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 10 (0 with height)
- Notes: Tagged with the wikidata id: relation 13448560 (). 10 building:part ways within 250 m (0 with height).

## Reference views

- Head-on from the square steps looking N/NNW.
- Photos: https://commons.wikimedia.org/wiki/Category:Trevi_fountain

## SM64 modelling notes

- Budget: near ~4000 tris, far ~150 tris
- Near LOD: palace facade with column fins, central niche, statue meshes (~300 tris each), rock base as lumpy mesh, basin with animated water
- Far LOD: facade quad
- Geometry vs texture: Basin, rocks and statues geometry; facade ornament textures; water as scrolling texture with a fall sheet.
- Textures:
  - `trevi_facade` 64x64: Baroque palace bay
  - `water_turquoise` 32x32: scrolling turquoise water
  - `trevi_rock` 64x64: carved travertine rocks
- Scale and gameplay: Fits 1:1. Basin is swimmable; coin throwing is the obvious coin ring/secret. The fountain is attached to the palace: replace that building's south facade.

## Uncertain

- front_deg ~165 (fountain faces roughly SSE onto the piazza) from memory.

## Sources

- https://en.wikipedia.org/wiki/Trevi_Fountain
- https://www.wikidata.org/wiki/Q185382
- https://www.openstreetmap.org/relation/13448560
- Fame: 580029 English Wikipedia page views in 2025, 68 Wikipedia language editions
