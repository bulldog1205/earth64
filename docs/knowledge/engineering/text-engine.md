# Text engine (sign lettering)

`web/js/n64/text.js` turns any text into N64 sign textures at generation time, in the browser and in Node, without
system fonts. It is used by `signs.js` (docs/knowledge/engineering/signs.md).

```js
const T = await loadTextEngine({ scripts: ['Latn', 'Jpan'], han: 'jpan' }); // lazy: only these fonts load
T.covers('西新宿ラーメン')       // true when every character has a glyph (otherwise the sign is dropped: no tofu)
T.visualRuns('صيدلية 24 ساعة')   // runs in visual order (bidi)
T.layout(text, { vertical })     // glyph outlines placed in em units
T.paint({ w, h, bg, fg, halo, border, shape, box, vertical, lines: [{ text }], minPx, condense }) // -> { w, h, rgb, alpha, fit } | null
```

## Design and why

| piece | choice | why |
|---|---|---|
| shaping | **HarfBuzz** (harfbuzzjs 1.6.4, wasm 444 KB, `web/vendor/harfbuzzjs`, MIT + HarfBuzz "Old MIT") | Arabic joining, Indic conjuncts and reordering, Thai/Lao/Khmer/Myanmar mark stacking, Tibetan stacks, Mongolian joining are only right with a real OpenType shaper. Writing one is out of the question; harfbuzzjs runs unchanged in Node and the browser (`import()` of its ES module, which loads its wasm next to it). |
| fonts | **Noto** subsets, Bold (Regular where no Bold exists: Tifinagh, Mongolian, N'Ko), SIL OFL 1.1 (`web/assets/fonts/OFL.txt`) | one family covers every script with matching weight; Bold survives 8-12 pixel text on an N64 board (Regular strokes go to sub-pixel grey). |
| CJK | **own glyph packs** (`.e64g`), no HarfBuzz | CJK needs no shaping (one glyph per character); the only layout feature that matters is `vert`, which the builder resolves and stores (`cp | 0x1000000`). The OTF subsets were 3-3.5 MB each; the packs are 5x smaller (quadratic outlines on a 128-unit em, delta coded, zlib: ~95 bytes a glyph, 0.25 px precision on a 32 px glyph). |
| raster | exact-area coverage (signed area accumulation, the font-rs algorithm) | exact anti-aliasing at 1x: no supersampling, 8 px text stays clean, ~0.1 ms a glyph. |
| bidi | simplified UBA: paragraph direction from the first strong character, RTL runs level 1, LTR runs (numbers, Latin) level 2 in an RTL paragraph, L2 reordering | HarfBuzz itself returns an RTL run's glyphs in visual order but does no bidi: "صيدلية 24" would print "42" without it. |
| output | CI4 (16 colours), <= 4096 texels (128x32, 64x64, 32x128) | one texture load per sign that fits TMEM with its TLUT; colours are a board, its border, a halo and the letters (quantised by texture.js). |

Lazy loading: `prepareSigns` (signs.js) asks culture.js which scripts a place needs (the first two sign languages and
the co-official ones -- tourist languages on station signs do not count --, scripts with >= 3 characters in the real
names around, the culture's shop / street names and STOP word) and loads only those fonts: a Paris level loads `latn` (302 KB), Tokyo
`latn + jpan` (1.1 MB), Cairo `latn + arab` (0.4 MB). Han characters go to the regional pack (`hanFor`: JP jpan, CN/SG
hans, TW/HK/MO/KR hant); a character missing there is looked up in the other loaded packs, else the text is not drawn.

## Fonts shipped (web/assets/fonts, 5.5 MB in all; `tools/fonts/build_fonts.py` rebuilds them from a Noto install)

| key | source | KB | chars | | key | source | KB | chars |
|---|---|---|---|---|---|---|---|---|
| latn (Latin, Greek, Cyrillic) | NotoSans-Bold | 302 | 2283 | | thai | NotoSansThai-Bold | 17 | 94 |
| arab (+ Persian, Urdu) | NotoSansArabic-Bold | 114 | 1234 | | laoo | NotoSansLao-Bold | 18 | 89 |
| hebr | NotoSansHebrew-Bold | 14 | 141 | | khmr | NotoSansKhmer-Bold | 61 | 164 |
| deva | NotoSansDevanagari-Bold | 158 | 235 | | mymr | NotoSansMyanmar-Bold | 116 | 230 |
| beng | NotoSansBengali-Bold | 83 | 105 | | geor | NotoSansGeorgian-Bold | 29 | 177 |
| guru | NotoSansGurmukhi-Bold | 24 | 116 | | armn | NotoSansArmenian-Bold | 15 | 99 |
| gujr | NotoSansGujarati-Bold | 119 | 97 | | ethi | NotoSansEthiopic-Bold | 245 | 498 |
| orya | NotoSansOriya-Bold | 105 | 127 | | thaa | NotoSansThaana-Bold | 10 | 78 |
| taml | NotoSansTamil-Bold | 37 | 108 | | tfng | NotoSansTifinagh-Regular | 25 | 61 |
| telu | NotoSansTelugu-Bold | 121 | 136 | | mong | NotoSansMongolian-Regular | 215 | 175 |
| knda | NotoSansKannada-Bold | 102 | 127 | | tibt | NotoSerifTibetan-Bold | 568 | 215 |
| mlym | NotoSansMalayalam-Bold | 62 | 154 | | cans | NotoSansCanadianAboriginal-Bold | 83 | 728 |
| sinh | NotoSansSinhala-Bold | 74 | 145 | | cher, nkoo | Cherokee-Bold, NKo-Regular | 67, 20 | 174, 73 |
| mtei | NotoSansMeeteiMayek-Bold | 14 | 82 | | bali, java, sund | Balinese / Javanese / Sundanese Bold | 84, 104, 9 | 130, 96, 78 |
| jpan (pack) | Noto Sans CJK JP Bold: kana + JIS X 0208 L1+L2 | 832 | 7374 | | hans (pack) | CJK SC Bold: GB 2312 | 876 | 7933 |
| hant (pack) | CJK TC Bold: Big5 level 1 | 763 | 6364 | | kore (pack) | CJK KR Bold: KS X 1001 Hangul + jamo | 174 | 3642 |

The CJK charsets come from Python's codecs (euc_jp, gb2312, big5, euc_kr), so no character list is stored, plus every
CJK character the culture files use (HK's 舖, 恒 are outside Big5 level 1): **re-run build_fonts.py --only jpan,hans,hant,kore
when culture data adds CJK text** (the glyph-coverage test fails until then). Every
OpenType feature is kept in the subsets (`--layout-features=*`). Not covered on purpose: emoji, historic scripts,
Syriac, Yi, Vai, Adlam, Ol Chiki (add a group to `build_fonts.py` when a culture needs one; the
glyph-coverage test in tests/n64/signs_test.mjs fails when a culture file uses a script without a font).

## Measurements (this machine, Node 26)

- Engine start: HarfBuzz wasm 7 ms; fonts for a place 20-65 ms (Tokyo latn + jpan 1.1 MB: 60 ms incl. inflating the pack).
- Painting a 128x32 board: ~0.5-1 ms (shaping, raster, halo, compose); quantising to CI4 happens in texlib when the
  texture is first used. A dense level paints 120-430 boards in 130-250 ms (see signs.md for the whole budget).

## Gotchas

- **Viewer's right.** With x east, y up, z south (right-handed) a viewer looking at a face with normal n has his right
  at `(-n) x up = (n.z, 0, -n.x)`. Text s must grow that way or it is mirrored. lintSigns checks every placed quad.
- **RTL glyph order.** hb_shape with direction RTL returns glyphs in visual (left-to-right) order: draw them in order.
  Numbers and Latin words inside RTL text need the bidi step (they are LTR runs); spaces after a number in RTL text
  belong to the RTL side (else "24 ساعة" loses its space).
- **Explicit bidi marks** (U+200E/F, U+202A-E, U+2066-9) appear in OSM names; they are stripped (pois.js, text.js) --
  the subset fonts have no glyph for them, so they would count as missing.
- **Ink box, not em box.** Text is fitted by its real ink extent (Thaana or Thai with tall marks get smaller letters,
  Latin caps fill the board): the line height is the ink height, condensed in x down to 0.6 before shrinking.
- Missing glyphs are never painted: `paint` returns null, the caller tries the Latin name, then the culture's generic
  word, then drops the sign.
- `DecompressionStream('deflate')` reads the zlib-wrapped packs in both Node and browsers (no extra inflater).
- **Number separators** between two digits (24/7, 3.50, 10:30) stay inside the number's left-to-right run (bidi CS / ES).
- **Punctuation the RTL font lacks** (ASCII '/' and ' in Noto Sans Hebrew) comes from the Latin font as a one-character
  run that keeps its place in the right-to-left order (רחוב ז'בוטינסקי).
- Covered and tested for the half-1 data: Romanian ș ț (comma below), Turkish İ ı (case is never changed), Yoruba / Ewe
  letters with combining tones (HarfBuzz mark positioning), Armenian, Georgian, Hebrew final forms, Persian ZWNJ and
  Persian / Eastern-Arabic digits, Tifinagh.
- Mongolian (traditional) is drawn horizontally for now (it should be rotated 90 degrees, top to bottom); it only
  matters in Inner Mongolia, where Chinese is on the same signs.
