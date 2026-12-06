# West and Central Africa: the shared street

The base layer for MR ML NE TD SN GM GW GN SL LR CI BF GH TG BJ NG CM CF GQ GA CG CD CV ST SD SS.
Language families sit on top of it: `francophone_west_africa.md`, `anglophone_west_africa.md`,
`lusophone_africa.md`, `central_africa.md` and `sahel_markets.md` (dry belt, Arabic on mosques and in MR/SD/TD).
Arabic writing rules are in `arabic_signage.md`. Country pages hold only what differs.

## 1. Roads and traffic

- **Every country here drives on the right.** Nigeria (1972), Ghana (1974), Sierra Leone (1971) and The Gambia
  (1965) switched from left; old British-style habits remain only in vocabulary ("roundabout", "lorry park").
- Signs follow the 1968 Vienna family (see `europe_vienna_signs.md`): red-ringed circles, red-bordered warning
  triangles with a white field, a red octagon reading **STOP** in Latin capitals (Sudan writes قف; see `SD.md`),
  km/h. Nigeria's manual cross-references every sign to the UN Convention and also allows a yellow field inside
  prohibition rings. Liberia is the odd one with some US-style signs.
- Signs are **sparse**: a busy city junction has a traffic light (often dead, a policeman instead), a few
  regulatory discs and painted kerbs. Side streets have none. A level should place far fewer signs than in Europe.
- **Painted kerbs** at roundabouts, medians and junctions: red-white (Central Africa), black-white or
  black-yellow (Nigeria, Ghana, Sudan). Concrete chevron barriers on medians.
- **Speed bumps** (`speed_bump`), often unpainted asphalt humps, sometimes yellow-black, at every school,
  market and checkpoint.
- Police and gendarmerie **checkpoints** (`checkpoint`) at town exits: a rope or spike strip, oil drums, a
  shade hut.
