# Eiffel Tower

Tier 1 · tower · Paris, FR (Europe) · local name: Tour Eiffel (fr)

## Location and orientation

- Centre: 48.85826, 2.2945 (OSM outline centre is 1 m away)
- Main axis bearing: 133° (curated)
- OSM outline, minimum-area rectangle: 123.3 m x 123.1 m, long side at 134.1°
- Main facade faces: 313°
- Wikidata: [Q243](https://www.wikidata.org/wiki/Q243) · Wikipedia: https://en.wikipedia.org/wiki/Eiffel_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Eiffel_Tower
- OSM: [way 5013364](https://www.openstreetmap.org/way/5013364) (outline)

## Dimensions

- Height: 330 m · footprint: 125 x 125 m · **does not fit 1:1** (see SM64 notes)
- first platform: 57.6 m
- second platform: 115.7 m
- third platform: 276.1 m
- top of iron structure: 300 m
- antenna tip: 330 m
- base square side: 125 m
- leg footprint side: 25 m
- first floor square side: 70 m
- second floor square side: 40 m
- third floor square side: 18.65 m
- base arch span: 74 m
- base arch crown: 39 m
- Wikidata says: height [324.0, 300.0, 330.0] (m)

## Materials and colours

- puddled (wrought) iron lattice, riveted
- painted
- iron: `#6b5a48`
- iron lit side: `#8a7660`
- platform trim: `#5b4b3c`
- night lighting: `#e8b860`
- lawn: `#6f9a4c`

## Defining features (most recognisable first)

1. four curved, splayed legs (each a 25 m square lattice box) meeting in one tapering shaft; the legs curve inward following an exponential-looking profile
2. decorative semicircular arches between the legs at the base (one per side, crown at ~39 m, purely ornamental)
3. first platform at 57.6 m: a wide square gallery ring with a frieze/balustrade of arched panels (the 72 engineers names below)
4. second platform at 115.7 m: a smaller square deck where the four legs have merged
5. single slender shaft from 116 m to the third platform (276 m): a cabin-like enclosed level with a lantern top
6. antenna mast on top to 330 m
7. x-braced lattice everywhere: see-through from any distance
8. bronze-brown colour graded slightly darker at the base than the top
9. lift cages running up inside the curved legs (diagonal)

- From far away: A tall slim needle that flares into four legs at the bottom, with two horizontal platform "ticks" at 1/6 and 1/3 height; it must be see-through, not a solid pyramid.
- At street level: Standing under it: four enormous lattice legs on stone piers, the decorative arches overhead and the first platform as a ceiling 57 m up.

## Surroundings

- Champ de Mars lawns stretching SE (about 780 m long, 220 m wide) toward the Ecole Militaire
- Pont d'Iena and the Seine directly NW, Trocadero gardens and Palais de Chaillot across the river
- tree-lined Quai Branly along the river
- gardens with ponds around the base (west and east)

## How OSM maps it

- way 5013364: building=tower, building:part=no, man_made=tower, tower:type=communication;observation, tower:construction=lattice, historic=monument, tourism=attraction, height=330, min_height=0, roof:shape=pyramidal, roof:height=330, building:colour=#706550, building:material=iron, layer=2
- building:part ways within 250 m of the Wikidata point: 39 (38 with height, max 330.0 m), colours #706550, beige
- Notes: Tagged with the wikidata id: way 5013364 (building=tower, man_made=tower, historic=monument, height=330, roof:shape=pyramidal). 39 building:part ways within 250 m (38 with height). The OSM outline is the 125 m base square tagged as a pyramidal tower: the generic generator would extrude a 330 m pyramid. Replace the outline (and suppress its building:parts) with the precomputed model.

## Reference views

- From the Trocadero terrace looking SE: tower fills the frame across the Seine, symmetric, Champ de Mars behind.
- From the Champ de Mars looking NW along the axis: legs frame the sky, Trocadero beyond.
- From below between the legs looking up: lattice cross-bracing converging to the shaft.
- Photos: https://commons.wikimedia.org/wiki/Category:Eiffel_Tower

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: legs as 4 hollow tapering boxes with alpha lattice quads on both faces, platforms as real slabs with railing quads, arches as 12-segment curves, shaft as 4-sided lattice tube, antenna as a thin cross-quad
- Far LOD: 4 legs + shaft as crossed alpha-lattice quads (billboard pairs), two platform slabs; keep the flare silhouette
- Geometry vs texture: Leg corner members, platforms, arches and the shaft corners are geometry; all bracing is an alpha lattice texture on double-sided quads. Use real transparency (cutout), never a solid surface.
- Textures:
  - `eiffel_lattice` 64x64: x-braced iron lattice, alpha cutout (IA8/CI4), tileable vertically
  - `eiffel_arch_frieze` 64x32: first-floor arched balustrade panels
  - `eiffel_lattice_far` 32x32: denser lattice for far LOD, partial alpha
- Scale and gameplay: 330 m does not fit 1:1 vertically (room ~260 m above the lowest ground, s16 model limits): scale the whole tower to fit (e.g. 0.75) keeping proportions; the platforms at 17.5 %/35 %/84 % of the height and the base span = 0.38 x height are what must survive. Collision: the four leg piers and the first platform (walkable, a great star spot); lattice itself non-solid or a simple box per leg.

## Uncertain

- Exact paint shade after the 2019-2024 repaint (a warmer golden brown than older photos); OSM building:colour says #706550.

## Sources

- https://en.wikipedia.org/wiki/Eiffel_Tower
- https://www.wikidata.org/wiki/Q243
- https://www.toureiffel.paris/en/the-monument/key-figures
- https://www.openstreetmap.org/way/5013364
- Fame: 1651671 English Wikipedia page views in 2025, 192 Wikipedia language editions
