# Burj Al Arab

Tier 2 · skyscraper · Dubai (Umm Suqeim), AE (Asia) · local name: برج العرب (ar)

## Location and orientation

- Centre: 25.1412, 55.1853 (OSM outline centre is 26 m away)
- Main axis bearing: 149.9° (osm way/12700546 min-area rectangle)
- OSM outline, minimum-area rectangle: 104.7 m x 71.1 m, long side at 149.9°
- Main facade faces: n/a
- Wikidata: [Q62939](https://www.wikidata.org/wiki/Q62939) · Wikipedia: https://en.wikipedia.org/wiki/Burj_Al_Arab · Commons: https://commons.wikimedia.org/wiki/Category:Burj_Al_Arab
- OSM: [way 12700546](https://www.openstreetmap.org/way/12700546) (outline)

## Dimensions

- Height: 321 m · footprint: 50 x 90 m · **does not fit 1:1** (see SM64 notes)
- roof: 202 m
- helipad: 210 m
- skyview restaurant: 200 m
- mast top: 321 m
- island offshore: 280 m
- floors: 56 m
- restaurant cantilever: 27 m
- bridge length: ~ 280 m curved causeway
- Wikidata says: height [321.0] (m)

## Materials and colours

- white PTFE-coated fiberglass fabric sail
- steel exoskeleton
- glass
- sail white: `#f3f3ef`
- steel white: `#e4e6e6`
- glass: `#6c8897`
- island: `#d4c7a6`
- sea: `#3a8fa6`
- night light: `#7a4fbf`

## Defining features (most recognisable first)

1. sail shape: a V-plan tower with a curved spine, the open side spanned by a huge white fabric wall
2. external white steel exoskeleton (X-braced trusses) on the sides
3. circular helipad cantilevered from the top near the spine
4. Al Muntaha restaurant cantilevered like a wing at ~200 m
5. tall mast above the roof
6. standing on its own artificial island linked by a curving bridge

- From far away: Giant white spinnaker sail standing in the sea, with a disc and a mast on top.
- At street level: From the bridge: white X-trusses and the glowing fabric sail above a sea-level podium.

## Surroundings

- artificial island 280 m offshore
- Jumeirah Beach Hotel (wave shape) on the shore
- Persian Gulf

## How OSM maps it

- way 12700546: building=hotel, tourism=hotel, height=321, building:levels=56
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)

## Reference views

- From the Jumeirah public beach (south-west) with the sail and the bridge
- Photos: https://commons.wikimedia.org/wiki/Category:Burj_Al_Arab

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Geometry: curved sail lofts, helipad disc, restaurant wing, mast. Texture: trusses, fabric seams.
- Textures:
  - `ptfe_fabric` 32x32: white fabric with faint seam lines
  - `exoskeleton_truss` 64x64: white X-truss (alpha)
- Scale and gameplay: 321 m: scale to fit; on the coastline, keep the island in the water.

## Uncertain

- sail orientation: take from the OSM outline

## Sources

- https://en.wikipedia.org/wiki/Burj_Al_Arab
- https://www.wikidata.org/wiki/Q62939
- https://www.openstreetmap.org/way/12700546
- Fame: 286275 English Wikipedia page views in 2025, 78 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/burj_al_arab.mjs` (Dec 2026). Burj Al Arab, Dubai (1999, Tom Wright): the sail. A V of two wings of rooms meeting at the curved spine, the open side between the wing tips spanned by the great white fabric wall bulging like a filled spinnaker; the wings draw in towards the spine as they rise, so the whole is a sail 200 m tall; white steel exoskeleton trusses on the wings' faces; the helipad disc and the Al Muntaha restaurant wing cantilevered near the top; the mast to 321 m; on its own island. Plan from OSM (way 12700546: the spine corner at the model's (-52, 36), the wing tips at (49, 36) and (18, -36), the fabric between them; bearing 60).

- Triangles near / mid / far: 763 / 355 / 169; collision 38; asset 17.0 KB.
- LOD switch distances: 70 / 180 / 420 m.
- Uses `maxEdge` (see engineering/landmarks.md, "The Asian set").
- In game: world place `dubai_burj_al_arab`, fit IoU 0.90, outline distance 1.58 m, ares worst RSP 10.1 ms at the four landmark cameras (30 fps).
