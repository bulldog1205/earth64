#!/usr/bin/env python3
"""Frame rate in mupen64plus (HLE RSP; the class of Project64 / simple64 / RetroArch users) at the same views as
ares_fps.py: the spawn looking four ways, then ground probes (out/roms/<name>.probes.json).

Two numbers per view:
  game  -- game frames per 60 VIs (gGlobalTimer / gNumVblanks): the emulated N64's own frame rate (30 = keeps up)
  host  -- VIs the emulator runs per real second, unthrottled (>= 60: this PC plays it at full speed)
plus the streaming state (chunks drawn / missing, pages in the cache).

usage: mupen_fps.py ROM [VIEWS [PROBES_JSON]]    (symbols: <rom>.elf next to the ROM)
  M64_GFX: the video plugin (default Glide64mk2; tests/n64/emu/fps_all.sh also runs GLideN64)
Prints one JSON line at the end: { rom, plugin, mean, min, hostMin, views: [...] }.
"""
import json
import os
import sys
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e64lib as E  # noqa: E402
from harness import Harness  # noqa: E402

rom = sys.argv[1]
nviews = int(sys.argv[2]) if len(sys.argv) > 2 else 8
probes = json.load(open(sys.argv[3] if len(sys.argv) > 3 else rom[:-4] + ".probes.json"))
plugin = os.path.basename(os.environ.get("M64_GFX", "glide64mk2")).replace("mupen64plus-video-", "").replace(".so", "")
views = []


def script(h):
    yield from E.boot(h)
    sx, sy, sz = probes["spawn"]
    spots = [(sx, sy, sz, yaw) for yaw in (0, 0x4000, 0x8000, 0xC000)]
    for gp in probes["ground"][: max(0, nviews - 4)]:
        spots.append((gp["x"], gp["y"], gp["z"], (len(spots) * 0x3000) & 0xFFFF))
    for k, (x, y, z, yaw) in enumerate(spots[:nviews]):
        yield from E.teleport(h, x, y + 2, z, yaw, settle=90)
        t0, v0, w0 = h.u32("gGlobalTimer"), h.u32("gNumVblanks"), time.time()
        missing = 0
        for _ in range(12):
            yield 15
            missing = max(missing, E.e64_state(h)["chunksMissing"])
        t1, v1, w1 = h.u32("gGlobalTimer"), h.u32("gNumVblanks"), time.time()
        st = E.e64_state(h)
        game = 60.0 * (t1 - t0) / max(1, v1 - v0)
        host = (v1 - v0) / max(1e-6, w1 - w0)
        views.append(dict(view=k, pos=[round(x), round(y), round(z)], yaw=yaw, fps=round(game, 1), host=round(host, 1),
                          chunks=st["chunksDrawn"], missing=missing, pages=st["pagesResident"], cacheUsed=st["cacheUsed"]))
        print("view %d game %.1f fps, host %.0f VI/s, chunks %d missing %d pages %d" % (k, game, host, st["chunksDrawn"], missing, st["pagesResident"]), flush=True)
        if os.environ.get("E64_SHOTS"):
            h.screenshot(os.path.join(os.environ["E64_SHOTS"], "mupen_%s_%d.png" % (plugin, k)))
    h.stop()


h = Harness(rom)
h.watchdog = 60
h.on_stall = lambda hh: E.dump_state(hh)
h.run(script)
fps = [v["fps"] for v in views]
print(json.dumps(dict(rom=os.path.basename(rom), plugin=plugin, mean=round(sum(fps) / max(1, len(fps)), 1), min=min(fps) if fps else 0,
                      hostMin=min(v["host"] for v in views) if views else 0, views=views)))
