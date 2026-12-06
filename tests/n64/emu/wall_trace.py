"""Debug: run Mario at one wall probe and print his position / action per frame.
   python3 wall_trace.py ROM PROBES.json INDEX"""
import json
import sys
from e64lib import *

ROM, PJ, IDX = sys.argv[1], sys.argv[2], int(sys.argv[3])
k = json.load(open(PJ))["kick"][IDX]


def script(h):
    yield from boot(h)
    yield from teleport(h, k["x"], k["y"] + 5, k["z"], yaw=k["yaw"], settle=30)
    for f in range(60):
        h.press(0, stick_towards(h, k["wallX"], k["wallZ"]))
        yield 1
        x, y, z = mario_pos(h)
        act = h.u32(h.syms["gMarioStates"] + Mario.ACTION)
        print(f, round(x), round(y), round(z), hex(act))
    h.screenshot(os.path.join(tempfile.gettempdir(), "wall_trace.png"))
    h.stop()


h = Harness(ROM)
h.run(script)
