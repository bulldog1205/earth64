# Statue of Liberty

Tier 1 · statue · New York, US (North America) · local name: Liberty Enlightening the World (en), La Liberté éclairant le monde (fr)

## Location and orientation

- Centre: 40.68921, -74.04443 (OSM outline centre is 19 m away)
- Main axis bearing: none (symmetric or unknown)
- OSM outline, minimum-area rectangle: 95.9 m x 93.9 m, long side at 119.1°
- Main facade faces: 125°
- Wikidata: [Q9202](https://www.wikidata.org/wiki/Q9202) · Wikipedia: https://en.wikipedia.org/wiki/Statue_of_Liberty · Commons: https://commons.wikimedia.org/wiki/Category:Statue_of_Liberty
- OSM: [way 32965412](https://www.openstreetmap.org/way/32965412) (outline)

## Dimensions

- Height: 93 m · footprint: 19 x 19 m
- ground to pedestal top: 47 m
- statue base to torch: 46.05 m
- heel to head: 33.9 m
- chin to cranium: 5.26 m
- ground to torch: 92.99 m
- fort wood walls: 6 m
- pedestal base side: 19 m
- pedestal top side: 13 m
- right arm length: 12.8 m
- head width ear to ear: 3.05 m
- index finger: 2.44 m
- tablet: [7.19, 4.14]
- crown rays: 7 m
- waist thickness: 10.7 m
- fort wood star points: 11 m
- Wikidata says: height [46.0, 47.0] (m)

## Materials and colours

- hammered copper skin 2.4 mm on an iron frame (verdigris patina)
- granite pedestal (Stony Creek, pinkish grey)
- concrete core
- gold-leaf torch flame
- patina: `#6fa89b`
- patina shadow: `#3f6d63`
- patina highlight: `#a9cfc2`
- pedestal granite: `#b9ad9c`
- fort wood: `#a49a8a`
- torch flame: `#d4a84a`
- island lawn: `#6f9a4e`
- harbor water: `#3d5f6e`

## Defining features (most recognisable first)

1. robed woman in green copper standing in contrapposto, right arm raised high holding a torch
2. spiked crown with 7 rays radiating outward, a row of 25 windows in the crown base
3. tablet held against her left side, inscribed JULY IV MDCCLXXVI
4. gold flame torch with a railing balcony around it
5. tall square neoclassical granite pedestal with a Doric loggia band, rusticated sides and a balustraded top
6. pedestal stands inside the 11-pointed star-shaped walls of Fort Wood
7. broken shackles at her feet (hard to see)
8. deep drapery folds of the toga

- From far away: A green figure raising a torch on a tall pedestal on a small island, facing out to sea.
- At street level: Star-shaped fort walls and the massive granite pedestal; the statue's face 90 m above.

## Surroundings

- Liberty Island (6 ha) with lawns and a promenade
- New York Harbor all around
- Ellis Island 0.6 km N
- Lower Manhattan skyline 2.6 km NE

## How OSM maps it

- way 32965412: building=yes, building:part=yes, tourism=attraction, height=10, roof:shape=flat, building:colour=#C1BA9D, roof:colour=#BEBA9F, building:material=stone, ele=2
- building:part ways within 250 m of the Wikidata point: 16 (16 with height, max 46.9 m), colours #C1BA9D, grey, lightgrey, white
- Notes: One way for the statue (tourism=attraction / man_made) on Liberty Island; maybe Fort Wood as separate way. The generic generator would draw a stubby block.

## Reference views

- Ferry view from the harbour, three-quarter from the SE.
- From the pedestal foot looking up the robe.
- Close-up of the face and crown from the crown level.
- Photos: https://commons.wikimedia.org/wiki/Category:Statue_of_Liberty

## SM64 modelling notes

- Budget: near ~6000 tris, far ~400 tris
- Near LOD: statue 3500 tris (face 400, crown rays, arm, tablet, drapery), pedestal 1200, fort star walls 800
- Far LOD: figure silhouette + pedestal box
- Geometry vs texture: Figure fully geometry (it is the whole point); drapery folds partly vertex shading; pedestal columns texture + insets.
- Textures:
  - `verdigris` 64x64: streaky green copper patina
  - `liberty_face` 64x64: face detail, vertex-lit
  - `granite_pedestal` 64x64: rusticated granite with loggia
- Scale and gameplay: Fits 1:1 (93 m). Pedestal top balcony walkable; arm/torch as a high challenge. Needs a separate Liberty Island level; from Manhattan it is a far LOD on the horizon.

## Uncertain

- front_deg ~125 (faces SE toward the Narrows); verify

## Sources

- https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm
- https://en.wikipedia.org/wiki/Statue_of_Liberty
- https://www.wikidata.org/wiki/Q9202
- https://www.openstreetmap.org/way/32965412
- Fame: 1772280 English Wikipedia page views in 2025, 159 Wikipedia language editions

## Model notes

- Model: `tools/landmarks/models/statue_of_liberty.mjs` -> `web/assets/landmarks/statue_of_liberty.e64lm` (77 KB); triangles near 3001 / mid 1268 / far 450, collision 113.
- Figure from lofted sections (lib/loft.mjs): robe with a fold field, the mantle as a separate diagonal band, the face as radius relief (nose / brow / chin, vertices placed with loft `angles`) plus colour (eye sockets, mouth). Pedestal faces one texture each (loggia, discs, niche). Fort Wood = the OSM ring itself (walkable promenade, stairs at the back). Pedestal sides at compass 56/146: front = 146 (the OSM pedestal squares decide over the research guess of 125). Open: the sea is not generated (coastline), so the island stands on the photo.
- Sheets: out/look/landmarks/statue_of_liberty_model.png; in game: out/look/landmarks/ingame_nyc_liberty.jpg (world places nyc_liberty).
