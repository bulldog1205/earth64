/**
 * Earth 64: the radar (a round minimap in the bottom-left corner, every frame) and the big map of the pause screen.
 * docs/knowledge/engineering/minimap.md has the design, the formats, the costs and the per-emulator gotchas.
 *
 * The map itself is painted at generation time (web/js/n64/minimap.js): CI8 tiles of 32 x 32 texels (1 texel
 * overlap) with one 256-colour TLUT; level 0 covers the level in <= 8 x 8 tiles and lives in the blob's RAM part,
 * level 1 has twice the texels and stays in the ROM until the game is paused (then it is DMA'd into a piece borrowed
 * from the page cache, while the world is not drawn).
 *
 * Drawing: textured triangles in the HUD's orthographic view (a 1/4 scale in the modelview, so the vertices are in
 * quarter pixels: the RDP's own precision, no jitter while the radar turns). The radar's tiles are clipped to its
 * circle on the CPU (an inscribed 48-gon, Sutherland-Hodgman), so it works the same in every emulator: no
 * framebuffer, depth or combiner tricks. Blips, the arrow, the rim are vertex-coloured triangles.
 */
#include <ultra64.h>

#include "sm64.h"
#include "behavior_data.h"
#include "model_ids.h"
#include "object_fields.h"
#include "audio/external.h"
#include "engine/math_util.h"
#include "engine/graph_node.h"
#include "game/area.h"
#include "game/camera.h"
#include "game/game_init.h"
#include "game/ingame_menu.h"
#include "game/level_update.h"
#include "game/memory.h"
#include "game/object_list_processor.h"
#include "game/save_file.h"
#include "game/segment2.h"
#include "e64.h"

void dma_read(u8 *dest, u8 *srcStart, u8 *srcEnd); // (memory.c)
extern u8 gDialogCharWidths[256];                    // (ingame_menu.c)

struct E64MapState gE64Map;

#define CLAMP(v, lo, hi) ((v) < (lo) ? (lo) : (v) > (hi) ? (hi) : (v))

/* ------------------------------------------------------------------------------------ the look */

#define RAD_CX   65.0f      // the radar: a rounded rectangle, its centre and half sizes (screen pixels, y down)
#define RAD_CY   185.0f
#define RAD_HW   42.0f
#define RAD_HH   32.0f
#define RAD_RC   7.0f       // corner radius (inside the frame)
#define RAD_FW   3.0f       // the frame's width
#define RAD_DIAG 1.27f      // sqrt(HW^2 + HH^2) / HW: the world radius that covers the rectangle
#define CN       48         // the circle's polygon
#define R_WALK   4600.0f    // radar range (units) standing / walking ...
#define R_FAST   9800.0f    // ... and at car speed
#define BIG_TOP  36.0f      // the big map's header and footer bands: their words inside the title-safe area
#define BIG_BOT  200.0f     // (~10 % in from each edge: x 20 .. 300, y 20 .. 216; the menus' scissor is 8 .. 232)

static const u8 cVoid[3] = { 24, 30, 38 };
static const u8 cBlack[3] = { 0, 0, 0 };
static const u8 cWhite[3] = { 255, 255, 255 };
static const u8 cRim[3] = { 18, 20, 24 };
static const u8 cRimLight[3] = { 190, 198, 208 };
static const u8 cStar[3] = { 255, 212, 36 };
static const u8 cStarDark[3] = { 70, 46, 0 };
static const u8 cStarDone[3] = { 150, 156, 164 };
static const u8 cRed[3] = { 236, 44, 44 };
static const u8 cCar[3] = { 70, 150, 255 };
static const u8 cWay[3] = { 236, 72, 196 };
static const u8 cPanel[3] = { 12, 15, 20 };

/* ------------------------------------------------------------------------------------ triangles */

#define BMAXV 32
static Vtx sBV[BMAXV];
static u8 sBT[BMAXV * 2][3];
static s32 sBNV, sBNT;
static f32 sCos[CN], sSin[CN];
static s32 sTrigReady;

static f32 sStarDir[10][2];

static void trig_init(void) {
    s32 k;
    if (sTrigReady) {
        return;
    }
    for (k = 0; k < 10; k++) {
        // (point 0 straight up)
        s16 ang = (s16) (s32) (k * 6554 + 0x8000);
        sStarDir[k][0] = -sins(ang);
        sStarDir[k][1] = coss(ang);
    }
    for (k = 0; k < CN; k++) {
        s16 a = (s16) (s32) (k * (65536 / CN));
        sCos[k] = coss(a);
        sSin[k] = sins(a);
    }
    sTrigReady = TRUE;
}

/* recording into a static display list (the radar's fixed parts, built once): its vertices go here */
static Vtx *sRecVtx;
static s32 sRecN, sRecMax;

static void b_flush(void) {
    Vtx *v;
    s32 i;
    if (sBNV == 0) {
        return;
    }
    if (sRecVtx != NULL) {
        v = sRecN + sBNV <= sRecMax ? sRecVtx + sRecN : NULL;
        sRecN += sBNV;
    } else {
        v = alloc_display_list(sizeof(Vtx) * sBNV);
    }
    if (v != NULL) {
        bcopy(sBV, v, sizeof(Vtx) * sBNV);
        gSPVertex(gDisplayListHead++, VIRTUAL_TO_PHYSICAL(v), sBNV, 0);
        for (i = 0; i + 1 < sBNT; i += 2) {
            gSP2Triangles(gDisplayListHead++, sBT[i][0], sBT[i][1], sBT[i][2], 0, sBT[i + 1][0], sBT[i + 1][1], sBT[i + 1][2], 0);
        }
        if (i < sBNT) {
            gSP1Triangle(gDisplayListHead++, sBT[i][0], sBT[i][1], sBT[i][2], 0);
        }
    }
    sBNV = sBNT = 0;
}

/* room for nv vertices and nt triangles in this batch -> the first new vertex's index */
static s32 b_room(s32 nv, s32 nt) {
    if (sBNV + nv > BMAXV || sBNT + nt > BMAXV * 2) {
        b_flush();
    }
    return sBNV;
}

/* a vertex at screen pixel (x, y) (y down), texel (s, t), colour + alpha */
static void b_v(f32 x, f32 y, f32 s, f32 t, const u8 *c, s32 a) {
    Vtx *v = &sBV[sBNV++];
    v->v.ob[0] = (s16) (x * 4.0f + (x >= 0.0f ? 0.5f : -0.5f));
    v->v.ob[1] = (s16) ((SCREEN_HEIGHT - y) * 4.0f + 0.5f);
    v->v.ob[2] = 0;
    v->v.flag = 0;
    v->v.tc[0] = (s16) (s * 32.0f);
    v->v.tc[1] = (s16) (t * 32.0f);
    v->v.cn[0] = c[0];
    v->v.cn[1] = c[1];
    v->v.cn[2] = c[2];
    v->v.cn[3] = (u8) a;
}

static void b_t(s32 a, s32 b, s32 c) {
    sBT[sBNT][0] = a;
    sBT[sBNT][1] = b;
    sBT[sBNT][2] = c;
    sBNT++;
}

/* a convex polygon (fan from its first point) */
static void poly(const f32 *xy, s32 n, const u8 *c, s32 a) {
    s32 i, v0;
    if (n < 3 || n > BMAXV) {
        return;
    }
    v0 = b_room(n, n - 2);
    for (i = 0; i < n; i++) {
        b_v(xy[2 * i], xy[2 * i + 1], 0, 0, c, a);
    }
    for (i = 1; i + 1 < n; i++) {
        b_t(v0, v0 + i, v0 + i + 1);
    }
}

static void quad(f32 x0, f32 y0, f32 x1, f32 y1, const u8 *c, s32 a) {
    f32 xy[8];
    xy[0] = x0, xy[1] = y0, xy[2] = x1, xy[3] = y0, xy[4] = x1, xy[5] = y1, xy[6] = x0, xy[7] = y1;
    poly(xy, 4, c, a);
}

/* a quad with a vertical colour gradient (top colour / alpha, bottom colour / alpha) */
static void quad_v(f32 x0, f32 y0, f32 x1, f32 y1, const u8 *c0, s32 a0, const u8 *c1, s32 a1) {
    s32 v0 = b_room(4, 2);
    b_v(x0, y0, 0, 0, c0, a0);
    b_v(x1, y0, 0, 0, c0, a0);
    b_v(x1, y1, 0, 0, c1, a1);
    b_v(x0, y1, 0, 0, c1, a1);
    b_t(v0, v0 + 1, v0 + 2);
    b_t(v0, v0 + 2, v0 + 3);
}

/* a thick line */
static void line(f32 x0, f32 y0, f32 x1, f32 y1, f32 w, const u8 *c, s32 a) {
    f32 dx = x1 - x0, dy = y1 - y0, l = sqrtf(dx * dx + dy * dy), xy[8];
    if (l < 0.001f) {
        return;
    }
    dx *= 0.5f * w / l, dy *= 0.5f * w / l;
    xy[0] = x0 - dy, xy[1] = y0 + dx, xy[2] = x1 - dy, xy[3] = y1 + dx;
    xy[4] = x1 + dy, xy[5] = y1 - dx, xy[6] = x0 + dy, xy[7] = y0 - dx;
    poly(xy, 4, c, a);
}

/* a disc (n segments of the circle table: CN / step), as fans of <= 24 segments (a batch holds 32 vertices) */
static void disc(f32 cx, f32 cy, f32 r, const u8 *c, s32 a, s32 step) {
    s32 n = CN / step, k0, k, m, v0;
    for (k0 = 0; k0 < n; k0 += 24) {
        m = MIN(24, n - k0);
        v0 = b_room(m + 2, m);
        b_v(cx, cy, 0, 0, c, a);
        for (k = 0; k <= m; k++) {
            s32 kk = ((k0 + k) % n) * step;
            b_v(cx + r * sCos[kk], cy + r * sSin[kk], 0, 0, c, a);
        }
        for (k = 0; k < m; k++) {
            b_t(v0, v0 + 1 + k, v0 + 2 + k);
        }
    }
}

