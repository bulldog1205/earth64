# MUTCD and the US streetscape

Shared by: US (all states), PR, VI, GU/AS/MP (Pacific territories, see pacific-islands.md), and in a modified form
CA (TAC MUTCDC), MX (2023 Manual de Señalización, NOM family), the Central American SIECA manual and much of the
Caribbean (US-style yellow diamonds even where traffic drives on the left, e.g. Bahamas, Cayman, Virgin Islands).

## The MUTCD sign family (FHWA, 11th edition, December 2023)

| kind | shape | colours | notes for the artist |
|---|---|---|---|
| STOP (R1-1) | octagon | white legend + border on red | 30 in (0.76 m) on conventional roads, 36 in (0.91 m) on multilane; bottom edge 7 ft (2.1 m) above sidewalk in business/residential areas, 5 ft (1.5 m) rural. "ALL WAY" plaque (white on red) below at 4-way stops. In PR: "PARE". |
| YIELD (R1-2) | down triangle | red border, white centre, red legend "YIELD" | |
| Speed limit (R2-1) | vertical rectangle | black on white: "SPEED / LIMIT / 25" | mph. Residential default 25, school zones 15-20 with flashing beacon "WHEN FLASHING". |
| Regulatory | vertical rectangle | black/red on white | "ONE WAY" arrow is a horizontal black rectangle with a white arrow and black text inside. "DO NOT ENTER" red circle with white bar. "NO PARKING" with red P-circle-slash, or text plates with arrows and times. |
| Warning | diamond | black on yellow | curve arrows, deer, "SLOW CHILDREN" (non-standard but everywhere), "DEAD END", "NO OUTLET". School and pedestrian warnings in fluorescent yellow-green. |
| Guide | rectangle | white on green | freeway signs huge (often 3-5 m wide), street name signs. |
| Services/recreation | rectangle | white on blue / white on brown | blue for hospital "H", gas/food/lodging; brown for parks and historic sites. |
| Work zone | diamond | black on orange | "ROAD WORK AHEAD", orange barrels (drums) with white reflective bands. |

Approximate sRGB for paint: red #c1272d, yellow #ffcc00, fluorescent yellow-green #c8e600, green #006b3f,
blue #003f87, brown #5a3825, orange #f47b20 (FHWA colour specifications are given in CIE chromaticity, so these are
artist approximations, not official values).

Typeface: FHWA Series (Highway Gothic) E Modified on freeways, Series C/D on street signs; some states used
Clearview (2004-2016 interim approval, revoked 2016, reinstated 2018). Mixed case on street names.

### Street name signs (D3-1)
- White legend on green is the national default; MUTCD also allows blue, brown (historic or recreational) or white
  legend on black. Many cities have their own colour: e.g. blue in parts of Florida/California towns, brown in historic
  districts, black with gold in some affluent suburbs.
- Mounted as a pair of blades crossed at 90 degrees on top of the STOP sign pole or a dedicated pole, 2.1-2.4 m up;
  on arterials as large overhead blades (1.2-2.4 m wide) on the signal mast arm, often internally lit.
- Legend: name + abbreviated suffix, often with the house-number block ("100 BLK") and a direction prefix: "N Main St",
  "W 42 St", "SE Hawthorne Blvd". Suffix abbreviations per USPS: St, Ave/Av, Blvd, Rd, Dr, Ln, Ct, Pl, Way, Cir, Pkwy, Hwy, Ter, Trl.
- Letter height 6 in (150 mm) minimum, 8 in (200 mm) on multilane roads over 40 mph.

### Pavement markings
- Yellow separates opposite directions (double yellow centre line; broken yellow where passing allowed), white
  separates same-direction lanes and edges. Left edge line yellow on divided roads.
