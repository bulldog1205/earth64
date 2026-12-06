#!/usr/bin/env python3
"""The drivable car's far model (performance): base/src/earth64/model/car_model.inc.c's body (+ the four wheels
where the geo layout puts them) simplified by vertex clustering on a GRID-unit grid (colours averaged per
cluster, degenerate and duplicate triangles dropped) -> base/src/earth64/model/car_lod.inc.c with
e64_car_far_vtx[] / e64_car_far_dl[]. The car's geo layout draws it beyond E64_CAR_LOD units (e64_car.c).
The full car is ~800 triangles; with six cars in view that alone took ~10 ms of RSP time in ares.

Usage: car_lod.py [GRID]   (paths relative to base/; re-run when car_model.inc.c changes)"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "..", "src", "earth64", "model", "car_model.inc.c")
OUT = os.path.join(HERE, "..", "src", "earth64", "model", "car_lod.inc.c")
GRID = float(sys.argv[1]) if len(sys.argv) > 1 else 70.0
text = open(SRC).read()

VTX = re.compile(r"\{\{\{\s*(-?\d+),\s*(-?\d+),\s*(-?\d+)\},\s*\d+,\s*\{\s*(-?\d+),\s*(-?\d+)\},\s*\{(0x[0-9a-f]+), (0x[0-9a-f]+), (0x[0-9a-f]+), (0x[0-9a-f]+)\}\}\}")


def vtx_array(name):
    m = re.search(r"Vtx " + name + r"\[\] = \{\n(.*?)^\};", text, re.S | re.M)
    return [(int(a), int(b), int(c), int(r, 16), int(g, 16), int(bb, 16)) for a, b, c, _, _, r, g, bb, _ in VTX.findall(m.group(1))]


def dl_tris(name, arrays):
    """Triangles of a display list as vertex tuples (follows gsSPVertex loads)."""
    m = re.search(r"Gfx " + name + r"\[\] = \{\n(.*?)^\};", text, re.S | re.M)
    buf = [None] * 32
    tris = []
    for line in m.group(1).splitlines():
        v = re.search(r"gsSPVertex\((\w+) \+ (\d+), (\d+), (\d+)\)", line) or re.search(r"gsSPVertex\((\w+), (\d+), (\d+)\)", line)
        if v:
            if len(v.groups()) == 4:
                arr, off, n, at = v.group(1), int(v.group(2)), int(v.group(3)), int(v.group(4))
            else:
                arr, off, n, at = v.group(1), 0, int(v.group(2)), int(v.group(3))
            src = arrays.setdefault(arr, vtx_array(arr))
            for k in range(n):
                buf[at + k] = src[off + k]
            continue
        t2 = re.search(r"gsSP2Triangles\((\d+), (\d+), (\d+), 0x0, (\d+), (\d+), (\d+), 0x0\)", line)
        if t2:
            a = [int(x) for x in t2.groups()]
            tris.append((buf[a[0]], buf[a[1]], buf[a[2]]))
            tris.append((buf[a[3]], buf[a[4]], buf[a[5]]))
            continue
        t1 = re.search(r"gsSP1Triangle\((\d+), (\d+), (\d+), 0x0\)", line)
        if t1:
            a = [int(x) for x in t1.groups()]
            tris.append((buf[a[0]], buf[a[1]], buf[a[2]]))
    return tris


arrays = {}
tris = dl_tris("e64_car_body_dl_opaque", arrays)
wheel = dl_tris("e64_car_wheel_dl_opaque", arrays)
# the wheels as the geo layout places them (left ones turned 180 degrees about y)
for tx, ty, tz, flip in ((88, 36, 140, False), (-88, 36, 140, True), (88, 36, -150, False), (-88, 36, -150, True)):
    for t in wheel:
        tris.append(tuple(((-x if flip else x) + tx, y + ty, (-z if flip else z) + tz, r, g, b) for x, y, z, r, g, b in t))
n_in = len(tris)

# vertex clustering
cl = {}
for t in tris:
    for v in t:
        k = (round(v[0] / GRID), round(v[1] / GRID), round(v[2] / GRID))
        c = cl.setdefault(k, [0, 0, 0, 0, 0, 0, 0])
        for i in range(6):
            c[i] += v[i]
        c[6] += 1
keys = list(cl.keys())
index = {k: i for i, k in enumerate(keys)}
verts = []
for k in keys:
    c = cl[k]
    n = c[6]
    verts.append(tuple(round(c[i] / n) for i in range(6)))
out_tris, seen = [], set()
for t in tris:
    ids = [index[(round(v[0] / GRID), round(v[1] / GRID), round(v[2] / GRID))] for v in t]
    if len(set(ids)) < 3:
        continue
    key = tuple(sorted(ids)), ids[0] < ids[1]
    rot = min((ids[i], ids[(i + 1) % 3], ids[(i + 2) % 3]) for i in range(3))
    if rot in seen:
        continue
    seen.add(rot)
    out_tris.append(ids)

# batches of <= 32 vertices
batches, cur, cur_tris = [], {}, []
for t in out_tris:
    new = [i for i in t if i not in cur]
    if len(cur) + len(new) > 32:
        batches.append((cur, cur_tris))
        cur, cur_tris = {}, []
        new = t
    for i in t:
        if i not in cur:
            cur[i] = len(cur)
    cur_tris.append([cur[i] for i in t])
if cur_tris:
    batches.append((cur, cur_tris))

lines = ["// Earth 64: the car's far model (made by base/tools/car_lod.py from car_model.inc.c -- do not edit):",
         "// %d triangles stand in for %d beyond E64_CAR_LOD (grid %g units)." % (len(out_tris), n_in, GRID), "",
         "const Vtx e64_car_far_vtx[] = {"]
for cur, _ in batches:
    for i in sorted(cur, key=lambda i: cur[i]):
        x, y, z, r, g, b = verts[i]
        lines.append("    {{{%6d, %6d, %6d}, 0, {0, 0}, {0x%02x, 0x%02x, 0x%02x, 0xff}}}," % (x, y, z, r, g, b))
lines += ["};", "", "const Gfx e64_car_far_dl[] = {",
          "    gsDPPipeSync(),",
          "    gsDPSetCycleType(G_CYC_2CYCLE),",
          "    gsDPSetRenderMode(G_RM_FOG_SHADE_A, G_RM_AA_ZB_OPA_SURF2),",
          "    gsSPSetGeometryMode(G_FOG),",
          "    gsSPClearGeometryMode(G_LIGHTING),",
          "    gsDPSetCombineLERP(0, 0, 0, SHADE, 0, 0, 0, SHADE, 0, 0, 0, COMBINED, 0, 0, 0, COMBINED),"]
at = 0
for cur, bt in batches:
    lines.append("    gsSPVertex(e64_car_far_vtx + %d, %d, 0)," % (at, len(cur)))
    at += len(cur)
    for k in range(0, len(bt), 2):
        a = bt[k]
        if k + 1 < len(bt):
            b = bt[k + 1]
            lines.append("    gsSP2Triangles(%d, %d, %d, 0x0, %d, %d, %d, 0x0)," % (*a, *b))
        else:
            lines.append("    gsSP1Triangle(%d, %d, %d, 0x0)," % tuple(a))
lines += ["    gsDPPipeSync(),", "    gsDPSetCycleType(G_CYC_1CYCLE),", "    gsDPSetRenderMode(G_RM_AA_ZB_OPA_SURF, G_RM_AA_ZB_OPA_SURF2),",
          "    gsSPClearGeometryMode(G_FOG),", "    gsDPSetCombineMode(G_CC_SHADE, G_CC_SHADE),", "    gsSPSetGeometryMode(G_LIGHTING),",
          "    gsSPEndDisplayList(),", "};", ""]
open(OUT, "w").write("\n".join(lines))
print("far car: %d -> %d triangles, %d vertices, %d batches" % (n_in, len(out_tris), at, len(batches)))
