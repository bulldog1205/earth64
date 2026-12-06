#!/usr/bin/env python3
"""Before / after contact sheets of the prop art pass (tools/propshots.sh writes out/props2/<tag>/<id>/...).
   python3 tools/props_compare.py OUTDIR [--tags before2,after2] id...
Writes OUTDIR/before.jpg and OUTDIR/after.jpg (every place's street views and close-ups, one band per place) and
OUTDIR/streets_<id>.jpg (the place's before band over its after band)."""
import os
import sys
from PIL import Image, ImageDraw

args = sys.argv[1:]
TB, TA = "before", "after"
if "--tags" in args:
    i = args.index("--tags"); TB, TA = args[i + 1].split(","); del args[i:i + 2]
out, ids = args[0], args[1:]
os.makedirs(out, exist_ok=True)


def band(tag, pid, name):
    p = os.path.join("out/props2", tag, pid, name)
    if not os.path.exists(p):
        return None
    im = Image.open(p).convert("RGB")
    if im.width != 1280:
        im = im.resize((1280, int(im.height * 1280 / im.width)))
    return im


def stack(ims, path, title=None):
    ims = [i for i in ims if i is not None]
    if not ims:
        return
    h = sum(i.height for i in ims) + (20 if title else 0)
    sh = Image.new("RGB", (1280, h), (30, 30, 30))
    y = 0
    if title:
        ImageDraw.Draw(sh).text((6, 4), title, fill=(255, 255, 255))
        y = 20
    for i in ims:
        sh.paste(i, (0, y))
        y += i.height
    sh.save(path, quality=84)
    print(path, sh.size)


for tag in (TB, TA):
    stack([band(tag, i, "streets_sheet.jpg") for i in ids], os.path.join(out, tag + ".jpg"), "%s: street views (8 per place, the densest groups of props)" % tag)
    stack([band(tag, i, "props_sheet.jpg") for i in ids], os.path.join(out, tag + "_closeups.jpg"), "%s: prop close-ups" % tag)
for i in ids:
    stack([band(TB, i, "streets_sheet.jpg"), band(TA, i, "streets_sheet.jpg"), band(TA, i, "streets_big_0.jpg"), band(TA, i, "props_big_0.jpg")], os.path.join(out, "streets_%s.jpg" % i), "%s: %s (top) / %s" % (i, TB, TA))
