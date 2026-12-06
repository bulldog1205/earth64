#!/usr/bin/env python3
"""Close-up shots of the level's trees and plants (web/js/n64/vegetation.js), to judge them by eye in the emulator:
does each species read as itself at Mario scale, are the crowns fluffy (not blobby or boxy), trunks visible, no
floating, no seams, and does the far impostor match the near tree. The trees come from generate.mjs --trees-json
(the world suite's gen step writes out/world/<id>/trees.json).
   python3 tests/world/tree_shots.py ROM TREES_JSON OUT [--n 12] [--far]
Writes OUT/tree_<k>.png and OUT/trees_sheet.jpg (each shot labelled with the species); --far adds a shot of each
from ~45 m (impostor range)."""
import os
import sys
import json
import math

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "n64", "emu"))
_gl = os.path.expanduser("~/.local/src/n64plugins/GLideN64/build/plugin/Release/mupen64plus-video-GLideN64.so")
if os.path.exists(_gl):
    os.environ.setdefault("M64_GFX", _gl)
from e64lib import *  # noqa: E402,F403

ROM, DATA, OUT = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
N = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 12
FAR = "--far" in sys.argv
os.makedirs(OUT, exist_ok=True)
U = float(DATA.get("U", 100.0))
trees = DATA.get("trees", [])

# one of each species first (the biggest of it), then more of the common ones, far apart
by = {}
for t in trees:
    by.setdefault(t["kind"], []).append(t)
pick = []
for kind, ts in sorted(by.items(), key=lambda kv: -len(kv[1])):
    ts.sort(key=lambda t: -t["hU"])
    pick.append(ts[0])
for kind, ts in sorted(by.items(), key=lambda kv: -len(kv[1])):
    for t in ts[1:]:
        if len(pick) >= N:
            break
        if all(math.dist((t["x"], t["z"]), (p["x"], p["z"])) > 25 for p in pick):
            pick.append(t)
pick = pick[:N]
# hedges and climbers: one of each kind, then a second
seenx = {}
for e in DATA.get("extras", []):
    if seenx.get(e["kind"], 0) < 2:
        seenx[e["kind"]] = seenx.get(e["kind"], 0) + 1
        pick.append(e)


def cam_for(t, far=False):
    x, z, g, h = t["x"] * U, t["z"] * U, t["g"], t["hU"]
    d = (4.2 * U if t["kind"] in ("ivy", "bougainvillea") else max(6.5 * U, h * 1.5)) * (3.2 if far else 1.0)
    # from the south-west-ish, a little up (Mario's camera height)
    a = math.radians(t.get("view", 200 + (sum(map(ord, t["kind"])) % 60)) + 18)
    pos = [x + math.cos(a) * d, g + 2.0 * U + h * 0.12, z + math.sin(a) * d]
    return pos, [x, g + h * 0.45, z], g


def script(h):
    yield from boot(h)
    k = 0
    for t in pick:
        for far in ([False, True] if FAR else [False]):
            pos, focus, g = cam_for(t, far)
            yield from teleport(h, pos[0], pos[1] + 40, pos[2], settle=20)
            d = h.syms["gE64DebugCam"]
            h.w32(d, 1 | 2 | 4)
            for i in range(3):
                h.wf32(d + 4 + 4 * i, float(pos[i]))
                h.wf32(d + 0x10 + 4 * i, float(focus[i]))
            h.wf32(d + 0x1C, 0.0)
            h.w32(d + 0x20, 0)
            yield 45
            h.screenshot(os.path.join(OUT, "tree_%02d%s.png" % (k, "f" if far else "")))
        k += 1
    h.w32(h.syms["gE64DebugCam"], 0)
    yield 5
    h.stop()


h = Harness(ROM)
h.watchdog = 60
h.on_stall = dump_state
h.run(script)

from PIL import Image, ImageDraw  # noqa: E402
tiles = []
for k, t in enumerate(pick):
    for suf in (["", "f"] if FAR else [""]):
        p = os.path.join(OUT, "tree_%02d%s.png" % (k, suf))
        if os.path.exists(p):
            im = Image.open(p).convert("RGB").resize((320, 240))
            ImageDraw.Draw(im).text((4, 4), "%d %s%s" % (k, t["kind"], " (far)" if suf else ""), fill=(255, 255, 0))
            tiles.append(im)
if tiles:
    cols = 4
    sheet = Image.new("RGB", (cols * 320, ((len(tiles) + cols - 1) // cols) * 240), (40, 40, 40))
    for i, tl in enumerate(tiles):
        sheet.paste(tl, ((i % cols) * 320, (i // cols) * 240))
    sheet.save(os.path.join(OUT, "trees_sheet.jpg"), quality=88)
print(json.dumps({"shots": len(tiles), "kinds": [t["kind"] for t in pick]}))
