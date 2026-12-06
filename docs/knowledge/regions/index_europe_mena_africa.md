# Half 1 index: Europe, Caucasus, Central Asia, MENA, West and Central Africa

104 countries and territories, each with `countries/<ISO2>.md` and `web/js/n64/data/culture/<ISO2>.json`.
Shared patterns are in the region pages listed at the end. Prop ids are in `_prop_ids.md`.

Lookup codes: the country grid (`web/js/n64/data/countries.js`) also returns codes for places that are not ISO
countries. Here is how they map:

- `EH` has its own file, which follows MA.
- `CYN` (Northern Cyprus) should map to the "Northern Cyprus" region in `CY.json`.
- `AX` (Åland) is a region in `FI.json`: Swedish only.
- `XK` is Kosovo.

## Countries

| ISO2 | main sign languages / scripts | 3 most characteristic props |
|---|---|---|
| **Western and Central Europe** | | |
| DE | German (ß, umlauts); Sorbian stacked in Lusatia; Turkish/Arabic shop signs in big-city districts | yellow post box with horn, Litfaßsäule, red gothic "A" pharmacy |
| FR | French; Breton, Alsatian, Basque, Corsican, Occitan, Catalan as a 2nd line below | green LED pharmacy cross, red TABAC carrot, Morris column / Wallace fountain (Paris) |
| GB | English; Welsh first in Wales; Gaelic in the Highlands and Western Isles; Irish/Ulster Scots in NI | red pillar box, red K6 phone box, Belisha beacon + zig-zags |
| IE | Irish over English (Irish oblique mixed case, English in capitals); Irish only in the Gaeltacht | green post box, yellow diamond warning signs, painted pub fronts |
| GI | English; Spanish/Llanito on heritage tiles | red pillar and phone boxes, red-and-white ceramic street tiles, Barbary macaques |
| MT | Maltese over English (ċ ġ ħ ż, għ) | gallarija wooden balconies, red pillar box, blue-on-white ceramic street tile |
| NL | Dutch (ij); Frisian in Fryslân | orange PostNL box, black-and-white banded traffic-light poles, Amsterdammertje bollards / bike racks |
| BE | Dutch / French / German by area; Brussels two-name French/Dutch plates | red post box, traffic-light poles by region, frietkot chip hut |
| LU | French + Luxembourgish (ë é), German | yellow plates, yellow post box, tram |
| CH | German (ss, no ß), French, Italian, Romansh, one per area | yellow pedestrian crossings, yellow hiking signposts, drinking-water fountains |
| AT | German (ß); Slovene in Carinthia, Croatian/Hungarian in Burgenland | Vienna blue street sign with the district number, yellow bus-stop disc with H, Würstelstand |
| LI | German (Swiss spelling) | black "FL" plates, yellow post box, flag with crown |
| MC | French; Monegasque on old-town plates | red post box, white plate with blue characters, red-white flags |
| AD | Catalan (ç, l·l) | duty-free shops, two post networks, ski lifts |
| SM | Italian ("Contrada") | white post box, white-blue flags, stone towers |
| VA | Italian, Latin | Swiss Guard post, SCV plates, yellow/blue post box |
| IT | Italian; German in South Tyrol, French in Aosta, Slovene in Trieste, Ladin trilingual | blue "T" Tabacchi sign, colour-coded bin rows, votive shrines / nasone fountains |
| ES | Spanish; Catalan-only plates in Catalonia, Basque/Spanish, Galician | big green LED pharmacy cross, kerbside container rows, yellow Correos box |
| PT | Portuguese | calçada mosaic pavement, azulejo street plates and facades, red CTT box / yellow trams |
| GR | Greek capitals + Latin line | periptero kiosk, kandylaki roadside shrine, rooftop solar heaters |
| CY | Greek + English (Arial); Turkish in the north (DUR) | yellow British pillar box, periptero, rooftop solar heaters |
| **Nordic and North Atlantic** | | |
| IS | Icelandic (þ ð æ) | yellow "Einbreið brú" sign, red post box, yellow edge posts |
| NO | Bokmål/Nynorsk; North Sámi, Kven, Cyrillic near Kirkenes | yellow centre line, garden flag pole with pennant, M passing-place sign |
| SE | Swedish; Sámi, Meänkieli in the north | yellow post box, amber warning signs, yellow taxi plates ending in T |
| FI | Finnish/Swedish stacked (majority first); Sámi; Åland Swedish only | yellow + blue post boxes, car-heater posts, grill kiosk |
| DK | Danish (æ ø å) | bike racks, hot-dog wagon, white-red local signs (no post boxes since 2025) |
| FO | Faroese (ð ø) | blue post box, turf roofs, Faroese flag |
| GL | Greenlandic over Danish | boardwalks, above-ground pipes, red "P" post box |
| **Central Europe and Baltics** | | |
| PL | Polish; Kashubian, German, Belarusian, Lithuanian bilingual areas | kapliczka shrine, Warsaw blue plate with red strip, amber warning triangle |
| CZ | Czech (ř ů) | red Prague plate, red + blue house-number pair, orange post box |
| SK | Slovak; Hungarian in the south; Rusyn Cyrillic in the north-east | village loudspeaker, wayside cross, yellow post box |
| HU | Hungarian (ő ű) | marble/white Budapest plate, "Nemzeti Dohánybolt" sign, yellow tram and taxi |
| LT | Lithuanian; Polish/Russian on private signs | carved roofed wooden cross, yellow post box, microdistrict courtyard |
| LV | Latvian; Russian in Latgale | Art Nouveau facades, Riga tram, microdistrict courtyard |
| EE | Estonian; Russian in Narva | orange post box, parcel lockers, Tallinn houses (stone base, timber above) |
| **Post-Soviet East** | | |
| RU | Russian Cyrillic; Tatar, Bashkir, Sakha, Chuvash in their republics | white-on-blue lit address box, kiosk row, yellow gas pipes |
| BY | Russian on shops; Belarusian (ў) on street and metro signs | blue post box, Lenin statue / WWII memorial, tidy courtyard set |
| UA | Ukrainian (і ї є ґ) + Latin line; Russian in occupied areas | dark-blue Kyiv plate, "УКРИТТЯ" shelter sign, "КАВА" coffee van |
| MD | Romanian Latin; Russian; Transnistria Cyrillic; Gagauz | decorated village well, yellow gas pipes, troiță roadside cross |
| **Balkans and Turkey** | | |
| SI | Slovenian; Italian and Hungarian bilingual areas | kozolec hayrack, roadside chapel, yellow post box |
| HR | Croatian; Istria Croatian/Italian | blue plates (Zagreb), "Sobe/Zimmer/Rooms" board, riva bollards |
| BA | Latin in the Federation, Cyrillic in Republika Srpska | sebilj fountain, minarets, nišan gravestones |
| RS | Cyrillic official + Latin shops; Vojvodina multilingual | trafika kiosk, obituary posters, betting shops |
| ME | Latin with Cyrillic second; Albanian in Ulcinj | "Sobe/Rooms/Комнаты" board, stone chapel, yellow post box |
| XK | Albanian over Serbian; Serbian Cyrillic in the north | flag poles (Albanian, Kosovo, US), "Auto Larje" car wash, memorials |
| MK | Macedonian Cyrillic; Albanian in the west | Skopje 2014 statues, burek bakery, red double-decker bus |
| AL | Albanian (ç ë) | concrete bunker, "Lavazh" board, many Mercedes |
| BG | Bulgarian Cyrillic | necrology posters, клек basement kiosk, чешма fountain |
| RO | Romanian (ș ț with comma below); Hungarian in Szeklerland | indigo Bucharest plate with sector tab, NON STOP / covrigi shops, cable tangles |
| TR | Turkish (ı İ ş ğ); some Kurdish, Arabic | red simit cart, flags + Atatürk bust, blue "Sokak" plate / "DUR" sign |
| **Caucasus** | | |
| GE | Georgian Mkhedruli + English (Russian) | yellow gas pipes, carved wooden balconies, tone bread bakeries |
| AM | Armenian + English (Russian); STOP "ԿԱՆԳ" | pulpulak drinking fountains, khachkar cross-stones, pink tuff |
| AZ | Azerbaijani Latin (ə, İ), Russian | purple London-style cabs, flags + leader portraits, yellow gas pipes |
| **Central Asia** | | |
| KZ | Kazakh over Russian (Cyrillic), English 3rd, some Latin | aryk channel, bilingual corner plate, ornamented fences and lamps |
| UZ | Uzbek Latin (oʻ gʻ) + old Cyrillic Uzbek, Russian | tandyr oven, tapchan, Damas route van |
| TM | Turkmen Latin | presidential portraits, marble fountains, white-and-gold lamps |
| KG | Kyrgyz over Russian (Cyrillic) | aryk, yurt-shaped kiosk, trolleybus wires |
| TJ | Tajik Cyrillic (ӣ ӯ ҳ ҷ) | aryk under plane trees, tapchan, portrait billboard |
| **Maghreb and Egypt** | | |
| MA | Arabic / Tifinagh (public buildings) / French; Spanish in the north | zellige wall fountain, butane bottles, city-coloured petit taxis |
| EH | as MA | Moroccan flags on lamp posts, checkpoints, desert towns |
| DZ | Arabic + French; Tifinagh and Latin Kabyle in Kabylie | flags on public buildings, martyrs' steles, iron window cages |
| TN | Arabic + French | light-blue/white kerbs, white walls with blue shutters, yellow taxis + striped louages |
| LY | Arabic (some English) | generators, flag bunting, black-and-white taxis |
| EG | Arabic (eastern digits) + English; Ruq'a hand-painted | corner kiosk, foul cart, black-white/yellow kerbs |
| **Gulf and Arabia** | | |
| SA | Arabic + English, mixed digits | shade sails, water coolers, yellow edge lines |
| AE | Arabic + English side by side | air-conditioned bus shelters, cream taxis with coloured roofs, uniform lightbox rows |
| QA | Arabic + English | turquoise taxis, shade sails, maroon flags |
| BH | Arabic + English | orange-white taxis, block/road number signs, Muharram banners |
| KW | Arabic + English, mixed digits | co-op markets, block/street signs, diwaniya chairs |
| OM | Arabic + English | white crenellated houses, yellow private plates, white-orange taxis |
| YE | Arabic, eastern digits | tower houses with stained-glass fanlights, qat stalls, generators |
| **Levant, Iraq, Iran** | | |
| IQ | Arabic; Sorani Kurdish first in Kurdistan | T-walls and checkpoints, generator cable tangles, orange-white taxis |
| IR | Persian (پ چ ژ گ, Persian digits) + small English | charity boxes, martyr murals, jub gutters with plane trees |
| SY | Arabic, eastern digits; Kurdish/Syriac in the north-east | generators, yellow taxis, flags |
| LB | Arabic + French + English (often Latin-only shops); Armenian | generator tangles, red-plate service taxis, Virgin Mary niches |
| JO | Arabic + English, mixed digits | white limestone facades, roof tanks and solar heaters, yellow/white service taxis |
| IL | Hebrew / Arabic / English stacked | red-white/blue-white kerbs, solar heaters on every roof, raised-hand STOP |
| PS | Arabic (+ English) | checkpoints and the wall, black roof tanks, green-on-white plates |
| **West Africa (Sahel and coast)** | | |
| MR | Arabic + French on the same board | donkey water carts, painted boutiques, attaya mats |
| ML | French; Bambara slogans; rare N'Ko | green sotrama minibuses, banco mosques, fuel bottles |
| NE | French; Hausa/Zarma slogans | fada tea circles, white-bordeaux taxis, fuel jerrycans |
| TD | French; Arabic rare | fuel bottles, tea stalls, whitewashed neem trunks |
| BF | French; Mooré slogans | moped swarms, green taxis, maquis |
| SN | French; Wolof (ñ ŋ ë) on painted boards; Arabic on mosques | attaya tea sets, Café Touba carts, Bamba portrait murals |
| GM | English; Wolof | yellow taxis with a green stripe, bantaba platforms, attaya |
| GW | Portuguese | blue-white taxis, blue-yellow toca-toca minibuses, colonial arcades |
| CV | Portuguese; Creole | basalt cobbles, aluguer vans, pastel facades |
| GN | French; N'Ko in Upper Guinea | yellow taxis, generators, rusty roofs on laterite |
| SL | English; Krio | painted poda-poda minibuses, okada/keke taxis, Krio board houses |
| LR | English (US influence) | money-changer umbrellas, kekeh tricycles, generators |
| CI | French (Nouchi slang) | "cabine" umbrellas, maquis with plastic chairs, garba/alloco stalls |
| GH | English; Akan proverbs in shop names | funeral posters, mobile-money kiosks, taxis with yellow fender corners |
| TG | French; Ewe names (ɖ ɛ ɔ ŋ ʋ ƒ) | zémidjan ranks, fuel bottles, Legba shrines |
| BJ | French; Fon/Yoruba names | kpayo fuel bottles, Legba shrines, yellow-shirted zémidjans |
| NG | English; Pidgin, Yoruba, Igbo, Hausa (Latin); Arabic/Ajami in the north | generators, water tanks on stands, POS umbrella stalls |
| **Central Africa and Sudan** | | |
| CM | French; English in NW/SW; Pidgin | call-box umbrellas, red-white kerbs, yellow taxis + benskin motorbikes |
| CF | French | red-white kerbs, umbrella stalls, wire tangles |
| GQ | Spanish | red-white kerbs, double-arm lamps, pharmacy cross |
| GA | French | red-white kerbs, umbrella stalls, plank houses |
| CG | French; Lingala slogans | umbrella stalls, wire tangles, green taxis with white roofs |
| CD | French; Lingala, Swahili slogans | Kinshasa traffic robot, ligablo stalls, yellow minibuses |
| ST | Portuguese | pastel colonial facades, umbrella stalls, bay-front lamps |
| SD | Arabic stacked over English | zir water jars, tea-lady stalls, yellow-black kerbs |
| SS | English | container shops, generators, boda-boda ranks |

