"""Screenshots for judging the look: boots the ROM, puts Mario at each view of a views JSON
(tests/n64/look_views.mjs) facing its yaw, lets the camera settle, saves <out>/<name>.png and the fps.
   python3 tests/n64/emu/look_shots.py out/roms/<name>.z64 out/look/<name> [views.json]"""
import os
import sys
import json
import math
from e64lib import *

ROM, OUT = sys.argv[1], sys.argv[2]
VIEWS = json.load(open(sys.argv[3] if len(sys.argv) > 3 else ROM[:-4] + ".views.json"))
os.makedirs(OUT, exist_ok=True)
res = {}
C_UP = 0x0800


def script(h):
    yield from boot(h)
    def walk_in(v):
        fx, fz = math.sin(v["yaw"] / 65536 * 2 * math.pi), math.cos(v["yaw"] / 65536 * 2 * math.pi)
        yield from teleport(h, v["x"] - fx * 500, v["y"] + 30, v["z"] - fz * 500, yaw=v["yaw"], settle=15)
        # walk forward to the spot: the camera swings in behind him
        for _ in range(45):
            h.press(0, stick_towards(h, v["x"] + fx * 3000, v["z"] + fz * 3000, mag=60))
            yield 1
        h.release()
        yield 25

    for v in VIEWS:
        yield from walk_in(v)
        yield from fps(h, 30)
        res[v["name"]] = dict(fps=round(h._fps, 1), chunks=e64_state(h)["chunksDrawn"])
        h.screenshot(os.path.join(OUT, v["name"] + ".png"))
    # then the C-up views, tilted up: the facades from the pavement
    for v in VIEWS:
        if not (v["name"].startswith("street") or v["name"].startswith("facade")):
            continue
        yield from walk_in(v)
        yield from tap(h, C_UP, 3, 30)
        for _ in range(22):
            h.press(0, (0, -80))
            yield 1
        h.release()
        yield 10
        h.screenshot(os.path.join(OUT, v["name"] + "_up.png"))
        yield from tap(h, C_UP, 3, 20)
    h.stop()


h = Harness(ROM)
h.on_stall = dump_state
h.run(script)
print(json.dumps(res))
