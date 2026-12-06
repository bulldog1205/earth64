"""Gameplay checks on a generated ROM (mupen64plus harness):
  1. boot -> Mario stands at the spawn on the floor
  2. drop onto ground probes: he lands at the floor height the blob's collision says (never floats/sinks)
  3. drop onto roofs: he lands on the roof
  4. run into tall walls: he does not pass through; jump at the wall + A on contact: wall kick
  5. car: walk to it, B to get in, A to drive into a building: the car stays outside the building
  6. the star: Mario touches it -> star dance
  7. fps at a few views
  8. water: dropped into deep water he swims, never sinks through the bed, and climbs out at a bank / quay steps
   python3 tests/n64/emu/play_test.py out/roms/<name>.z64 out/shots/<name>  (probes: out/roms/<name>.probes.json)

The world suite splits it into parts that run side by side (tests/world/world.py; each part boots on its own):
   play_test.py ROM OUT --part main                 everything but the border runs        -> OUT/part_main.json
   play_test.py ROM OUT --part border --runs 40:80  border runs 40..79                    -> OUT/part_border_000040.json
   play_test.py ROM OUT --part border --runs 2/5    border runs i with i % 5 == 2         -> OUT/part_border_000002.json
   play_test.py ROM OUT --part swim                 only the water check (8)                -> OUT/part_swim.json
   play_test.py --merge OUT                         the parts -> OUT/result.json (the same as one whole run's)
 In a border part every run starts from the same state (saved once after the boot, the star parked), so a run's
 verdict never depends on the run before it or on how the runs are split.
   --shot-states: save emulator states where the screenshots would be (OUT/states/<shot>.st; for headless runs,
                  tests/world/state_shots.py turns them into the pictures)
 Env: E64_SAVE_DIR (the EEPROM directory; default the harness's shared one)."""
import os
import sys
import json
import math
import time
from e64lib import *

ARGS = sys.argv[1:]


def opt(name, default=None):
    if name in ARGS:
        i = ARGS.index(name)
        v = ARGS[i + 1] if i + 1 < len(ARGS) and not ARGS[i + 1].startswith("--") else True
        del ARGS[i:i + (2 if v is not True else 1)]
        return v
    return default


PART = opt("--part")
RUNS = opt("--runs")
MERGE = opt("--merge")
SHOT_STATES = opt("--shot-states")
ACT_WALL_KICK_AIR, ACT_AIR_HIT_WALL, ACT_SOFT_BONK = 0x03000886, 0x000008A7, 0x010208B6
STAR_DANCE = (0x00001302, 0x00001303, 0x00001307, 0x00001904)
ACT_GROUP_CUTSCENE = 0x100


def summarize(res):
    return dict(ground_ok="%d/%d" % (sum(g["ok"] for g in res["ground"]), len(res["ground"])),
                roofs_ok="%d/%d" % (sum(r["ok"] for r in res["roofs"]), len(res["roofs"])),
                walls_ok="%d/%d" % (sum(w["ok"] for w in res["walls"]), len(res["walls"])),
                border_ok="%d/%d" % (sum(b["ok"] for b in res.get("border", [])), len(res.get("border", []))),
                kicks="%d/%d" % (sum(k["kicked"] for k in res["kicks"]), len(res["kicks"])),
                swim_ok="%d/%d" % (sum(w["ok"] for w in res.get("swim", [])), len(res.get("swim", []))))


def merge(out):
    """part_*.json -> result.json: the main part's checks + every border part's runs in order"""
    res = None
    border, parked = [], 0
    for fn in sorted(os.listdir(out)):
        if not (fn.startswith("part_") and fn.endswith(".json")):
            continue
        r = json.load(open(os.path.join(out, fn)))
        if r["part"] == "main":
            res = {k: v for k, v in r.items() if k not in ("part", "border")}
            parked = max(parked, r.get("border_star_parked", 0))
        else:
            border += r["border"]
            parked = max(parked, r.get("border_star_parked", 0))
    if res is None:
        raise SystemExit("merge: no part_main.json in %s" % out)
    border.sort(key=lambda b: b["i"])
    res["border"] = border
    res["border_star_parked"] = parked
    res["summary"] = summarize(res)
    json.dump(res, open(os.path.join(out, "result.json"), "w"), indent=1)
    return res