## Props by how many countries use them (from the JSON `props`)

1. post_box (52)
2. flag_pole (47)
3. kiosk (47)
4. street_lamp (42)
5. kerb_paint (33)
6. pharmacy_sign (33)
7. bench (32)
8. utility_pole (31)
9. satellite_dish (28)
10. shrine (27)
11. minaret_speaker (25)
12. whitewashed_trunk (24)
13. umbrella_stall (23)
14. dumpster (21)
15. water_tank (21)
16. memorial (21)
17. tram_pole (20)
18. wire_tangle (20)
19. ac_unit (19)
20. drinking_fountain (17)
21. recycling_container (16)
22. street_vendor_cart (16)
23. bus_shelter (15)
24. bollard (15)
25. bin (14)
26. gas_pipe (13)
27. portrait_billboard (12)
28. market_stall (12)
29. playground (11)
30. generator (11)

Lively (from `lively`): street_animals (67), cafe_tables (52), market_crowd (33), laundry_line (30),
plastic_chairs (29), potted_plants (29), glazed_balconies (26), shop_display (25), posters (25),
parked_scooters (21).

These counts were made on 2026-11-29 by counting `props[].id` over all `web/js/n64/data/culture/*.json`. A short
node script reproduces them.

## What the text engine must support

### Scripts and glyphs

