# Notre-Dame de Paris

Tier 1 · church · Paris, FR (Europe) · local name: Cathédrale Notre-Dame de Paris (fr)

## Location and orientation

- Centre: 48.85297, 2.34989 (OSM outline centre is 11 m away)
- Main axis bearing: 116.4° (osm way/201611261 min-area rectangle)
- OSM outline, minimum-area rectangle: 135.3 m x 78.9 m, long side at 116.4°
- Main facade faces: 293°
- Wikidata: [Q2981](https://www.wikidata.org/wiki/Q2981) · Wikipedia: https://en.wikipedia.org/wiki/Notre-Dame_de_Paris · Commons: https://commons.wikimedia.org/wiki/Category:Cath%C3%A9drale_Notre-Dame_de_Paris
- OSM: [way 201611261](https://www.openstreetmap.org/way/201611261) (outline)

## Dimensions

- Height: 96 m · footprint: 48 x 128 m
- west towers: 69 m
- nave roof ridge: 43 m
- nave vault: 33 m
- spire top: 96 m
- gallery of kings top: 20 m
- west rose diameter: 9.6 m
- transept rose diameter: 13.1 m
- west facade width: 41 m
- tower width: 12 m
- Wikidata says: height [69.0, 90.0], width [48.0], length [127.0] (m)

## Materials and colours

- Lutetian limestone
- lead roof on oak frame
- lead-clad oak spire
- stone: `#d6cab0`
- stone dark: `#9d917b`
- roof lead: `#5f6870`
- spire lead: `#4f585f`
- rose glass: `#3a4a8a`
- doors: `#3d2f25`

## Defining features (most recognisable first)

1. west facade: two flat-topped square towers (69 m) on a near-square facade, split into three horizontal bands
2. three deep pointed portals at ground level (Last Judgement in the centre)
3. Gallery of Kings: a row of 28 statues across the facade above the portals
4. great west rose window (9.6 m) between two tall lancet pairs, flanked by statues
5. open arcaded gallery (Grand Gallery) linking the towers, with chimera/gargoyles
6. long nave with a steep grey lead roof and a slender lead spire (96 m) at the crossing
7. ring of flying buttresses around the apse (east end) on the river side
8. transept facades with huge rose windows (13 m) north and south

- From far away: Two square towers at the west end, a long pitched grey roof, a thin pointed spire at the crossing and the spiky buttressed rounded apse at the east.
- At street level: Portals full of carved figures, the Gallery of Kings and the rose window above, from the open parvis.

## Surroundings

- Parvis Notre-Dame: a ~140 x 100 m open stone square to the west
- Seine on both sides (Ile de la Cite), quays below
- Square Jean XXIII garden behind the apse (east)

## How OSM maps it

- way 201611261: building=cathedral, historic=church, amenity=place_of_worship, religion=christian, tourism=attraction, height=10.5, roof:colour=#d0d0d0
- building:part ways within 250 m of the Wikidata point: 112 (102 with height, max 96.0 m)
- Notes: Tagged with the wikidata id: way 201611261 (building=cathedral, historic=church, height=10.5). 112 building:part ways within 250 m (102 with height).

## Reference views

- From the parvis looking ESE: the twin-tower facade head-on.
- From Pont de l'Archeveche / Left Bank looking NE: buttressed apse, spire and nave side.
- From Pont au Double: three-quarter view with the south rose.
- Photos: https://commons.wikimedia.org/wiki/Category:Cath%C3%A9drale_Notre-Dame_de_Paris

## SM64 modelling notes

- Budget: near ~6000 tris, far ~500 tris
- Near LOD: towers with louvred belfry openings, recessed portals, nave + aisles with buttress fins, spire as 8-sided lattice cone, apse as 10-sided half polygon
- Far LOD: two tower boxes, nave prism, spire cone, apse half-cone; textured facade quad
- Geometry vs texture: Towers, portals recess, gallery depth, buttress fins and spire are geometry; statues, tracery and the rose are textures.
- Textures:
  - `nd_west_facade` 64x64: facade band with statues and rose (split into tiles)
  - `nd_gothic_window` 32x64: pointed lancet with tracery
  - `nd_stone` 64x64: limestone ashlar
  - `roof_lead` 32x32: lead standing seams
- Scale and gameplay: Fits 1:1 (96 m spire). Tower tops are flat and walkable (great views); buttress flyers can be platforming. Model the restored 2024 state (spire rebuilt identically).

## Uncertain

- front_deg/axis from memory; the OSM outline bearing will be more precise.

## Model notes

`tools/landmarks/models/notre_dame_paris.mjs` -> `web/assets/landmarks/notre_dame_paris.e64lm` (81 KB): near 3626 / mid 1938 / far 451 triangles, 352 collision triangles.

- Modelled: the west front (three portals with archivolts and tympana, the Gallery of Kings, the rose between lancets, the open Grand Gallery, the belfry lancets on every face, flat tops with pinnacles and the north tower's spirelet), the nave with aisles, galleries, clerestory and lead roof, flying buttresses round the nave and the apse, the transept fronts with 13 m roses and gables, the chevet's chapels, the sacristy, the rebuilt spire (octagonal lantern with gables, the needle with gilt bands, the rooster) and the twelve apostles on the roof slopes.
- Simplified / left out: one bay type for nave and chevet; decals stand 0.2 m proud (z-fighting).
- Frame and fit: x along the nave (compass 116 deg), the crossing at the origin, bearing 26.4; footprint = OSM way 201611261.
- Measured: fit IoU 0.98 vs the scene's OSM buildings, outline distance 0.28 m, 47 generic buildings replaced; ares at the landmark cameras (fps, RSP ms max): street 30.1 (25.6), close 30.0 (24.8), mid 30.0 (30.8), overview 30.1 (23.3); play test: ground_ok 16/16, roofs_ok 8/8, walls_ok 6/6, border_ok 176/176, kicks 6/6, swim_ok 2/3 (world suite place `paris_notredame`, Nov 30 2026)
- Dec 2026 art review: the translucent ghost spires behind the close shot were the far tier / impostor drawn with the near tier (blob.js `landmarkAltPages`), not the model.

## Sources

- https://en.wikipedia.org/wiki/Notre-Dame_de_Paris
- https://www.wikidata.org/wiki/Q2981
- https://www.notredamedeparis.fr/en/
- https://www.openstreetmap.org/way/201611261
- Fame: 870065 English Wikipedia page views in 2025, 125 Wikipedia language editions
