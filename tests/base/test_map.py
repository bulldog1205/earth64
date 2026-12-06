#!/usr/bin/env python3
"""The radar (minimap) and the pause screen's big map (base e64_map.c) on the test map:
the radar draws every frame (tiles, rim), turns with the camera (its up = where the camera looks) or stays north up,
follows Mario, the star's blip sits in the star's direction (inside the range, then clamped to the rim beyond it);
START opens the big map (the world not drawn, the sharper level DMA'd in), C zooms, the stick pans, A places a
marker that the radar shows and that clears when Mario gets there, Z toggles the game's own pause panel, START goes
back to the game.
usage: test_map.py ROM [OUTDIR]   (the test map: star 0 at (0, 300, -3000), the spawn (0, 0, 1500))"""
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import e64lib as E
from e64lib import H, T

rom = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(E.OUT, "tests", "map")
os.makedirs(out, exist_ok=True)
res = E.Result("map")
STAR = (0, 300, -3000)
RAD_CX, RAD_CY, RAD_HW, RAD_HH = 65.0, 185.0, 42.0, 32.0   # (e64_map.c: the radar's rounded rectangle)


def ms(h):
    b = h.syms["gE64Map"]
    return dict(radarFrames=h.s32(b), north=h.s32(b + 4), radius=h.f32(b + 8), starX=h.s16(b + 0xC), starY=h.s16(b + 0xE),
                starRim=h.s32(b + 0x10), page=h.s32(b + 0x14), viewX=h.f32(b + 0x18), viewZ=h.f32(b + 0x1C), zoom=h.f32(b + 0x20),
                zoomStep=h.s32(b + 0x24), detail=h.s32(b + 0x28), waypoint=h.s32(b + 0x2C), wayX=h.f32(b + 0x30), wayZ=h.f32(b + 0x34),
                mapFrames=h.s32(b + 0x3C), fwdX=h.f32(b + 0x40), fwdZ=h.f32(b + 0x44), radarTiles=h.s32(b + 0x4C), level=h.s32(b + 0x50))


def expected_blip(h, s):
    """where the star's blip belongs (screen pixels), from Mario, the star and the radar's up direction"""
    x, _, z = E.pos(h)
    dx, dz = STAR[0] - x, STAR[2] - z
    fx, fz = s["fwdX"], s["fwdZ"]
    rx, rz = -fz, fx
    k = RAD_HW / s["radius"]
    sx, sy = k * (dx * rx + dz * rz), -k * (dx * fx + dz * fz)
    t = 1.0
    if abs(sx) > RAD_HW - 6:
        t = min(t, (RAD_HW - 6) / abs(sx))
    if abs(sy) > RAD_HH - 6:
        t = min(t, (RAD_HH - 6) / abs(sy))
    rim = t < 1
    sx, sy = sx * t, sy * t
    return RAD_CX + sx, RAD_CY + sy, rim


def check_blip(h, what):
    s = ms(h)
    ex, ey, rim = expected_blip(h, s)
    err = math.hypot(s["starX"] - ex, s["starY"] - ey)
    res.check("%s: the star's blip points at the star" % what, err < 2.5 and bool(s["starRim"]) == rim,
              "blip (%d, %d) expected (%.1f, %.1f) rim %d/%d" % (s["starX"], s["starY"], ex, ey, s["starRim"], rim))


def pixel(img, x, y):
    W, Hh = img.size
    return img.getpixel((int(x * W / 320), int(y * Hh / 240)))[:3]


