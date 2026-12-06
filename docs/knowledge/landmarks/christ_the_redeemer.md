# Christ the Redeemer

Tier 1 · statue · Rio de Janeiro, BR (South America) · local name: Cristo Redentor (pt)

## Location and orientation

- Centre: -22.95192, -43.21046
- Main axis bearing: none (symmetric or unknown)
- Main facade faces: 110°
- Wikidata: [Q79961](https://www.wikidata.org/wiki/Q79961) · Wikipedia: https://en.wikipedia.org/wiki/Christ_the_Redeemer_%28statue%29 · Commons: https://commons.wikimedia.org/wiki/Category:Cristo_Redentor_%28Rio_de_Janeiro%29
- OSM: [node 4919986733](https://www.openstreetmap.org/node/4919986733) (node)

## Dimensions

- Height: 38 m · footprint: 28 x 10 m
- pedestal: 8 m
- statue: 30 m
- summit elevation: 700 m
- arm span: 28 m
- head height: 3.75 m
- hand length: 3.2 m
- Wikidata says: height [30.1, 8.0] (m)

## Materials and colours

- reinforced concrete
- triangular soapstone mosaic tiles
- soapstone: `#e8e3d6`
- soapstone shadow: `#a8a496`
- pedestal: `#d6d0c2`
- forest: `#2f5a30`
- granite peak: `#6f6a62`
- sky: `#9cc4e8`

## Defining features (most recognisable first)

1. Art Deco Christ figure with arms outstretched horizontally, forming a cross (28 m span)
2. simple straight robe with vertical folds, sash, head slightly bowed
3. pale grey-white soapstone mosaic surface
4. squared pedestal (8 m) with a small chapel inside
5. perched on the granite summit of Corcovado, 700 m above the city, viewing terraces around

- From far away: A tiny white cross-shaped figure on top of a steep forested peak.
- At street level: Terrace with stairs and escalators, statue towering over the visitors, city and bay below.

## Surroundings

- Corcovado peak (terrain) in the Tijuca forest
- Sugarloaf and Guanabara Bay to the E
- Copacabana test place ~5 km SE (far view only)

## How OSM maps it

- node 4919986733: man_made=monument, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 1 (1 with height, max 7.81 m)
- Notes: Node/way for the statue on the summit; the peak comes from the DEM.

## Reference views

- From the terrace below, looking up against the sky.
- From Copacabana or the Lagoa: a speck on the peak.
- Aerial from the bay side.
- Photos: https://commons.wikimedia.org/wiki/Category:Cristo_Redentor_%28Rio_de_Janeiro%29

## SM64 modelling notes

- Budget: near ~3500 tris, far ~80 tris
- Near LOD: figure 2500, pedestal & terraces 1000
- Far LOD: cross-shaped billboard/low-poly
- Geometry vs texture: Figure geometry; mosaic texture.
- Textures:
  - `soapstone_mosaic` 32x32: triangular tile mosaic
- Scale and gameplay: Statue fits 1:1 but the mountain is 700 m tall: in a level of the summit, the statue is a hero model; from the city levels it is a far landmark (scale up slightly so it reads).

## Uncertain

- front_deg ~110: the statue faces roughly E-SE toward the bay/Sugarloaf (verify)

## Sources

- https://en.wikipedia.org/wiki/Christ_the_Redeemer_%28statue%29
- https://www.wikidata.org/wiki/Q79961
- https://www.openstreetmap.org/node/4919986733
- Fame: 969878 English Wikipedia page views in 2025, 94 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/christ_the_redeemer.mjs` -> `web/assets/landmarks/christ_the_redeemer.e64lm` (33 KB); triangles near 1206 / mid 640 / far 346, collision 44.
- Robe loft with straight pleats, arms as a beam with hanging sleeves, head with a small nose relief; on the 8 m pedestal over the summit terrace with railing; flatten false (the terrain is the mountain). Footprint = the chapel ring (OSM way 105667349); no OSM building in the scene. Open: rio_corcovado still fails generation (far-ground fof_ chunks out of s10.5 on the 380 m relief) -- not a landmark issue.
- Sheets: out/look/landmarks/christ_the_redeemer_model.png; in game: out/look/landmarks/ingame_rio_corcovado.jpg (world places rio_corcovado).
