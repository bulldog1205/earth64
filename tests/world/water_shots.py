#!/usr/bin/env python3
"""Close-ups of a level's water (rivers, canals, streams, lakes, their beds and banks), to judge them by eye: the
spots come from tests/world/water_spots.mjs (computed from the scene, so before / after comparisons of two generator
versions use the same views).
   python3 tests/world/water_shots.py ROM SPOTS_JSON OUT [--tag TEXT]
Writes OUT/water_<k>.png and OUT/water_sheet.jpg (every shot labelled with its kind) and OUT/water_big_<n>.jpg."""
import os
import sys
import json

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "n64", "emu"))
_gl = os.path.expanduser("~/.local/src/n64plugins/GLideN64/build/plugin/Release/mupen64plus-video-GLideN64.so")
if os.path.exists(_gl):
    os.environ.setdefault("M64_GFX", _gl)
from e64lib import *  # noqa: E402,F403

ROM, SP, OUT = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
TAG = sys.argv[sys.argv.index("--tag") + 1] if "--tag" in sys.argv else ""
os.makedirs(OUT, exist_ok=True)
spots = SP["spots"]


def script(h):
    yield from boot(h)
    for k, s in enumerate(spots):
        m = s.get("mario") or s["pos"]
        yield from teleport(h, m[0], m[1], m[2], settle=30)
        d = h.syms["gE64DebugCam"]
        h.w32(d, 1 | 4 | (0 if s.get("showMario") else 2))
        for i in range(3):
            h.wf32(d + 4 + 4 * i, float(s["pos"][i]))
            h.wf32(d + 0x10 + 4 * i, float(s["focus"][i]))
        h.wf32(d + 0x1C, 0.0)
        h.w32(d + 0x20, 0)
        yield 50
        h.screenshot(os.path.join(OUT, "water_%02d.png" % k))
    h.w32(h.syms["gE64DebugCam"], 0)
    yield 5
    h.stop()


h = Harness(ROM)
h.watchdog = 60
h.on_stall = dump_state
h.run(script)

from PIL import Image, ImageDraw  # noqa: E402
tiles, big = [], []
for k, s in enumerate(spots):
    p = os.path.join(OUT, "water_%02d.png" % k)
    if not os.path.exists(p):
        continue
    im = Image.open(p).convert("RGB")
    lab = "%s%d %s %s" % (TAG + " " if TAG else "", k, s["kind"], s.get("tag") or "")
    t = im.resize((320, 240))
    ImageDraw.Draw(t).text((4, 4), lab, fill=(255, 255, 0))
    tiles.append(t)
    b = im.resize((640, 480))
    ImageDraw.Draw(b).text((6, 6), lab, fill=(255, 255, 0))
    big.append(b)
if tiles:
    cols = 4
    sheet = Image.new("RGB", (cols * 320, ((len(tiles) + cols - 1) // cols) * 240), (40, 40, 40))
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 320, (i // cols) * 240))
    sheet.save(os.path.join(OUT, "water_sheet.jpg"), quality=88)
    for j in range(0, len(big), 4):
        sh = Image.new("RGB", (1280, 960), (40, 40, 40))
        for i, t in enumerate(big[j:j + 4]):
            sh.paste(t, ((i % 2) * 640, (i // 2) * 480))
        sh.save(os.path.join(OUT, "water_big_%d.jpg" % (j // 4)), quality=86)
print(json.dumps({"shots": len(tiles), "kinds": [s["kind"] for s in spots]}))