/* a ring from r0 (colour c0, alpha a0) to r1 (c1, a1): its quads in batches */
static void ring(f32 cx, f32 cy, f32 r0, f32 r1, const u8 *c0, s32 a0, const u8 *c1, s32 a1, s32 step) {
    s32 k, n = CN / step;
    for (k = 0; k < n; k++) {
        s32 k0 = k * step, k1 = ((k + 1) % n) * step, v0 = b_room(4, 2);
        b_v(cx + r0 * sCos[k0], cy + r0 * sSin[k0], 0, 0, c0, a0);
        b_v(cx + r1 * sCos[k0], cy + r1 * sSin[k0], 0, 0, c1, a1);
        b_v(cx + r1 * sCos[k1], cy + r1 * sSin[k1], 0, 0, c1, a1);
        b_v(cx + r0 * sCos[k1], cy + r0 * sSin[k1], 0, 0, c0, a0);
        b_t(v0, v0 + 1, v0 + 2);
        b_t(v0, v0 + 2, v0 + 3);
    }
}

/* ------------------------------------------------------------------------------------ render states */

static Mtx *sQuarter;

/* untextured, vertex colour + alpha, no depth (the modelview scale 1/4: vertices in quarter pixels) */
static void st_begin(void) {
    sQuarter = alloc_display_list(sizeof(Mtx));
    if (sQuarter != NULL) {
        guScale(sQuarter, 0.25f, 0.25f, 1.0f);
        gSPMatrix(gDisplayListHead++, VIRTUAL_TO_PHYSICAL(sQuarter), G_MTX_MODELVIEW | G_MTX_MUL | G_MTX_PUSH);
    }
    gDPPipeSync(gDisplayListHead++);
    gDPSetCycleType(gDisplayListHead++, G_CYC_1CYCLE);
    gSPClearGeometryMode(gDisplayListHead++, G_LIGHTING | G_CULL_BOTH | G_ZBUFFER | G_FOG | G_TEXTURE_GEN | G_TEXTURE_GEN_LINEAR);
    gSPSetGeometryMode(gDisplayListHead++, G_SHADE | G_SHADING_SMOOTH);
    gSPTexture(gDisplayListHead++, 0xFFFF, 0xFFFF, 0, G_TX_RENDERTILE, G_OFF);
    gDPSetTextureLUT(gDisplayListHead++, G_TT_NONE);
    gDPSetCombineMode(gDisplayListHead++, G_CC_SHADE, G_CC_SHADE);
    gDPSetRenderMode(gDisplayListHead++, G_RM_XLU_SURF, G_RM_XLU_SURF2);
}

static void st_shapes(void) {
    b_flush();
    gDPPipeSync(gDisplayListHead++);
    gDPSetTexturePersp(gDisplayListHead++, G_TP_PERSP);
    gDPSetTextureFilter(gDisplayListHead++, G_TF_BILERP);
    gSPTexture(gDisplayListHead++, 0xFFFF, 0xFFFF, 0, G_TX_RENDERTILE, G_OFF);
    gDPSetTextureLUT(gDisplayListHead++, G_TT_NONE);
    gDPSetCombineMode(gDisplayListHead++, G_CC_SHADE, G_CC_SHADE);
    gDPSetRenderMode(gDisplayListHead++, G_RM_XLU_SURF, G_RM_XLU_SURF2);
}

/* the map's tiles: CI8 + the 256-colour TLUT, bilinear, opaque */
static void st_map(const struct E64Map *map) {
    b_flush();
    gDPPipeSync(gDisplayListHead++);
    gSPTexture(gDisplayListHead++, 0xFFFF, 0xFFFF, 0, G_TX_RENDERTILE, G_ON);
    gDPSetCombineMode(gDisplayListHead++, G_CC_DECALRGB, G_CC_DECALRGB);
    gDPSetRenderMode(gDisplayListHead++, G_RM_OPA_SURF, G_RM_OPA_SURF2);
    gDPSetTextureFilter(gDisplayListHead++, G_TF_BILERP);
    gDPSetTexturePersp(gDisplayListHead++, G_TP_PERSP);
    gDPSetTextureLUT(gDisplayListHead++, G_TT_RGBA16);
    gDPLoadTLUT_pal256(gDisplayListHead++, VIRTUAL_TO_PHYSICAL(segmented_to_virtual((void *) map->tlut)));
}

static void load_tile(const u8 *tex) {
    b_flush();
    gDPLoadTextureBlock(gDisplayListHead++, VIRTUAL_TO_PHYSICAL(tex), G_IM_FMT_CI, G_IM_SIZ_8b, 32, 32, 0,
                        G_TX_CLAMP | G_TX_NOMIRROR, G_TX_CLAMP | G_TX_NOMIRROR, 5, 5, G_TX_NOLOD, G_TX_NOLOD);
}

/* back to what the HUD / menus expect */
static void st_end(void) {
    b_flush();
    gDPPipeSync(gDisplayListHead++);
    gDPSetTextureLUT(gDisplayListHead++, G_TT_NONE);
    gDPSetTextureFilter(gDisplayListHead++, G_TF_BILERP);
    gDPSetTexturePersp(gDisplayListHead++, G_TP_PERSP);
    gSPTexture(gDisplayListHead++, 0xFFFF, 0xFFFF, 0, G_TX_RENDERTILE, G_OFF);
    gDPSetCombineMode(gDisplayListHead++, G_CC_SHADE, G_CC_SHADE);
    gDPSetRenderMode(gDisplayListHead++, G_RM_AA_ZB_OPA_SURF, G_RM_AA_ZB_OPA_SURF2);
    gSPSetGeometryMode(gDisplayListHead++, G_ZBUFFER | G_SHADE | G_SHADING_SMOOTH | G_CULL_BACK | G_LIGHTING);
    gDPSetEnvColor(gDisplayListHead++, 255, 255, 255, 255);
    if (sQuarter != NULL) {
        gSPPopMatrix(gDisplayListHead++, G_MTX_MODELVIEW);
        sQuarter = NULL;
    }
}

/* ------------------------------------------------------------------------------------ text (the menu font) */

/* ASCII -> the game's text, with a few symbols: '*' star, '/' slash, ':' colon, and the button glyphs
   \x01 [A], \x02 [B], \x03 [C], \x04 [Z], \x05 [R], \x06 up, \x07 down */
static void enc(u8 *dst, const char *src, s32 max) {
    s32 i;
    for (i = 0; i < max - 1 && src[i] != '\0'; i++) {
        char ch = src[i];
        u8 v = 0x9E;
        if (ch >= '0' && ch <= '9') v = ch - '0';
        else if (ch >= 'A' && ch <= 'Z') v = 0x0A + ch - 'A';
        else if (ch >= 'a' && ch <= 'z') v = 0x24 + ch - 'a';
        else if (ch == '\'') v = 0x3E;
        else if (ch == '.') v = 0x3F;
        else if (ch == ',') v = 0x6F;
        else if (ch == '-') v = 0x9F;
        else if (ch == '*') v = 0xFA;
        else if (ch == '/') v = 0xD0;
        else if (ch == ':') v = 0xE6;
        else if (ch == '!') v = 0xF2;
        else if (ch == '&') v = 0xE5;
        else if (ch >= 1 && ch <= 5) v = 0x54 + ch - 1;
        else if (ch == 6) v = 0x50;
        else if (ch == 7) v = 0x51;
        dst[i] = v;
    }
    dst[i] = 0xFF;
}

static s32 text_width(const u8 *s) {
    s32 w = 0;
    while (*s != 0xFF) {
        w += gDialogCharWidths[*s++];
    }
    return w;
}

/* text at (x, y) (screen pixels, y down = the text's top), with a 1 px shadow */
static void text_at(s32 x, s32 y, const u8 *s, const u8 *c, s32 a) {
    s32 yy = SCREEN_HEIGHT - y - 10;
    gDPSetEnvColor(gDisplayListHead++, 0, 0, 0, a * 3 / 4);
    print_generic_string(x + 1, yy - 1, s);
    gDPSetEnvColor(gDisplayListHead++, c[0], c[1], c[2], a);
    print_generic_string(x, yy, s);
}

static void texts_begin(void) {
    b_flush();
    gSPDisplayList(gDisplayListHead++, dl_ia_text_begin);
}

static void texts_end(void) {
    gSPDisplayList(gDisplayListHead++, dl_ia_text_end);
}

/* ------------------------------------------------------------------------------------ the map's data */

static const struct E64Map *map_get(void) {
    const struct E64Header *h = gE64.header;
    if (h == NULL || gE64.loaded != 1 || h->version < 3 || h->map == 0 || (h->map >> 24) != E64_BLOB_SEGMENT) {
        return NULL;
    }
    {
        const struct E64Map *m = segmented_to_virtual((void *) h->map);
        if (m->version != 1 || m->tile != 32 || m->level[0].nx == 0 || m->level[0].nx > 16 || m->level[0].nz > 16) {
            return NULL;
        }
        return m;
    }
}

/* what is on the map: stars, red coins, cars (scanned from the object pool, once a frame) */
#define MAX_BLIPS 24
struct Blip {
    f32 x, y, z;
    s16 yaw;
    u8 kind;    // 0 star, 1 collected star, 2 red coin, 3 car
    u8 pad;
};
static struct Blip sBlips[MAX_BLIPS];
static s32 sBlipCount, sStarTotal;
static u32 sScanFrame = 0xFFFFFFFF;

