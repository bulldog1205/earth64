#!/usr/bin/env python3
"""The extended bounds: Mario walks from the middle to x = +14000 and x = -14000 (z too) on the
ground without falling through, and stops at the map's edge (no floor past +-15000).
usage: test_bounds.py ROM [OUTDIR]"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e64lib as E

rom = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(E.OUT, "tests", "bounds")
os.makedirs(out, exist_ok=True)
res = E.Result("bounds")


def leg(h, tx, tz, name, frames=2400):
    miny, maxy = 1e9, -1e9
    for _ in range(frames):
        x, y, z = E.pos(h)
        miny, maxy = min(miny, y), max(maxy, y)
        if math.hypot(tx - x, tz - z) < 100:
            break
        h.press(0, E.stick_to(h, tx, tz))
        yield 2
    h.release()
    yield 20
    x, y, z = E.pos(h)
    res.check("walks to %s" % name, math.hypot(tx - x, tz - z) < 150, "at %.0f %.0f %.0f" % (x, y, z))
    res.check("on the ground all the way to %s" % name, miny > -2 and maxy < 60 and abs(y) < 2,
              "y %.1f..%.1f" % (miny, maxy))
    h.screenshot(os.path.join(out, "%s.png" % name.replace(" ", "_").replace("=", "")))


def script(h):
    yield from E.boot_to_map(h, None, res)
    yield from leg(h, 14000, 1500, "x=+14000")
    # past the edge: Mario stops where the ground ends
    h.press(0, E.stick_to(h, 20000, 1500))
    for _ in range(200):
        yield 2
    h.release()
    yield 30
    x, y, z = E.pos(h)
    res.check("stops at the map's edge", 14800 < x < 15100 and abs(y) < 2, "x %.0f y %.1f" % (x, y))
    yield from leg(h, -14000, 1500, "x=-14000", 4000)
    yield from leg(h, -12500, 14000, "z=+14000", 2400)
    E.set_pos(h, 0, 0, -11000)
    yield 20
    yield from leg(h, 0, -14000, "z=-14000", 800)
    st = E.e64_state(h)
    print("e64", st, flush=True)


E.run(rom, script, save_dir=os.path.join(out, "save"), watchdog=60)
print("RESULT", "PASS" if res.ok() else "FAIL")
sys.exit(0 if res.ok() else 1)
