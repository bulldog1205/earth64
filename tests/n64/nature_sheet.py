#!/usr/bin/env python3
"""Comparison sheet for one place: the satellite crop next to in-game shots (mupen64plus, look_shots.py),
two rows of four (320 x 240 each).
   nature_sheet.py <scene dir> <shots dir> <out.png> [shot names...]"""
import os
import sys
from PIL import Image, ImageDraw

scene, shots, out = sys.argv[1], sys.argv[2], sys.argv[3]
names = sys.argv[4:] or ["spawn", "street0", "street1", "street2", "street3", "facade0", "roof0"]
W, H = 320, 240
tiles = [Image.open(os.path.join(scene, "ground.png")).convert("RGB").resize((H, H))]
for n in names:
    p = os.path.join(shots, n + ".png")
    if os.path.exists(p):
        tiles.append(Image.open(p).convert("RGB").resize((W, H)))
sheet = Image.new("RGB", (4 * W + 12, 2 * H + 22), (20, 20, 20))
for i, t in enumerate(tiles[:8]):
    sheet.paste(t, ((i % 4) * (W + 4), 18 + (i // 4) * (H + 4)))
ImageDraw.Draw(sheet).text((4, 3), os.path.basename(scene.rstrip("/")), fill=(255, 255, 255))
sheet.save(out)
