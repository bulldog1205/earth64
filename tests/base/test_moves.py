#!/usr/bin/env python3
"""Mario on the test map: walks, long jumps, wall kicks off a building and stands on its roof.
usage: test_moves.py ROM [OUTDIR]   (the ROM from make_test_blob.py)"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e64lib as E
from e64lib import H, T

rom = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(E.OUT, "tests", "moves")
os.makedirs(out, exist_ok=True)
res = E.Result("moves")

ACT_LONG_JUMP, ACT_AIR_HIT_WALL, ACT_WALL_KICK_AIR = 0x03000888, 0x000008A7, 0x03000886


def script(h):
    yield from E.boot_to_map(h, None, res)
    # walk: 2 s straight ahead (-z), on the ground the whole way
    x0, y0, z0 = E.pos(h)
    miny = 1e9
    h.press(0, (0, 80))
    for _ in range(60):
        yield 2
        miny = min(miny, E.pos(h)[1])
    h.release()
    yield 20
    x1, y1, z1 = E.pos(h)
    res.check("walks", math.hypot(x1 - x0, z1 - z0) > 1000, "%.0f units" % math.hypot(x1 - x0, z1 - z0))
    res.check("stays on the ground walking", miny > -2 and abs(y1) < 2, "min y %.1f" % miny)
    h.screenshot(os.path.join(out, "1_walked.png"))

    # long jump: run, then Z + A
    h.press(0, (0, 80))
    yield 40
    h.press(H.Z, (0, 80))
    yield 2
    h.press(H.Z | H.A, (0, 80))
    seen = False
    start = E.pos(h)
    for _ in range(40):
        yield 2
        if E.action(h) == ACT_LONG_JUMP:
            seen = True
            if not hasattr(h, "_lj"):
                h._lj = 1
                h.screenshot(os.path.join(out, "2_long_jump.png"))
    h.release()
    yield 40
    end = E.pos(h)
    res.check("long jump", seen, "distance %.0f" % math.hypot(end[0] - start[0], end[2] - start[2]))
    res.check("lands on the ground", abs(end[1]) < 2, "y %.1f" % end[1])

    # wall kick off building A's east wall (x = -1400, z -1400..-600): run west at it from x = -200
    E.set_pos(h, -200, 0, -1000)
    yield 4
    for attempt in range(3):
        E.set_pos(h, -200, 0, -1000)
        yield 10
        hit = kicked = False
        jumped = False
        for f in range(200):
            x, y, z = E.pos(h)
            act = E.action(h)
            if not jumped and x < -1050:
                h.press(H.A, E.stick_to(h, -3000, -1000))
                jumped = True
            elif act == ACT_AIR_HIT_WALL and not kicked:
                hit = True
                h.press(0, (0, 0))
                yield 1
                h.press(H.A, (0, 0))
                kicked = True
            elif not jumped:
                h.press(0, E.stick_to(h, -3000, -1000))
            if E.action(h) == ACT_WALL_KICK_AIR:
                kicked = True
                h.screenshot(os.path.join(out, "3_wall_kick.png"))
                break
            yield 1
        h.release()
        yield 40
        if E.action(h) == ACT_WALL_KICK_AIR or kicked and hit:
            break
    res.check("hits the building's wall", hit)
    res.check("wall kick", kicked and hit)
    x, y, z = E.pos(h)
    res.check("not inside the building", not (-2400 < x < -1400 and -1400 < z < -600 and y < 1200), "%.0f %.0f %.0f" % (x, y, z))

    # the roof: put Mario above building C (h 600), he lands on it and walks to its edge
    E.set_pos(h, 0, 900, -4700)
    yield 60
    x, y, z = E.pos(h)
    res.check("lands on a roof", abs(y - 600) < 2, "y %.1f" % y)
    h.screenshot(os.path.join(out, "4_roof.png"))
    # the ramp: walk up it onto the platform (x 3000..5000 rising to 600)
    E.set_pos(h, 2800, 0, -700)
    yield 10
    yield from E.walk_to(h, 5500, -700, frames=500, radius=80)
    yield 20
    x, y, z = E.pos(h)
    res.check("walks up the ramp onto the platform", abs(y - 600) < 3 and x > 5000, "%.0f %.0f %.0f" % (x, y, z))
    h.screenshot(os.path.join(out, "5_platform.png"))


E.run(rom, script, save_dir=os.path.join(out, "save"))
print("RESULT", "PASS" if res.ok() else "FAIL")
sys.exit(0 if res.ok() else 1)
