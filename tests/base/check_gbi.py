#!/usr/bin/env python3
"""Checks gbi.py's encoder against the decomp's own gbi.h macros (compiled with the MIPS GCC).
usage: check_gbi.py <decomp tree>"""
import os, subprocess, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gbi as G

tree = sys.argv[1]
C = r'''
#include <ultra64.h>
const Gfx ref[] = {
    gsDPPipeSync(),
    gsDPSetCycleType(G_CYC_2CYCLE),
    gsDPSetRenderMode(G_RM_FOG_SHADE_A, G_RM_AA_ZB_OPA_SURF2),
    gsSPSetGeometryMode(G_FOG),
    gsSPClearGeometryMode(G_LIGHTING),
    gsDPSetCombineMode(G_CC_MODULATERGB, G_CC_PASS2),
    gsSPTexture(0xFFFF, 0xFFFF, 0, G_TX_RENDERTILE, G_ON),
    gsDPLoadTextureBlock(0x0E001000, G_IM_FMT_RGBA, G_IM_SIZ_16b, 32, 32, 0, G_TX_WRAP, G_TX_WRAP, 5, 5, G_TX_NOLOD, G_TX_NOLOD),
    gsSPVertex(0x0E002000, 32, 0),
    gsSP2Triangles(0, 1, 2, 0x0, 0, 2, 3, 0x0),
    gsSP1Triangle(4, 5, 6, 0x0),
    gsDPSetRenderMode(G_RM_AA_ZB_OPA_SURF, G_RM_AA_ZB_OPA_SURF2),
    gsDPSetCombineMode(G_CC_SHADE, G_CC_SHADE),
    gsDPSetEnvColor(1, 2, 3, 4),
    gsSPDisplayList(0x0E003000),
    gsSPEndDisplayList(),
};
'''
d = G.DL()
d.pipe_sync()
d.cycle(G.G_CYC_2CYCLE)
d.render_mode(G.RM_FOG_SHADE_A, G.RM_AA_ZB_OPA_SURF2)
d.geometry(0, G.G_FOG)
d.geometry(G.G_LIGHTING, 0)
Z = G.ZERO
d.combine(G.TEXEL0, Z, G.SHADE, Z, Z, Z, Z, G.SHADE, Z, Z, Z, G.COMBINED, Z, Z, Z, G.COMBINED)
d.texture(0xFFFF, 0xFFFF, 1)
d.load_texture_rgba16(0x0E001000, 32, 32, 5, 5)
d.vtx(0x0E002000, 32)
d.tri2(0, 1, 2, 0, 2, 3)
d.tri1(4, 5, 6)
d.render_mode(G.RM_AA_ZB_OPA_SURF, G.RM_AA_ZB_OPA_SURF2)
d.combine(Z, Z, Z, G.SHADE, Z, Z, Z, G.SHADE, Z, Z, Z, G.SHADE, Z, Z, Z, G.SHADE)
d.env(1, 2, 3, 4)
d.call(0x0E003000)
d.end()
mine = d.bytes()
with tempfile.TemporaryDirectory() as t:
    open(t + "/r.c", "w").write(C)
    cc = os.path.join(os.environ.get("E64_MIPS", ""), "mips64-elf-gcc")
    subprocess.run([cc, "-c", "-march=vr4300", "-mabi=32", "-mno-abicalls", "-G0", "-DF3DEX_GBI_2", "-D_LANGUAGE_C", "-DTARGET_N64",
                    "-I", tree + "/include", "-I", tree + "/include/libc", "-o", t + "/r.o", t + "/r.c"], check=True)
    subprocess.run([os.path.join(os.environ.get("E64_MIPS", ""), "mips64-elf-objcopy"), "-O", "binary", "-j", ".rodata", t + "/r.o", t + "/r.bin"], check=True)
    ref = open(t + "/r.bin", "rb").read()[:len(mine)]
ok = True
for i in range(0, len(mine), 8):
    a, b = mine[i:i + 8], ref[i:i + 8]
    if a != b:
        ok = False
        print("cmd %d: mine %s ref %s" % (i // 8, a.hex(), b.hex()))
print("gbi.py matches gbi.h" if ok else "MISMATCH")
sys.exit(0 if ok else 1)
