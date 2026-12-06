"""Shared playtest helpers built on the harness."""
import os
import math
from harness import *

LEVELS = dict(BBH=4, CCM=5, CASTLE=6, HMC=7, SSL=8, BOB=9, SL=10, WDW=11, JRB=12, THI=13,
              TTC=14, RR=15, GROUNDS=16, BITDW=17, VCUTM=18, BITFS=19, SA=20, BITS=21, LLL=22,
              DDD=23, WF=24, COURTYARD=26, PSS=27, COTMC=28, TOTWC=29, BOWSER_1=30, WMOTR=31,
              BOWSER_2=33, BOWSER_3=34, TTM=36, NEW=1)


def tap(h, keys, hold=4, after=4):
    h.press(keys); yield hold
    h.release(); yield after


def boot_to_level(h, level, keep_debug=False, act=None):
    """Boot straight into `level` through the debug level select (save file 4)."""
    lvl = LEVELS.get(level, level)
    yield 60
    if os.environ.get("M64_REONUCAM_OFF") and "gReonucamOff" in h.syms:
        h.w32("gReonucamOff", 1)          # (the old free-roaming camera, to compare)
    h.w8("gDebugLevelSelect", 1)
    yield 150
    yield from tap(h, START, 2, 40)   # title -> level select
    for _ in range(10):
        h.w16("gCurrLevelNum", lvl)
        yield 2
    yield from tap(h, START, 2, 4)
    for _ in range(900):
        yield 1
        if act is not None:
            h.w16("gCurrActNum", act)
        if h.s16("gCurrLevelNum") == lvl and h.u8("sCurrPlayMode") == 0 and mario_ready(h):
            break
    if not keep_debug:
        h.w8("gDebugLevelSelect", 0)
    yield 20


def mario_ready(h):
    act = h.u32(h.syms["gMarioStates"] + Mario.ACTION)
    return act != 0 and (act & 0x1C0) in (0x040, 0x0C0 & 0x1C0) and act in (0x0C400201, 0x0C000227, 0x04000440, 0x0C400202, 0x04000471)


def mario(h, off, kind="f32"):
    return getattr(h, kind)(h.syms["gMarioStates"] + off)


def action(h):
    return h.u32(h.syms["gMarioStates"] + Mario.ACTION)


def health(h):
    return h.s16(h.syms["gMarioStates"] + Mario.HEALTH)


def cam_forward(h):
    b = h.syms["gLakituState"]
    fx, fz = h.f32(b + 0) - h.f32(b + 0x0C), h.f32(b + 8) - h.f32(b + 0x14)
    n = math.hypot(fx, fz) or 1
    return fx / n, fz / n


STICK_SIGN = 1


def camera_yaw(h):
    """The yaw SM64 turns stick input by (m->area->camera->yaw), or None before a level runs."""
    cam = h.u32("gCamera")
    if not cam or (cam >> 24) != 0x80:
        return None
    return h.s16(cam + 2)


def stick_towards(h, tx, tz, mag=80):
    """Stick vector that walks Mario toward (tx, tz): the inverse of SM64's
    intendedYaw = atan2s(-stickY, stickX) + camera->yaw."""
    x, y, z = mario_pos(h)
    dx, dz = tx - x, tz - z
    cyaw = camera_yaw(h)
    if cyaw is None:
        n = math.hypot(dx, dz) or 1
        dx, dz = dx / n, dz / n
        fx, fz = cam_forward(h)
        rx, rz = -fz * STICK_SIGN, fx * STICK_SIGN
        return (int((dx * rx + dz * rz) * mag), int((dx * fx + dz * fz) * mag))
    want = math.atan2(dx, dz)
    rel = want - cyaw / 65536.0 * 2 * math.pi
    return (int(math.sin(rel) * mag), int(-math.cos(rel) * mag))


def walk_to(h, tx, tz, max_frames=600, radius=60, keys=0):
    for _ in range(max_frames):
        x, y, z = mario_pos(h)
        if math.hypot(tx - x, tz - z) < radius:
            break
        h.press(keys, stick_towards(h, tx, tz))
        yield 1
    h.release()


OBJ_SIZE = 0x260
N_OBJS = 240


