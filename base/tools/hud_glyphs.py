#!/usr/bin/env python3
"""Earth 64's own HUD glyphs (the letters SM64's HUD font lacks: V, J, Q, X, Z, and a slash), drawn here as
16x16 masks and shaded in the chunky HUD look: a light rim on the top/left edges, a colour body that darkens
towards the bottom, a darker lower/right edge and a dark drop shadow. Original pixels (no game data).

  python3 base/tools/hud_glyphs.py > base/src/earth64/e64_glyphs.h
"""

GLYPHS = {
    # name: (body colour top, body colour bottom, mask rows: 'o' = letter)
    "V": ((120, 230, 255), (0, 120, 230), [
        "................",
        "oooo.....oooo...",
        "oooo.....oooo...",
        "oooo.....oooo...",
        ".oooo...oooo....",
        ".oooo...oooo....",
        ".oooo...oooo....",
        "..oooo.oooo.....",
        "..oooo.oooo.....",
        "..ooooooooo.....",
        "...ooooooo......",
        "...ooooooo......",
        "....ooooo.......",
        "....ooooo.......",
        ".....ooo........",
        "................"]),
    "SLASH": ((255, 255, 200), (230, 170, 0), [
        "................",
        ".........oooo...",
        "........oooo....",
        "........oooo....",
        ".......oooo.....",
        ".......oooo.....",
        "......oooo......",
        "......oooo......",
        ".....oooo.......",
        ".....oooo.......",
        "....oooo........",
        "....oooo........",
        "...oooo.........",
        "...oooo.........",
        "..oooo..........",
        "................"]),
    "J": ((255, 200, 120), (230, 60, 0), [
        "................",
        "......ooooooo...",
        "......ooooooo...",
        ".........oooo...",
        ".........oooo...",
        ".........oooo...",
        ".........oooo...",
        ".........oooo...",
        ".........oooo...",
        "ooooo....oooo...",
        "ooooo....oooo...",
        ".ooooo..oooo....",
        ".ooooooooooo....",
        "..ooooooooo.....",
        "....ooooo.......",
        "................"]),
    "Q": ((255, 160, 255), (170, 0, 200), [
        "................",
        "....ooooo.......",
        "..ooooooooo.....",
        ".ooooooooooo....",
        ".oooo...oooo....",
        "oooo.....oooo...",
        "oooo.....oooo...",
        "oooo.....oooo...",
        "oooo.....oooo...",
        "oooo..oo.oooo...",
        ".oooo.ooooooo...",
        ".oooooooooooo...",
        "..oooooooooo....",
        "....ooooooooo...",
        "..........oooo..",
        "................"]),
    "X": ((200, 255, 140), (40, 170, 0), [
        "................",
        "oooo.....oooo...",
        "ooooo...ooooo...",
        ".ooooo.ooooo....",
        "..ooooooooo.....",
        "...ooooooo......",
        "....ooooo.......",
        "....ooooo.......",
        "...ooooooo......",
        "..ooooooooo.....",
        ".ooooo.ooooo....",
        "ooooo...ooooo...",
        "oooo.....oooo...",
        "oooo.....oooo...",
        "................",
        "................"]),
    "Z": ((255, 140, 140), (210, 0, 30), [
        "................",
        "ooooooooooooo...",
        "ooooooooooooo...",
        "ooooooooooooo...",
        "........oooo....",
        ".......oooo.....",
        "......oooo......",
        ".....oooo.......",
        "....oooo........",
        "...oooo.........",
        "..oooo..........",
        ".oooo...........",
        "ooooooooooooo...",
        "ooooooooooooo...",
        "ooooooooooooo...",
        "................"]),
}

SHADOW = (24, 24, 72)


def rgba5551(r, g, b, a=1):
    return ((r >> 3) << 11) | ((g >> 3) << 6) | ((b >> 3) << 1) | a


def shade(name, top, bottom, rows):
    on = lambda x, y: 0 <= x < 16 and 0 <= y < 16 and rows[y][x] == "o"
    ys = [y for y in range(16) if "o" in rows[y]]
    y0, y1 = min(ys), max(ys)
    out = []
    for y in range(16):
        for x in range(16):
            if on(x, y):
                t = (y - y0) / max(1, y1 - y0)
                c = [round(top[k] + (bottom[k] - top[k]) * t) for k in range(3)]
                if not on(x, y - 1) or not on(x - 1, y):
                    c = [round(v + (255 - v) * 0.7) for v in c]      # light rim
                elif not on(x + 1, y) or not on(x, y + 1):
                    c = [round(v * 0.72) for v in c]                 # darker lower/right edge
                out.append(rgba5551(*c))
            elif on(x - 1, y - 1) or on(x - 1, y) or on(x, y - 1):
                out.append(rgba5551(*SHADOW))                        # drop shadow
            else:
                out.append(0)
    return out


def main():
    print("/* Earth 64's own HUD glyphs (base/tools/hud_glyphs.py): 16x16 RGBA16, original pixels. */")
    for name, (top, bottom, rows) in GLYPHS.items():
        assert len(rows) == 16 and all(len(r) == 16 for r in rows), name
        px = shade(name, top, bottom, rows)
        print("static const u8 sE64Glyph%s[512] __attribute__((aligned(8))) = {" % name)
        for y in range(16):
            print("    " + ", ".join("0x%02X, 0x%02X" % (v >> 8, v & 0xFF) for v in px[y * 16:y * 16 + 16]) + ",")
        print("};")


if __name__ == "__main__":
    main()
