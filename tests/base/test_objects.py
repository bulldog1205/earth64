#!/usr/bin/env python3
"""The blob's objects on the test map: a blue coin is worth 5, the 1-up gives a life, the red coins
make their star appear at its marker, the water box is water, both car paints are drawn.
usage: test_objects.py ROM [OUTDIR]"""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e64lib as E
from e64lib import H, T

rom = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(E.OUT, "tests", "objects")
os.makedirs(out, exist_ok=True)
res = E.Result("objects")


def m(h, off, kind):
    return getattr(h, kind)(h.syms["gMarioStates"] + off)


def count_objects(h, bhv_name):
    """active objects running a behavior (walks gObjectPool)"""
    pool, size = h.syms["gObjectPool"], 0x260
    seg = h.syms[bhv_name]                       # (a segment 0x13 address: objects hold the RAM one)
    bhv = ((h.u32(h.syms["sSegmentTable"] + 4 * (seg >> 24)) + (seg & 0xFFFFFF)) | 0x80000000) & 0xFFFFFFFF
    n = 0
    for i in range(240):
        o = pool + i * size
        if h.u16(o + 0x74) & 1 and h.u32(o + 0x20C) == bhv:
            n += 1
    return n


def script(h):
    yield from E.boot_to_map(h, None, res)
    # both cars: a look at them from behind the spawn
    E.set_pos(h, -900, 0, 3400)
    yield 40
    h.press(0, (0, -40))
    yield 6
    h.release()
    yield 40
    h.screenshot(os.path.join(out, "1_cars.png"))

    coins = m(h, 0xA8, "s16")
    E.set_pos(h, -600, 0, 600)                  # the blue coin
    yield 20
    res.check("blue coin is worth 5", m(h, 0xA8, "s16") == coins + 5, "%d -> %d" % (coins, m(h, 0xA8, "s16")))

    lives = m(h, 0xAD, "u8")
    E.set_pos(h, 600, 0, -600)                  # the 1-up
    yield 40
    res.check("1-up gives a life", m(h, 0xAD, "u8") == lives + 1, "%d -> %d" % (lives, m(h, 0xAD, "u8")))

    E.set_pos(h, -7500, 0, -7500)               # the pool (water up to y 120)
    yield 30
    res.check("the water box is water", m(h, 0x76, "s16") == 120, "water level %d" % m(h, 0x76, "s16"))
    h.screenshot(os.path.join(out, "3_pool.png"))

    stars0 = (count_objects(h, "bhvStar") + count_objects(h, "bhvStarSpawnCoordinates"))
    E.set_pos(h, 2000, 0, 500)                  # the two red coins
    yield 20
    E.set_pos(h, 2400, 0, 500)
    yield 240
    h.screenshot(os.path.join(out, "2_red_star.png"))
    res.check("the red coins' star appears", (count_objects(h, "bhvStar") + count_objects(h, "bhvStarSpawnCoordinates")) == stars0 + 1,
              "stars %d -> %d" % (stars0, (count_objects(h, "bhvStar") + count_objects(h, "bhvStarSpawnCoordinates"))))


E.run(rom, script, save_dir=os.path.join(out, "save"))
print("RESULT", "PASS" if res.ok() else "FAIL")
sys.exit(0 if res.ok() else 1)
