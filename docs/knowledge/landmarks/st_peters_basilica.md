# St. Peter's Basilica

Tier 1 · church · Vatican City, VA (Europe) · local name: Basilica di San Pietro (it), Basilica Sancti Petri (la)

## Location and orientation

- Centre: 41.90216, 12.45388 (OSM outline centre is 32 m away)
- Main axis bearing: 89.4° (osm way/244159210 min-area rectangle)
- OSM outline, minimum-area rectangle: 216.7 m x 156.0 m, long side at 89.4°
- Main facade faces: 97°
- Wikidata: [Q12512](https://www.wikidata.org/wiki/Q12512) · Wikipedia: https://en.wikipedia.org/wiki/St._Peter%27s_Basilica · Commons: https://commons.wikimedia.org/wiki/Category:Saint_Peter%27s_Basilica
- OSM: [way 244159210](https://www.openstreetmap.org/way/244159210) (outline)

## Dimensions

- Height: 136.6 m · footprint: 150 x 220 m
- cross top: 136.57 m
- facade attic statues top: 51 m
- facade cornice: 45.55 m
- drum top: 74 m
- dome lantern base: 118 m
- dome inner diameter: 41.47 m
- facade width: 114.69 m
- facade statues: 13 m
- statue height: 5.7 m
- square width: 240 m
- colonnade columns: 284 m
- obelisk height: 25.5 m
- Wikidata says: height [136.6], width [150.0], length [220.0] (m)

## Materials and colours

- travertine
- lead-covered dome
- bronze
- travertine: `#e0d6bf`
- travertine shadow: `#b1a68e`
- dome lead: `#8f979b`
- dome ribs: `#d9d4c7`
- square paving: `#8d8780`
- sampietrini: `#6f6a63`

## Defining features (most recognisable first)

1. enormous ribbed dome (Michelangelo) with 16 paired-column buttresses around the drum, 16 ribs and a tall lantern with ball and cross
2. two small satellite domes on either side of the main dome
3. very wide flat facade (Maderno): giant Corinthian columns and pilasters, central pediment, the Benediction Loggia
4. attic topped by 13 statues (Christ and apostles), clocks at both ends
5. Bernini's oval Piazza: two curved 4-row colonnades (284 columns) like embracing arms, topped by 140 saint statues
6. Egyptian obelisk in the centre with two fountains on the long axis
7. trapezoidal forecourt (Piazza Retta) and steps in front of the facade

- From far away: The great dome dominating Rome's skyline, grey-blue ribs on a light drum.
- At street level: From the oval piazza: colonnade arms, obelisk, and the dome rising above the wide facade.

## Surroundings

- St Peter's Square (oval, 240 m wide) to the east
- Via della Conciliazione running east to the Tiber
- Vatican Palace and Sistine Chapel to the north

## How OSM maps it

- way 244159210: building=basilica, historic=church, amenity=place_of_worship, religion=christian, tourism=attraction, height=136.5, building:levels=2, building:colour=lightyellow, roof:colour=lightcoral, building:material=stone
- building:part ways within 250 m of the Wikidata point: 64 (48 with height, max 136.5 m), colours lightyellow, white
- Notes: Tagged with the wikidata id: way 244159210 (building=basilica, historic=church, height=136.5). 64 building:part ways within 250 m (48 with height).

## Reference views

- From Via della Conciliazione looking W: facade with dome behind.
- From the dome lantern: keyhole-shaped piazza.
- Photos: https://commons.wikimedia.org/wiki/Category:Saint_Peter%27s_Basilica

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: dome revolved 32 segments with rib ridges and drum buttress columns, lantern; facade with column rhythm as fins; colonnades as curved arcs of instanced columns (alpha billboard rows near too)
- Far LOD: dome + body block + two arc strips
- Geometry vs texture: Dome, drum, facade masses, piazza curves and obelisk geometry; windows, statues and column rows textures/billboards.
- Textures:
  - `stpeter_facade_bay` 64x64: giant order bay
  - `colonnade_row` 64x64: 4-row Tuscan colonnade, alpha
  - `dome_lead_ribbed` 32x64: lead panel between ribs
- Scale and gameplay: Fits 1:1 vertically only just (137 m); the piazza + basilica is ~500 m long: in a 300 m level choose either the piazza or the basilica centre. Model the square too (it is half the recognition).

## Uncertain

- front_deg: facade faces roughly east (the basilica is occidented).

## Model notes

`tools/landmarks/models/st_peters_basilica.mjs` -> `web/assets/landmarks/st_peters_basilica.e64lm` (138 KB): near 5575 / mid 3410 / far 1207 triangles, 479 collision triangles.

- Modelled: the ribbed dome on a pointed profile with 16 ribs and dormer rows, the drum with 16 paired-column buttresses, the lantern with ball and cross at 136.6 m, the four satellite domes, the OSM outline's body with travertine bays (reaching 14 m down: the hill falls to the piazza), attic and the nave roof, Maderno's facade with 8 giant columns, pilasters, pediment, the 13 attic statues and the clock pavilions, the sagrato and the steps falling to the piazza.
- Dec 2026 art review: the facade faces east, away from the level's south-west afternoon sun, so it is lit by the sky only and darkened by its own columns' AO: it read very dark grey in the mid shot. Normals were right (+x); the facade's materials (facadeL, wallF, travF, travSF) carry emissive 0.32 and the sagrato's paving 0.25 with a lighter stone; the steps got their front face down to the lower piazza (the shaded box behind showed as a black band). The 'pale stack of dome outlines' was the far tier and the impostor drawn with the near tier (blob.js `landmarkAltPages`).
- Simplified / left out: Bernini's colonnades, the obelisk and the fountains were modelled first but removed: the piazza lies 10-18 m lower than the basilica's floor (terrain 33 m at the dome, 20 m at the facade, 2-4 m at the obelisk) and a rigid model floated over it; they stay as the scene's OSM buildings (a separate piazza model placed at its own ground would bring them back). Statues are 16-triangle figures. The scene's buildings here come from vector tiles that differ from the OSM outline (IoU 0.49: the landmark test's 0.55 fails for this place).
- Frame and fit: x along the nave (the facade at +x facing east), the dome's centre at the origin, bearing -0.6; footprint = OSM way 244159210.
- Measured: fit IoU 0.49 vs the scene's OSM buildings, outline distance 11.71 m, 23 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.0 (30.2), close 30.0 (26.6), mid 30.0 (20.8), overview 30.0 (21.2); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 172/172, kicks 6/6, swim_ok 0/0 (world suite place `rome_stpeters`, Nov 30 2026)

## Sources

- https://en.wikipedia.org/wiki/St._Peter%27s_Basilica
- https://www.wikidata.org/wiki/Q12512
- https://www.openstreetmap.org/way/244159210
- Fame: 1131923 English Wikipedia page views in 2025, 133 Wikipedia language editions