- **Latin**
  - Extended European letters:
    - German ß
    - Romanian ș ț with a comma below (U+0219/U+021B), kept apart from the cedilla ş ţ used in Turkish
    - Turkish ı İ ğ ş, with locale-aware case (i becomes İ)
    - Polish ł ą ę ż ź
    - Czech/Slovak ř ů ě ĺ ľ ô ŕ
    - Hungarian ő ű
    - Baltic ā ē ģ ķ ļ ņ ė į ų ū õ
    - Albanian ç ë
    - Icelandic/Faroese þ ð æ ø
    - Maltese ċ ġ ħ ż
    - Welsh ŵ ŷ
    - Irish fadas
    - Sámi á č đ ŋ š ŧ ž
    - Catalan l·l
    - Dutch ij
  - Azerbaijani ə; Uzbek ʻ (U+02BB); Turkmen ä ň ý ž.
  - West African letters: Hausa ɓ ɗ ƙ ƴ; Ewe/Fon ɖ ɛ ɔ ŋ ʋ ƒ; Wolof ñ ŋ ë; Yoruba ẹ ọ ṣ with combining tones;
    Igbo ị ụ ṅ.
- **Greek**: shop signs are in capitals without the tonos.
- **Cyrillic**
  - Russian, plus Ukrainian і ї є ґ, Belarusian ў
  - Serbian/Macedonian ђ ћ џ љ њ ј ѓ ќ ѕ
  - Kazakh ә ғ қ ң ө ұ ү һ і; Kyrgyz; Tajik ӣ ӯ ҳ ҷ
  - Tatar, Bashkir, Chuvash, Sakha, Chechen Ӏ
  - « » quotes (post-Soviet shop names are put in «»)
