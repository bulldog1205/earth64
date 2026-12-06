#!/usr/bin/env python3
"""The game flow on the map: death -> back at the spawn; the death plane; collecting the star ->
back on the map with the star saved (also in the EEPROM after a reboot); the pause menu's
EXIT COURSE (Z from the big map to the game's pause panel) -> back at the spawn.
usage: test_flow.py ROM [OUTDIR]   (the test map: star 1 at (0, 300, -3000))"""
import math
import os
import shutil
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e64lib as E
from e64lib import H, T

rom = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(E.OUT, "tests", "flow")
os.makedirs(out, exist_ok=True)
save = os.path.join(out, "save")
if "--reboot" not in sys.argv:
    shutil.rmtree(save, ignore_errors=True)
res = E.Result("flow")
SPAWN = (0, 0, 1500)
ACT_STAR_DANCE_EXIT, ACT_SPAWN_SPIN_AIRBORNE = 0x00001302, 0x00001924


def mario(h, off, kind):
    return getattr(h, kind)(h.syms["gMarioStates"] + off)


def wait_respawn(h, frames=600):
    """until the level has reloaded and Mario stands at the spawn again"""
    seen_leave = False
    for _ in range(frames):
        yield 2
        if E.play_mode(h) != 0 or E.action(h) in (ACT_SPAWN_SPIN_AIRBORNE,):
            seen_leave = True
        if seen_leave and E.in_level(h) and T.mario_ready(h):
            break
    yield 30


def at_spawn(h):
    x, y, z = E.pos(h)
    return math.hypot(x - SPAWN[0], z - SPAWN[2]) < 200 and abs(y - SPAWN[1]) < 5


def star_flags(h):
    return h.u8(h.syms["gSaveBuffer"] + 12)          # files[0][0].courseStars[COURSE_BOB - 1]


def script(h):
    yield from E.boot_to_map(h, None, res)
    lives = mario(h, 0xAD, "u8")

    # 1. death (health gone): the level reloads, Mario back at the spawn with full health
    E.set_pos(h, 3000, 0, 3000)
    yield 10
    h.w16(h.syms["gMarioStates"] + 0xAE, 0x00FF)
    yield from wait_respawn(h)
    res.check("death -> back at the spawn", at_spawn(h) and E.level(h) == E.LEVEL_BOB, "%s" % (E.pos(h),))
    res.check("full health after respawn", mario(h, 0xAE, "s16") >= 0x800, hex(mario(h, 0xAE, "s16")))
    res.check("a life lost", mario(h, 0xAD, "u8") == lives - 1, "%d -> %d" % (lives, mario(h, 0xAD, "u8")))
    h.screenshot(os.path.join(out, "1_respawn.png"))

    # 2. the death plane (header y -3000): fall below it
    E.set_pos(h, 3000, -3200, 3000)
    yield from wait_respawn(h)
    res.check("death plane -> back at the spawn", at_spawn(h), "%s" % (E.pos(h),))

    # 3. the star (index 0, at y 300 over (0, -3000)): jump into it
    E.set_pos(h, 0, 260, -3000)        # (just under it: he falls through it)
    danced = False
    for _ in range(300):
        yield 2
        if E.action(h) == ACT_STAR_DANCE_EXIT:
            if not danced:
                h.screenshot(os.path.join(out, "2_star.png"))
            danced = True
        if danced and E.play_mode(h) != 0:
            break
    res.check("collects the star (dance with exit)", danced)
    yield from wait_respawn(h)
    res.check("star -> back on the map at the spawn", at_spawn(h) and E.level(h) == E.LEVEL_BOB, "%s" % (E.pos(h),))
    res.check("the star is saved (save buffer)", star_flags(h) & 1, hex(star_flags(h)))
    res.check("star count 1", mario(h, 0xAA, "s16") == 1, str(mario(h, 0xAA, "s16")))
    h.screenshot(os.path.join(out, "3_after_star.png"))

    # 4. pause -> EXIT COURSE
    E.set_pos(h, 2000, 0, 3000)
    yield 20
    yield from T.tap(h, H.START, 3, 30)
    h.screenshot(os.path.join(out, "4_pause_map.png"))
    # (the pause opens on the big map, e64_map.c: Z shows the game's own pause panel)
    yield from T.tap(h, H.Z, 3, 20)
    h.screenshot(os.path.join(out, "4_pause.png"))
    h.press(0, (0, -80))      # down to EXIT COURSE
    yield 6
    h.release()
    yield 10
    yield from T.tap(h, H.A, 3, 10)
    yield from wait_respawn(h)
    res.check("pause EXIT COURSE -> back at the spawn", at_spawn(h) and E.level(h) == E.LEVEL_BOB, "%s" % (E.pos(h),))


if "--reboot" not in sys.argv:
    E.run(rom, script, save_dir=save)
    eep = [f for f in os.listdir(save) if f.endswith((".eep", ".sra", ".fla", ".mpk"))]
    print("save files:", eep, flush=True)
    # 5. a new power-on (a new emulator process): file A has the star
    import subprocess
    r = subprocess.run([sys.executable, __file__, rom, out, "--reboot"], capture_output=True, text=True)
    print("\n".join(l for l in r.stdout.splitlines() if l.startswith(("PASS", "FAIL"))), flush=True)
    res.check("reboot: file A still has the star", r.returncode == 0)
    print("RESULT", "PASS" if res.ok() else "FAIL")
    sys.exit(0 if res.ok() else 1)

res2 = E.Result("reboot")


def script2(h):
    yield from E.boot_to_map(h, None, res2)
    h.screenshot(os.path.join(out, "5_after_reboot.png"))
    res2.check("after a reboot file A still has the star", star_flags(h) & 1 and mario(h, 0xAA, "s16") == 1,
               "flags %x stars %d" % (star_flags(h), mario(h, 0xAA, "s16")))


E.run(rom, script2, save_dir=save)
sys.exit(0 if res2.ok() else 1)