if MERGE:
    r = merge(MERGE)
    print(json.dumps(r["summary"]))
    sys.exit(0)

ROM, OUT = ARGS[0], ARGS[1]
os.makedirs(OUT, exist_ok=True)
P = json.load(open(ROM[:-4] + ".probes.json"))
res = dict(ground=[], roofs=[], walls=[], kicks=[], car={}, star={}, fps={})
MS = None


def ms(h):
    return h.syms["gMarioStates"]


def drop(h, x, y, z, frames=70):
    yield from teleport(h, x, y, z, settle=frames)


def wait_state(path, timeout=20.0):
    """mupen writes a savestate (gzip) on a thread of its own: until the file is whole (it decompresses to its end)"""
    import zlib
    t0, last = time.time(), -1
    while time.time() - t0 < timeout:
        n = os.path.getsize(path) if os.path.exists(path) else 0
        if n and n == last:
            d = zlib.decompressobj(31)
            d.decompress(open(path, "rb").read())
            if d.eof:
                return
        last = n
        time.sleep(0.02)
    raise RuntimeError("savestate %s never finished" % path)


def shot(h, name):
    """a screenshot; in a part, one frame more (always, so a run with --shot-states plays the same frames as one
    without): mupen saves a state at the next frame, so nothing may move Mario before it"""
    if SHOT_STATES:
        d = os.path.join(OUT, "states")
        os.makedirs(d, exist_ok=True)
        p = os.path.abspath(os.path.join(d, name + ".st"))
        if os.path.exists(p):
            os.remove(p)
        h.savestate(p)
        res.setdefault("shotStates", []).append(name)
    else:
        h.screenshot(os.path.join(OUT, name + ".png"))
    if PART:
        yield 1


def check_spawn(h):
    x, y, z = mario_pos(h)
    res["spawn"] = dict(mario=[round(x, 1), round(y, 1), round(z, 1)], floor=round(floor_height(h), 1), expect=P["spawn"], action=hex(action(h)),
                        state=e64_state(h))
    yield from shot(h, "00_spawn")


def check_ground_roofs(h):
    # 2. ground
    for i, g in enumerate(P["ground"][:16]):
        yield from drop(h, g["x"], g["y"] + 400, g["z"])
        x, y, z = mario_pos(h)
        res["ground"].append(dict(at=[g["x"], g["z"]], expect=g["y"], mario_y=round(y, 1), floor=round(floor_height(h), 1), act=hex(action(h)),
                                  ok=abs(y - g["y"]) < 2.5 and abs(floor_height(h) - g["y"]) < 2.5))
        if i < 4:
            yield from shot(h, "10_ground%d" % i)
    # 3. roofs
    for i, r in enumerate(P["roofs"][:8]):
        yield from drop(h, r["x"], r["y"] + 300, r["z"])
        x, y, z = mario_pos(h)
        res["roofs"].append(dict(at=[r["x"], r["z"]], expect=r["y"], mario_y=round(y, 1), ok=abs(y - r["y"]) < 3))
        if i < 4:
            yield from shot(h, "20_roof%d" % i)


def wait_calm(h):
    # a death in the previous run plays out (fall, fade, respawn) before the next run starts, so it
    # is counted where it happened and not against the next spot
    for _ in range(400):
        if (action(h) & 0x1C0) != ACT_GROUP_CUTSCENE and not h.u8(h.syms["gMarioStates"] + 0xAD) < 4:
            break
        h.w8(h.syms["gMarioStates"] + 0xAD, 4)
        yield 5
    yield 30