- **Georgian** (Mkhedruli, tall ascenders and descenders) and **Armenian** (two cases).
- **Hebrew**: right to left, no joining, final forms.
- **Arabic**
  - Contextual shaping, lam-alef, kashida.
  - Two looks: Naskh for official signs and a Ruq'a-like hand for painted boards.
  - Eastern-Arabic digits ٠-٩ (EG, YE, SY, SD, parts of the Gulf). `numerals: "mixed"` means eastern digits on
    the Arabic line and western digits on the Latin line.
- **Persian**: the extra letters پ چ ژ گ, Persian ی ک, the zero-width non-joiner, and Persian digits ۰-۹
  (4, 5 and 6 differ from Arabic). Sorani Kurdish adds ڕ ڵ ۆ ێ ە ڤ.
- **Tifinagh** (Neo-Tifinagh, U+2D30-2D7F): Moroccan public buildings, Kabylie.
- **N'Ko** (U+07C0-07FF, right to left, joined): rare and optional, Upper Guinea and Mali.
- **Ge'ez**: not needed in this half (no Ethiopic signs in these countries).

### Sign layouts that need engine features

- **Stacked bilingual plates.** Which language goes on top depends on the region:
  - Welsh first (Wales since 2016).
  - Irish oblique mixed case above English capitals.
  - Gaelic in green (Scotland).
  - Majority language first (Finland).
  - Brussels FR/NL with equal weight.
  - State language first (KZ, KG, the Russian republics).
  - Arabic over English or French (MENA, SD).
  - Hebrew / Arabic / English trilingual (IL).
  - Arabic / Tifinagh / French trilingual (MA, DZ).
  - Greek over Latin (GR, CY).
  - A second line in a smaller size and another colour or italic (FR regional languages).