static void scan_objects(void) {
    const BehaviorScript *bStar = segmented_to_virtual(bhvStar), *bStarSpawn = segmented_to_virtual(bhvStarSpawnCoordinates);
    const BehaviorScript *bRed = segmented_to_virtual(bhvRedCoin), *bCar = segmented_to_virtual(bhvE64Car);
    const BehaviorScript *bHidden = segmented_to_virtual(bhvHiddenRedCoinStar);
    struct GraphNode *ghost = gLoadedGraphNodes[MODEL_TRANSPARENT_STAR];
    s32 i, n = 0, stars = 0, red = 0;

    // (every 4th frame: the blips stand still -- the one car that moves is the one Mario drives, not a blip)
    if (sScanFrame != 0xFFFFFFFF && gGlobalTimer - sScanFrame < 4 && gGlobalTimer >= sScanFrame) {
        return;
    }
    sScanFrame = gGlobalTimer;
    for (i = 0; i < OBJECT_POOL_CAPACITY; i++) {
        struct Object *ob = &gObjectPool[i];
        s32 kind = -1;
        if (!(ob->activeFlags & ACTIVE_FLAG_ACTIVE)) {
            continue;
        }
        if (ob->behavior == bStar || ob->behavior == bStarSpawn) {
            kind = (ghost != NULL && ob->header.gfx.sharedChild == ghost) ? 1 : 0;
            stars++;
        } else if (ob->behavior == bHidden) {
            red = 1;
        } else if (ob->behavior == bRed) {
            kind = 2;
        } else if (ob->behavior == bCar) {
            kind = 3;
            if (gMarioState->action == ACT_E64_DRIVE && ob == e64_car_object()) {
                kind = -1; // (the car Mario drives is the arrow)
            }
        }
        if (kind >= 0 && n < MAX_BLIPS) {
            sBlips[n].x = ob->oPosX, sBlips[n].y = ob->oPosY, sBlips[n].z = ob->oPosZ;
            sBlips[n].yaw = ob->oFaceAngleYaw;
            sBlips[n].kind = kind;
            n++;
        }
    }
    sBlipCount = n;
    sStarTotal = stars + red;
}

/* ------------------------------------------------------------------------------------ icons */

/* a five-pointed star (outer radius r) */
static void icon_star(f32 x, f32 y, f32 r, const u8 *fill, const u8 *edge, s32 a) {
    s32 pass, k;
    for (pass = 0; pass < 2; pass++) {
        f32 ro = pass == 0 ? r + 1.3f : r, ri = ro * 0.47f;
        const u8 *c = pass == 0 ? edge : fill;
        s32 v0 = b_room(11, 10);
        b_v(x, y, 0, 0, c, a);
        for (k = 0; k < 10; k++) {
            f32 rr = (k & 1) ? ri : ro;
            b_v(x + rr * sStarDir[k][0], y + rr * sStarDir[k][1], 0, 0, c, a);
        }
        for (k = 0; k < 10; k++) {
            b_t(v0, v0 + 1 + k, v0 + 1 + (k + 1) % 10);
        }
    }
}

static void icon_coin(f32 x, f32 y, f32 r, s32 a) {
    disc(x, y, r + 1.1f, cWhite, a, 8);
    disc(x, y, r, cRed, a, 8);
}

/* a car: a small rounded box along its heading (dx, dy = its nose on screen) */
static void icon_car(f32 x, f32 y, f32 dx, f32 dy, f32 s, s32 a) {
    f32 xy[8], l = 1.9f * s, w = 1.15f * s;
    s32 pass;
    for (pass = 0; pass < 2; pass++) {
        f32 L = l + (pass ? 0 : 1.0f), Wd = w + (pass ? 0 : 1.0f);
        xy[0] = x + dx * L - dy * Wd, xy[1] = y + dy * L + dx * Wd;
        xy[2] = x + dx * L + dy * Wd, xy[3] = y + dy * L - dx * Wd;
        xy[4] = x - dx * L + dy * Wd, xy[5] = y - dy * L - dx * Wd;
        xy[6] = x - dx * L - dy * Wd, xy[7] = y - dy * L + dx * Wd;
        poly(xy, 4, pass ? cCar : cWhite, a);
    }
}

/* the waypoint: a diamond pin */
static void icon_way(f32 x, f32 y, f32 r, s32 a) {
    f32 xy[8];
    s32 pass;
    for (pass = 0; pass < 2; pass++) {
        f32 rr = pass ? r : r + 1.3f;
        xy[0] = x, xy[1] = y - rr, xy[2] = x + rr * 0.8f, xy[3] = y, xy[4] = x, xy[5] = y + rr, xy[6] = x - rr * 0.8f, xy[7] = y;
        poly(xy, 4, pass ? cWay : cWhite, a);
    }
    disc(x, y, r * 0.3f, cWhite, a, 8);
}

/* Mario: an arrow pointing (dx, dy) */
static void icon_arrow(f32 x, f32 y, f32 dx, f32 dy, f32 s) {
    s32 pass;
    for (pass = 0; pass < 2; pass++) {
        f32 k = pass ? s : s * 1.45f, px = -dy, py = dx;
        f32 tx = x + dx * 6.0f * k, ty = y + dy * 6.0f * k;
        f32 rx = x - dx * 4.4f * k + px * 4.3f * k, ry = y - dy * 4.4f * k + py * 4.3f * k;
        f32 lx = x - dx * 4.4f * k - px * 4.3f * k, ly = y - dy * 4.4f * k - py * 4.3f * k;
        f32 nx = x - dx * 1.2f * k, ny = y - dy * 1.2f * k;
        const u8 *c = pass ? cWhite : cBlack;
        s32 a = pass ? 255 : 200, v0 = b_room(4, 2);
        if (!pass) {
            // (the outline a bit behind: the tip stays sharp)
            tx += dx * 0.6f, ty += dy * 0.6f;
        }
        b_v(tx, ty, 0, 0, c, a);
        b_v(rx, ry, 0, 0, c, a);
        b_v(nx, ny, 0, 0, c, a);
        b_v(lx, ly, 0, 0, c, a);
        b_t(v0, v0 + 1, v0 + 2);
        b_t(v0, v0 + 2, v0 + 3);
    }
}

/* an upright "N" */
static void icon_n(f32 x, f32 y, f32 h, const u8 *c, s32 a) {
    f32 w = h * 0.62f, t = h * 0.21f;
    line(x - w / 2, y + h / 2, x - w / 2, y - h / 2, t, c, a);
    line(x - w / 2, y - h / 2, x + w / 2, y + h / 2, t, c, a);
    line(x + w / 2, y + h / 2, x + w / 2, y - h / 2, t, c, a);
}

/* ------------------------------------------------------------------------------------ the icon atlas */

/* The blips are texture rectangles from one 64 x 16 RGBA32 atlas (painted once, anti-aliased, at the first frame):
   no vertices, one texture load for all of them (drawn as triangles they cost ~0.8 ms of CPU a frame in ares) */
enum { IC_STAR, IC_STAR_DONE, IC_WAY, IC_N, IC_COIN, IC_COIN_S, IC_CAR, IC_UP, IC_DOWN, IC_COUNT };
static const u8 sIcon[IC_COUNT][4] = {    // x, y, w, h in the atlas
    { 0, 0, 13, 13 }, { 13, 0, 11, 11 }, { 24, 0, 11, 13 }, { 35, 0, 13, 13 },
    { 48, 0, 7, 7 }, { 55, 0, 5, 5 }, { 48, 8, 8, 6 }, { 56, 6, 7, 5 }, { 56, 11, 7, 5 },
};
static u32 sAtlas[16 * 64] __attribute__((aligned(16)));
static s32 sAtlasReady;

static s32 in_poly(const f32 *xy, s32 n, f32 x, f32 y) {
    s32 i, j, c = 0;
    for (i = 0, j = n - 1; i < n; j = i++) {
        f32 yi = xy[2 * i + 1], yj = xy[2 * j + 1];
        if ((yi > y) != (yj > y) && x < (xy[2 * j] - xy[2 * i]) * (y - yi) / (yj - yi) + xy[2 * i]) {
            c = 1 - c;
        }
    }
    return c;
}

static f32 seg_dist(f32 x, f32 y, f32 ax, f32 ay, f32 bx, f32 by) {
    f32 dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 > 0.0f ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0.0f;
    t = t < 0.0f ? 0.0f : t > 1.0f ? 1.0f : t;
    dx = x - (ax + t * dx), dy = y - (ay + t * dy);
    return sqrtf(dx * dx + dy * dy);
}

