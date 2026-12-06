# Al-Khazneh (The Treasury), Petra

Tier 1 · monument · Petra (Wadi Musa), JO (Asia) · local name: الخزنة (ar)

## Location and orientation

- Centre: 30.32206, 35.45145 (OSM outline centre is 7 m away)
- Main axis bearing: 159.1° (osm way/488848937 min-area rectangle)
- OSM outline, minimum-area rectangle: 17.2 m x 6.1 m, long side at 159.1°
- Main facade faces: 70°
- Wikidata: [Q1259626](https://www.wikidata.org/wiki/Q1259626) · Wikipedia: https://en.wikipedia.org/wiki/Al-Khazneh · Commons: https://commons.wikimedia.org/wiki/Category:Al_Khazneh
- OSM: [way 488848937](https://www.openstreetmap.org/way/488848937) (outline)

## Dimensions

- Height: 39 m · footprint: 25 x 12 m
- lower storey top: 20 m
- tholos top with urn: 39 m
- urn: 3.5 m
- facade width: 25 m
- portico columns: 6 m
- column height lower: 12.5 m
- cliff height above facade: 30 m
- plaza width: 40 m

## Materials and colours

- rock-cut Nabataean sandstone (living rock, carved in place)
- facade: `#c98a6b`
- shadowed rock: `#9a5a45`
- cliff bands: `#b8715a`
- dust ground: `#d7b08c`
- interior dark: `#3a2420`

## Defining features (most recognisable first)

1. two-storey classical facade carved into a sheer rose-red cliff (it is a relief, not a free-standing building)
2. lower storey: hexastyle portico of 6 Corinthian columns, the outer two pairs framing side bays, under a wide triangular pediment
3. upper storey: a central round tholos (rotunda) with a conical roof crowned by a stone urn, flanked by two half-pediment pavilions
4. deep dark doorway in the centre of the portico, 3 steps up, smaller doors in the side bays
5. weathered statues in niches between the upper columns (eroded, faceless)
6. rough natural cliff above and around the facade, with the facade recessed into it
7. narrow Siq canyon opening facing the facade: the classic reveal view is a slit of pink facade between dark canyon walls

- From far away: Barely visible from afar: it is in a canyon; the read comes from the cliff and the pediment/tholos outline in sunlight.
- At street level: A towering pink temple front cut into rock, columns in high relief, black door, small open plaza of sand in front.

## Surroundings

- small sandy plaza (~40 m) in front where the Siq ends
- Siq: 1.2 km narrow gorge, 3-12 m wide, walls up to 80 m, entering from the NE
- Outer Siq continues SW toward the theatre and tombs
- camels and horse carts on the plaza

## How OSM maps it

- way 488848937: building=yes, historic=tomb, tourism=attraction
- building:part ways within 250 m of the Wikidata point: 0 (0 with height)
- Notes: Expected as a node or small area (tourism=attraction / historic=archaeological_site); the facade is a cliff relief, so the generic generator draws nothing useful. Model as a cliff block with the carved facade on one face.

## Reference views

- From the end of the Siq looking SW: a vertical slit of glowing facade between dark canyon walls (the iconic reveal).
- Frontal from the plaza: full two-storey facade, people and camels for scale.
- Elevated view from the Al-Khazneh viewpoint trail opposite (above the plaza) looking down at the facade.
- Photos: https://commons.wikimedia.org/wiki/Category:Al_Khazneh

## SM64 modelling notes

- Budget: near ~4500 tris, far ~300 tris
- Near LOD: columns as 8-sided half cylinders in relief, capitals and pediment as geometry, tholos as 12-sided half drum; cliff as rough low-poly mass around
- Far LOD: cliff block with the facade as a texture card
- Geometry vs texture: Columns, entablature, pediments, tholos and urn as geometry (relief depth ~3 m); erosion, statues and banding in texture; the cliff around as large rough triangles with the banded texture.
- Textures:
  - `petra_sandstone` 64x64: rose sandstone with horizontal pink/ochre/red banding
  - `petra_capital` 32x32: eroded Corinthian capital/frieze detail
  - `petra_facade_far` 64x64: whole facade baked for the far LOD
- Scale and gameplay: Fits 1:1 (39 m). Build as part of a canyon: the level should place cliffs (terrain) so the facade sits at the end of a narrow gorge. Steps and portico floor walkable; dark doorway can be a shallow alcove.

## Uncertain

- front_deg ~70 (facade faces roughly ENE toward the Siq exit) estimated; verify against the cliff line in OSM or imagery
- height quoted 39-43 m in sources

## Sources

- https://whc.unesco.org/en/list/326
- https://en.wikipedia.org/wiki/Al-Khazneh
- https://www.wikidata.org/wiki/Q1259626
- https://www.openstreetmap.org/way/488848937
- Fame: 157639 English Wikipedia page views in 2025, 30 Wikipedia language editions

## Model notes

Model: `tools/landmarks/models/petra_treasury.mjs` (Dec 2026). Al-Khazneh, "the Treasury", Petra (1st century, Nabataean): a 39 m two-storey temple front carved in relief into a sheer rose-red sandstone cliff at the end of the Siq. Lower storey: six Corinthian columns (the middle four free standing before the vestibule and its dark door, the outer pairs framing side bays) under an entablature and a wide triangular pediment; upper storey: the round tholos with its conical roof and the urn (39 m) between two half-pediment pavilions; eroded statues between the columns. The facade sits in a cut 28 m wide in the cliff, whose banded rock rises far above it. Faces ENE (bearing -110.9: the model's front is +z). OSM way 488848937.

- Triangles near / mid / far: 1667 / 931 / 317; collision 110; asset 39.2 KB.
- LOD switch distances: 55 / 130 / 260 m.
- Uses `flatten` (see engineering/landmarks.md, "The Asian set").
- In game: world place `petra`, ares worst RSP 17.5 ms at the four landmark cameras (30 fps).
- The cliff around the cut is a closed rock block (the DEM does not resolve the Siq).
