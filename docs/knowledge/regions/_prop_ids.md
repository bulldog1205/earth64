# Shared prop ids (half 1: Europe, Caucasus, Central Asia, MENA, West and Central Africa)

The `props[].id` and `lively[].id` values in `culture/<ISO2>.json` come from this list, so the
generator can map one id to one prop builder. Each country's `desc`, `colors` and `size` say what
its version looks like. `size` is always `[width, depth, height]` in metres. `per100m` is how many
appear per 100 m of ordinary street front (both sides together), and `priority` runs from 1 (build
this first, the place looks wrong without it) to 3 (nice to have).

Add a new id only when no id below fits. Then add it here too.

## Street furniture (`props`)

| id | what it is |
|---|---|
| `post_box` | a letter box on a wall, post or pillar |
| `phone_box` | a phone booth or a phone hood on a post |
| `bin` | a litter bin: hanging, standing or a wheelie bin |
| `recycling_container` | big glass, paper and plastic bins (igloo or square), usually in a row |
| `dumpster` | a large wheeled communal skip in residential streets (post-Soviet, MENA, southern Europe) |
| `bench` | a public bench |
| `bollard` | a short post that stops cars |
| `street_lamp` | a lamp post, or a lamp on a wall bracket |
| `traffic_light` | the signal head with its post. Its colour matters, e.g. the yellow-backed heads of NL/BE |
| `kiosk` | a fixed kiosk for newspapers, tobacco, snacks or a lottery |
| `advertising_column` | a cylindrical poster column (Litfaßsäule, colonne Morris) |
| `billboard` | a free-standing poster board (2 x 1.5 m city type up to 12 x 4 m roadside) |
| `bus_shelter` | a glass or metal shelter with a stop sign |
| `bus_stop_pole` | a stop sign on a pole, with no shelter |
| `tram_pole` | a catenary mast for trams or trolleybuses |
| `parking_meter` | a parking meter or ticket machine |
| `bike_rack` | a stand for bikes (Sheffield hoops, front-wheel racks) |
| `bike_share_dock` | a docking station for shared bikes |
| `fountain` | a decorative fountain on a square |
| `drinking_fountain` | a small public tap or drinking fountain (Rome nasone, Paris Wallace fountain, sabil in MENA) |
| `water_pump` | a hand pump or borehole tap in a village (Sahel, rural eastern Europe) |
| `well` | a draw well, sometimes with a roof or sweep (rural UA/RU/RO, Sahel) |
| `flag_pole` | a pole with the national or a local flag |
| `flag_bunting` | strings of small flags across the street (TR, MENA national days, Sahel) |
| `utility_pole` | a wooden or concrete pole carrying overhead wires |
| `wire_tangle` | dense overhead cable bundles (Africa, MENA, Caucasus) |
| `transformer_box` | a ground transformer or cabinet |
| `fire_hydrant` | a fire hydrant above ground |
| `planter` | a concrete or wooden planter, or a flower tub |
| `tree_guard` | a metal grille or cage round a street tree |
| `whitewashed_trunk` | tree trunks painted white up to 1-1.5 m (post-Soviet, Balkans, MENA, Sahel) |
| `pharmacy_sign` | the projecting pharmacy symbol: a green cross in Europe, a green crescent or green cross in MENA |
| `barber_pole` | a striped barber pole |
| `shrine` | a wayside shrine, a crucifix, an icon niche, a roadside chapel or a Greek kandylakia |
| `memorial` | a war memorial, a stele or a statue on a plinth |
| `satellite_dish` | dishes on facades and roofs (MENA, Turkey, Balkans) |
| `ac_unit` | an air-conditioning box on the facade, often dripping |
| `water_tank` | rooftop water tanks: black plastic or steel cylinders (TR, GR, CY, IL, MENA, West Africa) |
| `solar_heater` | a rooftop solar water heater: a tilted panel plus a horizontal tank |
| `gas_cylinders` | stacks of LPG bottles at shops and on balconies |
| `generator` | a diesel generator by the shop front (Nigeria, Lebanon, Iraq, Syria, Yemen) |
| `security_booth` | a guard hut or police kiosk |
| `checkpoint` | a concrete barrier and booth (IL/PS, IQ, SY, Sahel) |
| `speed_bump` | a raised hump, often painted yellow and black |
| `kerb_paint` | painted kerbs, such as black and white or red and white stripes (MENA, Balkans, post-Soviet) |
| `fence_railing` | pedestrian guard railings along the kerb |
| `street_vendor_cart` | a mobile cart for food, juice or corn |
| `market_stall` | a fixed or temporary stall with an awning |
| `umbrella_stall` | a table under a big umbrella (West Africa phone-credit and food sellers) |
| `tea_stall` | a tea or coffee seller's set-up (Sahel attaya, Turkish çay, Gulf karak) |
| `fuel_bottle_stand` | roadside petrol sold in glass bottles or jerrycans (Sahel, Benin "kpayo") |
| `water_sachet_seller` | a cool box or head pan with water sachets (West Africa) |
| `phone_credit_kiosk` | a small painted kiosk, or a shop painted in a mobile operator's colours |
| `container_shop` | a shipping container used as a shop (Africa, Caucasus) |
| `vending_machine` | a vending machine (rare in this half: drinks in Western European stations) |
| `newspaper_stand` | a news stand on the pavement |
| `sign_gantry` | an overhead direction sign gantry on large roads |
| `portrait_billboard` | a big portrait of the ruler or a leader (Gulf, IR, TM, Sahel, SY) |
| `minaret_speaker` | loudspeakers on a minaret or a pole |