def seg_to_virt(h, addr):
    seg = (addr >> 24) & 0xFF
    if seg == 0x80 or seg == 0:
        return addr
    base = h.u32(h.syms["sSegmentTable"] + seg * 4)
    return (base + (addr & 0xFFFFFF)) | 0x80000000


def bhv_names(h):
    if not hasattr(h, "_bhv_rev"):
        h._bhv_rev = {}
    rev = {}
    for name, a in h.syms.items():
        if name.startswith("bhv") and (a >> 24) == 0x13:
            rev[seg_to_virt(h, a)] = name
    return rev


def objects(h, name=None):
    rev = bhv_names(h)
    base = h.syms["gObjectPool"]
    out = []
    for i in range(N_OBJS):
        o = base + i * OBJ_SIZE
        if not (h.s16(o + 0x74) & 1):
            continue
        bname = rev.get(h.u32(o + 0x20C), "?")
        if name and bname != name:
            continue
        out.append(dict(addr=o, bhv=bname, pos=(h.f32(o + 0xA0), h.f32(o + 0xA4), h.f32(o + 0xA8)),
                        params=h.u32(o + 0x188), action=h.u32(o + 0x14C)))
    return out


def dump_state(h):
    print("STATE level", h.s16("gCurrLevelNum"), "area", h.s16("gCurrAreaIndex"), "playmode", h.u8("sCurrPlayMode"),
          "mario action %08x" % action(h), "pos", [round(v) for v in mario_pos(h)])


def cpu_regs(h):
    import ctypes as C
    h.core.DebugGetCPUDataPtr.restype = C.c_void_p
    pc_p = h.core.DebugGetCPUDataPtr(1)
    regs_p = h.core.DebugGetCPUDataPtr(2)
    out = {}
    if pc_p:
        out["pc"] = C.c_uint32.from_address(pc_p).value
    if regs_p:
        regs = (C.c_int64 * 32).from_address(regs_p)
        out["ra"] = regs[31] & 0xFFFFFFFF
        out["regs"] = [r & 0xFFFFFFFF for r in regs]
    return out


def sym_for(h, addr):
    best = None
    for n, a in h.syms.items():
        if (a >> 24) == 0x80 and a <= addr and (best is None or a > best[1]):
            best = (n, a)
    return "%s+0x%x" % (best[0], addr - best[1]) if best else hex(addr)


def dump_state(h):
    print("STATE level", h.s16("gCurrLevelNum"), "area", h.s16("gCurrAreaIndex"), "playmode", h.u8("sCurrPlayMode"),
          "mario action %08x" % action(h), "pos", [round(v) for v in mario_pos(h)])
    r = cpu_regs(h)
    if "pc" in r:
        print("PC", hex(r["pc"]), sym_for(h, r["pc"]), "RA", hex(r["ra"]), sym_for(h, r["ra"]))
    print("pool free", hex(h.u32("sPoolFreeSpace")), "surfpool", hex(h.u32("sSurfacePool")), "allocated", h.u32("gSurfacesAllocated"), "poolsize", h.s16("sSurfacePoolSize"))
    for t in ("gGameLoopThread", "gSoundThread"):
        if t in h.syms:
            dump_thread(h, t)


def dump_thread(h, name="gGameLoopThread"):
    t = h.syms[name]
    ctx = t + 0x20
    pc = h.u32(ctx + 252); cause = h.u32(ctx + 256); bad = h.u32(ctx + 260)
    ra = h.u32(ctx + 28 * 8 + 4); sp = h.u32(ctx + 26 * 8 + 4)
    a0 = h.u32(ctx + 3 * 8 + 4); v0 = h.u32(ctx + 1 * 8 + 4)
    print("%s state=%d pc=%s ra=%s cause=%08x badvaddr=%08x a0=%08x v0=%08x sp=%08x" % (
        name, h.u16(t + 0x10), sym_for(h, pc), sym_for(h, ra), cause, bad, a0, v0, sp))
    # walk a bit of stack for return addresses into code
    hits = []
    for off in range(0, 0x200, 4):
        v = h.u32(sp + off)
        if 0x80246000 <= v < 0x80340000:
            hits.append(sym_for(h, v))
    print("  stack code ptrs:", hits[:14])


