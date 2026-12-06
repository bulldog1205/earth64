"""A small F3DEX2 display-list encoder for the base ROM's test blobs (the values of include/PR/gbi.h,
checked against the compiled macros by check_gbi.py)."""
import struct

G_VTX, G_TRI1, G_TRI2, G_DL, G_ENDDL = 0x01, 0x05, 0x06, 0xDE, 0xDF
G_GEOMETRYMODE, G_TEXTURE, G_SETOTHERMODE_H, G_SETOTHERMODE_L = 0xD9, 0xD7, 0xE3, 0xE2
G_RDPPIPESYNC, G_RDPLOADSYNC, G_RDPTILESYNC = 0xE7, 0xE6, 0xE8
G_SETCOMBINE, G_SETTIMG, G_SETTILE, G_LOADBLOCK, G_SETTILESIZE = 0xFC, 0xFD, 0xF5, 0xF3, 0xF2
G_SETENVCOLOR, G_SETPRIMCOLOR = 0xFB, 0xFA

G_ZBUFFER, G_SHADE, G_CULL_BACK, G_FOG, G_LIGHTING = 0x1, 0x4, 0x400, 0x10000, 0x20000
G_SHADING_SMOOTH = 0x200000
G_CYC_1CYCLE, G_CYC_2CYCLE = 0 << 20, 1 << 20
G_TX_WRAP, G_TX_MIRROR, G_TX_CLAMP = 0, 1, 2
G_IM_FMT_RGBA, G_IM_SIZ_16b = 0, 2

# render modes (both cycles)
AA_EN, Z_CMP, Z_UPD, IM_RD, CLR_ON_CVG = 0x8, 0x10, 0x20, 0x40, 0x80
CVG_DST_WRAP, CVG_DST_FULL = 0x100, 0x200
ZMODE_XLU, ZMODE_DEC = 0x800, 0xC00
CVG_X_ALPHA, ALPHA_CVG_SEL, FORCE_BL = 0x1000, 0x2000, 0x4000


def _c1(a, b, c, d):
    return a << 30 | b << 26 | c << 22 | d << 18


def _c2(a, b, c, d):
    return a << 28 | b << 24 | c << 20 | d << 16


CLR_IN, CLR_MEM, CLR_BL, CLR_FOG = 0, 1, 2, 3
A_IN, A_FOG, A_SHADE, BL_0 = 0, 1, 2, 3
BL_1MA, A_MEM, BL_1 = 0, 1, 2
RM_AA_ZB_OPA_SURF = AA_EN | Z_CMP | Z_UPD | IM_RD | ALPHA_CVG_SEL | _c1(CLR_IN, A_IN, CLR_MEM, A_MEM)
RM_AA_ZB_OPA_SURF2 = AA_EN | Z_CMP | Z_UPD | IM_RD | ALPHA_CVG_SEL | _c2(CLR_IN, A_IN, CLR_MEM, A_MEM)
RM_AA_ZB_XLU_SURF2 = AA_EN | Z_CMP | IM_RD | CVG_DST_WRAP | CLR_ON_CVG | FORCE_BL | ZMODE_XLU | _c2(CLR_IN, A_IN, CLR_MEM, BL_1MA)
RM_FOG_SHADE_A = _c1(CLR_FOG, A_SHADE, CLR_IN, BL_1MA)

# combiner inputs
COMBINED, TEXEL0, TEXEL1, PRIMITIVE, SHADE, ENVIRONMENT, ONE = 0, 1, 2, 3, 4, 5, 6
ZERO = "0"


def _mux(v, slot, alpha=False):
    if v == ZERO:
        return {"a": 15, "b": 15, "c": 31, "d": 7}[slot] if not alpha else 7
    return v