/* one sample of icon `id` at (x, y) (pixels from its cell's centre): its colour, or FALSE (transparent) */
static s32 icon_sample(s32 id, f32 x, f32 y, u8 *c) {
    f32 xy[20], d = sqrtf(x * x + y * y);
    s32 k;
    switch (id) {
        case IC_STAR:
        case IC_STAR_DONE: {
            f32 ro = id == IC_STAR ? 4.9f : 3.9f;
            for (k = 0; k < 10; k++) {
                f32 rr = (k & 1) ? ro * 0.48f : ro;
                xy[2 * k] = rr * sStarDir[k][0], xy[2 * k + 1] = rr * sStarDir[k][1] + 0.4f;
            }
            if (in_poly(xy, 10, x, y)) {
                bcopy(id == IC_STAR ? cStar : cStarDone, c, 3);
                if (id == IC_STAR && x + y < -2.2f) {
                    c[0] = 255, c[1] = 242, c[2] = 150; // (a lighter upper left: a hint of shine)
                }
                return TRUE;
            }
            for (k = 0; k < 20; k++) {
                xy[k] *= 1.32f;
            }
            if (in_poly(xy, 10, x, y)) {
                bcopy(id == IC_STAR ? cStarDark : cRim, c, 3);
                return TRUE;
            }
            return FALSE;
        }
        case IC_WAY:
            if (ABS(x) * 1.25f + ABS(y) < 4.2f) {
                bcopy(d < 1.3f ? cWhite : cWay, c, 3);
                return TRUE;
            }
            if (ABS(x) * 1.25f + ABS(y) < 5.8f) {
                bcopy(cWhite, c, 3);
                return TRUE;
            }
            return FALSE;
        case IC_N:
            if (d > 6.2f) {
                return FALSE;
            }
            if (d > 5.0f) {
                bcopy(cRimLight, c, 3);
                return TRUE;
            }
            if (seg_dist(x, y, -1.8f, 2.5f, -1.8f, -2.5f) < 0.75f || seg_dist(x, y, -1.8f, -2.5f, 1.8f, 2.5f) < 0.75f
                || seg_dist(x, y, 1.8f, 2.5f, 1.8f, -2.5f) < 0.75f) {
                bcopy(cWhite, c, 3);
                return TRUE;
            }
            bcopy(cRim, c, 3);
            return TRUE;
        case IC_COIN:
        case IC_COIN_S: {
            f32 r = id == IC_COIN ? 2.2f : 1.4f;
            if (d < r) {
                bcopy(cRed, c, 3);
                if (x + y < -r * 0.6f) {
                    c[1] = 120, c[2] = 110;
                }
                return TRUE;
            }
            if (d < r + 1.0f) {
                bcopy(cWhite, c, 3);
                return TRUE;
            }
            return FALSE;
        }
        case IC_CAR:
            if (ABS(x) < 2.4f && ABS(y) < 1.5f) {
                bcopy(cCar, c, 3);
                return TRUE;
            }
            if (ABS(x) < 3.4f && ABS(y) < 2.5f && ABS(x) + ABS(y) < 5.2f) {
                bcopy(cWhite, c, 3);
                return TRUE;
            }
            return FALSE;
        case IC_UP:
        case IC_DOWN: {
            f32 sg = id == IC_UP ? 1.0f : -1.0f;
            f32 d1 = seg_dist(x, y, -2.4f, sg * 1.1f, 0.0f, -sg * 1.1f), d2 = seg_dist(x, y, 0.0f, -sg * 1.1f, 2.4f, sg * 1.1f);
            if (MIN(d1, d2) < 0.7f) {
                bcopy(cWhite, c, 3);
                return TRUE;
            }
            if (MIN(d1, d2) < 1.5f) {
                bcopy(cBlack, c, 3);
                return TRUE;
            }
            return FALSE;
        }
    }
    return FALSE;
}

static void atlas_init(void) {
    s32 id, x, y, a, b;
    if (sAtlasReady) {
        return;
    }
    trig_init();
    bzero(sAtlas, sizeof(sAtlas));
    for (id = 0; id < IC_COUNT; id++) {
        const u8 *ic = sIcon[id];
        for (y = 0; y < ic[3]; y++) {
            for (x = 0; x < ic[2]; x++) {
                s32 r = 0, g = 0, bl = 0, n = 0;
                for (a = 0; a < 4; a++) {
                    for (b = 0; b < 4; b++) {
                        u8 c[3];
                        f32 px = x + (b + 0.5f) / 4.0f - ic[2] * 0.5f, py = y + (a + 0.5f) / 4.0f - ic[3] * 0.5f;
                        if (icon_sample(id, px, py, c)) {
                            r += c[0], g += c[1], bl += c[2], n++;
                        }
                    }
                }
                if (n != 0) {
                    sAtlas[(ic[1] + y) * 64 + ic[0] + x] = ((u32) (r / n) << 24) | ((g / n) << 16) | ((bl / n) << 8) | (n * 255 / 16);
                }
            }
        }
    }
    osWritebackDCache(sAtlas, sizeof(sAtlas));
    sAtlasReady = TRUE;
}

static void st_icons(void) {
    b_flush();
    atlas_init();
    gDPPipeSync(gDisplayListHead++);
    gDPSetTextureLUT(gDisplayListHead++, G_TT_NONE);
    gDPSetTexturePersp(gDisplayListHead++, G_TP_NONE);
    gDPSetTextureFilter(gDisplayListHead++, G_TF_POINT);
    gDPSetCombineMode(gDisplayListHead++, G_CC_DECALRGBA, G_CC_DECALRGBA);
    gDPSetRenderMode(gDisplayListHead++, G_RM_XLU_SURF, G_RM_XLU_SURF2);
    gDPLoadTextureBlock(gDisplayListHead++, VIRTUAL_TO_PHYSICAL(sAtlas), G_IM_FMT_RGBA, G_IM_SIZ_32b, 64, 16, 0,
                        G_TX_CLAMP | G_TX_NOMIRROR, G_TX_CLAMP | G_TX_NOMIRROR, G_TX_NOMASK, G_TX_NOMASK, G_TX_NOLOD, G_TX_NOLOD);
}

/* an icon centred on (x, y) (screen pixels), at whole pixels: crisp in every emulator */
static void icon(s32 id, f32 x, f32 y) {
    const u8 *ic = sIcon[id];
    s32 x0 = (s32) (x - ic[2] * 0.5f + 0.5f + 64.0f) - 64, y0 = (s32) (y - ic[3] * 0.5f + 0.5f + 64.0f) - 64;
    if (x0 < 0 || y0 < 0 || x0 + ic[2] > SCREEN_WIDTH || y0 + ic[3] > SCREEN_HEIGHT) {
        return;
    }
    gSPTextureRectangle(gDisplayListHead++, x0 << 2, y0 << 2, (x0 + ic[2]) << 2, (y0 + ic[3]) << 2, G_TX_RENDERTILE,
                        ic[0] << 5, ic[1] << 5, 1 << 10, 1 << 10);
}

/* ------------------------------------------------------------------------------------ the radar */

struct PV {
    f32 x, y, s, t;
};

static void emit_poly(const struct PV *p, s32 n) {
    s32 i, v0;
    if (n < 3) {
        return;
    }
    if (n > BMAXV) {
        n = BMAXV;
    }
    v0 = b_room(n, n - 2);
    for (i = 0; i < n; i++) {
        b_v(p[i].x, p[i].y, p[i].s, p[i].t, cWhite, 255);
    }
    for (i = 1; i + 1 < n; i++) {
        b_t(v0, v0 + i, v0 + i + 1);
    }
}

/* world (x, z) -> radar screen; fwd = the map's up direction, right = its right */
static f32 sMX, sMZ, sFX, sFZ, sRX, sRZ, sK;

static void to_radar(f32 x, f32 z, f32 *sx, f32 *sy) {
    f32 dx = x - sMX, dz = z - sMZ;
    *sx = RAD_CX + sK * (dx * sRX + dz * sRZ);
    *sy = RAD_CY - sK * (dx * sFX + dz * sFZ);
}

/* The map's tiles as turned quads, cut to the radar's rectangle by the RDP's scissor (free, the same in every
   emulator); the frame drawn over it rounds the corners. (A round radar cut on the CPU cost ~1.1 ms a frame in ares:
   Sutherland-Hodgman against a 20-gon for every edge tile.) */
static void radar_tiles(const struct E64Map *map, f32 R) {
    const struct E64MapLevel *L = &map->level[0];
    const u8 *tiles = segmented_to_virtual((void *) L->tiles);
    f32 span = 31.0f * L->upt, Rb = R * RAD_DIAG;
    s32 i0 = (s32) ((sMX - Rb - L->minX) / span), i1 = (s32) ((sMX + Rb - L->minX) / span);
    s32 j0 = (s32) ((sMZ - Rb - L->minZ) / span), j1 = (s32) ((sMZ + Rb - L->minZ) / span);
    s32 i, j, q;
    struct PV pa[4];

    i0 = MAX(i0, 0), j0 = MAX(j0, 0), i1 = MIN(i1, L->nx - 1), j1 = MIN(j1, L->nz - 1);
    st_map(map);
    gDPSetScissor(gDisplayListHead++, G_SC_NON_INTERLACE, (s32) (RAD_CX - RAD_HW), (s32) (RAD_CY - RAD_HH),
                  (s32) (RAD_CX + RAD_HW), (s32) (RAD_CY + RAD_HH));
    for (j = j0; j <= j1; j++) {
        for (i = i0; i <= i1; i++) {
            f32 x0 = L->minX + i * span, z0 = L->minZ + j * span, x1 = x0 + span, z1 = z0 + span;
            f32 qx = sMX < x0 ? x0 - sMX : sMX > x1 ? sMX - x1 : 0.0f;
            f32 qz = sMZ < z0 ? z0 - sMZ : sMZ > z1 ? sMZ - z1 : 0.0f;
            f32 lo = 1e9f, hi = -1e9f, top = 1e9f, bot = -1e9f;
            if (qx * qx + qz * qz >= Rb * Rb) {
                continue;
            }
            to_radar(x0, z0, &pa[0].x, &pa[0].y), pa[0].s = 0.0f, pa[0].t = 0.0f;
            to_radar(x1, z0, &pa[1].x, &pa[1].y), pa[1].s = 31.0f, pa[1].t = 0.0f;
            to_radar(x1, z1, &pa[2].x, &pa[2].y), pa[2].s = 31.0f, pa[2].t = 31.0f;
            to_radar(x0, z1, &pa[3].x, &pa[3].y), pa[3].s = 0.0f, pa[3].t = 31.0f;
            for (q = 0; q < 4; q++) {
                lo = MIN(lo, pa[q].x), hi = MAX(hi, pa[q].x), top = MIN(top, pa[q].y), bot = MAX(bot, pa[q].y);
            }
            if (hi <= RAD_CX - RAD_HW || lo >= RAD_CX + RAD_HW || bot <= RAD_CY - RAD_HH || top >= RAD_CY + RAD_HH) {
                continue;
            }
            load_tile(tiles + (j * L->nx + i) * 1024);
            emit_poly(pa, 4);
            b_flush();
            gE64Map.radarTiles++;
        }
    }
    gDPPipeSync(gDisplayListHead++);
    gDPSetScissor(gDisplayListHead++, G_SC_NON_INTERLACE, 0, BORDER_HEIGHT, SCREEN_WIDTH, SCREEN_HEIGHT - BORDER_HEIGHT);
}

