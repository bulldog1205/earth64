"""Test helpers for the Earth 64 base ROM, on the m64 harness (mupen64plus in-process).

Environment:
  E64_HARNESS  the harness folder (harness.py, testlib.py); default tests/harness
  M64_ELF      the base ROM's ELF (symbols); default out/base/sm64/build/us/sm64.us.elf
"""
import math
import os
import struct
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, "out")
sys.path.insert(0, os.environ.get("E64_HARNESS", os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "harness")))
os.environ.setdefault("M64_ELF", os.path.join(OUT, "base", "sm64", "build", "us", "sm64.us.elf"))
os.environ.setdefault("M64_WORK", os.path.join(OUT, "m64work"))
os.environ.setdefault("SDL_VIDEODRIVER", "offscreen")

import harness as H  # noqa: E402
import testlib as T  # noqa: E402

LEVEL_BOB = 9
# ACT_E64_DRIVE (e64.h): 0x178 | RIDING_SHELL | INVULNERABLE | ATTACKING | PAUSE_EXIT | WATER_OR_TEXT
ACT_E64_DRIVE = 0x178 | 0x10000 | 0x20000 | 0x800000 | 0x8000000 | 0x20000000


class Result:
    def __init__(self, name):
        self.name, self.checks = name, []

    def check(self, what, ok, detail=""):
        self.checks.append((what, bool(ok), detail))
        print("%s %s %s" % ("PASS" if ok else "FAIL", what, detail), flush=True)
        return ok

    def ok(self):
        return all(c[1] for c in self.checks)


def pos(h):
    b = h.syms["gMarioStates"] + T.Mario.POS
    return (h.f32(b), h.f32(b + 4), h.f32(b + 8))


def set_pos(h, x, y, z):
    b = h.syms["gMarioStates"] + T.Mario.POS
    h.wf32(b, x)
    h.wf32(b + 4, y)
    h.wf32(b + 8, z)


def action(h):
    return T.action(h)


def floor_height(h):
    return h.f32(h.syms["gMarioStates"] + 0x70)   # struct MarioState floorHeight


def level(h):
    return h.s16("gCurrLevelNum")


def play_mode(h):
    return h.s16("sCurrPlayMode")   # (an s16: read as one byte it was always 0)


def in_level(h):
    return level(h) == LEVEL_BOB and play_mode(h) == 0 and action(h) != 0


def ready(h):
    """in the map, Mario standing (stationary action group; testlib's mario_ready wants a moving one)"""
    return in_level(h) and (action(h) & 0x1C0) == 0


def wait(h, cond, frames):
    for _ in range(frames):
        yield 1
        if cond():
            return


LEVEL_INTRO = 1        # the splash's level number (the logo)
LOGO_OUT = 84          # e64_logo.c: the frame its zoom-out starts


def boot_to_map(h, shots=None, res=None):
    """Power on -> the EARTH 64 logo -> the map, with no input at all (the base picks save file A itself)."""
    seen_logo = 0
    for i in range(1500):
        yield 1
        if level(h) == LEVEL_INTRO and h.s16("sLogoFrame") > 0:
            seen_logo = max(seen_logo, h.s16("sLogoFrame"))
            if shots and h.s16("sLogoFrame") == 50:
                h.screenshot(os.path.join(shots, "boot_1_logo.png"))
        if ready(h):
            break
    yield 30
    if res is not None:
        res.check("the logo showed first", seen_logo >= LOGO_OUT, "logo frames %d" % seen_logo)
        res.check("boots into the map level by itself", in_level(h), "level %d file %d" % (level(h), h.s16("gCurrSaveFileNum")))
        res.check("save file A", h.s16("gCurrSaveFileNum") == 1, str(h.s16("gCurrSaveFileNum")))


def stick_to(h, tx, tz, mag=80):
    return T.stick_towards(h, tx, tz, mag)


def walk_to(h, tx, tz, frames=600, radius=60, mag=80, buttons=0):
    for _ in range(frames):
        x, y, z = pos(h)
        if math.hypot(tx - x, tz - z) < radius:
            break
        h.press(buttons, stick_to(h, tx, tz, mag))
        yield 2
    h.release()


def e64_state(h):
    b = h.syms["gE64"]
    return dict(loaded=h.s32(b + 4), poolFreeBefore=h.u32(b + 8), poolFreeAfter=h.u32(b + 12),
                chunksDrawn=h.s32(b + 16), chunksCulled=h.s32(b + 20), cars=h.s32(b + 24),
                cacheSize=h.u32(b + 28), cacheUsed=h.u32(b + 32), pagesResident=h.s32(b + 36), chunksMissing=h.s32(b + 40),
                pageLoads=h.s32(b + 44), bytesLoaded=h.u32(b + 48), pagesLoading=h.s32(b + 52), pagesDoomed=h.s32(b + 56),
                maxMissing=h.s32(b + 60), chunksMissingNear=h.s32(b + 64))


def car_state(h):
    b = h.syms["gE64Car"]
    return dict(obj=h.u32(b), pos=(h.f32(b + 4), h.f32(b + 8), h.f32(b + 12)), fwd=h.f32(b + 0x1C),
                crashes=h.s32(b + 0x6C), grounded=h.s32(b + 0x60), count=h.s32(b + 0xA4))


def run(rom, script, save_dir=None, watchdog=30):
    h = H.Harness(rom, save_dir=save_dir)
    h.watchdog = watchdog
    h.on_stall = lambda hh: T.dump_state(hh)
    h.run(script)
    return h
