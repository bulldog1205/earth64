# Earth 64 knowledge base

Standing rule: everything we research or learn the hard way goes here, in the same change that uses it.

## Layout

- `countries/<ISO2>.md`: one page per country or territory with its own look (HK, MO, TW, PR, GL, PS, XK, ...).
  The page is written for a level artist: what you would see standing on an ordinary street there, and what makes it unmistakably *that* country.
- `regions/<name>.md`: patterns shared across a region (for example the Vienna-convention road signs of Europe, Sahel markets, the Gulf), so country pages only hold the differences.
- `engineering/<topic>.md`: how the generator does things, gotchas, and measurements (text engine, fonts, sign placement, perf).
- `web/js/n64/data/culture/<ISO2>.json`: the machine-readable twin of each country page, read by the generator.
  It follows the schema below. Fields you don't know are left out; never invent values.

## Country page outline (`countries/<ISO2>.md`)

1. Languages and scripts on the street: official and actually used, regional differences (by admin region or city), and bilingual sign rules with their order.
2. Street name signs and house numbers: shape, colours, font feel, how they are mounted, and the wording pattern (prefixes and suffixes such as "Rue", "-straße", "Calle", "-dong", "Jalan").
3. Traffic signs and road markings: the sign convention, the STOP wording, warning-sign shape, speed units, centre-line colour, crosswalk style, and unusual signs.
4. Shop signage: density, materials (neon, lightbox, painted, hand-lettered, vertical blade signs, banners), colours, the language mix, and the common shop types and their symbols (green pharmacy cross, barber pole, ...).
5. Street furniture and props: post boxes, phone boxes, bins, benches, bollards, lamps, kiosks, vending machines, shrines, flags, utility poles, water features, bike racks, and so on. Give colours and rough sizes in metres.
6. Vehicles: taxi colours, bus liveries, two- and three-wheelers, iconic vehicles, licence plate colours.
7. Liveliness: what makes the street feel inhabited, such as stalls, laundry lines, potted plants, parked bikes, lanterns, bunting, café tables, shutters, graffiti or murals, and street animals.
8. Ground floors and facades at eye level: shutters, awnings, grilles, tiles, entrance steps.
9. Colours and a palette: the country's typical look.
10. Sources, with URLs.

## `culture/<ISO2>.json` schema (v1)

```jsonc
{
  "v": 1, "iso2": "DE", "name": "Germany",
  "languages": [ // in sign order of priority
    { "code": "de", "name": "German", "script": "Latn", "dir": "ltr", "role": "primary" } // role: primary | co-official | secondary | tourist
  ],
  "regions": [ // sub-national differences; bbox [w,s,e,n] in degrees, or admin1 name(s)
    { "name": "Sorbian Lusatia", "bbox": [13.8, 51.0, 14.9, 51.8], "languages": ["de", "dsb"], "bilingual": "stacked" }
  ],
  "bilingual": "none",            // none | stacked | side | alternating | separate-signs
  "numerals": "western",          // western | eastern-arabic | devanagari | ...
  "streetSign": { "bg": "#ffffff", "fg": "#000000", "border": "#000000", "shape": "rect", "mount": "pole",
                  "pattern": "{name}", "prefixes": [], "suffixes": ["straße", "weg", "platz", "gasse", "allee"],
                  "houseNumber": { "bg": "#1d3f8a", "fg": "#ffffff", "shape": "rect" } },
  "traffic": { "convention": "vienna", "stop": "STOP", "warning": "triangle", "speedUnit": "kmh",
               "drivingSide": "right", "centreLine": "white", "crosswalk": "zebra", "notes": "" },
  "shops": { "density": 0.6,      // 0..1 share of street-front ground floors with a shop or business sign
             "styles": ["painted fascia", "lightbox"], "blade": 0.2, "neon": 0.05, "colors": ["#..."] },
  "vocab": {                       // exactly as written on signs, primary language first; arrays when a second language is usual
    "pharmacy": ["Apotheke"], "bakery": ["Bäckerei"], "butcher": [], "restaurant": [], "cafe": [], "bar": [],
    "supermarket": [], "convenience": [], "hotel": [], "bank": [], "atm": [], "post": [], "police": [],
    "hospital": [], "school": [], "toilet": [], "exit": [], "entrance": [], "open": [], "closed": [], "parking": [],
    "taxi": [], "bus_stop": [], "metro": [], "station": [], "market": [], "barber": [], "hairdresser": [],
    "clothes": [], "shoes": [], "kiosk": [], "pub": [], "fast_food": [], "laundry": [], "phone_shop": [],
    "car_repair": [], "fuel": [], "mosque": [], "church": [], "temple": [], "town_hall": [], "museum": [],
    "no_parking": [], "one_way": [], "sale": [], "for_rent": []
  },
  "shopNames": ["Bäckerei Schmidt", "..."],   // 10-30 plausible, generic local business names (no trademarks)
  "streetNames": ["Hauptstraße", "..."],      // 10-30 typical names, for streets OSM leaves unnamed
  "brandsGeneric": ["green cross pharmacy", "..."], // recognisable sign forms, described without trademarks
  "props": [ { "id": "post_box", "desc": "yellow wall-mounted letter box with black horn", "where": "walls near corners",
               "per100m": 0.5, "colors": ["#ffcc00", "#000000"], "size": [0.4, 0.3, 0.5], "priority": 1 } ],
  "vehicles": { "taxi": "#f2efe6 (ivory)", "bus": "...", "twoWheelers": 0.1, "iconic": ["..."], "plate": "white EU band" },
  "lively": [ { "id": "cafe_tables", "desc": "...", "where": "...", "per100m": 1 } ],
  "groundFloor": { "shutters": 0.2, "awnings": 0.3, "grilles": 0.0, "notes": "" },
  "palette": ["#..."],
  "flag": ["#000000", "#dd0000", "#ffce00"],
  "sources": ["https://..."]
}
```

Prop ids are shared across countries where the object is the same kind (`post_box`, `phone_box`, `vending_machine`, `shrine`, `utility_pole`, `street_vendor_cart`, `bike_rack`, `bollard`, `bin`, `bench`, `kiosk`, `fountain`, `flag_pole`, `lantern_string`, `laundry_line`, `planter`, ...). Each entry's `desc`, `colors` and `size` make it that country's version.

## Status (2026-11-29)

230 countries and territories are researched: every sovereign state plus territories with their own look.
Index tables are in `regions/index_europe_mena_africa.md` (Europe, MENA, Caucasus, Central Asia, West and Central Africa) and `regions/index_asia_oceania_americas.md` (Asia, Oceania, the Americas, East and Southern Africa).
Shared prop and lively ids are listed in `regions/_prop_ids.md`. Validate the data with `node tests/knowledge/check_culture.cjs`.

The files use optional extensions beyond schema v1, documented in the two index files:
- `scripts`, `textFeatures`, `fontFeel`, `translit` / `shopNamesTranslit`
- `streetSign.size/font/notes/variants`
- region-level `vocab` / `streetSign` / `stop` overrides
- `numerals: "mixed" | "persian"`
- `traffic.convention: "uk"`, `warning: "diamond"`, `centreLine: "yellow"`

Lookup notes: Northern Cyprus is a region in CY.json, Åland a region in FI.json, and Western Sahara has its own EH.json. Natural Earth has no codes for GP/MQ/GF/BQ: map them by bbox to their files.