- **Right-to-left lines with left-to-right runs** (numbers, phone numbers, brand words): bidi.
- **Script switching by sign type and admin1, not just by country.**
  - Serbia: Cyrillic street plates, Latin shops.
  - Republika Srpska: Cyrillic.
  - North Kosovo: Serbian.
  - Kazakhstan: Kazakh and Russian, with a Latin transition.
  - Northern Cyprus: Turkish.
- **Plate templates with parts.**
  - Paris: an arrondissement line on top.
  - Vienna: the district number before the name.
  - Moscow: a name box plus a square number panel.
  - Bucharest: a sector tab.
  - Warsaw: a red bottom strip.
  - Prague: red and blue number pair.
  - Westminster: a red postal district and a red band.
  - Dakar: three lines (neighbourhood, street, code).
- **Word order.** Type word first ("Rue X", "Via X", "улица X") or last ("X-straße", "X kalea", "X Sokak",
  "X utca"). The `pattern`, `prefixes` and `suffixes` fields carry this. Greek and Russian names often take the
  genitive.
- **Hand-painted style** (Africa, Egypt, Sahel): uneven outlined capitals on walls, and pictogram panels such as
  barber boards with painted haircuts.
- **Painted kerbs and coloured street furniture** are not text but should come from the same style data.

## JSON extensions beyond schema v1 (seen in the files)

