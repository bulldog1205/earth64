# Beijing National Stadium (Bird's Nest)

Tier 2 · stadium · Beijing, CN (Asia) · local name: 国家体育场 (鸟巢) (zh)

## Location and orientation

- Centre: 39.991544, 116.390478 (OSM outline centre is 24 m away)
- Main axis bearing: 0° (curated)
- OSM outline, minimum-area rectangle: 328.5 m x 303.2 m, long side at 174.0°
- Main facade faces: n/a
- Wikidata: [Q133525](https://www.wikidata.org/wiki/Q133525) · Wikipedia: https://en.wikipedia.org/wiki/Beijing_National_Stadium · Commons: https://commons.wikimedia.org/wiki/Category:Beijing_National_Stadium
- OSM: [way 152301551](https://www.openstreetmap.org/way/152301551) (area)

## Dimensions

- Height: 69 m · footprint: 296 x 333 m · **does not fit 1:1** (see SM64 notes)
- roof high points: 69 m
- roof low points: 40 m
- outer ellipse: 333 x 296
- roof opening: 185 x 127
- steel member width: 1.2 m
- capacity: 80000 m

## Materials and colours

- interwoven box-section steel members (painted silver-grey)
- translucent ETFE membrane in the roof gaps
- red-painted concrete bowl inside
- steel: `#9ea3a8`
- steel shadow: `#5e6368`
- bowl red: `#b22222`
- etfe: `#dfe4e6`
- seats: `#c0392b`
- night glow: `#e63c2c`

## Defining features (most recognisable first)

1. saddle-shaped elliptical outer shell of chaotic interwoven steel beams - the 'nest' - see-through to a red inner bowl
2. roof saddle: high at the long sides (69 m), lower at the ends (~40 m)
3. large elliptical roof opening over the pitch, edged by the same steel weave
4. red concrete bowl visible through gaps, glowing red at night
5. 24 big trussed columns hidden in the weave around the perimeter
6. stands on the Olympic Green's north-south central axis (the city's north axis) with the Water Cube to the west

- From far away: A grey oval saddle of crossing strands with a red glow inside; reads as a woven basket.
- At street level: Giant criss-crossing grey steel beams form a forest of diagonal stilts around the plaza, red walls behind them.

## Surroundings

- Olympic Green plaza all around, paved
- National Aquatics Center (Water Cube, blue bubble box) to the west across the central axis
- Ling Long pagoda/Olympic Tower to the north-east
- Beijing's north-south axis road running just east/west of it

## How OSM maps it

- way 152301551: tourism=attraction, leisure=stadium
- building:part ways within 250 m of the Wikidata point: 18 (18 with height, max 68.5 m)
- Notes: Expected building=stadium outline of the outer ellipse (and maybe roof:shape tag). The generator would extrude a solid drum. Replace with hero model; the weave must be alpha texture + some explicit beams.

## Reference views

- From the Olympic Green looking north: the saddle with the steel weave, red inside lit at dusk.
- Close up at the base: diagonal beams converging into the ground.
- Photos: https://commons.wikimedia.org/wiki/Category:Beijing_National_Stadium

## SM64 modelling notes

- Budget: near ~5000 tris, far ~450 tris
- Near LOD: outer saddle as a 48x6 lofted elliptical surface with alpha weave texture both sides, ~60 explicit large beams as thin boxes, inner red bowl, roof opening ring
- Far LOD: saddle drum 24 segments with weave texture, red interior disc
- Geometry vs texture: Saddle shell surface geometry + weave texture; a subset of big beams as real geometry for silhouette at the edges.
- Textures:
  - `birdsnest_weave` 64x64: irregular crossing steel beams, alpha cutout, tileable
  - `birdsnest_red_wall` 32x32: red concrete with panel lines
  - `birdsnest_seats` 64x32: seat rows in the club colour with aisle stripes, tiled along each tier
  - `pitch_grass` 64x64: mown stripes in two greens (#4f8f3a / #5c9e44), white lines as separate thin quads
- Scale and gameplay: Fits 1:1 (333 m long though: slightly more than a 300 m level). Weave as non-solid; collision on the plaza and the inner bowl. Roof edge walkable for a star.

## Uncertain

- Long axis assumed exactly N-S along the Beijing central axis - verify with OSM.

## Sources

- https://en.wikipedia.org/wiki/Beijing_National_Stadium
- https://www.wikidata.org/wiki/Q133525
- https://www.openstreetmap.org/way/152301551
- Fame: 110587 English Wikipedia page views in 2025, 64 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/birds_nest.mjs` (Dec 2026). Beijing National Stadium, "the Bird's Nest" (2008, Herzog & de Meuron with Ai Weiwei): an elliptical saddle (333 x 296 m) of chaotically interwoven grey steel members -- the nest -- wrapping the red concrete bowl that glows through the gaps; the roof saddle high on the long sides (69 m) and low at the ends (40 m), the big elliptical opening over the pitch edged with the same weave. On the Olympic Green's north axis. Outline from OSM (relation 563404: 303 x 329 m, the long axis north-south).

- Triangles near / mid / far: 2026 / 1184 / 302; collision 70; asset 54.7 KB.
- LOD switch distances: 70 / 180 / 400 m.
- In game: world place `beijing_birds_nest`, fit IoU 0.74, outline distance 16.63 m, ares worst RSP 23.9 ms at the four landmark cameras (30 fps).
