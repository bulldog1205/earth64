#!/usr/bin/env python3
"""In-game sky sheet: per place a row of the world suite's shots (streets, looking up, roof, overview), for comparing
two runs of the suite (before / after a sky change).
   python3 tests/world/sky_sheet.py WORLD_DIR OUT.jpg id... [--views street1,street2,up,roof,overview] [--title T] [--w 320]
WORLD_DIR is an out/world folder (WORLD_DIR/<id>/shots/<view>.png)."""
import os
import sys
from PIL import Image, ImageDraw, ImageFont

args = sys.argv[1:]
opts = {}
for k in ("--views", "--title", "--w"):
    if k in args:
        i = args.index(k)
        opts[k] = args[i + 1]
        del args[i:i + 2]
world, out, ids = args[0], args[1], args[2:]
views = opts.get("--views", "street1,street2,up,roof,overview").split(",")
tw = int(opts.get("--w", "320"))
th = tw * 3 // 4
font = big = None
for f in ("/usr/share/fonts/TTF/DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/noto/NotoSans-Regular.ttf"):
    if os.path.exists(f):
        font, big = ImageFont.truetype(f, 14), ImageFont.truetype(f, 22)
        break
if font is None:
    font = big = ImageFont.load_default()
title = opts.get("--title")
top, cap = (34 if title else 0), 18
sheet = Image.new("RGB", (tw * len(views), top + (th + cap) * len(ids)), (22, 22, 26))
dr = ImageDraw.Draw(sheet)
if title:
    dr.text((8, 5), title, fill=(240, 240, 240), font=big)
for r, pid in enumerate(ids):
    y = top + r * (th + cap)
    for c, v in enumerate(views):
        p = os.path.join(world, pid, "shots", v + ".png")
        x = c * tw
        dr.text((x + 4, y + 2), "%s  %s" % (pid, v), fill=(230, 230, 230), font=font)
        if os.path.exists(p):
            sheet.paste(Image.open(p).convert("RGB").resize((tw, th), Image.LANCZOS), (x, y + cap))
        else:
            dr.text((x + tw // 2 - 30, y + cap + th // 2), "missing", fill=(200, 80, 80), font=font)
os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
sheet.save(out, quality=86)
print("wrote", out, sheet.size)
