#!/usr/bin/env python3
"""Close-up shots of the level's culture props (web/js/n64/propkit.js), to judge them by eye: does the street read as
that country, are the props standing on the ground (not floating, not buried, not in walls), do they look right next
to the buildings and the cars at Mario scale. The props come from generate.mjs --props-json (the world suite's gen
step writes out/world/<id>/props.json).
   python3 tests/world/prop_shots.py ROM PROPS_JSON OUT [--n 16] [--street N] [--tag TEXT]
Writes OUT/prop_<k>.png and OUT/props_sheet.jpg (every shot, labelled with the family and the culture id).
--street N: N street views instead (eye height, along the pavement, at the N densest groups of props, >= 25 m
apart): OUT/street_<k>.png and OUT/streets_sheet.jpg."""
import os
import sys
import json
import math

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "n64", "emu"))
_gl = os.path.expanduser("~/.local/src/n64plugins/GLideN64/build/plugin/Release/mupen64plus-video-GLideN64.so")
if os.path.exists(_gl):
    os.environ.setdefault("M64_GFX", _gl)
from e64lib import *  # noqa: E402,F403

ROM, PROPS, OUT = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
N = int(sys.argv[sys.argv.index("--n") + 1]) if "--n" in sys.argv else 16
STREET = int(sys.argv[sys.argv.index("--street") + 1]) if "--street" in sys.argv else 0
TAG = sys.argv[sys.argv.index("--tag") + 1] if "--tag" in sys.argv else ""
os.makedirs(OUT, exist_ok=True)
U = float(PROPS.get("U", 100.0))

# a spread: the big / iconic families first, one shot each, far apart; then the spans; then the rest
FIRST = ["kiosk", "phonebox", "policebox", "column", "bandstand", "shrine", "stall", "umbrella", "foodstall", "cart", "postbox", "flagpole",
         "fountain", "watertank", "dumpster", "recycling", "chairs", "cafe", "moto", "bikes", "animal", "pots", "goods", "carpets",
         "playground", "carpetrack", "hydrant", "newsbox", "mirror", "lanterns", "pharmacy", "bollard", "railing", "dish", "speaker",
         "generator", "vending", "gaspipe", "bench", "bin", "hoop", "shadesail", "belisha", "memorial", "speedbump", "barberpole", "trunkpaint"]
placed = PROPS.get("placed", [])
spans = PROPS.get("spans", [])
pick = []
for fam in FIRST:
    for s in placed:
        if s["fam"] != fam:
            continue
        if all(math.dist((s["x"], s["z"]), (p["x"], p["z"])) > 900 for p in pick if "x" in p):
            pick.append(s)
            break
    if len(pick) >= N - 3:
        break
seen = set()
for s in spans:
    if len(pick) >= N or s["kind"] in seen:
        continue
    seen.add(s["kind"])
    pick.append(dict(s, span=True))
pick = pick[:N]


