#!/usr/bin/env python3
"""Boots the ROM through the EARTH 64 logo into the map (no input); Mario must land at the spawn.
usage: test_boot.py ROM [OUTDIR]"""
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e64lib as E

rom = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(E.OUT, "tests", "boot")
os.makedirs(out, exist_ok=True)
res = E.Result("boot")
spawn = tuple(float(v) for v in os.environ.get("E64_SPAWN", "0,0,1500").split(","))


def script(h):
    yield from E.boot_to_map(h, out, res)
    yield 90
    x, y, z = E.pos(h)
    st = E.e64_state(h)
    print("mario", (round(x), round(y), round(z)), "action %x" % E.action(h), "e64", st, flush=True)
    print("surfaces: pool %d static %d nodes %d" % (h.s32("sSurfacePoolSize"), h.s32("gNumStaticSurfaces"),
                                                   h.s32("gNumStaticSurfaceNodes")), flush=True)
    res.check("blob loaded from the ROM", st["loaded"] == int(os.environ.get("E64_EXPECT_LOADED", "1")), str(st["loaded"]))
    res.check("Mario landed at the spawn", abs(x - spawn[0]) < 150 and abs(z - spawn[2]) < 150 and abs(y - spawn[1]) < 5,
              "%.0f %.0f %.0f" % (x, y, z))
    res.check("Mario stands (idle)", (E.action(h) & 0x1C0) == 0, "%x" % E.action(h))
    h.screenshot(os.path.join(out, "boot_3_spawn.png"))
    # look around: chunks drawn
    res.check("chunks drawn", st["chunksDrawn"] > 0, "%d drawn %d culled" % (st["chunksDrawn"], st["chunksCulled"]))


E.run(rom, script, save_dir=os.path.join(out, "save"))
print("RESULT", "PASS" if res.ok() else "FAIL")
sys.exit(0 if res.ok() else 1)
