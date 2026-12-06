#!/usr/bin/env python3
"""The water look sheets (docs/knowledge/engineering/water.md): for each place a ROM with the current generator, the water
close-ups (tests/world/water_spots.mjs + water_shots.py) and one row per place on out/look/water/<tag>.jpg; the spots
are computed once (out/look/water/spots/<id>.json) so a later tag shows the same views.
   python3 tests/world/water_look.py TAG [ids...] [--jobs N] [--keep-roms] [--sheet-only] [--gen-args '...']
Default ids: the places marked "water" in tests/world/places.json + hamburg_speicherstadt, bergen_bryggen, zermatt,
hallstatt, kyoto_gion. Heavy steps run in the earth64.slice memory slice."""
import json
import os
import shlex
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
os.chdir(ROOT)
PY = os.environ.get("PYTHON", sys.executable)
SM64_ROM = os.environ.get("SM64_ROM") or os.environ["E64_ROM"]
argv = sys.argv[1:]
jobs, keep, gen_args, sheet_only = 2, False, [], False
if "--sheet-only" in argv:
    argv.remove("--sheet-only"); sheet_only = True
if "--jobs" in argv:
    i = argv.index("--jobs"); jobs = int(argv[i + 1]); del argv[i:i + 2]
if "--keep-roms" in argv:
    argv.remove("--keep-roms"); keep = True
if "--gen-args" in argv:
    i = argv.index("--gen-args"); gen_args = shlex.split(argv[i + 1]); del argv[i:i + 2]
tag, ids = argv[0], argv[1:]
places = {p["id"]: p for p in json.load(open("tests/world/places.json"))["places"]}
if not ids:
    ids = [p for p in places if places[p].get("water")] + ["hamburg_speicherstadt", "bergen_bryggen", "zermatt", "hallstatt", "kyoto_gion"]
OUT = "out/look/water"
SLICE = ["systemd-run", "--user", "--scope", "--slice=earth64.slice", "-p", "MemoryMax=4G", "-q", "--"]


def one(pid):
    scene = places[pid].get("scene") or "out/scenes/world/" + pid
    od = os.path.join(OUT, tag, pid)
    os.makedirs(od, exist_ok=True)
    os.makedirs(os.path.join(OUT, "spots"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "roms"), exist_ok=True)
    rom = os.path.join(OUT, "roms", "%s_%s.z64" % (pid, tag))
    spots = os.path.join(OUT, "spots", pid + ".json")
    if not os.path.exists(spots):
        subprocess.run(["node", "tests/world/water_spots.mjs", scene, spots], check=True, capture_output=True)
    snap = os.path.join(OUT, "roms", "base_" + pid)
    os.makedirs(snap, exist_ok=True)
    subprocess.run(["flock", "/tmp/earth64-build.lock", "cp", "web/base/earth64-base.bps", "web/base/base.json", "out/base/earth64-base.elf", snap + "/"], check=True)
    g = subprocess.run(SLICE + ["node", "tools/generate.mjs", "--scene", scene, "--rom", SM64_ROM, "--out", rom, "--bps", "none", "--base-dir", snap] + gen_args,
                       capture_output=True, text=True)
    open(os.path.join(od, "gen.log"), "w").write(g.stdout + g.stderr)
    if g.returncode != 0:
        return pid, "gen failed"
    subprocess.run(["cp", os.path.join(snap, "earth64-base.elf"), rom[:-4] + ".elf"], check=True)
    s = subprocess.run(SLICE + [PY, "tests/world/water_shots.py", rom, spots, od, "--tag", "%s %s" % (tag, pid)], capture_output=True, text=True)
    open(os.path.join(od, "shots.log"), "w").write(s.stdout + s.stderr)
    if not keep:
        for f in (rom, rom[:-4] + ".elf"):
            if os.path.exists(f):
                os.remove(f)
    return pid, (s.stdout.strip().splitlines() or ["?"])[-1][:120]


if not sheet_only:
    with ThreadPoolExecutor(jobs) as ex:
        for pid, res in ex.map(one, ids):
            print(pid, res, flush=True)

# the overview: one row per place, its first 5 shots
from PIL import Image, ImageDraw  # noqa: E402
rows = []
for pid in ids:
    od = os.path.join(OUT, tag, pid)
    sp = json.load(open(os.path.join(OUT, "spots", pid + ".json")))["spots"]
    # a spread of kinds: over, bank / stream, quay, swim, under / fall / aerial
    order = []
    for kinds in (("over",), ("stream", "bank"), ("quay",), ("swim",), ("waterfall", "fall", "weir", "under", "aerial")):
        for k, s in enumerate(sp):
            if s["kind"] in kinds and k not in order:
                order.append(k)
                break
    for k in range(len(sp)):
        if len(order) >= 5:
            break
        if k not in order:
            order.append(k)
    tiles = []
    for k in order[:5]:
        p = os.path.join(od, "water_%02d.png" % k)
        if os.path.exists(p):
            im = Image.open(p).convert("RGB").resize((320, 240))
            ImageDraw.Draw(im).text((4, 4), "%s %s %s" % (pid, sp[k]["kind"], sp[k].get("tag", "")), fill=(255, 255, 0))
            tiles.append(im)
    if tiles:
        row = Image.new("RGB", (5 * 320, 240), (30, 30, 30))
        for i, t in enumerate(tiles):
            row.paste(t, (i * 320, 0))
        rows.append(row)
if rows:
    sheet = Image.new("RGB", (5 * 320, 240 * len(rows)), (30, 30, 30))
    for i, r in enumerate(rows):
        sheet.paste(r, (0, i * 240))
    sheet.save(os.path.join(OUT, tag + ".jpg"), quality=85)
    print("wrote", os.path.join(OUT, tag + ".jpg"))