def border_run(h, i, b):
    """3b. the level border: run at the edge for 3 s from spots 300 inside it; he must stay inside, alive"""
    bx, bz = P.get("bounds", [1e9, 1e9])
    h.w8(h.syms["gMarioStates"] + 0xAD, 4)  # MarioState.numLives: a failed run must not end the game
    h.w16(h.syms["gMarioStates"] + 0xAE, 0x880)  # and full health (falls off border roofs add up)
    yield from teleport(h, b["x"], b["y"] + 5, b["z"], settle=20)
    out_frames, max_out, jumped, died = 0, 0.0, False, False
    for f in range(100):
        h.press(A if f in (30, 31, 60, 61) else 0, stick_towards(h, b["tx"], b["tz"]))
        yield 1
        x, y, z = mario_pos(h)
        over = max(abs(x) - bx, abs(z) - bz)
        if over > 0:
            out_frames += 1
            max_out = max(max_out, over)
        # put back at the spawn = he died (a long slide down a mountainside is not a death)
        sx, sz = P["spawn"][0], P["spawn"][2]
        if math.hypot(x - sx, z - sz) < 150 and math.hypot(b["x"] - sx, b["z"] - sz) > 1500 and not jumped:
            jumped = "respawned f%d" % f
        if (action(h) & 0x1C0) == ACT_GROUP_CUTSCENE and not died:
            died = "cutscene %s f%d" % (hex(action(h)), f)
        if h.u8(h.syms["gMarioStates"] + 0xAD) < 4 and not died:
            died = "lives f%d" % f
    h.release()
    x, y, z = mario_pos(h)
    # falling with nothing but the death plane under him: he went through the floor or off the level; the
    # death would only play out during the next run (Shanghai i=100 -> "died" at i=101), so it counts here
    # (a drop from a roof by the edge onto the ground is fine: there is a floor under him)
    fl = h.u32(h.syms["gMarioStates"] + 0x68)  # MarioState.floor
    falling = (action(h) & 0x800) and h.f32(h.syms["gMarioStates"] + 0x4C) < -10  # ACT_FLAG_AIR, vel.y
    if not died and fl and h.s16(fl) == 0x0A and falling:  # SURFACE_DEATH_PLANE under him, falling
        died = "falling onto the death plane at y %d" % y
    res["border"].append(dict(i=i, at=[b["x"], b["z"]], busy=b["busy"], out_frames=out_frames, max_out=round(max_out, 1), died=died or jumped or False,
                              end=[round(x, 1), round(y, 1), round(z, 1)], ok=out_frames == 0 and not (died or jumped)))


def check_border_sequential(h):
    """the whole run's way: one run after the other, each from where the last one ended"""
    res["border"] = []
    parked = park_star(h, P.get("star"))
    res["border_star_parked"] = len(parked)
    for i, b in enumerate(P.get("border", [])):
        yield from wait_calm(h)
        yield from border_run(h, i, b)
    yield from wait_calm(h)
    restore_star(h, parked)
    h.w8(h.syms["gMarioStates"] + 0xAD, 4)


def border_indices(spec, n):
    """--runs a:b (runs a..b-1), s/S (every run i with i % S == s) or i,j,k (these, in this order)"""
    if "," in spec:
        return [int(v) for v in spec.split(",") if v]
    if "/" in spec:
        s, S = (int(v) for v in spec.split("/"))
        return [i for i in range(n) if i % S == s]
    a, b = (int(v) for v in spec.split(":"))
    return list(range(a, min(b, n)))


def check_border_reset(h, idx):
    """the runs idx, each from the same state: saved once here (after the boot, the star parked)"""
    res["border"] = []
    parked = park_star(h, P.get("star"))
    res["border_star_parked"] = len(parked)
    st = os.path.abspath(os.path.join(OUT, "border_%s.st" % (RUNS or "all").replace("/", "_").replace(":", "_")))
    if os.path.exists(st):
        os.remove(st)
    h.savestate(st)
    yield 1
    wait_state(st)
    for i in idx:
        b = P["border"][i]
        h.loadstate(st)
        yield 1
        yield from border_run(h, i, b)
    os.remove(st)