/* a point (dx, dy) from the radar's centre, kept `margin` inside its edge -> TRUE when it was beyond */
static s32 rect_clamp(f32 *dx, f32 *dy, f32 margin) {
    f32 t = 1.0f, ax = ABS(*dx), ay = ABS(*dy);
    if (ax > RAD_HW - margin) {
        t = MIN(t, (RAD_HW - margin) / ax);
    }
    if (ay > RAD_HH - margin) {
        t = MIN(t, (RAD_HH - margin) / ay);
    }
    *dx *= t, *dy *= t;
    return t < 1.0f;
}

/* a blip on the radar: clamped to the edge when beyond it (along its direction) -> TRUE when it was */
static s32 radar_pos(f32 x, f32 z, f32 margin, f32 *sx, f32 *sy) {
    f32 dx, dy;
    s32 out;
    to_radar(x, z, sx, sy);
    dx = *sx - RAD_CX, dy = *sy - RAD_CY;
    out = rect_clamp(&dx, &dy, margin);
    *sx = RAD_CX + dx, *sy = RAD_CY + dy;
    return out;
}

static void radar_blips(void) {
    s32 i, pass, firstStar = TRUE;
    f32 sx, sy;
    struct MarioState *m = gMarioState;
    static f32 ptr[MAX_BLIPS][2];   // stars beyond the range: their pointers (triangles, after the icons)
    s32 nptr = 0;

    gE64Map.starX = gE64Map.starY = 0;
    gE64Map.starRim = 0;
    st_icons();
    // cars, red coins, the waypoint below; stars on top
    for (pass = 0; pass < 4; pass++) {
        if (pass == 2) {
            if (gE64Map.waypoint) {
                radar_pos(gE64Map.wayX, gE64Map.wayZ, 6.0f, &sx, &sy);
                icon(IC_WAY, sx, sy);
            }
            continue;
        }
        for (i = 0; i < sBlipCount; i++) {
            struct Blip *b = &sBlips[i];
            if ((pass == 0 && b->kind != 3) || (pass == 1 && b->kind != 2) || (pass == 3 && b->kind > 1)) {
                continue;
            }
            if (b->kind == 3) {
                if (!radar_pos(b->x, b->z, 4.0f, &sx, &sy)) {
                    icon(IC_CAR, sx, sy); // (cars only when near)
                }
            } else if (b->kind == 2) {
                // (red coins a little beyond the range sit on the edge; far ones are left out: no clutter)
                f32 dx = b->x - sMX, dz = b->z - sMZ;
                if (dx * dx + dz * dz < sqr(gE64Map.radius * 2.2f)) {
                    icon(radar_pos(b->x, b->z, 3.0f, &sx, &sy) ? IC_COIN_S : IC_COIN, sx, sy);
                }
            } else {
                s32 rim = radar_pos(b->x, b->z, 6.0f, &sx, &sy);
                f32 dy = b->y - m->pos[1];
                if (rim && b->kind == 0 && nptr < MAX_BLIPS) {
                    ptr[nptr][0] = sx, ptr[nptr][1] = sy, nptr++;
                }
                icon(b->kind == 0 ? IC_STAR : IC_STAR_DONE, sx, sy);
                if (b->kind == 0 && (dy > 450.0f || dy < -450.0f)) {
                    icon(dy > 0.0f ? IC_UP : IC_DOWN, sx, dy > 0.0f ? sy - 8.5f : sy + 8.5f);
                }
                if (b->kind == 0 && firstStar) {
                    gE64Map.starX = (s16) sx, gE64Map.starY = (s16) sy, gE64Map.starRim = rim;
                    firstStar = FALSE;
                }
            }
        }
    }
    // the stars beyond the range: a little pointer past each, out to the rim
    st_shapes();
    for (i = 0; i < nptr; i++) {
        f32 ux = ptr[i][0] - RAD_CX, uy = ptr[i][1] - RAD_CY, l = sqrtf(ux * ux + uy * uy), xy[6];
        sx = ptr[i][0], sy = ptr[i][1];
        ux /= l, uy /= l;
        xy[0] = sx + ux * 9.0f, xy[1] = sy + uy * 9.0f;
        xy[2] = sx + ux * 5.6f - uy * 2.7f, xy[3] = sy + uy * 5.6f + ux * 2.7f;
        xy[4] = sx + ux * 5.6f + uy * 2.7f, xy[5] = sy + uy * 5.6f - ux * 2.7f;
        poly(xy, 3, cStar, 255);
    }
}

/* the radar's fixed parts (they never move): recorded once into static display lists -- drawing their ~600 vertices
   every frame cost ~2.5 ms of CPU in ares. Under the map: the soft shadow and the void; over it: the darker inner
   edge, the rim and its light outer line. */
static Gfx sRadarUnder[96], sRadarOver[256];
static Vtx sRadarUnderV[160], sRadarOverV[512];
static s32 sRadarStatic;

/* a point of a rounded rectangle's outline (half sizes hw, hh, corner radius r): k of 4 * (RR_M + 1), clockwise from
   the top right corner (screen y down) */
#define RR_M 5
static void rr_point(s32 k, f32 hw, f32 hh, f32 r, f32 *x, f32 *y) {
    s32 c = k / (RR_M + 1), j = k % (RR_M + 1);
    s16 a = (s16) (s32) (c * 0x4000 + j * (0x4000 / RR_M) - 0x4000);
    f32 cx = (c == 0 || c == 1) ? hw - r : -(hw - r), cy = (c == 1 || c == 2) ? hh - r : -(hh - r);
    // (sins / coss: angle a from +x towards +y = down)
    *x = RAD_CX + cx + r * coss(a);
    *y = RAD_CY + cy + r * sins(a);
}

/* a band between two rounded rectangles around the radar's centre */
static void rr_ring(f32 hw0, f32 hh0, f32 r0, f32 hw1, f32 hh1, f32 r1, f32 ox, f32 oy, const u8 *c0, s32 a0, const u8 *c1, s32 a1) {
    s32 k, n = 4 * (RR_M + 1);
    for (k = 0; k < n; k++) {
        f32 xa, ya, xb, yb, xc, yc, xd, yd;
        s32 v0 = b_room(4, 2);
        rr_point(k, hw0, hh0, r0, &xa, &ya);
        rr_point(k, hw1, hh1, r1, &xb, &yb);
        rr_point((k + 1) % n, hw1, hh1, r1, &xc, &yc);
        rr_point((k + 1) % n, hw0, hh0, r0, &xd, &yd);
        b_v(xa + ox, ya + oy, 0, 0, c0, a0);
        b_v(xb + ox, yb + oy, 0, 0, c1, a1);
        b_v(xc + ox, yc + oy, 0, 0, c1, a1);
        b_v(xd + ox, yd + oy, 0, 0, c0, a0);
        b_t(v0, v0 + 1, v0 + 2);
        b_t(v0, v0 + 2, v0 + 3);
    }
}

static void record(Gfx *dl, Vtx *vtx, s32 maxV, s32 which) {
    Gfx *save = gDisplayListHead;
    gDisplayListHead = dl;
    sRecVtx = vtx, sRecN = 0, sRecMax = maxV;
    if (which == 0) {
        // a soft shadow down-right, the void under the map
        rr_ring(RAD_HW + RAD_FW, RAD_HH + RAD_FW, RAD_RC + RAD_FW, RAD_HW + RAD_FW + 5.0f, RAD_HH + RAD_FW + 5.0f, RAD_RC + RAD_FW + 5.0f,
                1.0f, 1.5f, cBlack, 120, cBlack, 0);
        quad(RAD_CX - RAD_HW, RAD_CY - RAD_HH, RAD_CX + RAD_HW, RAD_CY + RAD_HH, cVoid, 255);
    } else {
        // a darker inner edge, the frame (its inside rounds the map's corners), a light outer line
        rr_ring(RAD_HW - 6.0f, RAD_HH - 6.0f, MAX(1.0f, RAD_RC - 6.0f), RAD_HW, RAD_HH, RAD_RC, 0, 0, cBlack, 0, cBlack, 90);
        rr_ring(RAD_HW - 0.5f, RAD_HH - 0.5f, RAD_RC, RAD_HW + RAD_FW, RAD_HH + RAD_FW, RAD_RC + RAD_FW, 0, 0, cRim, 255, cRim, 255);
        rr_ring(RAD_HW + RAD_FW, RAD_HH + RAD_FW, RAD_RC + RAD_FW, RAD_HW + RAD_FW + 0.9f, RAD_HH + RAD_FW + 0.9f, RAD_RC + RAD_FW + 0.9f,
                0, 0, cRimLight, 150, cRimLight, 40);
    }
    b_flush();
    gSPEndDisplayList(gDisplayListHead++);
    sRecVtx = NULL;
    gDisplayListHead = save;
}

