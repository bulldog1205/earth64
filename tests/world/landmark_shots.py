#!/usr/bin/env python3
"""In-game shots of the level's landmark models (web/js/n64/lmplace.js), to judge them by eye: per landmark the
suite's four cameras from generate.mjs --landmarks-json (lmcams.js picks them by what they see: street = Mario in
front of it with the game's camera behind him, close = from the pavement looking up, mid = past the near LOD,
overview = high above). Each shot waits until the streamed pages in view are in (chunksMissing 0, up to 4 s).
With --before ROM_B (the same place built with --no-landmarks: the generic OSM buildings) the same cameras are shot
there too, so the sheet shows before / after.
   python3 tests/world/landmark_shots.py ROM LANDMARKS_JSON OUT [--before ROM_B] [--views street,close,mid,overview]
Writes OUT/lm_<id>_<view>[_before].png, OUT/landmarks_sheet.jpg and OUT/landmark_shots.json (per shot: the camera,
missing chunks, cover_est = lmcams.js's estimate of the model's share of the picture, model = the measured share: the
pixels that change when the landmark's chunks are skipped, see below)."""
import os
import sys
import json

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "n64", "emu"))
_gl = os.path.expanduser("~/.local/src/n64plugins/GLideN64/build/plugin/Release/mupen64plus-video-GLideN64.so")
if os.path.exists(_gl):
    os.environ.setdefault("M64_GFX", _gl)
from e64lib import *  # noqa: E402,F403

ROM, LM, OUT = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
arg = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
BEFORE = arg("--before", None)
VIEWS = arg("--views", "street,close,mid,overview").split(",")
os.makedirs(OUT, exist_ok=True)
lms = [l for l in LM.get("landmarks", []) if l.get("views")]
LM_SKIP = sum(1 << (k & 31) for k in range(40, 51))  # (blob.js CHUNK_KINDS lm .. lmia; lmix = 51 aliases the sky)
shots = []


def shoot(rom, tag):
    def script(h):
        yield from boot(h)
        for l in lms:
            for v in VIEWS:
                V = l["views"][v]
                m = V["mario"]
                yield from teleport(h, m[0], m[1] + 60, m[2], settle=30)
                d = h.syms["gE64DebugCam"]
                h.w32(d, 1 | 4 | (2 if V.get("hide") else 0))
                for i in range(3):
                    h.wf32(d + 4 + 4 * i, float(V["cam"][i]))
                    h.wf32(d + 0x10 + 4 * i, float(V["focus"][i]))
                h.wf32(d + 0x1C, 0.0)
                h.w32(d + 0x20, 0)
                # (the pages stream in: wait until nothing in view is missing, up to 4 s)
                yield 30
                for _ in range(90):
                    if e64_state(h)["chunksMissing"] == 0:
                        break
                    yield 1
                yield 10
                missing = e64_state(h)["chunksMissing"]
                p = os.path.join(OUT, "lm_%s_%s%s.png" % (l["id"], v, tag))
                h.screenshot(p)
                # the same picture without the landmark's chunk kinds (lm .. lmia: the test camera's skip mask is over
                # kind & 31, so bits 8-18 also hide the kinds they alias -- trees, props, water ...; the before ROM's
                # pair tells those pixels apart, below)
                # (the screenshot lags the game by a few frames: 3 frames later it still showed the model)
                h.w32(d + 0x20, LM_SKIP)
                yield 10
                h.screenshot(p.replace(".png", "_skip.png"))
                h.w32(d + 0x20, 0)
                yield 10
                shots.append(dict(id=l["id"], view=v, tag=tag, png=os.path.basename(p), cam=V["cam"], focus=V["focus"], missing=missing, cover_est=V.get("cover")))
        h.w32(h.syms["gE64DebugCam"], 0)
        yield 5
        h.stop()
    h = Harness(rom)
    h.watchdog = 120
    h.on_stall = dump_state
    h.run(script)


TAG = arg("--tag", "")
shoot(ROM, TAG)
if TAG:  # (the "before" pass: its own process -- mupen64plus starts once per process)
    json.dump(shots, open(os.path.join(OUT, "landmark_shots%s.json" % TAG), "w"))
    sys.exit(0)
if BEFORE:
    import subprocess
    subprocess.run([sys.executable, os.path.abspath(__file__), BEFORE, sys.argv[2], OUT, "--tag", "_before", "--views", ",".join(VIEWS)], check=True)
    shots += json.load(open(os.path.join(OUT, "landmark_shots_before.json")))
from PIL import Image, ImageDraw, ImageChops  # noqa: E402

# the landmark's share of each picture, measured: the pixels that change when the landmark's chunk kinds are skipped
# (A vs A_skip), where skipping changes nothing in the before ROM (B vs B_skip: the trees, props, water ... that the
# skip mask's aliased bits hide too). Checked by the suite (world.py LM_MIN_COVER) like lmcams.js's own estimate
# (cover_est). A model in front of a tree counts as the tree (an underestimate); the generic buildings of the before
# ROM do not count at all (a plain before / after difference did: a view that lost its tower to the page cache
# showed sky where the generic tower stood -- "changed" -- and passed)
def changed(p0, p1):
    return ImageChops.difference(Image.open(p0).convert("RGB"), Image.open(p1).convert("RGB")).convert("L").point(lambda x: 255 if x > 24 else 0)


for s in shots:
    if s["tag"]:
        continue
    a = os.path.join(OUT, s["png"])
    ask, b, bsk = a.replace(".png", "_skip.png"), a.replace(".png", "_before.png"), a.replace(".png", "_before_skip.png")
    if not (os.path.exists(a) and os.path.exists(ask)):
        continue
    m = changed(a, ask)
    if os.path.exists(b) and os.path.exists(bsk):
        m = ImageChops.subtract(m, changed(b, bsk))
    s["model"] = round(sum(1 for x in m.getdata() if x) / (m.size[0] * m.size[1]), 3)
json.dump(dict(landmarks=[l["id"] for l in lms], shots=shots), open(os.path.join(OUT, "landmark_shots.json"), "w"), indent=1)
rows = []
for l in lms:
    for tag in ([""] + (["_before"] if BEFORE else [])):
        row = []
        for v in VIEWS:
            p = os.path.join(OUT, "lm_%s_%s%s.png" % (l["id"], v, tag))
            if not os.path.exists(p):
                continue
            im = Image.open(p).convert("RGB").resize((400, 300))
            sh = next((q for q in shots if q["id"] == l["id"] and q["view"] == v and q["tag"] == tag), {})
            note = "" if tag else "  model %s%% (est %s%%)" % (round(sh["model"] * 100) if "model" in sh else "-", round(sh["cover_est"] * 100) if sh.get("cover_est") is not None else "-")
            ImageDraw.Draw(im).text((5, 5), "%s %s%s%s" % (l["id"], v, " (before: generic OSM)" if tag else "", note), fill=(255, 255, 0))
            row.append(im)
        if row:
            rows.append(row)
if rows:
    cols = max(len(r) for r in rows)
    sheet = Image.new("RGB", (cols * 400, len(rows) * 300), (30, 30, 30))
    for j, r in enumerate(rows):
        for i, im in enumerate(r):
            sheet.paste(im, (i * 400, j * 300))
    sheet.save(os.path.join(OUT, "landmarks_sheet.jpg"), quality=90)
print(json.dumps({"landmarks": [l["id"] for l in lms], "shots": len(shots)}))
