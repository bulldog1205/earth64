# Landmarks (precomputed hero models)

The world's famous built landmarks, researched for hand-made (precomputed) SM64 models that the generator places
at their real position instead of extruding their OSM outline. This folder is the research: which landmarks, where
exactly they stand, how they are mapped in OSM, their real dimensions, colours and the features that make them read
right, and modelling notes for N64 budgets. The generic forms in `web/js/n64/landmarks.js` (spires, domes,
amphitheatres, skyscraper crowns) stay the fallback for everything not listed here.

- `landmarks.json`: the machine-readable list (schema below), sorted by tier then id.
- `<id>.md`: one page per landmark for the modeller (location, dimensions, colours, ordered features, OSM mapping,
  reference views, LOD/texture plan, open doubts, sources).
- `research/`: the scripts that fetched Wikidata, page views and the OSM elements (refresh the OSM ids with them).
- Validate with `node tests/knowledge/check_landmarks.cjs`.

## How the list was chosen (2026-11-30)

1. Candidates from the usual "most famous landmarks" sources: the New 7 Wonders, UNESCO World Heritage sites with a
   single iconic structure, the big travel rankings (Tripadvisor Travelers' Choice landmarks, Lonely Planet's
   ultimate sights), Wikipedia's lists of tallest/most visited structures, and the landmarks in or next to our own
   test places (`tests/world/places.json`: Shinjuku, Gion, Lujiazui, Rattanakosin, Colaba, Dubai Marina, Cairo,
   Marrakech, Sultanahmet, Reykjavik, Bryggen, Zermatt, Copacabana, Buenos Aires, Sydney, Pont Neuf, Chicago Loop,
   Mexico City, Lima, Nairobi, Lagos, Moscow...). Every continent and as many countries as possible get at least one.
2. Fame measured, not guessed: for every candidate the English Wikipedia page views of 2025 (Wikimedia REST
   pageviews API, user agents only) and the number of Wikipedia language editions (Wikidata sitelinks). Both numbers
   are in `fame` of each record.
3. Tiers: page views and sitelinks set the order, then a human pass for recognisability *as a shape* (a landmark
   whose silhouette alone names the city wins over a famous but plain building) and for spread across the world.
   Article choice skews views (the Badaling and Al-Khazneh articles are small, while the Great Wall and Petra as a whole
   are huge), so those were judged by their parent article.
   - **Tier 1 (45)**: must-haves. A player who flies over the area must see it. Hero model, up to ~6000 tris near.
   - **Tier 2 (65)**: famous and recognisable nationally/regionally, or the icon of one of our test places. ~2500-5000 tris.
   - **Tier 3 (40)**: nice to have, regional icons and skyline pieces near test places. ~1500-3000 tris.
4. Per landmark: Wikidata (coordinate P625, height P2048, width P2049, length P2043, Commons category P373,
   labels), OSM elements carrying the landmark's `wikidata=*` tag (Overpass, bbox of +/-0.03 deg lat, +/-0.04 deg lon around the
   Wikidata point) with their tags and geometry, the minimum-area rectangle of the outline (gives the main axis
   bearing and the real footprint), and the `building:part` ways within 250 m (how much 3D detail OSM already has).
   On top, a written description for the modeller from Wikipedia, official sites and general architectural
   knowledge: dimensions, colours, ordered features, surroundings, reference views, LOD plan.

Overpass note: `overpass-api.de` and `overpass.kumi.systems` refused connections from this machine on 2026-11-30 (probably
rate limiting under parallel requests); the VK mirror `https://maps.mail.ru/osm/tools/overpass/api/interpreter`
answered (with 504s under load, retry after 15-60 s). Querying `nwr(bbox)["wikidata"="Q.."]` is much faster than
`(around:...)` on it.

## Placing a landmark (contract for the placement system)

- **Match** an area to a landmark when its `lat`/`lon` (or any of its `osm` elements) lies inside the area or within
  about one landmark size of it (a 330 m tower 200 m outside the box is still on the skyline; such far landmarks can be
  drawn as a far-LOD backdrop).
- **Position**: `lat`/`lon` is the centre of the structure (not of the visitor site). `osm_centre_offset_m` says how far it
  is from the OSM outline's centre; when the OSM outline is the structure itself (`role: "outline"`), its centre and
  `osm_outline_mar_m` are the most exact placement data we have.