def check_walls_car_star_fps(h):
    # 4. walls: run straight at the wall for 2 s; then jump + wall kick
    for i, k in enumerate(P["kick"][:6]):
        yield from teleport(h, k["x"], k["y"] + 5, k["z"], yaw=k["yaw"], settle=30)
        through = 0

        def behind_wall():
            # Mario's centre behind the wall plane while within the wall piece's width and height
            x, y, z = mario_pos(h)
            d = (x - k["wallX"]) * k["nx"] + (z - k["wallZ"]) * k["nz"]
            t = (x - k["wallX"]) * k.get("tx", 0) + (z - k["wallZ"]) * k.get("tz", 0)
            inside_span = ("t0" not in k) or (k["t0"] + 50 <= t <= k["t1"] - 50 and k["yBot"] - 20 <= y <= k["yTop"])
            return d < -10 and inside_span
        for _ in range(60):
            h.press(0, stick_towards(h, k["wallX"], k["wallZ"]))
            yield 1
            through += behind_wall()
        h.release()
        yield 10
        through += behind_wall()
        x, y, z = mario_pos(h)
        # signed distance in front of the wall plane (positive = still outside; negative beyond the wall's
        # ends only means he went around it, e.g. sliding down a hillside past a small hut)
        d = (x - k["wallX"]) * k["nx"] + (z - k["wallZ"]) * k["nz"]
        res["walls"].append(dict(i=i, front=round(d, 1), through_frames=through, ok=through == 0, end=[round(x, 1), round(y, 1), round(z, 1)]))
        # wall kick: from 300 in front, run, jump, press A again when he touches the wall
        yield from teleport(h, k["x"], k["y"] + 5, k["z"], yaw=k["yaw"], settle=20)
        kicked = hit = False
        prev_keys, hit_f, fresh = 0, 0, True
        best_y = -1e9
        for f in range(90):
            keys = 0
            # (held for two VIs: SM64 reads the pad once a game frame = every second VI, and a one-VI press was
            # lost depending on the frame phase -- no jump at all, "kicks 1/6" in Longyearbyen with rise ~100 = the
            # run-up slope, flaky across places as the CPU time per frame moved the phase)
            if f in (14, 15):
                keys = A
            act = action(h)
            if act == ACT_AIR_HIT_WALL or (hit and act == ACT_SOFT_BONK):
                # the kick needs a fresh A press: when he meets the wall while A is still held from the take-off
                # (a short run-up) let go for two VIs (one game frame) first; SM64 then has him in ACT_SOFT_BONK,
                # where check_wall_kick still takes A for 5 frames (wallKickTimer) (Sydney / Tokyo: hit, no kick)
                if not hit:
                    hit, hit_f, fresh = True, f, not (prev_keys & A)
                keys = A if fresh or f - hit_f >= 2 else 0
            prev_keys = keys
            if act == ACT_WALL_KICK_AIR:
                kicked = True
            best_y = max(best_y, mario_pos(h)[1])
            h.press(keys, stick_towards(h, k["wallX"], k["wallZ"]) if f < 40 else (0, 0))
            yield 1
            if kicked and f > 40:
                break
        h.release()
        if i == 0:
            yield from shot(h, "30_wallkick")
        res["kicks"].append(dict(i=i, hit=hit, kicked=kicked, rise=round(best_y - k["y"], 1)))
        yield 40
    # 5. car
    if P.get("car"):
        c = P["car"]
        yaw = c["yaw"] / 65536.0 * 2 * math.pi
        # the door: 172 to the side of the car
        sx, sz = c["x"] + math.cos(yaw) * 172 * 1.6, c["z"] - math.sin(yaw) * 172 * 1.6
        yield from teleport(h, sx, c["y"] + 100, sz, settle=40)
        for _ in range(45):
            h.press(0, stick_towards(h, c["x"], c["z"], 40))
            yield 1
            if e64_state_prompt(h):
                break
        h.release()
        yield 4
        yield from tap(h, B, 4, 60)
        res["car"]["in"] = hex(action(h))
        yield from shot(h, "40_car_in")
        car = h.syms["gE64Car"]
        x0, z0 = h.f32(car + 4), h.f32(car + 12)
        maxspeed = 0
        for f in range(240):
            h.press(A, (0, 0))
            yield 1
            maxspeed = max(maxspeed, abs(h.f32(car + 0x1C)))
            if f == 120:
                yield from shot(h, "41_car_drive")
        h.release()
        res["car"].update(dict(moved=round(math.hypot(h.f32(car + 4) - x0, h.f32(car + 12) - z0), 1), maxspeed=round(maxspeed, 1),
                               crashes=h.s32(car + 0x6C), pos=[round(h.f32(car + 4 + 4 * i)) for i in range(3)]))
        yield from shot(h, "42_car_end")
        yield from tap(h, Z, 4, 90)
        res["car"]["out"] = hex(action(h))
    # 6. the star
    s = P.get("star")
    if s:
        yield from teleport(h, s["x"], s["y"] + 50, s["z"], settle=4)
        got = False
        for _ in range(120):
            yield 1
            if action(h) in STAR_DANCE:
                got = True
                break
        res["star"] = dict(got=got, act=hex(action(h)), stars=h.s16(ms(h) + Mario.NUM_STARS))
        yield from shot(h, "50_star")
        yield 200
        for _ in range(30):
            yield from tap(h, A, 3, 10)
    # 7. fps from the spawn, looking four ways
    for k, yaw in enumerate((0, 0x4000, 0x8000, 0xC000)):
        yield from teleport(h, P["spawn"][0], P["spawn"][1] + 5, P["spawn"][2], yaw=yaw, settle=40)
        yield from fps(h, 90)
        res["fps"]["dir%d" % k] = dict(fps=h._fps, chunks=e64_state(h)["chunksDrawn"])


