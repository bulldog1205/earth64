# Half-2 country index (Asia-Pacific, the Americas, East and Southern Africa)

126 places of the culture knowledge base: East, Southeast and South Asia, Oceania, the Americas
and the Caribbean, East and Southern Africa (Europe, MENA, the Caucasus, Central Asia and West/Central Africa are the
other half). Each row has `countries/<ISO2>.md` and `web/js/n64/data/culture/<ISO2>.json`.
The "top props" are the three highest-priority props of the JSON (priority 1 first, then frequency).

## Region docs (shared patterns, read these first)

| doc | covers |
|---|---|
| `east-asia-streetscapes.md` | JP, KR, TW shared street look, sign comparison table, addresses |
| `chinese-script-signage.md` | simplified vs traditional by place, vertical blade signs, right-to-left plaques, couplets, fonts |
| `southeast-asia.md` | shophouses, five-foot ways, cable bundles, two-wheelers, street food kit, religion props, STOP words |
| `indian-subcontinent.md` | three-language formula, state scripts, painted boards, IRC signs, autos |
| `australia-nz.md` | AS 1742 / NZ signs, verandah shops, letterboxes, rain tanks |
| `pacific-islands.md` | fale, churches, yard graves, rain tanks, village layouts |
| `mutcd-us.md` | MUTCD and the US streetscape with regional subsections |
| `latin-america.md` | plaza, Spanish signage patterns, SIECA/NOM signs, tiendas, ALTO vs PARE |
| `south-america.md` | what differs from latin-america.md (Mercosur plates, Brazil) |
| `caribbean.md` | Anglophone, Hispanic, Dutch and French islands |
| `sadc-road-signs.md` | SADC RTSM shared by ZA BW NA LS SZ ZW ZM MW MZ AO TZ |
| `east-africa.md` | matatu/boda, mobile money kiosks, painted shop walls, Ge'ez |
| `indian-ocean-islands.md` | MG MU SC KM |

## Agreed JSON extras (beyond schema v1)

`scripts` (ISO 15924), `textFeatures`, `fontFeel`, `translit`, region-level `vocab`/`streetSign` overrides, extra vocab
keys (e.g. `lottery`, `pawn`, `gold_shop`, `water_refill`, `danger`, `welcome`). Text-feature values used:
`vertical-cjk`, `stacked-bilingual`, `stacked-trilingual`, `stacked-quadrilingual`, `indic-shaping`, `brahmic-shaping`,
`rtl`, `arabic-joining`, `nastaliq`, `thaana`, `ethiopic`, `mongolian-vertical`, `tibetan-stacking`, `hangul`,
`bidi-mixed`, `stacked-diacritics`.
`traffic.convention` values: vienna, mutcd, sadc, uk-derived, japan, china, korea, taiwan, australia-nz, latam, mixed.

## STOP sign wording

| text | where |
|---|---|
| STOP | most of the English-, French-, Dutch-, Portuguese-Africa-speaking world, US, CA (outside Quebec), SG, ID, PH, VN, IN, AU, NZ, Pacific, SADC, East Africa |
| ARRÊT | Quebec (CA region); STOP/ARRÊT stacked in New Brunswick, Ottawa |
| ALTO | MX, GT, SV, HN, NI, CR, PA (Belize uses STOP) |
| PARE | South America (AR BO BR CL CO EC PE PY UY VE), CU, DO, PR |
| 止まれ (inverted triangle) | JP |
| 停 | CN, TW; HK "STOP 停" |
| 정지 / STOP | KR; 섯 in KP |
| หยุด / ຢຸດ / ឈប់ / ရပ် | TH / LA / KH / MM |
| BERHENTI | MY, BN |
| ЗОГС | MN |
| ቁም / STOP | ET |
| ᓄᖅᑲᕆᑦ / STOP | Nunavut (CA region) |

## Index