- **Orientation**: `bearing_deg` is the compass bearing of the main (long) axis, 0..180, 0 = north, 90 = east
  (`bearing_src` says whether it comes from the OSM outline's minimum-area rectangle or was curated). `front_deg` is
  the compass direction the main facade/entrance *faces* (0..360), which resolves the 180-degree ambiguity of the axis.
  In game space (x = east, z = south) a model built facing +z (south) is rotated by `front_deg - 180` degrees about y.
- **Replace, do not double**: the elements in `osm` with role `outline` (and the `building:part` ways inside them) must
  be removed from the generic building pass when the hero model is placed; `area`/`site` polygons are grounds
  (plazas, temple precincts) that stay as ground, but no generic buildings should be extruded from them.
- **Scale**: 1 m = 100 units at `metersPerUnit = 0.01` (Mario 1.6 m). The level has about 26000 units of vertical room
  above its lowest ground and models are s16. `fits_1to1` is false for 40-odd landmarks (supertall towers, long
  bridges, huge complexes): scale them uniformly (never squash only the height) or draw the out-of-box parts as a
  far backdrop. Each page's SM64 notes say which proportions must survive.
- **Area landmarks** (category `district`, and the Kremlin, Forbidden City, Alhambra, Machu Picchu, Angkor Wat...) are a
  hero model for the key structure plus a style rule for the other OSM buildings of the site.
- **Terrain landmarks** (Matterhorn, Mount Rushmore, Christ the Redeemer's Corcovado, Machu Picchu, Petra) depend on the
  elevation model: the model sits on (or is cut into) the real terrain.

## `landmarks.json` schema

```jsonc
{
  "id": "eiffel_tower",                 // snake_case, the page is <id>.md
  "name": "Eiffel Tower",
  "names_local": { "fr": "Tour Eiffel" },
  "country": "FR", "city": "Paris", "continent": "Europe",   // ISO 3166-1 alpha-2
  "tier": 1,                             // 1 must-have, 2, 3
  "category": "tower",                   // tower skyscraper bridge statue church mosque temple shrine pagoda palace castle fortress
                                         // monument gate museum theatre ruin pyramid district wheel fountain sign natural government stadium
  "lat": 48.85826, "lon": 2.2945,        // centre of the structure
  "bearing_deg": 133, "bearing_src": "curated",   // main axis 0..180 from north, or null (symmetric)
  "front_deg": 313,                      // direction the main facade faces, 0..360, or null
  "height_m": 330, "footprint_m": [125, 125],     // total height incl. spire/antenna; [across, along the axis]
  "sub_heights": { "first_platform": 57.6 }, "dims": { "base_arch_span": 74 },
  "osm": [ { "type": "way", "id": 5013364, "role": "outline" } ],   // elements tagged wikidata=<qid>; role outline | area | site | node
  "osm_outline_mar_m": [125.9, 125.4, 44.6],      // OSM outline min-area rectangle: long, short (m), long-side bearing
  "osm_centre_offset_m": 3,              // lat/lon vs the OSM outline centre
  "osm_parts_250m": { "n": 39, "with_height": 38, "max_h": 330, "colours": [] },
  "wikidata": "Q243", "wikipedia": "https://en.wikipedia.org/wiki/...", "commons": "https://commons.wikimedia.org/wiki/Category:...",
  "materials": ["..."], "colors": { "iron": "#6b5a48" },        // hex in daylight
  "features": ["..."],                   // ordered: most recognisable first
  "far_silhouette": "...", "street_level": "...", "surroundings": ["..."],
  "lod": { "near_tris": 6000, "far_tris": 500, "near_notes": "...", "far_notes": "..." },
  "textures": [ { "name": "eiffel_lattice", "size": "64x64", "desc": "..." } ],
  "fits_1to1": false,                    // height <= 250 m and footprint <= 280 m
  "notes": "SM64 scale/collision/gameplay notes",
  "uncertain": ["..."],
  "fame": { "enwiki_pageviews_2025": 1651671, "wikipedia_sitelinks": 192 }
}
```

## Modelling conventions (all landmarks)

- Read right from far first: the far LOD (200-600 tris) is the silhouette and two or three colour masses; near LOD
  (1500-6000 tris) adds the features in the order the page lists them, stopping when the budget runs out.
- Geometry for everything that breaks the silhouette (spires, domes, legs, arches, cables, setbacks); textures for
  repetition (windows, lattice, arcades, tiles, carvings). Lattices and railings are alpha-cutout quads, never solid.
- Textures are 64x64 or 32x32 tiles (4 KB TMEM): 2-5 per landmark, shared where possible (a gothic tracery tile, a
  travertine arcade, a glass curtain wall, a gold leaf tile, roof tiles); colour variation through vertex colours.
- Collision: walkable plinths, steps, platforms and bridge decks are the fun part for Mario; keep collision boxes simple
  (a few dozen quads), separate from the visual mesh.
- Colours in the pages are daylight appearance in hex, to tint vertex colours and texture palettes.

## Tier lists

### Tier 1 (45)

| landmark | place | category | height m | OSM | bearing | page views 2025 |
|---|---|---|---|---|---|---|
| [Taj Mahal](taj_mahal.md) | Agra, IN | monument | 73 | w375257537 | 0 | 2,153,476 |
| [Burj Khalifa](burj_khalifa.md) | Dubai, AE | skyscraper | 828 | w446646206 | 36.1 | 2,139,393 |
| [Statue of Liberty](statue_of_liberty.md) | New York, US | statue | 93 | w32965412 | - | 1,772,280 |
| [Sagrada Família](sagrada_familia.md) | Barcelona, ES | church | 172.5 | r9194723 | 134 | 1,753,260 |
| [Eiffel Tower](eiffel_tower.md) | Paris, FR | tower | 330 | w5013364 | 133 | 1,651,671 |
| [White House](white_house.md) | Washington, D.C., US | government | 21.3 | r19761182 | 90.1 | 1,620,212 |
| [Machu Picchu](machu_picchu.md) | Cusco Region, PE | ruin | 10 | w157376572 | 150 | 1,600,378 |
| [Colosseum](colosseum.md) | Rome, IT | ruin | 48 | r1834818 | 82.7 | 1,574,962 |
| [Hagia Sophia](hagia_sophia.md) | Istanbul, TR | mosque | 55.6 | w109862851 | - | 1,299,604 |
| [Stonehenge](stonehenge.md) | Amesbury, Wiltshire, GB | monument | 7.3 | w37118074 | 50 | 1,275,465 |
| [Angkor Wat](angkor_wat.md) | Siem Reap, KH | temple | 65 | w1113380295 | 90 | 1,270,357 |
| [St. Peter's Basilica](st_peters_basilica.md) | Vatican City, VA | church | 136.6 | w244159210 | 89.4 | 1,131,923 |
| [Empire State Building](empire_state_building.md) | New York, US | skyscraper | 443.2 | w34633854 | 118.9 | 1,072,205 |
| [Cologne Cathedral](cologne_cathedral.md) | Cologne, DE | church | 157.2 | w4532022 | 88.2 | 1,068,157 |
| [Christ the Redeemer](christ_the_redeemer.md) | Rio de Janeiro, BR | statue | 38 | n4919986733 | - | 969,878 |
| [Notre-Dame de Paris](notre_dame_paris.md) | Paris, FR | church | 96 | w201611261 | 116.4 | 870,065 |
| [Neuschwanstein Castle](neuschwanstein.md) | Schwangau, DE | castle | 65 | w221601969 | 68.3 | 852,513 |
| [Leaning Tower of Pisa](leaning_tower_pisa.md) | Pisa, IT | tower | 56.7 | r12982355 | - | 819,970 |
| [Big Ben (Elizabeth Tower)](big_ben.md) | London, GB | tower | 96 | w123557148 | - | 803,164 |
| [Golden Gate Bridge](golden_gate_bridge.md) | San Francisco, US | bridge | 227 | w537838948, w595194543 ... | 174.7 | 783,964 |
| [Parthenon](parthenon.md) | Athens, GR | ruin | 13.72 | w910010406 | 77.1 | 773,623 |
| [Forbidden City](forbidden_city.md) | Beijing, CN | palace | 35.05 | r9511883 | 0 | 717,299 |
| [Arc de Triomphe](arc_de_triomphe.md) | Paris, FR | monument | 50 | w226413508 | 25.2 | 691,119 |
| [Taipei 101](taipei_101.md) | Taipei, TW | skyscraper | 508 | w615183621, w1159328965 | - | 594,428 |
| [Petronas Twin Towers](petronas_towers.md) | Kuala Lumpur, MY | skyscraper | 451.9 | w279944536 | - | 587,535 |
| [Dome of the Rock](dome_of_the_rock.md) | Jerusalem (Old City), PS | shrine | 35.3 | w4709536 | 81.7 | 578,479 |
| [CN Tower](cn_tower.md) | Toronto, CA | tower | 553.33 | n368385388, w32742038 | - | 536,328 |
| [Great Sphinx of Giza](great_sphinx.md) | Giza, EG | statue | 20.2 | w540058405 | 90.3 | 529,030 |
| [Chrysler Building](chrysler_building.md) | New York, US | skyscraper | 318.9 | w42500770 | - | 520,609 |
| [Palace of Westminster (Houses of Parliament)](palace_of_westminster.md) | London, GB | government | 98.5 | r1567699 | 7.1 | 509,369 |
| [Moscow Kremlin](moscow_kremlin.md) | Moscow, RU | fortress | 81 | r1360641 | - | 473,107 |
| [Pyramids of Giza](pyramids_of_giza.md) | Giza, EG | pyramid | 138.5 | w73227488 | 40 | 471,976 |
| [Sydney Opera House](sydney_opera_house.md) | Sydney, AU | theatre | 67 | r9596872 | 13.2 | 455,900 |
| [Brandenburg Gate](brandenburg_gate.md) | Berlin, DE | gate | 26 | w206159289, w518071779 ... | 173.4 | 420,190 |
| [Florence Cathedral (Il Duomo)](florence_cathedral.md) | Florence, IT | church | 114.5 | w43768260 | 91.4 | 388,419 |
| [Tower Bridge](tower_bridge.md) | London, GB | bridge | 65 | n2079674503, w378541210 ... | 22.7 | 380,998 |
| [Marina Bay Sands](marina_bay_sands.md) | Singapore, SG | skyscraper | 194 | n4302905987 | - | 367,425 |
| [Saint Basil's Cathedral](st_basils_cathedral.md) | Moscow, RU | church | 65 | r3030568, r3224486 | 146.2 | 317,302 |
| [Sultan Ahmed Mosque (Blue Mosque)](blue_mosque.md) | Istanbul, TR | mosque | 64 | r18055570 | 133.8 | 315,233 |
| [Tokyo Tower](tokyo_tower.md) | Tokyo (Minato), JP | tower | 332.9 | r4247312 | 124.2 | 272,536 |
| [Sydney Harbour Bridge](sydney_harbour_bridge.md) | Sydney, AU | bridge | 134 | r3178788 | 22.4 | 246,007 |
| [El Castillo (Temple of Kukulcán), Chichén Itzá](chichen_itza.md) | Chichén Itzá, Yucatán, MX | pyramid | 30 | r3370923 | - | 174,653 |
| [Al-Khazneh (The Treasury), Petra](petra_treasury.md) | Petra (Wadi Musa), JO | monument | 39 | w488848937 | 159.1 | 157,639 |
| [Grand Palace and Wat Phra Kaew](grand_palace_bangkok.md) | Bangkok, TH | palace | 40 | w23482754 | 171.3 | 133,515 |
| [Great Wall of China at Badaling](great_wall_badaling.md) | Yanqing, Beijing, CN | fortress | 7.8 | n11607156872 | - | 47,061 |

### Tier 2 (71)

| landmark | place | category | height m | OSM | bearing | page views 2025 |
|---|---|---|---|---|---|---|
| [Mount Rushmore National Memorial](mount_rushmore.md) | Keystone, South Dakota, US | monument | 18 | n357100300, w550692883 ... | 19 | 1,708,181 |
| [Pantheon](pantheon_rome.md) | Rome, IT | church | 43.3 | r3374342 | 176.1 | 1,200,185 |
| [One World Trade Center](one_world_trade_center.md) | New York, US | skyscraper | 541.3 | n4097207416, w713565776 | 27.2 | 1,021,776 |
| [Mont-Saint-Michel](mont_saint_michel.md) | Le Mont-Saint-Michel, FR | fortress | 157 | n1768991182, r376823 | 90 | 925,481 |
| [Spotify Camp Nou](camp_nou.md) | Barcelona, ES | stadium | 60 | w34607291, r5503051 | 158.3 | 784,742 |
| [Wembley Stadium](wembley_stadium.md) | London, GB | stadium | 133 | r12942436 | - | 737,060 |
| [Willis Tower](willis_tower.md) | Chicago, US | skyscraper | 527 | w380868216 | 179 | 714,749 |
| [Buckingham Palace](buckingham_palace.md) | London, GB | palace | 24 | r5208404 | 146.9 | 708,433 |
| [Alhambra](alhambra.md) | Granada, ES | palace | 45 | w92528618 | 115.9 | 699,514 |
| [Brooklyn Bridge](brooklyn_bridge.md) | New York, US | bridge | 84.3 | w46177152, w122660450 ... | 136.1 | 692,548 |
| [Golden Temple (Harmandir Sahib)](golden_temple.md) | Amritsar, IN | temple | 26 | w705233057 | - | 594,036 |
| [Trevi Fountain](trevi_fountain.md) | Rome, IT | fountain | 26.3 | r13448560 | 70.6 | 580,029 |
| [United States Capitol](us_capitol.md) | Washington, D.C., US | government | 88 | w66418809 | 180 | 565,884 |
| [St Paul's Cathedral](st_pauls_cathedral.md) | London, GB | church | 111 | w369161987 | 73.2 | 537,988 |
| [Washington Monument](washington_monument.md) | Washington, D.C., US | monument | 169.05 | w766761337 | 0 | 486,292 |
| [Abraj Al-Bait (Makkah Royal Clock Tower)](abraj_al_bait.md) | Mecca, SA | skyscraper | 601 | w958867174, r12896421 | 109.8 | 426,334 |
| [Hollywood Sign](hollywood_sign.md) | Los Angeles, US | sign | 13.7 | n3204926589, r1706337 | - | 415,219 |
| [Gateway Arch](gateway_arch.md) | St. Louis, US | monument | 192 | n4004558403 | 0 | 415,101 |
| [Tokyo Skytree](tokyo_skytree.md) | Tokyo (Sumida), JP | tower | 634 | w288269147 | - | 409,289 |
| [Qutub Minar](qutub_minar.md) | New Delhi (Mehrauli), IN | tower | 72.5 | w369140381 | - | 393,880 |
| [Milan Cathedral (Duomo di Milano)](milan_cathedral.md) | Milan, IT | church | 108.5 | r18017026 | 90.5 | 390,726 |
| [The Shard](the_shard.md) | London, GB | skyscraper | 310 | w31110737 | 127.1 | 366,870 |
| [Reichstag Building](reichstag.md) | Berlin, DE | government | 47 | r2201742 | 0.3 | 360,160 |
| [Basilica of the Sacred Heart (Sacré-Cœur)](sacre_coeur.md) | Paris, FR | church | 83 | w23762981 | 175.5 | 350,204 |
| [Flatiron Building](flatiron_building.md) | New York, US | skyscraper | 87 | w264768896 | 29.2 | 349,900 |
| [London Eye](london_eye.md) | London, GB | wheel | 135 | w204068874 | 7.3 | 335,937 |
| [Shanghai Tower](shanghai_tower.md) | Shanghai (Lujiazui), CN | skyscraper | 632 | w165792123 | - | 333,378 |
| [Space Needle](space_needle.md) | Seattle, US | tower | 184 | w12903132 | - | 328,926 |
| [Himeji Castle](himeji_castle.md) | Himeji, JP | castle | 46.4 | w23707900 | 95.4 | 288,575 |
| [Burj Al Arab](burj_al_arab.md) | Dubai (Umm Suqeim), AE | skyscraper | 321 | w12700546 | 149.9 | 286,275 |
| [Borobudur](borobudur.md) | Magelang, ID | temple | 35 | w1382306669, r22176009 | 0 | 277,674 |
| [Maracanã Stadium](maracana.md) | Rio de Janeiro, BR | stadium | 32 | r4587734 | 152.8 | 276,267 |
| [Abu Simbel temples](abu_simbel.md) | Abu Simbel, EG | temple | 30 | w594065767 | - | 263,515 |
| [Gateway of India](gateway_of_india.md) | Mumbai (Colaba), IN | gate | 26 | w28845634, w434914791 | 52.2 | 246,139 |
| [Potala Palace](potala_palace.md) | Lhasa, CN | palace | 117 | w31475419, w176772035 | 79.8 | 245,587 |
| [Great Zimbabwe (Great Enclosure)](great_zimbabwe.md) | Masvingo, ZW | ruin | 11 | n2492683868, w1566895497 | - | 228,927 |
| [Sheikh Zayed Grand Mosque](sheikh_zayed_mosque.md) | Abu Dhabi, AE | mosque | 107 | r1635169 | 77.4 | 222,053 |
| [Lincoln Memorial](lincoln_memorial.md) | Washington, D.C., US | monument | 30 | w398769543, w1332068226 | 0 | 219,690 |
| [St. Stephen's Cathedral](stephansdom.md) | Vienna, AT | church | 136.4 | w212496461 | 125 | 205,986 |
| [St Mark's Basilica](st_marks_basilica.md) | Venice, IT | church | 43 | w138800932 | 73.3 | 204,687 |
| [Gyeongbokgung](gyeongbokgung.md) | Seoul, KR | palace | 20 | r5501517 | 0 | 202,785 |
| [Fushimi Inari-taisha](fushimi_inari.md) | Kyoto (Fushimi), JP | shrine | 15 | n2656063038, w96291583 | - | 199,165 |
| [Palais Garnier (Paris Opera)](palais_garnier.md) | Paris, FR | theatre | 73 | w54667456 | 164.2 | 189,450 |
| [Hallgrímskirkja](hallgrimskirkja.md) | Reykjavík, IS | church | 74.5 | r6184378 | 148.8 | 173,325 |
| [Itsukushima Shrine and Floating Torii](itsukushima_torii.md) | Hatsukaichi (Miyajima), JP | shrine | 16.6 | w1306168429 | 78.6 | 166,030 |
| [Hungarian Parliament Building](hungarian_parliament.md) | Budapest, HU | government | 96 | r3199085 | 6.4 | 164,640 |
| [Kiyomizu-dera](kiyomizu_dera.md) | Kyoto (Higashiyama), JP | temple | 31 | w336641107 | - | 161,864 |
| [Kinkaku-ji (Golden Pavilion)](kinkakuji.md) | Kyoto, JP | temple | 12.5 | w98115917 | - | 159,465 |
| [Charles Bridge](charles_bridge.md) | Prague, CZ | bridge | 47 | w4053134, w93480380 ... | 102.6 | 159,130 |
| [Louvre Pyramid](louvre_pyramid.md) | Paris, FR | museum | 21.6 | w375076234 | 20.7 | 157,386 |
| [Temple of Heaven (Hall of Prayer for Good Harvests)](temple_of_heaven.md) | Beijing, CN | temple | 38 | w24824550 | - | 157,170 |
| [Belém Tower](belem_tower.md) | Lisbon, PT | fortress | 30 | w24341353 | 9.6 | 154,337 |
| [Atomium](atomium.md) | Brussels, BE | monument | 102 | r19189218 | - | 148,587 |
| [Wat Arun](wat_arun.md) | Bangkok (Thonburi), TH | temple | 70 | w23481741 | - | 146,350 |
| [Sensō-ji and Kaminarimon](sensoji.md) | Tokyo (Asakusa), JP | temple | 53.3 | w173154847 | 0 | 136,213 |
| [Hassan II Mosque](hassan_ii_mosque.md) | Casablanca, MA | mosque | 210 | w118173667, r6002963 ... | 92.4 | 120,801 |
| [Oriental Pearl Tower](oriental_pearl_tower.md) | Shanghai (Lujiazui), CN | tower | 468 | w40778038 | 109.7 | 114,226 |
| [Berlin TV Tower](berlin_tv_tower.md) | Berlin, DE | tower | 368 | w556435241 | - | 112,058 |
| [Shwedagon Pagoda](shwedagon_pagoda.md) | Yangon, MM | pagoda | 99 | w117379705, w117388457 | - | 111,596 |
| [Beijing National Stadium (Bird's Nest)](birds_nest.md) | Beijing, CN | stadium | 69 | w152301551 | 0 | 110,587 |
| [Tiananmen (Gate of Heavenly Peace)](tiananmen.md) | Beijing, CN | gate | 34.7 | r8847697 | 88.2 | 91,018 |
| [Great Mosque of Djenné](djenne_mosque.md) | Djenné, ML | mosque | 16 | r11916275 | - | 78,190 |
| [St Mark's Campanile](st_marks_campanile.md) | Venice, IT | tower | 98.6 | n7578687313, w252637693 | 160.2 | 68,815 |
| [Elbphilharmonie](elbphilharmonie.md) | Hamburg, DE | theatre | 110 | w24981342 | 85.6 | 63,951 |
| [Casa Rosada](casa_rosada.md) | Buenos Aires, AR | government | 28 | w185738988 | 178 | 57,640 |
| [Registan](registan.md) | Samarkand, UZ | district | 35 | r17141741, r17141748 | 0 | 57,243 |
| [Church of the Savior on Spilled Blood](savior_on_blood.md) | Saint Petersburg, RU | church | 81 | w28966446 | 101.8 | 56,999 |
| [Koutoubia Mosque](koutoubia.md) | Marrakech, MA | mosque | 77 | r12255861 | - | 55,833 |
| [Shah Mosque on Naqsh-e Jahan Square](naqsh_e_jahan.md) | Isfahan, IR | mosque | 52 | r1627974 | - | 47,317 |
| [Obelisco de Buenos Aires](obelisco_buenos_aires.md) | Buenos Aires, AR | monument | 67.5 | w1332861812 | 89.5 | 30,727 |
| [Ahu Tongariki](moai_tongariki.md) | Easter Island (Rapa Nui), CL | monument | 8.7 | w221696391 | - | 25,020 |

### Tier 3 (47)

| landmark | place | category | height m | OSM | bearing | page views 2025 |
|---|---|---|---|---|---|---|
| [Matterhorn](matterhorn.md) | Zermatt, CH | natural | 4478 | n26863664 | - | 605,878 |
| [The Motherland Calls](motherland_calls.md) | Volgograd, RU | statue | 85 | w1027346638 | - | 330,604 |
| [Estadio Azteca](estadio_azteca.md) | Mexico City, MX | stadium | 48 | w4758704 | 6.4 | 318,220 |
| [Melbourne Cricket Ground](mcg.md) | Melbourne, AU | stadium | 75 | w210337258 | 132 | 316,983 |
| [Cloud Gate (The Bean)](cloud_gate.md) | Chicago, US | statue | 10 | w137060274 | 90 | 303,469 |
| [India Gate](india_gate.md) | New Delhi, IN | monument | 42 | w361709652 | 2.3 | 292,970 |
| [Allianz Arena](allianz_arena.md) | Munich, DE | stadium | 50 | r22227981 | 163.9 | 292,174 |
| [Osaka Castle](osaka_castle.md) | Osaka, JP | castle | 55 | n3127015507, w34619038 ... | 5.3 | 279,508 |
| [Edinburgh Castle](edinburgh_castle.md) | Edinburgh, GB | castle | 130 | w4301292 | 90 | 271,124 |
| [Schönbrunn Palace](schonbrunn.md) | Vienna, AT | palace | 25 | w8756754, w160372727 ... | 109.8 | 270,736 |
| [Guggenheim Museum Bilbao](guggenheim_bilbao.md) | Bilbao, ES | museum | 50 | w118499485 | 63.5 | 218,196 |
| [Lotte World Tower](lotte_world_tower.md) | Seoul (Songpa), KR | skyscraper | 554.5 | n5162137574, n12520558001 | - | 204,984 |
| [Karnak Temple Complex](karnak.md) | Luxor, EG | temple | 43 | r14358790 | 117 | 198,957 |
| [Taj Mahal Palace Hotel](taj_mahal_palace_hotel.md) | Mumbai (Colaba), IN | palace | 73 | w28846517 | 23.6 | 198,385 |
| [Canton Tower](canton_tower.md) | Guangzhou, CN | tower | 600 | w584204634, r12833842 | 130.9 | 157,193 |
| [Galata Tower](galata_tower.md) | Istanbul, TR | tower | 62.6 | w23236783 | - | 154,365 |
| [Château Frontenac](chateau_frontenac.md) | Quebec City, CA | palace | 79.9 | r32580 | 64.1 | 154,283 |
| [Wat Pho](wat_pho.md) | Bangkok (Rattanakosin), TH | temple | 42 | r11169995 | 71.5 | 142,435 |
| [Pyramid of the Sun, Teotihuacan](teotihuacan_sun.md) | Teotihuacan, MX | pyramid | 65 | r3373254 | 15.5 | 140,832 |
| [FNB Stadium (Soccer City)](fnb_stadium.md) | Johannesburg, ZA | stadium | 60 | w48848017 | - | 131,413 |
| [St. Vitus Cathedral](st_vitus_cathedral.md) | Prague, CZ | church | 96.5 | w1568419039 | 69.5 | 123,874 |
| [Palace of Culture and Science](palace_of_culture_warsaw.md) | Warsaw, PL | skyscraper | 237 | r1319250 | 159.9 | 103,917 |
| [Rialto Bridge](rialto_bridge.md) | Venice, IT | bridge | 7.5 | r2289364 | 124.4 | 90,029 |
| [African Renaissance Monument](african_renaissance.md) | Dakar, SN | statue | 52 | w164457299, w1417550130 | 105.8 | 84,852 |
| [Grand-Place](grand_place_brussels.md) | Brussels, BE | district | 96 | w3517898, w991425177 ... | 147.1 | 77,002 |
| [Palacio de Bellas Artes](palacio_bellas_artes.md) | Mexico City, MX | theatre | 53 | w157051087 | 2.3 | 75,635 |
| [Sky Tower](sky_tower_auckland.md) | Auckland, NZ | tower | 328 | r9692605, r19745928 | - | 75,270 |
| [Azadi Tower](azadi_tower.md) | Tehran, IR | monument | 45 | n12949824719, r7814369 | 178.1 | 68,362 |
| [Bank of China Tower](bank_of_china_tower.md) | Hong Kong (Central), HK | skyscraper | 367.4 | w25604760, w295407281 | 15.8 | 64,198 |
| [Sydney Tower](sydney_tower.md) | Sydney, AU | tower | 309 | w197801072 | - | 61,936 |
| [Angel of Independence](angel_of_independence.md) | Mexico City, MX | monument | 45 | w1420845680 | - | 56,306 |
| [Tokyo Metropolitan Government Building No. 1](tokyo_metropolitan_govt.md) | Tokyo (Nishi-Shinjuku), JP | government | 243.4 | w89877471 | 169.3 | 52,324 |
| [Church of Saint George (Bete Giyorgis), Lalibela](lalibela.md) | Lalibela, ET | church | 12 | w266054164 | 9.5 | 50,407 |
| [Speicherstadt](speicherstadt.md) | Hamburg, DE | district | 30 | n4417808181 | - | 41,215 |
| [Castle of Good Hope](castle_of_good_hope.md) | Cape Town, ZA | fortress | 12 | r57263 | - | 39,834 |
| [Cairo Tower](cairo_tower.md) | Cairo, EG | tower | 187 | w767933342 | 88.8 | 39,464 |
| [Teatro Colón](teatro_colon.md) | Buenos Aires, AR | theatre | 30 | w23633911 | 86.9 | 36,507 |
| [Cathedral of Brasília](brasilia_cathedral.md) | Brasília, BR | church | 40 | w66379902 | - | 35,632 |
| [Wiener Riesenrad](wiener_riesenrad.md) | Vienna, AT | wheel | 64.75 | w97979331, w97979333 | 7 | 33,919 |
| [Kinderdijk windmills](kinderdijk_windmills.md) | Kinderdijk, NL | monument | 28 | n1198516303, r2712091 | 94.5 | 33,484 |
| [Cayan Tower](cayan_tower.md) | Dubai Marina, AE | skyscraper | 306.4 | w195527255 | 39.6 | 33,213 |
| [Yasaka Pagoda (Hōkan-ji)](yasaka_pagoda.md) | Kyoto (Higashiyama), JP | pagoda | 46 | w371717423 | - | 32,342 |
| [Mosque of Muhammad Ali (Alabaster Mosque)](muhammad_ali_mosque.md) | Cairo, EG | mosque | 82 | r446128 | 132.7 | 30,587 |
| [Bryggen](bryggen.md) | Bergen, NO | district | 15 | n32669193, r6492162 | - | 24,213 |
| [Cathedral of Lima](lima_cathedral.md) | Lima, PE | church | 50 | r8531715 | 123.6 | 15,302 |
| [Kenyatta International Convention Centre](kicc_nairobi.md) | Nairobi, KE | government | 105 | r21279654 | - | 14,078 |
| [National Theatre, Lagos](national_theatre_lagos.md) | Lagos (Iganmu), NG | theatre | 31 | w217574079 | - | 10,226 |

## Coverage

| continent | tier 1 | tier 2 | tier 3 | all |
|---|---|---|---|---|
| Europe | 20 | 26 | 15 | 61 |
| Asia | 12 | 25 | 11 | 48 |
| North America | 7 | 11 | 6 | 24 |
| Africa | 2 | 5 | 9 | 16 |
| South America | 2 | 3 | 3 | 8 |
| Oceania | 2 | 1 | 3 | 6 |

By category: church 18, skyscraper 17, tower 16, monument 15, temple 11, palace 9, mosque 8, government 8, stadium 8, statue 6, bridge 6, theatre 6, fortress 5, ruin 4, castle 4, district 4, gate 3, pyramid 3, shrine 3, wheel 2, museum 2, pagoda 2, sign 1, fountain 1, natural 1.

55 countries: US 17, JP 11, GB 10, CN 9, IT 9, DE 8, FR 7, EG 6, IN 6, MX 5, AE 4, AU 4, ES 4, RU 4, AR 3, AT 3, BR 3, TH 3, TR 3, BE 2, CA 2, CZ 2, IR 2, KR 2, MA 2, PE 2, ZA 2, CH 1, CL 1, ET 1, GR 1, HK 1, HU 1, ID 1, IS 1, JO 1, KE 1, KH 1, ML 1, MM 1, MY 1, NG 1, NL 1, NO 1, NZ 1, PL 1, PS 1, PT 1, SA 1, SG 1, SN 1, TW 1, UZ 1, VA 1, ZW 1.

## Data completeness

- OSM element with the landmark's wikidata tag: 163/163 (an outline of the structure itself: 113)
- Main axis bearing: 114/163 (94 from the OSM outline, 20 curated; the rest are round/symmetric or unknown)
- Facade direction: 84/163
- Height: 163/163; footprint: 163/163; sub-heights: 155/163
- Fits 1:1 in a level (<= 250 m tall, <= 280 m wide): 110/163
- Entries with open doubts (`uncertain`): 129/163
- OSM building:parts within 250 m: 126/163 landmarks have some (103 with 5+ parts carrying heights)
- Centre more than 150 m from the OSM outline centre (the outline is a whole site, or a part): angkor_wat 323 m, forbidden_city 317 m, golden_gate_bridge 151 m, moscow_kremlin 310 m, pyramids_of_giza 436 m, brooklyn_bridge 237 m, fushimi_inari 390 m, great_zimbabwe 182 m, mont_saint_michel 642 m, bryggen 183 m, karnak 327 m, kinderdijk_windmills 1232 m