def set_yaw(h, yaw_units):
    h.w16(h.syms["gMarioStates"] + Mario.FACE_YAW, int(yaw_units) & 0xFFFF)     # faceAngle[1] (it wrote the roll)


def settle(h, frames=20):
    b = h.syms["gMarioStates"]
    for i in range(3):
        h.wf32(b + Mario.VEL + 4 * i, 0.0)
    h.wf32(b + Mario.FORWARD_VEL, 0.0)
    for _ in range(frames):
        h.w16(b + Mario.HEALTH, 0x880)
        yield 1


def try_hop(h, start, target, edge=180, flip_state=None, hold_a=12, max_air=90, double=False, label=""):
    """Walk from `start` toward `target`, jump near the edge, report where Mario lands."""
    sx, sy, sz = start
    tx, ty, tz = target
    set_mario_pos(h, sx, sy + 30, sz)
    yaw = math.atan2(tx - sx, tz - sz) / (2 * math.pi) * 65536
    set_yaw(h, yaw)
    if flip_state is not None:
        h.w8("gRemixFlipState", flip_state)
    yield from settle(h, 25)
    if flip_state is not None:
        h.w8("gRemixFlipState", flip_state)
    # run toward the target until close to the start platform's edge
    for i in range(80):
        x, y, z = mario_pos(h)
        if math.hypot(x - sx, z - sz) >= edge:
            break
        h.press(0, stick_towards(h, tx, tz))
        yield 1
    h.press(A, stick_towards(h, tx, tz))
    peak = -1e9
    for i in range(max_air):
        yield 1
        x, y, z = mario_pos(h)
        peak = max(peak, y)
        h.press(A if i < hold_a else 0, stick_towards(h, tx, tz))
        if double and i == 18:
            h.press(0, stick_towards(h, tx, tz))
        act = action(h)
        if i > 4 and not (act & 0x800) and act != 0x00001300:  # landed (not ACT_FLAG_AIR)
            break
        if y < ty - 900:
            break
    h.release()
    yield 2
    x, y, z = mario_pos(h)
    ok = abs(y - ty) < 60 and math.hypot(x - tx, z - tz) < 400
    print("%-22s %s landed (%5d,%5d,%5d) target (%5d,%5d,%5d) peak %5d" % (
        label, "OK  " if ok else "FAIL", x, y, z, tx, ty, tz, peak))
    return ok


def debug_cam(h, pos, focus):
    """Pin the camera (requires the gRemixDebugCam hook in camera.c)."""
    for i in range(3):
        h.wf32(h.syms["gRemixDebugCamPos"] + 4 * i, pos[i])
        h.wf32(h.syms["gRemixDebugCamFocus"] + 4 * i, focus[i])
    h.w32("gRemixDebugCam", 1)


def hide_hud(h):
    h.w16(h.syms["gHudDisplay"] + 0xA, 0) if "gHudDisplay" in h.syms else None     # (flags: 0xC was the timer)


