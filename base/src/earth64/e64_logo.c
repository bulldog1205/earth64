/**
 * Earth 64: the boot. The ROM opens with the "EARTH 64" logo (instead of SM64's) and then goes straight into
 * the map level with save file A: no Mario head, no file select (docs/knowledge/engineering/boot-and-logo.md).
 *
 *   levels/intro/script.c   level_intro_splash_screen shows e64_logo_geo, then JUMPs to e64_start_game; the
 *                           Mario head scripts (game over, SAVE & QUIT, demos) JUMP back to the splash
 *   e64_logo_geo            a night-blue sky with stars, the logo (model/logo_model.inc.c, made by
 *                           base/tools/logo_model.mjs, in the intro's segment 7) zooming in, wobbling with its
 *                           letters hopping in a wave, and zooming out; the map's name under it
 *   e64_start_game          what the file select did: file A, the map's names, then the map level
 */
#include <ultra64.h>

#include "sm64.h"
#include "geo_commands.h"
#include "level_commands.h"
#include "segment_symbols.h"
#include "engine/graph_node.h"
#include "engine/math_util.h"
#include "game/area.h"
#include "game/game_init.h"
#include "game/ingame_menu.h"
#include "game/level_update.h"
#include "game/memory.h"
#include "game/save_file.h"
#include "game/segment2.h"
#include "levels/scripts.h"
#include "e64.h"

// the logo model (segment 7 of the intro: levels/intro/leveldata.c includes model/logo_model.inc.c)
#define LOGO_GLYPHS 7
extern const Gfx e64_logo_dl_begin[];
extern const Gfx e64_logo_dl_end[];
extern const Gfx *const e64_logo_glyph_dls[];
extern const s16 e64_logo_glyph_pose[][4];

// the timeline (game frames, 30 a second)
#define LOGO_IN_END   24   // zoom-in (with an overshoot) done
#define LOGO_WAVE     34   // the letters hop one after the other from here
#define LOGO_OUT      84   // zoom-out starts (the script fades to black over it)
#define LOGO_OUT_END 100

static s16 sLogoFrame;
static s16 sNameAlpha;

/* --------------------------------------------------------------------------------- the level script side */

/* CALL_LOOP: 0 while the logo shows, 1 when it is time to fade out (or START was pressed). arg 1 resets. */
s32 e64_logo_update(s16 arg, UNUSED s32 reg) {
    if (arg == 1) {
        sLogoFrame = 0;
        sNameAlpha = 0;
        return 1;
    }
    if (sLogoFrame > 4 && sLogoFrame < LOGO_OUT && (gPlayer1Controller->buttonPressed & START_BUTTON)) {
        sLogoFrame = LOGO_OUT;
    }
    return sLogoFrame >= LOGO_OUT + 6; // (the zoom-out shows for a moment before the fade)
}

/* What the file select did when file A was picked: the save file, the map's names (e64_boot). */
s32 e64_start(UNUSED s16 arg, s32 reg) {
    gCurrSaveFileNum = 1;
    gCurrActNum = 1;
    e64_boot(0, reg);
    return reg;
}

const LevelScript e64_start_game[] = {
    CALL(/*arg*/ 0, /*func*/ e64_start),
    SET_REG(/*value*/ LEVEL_BOB),
    EXIT_AND_EXECUTE(/*seg*/ 0x15, _scriptsSegmentRomStart, _scriptsSegmentRomEnd, level_main_scripts_entry),
};

/* --------------------------------------------------------------------------------- the sky */

static u16 rgba16(s32 r, s32 g, s32 b) {
    return ((r >> 3) << 11) | ((g >> 3) << 6) | ((b >> 3) << 1) | 1;
}

static const u8 sBgTop[3] = { 6, 10, 34 }, sBgBottom[3] = { 18, 52, 120 };

