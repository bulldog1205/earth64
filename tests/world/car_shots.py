#!/usr/bin/env python3
"""Close-up shots of the level's cars, to judge them by eye and to catch see-through bodies: parked cars (cars.js, a
spread of body types and paints) and the drivable cars (the base's model), each from several angles around it --
front three-quarter, side, rear three-quarter, from above -- at Mario scale. The cars come from generate.mjs
--cars-json (the world suite's gen step writes out/world/<id>/cars.json).
   python3 tests/world/car_shots.py ROM CARS_JSON OUT [--n 6] [--drivable 2] [--angles fq,side,rq,top]
Writes OUT/car_<k>_<angle>.png, OUT/cars_sheet.jpg (labelled with the type and paint) and OUT/car_shots.json with a
see-through score per shot (tests/world/car_check.py)."""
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

ROM, CARS, OUT = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
N = int(arg("--n", 6))
ND = int(arg("--drivable", 2))
ANGLES = arg("--angles", "fq,side,rq,top").split(",")
os.makedirs(OUT, exist_ok=True)
U = float(CARS.get("U", 100.0))

# parked: one of each body type first, far apart, then more paints
parked = CARS.get("parked", [])
pick = []
for want_new_type in (True, False):
    for c in parked:
        if len(pick) >= N:
            break
        if c in pick or (want_new_type and any(p["type"] == c["type"] for p in pick)):
            continue
        if all(math.hypot(c["x"] - p["x"], c["z"] - p["z"]) > 6 * U for p in pick):
            pick.append(c)
for o in CARS.get("drivable", [])[:ND]:
    yaw = o["yaw"] / 65536.0 * 2 * math.pi
    pick.append(dict(x=o["x"], z=o["z"], g=o["y"], u=[math.sin(yaw), math.cos(yaw)], type="drivable", paint=str(o["param"] & 7), L=4.7, W=2.2, height=1.3, drivable=True))


def cam_for(c, angle):
    """(camera, focus) in units around the car: its forward u, the right r."""
    x, z, g = c["x"], c["z"], c["g"]
    fx, fz = c["u"]
    rx, rz = -fz, fx
    L = c["L"]
    # the drivable model is in game units (1 unit = 1 cm whatever the scale): its size in metres is units / 100
    s = 100.0 if c.get("drivable") else U
    d = max(3.2, L * 0.95) * s
    h = c.get("height", 1.5) * s
    focus = [x, g + h * 0.45, z]
    if angle == "fq":
        a = (fx * 0.75 + rx * 0.66, fz * 0.75 + rz * 0.66)
        return [x + a[0] * d, g + 1.5 * s, z + a[1] * d], focus
    if angle == "side":
        return [x - rx * d, g + 1.1 * s, z - rz * d], focus
    if angle == "rq":
        a = (-fx * 0.75 - rx * 0.66, -fz * 0.75 - rz * 0.66)
        return [x + a[0] * d, g + 1.7 * s, z + a[1] * d], focus
    if angle == "top":
        return [x + rx * 0.9 * s + fx * 1.2 * s, g + 5.2 * s, z + rz * 0.9 * s + fz * 1.2 * s], [x, g + h * 0.6, z]
    if angle == "far":  # (beyond the near LODs: the far models)
        return [x + fx * 22 * s - rx * 1.0 * s, g + 3 * s, z + fz * 22 * s - rz * 1.0 * s], focus
    if angle == "low":
        return [x + fx * d * 0.9, g + 0.45 * s, z + fz * d * 0.9], focus
    raise ValueError(angle)


shots = []


def script(h):
    yield from boot(h)
    for k, c in enumerate(pick):
        for ang in ANGLES:
            pos, focus = cam_for(c, ang)
            # Mario off to the side of the camera (hidden), so his car / page streaming is near
            yield from teleport(h, pos[0], c["g"] + 300, pos[2], settle=20)
            d = h.syms["gE64DebugCam"]
            h.w32(d, 1 | 2 | 4)
            for i in range(3):
                h.wf32(d + 4 + 4 * i, float(pos[i]))
                h.wf32(d + 0x10 + 4 * i, float(focus[i]))
            h.wf32(d + 0x1C, 0.0)
            h.w32(d + 0x20, 0)
            yield 40
            p = os.path.join(OUT, "car_%02d_%s.png" % (k, ang))
            h.screenshot(p)
            shots.append(dict(k=k, angle=ang, png=os.path.basename(p), type=c["type"], paint=c["paint"], drivable=bool(c.get("drivable")), cam=pos, focus=focus))
    h.w32(h.syms["gE64DebugCam"], 0)
    yield 5
    h.stop()


h = Harness(ROM)
h.watchdog = 90
h.on_stall = dump_state
h.run(script)
json.dump(dict(cars=pick, shots=shots), open(os.path.join(OUT, "car_shots.json"), "w"), indent=1)

from PIL import Image, ImageDraw  # noqa: E402
tiles = []
for s in shots:
    p = os.path.join(OUT, s["png"])
    if os.path.exists(p):
        im = Image.open(p).convert("RGB").resize((320, 240))
        ImageDraw.Draw(im).text((4, 4), "%d %s %s %s" % (s["k"], s["type"], s["paint"], s["angle"]), fill=(255, 255, 0))
        tiles.append(im)
if tiles:
    cols = len(ANGLES)
    sheet = Image.new("RGB", (cols * 320, ((len(tiles) + cols - 1) // cols) * 240), (40, 40, 40))
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 320, (i // cols) * 240))
    sheet.save(os.path.join(OUT, "cars_sheet.jpg"), quality=88)
print(json.dumps({"shots": len(tiles), "cars": [c["type"] for c in pick]}))