static void radar_static_init(void) {
    if (sRadarStatic) {
        return;
    }
    b_flush();
    record(sRadarUnder, sRadarUnderV, ARRAY_COUNT(sRadarUnderV), 0);
    record(sRadarOver, sRadarOverV, ARRAY_COUNT(sRadarOverV), 1);
    osWritebackDCache(sRadarUnder, sizeof(sRadarUnder));
    osWritebackDCache(sRadarOver, sizeof(sRadarOver));
    osWritebackDCache(sRadarUnderV, sizeof(sRadarUnderV));
    osWritebackDCache(sRadarOverV, sizeof(sRadarOverV));
    sRadarStatic = TRUE;
}

static f32 sSpeed;
static f32 sLastPos[3];
static s32 sHaveLast;

static void map_hud(void);

void e64_map_hud(void) {
    u32 t0 = osGetCount();
    map_hud();
    gE64Map.hudTicks = osGetCount() - t0;
}

static void map_hud(void) {
    const struct E64Map *map = map_get();
    struct MarioState *m = gMarioState;
    f32 v, R, fx, fz, l, sx, sy, mx, my;

    if (map == NULL || m == NULL || m->marioObj == NULL || gE64Map.page != 0 || (gE64Map.hidden & 1)) {
        return;
    }
    trig_init();
    if (!(gE64Map.hidden & 16)) {
        scan_objects();
    }
    // the range: wider when moving fast (the car), eased
    v = sHaveLast ? sqrtf(sqr(m->pos[0] - sLastPos[0]) + sqr(m->pos[2] - sLastPos[2])) : 0.0f;
    vec3f_copy(sLastPos, m->pos);
    sHaveLast = TRUE;
    if (v > 150.0f) {
        v = 0.0f; // (a respawn / warp)
    }
    sSpeed += (v - sSpeed) * 0.06f;
    R = R_WALK + (R_FAST - R_WALK) * CLAMP((sSpeed - 24.0f) / 56.0f, 0.0f, 1.0f);
    gE64Map.radius += (R - gE64Map.radius) * (gE64Map.radius > 1.0f ? 0.08f : 1.0f);
    R = gE64Map.radius;
    // the map's up: where the camera looks (or north)
    fx = gLakituState.focus[0] - gLakituState.pos[0];
    fz = gLakituState.focus[2] - gLakituState.pos[2];
    l = sqrtf(fx * fx + fz * fz);
    if (gE64Map.north || l < 1.0f) {
        fx = 0.0f, fz = -1.0f;
    } else {
        fx /= l, fz /= l;
    }
    sMX = m->pos[0], sMZ = m->pos[2];
    sFX = fx, sFZ = fz;
    sRX = -fz, sRZ = fx;
    sK = RAD_HW / R;
    gE64Map.fwdX = fx, gE64Map.fwdZ = fz;

    st_begin();
    // a soft drop shadow, the void under the map, the tiles, a darker inner edge, the rim
    // (gE64Map.hidden bits 1.. leave parts out: the tools' cost attribution)
    radar_static_init();
    gSPDisplayList(gDisplayListHead++, sRadarUnder);
    if (!(gE64Map.hidden & 2)) {
        radar_tiles(map, R);
    }
    st_shapes();
    gSPDisplayList(gDisplayListHead++, sRadarOver);
    if (!(gE64Map.hidden & 4)) {
        radar_blips();
    }
    if (gE64Map.hidden & 32) {
        st_end();
        return;
    }
    // Mario in the middle, facing where he faces
    mx = sins(m->faceAngle[1]), my = coss(m->faceAngle[1]);
    if (m->action == ACT_E64_DRIVE && e64_car_object() != NULL) {
        mx = sins(e64_car_object()->oFaceAngleYaw), my = coss(e64_car_object()->oFaceAngleYaw);
    }
    sx = mx * sRX + my * sRZ, sy = -(mx * sFX + my * sFZ);
    icon_arrow(RAD_CX, RAD_CY, sx, sy, 0.82f);
    // north on the rim
    to_radar(sMX, sMZ - 1000.0f, &sx, &sy);
    sx -= RAD_CX, sy -= RAD_CY, l = sqrtf(sx * sx + sy * sy);
    sx = sx / l * 200.0f, sy = sy / l * 200.0f;
    rect_clamp(&sx, &sy, -RAD_FW * 0.5f);
    sx += RAD_CX, sy += RAD_CY;
    st_icons();
    icon(IC_N, sx, sy);
    st_end();
    gE64Map.radarFrames++;

    // the waypoint is reached
    if (gE64Map.waypoint && sqr(m->pos[0] - gE64Map.wayX) + sqr(m->pos[2] - gE64Map.wayZ) < 350.0f * 350.0f) {
        gE64Map.waypoint = FALSE;
        play_sound(SOUND_MENU_STAR_SOUND, gGlobalSoundSource);
    }
}

/* ------------------------------------------------------------------------------------ the pause map */

static u8 *sDetail;          // level 1 (+ the labels) in the borrowed piece of the page cache
static u32 sDetailSize;
static f32 sZoomFit;
static const f32 sZoomSteps[4] = { 1.0f, 2.0f, 4.0f, 8.0f };

void e64_map_level_init(void) {
    gE64Map.page = 0;
    gE64Map.hidden = 0;
    gE64Map.detailLoaded = 0;
    gE64Map.waypoint = 0;
    gE64Map.radius = 0.0f;
    sDetail = NULL;
    sHaveLast = FALSE;
    sSpeed = 0.0f;
    sScanFrame = 0xFFFFFFFF;
    sBlipCount = 0;
}

void e64_pause_open(void) {
    const struct E64Map *map = map_get();
    struct MarioState *m = gMarioState;
    f32 W, H;
    if (map == NULL) {
        return;
    }
    gE64Map.page = 1;
    gE64Map.pauseFrames = 0;
    W = 2.0f * map->borderX, H = 2.0f * map->borderZ;
    sZoomFit = MIN(300.0f / MAX(W, 1.0f), (BIG_BOT - BIG_TOP - 4.0f) / MAX(H, 1.0f));
    gE64Map.zoomStep = 1;
    gE64Map.zoom = sZoomFit * sZoomSteps[1];
    gE64Map.viewX = m->pos[0], gE64Map.viewZ = m->pos[2];
}

void e64_pause_close(void) {
    if (gE64Map.page == 0) {
        return;
    }
    gE64Map.page = 0;
    gE64Map.hidden = 0;
    gE64Map.detailLoaded = 0;
    sDetail = NULL;
    e64_cache_return();
    sHaveLast = FALSE;
}

/* level 1 and the label strips into a piece of the page cache (the world has not been drawn for a few frames, so
   no display list in flight reads it) */
static void load_detail(const struct E64Map *map) {
    const struct E64MapLabel *lab = segmented_to_virtual((void *) map->labels);
    u32 start = map->level[1].tiles, end = start + map->level[1].nx * map->level[1].nz * 1024;
    s32 i;
    for (i = 0; i < (s32) map->labelCount; i++) {
        end = MAX(end, lab[i].rom + lab[i].w * lab[i].h);
    }
    sDetailSize = (end - start + 15) & ~15;
    sDetail = e64_cache_borrow(sDetailSize);
    if (sDetail != NULL) {
        dma_read(sDetail, (u8 *) (E64_BLOB_ROM + start), (u8 *) (E64_BLOB_ROM + start + sDetailSize));
        gE64Map.detailLoaded = 1;
    } else {
        gE64Map.detailLoaded = -1;
    }
}

/* the big map's view: world -> screen */
static f32 sVX, sVZ, sZ;
static void to_big(f32 x, f32 z, f32 *sx, f32 *sy) {
    *sx = 160.0f + (x - sVX) * sZ;
    *sy = (BIG_TOP + BIG_BOT) * 0.5f + (z - sVZ) * sZ;
}

static void big_tiles(const struct E64Map *map, s32 li, f32 y0c, f32 y1c) {
    const struct E64MapLevel *L = &map->level[li];
    const u8 *tiles = li == 0 ? (const u8 *) segmented_to_virtual((void *) L->tiles) : sDetail;
    f32 span = 31.0f * L->upt, wx0 = sVX - 160.0f / sZ, wx1 = sVX + 160.0f / sZ;
    f32 cy = (BIG_TOP + BIG_BOT) * 0.5f, wz0 = sVZ - (cy - y0c) / sZ, wz1 = sVZ + (y1c - cy) / sZ;
    s32 i0 = MAX(0, (s32) ((wx0 - L->minX) / span)), i1 = MIN(L->nx - 1, (s32) ((wx1 - L->minX) / span));
    s32 j0 = MAX(0, (s32) ((wz0 - L->minZ) / span)), j1 = MIN(L->nz - 1, (s32) ((wz1 - L->minZ) / span));
    s32 i, j;
    struct PV p[4];

    st_map(map);
    for (j = j0; j <= j1; j++) {
        for (i = i0; i <= i1; i++) {
            f32 x0, y0, x1, y1, s0 = 0.0f, t0 = 0.0f, s1 = 31.0f, t1 = 31.0f, k;
            to_big(L->minX + i * span, L->minZ + j * span, &x0, &y0);
            to_big(L->minX + (i + 1) * span, L->minZ + (j + 1) * span, &x1, &y1);
            if (x1 <= 0.0f || x0 >= SCREEN_WIDTH || y1 <= y0c || y0 >= y1c) {
                continue;
            }
            // clipped to the screen (no RSP clipping)
            k = 31.0f / (x1 - x0);
            if (x0 < 0.0f) { s0 = (0.0f - x0) * k; x0 = 0.0f; }
            if (x1 > SCREEN_WIDTH) { s1 = 31.0f - (x1 - SCREEN_WIDTH) * k; x1 = SCREEN_WIDTH; }
            k = 31.0f / (y1 - y0);
            if (y0 < y0c) { t0 = (y0c - y0) * k; y0 = y0c; }
            if (y1 > y1c) { t1 = 31.0f - (y1 - y1c) * k; y1 = y1c; }
            p[0].x = x0, p[0].y = y0, p[0].s = s0, p[0].t = t0;
            p[1].x = x1, p[1].y = y0, p[1].s = s1, p[1].t = t0;
            p[2].x = x1, p[2].y = y1, p[2].s = s1, p[2].t = t1;
            p[3].x = x0, p[3].y = y1, p[3].s = s0, p[3].t = t1;
            load_tile(tiles + (j * L->nx + i) * 1024);
            emit_poly(p, 4);
            b_flush();
        }
    }
}

