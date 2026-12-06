"""Contact sheets for the world suite (called by tests/world/world.py).

Per place (out/world/sheets/<id>.jpg), 4 columns of 400x300 tiles:
  row 1  satellite crop (the scene's ground image) | software preview from the top (the blob's own DLs) | overview | roof
  row 2  street0..3 (Mario on a street, camera behind him; mupen64plus + GLideN64)
  row 3  looking up | ares view 0 | ares view 1 (cycle-accurate RDP: fog, detail as on hardware) | the numbers
Index (out/world/index.jpg): one row per place: satellite | top | street0 | street1 | overview, with name + fps.
"""
import json
import os
from PIL import Image, ImageDraw, ImageFont

TW, TH = 400, 300


def font(size):
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


F_LABEL, F_TEXT, F_TITLE = font(15), font(16), font(26)


def tile(path, w=TW, h=TH, square=False):
    im = Image.new("RGB", (w, h), (24, 24, 28))
    if path and os.path.exists(path):
        try:
            src = Image.open(path).convert("RGB")
            if square:
                s = min(w, h)
                src = src.resize((s, s), Image.LANCZOS)
                im.paste(src, ((w - s) // 2, (h - s) // 2))
            else:
                # fill (crop the longer side)
                sw, sh = src.size
                k = max(w / sw, h / sh)
                src = src.resize((max(1, round(sw * k)), max(1, round(sh * k))), Image.LANCZOS)
                im.paste(src, ((w - src.size[0]) // 2, (h - src.size[1]) // 2))
        except Exception:
            pass
    else:
        ImageDraw.Draw(im).text((w // 2 - 30, h // 2), "missing", fill=(160, 60, 60), font=F_LABEL)
    return im


def label(im, text):
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = d.textbbox((6, 4), text, font=F_LABEL)
    d.rectangle((x0 - 3, y0 - 2, x1 + 3, y1 + 2), fill=(0, 0, 0))
    d.text((6, 4), text, fill=(255, 255, 255), font=F_LABEL)
    return im


def place_sheet(pl):
    d = pl.dir
    st = pl.status
    shots = os.path.join(d, "shots")
    ground = os.path.join(pl.scene, "ground.png")
    grid = [
        [(ground, "satellite", True), (os.path.join(d, "preview", "top.png"), "top (software preview)", True),
         (os.path.join(shots, "overview.png"), "overview", False), (os.path.join(shots, "roof.png"), "roof", False)],
        [(os.path.join(shots, "street%d.png" % k), "street %d" % k, False) for k in range(4)],
        [(os.path.join(shots, "up.png"), "looking up", False), (os.path.join(d, "ares", "street0.png"), "ares: street 0", False),
         (os.path.join(d, "ares", "overview.png"), "ares: overview", False), (os.path.join(shots, "hud.png"), "HUD + radar", False)],
    ]
    TOP = 44
    sheet = Image.new("RGB", (TW * 4, TOP + TH * 3), (16, 16, 18))
    dr = ImageDraw.Draw(sheet)
    p = pl.p
    title = "%s  %s" % (pl.id, ("(%.4f, %.4f)" % (p["lat"], p["lon"])) if "lat" in p else "(fixture)")
    dr.text((10, 8), title, fill=(255, 255, 255), font=F_TITLE)
    res = (st.get("shots") or {}).get("result") or {}
    for r, row in enumerate(grid):
        for c, cell in enumerate(row):
            if cell is None:
                continue
            path, name, sq = cell
            key = os.path.basename(path)[:-4]
            extra = (" %.0f fps, %d chunks" % (res[key]["fps"], res[key]["chunks"])) if key in res and res[key].get("fps") else ""
            sheet.paste(label(tile(path, square=sq), name + extra), (c * TW, TOP + r * TH))
    # the numbers
    g, pt, fp = st.get("gen", {}), st.get("play") or {}, st.get("fps") or {}
    s = g.get("stats") or {}
    lines = ["build: %s in %s s" % ("ok" if g.get("ok") else "FAILED", g.get("genSeconds") or g.get("seconds")),
             "triangles %dk, chunks %d, surfaces %d" % (s.get("triangles", 0) / 1000, s.get("chunks", 0), s.get("surfaces", 0)),
             "buildings %d, trees %d" % (s.get("buildings", 0), s.get("trees", 0)),
             "ROM %.1f MB, image %.1f MB, RAM %.2f MB" % (g.get("romBytes", 0) / 1048576, s.get("imageBytes", 0) / 1048576, s.get("ramUse", 0) / 1048576)]
    if pt.get("summary"):
        lines.append("tests: " + ", ".join("%s %s" % (k.replace("_ok", ""), v) for k, v in pt["summary"].items()))
        lines.append("star %s, car %s" % (pt.get("star"), pt.get("car")))
    for k in ("mupen", "ares"):
        f = fp.get(k)
        if f:
            lines.append("%s fps mean %s min %s" % (k, f.get("mean"), f.get("min")))
            lines.append("   " + " ".join("%g" % v["fps"] for v in f.get("views", [])))
            if k == "ares" and f.get("views") and isinstance(f["views"][0].get("rsp"), dict):
                lines.append("   rsp ms " + " ".join("%.0f" % v["rsp"]["mean"] for v in f["views"] if isinstance(v.get("rsp"), dict)))
    c = fp.get("combined")
    if c:
        # (every camera: ares where measured, the fps model's prediction where not, marked *)
        lines.append("fps all views mean %s min %s (* model)" % (c.get("mean"), c.get("min")))
        lines.append("   " + " ".join("%g%s" % (v["fps"], "" if v["src"] == "ares" else "*") for v in c["views"]))
    for n in (pt.get("failures") or []):
        lines.append("FAIL " + n)
    x0, y0 = 3 * TW + 10, TOP + 2 * TH + 8
    for i, ln in enumerate(lines[:15]):
        dr.text((x0, y0 + i * 19), ln[:48], fill=(255, 120, 120) if ln.startswith("FAIL") else (225, 225, 225), font=F_TEXT)
    os.makedirs("out/world/sheets", exist_ok=True)
    sheet.save("out/world/sheets/%s.jpg" % pl.id, quality=88)


def index_sheet(places):
    W, H = 240, 180
    LW = 200
    rows = [pl for pl in places if os.path.exists(os.path.join(pl.dir, "status.json"))]
    sheet = Image.new("RGB", (LW + W * 5, max(1, len(rows)) * H), (16, 16, 18))
    dr = ImageDraw.Draw(sheet)
    for i, pl in enumerate(rows):
        y = i * H
        st = pl.status
        fp = st.get("fps") or {}
        m, a = fp.get("mupen") or {}, fp.get("combined") or fp.get("ares") or {}
        pt = st.get("play") or {}
        txt = [pl.id, "build " + ("ok" if (st.get("gen") or {}).get("ok") else "FAILED"),
               "gen %s s" % ((st.get("gen") or {}).get("genSeconds") or "-"),
               "mupen %s/%s" % (m.get("mean", "-"), m.get("min", "-")), "fps %s/%s" % (a.get("mean", "-"), a.get("min", "-")),
               "tests " + ("FAIL" if pt.get("failures") else ("ok" if pt.get("ok") else "-"))]
        for k, t in enumerate(txt):
            dr.text((8, y + 8 + k * 22), t, fill=(255, 255, 255) if k == 0 else ((255, 120, 120) if "FAIL" in t else (200, 200, 200)), font=F_TEXT)
        cells = [(os.path.join(pl.scene, "ground.png"), True), (os.path.join(pl.dir, "preview", "top.png"), True),
                 (os.path.join(pl.dir, "shots", "street0.png"), False), (os.path.join(pl.dir, "shots", "street1.png"), False),
                 (os.path.join(pl.dir, "shots", "overview.png"), False)]
        for c, (path, sq) in enumerate(cells):
            sheet.paste(tile(path, W, H, sq), (LW + c * W, y))
    sheet.save("out/world/index.jpg", quality=85)
