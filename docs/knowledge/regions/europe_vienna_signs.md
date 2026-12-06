# Europe: Vienna Convention road signs, markings and plates

This page holds what almost every country in Europe, Turkey, the Caucasus and Central Asia shares.
Country pages give only the differences. Many MENA and West African states also follow the
same 1968 Vienna Convention: see `maghreb.md`, `gulf.md`, `francophone_west_africa.md`.

## Sign shapes and colours (Vienna Convention, 1968)

| kind | shape | build values |
|---|---|---|
| warning | equilateral triangle with a point up, red border, black pictogram | side 0.9 m in towns (0.6-0.7 m on small streets, 1.2-1.5 m on motorways); border about 1/10 of the side. White field in most countries. **Amber/yellow field (#f7c600 to #ffd200) in SE, FI, IS, PL, GR**, and also on road works in FR, ES, IT, NO, CH and others |
| prohibition | circle, red ring (#c1121c to #d52b1e), white field, black symbol | diameter 0.6 m in towns, 0.4 m on small streets, 0.9 m on fast roads. The speed limit is a black number in the ring, in km/h, with no unit |
| no parking / no stopping | circle, blue field (#1f4e9c), red ring; one red slash = no parking, a red X = no stopping | 0.6 m |
| mandatory | circle, blue field, white arrow or symbol | 0.6 m |
| STOP | red octagon (#c8102e), white border and Latin "STOP" (except TR "DUR", AM "ԿԱՆԳ"; the Arabic world uses "قف") | across the flats, 0.6 m in towns, 0.9 m on rural roads; the letters are about 1/3 of the height |
| give way | inverted triangle, red border, white field (yellow in the amber countries above) | side 0.9 m |
| priority road | white-bordered yellow diamond (#ffcc00) on a white square | 0.6 m |
| information | blue square or rectangle (one-way, parking "P", pedestrian crossing, bus stop) | 0.6 x 0.6 m; P = white P on blue |
| town entry | a rectangle with the place name. In DE it is **yellow** with black text; in many others it is white with black or red text (FR has a red border). Country pages give their own | 1.5-2.0 x 0.5-0.9 m |

Mounting: a galvanised grey steel pipe, 60-76 mm, with the sign's lower edge 2.0-2.3 m above the
pavement in towns. The back of the sign is grey aluminium. Several signs stack on one pole, with
supplementary plates (white with black text, e.g. "Anlieger frei", "7-19h") below the main sign.

## Direction signs

Two families exist, and a level rarely shows a motorway, so this matters mainly on big roads:

- **Blue motorways**: DE (main roads yellow with black text), FR and GB and IE (main roads green), AT, NL (all roads blue),
  BE (on the motorway; signs that lead to it are green), ES, PT, PL (other roads green), LU, DK, NO.
- **Green motorways**: IT, CH, HR, SI, RS, BA, ME, MK, GR, CZ, SK, HU, RO, BG, TR, RU, UA, BY, FI, SE (green since about 1978, see `nordic.md`),
  with the main roads in blue.
- These come from general knowledge and are not cross-checked on a source page. Treat them as a default;
  a country page overrides them.
- In towns, local direction signs are white with black text in most of Europe (DE, AT, CH, FR, GB...).
  Brown is used for tourist sights.

## Typefaces (for the text engine)

From the Wikipedia "Comparison of European road signs" article:

- DIN 1451: DE, CZ, LV, plus HU (lookalike). Motorways in GR.
- Transport (Kinneir/Calvert): GB, IE (with an oblique Irish), IS, MT, PT. Greece uses a modified Transport.
- Caractères: FR (and LU, mixed).
- Alfabeto Normale/Stretto (a heavier Transport): IT, AL, SM.
- Carretera Convencional: ES. ASTRA-Frutiger: CH, LI. Tern: AT, SK.
- SNV: BE, BA, BG, HR, ME, MK, RO, SI, RS.
- ANWB/RWS (FHWA-derived): NL. Tratex: SE. Trafikkalfabetet: NO. Dansk Vejtavleskrift: DK. Arial Narrow Bold: EE.
- GOST 10807-78 / GOST R 52290-2004 (a narrow Cyrillic road font): RU, BY, UA (DSTU 4100, now "Road UA"), MD, AM, AZ, GE, LT, and Central Asia.
- Turkey: FHWA-derived "E" and "O" series.

For the engine: two looks cover most of Europe. One is a **DIN-like condensed grotesque**
(DIN, Tern, SNV, Frutiger and GOST all read like this at N64 resolution). The other is a **rounded
Transport-like humanist** (GB, IE, IT, ES, PT, GR, FR Caractères).

## Road markings

- The centre line is **white** everywhere in Europe (dashed; solid near junctions and bends), and in TR, the Caucasus and Central Asia.
  Exception: **Norway has a yellow centre line** (white edge lines). Finland had yellow until 1973 and uses white now.
  Iceland uses white.
- Edge lines are white. Temporary road works are marked in yellow (DE, CH, AT and others) or orange.
- Crosswalk: **zebra** (white bars parallel to the kerb, 0.5 m wide with 0.5 m gaps, 3-4 m long) in almost all of Europe.
  Differences: GB, IE, MT, CY, GI have zebras with **Belisha beacons** (amber globes on black-and-white poles)
  and zig-zag kerb lines. FR crossings have no "pre-stop line". Some countries paint the zebra bars red
  and white or yellow and white near schools (RU, UA, BY "yellow-white" zebras since about 2014).
- Stop line: one solid white line, 0.3-0.5 m. The word "STOP" is painted on the road in front of STOP signs in many countries.
- The kerb is grey granite or concrete, 12-15 cm high.

## Licence plates

| style | where | build values |
|---|---|---|
| **EU format** | all EU states | 520 x 110 mm (cars), white field (#ffffff), black characters, a blue band on the left (#003399, 40 mm wide) with 12 yellow stars (#ffcc00) round a white country code (D, F, I, E, PL, ...) |
| **yellow rear** | GB (rear yellow #f7d117, front white), NL (front and rear yellow, NL band), LU (yellow both), CY (rear yellow) | the yellow is about #f7d117 |
| **red characters** | BE: white plate, **dark red letters** (#b0001e), "B" band | |
| **non-EU with a band** | UA, MD, RS, ME, BA, MK, AL, GE, TR (TR has a blue band with "TR"), BY (no band, a flag), CH (white, no band, canton shield), NO (white, flag band, "N"), IS | 520 x 110 mm white |
| **Russia** | white plate with black characters, a separate right-hand box with the region number and "RUS" plus the flag | 520 x 112 mm |

## Shared European street furniture (defaults when a country page says nothing)

- Galvanised grey sign poles; bus stop: a pole with a round or square sign (green H in a yellow circle in DE and AT,
  a red-bordered sign elsewhere) and often a glass shelter with an advertising panel (the "Abribus" type, 1.5 x 3.5 x 2.5 m).
- Glass, paper and plastic recycling containers are common everywhere in the EU.
  Colours: glass green or grey, paper blue, plastic yellow. Sizes are 1.5-2 m.
- Bollards: dark grey or black steel, 0.9-1.0 m, with a white or red reflective band.
- Lamps: tall grey poles (8-12 m) on main roads; on old streets, heritage lanterns on wall brackets or cast-iron posts.
- Café tables with parasols (sponsored beer or coffee brands, shown here as plain colours) all summer.

## Sources

- https://en.wikipedia.org/wiki/Comparison_of_European_road_signs
- https://en.wikipedia.org/wiki/Warning_sign
- https://en.wikipedia.org/wiki/Stop_sign
- https://en.wikipedia.org/wiki/Vienna_Convention_on_Road_Signs_and_Signals
- https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_the_European_Union
