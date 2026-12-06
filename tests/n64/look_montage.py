#!/usr/bin/env python3
"""Side-by-side pictures for judging the look: per fixture, the v1 ares shot (before) next to the new one
(after) for the same probe views, and the top-down preview next to the satellite photo.
   python3 tests/n64/look_montage.py <after_tag> [out_dir]   (reads out/look/ground/before, out/look/ground/<tag>)"""
import os
import sys
from PIL import Image

tag = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "out/look/ground/best"
os.makedirs(out, exist_ok=True)
root = "out/look/ground"
for s in ["stephansplatz", "manhattan_midtown", "hallstatt", "hamburg_speicherstadt", "rome_tiles"]:
    d = os.path.join(root, tag, s)
    if not os.path.isdir(d):
        continue
    pairs = []
    for k in range(8):
        b = os.path.join(root, "before", "%s_%d.png" % (s, k))
        a = os.path.join(d, ("street_%d.png" % k) if k < 4 else ("probe_%d.png" % k))
        if os.path.exists(a):
            pairs.append((b if os.path.exists(b) else None, a))
    if pairs:
        W, H = 320, 240
        img = Image.new("RGB", (W * 2 + 8, (H + 8) * len(pairs)), (24, 24, 24))
        for i, (b, a) in enumerate(pairs):
            if b:
                img.paste(Image.open(b).convert("RGB").resize((W, H)), (0, i * (H + 8)))
            img.paste(Image.open(a).convert("RGB").resize((W, H)), (W + 8, i * (H + 8)))
        img.save(os.path.join(out, "%s_before_after.png" % s))
    # top-down: the composed level (preview) next to the satellite photo
    top = os.path.join(d, "top.png")
    photo = os.path.join("out/scenes", s, "ground.png")
    if os.path.exists(top) and os.path.exists(photo):
        t = Image.open(top).convert("RGB")
        p = Image.open(photo).convert("RGB")
        # the preview is square (level extent); fit the photo into the same frame
        S = 640
        t = t.resize((S, S))
        pw, ph = p.size
        sc = S * min(1.0, min(pw, ph) / max(pw, ph))
        p2 = p.resize((int(S * pw / max(pw, ph)), int(S * ph / max(pw, ph))))
        img = Image.new("RGB", (S * 2 + 8, S), (24, 24, 24))
        img.paste(p2, ((S - p2.size[0]) // 2, (S - p2.size[1]) // 2))
        img.paste(t, (S + 8, 0))
        img.save(os.path.join(out, "%s_photo_vs_top.png" % s))
    for f in ["street.png", "aerial.png", "overview.png"]:
        if os.path.exists(os.path.join(d, f)):
            Image.open(os.path.join(d, f)).save(os.path.join(out, "%s_preview_%s" % (s, f)))
print("wrote", out)