SWIM_BACK = int(os.environ.get("E64_SWIM_BACK", "-80"))


def check_swim(h):
    """8. water: dropped into deep water Mario swims (the water box matches the surface), never sinks through the bed,
    and gets out: he swims to the nearest bank / steps (probes.mjs) -- stroking with A, a water jump at the edge -- and
    stands on dry ground within 20 s"""
    ACT_GROUP_MASK, ACT_GROUP_SUBMERGED = 0x1C0, 0x0C0
    res["swim"] = []
    for i, s in enumerate(P.get("swim", [])[:3]):
        yield from teleport(h, s["x"], s["water"] - 150, s["z"], settle=45)
        swam = (action(h) & ACT_GROUP_MASK) == ACT_GROUP_SUBMERGED
        low, out, frames = 1e9, False, 0
        ex = s["exit"]
        best_d, stuck, turn = 1e9, 0, 0.0
        for f in range(900):
            x, y, z = mario_pos(h)
            low = min(low, y)
            # swimming steers by turning (stick x) and pitching (stick y), not by the camera: face him at the exit
            # (the test checks the level, not the steering), hold the stick back (pitch up: he stays at the surface;
            # A there with the stick back is SM64's water jump onto a ledge). Strokes (A every 8 frames) only while far
            # and at the surface; close to the exit only the jump. No progress for 2 s: veer 50 degrees (round the side
            # of a flight of steps). Out of the water: walk on to the exit.
            act = action(h)
            d = math.hypot(ex["x"] - x, ex["z"] - z)
            if d < best_d - 20:
                best_d, stuck = d, 0
            else:
                stuck += 1
            if stuck > 60:
                turn, stuck, best_d = (0.9 if turn <= 0 else -0.9), 0, d
            if os.environ.get("E64_SWIM_TRACE") and f % 15 == 0:
                print("swim %d f%d act %s pos %.0f %.0f %.0f floor %.0f d %.0f" % (i, f, hex(act), x, y, z, floor_height(h), d))
            if (act & ACT_GROUP_MASK) == ACT_GROUP_SUBMERGED:
                yaw = math.atan2(ex["x"] - x, ex["z"] - z) + turn
                h.w16(h.syms["gMarioStates"] + Mario.FACE_YAW, int(yaw / (2 * math.pi) * 65536) & 0xFFFF)
                surface = y > s["water"] - 110
                press = (f % 8 < 2) if (d > 500 and surface) or not surface else (f % 16 < 2)
                h.press(A if press else 0, (0, SWIM_BACK))
            else:
                # wading / on a bank: walk on; held up by a step or a low wall: jump (taps chain into double jumps)
                h.press(A if stuck > 30 and f % 12 < 2 else 0, stick_towards(h, ex["x"], ex["z"]))
            yield 1
            act = action(h)
            # out = standing on dry ground above the water, wherever (Sydney: the water jump took him onto a quay 5 m up,
            # 6.6 m short of the probe's low exit; walking on to the exit he fell back in and the run timed out)
            if (act & ACT_GROUP_MASK) != ACT_GROUP_SUBMERGED and y >= s["water"] - 5 and abs(floor_height(h) - y) < 4 and f > 20:
                out, frames = True, f
                break
        h.release()
        x, y, z = mario_pos(h)
        if i == 0:
            yield from shot(h, "60_swim_out")
        res["swim"].append(dict(i=i, at=[s["x"], s["z"]], water=s["water"], bed=s["bed"], swam=swam, out=out, frames=frames,
                                lowest=round(low, 1), through_bed=low < s["bed"] - 60, end=[round(x, 1), round(y, 1), round(z, 1)],
                                ok=swam and out and low >= s["bed"] - 60))
        yield 30


