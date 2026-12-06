#!/usr/bin/env python3
"""Labels a prop gallery (tools/propgallery.mjs writes <name>.png + <name>.labels.json) and saves it as a JPEG.
   python3 tools/propsheet.py out/look/props2/gallery_JP.png [out.jpg] [--title TEXT]"""
import json
import sys
from PIL import Image, ImageDraw

src = sys.argv[1]
dst = next((a for a in sys.argv[2:] if a.endswith(".jpg")), src[:-4] + ".jpg")
title = sys.argv[sys.argv.index("--title") + 1] if "--title" in sys.argv else ""
im = Image.open(src).convert("RGB")
d = ImageDraw.Draw(im)
for l in json.load(open(src[:-4] + ".labels.json")):
    d.rectangle([l["x"], l["y"], l["x"] + 7 * len(l["text"]) + 6, l["y"] + 13], fill=(0, 0, 0))
    d.text((l["x"] + 3, l["y"] + 1), l["text"], fill=(255, 255, 80))
if title:
    d.rectangle([0, im.height - 16, 8 * len(title) + 8, im.height], fill=(0, 0, 0))
    d.text((4, im.height - 15), title, fill=(255, 255, 255))
im.save(dst, quality=88)
print(dst, im.size)