def street_views(n):
    """the n densest groups of ground props (>= 25 m apart), each seen along the pavement from 9 m at eye height"""
    pts = [s for s in placed if not s.get("roof") and s["fam"] not in ("trunkpaint",)]
    R = 11 * U
    scored = []
    for s in pts:
        near = [o for o in pts if math.dist((s["x"], s["z"]), (o["x"], o["z"])) < R]
        fams = len(set(o["fam"] for o in near))
        scored.append((len(near) + 2 * fams, s, near))
    scored.sort(key=lambda t: -t[0])
    out = []
    for sc, s, near in scored:
        if len(out) >= n:
            break
        cx = sum(o["x"] for o in near) / len(near)
        cz = sum(o["z"] for o in near) / len(near)
        if any(math.dist((cx, cz), (v["x"], v["z"])) < 25 * U for v in out):
            continue
        g = sorted(o["g"] for o in near)[len(near) // 2]
        fx, fz = s["f"]
        ux, uz = -fz, fx  # along the street
        if not s.get("wall"):
            fx, fz = -fx, -fz  # (kerb props face the houses: the camera stands towards the road)
        pos = [cx + ux * 9 * U + fx * 2.6 * U, g + 2.3 * U, cz + uz * 9 * U + fz * 2.6 * U]
        focus = [cx - ux * 2 * U, g + 1.0 * U, cz - uz * 2 * U]
        mario = [cx + ux * 4.5 * U + fx * 1.2 * U, g, cz + uz * 4.5 * U + fz * 1.2 * U]
        out.append(dict(x=cx, z=cz, g=g, pos=pos, focus=focus, mario=mario, fam="street", v="%d props" % len(near), id=",".join(sorted(set(o["fam"] for o in near)))[:60]))
    return out


if STREET:
    pick = street_views(STREET)


def cam_for(s):
    if "pos" in s:
        return s["pos"], s["focus"], s["g"]
    if s.get("span"):
        A, B = s["A"], s["B"]
        mid = [(A[i] + B[i]) / 2 for i in range(3)]
        dx, dz = B[0] - A[0], B[2] - A[2]
        l = math.hypot(dx, dz) or 1
        px, pz = -dz / l, dx / l  # along the street
        pos = [mid[0] + px * 7 * U, mid[1] - 3.2 * U, mid[2] + pz * 7 * U]
        return pos, [mid[0], mid[1] - 0.6 * U, mid[2]], mid[1] - 5 * U
    x, z, g = s["x"], s["z"], s["g"]
    fx, fz = s["f"]
    rx, rz = -fz, fx
    if s.get("roof"):
        pos = [x + fx * 7 * U, g + 2.5 * U, z + fz * 7 * U]
        return pos, [x, g + 0.5 * U, z], g
    hc = (s.get("foot") or [0.5, 0.5])[1]
    if s.get("wall"):
        high = s["fam"] in ("pharmacy", "barberpole", "lanterns", "flagpole")
        cx, cz = x + fx * hc * U, z + fz * hc * U
        pos = [cx + fx * 4.2 * U + rx * 1.2 * U, g + (2.2 if high else 1.7) * U, cz + fz * 4.2 * U + rz * 1.2 * U]
        return pos, [cx, g + (3.0 if high else 1.0) * U, cz], g
    if s["fam"] == "trunkpaint":
        return [x + rx * 2.6 * U, g + 0.9 * U, z + rz * 2.6 * U], [x, g + 0.7 * U, z], g
    d = max(4.0, (max(s.get("foot") or [0.5]) * 3.6)) * U
    pos = [x + rx * d * 0.8 + fx * d * 0.6, g + 1.8 * U, z + rz * d * 0.8 + fz * d * 0.6]
    return pos, [x, g + 0.8 * U, z], g


def script(h):
    yield from boot(h)
    for k, s in enumerate(pick):
        pos, focus, g = cam_for(s)
        mp = s.get("mario") or pos
        yield from teleport(h, mp[0], (mp[1] + 60) if "mario" in s else pos[1] + 40, mp[2], settle=20)
        d = h.syms["gE64DebugCam"]
        h.w32(d, 1 | 2 | 4)
        for i in range(3):
            h.wf32(d + 4 + 4 * i, float(pos[i]))
            h.wf32(d + 0x10 + 4 * i, float(focus[i]))
        h.wf32(d + 0x1C, 0.0)
        h.w32(d + 0x20, 0)
        yield 45
        h.screenshot(os.path.join(OUT, ("street_%02d.png" if STREET else "prop_%02d.png") % k))
    h.w32(h.syms["gE64DebugCam"], 0)
    yield 5
    h.stop()


h = Harness(ROM)
h.watchdog = 60
h.on_stall = dump_state
h.run(script)

from PIL import Image, ImageDraw  # noqa: E402
tiles = []
for k, s in enumerate(pick):
    p = os.path.join(OUT, ("street_%02d.png" if STREET else "prop_%02d.png") % k)
    if os.path.exists(p):
        im = Image.open(p).convert("RGB").resize((320, 240))
        ImageDraw.Draw(im).text((4, 4), "%s%d %s %s %s" % (TAG + " " if TAG else "", k, s.get("fam"), s.get("v") or s.get("kind") or "", s.get("id") or ""), fill=(255, 255, 0))
        tiles.append(im)
if tiles:
    cols = 4
    sheet = Image.new("RGB", (cols * 320, ((len(tiles) + cols - 1) // cols) * 240), (40, 40, 40))
    for i, t in enumerate(tiles):
        sheet.paste(t, ((i % cols) * 320, (i // cols) * 240))
    sheet.save(os.path.join(OUT, "streets_sheet.jpg" if STREET else "props_sheet.jpg"), quality=88)
    # the same shots at full size, two to a row (to judge the detail)
    big = []
    for k, s in enumerate(pick):
        p = os.path.join(OUT, ("street_%02d.png" if STREET else "prop_%02d.png") % k)
        if os.path.exists(p):
            im = Image.open(p).convert("RGB").resize((640, 480))
            ImageDraw.Draw(im).text((6, 6), "%s%d %s %s" % (TAG + " " if TAG else "", k, s.get("fam"), s.get("id") or s.get("v") or ""), fill=(255, 255, 0))
            big.append(im)
    for j in range(0, len(big), 4):
        sh = Image.new("RGB", (1280, 960), (40, 40, 40))
        for i, t in enumerate(big[j:j + 4]):
            sh.paste(t, ((i % 2) * 640, (i // 2) * 480))
        sh.save(os.path.join(OUT, ("streets_big_%d.jpg" if STREET else "props_big_%d.jpg") % (j // 4)), quality=86)
print(json.dumps({"shots": len(tiles), "fams": [s.get("fam") for s in pick]}))
