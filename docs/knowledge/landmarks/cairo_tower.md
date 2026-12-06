# Cairo Tower

Tier 3 · tower · Cairo, EG (Africa) · local name: برج القاهرة (ar)

## Location and orientation

- Centre: 30.04583, 31.22444 (OSM outline centre is 26 m away)
- Main axis bearing: 88.8° (osm way/767933342 square-ish outline: edge bearing, 90-degree symmetric)
- OSM outline, minimum-area rectangle: 24.3 m x 23.5 m, long side at 178.8°
- Main facade faces: n/a
- Wikidata: [Q614684](https://www.wikidata.org/wiki/Q614684) · Wikipedia: https://en.wikipedia.org/wiki/Cairo_Tower · Commons: https://commons.wikimedia.org/wiki/Category:Cairo_Tower
- OSM: [way 767933342](https://www.openstreetmap.org/way/767933342) (outline)

## Dimensions

- Height: 187 m · footprint: 16 x 16 m
- observation deck: 172 m
- restaurant: 160 m
- lotus crown base: 150 m
- shaft diameter: 14 m
- Wikidata says: height [187.0] (m)

## Materials and colours

- reinforced concrete with a diagonal lattice (honeycomb) shell
- concrete: `#c9b49a`
- lattice shadow: `#8e7a62`
- crown: `#b7a080`
- night light: `#5bb0e0`

## Defining features (most recognisable first)

1. slim cylindrical shaft wrapped in a diagonal rhombic concrete lattice (imitating a lotus stem)
2. lotus-flower crown: flared, petal-like openwork top above the observation levels
3. mast/antenna above the crown
4. small round entrance building at the foot with a pharaonic-style portal
5. stands among trees on Gezira island in the Nile

- From far away: A thin lattice stick with a flower-shaped top over the Nile.
- At street level: Rhombic lattice shaft rising out of a garden.

## Surroundings

- Gezira island gardens and sports clubs
- Nile on both sides
- downtown (the test place) 1.5 km east across the river

## How OSM maps it

- way 767933342: building=yes, man_made=tower, tower:type=observation, tower:construction=lattice, tourism=attraction, height=187
- building:part ways within 250 m of the Wikidata point: 6 (3 with height, max 187.0 m)
- Notes: Small round building way; height tag likely present; the generic generator would draw a plain cylinder.

## Reference views

- From Qasr al-Nil bridge looking W.
- Night view lit in changing colours.
- Photos: https://commons.wikimedia.org/wiki/Category:Cairo_Tower

## SM64 modelling notes

- Budget: near ~1800 tris, far ~150 tris
- Near LOD: 16-sided shaft with alpha lattice, crown petals 16
- Far LOD: cylinder + flared top
- Geometry vs texture: Shaft as a cylinder with lattice texture (alpha), crown petals geometry.
- Textures:
  - `cairo_lattice` 32x32: rhombic concrete lattice with alpha holes
- Scale and gameplay: Fits 1:1 (187 m).

## Uncertain

- shaft diameter ~14 m and crown details are approximate

## Sources

- https://en.wikipedia.org/wiki/Cairo_Tower
- https://www.wikidata.org/wiki/Q614684
- https://www.openstreetmap.org/way/767933342
- Fame: 39464 English Wikipedia page views in 2025, 28 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/cairo_tower.mjs` -> `web/assets/landmarks/cairo_tower.e64lm` (24 KB); triangles near 792 / mid 460 / far 248, collision 44.
- Lattice-textured shaft, crown bands, open-lattice lotus petals (cut-out), mast.
- Sheets: out/look/landmarks/cairo_tower_model.png; in game: out/look/landmarks/ingame_cairo_tower.jpg (world places cairo_tower).