| ISO2 | name | main sign languages | scripts | STOP | top props |
|---|---|---|---|---|---|
| AF | Afghanistan | Dari, Pashto, English | Arab Latn | STOP | blast_wall, street_vendor_cart, food_stall |
| AG | Antigua and Barbuda | English | Latn | STOP | caribbean_house, rum_shop, open_drain |
| AI | Anguilla | English | Latn | STOP | caribbean_house, rum_shop, open_drain |
| AO | Angola | Portuguese | Latn | STOP | zungueira, palm_tree, generator |
| AR | Argentina | Spanish | Latn | PARE | bin, mural, street_name_post |
| AS | American Samoa | English, Samoan | Latn | STOP | fale, yard_grave, church |
| AU | Australia | English | Latn | STOP | shop_verandah, letterbox_post, bin |
| AW | Aruba | Papiamento, Dutch, English, Spanish | Latn | STOP | dutch_gable_house, cactus_fence, cunucu_house |
| BB | Barbados | English | Latn | STOP | caribbean_house, chattel_house, rum_shop |
| BD | Bangladesh | Bengali, English | Beng Latn | STOP | cable_bundle, mobile_money_kiosk, utility_pole |
| BI | Burundi | French, Kirundi, English | Latn | STOP | bicycle_taxi, painted_wall |
| BL | Saint Barthélemy | French, Antillean Creole | Latn | STOP | creole_case, utility_pole, palm_tree |
| BM | Bermuda | English | Latn | STOP | caribbean_house, bermuda_roof, rum_shop |
| BN | Brunei | Malay, Malay, English, Chinese | Arab Latn Hans | BERHENTI | stilt_walkway, mosque, flag_pole |
| BO | Bolivia | Spanish, Aymara, Quechua, Guaraní | Latn | PARE | market_tarp, rebar_roof, flag_pole |
| BQ | Caribbean Netherlands (Bonaire, Sint Eustatius, Saba) | Papiamentu, Dutch, English, Spanish | Latn | STOP | dutch_gable_house, cactus_fence, cunucu_house |
| BR | Brazil | Portuguese, English | Latn | PARE | rooftop_water_tank, plastic_chairs, utility_pole |
| BS | Bahamas | English | Latn | STOP | caribbean_house, colonial_house, rum_shop |
| BT | Bhutan | Dzongkha, English | Tibt Latn | STOP | prayer_flags, chorten, prayer_wheel |
| BW | Botswana | English, Setswana | Latn | STOP | kgotla, acacia, kraal |
| BZ | Belize | English, Spanish, Belizean Kriol | Latn Hans | STOP | stilt_house, water_vat, utility_pole |
| CA | Canada | English, French | Latn Cans | STOP | outside_staircase, utility_pole, community_mailbox |
| CK | Cook Islands | English, Cook Islands Māori | Latn | STOP | yard_grave, food_stall, church |
| CL | Chile | Spanish | Latn | PARE | tsunami_sign, shrine, bin |
| CN | China | Chinese, Hanyu Pinyin, English | Hans Latn Arab Tibt Mong Kore | 停 | parked_motorbikes, shared_bikes, lantern_string |
| CO | Colombia | Spanish | Latn | PARE | plastic_chairs, street_vendor_cart, utility_pole |
| CR | Costa Rica | Spanish, English | Latn | ALTO | gate_grille, verja, utility_pole |
| CU | Cuba | Spanish | Latn | PARE | balcony_iron, royal_palm, slogan_billboard |
| CW | Curaçao | Papiamentu, Dutch, English, Spanish | Latn | STOP | dutch_gable_house, cactus_fence, cunucu_house |
| DJ | Djibouti | French, Arabic, Somali | Latn Arab | STOP | qat_stall, arcade |
| DM | Dominica | English | Latn | STOP | caribbean_house, creole_house, rum_shop |
| DO | Dominican Republic | Spanish | Latn | PARE | caribbean_house, colmado, lottery_booth |
| EC | Ecuador | Spanish, Kichwa | Latn | PARE | market_tarp, rooftop_water_tank, utility_pole |
| ER | Eritrea | Tigrinya, Arabic, English | Ethi Arab Latn | STOP | palm_tree, cafe_tables, bicycle_parked |
| ET | Ethiopia | Amharic, English | Ethi Latn | ቁም STOP | corrugated_fence, kiosk, eucalyptus_scaffold |
| FJ | Fiji | English, Fijian, Fiji Hindi | Latn Deva | STOP | bure, food_stall, church |
| FM | Micronesia (Federated States) | English, Chuukese / Pohnpeian / Kosraean / Yapese | Latn | STOP | food_stall, stone_money, church |
| GD | Grenada | English | Latn | STOP | caribbean_house, fishscale_roof, rum_shop |
| GF | French Guiana | French, Chinese | Latn Hani | STOP | creole_house, palm_tree |
| GP | Guadeloupe | French, Antillean Creole | Latn | STOP | creole_case, utility_pole, palm_tree |
| GT | Guatemala | Spanish, K'iche', Kaqchikel | Latn | ALTO | gate_grille, utility_pole, textile_stall |
| GU | Guam | English, Chamorro | Latn | STOP | latte_stone, utility_pole, post_box |
| GY | Guyana | English | Latn | STOP | stilt_house, prayer_flags, water_tank |
| HK | Hong Kong | Chinese, English | Hant Latn | STOP 停 | pedestrian_railing, aircon_unit, blade_sign |
| HN | Honduras | Spanish, English | Latn | ALTO | gate_grille, utility_pole, speed_bump |
| HT | Haiti | French, Haitian Creole | Latn | STOP | market_tarp, borlette_booth, gingerbread_house |
| ID | Indonesia | Indonesian, English | Latn Bali Java Sund Arab | STOP | parked_motorbikes, warung, spanduk_banner |
| IN | India | Hindi, English | Deva Latn Beng Guru Gujr Orya Taml Telu Knda Mlym Arab Mtei | STOP | parked_motorbikes, rooftop_water_tank, cable_bundle |
| JM | Jamaica | English | Latn | STOP | caribbean_house, zinc_fence, rum_shop |
| JP | Japan | Japanese, English, Chinese, Korean | Jpan Latn Hans Kore | 止まれ | bike_rack, blade_sign, utility_pole |
| KE | Kenya | English, Swahili | Latn | STOP | market_tarp, painted_wall, kiosk |
| KH | Cambodia | Khmer, English, Chinese | Khmr Latn Hans | ឈប់ | spirit_house, fuel_rack, plastic_chairs |
| KI | Kiribati | Gilbertese, English | Latn | STOP | kiakia, maneaba, rain_tank |
| KM | Comoros | French, Arabic, Shikomori | Latn Arab | STOP | mosque, carved_door, outrigger_canoe |
| KN | Saint Kitts and Nevis | English | Latn | STOP | caribbean_house, rum_shop, open_drain |
| KP | North Korea | Korean | Kore | 섯 | slogan_board, mural, tree_whitewash |
| KR | South Korea | Korean, English, Chinese, Japanese | Kore Latn Hans Jpan | 정지 STOP | sign_band, utility_pole, plastic_chairs |
| KY | Cayman Islands | English | Latn | STOP | caribbean_house, rum_shop, open_drain |
| LA | Laos | Lao, English, French | Laoo Latn | ຢຸດ STOP | flag_pole, spirit_house, street_vendor_cart |
| LC | Saint Lucia | English | Latn | STOP | caribbean_house, rum_shop, open_drain |
| LK | Sri Lanka | Sinhala, Tamil, English | Sinh Taml Latn | STOP | shrine, utility_pole, prayer_flags |
| LS | Lesotho | English, Sesotho | Latn | STOP | rondavel, basotho_hat_building |
| MF | Saint Martin (French part) | French, Antillean Creole | Latn | STOP | creole_case, utility_pole, palm_tree |
| MG | Madagascar | Malagasy, French | Latn | STOP | umbrella_stall, brick_house, pousse_pousse |
| MH | Marshall Islands | English, Marshallese | Latn | STOP | food_stall, church, rain_tank |
| MM | Myanmar | Burmese, English | Mymr Latn | ရပ် | plastic_chairs, betel_stall, shrine |
| MN | Mongolia | Mongolian, Mongolian, English, Korean | Cyrl Mong Latn Kore | ЗОГС | plank_fence, ger, heating_pipe |
| MO | Macau | Chinese, Portuguese, English | Hant Latn | STOP | calcada_pavement, street_name_post, aircon_unit |
| MP | Northern Mariana Islands | English, Chamorro, Carolinian | Latn | STOP | latte_stone, post_box |
| MQ | Martinique | French, Antillean Creole | Latn | STOP | creole_case, utility_pole, palm_tree |
| MS | Montserrat | English | Latn | STOP | caribbean_house, rum_shop, open_drain |
| MU | Mauritius | English, French, Mauritian Kreol | Latn Deva | STOP | prayer_flags, shrine, rebar_roof |
| MV | Maldives | Dhivehi, English | Thaa Latn | STOP | parked_motorbikes, joali, tetrapod_breakwater |
| MW | Malawi | English, Chichewa | Latn | STOP | bicycle_taxi, market_tarp, fish_drying_rack |
| MX | Mexico | Spanish, English | Latn | ALTO | rooftop_water_tank, gate_garage, utility_pole |
| MY | Malaysia | Malay, English, Chinese, Tamil | Latn Hans Hant Taml Arab | BERHENTI | monsoon_drain, shophouse_five_foot_way, plastic_chairs |
| MZ | Mozambique | Portuguese | Latn | STOP | market_tarp, painted_wall, modernist_block |
| NA | Namibia | English, Afrikaans, German | Latn | STOP | colonial_building, tin_house, windpump |
| NC | New Caledonia | French | Latn | STOP | food_stall, church, grande_case |
| NF | Norfolk Island | English, Norf'k | Latn | STOP | norfolk_pine |
| NI | Nicaragua | Spanish, Creole English | Latn | ALTO | gate_grille, utility_pole, rocking_chair |
| NP | Nepal | Nepali, English | Deva Latn | STOP | cable_bundle, prayer_flags, shrine |
| NR | Nauru | Nauruan, English | Latn | STOP | coral_pinnacles, rain_tank, phosphate_cantilever |
| NU | Niue | Niuean, English | Latn | STOP | yard_grave, church, rain_tank |
| NZ | New Zealand | English, Māori | Latn | STOP | shop_verandah, letterbox_post, utility_pole |
| PA | Panama | Spanish, English | Latn | ALTO | gate_grille, utility_pole, speed_bump |
| PE | Peru | Spanish, Quechua, Aymara | Latn | PARE | rebar_roof, rooftop_water_tank, balcony_box |
| PF | French Polynesia | French, Tahitian | Latn | STOP | food_stall, food_stall, church |
| PG | Papua New Guinea | Tok Pisin, English, Hiri Motu | Latn | STOP | security_fence, betel_stall, food_stall |
| PH | Philippines | English, Filipino | Latn | STOP | lantern_string, tarpaulin_banner, sari_sari_store |
| PK | Pakistan | Urdu, English | Arab Latn | STOP | parked_motorbikes, rooftop_water_tank, utility_pole |
| PM | Saint Pierre and Miquelon | French | Latn | STOP | wooden_house, fishing_shed, post_box |
| PR | Puerto Rico | Spanish, English | Latn | PARE | concrete_house, flag_pole, utility_pole |
| PW | Palau | English, Palauan | Latn | STOP | food_stall, church, bai |
| PY | Paraguay | Spanish, Guaraní | Latn | PARE | street_vendor_cart, tree_lapacho, arcade_veranda |
| RW | Rwanda | Kinyarwanda, English, French | Latn | STOP | boda_stage, flower_roundabout, mural |
| SB | Solomon Islands | English, Solomons Pijin | Latn | STOP | betel_stall, leaf_house, food_stall |
| SC | Seychelles | English, Seychellois Creole, French | Latn | STOP | creole_house, granite_boulder |
| SG | Singapore | English, Chinese, Malay, Tamil | Latn Hans Taml | STOP | covered_linkway, laundry_line, void_deck_furniture |
| SO | Somalia | Somali, Arabic, English | Latn Arab | STOP | painted_wall, blast_wall, money_changer_table |
| SR | Suriname | Dutch, Chinese | Latn Hani | STOP | timber_house, prayer_flags, bird_cage |
| SV | El Salvador | Spanish | Latn | ALTO | gate_grille, utility_pole, comal_grill |
| SX | Sint Maarten | English, Dutch | Latn | STOP | dutch_gable_house, cactus_fence, cunucu_house |
| SZ | Eswatini | English, siSwati | Latn | STOP | beehive_hut, kraal |
| TC | Turks and Caicos Islands | English | Latn | STOP | caribbean_house, rum_shop, open_drain |
| TH | Thailand | Thai, English, Chinese | Thai Latn Hans | หยุด | painted_kerb, plastic_chairs, food_stall |
| TL | Timor-Leste | Tetum, Portuguese, Indonesian, English | Latn | STOP | kiosk, wayside_cross, uma_lulik |
| TO | Tonga | Tongan, English | Latn | STOP | yard_grave, food_stall, church |
| TT | Trinidad and Tobago | English | Latn | STOP | caribbean_house, jhandi_flags, rum_shop |
| TV | Tuvalu | Tuvaluan, English | Latn | STOP | parked_motorbikes, falekaupule, rain_tank |
| TW | Taiwan | Mandarin, Hanyu Pinyin, English | Hant Latn | 停 | arcade, parked_motorbikes, blade_sign |
| TZ | Tanzania | Swahili, English | Latn | STOP | carved_door, painted_wall, mobile_money_kiosk |
| UG | Uganda | English, Luganda | Latn | STOP | painted_wall, mobile_money_kiosk, food_stall |
| US | United States | English, Spanish | Latn | STOP | stoop, mailbox_kerb, fire_escape |
| UY | Uruguay | Spanish | Latn | PARE | promenade_wall, bin, vintage_car |
| VC | Saint Vincent and the Grenadines | English | Latn | STOP | caribbean_house, rum_shop, open_drain |
| VE | Venezuela | Spanish | Latn | PARE | rooftop_water_tank, mural, utility_pole |
| VG | British Virgin Islands | English | Latn | STOP | caribbean_house, rum_shop, safari_taxi |
| VI | United States Virgin Islands | English | Latn | STOP | caribbean_house, danish_arcade, rum_shop |
| VN | Vietnam | Vietnamese, English | Latn Hant | STOP | parked_motorbikes, plastic_chairs, flag_pole |
| VU | Vanuatu | Bislama, English, French | Latn | STOP | food_stall, nakamal_light, church |
| WF | Wallis and Futuna | French, Wallisian | Latn | STOP | food_stall, church, street_name_post |
| WS | Samoa | Samoan, English | Latn | STOP | fale, yard_grave, food_stall |
| ZA | South Africa | English, Afrikaans, Zulu, Xhosa | Latn | STOP | electric_fence_wall, armed_response_sign, palisade_fence |
| ZM | Zambia | English, Bemba, Nyanja | Latn | STOP | kiosk, charcoal_sacks |
| ZW | Zimbabwe | English, Shona, Ndebele | Latn | STOP | kopje_boulders, street_vendor_cart |

