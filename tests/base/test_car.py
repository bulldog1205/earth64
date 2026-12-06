#!/usr/bin/env python3
"""The car: Mario walks to the red car's door, B gets him in, he drives ~10 s (up the ramp, into a
building), brakes, Z gets him out.
usage: test_car.py ROM [OUTDIR]   (the test map: red car at (600, 0, 1200) nose +z)"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e64lib as E
from e64lib import H, T

rom = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(E.OUT, "tests", "car")
os.makedirs(out, exist_ok=True)
res = E.Result("car")
CAR = (600, 0, 1200)


def car_yaw(h):
    return h.s16(h.syms["gE64Car"] + 0x24)


def steer_to(h, tx, tz):
    """stick x for the car to turn its nose at (tx, tz): + is right"""
    c = E.car_state(h)
    x, _, z = c["pos"]
    want = math.atan2(tx - x, tz - z)               # SM64 yaw: atan2s(dz, dx) -> angle from +z towards +x
    have = car_yaw(h) / 32768 * math.pi
    d = (want - have + math.pi) % (2 * math.pi) - math.pi
    # (the car turns left -- yaw up -- for a stick to the left)
    return int(max(-80, min(80, -d * 120)))


def drive(h, tx, tz, frames, stop=None, log=None, vmax=45, near=250):
    """towards (tx, tz) at up to vmax units a frame (the throttle feathered), steering at it"""
    for f in range(frames):
        c = E.car_state(h)
        h.press(H.A if c["fwd"] < vmax else 0, (steer_to(h, tx, tz), 0))
        yield 2
        c = E.car_state(h)
        if log is not None and f % 15 == 0:
            log.append((round(c["pos"][0]), round(c["pos"][1]), round(c["pos"][2]), round(c["fwd"], 1)))
        if stop and stop(c):
            break
        if math.hypot(tx - c["pos"][0], tz - c["pos"][2]) < near:
            break


def script(h):
    yield from E.boot_to_map(h, None, res)
    res.check("cars spawned", E.car_state(h)["count"] == 2, str(E.car_state(h)["count"]))
    # to the driver's door (+x side of the car, a little ahead of the middle)
    yield from E.walk_to(h, CAR[0] + 172, CAR[2] + 40, frames=300, radius=40, mag=40)
    yield 10
    h.screenshot(os.path.join(out, "1_door.png"))
    prompt = E.car_state(h)
    yield from T.tap(h, H.B, 3, 40)
    res.check("B at the door gets Mario in", E.action(h) == E.ACT_E64_DRIVE, "action %x" % E.action(h))
    yield 20
    h.screenshot(os.path.join(out, "2_in.png"))

    log = []
    # 1: round onto the line z = -700, east along it and straight up the ramp onto the platform
    yield from drive(h, 600, -700, 300, log=log)
    yield from drive(h, 2200, -700, 300, log=log)
    peak = -1
    for f in range(200):
        c = E.car_state(h)
        h.press(H.A if c["fwd"] < 50 else 0, (steer_to(h, 7000, -700), 0))
        yield 2
        c = E.car_state(h)
        peak = max(peak, c["pos"][1])
        if f % 10 == 0:
            log.append((round(c["pos"][0]), round(c["pos"][1]), round(c["pos"][2]), round(c["fwd"], 1)))
        if c["pos"][1] > 300 and not hasattr(h, "_ramp"):
            h._ramp = 1
            h.screenshot(os.path.join(out, "3_ramp.png"))
        if c["pos"][0] > 6800:
            break
    res.check("drives up the ramp (follows the slope)", peak > 550, "highest y %.0f" % peak)
    # 2: north, then west into building D's east wall (x 3800, z 1200..2200)
    yield from drive(h, 7000, 1700, 300, log=log)
    crashes0 = E.car_state(h)["crashes"]
    yield from drive(h, 3000, 1700, 300, stop=lambda c: c["crashes"] > crashes0, log=log, vmax=70, near=50)
    yield 10
    h.screenshot(os.path.join(out, "4_crash.png"))
    c = E.car_state(h)
    print("route", log, flush=True)
    res.check("crashes into a building", c["crashes"] > crashes0, "crashes %d" % c["crashes"])
    x, y, z = c["pos"]
    res.check("does not go through the building", not (3000 < x < 3800 and 1200 < z < 2200), "car %.0f %.0f %.0f" % (x, y, z))
    res.check("on the ground", c["grounded"] and abs(y) < 5, "y %.1f" % y)
    # the map's edge: put the car near x = +15000 facing +x, full throttle -- it stays on the map
    b = h.syms["gE64Car"]
    h.wf32(b + 4, 13800.0)
    h.wf32(b + 8, 0.0)
    h.wf32(b + 12, -3000.0)
    h.w16(b + 0x24, 0x4000)
    for k in (0x10, 0x14, 0x18):
        h.wf32(b + k, 0.0)
    maxx, miny = -1e9, 1e9
    for f in range(150):
        h.press(H.A)
        yield 2
        c = E.car_state(h)
        maxx, miny = max(maxx, c["pos"][0]), min(miny, c["pos"][1])
        if f == 100:
            h.screenshot(os.path.join(out, "4b_edge.png"))
    c = E.car_state(h)
    res.check("the car stays inside the map", maxx < 15000 and miny > -5 and c["grounded"],
              "max x %.0f, min y %.1f" % (maxx, miny))
    # brake, out with Z
    h.press(H.B)
    for _ in range(40):
        yield 2
        if abs(E.car_state(h)["fwd"]) < 3:
            break
    h.release()
    yield 4
    yield from T.tap(h, H.Z, 3, 4)
    for _ in range(60):
        yield 2
        if E.action(h) != E.ACT_E64_DRIVE and (E.action(h) & 0x800) == 0:
            break
    yield 30
    x, y, z = E.pos(h)
    res.check("Z gets Mario out", E.action(h) != E.ACT_E64_DRIVE and abs(y) < 2, "action %x at %.0f %.0f %.0f" % (E.action(h), x, y, z))
    h.screenshot(os.path.join(out, "5_out.png"))
    res.check("the HUD prompt/speed was shown", E.car_state(h)["count"] >= 0 and h.s32(h.syms["gE64Car"] + 0x80) > 0)


E.run(rom, script, save_dir=os.path.join(out, "save"))
print("RESULT", "PASS" if res.ok() else "FAIL")
sys.exit(0 if res.ok() else 1)
