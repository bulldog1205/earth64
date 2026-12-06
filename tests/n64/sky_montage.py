#!/usr/bin/env python3
"""Lays out tests/n64/sky_sheet.mjs output (OUT_DIR/*.png + skies.json) as one captioned sheet.
   python3 tests/n64/sky_montage.py OUT_DIR SHEET.jpg [--title TEXT]"""
import json
import os
import sys
from PIL import Image, ImageDraw, ImageFont

d, out = sys.argv[1], sys.argv[2]
title = sys.argv[sys.argv.index("--title") + 1] if "--title" in sys.argv else None
info = json.load(open(os.path.join(d, "skies.json")))
ims = [Image.open(os.path.join(d, i["place"] + ".png")).convert("RGB") for i in info]
w, h = ims[0].size
cap, top = 22, (34 if title else 0)
sheet = Image.new("RGB", (w, top + (h + cap) * len(ims)), (22, 22, 26))
dr = ImageDraw.Draw(sheet)
font = big = None
for f in ("/usr/share/fonts/TTF/DejaVuSans.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", "/usr/share/fonts/noto/NotoSans-Regular.ttf"):
    if os.path.exists(f):
        font, big = ImageFont.truetype(f, 15), ImageFont.truetype(f, 22)
        break
if font is None:
    font = big = ImageFont.load_default()
if title:
    dr.text((8, 4), title, fill=(240, 240, 240), font=big)
for k, (im, i) in enumerate(zip(ims, info)):
    y = top + k * (h + cap)
    dr.text((6, y + 3), "%s  -  %s, sun %d / %d deg up, %d ms, fog %s, %s" % (i["place"], i["biome"], i["sun"][0], i["sun"][1], i["ms"], tuple(i["fog"]), i["source"]), fill=(235, 235, 235), font=font)
    sheet.paste(im, (0, y + cap))
sheet.save(out, quality=88)
print("wrote", out, sheet.size)
