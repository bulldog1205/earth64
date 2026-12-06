#!/usr/bin/env python3
"""Close-up shots of the level's signs (signs.js), to check them by eye: real names in the right script, text never
mirrored, boards on their walls (not floating, not buried, not inside other buildings). The signs come from
generate.mjs --signs-json (the world suite's gen step writes out/world/<id>/signs.json).
   python3 tests/world/sign_shots.py ROM SIGNS_JSON OUT [--n 12]
Writes OUT/sign_<k>.png and OUT/signs_sheet.jpg (every shot, labelled with the sign's kind)."""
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

ROM, SIGNS, OUT = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
N = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 12
os.makedirs(OUT, exist_ok=True)
U = float(SIGNS.get("U", 100.0))  # units per metre

# a spread of signs: every kind, far apart from each other
placed = SIGNS.get("placed", [])
order = ["fascia", "blade", "plate", "poleplate", "stop", "number"]
pick = []
for kind in order:
    # signs a camera can see from in front (no building or street tree within 2.5 m) first
    cand = sorted([s for s in placed if s["kind"] == kind], key=lambda s: -min(s.get("view", 4), 2.5))
    want = {"fascia": 4, "blade": 3, "plate": 2, "poleplate": 2, "stop": 2, "number": 1}[kind]
    for s in cand:
        if len([p for p in pick if p["kind"] == kind]) >= want:
            break
        if all(math.dist(s["centre"], p["centre"]) > 1500 for p in pick):
            pick.append(s)
pick = pick[:N]


def cam_for(s):
    """The whole board in the frame (fov 45 degrees, 4:3, a 25 % margin), from its open side; closer when a building
    stands in front (signs.json `clear`, metres)."""
    c, n = s["centre"], s["nrm"]
    t = math.tan(math.radians(22.5))
    d = max(abs(s["h"]) / (2 * t) * 1.25, abs(s["w"]) / (2 * t * 4 / 3) * 1.25, 2.0 * U)
    if s["kind"] == "blade":
        d = max(d, 3.2 * U)
    else:
        d = min(d, max(1.2, s.get("clear", 4) - 0.2) * U)
    pos = [c[0] + n[0] * d, c[1] + 0.15 * U, c[2] + n[2] * d]
    return pos, c


def script(h):
    yield from boot(h)
    for k, s in enumerate(pick):
        pos, focus = cam_for(s)
        g = s["ground"]
        yield from teleport(h, pos[0], g + 60, pos[2], settle=20)
        d = h.syms["gE64DebugCam"]
        h.w32(d, 1 | 2 | 4)
        for i in range(3):
            h.wf32(d + 4 + 4 * i, float(pos[i]))
            h.wf32(d + 0x10 + 4 * i, float(focus[i]))
        h.wf32(d + 0x1C, 0.0)
        h.w32(d + 0x20, 0)
        yield 45
        h.screenshot(os.path.join(OUT, "sign_%02d.png" % k))
    h.w32(h.syms["gE64DebugCam"], 0)
    yield 5
    h.stop()


h = Harness(ROM)
h.watchdog = 60
h.on_stall = dump_state
h.run(script)

# the sheet
from PIL import Image, ImageDraw  # noqa: E402
tiles = []
for k, s in enumerate(pick):
    p = os.path.join(OUT, "sign_%02d.png" % k)
    if os.path.exists(p):
        im = Image.open(p).convert("RGB").resize((320, 240))
        ImageDraw.Draw(im).text((4, 4), "%d %s" % (k, s["kind"]), fill=(255, 255, 0))
        tiles.append(im)
if tiles:
    cols = 4
    sheet = Image.new("RGB", (cols * 320, ((len(tiles) + cols - 1) // cols) * 240), (40, 40, 40))
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 320, (i // cols) * 240))
    sheet.save(os.path.join(OUT, "signs_sheet.jpg"), quality=88)
print(json.dumps({"shots": len(tiles), "kinds": [s["kind"] for s in pick]}))
