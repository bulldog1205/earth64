#!/usr/bin/env python3
"""Second-emulator check: boots a ROM in ares (headless, through its GDB server) with no input: the EARTH 64 logo
(shot zooming in, holding and zooming out) and then the map level by itself; checks that it runs with Mario standing at
the spawn. Screenshots of each step.

usage: ares_boot.py ROM SYMBOLS_TXT OUTDIR
  SYMBOLS_TXT: mips64-elf-nm output of the base ROM's ELF (out/base/symbols.txt)
  E64_ARES_TOOLS: a folder with ares_run.py and aresgdb.py (default tests/harness)
"""
import os
import struct
import sys
import time

sys.path.insert(0, os.environ.get("E64_ARES_TOOLS", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "harness")))
import ares_run  # noqa: E402
import aresgdb  # noqa: E402

rom, symfile, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
syms = {}
for line in open(symfile):
    p = line.split()
    if len(p) == 3:
        syms.setdefault(p[2], int(p[0], 16))

ok = True


def check(what, cond, detail=""):
    global ok
    ok = ok and bool(cond)
    print("%s %s %s" % ("PASS" if cond else "FAIL", what, detail), flush=True)


def poke(port, writes):
    g = aresgdb.Gdb(port)
    g.pause()
    for a, data in writes:
        g.write(a, data)
    g.detach()


m = ares_run.Ares(rom, port=9181)
try:
    # the logo: a shot at every poll while it plays (ares stands still while one is read, so they come a few game frames
    # apart: logo_fNNN.png by the logo's own frame counter), then the map comes by itself
    level, top, t0, shots = 0, 0, time.time(), []
    while time.time() - t0 < 90:
        time.sleep(0.03)
        g = aresgdb.Gdb(9181)
        g.pause()
        lf = struct.unpack(">h", g.read(syms["sLogoFrame"], 2))[0]
        level = struct.unpack(">h", g.read(syms["gCurrLevelNum"], 2))[0]
        act = g.u32(syms["gMarioStates"] + 0x0C)
        if 0 < lf <= 110 and level != 9 and lf not in shots:
            g.png(os.path.join(out, "logo_f%03d.png" % lf), 2)
            shots.append(lf)
        g.detach()
        top = max(top, lf)
        if level == 9 and act:
            break
    print("logo frames shot:", shots, flush=True)
    check("ares: the logo played", top >= 84, "logo frame %d" % top)
    time.sleep(3)
    g = aresgdb.Gdb(9181)
    g.pause()
    level = struct.unpack(">h", g.read(syms["gCurrLevelNum"], 2))[0]
    act = g.u32(syms["gMarioStates"] + 0x0C)
    x, y, z = struct.unpack(">fff", g.read(syms["gMarioStates"] + 0x3C, 12))
    loaded = struct.unpack(">i", g.read(syms["gE64"] + 4, 4))[0]
    drawn = struct.unpack(">i", g.read(syms["gE64"] + 16, 4))[0]
    g.detach()
    m.shot(os.path.join(out, "4_map.png"))
    # frame rate on the map (ares: cycle-accurate enough to tell): game frames per 60 VIs
    def counters():
        g = aresgdb.Gdb(9181)
        g.pause()
        v, t = g.u32(syms["gNumVblanks"]), g.u32(syms["gGlobalTimer"])
        g.detach()
        return v, t
    v0, t0 = counters()
    time.sleep(6)
    v1, t1 = counters()
    fps = (t1 - t0) * 60.0 / max(1, v1 - v0)
    print("frame rate: %.1f game frames/s (%d frames in %d VIs)" % (fps, t1 - t0, v1 - v0), flush=True)
    print("level", level, "action %x" % act, "mario", (round(x), round(y), round(z)), "blob", loaded, "chunks", drawn)
    check("ares: in the map level", level == 9 and act != 0)
    check("ares: blob loaded", loaded == 1)
    check("ares: Mario on the ground", abs(y - float(os.environ.get("E64_SPAWN_Y", "0"))) < 5, "y %.1f" % y)
    check("ares: chunks drawn", drawn > 0, str(drawn))
finally:
    m.close()
print("RESULT", "PASS" if ok else "FAIL")
sys.exit(0 if ok else 1)