def hop_chain(h, plan, label="climb", jump_at=None, tries=3, start=None):
    """Hops up a climbkit plan the way a player does: from wherever Mario stands, run at the next deck, jump near
    the edge, steer to its middle; no teleports. A missed hop is tried again from where he ended up (a deck lower
    or the ground). Returns (reached, misses): reached = how many steps he stood on in order."""
    reached, misses, i = 0, 0, 0
    while i < len(plan):
        kind, (bx0, bz0, bx1, bz1), top = plan[i]
        tx, tz = (bx0 + bx1) / 2, (bz0 + bz1) / 2
        if kind == "landing":
            # (the turn: aim for the landing's part in line with the lane he comes from)
            px, _, pz = mario_pos(h)
            tx = min(max(px, bx0 + 110), bx1 - 110)
        x, y, z = mario_pos(h)
        if y >= top - 30 and bx0 - 20 <= x <= bx1 + 20 and bz0 - 20 <= z <= bz1 + 20:
            reached, i = i + 1, i + 1                    # (already on it)
            continue
        gap = 150.0
        if i > 0:
            (px0, pz0, px1, pz1) = plan[i - 1][1]
            gx = max(bx0 - px1, px0 - bx1, 0)
            gz = max(bz0 - pz1, pz0 - bz1, 0)
            gap = math.hypot(gx, gz)
        if i > 0 and gap < 130 and jump_at is None:
            # a short gap: walk to the edge of the deck he is on, stop, face the next one and jump from a stand,
            # pushing forward in the air (a standing jump rises 220 and carries ~185 at the top of a full step)
            ex = min(max(tx, px0 + 30), px1 - 30)
            ez = min(max(tz, pz0 + 30), pz1 - 30)
            for _ in range(90):
                x, y, z = mario_pos(h)
                if math.hypot(ex - x, ez - z) < 25:
                    break
                h.press(0, stick_towards(h, ex, ez, mag=30))
                yield 1
            h.release()
            for _ in range(10):
                yield 1
            x, y, z = mario_pos(h)
            set_yaw(h, math.atan2(tx - x, tz - z) / (2 * math.pi) * 65536)
            yield 1
            h.press(A)
            yield 1
            for k in range(60):
                yield 1
                x, y, z = mario_pos(h)
                if os.environ.get("M64_TRACE_HOP"):
                    print("     hop%d k%d pos (%d %d %d) act %08x camyaw %s tgt (%d %d)" % (
                        i, k, x, y, z, action(h), camera_yaw(h), tx, tz), flush=True)
                over = bx0 + 30 < x < bx1 - 30 and bz0 + 30 < z < bz1 - 30 and y > top + 5
                h.press(A if k < 12 else 0, stick_towards(h, 2 * x - tx, 2 * z - tz, mag=50) if over
                        else stick_towards(h, tx, tz, mag=80))
                if k > 4 and not (action(h) & 0x800):
                    break
        else:
            # a wider gap: a careful running jump -- run (not flat out) to the edge, jump, steer for the next deck's
            # middle and brake once over it
            need = jump_at if jump_at is not None else (gap + (90 if i > 0 and plan[i - 1][0] == "tank" else 45)
                                                         if i > 0 else 110)
            for _ in range(90):
                x, y, z = mario_pos(h)
                ex = max(bx0, min(x, bx1)) - x
                ez = max(bz0, min(z, bz1)) - z
                if math.hypot(ex, ez) < need:
                    break
                h.press(0, stick_towards(h, tx, tz, mag=48))
                yield 1
            h.press(A, stick_towards(h, tx, tz, mag=60))
            for k in range(70):
                yield 1
                x, y, z = mario_pos(h)
                if os.environ.get("M64_TRACE_HOP"):
                    print("     hop%d K%d pos (%d %d %d) act %08x camyaw %s tgt (%d %d) face %d intended %d want %d" % (
                        i, k, x, y, z, action(h), camera_yaw(h), tx, tz, h.s16(h.syms["gMarioStates"] + Mario.FACE_YAW),
                        h.s16(h.syms["gMarioStates"] + 0x24), math.atan2(tx - x, tz - z) / (2 * math.pi) * 65536), flush=True)
                over = bx0 + 30 < x < bx1 - 30 and bz0 + 40 < z < bz1 - 40 and y > top + 5
                if over:
                    h.press(A if k < 10 else 0, stick_towards(h, 2 * x - tx, 2 * z - tz, mag=64))   # (brake)
                else:
                    h.press(A if k < 10 else 0, stick_towards(h, tx, tz, mag=60))
                if k > 4 and not (action(h) & 0x800):
                    break
        if action(h) == 0x0800034B:                       # caught the edge: climb up like a player
            for _ in range(40):
                h.press(0, stick_towards(h, tx, tz, mag=70))
                yield 1
                if action(h) != 0x0800034B and not (action(h) & 0x800) and action(h) != 0x0000054C:
                    break
        h.release()
        for _ in range(14):
            yield 1
        x, y, z = mario_pos(h)
        if abs(y - top) < 40:
            reached, i = i + 1, i + 1
        else:
            misses += 1
            print("   %s: missed step %d (%s top %d) -> at (%d %d %d) act %08x dialog %d mode %d" % (label, i, kind, top, x, y, z, action(h), h.s16("gDialogID"), h.s16("sCurrPlayMode")), flush=True)
            if misses > tries * 3:
                break
            # (fallen to a lower step: carry on from the step he is on)
            for j in range(i - 1, -1, -1):
                if abs(y - plan[j][2]) < 40:
                    i = j + 1
                    break
            else:
                i = 0
                if start is not None:
                    # (fallen to the ground: back to the climb's foot first, like a player -- a run at the first
                    # deck from wherever he landed may face a wall; 2026-10-07, with Reonucam's fixed camera the
                    # bot's rounding changed and one hop clipped a billboard)
                    for _ in range(240):
                        px, _, pz = mario_pos(h)
                        if math.hypot(start[0] - px, start[1] - pz) < 40:
                            break
                        h.press(0, stick_towards(h, start[0], start[1]))
                        yield 1
                    h.release()
                    for _ in range(10):
                        yield 1
    return reached, misses