Gfx *e64_logo_sky(s32 callContext, struct GraphNode *node, UNUSED Mat4 *mtx) {
    Gfx *dl, *g;
    s32 k, i;
    u32 seed = 0x2545F491;

    if (callContext != GEO_CONTEXT_RENDER) {
        return NULL;
    }
    dl = g = alloc_display_list(sizeof(Gfx) * (6 + 2 * 32 + 2 * 70));
    if (dl == NULL) {
        return NULL;
    }
    gDPPipeSync(g++);
    gDPSetCycleType(g++, G_CYC_FILL);
    gDPSetRenderMode(g++, G_RM_NOOP, G_RM_NOOP2);
    for (k = 0; k < 32; k++) {
        u16 c = rgba16(sBgTop[0] + (sBgBottom[0] - sBgTop[0]) * k / 31, sBgTop[1] + (sBgBottom[1] - sBgTop[1]) * k / 31,
                       sBgTop[2] + (sBgBottom[2] - sBgTop[2]) * k / 31);
        gDPSetFillColor(g++, (c << 16) | c);
        gDPFillRectangle(g++, 0, SCREEN_HEIGHT * k / 32, SCREEN_WIDTH - 1, SCREEN_HEIGHT * (k + 1) / 32 - 1);
    }
    // the stars (base/tools/logo_model.mjs stars() draws the same), twinkling a little
    for (i = 0; i < 70; i++) {
        s32 x, y, r, size, b;
        u16 c;
        seed = seed * 1103515245 + 12345;
        x = 4 + ((seed >> 16) & 0x7FFF) % 312;
        seed = seed * 1103515245 + 12345;
        y = 10 + ((seed >> 16) & 0x7FFF) % 200;
        seed = seed * 1103515245 + 12345;
        r = (seed >> 16) & 0x7FFF;
        size = r % 7 == 0 ? 2 : 1;
        b = 110 + (r >> 3) % 146;
        b = (s32) (b * (0.75f + 0.25f * sins((s16) (sLogoFrame * 0x900 + i * 0x2345))));
        b = MIN(b, 255);
        c = rgba16(b, b, MIN(b + 20, 255));
        gDPSetFillColor(g++, (c << 16) | c);
        gDPFillRectangle(g++, x, y, x + size - 1, y + size - 1);
    }
    gDPPipeSync(g++);
    gDPSetCycleType(g++, G_CYC_1CYCLE);
    gSPEndDisplayList(g++);
    node->flags = (node->flags & 0xFF) | (LAYER_FORCE << 8);
    return dl;
}

/* --------------------------------------------------------------------------------- the logo */

static f32 ease_out_back(f32 t) {
    f32 c = 1.9f, u = t - 1.0f;
    return 1.0f + (c + 1.0f) * u * u * u + c * u * u;
}

static void glyph_mtx(Mtx *m, s32 i, f32 hop, f32 sx, f32 sy) {
    const s16 *pose = segmented_to_virtual(e64_logo_glyph_pose[i]);
    Mat4 f;
    s16 a = (s16) (pose[3] * 0x10000 / 3600);
    f32 c = coss(a), s = sins(a);

    mtxf_identity(f);
    f[0][0] = sx * c;
    f[0][1] = sx * s;
    f[1][0] = -sy * s;
    f[1][1] = sy * c;
    f[3][0] = pose[0];
    f[3][1] = pose[1] + hop;
    f[3][2] = pose[2];
    guMtxF2L(f, m);
}

Gfx *e64_logo_geo_logo(s32 callContext, struct GraphNode *node, UNUSED void *context) {
    Gfx *dl, *g;
    Mtx *mtx;
    Mat4 f;
    f32 scale, yaw, pitch, t, cy, sy, cp, sp;
    s32 i, fr;

    if (callContext != GEO_CONTEXT_RENDER) {
        sLogoFrame = 0;
        return NULL;
    }
    fr = sLogoFrame;
    node->flags = (node->flags & 0xFF) | (LAYER_OPAQUE << 8);
    if (fr < LOGO_IN_END) {
        t = (f32) (fr + 1) / LOGO_IN_END;
        scale = ease_out_back(t);
        yaw = -50.0f * (1.0f - t) * (1.0f - t);
        pitch = 18.0f * (1.0f - t) * (1.0f - t);
    } else if (fr < LOGO_OUT) {
        t = (f32) (fr - LOGO_IN_END);
        scale = 1.0f;
        yaw = 8.0f * sins((s16) (s32) (t * 0x10000 / 72));
        pitch = 3.0f * sins((s16) (s32) (t * 0x10000 / 48));
    } else {
        t = (f32) (fr - LOGO_OUT) / (LOGO_OUT_END - LOGO_OUT);
        if (t > 1.0f) {
            t = 1.0f;
        }
        scale = 1.0f - t * t;
        yaw = 8.0f * sins((s16) ((LOGO_OUT - LOGO_IN_END) * 0x10000 / 72)) + 70.0f * t * t;
        pitch = -10.0f * t;
    }
    if (sLogoFrame < 0x7000) {
        sLogoFrame++;
    }
    if (scale < 0.01f) {
        return NULL;
    }
    mtx = alloc_display_list(sizeof(Mtx) * (1 + LOGO_GLYPHS));
    dl = g = alloc_display_list(sizeof(Gfx) * (5 + 3 * LOGO_GLYPHS));
    if (mtx == NULL || dl == NULL) {
        return NULL;
    }
    // the whole logo: scale * yaw (about y) * pitch (about x)
    cy = coss((s16) (yaw * 0x10000 / 360.0f));
    sy = sins((s16) (yaw * 0x10000 / 360.0f));
    cp = coss((s16) (pitch * 0x10000 / 360.0f));
    sp = sins((s16) (pitch * 0x10000 / 360.0f));
    mtxf_identity(f);
    f[0][0] = scale * cy;  f[0][1] = scale * sy * sp;  f[0][2] = -scale * sy * cp;
    f[1][0] = 0.0f;        f[1][1] = scale * cp;       f[1][2] = scale * sp;
    f[2][0] = scale * sy;  f[2][1] = -scale * cy * sp; f[2][2] = scale * cy * cp;
    guMtxF2L(f, &mtx[0]);
    gSPDisplayList(g++, e64_logo_dl_begin);
    gSPMatrix(g++, VIRTUAL_TO_PHYSICAL(&mtx[0]), G_MTX_MODELVIEW | G_MTX_MUL | G_MTX_PUSH);
    for (i = 0; i < LOGO_GLYPHS; i++) {
        // the wave: each letter hops once (12 frames, 4 apart), squashes as it lands
        s32 w = fr - LOGO_WAVE - i * 4;
        f32 hop = 0.0f, sx = 1.0f, syy = 1.0f;
        if (w >= 0 && w < 12) {
            f32 u = w / 12.0f;
            hop = 150.0f * 4.0f * u * (1.0f - u);
            sx = 0.94f;
            syy = 1.08f;
        } else if (w >= 12 && w < 18) {
            f32 u = (w - 12) / 6.0f;
            f32 k = sins((s16) (u * 0x8000));
            sx = 1.0f + 0.12f * k;
            syy = 1.0f - 0.14f * k;
        }
        glyph_mtx(&mtx[1 + i], i, hop, sx, syy);
        gSPMatrix(g++, VIRTUAL_TO_PHYSICAL(&mtx[1 + i]), G_MTX_MODELVIEW | G_MTX_MUL | G_MTX_PUSH);
        gSPDisplayList(g++, ((const Gfx **) segmented_to_virtual(e64_logo_glyph_dls))[i]);
        gSPPopMatrix(g++, G_MTX_MODELVIEW);
    }
    gSPPopMatrix(g++, G_MTX_MODELVIEW);
    gSPDisplayList(g++, e64_logo_dl_end);
    gSPEndDisplayList(g++);
    return dl;
}