### Ids added while the country files were written

| id | what it is | used in |
|---|---|---|
| `tabac_sign` | tobacconist sign: French red "carotte" diamond, Italian blue "T", Spanish maroon "Tabacos" | FR IT ES |
| `belisha_beacon` | amber globe on a black-and-white pole at zebra crossings | GB IE GI MT |
| `gas_pipe` | yellow gas pipes along facades and over lanes | post-Soviet, Caucasus, Central Asia |
| `playground` | Soviet-style courtyard play frames | post-Soviet |
| `carpet_rack` | steel frame for beating carpets in courtyards | post-Soviet |
| `aryk` | open irrigation channel along the kerb under trees | Central Asia |
| `tapchan` | raised wooden platform for sitting and eating outdoors | Central Asia |
| `tandoor_oven` | clay tandyr bread oven | Central Asia |
| `bunker` | concrete pillbox bunker | AL |
| `village_loudspeaker` | public-address horn speaker on a pole | CZ SK |
| `charity_box` | Iranian street-corner charity box | IR |
| `shade_sail` | fabric shade over car parks and walkways | Gulf |
| `footbridge` | steel pedestrian bridge over main roads | EG IR |
| `open_gutter` | open stone gutter along the kerb (Iranian jub) | IR |
| `hiking_signpost` | yellow or white direction blades for walkers | CH AT LI |
| `trail_marker` | painted trail stripes or rhombus on rocks and posts | CH AT |
| `ski_lift` | chairlift or T-bar towers and the bottom station | AD (alpine) |
| `snow_pole` | road-edge snow poles | NO (alpine) |
| `avalanche_fence` | steel snow bridges on slopes | alpine |
| `ev_charger` | car charging posts | NO |
| `car_heater_post` | posts with sockets for engine heaters in car parks | FI |
| `maypole` | midsummer maypole (SE) or Bavarian maypole | SE |
| `gallarija` | closed wooden balcony painted in bright colours | MT |
| `geothermal_steam` | steam vents and pipes | IS |
| `fish_drying_rack` | wooden racks for drying fish | FO GL |
| `boardwalk` | wooden walkways over rock and permafrost | GL |
| `utility_pipe` | insulated pipes for water and heat above ground | GL |

Lively ids added: `vine_pergola` (AM AZ GE). Also used, from the README: `lantern_string`.

## Liveliness (`lively`)