def city_star_saved(h, course_index, slot):
    """A city star's bit in the save file (course_index: 0 Tokyo, 1 Paris, 2 New York). Since 2026-10-02 the old
    bonus stars are city stars too (bonus.c: Drift King Tokyo 3, maid cafe Tokyo 5, yacht Paris 4, Moulin Paris 5,
    arena New York 4, MALL-WART New York 5)."""
    f = h.s16("gCurrSaveFileNum") - 1
    return (h.u8(h.syms["gSaveBuffer"] + f * 2 * 0x38 + 0x0C + course_index) >> slot) & 1


def red_coins_left(h):
    return len(objects(h, "bhvRedCoin"))


def collect_red_coins_and_star(h, course_index, slot=2, settle_frames=30):
    """RED COINS ALL OVER <city> (2026-10-02): Mario put by each of the city's red coins in turn (the routes to them
    are the route tests'), then by the star that appears; returns (coins collected, star saved)."""
    before = red_coins_left(h)
    for _ in range(12):
        reds = objects(h, "bhvRedCoin")
        if not reds:
            break
        x, y, z = reds[0]["pos"]
        set_mario_pos(h, x, y - 60, z)
        for _ in range(settle_frames):
            yield 1
    got = before - red_coins_left(h)
    for _ in range(240):                                 # the star's little cutscene
        yield 1
    def mine(o):                                          # (the red coin star: its index, not another star's)
        return o.get("bhv") in ("bhvStar", "bhvStarSpawnCoordinates", "bhvSpawnedStar") and (o["params"] >> 24) == slot
    for _ in range(60):
        if any(mine(o) for o in objects(h)):
            break
        yield 5
    found = None
    for o in objects(h):
        if mine(o):
            found = o
            sx, sy, sz = o["pos"]
            set_mario_pos(h, sx, sy - 40, sz)
            break
    print("   red coin star: %s" % ("%s at %s" % (found["bhv"], [round(v) for v in found["pos"]]) if found
                                     else "none of " + str(sorted({o["bhv"] for o in objects(h)})[:40])), flush=True)
    for i in range(300):
        h.press(A if i % 10 < 2 else 0)
        yield 1
        if city_star_saved(h, course_index, slot):
            break
    calm = 0
    for i in range(600):                                 # (through the dance and the save prompt, back to play)
        yield 1
        busy = h.s16("gDialogID") != -1 or (action(h) & 0x1C0) == 0x100      # (ACT_GROUP_CUTSCENE)
        calm = 0 if busy else calm + 1
        h.press(A if busy and i % 10 < 2 else 0)
        if calm > 30:
            break
    h.release()
    return got, bool(city_star_saved(h, course_index, slot))


def red_coin_taken_here(h, radius=260, wait=20, jump_too=True):
    """At a red coin's place (2026-10-02: where a dropped star was): walk/jump the last bit and report whether no red
    coin is left within `radius` of Mario. Yields."""
    for _ in range(wait):
        yield 1
    x, y, z = mario_pos(h)
    near = [r for r in objects(h, "bhvRedCoin") if math.hypot(r["pos"][0] - x, r["pos"][2] - z) < radius]
    if near and jump_too:
        h.press(A)
        for _ in range(30):
            yield 1
        h.release()
        for _ in range(20):
            yield 1
        x, y, z = mario_pos(h)
        near = [r for r in objects(h, "bhvRedCoin") if math.hypot(r["pos"][0] - x, r["pos"][2] - z) < radius]
    return not near