def set_combine(a0, b0, c0, d0, Aa0, Ab0, Ac0, Ad0, a1, b1, c1, d1, Aa1, Ab1, Ac1, Ad1):
    m = lambda v, s: _mux(v, s)
    n = lambda v: _mux(v, "a", True)
    w0 = (G_SETCOMBINE << 24 | (m(a0, "a") & 0xF) << 20 | (m(c0, "c") & 0x1F) << 15 | (n(Aa0) & 7) << 12
          | (n(Ac0) & 7) << 9 | (m(a1, "a") & 0xF) << 5 | (m(c1, "c") & 0x1F))
    w1 = ((m(b0, "b") & 0xF) << 28 | (m(b1, "b") & 0xF) << 24 | (n(Aa1) & 7) << 21 | (n(Ac1) & 7) << 18
          | (m(d0, "d") & 7) << 15 | (n(Ab0) & 7) << 12 | (n(Ad0) & 7) << 9 | (m(d1, "d") & 7) << 6
          | (n(Ab1) & 7) << 3 | (n(Ad1) & 7))
    return (w0, w1)


class DL:
    def __init__(self):
        self.cmds = []

    def raw(self, w0, w1=0):
        self.cmds.append((w0 & 0xFFFFFFFF, w1 & 0xFFFFFFFF))

    def pipe_sync(self): self.raw(G_RDPPIPESYNC << 24)
    def end(self): self.raw(G_ENDDL << 24)
    def call(self, addr): self.raw(G_DL << 24, addr)

    def geometry(self, clear, set_):
        self.raw(G_GEOMETRYMODE << 24 | (~clear & 0xFFFFFF), set_)

    def othermode(self, cmd, sft, ln, data):
        self.raw(cmd << 24 | (32 - sft - ln) << 8 | (ln - 1), data)

    def cycle(self, c): self.othermode(G_SETOTHERMODE_H, 20, 2, c)
    def render_mode(self, c0, c1): self.othermode(G_SETOTHERMODE_L, 3, 29, c0 | c1)
    def combine(self, *args): self.raw(*set_combine(*args))
    def env(self, r, g, b, a): self.raw(G_SETENVCOLOR << 24, r << 24 | g << 16 | b << 8 | a)

    def texture(self, s, t, on):
        self.raw(G_TEXTURE << 24 | 0 << 11 | 0 << 8 | (on & 0x7F) << 1, s << 16 | t)

    def load_texture_rgba16(self, addr, w, h, masks, maskt, cms=G_TX_WRAP, cmt=G_TX_WRAP):
        fmt, siz = G_IM_FMT_RGBA, G_IM_SIZ_16b
        self.raw(G_SETTIMG << 24 | fmt << 21 | siz << 19 | 0, addr)
        self.raw(G_SETTILE << 24 | fmt << 21 | siz << 19, 7 << 24 | cmt << 18 | maskt << 14 | cms << 8 | masks << 4)
        self.raw(G_RDPLOADSYNC << 24)
        words = w * 2 // 8
        dxt = ((1 << 11) + words - 1) // words
        self.raw(G_LOADBLOCK << 24, 7 << 24 | (w * h - 1) << 12 | dxt)
        self.pipe_sync()
        line = (w * 2 + 7) >> 3
        self.raw(G_SETTILE << 24 | fmt << 21 | siz << 19 | line << 9, 0 << 24 | cmt << 18 | maskt << 14 | cms << 8 | masks << 4)
        self.raw(G_SETTILESIZE << 24, 0 << 24 | ((w - 1) << 2) << 12 | ((h - 1) << 2))

    def vtx(self, addr, n, v0=0):
        self.raw(G_VTX << 24 | n << 12 | ((v0 + n) & 0x7F) << 1, addr)

    def tri2(self, a, b, c, d, e, f):
        self.raw(G_TRI2 << 24 | a * 2 << 16 | b * 2 << 8 | c * 2, d * 2 << 16 | e * 2 << 8 | f * 2)

    def tri1(self, a, b, c):
        self.raw(G_TRI1 << 24 | a * 2 << 16 | b * 2 << 8 | c * 2)

    def bytes(self):
        return b"".join(struct.pack(">II", a, b) for a, b in self.cmds)


def vtx_bytes(x, y, z, s, t, r, g, b, a=255):
    cl = lambda v: max(-32768, min(32767, int(round(v))))
    return struct.pack(">hhhHhhBBBB", cl(x), cl(y), cl(z), 0, cl(s), cl(t), r, g, b, a)