/* the street names (IA8 strips, upright, 1:1): greedy, the most important first, never overlapping */
static void big_labels(const struct E64Map *map) {
    const struct E64MapLabel *lab = segmented_to_virtual((void *) map->labels);
    s16 box[24][4];
    s32 nb = 0, i, k;

    b_flush();
    gDPPipeSync(gDisplayListHead++);
    gDPSetTextureLUT(gDisplayListHead++, G_TT_NONE);
    gDPSetCombineMode(gDisplayListHead++, G_CC_DECALRGBA, G_CC_DECALRGBA);
    gDPSetRenderMode(gDisplayListHead++, G_RM_XLU_SURF, G_RM_XLU_SURF2);
    gDPSetTextureFilter(gDisplayListHead++, G_TF_POINT);
    gDPSetTexturePersp(gDisplayListHead++, G_TP_NONE);
    for (i = 0; i < (s32) map->labelCount && nb < 24; i++) {
        const struct E64MapLabel *lb = &lab[i];
        f32 sx, sy;
        s32 x0, y0, ok = TRUE;
        to_big(lb->x, lb->z, &sx, &sy);
        x0 = (s32) (sx - lb->w / 2), y0 = (s32) (sy - lb->h / 2);
        if (x0 < 4 || x0 + lb->w > SCREEN_WIDTH - 4 || y0 < BIG_TOP + 2 || y0 + lb->h > BIG_BOT - 2) {
            continue;
        }
        for (k = 0; k < nb && ok; k++) {
            if (x0 < box[k][2] + 6 && x0 + lb->w + 6 > box[k][0] && y0 < box[k][3] + 2 && y0 + lb->h + 2 > box[k][1]) {
                ok = FALSE;
            }
        }
        if (!ok) {
            continue;
        }
        box[nb][0] = x0, box[nb][1] = y0, box[nb][2] = x0 + lb->w, box[nb][3] = y0 + lb->h;
        nb++;
        gDPLoadTextureBlock(gDisplayListHead++, VIRTUAL_TO_PHYSICAL(sDetail + (lb->rom - map->level[1].tiles)), G_IM_FMT_IA,
                            G_IM_SIZ_8b, lb->w, lb->h, 0, G_TX_CLAMP | G_TX_NOMIRROR, G_TX_CLAMP | G_TX_NOMIRROR,
                            G_TX_NOMASK, G_TX_NOMASK, G_TX_NOLOD, G_TX_NOLOD);
        gSPTextureRectangle(gDisplayListHead++, x0 << 2, y0 << 2, (x0 + lb->w) << 2, (y0 + lb->h) << 2, G_TX_RENDERTILE,
                            0, 0, 1 << 10, 1 << 10);
    }
    gDPPipeSync(gDisplayListHead++);
    gDPSetTextureFilter(gDisplayListHead++, G_TF_BILERP);
    gDPSetTexturePersp(gDisplayListHead++, G_TP_PERSP);
    gE64Map.labelsDrawn = nb;
}

static void big_blips(void) {
    s32 i, pass;
    f32 sx, sy, hx, hy, l;
    struct MarioState *m = gMarioState;

    for (pass = 0; pass < 3; pass++) {
        for (i = 0; i < sBlipCount; i++) {
            struct Blip *b = &sBlips[i];
            if ((pass == 0 && b->kind != 3) || (pass == 1 && b->kind != 2) || (pass == 2 && b->kind > 1)) {
                continue;
            }
            to_big(b->x, b->z, &sx, &sy);
            if (sx < -8.0f || sx > SCREEN_WIDTH + 8 || sy < BIG_TOP - 8 || sy > BIG_BOT + 8) {
                continue;
            }
            if (b->kind == 3) {
                to_big(b->x + sins(b->yaw) * 100.0f, b->z + coss(b->yaw) * 100.0f, &hx, &hy);
                hx -= sx, hy -= sy, l = sqrtf(hx * hx + hy * hy);
                if (l > 0.0001f) {
                    icon_car(sx, sy, hx / l, hy / l, 1.25f, 255);
                }
            } else if (b->kind == 2) {
                icon_coin(sx, sy, 2.3f, 255);
            } else {
                icon_star(sx, sy, b->kind == 0 ? 5.2f : 4.2f, b->kind == 0 ? cStar : cStarDone, b->kind == 0 ? cStarDark : cRim, 255);
            }
        }
    }
    if (gE64Map.waypoint) {
        to_big(gE64Map.wayX, gE64Map.wayZ, &sx, &sy);
        icon_way(sx, sy, 5.4f, 255);
    }
    to_big(m->pos[0], m->pos[2], &sx, &sy);
    hx = sins(m->faceAngle[1]), hy = coss(m->faceAngle[1]);
    if (m->action == ACT_E64_DRIVE && e64_car_object() != NULL) {
        hx = sins(e64_car_object()->oFaceAngleYaw), hy = coss(e64_car_object()->oFaceAngleYaw);
    }
    icon_arrow(sx, sy, hx, hy, 1.0f);
}

/* the legend, the scale bar, the compass, the cursor (shapes; their words come after) */
static f32 sScaleLen;
static s32 sScaleM;

static void big_furniture(const struct E64Map *map) {
    f32 y, lx = 226.0f, ly = BIG_BOT - 66.0f, cy = (BIG_TOP + BIG_BOT) * 0.5f;
    static const s32 nice[] = { 1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000 };
    s32 i;
    f32 mpp;

    // bands
    quad_v(0, 0, SCREEN_WIDTH, BIG_TOP, cPanel, 235, cPanel, 205);
    quad(0, BIG_TOP, SCREEN_WIDTH, BIG_TOP + 1.0f, cRimLight, 70);
    quad_v(0, BIG_BOT, SCREEN_WIDTH, SCREEN_HEIGHT, cPanel, 205, cPanel, 235);
    quad(0, BIG_BOT - 1.0f, SCREEN_WIDTH, BIG_BOT, cRimLight, 70);
    // the legend panel
    quad(lx - 6.0f, ly - 6.0f, SCREEN_WIDTH - 18.0f, BIG_BOT - 6.0f, cPanel, 170);
    y = ly + 2.0f;
    icon_star(lx + 3.0f, y + 3.0f, 3.6f, cStar, cStarDark, 255);
    y += 12.0f;
    icon_coin(lx + 3.0f, y + 3.0f, 2.0f, 255);
    y += 12.0f;
    icon_car(lx + 3.0f, y + 3.0f, 1.0f, 0.0f, 1.1f, 255);
    y += 12.0f;
    icon_way(lx + 3.0f, y + 3.0f, 3.6f, 255);
    y += 12.0f;
    icon_arrow(lx + 3.0f, y + 3.0f, 0.0f, -1.0f, 0.62f);
    // the scale bar: a round length that is ~50-90 px long
    mpp = map->metersPerUnit / MAX(sZ, 1e-6f);
    sScaleM = nice[0];
    for (i = 0; i < (s32) ARRAY_COUNT(nice); i++) {
        if (nice[i] / mpp <= 90.0f) {
            sScaleM = nice[i];
        }
    }
    sScaleLen = sScaleM / mpp;
    quad(20.0f, BIG_BOT - 12.0f, 22.0f + sScaleLen + 2.0f, BIG_BOT - 6.0f, cBlack, 150);
    quad(22.0f, BIG_BOT - 10.0f, 22.0f + sScaleLen, BIG_BOT - 8.0f, cWhite, 255);
    quad(22.0f, BIG_BOT - 14.0f, 23.5f, BIG_BOT - 8.0f, cWhite, 255);
    quad(22.0f + sScaleLen - 1.5f, BIG_BOT - 14.0f, 22.0f + sScaleLen, BIG_BOT - 8.0f, cWhite, 255);
    // the compass (top right, under the header)
    disc(SCREEN_WIDTH - 32.0f, BIG_TOP + 18.0f, 10.0f, cPanel, 190, 2);
    ring(SCREEN_WIDTH - 32.0f, BIG_TOP + 18.0f, 10.0f, 11.2f, cRimLight, 200, cRimLight, 200, 2);
    {
        f32 xy[6];
        xy[0] = SCREEN_WIDTH - 32.0f, xy[1] = BIG_TOP + 18.0f - 8.5f;
        xy[2] = SCREEN_WIDTH - 32.0f + 2.8f, xy[3] = BIG_TOP + 18.0f - 4.4f;
        xy[4] = SCREEN_WIDTH - 32.0f - 2.8f, xy[5] = BIG_TOP + 18.0f - 4.4f;
        poly(xy, 3, cRed, 255);
    }
    icon_n(SCREEN_WIDTH - 32.0f, BIG_TOP + 19.5f, 6.0f, cWhite, 255);
    // the cursor (the view's centre): a ring with ticks
    ring(160.0f, cy, 5.0f, 6.4f, cWhite, 230, cWhite, 230, 2);
    ring(160.0f, cy, 6.4f, 7.6f, cBlack, 120, cBlack, 0, 2);
    line(160.0f, cy - 12.0f, 160.0f, cy - 8.0f, 1.3f, cWhite, 230);
    line(160.0f, cy + 8.0f, 160.0f, cy + 12.0f, 1.3f, cWhite, 230);
    line(148.0f, cy, 152.0f, cy, 1.3f, cWhite, 230);
    line(168.0f, cy, 172.0f, cy, 1.3f, cWhite, 230);
}

