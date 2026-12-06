#!/usr/bin/env python3
"""The play test's pictures for a headless run (play_test.py --shot-states): loads each saved emulator state in
mupen64plus + GLideN64 (the GPU) and saves what it draws a few frames later.
   python3 tests/world/state_shots.py ROM STATES_DIR OUT_DIR      (STATES_DIR/<name>.st -> OUT_DIR/<name>.png)"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "n64", "emu"))
_gl = os.path.expanduser("~/.local/src/n64plugins/GLideN64/build/plugin/Release/mupen64plus-video-GLideN64.so")
if os.path.exists(_gl):
    os.environ.setdefault("M64_GFX", _gl)
from e64lib import *  # noqa: E402,F403

ROM, STATES, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(OUT, exist_ok=True)
names = sorted(fn[:-3] for fn in os.listdir(STATES) if fn.endswith(".st"))


def script(h):
    yield 30
    for n in names:
        h.loadstate(os.path.abspath(os.path.join(STATES, n + ".st")))
        # (two game frames: the plugin has drawn the restored frame)
        yield 5
        h.screenshot(os.path.join(OUT, n + ".png"))
    h.stop()


h = Harness(ROM, save_dir=os.environ.get("E64_SAVE_DIR"))
h.watchdog = 60
h.on_stall = dump_state
h.run(script)
print("wrote %d pictures to %s" % (len(names), OUT))