## Most widespread prop kinds (count of the 126 places whose JSON lists them)

| prop id | places | where |
|---|---|---|
| utility_pole | 65 | Americas, Caribbean, East/SE/S Asia, AU/NZ, KE |
| food_stall | 52 | Asia, Pacific, Caribbean, Andes, East Africa |
| rooftop_water_tank | 38 | Caribbean, Central America, MX, Andes, South Asia, TH TW VN |
| post_box | 33 | East Asia, Commonwealth, US/CA, French islands |
| palm_tree | 28 | Caribbean, Pacific edge, coastal Africa |
| church | 24 | Pacific, Central America, PH, ET |
| street_vendor_cart | 18 | Latin America, ID VN CN IN LA AF ZW |
| caribbean_house, rum_shop, open_drain | 17-18 | Anglophone Caribbean |
| shrine | 17 | JP TW HK MO VN MY ID PH IN LK NP PK MM, MX AR CL, MU |
| rain_tank | 16 | AU NZ, Pacific islands, ZA |
| flag_pole | 15 | SE Asia, Andes, US PR CA PK KP |
| bin | 13 | rich cities (JP CN HK SG AU NZ US CA, Southern Cone, IN) |
| kiosk | 12 | Latin America, East Africa, HK MN KP TL |
| speed_bump | 11 | MX, Central America, BR CO KE |
| parked_motorbikes | 11 | CN TW MO VN ID KR IN PK, Pacific |
| plastic_chairs | 10 | VN TH KH MM MY TW CN KR, BR CO |
| market_tarp | 10 | Andes, BR MX HT, East/Southern Africa, MY PG |
| street_name_post | 10 | AR BR VE ET ZA US, MO (azulejo), French Pacific |