The engine may accept or rename these.

- `streetSign`
  - `size [w,h]`, `font`, `notes`, `variants`, `byType` (CI), `numbered` (BJ).
  - `houseNumber.shape` values "painted" and "sticker".
- `regions[]`: `admin1`, `notes`, `stop`, and per-region `vocab`, `shopNames` and `streetSign` overrides
  (ES, NG, AT, BE, CY). `subregions` (CI).
- `traffic`
  - `notes`, `crosswalkColor` (CH yellow), `stopSecond`, `stopSymbol` (IL).
  - Enum values: `convention: "uk"`, `warning: "diamond"` (IE), `centreLine: "yellow" | "mixed"`,
    `crosswalk: "zebra-belisha"`.
- Top level
  - `bilingual: "separate-signs"` (GI), `numerals: "mixed" | "persian"`, `numeralsNotes`, `trilingualOrder`.
  - `translit` and `shopNamesTranslit`.
  - Second-language vocab sets: `vocab_cy`/`vocab_gd` (GB), `vocabTifinagh` (MA), `vocabBerberLatin` (DZ),
    `vocabKurdish` (IQ), `vocabArabic` (IL).
  - `followsCountry` and `flagNotes` (EH).
- Extra vocab keys, such as `tobacco`, `for_sale`, `rooms`, `betting`, `pastry`, `shelter`, `exchange`,
  `tea_house` and `lottery`.

## Region pages (shared patterns)

| page | covers |
|---|---|
| `europe_vienna_signs.md` | Vienna-convention signs, typefaces, markings, EU plates, default European furniture |
| `southern_europe.md` | ES PT IT GR CY MT: shutters, balconies, kiosks, shrines, paving |
| `british_isles.md` | GB IE GI MT (CY): Kinneir/Calvert signs, Belisha zebras, pillar boxes, pubs |
| `nordic.md` | two Nordic sign families, plates, post boxes, street-sign standards |
| `alpine.md` | AT CH LI and alpine IT/FR/DE: chalets, troughs, shrines, hiking signs, PostAuto |
| `benelux.md` | NL BE LU: brick, gables, bikes, traffic-light pole colours, plates |
| `central_europe.md` | V4 and the Baltics |
| `post_soviet.md` | Cyrillic street plates, GOST fonts, microrayon courtyards, kiosks, gas pipes, plates |
| `balkans.md` | script by place, obituary posters, unfinished houses, bunkers |
| `central_asia.md` | aryks, tapchans, tandyrs, Damas vans, Latin/Cyrillic per country |
| `caucasus.md` | GE AM AZ |
| `arabic_signage.md` | Arabic typography, bidi, numerals per country, shared sign words |
| `maghreb.md`, `gulf.md`, `levant.md` | MENA sub-regions (levant also covers Iraq) |
| `west_central_africa_street.md` | the base street layer for West and Central Africa |
| `francophone_west_africa.md`, `anglophone_west_africa.md`, `lusophone_africa.md`, `central_africa.md`, `sahel_markets.md` | the African sub-regions |