def script(h):
    from PIL import Image
    yield from E.boot_to_map(h, None, res)
    yield 30
    s0 = ms(h)
    yield 30
    s1 = ms(h)
    res.check("the radar draws every frame", s1["radarFrames"] - s0["radarFrames"] >= 14, "%d frames in 30 VIs" % (s1["radarFrames"] - s0["radarFrames"]))
    res.check("the radar draws map tiles", s1["radarTiles"] > s0["radarTiles"], "%d tiles" % (s1["radarTiles"] - s0["radarTiles"]))
    p = os.path.join(out, "1_radar.png")
    h.screenshot(p)
    img = Image.open(p).convert("RGB")
    rim = pixel(img, RAD_CX + RAD_HW + 1.5, RAD_CY)
    res.check("the radar's frame is drawn (dark)", max(rim) < 60, str(rim))
    # inside: the test map's ground / road colours (not the 3D world's sky or grass)
    inner = pixel(img, RAD_CX - 20, RAD_CY + 10)
    res.check("the map inside the radar", max(inner) < 120, str(inner))
    res.check("the radar's up is the camera's view (unit vector)", abs(math.hypot(s1["fwdX"], s1["fwdZ"]) - 1) < 0.01, "%.3f %.3f" % (s1["fwdX"], s1["fwdZ"]))
    # the spawn faces -z and the camera looks the same way: north is up
    res.check("facing north at the spawn: the radar's up is -z", s1["fwdZ"] < -0.9, "%.3f %.3f" % (s1["fwdX"], s1["fwdZ"]))
    check_blip(h, "at the spawn")

    # follows Mario: somewhere else, turned
    E.set_pos(h, 3000, 0, 3000)
    yield 40
    check_blip(h, "moved")
    E.set_pos(h, 9000, 0, 9000)
    yield 40
    check_blip(h, "far away (the rim)")
    res.check("far away: the star's blip on the edge", ms(h)["starRim"] == 1)
    h.screenshot(os.path.join(out, "2_radar_far.png"))
    # north up
    h.w32(h.syms["gE64Map"] + 4, 1)
    yield 10
    s = ms(h)
    res.check("north-up mode: the radar's up is -z", abs(s["fwdX"]) < 1e-3 and abs(s["fwdZ"] + 1) < 1e-3, "%.3f %.3f" % (s["fwdX"], s["fwdZ"]))
    check_blip(h, "north up")
    h.w32(h.syms["gE64Map"] + 4, 0)
    E.set_pos(h, 0, 0, 1500)
    yield 40

    # the pause map
    yield from T.tap(h, H.START, 3, 20)
    s = ms(h)
    res.check("START opens the big map", s["page"] == 1 and h.s16("sCurrPlayMode") == 2, "page %d play mode %d" % (s["page"], h.s16("sCurrPlayMode")))
    f0 = s["mapFrames"]
    yield 20
    s = ms(h)
    res.check("the big map draws while paused", s["mapFrames"] - f0 >= 8, str(s["mapFrames"] - f0))
    res.check("the sharper map level is loaded", s["detail"] == 1, str(s["detail"]))
    res.check("the big map opens on Mario", abs(s["viewX"]) < 50 and abs(s["viewZ"] - 1500) < 4000, "%.0f %.0f" % (s["viewX"], s["viewZ"]))
    h.screenshot(os.path.join(out, "3_pause_map.png"))
    z0 = s["zoom"]
    yield from T.tap(h, H.U_CBUTTON, 3, 25)
    s = ms(h)
    res.check("C up zooms in", s["zoomStep"] == 2 and s["zoom"] > z0 * 1.5, "step %d zoom %.5f -> %.5f" % (s["zoomStep"], z0, s["zoom"]))
    res.check("zoomed in: the sharper level is drawn", s["level"] == 1, str(s["level"]))
    v0 = (s["viewX"], s["viewZ"])
    for _ in range(5):
        h.press(0, (80, 0))
        yield 1
    h.release()
    yield 4
    s = ms(h)
    res.check("the stick pans the map (right = east)", s["viewX"] > v0[0] + 200 and abs(s["viewZ"] - v0[1]) < 50, "%.0f,%.0f -> %.0f,%.0f" % (v0 + (s["viewX"], s["viewZ"])))
    yield from T.tap(h, H.A, 3, 10)
    s = ms(h)
    res.check("A places a marker at the cursor", s["waypoint"] == 1 and abs(s["wayX"] - s["viewX"]) < 1, "%d %.0f %.0f" % (s["waypoint"], s["wayX"], s["wayZ"]))
    h.screenshot(os.path.join(out, "4_pause_marker.png"))
    way = (s["wayX"], s["wayZ"])
    yield from T.tap(h, H.Z, 3, 15)
    res.check("Z: the game's pause panel", ms(h)["page"] == 2)
    h.screenshot(os.path.join(out, "5_pause_menu.png"))
    yield from T.tap(h, H.Z, 3, 15)
    res.check("Z again: back to the map", ms(h)["page"] == 1)
    yield from T.tap(h, H.START, 3, 30)
    res.check("START: back to the game", ms(h)["page"] == 0 and h.s16("sCurrPlayMode") == 0, "page %d play mode %d" % (ms(h)["page"], h.s16("sCurrPlayMode")))
    a, b = ms(h)["radarFrames"], None
    yield 10
    res.check("the radar again after the pause", ms(h)["radarFrames"] > a)
    st = E.e64_state(h)
    res.check("the page cache is whole again", st["cacheSize"] > 0, str(st["cacheSize"]))
    h.screenshot(os.path.join(out, "6_radar_marker.png"))
    # walk to the marker: it clears
    yield from E.walk_to(h, way[0], way[1], frames=900, radius=200)
    yield 10
    res.check("the marker clears when Mario gets there", ms(h)["waypoint"] == 0, "Mario %s marker %s" % (E.pos(h), way))
    # the pause panel's EXIT COURSE still works through the map (test_flow does it too)


E.run(rom, script)
print("RESULT", "PASS" if res.ok() else "FAIL")
