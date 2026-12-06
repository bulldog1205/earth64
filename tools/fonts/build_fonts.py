#!/usr/bin/env python3
"""Subset the Noto fonts (SIL Open Font License 1.1) the sign text engine uses into web/assets/fonts/.

    python3 tools/fonts/build_fonts.py [--src /usr/share/fonts] [--out web/assets/fonts]

Needs fontTools (pip install fonttools). One font file per script group, loaded lazily by
web/js/n64/text.js (fonts.json says which file covers which scripts and Unicode ranges). Every OpenType
layout feature is kept (`--layout-features=*`): Arabic joining, Indic conjuncts, Thai/Khmer/Myanmar marks and
the CJK vertical forms (`vert`) all live in GSUB/GPOS. CJK fonts are cut down to the common characters of
each region (charsets taken from Python's codecs, so no character list has to be shipped):
  jpan: kana + JIS X 0208 kanji (levels 1 + 2, 6355)       hans: GB 2312 (6763 hanzi)
  hant: Big5 level 1 (5401 common hanzi)                     kore: Hangul of KS X 1001 (2350) + jamo
  + every CJK character the culture files (web/js/n64/data/culture) use (re-run after new culture data)
Names with rarer characters fall back to another CJK file, else the sign is dropped (no tofu).
CJK text needs no shaping (one glyph per character, plus the vertical forms of `vert`), so the CJK groups are not
OpenType files but compact glyph packs (.e64g, ~95 bytes a glyph instead of ~500): outlines converted to quadratic
contours on a 128-unit em, delta coded, the whole file zlib-deflated (DecompressionStream reads it in the browser
and in Node). Format (big-endian, after inflating):
  'E64G' u8 version=1 u8 em=128 u8 ascent u8 descent(magnitude) u32 count
  count x (u32 codepoint (| 0x1000000 = the vertical form), u32 offset into the glyph data)
  glyph: u8 advance, u8 contours, per contour u16 points, per point x byte, y byte:
         byte = (delta + 63) << 1 | onCurve  (delta in -63..63), or 0xFE|onCurve followed by an s16 delta
  (y is the em-scaled height above the descender line; the on-curve flag only in the x byte)
"""
import argparse, json, os, subprocess, sys, tempfile

