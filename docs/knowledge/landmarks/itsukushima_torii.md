# Itsukushima Shrine and Floating Torii

Tier 2 · shrine · Hatsukaichi (Miyajima), JP (Asia) · local name: 厳島神社 大鳥居 (ja)

## Location and orientation

- Centre: 34.29577, 132.32011 (OSM outline centre is 89 m away)
- great torii (approx., ~200 m NW of the main hall in the bay): 34.2963, 132.3189
- Main axis bearing: 78.6° (osm way/1306168429 min-area rectangle (site polygon of about the landmark's size))
- OSM outline, minimum-area rectangle: 359.2 m x 280.1 m, long side at 78.6°
- Main facade faces: 315°
- Wikidata: [Q191763](https://www.wikidata.org/wiki/Q191763) · Wikipedia: https://en.wikipedia.org/wiki/Itsukushima_Shrine · Commons: https://commons.wikimedia.org/wiki/Category:Itsukushima_Shinto_Shrine
- OSM: [way 1306168429](https://www.openstreetmap.org/way/1306168429) (area)

## Dimensions

- Height: 16.6 m · footprint: 100 x 300 m · **does not fit 1:1** (see SM64 notes)
- great torii: 16.6 m
- torii kasagi length: 24.2 m
- torii main pillar girth: 9.9 m
- torii type: ryōbu (4 auxiliary legs)
- torii to shrine: 200 m

## Materials and colours

- camphor and cedar wood, vermilion lacquer
- shrine halls on piers over the tidal flat
- vermilion: `#d4452b`
- black cap: `#1e1c1b`
- white walls: `#efe9dc`
- roof bark: `#5a4636`
- sea: `#4d7b8a`
- mudflat: `#8a7b62`
- forest: `#2f4c2c`

## Defining features (most recognisable first)

1. great vermilion torii standing in the sea, 16.6 m tall, with 4 smaller auxiliary legs (ryōbu style)
2. black upper kasagi beam with curved ends and a plaque
3. shrine complex of vermilion corridors and halls on stilts over the water
4. at high tide everything appears to float; at low tide walkable mudflat
5. forested Mount Misen behind

- From far away: Red gate standing alone in the water in front of a wooded island.
- At street level: Vermilion corridors on stilts over the water, torii framed between the halls.

## Surroundings

- Seto Inland Sea bay
- Miyajima town and deer
- Mount Misen (535 m)
- five-storey pagoda on the hill north

## How OSM maps it

- way 1306168429: religion=shinto, boundary=protected_area
- building:part ways within 250 m of the Wikidata point: 1 (1 with height, max 1.0 m)

## Reference views

- From the shrine corridor looking out to the torii at high tide
- Torii in front of the island from a ferry at sunset
- Photos: https://commons.wikimedia.org/wiki/Category:Itsukushima_Shinto_Shrine

## SM64 modelling notes

- Budget: near ~3500 tris, far ~350 tris
- Geometry vs texture: Torii ~200 tris; corridors as boxes on posts.
- Textures:
  - `torii_vermilion` 32x32: shared
  - `jp_white_panel` 32x32: white plaster with vermilion frame
- Scale and gameplay: Torii must stand in water: place it in the bay at its true position even if OSM water covers it; water level matters.

## Uncertain

- torii coordinate approximate; take it from the OSM node/way tagged historic/man_made torii

## Sources

- https://whc.unesco.org/en/list/776/
- https://en.wikipedia.org/wiki/Itsukushima_Shrine
- https://www.wikidata.org/wiki/Q191763
- https://www.openstreetmap.org/way/1306168429
- Fame: 166030 English Wikipedia page views in 2025, 71 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/itsukushima_torii.mjs` (Dec 2026). The Great Torii of Itsukushima Shrine, Miyajima (1875): the vermilion "floating" gate, 16.6 m, standing in the sea 200 m before the shrine. Two massive main pillars of camphor wood (girth 9.9 m) with four auxiliary legs (the ryōbu style) joined by short tie beams with little roofs; the black kasagi on top (24.2 m) curving up at the ends over the shimaki; the nuki tie beam; the plaque between them. It stands in the water: flatten off, the legs reach into the sea bed. The outline is OSM way 555763409 (the kasagi along the model x axis, bearing 130.5: the gate faces the open sea to the north-west, the model's +z... the shrine side -z).

- Triangles near / mid / far: 540 / 388 / 172; collision 30; asset 12.0 KB.
- LOD switch distances: 45 / 120 / 260 m.
- Uses `flatten` (see engineering/landmarks.md, "The Asian set").
- In game: world place `miyajima_torii`, fit IoU 0.90, outline distance 0.15 m, ares worst RSP 9.5 ms at the four landmark cameras (30 fps).