## Scripts by number of places

Latin 125; Arabic 11 (AF PK + Jawi in BN MY ID, Uyghur in CN, Urdu in IN, ER DJ SO KM); simplified Han 9; traditional
Han 5 (HK MO TW, MY shops, VN temples); Hangul 5; Devanagari 4; Tamil 4; Bengali, Tibetan, Mongolian, Ethiopic 2 each;
one place each: Canadian syllabics, Balinese, Javanese, Sundanese, Gurmukhi, Gujarati, Odia, Telugu, Kannada,
Malayalam, Meitei, Khmer, Lao, Sinhala, Burmese, Cyrillic (MN), Thaana, Thai. Japanese (kanji + kana) for JP.

## Special layouts the text engine needs

- **Vertical CJK** (JP, CN, HK, MO, TW, KR): blade signs, noren, lanterns, nobori, plaques; one upright glyph per line, Latin
  rotated or omitted; right-to-left horizontal rows on old plaques.
- **Stacked bilingual/trilingual/quadrilingual** (28 / 6 / 1 places): JP kanji over romaji; KR Hangul over romanisation;
  CN Chinese over pinyin with direction band; IN state language / Hindi / English; LK Sinhala / Tamil / English;
  SG English / Chinese / Malay / Tamil; ER Tigrinya / Arabic / English; BN Jawi / Rumi / English; CA STOP / ARRÊT.
- **Minority script first** (CN autonomous regions, Kelantan, Bali, Bhutan, Cambodia): first line larger or equal.
- **Indic shaping** (IN, BD, NP, LK, FJ, MY, SG) and **Brahmic shaping without word spaces** (TH, LA, KH, MM, plus Bali/Java/Sunda).
- **RTL + Arabic joining** (11 places), **Nastaliq** (PK, IN Urdu), **Thaana** (MV), all with mixed-direction lines (bidi).
- **Traditional Mongolian** (vertical, columns left to right; CN Inner Mongolia, MN) and **Tibetan stacking** (BT, CN Tibet).
- **Ethiopic syllabary** (ET, ER), about 300 glyphs.
- **Stacked Latin diacritics** (VN capitals: Ấ Ữ Ặ), plus Hawaiian ʻokina, Māori macrons, Guaraní g̃, Polynesian glottal marks.
- Local numerals: Khmer, Burmese, Bengali, Devanagari, Thai (temple/official), Eastern Arabic (AF).
