"""Boot a generated ROM into the map level and check the basics: blob loaded, Mario on the ground
at the spawn, chunks drawn, fps; screenshots from a few places.
   python3 tests/n64/emu/boot_look.py out/roms/<name>.z64 out/shots/<name>"""
import os
import sys
import json
from e64lib import *

ROM, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
HDR = blob_header(ROM)
result = {}


def script(h):
    yield from boot(h)
    st = e64_state(h)
    x, y, z = mario_pos(h)
    result["state"] = st
    result["mario"] = (x, y, z)
    result["spawn"] = HDR["spawn"]
    result["action"] = hex(action(h))
    result["floor"] = floor_height(h)
    yield from fps(h)
    result["fps_spawn"] = h._fps
    result["chunks"] = (e64_state(h)["chunksDrawn"], e64_state(h)["chunksCulled"])
    h.screenshot(os.path.join(OUT, "spawn.png"))
    # look around: four directions at the spawn
    for k, yaw in enumerate((0, 0x4000, 0x8000, 0xC000)):
        yield from teleport(h, *HDR["spawn"], yaw=yaw, settle=50)
        yield from fps(h, 60)
        result["fps_dir%d" % k] = h._fps
        result["chunks_dir%d" % k] = e64_state(h)["chunksDrawn"]
        h.screenshot(os.path.join(OUT, "dir%d.png" % k))
    h.stop()


h = Harness(ROM)
h.on_stall = dump_state
h.run(script)
print(json.dumps(result, indent=1))
