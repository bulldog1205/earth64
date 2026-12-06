# Karnak Temple Complex

Tier 3 · temple · Luxor, EG (Africa) · local name: معابد الكرنك (ar)

## Location and orientation

- Centre: 25.71833, 32.65833 (OSM outline centre is 327 m away)
- Main axis bearing: 117° (curated)
- OSM outline, minimum-area rectangle: 1592.7 m x 672.7 m, long side at 19.3°
- Main facade faces: 297°
- Wikidata: [Q522862](https://www.wikidata.org/wiki/Q522862) · Wikipedia: https://en.wikipedia.org/wiki/Karnak · Commons: https://commons.wikimedia.org/wiki/Category:Karnak_temple_complex
- OSM: [relation 14358790](https://www.openstreetmap.org/relation/14358790) (area)

## Dimensions

- Height: 43 m · footprint: 480 x 550 m · **does not fit 1:1** (see SM64 notes)
- first pylon: 43 m
- hypostyle central columns: 21 m
- hypostyle side columns: 15 m
- hatshepsut obelisk: 29.6 m
- first pylon width: 113 m
- first pylon thickness: 15 m
- hypostyle hall: [102, 53]
- hypostyle column count: 134 m
- central column diameter: 3.6 m

## Materials and colours

- sandstone
- granite obelisks
- mud-brick enclosure walls
- sandstone: `#c9a77c`
- shadow: `#8a6a48`
- relief paint traces: `#5d7fa0`
- granite: `#a06a5a`
- mudbrick: `#9c7a55`
- sacred lake: `#3e6f7a`

## Defining features (most recognisable first)

1. Great Hypostyle Hall: forest of 134 massive columns, 12 central ones 21 m with open papyrus capitals, 122 lower ones with closed bud capitals
2. huge unfinished First Pylon (113 m wide, 43 m) as the western entrance, mud-brick ramp remains behind it
3. avenue of ram-headed sphinxes leading to the First Pylon from the west quay
4. a chain of further pylons along the E-W axis, courtyards between
5. standing obelisks (Hatshepsut 29.6 m, Thutmose I 19.5 m) rising above the ruins
6. clerestory window grilles and stone roof slabs on the central nave
7. rectangular Sacred Lake south of the main axis

- From far away: Long low ruin field with pylon slabs and two needle obelisks.
- At street level: Gigantic columns covered with carved reliefs, shade and light shafts.

## Surroundings

- Nile ~ 500 m west
- Avenue of Sphinxes south to Luxor Temple (2.7 km)
- palms and Luxor town around

## How OSM maps it

- relation 14358790: historic=archaeological_site, tourism=attraction, type=multipolygon
- building:part ways within 250 m of the Wikidata point: 1 (0 with height)
- Notes: Large site area (Wikidata OSM relation 14358790) with many building/ruin ways; the generic generator would extrude walls; replace the core (pylons, hypostyle, obelisks).

## Reference views

- From the first court looking E down the axis through the hypostyle hall.
- Inside the hypostyle hall looking up between central columns.
- Aerial-ish view from the First Pylon top.
- Photos: https://commons.wikimedia.org/wiki/Category:Karnak_temple_complex

## SM64 modelling notes

- Budget: near ~6000 tris, far ~400 tris
- Near LOD: columns 8-sided with capital flare, instanced; pylons as trapezoid prisms
- Far LOD: pylons + column block + 2 obelisks
- Geometry vs texture: Columns, pylons, obelisks geometry; reliefs texture.
- Textures:
  - `karnak_relief` 64x64: sandstone with sunk relief hieroglyphs
  - `papyrus_capital` 32x32: capital petals
- Scale and gameplay: Site ~ 500 m: a 300 m level covers the axis from First Pylon through the hypostyle hall. Column tops are a jumping course.

## Uncertain

- axis bearing 117/297 approximate (from the site layout); verify with OSM

## Sources

- https://whc.unesco.org/en/list/87
- https://en.wikipedia.org/wiki/Karnak
- https://www.wikidata.org/wiki/Q522862
- https://www.openstreetmap.org/relation/14358790
- Fame: 198957 English Wikipedia page views in 2025, 66 Wikipedia language editions
