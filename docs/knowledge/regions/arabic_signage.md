# Arabic-script signage (MENA, Iran, Kurdistan)

Shared rules for every country that writes Arabic, Persian or Sorani Kurdish on its signs:
EG LY TN DZ MA EH SA AE QA BH KW OM YE IQ IR SY LB JO PS, plus the Arabic line on Israeli signs (IL).
Country pages hold only the differences. The road-sign conventions are in `gulf.md`, `maghreb.md`,
`levant.md`; this page is about the writing itself.

## 1. What the text engine must do

- **Right to left, joined letters.** Arabic letters change shape by position (isolated, initial, medial,
  final). A sign rendered with unjoined isolated forms looks broken to every reader, so contextual shaping
  (Unicode Arabic shaping, or a pre-shaped glyph atlas using the presentation forms U+FE70-U+FEFF) is
  mandatory. The lam-alef ligature (لا, لأ, لإ, لآ) is compulsory.
- Six letters never join to the left: ا د ذ ر ز و (plus Persian ژ). Words therefore break into
  "islands" of joined letters; that rhythm is what makes it read as Arabic.
- **Numbers run left to right inside RTL text** (bidi): "شارع ٢٦ يوليو" keeps "٢٦" in reading order 2-6.
  A phone number on a fascia is LTR even when the rest is RTL.
- **Mixed lines**: Arabic + Latin on one board needs the Unicode bidi algorithm at least for the
  simple case (one Arabic run, one Latin run). Most signs avoid mixing on one line and stack instead.
- **Kashida (tatweel, ـ)**: shop fascias stretch words horizontally to fill a long board
  (e.g. "صيـــدلـيــة"). Insert U+0640 between joined letters to justify; never after a non-joining letter.
- Short vowels (harakat) are almost never written on signs. Leave them out.
- Glyph needs per country:
  - Arabic: the 28 letters + ة ى ء أ إ آ ؤ ئ, eastern digits ٠١٢٣٤٥٦٧٨٩ (U+0660-0669).
  - Persian (IR, and Dari is out of scope here): add **پ چ ژ گ**, use Persian **ی** (U+06CC, no dots when final)
    and **ک** (U+06A9) instead of Arabic ي and ك, the zero-width non-joiner (ZWNJ, U+200C) inside words
    such as "می‌شود", and **Persian digits ۰۱۲۳۴۵۶۷۸۹ (U+06F0-06F9)**. The 4, 5 and 6 differ from Arabic
    (۴ ۵ ۶ vs ٤ ٥ ٦), so a separate digit set is needed.
  - Sorani Kurdish (Iraqi Kurdistan, Iranian Kurdistan): add ڕ ڵ ۆ ێ ە ھ, and پ چ ژ گ ڤ.
  - Maghreb: Moroccan and Algerian signs occasionally use ڤ (v) and ڭ (g, Morocco) in names; Latin
    digits only.
- Font metrics: Arabic has tall ascenders (ا ل ط) and deep descenders (ي ن ر ع), so a line needs
  about 1.3-1.5x the height of a Latin cap line of the same visual size. When stacking Arabic over
  Latin, give the Arabic line about 55% of the board and the Latin line 45%.

## 2. Letter styles and where you see them

| style | look | where |
|---|---|---|
| **Naskh** | the round book hand; even stroke, clear dots | road signs (UAE and Saudi standards prescribe a Naskh, typically *Boutros Advertisers Naskh*), government plaques, most printed lightboxes. The default for the engine |
| **Ruq'a** | quick, flat, compact; dots merged into dashes; letters sit on the line with few descenders | hand-painted shop fascias, shutters, van sides, graffiti and handwritten notices in Egypt, the Levant and Iraq. The most "street" look |
| **Kufi** (geometric/square) | straight strokes, right angles; square Kufi forms mazes of bricks | modern logos, banks, mosques' tile bands; square Kufi in Iranian brick and tile work |
| **Thuluth** | tall, swirling, stacked; for monumental texts | mosque friezes, entrance arches, ministry names cut in stone |
| **Diwani** | very curly, intertwined, slanting | sweet shops, wedding halls, perfumers, upmarket restaurants |
| **Nasta'liq** | Persian hanging hand; words slope down to the left | Iranian shop signs, bazaar arches, poetry plaques, old street signs. Iranian traffic signs use a Naskh-style face, not Nasta'liq |
| **Maghrebi** | rounded, with the fa written with one dot below (ڢ) and qaf with one dot above | traditional Moroccan and Algerian calligraphy, medina plaques; modern signs use Naskh |

For a level at N64 resolution, two faces are enough: a **Naskh** for official signs and lightboxes,
and a **Ruq'a-like** hand for painted shop boards. Iran adds a **Nasta'liq-like** display face.

## 3. Bilingual layouts