GENERAL = "U+0020-007E,U+00A0-00FF,U+2000-206F,U+20A0-20CF,U+2116,U+2122,U+25CB,U+25CF,U+30FB"
GROUPS = [
    # key, source file (relative to --src), face index (ttc), unicode ranges or a charset name, scripts
    ("latn", "noto/NotoSans-Bold.ttf", None,
     "U+0020-024F,U+0250-02FF,U+0300-036F,U+0370-03FF,U+0400-052F,U+1C80-1C8F,U+1E00-1EFF,U+1F00-1FFF,U+2000-206F,U+20A0-20CF,U+2100-214F,U+2DE0-2DFF,U+A640-A69F,U+A720-A7FF",
     ["Latn", "Grek", "Cyrl", "Zyyy"]),
    ("arab", "noto/NotoSansArabic-Bold.ttf", None, "U+0600-06FF,U+0750-077F,U+0870-08FF,U+FB50-FDFF,U+FE70-FEFF,U+0020-0040,U+00A0,U+200C-200F", ["Arab"]),
    ("hebr", "noto/NotoSansHebrew-Bold.ttf", None, "U+0590-05FF,U+FB1D-FB4F,U+0020-0040,U+00A0,U+200C-200F", ["Hebr"]),
    ("deva", "noto/NotoSansDevanagari-Bold.ttf", None, "U+0900-097F,U+A8E0-A8FF,U+1CD0-1CFF,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Deva"]),
    ("beng", "noto/NotoSansBengali-Bold.ttf", None, "U+0980-09FF,U+0964-0965,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Beng"]),
    ("guru", "noto/NotoSansGurmukhi-Bold.ttf", None, "U+0A00-0A7F,U+0964-0965,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Guru"]),
    ("gujr", "noto/NotoSansGujarati-Bold.ttf", None, "U+0A80-0AFF,U+0964-0965,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Gujr"]),
    ("orya", "noto/NotoSansOriya-Bold.ttf", None, "U+0B00-0B7F,U+0964-0965,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Orya"]),
    ("taml", "noto/NotoSansTamil-Bold.ttf", None, "U+0B80-0BFF,U+0964-0965,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Taml"]),
    ("telu", "noto/NotoSansTelugu-Bold.ttf", None, "U+0C00-0C7F,U+0964-0965,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Telu"]),
    ("knda", "noto/NotoSansKannada-Bold.ttf", None, "U+0C80-0CFF,U+0964-0965,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Knda"]),
    ("mlym", "noto/NotoSansMalayalam-Bold.ttf", None, "U+0D00-0D7F,U+0964-0965,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Mlym"]),
    ("sinh", "noto/NotoSansSinhala-Bold.ttf", None, "U+0D80-0DFF,U+111E0-111FF,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Sinh"]),
    ("thai", "noto/NotoSansThai-Bold.ttf", None, "U+0E00-0E7F,U+0020-0040,U+00A0,U+200B-200D,U+25CC", ["Thai"]),
    ("laoo", "noto/NotoSansLao-Bold.ttf", None, "U+0E80-0EFF,U+0020-0040,U+00A0,U+200B-200D,U+25CC", ["Laoo"]),
    ("khmr", "noto/NotoSansKhmer-Bold.ttf", None, "U+1780-17FF,U+19E0-19FF,U+0020-0040,U+00A0,U+200B-200D,U+25CC", ["Khmr"]),
    ("mymr", "noto/NotoSansMyanmar-Bold.ttf", None, "U+1000-109F,U+A9E0-A9FF,U+AA60-AA7F,U+0020-0040,U+00A0,U+200B-200D,U+25CC", ["Mymr"]),
    ("geor", "noto/NotoSansGeorgian-Bold.ttf", None, "U+10A0-10FF,U+1C90-1CBF,U+2D00-2D2F,U+0020-0040,U+00A0", ["Geor"]),
    ("armn", "noto/NotoSansArmenian-Bold.ttf", None, "U+0530-058F,U+FB13-FB17,U+0020-0040,U+00A0", ["Armn"]),
    ("ethi", "noto/NotoSansEthiopic-Bold.ttf", None, "U+1200-139F,U+2D80-2DDF,U+AB00-AB2F,U+0020-0040,U+00A0", ["Ethi"]),
    ("thaa", "noto/NotoSansThaana-Bold.ttf", None, "U+0780-07BF,U+060C,U+061B,U+061F,U+0020-0040,U+00A0,U+200C-200F", ["Thaa"]),
    ("tfng", "noto/NotoSansTifinagh-Regular.ttf", None, "U+2D30-2D7F,U+0020-0040,U+00A0", ["Tfng"]),
    ("mong", "noto/NotoSansMongolian-Regular.ttf", None, "U+1800-18AF,U+11660-1167F,U+0020-0040,U+00A0,U+200C-200D,U+202F", ["Mong"]),
    ("tibt", "noto/NotoSerifTibetan-Bold.ttf", None, "U+0F00-0FFF,U+0020-0040,U+00A0,U+25CC", ["Tibt"]),
    ("cans", "noto/NotoSansCanadianAboriginal-Bold.ttf", None, "U+1400-167F,U+18B0-18FF,U+11AB0-11ABF,U+0020-0040,U+00A0", ["Cans"]),
    ("cher", "noto/NotoSansCherokee-Bold.ttf", None, "U+13A0-13FF,U+AB70-ABBF,U+0020-0040,U+00A0", ["Cher"]),
    ("mtei", "noto/NotoSansMeeteiMayek-Bold.ttf", None, "U+ABC0-ABFF,U+AAE0-AAFF,U+0020-0040,U+00A0,U+25CC", ["Mtei"]),
    ("bali", "noto/NotoSansBalinese-Bold.ttf", None, "U+1B00-1B7F,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Bali"]),
    ("java", "noto/NotoSansJavanese-Bold.ttf", None, "U+A980-A9DF,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Java"]),
    ("sund", "noto/NotoSansSundanese-Bold.ttf", None, "U+1B80-1BBF,U+1CC0-1CCF,U+0020-0040,U+00A0,U+200C-200D,U+25CC", ["Sund"]),
    ("nkoo", "noto/NotoSansNKo-Regular.ttf", None, "U+07C0-07FF,U+060C,U+061B,U+061F,U+0020-0040,U+00A0,U+200C-200F,U+FD3E-FD3F", ["Nkoo"]),
    ("jpan", "noto-cjk/NotoSansCJK-Bold.ttc", 0, "charset:jpan", ["Hira", "Kana", "Hani", "Jpan"]),
    ("hans", "noto-cjk/NotoSansCJK-Bold.ttc", 2, "charset:hans", ["Hani", "Hans"]),
    ("hant", "noto-cjk/NotoSansCJK-Bold.ttc", 3, "charset:hant", ["Hani", "Hant"]),
    ("kore", "noto-cjk/NotoSansCJK-Bold.ttc", 1, "charset:kore", ["Hang", "Kore"]),
]

