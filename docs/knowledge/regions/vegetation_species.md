# Street and wild trees by region (what the generator plants where)

The data lives in `web/js/n64/species.js` (`TOWN` per ISO country, `BIOME` wild mixes, `SUBREGIONS`, `smallMix`); this
page is the why. Rules of thumb for a level artist: the *street tree* is the strongest single cue of a city after its
buildings (plane trees = Paris, ginkgo = Tokyo / Seoul, rain trees = Mumbai / Singapore, jacaranda = Pretoria / Mexico
City, date palms = the Gulf / the Sahara oases); trees away from the streets (slopes, river banks, parks far from the
houses) are the climate's wild trees, not street trees.

## How a tree gets its species

1. OSM tags (`genus`, `species`, `taxon`, `leaf_type`) when the scene has them (`speciesFromTags`). Few places map them
   (Paris, Vienna, Berlin, some US cities); most trees in the world suite come from the photo (ground.js crowns).
2. Town or wild: a tree within ~24 m of a building uses the town mix (`TOWN[iso]`, a US sub-region, or a climate
   fallback), else the wild mix of the biome (climate.js) with regional accents. Towns get 25 % of the wild mix too
   (parks). Mountain villages (> 1100 m, alpine, tundra) plant the wild mix with a few town trees.
3. Small crowns (photo radius < 2.3 m) become garden / understory plants in some climates (`smallMix`): bananas and
   bougainvillea in the wet tropics, agaves / prickly pears / saguaros in American deserts, oleander and tamarisk in
   the Old World's dry lands, bamboo in East Asia, dwarf birch in the tundra.

## Notes per region

- **France**: plane trees (*Platanus × acerifolia*) are the Paris street tree (roughly a third to two fifths of the
  ~200 000 street trees), then horse chestnuts, lindens, maples. Pale mottled trunks, big rounded crowns pruned
  high over the street.
- **Central Europe** (AT, DE, CZ, PL, CH, SK): lindens first (Berlin ~1/3 of street trees), maples, horse chestnuts,
  some planes; wild: beech, oak, maple, ash, spruce on the hills. Alpine valleys: Norway spruce, European larch
  (light green, airy), Swiss stone pine (arolla) above ~1500 m.
- **Britain / Ireland**: London plane, lime (linden), ornamental cherry, birch.
- **Netherlands / Belgium**: elm (the Amsterdam canal tree), linden, plane, poplar, ash.
- **Mediterranean** (IT, ES, PT, GR, HR, TR, Maghreb coast): umbrella (stone) pines, Italian cypress, olive, holm oak,
  carob; planes on boulevards; orange trees in Seville / Valencia / Marrakech; jacaranda in Lisbon; Canary palms.
- **Nordic / Russia**: birch everywhere (white trunks), rowan, linden, poplars in Soviet courtyards, maples; wild:
  spruce, Scots pine (orange upper trunk), birch. Iceland: downy birch, rowan, planted Sitka spruce, small and few.
- **Japan**: ginkgo (the Tokyo street tree), zelkova (keyaki, vase-shaped), Somei-Yoshino cherries (neutral green
  outside the April bloom), camphor, Japanese black pine (gardens, coasts). **Korea**: ginkgo first (Seoul), zelkova,
  cherry. **China**: plane trees (Shanghai's French Concession), camphor (the Yangtze city tree), ginkgo, poplar,
  willow by water.
- **South Asia** (IN, BD, LK): rain tree (*Samanea saman*, wide flat dome), gulmohar (flame tree, red in May-June),
  banyan (aerial roots), neem, mango, tamarind, coconut palms near the coast, Indian almond.
- **South-East Asia** (TH, VN, MY, SG, ID, PH): rain tree first (Singapore's signature), angsana, tropical almond,
  coconut and royal palms, banyan / fig, flame trees.
- **Gulf / Arabia / Egypt / Sahara**: date palms (oases, roundabouts, every boulevard), Washingtonia fan palms,
  neem and ghaf; Cairo: Indian laurel fig, flame trees; Siwa: date palm groves and olives.
- **Morocco**: date palms (the Marrakech Palmeraie), orange trees in riads and squares, olive, fan palms, jacaranda.
- **Sub-Saharan Africa**: jacaranda (Pretoria, Johannesburg, Nairobi, Harare), eucalyptus (highlands), umbrella-thorn
  acacia (savanna), baobab (Sahel, East African coast), mango and neem in West African towns, Nandi flame.
- **Australia**: eucalyptus (gums: pale smooth trunks, sparse drooping grey-green leaves) almost everywhere, figs
  (Moreton Bay / Port Jackson figs in Sydney parks), London planes on CBD streets, jacaranda.
- **United States**: oaks, maples, honey locust, elms and lindens in the north-east / midwest; live oaks on the Gulf
  coast; Washingtonia fan palms, palo verde and mesquite in Arizona / Nevada / desert California; fan palms,
  jacaranda, eucalyptus on the California coast; palms and live oaks in Florida. Iowa farms: oak / maple groves and
  conifer windbreaks.
- **Mexico**: jacaranda (Mexico City's purple in March), Indian laurel fig, ash, fan palms; agave and prickly pear in
  dry country.
- **South America**: Buenos Aires: ash (*fresno*, the most common street tree), plane, jacaranda, tipa; Rio: tropical
  almond (*amendoeira*), figs, coconut and royal palms; Lima: figs, few trees (desert coast); the Amazon (Leticia):
  emergent rainforest trees, kapok (ceiba), açaí / moriche palms, mango, bananas.

## Sources

- Paris tree inventory (Paris open data "Les arbres"): https://opendata.paris.fr/explore/dataset/les-arbres/
- Berlin street trees (Straßenbäume, Senatsverwaltung): https://www.berlin.de/sen/uvk/natur-und-gruen/stadtgruen/stadtbaeume/
- Street trees of Tokyo (ginkgo / zelkova / cherry): https://en.wikipedia.org/wiki/Ginkgo_biloba#Culture and Tokyo
  Metropolitan Government street tree statistics https://www.kensetsu.metro.tokyo.lg.jp/
- Seoul ginkgo street trees: https://en.wikipedia.org/wiki/Ginkgo_biloba
- Rain tree (*Samanea saman*): https://en.wikipedia.org/wiki/Albizia_saman ; gulmohar: https://en.wikipedia.org/wiki/Delonix_regia
- Jacaranda cities: https://en.wikipedia.org/wiki/Jacaranda_mimosifolia
- Buenos Aires arbolado (fresno americano most common): https://data.buenosaires.gob.ar/dataset/arbolado-publico-lineal
- Swiss stone pine / larch belt of the Valais: https://en.wikipedia.org/wiki/Pinus_cembra ; https://en.wikipedia.org/wiki/Larix_decidua
- Date palm oases (Siwa): https://en.wikipedia.org/wiki/Siwa_Oasis