| layout | where | rule |
|---|---|---|
| **Arabic above English** (stacked) | Gulf, Egypt, Jordan, Iraq, Syria, Yemen, Oman road and street signs | Arabic first and larger or equal; English below in caps or title case |
| **Arabic above French** | Morocco, Algeria, Tunisia, Lebanon (street signs) | French below, often caps on Maghreb plaques ("RUE IBN BATOUTA") |
| **Arabic right, Latin left** (side by side) | wide shop fascias in the Gulf, Egypt and Levant | the board is split in two halves; Arabic sits on the right because it is read first |
| **Arabic / Tifinagh / French** | Moroccan public buildings, schools, some motorway signs | Arabic top, Tamazight (Tifinagh) middle, French bottom (see `maghreb.md`) |
| **Hebrew / Arabic / English** | Israel road and street signs | Hebrew top and largest, Arabic, then English (see `IL.md`) |
| **Persian above English** | Iranian main-road and Tehran street signs | Persian larger on top; small English below |

UAE and Saudi rules require Arabic on every commercial sign; English is optional but almost always
present. In practice a Gulf fascia is 50:50 Arabic and English of the same height.

## 4. Numerals by country (`numerals` field)

| value | meaning | countries |
|---|---|---|
| `western` | 0123456789 everywhere (the Maghreb is the home of these digits) | MA EH DZ TN LY, AE QA BH (in daily use), LB, IL |
| `eastern-arabic` | ٠١٢٣٤٥٦٧٨٩ on Arabic-language signs, prices, house numbers; western digits on the English line | EG SY YE IQ (street and shop signs; Iraqi plates moved to western) |
| `mixed` | both are seen on one sign: eastern on the Arabic line, western on the Latin line; plates carry both | SA KW OM JO PS |
| `persian` | ۰۱۲۳۴۵۶۷۸۹ on all Persian text, plates and prices; western on the small English line | IR |

Speed-limit signs in Saudi Arabia and the UAE show both digit sets; Saudi Highway Code 602 (2023)
moves new signs to western digits.

## 5. Common sign words (Modern Standard Arabic, shared)

Words that appear the same on signs in every Arab country. Dialect and Maghreb differences are on
the country pages.

| meaning | Arabic | translit |
|---|---|---|
| street | شارع | shari' |
| road | طريق | tariq |
| square | ميدان (EG, SY, IQ) / ساحة (Levant, Maghreb) | midan / saha |
| alley, lane | زقاق / حارة / درب (MA) | zuqaq / hara / derb |
| pharmacy | صيدلية | saydaliyya |
| restaurant | مطعم | mat'am |
| bakery | مخبز / فرن (Levant) / مخبزة (Maghreb) | makhbaz / furn / makhbaza |
| mosque | مسجد / جامع | masjid / jami' |
| hospital | مستشفى | mustashfa |
| school | مدرسة | madrasa |
| police | شرطة | shurta |
| stop | قف | qif |
| no parking | ممنوع الوقوف | mamnu' al-wuquf |
| for rent | للإيجار / للكراء (Maghreb) | lil-ijar / lil-kira' |

## 6. Shop sign archetypes (shared)

- **Pharmacy**: a green cross or a green crescent lightbox (neon on the edge), "صيدلية" plus the owner's
  name ("صيدلية د. أحمد"); the Gulf and Egypt add "Pharmacy". Use `pharmacy_sign`.
- **Lightbox fascia**: a full-width plastic or flex-face lightbox, white or coloured field, the name
  large in Arabic, the trade below, and phone numbers. Flex banners printed with photos of the
  goods (shawarma, phones, sweets) are everywhere outside the Gulf.
- **Shutter art**: the roll-down steel shutter (`groundFloor.shutters`) often has the shop name painted
  on it in Ruq'a, so the street still reads at night and on Fridays.
- **Religious phrases** on boards and vans: "ما شاء الله", "بسم الله الرحمن الرحيم", "الحمد لله",
  "توكلنا على الله" (painted on taxis and lorries). Good filler text.
- Shop names follow "{trade} {name}" or "{trade} {family name}": "مطعم الأمل", "حلويات الشام",
  "صيدلية النور", "مخبز السعادة". Common name words: النور (light), الأمل (hope), السلام (peace),
  الهدى, الرحمة, الفردوس, البركة (blessing), الخير, الإيمان, الأمانة, الشام (Damascus), الأندلس.

## Sources

- https://en.wikipedia.org/wiki/Eastern_Arabic_numerals
- https://en.wikipedia.org/wiki/Arabic_script_in_Unicode
- https://en.wikipedia.org/wiki/Ruq%27ah_script
- https://en.wikipedia.org/wiki/Naskh_(script)
- https://en.wikipedia.org/wiki/Nastaliq
- https://en.wikipedia.org/wiki/Road_signs_in_Saudi_Arabia (SHC 602: Naskh/Boutros Advertisers Naskh + Transport; western digits on new signs)
- https://en.wikipedia.org/wiki/Road_signs_in_the_United_Arab_Emirates (Transport + Boutros Advertisers Naskh)
- https://wiki.aaroads.com/wiki/Speed_limit (SA and AE speed signs with both digit sets)
- https://en.wikipedia.org/wiki/Stop_sign (قف in Arabic-speaking countries, ایست in Iran)
- https://en.wikipedia.org/wiki/Sorani_alphabet