def script(h):
    yield from boot(h)
    yield from check_spawn(h)
    if PART in (None, "main"):
        yield from check_ground_roofs(h)
    if PART is None:
        yield from check_border_sequential(h)
    elif PART == "border":
        yield from check_border_reset(h, border_indices(RUNS or "0:1000000", len(P.get("border", []))))
    elif PART == "main":
        # (what the whole run records about the parked star, without the runs)
        res["border_star_parked"] = len(park_star(h, P.get("star"), dry=True))
    if PART in (None, "main"):
        yield from check_walls_car_star_fps(h)
    if PART in (None, "main", "swim"):
        yield from check_swim(h)
    h.stop()


def park_star(h, star, dry=False):
    """the power star out of the way (far below the level) while Mario runs at the border: a star on a roof next to
    the edge was collected there (star dance = a cutscene, counted as a failed run). -> what restore_star needs"""
    if not star:
        return []
    pool, SIZE, POS = h.syms["gObjectPool"], 0x260, 0xA0
    parked = []
    for i in range(240):
        o = pool + i * SIZE
        if h.s16(o + 0x74) == 0:  # activeFlags: a free slot
            continue
        x, y, z = (h.f32(o + POS + 4 * k) for k in range(3))
        if abs(x - star["x"]) < 60 and abs(z - star["z"]) < 60 and abs(y - star["y"]) < 600:
            parked.append((o, (x, y, z)))
            if not dry:
                h.wf32(o + POS + 4, -30000.0)
    return parked


def restore_star(h, parked):
    for o, (x, y, z) in parked:
        for k, v in enumerate((x, y, z)):
            h.wf32(o + 0xA0 + 4 * k, v)


def e64_state_prompt(h):
    return h.s32(h.syms["gE64Car"] + 0x9C) != 0


h = Harness(ROM, save_dir=os.environ.get("E64_SAVE_DIR"))
h.on_stall = dump_state
h.run(script)
if PART is None:
    res["summary"] = summarize(res)
    json.dump(res, open(os.path.join(OUT, "result.json"), "w"), indent=1)
    print(json.dumps(res, indent=1))
else:
    res["part"] = PART
    tag = PART if PART in ("main", "swim") else "border_%06d" % int((RUNS or "0:").replace("/", ":").replace(",", ":").split(":")[0])
    if PART == "border":
        res = dict(part=PART, runs=RUNS, spawn=res.get("spawn"), border=res["border"], border_star_parked=res.get("border_star_parked", 0))
    json.dump(res, open(os.path.join(OUT, "part_%s.json" % tag), "w"), indent=1)
    print(json.dumps(dict(part=tag, n=len(res.get("border", [])), ok=sum(b["ok"] for b in res.get("border", [])))))
# (leave without the interpreter's teardown: the results are written, and unloading the emulator core + GLideN64 at
# exit can segfault after a run that passed every check -- kyoto_kiyomizu's play returned rc -11 that way)
sys.stdout.flush()
sys.stderr.flush()
os._exit(0)