- Crosswalks: two parallel white lines, or "continental" (ladder-style wide longitudinal bars, now the norm in cities).
- Stop line: solid white bar 12-24 in. Words painted in the lane: "STOP", "SCHOOL", "ONLY", "XING", "BUS ONLY" (red lanes in NYC/SF).
- Curbs painted in some cities (California is the reference): red = no stopping, yellow = commercial loading,
  white = passenger loading, green = short-term parking, blue = disabled parking.

### Signals
- Vertical 3-lamp heads (red, yellow, green) in yellow or black housings with visors; on mast arms in the South and
  West, on span wires strung diagonally across intersections in the South/Midwest (swinging heads), on posts plus
  mast arms in the North-East. Pedestrian signal: white walking person / orange hand, often with countdown digits.

## Street furniture, US-wide

| prop | look | size (w, d, h m) |
|---|---|---|
| post_box | USPS collection box: dark blue domed steel box on four legs, white eagle logo and "UNITED STATES POSTAL SERVICE", pull-down chute | 0.53, 0.51, 1.25 |
| mailbox_kerb | rural/suburban curbside mailbox: half-round steel tunnel on a wooden 4x4 post, red flag on the side | 0.18, 0.48, 1.1 total |
| fire_hydrant | squat cast-iron hydrant, colour by city (red, yellow, silver, chrome-yellow; caps coloured by flow class: blue/green/orange/red) | 0.35, 0.35, 0.75 |
| utility_pole | creosoted brown wooden pole with cross-arms, pole-top grey transformer cans, streetlight cobra-head on an arm | 0.3, 0.3, 11-14 |
| street_lamp | cobra-head LED/sodium luminaire on a galvanised or wood pole; in downtowns cast-iron "acorn" posts | 0.6, 0.3, 9 |
| newspaper_box | coin-op newspaper vending boxes in a row (white, blue, red, yellow), now rarer | 0.45, 0.4, 1.1 |
| parking_meter | single-head grey meters on posts, or pay stations every block | 0.25, 0.2, 1.4 |
| traffic_light | see above | |
| bus_stop_pole | small vertical sign with route numbers on a pole; shelters with ad panels in cities | |
| bin | green/black/blue wheeled carts on the curb on collection day; downtown steel-slat litter bins | 0.6, 0.7, 1.05 |
| flag_pole | US flag on houses (bracket on porch post), on gas stations, schools, post offices | 6-9 m pole |
| water_tower | elevated steel tank ("tin man" or spheroid) with town name, Midwest/South | 15 m dia, 40 m |
| guard_rail | W-beam galvanised steel | |

## US streetscape archetypes (pick by region and density)
1. Downtown grid: 2-4 storey brick commercial blocks with cornices, ground-floor plate glass, projecting blade signs,
   painted "ghost signs" on side walls, awnings, angle parking (small towns).
2. Strip: wide arterial (5-7 lanes, centre turn lane), parking lots in front, pylon signs (tall poles with stacked
   lit panels), gas station canopy, fast-food buildings, billboards on steel monopoles.
3. Suburb: single-family houses with lawns, driveways, garage doors facing the street, no fences in front,
   mailboxes, basketball hoop on the garage, sprinklers; cul-de-sacs; sidewalks optional.
4. Rural: farmsteads (red barn, silo, metal machine shed), gravel roads, mailbox clusters, grain elevators by the railroad.

Regional deltas are in countries/US.md (New England, South, Southwest, California, Midwest, NYC, Alaska, Hawaii, Spanish-speaking areas).

## Sources
- https://mutcd.fhwa.dot.gov/ (MUTCD 11th edition)
- https://en.wikipedia.org/wiki/Manual_on_Uniform_Traffic_Control_Devices
- https://en.wikipedia.org/wiki/Road_signs_in_the_United_States
- https://en.wikipedia.org/wiki/Street_name_sign
- https://en.wikipedia.org/wiki/Highway_Gothic
- https://en.wikipedia.org/wiki/Stop_sign
- https://en.wikipedia.org/wiki/Mailbox
- https://en.wikipedia.org/wiki/Fire_hydrant
