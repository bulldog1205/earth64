# Earth 64: any point on the globe

Goal: great-looking levels for any point on the globe, not just a few tuned showcase places.

## Principles

1. **Generalise, never tune to a fixture.** Every look decision is data-driven (region, climate, density,
   OSM tags, the photo, terrain) with sensible fallbacks - no `if (city === 'Vienna')`. A change is good only if
   the world suite below looks better overall, not just one place.
2. **Every place gets a fitting identity**: architecture, roofs, materials, vegetation, ground, road markings,
   street furniture, sky/light and water appropriate to its country/culture, climate zone, urban density and
   terrain - from Tokyo backstreets to Saharan oases, Soviet microrayons, favelas, Nordic wooden towns, US
   suburbs, alpine villages, tropical islands, farmland and pure nature.
3. **No dead areas**: places with little or no OSM data still get a believable, beautiful level (buildings from
   open ML footprint datasets or the photo, vegetation and ground from the photo + climate).
4. **Robust**: any rectangle anywhere (sea, poles, antimeridian, 3000 m relief, desert, dense megacity) builds a
   playable ROM without crashing, with perfect collision and border, and runs smoothly.
5. **Measure on the world suite** (tools in tests/world/): contact sheets of
   in-game shots per place, side by side with the satellite crop, gameplay + border tests, fps (mupen 30 everywhere;
   ares target 30, ≥ 25 minimum), generation time.

## The world suite (centre lat, lon; ~300 x 300 m unless noted)

| id | place | lat, lon | what it tests |
|---|---|---|---|
| tokyo_shinjuku | Tokyo, Nishi-Shinjuku backstreets | 35.6938, 139.6930 | Japanese dense low-rise + towers, overhead wires, left-hand traffic |
| kyoto_gion | Kyoto, Gion | 35.0037, 135.7788 | wooden machiya, tiled roofs, temples |
| shanghai_lujiazui | Shanghai, Lujiazui | 31.2397, 121.4998 | supertall towers, wide roads |
| hongkong_mongkok | Hong Kong, Mong Kok | 22.3193, 114.1694 | very dense high-rise, signs |
| seoul_apartments | Seoul, apartment blocks | 37.5040, 127.0500 | Korean apartment slabs |
| singapore_tiongbahru | Singapore, Tiong Bahru | 1.2847, 103.8270 | tropical, HDB blocks, rain trees |
| bangkok_oldtown | Bangkok, Rattanakosin | 13.7563, 100.5018 | temples, tropical, shophouses |
| mumbai_colaba | Mumbai, Colaba Causeway | 18.9212, 72.8318 | colonial + dense South Asian |
| dubai_marina | Dubai Marina | 25.0805, 55.1403 | desert city, towers, sea, palms |
| cairo_downtown | Cairo, downtown | 30.0444, 31.2357 | dusty, flat roofs, unfinished concrete |
| marrakech_medina | Marrakech, medina | 31.6258, -7.9891 | red adobe, courtyards, narrow alleys |
| lagos_island | Lagos Island | 6.4541, 3.3947 | West African dense city, tin roofs |
| nairobi_kibera | Nairobi, Kibera edge | -1.3133, 36.7876 | informal settlement, sparse OSM? |
| capetown_bokaap | Cape Town, Bo-Kaap | -33.9208, 18.4167 | colourful houses on a slope, mountain |
| moscow_microrayon | Moscow, panel microrayon | 55.6566, 37.4900 | Soviet panel blocks, birches, snow climate |
| istanbul_sultanahmet | Istanbul, Sultanahmet | 41.0054, 28.9768 | mosques, domes, minarets |
| reykjavik | Reykjavík centre | 64.1466, -21.9426 | Nordic coloured tin houses, no trees |
| bergen_bryggen | Bergen, Bryggen | 60.3975, 5.3244 | wooden gabled houses, fjord harbour |
| amsterdam_canals | Amsterdam canals | 52.3731, 4.8922 | canal houses, bikes, water |
| phoenix_suburb | Phoenix suburb | 33.4900, -112.0700 | US desert suburb, pools, single-family |
| chicago_loop | Chicago Loop | 41.8810, -87.6297 | US downtown, elevated rail |
| iowa_farm | Iowa farmland | 42.0300, -93.6200 | fields, farmsteads, almost no buildings |
| mexicocity_roma | Mexico City, Roma | 19.4180, -99.1600 | Latin American colonial/art-deco, jacarandas |
| rio_copacabana | Rio, Copacabana beach | -22.9711, -43.1822 | beach, promenade, ocean |
| rio_rocinha | Rio, Rocinha | -22.9881, -43.2480 | favela on a steep hill |
| buenosaires | Buenos Aires centre | -34.6037, -58.3816 | Parisian-like + modern, southern hemisphere sun |
| lima_miraflores | Lima, Miraflores cliffs | -12.1211, -77.0300 | coastal cliffs, desert-coast |
| sydney_opera | Sydney, Opera House | -33.8568, 151.2153 | landmark, harbour, left-hand traffic |
| zermatt | Zermatt | 46.0207, 7.7491 | alpine chalets, steep relief |
| siwa_oasis | Siwa oasis | 29.2032, 25.5195 | desert, palms, mud-brick |
| leticia_amazon | Leticia (Amazon) | -4.2150, -69.9406 | rainforest edge, river |
| longyearbyen | Longyearbyen, Svalbard | 78.2232, 15.6267 | arctic, tundra, coloured houses |
| male_maldives | Malé, Maldives | 4.1755, 73.5093 | dense island, turquoise sea |
| grand_canyon | Grand Canyon rim | 36.0570, -112.1400 | pure nature, 1000 m relief |
| open_ocean | Pacific, open sea | 0.0000, -150.0000 | nothing but water: must still be playable |
| plus the 6 current fixtures | stephansplatz, paris_opera, manhattan_midtown, hamburg_speicherstadt, rome_tiles, hallstatt | | regression |

Scenes live in out/scenes/world/<id> (gitignored), fetched with tools/fetch_scene.mjs (cache out/cache).
