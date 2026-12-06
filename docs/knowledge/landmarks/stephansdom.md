# St. Stephen's Cathedral

Tier 2 · church · Vienna, AT (Europe) · local name: Stephansdom (de)

## Location and orientation

- Centre: 48.20849, 16.37311 (OSM outline centre is 4 m away)
- Main axis bearing: 125° (osm way/212496461 min-area rectangle)
- OSM outline, minimum-area rectangle: 109.1 m x 71.1 m, long side at 125.0°
- Main facade faces: 293°
- Wikidata: [Q5943](https://www.wikidata.org/wiki/Q5943) · Wikipedia: https://en.wikipedia.org/wiki/St._Stephen%27s_Cathedral%2C_Vienna · Commons: https://commons.wikimedia.org/wiki/Category:St._Stephen%27s_Cathedral%2C_Vienna
- OSM: [way 212496461](https://www.openstreetmap.org/way/212496461) (outline)

## Dimensions

- Height: 136.4 m · footprint: 34 x 107 m
- south tower: 136.44 m
- north tower: 68.3 m
- heathen towers: 65 m
- roof ridge: 60 m
- roof eaves: 22 m
- roof length: 111 m
- roof height: 38 m
- roof tiles: 230000 m
- roof pitch deg: 80 m
- Wikidata says: height [136.44], width [34.2], length [107.2] (m)

## Materials and colours

- limestone (sandstone), blackened
- glazed ceramic roof tiles
- stone: `#9f9480`
- stone dark: `#5f5a50`
- tile yellow: `#d9b648`
- tile green: `#3e6e4e`
- tile black: `#2a2a28`
- tile white: `#e9e5d8`
- north cupola: `#5d6b6e`

## Defining features (most recognisable first)

1. very steep, huge roof covered in coloured glazed tiles in a zigzag chevron pattern; double-headed eagle mosaics on the south side and the Vienna/Austria arms on the north
2. single tall slender openwork Gothic south tower (Steffl, 136 m) beside the nave, tapering in stages
3. unfinished north tower capped with a Renaissance cupola
4. west front with two Romanesque "Heathen Towers" (octagonal) flanking the Giant's Door
5. dark grey-black weathered stone with gothic gables and pinnacles along the walls

- From far away: One needle spire and a steep patterned roof in the middle of Vienna's old town.
- At street level: From Stephansplatz: colourful tile pattern above blackened gothic walls, the spire overhead.

## Surroundings

- Stephansplatz pedestrian square all around
- Haas-Haus glass building opposite the west front
- Graben and Kaerntner Strasse shopping streets

## How OSM maps it

- way 212496461: building=cathedral, amenity=place_of_worship, religion=christian, tourism=attraction, height=15, building:colour=#B3A480, roof:colour=#77796E, building:material=stone, ele=174
- building:part ways within 250 m of the Wikidata point: 105 (91 with height, max 138.0 m), colours #B3A480

## Reference views

- From Stephansplatz SW looking at the roof and south tower.
- From the north tower looking at the tile eagle.
- Photos: https://commons.wikimedia.org/wiki/Category:St._Stephen%27s_Cathedral%2C_Vienna

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: nave+roof prism with chevron texture, south tower stages with openwork spire (alpha), north tower with cupola, heathen towers
- Far LOD: roof prism + spire
- Geometry vs texture: Tower stages, gables, the roof prism geometry; tile patterns and tracery textures.
- Textures:
  - `stephansdom_roof` 64x64: chevron zigzag tiles yellow/green/black/white
  - `stephansdom_eagle` 64x64: double-headed eagle tile mosaic
  - `gothic_openwork` 32x64: openwork tracery, alpha
  - `dark_limestone` 64x64: weathered stone
- Scale and gameplay: Fits 1:1 (136 m). The existing generic generator already detects a gothic spire here; the precomputed model replaces it. Stephansplatz is a known test scene (perf docs).

## Uncertain

- Axis approx; use the OSM outline.

## Sources

- https://en.wikipedia.org/wiki/St._Stephen%27s_Cathedral%2C_Vienna
- https://www.wikidata.org/wiki/Q5943
- https://www.openstreetmap.org/way/212496461
- Fame: 205986 English Wikipedia page views in 2025, 60 Wikipedia language editions