- Road markings: dashed white centre line on main paved roads (Nigeria uses yellow too), faded zebras near
  schools and markets. Most residential streets are **laterite** (red-orange dirt, #b5562b to #c8743a) with
  potholes and puddles in the wet season, or sand in the Sahel.
- **Open concrete drains** (gutters 0.4-1.0 m wide and deep) line both sides of paved roads, bridged by
  slabs at every gate and shop. This is one of the strongest visual cues: build it on every paved street.

## 2. Licence plates (summary; details on country pages)

| country | look |
|---|---|
| NG | white, blue (private) or red (commercial) letters, map outline, state name and slogan on top, "FEDERAL REPUBLIC OF NIGERIA" below, US size 300 x 152 mm, "ABC-123DE" |
| GH | white (private) or yellow (commercial), black, "GR 1234-20" (region, number, year) |
| SN | white with blue flag strip "SN", "AA-123-BC" since 2019; old white-on-blue "DK-1234-A" |
| CI | white, black, "AB-123-CD" since 2023; old white on blue with an orange "CI" band |
| TG | white with dark blue or black, flag and "TG" on the left, "1234-AB"; commercial red on yellow |
| BJ | white, black, "AB 1234"; commercial red on orange; motorbikes white on red |
| CM | black on orange with the CEMAC emblem; CG, CF, GQ black on white; GA black on yellow |
| ML NE GN SL GM MR CV ... | see the country pages |

Most are the European 520 x 110 mm shape; Nigeria and Liberia use the US 12 x 6 in shape.

## 3. Overhead and utilities

- `utility_pole`: concrete or creosoted wood, 8-10 m, with sagging cables and **`wire_tangle`** of
  illegal tap-offs. Pole-mounted transformers on platforms. Prepaid meter boxes on walls.
- `water_tank`: black or blue plastic cylinders (1-2 m^3) on steel stands or rooftops, everywhere a mains
  supply is unreliable; tallest in Nigeria and Ghana.
- `generator`: diesel or petrol sets in front of shops (Nigeria, Liberia, Guinea, South Sudan most).
- `satellite_dish`: on many roofs, small (0.6-0.9 m).
- Street lighting is patchy: tall steel poles with one or two arms on main roads, often solar-panel lamps
  (panel on top of the pole, battery box halfway) on newer roads. Side streets are dark.

## 4. Commerce at street level

- `umbrella_stall`: a table under a big beach umbrella (2 m) in a mobile operator's colours - **yellow**,
  **orange**, **red**, **green** or **light blue**, by operator. They sell phone credit, mobile money, SIMs.
  The single most common roadside object in towns. Draw the colours generically, no logos.
- `phone_credit_kiosk` / `container_shop`: wooden or sheet-metal kiosks (2 x 1.5 x 2.4 m) and 20 ft shipping
  containers painted entirely in an operator's or a drink brand's colours.
- `market_stall`: timber frame with corrugated or tarp roof, 2-3 m wide, goods in enamel basins and on mats.
- `water_sachet_seller`: head pans or cool boxes of 500 ml water sachets ("pure water" in NG/GH,
  "eau en sachet" / "sachet d'eau" in the francophone states).
- `fuel_bottle_stand`: petrol in 1-1.5 l glass bottles and jerrycans on a bench (Benin "kpayo", Togo, Niger,
  Chad, Cameroon north, Guinea).
- Roadside **vulcanisers** (tyre repair): a stack of old tyres, a compressor, a hand-painted board
  ("Vulcanizer" in NG/GH, "Vulcanisateur" / "Vulca" in the francophone states).
- **Hand-painted signs** (`hand_painted_signs`): on wall, plywood or sheet metal; big capital letters,
  outlined, with a pictogram (a haircut grid at barbers, a phone, a fish, a tyre). Barber boards with a grid of
  painted hairstyles are a pan-West-African icon.
- Shop names are very often **religious**: Christian slogans in the south (NG, GH, CM, CD, LR, SL) and
  Muslim ones in the north and the Sahel (Alhamdoulillah, Al Barka, Touba, Bismillah).

## 5. Houses and ground floors

- Compounds behind **cement-block walls** 2-2.5 m high, painted or bare grey, often topped with broken glass
  or razor wire; a steel **gate** painted in a bright colour (blue, green, red) with the house or plot number
  painted on it.
- One- or two-storey shops in rows with **steel roll-up shutters** or folding steel doors (painted blue, green,
  red), concrete steps up from the drain slab, a deep shade overhang or a corrugated lean-to.
- Window bars (`window_bars`) on every ground-floor window. Unfinished upper floors with rebar sticking out.
- Roofs: corrugated iron, rusty brown (#7d4a2a) to galvanised grey; flat concrete in the Sahel.

## 6. Liveliness (all of the region)

- Motorbike and tricycle taxis, minibuses with a conductor hanging out of the door, head porters
  (`head_porters`) with basins, plastic chairs (`plastic_chairs`) in front of bars and shops, goats and
  chickens in residential streets (`street_animals`), laundry on walls and lines, church and mosque banners,
  election posters, funeral notices (GH), football shirts.
- Smoke from grills (suya, dibi, brochettes, fish), charcoal sacks, women frying at a pot on a tripod.

## 7. Palette

Laterite #b5562b, dust #d9b48a, concrete grey #9a9a92, rust roof #7d4a2a, galvanised #b8bcbf, foliage #3f6b2a,
operator yellow #ffcc00, operator orange #ff7900, operator red #e40000, operator green #2f8a3a, light blue #1dc4ff.

## Sources

- https://en.wikipedia.org/wiki/Right-_and_left-hand_traffic
- https://www.fmw.gov.ng/themes/front_end_themes_01/images/uploads_images/1569354651.pdf
- https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Nigeria
- https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Ghana
- https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Senegal
- https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Ivory_Coast
- https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Togo
- https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Benin
- https://en.wikipedia.org/wiki/Vehicle_registration_plates_of_Cameroon
- country pages for the remaining sources