CJK_COMMON = list(range(0x3000, 0x3040)) + list(range(0xFF01, 0xFF5F)) + list(range(0xFF61, 0xFFA0)) + list(range(0x2460, 0x2474)) + [0x2015, 0x2025, 0x2026, 0x203B, 0x2190, 0x2191, 0x2192, 0x2193, 0x25B2, 0x25B3, 0x25BC, 0x25CB, 0x25CE, 0x25CF, 0x25A0, 0x25A1, 0x2605, 0x2606, 0x3231, 0x3232, 0x32A4, 0x32A5, 0x32A6]


def culture_chars():
    """Every CJK character the culture files use (web/js/n64/data/culture): always in the packs."""
    import glob
    here = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../web/js/n64/data/culture")
    out = set()
    for f in glob.glob(os.path.join(here, "*.json")):
        for ch in open(f, encoding="utf-8").read():
            c = ord(ch)
            if 0x2E80 <= c <= 0x9FFF or 0xF900 <= c <= 0xFAFF or 0xAC00 <= c <= 0xD7AF or 0xFF00 <= c <= 0xFFEF or 0x20000 <= c <= 0x3FFFF:
                out.add(c)
    return out


def charset(name):
    cps = set(CJK_COMMON)
    extra = culture_chars()
    if name == "kore":
        cps.update(c for c in extra if 0xAC00 <= c <= 0xD7AF)
    else:
        cps.update(c for c in extra if not 0xAC00 <= c <= 0xD7AF)
    def from_codec(codec, rows, cols, pre=None):
        for r in rows:
            for c in cols:
                try:
                    ch = bytes([r, c]).decode(codec)
                except UnicodeDecodeError:
                    continue
                if len(ch) == 1:
                    cps.add(ord(ch))
    if name == "jpan":
        cps.update(range(0x3040, 0x30A0)); cps.update(range(0x30A0, 0x3100)); cps.update(range(0x31F0, 0x3200))
        # JIS X 0208 (EUC-JP rows 0xA1-0xF4): symbols, kana, kanji levels 1 + 2
        from_codec("euc_jp", range(0xA1, 0xF5), range(0xA1, 0xFF))
        cps.update([0x3005, 0x3006, 0x3007, 0x303B, 0x309D, 0x309E, 0x30FD, 0x30FE, 0x30F5, 0x30F6, 0x9AD9, 0x5D0E, 0x5265, 0x9DD7, 0x7E6B])
    elif name == "hans":
        from_codec("gb2312", range(0xA1, 0xF8), range(0xA1, 0xFF))
    elif name == "hant":
        # Big5 level 1 (frequently used hanzi, 0xA440-0xC67E) + symbols
        from_codec("big5", range(0xA1, 0xC7), list(range(0x40, 0x7F)) + list(range(0xA1, 0xFF)))
        cps.update([0x5869, 0x53F0, 0x81FA, 0x88E1, 0x9EB5, 0x7CA5, 0x9EBC])  # common HK / TW sign characters
    elif name == "kore":
        from_codec("euc_kr", range(0xB0, 0xC9), range(0xA1, 0xFF))  # KS X 1001 Hangul (2350)
        from_codec("euc_kr", range(0xA1, 0xAD), range(0xA1, 0xFF))  # symbols, compatibility jamo
        cps.update(range(0x3131, 0x318F))
    return sorted(cps)