| id | what it is |
|---|---|
| `cafe_tables` | tables, chairs and parasols in front of cafés |
| `parked_bikes` | bikes leaning on railings or standing in racks |
| `parked_scooters` | parked mopeds and motorbikes |
| `laundry_line` | washing hung across alleys or from balconies |
| `potted_plants` | pots on steps, windowsills and balconies |
| `flower_boxes` | window boxes with geraniums (Alpine, Germany) |
| `shop_display` | goods put out on the pavement: crates of fruit, racks of clothes |
| `street_animals` | cats (TR, GR, MA), dogs (RO, GE, AM), goats or sheep (Sahel), donkeys |
| `graffiti` | graffiti, tags or murals |
| `posters` | fly-posting, obituary notices (Balkans, Greece) and election posters |
| `hanging_carpets` | carpets and textiles hung outside shops (TR, IR, MA, Central Asia) |
| `plastic_chairs` | white plastic chairs outside shops (Africa, MENA, Balkans) |
| `bunting` | flag or pennant strings |
| `market_crowd` | dense market stalls and tarps |
| `head_porters` | (crowd) people carrying loads on their heads (West Africa) |
| `shisha_corner` | low stools and water pipes outside a café (MENA) |
| `benches_babushka` | benches by apartment entrances (post-Soviet) |
| `garages_row` | rows of metal or brick lock-up garages (post-Soviet) |
| `kiosk_cluster` | several kiosks or pavilions together near a stop (post-Soviet) |
| `hand_painted_signs` | hand-painted wall adverts and shop boards (Africa) |
| `glazed_balconies` | balconies closed in with mismatched glazing and frames (post-Soviet, Balkans, TR) |
| `window_bars` | burglar bars on ground- and first-floor windows (southern Europe, Latin-script MENA, Africa) |

## Ids the prop kit builds (propkit.js classify), added in the art pass of 2026-11-30

These ids (some from the half-2 countries) now have a model family; see `docs/knowledge/engineering/props.md`.

| id | family / variant | notes |
|---|---|---|
| `ac_unit`, `aircon_unit` | `acunit` | 1-3 outdoor units on brackets on the facade (2.6 m, or a floor up), fan grille to the street |
| `rooftop_water_tank`, `water_tank`, `water_tank_roof` | `rooftank` | black ribbed plastic (India, Mexico's tinaco, Africa); `blue` on a steel stand when the desc says blue / white / stand |
| `water_tower` | `rooftank/nyc` | only when the desc says rooftop or wooden: New York's wooden tower on legs (buildings over 15 m) |
| `solar_heater` | `rooftank/solar` | an inclined collector with the white tank above it |
| `nobori` | `nobori` | 2-4 banners on poles along the kerb, painted column of "characters" (no real text) |
| `noren` | `noren` | split curtain in a shop door, a white emblem disc |
| `tabac_sign` | `tabac` | France: the red carotte; Italy (or "square", "white serif"): the blue square with a white T |
| `bus_stop_pole` | `busstop` | `h` (a round disc with an H ring: DE, AT, CH ...) when the desc says H / round / disc, else a flag plate with a bus pictogram |
| `milestone` | `milestone` | the Indian white stone with a coloured dome and a black band |
| `steam_stack` | `steamstack` | New York's orange-and-white steam chimney on the carriageway, with steam |
| `posters` (lively) | `posters` | 2-3 pasted posters on a wall at eye level |
| `stone_lantern` | `stonelantern` | a tōrō |
| `meter_box`, `electric_meter`, `gas_meter` | `meterbox` | meter cabinets on the facade, service cables up the wall |
| `nimbu_mirchi` (lively), `garlands` with door / shop / marigold | `garland` | marigold swags over a door, the lemon-and-chilli charm |
| `manhole_cover` (desc with art / coloured / mascot / flower) | `manhole` | a ground decal with municipal art (Japan: a flower on blue) |
| `tree_guard` | `treeguard` | a cast-iron grate round street trees on paving |
| `fountain` | `fountain/basin` or `fountain/trough` | a piazza basin; an Alpine trough in CH / AT / LI / DE or when the desc says trough / village |
| `pigeon`, `crow` (lively) | `animal` | a flock of 4-7 chunky birds on plazas (no longer skipped) |
| `monkey` (lively) | `animal/monkey` | a sitting macaque |
| `shrine` with hokora / shinto / shimenawa | `shrine/hokora` | Japan's small wooden shrine house (was a wayside cross) |
| `cafe_tables` | `cafe/bistro` (FR, BE, MC, LU), `cafe/terrace` (Mediterranean) | bistro sets in runs along the house front |