# ---------------------------------------------------------------------------- poles (moved from test_newyork_routes.py
# 2026-10-02: Tokyo's construction site climbs a riser pipe and the mast's ladder too)
ON_POLE = 0x00100000
ACT_TOP_OF_POLE = 0x00100345


def face_yaw(h):
    return h.s16(h.syms["gMarioStates"] + 0x2E) & 0xFFFF          # faceAngle[1]


def climb_pole(h, px, pz, from_x, from_z, tx, tz, frames=900, swing_to=None):
    """Walk from (from_x, from_z) into the pole, climb to the top, jump and steer to (tx, tz).
    Returns (grabbed, y at the top)."""
    dx, dz = from_x - px, from_z - pz
    dl = math.hypot(dx, dz) or 1
    set_mario_pos(h, px + dx / dl * 420, mario_pos(h)[1] + 20, pz + dz / dl * 420)
    yield from settle(h, 10)
    jumped = False
    for i in range(90):
        d = math.hypot(mario_pos(h)[0] - px, mario_pos(h)[2] - pz)
        press = A if (d < 200 and i < 60) else 0
        h.press(press, stick_towards(h, px, pz, mag=45))
        yield 1
        if i % 6 == 0:
            print("     pole approach f%d pos %s d %.0f act %08x" % (i, [round(v) for v in mario_pos(h)], d, action(h)))
        if action(h) & ON_POLE:
            break
    h.release()
    yield 10
    grabbed = bool(action(h) & ON_POLE)
    if swing_to is not None and grabbed:
        # swing round the pole until Mario faces `swing_to` (the handstand jump goes the other way)
        for i in range(240):
            d = (swing_to - face_yaw(h)) & 0xFFFF
            if d < 0x600 or d > 0x10000 - 0x600:
                break
            h.press(0, (70, 0))
            yield 1
            if i % 20 == 0:
                print("     swing f%d yaw %04x act %08x pos %s" % (i, face_yaw(h), action(h), [round(v) for v in mario_pos(h)]))
        h.release()
        yield 10
    top = None
    last, still = None, 0
    for i in range(frames):
        cur = mario_pos(h)[1]
        still = still + 1 if last is not None and abs(cur - last) < 1 else 0
        last = cur
        # at the top of the pole: let go of the stick, then push up again for the handstand
        h.press(0, (0, 0) if 8 <= still < 14 else (0, 80))
        yield 1
        if i % 30 == 0 or (100 <= i <= 160 and i % 3 == 0):
            print("     climb f%d pos %s act %08x" % (i, [round(v) for v in mario_pos(h)], action(h)), flush=True)
        if action(h) in (0x00100344, 0x00100345):
            for _ in range(20):
                yield 1
            top = mario_pos(h)[1]
            break
    h.release()
    yield 12
    # on the handstand the stick turns Mario (faceAngle -= stickX * 16); face the target, then jump
    want = int(math.atan2(tx - px, tz - pz) / (2 * math.pi) * 65536) & 0xFFFF
    for i in range(120):
        d = (want - face_yaw(h)) & 0xFFFF
        if d < 0x500 or d > 0x10000 - 0x500:
            break
        h.press(0, (-40 if d < 0x8000 else 40, 0))
        yield 1
    h.release()
    yield 2
    h.press(A)
    yield 3
    for i in range(80):
        h.press(A if i < 10 else 0, stick_towards(h, tx, tz))
        yield 1
        if i > 8 and not (action(h) & 0x800):
            break
    h.release()
    yield 20
    return grabbed, top


def overlap_info(h):
    """hudkit.c's last two strings drawn on each other (gHkOverlapText / gHkOverlapBox), for a failing check."""
    def text(i):
        a = h.syms["gHkOverlapText"] + 16 * i
        b = bytes(h.u8(a + k) for k in range(16))
        return b.split(b"\0")[0].decode("latin-1")
    def box(i):
        a = h.syms["gHkOverlapBox"] + 16 * i
        return "(%d %d %d %d)" % tuple(h.f32(a + 4 * k) for k in range(4))
    return "'%s' %s on '%s' %s" % (text(1), box(1), text(0), box(0))