/* --------------------------------------------------------------------------------- the map's name */

Gfx *e64_logo_geo_name(s32 callContext, UNUSED struct GraphNode *node, UNUSED void *context) {
    u8 *name = e64_map_name();
    s16 x;
    s32 fr = sLogoFrame;

    if (callContext != GEO_CONTEXT_RENDER) {
        sNameAlpha = 0;
        return NULL;
    }
    if (fr >= LOGO_IN_END - 4 && fr < LOGO_OUT) {
        sNameAlpha = MIN(sNameAlpha + 24, 255);
    } else if (fr >= LOGO_OUT) {
        sNameAlpha = MAX(sNameAlpha - 40, 0);
    }
    if (sNameAlpha == 0 || name == NULL) {
        return NULL;
    }
    // The menus' text printer writes to gDisplayListHead (and allocates its matrices against it), so it prints
    // straight into the main list: the sky's and the logo's master lists are in it already (they were emitted when
    // their GEO_ZBUFFER nodes ended), so the name comes out on top of them. Nothing is returned to this node.
    create_dl_ortho_matrix();
    gSPDisplayList(gDisplayListHead++, dl_ia_text_begin);
    x = get_str_x_pos_from_center(SCREEN_WIDTH / 2, name, 10.0f);
    gDPSetEnvColor(gDisplayListHead++, 0, 0, 30, sNameAlpha);
    print_generic_string(x + 1, 19, name);
    gDPSetEnvColor(gDisplayListHead++, 255, 255, 255, sNameAlpha);
    print_generic_string(x, 20, name);
    gSPDisplayList(gDisplayListHead++, dl_ia_text_end);
    return NULL;
}

/* --------------------------------------------------------------------------------- the area */

const GeoLayout e64_logo_geo[] = {
    GEO_NODE_SCREEN_AREA(10, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2, SCREEN_WIDTH / 2, SCREEN_HEIGHT / 2),
    GEO_OPEN_NODE(),
        GEO_ZBUFFER(0),
        GEO_OPEN_NODE(),
            GEO_NODE_ORTHO(100),
            GEO_OPEN_NODE(),
                GEO_BACKGROUND(0, e64_logo_sky),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
        GEO_ZBUFFER(1),
        GEO_OPEN_NODE(),
            GEO_CAMERA_FRUSTUM(45, 128, 16384),
            GEO_OPEN_NODE(),
                GEO_CAMERA(0, 0, 0, 3200, 0, 0, 0, 0x00000000),
                GEO_OPEN_NODE(),
                    GEO_ASM(0, e64_logo_geo_logo),
                GEO_CLOSE_NODE(),
            GEO_CLOSE_NODE(),
        GEO_CLOSE_NODE(),
        GEO_ZBUFFER(0),
        GEO_OPEN_NODE(),
            GEO_ASM(0, e64_logo_geo_name),
        GEO_CLOSE_NODE(),
    GEO_CLOSE_NODE(),
    GEO_END(),
};
