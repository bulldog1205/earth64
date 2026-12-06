#!/usr/bin/env python3
"""The world suite's fixed shot set for one ROM (tests/world/cams.py) in mupen64plus (GLideN64 when built, else
M64_GFX / Glide64), the camera placed by the base's test camera gE64DebugCam (base/src/earth64/e64_car.c).
Writes <out>/<name>.png (+ hud.png: the game camera with the HUD and the radar) and <out>/shots.json (fps, chunks drawn / missing per shot).
   python3 tests/world/shots.py ROM OUT VIEWS_JSON"""
import os
import sys
import json

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "n64", "emu"))
sys.path.insert(0, HERE)
_gl = os.path.expanduser("~/.local/src/n64plugins/GLideN64/build/plugin/Release/mupen64plus-video-GLideN64.so")
if os.path.exists(_gl):
    os.environ.setdefault("M64_GFX", _gl)
from e64lib import *  # noqa: E402,F403
import cams  # noqa: E402

ROM, OUT, VIEWS = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
os.makedirs(OUT, exist_ok=True)
CAMS = cams.plan(VIEWS, blob_header(ROM)["extent"])
res = {}


def set_cam(h, c):
    d = h.syms["gE64DebugCam"]
    h.w32(d, c["on"])
    for i in range(3):
        h.wf32(d + 4 + 4 * i, float(c["pos"][i]))
        h.wf32(d + 0x10 + 4 * i, float(c["focus"][i]))
    h.wf32(d + 0x1C, 45.0)  # (the game's default fov, fixed: an idle Mario falls asleep and the game narrows the view)
    h.w32(d + 0x20, int(os.environ.get("E64_SKIP", "0"), 0))  # skipKinds (bit 31: no PVS), for A/B shots


def script(h):
    yield from boot(h)
    hud = h.s16(h.syms["gHudDisplay"] + 0x0A)   # (struct HudDisplay.flags: the test camera's bit 2 clears it)
    for c in CAMS:
        x, y, z, yaw = c["mario"]
        yield from teleport(h, x, y + 20, z, yaw=yaw, settle=20)
        set_cam(h, c)
        yield from fps(h, 90 if c["name"] == "overview" else 40)
        st = e64_state(h)
        res[c["name"]] = dict(fps=round(h._fps, 1), chunks=st["chunksDrawn"], missing=st["chunksMissing"])
        h.screenshot(os.path.join(OUT, c["name"] + ".png"))
    # one more: the game's own camera with the HUD and the radar (base e64_map.c), Mario at street0
    h.w32(h.syms["gE64DebugCam"], 0)
    x, y, z, yaw = CAMS[0]["mario"]
    yield from teleport(h, x, y + 20, z, yaw=yaw, settle=20)
    h.w16(h.syms["gHudDisplay"] + 0x0A, hud & 0xFFFF)
    yield 60
    res["hud"] = dict(radarFrames=h.s32(h.syms["gE64Map"]) if "gE64Map" in h.syms else None)
    h.screenshot(os.path.join(OUT, "hud.png"))
    yield 5
    h.stop()


h = Harness(ROM)
h.watchdog = 60
h.on_stall = dump_state
h.run(script)
res["plugin"] = os.path.basename(os.environ.get("M64_GFX", "glide64mk2")).replace("mupen64plus-video-", "").replace(".so", "")
json.dump(res, open(os.path.join(OUT, "shots.json"), "w"), indent=1)
print(json.dumps(res))
