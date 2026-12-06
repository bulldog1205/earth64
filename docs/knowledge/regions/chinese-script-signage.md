# Chinese-script signage (CN, HK, MO, TW, SG, MY, and Chinatowns)

## Which characters where

| place | characters | romanisation on street signs | other scripts |
|---|---|---|---|
| Mainland China | simplified (简体) | Hanyu Pinyin, first letter capital, generic often in pinyin too ("Jianguo Lu") | Uyghur, Tibetan, Mongolian, Korean, Zhuang in autonomous regions (see CN) |
| Hong Kong | traditional (繁體), Cantonese wording | English (not romanised: "Nathan Road" / 彌敦道) | none |
| Macau | traditional | Portuguese ("Rua da Felicidade" / 福隆新街) | none |
| Taiwan | traditional | Hanyu Pinyin since 2009 (older Tongyong, Wade-Giles on old signs) | Hakka and indigenous names locally |
| Singapore | simplified on official signs since the 1970s; shop signs mixed, older ones traditional | English names | Malay, Tamil |
| Malaysia | shop signs: mostly simplified today, traditional on older shops, temples and clan houses | Malay | Jawi, Tamil |
| Chinatowns abroad | mostly traditional (older Cantonese/Taishanese diaspora); newer shops simplified | local | |

Quick tests: 门/門, 东/東, 银行/銀行, 药/藥, 车/車, 发/髮 (hair salon 美发 vs 美髮), 广/廣, 点/點.

## Shop-sign forms

- **Horizontal fascia (门头/招牌)**: the full width of the shop front above the door, 0.8-1.5 m tall. Mainland: red or
  blue/white backlit boxes or 3D letters on aluminium composite, characters in heavy gothic (黑体) or brush calligraphy;
  shop name centred, products and phone number in smaller lines. Gold on red (#c8102e / #f2c14e) for restaurants,
  jewellers, traditional medicine; white on green for pharmacies (with a green cross), white on blue for hardware.
- **Vertical blade signs**: HK (historic neon, now LED boxes) and TW project vertical boxes 0.5-0.8 m wide and 2-6 m
  tall from building corners, text running top to bottom. Mainland uses them less, mostly on old streets.
- **Column text**: on vertical signs characters are stacked one per line, upright (not rotated); Latin text on the same
  sign is either rotated 90 degrees clockwise or left out. Digits in phone numbers are often stacked upright too.
- **Horizontal reading direction**: modern signs read left to right. Old shop plaques (牌匾, black lacquer with gold
  characters), temple boards and some traditional signs read **right to left** in one row. The engine should support
  both, keyed by prop (plaque vs modern sign).
- **LED scrolling banners**: single-colour red (#ff2020) dot-matrix text running right to left above doors (CN, TW).
- **Red cloth banners (横幅)**: 0.8 m tall, 5-15 m long, white or yellow characters, across facades and between
  trees for openings, campaigns and slogans (CN).
- **Couplets and 福**: red paper strips (0.2 x 1.2 m) on both sides of house doors with black or gold brush text,
  a horizontal strip above, and a diamond-turned 福 (often upside down) on the door. Renewed at the Spring Festival;
  faded pink ones stay up all year.

## Fonts the engine needs

- Simplified + traditional CJK in a heavy gothic (黑体 / 黑體; Source Han Sans Heavy-like) for signs and street names.
- A Song/Ming serif for official notices, and a brush-calligraphy style (楷书/行书) for restaurant plaques and couplets.
- Common characters: a 3500-character simplified set and the traditional counterpart cover practically all signs; for a
  ROM, only the characters actually used in generated text need to be baked.

## Sources

- https://en.wikipedia.org/wiki/Simplified_Chinese_characters
- https://en.wikipedia.org/wiki/Chinese_characters#Written_styles
- https://en.wikipedia.org/wiki/Horizontal_and_vertical_writing_in_East_Asian_scripts
- https://www.sbs.edu.cn/yywz/gfbz/2949.htm (GB 17733.1-1999 street sign standard: blue E-W, green N-S, pinyin below)
- https://en.wikipedia.org/wiki/Neon_signs
- https://www.thestar.com.my/news/nation/2008/11/22/multilingual-road-signs-put-up-to-boost-penangs-tourism