static void big_words(UNUSED const struct E64Map *map, s32 menu) {
    u8 buf[64];
    char tmp[40];
    s32 got, i, w, n;
    u8 *name = e64_map_name();
    static const char *legend[5] = { "Power Star", "Red Coin", "Car", "Marker", "Mario" };

    texts_begin();
    if (menu) {
        // (the game's own panel shows the name and the score)
        enc(buf, "\x04 Map", sizeof(buf));
        text_at(20, (s32) BIG_BOT + 6, buf, cWhite, 230);
        texts_end();
        return;
    }
    if (name != NULL) {
        text_at(20, 20, name, cWhite, 255);
    }
    // stars: collected / in this map
    got = 0;
    {
        u32 f = save_file_get_star_flags(gCurrSaveFileNum - 1, COURSE_NUM_TO_INDEX(gCurrCourseNum));
        for (i = 0; i < 7; i++) {
            got += (f >> i) & 1;
        }
    }
    n = MAX(sStarTotal, got);
    tmp[0] = '*', tmp[1] = ' ';
    i = 2;
    if (got >= 10) tmp[i++] = '0' + got / 10;
    tmp[i++] = '0' + got % 10;
    tmp[i++] = ' ', tmp[i++] = 'o', tmp[i++] = 'f', tmp[i++] = ' ';
    if (n >= 10) tmp[i++] = '0' + n / 10;
    tmp[i++] = '0' + n % 10;
    tmp[i] = '\0';
    enc(buf, tmp, sizeof(buf));
    w = text_width(buf);
    text_at(SCREEN_WIDTH - 20 - w, 20, buf, cStar, 255);
    {
        // the legend
        for (i = 0; i < 5; i++) {
            enc(buf, legend[i], sizeof(buf));
            text_at(236, (s32) (BIG_BOT - 66.0f) - 2 + i * 12, buf, cWhite, 235);
        }
        // the scale bar's length
        if (sScaleM >= 1000) {
            tmp[0] = '0' + sScaleM / 1000, tmp[1] = ' ', tmp[2] = 'k', tmp[3] = 'm', tmp[4] = '\0';
        } else {
            i = 0;
            if (sScaleM >= 100) tmp[i++] = '0' + sScaleM / 100;
            if (sScaleM >= 10) tmp[i++] = '0' + (sScaleM / 10) % 10;
            tmp[i++] = '0' + sScaleM % 10;
            tmp[i++] = ' ', tmp[i++] = 'm', tmp[i] = '\0';
        }
        enc(buf, tmp, sizeof(buf));
        text_at(26 + (s32) sScaleLen, (s32) BIG_BOT - 18, buf, cWhite, 255);
        // the controls
        enc(buf, "\x01 Mark  \x03\x06\x07 Zoom  \x02 Mario  \x04 Menu  \x05 Radar", sizeof(buf));
        text_at(20, (s32) BIG_BOT + 6, buf, cWhite, 230);
    }
    texts_end();
}

/* the test tools' input (e64.h testPress / testStick): pressed in the game's controllers, once */
void e64_map_test_input(void) {
    if (gE64Map.testPress != 0) {
        gPlayer1Controller->buttonPressed |= gE64Map.testPress;
        gPlayer3Controller->buttonPressed |= gE64Map.testPress;
        gE64Map.testPress = 0;
    }
    if (gE64Map.testStickX != 0 || gE64Map.testStickY != 0) {
        struct Controller *c = gPlayer3Controller;
        c->stickX = gE64Map.testStickX, c->stickY = gE64Map.testStickY;
        c->stickMag = sqrtf(c->stickX * c->stickX + c->stickY * c->stickY);
    }
}

/* The pause screen (ingame_menu.c render_pause_screen, course levels): the big map. Returns E64_PAUSE_MAP (the map
   page: nothing else to draw), E64_PAUSE_MENU (the map dimmed behind the game's own pause panel: the caller draws
   it) or E64_PAUSE_RESUME (START: back to the game). */
static s32 pause_map(void);

s32 e64_pause_map(void) {
    u32 t0 = osGetCount();
    s32 r = pause_map();
    gE64Map.pauseTicks = osGetCount() - t0;
    return r;
}

static s32 pause_map(void) {
    const struct E64Map *map = map_get();
    struct Controller *c = gPlayer3Controller;
    s32 li, menu;
    f32 target, sp;

    if (map == NULL || gE64Map.page == 0) {
        return E64_PAUSE_NONE;
    }
    trig_init();
    scan_objects();
    e64_map_test_input();
    gE64Map.pauseFrames++;
    // the world stops being drawn now; a few frames later nothing in flight reads the page cache: level 1 in
    if (gE64Map.pauseFrames >= 5 && gE64Map.detailLoaded == 0) {
        load_detail(map);
    }
    menu = gE64Map.page == 2;
    if (!menu) {
        // input: the stick pans, C up / down zoom, A places / removes the marker, B back to Mario, R the radar's mode
        sp = 6.0f / gE64Map.zoom;
        if (c->stickMag > 8.0f) {
            f32 k = (c->stickMag - 8.0f) / 56.0f;
            gE64Map.viewX += c->stickX / c->stickMag * k * k * sp * 1.4f + c->stickX / 64.0f * sp * 0.3f;
            gE64Map.viewZ -= c->stickY / c->stickMag * k * k * sp * 1.4f + c->stickY / 64.0f * sp * 0.3f;
        }
        if ((c->buttonPressed & U_CBUTTONS) && gE64Map.zoomStep < 3) {
            gE64Map.zoomStep++;
            play_sound(SOUND_MENU_CAMERA_ZOOM_IN, gGlobalSoundSource);
        }
        if ((c->buttonPressed & D_CBUTTONS) && gE64Map.zoomStep > 0) {
            gE64Map.zoomStep--;
            play_sound(SOUND_MENU_CAMERA_ZOOM_OUT, gGlobalSoundSource);
        }
        if (c->buttonPressed & A_BUTTON) {
            f32 d = gE64Map.waypoint ? sqrtf(sqr(gE64Map.wayX - gE64Map.viewX) + sqr(gE64Map.wayZ - gE64Map.viewZ)) * gE64Map.zoom : 1e9f;
            if (d < 8.0f) {
                gE64Map.waypoint = FALSE;
                play_sound(SOUND_MENU_CLICK_FILE_SELECT, gGlobalSoundSource);
            } else {
                gE64Map.waypoint = TRUE;
                gE64Map.wayX = gE64Map.viewX, gE64Map.wayZ = gE64Map.viewZ;
                play_sound(SOUND_MENU_STAR_SOUND, gGlobalSoundSource);
            }
        }
        if (c->buttonPressed & B_BUTTON) {
            gE64Map.viewX = gMarioState->pos[0], gE64Map.viewZ = gMarioState->pos[2];
            play_sound(SOUND_MENU_CHANGE_SELECT, gGlobalSoundSource);
        }
        if (c->buttonPressed & R_TRIG) {
            gE64Map.north = !gE64Map.north;
            play_sound(SOUND_MENU_CHANGE_SELECT, gGlobalSoundSource);
        }
    }
    target = sZoomFit * sZoomSteps[gE64Map.zoomStep];
    gE64Map.zoom += (target - gE64Map.zoom) * 0.3f;
    {
        // the view never shows much beyond the level (the whole map: centred)
        f32 lx = MAX(0.0f, map->borderX - 150.0f / gE64Map.zoom), lz = MAX(0.0f, map->borderZ - (BIG_BOT - BIG_TOP) * 0.45f / gE64Map.zoom);
        gE64Map.viewX = CLAMP(gE64Map.viewX, -lx, lx);
        gE64Map.viewZ = CLAMP(gE64Map.viewZ, -lz, lz);
    }
    sVX = gE64Map.viewX, sVZ = gE64Map.viewZ, sZ = gE64Map.zoom;

    st_begin();
    quad(0, 0, SCREEN_WIDTH, SCREEN_HEIGHT, cVoid, 255);
    // the sharper level once it is in and the map is zoomed in
    li = (gE64Map.detailLoaded == 1 && sZ * map->level[0].upt > 1.25f) ? 1 : 0;
    big_tiles(map, li, menu ? 0.0f : BIG_TOP, menu ? (f32) SCREEN_HEIGHT : BIG_BOT);
    if (!menu && gE64Map.detailLoaded == 1 && map->labelCount != 0 && gE64Map.zoomStep >= 1) {
        big_labels(map);
    }
    st_shapes();
    big_blips();
    if (!menu) {
        big_furniture(map);
    }
    st_end();
    big_words(map, menu);
    gE64Map.mapFrames++;
    gE64Map.level = li;

    // pages: Z between the map and the game's pause panel; START back to the game
    if (c->buttonPressed & Z_TRIG) {
        gE64Map.page = menu ? 1 : 2;
        play_sound(SOUND_MENU_CHANGE_SELECT, gGlobalSoundSource);
        return gE64Map.page == 2 ? E64_PAUSE_MENU : E64_PAUSE_MAP;
    }
    if (!menu && (c->buttonPressed & START_BUTTON)) {
        return E64_PAUSE_RESUME;
    }
    return menu ? E64_PAUSE_MENU : E64_PAUSE_MAP;
}

/* the world is not drawn while the big map covers the screen (e64_level.c's chunk renderer asks) */
s32 e64_map_hides_world(void) {
    return gE64Map.page != 0;
}
