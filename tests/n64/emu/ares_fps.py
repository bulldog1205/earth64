#!/usr/bin/env python3
"""Frame rate in ares (cycle-accurate CPU + RSP; the RDP's fill time is not modelled) at several views
of a generated ROM: the spawn looking four ways, then ground probes (out/roms/<name>.probes.json).
Boots like tests/base/ares_boot.py (no input: the logo, then straight into the map).

usage: ares_fps.py ROM [VIEWS [PROBES_JSON]]   (symbols: <rom>.elf next to the ROM; VIEWS default 8)
  E64_ARES_TOOLS: folder with ares_run.py + aresgdb.py (default tests/harness)
"""
import json
import os
import struct
import subprocess
import sys
import time

sys.path.insert(0, os.environ.get("E64_ARES_TOOLS", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "harness")))
import ares_run  # noqa: E402
import aresgdb  # noqa: E402

rom = sys.argv[1]
nviews = int(sys.argv[2]) if len(sys.argv) > 2 else 8
port = int(os.environ.get("E64_ARES_PORT", "9187"))
nm = os.environ.get("MIPS_NM", "mips64-elf-nm")
syms = {}
for line in subprocess.run([nm, rom[:-4] + ".elf"], capture_output=True, text=True).stdout.splitlines():
    p = line.split()
    if len(p) == 3:
        syms.setdefault(p[2], int(p[0], 16) & 0xFFFFFFFF)
probes = json.load(open(sys.argv[3] if len(sys.argv) > 3 else rom[:-4] + ".probes.json"))  # (another ROM's probes: the same views)


def poke(writes):
    g = aresgdb.Gdb(port)
    g.pause()
    for a, data in writes:
        g.write(a, data)
    g.detach()


def counters():
    g = aresgdb.Gdb(port)
    g.pause()
    v, t = g.u32(syms["gNumVblanks"]), g.u32(syms["gGlobalTimer"])
    drawn = struct.unpack(">i", g.read(syms["gE64"] + 16, 4))[0]
    g.detach()
    return v, t, drawn


def place(x, y, z, yaw):
    ms = syms["gMarioStates"]
    poke([(ms + 0x3C, struct.pack(">fff", x, y, z)), (ms + 0x48, struct.pack(">fff", 0, 0, 0)), (ms + 0x54, struct.pack(">f", 0)),
          (ms + 0x2E, struct.pack(">h", ((yaw + 0x8000) & 0xFFFF) - 0x8000))])


m = ares_run.Ares(rom, port=port)
views = []
try:
    # (the base boots through its logo straight into the map: no input needed)
    for _ in range(120):
        time.sleep(0.5)
        g = aresgdb.Gdb(port)
        g.pause()
        level = struct.unpack(">h", g.read(syms["gCurrLevelNum"], 2))[0]
        act = g.u32(syms["gMarioStates"] + 0x0C)
        g.detach()
        if level == 9 and act:
            break
    time.sleep(4)
    sx, sy, sz = probes["spawn"]
    spots = [(sx, sy, sz, yaw) for yaw in (0, 0x4000, 0x8000, 0xC000)]
    for gp in probes["ground"][: max(0, nviews - 4)]:
        spots.append((gp["x"], gp["y"], gp["z"], (len(spots) * 0x3000) & 0xFFFF))
    for k, (x, y, z, yaw) in enumerate(spots[:nviews]):
        place(x, y + 2, z, yaw)
        time.sleep(2.5)
        v0, t0, _ = counters()
        time.sleep(4)
        v1, t1, drawn = counters()
        fps = (t1 - t0) * 60.0 / max(1, v1 - v0)
        m.shot(os.path.join(os.path.dirname(rom), "ares_%s_%d.png" % (os.path.basename(rom)[:-4], k)))
        views.append(dict(view=k, pos=[round(x), round(y), round(z)], yaw=yaw, fps=round(fps, 1), chunks=drawn))
        print("view %d fps %.1f chunks %d" % (k, fps, drawn), flush=True)
finally:
    m.close()
fps = [v["fps"] for v in views]
print(json.dumps(dict(rom=os.path.basename(rom), mean=round(sum(fps) / max(1, len(fps)), 1), min=min(fps) if fps else 0, views=views)))