def write_pack(path, face, cps, out, em=128):
    """CJK glyph pack (see the module doc)."""
    import struct, zlib
    from fontTools.ttLib import TTFont
    from fontTools.pens.recordingPen import RecordingPen
    from fontTools.pens.cu2quPen import Cu2QuPen
    f = TTFont(path, fontNumber=face, lazy=True)
    upm = f["head"].unitsPerEm
    asc, desc = f["hhea"].ascent, f["hhea"].descent
    gs = f.getGlyphSet(); cmap = f.getBestCmap()
    # vertical alternates: GSUB 'vert' single substitutions
    vert = {}
    if "GSUB" in f:
        g = f["GSUB"].table
        idx = set()
        for fr in g.FeatureList.FeatureRecord:
            if fr.FeatureTag in ("vert", "vrt2"):
                idx.update(fr.Feature.LookupListIndex)
        for li in idx:
            lk = g.LookupList.Lookup[li]
            for st in lk.SubTable:
                if lk.LookupType == 7:
                    st = st.ExtSubTable
                if hasattr(st, "mapping"):
                    vert.update(st.mapping)
    k = em / upm
    entries = []  # (cp, glyphName)
    for c in cps:
        if c not in cmap:
            continue
        entries.append((c, cmap[c]))
        if cmap[c] in vert:
            entries.append((c | 0x1000000, vert[cmap[c]]))
    entries.sort()
    data = bytearray(); table = bytearray()
    def enc(buf, d, on):
        if -63 <= d <= 63:
            buf.append(((d + 63) << 1) | on)
        else:
            buf.append(0xFE | on); buf += struct.pack(">h", d)
    for c, gn in entries:
        rec = RecordingPen()
        gs[gn].draw(Cu2QuPen(rec, upm / em * 0.5, reverse_direction=False))
        conts = []
        for op, a in rec.value:
            if op == "moveTo":
                conts.append([(1, a[0])])
            elif op == "lineTo":
                conts[-1].append((1, a[0]))
            elif op == "qCurveTo":
                for p in a[:-1]:
                    conts[-1].append((0, p))
                if a[-1] is not None:
                    conts[-1].append((1, a[-1]))
                else:
                    conts[-1][0] = conts[-1][0]  # (implied on-curve closed contour: points as given)
        conts = [ct for ct in conts if len(ct) >= 2]
        table += struct.pack(">II", c, len(data))
        adv = round(gs[gn].width * k)
        data.append(max(0, min(255, adv))); data.append(len(conts))
        px = py = 0
        for ct in conts:
            # drop a closing point equal to the first
            if len(ct) > 2 and ct[-1][1] == ct[0][1] and ct[-1][0] == 1:
                ct = ct[:-1]
            data += struct.pack(">H", len(ct))
            for on, (x, y) in ct:
                qx, qy = round(x * k), round((y - desc) * k)
                enc(data, qx - px, on); enc(data, qy - py, 0)
                px, py = qx, qy
    head = b"E64G" + bytes([1, em, round(asc * k), round(-desc * k)]) + struct.pack(">I", len(entries))
    raw = head + bytes(table) + bytes(data)
    open(out, "wb").write(zlib.compress(raw, 9))
    return len(entries)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", default="/usr/share/fonts")
    ap.add_argument("--out", default=os.path.join(os.path.dirname(__file__), "../../web/assets/fonts"))
    ap.add_argument("--only", default="")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    man_path = os.path.join(a.out, "fonts.json")
    manifest = {"v": 1, "license": "OFL.txt", "note": "Noto fonts (SIL OFL 1.1), subset by tools/fonts/build_fonts.py", "fonts": {}}
    if os.path.exists(man_path):
        manifest = json.load(open(man_path))
    only = set(x for x in a.only.split(",") if x)
    for key, src, face, ranges, scripts in GROUPS:
        if only and key not in only:
            continue
        path = os.path.join(a.src, src)
        if not os.path.exists(path):
            print(f"{key}: missing {path}", file=sys.stderr)
            continue
        if ranges.startswith("charset:"):
            out = os.path.join(a.out, f"{key}.e64g")
            n = write_pack(path, face, charset(ranges.split(":")[1]), out)
            manifest["fonts"][key] = {"file": os.path.basename(out), "scripts": scripts, "bytes": os.path.getsize(out), "glyphs": n, "pack": True,
                                      "source": os.path.basename(src) + "#%d" % face}
            print(f"{key}: {os.path.getsize(out) // 1024} KB, {n} glyphs (pack)")
            continue
        out = os.path.join(a.out, f"{key}.ttf")
        args = [sys.executable, "-m", "fontTools.subset", path, f"--output-file={out}", "--layout-features=*",
                "--no-hinting", "--notdef-outline", "--name-IDs=0,1,2,3,4,5,6,13,14", "--drop-tables+=DSIG"]
        if face is not None:
            args.append(f"--font-number={face}")
        tmp = None
        if ranges.startswith("charset:"):
            cps = charset(ranges.split(":")[1])
            tmp = tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False)
            tmp.write(",".join("U+%04X" % c for c in cps)); tmp.close()
            args.append(f"--unicodes-file={tmp.name}")
        else:
            args.append(f"--unicodes={ranges},{GENERAL}" if key == "latn" else f"--unicodes={ranges}")
        subprocess.run(args, check=True)
        if tmp:
            os.unlink(tmp.name)
        from fontTools.ttLib import TTFont
        f = TTFont(out)
        cmap = f.getBestCmap()
        manifest["fonts"][key] = {"file": os.path.basename(out), "scripts": scripts, "bytes": os.path.getsize(out),
                                  "glyphs": len(f.getGlyphOrder()), "chars": len(cmap), "source": os.path.basename(src) + ("#%d" % face if face is not None else "")}
        print(f"{key}: {os.path.getsize(out) // 1024} KB, {len(cmap)} chars")
    manifest["totalBytes"] = sum(v["bytes"] for v in manifest["fonts"].values())
    json.dump(manifest, open(man_path, "w"), indent=1)
    print(f"total {manifest['totalBytes'] / 1048576:.2f} MB")


if __name__ == "__main__":
    main()
